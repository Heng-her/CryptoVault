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
  <AppCard class="transaction-card">
    <template #header>
      <div class="tx-card-header">
        <div class="tx-id-badge">
          <span class="nonce-tag">#{{ tx.nonce }}</span>
          <span class="tx-title">{{ tx.title || "ប្រតិបត្តិការផ្ទេរប្រាក់" }}</span>
        </div>
        <TransactionStatus :status="tx.status" />
      </div>
    </template>

    <!-- Details Grid -->
    <div class="tx-details-grid">
      <div class="detail-item">
        <span class="detail-label">ទៅកាន់ (Recipient):</span>
        <WalletAddress :address="tx.to" :digits="4" />
      </div>

      <div class="detail-item">
        <span class="detail-label">ចំនួនទឹកប្រាក់ (Amount):</span>
        <div class="amount-line">
          <span class="amount-eth">{{ tx.value }} ETH</span>
          <span v-if="tx.valueUsd" class="amount-usd">({{ tx.valueUsd }})</span>
        </div>
      </div>

      <div class="detail-item">
        <span class="detail-label">ស្នើបង្កើតដោយ:</span>
        <WalletAddress :address="tx.proposedBy" :digits="3" />
      </div>

      <div class="detail-item">
        <span class="detail-label">កាលបរិច្ឆេទ:</span>
        <span class="detail-date">{{ formatTimestamp(tx.timestamp) }}</span>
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
      <div class="tx-actions">
        <!-- Executed Hash Link -->
        <a
          v-if="tx.txHash"
          :href="`https://sepolia.etherscan.io/tx/${tx.txHash}`"
          target="_blank"
          rel="noopener noreferrer"
          class="tx-hash-link"
        >
          មើល On-Chain Tx លើ Etherscan ↗
        </a>

        <div class="btn-group">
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

<style scoped>
.transaction-card {
  width: 100%;
}

.tx-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  flex-wrap: wrap;
  gap: 8px;
}

.tx-id-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nonce-tag {
  background: #1e293b;
  border: 1px solid #334155;
  color: #38bdf8;
  padding: 2px 8px;
  border-radius: 6px;
  font-family: monospace;
  font-size: 0.8rem;
  font-weight: 700;
}

.tx-title {
  color: #f8fafc;
  font-weight: 600;
  font-size: 0.95rem;
}

.tx-details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  background: #0b1120;
  border: 1px solid #1e293b;
  border-radius: 12px;
  padding: 12px 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.detail-label {
  font-size: 0.72rem;
  color: #94a3b8;
}

.amount-line {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.amount-eth {
  font-weight: 700;
  color: #f1f5f9;
  font-size: 0.95rem;
}

.amount-usd {
  font-size: 0.78rem;
  color: #38bdf8;
}

.detail-date {
  font-size: 0.8rem;
  color: #cbd5e1;
}

.tx-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  flex-wrap: wrap;
  gap: 12px;
}

.tx-hash-link {
  color: #38bdf8;
  font-size: 0.82rem;
  text-decoration: underline;
  font-weight: 500;
}

.btn-group {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
</style>

