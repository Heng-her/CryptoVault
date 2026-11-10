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
  <div class="w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
    <div v-if="loading" class="p-8 text-center text-slate-400 text-sm">
      <span>⏳ កំពុងទាញយកទិន្នន័យប្រតិបត្តិការ...</span>
    </div>

    <div v-else-if="transactions.length === 0" class="p-8 flex flex-col items-center justify-center gap-2 text-slate-400">
      <span class="text-3xl">📭</span>
      <p class="text-sm m-0">{{ emptyMessage }}</p>
    </div>

    <div v-else class="w-full overflow-x-auto">
      <table class="w-full border-collapse text-left text-xs sm:text-sm text-slate-300">
        <thead>
          <tr class="bg-slate-950/70 border-b border-slate-800 text-slate-400 font-semibold text-xs tracking-wider uppercase">
            <th class="px-4 py-3"># Nonce</th>
            <th class="px-4 py-3">ប្រតិបត្តិការ</th>
            <th class="px-4 py-3">ទៅកាន់ (To)</th>
            <th class="px-4 py-3">ចំនួន (Value)</th>
            <th class="px-4 py-3">ហត្ថលេខា (Signs)</th>
            <th class="px-4 py-3">ស្ថានភាព</th>
            <th class="px-4 py-3 text-right">សកម្មភាព</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800/60">
          <tr
            v-for="tx in transactions"
            :key="tx.id"
            class="hover:bg-slate-800/40 transition-colors"
          >
            <td class="px-4 py-3">
              <span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-400/20">
                #{{ tx.nonce }}
              </span>
            </td>
            <td class="px-4 py-3 font-medium text-slate-200">
              {{ tx.title || 'ផ្ទេរប្រាក់' }}
            </td>
            <td class="px-4 py-3">
              <WalletAddress :address="tx.to" :digits="3" />
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-col">
                <span class="font-bold text-slate-100 font-mono">{{ tx.value }} ETH</span>
                <span v-if="tx.valueUsd" class="text-xs text-sky-400 font-mono font-medium">{{ tx.valueUsd }}</span>
              </div>
            </td>
            <td class="px-4 py-3">
              <span
                :class="[
                  'px-2.5 py-0.5 rounded-full text-xs font-mono font-bold',
                  tx.confirmations.length >= tx.requiredConfirmations
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                ]"
              >
                {{ tx.confirmations.length }} / {{ tx.requiredConfirmations }}
              </span>
            </td>
            <td class="px-4 py-3">
              <TransactionStatus :status="tx.status" />
            </td>
            <td class="px-4 py-3 text-right">
              <div class="flex items-center justify-end gap-1.5">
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
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
