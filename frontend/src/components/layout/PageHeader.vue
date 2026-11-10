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
  <div class="page-header">
    <div class="title-area">
      <div class="title-line">
        <h2 class="main-title">{{ title }}</h2>
        <AppBadge v-if="badgeText" variant="info" size="sm">
          {{ badgeText }}
        </AppBadge>
      </div>
      <p v-if="description" class="sub-description">{{ description }}</p>
    </div>

    <!-- Actions: either slot or prop button -->
    <div v-if="$slots.actions || actionLabel" class="actions-area">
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

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 4px;
  margin-bottom: 16px;
}

.title-area {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.title-line {
  display: flex;
  align-items: center;
  gap: 10px;
}

.main-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  color: #f8fafc;
  line-height: 1.2;
}

.sub-description {
  margin: 0;
  font-size: 0.88rem;
  color: #94a3b8;
}

.actions-area {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
