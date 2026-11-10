<script setup lang="ts">
import { computed } from "vue";
import { useWeb3 } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";

const {
  account,
  balance,
  isConnected,
  isWrongNetwork,
  isConnecting,
  error,
  connectWallet,
  disconnectWallet,
  switchNetwork,
} = useWeb3();

const { ethPriceUsd, formatUsd } = usePrice();

const ethUsdValue = computed(() => {
  return formatUsd(Number(balance.value) * ethPriceUsd.value);
});

const formatAddress = (addr: string) => {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
};
</script>

<template>
  <div class="wallet-bar">
    <div v-if="error" class="error-banner">
      ⚠️ {{ error }}
    </div>

    <div v-if="isWrongNetwork" class="warning-banner">
      ⚠️ អ្នកកំពុងស្ថិតនៅលើ Network ផ្សេង! សូមប្តូរទៅកាន់ Ethereum Sepolia។
      <button @click="switchNetwork" class="btn-sm btn-warning">ប្តូរទៅ Sepolia</button>
    </div>

    <div class="wallet-status">
      <template v-if="isConnected && account">
        <div class="badge-network">
          <span class="status-dot"></span>
          Sepolia Testnet
        </div>
        <div class="account-pill">
          <span class="balance-text">
            {{ balance }} ETH
            <span v-if="ethPriceUsd > 0" class="balance-usd">({{ ethUsdValue }})</span>
          </span>
          <span class="address-text">{{ formatAddress(account) }}</span>
        </div>
        <button @click="disconnectWallet" class="btn-disconnect">ផ្តាច់ Wallet</button>
      </template>

      <template v-else>
        <button
          @click="connectWallet"
          :disabled="isConnecting"
          class="btn-connect"
        >
          <span v-if="isConnecting">កំពុងភ្ជាប់...</span>
          <span v-else>🦊 ភ្ជាប់ MetaMask</span>
        </button>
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

.error-banner, .warning-banner {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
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

.badge-network {
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.3);
  color: #93c5fd;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
}

.account-pill {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 20px;
  display: flex;
  overflow: hidden;
  font-size: 0.9rem;
}

.balance-text {
  padding: 6px 12px;
  color: #e2e8f0;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}

.balance-usd {
  color: #38bdf8;
  font-size: 0.8rem;
  font-weight: 500;
}

.address-text {
  background: #0f172a;
  padding: 6px 12px;
  color: #94a3b8;
  font-family: monospace;
}

.btn-connect {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(234, 88, 12, 0.3);
  transition: all 0.2s ease;
}

.btn-connect:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(234, 88, 12, 0.4);
}

.btn-disconnect {
  background: transparent;
  border: 1px solid #475569;
  color: #94a3b8;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.85rem;
}

.btn-disconnect:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border-color: #ef4444;
}

.btn-sm {
  padding: 4px 10px;
  font-size: 0.8rem;
  border-radius: 6px;
  border: none;
  cursor: pointer;
}

.btn-warning {
  background: #f59e0b;
  color: black;
  font-weight: 600;
}
</style>

