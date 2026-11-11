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
      'flex items-center justify-between gap-3 border rounded-lg p-3 transition-colors',
      owner.isCurrentUser ? 'bg-blue-50/50 border-blue-200' : 'bg-slate-50 border-slate-200',
    ]"
  >
    <div class="flex items-center gap-3 min-w-0">
      <div class="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-xs font-semibold text-slate-600 shrink-0">
        {{ index !== undefined ? index + 1 : "•" }}
      </div>

      <div class="flex flex-col gap-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-semibold text-sm text-slate-900">
            {{ owner.name || `Owner #${index !== undefined ? index + 1 : ""}` }}
          </span>
          <AppBadge v-if="owner.isCurrentUser" variant="info" size="sm">
            កាបូបរបស់អ្នក
          </AppBadge>
        </div>

        <WalletAddress :address="owner.address" :digits="6" />
      </div>
    </div>

    <AppBadge variant="success" size="sm">Active Signer</AppBadge>
  </div>
</template>
