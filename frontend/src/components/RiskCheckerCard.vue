<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { parseEther, formatEther } from "viem";
import { ShieldExclamationPoint, ExternalLink, TriangleExclamationPoint } from "@lucide/vue";
import { publicClient } from "../composables/useWeb3";
import { gsap, prefersReducedMotion } from "../composables/useGsap";
import {
  CONTRACT_ADDRESSES,
  RISK_CHECKER_ABI,
  PRICE_CONSUMER_ABI,
} from "../config/contracts";
import AppCard from "./common/AppCard.vue";
import AppBadge from "./common/AppBadge.vue";

const samplePriceInput = ref<string>("2250");
const referencePrice = ref<string>("Loading...");
const referencePriceRaw = ref<number>(2234);
const maxDeviationBps = ref<number>(500);
const currentDeviationBps = ref<number>(0);
const riskStatus = ref<number>(0);
const isChecking = ref(false);
const errorMessage = ref<string | null>(null);
const deviationBarRef = ref<HTMLElement | null>(null);
const statusBannerRef = ref<HTMLElement | null>(null);

const barPercent = computed(() => {
  const maxScale = Math.max(maxDeviationBps.value * 2, 1000);
  return Math.min(100, Math.round((currentDeviationBps.value / maxScale) * 100));
});

const updateBarAnimation = () => {
  if (!deviationBarRef.value) return;
  if (prefersReducedMotion()) {
    deviationBarRef.value.style.width = `${barPercent.value}%`;
    return;
  }

  gsap.to(deviationBarRef.value, {
    width: `${barPercent.value}%`,
    duration: 0.4,
    ease: "power2.out",
    overwrite: "auto",
  });
};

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
  } catch (err) {
    console.error("Failed to load initial risk data:", err);
  }
};

const evaluateRisk = async () => {
  const priceVal = parseFloat(samplePriceInput.value);
  if (isNaN(priceVal) || priceVal <= 0) {
    errorMessage.value = "Please enter a positive exchange price (> 0)";
    return;
  }

  try {
    isChecking.value = true;
    errorMessage.value = null;

    const sampleWei = parseEther(priceVal.toString());
    const [status, deviationBps] = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.riskChecker,
      abi: RISK_CHECKER_ABI,
      functionName: "inspectPriceRisk",
      args: [sampleWei],
    });

    riskStatus.value = Number(status);
    currentDeviationBps.value = Number(deviationBps);
    updateBarAnimation();
  } catch (err: any) {
    errorMessage.value = err.shortMessage || err.message || "Failed to inspect price risk";
  } finally {
    isChecking.value = false;
  }
};

const applyPreset = (multiplier: number) => {
  const newPrice = referencePriceRaw.value * multiplier;
  samplePriceInput.value = newPrice.toFixed(0);
};

watch(samplePriceInput, () => {
  evaluateRisk();
});

watch(riskStatus, (newVal, oldVal) => {
  if (newVal !== oldVal && statusBannerRef.value && !prefersReducedMotion()) {
    gsap.fromTo(
      statusBannerRef.value,
      { scale: 0.97, opacity: 0.75 },
      { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.5)", clearProps: "transform,opacity" }
    );
  }
});

onMounted(() => {
  fetchInitialData();
});
</script>

