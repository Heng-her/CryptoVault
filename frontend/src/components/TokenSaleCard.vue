<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from "vue";
import { formatEther, parseEther } from "viem";
import { ShoppingCart, ExternalLink, CircleCheck, CircleX } from "@lucide/vue";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { CONTRACT_ADDRESSES, TOKEN_SALE_ABI } from "../config/contracts";
import AppCard from "./common/AppCard.vue";
import AppBadge from "./common/AppBadge.vue";
import AppButton from "./common/AppButton.vue";
import { gsap, prefersReducedMotion } from "../composables/useGsap";

const emit = defineEmits<{
  (e: "purchased"): void;
}>();

const { account, isConnected, getWalletClient, updateBalance } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();

const buyAmountEth = ref("0.005");
const saleRate = ref(1000);
const totalSold = ref("0");
const isBuying = ref(false);
const buyTxHash = ref<string | null>(null);
const buyError = ref<string | null>(null);
const feedbackRef = ref<HTMLElement | null>(null);

const estimatedTokens = computed(() => {
  return (Number(buyAmountEth.value) || 0) * saleRate.value;
});

const cvgPriceFormatted = computed(() => {
  return formatUsd(cvgPriceUsd.value, 4);
});

const fetchSaleInfo = async () => {
  try {
    const [rate, sold] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.tokenSale,
        abi: TOKEN_SALE_ABI,
        functionName: "rate",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.tokenSale,
        abi: TOKEN_SALE_ABI,
        functionName: "totalTokensSold",
      }),
    ]);

    saleRate.value = Number(rate);
    totalSold.value = Number(formatEther(sold)).toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });
  } catch (err) {
    console.error("Failed to fetch token sale info:", err);
  }
};

const buyTokens = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isBuying.value = true;
    buyError.value = null;
    buyTxHash.value = null;

    const ethStr = String(buyAmountEth.value || "0").trim();
    if (!ethStr || Number(ethStr) <= 0) {
      throw new Error("Please enter an ETH amount greater than 0");
    }

    const hash = await walletClient.writeContract({
      address: CONTRACT_ADDRESSES.tokenSale,
      abi: TOKEN_SALE_ABI,
      functionName: "buyTokens",
      args: [account.value],
      value: parseEther(ethStr),
    });

    buyTxHash.value = hash;
    await publicClient.waitForTransactionReceipt({ hash });
    await Promise.all([fetchSaleInfo(), updateBalance()]);
    emit("purchased");
  } catch (err: any) {
    buyError.value = err.shortMessage || err.message || "Purchase failed";
  } finally {
    isBuying.value = false;
    await nextTick();
    if (feedbackRef.value && !prefersReducedMotion()) {
      gsap.fromTo(
        feedbackRef.value,
        { y: 6, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.25, clearProps: "transform,opacity" }
      );
    }
  }
};

onMounted(() => {
  fetchSaleInfo();
  if (ethPriceUsd.value === 0) fetchEthPrice();
});
</script>

<template>
  <AppCard
    class="gsap-card"
    title="Buy CVG Tokens with Sepolia ETH"
    subtitle="CryptoVaultTokenSale • ETH proceeds route directly to Safe 2-of-3 Treasury"
    :icon="ShoppingCart"
  >
    <template #header-actions>
      <AppBadge variant="info" size="sm">
        1 ETH = {{ saleRate.toLocaleString() }} CVG
      </AppBadge>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.tokenSale}`"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium px-2 py-1 no-underline"
      >
        <span>Contract</span>
        <ExternalLink class="w-3.5 h-3.5" />
      </a>
    </template>

    <!-- Info Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs">
      <div class="flex flex-col gap-0.5">
        <span class="text-slate-500">Sale Rate</span>
        <span class="font-mono font-semibold text-slate-900">
          1 ETH = {{ saleRate.toLocaleString() }} CVG
          <span v-if="ethPriceUsd > 0" class="text-slate-500 font-normal">(1 CVG ≈ {{ cvgPriceFormatted }})</span>
        </span>
      </div>
      <div class="flex flex-col gap-0.5">
        <span class="text-slate-500">Total Sold</span>
        <span class="font-mono font-semibold text-slate-900">{{ totalSold }} CVG</span>
      </div>
    </div>

    <!-- Buy Form -->
    <div v-if="isConnected" class="flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <label class="text-xs font-semibold text-slate-700">ETH Amount to Pay:</label>
        <div class="relative flex items-center">
          <input
            v-model="buyAmountEth"
            type="text"
            inputmode="decimal"
            placeholder="0.005"
            class="w-full bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 rounded-lg px-3.5 py-2.5 pr-14 text-sm font-mono text-slate-900 outline-none"
          />
          <span class="absolute right-3.5 text-xs font-semibold text-slate-500 pointer-events-none">ETH</span>
        </div>
      </div>

      <div class="flex items-center justify-between px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm">
        <span class="text-slate-600">You Receive:</span>
        <span class="font-bold text-emerald-700 font-mono">
          ~{{ estimatedTokens.toLocaleString() }} CVG
          <span v-if="ethPriceUsd > 0" class="text-xs text-slate-500 font-normal ml-1">
            (≈ {{ formatUsd(estimatedTokens * cvgPriceUsd) }})
          </span>
        </span>
      </div>

      <AppButton
        variant="primary"
        block
        :loading="isBuying"
        :disabled="!buyAmountEth || Number(buyAmountEth) <= 0 || Number.isNaN(Number(buyAmountEth))"
        @click="buyTokens"
      >
        {{ isBuying ? "Processing purchase on Sepolia..." : "Buy CVG Now" }}
      </AppButton>

      <div ref="feedbackRef" v-if="buyTxHash || buyError">
        <div
          v-if="buyTxHash"
          class="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2"
        >
          <span class="inline-flex items-center gap-1.5">
            <CircleCheck class="w-4 h-4 shrink-0 text-emerald-600" />
            <span>Successfully purchased CVG tokens!</span>
          </span>
          <a
            :href="`https://sepolia.etherscan.io/tx/${buyTxHash}`"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium text-xs no-underline"
          >
            <span>View Tx on Etherscan</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </div>

        <div
          v-if="buyError"
          class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2"
        >
          <CircleX class="w-4 h-4 shrink-0" />
          <span>{{ buyError }}</span>
        </div>
      </div>
    </div>

    <div
      v-else
      class="text-center py-5 px-4 text-xs sm:text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-lg"
    >
      Please click "Connect MetaMask" in the top navigation bar to buy CVG tokens.
    </div>

    <template #footer>
      <div class="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500">
        <span>All ETH proceeds are automatically forwarded to the Safe Treasury</span>
        <a
          :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.safeTreasury}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium no-underline"
        >
          <span>Safe Treasury</span>
          <ExternalLink class="w-3.5 h-3.5" />
        </a>
      </div>
    </template>
  </AppCard>
</template>
