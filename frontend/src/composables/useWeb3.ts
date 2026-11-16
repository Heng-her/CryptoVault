import { ref, computed } from "vue";
import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
  formatEther,
} from "viem";
import { sepolia } from "viem/chains";
import { SEPOLIA_CHAIN_ID, SEPOLIA_RPC_URL } from "../config/contracts";

// Reactive State
const account = ref<`0x${string}` | null>(null);
const chainId = ref<number | null>(null);
const balance = ref<string>("0");
const isConnecting = ref(false);
const error = ref<string | null>(null);
let listenersRegistered = false;
let autoConnectInitialized = false;

const STORAGE_KEY = "cryptovault_wallet_connected";

// Sepolia Public Client for Read Operations
export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(SEPOLIA_RPC_URL),
});

export function useWeb3() {
  const isConnected = computed(() => !!account.value);
  const isWrongNetwork = computed(
    () => isConnected.value && chainId.value !== SEPOLIA_CHAIN_ID
  );

  const updateBalance = async () => {
    if (!account.value) return;
    try {
      const bal = await publicClient.getBalance({ address: account.value });
      balance.value = Number(formatEther(bal)).toFixed(4);
    } catch (err) {
      console.error("Failed to fetch balance:", err);
    }
  };

  const switchNetwork = async () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    try {
      await ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}` }],
      });
    } catch (switchError: any) {
      // If the chain hasn't been added to MetaMask, request to add it
      if (switchError.code === 4902) {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
              chainName: "Sepolia Test Network",
              nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
              rpcUrls: [SEPOLIA_RPC_URL],
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            },
          ],
        });
      }
    }
  };

  const connectWallet = async () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum) {
      error.value = "Please install MetaMask or a Web3 wallet to use this app!";
      return;
    }

    try {
      isConnecting.value = true;
      error.value = null;

      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts && accounts.length > 0) {
        account.value = accounts[0];
        const currentChainHex = await ethereum.request({ method: "eth_chainId" });
        chainId.value = parseInt(currentChainHex, 16);

        if (chainId.value !== SEPOLIA_CHAIN_ID) {
          await switchNetwork();
          const updatedChainHex = await ethereum.request({ method: "eth_chainId" });
          chainId.value = parseInt(updatedChainHex, 16);
        }

        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY, "true");
        }

        await updateBalance();
      }
    } catch (err: any) {
      error.value = err.message || "Wallet connection failed";
    } finally {
      isConnecting.value = false;
    }
  };

  const disconnectWallet = () => {
    account.value = null;
    chainId.value = null;
    balance.value = "0";
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const checkConnection = async () => {
    if (typeof window === "undefined") return;
    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    const wasConnected = localStorage.getItem(STORAGE_KEY) === "true";
    if (!wasConnected) return;

    try {
      isConnecting.value = true;
      // eth_accounts returns authorized accounts silently without showing a prompt
      const accounts = await ethereum.request({ method: "eth_accounts" });
      if (accounts && accounts.length > 0) {
        account.value = accounts[0] as `0x${string}`;
        const currentChainHex = await ethereum.request({ method: "eth_chainId" });
        chainId.value = parseInt(currentChainHex, 16);
        await updateBalance();
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (err) {
      console.warn("Silent wallet reconnect failed:", err);
    } finally {
      isConnecting.value = false;
    }
  };

  // Auto-connect once on module load / refresh
  if (!autoConnectInitialized && typeof window !== "undefined") {
    autoConnectInitialized = true;
    if ((window as any).ethereum) {
      checkConnection();
    } else {
      window.addEventListener("ethereum#initialized", checkConnection, { once: true });
      setTimeout(checkConnection, 500);
    }
  }

  // Setup Event Listeners once at module/singleton level
  if (!listenersRegistered && typeof window !== "undefined" && (window as any).ethereum) {
    listenersRegistered = true;
    const ethereum = (window as any).ethereum;
    ethereum.on("accountsChanged", (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        account.value = accounts[0] as `0x${string}`;
        localStorage.setItem(STORAGE_KEY, "true");
        updateBalance();
      }
    });

    ethereum.on("chainChanged", (chainHex: string) => {
      chainId.value = parseInt(chainHex, 16);
      updateBalance();
    });
  }

  const getWalletClient = () => {
    const ethereum = (window as any).ethereum;
    if (!ethereum || !account.value) return null;
    return createWalletClient({
      account: account.value,
      chain: sepolia,
      transport: custom(ethereum),
    });
  };

  return {
    account,
    chainId,
    balance,
    isConnected,
    isWrongNetwork,
    isConnecting,
    error,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    updateBalance,
    checkConnection,
    getWalletClient,
  };
}

