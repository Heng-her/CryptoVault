import { ref, computed } from "vue";
import { formatEther } from "viem";
import { publicClient } from "./useWeb3";
import { CONTRACT_ADDRESSES, PRICE_CONSUMER_ABI } from "../config/contracts";

// Shared reactive state across all components
const ethPriceUsd = ref<number>(0);
const isPriceLoading = ref<boolean>(false);
const priceError = ref<string | null>(null);

export function usePrice() {
  // 1 ETH = 1,000 CVG => 1 CVG = ETH Price / 1,000
  const cvgPriceUsd = computed(() => {
    return ethPriceUsd.value > 0 ? ethPriceUsd.value / 1000 : 0;
  });

  const fetchEthPrice = async () => {
    try {
      isPriceLoading.value = true;
      priceError.value = null;

      const normalizedPrice = await publicClient.readContract({
        address: CONTRACT_ADDRESSES.priceConsumer,
        abi: PRICE_CONSUMER_ABI,
        functionName: "getNormalizedPrice",
      });

      ethPriceUsd.value = Number(formatEther(normalizedPrice));
    } catch (err: any) {
      console.error("Failed to fetch Chainlink ETH price:", err);
      priceError.value = err.shortMessage || err.message;
    } finally {
      isPriceLoading.value = false;
    }
  };

  const formatUsd = (val: number, decimals = 2) => {
    return Number(val || 0).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  return {
    ethPriceUsd,
    cvgPriceUsd,
    isPriceLoading,
    priceError,
    fetchEthPrice,
    formatUsd,
  };
}

