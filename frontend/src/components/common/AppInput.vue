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
  <div class="app-input-group">
    <div v-if="label || $slots.header" class="input-header">
      <label v-if="label" class="input-label">{{ label }}</label>
      <slot name="header" />
    </div>

    <div :class="['input-wrapper', { 'has-error': !!error, 'is-disabled': disabled }]">
      <span v-if="prefix || $slots.prefix" class="input-prefix">
        <slot name="prefix">{{ prefix }}</slot>
      </span>

      <input
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :disabled="disabled"
        :inputmode="inputmode"
        class="input-field"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />

      <span v-if="suffix || $slots.suffix" class="input-suffix">
        <slot name="suffix">{{ suffix }}</slot>
      </span>
    </div>

    <div v-if="error" class="input-error">{{ error }}</div>
    <div v-else-if="helper" class="input-helper">{{ helper }}</div>
  </div>
</template>

<style scoped>
.app-input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.input-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #94a3b8;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 10px;
  padding: 4px 12px;
  transition: all 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.15);
}

.input-wrapper.has-error {
  border-color: #ef4444;
}

.input-wrapper.is-disabled {
  opacity: 0.6;
  cursor: not-allowed;
  background: #0f172a;
}

.input-field {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-family: inherit;
  font-size: 0.95rem;
  color: #f8fafc;
  padding: 8px 4px;
}

.input-field::placeholder {
  color: #475569;
}

.input-prefix,
.input-suffix {
  font-size: 0.85rem;
  color: #94a3b8;
  font-weight: 600;
}

.input-error {
  font-size: 0.75rem;
  color: #ef4444;
}

.input-helper {
  font-size: 0.75rem;
  color: #64748b;
}
</style>

