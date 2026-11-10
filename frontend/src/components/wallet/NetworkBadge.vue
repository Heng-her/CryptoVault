<script setup lang="ts">
import { computed } from "vue";
import AppBadge from "../common/AppBadge.vue";
import { SEPOLIA_CHAIN_ID } from "../../config/contracts";

const props = withDefaults(
  defineProps<{
    chainId?: number | null;
    chainName?: string;
  }>(),
  {
    chainId: null,
    chainName: "Sepolia Testnet",
  }
);

defineEmits<{
  (e: "switchNetwork"): void;
}>();

const isSupported = computed(() => {
  return props.chainId === SEPOLIA_CHAIN_ID;
});
</script>

<template>
  <div class="network-badge-wrapper">
    <AppBadge v-if="isSupported" variant="info" dot size="md">
      {{ chainName }}
    </AppBadge>

    <div v-else-if="chainId" class="unsupported-box">
      <AppBadge variant="danger" dot size="md">
        Wrong Network (ID: {{ chainId }})
      </AppBadge>
      <button class="switch-btn" @click="$emit('switchNetwork')">
        ប្តូរទៅ Sepolia
      </button>
    </div>

    <AppBadge v-else variant="default" size="md">
      Disconnected
    </AppBadge>
  </div>
</template>

<style scoped>
.network-badge-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.unsupported-box {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.switch-btn {
  background: #f59e0b;
  color: #0b0f19;
  border: none;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}

.switch-btn:hover {
  opacity: 0.9;
}
</style>

