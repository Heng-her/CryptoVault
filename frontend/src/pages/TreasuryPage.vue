<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from "vue";
import { formatEther } from "viem";
import { RefreshCw, ShieldCheck, Users, FileCode, ExternalLink } from "@lucide/vue";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { animateStaggerList, animateFlash } from "../composables/useGsap";
import { CONTRACT_ADDRESSES, SAFE_ABI, TOKEN_ABI } from "../config/contracts";
import type { OwnerInfo, ContractDirectoryItem } from "../types";
import PageHeader from "../components/layout/PageHeader.vue";
import AppCard from "../components/common/AppCard.vue";
import AppBadge from "../components/common/AppBadge.vue";
import OwnerCard from "../components/owners/OwnerCard.vue";
import WalletAddress from "../components/wallet/WalletAddress.vue";
import WalletBalance from "../components/wallet/WalletBalance.vue";

const { account } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();

const owners = ref<`0x${string}`[]>([]);
const threshold = ref<number>(2);
const safeNonce = ref<number>(0);
const safeEthBalance = ref<number>(0);
const safeCvgBalance = ref<number>(0);
const isLoading = ref(false);
const error = ref<string | null>(null);
const balanceCardRef = ref<HTMLElement | null>(null);

const ownerCards = computed<OwnerInfo[]>(() => {
  return owners.value.map((addr, idx) => ({
    address: addr,
    name: `Safe Owner #${idx + 1}`,
    isCurrentUser: !!account.value && addr.toLowerCase() === account.value.toLowerCase(),
  }));
});

const safeEthUsd = computed(() =>
  ethPriceUsd.value > 0 ? formatUsd(safeEthBalance.value * ethPriceUsd.value) : ""
);

const safeCvgUsd = computed(() =>
  ethPriceUsd.value > 0 ? formatUsd(safeCvgBalance.value * cvgPriceUsd.value) : ""
);

const contractsDirectory: ContractDirectoryItem[] = [
  {
    name: "CryptoVaultGovernanceToken (CVG)",
    role: "ERC-20 Token & RBAC (MINTER_ROLE)",
    address: CONTRACT_ADDRESSES.governanceToken,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.governanceToken}`,
  },
  {
    name: "CryptoVaultTokenSale",
    role: "Public Buy CVG with ETH",
    address: CONTRACT_ADDRESSES.tokenSale,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.tokenSale}`,
  },
  {
    name: "CryptoVaultSwap",
    role: "AMM DEX Pool (ETH ↔ CVG)",
    address: CONTRACT_ADDRESSES.swap,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.swap}`,
  },
  {
    name: "ChainlinkPriceConsumer",
    role: "ETH/USD Oracle + 4-Point Checks",
    address: CONTRACT_ADDRESSES.priceConsumer,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.priceConsumer}`,
  },
  {
    name: "ExchangePriceRiskChecker",
    role: "5% Deviation Circuit Breaker",
    address: CONTRACT_ADDRESSES.riskChecker,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.riskChecker}`,
  },
  {
    name: "Safe Multisig Treasury",
    role: "2-of-3 Multisignature Wallet",
    address: CONTRACT_ADDRESSES.safeTreasury,
    explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.safeTreasury}`,
    extraUrl: {
      label: "Safe App",
      url: `https://app.safe.global/home?safe=sep:${CONTRACT_ADDRESSES.safeTreasury}`,
    },
  },
];

const fetchSafeData = async () => {
  try {
    isLoading.value = true;
    error.value = null;

    const [safeOwners, safeThresh, nonceVal, ethBal, cvgBal] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.safeTreasury,
        abi: SAFE_ABI,
        functionName: "getOwners",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.safeTreasury,
        abi: SAFE_ABI,
        functionName: "getThreshold",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.safeTreasury,
        abi: SAFE_ABI,
        functionName: "nonce",
      }),
      publicClient.getBalance({ address: CONTRACT_ADDRESSES.safeTreasury }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [CONTRACT_ADDRESSES.safeTreasury],
      }),
    ]);

    owners.value = [...safeOwners];
    threshold.value = Number(safeThresh);
    safeNonce.value = Number(nonceVal);
    safeEthBalance.value = Number(formatEther(ethBal));
    safeCvgBalance.value = Number(formatEther(cvgBal));

    await nextTick();
    animateFlash(balanceCardRef.value, "rgba(59, 130, 246, 0.12)");
  } catch (err: any) {
    error.value = err.shortMessage || err.message || "Unable to fetch Safe data from Sepolia";
  } finally {
    isLoading.value = false;
  }
};

watch(owners, async (newOwners) => {
  if (newOwners.length > 0) {
    await nextTick();
    animateStaggerList(".owner-card-item", { x: -10, y: 0, stagger: 0.08, duration: 0.35 });
  }
});

