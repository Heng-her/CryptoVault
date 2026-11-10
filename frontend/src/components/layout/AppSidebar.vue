<script setup lang="ts">
import { ref, onMounted } from "vue";
import AppBadge from "../common/AppBadge.vue";
import { useGsapContext, prefersReducedMotion } from "../../composables/useGsap";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: string;
  badge?: number;
}

withDefaults(
  defineProps<{
    activeId?: string;
    isOpenMobile?: boolean;
    approvalsCount?: number;
  }>(),
  {
    activeId: "overview",
    isOpenMobile: false,
    approvalsCount: 0,
  }
);

const emit = defineEmits<{
  (e: "navigate", id: string): void;
  (e: "close-mobile"): void;
}>();

const navItems: SidebarNavItem[] = [
  { id: "overview", label: "Overview", icon: "🏛️" },
  { id: "wallet", label: "My Wallet", icon: "💳" },
  { id: "transactions", label: "Transactions", icon: "⚡" },
  { id: "approvals", label: "Approvals", icon: "✍️" },
  { id: "owners", label: "Owners", icon: "👥" },
  { id: "activity", label: "Activity", icon: "📜" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

const sidebarRef = ref<HTMLElement | null>(null);
const { initContext, gsap } = useGsapContext(sidebarRef);

onMounted(() => {
  if (prefersReducedMotion()) return;
  initContext(() => {
    gsap.from(".nav-link-item", {
      x: -10,
      opacity: 0,
      stagger: 0.04,
      duration: 0.4,
      ease: "power2.out",
    });
  });
});

const handleSelect = (id: string) => {
  emit("navigate", id);
  emit("close-mobile");
};
</script>

<template>
  <div>
    <!-- Mobile Backdrop Overlay -->
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpenMobile"
        class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
        @click="$emit('close-mobile')"
      ></div>
    </Transition>

    <!-- Sidebar Container -->
    <aside
      ref="sidebarRef"
      :class="[
        'fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300',
        isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      ]"
    >
      <!-- Sidebar Header / Logo -->
      <div class="p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
        <div class="flex items-center gap-3">
          <img src="/image.png" alt="CryptoVault Logo" class="w-9 h-9 rounded-full object-cover border border-sky-400/30" />
          <div class="flex flex-col">
            <span class="font-extrabold text-base text-slate-100 bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              CryptoVault
            </span>
            <span class="text-[0.65rem] text-sky-400 font-semibold tracking-wider uppercase">Safe 2-of-3</span>
          </div>
        </div>
        <!-- Close button visible only on mobile -->
        <button
          type="button"
          class="md:hidden text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800 text-sm cursor-pointer border-none"
          aria-label="Close navigation"
          @click="$emit('close-mobile')"
        >
          ✕
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="p-3 flex flex-col gap-1 overflow-y-auto flex-1">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          :class="[
            'nav-link-item flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer border-none text-left',
            activeId === item.id
              ? 'bg-indigo-600/20 text-sky-400 border border-sky-400/20'
              : 'text-slate-400 bg-transparent hover:bg-slate-800/70 hover:text-slate-200'
          ]"
          @click="handleSelect(item.id)"
        >
          <div class="flex items-center gap-3">
            <span class="text-base shrink-0">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </div>

          <!-- Approvals Count Badge -->
          <AppBadge
            v-if="item.id === 'approvals' && (approvalsCount || 0) > 0"
            variant="warning"
            size="sm"
          >
            {{ approvalsCount }}
          </AppBadge>
        </button>
      </nav>

      <!-- Sidebar Footer Info -->
      <div class="p-4 border-t border-slate-800">
        <div class="flex items-center gap-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] shrink-0"></span>
          <div class="flex flex-col">
            <span class="text-xs font-bold text-slate-200">Sepolia Testnet</span>
            <span class="text-[0.68rem] text-slate-400">Threshold: 2-of-3</span>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>
