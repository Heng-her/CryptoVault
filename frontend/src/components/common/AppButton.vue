<script setup lang="ts">
import { ref } from "vue";
import type { ButtonVariant, ButtonSize } from "../../types";
import { useMagnetic } from "../../composables/useMagnetic";

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    block?: boolean;
    icon?: string;
    magnetic?: boolean;
  }>(),
  {
    variant: "primary",
    size: "md",
    loading: false,
    disabled: false,
    type: "button",
    block: false,
    icon: "",
    magnetic: false,
  }
);

defineEmits<{
  (e: "click", event: MouseEvent): void;
}>();

const btnRef = ref<HTMLButtonElement | null>(null);
useMagnetic(btnRef, { disabled: !props.magnetic, strength: 0.22 });
</script>

<template>
  <button
    ref="btnRef"
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'app-btn',
      `btn-${variant}`,
      `btn-${size}`,
      { 'btn-block': block, 'btn-loading': loading, 'is-magnetic': magnetic },
    ]"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="spinner" aria-hidden="true"></span>
    <span v-else-if="icon" class="btn-icon">{{ icon }}</span>
    <span class="btn-content">
      <slot />
    </span>
  </button>
</template>

<style scoped>
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: inherit;
  font-weight: 600;
  border-radius: 10px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  user-select: none;
}

.app-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.app-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none !important;
}

/* Sizes */
.btn-sm {
  padding: 6px 12px;
  font-size: 0.8rem;
  border-radius: 8px;
}

.btn-md {
  padding: 9px 16px;
  font-size: 0.9rem;
}

.btn-lg {
  padding: 12px 22px;
  font-size: 1rem;
  border-radius: 12px;
}

.btn-block {
  width: 100%;
}

/* Variants */
.btn-primary {
  background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.25);
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.95;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(2, 132, 199, 0.35);
}

.btn-secondary {
  background: #1e293b;
  color: #e2e8f0;
  border-color: #334155;
}

.btn-secondary:hover:not(:disabled) {
  background: #334155;
  color: #ffffff;
}

.btn-outline {
  background: transparent;
  color: #38bdf8;
  border-color: rgba(56, 189, 248, 0.4);
}

.btn-outline:hover:not(:disabled) {
  background: rgba(56, 189, 248, 0.1);
  border-color: #38bdf8;
}

.btn-danger {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  color: #ffffff;
}

.btn-danger:hover:not(:disabled) {
  opacity: 0.95;
  transform: translateY(-1px);
}

.btn-ghost {
  background: transparent;
  color: #94a3b8;
}

.btn-ghost:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.05);
  color: #f8fafc;
}

/* Spinner */
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

