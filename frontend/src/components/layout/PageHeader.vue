<script setup lang="ts">
import type { Component } from "vue";
import AppBadge from "../common/AppBadge.vue";
import AppButton from "../common/AppButton.vue";

withDefaults(
  defineProps<{
    title: string;
    description?: string;
    badgeText?: string;
    actionLabel?: string;
    actionIcon?: Component;
    actionLoading?: boolean;
    actionVariant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  }>(),
  {
    description: "",
    badgeText: "",
    actionLabel: "",
    actionIcon: undefined,
    actionLoading: false,
    actionVariant: "outline",
  }
);

defineEmits<{
  (e: "action-click"): void;
}>();
</script>

<template>
  <div class="flex justify-between items-end flex-wrap gap-3 pb-3 border-b border-slate-200">
    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2.5">
        <h2 class="m-0 text-lg sm:text-xl font-bold text-slate-900">{{ title }}</h2>
        <AppBadge v-if="badgeText" variant="info" size="sm">
          {{ badgeText }}
        </AppBadge>
      </div>
      <p v-if="description" class="m-0 text-xs sm:text-sm text-slate-600">{{ description }}</p>
    </div>

    <div v-if="$slots.actions || actionLabel" class="flex items-center gap-2">
      <slot name="actions">
        <AppButton
          v-if="actionLabel"
          :variant="actionVariant"
          size="sm"
          :icon="actionIcon"
          :loading="actionLoading"
          @click="$emit('action-click')"
        >
          {{ actionLabel }}
        </AppButton>
      </slot>
    </div>
  </div>
</template>
