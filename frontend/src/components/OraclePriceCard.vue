<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from "vue";
import { formatEther } from "viem";
import { TrendingUp, RefreshCw, Check, ExternalLink, TriangleExclamationPoint } from "@lucide/vue";
import { publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { useAnimatedCounter } from "../composables/useCounter";
import { animateFlash } from "../composables/useGsap";
import { CONTRACT_ADDRESSES, PRICE_CONSUMER_ABI } from "../config/contracts";
import AppCard from "./common/AppCard.vue";
import AppButton from "./common/AppButton.vue";

const { ethPriceUsd } = usePrice();
const ethUsdNum = ref<number>(0);
const lastUpdated = ref<string>("...");
const maxStaleness = ref<string>("60");
const isLoading = ref(false);
const error = ref<string | null>(null);
const priceBoxRef = ref<HTMLElement | null>(null);

const { displayValue: animatedPrice } = useAnimatedCounter(() => ethUsdNum.value, {
  decimals: 2,
  duration: 0.7,
});

const formattedLivePrice = computed(() => {
  return ethUsdNum.value > 0 ? `$${animatedPrice.value}` : "Loading...";
});

const fetchOraclePrice = async () => {
  try {
    isLoading.value = true;
    error.value = null;

    const [normalizedPrice, [, updatedAt], staleness] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getNormalizedPrice",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getLatestPriceWithChecks",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "maxStaleness",
      }),
    ]);

    const ethUsd = Number(formatEther(normalizedPrice));
    ethPriceUsd.value = ethUsd;
    ethUsdNum.value = ethUsd;

    const date = new Date(Number(updatedAt) * 1000);
    lastUpdated.value = date.toLocaleTimeString();
    maxStaleness.value = (Number(staleness) / 60).toFixed(0);

    await nextTick();
    animateFlash(priceBoxRef.value, "rgba(16, 185, 129, 0.2)");
  } catch (err: any) {
    error.value = err.shortMessage || err.message || "Failed to read price feed";
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchOraclePrice();
});
</script>

<template>
  <AppCard
    class="gsap-card"
    title="Chainlink Price Oracle"
    subtitle="Official Ethereum Sepolia ETH/USD Data Feed"
    :icon="TrendingUp"
  >
    <template #header-actions>
      <AppButton variant="outline" size="sm" :icon="RefreshCw" :loading="isLoading" @click="fetchOraclePrice">
        Refresh
      </AppButton>
    </template>

    <!-- Live Price -->
    <div ref="priceBoxRef" class="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col gap-1 transition-colors">
      <span class="text-xs font-medium text-slate-500">Live Reference Price</span>
      <div class="flex items-baseline gap-2 flex-wrap">
        <span class="text-2xl sm:text-3xl font-bold text-slate-900 font-mono">{{ formattedLivePrice }}</span>
        <span class="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
          USD / ETH
        </span>
      </div>
      <span class="text-xs text-slate-500 mt-1">Last Updated: {{ lastUpdated }}</span>
    </div>

    <!-- 4-Point Security Checks -->
    <div class="border border-slate-200 rounded-lg p-3.5 flex flex-col gap-2">
      <span class="text-xs font-semibold text-slate-700">Protected by 4-Point Security Checks:</span>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-emerald-700 font-medium">
        <div class="inline-flex items-center gap-1.5">
          <Check class="w-3.5 h-3.5 shrink-0" />
          <span>Positive Price (&gt; 0)</span>
        </div>
        <div class="inline-flex items-center gap-1.5">
          <Check class="w-3.5 h-3.5 shrink-0" />
          <span>Complete Round (updatedAt != 0)</span>
        </div>
        <div class="inline-flex items-center gap-1.5">
          <Check class="w-3.5 h-3.5 shrink-0" />
          <span>Fresh Data (&le; {{ maxStaleness }} min)</span>
        </div>
        <div class="inline-flex items-center gap-1.5">
          <Check class="w-3.5 h-3.5 shrink-0" />
          <span>18 Decimals Normalized</span>
        </div>
      </div>
    </div>

    <div v-if="error" class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2">
      <TriangleExclamationPoint class="w-4 h-4 shrink-0" />
      <span>{{ error }}</span>
    </div>

    <template #footer>
      <div class="flex items-center gap-4 flex-wrap text-xs">
        <a
          :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.priceConsumer}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium no-underline"
        >
          <span>Consumer Contract</span>
          <ExternalLink class="w-3.5 h-3.5" />
        </a>
        <a
          href="https://sepolia.etherscan.io/address/0x694AA1769357215DE4FAC081bf1f309aDC325306"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium no-underline"
        >
          <span>Chainlink Official Feed</span>
          <ExternalLink class="w-3.5 h-3.5" />
        </a>
      </div>
    </template>
  </AppCard>
</template>
