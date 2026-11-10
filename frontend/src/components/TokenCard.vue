<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { formatEther, parseEther } from "viem";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { CONTRACT_ADDRESSES, TOKEN_ABI, TOKEN_SALE_ABI } from "../config/contracts";

const { account, isConnected, getWalletClient, updateBalance } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();

const tokenName = ref("Loading...");
const tokenSymbol = ref("...");
const totalSupply = ref("0");
const userBalance = ref("0");
const userBalanceNum = ref(0);
const isMinter = ref(false);
const isMinting = ref(false);
const txHash = ref<string | null>(null);
const mintError = ref<string | null>(null);

// Token Sale states
const buyAmountEth = ref("0.005");
const isBuying = ref(false);
const buyTxHash = ref<string | null>(null);
const buyError = ref<string | null>(null);
const saleRate = ref(1000);
const totalSold = ref("0");

const userBalanceUsd = computed(() => {
  return formatUsd(userBalanceNum.value * cvgPriceUsd.value);
});

const cvgPriceFormatted = computed(() => {
  return formatUsd(cvgPriceUsd.value, 4);
});

const fetchTokenData = async () => {
  try {
    const [name, symbol, supply, rate, sold] = await Promise.all([
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "name",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "symbol",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "totalSupply",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.tokenSale,
        abi: TOKEN_SALE_ABI,
        functionName: "rate",
      }),
      publicClient.readContract({
        address: CONTRACT_ADDRESSES.tokenSale,
        abi: TOKEN_SALE_ABI,
        functionName: "totalTokensSold",
      }),
    ]);

    tokenName.value = name;
    tokenSymbol.value = symbol;
    totalSupply.value = Number(formatEther(supply)).toLocaleString();
    saleRate.value = Number(rate);
    totalSold.value = Number(formatEther(sold)).toLocaleString();

    if (account.value) {
      const bal = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [account.value],
      });
      const balNum = Number(formatEther(bal));
      userBalanceNum.value = balNum;
      userBalance.value = balNum.toLocaleString();

      // Check MINTER_ROLE
      const minterRole = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "MINTER_ROLE",
      });
      isMinter.value = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "hasRole",
        args: [minterRole, account.value],
      });
    }
  } catch (err) {
    console.error("Failed to fetch token data:", err);
  }
};

const mintTokens = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isMinting.value = true;
    mintError.value = null;
    txHash.value = null;

    const hash = await walletClient.writeContract({
      address: CONTRACT_ADDRESSES.governanceToken,
      abi: TOKEN_ABI,
      functionName: "mint",
      args: [account.value, parseEther("100")],
    });

    txHash.value = hash;
    await publicClient.waitForTransactionReceipt({ hash });
    await fetchTokenData();
    await updateBalance();
  } catch (err: any) {
    mintError.value = err.shortMessage || err.message || "Minting failed";
  } finally {
    isMinting.value = false;
  }
};

const buyTokens = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isBuying.value = true;
    buyError.value = null;
    buyTxHash.value = null;

    const ethStr = String(buyAmountEth.value || "0").trim();
    if (!ethStr || Number(ethStr) <= 0) {
      throw new Error("សូមបញ្ចូលចំនួន ETH ធំជាង 0");
    }

    const ethValue = parseEther(ethStr);
    const hash = await walletClient.writeContract({
      address: CONTRACT_ADDRESSES.tokenSale,
      abi: TOKEN_SALE_ABI,
      functionName: "buyTokens",
      args: [account.value],
      value: ethValue,
    });

    buyTxHash.value = hash;
    await publicClient.waitForTransactionReceipt({ hash });
    await fetchTokenData();
    await updateBalance();
  } catch (err: any) {
    buyError.value = err.shortMessage || err.message || "ការទិញមិនជោគជ័យ";
  } finally {
    isBuying.value = false;
  }
};

watch(account, () => {
  fetchTokenData();
});

onMounted(() => {
  fetchTokenData();
  fetchEthPrice();
});
</script>

