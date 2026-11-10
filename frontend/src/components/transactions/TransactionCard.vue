<script setup lang="ts">
import { computed } from "vue";
import type { MultisigTx } from "../../types";
import AppCard from "../common/AppCard.vue";
import AppButton from "../common/AppButton.vue";
import TransactionStatus from "./TransactionStatus.vue";
import WalletAddress from "../wallet/WalletAddress.vue";
import ApprovalProgress from "../owners/ApprovalProgress.vue";
import { formatTimestamp } from "../../utils/formatters";

const props = withDefaults(
  defineProps<{
    tx: MultisigTx;
    currentAccount?: string;
    isOwner?: boolean;
    isConfirming?: boolean;
    isExecuting?: boolean;
  }>(),
  {
    currentAccount: "",
    isOwner: false,
    isConfirming: false,
    isExecuting: false,
  }
);

defineEmits<{
  (e: "confirm", tx: MultisigTx): void;
  (e: "execute", tx: MultisigTx): void;
}>();

const hasAlreadyConfirmed = computed(() => {
  if (!props.currentAccount) return false;
  return props.tx.confirmations.some(
    (c) => c.toLowerCase() === props.currentAccount.toLowerCase()
  );
});

const isReadyToExecute = computed(() => {
  return (
    !props.tx.isExecuted &&
    props.tx.confirmations.length >= props.tx.requiredConfirmations
  );
});
</script>

<template>
  <AppCard class="w-full">
    <template #header>
      <div class="flex justify-between items-center w-full flex-wrap gap-2">
        <div class="flex items-center gap-2">
          <span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-400/20">
            #{{ tx.nonce }}
          </span>
          <span class="font-bold text-sm sm:text-base text-slate-100">
            {{ tx.title || "ប្រតិបត្តិការផ្ទេរប្រាក់" }}
          </span>
        </div>
        <TransactionStatus :status="tx.status" />
      </div>
    </template>

    <!-- Details Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm py-2">
      <div class="flex flex-col gap-1">
        <span class="text-xs text-slate-400">ទៅកាន់ (Recipient):</span>
        <WalletAddress :address="tx.to" :digits="4" />
      </div>

      <div class="flex flex-col gap-1">
        <span class="text-xs text-slate-400">ចំនួនទឹកប្រាក់ (Amount):</span>
        <div class="flex items-baseline gap-1.5">
          <span class="font-bold text-slate-100 font-mono">{{ tx.value }} ETH</span>
          <span v-if="tx.valueUsd" class="text-xs text-sky-400 font-mono font-medium">({{ tx.valueUsd }})</span>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <span class="text-xs text-slate-400">ស្នើបង្កើតដោយ:</span>
        <WalletAddress :address="tx.proposedBy" :digits="3" />
      </div>

      <div class="flex flex-col gap-1">
        <span class="text-xs text-slate-400">កាលបរិច្ឆេទ:</span>
        <span class="text-slate-300 font-mono text-xs">{{ formatTimestamp(tx.timestamp) }}</span>
      </div>
    </div>

    <!-- Approval Progress -->
    <ApprovalProgress
      :current="tx.confirmations.length"
      :threshold="tx.requiredConfirmations"
      :show-list="true"
    />

    <!-- Action Buttons -->
    <template #footer>
      <div class="flex justify-between items-center flex-wrap gap-3 w-full">
        <!-- Executed Hash Link -->
        <a
          v-if="tx.txHash"
          :href="`https://sepolia.etherscan.io/tx/${tx.txHash}`"
          target="_blank"
          rel="noopener noreferrer"
          class="text-xs text-sky-400 hover:underline font-medium"
        >
          មើល On-Chain Tx លើ Etherscan ↗
        </a>

        <div class="flex items-center gap-2 ml-auto">
          <!-- Sign/Confirm Button -->
          <AppButton
            v-if="!tx.isExecuted && isOwner && !hasAlreadyConfirmed"
            variant="outline"
            size="sm"
            :loading="isConfirming"
            @click="$emit('confirm', tx)"
          >
            ✍️ ចុះហត្ថលេខា (Sign)
          </AppButton>

          <!-- Execute Button -->
          <AppButton
            v-if="isReadyToExecute"
            variant="primary"
            size="sm"
            :loading="isExecuting"
            @click="$emit('execute', tx)"
          >
            🚀 អនុវត្តប្រតិបត្តិការ (Execute)
          </AppButton>
        </div>
      </div>
    </template>
  </AppCard>
</template>