onMounted(() => {
  fetchSafeData();
  if (ethPriceUsd.value === 0) fetchEthPrice();
  animateStaggerList(".contract-row-item", { x: -6, y: 0, stagger: 0.04, duration: 0.35 });
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      title="Safe Multisig Treasury &amp; Contracts"
      description="Live metrics for Safe 2-of-3 Treasury and all verified smart contracts on Sepolia Testnet"
      :badge-text="`${threshold}-of-${owners.length || 3} Multisig`"
      action-label="Refresh"
      :action-icon="RefreshCw"
      :action-loading="isLoading"
      @action-click="fetchSafeData"
    />

    <!-- Safe Summary & Balances -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
      <AppCard
        class="gsap-card lg:col-span-1"
        title="Safe Treasury Wallet"
        subtitle="Live On-Chain Data from Sepolia"
        :icon="ShieldCheck"
        :error="error"
      >
        <div class="flex flex-col gap-3">
          <div class="flex flex-col gap-1">
            <span class="text-xs text-slate-500">Safe Address</span>
            <WalletAddress :address="CONTRACT_ADDRESSES.safeTreasury" :digits="6" />
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span class="text-xs text-slate-500 block">Threshold</span>
              <span class="text-base font-bold text-slate-900 font-mono">
                {{ threshold }} / {{ owners.length || 3 }}
              </span>
            </div>
            <div class="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span class="text-xs text-slate-500 block">Current Nonce</span>
              <span class="text-base font-bold text-slate-900 font-mono">#{{ safeNonce }}</span>
            </div>
          </div>

          <div ref="balanceCardRef" class="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col gap-2 transition-colors">
            <span class="text-xs text-slate-500">Treasury Balance</span>
            <WalletBalance
              :balance="safeEthBalance"
              symbol="ETH"
              :usd-value="safeEthUsd"
              :decimals="4"
              size="sm"
            />
            <div class="border-t border-slate-200 pt-2">
              <WalletBalance
                :balance="safeCvgBalance"
                symbol="CVG"
                :usd-value="safeCvgUsd"
                :decimals="2"
                size="sm"
              />
            </div>
          </div>
        </div>

        <template #footer>
          <a
            :href="`https://app.safe.global/home?safe=sep:${CONTRACT_ADDRESSES.safeTreasury}`"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-semibold no-underline"
          >
            <span>Open in Official Safe App UI</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </template>
      </AppCard>

      <!-- Safe Owners List -->
      <AppCard
        class="gsap-card lg:col-span-2"
        title="Safe Signers (Owners)"
        :subtitle="`Requires at least ${threshold} of ${owners.length || 3} signers to execute`"
        :icon="Users"
        :loading="isLoading && owners.length === 0"
      >
        <div class="flex flex-col gap-2.5">
          <OwnerCard
            v-for="(owner, idx) in ownerCards"
            :key="owner.address"
            :owner="owner"
            :index="idx"
            class="owner-card-item"
          />
        </div>
      </AppCard>
    </div>

    <!-- Deployed Contracts Table -->
    <AppCard
      class="gsap-card"
      title="Sepolia Contracts Directory"
      subtitle="Verified and deployed smart contract addresses on Sepolia"
      :icon="FileCode"
      no-padding
    >
      <div class="w-full overflow-x-auto">
        <table class="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
              <th class="px-5 py-3 font-semibold">Contract</th>
              <th class="px-5 py-3 font-semibold">Role</th>
              <th class="px-5 py-3 font-semibold">Address</th>
              <th class="px-5 py-3 font-semibold text-right">Links</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="item in contractsDirectory"
              :key="item.address"
              class="contract-row-item hover:bg-slate-50/70 transition-colors"
            >
              <td class="px-5 py-3 font-semibold text-slate-900">{{ item.name }}</td>
              <td class="px-5 py-3 text-slate-600">
                <AppBadge variant="default" size="sm">{{ item.role }}</AppBadge>
              </td>
              <td class="px-5 py-3">
                <WalletAddress :address="item.address" :digits="5" :show-explorer="false" />
              </td>
              <td class="px-5 py-3 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-3 text-xs font-medium">
                  <a
                    v-if="item.extraUrl"
                    :href="item.extraUrl.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-blue-600 hover:underline no-underline"
                  >
                    <span>{{ item.extraUrl.label }}</span>
                    <ExternalLink class="w-3.5 h-3.5" />
                  </a>
                  <a
                    :href="item.explorerUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-blue-600 hover:underline no-underline"
                  >
                    <span>Etherscan</span>
                    <ExternalLink class="w-3.5 h-3.5" />
                  </a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppCard>
  </div>
</template>
