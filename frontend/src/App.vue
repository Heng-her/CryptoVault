<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterView, useRoute } from "vue-router";
import DashboardLayout from "./layouts/DashboardLayout.vue";
import { useWeb3 } from "./composables/useWeb3";
import { animatePageEnter, animatePageLeave } from "./composables/useGsap";

const route = useRoute();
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
  checkConnection,
} = useWeb3();

onMounted(() => {
  checkConnection();
});

const pageTitle = computed(() => String(route.meta.title || "Overview"));
const breadcrumb = computed<string[]>(() => {
  const metaCrumb = route.meta.breadcrumb;
  return Array.isArray(metaCrumb) ? (metaCrumb as string[]) : ["CryptoVault", pageTitle.value];
});
</script>

<template>
  <DashboardLayout
    :page-title="pageTitle"
    :breadcrumb="breadcrumb"
    :is-connected="isConnected"
    :is-wrong-network="isWrongNetwork"
    :account="account || ''"
    :balance="balance"
    :chain-id="chainId"
    chain-name="Sepolia Testnet"
    :is-connecting="isConnecting"
    :wallet-error="error"
    @connect-wallet="connectWallet"
    @disconnect-wallet="disconnectWallet"
    @switch-network="switchNetwork"
  >
    <RouterView v-slot="{ Component }">
      <Transition
        appear
        mode="out-in"
        :css="false"
        @enter="animatePageEnter"
        @leave="animatePageLeave"
      >
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </DashboardLayout>
</template>
