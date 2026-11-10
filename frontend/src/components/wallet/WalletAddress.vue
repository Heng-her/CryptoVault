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
  <div class="wallet-address-container">
    <span v-if="label" class="address-label">{{ label }}</span>

    <div class="address-pill">
      <span class="address-text" :title="address">
        {{ formatAddress(address, digits) }}
      </span>

      <!-- Copy Button -->
      <button
        v-if="showCopy"
        type="button"
        class="action-btn copy-btn"
        :title="copied ? 'បានចម្លង!' : 'ចម្លង Address'"
        @click="handleCopy"
      >
        <span v-if="copied" ref="badgeRef" class="copied-badge">✓</span>
        <span v-else>📋</span>
      </button>

      <!-- Explorer Link -->
      <a
        v-if="showExplorer"
        :href="`https://sepolia.etherscan.io/address/${address}`"
        target="_blank"
        rel="noopener noreferrer"
        class="action-btn explorer-link"
        title="មើលលើ Etherscan"
      >
        ↗
      </a>
    </div>
  </div>
</template>

<style scoped>
.wallet-address-container {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.address-label {
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 500;
}

.address-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 8px;
  padding: 3px 8px;
}

.address-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.85rem;
  color: #cbd5e1;
  font-weight: 500;
}

.action-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  padding: 2px 4px;
  border-radius: 4px;
  font-size: 0.8rem;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: all 0.15s;
}

.action-btn:hover {
  background: #1e293b;
  color: #38bdf8;
}

.copied-badge {
  color: #10b981;
  font-weight: bold;
}
</style>

