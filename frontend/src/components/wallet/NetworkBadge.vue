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
  <div class="inline-flex items-center gap-2">
    <AppBadge v-if="isSupported" variant="info" dot size="md">
      {{ chainName }}
    </AppBadge>

    <div v-else-if="chainId" class="inline-flex items-center gap-1.5">
      <AppBadge variant="danger" dot size="md">
        Wrong Network (ID: {{ chainId }})
      </AppBadge>
      <button
        class="bg-amber-500 hover:opacity-90 text-slate-950 font-bold px-2 py-0.5 rounded text-xs transition-opacity cursor-pointer border-none"
        @click="$emit('switchNetwork')"
      >
        ប្តូរទៅ Sepolia
      </button>
    </div>

    <AppBadge v-else variant="default" size="md">
      Disconnected
    </AppBadge>
  </div>
</template>
