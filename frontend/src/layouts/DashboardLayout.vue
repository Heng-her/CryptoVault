<script setup lang="ts">
import { ref } from "vue";
import { TriangleExclamationPoint } from "@lucide/vue";
import AppSidebar from "../components/layout/AppSidebar.vue";
import AppHeader from "../components/layout/AppHeader.vue";
import AppButton from "../components/common/AppButton.vue";

const props = withDefaults(
  defineProps<{
    pageTitle?: string;
    breadcrumb?: string[];
    isConnected?: boolean;
    isWrongNetwork?: boolean;
    account?: string;
    balance?: string;
    chainId?: number | null;
    chainName?: string;
    isConnecting?: boolean;
    walletError?: string | null;
  }>(),
  {
    pageTitle: "Overview",
    breadcrumb: () => ["CryptoVault", "Overview"],
    isConnected: false,
    isWrongNetwork: false,
    account: "",
    balance: "0",
    chainId: null,
    chainName: "Sepolia Testnet",
    isConnecting: false,
    walletError: null,
  }
);

defineEmits<{
  (e: "connect-wallet"): void;
  (e: "disconnect-wallet"): void;
  (e: "switch-network"): void;
}>();

const isMobileSidebarOpen = ref(false);
</script>

<template>
  <div class="flex min-h-screen w-full bg-slate-50 text-slate-900">
    <AppSidebar
      :is-open-mobile="isMobileSidebarOpen"
      @close-mobile="isMobileSidebarOpen = false"
    />

    <div class="flex-1 flex flex-col min-w-0 min-h-screen">
      <AppHeader
        :page-title="props.pageTitle"
        :breadcrumb="props.breadcrumb"
        :chain-id="props.chainId"
        :chain-name="props.chainName"
        :balance="props.balance"
        :is-connected="props.isConnected"
        :account="props.account"
        :is-connecting="props.isConnecting"
        @toggle-mobile-menu="isMobileSidebarOpen = !isMobileSidebarOpen"
        @connect-wallet="$emit('connect-wallet')"
        @disconnect-wallet="$emit('disconnect-wallet')"
        @switch-network="$emit('switch-network')"
      />

      <!-- Global Wallet / Network Alerts -->
      <div v-if="walletError || isWrongNetwork" class="px-4 sm:px-6 pt-4 max-w-6xl w-full mx-auto flex flex-col gap-2">
        <div
          v-if="walletError"
          class="px-4 py-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2"
        >
          <TriangleExclamationPoint class="w-4 h-4 shrink-0" />
          <span>{{ walletError }}</span>
        </div>

        <div
          v-if="isWrongNetwork"
          class="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2"
        >
          <span class="inline-flex items-center gap-2">
            <TriangleExclamationPoint class="w-4 h-4 shrink-0" />
            <span>You are connected to an unsupported network! Please switch to Ethereum Sepolia (Chain ID: 11155111).</span>
          </span>
          <AppButton variant="outline" size="sm" @click="$emit('switch-network')">
            Switch to Sepolia
          </AppButton>
        </div>
      </div>

      <!-- Page Content -->
      <main class="flex-1 p-4 sm:p-6">
        <div class="max-w-6xl mx-auto flex flex-col gap-5 w-full">
          <slot />
        </div>
      </main>

      <!-- Simple Footer -->
      <footer class="px-4 sm:px-6 py-4 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        CryptoVault Learning Lab • Solidity 0.8.28, Viem, Vue 3, GSAP, Chainlink &amp; OpenZeppelin
      </footer>
    </div>
  </div>
</template>
