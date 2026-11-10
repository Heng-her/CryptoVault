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
  <div class="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-5">
    <!-- Header -->
    <div class="flex justify-between items-center flex-wrap gap-3">
      <div class="flex items-center gap-3">
        <span class="text-2xl sm:text-3xl shrink-0">🪙</span>
        <div>
          <h3 class="m-0 text-base sm:text-lg font-bold text-slate-100">{{ tokenName }}</h3>
          <p class="m-0 mt-0.5 text-xs text-slate-400">{{ tokenSymbol }} Token Dashboard & Sale</p>
        </div>
      </div>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.governanceToken}`"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sky-400 text-xs px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 rounded-md transition-colors no-underline font-medium"
      >
        Etherscan ↗
      </a>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      <div class="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-1">
        <span class="text-xs text-slate-400 font-medium">Total Supply</span>
        <span class="text-base sm:text-lg font-bold text-slate-100 font-mono">{{ totalSupply }} {{ tokenSymbol }}</span>
      </div>
      <div class="bg-slate-950/60 border border-sky-500/30 rounded-xl p-3.5 flex flex-col gap-1">
        <span class="text-xs text-slate-400 font-medium">សមតុល្យរបស់អ្នក (Your Balance)</span>
        <div class="flex items-baseline gap-2 flex-wrap">
          <span class="text-base sm:text-lg font-bold text-slate-100 font-mono">
            {{ isConnected ? `${userBalance} ${tokenSymbol}` : 'សូមភ្ជាប់ Wallet' }}
          </span>
          <span v-if="isConnected && ethPriceUsd > 0" class="text-xs sm:text-sm text-sky-400 font-semibold font-mono">
            ≈ {{ userBalanceUsd }}
          </span>
        </div>
      </div>
    </div>

    <!-- Buy CVG Tokens Section (Public for All Users) -->
    <div class="bg-slate-950/50 border border-indigo-500/30 rounded-xl p-4 sm:p-5 flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between flex-wrap gap-2 text-sm sm:text-base font-bold text-slate-100">
          <span>🛒 ទិញកាក់ {{ tokenSymbol }} ដោយប្រើ Sepolia ETH</span>
          <span class="text-xs px-2.5 py-1 bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 rounded-full font-semibold">
            1 ETH = {{ saleRate.toLocaleString() }} {{ tokenSymbol }}
            <span v-if="ethPriceUsd > 0" class="ml-1">(1 {{ tokenSymbol }} ≈ {{ cvgPriceFormatted }})</span>
          </span>
        </div>
        <p class="text-xs text-slate-400 leading-relaxed m-0">
          អ្នកប្រើប្រាស់ទូទៅអាចទិញកាក់បានដោយសេរី។ ចំណូល ETH នឹងត្រូវបញ្ជូនដោយស្វ័យប្រវត្តិទៅកាន់ 
          <a :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.safeTreasury}`" target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:underline font-medium">
            Safe Multisig (2-of-3) Treasury ↗
          </a>
        </p>
      </div>

      <div v-if="isConnected" class="flex flex-col gap-3.5">
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-slate-300">ចំនួន ETH ដែលត្រូវទិញ:</label>
          <div class="relative flex items-center">
            <input
              v-model="buyAmountEth"
              type="text"
              inputmode="decimal"
              placeholder="0.005"
              class="w-full bg-slate-900 border border-slate-700 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 rounded-xl px-3.5 py-2.5 pr-14 text-sm font-mono text-slate-100 outline-none transition-all"
            />
            <span class="absolute right-3.5 text-xs font-bold text-slate-400 pointer-events-none">ETH</span>
          </div>
        </div>

        <div class="flex items-center justify-between px-3.5 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-xs sm:text-sm">
          <span class="text-slate-400">អ្នកនឹងទទួលបាន:</span>
          <span class="font-bold text-emerald-400 font-mono">
            ~{{ ((Number(buyAmountEth) || 0) * saleRate).toLocaleString() }} {{ tokenSymbol }}
            <span v-if="ethPriceUsd > 0" class="text-xs text-sky-400 ml-1 font-semibold">
              (≈ {{ formatUsd(((Number(buyAmountEth) || 0) * saleRate) * cvgPriceUsd) }})
            </span>
          </span>
        </div>

        <button
          @click="buyTokens"
          :disabled="isBuying || !buyAmountEth || Number(buyAmountEth) <= 0"
          class="w-full py-2.5 sm:py-3 px-4 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 active:scale-[0.99] text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-indigo-600/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
        >
          <span v-if="isBuying">⏳ កំពុងដំណើរការទិញលើ Sepolia...</span>
          <span v-else>⚡ ទិញកាក់ {{ tokenSymbol }} ឥឡូវនេះ (Buy Now)</span>
        </button>

        <div v-if="buyTxHash" class="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2">
          <span>🎉 ទិញជោគជ័យ! អ្នកទទួលបានកាក់ {{ tokenSymbol }} រួចរាល់ហើយ!</span>
          <a :href="`https://sepolia.etherscan.io/tx/${buyTxHash}`" target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:underline font-medium text-xs">
            មើល Tx លើ Etherscan ↗
          </a>
        </div>

        <div v-if="buyError" class="p-3 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm">
          ❌ {{ buyError }}
        </div>
      </div>

      <div v-else class="text-center py-4 text-xs sm:text-sm text-slate-400 bg-slate-900/40 border border-slate-800 rounded-xl">
        សូមចុច "ភ្ជាប់ Wallet" ខាងលើដើម្បីទិញកាក់ {{ tokenSymbol }}
      </div>
    </div>

    <!-- Admin / Minter Role Section -->
    <div v-if="isConnected && isMinter" class="pt-4 border-t border-slate-800 flex flex-col gap-3">
      <div class="flex items-center justify-between text-xs sm:text-sm text-slate-300">
        <span>តួនាទី Minter: </span>
        <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
          ✅ Authorized Minter
        </span>
      </div>

      <button
        @click="mintTokens"
        :disabled="isMinting"
        class="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.99] text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-emerald-600/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
      >
        <span v-if="isMinting">⏳ កំពុងដំណើរការ Mint លើ Sepolia...</span>
        <span v-else>✨ Admin Mint 100 {{ tokenSymbol }} ចូលកាបូប</span>
      </button>

      <div v-if="txHash" class="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2">
        <span>🎉 Mint ជោគជ័យ!</span>
        <a :href="`https://sepolia.etherscan.io/tx/${txHash}`" target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:underline font-medium text-xs">
          មើល Transaction ↗
        </a>
      </div>

      <div v-if="mintError" class="p-3 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm">
        ❌ {{ mintError }}
      </div>
    </div>
  </div>
</template>
