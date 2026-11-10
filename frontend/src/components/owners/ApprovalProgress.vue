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
  <div class="approval-progress-wrapper">
    <div class="progress-header">
      <span class="progress-title">
        ការអនុម័តហត្ថលេខា (Signatures):
      </span>
      <span :class="['progress-stat', { 'is-met': isMet }]">
        {{ current }} / {{ threshold }}
      </span>
    </div>

    <!-- Bar -->
    <div class="progress-track">
      <div
        ref="fillRef"
        class="progress-fill"
        :class="{ 'fill-ready': isMet }"
        :style="{ width: '0%' }"
      ></div>
    </div>

    <!-- Signers List -->
    <div v-if="showList && owners.length > 0" class="signers-pills">
      <div
        v-for="(owner, idx) in owners"
        :key="owner.address"
        :class="['signer-pill', { confirmed: owner.hasConfirmed }]"
        :title="owner.address"
      >
        <span class="signer-icon">
          {{ owner.hasConfirmed ? "✅" : "⏳" }}
        </span>
        <span class="signer-name">
          {{ owner.name || `Owner ${idx + 1}` }}:
          {{ formatAddress(owner.address, 3) }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.approval-progress-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
}

.progress-title {
  color: #94a3b8;
}

.progress-stat {
  font-weight: 700;
  color: #f59e0b;
}

.progress-stat.is-met {
  color: #10b981;
}

.progress-track {
  width: 100%;
  height: 6px;
  background: #1e293b;
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
  border-radius: 999px;
  transition: width 0.3s ease;
}

.progress-fill.fill-ready {
  background: linear-gradient(90deg, #10b981, #34d399);
}

.signers-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.signer-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 0.72rem;
  color: #94a3b8;
}

.signer-pill.confirmed {
  border-color: rgba(16, 185, 129, 0.3);
  color: #10b981;
  background: rgba(16, 185, 129, 0.05);
}

.signer-icon {
  font-size: 0.75rem;
}
</style>

