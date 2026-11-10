<script setup lang="ts">
import { computed } from "vue";
import NetworkBadge from "../wallet/NetworkBadge.vue";
import WalletAddress from "../wallet/WalletAddress.vue";
import AppButton from "../common/AppButton.vue";
import AppDropdown from "../common/AppDropdown.vue";
import type { DropdownItem } from "../../types";

const props = withDefaults(
  defineProps<{
    pageTitle?: string;
    breadcrumb?: string[];
    chainId?: number | null;
    chainName?: string;
    isConnected?: boolean;
    account?: string;
    isConnecting?: boolean;
  }>(),
  {
    pageTitle: "Vault Overview",
    breadcrumb: () => ["CryptoVault", "Overview"],
    chainId: 11155111,
    chainName: "Sepolia Testnet",
    isConnected: false,
    account: "",
    isConnecting: false,
  }
);

const emit = defineEmits<{
  (e: "toggle-mobile-menu"): void;
  (e: "connect-wallet"): void;
  (e: "disconnect-wallet"): void;
  (e: "switch-network"): void;
  (e: "account-action", action: string): void;
}>();

const accountDropdownItems = computed<DropdownItem[]>(() => [
  {
    id: "etherscan",
    label: "View on Etherscan",
    icon: "↗",
    action: () => {
      if (props.account) {
        window.open(
          `https://sepolia.etherscan.io/address/${props.account}`,
          "_blank"
        );
      }
    },
  },
  {
    id: "disconnect",
    label: "Disconnect Wallet",
    icon: "🚪",
    action: () => {
      emit("disconnect-wallet");
    },
  },
]);
</script>

<template>
  <header class="h-16 sm:h-18 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-40">
    <!-- Left: Hamburger (Mobile) + Breadcrumbs / Title -->
    <div class="flex items-center gap-3">
      <!-- Mobile hamburger toggle -->
      <button
        type="button"
        class="md:hidden p-2 text-slate-400 hover:text-white bg-slate-800 rounded-lg flex flex-col gap-1 items-center justify-center cursor-pointer border-none"
        aria-label="Toggle navigation menu"
        @click="$emit('toggle-mobile-menu')"
      >
        <span class="w-4 h-0.5 bg-current rounded-full"></span>
        <span class="w-4 h-0.5 bg-current rounded-full"></span>
        <span class="w-4 h-0.5 bg-current rounded-full"></span>
      </button>

      <div class="flex flex-col">
        <nav class="flex items-center gap-1.5 text-xs text-slate-400" aria-label="Breadcrumb">
          <span
            v-for="(crumb, idx) in breadcrumb"
            :key="idx"
            class="inline-flex items-center gap-1.5"
          >
            <span>{{ crumb }}</span>
            <span v-if="idx < breadcrumb.length - 1" class="text-slate-600">/</span>
          </span>
        </nav>
        <h1 class="m-0 text-base sm:text-lg font-bold text-slate-100">{{ pageTitle }}</h1>
      </div>
    </div>

    <!-- Right: Network Indicator + Wallet / Account Controls -->
    <div class="flex items-center gap-2.5 sm:gap-3">
      <!-- Network Badge -->
      <NetworkBadge
        :chain-id="chainId"
        :chain-name="chainName"
        @switch-network="$emit('switch-network')"
      />

      <!-- Connected State -->
      <div v-if="isConnected && account" class="flex items-center gap-2">
        <WalletAddress :address="account" :digits="4" :show-explorer="false" />

        <!-- User Dropdown Menu -->
        <div class="w-auto">
          <AppDropdown
            :items="accountDropdownItems"
            placeholder="Account"
            @select="(item) => $emit('account-action', String(item.id))"
          >
            <template #trigger>
              <button
                type="button"
                class="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-2 py-1.5 rounded-lg border border-slate-700 cursor-pointer text-slate-300 transition-colors"
              >
                <span class="text-xs">👤</span>
                <span class="text-xs text-slate-400">▾</span>
              </button>
            </template>
          </AppDropdown>
        </div>
      </div>

      <!-- Disconnected State -->
      <div v-else class="flex items-center">
        <AppButton
          variant="primary"
          size="sm"
          :loading="isConnecting"
          icon="🦊"
          @click="$emit('connect-wallet')"
        >
          Connect Wallet
        </AppButton>
      </div>
    </div>
  </header>
</template>
