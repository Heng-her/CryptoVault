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
  return props.size === "sm" ? "text-[0.7rem] px-2 py-0.5" : "text-xs px-3 py-1";
});

const variantClasses = computed(() => {
  switch (props.variant) {
    case "success":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    case "warning":
      return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    case "danger":
      return "bg-red-500/15 text-red-400 border-red-500/30";
    case "info":
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    case "purple":
      return "bg-violet-500/15 text-violet-400 border-violet-500/30";
    case "default":
    default:
      return "bg-slate-700/30 text-slate-400 border-slate-700/50";
  }
});

const dotClasses = computed(() => {
  switch (props.variant) {
    case "success":
      return "bg-emerald-400 shadow-[0_0_6px_#10b981]";
    case "warning":
      return "bg-amber-400 shadow-[0_0_6px_#f59e0b]";
    case "danger":
      return "bg-red-400 shadow-[0_0_6px_#ef4444]";
    case "info":
      return "bg-sky-400 shadow-[0_0_6px_#38bdf8]";
    case "purple":
      return "bg-violet-400 shadow-[0_0_6px_#a78bfa]";
    case "default":
    default:
      return "bg-slate-400";
  }
});
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 font-semibold rounded-full border whitespace-nowrap leading-none',
      sizeClasses,
      variantClasses,
    ]"
  >
    <span v-if="dot" :class="['w-1.5 h-1.5 rounded-full shrink-0', dotClasses]"></span>
    <slot />
  </span>
</template>
