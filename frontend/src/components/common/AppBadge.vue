<script setup lang="ts">
import { computed } from "vue";
import type { BadgeVariant } from "../../types";

const props = withDefaults(
  defineProps<{
    variant?: BadgeVariant;
    dot?: boolean;
    size?: "sm" | "md";
  }>(),
  {
    variant: "default",
    dot: false,
    size: "md",
  }
);

const sizeClasses = computed(() => {
  return props.size === "sm" ? "text-xs px-2 py-0.5" : "text-xs px-2.5 py-1";
});

const variantClasses = computed(() => {
  switch (props.variant) {
    case "success":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "warning":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "danger":
      return "bg-red-50 text-red-700 border-red-200";
    case "info":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "default":
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
});

const dotClasses = computed(() => {
  switch (props.variant) {
    case "success":
      return "bg-emerald-500";
    case "warning":
      return "bg-amber-500";
    case "danger":
      return "bg-red-500";
    case "info":
      return "bg-blue-500";
    case "default":
    default:
      return "bg-slate-400";
  }
});
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 font-medium rounded-full border whitespace-nowrap leading-none',
      sizeClasses,
      variantClasses,
    ]"
  >
    <span v-if="dot" :class="['w-1.5 h-1.5 rounded-full shrink-0', dotClasses]"></span>
    <slot />
  </span>
</template>
