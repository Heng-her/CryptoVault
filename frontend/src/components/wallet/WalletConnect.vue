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
  <div class="flex flex-col gap-3 items-stretch sm:items-end w-full sm:w-auto">
    <!-- Error / Wrong Network Alerts -->
    <div
      v-if="error"
      class="px-4 py-2 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm flex items-center gap-2"
    >
      ⚠️ {{ error }}
    </div>

    <div
      v-if="isWrongNetwork"
      class="px-4 py-2 bg-amber-500/15 border border-amber-500/30 text-amber-300 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-3"
    >
      <span>⚠️ អ្នកកំពុងស្ថិតនៅលើ Network ផ្សេង! សូមប្តូរទៅកាន់ Ethereum Sepolia។</span>
      <AppButton variant="primary" size="sm" @click="switchNetwork">
        ប្តូរទៅ Sepolia
      </AppButton>
    </div>

    <!-- Connected State -->
    <div class="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3 flex-wrap w-full sm:w-auto">
      <template v-if="isConnected && account">
        <NetworkBadge :chain-id="chainId" @switch-network="switchNetwork" />

        <div class="bg-slate-800/90 border border-slate-700 rounded-xl sm:rounded-full flex items-center overflow-hidden text-xs sm:text-sm">
          <div class="px-2.5 sm:px-3 py-1.5 flex items-center gap-1.5 border-r border-slate-700">
            <span class="text-slate-100 font-bold text-xs sm:text-sm">{{ balance }} ETH</span>
            <span v-if="ethPriceUsd > 0" class="text-sky-400 text-[0.7rem] sm:text-xs font-semibold">({{ ethUsdValue }})</span>
          </div>
          <div class="px-2 py-1">
            <WalletAddress :address="account" :digits="4" :show-explorer="false" />
          </div>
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
