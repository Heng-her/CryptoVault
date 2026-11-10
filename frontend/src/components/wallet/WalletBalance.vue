<script setup lang="ts">
import { computed } from "vue";
import { formatUsd } from "../../utils/formatters";
import { useAnimatedCounter } from "../../composables/useCounter";

const props = withDefaults(
  defineProps<{
    balance: string | number;
    symbol?: string;
    usdValue?: string | number;
    size?: "sm" | "md" | "lg";
    loading?: boolean;
    animate?: boolean;
    decimals?: number;
  }>(),
  {
    symbol: "ETH",
    usdValue: "",
    size: "md",
    loading: false,
    animate: true,
    decimals: 4,
  }
);

const { displayValue } = useAnimatedCounter(
  () => (props.animate ? Number(props.balance) || 0 : 0),
  { decimals: props.decimals, duration: 1.1 }
);

const renderedBalance = computed(() => {
  if (!props.animate) return String(props.balance);
  return displayValue.value;
});

const formattedUsd = computed(() => {
  if (!props.usdValue) return "";
  if (typeof props.usdValue === "string" && props.usdValue.startsWith("$")) {
    return props.usdValue;
  }
  return formatUsd(props.usdValue);
});

const sizeClasses = computed(() => {
  switch (props.size) {
    case "sm":
      return { num: "text-sm", sym: "text-xs", usd: "text-xs" };
    case "lg":
      return { num: "text-2xl sm:text-3xl", sym: "text-sm sm:text-base", usd: "text-sm sm:text-base" };
    case "md":
    default:
      return { num: "text-lg sm:text-xl", sym: "text-xs sm:text-sm", usd: "text-xs sm:text-sm" };
  }
});
</script>

<template>
  <div class="flex flex-col">
    <div v-if="loading" class="w-24 h-6 bg-slate-800 rounded animate-pulse"></div>

    <template v-else>
      <div class="inline-flex items-baseline gap-1">
        <span :class="['font-bold text-slate-100 font-mono', sizeClasses.num]">{{ renderedBalance }}</span>
        <span :class="['text-slate-400 font-semibold', sizeClasses.sym]">{{ symbol }}</span>
      </div>
      <div v-if="formattedUsd" :class="['text-sky-400 font-medium font-mono', sizeClasses.usd]">
        ≈ {{ formattedUsd }}
      </div>
    </template>
  </div>
</template>
