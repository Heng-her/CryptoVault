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
    chainName: "Sepolia",
  }
);

defineEmits<{
  (e: "switchNetwork"): void;
}>();

const isSupported = computed(() => props.chainId === SEPOLIA_CHAIN_ID);
</script>

<template>
  <div class="inline-flex items-center gap-2">
    <AppBadge v-if="isSupported" variant="success" dot size="md">
      {{ chainName }}
    </AppBadge>

    <div v-else-if="chainId" class="inline-flex items-center gap-1.5">
      <AppBadge variant="danger" dot size="md">
        Wrong Network ({{ chainId }})
      </AppBadge>
      <button
        type="button"
        class="bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-medium px-2.5 py-1 rounded-lg text-xs cursor-pointer"
        @click="$emit('switchNetwork')"
      >
        Switch to Sepolia
      </button>
    </div>

    <AppBadge v-else variant="default" size="md">
      Sepolia (Read-Only)
    </AppBadge>
  </div>
</template>
