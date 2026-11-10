<script setup lang="ts">
import { ref, onMounted } from "vue";
import AppBadge from "../common/AppBadge.vue";
import { useGsapContext, prefersReducedMotion } from "../../composables/useGsap";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: string;
  badge?: number;
}

const props = withDefaults(
  defineProps<{
    activeId?: string;
    isOpenMobile?: boolean;
    approvalsCount?: number;
  }>(),
  {
    activeId: "overview",
    isOpenMobile: false,
    approvalsCount: 0,
  }
);

const emit = defineEmits<{
  (e: "navigate", id: string): void;
  (e: "close-mobile"): void;
}>();

const navItems: SidebarNavItem[] = [
  { id: "overview", label: "Overview", icon: "🏛️" },
  { id: "wallet", label: "My Wallet", icon: "💳" },
  { id: "transactions", label: "Transactions", icon: "⚡" },
  { id: "approvals", label: "Approvals", icon: "✍️" },
  { id: "owners", label: "Owners", icon: "👥" },
  { id: "activity", label: "Activity", icon: "📜" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

const sidebarRef = ref<HTMLElement | null>(null);
const { initContext, gsap } = useGsapContext(sidebarRef);

onMounted(() => {
  if (prefersReducedMotion()) return;
  initContext(() => {
    gsap.from(".nav-link", {
      x: -10,
      opacity: 0,
      stagger: 0.04,
      duration: 0.4,
      ease: "power2.out",
    });
  });
});

const handleSelect = (id: string) => {
  emit("navigate", id);
  emit("close-mobile");
};
</script>

<template>
  <div>
    <!-- Mobile Backdrop Overlay -->
    <Transition name="fade">
      <div
        v-if="isOpenMobile"
        class="sidebar-backdrop"
        @click="$emit('close-mobile')"
      ></div>
    </Transition>

    <!-- Sidebar Container -->
    <aside ref="sidebarRef" :class="['app-sidebar', { 'is-open-mobile': isOpenMobile }]">
      <!-- Sidebar Header / Logo -->
      <div class="sidebar-header">
        <div class="brand-group">
          <img src="/image.png" alt="CryptoVault Logo" class="brand-logo" />
          <div class="brand-text">
            <span class="brand-name">CryptoVault</span>
            <span class="brand-tag">Safe 2-of-3</span>
          </div>
        </div>
        <!-- Close button visible only on mobile -->
        <button
          type="button"
          class="mobile-close-btn"
          aria-label="Close navigation"
          @click="$emit('close-mobile')"
        >
          ✕
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="sidebar-nav">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          :class="['nav-link', { active: activeId === item.id }]"
          @click="handleSelect(item.id)"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>

          <!-- Approvals Count Badge -->
          <AppBadge
            v-if="item.id === 'approvals' && (approvalsCount || 0) > 0"
            variant="warning"
            size="sm"
          >
            {{ approvalsCount }}
          </AppBadge>
        </button>
      </nav>

      <!-- Sidebar Footer Info -->
      <div class="sidebar-footer">
        <div class="network-indicator">
          <span class="pulse-dot"></span>
          <div class="network-meta">
            <span class="network-name">Sepolia Testnet</span>
            <span class="network-threshold">Threshold: 2-of-3</span>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.app-sidebar {
  width: 250px;
  background: #0f172a;
  border-right: 1px solid #1e293b;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 16px;
  height: 100%;
  min-height: 100vh;
  box-sizing: border-box;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 50;
}

/* Header */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #1e293b;
  margin-bottom: 16px;
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-logo {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(56, 189, 248, 0.3);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 1.15rem;
  font-weight: 800;
  background: linear-gradient(135deg, #38bdf8 0%, #818cf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1.2;
}

.brand-tag {
  font-size: 0.72rem;
  font-weight: 600;
  color: #94a3b8;
  letter-spacing: 0.05em;
}

.mobile-close-btn {
  display: none;
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
}

.mobile-close-btn:hover {
  color: #ffffff;
  background: #1e293b;
}

/* Nav links */
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 10px;
  color: #94a3b8;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  width: 100%;
}

.nav-link:hover {
  background: #1e293b;
  color: #f1f5f9;
}

.nav-link.active {
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.15) 0%, rgba(129, 140, 248, 0.1) 100%);
  border-color: rgba(56, 189, 248, 0.35);
  color: #38bdf8;
}

.nav-icon {
  font-size: 1.15rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-label {
  flex: 1;
}

/* Footer info */
.sidebar-footer {
  border-top: 1px solid #1e293b;
  padding-top: 16px;
  margin-top: 16px;
}

.network-indicator {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 10px;
  padding: 10px 12px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
  flex-shrink: 0;
}

.network-meta {
  display: flex;
  flex-direction: column;
}

.network-name {
  font-size: 0.78rem;
  font-weight: 700;
  color: #e2e8f0;
}

.network-threshold {
  font-size: 0.7rem;
  color: #94a3b8;
}

/* Mobile responsive drawer */
@media (max-width: 1024px) {
  .app-sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-100%);
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.6);
  }

  .app-sidebar.is-open-mobile {
    transform: translateX(0);
  }

  .mobile-close-btn {
    display: block;
  }

  .sidebar-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(11, 15, 25, 0.8);
    backdrop-filter: blur(4px);
    z-index: 40;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
