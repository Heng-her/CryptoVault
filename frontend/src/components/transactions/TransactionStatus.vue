<script setup lang="ts">
import { computed } from "vue";
import type { TxStatus, BadgeVariant } from "../../types";
import AppBadge from "../common/AppBadge.vue";

const props = defineProps<{
  status: TxStatus;
}>();

const config = computed<{ label: string; variant: BadgeVariant }>(() => {
  switch (props.status) {
    case "ready":
      return { label: "Ready to Execute (គ្រប់ហត្ថលេខា)", variant: "success" };
    case "executed":
      return { label: "Executed (ជោគជ័យ)", variant: "info" };
    case "pending":
      return { label: "Pending (រង់ចាំហត្ថលេខា)", variant: "warning" };
    case "failed":
      return { label: "Failed (បរាជ័យ)", variant: "danger" };
    case "cancelled":
      return { label: "Cancelled (បោះបង់)", variant: "default" };
    default:
      return { label: props.status, variant: "default" };
  }
});
</script>

<template>
  <AppBadge :variant="config.variant" dot size="sm">
    {{ config.label }}
  </AppBadge>
</template>

