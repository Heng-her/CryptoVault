export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "danger"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export type TxStatus =
  | "pending"
  | "ready"
  | "executed"
  | "failed"
  | "cancelled";

export interface OwnerInfo {
  address: `0x${string}` | string;
  name?: string;
  isCurrentUser?: boolean;
  hasConfirmed?: boolean;
}

export interface MultisigTx {
  id: number;
  nonce: number;
  to: `0x${string}` | string;
  value: string; // in ETH (formatted or wei string)
  valueUsd?: string;
  data?: string;
  operation?: number; // 0: Call, 1: DelegateCall
  proposedBy: `0x${string}` | string;
  proposerName?: string;
  timestamp: number;
  title?: string;
  description?: string;
  confirmations: (`0x${string}` | string)[];
  requiredConfirmations: number;
  isExecuted: boolean;
  status: TxStatus;
  txHash?: `0x${string}` | string;
}

export interface SafeWalletInfo {
  address: `0x${string}` | string;
  name: string;
  threshold: number;
  owners: OwnerInfo[];
  nonce: number;
  ethBalance: string;
  ethBalanceUsd: string;
  tokenBalance?: string;
  tokenBalanceUsd?: string;
}

export interface DropdownItem {
  id: string | number;
  label: string;
  sublabel?: string;
  icon?: string;
  disabled?: boolean;
  action?: () => void;
}

