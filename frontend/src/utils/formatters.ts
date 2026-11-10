/**
 * Truncate an Ethereum address for display (e.g. 0x1234...5678)
 */
export function formatAddress(address: string | undefined | null, digits = 4): string {
  if (!address) return "";
  if (address.length <= digits * 2 + 2) return address;
  return `${address.slice(0, digits + 2)}...${address.slice(-digits)}`;
}

/**
 * Format ETH amounts to a clean display string
 */
export function formatEth(val: string | number | bigint, decimals = 4): string {
  const num = typeof val === "bigint" ? Number(val) / 1e18 : Number(val || 0);
  if (isNaN(num)) return "0";
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format USD values with currency styling
 */
export function formatUsd(val: number | string, decimals = 2): string {
  const num = Number(val || 0);
  if (isNaN(num)) return "$0.00";
  return num.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format timestamp (in seconds or ms) into human readable time
 */
export function formatTimestamp(timestamp: number): string {
  if (!timestamp) return "";
  // Check if seconds or milliseconds
  const ms = timestamp < 1e11 ? timestamp * 1000 : timestamp;
  const d = new Date(ms);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Copy text to clipboard and return success status
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

