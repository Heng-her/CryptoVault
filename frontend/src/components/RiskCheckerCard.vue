<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import { parseEther, formatEther } from "viem";
import { publicClient } from "../composables/useWeb3";
import {
  CONTRACT_ADDRESSES,
  RISK_CHECKER_ABI,
  PRICE_CONSUMER_ABI,
} from "../config/contracts";

const samplePriceInput = ref<string>("2250");
const referencePrice = ref<string>("Loading...");
const referencePriceRaw = ref<number>(2234);
const maxDeviationBps = ref<number>(500); // 500 bps = 5%
const currentDeviationBps = ref<number>(0);
const riskStatus = ref<number>(0); // 0 = SAFE, 1 = DEVIATION_EXCEEDED
const isChecking = ref(false);
const errorMessage = ref<string | null>(null);

const fetchInitialData = async () => {
  try {
    const [normPrice, threshold] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getNormalizedPrice",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.riskChecker,
        abi: RISK_CHECKER_ABI,
        functionName: "maxDeviationBps",
      }),
    ]);

    const refNum = Number(formatEther(normPrice));
    referencePriceRaw.value = refNum;
    referencePrice.value = refNum.toFixed(2);
    samplePriceInput.value = refNum.toFixed(0);
    maxDeviationBps.value = Number(threshold);

    await evaluateRisk();
  } catch (err: any) {
    console.error("Failed to load initial risk data:", err);
  }
};

const evaluateRisk = async () => {
  const priceVal = parseFloat(samplePriceInput.value);
  if (isNaN(priceVal) || priceVal <= 0) {
    errorMessage.value = "សូមបញ្ចូលតម្លៃជួញដូរវិជ្ជមាន (> 0)";
    return;
  }

  try {
    isChecking.value = true;
    errorMessage.value = null;

    const sampleWei = parseEther(priceVal.toString());

    // Call view inspectPriceRisk on-chain
    const [status, deviationBps] = await publicClient.readContract({
      address: CONTRACT_ADDRESSES.riskChecker,
      abi: RISK_CHECKER_ABI,
      functionName: "inspectPriceRisk",
      args: [sampleWei],
    });

    riskStatus.value = Number(status);
    currentDeviationBps.value = Number(deviationBps);
  } catch (err: any) {
    errorMessage.value = err.shortMessage || err.message || "Failed to inspect price risk";
  } finally {
    isChecking.value = false;
  }
};

// Preset Quick Buttons
const applyPreset = (multiplier: number) => {
  const newPrice = referencePriceRaw.value * multiplier;
  samplePriceInput.value = newPrice.toFixed(0);
  evaluateRisk();
};

watch(samplePriceInput, () => {
  evaluateRisk();
});

onMounted(() => {
  fetchInitialData();
});
</script>

