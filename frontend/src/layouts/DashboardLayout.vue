<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from "vue";
import AppSidebar from "../components/layout/AppSidebar.vue";
import AppHeader from "../components/layout/AppHeader.vue";
import { useGsapContext, prefersReducedMotion } from "../composables/useGsap";

const props = withDefaults(
  defineProps<{
    pageTitle?: string;
    breadcrumb?: string[];
    activeNavId?: string;
    approvalsCount?: number;
    isConnected?: boolean;
    account?: string;
    chainId?: number | null;
    chainName?: string;
    isConnecting?: boolean;
  }>(),
  {
    pageTitle: "Vault Overview",
    breadcrumb: () => ["CryptoVault", "Overview"],
    activeNavId: "overview",
    approvalsCount: 0,
    isConnected: false,
    account: "",
    chainId: 11155111,
    chainName: "Sepolia Testnet",
    isConnecting: false,
  }
);

defineEmits<{
  (e: "navigate", id: string): void;
  (e: "connect-wallet"): void;
  (e: "disconnect-wallet"): void;
  (e: "switch-network"): void;
  (e: "account-action", action: string): void;
}>();

const isMobileSidebarOpen = ref(false);
const contentRef = ref<HTMLElement | null>(null);
const { initContext, gsap } = useGsapContext(contentRef);

const toggleMobileSidebar = () => {
  isMobileSidebarOpen.value = !isMobileSidebarOpen.value;
};

const closeMobileSidebar = () => {
  isMobileSidebarOpen.value = false;
};

const animateContentEntrance = () => {
  if (!contentRef.value || prefersReducedMotion()) return;
  initContext(() => {
    const children = contentRef.value?.querySelectorAll(".content-container > *");
    if (children && children.length > 0) {
      gsap.from(children, {
        y: 16,
        opacity: 0,
        stagger: 0.07,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  });
};

onMounted(() => {
  animateContentEntrance();
});

watch(
  () => props.activeNavId,
  () => {
    nextTick(() => {
      animateContentEntrance();
    });
  }
);
</script>

<template>
  <div class="flex min-h-screen w-full bg-[#0b0f19] text-slate-100 overflow-x-hidden">
    <!-- Sidebar -->
    <slot name="sidebar">
      <AppSidebar
        :active-id="activeNavId"
        :is-open-mobile="isMobileSidebarOpen"
        :approvals-count="approvalsCount"
        @navigate="(id) => $emit('navigate', id)"
        @close-mobile="closeMobileSidebar"
      />
    </slot>

    <!-- Main Workspace Area -->
    <div class="flex-1 flex flex-col min-w-0 min-h-screen bg-[radial-gradient(circle_at_50%_0%,#171c38_0%,#0b0f19_75%)]">
      <!-- Header -->
      <slot name="header">
        <AppHeader
          :page-title="pageTitle"
          :breadcrumb="breadcrumb"
          :chain-id="chainId"
          :chain-name="chainName"
          :is-connected="isConnected"
          :account="account"
          :is-connecting="isConnecting"
          @toggle-mobile-menu="toggleMobileSidebar"
          @connect-wallet="$emit('connect-wallet')"
          @disconnect-wallet="$emit('disconnect-wallet')"
          @switch-network="$emit('switch-network')"
          @account-action="(act) => $emit('account-action', act)"
        />
      </slot>

      <!-- Content Area -->
      <main ref="contentRef" class="flex-1 p-4 sm:p-6 overflow-y-auto">
        <div class="content-container max-w-7xl mx-auto flex flex-col gap-5 w-full">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
