<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import type { OwnerInfo } from "../../types";
import { formatAddress } from "../../utils/formatters";
import { useGsapContext, prefersReducedMotion } from "../../composables/useGsap";

const props = withDefaults(
  defineProps<{
    current: number;
    threshold: number;
    owners?: OwnerInfo[];
    showList?: boolean;
  }>(),
  {
    owners: () => [],
    showList: false,
  }
);

const percentage = computed(() => {
  if (props.threshold === 0) return 0;
  return Math.min(100, Math.round((props.current / props.threshold) * 100));
});

const isMet = computed(() => props.current >= props.threshold);

const fillRef = ref<HTMLElement | null>(null);
const { initContext, gsap } = useGsapContext(fillRef);

const animateBar = () => {
  if (!fillRef.value) return;
  if (prefersReducedMotion()) {
    fillRef.value.style.width = `${percentage.value}%`;
    return;
  }

  initContext(() => {
    gsap.to(fillRef.value, {
      width: `${percentage.value}%`,
      duration: 0.8,
      ease: "power2.out",
    });
  });
};

watch(percentage, () => {
  animateBar();
});

onMounted(() => {
  animateBar();
});
</script>

<template>
  <div class="flex flex-col gap-1.5 w-full">
    <div class="flex justify-between items-center text-xs">
      <span class="text-slate-400">
        ការអនុម័តហត្ថលេខា (Signatures):
      </span>
      <span :class="['font-bold font-mono', isMet ? 'text-emerald-400' : 'text-amber-400']">
        {{ current }} / {{ threshold }}
      </span>
    </div>

    <!-- Bar -->
    <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
      <div
        ref="fillRef"
        class="h-full rounded-full transition-all duration-300"
        :class="isMet ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-amber-500 to-amber-400'"
        :style="{ width: '0%' }"
      ></div>
    </div>

    <!-- Signers List -->
    <div v-if="showList && owners.length > 0" class="flex gap-1.5 flex-wrap mt-1">
      <div
        v-for="(owner, idx) in owners"
        :key="owner.address"
        :class="[
          'inline-flex items-center gap-1 border rounded-md px-2 py-0.5 text-[0.7rem] transition-colors',
          owner.hasConfirmed
            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
            : 'bg-slate-950/80 border-slate-800 text-slate-400'
        ]"
        :title="owner.address"
      >
        <span class="text-xs">
          {{ owner.hasConfirmed ? "✅" : "⏳" }}
        </span>
        <span>
          {{ owner.name || `Owner ${idx + 1}` }}:
          {{ formatAddress(owner.address, 3) }}
        </span>
      </div>
    </div>
  </div>
</template>
