<script setup lang="ts">
import WalletConnect from "./components/WalletConnect.vue";
import TokenCard from "./components/TokenCard.vue";
import SwapCard from "./components/SwapCard.vue";
import OraclePriceCard from "./components/OraclePriceCard.vue";
import RiskCheckerCard from "./components/RiskCheckerCard.vue";
</script>

<template>
  <div class="flex flex-col gap-4 sm:gap-6">
    <!-- Navbar Header -->
    <header class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 sm:pb-5 border-b border-slate-800">
      <div class="flex items-center gap-3 sm:gap-3.5">
        <img src="/image.png" alt="CryptoVault Logo" class="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover shrink-0 border border-sky-400/30" />
        <div>
          <h1 class="m-0 text-xl sm:text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
            CryptoVault
          </h1>
          <p class="m-0 mt-0.5 text-xs sm:text-sm text-slate-400">
            Web3 Governance & Oracle Risk Management Lab
          </p>
        </div>
      </div>
      <WalletConnect />
    </header>

    <!-- Info Banner -->
    <div class="bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 flex items-center gap-2.5 text-xs sm:text-sm text-slate-300">
      <span class="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981] shrink-0"></span>
      <span class="leading-relaxed">
        កំពុងដំណើរការផ្ទាល់លើ <strong class="text-slate-100 font-semibold">Ethereum Sepolia Testnet</strong> (Chain ID: 11155111) —
        បានផ្ទៀងផ្ទាត់ On-Chain ជាមួយ Chainlink Oracle & OpenZeppelin Contracts
      </span>
    </div>

    <!-- Main Grid Content -->
    <main class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start">
      <!-- Left Column: Token Management & DEX Swap -->
      <section class="flex flex-col gap-4 sm:gap-6">
        <TokenCard />
        <SwapCard />
      </section>

      <!-- Right Column: Oracle & Risk Engine -->
      <section class="flex flex-col gap-4 sm:gap-6">
        <OraclePriceCard />
        <RiskCheckerCard />
      </section>
    </main>

    <!-- Footer -->
    <footer class="mt-5 pt-5 border-t border-slate-800 text-center text-slate-500 text-xs sm:text-sm">
      <p class="m-0">
        Blockchain Learning Lab • បង្កើតឡើងដោយ Solidity 0.8.28, Viem, Vue 3, Chainlink, និង OpenZeppelin
      </p>
    </footer>
  </div>
</template>