<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title-group">
        <span class="icon">🪙</span>
        <div>
          <h3>{{ tokenName }}</h3>
          <p class="subtitle">{{ tokenSymbol }} Token Dashboard & Sale</p>
        </div>
      </div>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.governanceToken}`"
        target="_blank"
        class="badge-link"
      >
        Etherscan ↗
      </a>
    </div>

    <div class="stats-grid">
      <div class="stat-box">
        <span class="stat-label">Total Supply</span>
        <span class="stat-value">{{ totalSupply }} {{ tokenSymbol }}</span>
      </div>
      <div class="stat-box highlight">
        <span class="stat-label">សមតុល្យរបស់អ្នក (Your Balance)</span>
        <div class="balance-container">
          <span class="stat-value">{{ isConnected ? `${userBalance} ${tokenSymbol}` : 'សូមភ្ជាប់ Wallet' }}</span>
          <span v-if="isConnected && ethPriceUsd > 0" class="usd-subtext">≈ {{ userBalanceUsd }}</span>
        </div>
      </div>
    </div>

    <!-- Buy CVG Tokens Section (Public for All Users) -->
    <div class="buy-section">
      <div class="buy-header">
        <div class="buy-title">
          <span>🛒 ទិញកាក់ {{ tokenSymbol }} ដោយប្រើ Sepolia ETH</span>
          <span class="rate-badge">1 ETH = {{ saleRate.toLocaleString() }} {{ tokenSymbol }} <span v-if="ethPriceUsd > 0">(1 {{ tokenSymbol }} ≈ {{ cvgPriceFormatted }})</span></span>
        </div>
        <p class="buy-desc">
          អ្នកប្រើប្រាស់ទូទៅអាចទិញកាក់បានដោយសេរី។ ចំណូល ETH នឹងត្រូវបញ្ជូនដោយស្វ័យប្រវត្តិទៅកាន់ 
          <a :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.safeTreasury}`" target="_blank" class="safe-link">
            Safe Multisig (2-of-3) Treasury ↗
          </a>
        </p>
      </div>

      <div v-if="isConnected" class="buy-input-group">
        <div class="input-wrapper">
          <label>ចំនួន ETH ដែលត្រូវទិញ:</label>
          <div class="input-row">
            <input
              v-model="buyAmountEth"
              type="text"
              inputmode="decimal"
              placeholder="0.005"
              class="eth-input"
            />
            <span class="input-unit">ETH</span>
          </div>
        </div>

        <div class="estimate-box">
          <span class="estimate-label">អ្នកនឹងទទួលបាន:</span>
          <span class="estimate-value">
            ~{{ ((Number(buyAmountEth) || 0) * saleRate).toLocaleString() }} {{ tokenSymbol }}
            <span v-if="ethPriceUsd > 0" class="estimate-usd">
              (≈ {{ formatUsd(((Number(buyAmountEth) || 0) * saleRate) * cvgPriceUsd) }})
            </span>
          </span>
        </div>

        <button
          @click="buyTokens"
          :disabled="isBuying || !buyAmountEth || Number(buyAmountEth) <= 0"
          class="btn-buy"
        >
          <span v-if="isBuying">⏳ កំពុងដំណើរការទិញលើ Sepolia...</span>
          <span v-else>⚡ ទិញកាក់ {{ tokenSymbol }} ឥឡូវនេះ (Buy Now)</span>
        </button>

        <div v-if="buyTxHash" class="success-message">
          🎉 ទិញជោគជ័យ! អ្នកទទួលបានកាក់ {{ tokenSymbol }} រួចរាល់ហើយ!
          <a :href="`https://sepolia.etherscan.io/tx/${buyTxHash}`" target="_blank" class="tx-link">
            មើល Tx លើ Etherscan ↗
          </a>
        </div>

        <div v-if="buyError" class="error-message">
          ❌ {{ buyError }}
        </div>
      </div>

      <div v-else class="connect-prompt">
        សូមចុច "ភ្ជាប់ Wallet" ខាងលើដើម្បីទិញកាក់ {{ tokenSymbol }}
      </div>
    </div>

    <!-- Admin / Minter Role Section -->
    <div v-if="isConnected && isMinter" class="action-section">
      <div class="minter-status">
        <span>តួនាទី Minter: </span>
        <span class="badge-role role-yes">
          ✅ Authorized Minter
        </span>
      </div>

      <button
        @click="mintTokens"
        :disabled="isMinting"
        class="btn-mint"
      >
        <span v-if="isMinting">⏳ កំពុងដំណើរការ Mint លើ Sepolia...</span>
        <span v-else>✨ Admin Mint 100 {{ tokenSymbol }} ចូលកាបូប</span>
      </button>

      <div v-if="txHash" class="success-message">
        🎉 Mint ជោគជ័យ!
        <a :href="`https://sepolia.etherscan.io/tx/${txHash}`" target="_blank" class="tx-link">
          មើល Transaction ↗
        </a>
      </div>

      <div v-if="mintError" class="error-message">
        ❌ {{ mintError }}
      </div>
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

