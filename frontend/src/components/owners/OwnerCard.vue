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
  <div
    :class="[
      'flex items-center justify-between gap-3 border rounded-xl p-3 sm:px-4 transition-all',
      owner.isCurrentUser
        ? 'bg-slate-900/80 border-sky-500/40'
        : 'bg-slate-950/80 border-slate-800'
    ]"
  >
    <div class="flex items-center gap-3">
      <div class="w-9 h-9 bg-slate-800 border border-slate-700 rounded-full flex items-center justify-center text-base shrink-0">
        <span>👤</span>
      </div>

      <div class="flex flex-col gap-1">
        <div class="flex items-center gap-2">
          <span class="font-bold text-xs sm:text-sm text-slate-100">
            {{ owner.name || `Signer ${index !== undefined ? index + 1 : ''}` }}
          </span>
          <AppBadge v-if="owner.isCurrentUser" variant="info" size="sm">
            You (កាបូបអ្នក)
          </AppBadge>
        </div>

        <WalletAddress :address="owner.address" :digits="4" />
      </div>
    </div>

    <div class="shrink-0">
      <AppBadge v-if="owner.hasConfirmed" variant="success" dot size="sm">
        បានចុះហត្ថលេខា
      </AppBadge>
      <AppBadge v-else variant="default" dot size="sm">
        មិនទាន់ចុះហត្ថលេខា
      </AppBadge>
    </div>
  </div>
</template>
