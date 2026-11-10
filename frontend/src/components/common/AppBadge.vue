<script setup lang="ts">
import type { BadgeVariant } from "../../types";

withDefaults(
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
</script>

<template>
  <span :class="['app-badge', `badge-${variant}`, `badge-${size}`]">
    <span v-if="dot" class="badge-dot"></span>
    <slot />
  </span>
</template>

<style scoped>
.app-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  border-radius: 9999px;
  border: 1px solid transparent;
  line-height: 1;
  white-space: nowrap;
}

.badge-sm {
  font-size: 0.7rem;
  padding: 3px 8px;
}

.badge-md {
  font-size: 0.78rem;
  padding: 5px 12px;
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

/* Variants */
.badge-default {
  background: rgba(148, 163, 184, 0.1);
  color: #94a3b8;
  border-color: rgba(148, 163, 184, 0.2);
}
.badge-default .badge-dot {
  background: #94a3b8;
}

.badge-success {
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  border-color: rgba(16, 185, 129, 0.3);
}
.badge-success .badge-dot {
  background: #10b981;
  box-shadow: 0 0 6px #10b981;
}

.badge-warning {
  background: rgba(245, 158, 11, 0.12);
  color: #f59e0b;
  border-color: rgba(245, 158, 11, 0.3);
}
.badge-warning .badge-dot {
  background: #f59e0b;
  box-shadow: 0 0 6px #f59e0b;
}

.badge-danger {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.3);
}
.badge-danger .badge-dot {
  background: #ef4444;
  box-shadow: 0 0 6px #ef4444;
}

.badge-info {
  background: rgba(56, 189, 248, 0.12);
  color: #38bdf8;
  border-color: rgba(56, 189, 248, 0.3);
}
.badge-info .badge-dot {
  background: #38bdf8;
  box-shadow: 0 0 6px #38bdf8;
}

.badge-purple {
  background: rgba(139, 92, 246, 0.12);
  color: #a78bfa;
  border-color: rgba(139, 92, 246, 0.3);
}
.badge-purple .badge-dot {
  background: #a78bfa;
  box-shadow: 0 0 6px #a78bfa;
}
</style>

