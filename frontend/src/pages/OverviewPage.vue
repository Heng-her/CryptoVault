<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { formatEther } from "viem";
import {
  RefreshCw,
  Coins,
  ArrowLeftRight,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  CircleCheck,
} from "@lucide/vue";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { useAnimatedCounter } from "../composables/useCounter";
import { useUserRoles } from "../composables/useUserRoles";
import { animateStaggerList, animateFlash } from "../composables/useGsap";
import {
  CONTRACT_ADDRESSES,
  TOKEN_ABI,
  SWAP_ABI,
} from "../config/contracts";
import PageHeader from "../components/layout/PageHeader.vue";
import AppCard from "../components/common/AppCard.vue";
import AppButton from "../components/common/AppButton.vue";
import AppBadge from "../components/common/AppBadge.vue";
import WalletBalance from "../components/wallet/WalletBalance.vue";

const { account, balance, isConnected } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();
const { primaryRole, isCheckingRoles } = useUserRoles();

const cvgBalanceNum = ref(0);
const totalSupplyNum = ref(0);
const ethReserveNum = ref(0);
const cvgReserveNum = ref(0);
const isLoading = ref(false);
const statContainerRef = ref<HTMLElement | null>(null);

const { displayValue: animatedEthPrice } = useAnimatedCounter(() => ethPriceUsd.value, {
  decimals: 2,
  duration: 0.7,
});

const ethUsdValue = computed(() => {
  return ethPriceUsd.value > 0 ? formatUsd(Number(balance.value) * ethPriceUsd.value) : "";
});

const cvgUsdValue = computed(() => {
  return ethPriceUsd.value > 0 ? formatUsd(cvgBalanceNum.value * cvgPriceUsd.value) : "";
});

const fetchOverviewData = async () => {
  try {
    isLoading.value = true;

    const [, supply, eRes, tRes] = await Promise.all([
      fetchEthPrice(),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "totalSupply",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.swap,
        abi: SWAP_ABI,
        functionName: "ethReserve",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.swap,
        abi: SWAP_ABI,
        functionName: "tokenReserve",
      }),
    ]);

    totalSupplyNum.value = Number(formatEther(supply));
    ethReserveNum.value = Number(formatEther(eRes));
    cvgReserveNum.value = Number(formatEther(tRes));

    if (account.value) {
      const bal = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [account.value],
      });
      cvgBalanceNum.value = Number(formatEther(bal));
    } else {
      cvgBalanceNum.value = 0;
    }
  } catch (err) {
    console.error("Failed to fetch overview data:", err);
  } finally {
    isLoading.value = false;
  }
};

const handleRefresh = async () => {
  await fetchOverviewData();
  animateFlash(statContainerRef.value, "rgba(59, 130, 246, 0.12)");
};

watch(account, () => {
  fetchOverviewData();
});

onMounted(() => {
  fetchOverviewData();
  animateStaggerList(".stat-card-item", { y: 12, stagger: 0.06, duration: 0.35 });
  animateStaggerList(".quick-link-item", { y: 8, stagger: 0.05, duration: 0.35 });
});

