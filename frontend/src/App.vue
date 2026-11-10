<script setup lang="ts">
import WalletConnect from "./components/WalletConnect.vue";
import TokenCard from "./components/TokenCard.vue";
import SwapCard from "./components/SwapCard.vue";
import OraclePriceCard from "./components/OraclePriceCard.vue";
import RiskCheckerCard from "./components/RiskCheckerCard.vue";
</script>

<template>
  <div class="app-layout">
    <!-- Navbar Header -->
    <header class="app-header">
      <div class="brand">
        <img src="/image.png" class="brand-icon" />
        <div>
          <h1 class="brand-title">CryptoVault</h1>
          <p class="brand-sub">Web3 Governance & Oracle Risk Management Lab</p>
        </div>
      </div>
      <WalletConnect />
    </header>

    <!-- Info Banner -->
    <div class="network-strip">
      <span class="live-dot"></span>
      <span>
        កំពុងដំណើរការផ្ទាល់លើ <strong>Ethereum Sepolia Testnet</strong> (Chain ID: 11155111) —
        បានផ្ទៀងផ្ទាត់ On-Chain ជាមួយ Chainlink Oracle & OpenZeppelin Contracts
      </span>
    </div>

    <!-- Main Grid Content -->
    <main class="dashboard-grid">
      <!-- Left Column: Token Management & DEX Swap -->
      <section class="grid-col flex-col">
        <TokenCard />
        <SwapCard />
      </section>

      <!-- Right Column: Oracle & Risk Engine -->
      <section class="grid-col flex-col">
        <OraclePriceCard />
        <RiskCheckerCard />
      </section>
    </main>

    <!-- Footer -->
    <footer class="app-footer">
      <p>
        Blockchain Learning Lab • បង្កើតឡើងដោយ Solidity 0.8.28, Viem, Vue 3, Chainlink, និង OpenZeppelin
      </p>
    </footer>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid #1e293b;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid rgba(56, 189, 248, 0.3);
}

.brand-title {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 800;
  background: linear-gradient(135deg, #38bdf8 0%, #818cf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-sub {
  margin: 2px 0 0;
  font-size: 0.9rem;
  color: #94a3b8;
}

.network-strip {
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
  color: #cbd5e1;
}

.live-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
  flex-shrink: 0;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

@media (max-width: 900px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .app-layout {
    gap: 16px;
  }

  .app-header {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    padding-bottom: 14px;
  }

  .brand {
    gap: 12px;
  }

  .brand-title {
    font-size: 1.4rem;
  }

  .brand-sub {
    font-size: 0.8rem;
  }

  .network-strip {
    font-size: 0.78rem;
    padding: 8px 12px;
    line-height: 1.4;
  }

  .grid-col,
  .flex-col {
    gap: 16px;
  }
}

@media (max-width: 480px) {
  .brand-icon {
    width: 40px;
    height: 40px;
  }

  .brand-title {
    font-size: 1.25rem;
  }
}

.grid-col {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.flex-col {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.app-footer {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #1e293b;
  text-align: center;
  color: #64748b;
  font-size: 0.85rem;
}
</style>
