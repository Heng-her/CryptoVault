<script setup lang="ts">
import { computed, type Component } from "vue";
import type { ButtonVariant, ButtonSize } from "../../types";

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    block?: boolean;
    icon?: Component;
  }>(),
  {
    variant: "primary",
    size: "md",
    loading: false,
    disabled: false,
    type: "button",
    block: false,
    icon: undefined,
  }
);

defineEmits<{
  (e: "click", event: MouseEvent): void;
}>();

const sizeClasses = computed(() => {
  switch (props.size) {
    case "sm":
      return "px-3 py-1.5 text-xs rounded-lg";
    case "lg":
      return "px-5 py-2.5 text-sm rounded-lg";
    case "md":
    default:
      return "px-4 py-2 text-sm rounded-lg";
  }
});

const variantClasses = computed(() => {
  switch (props.variant) {
    case "secondary":
      return "bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200";
    case "outline":
      return "bg-white text-slate-700 border-slate-300 hover:bg-slate-50";
    case "danger":
      return "bg-red-600 text-white border-red-600 hover:bg-red-700";
    case "ghost":
      return "bg-transparent text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900";
    case "primary":
    default:
      return "bg-blue-600 text-white border-blue-600 hover:bg-blue-700";
  }
});
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center gap-2 font-medium border transition-colors duration-150 cursor-pointer select-none whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed',
      sizeClasses,
      variantClasses,
      { 'w-full': block },
    ]"
    @click="$emit('click', $event)"
  >
    <span
      v-if="loading"
      class="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0"
      aria-hidden="true"
    ></span>
    <component v-else-if="icon" :is="icon" class="w-4 h-4 shrink-0" />
    <span class="truncate">
      <slot />
    </span>
  </button>
</template>
