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
  <div ref="dropdownRef" class="app-dropdown">
    <button
      type="button"
      :disabled="disabled"
      class="dropdown-trigger"
      :class="{ 'is-open': isOpen }"
      @click="toggle"
    >
      <slot name="trigger" :selected-item="items.find((i) => i.id === selectedId)">
        <span class="trigger-label">
          {{ items.find((i) => i.id === selectedId)?.label || placeholder }}
        </span>
        <span class="trigger-arrow">▾</span>
      </slot>
    </button>

    <Transition name="dropdown-slide">
      <div v-if="isOpen" class="dropdown-menu">
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          :disabled="item.disabled"
          :class="['menu-item', { active: item.id === selectedId }]"
          @click="handleSelect(item)"
        >
          <span v-if="item.icon" class="item-icon">{{ item.icon }}</span>
          <div class="item-text">
            <span class="item-label">{{ item.label }}</span>
            <span v-if="item.sublabel" class="item-sublabel">{{ item.sublabel }}</span>
          </div>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.app-dropdown {
  position: relative;
  display: inline-block;
  width: 100%;
}

.dropdown-trigger {
  width: 100%;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 10px;
  padding: 10px 14px;
  color: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.2s;
}

.dropdown-trigger:hover:not(:disabled) {
  border-color: #38bdf8;
}

.dropdown-trigger.is-open {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.15);
}

.dropdown-trigger:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.trigger-arrow {
  color: #94a3b8;
  font-size: 0.8rem;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 240px;
  overflow-y: auto;
}

.menu-item {
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  color: #cbd5e1;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  font-size: 0.85rem;
  transition: all 0.15s;
}

.menu-item:hover:not(:disabled) {
  background: #1e293b;
  color: #38bdf8;
}

.menu-item.active {
  background: rgba(56, 189, 248, 0.12);
  color: #38bdf8;
  font-weight: 600;
}

.menu-item:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.item-text {
  display: flex;
  flex-direction: column;
}

.item-sublabel {
  font-size: 0.72rem;
  color: #64748b;
}

/* Slide Transition */
.dropdown-slide-enter-active,
.dropdown-slide-leave-active {
  transition: all 0.15s ease-out;
}

.dropdown-slide-enter-from,
.dropdown-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>

