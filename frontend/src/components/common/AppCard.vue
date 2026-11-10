<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    icon?: string;
    loading?: boolean;
    error?: string | null;
    noPadding?: boolean;
    highlight?: boolean;
    interactive?: boolean;
  }>(),
  {
    title: "",
    subtitle: "",
    icon: "",
    loading: false,
    error: null,
    noPadding: false,
    highlight: false,
    interactive: false,
  }
);
</script>

<template>
  <div :class="['app-card', { highlight, 'no-padding': noPadding, interactive }]">
    <!-- Header -->
    <div v-if="title || $slots.header || $slots['header-actions']" class="card-header">
      <slot name="header">
        <div class="card-title-group">
          <span v-if="icon" class="card-icon">{{ icon }}</span>
          <div>
            <h3 v-if="title" class="card-title">{{ title }}</h3>
            <p v-if="subtitle" class="card-subtitle">{{ subtitle }}</p>
          </div>
        </div>
      </slot>
      <div v-if="$slots['header-actions']" class="card-actions">
        <slot name="header-actions" />
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="card-error">
      <span>⚠️ {{ error }}</span>
    </div>

    <!-- Loading Skeleton State -->
    <div v-else-if="loading" class="card-skeleton">
      <div class="skeleton-line long"></div>
      <div class="skeleton-line medium"></div>
      <div class="skeleton-line short"></div>
    </div>

    <!-- Card Content -->
    <div v-else class="card-body">
      <slot />
    </div>

    <!-- Footer -->
    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.app-card {
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid #1e293b;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.app-card.interactive {
  cursor: pointer;
}

.app-card.interactive:hover {
  transform: translateY(-2px);
  border-color: rgba(56, 189, 248, 0.35);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(56, 189, 248, 0.08);
}

.app-card.highlight {
  border-color: rgba(56, 189, 248, 0.35);
  box-shadow: 0 8px 30px rgba(56, 189, 248, 0.08);
}

.app-card.no-padding {
  padding: 0;
}

.app-card.no-padding .card-header,
.app-card.no-padding .card-body,
.app-card.no-padding .card-footer {
  padding: 20px 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-icon {
  font-size: 1.6rem;
}

.card-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 700;
  color: #f8fafc;
}

.card-subtitle {
  margin: 2px 0 0;
  font-size: 0.8rem;
  color: #94a3b8;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-error {
  padding: 12px 16px;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #fca5a5;
  border-radius: 10px;
  font-size: 0.85rem;
}

.card-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 0;
}

.skeleton-line {
  height: 14px;
  background: linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;
}

.skeleton-line.long {
  width: 90%;
}

.skeleton-line.medium {
  width: 65%;
}

.skeleton-line.short {
  width: 40%;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.card-footer {
  border-top: 1px solid #1e293b;
  padding-top: 16px;
}
</style>

