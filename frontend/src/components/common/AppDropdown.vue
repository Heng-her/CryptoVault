<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { ChevronDown } from "@lucide/vue";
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
  <div ref="dropdownRef" class="relative inline-block">
    <div @click="toggle">
      <slot name="trigger" :selected-item="items.find((i) => i.id === selectedId)">
        <button
          type="button"
          :disabled="disabled"
          class="bg-white border border-slate-300 hover:border-slate-400 rounded-lg px-3 py-1.5 text-slate-700 flex items-center justify-between gap-2 cursor-pointer text-sm disabled:opacity-50"
        >
          <span class="truncate">
            {{ items.find((i) => i.id === selectedId)?.label || placeholder }}
          </span>
          <ChevronDown class="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>
      </slot>
    </div>

    <div
      v-if="isOpen"
      class="absolute right-0 top-[calc(100%+6px)] min-w-[200px] bg-white border border-slate-200 rounded-xl p-1.5 shadow-lg z-50 flex flex-col gap-0.5"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        :disabled="item.disabled"
        class="w-full bg-transparent border-none rounded-lg px-3 py-2 text-slate-700 flex items-center gap-2.5 cursor-pointer text-left text-xs sm:text-sm hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
        :class="{ 'bg-blue-50 text-blue-700 font-medium': item.id === selectedId }"
        @click="handleSelect(item)"
      >
        <component v-if="item.icon" :is="item.icon" class="w-4 h-4 text-slate-500 shrink-0" />
        <div class="flex flex-col">
          <span>{{ item.label }}</span>
          <span v-if="item.sublabel" class="text-[0.7rem] text-slate-400">{{ item.sublabel }}</span>
        </div>
      </button>
    </div>
  </div>
</template>