const quickLinks = [
  {
    to: "/token",
    icon: Coins,
    title: "CVG Token & Sale",
    desc: "Check balances, buy CVG tokens with ETH, and mint tokens for Admin",
  },
  {
    to: "/swap",
    icon: ArrowLeftRight,
    title: "DEX Swap (AMM)",
    desc: "Two-way ETH ↔ CVG swaps with pool reserves and slippage protection",
  },
  {
    to: "/oracle",
    icon: TrendingUp,
    title: "Oracle & Risk Engine",
    desc: "Live Chainlink ETH/USD oracle feeds and circuit breaker testing",
  },
  {
    to: "/treasury",
    icon: ShieldCheck,
    title: "Safe Multisig & Contracts",
    desc: "Inspect Safe 2-of-3 owners, threshold, and verified contracts on Sepolia",
  },
];
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      title="Vault Overview"
      description="Summary of live metrics on Ethereum Sepolia Testnet and quick access to modules"
      badge-text="Sepolia Testnet"
      action-label="Refresh"
      :action-icon="RefreshCw"
      :action-loading="isLoading"
      @action-click="handleRefresh"
    />

    <!-- Top Summary Stats -->
    <div ref="statContainerRef" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 transition-colors rounded-xl">
      <div class="stat-card-item gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
        <span class="text-xs font-medium text-slate-500">Your ETH Balance</span>
        <WalletBalance
          v-if="isConnected"
          :balance="balance"
          symbol="ETH"
          :usd-value="ethUsdValue"
          :decimals="4"
          size="md"
        />
        <span v-else class="text-sm font-medium text-slate-400">Wallet Not Connected</span>
      </div>

      <div class="stat-card-item gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
        <span class="text-xs font-medium text-slate-500">Your CVG Balance</span>
        <WalletBalance
          v-if="isConnected"
          :balance="cvgBalanceNum"
          symbol="CVG"
          :usd-value="cvgUsdValue"
          :decimals="2"
          size="md"
        />
        <span v-else class="text-xs text-slate-500 font-mono">
          Supply: {{ totalSupplyNum.toLocaleString("en-US", { maximumFractionDigits: 0 }) }} CVG
        </span>
      </div>

      <div class="stat-card-item gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500">Chainlink ETH / USD</span>
        <span class="text-lg font-bold text-slate-900 font-mono">
          {{ ethPriceUsd > 0 ? `$${animatedEthPrice}` : "Loading..." }}
        </span>
        <span class="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
          <CircleCheck class="w-3.5 h-3.5 shrink-0" />
          <span>Live Sepolia Feed</span>
        </span>
      </div>

      <div class="stat-card-item gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500">DEX Liquidity Pool</span>
        <span class="text-sm font-bold text-slate-900 font-mono">
          {{ ethReserveNum.toFixed(4) }} ETH
        </span>
        <span class="text-xs text-slate-600 font-mono">
          {{ cvgReserveNum.toFixed(2) }} CVG
        </span>
      </div>
    </div>

    <!-- Connected Wallet Role & Permissions Card -->
    <div
      v-if="isConnected && account"
      class="gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div class="flex items-start sm:items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
          <ShieldCheck class="w-5 h-5" />
        </div>
        <div class="flex flex-col gap-0.5">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm font-bold text-slate-900">Connected Wallet Role:</span>
            <AppBadge :variant="primaryRole.badgeVariant" size="sm" dot>
              {{ isCheckingRoles ? "Checking Role..." : primaryRole.name }}
            </AppBadge>
          </div>
          <span class="text-xs text-slate-500">{{ primaryRole.description }}</span>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <span
          v-for="perm in primaryRole.permissions"
          :key="perm"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
        >
          <CircleCheck class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{{ perm }}</span>
        </span>
      </div>
    </div>

    <!-- Quick Navigation Modules -->
    <AppCard
      class="gsap-card"
      title="Workspace Modules"
      subtitle="Select a module below to interact with each protocol component"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <RouterLink
          v-for="item in quickLinks"
          :key="item.to"
          :to="item.to"
          class="quick-link-item flex items-start justify-between gap-3 p-4 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white hover:-translate-y-1 hover:shadow-md hover:border-slate-300 transition-all duration-200 no-underline"
        >
          <div class="flex items-start gap-3">
            <div class="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
              <component :is="item.icon" class="w-4.5 h-4.5" />
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-sm font-semibold text-slate-900">{{ item.title }}</span>
              <span class="text-xs text-slate-600 leading-relaxed">{{ item.desc }}</span>
            </div>
          </div>
          <ArrowRight class="w-4 h-4 text-slate-400 shrink-0 mt-1" />
        </RouterLink>
      </div>
    </AppCard>

    <!-- Safe Multisig Notice -->
    <div class="gsap-card bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-3">
        <AppBadge variant="info" dot>Safe 2-of-3</AppBadge>
        <span class="text-xs sm:text-sm text-slate-700">
          All proceeds from CVG token sales are secured by a Safe Multisig (2-of-3 signatures) on Sepolia Testnet
        </span>
      </div>
      <RouterLink to="/treasury" class="no-underline">
        <AppButton variant="outline" size="sm" :icon="ArrowRight">View Safe Treasury</AppButton>
      </RouterLink>
    </div>
  </div>
</template>
