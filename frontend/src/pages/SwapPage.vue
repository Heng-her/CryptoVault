<script setup lang="ts">
import { BookOpen } from "@lucide/vue";
import PageHeader from "../components/layout/PageHeader.vue";
import SwapCard from "../components/SwapCard.vue";
import AppCard from "../components/common/AppCard.vue";
</script>

<template>
  <div class="flex flex-col gap-5">
    <PageHeader
      title="CryptoVault DEX Swap"
      description="Swap ETH and CVG directly on the decentralized AMM pool contract"
      badge-text="x · y = k"
    />

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
      <div class="lg:col-span-2">
        <SwapCard />
      </div>

      <AppCard
        class="gsap-card"
        title="How AMM Works"
        subtitle="Quick guide for learners"
        :icon="BookOpen"
      >
        <ul class="m-0 pl-4 flex flex-col gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <li>
            <strong class="text-slate-900">Constant Product:</strong> Swap rates are dynamically determined by the invariant formula
            <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-800">x · y = k</code>.
          </li>
          <li>
            <strong class="text-slate-900">0.30% Fee:</strong> Each trade incurs a 0.30% liquidity fee that stays in the pool to reward liquidity providers.
          </li>
          <li>
            <strong class="text-slate-900">ERC-20 Approve:</strong> When selling <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-800">CVG ➔ ETH</code>, you must approve the Swap contract to spend your CVG tokens first.
          </li>
          <li>
            <strong class="text-slate-900">Slippage 1%:</strong> The interface sets a <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-800">minOut</code> threshold to protect trades against high price slippage while transactions confirm.
          </li>
        </ul>
      </AppCard>
    </div>
  </div>
</template>
