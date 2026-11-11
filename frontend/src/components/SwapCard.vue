<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from "vue";
import { formatEther, parseEther } from "viem";
import {
  ArrowLeftRight,
  RefreshCw,
  ExternalLink,
  ArrowUpDown,
  CircleCheck,
  CircleX,
} from "@lucide/vue";
import { useWeb3, publicClient } from "../composables/useWeb3";
import { usePrice } from "../composables/usePrice";
import { useAnimatedCounter } from "../composables/useCounter";
import { gsap, prefersReducedMotion } from "../composables/useGsap";
import {
  CONTRACT_ADDRESSES,
  SWAP_ABI,
  TOKEN_ABI,
} from "../config/contracts";
import AppCard from "./common/AppCard.vue";
import AppButton from "./common/AppButton.vue";
import AppBadge from "./common/AppBadge.vue";

const { account, balance, isConnected, getWalletClient, updateBalance } = useWeb3();
const { ethPriceUsd, cvgPriceUsd, formatUsd, fetchEthPrice } = usePrice();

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

const switchBtnRef = ref<HTMLElement | null>(null);
const swapFormRef = ref<HTMLElement | null>(null);
const feedbackRef = ref<HTMLElement | null>(null);

const ethReserveNum = computed(() => Number(formatEther(ethReserve.value)));
const tokenReserveNum = computed(() => Number(formatEther(tokenReserve.value)));

const { displayValue: animatedEthReserve } = useAnimatedCounter(() => ethReserveNum.value, {
  decimals: 4,
  duration: 0.6,
});
const { displayValue: animatedCvgReserve } = useAnimatedCounter(() => tokenReserveNum.value, {
  decimals: 2,
  duration: 0.6,
});

const ethReserveUsd = computed(() => formatUsd(ethReserveNum.value * ethPriceUsd.value));
const tokenReserveUsd = computed(() => formatUsd(tokenReserveNum.value * cvgPriceUsd.value));
const cvgPriceFormatted = computed(() => formatUsd(cvgPriceUsd.value, 4));

const spotRate = computed(() => {
  if (ethReserve.value === 0n || tokenReserve.value === 0n) return "0";
  return (tokenReserveNum.value / ethReserveNum.value).toFixed(2);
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
    return userAllowance.value < parseEther(payStr);
  } catch {
    return false;
  }
});

const animateFeedback = async () => {
  await nextTick();
  if (feedbackRef.value && !prefersReducedMotion()) {
    gsap.fromTo(
      feedbackRef.value,
      { y: 6, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.25, clearProps: "transform,opacity" }
    );
  }
};

