<script setup lang="ts">
import type { Component } from "vue";
import { TriangleExclamationPoint } from "@lucide/vue";

withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    icon?: Component;
    loading?: boolean;
    error?: string | null;
    noPadding?: boolean;
  }>(),
  {
    title: "",
    subtitle: "",
    icon: undefined,
    loading: false,
    error: null,
    noPadding: false,
  }
);
</script>

<template>
  <section class="bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col">
    <!-- Header -->
    <div
      v-if="title || $slots.header || $slots['header-actions']"
      class="flex justify-between items-start flex-wrap gap-3 border-b border-slate-100 px-5 py-4"
    >
      <slot name="header">
        <div class="flex items-center gap-2.5">
          <div
            v-if="icon"
            class="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0"
          >
            <component :is="icon" class="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 v-if="title" class="m-0 text-base font-semibold text-slate-900">{{ title }}</h3>
            <p v-if="subtitle" class="m-0 mt-0.5 text-xs text-slate-500">{{ subtitle }}</p>
          </div>
        </div>
      </slot>
      <div v-if="$slots['header-actions']" class="flex items-center gap-2">
        <slot name="header-actions" />
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="p-5">
      <div class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2">
        <TriangleExclamationPoint class="w-4 h-4 shrink-0" />
        <span>{{ error }}</span>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-else-if="loading" class="p-5 flex flex-col gap-3 animate-pulse">
      <div class="h-3.5 bg-slate-100 rounded w-11/12"></div>
      <div class="h-3.5 bg-slate-100 rounded w-2/3"></div>
      <div class="h-3.5 bg-slate-100 rounded w-5/12"></div>
    </div>

    <!-- Body -->
    <div v-else :class="noPadding ? '' : 'p-5 flex flex-col gap-4'">
      <slot />
    </div>

    <!-- Footer -->
    <div v-if="$slots.footer" class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 rounded-b-xl">
      <slot name="footer" />
    </div>
  </section>
</template>
