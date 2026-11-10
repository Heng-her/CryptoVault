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
  <header class="app-header">
    <!-- Left: Hamburger (Mobile) + Breadcrumbs / Title -->
    <div class="header-left">
      <!-- Mobile hamburger toggle -->
      <button
        type="button"
        class="mobile-menu-btn"
        aria-label="Toggle navigation menu"
        @click="$emit('toggle-mobile-menu')"
      >
        <span class="hamburger-bar"></span>
        <span class="hamburger-bar"></span>
        <span class="hamburger-bar"></span>
      </button>

      <div class="title-and-breadcrumb">
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <span
            v-for="(crumb, idx) in breadcrumb"
            :key="idx"
            class="breadcrumb-item"
          >
            <span class="crumb-text">{{ crumb }}</span>
            <span v-if="idx < breadcrumb.length - 1" class="crumb-separator">/</span>
          </span>
        </nav>
        <h1 class="header-page-title">{{ pageTitle }}</h1>
      </div>
    </div>

    <!-- Right: Network Indicator + Wallet / Account Controls -->
    <div class="header-right">
      <!-- Network Badge -->
      <NetworkBadge
        :chain-id="chainId"
        :chain-name="chainName"
        @switch-network="$emit('switch-network')"
      />

      <!-- Connected State -->
      <div v-if="isConnected && account" class="user-account-zone">
        <WalletAddress :address="account" :digits="4" :show-explorer="false" />

        <!-- User Dropdown Menu -->
        <div class="dropdown-wrapper">
          <AppDropdown
            :items="accountDropdownItems"
            placeholder="Account"
            @select="(item) => $emit('account-action', String(item.id))"
          >
            <template #trigger>
              <button type="button" class="account-menu-trigger">
                <span class="account-avatar">👤</span>
                <span class="trigger-caret">▾</span>
              </button>
            </template>
          </AppDropdown>
        </div>
      </div>

      <!-- Disconnected State -->
      <div v-else class="connect-zone">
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

<style scoped>
.app-header {
  height: 72px;
  background: #0f172a;
  border-bottom: 1px solid #1e293b;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-sizing: border-box;
  position: sticky;
  top: 0;
  z-index: 30;
}

/* Left side */
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.mobile-menu-btn {
  display: none;
  background: transparent;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
}

.mobile-menu-btn:hover {
  background: #1e293b;
  border-color: #38bdf8;
}

.hamburger-bar {
  width: 18px;
  height: 2px;
  background: #cbd5e1;
  border-radius: 2px;
}

.title-and-breadcrumb {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.breadcrumb-trail {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.72rem;
  color: #94a3b8;
}

.crumb-separator {
  color: #475569;
}

.header-page-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #f8fafc;
  line-height: 1.2;
}

/* Right side */
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-account-zone {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dropdown-wrapper {
  position: relative;
  width: auto;
}

.account-menu-trigger {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 5px 8px;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.account-menu-trigger:hover {
  background: #334155;
  color: #f8fafc;
  border-color: #38bdf8;
}

.account-avatar {
  font-size: 0.9rem;
}

.trigger-caret {
  font-size: 0.75rem;
}

@media (max-width: 1024px) {
  .mobile-menu-btn {
    display: flex;
  }
}
</style>