const fetchSwapData = async () => {
  try {
    isRefreshing.value = true;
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
  } catch (err) {
    console.error("Failed to fetch swap data:", err);
  } finally {
    isRefreshing.value = false;
  }
};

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

    const amountInWithFee = amountIn * 997n;
    const numerator = amountInWithFee * reserveOut;
    const denominator = reserveIn * 1000n + amountInWithFee;

    const out = numerator / denominator;
    estimatedOut.value = Number(formatEther(out)).toFixed(6);

    const min = (out * 99n) / 100n;
    minOut.value = Number(formatEther(min)).toFixed(6);
  } catch {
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

  if (!prefersReducedMotion()) {
    if (switchBtnRef.value) {
      gsap.fromTo(
        switchBtnRef.value,
        { rotation: 0 },
        { rotation: 180, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    }
    if (swapFormRef.value) {
      gsap.fromTo(
        swapFormRef.value,
        { opacity: 0.75, y: 4 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }
};

const setMax = () => {
  if (mode.value === "ETH_TO_CVG") {
    const ethNum = Math.max(0, Number(balance.value) - 0.005);
    payAmount.value = ethNum > 0 ? ethNum.toFixed(4) : "0";
  } else {
    payAmount.value = formatEther(userCvgBalance.value);
  }
  calculateQuote();
};

const handleApprove = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isApproving.value = true;
    swapError.value = null;
    successHash.value = null;

    const amountToApprove = parseEther(String(payAmount.value || "0").trim());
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
    await animateFeedback();
  } finally {
    isApproving.value = false;
  }
};

const handleSwap = async () => {
  if (!account.value) return;
  const walletClient = getWalletClient();
  if (!walletClient) return;

  try {
    isSwapping.value = true;
    swapError.value = null;
    successHash.value = null;

    const amountIn = parseEther(String(payAmount.value || "0").trim());
    const minReceived = parseEther(minOut.value);

    const hash =
      mode.value === "ETH_TO_CVG"
        ? await walletClient.writeContract({
            address: CONTRACT_ADDRESSES.swap,
            abi: SWAP_ABI,
            functionName: "swapEthForCvg",
            args: [minReceived],
            value: amountIn,
          })
        : await walletClient.writeContract({
            address: CONTRACT_ADDRESSES.swap,
            abi: SWAP_ABI,
            functionName: "swapCvgForEth",
            args: [amountIn, minReceived],
          });

    successHash.value = hash;
    await publicClient.waitForTransactionReceipt({ hash });
    await Promise.all([fetchSwapData(), updateBalance()]);
  } catch (err: any) {
    swapError.value = err.shortMessage || err.message || "ការដោះដូរបានបរាជ័យ";
  } finally {
    isSwapping.value = false;
    await animateFeedback();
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
  if (ethPriceUsd.value === 0) fetchEthPrice();
});
</script>

<template>
  <AppCard
    class="gsap-card"
    title="CryptoVault DEX Swap"
    subtitle="AMM Constant Product (x · y = k) • Fee 0.30%"
    :icon="ArrowLeftRight"
  >
    <template #header-actions>
      <AppButton variant="outline" size="sm" :icon="RefreshCw" :loading="isRefreshing" @click="fetchSwapData">
        Refresh
      </AppButton>
      <a
        :href="`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESSES.swap}`"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium px-2 py-1 no-underline"
      >
        <span>Etherscan</span>
        <ExternalLink class="w-3.5 h-3.5" />
      </a>
    </template>

    <!-- Pool Reserves -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
      <div class="flex flex-col gap-0.5">
        <span class="text-xs text-slate-500">ETH Reserve</span>
        <span class="text-sm font-bold text-slate-900 font-mono">{{ animatedEthReserve }} ETH</span>
        <span v-if="ethPriceUsd > 0" class="text-xs text-slate-500 font-mono">≈ {{ ethReserveUsd }}</span>
      </div>
      <div class="flex flex-col gap-0.5 sm:border-l border-slate-200 sm:pl-3">
        <span class="text-xs text-slate-500">CVG Reserve</span>
        <span class="text-sm font-bold text-slate-900 font-mono">{{ animatedCvgReserve }} CVG</span>
        <span v-if="ethPriceUsd > 0" class="text-xs text-slate-500 font-mono">≈ {{ tokenReserveUsd }}</span>
      </div>
      <div class="flex flex-col gap-0.5 sm:border-l border-slate-200 sm:pl-3">
        <span class="text-xs text-slate-500">Pool Spot Rate</span>
        <span class="text-sm font-bold text-slate-900 font-mono">1 ETH ≈ {{ spotRate }} CVG</span>
        <span v-if="ethPriceUsd > 0" class="text-xs text-slate-500 font-mono">1 CVG ≈ {{ cvgPriceFormatted }}</span>
      </div>
    </div>

    <!-- Mode Tabs -->
    <div class="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-lg">
      <button
        type="button"
        class="py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer border-none"
        :class="
          mode === 'ETH_TO_CVG'
            ? 'bg-white text-slate-900 shadow-xs font-semibold'
            : 'text-slate-600 bg-transparent hover:text-slate-900'
        "
        @click="mode !== 'ETH_TO_CVG' && switchMode()"
      >
        ទិញ CVG (ETH ➔ CVG)
      </button>
      <button
        type="button"
        class="py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer border-none"
        :class="
          mode === 'CVG_TO_ETH'
            ? 'bg-white text-slate-900 shadow-xs font-semibold'
            : 'text-slate-600 bg-transparent hover:text-slate-900'
        "
        @click="mode !== 'CVG_TO_ETH' && switchMode()"
      >
        លក់ CVG (CVG ➔ ETH)
      </button>
    </div>

    <!-- Swap Form -->
    <div ref="swapFormRef" class="flex flex-col gap-3">
      <!-- You Pay -->
      <div class="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-2">
        <div class="flex justify-between items-center text-xs text-slate-600 flex-wrap gap-1">
          <label class="font-semibold">
            {{ mode === "ETH_TO_CVG" ? "ចំនួន ETH ដែលត្រូវបង់ (You Pay)" : "ចំនួន CVG ដែលត្រូវលក់ (You Pay)" }}
          </label>
          <div class="flex items-center gap-2">
            <span>
              សមតុល្យ:
              <strong class="text-slate-900 font-mono">
                {{ mode === "ETH_TO_CVG" ? `${balance} ETH` : `${formattedUserCvg} CVG` }}
              </strong>
              <span v-if="ethPriceUsd > 0" class="text-slate-500 font-mono ml-1">
                (≈ {{ mode === "ETH_TO_CVG" ? userEthUsd : userCvgUsd }})
              </span>
            </span>
            <button
              type="button"
              class="px-1.5 py-0.5 text-[0.7rem] bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-semibold rounded cursor-pointer"
              @click="setMax"
            >
              MAX
            </button>
          </div>
        </div>

        <div class="flex items-center bg-white border border-slate-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-lg px-3 py-2">
          <input
            v-model="payAmount"
            type="text"
            inputmode="decimal"
            placeholder="0.0"
            class="w-full bg-transparent border-none text-base font-mono text-slate-900 outline-none p-0"
          />
          <div class="flex flex-col items-end shrink-0 ml-2">
            <span class="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              {{ mode === "ETH_TO_CVG" ? "ETH" : "CVG" }}
            </span>
            <span v-if="ethPriceUsd > 0 && Number(payAmount) > 0" class="text-[0.7rem] text-slate-500 font-mono mt-0.5">
              ≈ {{ payAmountUsd }}
            </span>
          </div>
        </div>
      </div>

      <!-- Switch Direction -->
      <div class="flex justify-center -my-1.5 z-10">
        <button
          ref="switchBtnRef"
          type="button"
          class="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 flex items-center justify-center shadow-xs cursor-pointer"
          title="ប្តូរទិសដៅដោះដូរ"
          @click="switchMode"
        >
          <ArrowUpDown class="w-4 h-4" />
        </button>
      </div>

      <!-- You Receive -->
      <div class="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-2">
        <div class="flex justify-between items-center text-xs text-slate-600">
          <label class="font-semibold">
            {{ mode === "ETH_TO_CVG" ? "ចំនួន CVG ទទួលបាន (You Receive)" : "ចំនួន ETH ទទួលបាន (You Receive)" }}
          </label>
          <AppBadge variant="default" size="sm">AMM Quote</AppBadge>
        </div>

        <div class="flex items-center bg-white border border-slate-200 rounded-lg px-3 py-2">
          <div class="w-full text-base font-mono text-emerald-700 font-bold">
            {{ estimatedOut }}
          </div>
          <div class="flex flex-col items-end shrink-0 ml-2">
            <span class="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
              {{ mode === "ETH_TO_CVG" ? "CVG" : "ETH" }}
            </span>
            <span v-if="ethPriceUsd > 0 && Number(estimatedOut) > 0" class="text-[0.7rem] text-slate-500 font-mono mt-0.5">
              ≈ {{ estimatedOutUsd }}
            </span>
          </div>
        </div>
      </div>

      <!-- Quote Details -->
      <div class="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col gap-1.5 text-xs text-slate-600">
        <div class="flex justify-between items-center">
          <span>កម្រៃជើងសារ Pool (Liquidity Fee):</span>
          <strong class="text-slate-900">0.30%</strong>
        </div>
        <div class="flex justify-between items-center">
          <span>អប្បបរមាដែលទទួលបាន (Slippage 1%):</span>
          <strong class="text-slate-900 font-mono">
            {{ minOut }} {{ mode === "ETH_TO_CVG" ? "CVG" : "ETH" }}
            <span v-if="ethPriceUsd > 0 && Number(minOut) > 0" class="text-slate-500 font-normal ml-1">
              (≈ {{ formatUsd(Number(minOut) * (mode === "ETH_TO_CVG" ? cvgPriceUsd : ethPriceUsd)) }})
            </span>
          </strong>
        </div>
      </div>

      <!-- Feedback -->
      <div ref="feedbackRef" v-if="swapError || successHash">
        <div
          v-if="swapError"
          class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs sm:text-sm flex items-center gap-2"
        >
          <CircleX class="w-4 h-4 shrink-0" />
          <span>{{ swapError }}</span>
        </div>

        <div
          v-if="successHash"
          class="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs sm:text-sm flex items-center justify-between flex-wrap gap-2"
        >
          <span class="inline-flex items-center gap-1.5">
            <CircleCheck class="w-4 h-4 shrink-0 text-emerald-600" />
            <span>ដោះដូរដោយជោគជ័យ!</span>
          </span>
          <a
            :href="`https://sepolia.etherscan.io/tx/${successHash}`"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium text-xs no-underline"
          >
            <span>មើលលើ Etherscan</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <!-- Action Button -->
      <div class="pt-1">
        <AppButton v-if="!isConnected" variant="secondary" block disabled>
          សូមភ្ជាប់ MetaMask ជាមុនសិន
        </AppButton>

        <AppButton
          v-else-if="needsApproval"
          variant="primary"
          block
          :loading="isApproving"
          @click="handleApprove"
        >
          {{ isApproving ? "កំពុង Approve CVG Token..." : "អនុញ្ញាត CVG (Approve CVG to Swap)" }}
        </AppButton>

        <AppButton
          v-else
          variant="primary"
          block
          :loading="isSwapping"
          :disabled="!payAmount || Number(payAmount) <= 0 || Number.isNaN(Number(payAmount))"
          @click="handleSwap"
        >
          {{
            isSwapping
              ? "កំពុងដំណើរការដោះដូរ..."
              : mode === "ETH_TO_CVG"
                ? "ដោះដូរ ETH ➔ CVG"
                : "ដោះដូរ CVG ➔ ETH"
          }}
        </AppButton>
      </div>
    </div>
  </AppCard>
</template>
