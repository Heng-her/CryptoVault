<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { formatEther, parseEther } from "viem";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import {
  CONTRACT_ADDRESSES,
  SWAP_ABI,
  TOKEN_ABI,
} from "../config/contracts";

const { account, balance, isConnected, getWalletClient, updateBalance } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();

// State
const mode = ref<"ETH_TO_CVG" | "CVG_TO_ETH">("ETH_TO_CVG");
const ethReserve = ref<bigint>(0n);
const tokenReserve = ref<bigint>(0n);
const userCvgBalance = ref<bigint>(0n);
const userAllowance = ref<bigint>(0n);

const payAmount = ref<string>("0.001");
const estimatedOut = ref<string>("0");
const minOut = ref<string>("0");

const isApproving = ref(false);
const isSwapping = ref(false);
const isRefreshing = ref(false);
const swapError = ref<string | null>(null);
const successHash = ref<string | null>(null);

// Formatted reserves
const formattedEthReserve = computed(() => {
  return Number(formatEther(ethReserve.value)).toFixed(4);
});

const formattedTokenReserve = computed(() => {
  return Number(formatEther(tokenReserve.value)).toFixed(4);
});

const ethReserveUsd = computed(() => {
  return formatUsd(Number(formatEther(ethReserve.value)) * ethPriceUsd.value);
});

const tokenReserveUsd = computed(() => {
  return formatUsd(Number(formatEther(tokenReserve.value)) * cvgPriceUsd.value);
});

const cvgPriceFormatted = computed(() => {
  return formatUsd(cvgPriceUsd.value, 4);
});

const spotRate = computed(() => {
  if (ethReserve.value === 0n || tokenReserve.value === 0n) return "0";
  const eth = Number(formatEther(ethReserve.value));
  const cvg = Number(formatEther(tokenReserve.value));
  return (cvg / eth).toFixed(2);
});

const formattedUserCvg = computed(() => {
  return Number(formatEther(userCvgBalance.value)).toFixed(4);
});

const userCvgUsd = computed(() => {
  return formatUsd(Number(formatEther(userCvgBalance.value)) * cvgPriceUsd.value);
});

const userEthUsd = computed(() => {
  return formatUsd(Number(balance.value) * ethPriceUsd.value);
});

const payAmountUsd = computed(() => {
  const num = Number(payAmount.value) || 0;
  const unitPrice = mode.value === "ETH_TO_CVG" ? ethPriceUsd.value : cvgPriceUsd.value;
  return formatUsd(num * unitPrice);
});

const estimatedOutUsd = computed(() => {
  const num = Number(estimatedOut.value) || 0;
  const unitPrice = mode.value === "ETH_TO_CVG" ? cvgPriceUsd.value : ethPriceUsd.value;
  return formatUsd(num * unitPrice);
});

const needsApproval = computed(() => {
  if (mode.value !== "CVG_TO_ETH") return false;
  const payStr = String(payAmount.value || "0").trim();
  if (!payStr || Number(payStr) <= 0) return false;
  try {
    const payWei = parseEther(payStr);
    return userAllowance.value < payWei;
  } catch {
    return false;
  }
});

// Fetch Pool and User State
const fetchSwapData = async () => {
  try {
    isRefreshing.value = true;

    // Fetch reserves from Swap contract
    const [eRes, tRes] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.swap,
        abi: SWAP_ABI,
        functionName: "ethReserve",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.swap,
        abi: SWAP_ABI,
        functionName: "tokenReserve",
      }),
    ]);

    ethReserve.value = eRes;
    tokenReserve.value = tRes;

    // Fetch user token balance & allowance if connected
    if (account.value) {
      const [cvgBal, allowance] = await Promise.all([
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "balanceOf",
          args: [account.value],
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "allowance",
          args: [account.value, CONTRACT_ADDRESSES.swap],
        }),
      ]);

      userCvgBalance.value = cvgBal;
      userAllowance.value = allowance;
    }

    calculateQuote();
  } catch (err: any) {
    console.error("Failed to fetch swap data:", err);
  } finally {
    isRefreshing.value = false;
  }
};

