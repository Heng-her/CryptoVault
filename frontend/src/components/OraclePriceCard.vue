<script setup lang="ts">
import { ref, onMounted } from "vue";
import { formatEther } from "viem";
import { publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { CONTRACT_ADDRESSES, PRICE_CONSUMER_ABI } from "../config/contracts";

const { ethPriceUsd } = usePrice();
const livePrice = ref<string>("Loading...");
const lastUpdated = ref<string>("");
const maxStaleness = ref<string>("3600");
const isLoading = ref(false);
const error = ref<string | null>(null);

const fetchOraclePrice = async () => {
  try {
    isLoading.value = true;
    error.value = null;

    const [normalizedPrice, [, updatedAt], staleness] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getNormalizedPrice",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getLatestPriceWithChecks",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "maxStaleness",
      }),
    ]);

    const ethUsd = Number(formatEther(normalizedPrice));
    ethPriceUsd.value = ethUsd;
    livePrice.value = ethUsd.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    });

    const date = new Date(Number(updatedAt) * 1000);
    lastUpdated.value = date.toLocaleTimeString();
    maxStaleness.value = (Number(staleness) / 60).toFixed(0);
  } catch (err: any) {
    error.value = err.shortMessage || err.message || "Failed to read price feed";
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchOraclePrice();
});
</script>

<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title-group">
        <span class="icon">📈</span>
        <div>
          <h3>Chainlink Price Oracle</h3>
          <p class="subtitle">Official Ethereum Sepolia ETH/USD Feed</p>
        </div>
      </div>
      <button @click="fetchOraclePrice" :disabled="isLoading" class="btn-refresh">
        {{ isLoading ? '🔄 កំពុងទាញយក...' : '🔄 Refresh' }}
      </button>
    </div>

    <div class="price-display">
      <span class="price-label">តម្លៃបច្ចុប្បន្ន (Live Reference Price)</span>
      <div class="price-value-row">
        <span class="price-value">{{ livePrice }}</span>
        <span class="currency-tag">USD / ETH</span>
      </div>
      <span class="update-info">ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ: {{ lastUpdated || '...' }}</span>
    </div>

    <div class="security-checklist">
      <span class="checklist-title">🛡️ ការពារដោយ 4-Point Security Checks:</span>
      <div class="checks-grid">
        <div class="check-item">✅ តម្លៃវិជ្ជមាន (> 0)</div>
        <div class="check-item">✅ ជុំបញ្ចប់សព្វគ្រប់ (updatedAt != 0)</div>
        <div class="check-item">✅ មិនកកស្ទះ (&le; {{ maxStaleness }} នាទី)</div>
        <div class="check-item">✅ 18 Decimals Normalized</div>
      </div>
    </div>

    <div class="footer-links">
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.priceConsumer}`"
        target="_blank"
        class="feed-link"
      >
        Consumer Contract ↗
      </a>
      <a
        href="https://sepolia.etherscan.io/address/0x694AA1769357215DE4FAC081bf1f309aDC325306"
        target="_blank"
        class="feed-link"
      >
        Chainlink Official Feed ↗
      </a>
    </div>

    <div v-if="error" class="error-box">
      ⚠️ {{ error }}
    </div>
  </div>
</template>

<style scoped>
.card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon {
  font-size: 2rem;
}

h3 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.3rem;
}

.subtitle {
  margin: 2px 0 0;
  color: #94a3b8;
  font-size: 0.85rem;
}

.btn-refresh {
  background: #0f172a;
  border: 1px solid #334155;
  color: #cbd5e1;
  padding: 6px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.btn-refresh:hover:not(:disabled) {
  border-color: #38bdf8;
  color: #38bdf8;
}

.price-display {
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%);
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.price-label {
  color: #94a3b8;
  font-size: 0.85rem;
  display: block;
  margin-bottom: 6px;
}

.price-value-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.price-value {
  color: #38bdf8;
  font-size: 2.2rem;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.currency-tag {
  color: #64748b;
  font-size: 0.95rem;
  font-weight: 600;
}

.update-info {
  display: block;
  margin-top: 6px;
  font-size: 0.8rem;
  color: #64748b;
}

.security-checklist {
  background: #0f172a;
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 16px;
}

.checklist-title {
  display: block;
  font-size: 0.85rem;
  color: #94a3b8;
  margin-bottom: 8px;
  font-weight: 600;
}

.checks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 8px;
  font-size: 0.8rem;
  color: #cbd5e1;
}

.footer-links {
  display: flex;
  gap: 12px;
}

.feed-link {
  font-size: 0.8rem;
  color: #94a3b8;
  text-decoration: none;
}

.feed-link:hover {
  color: #38bdf8;
  text-decoration: underline;
}

.error-box {
  margin-top: 12px;
  padding: 10px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid #ef4444;
  color: #fca5a5;
  border-radius: 8px;
  font-size: 0.85rem;
}

@media (max-width: 640px) {
  .card {
    padding: 16px;
  }

  .price-display {
    padding: 14px;
  }

  .price-value {
    font-size: 1.7rem;
  }

  .checks-grid {
    grid-template-columns: 1fr;
  }

  .footer-links {
    flex-direction: column;
    gap: 6px;
  }
}
</style>
