<script setup lang="ts">
import type { MultisigTx } from "../../types";
import TransactionStatus from "./TransactionStatus.vue";
import WalletAddress from "../wallet/WalletAddress.vue";
import AppButton from "../common/AppButton.vue";

const props = withDefaults(
  defineProps<{
    transactions: MultisigTx[];
    loading?: boolean;
    emptyMessage?: string;
    currentAccount?: string;
    isOwner?: boolean;
  }>(),
  {
    loading: false,
    emptyMessage: "មិនមានប្រតិបត្តិការណាមួយឡើយ",
    currentAccount: "",
    isOwner: false,
  }
);

defineEmits<{
  (e: "confirm", tx: MultisigTx): void;
  (e: "execute", tx: MultisigTx): void;
  (e: "view", tx: MultisigTx): void;
}>();

const hasSigned = (tx: MultisigTx) => {
  if (!props.currentAccount) return false;
  return tx.confirmations.some(
    (c) => c.toLowerCase() === props.currentAccount.toLowerCase()
  );
};
</script>

<template>
  <div class="tx-table-container">
    <div v-if="loading" class="table-loading">
      <span>⏳ កំពុងទាញយកទិន្នន័យប្រតិបត្តិការ...</span>
    </div>

    <div v-else-if="transactions.length === 0" class="table-empty">
      <span class="empty-icon">📭</span>
      <p class="empty-text">{{ emptyMessage }}</p>
    </div>

    <div v-else class="table-responsive">
      <table class="tx-table">
        <thead>
          <tr>
            <th># Nonce</th>
            <th>ប្រតិបត្តិការ</th>
            <th>ទៅកាន់ (To)</th>
            <th>ចំនួន (Value)</th>
            <th>ហត្ថលេខា (Signs)</th>
            <th>ស្ថានភាព</th>
            <th class="text-right">សកម្មភាព</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="tx in transactions" :key="tx.id">
            <td class="nonce-cell">
              <span class="nonce-pill">#{{ tx.nonce }}</span>
            </td>
            <td class="desc-cell">
              <span class="tx-desc">{{ tx.title || 'ផ្ទេរប្រាក់' }}</span>
            </td>
            <td>
              <WalletAddress :address="tx.to" :digits="3" />
            </td>
            <td>
              <div class="value-col">
                <span class="val-eth">{{ tx.value }} ETH</span>
                <span v-if="tx.valueUsd" class="val-usd">{{ tx.valueUsd }}</span>
              </div>
            </td>
            <td>
              <span class="signs-pill" :class="{ 'is-ready': tx.confirmations.length >= tx.requiredConfirmations }">
                {{ tx.confirmations.length }} / {{ tx.requiredConfirmations }}
              </span>
            </td>
            <td>
              <TransactionStatus :status="tx.status" />
            </td>
            <td class="text-right actions-cell">
              <!-- Confirm / Sign -->
              <AppButton
                v-if="!tx.isExecuted && isOwner && !hasSigned(tx)"
                variant="outline"
                size="sm"
                @click="$emit('confirm', tx)"
              >
                Sign
              </AppButton>

              <!-- Execute -->
              <AppButton
                v-if="!tx.isExecuted && tx.confirmations.length >= tx.requiredConfirmations"
                variant="primary"
                size="sm"
                @click="$emit('execute', tx)"
              >
                Execute
              </AppButton>

              <AppButton
                variant="ghost"
                size="sm"
                @click="$emit('view', tx)"
              >
                View
              </AppButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.tx-table-container {
  width: 100%;
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 14px;
  overflow: hidden;
}

.table-loading,
.table-empty {
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #94a3b8;
  font-size: 0.9rem;
}

.empty-icon {
  font-size: 2rem;
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
}

.tx-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.88rem;
}

.tx-table th {
  background: #0b1120;
  color: #94a3b8;
  padding: 12px 16px;
  font-weight: 600;
  border-bottom: 1px solid #1e293b;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.tx-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #1e293b;
  color: #f1f5f9;
}

.tx-table tbody tr:hover {
  background: rgba(30, 41, 59, 0.4);
}

.nonce-pill {
  background: #1e293b;
  color: #38bdf8;
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 2px 6px;
  font-family: monospace;
  font-size: 0.78rem;
  font-weight: 700;
}

.tx-desc {
  font-weight: 600;
}

.value-col {
  display: flex;
  flex-direction: column;
}

.val-eth {
  font-weight: 700;
}

.val-usd {
  font-size: 0.75rem;
  color: #38bdf8;
}

.signs-pill {
  display: inline-block;
  background: #1e293b;
  padding: 3px 8px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 0.8rem;
  color: #f59e0b;
}

.signs-pill.is-ready {
  color: #10b981;
}

.actions-cell {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.text-right {
  text-align: right;
}
</style>