// Calculate Expected Amount Out
const calculateQuote = () => {
  const payStr = String(payAmount.value || "0").trim();
  if (!payStr || Number(payStr) <= 0 || ethReserve.value === 0n || tokenReserve.value === 0n) {
    estimatedOut.value = "0";
    minOut.value = "0";
    return;
  }

  try {
    const amountIn = parseEther(payStr);
    const reserveIn = mode.value === "ETH_TO_CVG" ? ethReserve.value : tokenReserve.value;
    const reserveOut = mode.value === "ETH_TO_CVG" ? tokenReserve.value : ethReserve.value;

    // x * y = k with 0.3% fee: amountInWithFee = amountIn * 997
    const amountInWithFee = amountIn * 997n;
    const numerator = amountInWithFee * reserveOut;
    const denominator = (reserveIn * 1000n) + amountInWithFee;

    const out = numerator / denominator;
    estimatedOut.value = Number(formatEther(out)).toFixed(6);

    // 1% slippage protection (99% of estimated out)
    const min = (out * 99n) / 100n;
    minOut.value = Number(formatEther(min)).toFixed(6);
  } catch (err) {
    estimatedOut.value = "0";
    minOut.value = "0";
  }
};

const switchMode = () => {
  mode.value = mode.value === "ETH_TO_CVG" ? "CVG_TO_ETH" : "ETH_TO_CVG";
  payAmount.value = mode.value === "ETH_TO_CVG" ? "0.001" : "1";
  swapError.value = null;
  successHash.value = null;
  calculateQuote();
};

const setMax = () => {
  if (mode.value === "ETH_TO_CVG") {
    // Leave small gas buffer for ETH
    const ethNum = Math.max(0, Number(balance.value) - 0.005);
    payAmount.value = ethNum > 0 ? ethNum.toFixed(4) : "0";
  } else {
    payAmount.value = formatEther(userCvgBalance.value);
  }
  calculateQuote();
};

// Approve CVG to Swap Contract
const handleApprove = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isApproving.value = true;
    swapError.value = null;
    successHash.value = null;

    const payStr = String(payAmount.value || "0").trim();
    const amountToApprove = parseEther(payStr);

    const hash = await walletClient.writeContract({
      address: CONTRACT_ADDRESSES.governanceToken,
      abi: TOKEN_ABI,
      functionName: "approve",
      args: [CONTRACT_ADDRESSES.swap, amountToApprove],
    });

    await publicClient.waitForTransactionReceipt({ hash });
    await fetchSwapData();
  } catch (err: any) {
    swapError.value = err.shortMessage || err.message || "ការ Approve បានបរាជ័យ";
  } finally {
    isApproving.value = false;
  }
};

// Execute Swap
const handleSwap = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isSwapping.value = true;
    swapError.value = null;
    successHash.value = null;

    const payStr = String(payAmount.value || "0").trim();
    const amountIn = parseEther(payStr);
    const minReceived = parseEther(minOut.value);

    let hash: `0x${string}`;

    if (mode.value === "ETH_TO_CVG") {
      // ETH -> CVG
      hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESSES.swap,
        abi: SWAP_ABI,
        functionName: "swapEthForCvg",
        args: [minReceived],
        value: amountIn,
      });
    } else {
      // CVG -> ETH
      hash = await walletClient.writeContract({
        address: CONTRACT_ADDRESSES.swap,
        abi: SWAP_ABI,
        functionName: "swapCvgForEth",
        args: [amountIn, minReceived],
      });
    }

    successHash.value = hash;
    await publicClient.waitForTransactionReceipt({ hash });

    // Refresh all balances
    await Promise.all([fetchSwapData(), updateBalance()]);
  } catch (err: any) {
    swapError.value = err.shortMessage || err.message || "ការដោះដូរបានបរាជ័យ";
  } finally {
    isSwapping.value = false;
  }
};

watch([payAmount, mode], () => {
  calculateQuote();
});

watch(account, () => {
  fetchSwapData();
});

