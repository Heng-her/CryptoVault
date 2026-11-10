<script setup lang="ts">
import { ref, nextTick } from "vue";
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
        { scale: 0.4, opacity: 0, rotate: -20 },
        { scale: 1, opacity: 1, rotate: 0, duration: 0.35, ease: "back.out(2.2)" }
      );
    }

    setTimeout(() => {
      copied.value = false;
    }, 2000);
  }
};
</script>

<template>
  <div class="inline-flex items-center gap-1.5">
    <span v-if="label" class="text-xs text-slate-400 font-medium">{{ label }}</span>

    <div class="inline-flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-0.5">
      <span class="font-mono text-xs sm:text-sm text-slate-300 font-medium" :title="address">
        {{ formatAddress(address, digits) }}
      </span>

      <!-- Copy Button -->
      <button
        v-if="showCopy"
        type="button"
        class="bg-transparent border-none text-slate-400 hover:text-sky-400 hover:bg-slate-800 p-0.5 sm:px-1 rounded text-xs transition-colors cursor-pointer inline-flex items-center justify-center"
        :title="copied ? 'បានចម្លង!' : 'ចម្លង Address'"
        @click="handleCopy"
      >
        <span v-if="copied" ref="badgeRef" class="text-emerald-400 font-bold">✓</span>
        <span v-else>📋</span>
      </button>

      <!-- Explorer Link -->
      <a
        v-if="showExplorer"
        :href="`https://sepolia.etherscan.io/address/${address}`"
        target="_blank"
        rel="noopener noreferrer"
        class="bg-transparent text-slate-400 hover:text-sky-400 hover:bg-slate-800 p-0.5 sm:px-1 rounded text-xs transition-colors cursor-pointer inline-flex items-center justify-center no-underline"
        title="មើលលើ Etherscan"
      >
        ↗
      </a>
    </div>
  </div>
</template>
