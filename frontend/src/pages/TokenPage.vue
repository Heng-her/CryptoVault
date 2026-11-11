<script setup lang="ts">
import { ref } from "vue";
import PageHeader from "../components/layout/PageHeader.vue";
import TokenCard from "../components/TokenCard.vue";
import TokenSaleCard from "../components/TokenSaleCard.vue";

const refreshTrigger = ref(0);

const handlePurchased = () => {
  refreshTrigger.value += 1;
};
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      title="CVG Token &amp; Public Sale"
      description="គ្រប់គ្រងសមតុល្យ CVG Governance Token, ទិញកាក់ជាមួយ ETH និង Mint សម្រាប់ Admin"
      badge-text="ERC-20"
    />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <TokenCard :refresh-trigger="refreshTrigger" />
      <TokenSaleCard @purchased="handlePurchased" />
    </div>
  </div>
</template>