onMounted(() => {
  fetchSwapData();
  fetchEthPrice();
});
</script>

<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title-group">
        <span class="icon">🔄</span>
        <div>
          <h3>CryptoVault DEX Swap</h3>
          <p class="subtitle">AMM Constant Product (x * y = k) • 0.3% Fee</p>
        </div>
      </div>
      <div class="header-actions">
        <button
          @click="fetchSwapData"
          class="refresh-btn"
          :disabled="isRefreshing"
          title="Refresh Reserves"
        >
          {{ isRefreshing ? "..." : "🔄 Refresh" }}
        </button>
        <a
          :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.swap}`"
          target="_blank"
          class="badge-link"
        >
          Etherscan ↗
        </a>
      </div>
    </div>

    <!-- Pool Liquidity Reserves Summary -->
    <div class="reserves-panel">
      <div class="res-item">
        <span class="res-label">💧 ETH Reserve</span>
        <span class="res-val">{{ formattedEthReserve }} ETH</span>
        <span v-if="ethPriceUsd > 0" class="res-sub-usd">≈ {{ ethReserveUsd }}</span>
      </div>
      <div class="res-divider"></div>
      <div class="res-item">
        <span class="res-label">🪙 CVG Reserve</span>
        <span class="res-val">{{ formattedTokenReserve }} CVG</span>
        <span v-if="ethPriceUsd > 0" class="res-sub-usd">≈ {{ tokenReserveUsd }}</span>
      </div>
      <div class="res-divider"></div>
      <div class="res-item">
        <span class="res-label">📊 Pool Rate</span>
        <span class="res-val">1 ETH ≈ {{ spotRate }} CVG</span>
        <span v-if="ethPriceUsd > 0" class="res-sub-usd">1 CVG ≈ {{ cvgPriceFormatted }}</span>
      </div>
    </div>

    <!-- Direction Selector Tabs -->
    <div class="tabs-container">
      <button
        class="tab-btn"
        :class="{ active: mode === 'ETH_TO_CVG' }"
        @click="mode !== 'ETH_TO_CVG' && switchMode()"
      >
        <span>⚡ ទិញ CVG</span>
        <span class="tab-sub">ETH ➔ CVG</span>
      </button>
      <button
        class="tab-btn"
        :class="{ active: mode === 'CVG_TO_ETH' }"
        @click="mode !== 'CVG_TO_ETH' && switchMode()"
      >
        <span>💰 លក់ CVG</span>
        <span class="tab-sub">CVG ➔ ETH</span>
      </button>
    </div>

    <!-- Swap Form -->
    <div class="swap-box">
      <!-- Input Asset -->
      <div class="input-group">
        <div class="input-header">
          <label class="input-label">
            {{ mode === 'ETH_TO_CVG' ? 'ចំនួន ETH ដែលត្រូវបង់ (You Pay)' : 'ចំនួន CVG ដែលត្រូវលក់ (You Pay)' }}
          </label>
          <div class="balance-line">
            <span class="bal-text">
              សមតុល្យ:
              <strong>
                {{ mode === 'ETH_TO_CVG' ? `${balance} ETH` : `${formattedUserCvg} CVG` }}
              </strong>
              <span v-if="ethPriceUsd > 0" class="bal-usd">
                (≈ {{ mode === 'ETH_TO_CVG' ? userEthUsd : userCvgUsd }})
              </span>
            </span>
            <button class="max-btn" @click="setMax" type="button">MAX</button>
          </div>
        </div>

        <div class="input-wrapper">
          <input
            v-model="payAmount"
            type="text"
            inputmode="decimal"
            placeholder="0.0"
            class="crypto-input"
          />
          <div class="asset-col">
            <span class="asset-tag">
              {{ mode === 'ETH_TO_CVG' ? 'ETH' : 'CVG' }}
            </span>
            <span v-if="ethPriceUsd > 0 && Number(payAmount) > 0" class="mini-usd">
              ≈ {{ payAmountUsd }}
            </span>
          </div>
        </div>
      </div>

      <!-- Switch Arrow Button -->
      <div class="arrow-container">
        <button @click="switchMode" class="switch-direction-btn" title="ប្តូរទិសដៅដោះដូរ">
          ⇅
        </button>
      </div>

      <!-- Output Asset -->
      <div class="input-group">
        <div class="input-header">
          <label class="input-label">
            {{ mode === 'ETH_TO_CVG' ? 'ចំនួន CVG ទទួលបាន (You Receive)' : 'ចំនួន ETH ទទួលបាន (You Receive)' }}
          </label>
          <span class="quote-tag">AMM Quote</span>
        </div>

        <div class="input-wrapper readonly-wrapper">
          <div class="crypto-input readonly-text">
            {{ estimatedOut }}
          </div>
          <div class="asset-col">
            <span class="asset-tag">
              {{ mode === 'ETH_TO_CVG' ? 'CVG' : 'ETH' }}
            </span>
            <span v-if="ethPriceUsd > 0 && Number(estimatedOut) > 0" class="mini-usd">
              ≈ {{ estimatedOutUsd }}
            </span>
          </div>
        </div>
      </div>

      <!-- Pricing & Slippage Details -->
      <div class="trade-details">
        <div class="detail-row">
          <span>កម្រៃជើងសារ Pool (Liquidity Fee):</span>
          <strong>0.30%</strong>
        </div>
        <div class="detail-row">
          <span>អប្បបរមាដែលនឹងទទួលបាន (Slippage 1%):</span>
          <strong>
            {{ minOut }} {{ mode === 'ETH_TO_CVG' ? 'CVG' : 'ETH' }}
            <span v-if="ethPriceUsd > 0 && Number(minOut) > 0" class="detail-usd">
              (≈ {{ formatUsd(Number(minOut) * (mode === 'ETH_TO_CVG' ? cvgPriceUsd : ethPriceUsd)) }})
            </span>
          </strong>
        </div>
      </div>

      <!-- Feedback Alerts -->
      <div v-if="swapError" class="alert-box error-alert">
        <span>❌ {{ swapError }}</span>
      </div>

      <div v-if="successHash" class="alert-box success-alert">
        <div>
          <span>✅ ដោះដូរដោយជោគជ័យ!</span>
          <a
            :href="`https://sepolia.etherscan.io/tx/${successHash}`"
            target="_blank"
            class="tx-link"
          >
            មើលលើ Etherscan ↗
          </a>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="actions-wrapper">
        <button
          v-if="!isConnected"
          class="btn-primary full-width"
          disabled
        >
          🔒 សូមភ្ជាប់ Wallet ជាមុនសិន
        </button>

        <!-- If Selling CVG and Needs Approval -->
        <button
          v-else-if="needsApproval"
          @click="handleApprove"
          :disabled="isApproving"
          class="btn-secondary full-width"
        >
          <span v-if="isApproving">⏳ កំពុង Approve CVG Token...</span>
          <span v-else>🔓 អនុញ្ញាត CVG (Approve CVG to Swap)</span>
        </button>

        <!-- Swap Button -->
        <button
          v-else
          @click="handleSwap"
          :disabled="isSwapping || Number(payAmount) <= 0"
          class="btn-primary full-width"
        >
          <span v-if="isSwapping">⏳ កំពុងដំណើរការដោះដូរ (Swapping)...</span>
          <span v-else>
            {{ mode === 'ETH_TO_CVG' ? '⚡ ដោះដូរ ETH ➔ CVG ឥឡូវនេះ' : '💰 ដោះដូរ CVG ➔ ETH ឥឡូវនេះ' }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon {
  font-size: 1.8rem;
}

h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #f8fafc;
}

