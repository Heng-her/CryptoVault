<script setup lang="ts">
import PageHeader from "../components/layout/PageHeader.vue";
import OraclePriceCard from "../components/OraclePriceCard.vue";
import RiskCheckerCard from "../components/RiskCheckerCard.vue";
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      title="Chainlink Oracle &amp; Price-Risk Engine"
      description="តាមដានតម្លៃយោង ETH/USD ពី Chainlink និងសាកល្បង Circuit Breaker ពេលតម្លៃប្រែប្រួលខុសប្រក្រតី"
      badge-text="Chainlink Feed"
    />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <OraclePriceCard />
      <RiskCheckerCard />
    </div>
  </div>
</template>

