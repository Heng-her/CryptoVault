<script setup lang="ts">
import { ref, nextTick } from "vue";
import { Copy, Check, ExternalLink } from "@lucide/vue";
import { formatAddress, copyToClipboard } from "../../utils/formatters";
import { gsap, prefersReducedMotion } from "../../composables/useGsap";

const props = withDefaults(
  defineProps<{
    address: string;
    digits?: number;
    showCopy?: boolean;
    showExplorer?: boolean;
    label?: string;
  }>(),
  {
    digits: 4,
    showCopy: true,
    showExplorer: true,
    label: "",
  }
);

const emit = defineEmits<{
  (e: "copied", address: string): void;
}>();

const copied = ref(false);
const badgeRef = ref<HTMLElement | null>(null);

const handleCopy = async () => {
  const success = await copyToClipboard(props.address);
  if (success) {
    copied.value = true;
    emit("copied", props.address);

    await nextTick();
    if (badgeRef.value && !prefersReducedMotion()) {
      gsap.fromTo(
        badgeRef.value,
        { scale: 0.6, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(1.7)" }
      );
    }

    setTimeout(() => {
      copied.value = false;
    }, 1800);
  }
};
</script>

<template>
  <div class="inline-flex items-center gap-1.5">
    <span v-if="label" class="text-xs text-slate-500 font-medium">{{ label }}</span>

    <div class="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1">
      <span class="font-mono text-xs text-slate-700 font-medium" :title="address">
        {{ formatAddress(address, digits) }}
      </span>

      <button
        v-if="showCopy"
        type="button"
        class="bg-transparent border-none text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 p-1 rounded cursor-pointer inline-flex items-center justify-center"
        :title="copied ? 'បានចម្លង!' : 'ចម្លង Address'"
        @click="handleCopy"
      >
        <span v-if="copied" ref="badgeRef" class="text-emerald-600 inline-flex">
          <Check class="w-3.5 h-3.5" />
        </span>
        <Copy v-else class="w-3.5 h-3.5" />
      </button>

      <a
        v-if="showExplorer"
        :href="`https://sepolia.etherscan.io/address/${address}`"
        target="_blank"
        rel="noopener noreferrer"
        class="text-slate-500 hover:text-blue-600 hover:bg-slate-200/70 p-1 rounded inline-flex items-center justify-center no-underline"
        title="មើលលើ Etherscan"
      >
        <ExternalLink class="w-3.5 h-3.5" />
      </a>
    </div>
  </div>
</template>
