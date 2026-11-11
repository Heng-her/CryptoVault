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

const cvgBalanceNum = ref(0);
const totalSupplyNum = ref(0);
const ethReserveNum = ref(0);
const cvgReserveNum = ref(0);
const isLoading = ref(false);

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

watch(account, () => {
  fetchOverviewData();
});

onMounted(() => {
  fetchOverviewData();
});

const quickLinks = [
  {
    to: "/token",
    icon: Coins,
    title: "CVG Token & Sale",
    desc: "ពិនិត្យសមតុល្យ ទិញកាក់ CVG ជាមួយ ETH និង Mint សម្រាប់ Admin",
  },
  {
    to: "/swap",
    icon: ArrowLeftRight,
    title: "DEX Swap (AMM)",
    desc: "ដោះដូរទ្វេទិស ETH ↔ CVG ជាមួយ Pool Reserves និង Slippage Protection",
  },
  {
    to: "/oracle",
    icon: TrendingUp,
    title: "Oracle & Risk Engine",
    desc: "មើលតម្លៃ Chainlink ETH/USD ផ្ទាល់ និងតេស្ត Circuit Breaker",
  },
  {
    to: "/treasury",
    icon: ShieldCheck,
    title: "Safe Multisig & Contracts",
    desc: "ពិនិត្យ Safe 2-of-3 Owners, Threshold និងអាសយដ្ឋាន Contracts លើ Sepolia",
  },
];
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      title="ទិដ្ឋភាពទូទៅ (Vault Overview)"
      description="សង្ខេបទិន្នន័យបច្ចុប្បន្នលើ Ethereum Sepolia Testnet និងផ្លូវកាត់ទៅកាន់មុខងារនីមួយៗ"
      badge-text="Sepolia Testnet"
      action-label="Refresh"
      :action-icon="RefreshCw"
      :action-loading="isLoading"
      @action-click="fetchOverviewData"
    />

    <!-- Top Summary Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
        <span class="text-xs font-medium text-slate-500">សមតុល្យ ETH របស់អ្នក</span>
        <WalletBalance
          v-if="isConnected"
          :balance="balance"
          symbol="ETH"
          :usd-value="ethUsdValue"
          :decimals="4"
          size="md"
        />
        <span v-else class="text-sm font-medium text-slate-400">មិនទាន់ភ្ជាប់ Wallet</span>
      </div>

      <div class="gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
        <span class="text-xs font-medium text-slate-500">សមតុល្យ CVG របស់អ្នក</span>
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

      <div class="gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500">Chainlink ETH / USD</span>
        <span class="text-lg font-bold text-slate-900 font-mono">
          {{ ethPriceUsd > 0 ? `$${animatedEthPrice}` : "Loading..." }}
        </span>
        <span class="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
          <CircleCheck class="w-3.5 h-3.5 shrink-0" />
          <span>Live Sepolia Feed</span>
        </span>
      </div>

      <div class="gsap-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5">
        <span class="text-xs font-medium text-slate-500">DEX Liquidity Pool</span>
        <span class="text-sm font-bold text-slate-900 font-mono">
          {{ ethReserveNum.toFixed(4) }} ETH
        </span>
        <span class="text-xs text-slate-600 font-mono">
          {{ cvgReserveNum.toFixed(2) }} CVG
        </span>
      </div>
    </div>

    <!-- Quick Navigation Modules -->
    <AppCard
      class="gsap-card"
      title="មុខងារប្រព័ន្ធ (Workspace Modules)"
      subtitle="ជ្រើសរើសទំព័រខាងក្រោមដើម្បីអនុវត្តការងារនីមួយៗដាច់ដោយឡែក"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <RouterLink
          v-for="item in quickLinks"
          :key="item.to"
          :to="item.to"
          class="flex items-start justify-between gap-3 p-4 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 hover:border-slate-300 transition-colors no-underline"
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
          រាល់ចំណូលពីការលក់កាក់ CVG ត្រូវបានការពារដោយ Safe Multisig (2-of-3 Signatures) លើ Sepolia Testnet
        </span>
      </div>
      <RouterLink to="/treasury" class="no-underline">
        <AppButton variant="outline" size="sm" :icon="ArrowRight">មើល Safe Treasury</AppButton>
      </RouterLink>
    </div>
  </div>
</template>
