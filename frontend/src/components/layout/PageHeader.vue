<script setup lang="ts">
import AppBadge from "../common/AppBadge.vue";
import AppButton from "../common/AppButton.vue";

withDefaults(
  defineProps<{
    title: string;
    description?: string;
    badgeText?: string;
    actionLabel?: string;
    actionIcon?: string;
    actionLoading?: boolean;
    actionVariant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  }>(),
  {
    description: "",
    badgeText: "",
    actionLabel: "",
    actionIcon: "",
    actionLoading: false,
    actionVariant: "primary",
  }
);

defineEmits<{
  (e: "action-click"): void;
}>();
</script>

<template>
  <div class="flex justify-between items-end flex-wrap gap-4 pb-1 mb-4">
    <div class="flex flex-col gap-1">
      <div class="flex items-center gap-2.5">
        <h2 class="m-0 text-xl sm:text-2xl font-extrabold text-slate-100 leading-tight">{{ title }}</h2>
        <AppBadge v-if="badgeText" variant="info" size="sm">
          {{ badgeText }}
        </AppBadge>
      </div>
      <p v-if="description" class="m-0 text-xs sm:text-sm text-slate-400">{{ description }}</p>
    </div>

    <!-- Actions: either slot or prop button -->
    <div v-if="$slots.actions || actionLabel" class="flex items-center gap-2.5">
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
