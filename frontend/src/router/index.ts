import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "overview",
    component: () => import("../pages/OverviewPage.vue"),
    meta: {
      navId: "overview",
      title: "Overview",
      description: "Overview of connected wallet, market prices, and CryptoVault system status",
      breadcrumb: ["CryptoVault", "Overview"],
    },
  },
  {
    path: "/token",
    name: "token",
    component: () => import("../pages/TokenPage.vue"),
    meta: {
      navId: "token",
      title: "CVG Token & Sale",
      description: "Check balances, buy CVG tokens with Sepolia ETH, and mint tokens for Admin",
      breadcrumb: ["CryptoVault", "Token & Sale"],
    },
  },
  {
    path: "/swap",
    name: "swap",
    component: () => import("../pages/SwapPage.vue"),
    meta: {
      navId: "swap",
      title: "DEX Swap (AMM)",
      description: "Two-way ETH ↔ CVG swaps powered by Constant Product AMM (x · y = k)",
      breadcrumb: ["CryptoVault", "DEX Swap"],
    },
  },
  {
    path: "/oracle",
    name: "oracle",
    component: () => import("../pages/OraclePage.vue"),
    meta: {
      navId: "oracle",
      title: "Oracle & Risk Engine",
      description: "Monitor live Chainlink ETH/USD feeds and test circuit breaker risk controls",
      breadcrumb: ["CryptoVault", "Oracle & Risk"],
    },
  },
  {
    path: "/treasury",
    name: "treasury",
    component: () => import("../pages/TreasuryPage.vue"),
    meta: {
      navId: "treasury",
      title: "Safe Multisig & Contracts",
      description: "Inspect Safe 2-of-3 Treasury on Sepolia and verified smart contract addresses",
      breadcrumb: ["CryptoVault", "Safe & Contracts"],
    },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

export default router;

