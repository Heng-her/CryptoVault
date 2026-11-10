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
  <div class="dashboard-shell">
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
    <div class="workspace-area">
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
      <main ref="contentRef" class="dashboard-content">
        <div class="content-container">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.dashboard-shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #0b0f19;
  color: #f1f5f9;
  overflow-x: hidden;
}

.workspace-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0; /* Prevents flex children from overflowing */
  min-height: 100vh;
  background: radial-gradient(circle at 50% 0%, #171c38 0%, #0b0f19 75%);
}

.dashboard-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.content-container {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (max-width: 768px) {
  .dashboard-content {
    padding: 16px;
  }
}
</style>

