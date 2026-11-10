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
</script>

<template>
  <div :class="['wallet-balance-box', `size-${size}`]">
    <div v-if="loading" class="balance-skeleton"></div>

    <template v-else>
      <div class="balance-primary">
        <span class="balance-num">{{ renderedBalance }}</span>
        <span class="balance-sym">{{ symbol }}</span>
      </div>
      <div v-if="formattedUsd" class="balance-usd">
        ≈ {{ formattedUsd }}
      </div>
    </template>
  </div>
</template>

<style scoped>
.wallet-balance-box {
  display: flex;
  flex-direction: column;
}

.balance-primary {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.balance-num {
  font-weight: 700;
  color: #f8fafc;
}

.balance-sym {
  color: #94a3b8;
  font-weight: 600;
}

.balance-usd {
  color: #38bdf8;
  font-weight: 500;
}

/* Sizes */
.size-sm .balance-num {
  font-size: 0.95rem;
}
.size-sm .balance-sym {
  font-size: 0.75rem;
}
.size-sm .balance-usd {
  font-size: 0.75rem;
}

.size-md .balance-num {
  font-size: 1.25rem;
}
.size-md .balance-sym {
  font-size: 0.85rem;
}
.size-md .balance-usd {
  font-size: 0.85rem;
}

.size-lg .balance-num {
  font-size: 1.8rem;
}
.size-lg .balance-sym {
  font-size: 1rem;
}
.size-lg .balance-usd {
  font-size: 0.95rem;
}

.balance-skeleton {
  width: 100px;
  height: 24px;
  background: #1e293b;
  border-radius: 6px;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>

