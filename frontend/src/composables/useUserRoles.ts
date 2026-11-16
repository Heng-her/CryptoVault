import { ref, computed, watch } from "vue";
import { useWeb3, publicClient } from "./useWeb3";
import { CONTRACT_ADDRESSES, TOKEN_ABI, SAFE_ABI } from "../config/contracts";

export interface UserRoleInfo {
  name: string;
  badgeVariant: "success" | "warning" | "info" | "danger" | "default";
  description: string;
  permissions: string[];
}

const isSafeOwner = ref(false);
const isAdmin = ref(false);
const isMinter = ref(false);
const isBurner = ref(false);
const isCheckingRoles = ref(false);
const safeOwnerIndex = ref<number | null>(null);

let roleConstantsFetched = false;
let adminRoleHash: `0x${string}` = "0x0000000000000000000000000000000000000000000000000000000000000000";
let minterRoleHash: `0x${string}` = "0x9f2df0fed2c77648de5860a4cc508cd0818c85b8b8a1ab4ceeef8d981c8956a6";
let burnerRoleHash: `0x${string}` = "0x3c11d16cbaffd01df69ce1c404f6340ee057498f5f00246190ea54220dace863";

export function useUserRoles() {
  const { account, isConnected } = useWeb3();

  const fetchRoleHashes = async () => {
    if (roleConstantsFetched) return;
    try {
      const [adminH, minterH, burnerH] = await Promise.all([
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "DEFAULT_ADMIN_ROLE",
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "MINTER_ROLE",
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "BURNER_ROLE",
        }),
      ]);
      adminRoleHash = adminH as `0x${string}`;
      minterRoleHash = minterH as `0x${string}`;
      burnerRoleHash = burnerH as `0x${string}`;
      roleConstantsFetched = true;
    } catch (e) {
      console.warn("Using fallback role hashes:", e);
    }
  };

  const checkRoles = async () => {
    if (!account.value) {
      isSafeOwner.value = false;
      isAdmin.value = false;
      isMinter.value = false;
      isBurner.value = false;
      safeOwnerIndex.value = null;
      return;
    }

    try {
      isCheckingRoles.value = true;
      await fetchRoleHashes();

      // Read Safe Owners and Token Roles concurrently
      const [owners, hasAdmin, hasMinter, hasBurner] = await Promise.all([
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.safeTreasury,
          abi: SAFE_ABI,
          functionName: "getOwners",
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "hasRole",
          args: [adminRoleHash, account.value],
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "hasRole",
          args: [minterRoleHash, account.value],
        }),
        publicClient.readContract({
          address: CONTRACT_ADDRESSES.governanceToken,
          abi: TOKEN_ABI,
          functionName: "hasRole",
          args: [burnerRoleHash, account.value],
        }),
      ]);

      const userAddr = account.value.toLowerCase();
      const ownerIdx = owners.findIndex((o) => o.toLowerCase() === userAddr);
      isSafeOwner.value = ownerIdx !== -1;
      safeOwnerIndex.value = ownerIdx !== -1 ? ownerIdx + 1 : null;
      isAdmin.value = Boolean(hasAdmin);
      isMinter.value = Boolean(hasMinter);
      isBurner.value = Boolean(hasBurner);
    } catch (err) {
      console.error("Failed to check user roles:", err);
    } finally {
      isCheckingRoles.value = false;
    }
  };

  // Primary Role computation
  const primaryRole = computed<UserRoleInfo>(() => {
    if (!isConnected.value || !account.value) {
      return {
        name: "Not Connected",
        badgeVariant: "default",
        description: "Connect MetaMask wallet to inspect active roles",
        permissions: [],
      };
    }

    const perms: string[] = ["DEX Swapping (ETH ↔ CVG)", "Public Token Purchase"];

    if (isSafeOwner.value && isAdmin.value) {
      perms.unshift("Safe Multisig Signing (2-of-3)", "Contract Role Management", "Token Minting");
      return {
        name: `Safe Signer #${safeOwnerIndex.value} & Admin`,
        badgeVariant: "success",
        description: "Multisig Treasury Signer & Super Administrator",
        permissions: perms,
      };
    }

    if (isSafeOwner.value) {
      perms.unshift("Safe Multisig Signing (2-of-3)");
      return {
        name: `Safe Signer #${safeOwnerIndex.value}`,
        badgeVariant: "info",
        description: "Authorized Safe 2-of-3 Multisig Treasury Signer",
        permissions: perms,
      };
    }

    if (isAdmin.value) {
      perms.unshift("Contract Role Management (Grant / Revoke Roles)");
      if (isMinter.value) perms.push("Direct Token Minting");
      return {
        name: "Super Admin",
        badgeVariant: "warning",
        description: "Contract Administrator (DEFAULT_ADMIN_ROLE)",
        permissions: perms,
      };
    }

    if (isMinter.value) {
      perms.unshift("Direct Token Minting");
      return {
        name: "Authorized Minter",
        badgeVariant: "info",
        description: "Authorized CVG Minter (MINTER_ROLE)",
        permissions: perms,
      };
    }

    return {
      name: "Standard User",
      badgeVariant: "default",
      description: "Standard Web3 User & Trader",
      permissions: perms,
    };
  });

  // Watch for wallet changes
  watch(
    () => account.value,
    () => {
      checkRoles();
    },
    { immediate: true }
  );

  return {
    isSafeOwner,
    isAdmin,
    isMinter,
    isBurner,
    isCheckingRoles,
    safeOwnerIndex,
    primaryRole,
    checkRoles,
  };
}
