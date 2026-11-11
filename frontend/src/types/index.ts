import type { Component } from "vue";

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "danger"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface OwnerInfo {
  address: `0x${string}` | string;
  name?: string;
  isCurrentUser?: boolean;
}

export interface DropdownItem {
  id: string | number;
  label: string;
  sublabel?: string;
  icon?: Component;
  disabled?: boolean;
  action?: () => void;
}

export interface SidebarNavItem {
  id: string;
  to: string;
  label: string;
  sublabel: string;
  icon: Component;
}

export interface ContractDirectoryItem {
  name: string;
  role: string;
  address: `0x${string}`;
  explorerUrl: string;
  extraUrl?: { label: string; url: string };
}