<template>
  <AppCard
    class="gsap-card"
    title="Circuit Breaker & Price-Risk Checker"
    :subtitle="`Max Threshold: ${(maxDeviationBps / 100).toFixed(1)}% (${maxDeviationBps} Bps)`"
    :icon="ShieldExclamationPoint"
  >
    <template #header-actions>
      <AppBadge :variant="riskStatus === 0 ? 'success' : 'danger'" dot size="sm">
        {{ riskStatus === 0 ? "SAFE" : "TRIGGERED" }}
      </AppBadge>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.riskChecker}`"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium px-2 py-1 no-underline"
      >
        <span>Contract</span>
        <ExternalLink class="w-3.5 h-3.5" />
      </a>
    </template>

    <!-- Status Banner -->
    <div
      ref="statusBannerRef"
      :class="[
        'p-4 rounded-lg flex items-center justify-between flex-wrap gap-3 border',
        riskStatus === 0
          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
          : 'bg-red-50 border-red-200 text-red-900',
      ]"
    >
      <div class="flex flex-col gap-1">
        <h4 class="m-0 text-sm font-bold">
          {{
            riskStatus === 0
              ? "Status: SAFE (Normal)"
              : "Status: DEVIATION EXCEEDED (Circuit Breaker Triggered!)"
          }}
        </h4>
        <p class="m-0 text-xs opacity-90">
          {{
            riskStatus === 0
              ? `Price deviation ${(currentDeviationBps / 100).toFixed(2)}% is within allowed limit <= ${(maxDeviationBps / 100).toFixed(1)}%`
              : `Price deviation ${(currentDeviationBps / 100).toFixed(2)}% exceeds threshold ${(maxDeviationBps / 100).toFixed(1)}% — Transaction reverted!`
          }}
        </p>
      </div>

      <div class="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-mono font-bold text-sm text-right shrink-0">
        <div>{{ (currentDeviationBps / 100).toFixed(2) }}%</div>
        <div class="text-[0.7rem] text-slate-500 font-normal">{{ currentDeviationBps }} Bps</div>
      </div>
    </div>

    <!-- Deviation Bar -->
    <div class="flex flex-col gap-1.5">
      <div class="flex justify-between text-xs text-slate-500">
        <span>0%</span>
        <span>Safe Boundary ({{ (maxDeviationBps / 100).toFixed(1) }}%)</span>
        <span>{{ ((maxDeviationBps * 2) / 100).toFixed(1) }}%+</span>
      </div>
      <div class="relative w-full h-2.5 bg-slate-100 border border-slate-200 rounded-full overflow-hidden">
        <div
          ref="deviationBarRef"
          :class="riskStatus === 0 ? 'bg-emerald-500' : 'bg-red-500'"
          class="h-full rounded-full"
          style="width: 0%"
        ></div>
        <div class="absolute top-0 bottom-0 left-1/2 w-0.5 bg-slate-400" title="Threshold 5%"></div>
      </div>
    </div>

    <!-- Input & Reference -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
      <div class="flex flex-col gap-1.5">
        <label class="text-xs font-semibold text-slate-700">Exchange Traded Price (Sample Price):</label>
        <div class="flex items-center bg-white border border-slate-300 rounded-lg px-3 py-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15">
          <span class="text-slate-500 font-semibold mr-2 text-sm">$</span>
          <input
            v-model="samplePriceInput"
            type="number"
            step="10"
            placeholder="e.g. 2250"
            class="w-full bg-transparent border-none text-slate-900 font-mono text-sm outline-none p-0"
          />
        </div>
      </div>

      <div class="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 flex flex-col gap-0.5">
        <span class="text-xs text-slate-500">Oracle Reference Price</span>
        <span class="text-sm font-bold text-slate-900 font-mono">${{ referencePrice }} USD</span>
      </div>
    </div>

    <!-- Quick Presets -->
    <div class="flex flex-col gap-2 pt-2 border-t border-slate-100">
      <span class="text-xs font-semibold text-slate-600">Quick Test Scenarios:</span>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          class="py-2 px-2.5 rounded-lg text-xs font-medium border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 cursor-pointer"
          @click="applyPreset(1.02)"
        >
          Normal (+2%)
        </button>
        <button
          type="button"
          class="py-2 px-2.5 rounded-lg text-xs font-medium border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 cursor-pointer"
          @click="applyPreset(1.045)"
        >
          Near Limit (+4.5%)
        </button>
        <button
          type="button"
          class="py-2 px-2.5 rounded-lg text-xs font-medium border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 cursor-pointer"
          @click="applyPreset(1.15)"
        >
          Pump (+15%)
        </button>
        <button
          type="button"
          class="py-2 px-2.5 rounded-lg text-xs font-medium border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 cursor-pointer"
          @click="applyPreset(0.8)"
        >
          Dump (-20%)
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2">
      <TriangleExclamationPoint class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>
  </AppCard>
</template>
