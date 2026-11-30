<script setup lang="ts">
import AdminConfirmDialog from '#admin/components/AdminConfirmDialog.vue';
import { confirmHostOwner, confirmState, settleConfirm } from '#admin/composables/confirm';
import { computed, onBeforeUnmount } from 'vue';

// Hanya host pertama yang merender; host lain diam supaya tidak muncul dua dialog.
const id = Symbol('confirm-host');
if (!confirmHostOwner.value) confirmHostOwner.value = id;
const active = computed(() => confirmHostOwner.value === id);

onBeforeUnmount(() => {
    if (confirmHostOwner.value === id) confirmHostOwner.value = null;
});
</script>

<template>
    <AdminConfirmDialog
        v-if="active && confirmState.options"
        v-model:open="confirmState.open"
        :title="confirmState.options.title"
        :description="confirmState.options.description"
        :confirm-text="confirmState.options.confirmText"
        :cancel-text="confirmState.options.cancelText"
        :tone="confirmState.options.tone"
        :action="confirmState.options.action"
        @confirm="settleConfirm(true)"
        @cancel="settleConfirm(false)"
    />
</template>
