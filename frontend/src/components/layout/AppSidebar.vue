<script setup lang="ts">
import { ref, onMounted } from "vue";
import { RouterLink, useRoute } from "vue-router";
import {
  LayoutDashboard,
  Coins,
  ArrowLeftRight,
  TrendingUp,
  ShieldCheck,
  X,
} from "@lucide/vue";
import type { SidebarNavItem } from "../../types";
import { useGsapContext, prefersReducedMotion } from "../../composables/useGsap";

withDefaults(
  defineProps<{
    isOpenMobile?: boolean;
  }>(),
  {
    isOpenMobile: false,
  }
);

const emit = defineEmits<{
  (e: "close-mobile"): void;
}>();

const route = useRoute();

const navItems: SidebarNavItem[] = [
  { id: "overview", to: "/", label: "Overview", sublabel: "ទិដ្ឋភាពទូទៅ", icon: LayoutDashboard },
  { id: "token", to: "/token", label: "Token & Sale", sublabel: "CVG និងការទិញកាក់", icon: Coins },
  { id: "swap", to: "/swap", label: "DEX Swap", sublabel: "ដោះដូរ ETH ↔ CVG", icon: ArrowLeftRight },
  { id: "oracle", to: "/oracle", label: "Oracle & Risk", sublabel: "Chainlink & Risk", icon: TrendingUp },
  { id: "treasury", to: "/treasury", label: "Safe & Contracts", sublabel: "Multisig 2-of-3", icon: ShieldCheck },
];

const sidebarRef = ref<HTMLElement | null>(null);
const { initContext, gsap } = useGsapContext(sidebarRef);

onMounted(() => {
  if (prefersReducedMotion()) return;
  initContext(() => {
    gsap.fromTo(
      ".nav-link-item",
      { x: -8, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        stagger: 0.04,
        duration: 0.3,
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );
  });
});

const isActiveRoute = (item: SidebarNavItem) => {
  return route.path === item.to;
};
</script>

<template>
  <div>
    <!-- Mobile Backdrop -->
    <div
      v-if="isOpenMobile"
      class="fixed inset-0 bg-slate-900/40 z-40 md:hidden"
      @click="$emit('close-mobile')"
    ></div>

    <!-- Sidebar -->
    <aside
      ref="sidebarRef"
      :class="[
        'fixed md:sticky top-0 inset-y-0 left-0 z-50 w-64 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200',
        isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      ]"
    >
      <!-- Brand Header -->
      <div class="h-16 px-4 flex items-center justify-between border-b border-slate-200 shrink-0">
        <RouterLink
          to="/"
          class="flex items-center gap-2.5 no-underline"
          @click="emit('close-mobile')"
        >
          <img
            src="/image.png"
            alt="CryptoVault Logo"
            class="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div class="flex flex-col">
            <span class="font-bold text-base text-slate-900 leading-tight">CryptoVault</span>
            <span class="text-[0.7rem] text-slate-500 font-medium">Learning Lab</span>
          </div>
        </RouterLink>

        <button
          type="button"
          class="md:hidden text-slate-500 hover:text-slate-900 p-1.5 rounded-lg bg-slate-100 cursor-pointer border-none inline-flex items-center justify-center"
          aria-label="Close navigation"
          @click="$emit('close-mobile')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="p-3 flex flex-col gap-1 overflow-y-auto flex-1" aria-label="Main Navigation">
        <div class="px-2.5 py-1.5 text-[0.7rem] font-semibold text-slate-400 uppercase tracking-wider">
          Menu
        </div>

        <RouterLink
          v-for="item in navItems"
          :key="item.id"
          :to="item.to"
          :class="[
            'nav-link-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors no-underline border',
            isActiveRoute(item)
              ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
              : 'text-slate-600 bg-transparent border-transparent hover:bg-slate-100 hover:text-slate-900 font-medium',
          ]"
          @click="emit('close-mobile')"
        >
          <component
            :is="item.icon"
            :class="[
              'w-4 h-4 shrink-0',
              isActiveRoute(item) ? 'text-blue-600' : 'text-slate-400',
            ]"
          />
          <div class="flex flex-col min-w-0">
            <span class="truncate leading-snug">{{ item.label }}</span>
            <span
              :class="[
                'text-[0.7rem] truncate',
                isActiveRoute(item) ? 'text-blue-600/80' : 'text-slate-400',
              ]"
            >
              {{ item.sublabel }}
            </span>
          </div>
        </RouterLink>
      </nav>

      <!-- Footer Network Info -->
      <div class="p-3 border-t border-slate-200 shrink-0">
        <div class="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
          <div class="flex flex-col">
            <span class="text-xs font-semibold text-slate-800">Ethereum Sepolia</span>
            <span class="text-[0.7rem] text-slate-500">Chain ID: 11155111</span>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>
