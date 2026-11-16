<script setup lang="ts">
import { computed } from "vue";
import { Menu, Wallet, User, ChevronDown, ExternalLink, LogOut, ShieldCheck } from "@lucide/vue";
import NetworkBadge from "../wallet/NetworkBadge.vue";
import WalletAddress from "../wallet/WalletAddress.vue";
import AppButton from "../common/AppButton.vue";
import AppBadge from "../common/AppBadge.vue";
import AppDropdown from "../common/AppDropdown.vue";
import { useUserRoles } from "../../composables/useUserRoles";
import type { DropdownItem } from "../../types";

const { primaryRole, isCheckingRoles } = useUserRoles();

const props = withDefaults(
  defineProps<{
    pageTitle?: string;
    breadcrumb?: string[];
    chainId?: number | null;
    chainName?: string;
    balance?: string;
    isConnected?: boolean;
    account?: string;
    isConnecting?: boolean;
  }>(),
  {
    pageTitle: "Overview",
    breadcrumb: () => ["CryptoVault", "Overview"],
    chainId: null,
    chainName: "Sepolia Testnet",
    balance: "0",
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
}>();

const accountDropdownItems = computed<DropdownItem[]>(() => [
  {
    id: "role",
    label: `Role: ${primaryRole.value.name}`,
    icon: ShieldCheck,
    action: () => {},
  },
  {
    id: "etherscan",
    label: "View on Etherscan",
    icon: ExternalLink,
    action: () => {
      if (props.account) {
        window.open(
          `https://sepolia.etherscan.io/address/${props.account}`,
          "_blank",
          "noopener,noreferrer"
        );
      }
    },
  },
  {
    id: "disconnect",
    label: "Disconnect Wallet",
    icon: LogOut,
    action: () => {
      emit("disconnect-wallet");
    },
  },
]);
</script>

<template>
  <header
    class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shrink-0">
    <!-- Left: Mobile Toggle & Page Title -->
    <div class="flex items-center gap-3 min-w-0">
      <button type="button"
        class="md:hidden p-2 text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg inline-flex items-center justify-center cursor-pointer border border-slate-200 shrink-0"
        aria-label="Toggle navigation menu" @click="$emit('toggle-mobile-menu')">
        <Menu class="w-4 h-4" />
      </button>

      <div class="flex flex-col min-w-0">
        <nav class="hidden sm:flex items-center gap-1.5 text-xs text-slate-400" aria-label="Breadcrumb">
          <span v-for="(crumb, idx) in breadcrumb" :key="idx" class="inline-flex items-center gap-1.5">
            <span>{{ crumb }}</span>
            <span v-if="idx < breadcrumb.length - 1">/</span>
          </span>
        </nav>
        <h1 class="m-0 text-base sm:text-lg font-bold text-slate-900 truncate">{{ pageTitle }}</h1>
      </div>
    </div>

    <!-- Right: Network & Wallet Controls -->
    <div class="flex items-center gap-2 sm:gap-3 shrink-0">
      <div class="hidden sm:block">
        <NetworkBadge :chain-id="chainId" :chain-name="chainName" @switch-network="$emit('switch-network')" />
      </div>

      <div v-if="isConnected && account" class="flex items-center gap-2">
        <span
          class="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-700">
          {{ balance }} ETH
        </span>

        <!-- Role Badge -->
        <AppBadge
          :variant="primaryRole.badgeVariant"
          size="sm"
          dot
          class="hidden sm:inline-flex"
          :title="primaryRole.description"
        >
          {{ isCheckingRoles ? "Checking Role..." : primaryRole.name }}
        </AppBadge>

        <WalletAddress :address="account" :digits="4" :show-explorer="false" />

        <AppDropdown :items="accountDropdownItems" placeholder="Account">
          <template #trigger>
            <button type="button"
              class="flex items-center gap-1 bg-white hover:bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-300 cursor-pointer text-slate-700"
              aria-label="Account options">
              <User class="w-3.5 h-3.5" />
              <ChevronDown class="w-3.5 h-3.5 text-slate-400" />
            </button>
          </template>
        </AppDropdown>
      </div>

      <div v-else class="flex items-center">
        <AppButton variant="primary" size="sm" :loading="isConnecting" :icon="Wallet" @click="$emit('connect-wallet')">
          Connect MetaMask
        </AppButton>
      </div>
    </div>
  </header>
</template>