.subtitle {
  margin: 2px 0 0;
  font-size: 0.8rem;
  color: #94a3b8;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.refresh-btn {
  background: #1e293b;
  border: 1px solid #334155;
  color: #94a3b8;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: #334155;
  color: #f8fafc;
}

.badge-link {
  background: rgba(56, 189, 248, 0.1);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.3);
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.75rem;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
}

.badge-link:hover {
  background: rgba(56, 189, 248, 0.2);
}

/* Reserves Panel */
.reserves-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 12px 16px;
  gap: 8px;
  flex-wrap: wrap;
}

.res-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.res-label {
  font-size: 0.72rem;
  color: #94a3b8;
}

.res-val {
  font-size: 0.95rem;
  font-weight: 700;
  color: #38bdf8;
}

.res-sub-usd {
  font-size: 0.72rem;
  color: #cbd5e1;
  font-weight: 500;
}

.res-divider {
  width: 1px;
  height: 28px;
  background: #334155;
}

/* Tabs */
.tabs-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  background: #0b1120;
  padding: 4px;
  border-radius: 10px;
}

.tab-btn {
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: 600;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.tab-sub {
  font-size: 0.7rem;
  color: #64748b;
}

.tab-btn.active {
  background: #1e293b;
  color: #38bdf8;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.tab-btn.active .tab-sub {
  color: #94a3b8;
}

/* Swap Form */
.swap-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-group {
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.input-label {
  font-size: 0.75rem;
  color: #94a3b8;
}

.balance-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: #94a3b8;
}

.bal-usd {
  color: #38bdf8;
  font-weight: 500;
}

.max-btn {
  background: rgba(56, 189, 248, 0.15);
  border: 1px solid rgba(56, 189, 248, 0.3);
  color: #38bdf8;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 700;
  cursor: pointer;
}

.max-btn:hover {
  background: rgba(56, 189, 248, 0.3);
}

.quote-tag {
  font-size: 0.68rem;
  background: #1e293b;
  color: #64748b;
  padding: 2px 6px;
  border-radius: 4px;
}

.input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.crypto-input {
  flex: 1;
  background: transparent;
  border: none;
  font-size: 1.25rem;
  font-weight: 700;
  color: #f8fafc;
  outline: none;
}

.readonly-text {
  color: #38bdf8;
}

.asset-tag {
  background: #1e293b;
  border: 1px solid #334155;
  color: #f8fafc;
  padding: 4px 10px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.85rem;
}

.asset-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.mini-usd {
  font-size: 0.7rem;
  color: #94a3b8;
}

.detail-usd {
  color: #38bdf8;
  font-weight: 600;
  margin-left: 4px;
}

.arrow-container {
  display: flex;
  justify-content: center;
  margin: -6px 0;
}

.switch-direction-btn {
  background: #1e293b;
  border: 2px solid #0f172a;
  color: #38bdf8;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  transition: all 0.2s;
}

.switch-direction-btn:hover {
  background: #38bdf8;
  color: #0f172a;
  transform: rotate(180deg);
}

/* Trade Details */
.trade-details {
  background: rgba(15, 23, 42, 0.6);
  border: 1px dashed #334155;
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.72rem;
  color: #94a3b8;
}

.detail-row strong {
  color: #cbd5e1;
}

/* Alerts */
.alert-box {
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 0.8rem;
}

.error-alert {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
}

.success-alert {
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #10b981;
}

.tx-link {
  color: #38bdf8;
  text-decoration: underline;
  margin-left: 8px;
  font-weight: 600;
}

/* Buttons */
.actions-wrapper {
  margin-top: 4px;
}

.full-width {
  width: 100%;
  padding: 12px;
  font-size: 0.95rem;
  font-weight: 700;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
  border: none;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(2, 132, 199, 0.25);
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.95;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  border: none;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(217, 119, 6, 0.25);
}

.btn-secondary:hover:not(:disabled) {
  opacity: 0.95;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .card {
    padding: 16px;
    gap: 16px;
  }

  .reserves-panel {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    padding: 12px;
  }

  .res-divider {
    display: none;
  }

  .res-item:last-child {
    grid-column: span 2;
  }

  .crypto-input {
    font-size: 1.1rem;
  }

  .tab-btn {
    padding: 6px 8px;
    font-size: 0.8rem;
  }

  .full-width {
    padding: 10px;
    font-size: 0.88rem;
  }
}
</style>

