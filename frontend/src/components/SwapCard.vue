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
  <div class="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col gap-5">
    <!-- Header -->
    <div class="flex justify-between items-center flex-wrap gap-3">
      <div class="flex items-center gap-3">
        <span class="text-2xl sm:text-3xl shrink-0">🔄</span>
        <div>
          <h3 class="m-0 text-base sm:text-lg font-bold text-slate-100">CryptoVault DEX Swap</h3>
          <p class="m-0 mt-0.5 text-xs text-slate-400">AMM Constant Product (x * y = k) • 0.3% Fee</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="fetchSwapData"
          class="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-colors border-none cursor-pointer font-medium disabled:opacity-50"
          :disabled="isRefreshing"
          title="Refresh Reserves"
        >
          {{ isRefreshing ? "..." : "🔄 Refresh" }}
        </button>
        <a
          :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.swap}`"
          target="_blank"
          rel="noopener noreferrer"
          class="text-sky-400 text-xs px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 rounded-md transition-colors no-underline font-medium"
        >
          Etherscan ↗
        </a>
      </div>
    </div>

    <!-- Pool Liquidity Reserves Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-950/60 border border-slate-800/80 rounded-xl">
      <div class="flex flex-col gap-0.5 text-center sm:text-left">
        <span class="text-xs text-slate-400 font-medium">💧 ETH Reserve</span>
        <span class="text-sm sm:text-base font-bold text-slate-100 font-mono">{{ formattedEthReserve }} ETH</span>
        <span v-if="ethPriceUsd > 0" class="text-xs text-sky-400 font-mono font-medium">≈ {{ ethReserveUsd }}</span>
      </div>
      <div class="flex flex-col gap-0.5 text-center sm:text-left border-t sm:border-t-0 sm:border-l border-slate-800/80 pt-2 sm:pt-0 sm:pl-3">
        <span class="text-xs text-slate-400 font-medium">🪙 CVG Reserve</span>
        <span class="text-sm sm:text-base font-bold text-slate-100 font-mono">{{ formattedTokenReserve }} CVG</span>
        <span v-if="ethPriceUsd > 0" class="text-xs text-sky-400 font-mono font-medium">≈ {{ tokenReserveUsd }}</span>
      </div>
      <div class="flex flex-col gap-0.5 text-center sm:text-left border-t sm:border-t-0 sm:border-l border-slate-800/80 pt-2 sm:pt-0 sm:pl-3">
        <span class="text-xs text-slate-400 font-medium">📊 Pool Rate</span>
        <span class="text-sm sm:text-base font-bold text-slate-100 font-mono">1 ETH ≈ {{ spotRate }} CVG</span>
        <span v-if="ethPriceUsd > 0" class="text-xs text-sky-400 font-mono font-medium">1 CVG ≈ {{ cvgPriceFormatted }}</span>
      </div>
    </div>

    <!-- Direction Selector Tabs -->
    <div class="grid grid-cols-2 gap-2 p-1 bg-slate-950/70 border border-slate-800/80 rounded-xl">
      <button
        class="py-2.5 px-3 rounded-lg font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all cursor-pointer border-none"
        :class="mode === 'ETH_TO_CVG' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 bg-transparent hover:text-slate-200'"
        @click="mode !== 'ETH_TO_CVG' && switchMode()"
      >
        <span>⚡ ទិញ CVG</span>
        <span class="text-[0.7rem] sm:text-xs font-normal opacity-80">ETH ➔ CVG</span>
      </button>
      <button
        class="py-2.5 px-3 rounded-lg font-bold text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all cursor-pointer border-none"
        :class="mode === 'CVG_TO_ETH' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 bg-transparent hover:text-slate-200'"
        @click="mode !== 'CVG_TO_ETH' && switchMode()"
      >
        <span>💰 លក់ CVG</span>
        <span class="text-[0.7rem] sm:text-xs font-normal opacity-80">CVG ➔ ETH</span>
      </button>
    </div>

    <!-- Swap Form -->
    <div class="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 sm:p-5 flex flex-col gap-4">
      <!-- Input Asset -->
      <div class="flex flex-col gap-1.5">
        <div class="flex justify-between items-center text-xs font-semibold text-slate-300 flex-wrap gap-1">
          <label>
            {{ mode === 'ETH_TO_CVG' ? 'ចំនួន ETH ដែលត្រូវបង់ (You Pay)' : 'ចំនួន CVG ដែលត្រូវលក់ (You Pay)' }}
          </label>
          <div class="flex items-center gap-2 text-xs text-slate-400">
            <span>
              សមតុល្យ:
              <strong class="text-slate-200 font-semibold">
                {{ mode === 'ETH_TO_CVG' ? `${balance} ETH` : `${formattedUserCvg} CVG` }}
              </strong>
              <span v-if="ethPriceUsd > 0" class="text-sky-400 ml-1 font-mono font-medium">
                (≈ {{ mode === 'ETH_TO_CVG' ? userEthUsd : userCvgUsd }})
              </span>
            </span>
            <button class="px-1.5 py-0.5 text-[0.7rem] bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 font-bold rounded cursor-pointer border-none transition-colors" @click="setMax" type="button">MAX</button>
          </div>
        </div>

        <div class="relative flex items-center bg-slate-900 border border-slate-700/80 focus-within:border-sky-400 focus-within:ring-1 focus-within:ring-sky-400 rounded-xl overflow-hidden px-3.5 py-2.5 transition-all">
          <input
            v-model="payAmount"
            type="text"
            inputmode="decimal"
            placeholder="0.0"
            class="w-full bg-transparent border-none text-sm sm:text-base font-mono text-slate-100 outline-none p-0"
          />
          <div class="flex flex-col items-end shrink-0 ml-2">
            <span class="text-xs sm:text-sm font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded-md">
              {{ mode === 'ETH_TO_CVG' ? 'ETH' : 'CVG' }}
            </span>
            <span v-if="ethPriceUsd > 0 && Number(payAmount) > 0" class="text-[0.7rem] text-sky-400 font-mono mt-0.5 font-medium">
              ≈ {{ payAmountUsd }}
            </span>
          </div>
        </div>
      </div>

      <!-- Switch Arrow Button -->
      <div class="flex justify-center -my-1.5 z-10">
        <button
          @click="switchMode"
          class="w-8 h-8 rounded-full bg-slate-800 hover:bg-indigo-600 border border-slate-700 hover:border-indigo-500 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold shadow-md transition-all cursor-pointer"
          title="ប្តូរទិសដៅដោះដូរ"
        >
          ⇅
        </button>
      </div>

      <!-- Output Asset -->
      <div class="flex flex-col gap-1.5">
        <div class="flex justify-between items-center text-xs font-semibold text-slate-300 flex-wrap gap-1">
          <label>
            {{ mode === 'ETH_TO_CVG' ? 'ចំនួន CVG ទទួលបាន (You Receive)' : 'ចំនួន ETH ទទួលបាន (You Receive)' }}
          </label>
          <span class="text-[0.7rem] px-2 py-0.5 bg-slate-800 text-sky-400 font-semibold rounded-full border border-sky-400/20">AMM Quote</span>
        </div>

        <div class="relative flex items-center bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden px-3.5 py-2.5">
          <div class="w-full bg-transparent border-none text-sm sm:text-base font-mono text-emerald-400 font-bold outline-none p-0">
            {{ estimatedOut }}
          </div>
          <div class="flex flex-col items-end shrink-0 ml-2">
            <span class="text-xs sm:text-sm font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded-md">
              {{ mode === 'ETH_TO_CVG' ? 'CVG' : 'ETH' }}
            </span>
            <span v-if="ethPriceUsd > 0 && Number(estimatedOut) > 0" class="text-[0.7rem] text-sky-400 font-mono mt-0.5 font-medium">
              ≈ {{ estimatedOutUsd }}
            </span>
          </div>
        </div>
      </div>

      <!-- Pricing & Slippage Details -->
      <div class="bg-slate-900/50 border border-slate-800/60 rounded-xl p-3 flex flex-col gap-1.5 text-xs text-slate-400">
        <div class="flex justify-between items-center">
          <span>កម្រៃជើងសារ Pool (Liquidity Fee):</span>
          <strong class="text-slate-200 font-semibold">0.30%</strong>
        </div>
        <div class="flex justify-between items-center">
          <span>អប្បបរមាដែលនឹងទទួលបាន (Slippage 1%):</span>
          <strong class="text-slate-200 font-semibold">
            {{ minOut }} {{ mode === 'ETH_TO_CVG' ? 'CVG' : 'ETH' }}
            <span v-if="ethPriceUsd > 0 && Number(minOut) > 0" class="text-sky-400 ml-1 font-mono font-medium">
              (≈ {{ formatUsd(Number(minOut) * (mode === 'ETH_TO_CVG' ? cvgPriceUsd : ethPriceUsd)) }})
            </span>
          </strong>
        </div>
      </div>

      <!-- Feedback Alerts -->
      <div v-if="swapError" class="p-3 bg-red-500/15 border border-red-500/30 text-red-300 rounded-xl text-xs sm:text-sm">
        <span>❌ {{ swapError }}</span>
      </div>

      <div v-if="successHash" class="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2">
        <div>
          <span>✅ ដោះដូរដោយជោគជ័យ!</span>
          <a
            :href="`https://sepolia.etherscan.io/tx/${successHash}`"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sky-400 hover:underline font-medium text-xs ml-2"
          >
            មើលលើ Etherscan ↗
          </a>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="pt-2 flex flex-col gap-2">
        <button
          v-if="!isConnected"
          class="w-full py-2.5 sm:py-3 px-4 bg-slate-800 text-slate-400 font-bold rounded-xl text-xs sm:text-sm cursor-not-allowed border-none"
          disabled
        >
          🔒 សូមភ្ជាប់ Wallet ជាមុនសិន
        </button>

        <!-- If Selling CVG and Needs Approval -->
        <button
          v-else-if="needsApproval"
          @click="handleApprove"
          :disabled="isApproving"
          class="w-full py-2.5 sm:py-3 px-4 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 active:scale-[0.99] text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-600/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
        >
          <span v-if="isApproving">⏳ កំពុង Approve CVG Token...</span>
          <span v-else>🔓 អនុញ្ញាត CVG (Approve CVG to Swap)</span>
        </button>

        <!-- Swap Button -->
        <button
          v-else
          @click="handleSwap"
          :disabled="isSwapping || Number(payAmount) <= 0"
          class="w-full py-2.5 sm:py-3 px-4 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 active:scale-[0.99] text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-indigo-600/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none"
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