<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title-group">
        <span class="icon">🚨</span>
        <div>
          <h3>Circuit Breaker & Price-Risk Checker</h3>
          <p class="subtitle">Threshold អតិបរមា: {{ (maxDeviationBps / 100).toFixed(1) }}% ({{ maxDeviationBps }} Bps)</p>
        </div>
      </div>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.riskChecker}`"
        target="_blank"
        class="badge-link"
      >
        Contract ↗
      </a>
    </div>

    <!-- Live Risk Meter Badge -->
    <div :class="['status-banner', riskStatus === 0 ? 'banner-safe' : 'banner-alert']">
      <div class="status-content">
        <span class="status-icon">{{ riskStatus === 0 ? '🛡️' : '⚠️' }}</span>
        <div>
          <h4>{{ riskStatus === 0 ? 'ស្ថានភាព: SAFE (សុវត្ថិភាព)' : 'ស្ថានភាព: DEVIATION EXCEEDED (កេះ Circuit Breaker!)' }}</h4>
          <p>
            {{ riskStatus === 0
              ? `គម្លាតតម្លៃ ${(currentDeviationBps / 100).toFixed(2)}% ស្ថិតក្នុងកម្រិតអនុញ្ញាត <= ${(maxDeviationBps / 100).toFixed(1)}%`
              : `គម្លាតតម្លៃ ${(currentDeviationBps / 100).toFixed(2)}% លើសកម្រិតកំណត់ ${(maxDeviationBps / 100).toFixed(1)}% - ប្រព័ន្ធ Revert ប្រតិបត្តិការ!`
            }}
          </p>
        </div>
      </div>
      <div class="deviation-badge">
        {{ (currentDeviationBps / 100).toFixed(2) }}%
        <span class="bps-text">({{ currentDeviationBps }} Bps)</span>
      </div>
    </div>

    <!-- Inputs & Comparison -->
    <div class="simulator-box">
      <div class="input-row">
        <div class="price-input-group">
          <label>តម្លៃជួញដូរលើ Exchange (Sample Price $):</label>
          <div class="input-wrapper">
            <span class="currency-prefix">$</span>
            <input
              v-model="samplePriceInput"
              type="number"
              step="10"
              placeholder="ឧ. 2250"
            />
          </div>
        </div>

        <div class="reference-box">
          <span class="ref-label">Oracle Reference Price:</span>
          <span class="ref-val">${{ referencePrice }} USD</span>
        </div>
      </div>

      <!-- Quick Scenario Presets -->
      <div class="presets-section">
        <span class="preset-label">សាកល្បងសេណារីយ៉ូគំរូ (Quick Scenarios):</span>
        <div class="preset-buttons">
          <button @click="applyPreset(1.02)" class="btn-preset btn-preset-safe">
            ✅ ធម្មតា (+2%)
          </button>
          <button @click="applyPreset(1.045)" class="btn-preset btn-preset-safe">
            ✅ ជិតដល់ព្រំដែន (+4.5%)
          </button>
          <button @click="applyPreset(1.15)" class="btn-preset btn-preset-danger">
            🚨 Pump ក្លែងបន្លំ (+15%)
          </button>
          <button @click="applyPreset(0.80)" class="btn-preset btn-preset-danger">
            🚨 Flash Crash / Dump (-20%)
          </button>
        </div>
      </div>
    </div>

    <div v-if="errorMessage" class="error-box">
      ⚠️ {{ errorMessage }}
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

.badge-link {
  color: #38bdf8;
  text-decoration: none;
  font-size: 0.85rem;
  padding: 4px 10px;
  background: rgba(56, 189, 248, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(56, 189, 248, 0.2);
}

.status-banner {
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.banner-safe {
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid #10b981;
}

.banner-alert {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid #ef4444;
}

.status-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-icon {
  font-size: 1.8rem;
}

.banner-safe h4 {
  margin: 0;
  color: #34d399;
  font-size: 1.1rem;
}

.banner-alert h4 {
  margin: 0;
  color: #f87171;
  font-size: 1.1rem;
}

.status-content p {
  margin: 4px 0 0;
  color: #cbd5e1;
  font-size: 0.85rem;
}

.deviation-badge {
  background: #0f172a;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 1.3rem;
  font-weight: 800;
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.bps-text {
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 500;
}

.simulator-box {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 20px;
}

.input-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  align-items: flex-end;
  margin-bottom: 20px;
}

.price-input-group label {
  display: block;
  font-size: 0.85rem;
  color: #94a3b8;
  margin-bottom: 8px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.currency-prefix {
  position: absolute;
  left: 14px;
  color: #94a3b8;
  font-weight: 700;
  font-size: 1.1rem;
}

input {
  width: 100%;
  background: #1e293b;
  border: 1px solid #475569;
  color: #f8fafc;
  padding: 12px 14px 12px 30px;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 700;
  outline: none;
  transition: border-color 0.2s;
}

input:focus {
  border-color: #38bdf8;
}

.reference-box {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ref-label {
  font-size: 0.8rem;
  color: #94a3b8;
}

.ref-val {
  font-size: 1.1rem;
  font-weight: 700;
  color: #38bdf8;
}

.presets-section {
  border-top: 1px solid #1e293b;
  padding-top: 16px;
}

.preset-label {
  display: block;
  font-size: 0.85rem;
  color: #94a3b8;
  margin-bottom: 10px;
}

.preset-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-preset {
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.btn-preset-safe {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.3);
  color: #34d399;
}

.btn-preset-safe:hover {
  background: rgba(16, 185, 129, 0.2);
}

.btn-preset-danger {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.3);
  color: #f87171;
}

.btn-preset-danger:hover {
  background: rgba(239, 68, 68, 0.2);
}

.error-box {
  margin-top: 14px;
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

  .status-banner {
    flex-direction: column;
    align-items: flex-start;
    padding: 14px;
    gap: 12px;
  }

  .deviation-badge {
    align-self: flex-start;
    padding: 6px 12px;
    font-size: 1.1rem;
  }

  .simulator-box {
    padding: 14px;
  }

  .input-row {
    grid-template-columns: 1fr;
    gap: 12px;
    margin-bottom: 14px;
  }

  .btn-check {
    width: 100%;
  }

  .btn-preset {
    flex: 1;
    text-align: center;
  }
}
</style>

