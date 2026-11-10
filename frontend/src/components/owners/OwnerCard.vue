<script setup lang="ts">
import type { OwnerInfo } from "../../types";
import WalletAddress from "../wallet/WalletAddress.vue";
import AppBadge from "../common/AppBadge.vue";

defineProps<{
  owner: OwnerInfo;
  index?: number;
}>();
</script>

<template>
  <div :class="['owner-card', { 'is-current': owner.isCurrentUser }]">
    <div class="owner-avatar">
      <span>👤</span>
    </div>

    <div class="owner-details">
      <div class="owner-header-line">
        <span class="owner-title">
          {{ owner.name || `Signer ${index !== undefined ? index + 1 : ''}` }}
        </span>
        <AppBadge v-if="owner.isCurrentUser" variant="info" size="sm">
          You (កាបូបអ្នក)
        </AppBadge>
      </div>

      <WalletAddress :address="owner.address" :digits="4" />
    </div>

    <div class="owner-status">
      <AppBadge v-if="owner.hasConfirmed" variant="success" dot size="sm">
        បានចុះហត្ថលេខា
      </AppBadge>
      <AppBadge v-else variant="default" dot size="sm">
        មិនទាន់ចុះហត្ថលេខា
      </AppBadge>
    </div>
  </div>
</template>

<style scoped>
.owner-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 12px;
  padding: 12px 16px;
  transition: all 0.2s;
}

.owner-card.is-current {
  border-color: rgba(56, 189, 248, 0.4);
  background: rgba(15, 23, 42, 0.8);
}

.owner-avatar {
  width: 36px;
  height: 36px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.owner-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.owner-header-line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.owner-title {
  font-weight: 700;
  font-size: 0.88rem;
  color: #f8fafc;
}

.owner-status {
  flex-shrink: 0;
}
</style>

