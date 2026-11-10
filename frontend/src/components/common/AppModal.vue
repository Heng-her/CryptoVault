<script setup lang="ts">
import { watch, onMounted, onUnmounted } from "vue";

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    title?: string;
    subtitle?: string;
    maxWidth?: string;
  }>(),
  {
    title: "",
    subtitle: "",
    maxWidth: "520px",
  }
);

const emit = defineEmits<{
  (e: "close"): void;
}>();

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === "Escape" && props.isOpen) {
    emit("close");
  }
};

watch(
  () => props.isOpen,
  (open) => {
    if (typeof document !== "undefined") {
      document.body.style.overflow = open ? "hidden" : "";
    }
  }
);

onMounted(() => {
  window.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeyDown);
  if (typeof document !== "undefined") {
    document.body.style.overflow = "";
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        @click.self="$emit('close')"
      >
        <div
          class="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          :style="{ maxWidth }"
        >
          <!-- Modal Header -->
          <div class="flex justify-between items-start p-5 sm:p-6 border-b border-slate-800">
            <div>
              <h3 v-if="title" class="m-0 text-base sm:text-lg font-bold text-slate-100">{{ title }}</h3>
              <p v-if="subtitle" class="m-0 mt-1 text-xs text-slate-400">{{ subtitle }}</p>
            </div>
            <button
              class="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
              @click="$emit('close')"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto max-h-[80vh]">
            <slot />
          </div>

          <!-- Modal Footer -->
          <div v-if="$slots.footer" class="p-4 sm:p-5 border-t border-slate-800 flex justify-end gap-3 bg-slate-950/40">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
