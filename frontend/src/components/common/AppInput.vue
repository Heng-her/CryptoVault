<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string | number;
    label?: string;
    placeholder?: string;
    type?: string;
    disabled?: boolean;
    error?: string | null;
    helper?: string;
    prefix?: string;
    suffix?: string;
    inputmode?: "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
  }>(),
  {
    label: "",
    placeholder: "",
    type: "text",
    disabled: false,
    error: null,
    helper: "",
    prefix: "",
    suffix: "",
    inputmode: "text",
  }
);

defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();
</script>

<template>
  <div class="flex flex-col gap-1.5 w-full">
    <div v-if="label || $slots.header" class="flex justify-between items-center">
      <label v-if="label" class="text-xs font-semibold text-slate-400">{{ label }}</label>
      <slot name="header" />
    </div>

    <div
      :class="[
        'flex items-center bg-slate-950/80 border rounded-xl px-3 py-1 transition-all focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-400/20',
        error ? 'border-red-500' : 'border-slate-800',
        disabled ? 'opacity-60 cursor-not-allowed bg-slate-900' : ''
      ]"
    >
      <span v-if="prefix || $slots.prefix" class="text-xs text-slate-400 font-semibold mr-1.5 shrink-0">
        <slot name="prefix">{{ prefix }}</slot>
      </span>

      <input
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :disabled="disabled"
        :inputmode="inputmode"
        class="flex-1 bg-transparent border-none outline-none font-inherit text-sm sm:text-base text-slate-100 py-2 px-1 placeholder-slate-500 disabled:cursor-not-allowed"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />

      <span v-if="suffix || $slots.suffix" class="text-xs text-slate-400 font-semibold ml-1.5 shrink-0">
        <slot name="suffix">{{ suffix }}</slot>
      </span>
    </div>

    <div v-if="error" class="text-xs text-red-400 mt-0.5">{{ error }}</div>
    <div v-else-if="helper" class="text-xs text-slate-500 mt-0.5">{{ helper }}</div>
  </div>
</template>
