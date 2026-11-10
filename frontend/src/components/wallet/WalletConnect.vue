<script setup lang="ts">
import { computed } from "vue";
import { useWeb3 } from "../../composables/useWeb3";
import { usePrice } from "../../composables/usePrice";
import AppButton from "../common/AppButton.vue";
import NetworkBadge from "./NetworkBadge.vue";
import WalletAddress from "./WalletAddress.vue";
import { formatUsd } from "../../utils/formatters";

const {
  account,
  chainId,
  balance,
  isConnected,
  isWrongNetwork,
  isConnecting,
  error,
  connectWallet,
  disconnectWallet,
  switchNetwork,
} = useWeb3();

const { ethPriceUsd } = usePrice();

const ethUsdValue = computed(() => {
  return formatUsd(Number(balance.value) * ethPriceUsd.value);
});
</script>

<template>
  <div class="wallet-bar">
    <!-- Error / Wrong Network Alerts -->
    <div v-if="error" class="error-banner">
      ⚠️ {{ error }}
    </div>

    <div v-if="isWrongNetwork" class="warning-banner">
      <span>⚠️ អ្នកកំពុងស្ថិតនៅលើ Network ផ្សេង! សូមប្តូរទៅកាន់ Ethereum Sepolia។</span>
      <AppButton variant="primary" size="sm" @click="switchNetwork">
        ប្តូរទៅ Sepolia
      </AppButton>
    </div>

    <!-- Connected State -->
    <div class="wallet-status">
      <template v-if="isConnected && account">
        <NetworkBadge :chain-id="chainId" @switch-network="switchNetwork" />

        <div class="account-pill">
          <div class="balance-display">
            <span class="balance-eth">{{ balance }} ETH</span>
            <span v-if="ethPriceUsd > 0" class="balance-usd">({{ ethUsdValue }})</span>
          </div>
          <WalletAddress :address="account" :digits="4" :show-explorer="false" />
        </div>

        <AppButton variant="ghost" size="sm" @click="disconnectWallet">
          ផ្តាច់ Wallet
        </AppButton>
      </template>

      <!-- Disconnected State -->
      <template v-else>
        <AppButton
          variant="primary"
          size="md"
          :loading="isConnecting"
          icon="🦊"
          @click="connectWallet"
        >
          ភ្ជាប់ MetaMask
        </AppButton>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wallet-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-end;
}

.wallet-status {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.error-banner,
.warning-banner {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.error-banner {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid #ef4444;
  color: #fca5a5;
}

.warning-banner {
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid #f59e0b;
  color: #fcd34d;
}

.account-pill {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 20px;
  display: flex;
  align-items: center;
  overflow: hidden;
  font-size: 0.9rem;
}

.balance-display {
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  border-right: 1px solid #334155;
}

.balance-eth {
  color: #f1f5f9;
  font-weight: 700;
  font-size: 0.85rem;
}

.balance-usd {
  color: #38bdf8;
  font-size: 0.75rem;
  font-weight: 600;
}

@media (max-width: 640px) {
  .wallet-bar {
    align-items: stretch;
    width: 100%;
  }

  .wallet-status {
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }

  .account-pill {
    font-size: 0.8rem;
    max-width: 100%;
    border-radius: 12px;
  }

  .balance-display {
    padding: 4px 8px;
  }

  .balance-eth {
    font-size: 0.78rem;
  }

  .balance-usd {
    font-size: 0.7rem;
  }
}
</style>

