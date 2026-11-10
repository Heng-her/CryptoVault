<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { parseEther, formatEther } from "viem";
import { publicClient } from "../composables/useWeb3";
import {
  CONTRACT_ADDRESSES,
  RISK_CHECKER_ABI,
  PRICE_CONSUMER_ABI,
} from "../config/contracts";

const samplePriceInput = ref<string>("2250");
const referencePrice = ref<string>("Loading...");
const referencePriceRaw = ref<number>(2234);
const maxDeviationBps = ref<number>(500); // 500 bps = 5%
const currentDeviationBps = ref<number>(0);
const riskStatus = ref<number>(0); // 0 = SAFE, 1 = DEVIATION_EXCEEDED
const isChecking = ref(false);
const errorMessage = ref<string | null>(null);

const fetchInitialData = async () => {
  try {
    const [normPrice, threshold] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getNormalizedPrice",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.riskChecker,
        abi: RISK_CHECKER_ABI,
        functionName: "maxDeviationBps",
      }),
    ]);

    const refNum = Number(formatEther(normPrice));
    referencePriceRaw.value = refNum;
    referencePrice.value = refNum.toFixed(2);
    samplePriceInput.value = refNum.toFixed(0);
    maxDeviationBps.value = Number(threshold);

    await evaluateRisk();
  } catch (err: any) {
    console.error("Failed to load initial risk data:", err);
  }
};

const evaluateRisk = async () => {
  const priceVal = parseFloat(samplePriceInput.value);
  if (isNaN(priceVal) || priceVal <= 0) {
    errorMessage.value = "សូមបញ្ចូលតម្លៃជួញដូរវិជ្ជមាន (> 0)";
    return;
  }

  try {
    isChecking.value = true;
    errorMessage.value = null;

    const sampleWei = parseEther(priceVal.toString());

    // Call view inspectPriceRisk on-chain
    const [status, deviationBps] = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.riskChecker,
      abi: RISK_CHECKER_ABI,
      functionName: "inspectPriceRisk",
      args: [sampleWei],
    });

    riskStatus.value = Number(status);
    currentDeviationBps.value = Number(deviationBps);
  } catch (err: any) {
    errorMessage.value = err.shortMessage || err.message || "Failed to inspect price risk";
  } finally {
    isChecking.value = false;
  }
};

// Preset Quick Buttons
const applyPreset = (multiplier: number) => {
  const newPrice = referencePriceRaw.value * multiplier;
  samplePriceInput.value = newPrice.toFixed(0);
  evaluateRisk();
};

watch(samplePriceInput, () => {
  evaluateRisk();
});

onMounted(() => {
  fetchInitialData();
});
</script>

<template>
  <div class="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-5">
    <!-- Header -->
    <div class="flex justify-between items-center flex-wrap gap-3">
      <div class="flex items-center gap-3">
        <span class="text-2xl sm:text-3xl shrink-0">🚨</span>
        <div>
          <h3 class="m-0 text-base sm:text-lg font-bold text-slate-100">Circuit Breaker & Price-Risk Checker</h3>
          <p class="m-0 mt-0.5 text-xs text-slate-400">Threshold អតិបរមា: {{ (maxDeviationBps / 100).toFixed(1) }}% ({{ maxDeviationBps }} Bps)</p>
        </div>
      </div>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.riskChecker}`"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sky-400 text-xs px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 rounded-md transition-colors no-underline font-medium"
      >
        Contract ↗
      </a>
    </div>

    <!-- Live Risk Meter Badge -->
    <div
      :class="[
        'p-4 rounded-xl flex items-center justify-between flex-wrap gap-3 border transition-colors',
        riskStatus === 0
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          : 'bg-red-500/15 border-red-500/40 text-red-300'
      ]"
    >
      <div class="flex items-start gap-3">
        <span class="text-2xl shrink-0">{{ riskStatus === 0 ? '🛡️' : '⚠️' }}</span>
        <div>
          <h4 class="m-0 text-sm sm:text-base font-bold">
            {{ riskStatus === 0 ? 'ស្ថានភាព: SAFE (សុវត្ថិភាព)' : 'ស្ថានភាព: DEVIATION EXCEEDED (កេះ Circuit Breaker!)' }}
          </h4>
          <p class="m-0 mt-1 text-xs leading-relaxed opacity-90">
            {{ riskStatus === 0
              ? `គម្លាតតម្លៃ ${(currentDeviationBps / 100).toFixed(2)}% ស្ថិតក្នុងកម្រិតអនុញ្ញាត <= ${(maxDeviationBps / 100).toFixed(1)}%`
              : `គម្លាតតម្លៃ ${(currentDeviationBps / 100).toFixed(2)}% លើសកម្រិតកំណត់ ${(maxDeviationBps / 100).toFixed(1)}% - ប្រព័ន្ធ Revert ប្រតិបត្តិការ!`
            }}
          </p>
        </div>
      </div>
      <div
        :class="[
          'px-3 py-1.5 rounded-lg font-mono font-bold text-sm sm:text-base flex flex-col items-end shrink-0',
          riskStatus === 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
        ]"
      >
        <span>{{ (currentDeviationBps / 100).toFixed(2) }}%</span>
        <span class="text-[0.7rem] opacity-75 font-normal">({{ currentDeviationBps }} Bps)</span>
      </div>
    </div>

    <!-- Inputs & Comparison -->
    <div class="bg-slate-950/50 border border-slate-800/80 rounded-xl p-4 sm:p-5 flex flex-col gap-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 items-center">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-300">តម្លៃជួញដូរលើ Exchange (Sample Price $):</label>
          <div class="relative flex items-center bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 focus-within:border-sky-400 focus-within:ring-1 focus-within:ring-sky-400">
            <span class="text-slate-400 font-bold mr-2 text-sm">$</span>
            <input
              v-model="samplePriceInput"
              type="number"
              step="10"
              placeholder="ឧ. 2250"
              class="w-full bg-transparent border-none text-slate-100 font-mono text-sm sm:text-base outline-none p-0"
            />
          </div>
        </div>

        <div class="bg-slate-900/60 border border-slate-800 rounded-xl p-3 sm:p-3.5 flex flex-col gap-1">
          <span class="text-xs text-slate-400 font-medium">Oracle Reference Price:</span>
          <span class="text-sm sm:text-base font-bold text-sky-400 font-mono">${{ referencePrice }} USD</span>
        </div>
      </div>

      <!-- Quick Scenario Presets -->
      <div class="flex flex-col gap-2 pt-2 border-t border-slate-800/80">
        <span class="text-xs font-semibold text-slate-400">សាកល្បងសេណារីយ៉ូគំរូ (Quick Scenarios):</span>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            @click="applyPreset(1.02)"
            class="py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-center bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
          >
            ✅ ធម្មតា (+2%)
          </button>
          <button
            @click="applyPreset(1.045)"
            class="py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-center bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
          >
            ✅ ជិតដល់ព្រំដែន (+4.5%)
          </button>
          <button
            @click="applyPreset(1.15)"
            class="py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-center bg-red-500/10 hover:bg-red-500/20 text-red-300 border-red-500/30"
          >
            🚨 Pump ក្លែងបន្លំ (+15%)
          </button>
          <button
            @click="applyPreset(0.80)"
            class="py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer text-center bg-red-500/10 hover:bg-red-500/20 text-red-300 border-red-500/30"
          >
            🚨 Flash Crash / Dump (-20%)
          </button>
        </div>
      </div>
    </div>

    <div v-if="errorMessage" class="p-3 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm">
      ⚠️ {{ errorMessage }}
    </div>
  </div>
</template>
