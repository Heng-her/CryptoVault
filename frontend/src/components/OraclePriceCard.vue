<script setup lang="ts">
import { ref, onMounted } from "vue";
import { formatEther } from "viem";
import { publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { CONTRACT_ADDRESSES, PRICE_CONSUMER_ABI } from "../config/contracts";

const { ethPriceUsd } = usePrice();
const livePrice = ref<string>("Loading...");
const lastUpdated = ref<string>("");
const maxStaleness = ref<string>("3600");
const isLoading = ref(false);
const error = ref<string | null>(null);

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
    livePrice.value = ethUsd.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    });

    const date = new Date(Number(updatedAt) * 1000);
    lastUpdated.value = date.toLocaleTimeString();
    maxStaleness.value = (Number(staleness) / 60).toFixed(0);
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
  <div class="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-5">
    <!-- Header -->
    <div class="flex justify-between items-center flex-wrap gap-3">
      <div class="flex items-center gap-3">
        <span class="text-2xl sm:text-3xl shrink-0">📈</span>
        <div>
          <h3 class="m-0 text-base sm:text-lg font-bold text-slate-100">Chainlink Price Oracle</h3>
          <p class="m-0 mt-0.5 text-xs text-slate-400">Official Ethereum Sepolia ETH/USD Feed</p>
        </div>
      </div>
      <button
        @click="fetchOraclePrice"
        :disabled="isLoading"
        class="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-colors border-none cursor-pointer font-medium disabled:opacity-50"
      >
        {{ isLoading ? '🔄 កំពុងទាញយក...' : '🔄 Refresh' }}
      </button>
    </div>

    <!-- Live Price Display -->
    <div class="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 sm:p-5 flex flex-col gap-1 items-start">
      <span class="text-xs text-slate-400 font-medium">តម្លៃបច្ចុប្បន្ន (Live Reference Price)</span>
      <div class="flex items-baseline gap-2 flex-wrap">
        <span class="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono tracking-tight">{{ livePrice }}</span>
        <span class="text-xs font-semibold text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">USD / ETH</span>
      </div>
      <span class="text-[0.7rem] sm:text-xs text-slate-500 mt-1">ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ: {{ lastUpdated || '...' }}</span>
    </div>

    <!-- Security Checklist -->
    <div class="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3.5 flex flex-col gap-2">
      <span class="text-xs font-semibold text-slate-300">🛡️ ការពារដោយ 4-Point Security Checks:</span>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-emerald-400 font-medium">
        <div class="flex items-center gap-1.5">✅ តម្លៃវិជ្ជមាន (&gt; 0)</div>
        <div class="flex items-center gap-1.5">✅ ជុំបញ្ចប់សព្វគ្រប់ (updatedAt != 0)</div>
        <div class="flex items-center gap-1.5">✅ មិនកកស្ទះ (&le; {{ maxStaleness }} នាទី)</div>
        <div class="flex items-center gap-1.5">✅ 18 Decimals Normalized</div>
      </div>
    </div>

    <!-- Footer Links -->
    <div class="flex items-center gap-3 flex-wrap pt-2 border-t border-slate-800">
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.priceConsumer}`"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sky-400 text-xs hover:underline font-medium"
      >
        Consumer Contract ↗
      </a>
      <a
        href="https://sepolia.etherscan.io/address/0x694AA1769357215DE4FAC081bf1f309aDC325306"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sky-400 text-xs hover:underline font-medium"
      >
        Chainlink Official Feed ↗
      </a>
    </div>

    <div v-if="error" class="p-3 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm">
      ⚠️ {{ error }}
    </div>
  </div>
</template>
