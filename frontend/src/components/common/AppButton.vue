<script setup lang="ts">
import { ref, computed } from "vue";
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

const sizeClasses = computed(() => {
  switch (props.size) {
    case "sm":
      return "px-3 py-1.5 text-xs rounded-lg";
    case "lg":
      return "px-5 py-3 text-base rounded-xl";
    case "md":
    default:
      return "px-4 py-2 text-sm rounded-xl";
  }
});

const variantClasses = computed(() => {
  switch (props.variant) {
    case "secondary":
      return "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white";
    case "outline":
      return "bg-transparent text-sky-400 border-sky-400/40 hover:bg-sky-400/10 hover:border-sky-400";
    case "danger":
      return "bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-500 hover:to-rose-500 hover:-translate-y-0.5";
    case "ghost":
      return "bg-transparent text-slate-400 border-transparent hover:bg-white/5 hover:text-slate-100";
    case "primary":
    default:
      return "bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-lg shadow-sky-600/25 hover:from-sky-500 hover:to-blue-500 hover:-translate-y-0.5 hover:shadow-sky-600/40";
  }
});
</script>

<template>
  <button
    ref="btnRef"
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center gap-2 font-semibold border transition-all duration-200 cursor-pointer select-none whitespace-nowrap active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
      sizeClasses,
      variantClasses,
      { 'w-full': block }
    ]"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" aria-hidden="true"></span>
    <span v-else-if="icon" class="text-base shrink-0">{{ icon }}</span>
    <span class="truncate">
      <slot />
    </span>
  </button>
</template>
