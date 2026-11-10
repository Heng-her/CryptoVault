<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import type { DropdownItem } from "../../types";

const props = withDefaults(
  defineProps<{
    items: DropdownItem[];
    placeholder?: string;
    selectedId?: string | number;
    disabled?: boolean;
  }>(),
  {
    placeholder: "ជ្រើសរើស...",
    disabled: false,
  }
);

const emit = defineEmits<{
  (e: "select", item: DropdownItem): void;
}>();

const isOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

const toggle = () => {
  if (!props.disabled) {
    isOpen.value = !isOpen.value;
  }
};

const handleSelect = (item: DropdownItem) => {
  if (item.disabled) return;
  emit("select", item);
  if (item.action) item.action();
  isOpen.value = false;
};

const handleClickOutside = (e: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<template>
  <div ref="dropdownRef" class="relative inline-block w-full">
    <button
      type="button"
      :disabled="disabled"
      class="w-full bg-slate-950/80 border rounded-xl px-3.5 py-2.5 text-slate-100 flex items-center justify-between gap-2 cursor-pointer font-medium text-sm transition-all hover:border-sky-400 disabled:opacity-50 disabled:cursor-not-allowed"
      :class="isOpen ? 'border-sky-400 ring-2 ring-sky-400/20' : 'border-slate-800'"
      @click="toggle"
    >
      <slot name="trigger" :selected-item="items.find((i) => i.id === selectedId)">
        <span class="truncate">
          {{ items.find((i) => i.id === selectedId)?.label || placeholder }}
        </span>
        <span class="text-xs text-slate-400">▾</span>
      </slot>
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute top-[calc(100%+6px)] left-0 right-0 bg-slate-900 border border-slate-800 rounded-xl p-1.5 shadow-2xl z-50 flex flex-col gap-0.5 max-h-60 overflow-y-auto"
      >
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          :disabled="item.disabled"
          class="w-full bg-transparent border-none rounded-lg px-3 py-2 text-slate-300 flex items-center gap-2.5 cursor-pointer text-left text-xs sm:text-sm transition-all hover:bg-slate-800 hover:text-sky-400 disabled:opacity-40 disabled:cursor-not-allowed"
          :class="{ 'bg-sky-500/15 text-sky-400 font-semibold': item.id === selectedId }"
          @click="handleSelect(item)"
        >
          <span v-if="item.icon" class="text-base shrink-0">{{ item.icon }}</span>
          <div class="flex flex-col">
            <span class="font-medium">{{ item.label }}</span>
            <span v-if="item.sublabel" class="text-[0.7rem] text-slate-500">{{ item.sublabel }}</span>
          </div>
        </button>
      </div>
    </Transition>
  </div>
</template>
