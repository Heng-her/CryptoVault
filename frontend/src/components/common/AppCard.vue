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
  <div
    :class="[
      'bg-slate-900/80 backdrop-blur-md border rounded-2xl shadow-xl transition-all duration-200 flex flex-col',
      highlight ? 'border-sky-500/40 shadow-sky-500/10' : 'border-slate-800',
      interactive ? 'cursor-pointer hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-2xl' : '',
      noPadding ? '' : 'p-5 sm:p-6 gap-4'
    ]"
  >
    <!-- Header -->
    <div
      v-if="title || $slots.header || $slots['header-actions']"
      :class="['flex justify-between items-start flex-wrap gap-3', noPadding ? 'p-5 sm:p-6 pb-0' : '']"
    >
      <slot name="header">
        <div class="flex items-center gap-3">
          <span v-if="icon" class="text-2xl sm:text-3xl shrink-0">{{ icon }}</span>
          <div>
            <h3 v-if="title" class="m-0 text-base sm:text-lg font-bold text-slate-100">{{ title }}</h3>
            <p v-if="subtitle" class="m-0 mt-0.5 text-xs text-slate-400">{{ subtitle }}</p>
          </div>
        </div>
      </slot>
      <div v-if="$slots['header-actions']" class="flex items-center gap-2">
        <slot name="header-actions" />
      </div>
    </div>

    <!-- Error State -->
    <div
      v-if="error"
      :class="['p-3 sm:p-4 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm flex items-center gap-2', noPadding ? 'm-5 sm:m-6' : '']"
    >
      <span>⚠️ {{ error }}</span>
    </div>

    <!-- Loading Skeleton State -->
    <div v-else-if="loading" :class="['flex flex-col gap-3 py-2 animate-pulse', noPadding ? 'p-5 sm:p-6' : '']">
      <div class="h-3.5 bg-slate-800 rounded w-11/12"></div>
      <div class="h-3.5 bg-slate-800 rounded w-2/3"></div>
      <div class="h-3.5 bg-slate-800 rounded w-5/12"></div>
    </div>

    <!-- Card Content -->
    <div v-else :class="['flex flex-col gap-4', noPadding ? 'p-5 sm:p-6' : '']">
      <slot />
    </div>

    <!-- Footer -->
    <div
      v-if="$slots.footer"
      :class="['border-t border-slate-800 pt-4', noPadding ? 'p-5 sm:p-6 pt-4' : '']"
    >
      <slot name="footer" />
    </div>
  </div>
</template>
