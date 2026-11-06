<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { formatEther, parseEther } from "viem";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { CONTRACT_ADDRESSES, TOKEN_ABI } from "../config/contracts";

const { account, isConnected, getWalletClient, updateBalance } = useWeb3();

const tokenName = ref("Loading...");
const tokenSymbol = ref("...");
const totalSupply = ref("0");
const userBalance = ref("0");
const isMinter = ref(false);
const isMinting = ref(false);
const txHash = ref<string | null>(null);
const mintError = ref<string | null>(null);

const fetchTokenData = async () => {
  try {
    const [name, symbol, supply] = await Promise.all([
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
    ]);

    tokenName.value = name;
    tokenSymbol.value = symbol;
    totalSupply.value = Number(formatEther(supply)).toLocaleString();

    if (account.value) {
      const bal = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.governanceToken,
        abi: TOKEN_ABI,
        functionName: "balanceOf",
        args: [account.value],
      });
      userBalance.value = Number(formatEther(bal)).toLocaleString();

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

    // Wait for receipt
    await publicClient.waitForTransactionReceipt({ hash });
    await fetchTokenData();
    await updateBalance();
  } catch (err: any) {
    mintError.value = err.shortMessage || err.message || "Minting failed";
  } finally {
    isMinting.value = false;
  }
};

watch(account, () => {
  fetchTokenData();
});

onMounted(() => {
  fetchTokenData();
});
</script>

<template>
  <div class="card">
    <div class="card-header">
      <div class="card-title-group">
        <span class="icon">🪙</span>
        <div>
          <h3>{{ tokenName }}</h3>
          <p class="subtitle">{{ tokenSymbol }} Token Dashboard</p>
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
        <span class="stat-value">{{ isConnected ? `${userBalance} ${tokenSymbol}` : 'សូមភ្ជាប់ Wallet' }}</span>
      </div>
    </div>

    <div v-if="isConnected" class="action-section">
      <div class="minter-status">
        <span>តួនាទី Minter: </span>
        <span :class="['badge-role', isMinter ? 'role-yes' : 'role-no']">
          {{ isMinter ? '✅ Authorized Minter' : '🔒 Read-Only (Non-Minter)' }}
        </span>
      </div>

      <button
        v-if="isMinter"
        @click="mintTokens"
        :disabled="isMinting"
        class="btn-mint"
      >
        <span v-if="isMinting">⏳ កំពុងដំណើរការ Mint លើ Sepolia...</span>
        <span v-else>✨ Mint 100 {{ tokenSymbol }} ចូលកាបូប</span>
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

.role-no {
  background: rgba(148, 163, 184, 0.2);
  color: #94a3b8;
}

.btn-mint {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  padding: 12px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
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
  font-size: 0.9rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tx-link {
  color: #34d399;
  text-decoration: underline;
}

.error-message {
  padding: 10px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid #ef4444;
  color: #fca5a5;
  border-radius: 8px;
  font-size: 0.9rem;
}
</style>

