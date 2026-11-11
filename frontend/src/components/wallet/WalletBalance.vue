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
  { decimals: props.decimals, duration: 0.7 }
);

const renderedBalance = computed(() => {
  if (!props.animate) return String(props.balance);
  return displayValue.value;
});

const formattedUsd = computed(() => {
  if (!props.usdValue && props.usdValue !== 0) return "";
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
      return { num: "text-2xl", sym: "text-sm", usd: "text-xs" };
    case "md":
    default:
      return { num: "text-lg", sym: "text-xs", usd: "text-xs" };
  }
});
</script>

<template>
  <div class="flex flex-col">
    <div v-if="loading" class="w-24 h-6 bg-slate-100 rounded animate-pulse"></div>

    <template v-else>
      <div class="inline-flex items-baseline gap-1.5">
        <span :class="['font-bold text-slate-900 font-mono', sizeClasses.num]">{{ renderedBalance }}</span>
        <span :class="['text-slate-500 font-medium', sizeClasses.sym]">{{ symbol }}</span>
      </div>
      <div v-if="formattedUsd" :class="['text-slate-500 font-mono mt-0.5', sizeClasses.usd]">
        ≈ {{ formattedUsd }}
      </div>
    </template>
  </div>
</template>
