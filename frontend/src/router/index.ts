import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "overview",
    component: () => import("../pages/OverviewPage.vue"),
    meta: {
      navId: "overview",
      title: "Overview",
      description: "សង្ខេបព័ត៌មានទូទៅនៃកាបូប តម្លៃទីផ្សារ និងស្ថានភាពប្រព័ន្ធ CryptoVault",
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
      description: "ពិនិត្យសមតុល្យ ទិញកាក់ CVG ជាមួយ Sepolia ETH និង Mint សម្រាប់ Admin",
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
      description: "ដោះដូរទ្វេទិស ETH ↔ CVG តាមរូបមន្ត Constant Product (x · y = k)",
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
      description: "តាមដានតម្លៃ Chainlink ETH/USD និងសាកល្បងប្រព័ន្ធ Circuit Breaker",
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
      description: "ព័ត៌មាន Safe 2-of-3 Treasury ផ្ទាល់ពី Sepolia និងបញ្ជី Smart Contracts",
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