.badge-link:hover {
  background: rgba(56, 189, 248, 0.2);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-box {
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-box.highlight {
  border-color: rgba(56, 189, 248, 0.3);
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
}

.stat-label {
  color: #94a3b8;
  font-size: 0.85rem;
}

.stat-value {
  color: #f1f5f9;
  font-size: 1.4rem;
  font-weight: 700;
}

.balance-container {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.usd-subtext {
  color: #38bdf8;
  font-size: 0.95rem;
  font-weight: 600;
}

.estimate-usd {
  color: #38bdf8;
  font-weight: 600;
  margin-left: 4px;
}

/* Buy Section Styling */
.buy-section {
  background: #0f172a;
  border: 1px solid rgba(56, 189, 248, 0.25);
  border-radius: 14px;
  padding: 20px;
  margin-bottom: 16px;
}

.buy-header {
  margin-bottom: 16px;
}

.buy-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-weight: 700;
  color: #f8fafc;
  font-size: 1.05rem;
}

.rate-badge {
  background: rgba(56, 189, 248, 0.15);
  border: 1px solid rgba(56, 189, 248, 0.3);
  color: #38bdf8;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.buy-desc {
  margin: 6px 0 0;
  font-size: 0.82rem;
  color: #94a3b8;
  line-height: 1.4;
}

.safe-link {
  color: #38bdf8;
  text-decoration: underline;
}

.buy-input-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-wrapper label {
  display: block;
  font-size: 0.85rem;
  color: #cbd5e1;
  margin-bottom: 6px;
}

.input-row {
  display: flex;
  position: relative;
  align-items: center;
}

.eth-input {
  width: 100%;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 10px 50px 10px 14px;
  color: #f8fafc;
  font-size: 1.1rem;
  font-weight: 600;
  outline: none;
  transition: border-color 0.2s;
}

.eth-input:focus {
  border-color: #38bdf8;
}

.input-unit {
  position: absolute;
  right: 14px;
  color: #94a3b8;
  font-weight: 600;
  font-size: 0.9rem;
}

.estimate-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: rgba(30, 41, 59, 0.6);
  border-radius: 8px;
  font-size: 0.9rem;
}

.estimate-label {
  color: #94a3b8;
}

.estimate-value {
  color: #34d399;
  font-weight: 700;
  font-size: 1.05rem;
}

.btn-buy {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 13px;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
}

.btn-buy:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.45);
}

.btn-buy:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.connect-prompt {
  text-align: center;
  padding: 14px;
  color: #94a3b8;
  font-size: 0.9rem;
}

.action-section {
  border-top: 1px solid #334155;
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.minter-status {
  font-size: 0.9rem;
  color: #cbd5e1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge-role {
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
}

.role-yes {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}

.btn-mint {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 10px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.btn-mint:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4);
}

.btn-mint:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success-message {
  padding: 10px;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid #10b981;
  color: #6ee7b7;
  border-radius: 8px;
  font-size: 0.88rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.tx-link {
  color: #34d399;
  text-decoration: underline;
  font-weight: 600;
}

.error-message {
  padding: 10px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid #ef4444;
  color: #fca5a5;
  border-radius: 8px;
  font-size: 0.88rem;
}

@media (max-width: 640px) {
  .card {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .stat-box {
    padding: 12px;
  }

  .stat-value {
    font-size: 1.15rem;
  }

  .buy-section {
    padding: 14px;
  }

  .buy-title {
    font-size: 0.95rem;
  }

  .rate-badge {
    font-size: 0.72rem;
  }

  .btn-buy,
  .btn-mint {
    padding: 10px;
    font-size: 0.88rem;
  }
}

@media (max-width: 420px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
