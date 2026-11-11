<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from "vue";
import { formatEther, parseEther } from "viem";
import { Coins, RefreshCw, ExternalLink, CircleCheck, CircleX } from "@lucide/vue";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { CONTRACT_ADDRESSES, TOKEN_ABI } from "../config/contracts";
import AppCard from "./common/AppCard.vue";
import AppBadge from "./common/AppBadge.vue";
import AppButton from "./common/AppButton.vue";
import WalletBalance from "./wallet/WalletBalance.vue";
import { gsap, prefersReducedMotion } from "../composables/useGsap";

const props = withDefaults(
  defineProps<{
    refreshTrigger?: number;
  }>(),
  {
    refreshTrigger: 0,
  }
);

const { account, isConnected, getWalletClient, updateBalance } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();

const tokenName = ref("CryptoVault Governance");
const tokenSymbol = ref("CVG");
const totalSupplyNum = ref(0);
const userBalanceNum = ref(0);
const isMinter = ref(false);
const isLoading = ref(false);
const isMinting = ref(false);
const txHash = ref<string | null>(null);
const mintError = ref<string | null>(null);
const alertRef = ref<HTMLElement | null>(null);

const userBalanceUsd = computed(() => {
  return ethPriceUsd.value > 0 ? formatUsd(userBalanceNum.value * cvgPriceUsd.value) : "";
});

const fetchTokenData = async () => {
  try {
    isLoading.value = true;
    const [name, symbol, supply] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "name",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "symbol",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "totalSupply",
      }),
    ]);

    tokenName.value = name;
    tokenSymbol.value = symbol;
    totalSupplyNum.value = Number(formatEther(supply));

    if (account.value) {
      const [bal, minterRole] = await Promise.all([
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "balanceOf",
          args: [account.value],
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "MINTER_ROLE",
        }),
      ]);

      userBalanceNum.value = Number(formatEther(bal));
      isMinter.value = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "hasRole",
        args: [minterRole, account.value],
      });
    } else {
      userBalanceNum.value = 0;
      isMinter.value = false;
    }
  } catch (err) {
    console.error("Failed to fetch token data:", err);
  } finally {
    isLoading.value = false;
  }
};

const mintTokens = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isMinting.value = true;
    mintError.value = null;
    txHash.value = null;

    const hash = await walletClient.writeContract({
      address: CONTRACT_ADDRESSES.governanceToken,
      abi: TOKEN_ABI,
      functionName: "mint",
      args: [account.value, parseEther("100")],
    });

    txHash.value = hash;
    await publicClient.waitForTransactionReceipt({ hash });
    await Promise.all([fetchTokenData(), updateBalance()]);
  } catch (err: any) {
    mintError.value = err.shortMessage || err.message || "Minting failed";
  } finally {
    isMinting.value = false;
    await nextTick();
    if (alertRef.value && !prefersReducedMotion()) {
      gsap.fromTo(
        alertRef.value,
        { y: 6, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.25, clearProps: "transform,opacity" }
      );
    }
  }
};

watch([account, () => props.refreshTrigger], () => {
  fetchTokenData();
});

onMounted(() => {
  fetchTokenData();
  if (ethPriceUsd.value === 0) fetchEthPrice();
});

defineExpose({ fetchTokenData });
</script>

<template>
  <AppCard
    class="gsap-card"
    :title="tokenName"
    :subtitle="`${tokenSymbol} ERC-20 Governance Token`"
    :icon="Coins"
  >
    <template #header-actions>
      <AppButton variant="outline" size="sm" :icon="RefreshCw" :loading="isLoading" @click="fetchTokenData">
        Refresh
      </AppButton>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.governanceToken}`"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium px-2 py-1 no-underline"
      >
        <span>Etherscan</span>
        <ExternalLink class="w-3.5 h-3.5" />
      </a>
    </template>

    <!-- Supply & User Balance -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500">Total Supply</span>
        <WalletBalance :balance="totalSupplyNum" :symbol="tokenSymbol" :decimals="2" size="md" />
      </div>

      <div class="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500">សមតុល្យរបស់អ្នក (Your Balance)</span>
        <WalletBalance
          v-if="isConnected"
          :balance="userBalanceNum"
          :symbol="tokenSymbol"
          :usd-value="userBalanceUsd"
          :decimals="2"
          size="md"
        />
        <span v-else class="text-sm text-slate-500 font-medium">សូមភ្ជាប់ Wallet ខាងលើ</span>
      </div>
    </div>

    <!-- Role Status & Admin Minting -->
    <div class="pt-3 border-t border-slate-100 flex flex-col gap-3">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <span class="text-xs font-medium text-slate-600">ស្ថានភាពសិទ្ធិ (MINTER_ROLE):</span>
        <AppBadge v-if="isConnected && isMinter" variant="success" dot size="sm">
          Authorized Minter
        </AppBadge>
        <AppBadge v-else-if="isConnected" variant="default" size="sm">
          Standard User (Read / Buy Only)
        </AppBadge>
        <AppBadge v-else variant="default" size="sm">
          Not Connected
        </AppBadge>
      </div>

      <div v-if="isConnected && isMinter" class="flex flex-col gap-3">
        <AppButton
          variant="primary"
          block
          :loading="isMinting"
          @click="mintTokens"
        >
          {{ isMinting ? "កំពុងដំណើរការ Mint លើ Sepolia..." : `Admin Mint 100 ${tokenSymbol}` }}
        </AppButton>

        <div ref="alertRef" v-if="txHash || mintError">
          <div
            v-if="txHash"
            class="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2"
          >
            <span class="inline-flex items-center gap-1.5">
              <CircleCheck class="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Mint 100 {{ tokenSymbol }} ជោគជ័យ!</span>
            </span>
            <a
              :href="`https://sepolia.etherscan.io/tx/${txHash}`"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium text-xs no-underline"
            >
              <span>មើល Transaction</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>

          <div
            v-if="mintError"
            class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2"
          >
            <CircleX class="w-4 h-4 shrink-0" />
            <span>{{ mintError }}</span>
          </div>
        </div>
      </div>
    </div>
  </AppCard>
</template>
