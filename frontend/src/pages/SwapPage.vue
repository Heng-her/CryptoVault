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
      description="ដោះដូរ ETH និង CVG ដោយផ្ទាល់លើ Smart Contract AMM Pool"
      badge-text="x · y = k"
    />

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
      <div class="lg:col-span-2">
        <SwapCard />
      </div>

      <AppCard
        class="gsap-card"
        title="របៀបដំណើរការ AMM"
        subtitle="សង្ខេបខ្លីៗសម្រាប់អ្នកសិក្សា"
        :icon="BookOpen"
      >
        <ul class="m-0 pl-4 flex flex-col gap-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <li>
            <strong class="text-slate-900">Constant Product:</strong> តម្លៃដោះដូរត្រូវបានគណនាតាមរូបមន្ត
            <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-800">x · y = k</code> ដោយស្វ័យប្រវត្តិ។
          </li>
          <li>
            <strong class="text-slate-900">0.30% Fee:</strong> រាល់ប្រតិបត្តិការដកថ្លៃសេវា 0.3% ទុកក្នុង Pool សម្រាប់អ្នកផ្តល់ Liquidity។
          </li>
          <li>
            <strong class="text-slate-900">ERC-20 Approve:</strong> ពេលលក់ <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-800">CVG ➔ ETH</code> អ្នកត្រូវចុច Approve អនុញ្ញាតឱ្យ Swap Contract ដកកាក់ CVG ជាមុនសិន។
          </li>
          <li>
            <strong class="text-slate-900">Slippage 1%:</strong> ប្រព័ន្ធកំណត់ <code class="bg-slate-100 px-1 py-0.5 rounded text-slate-800">minOut</code> ដើម្បីការពារការប្រែប្រួលតម្លៃខ្លាំងពេលកំពុងផ្ញើ Transaction។
          </li>
        </ul>
      </AppCard>
    </div>
  </div>
</template>
