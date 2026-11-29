<script setup lang="ts">
import type { AdminConfirmTone } from '#admin/types';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '#admin/ui/alert-dialog';
import { Button } from '#admin/ui/button';
import { Loader2 } from '@lucide/vue';
import { ref } from 'vue';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        confirmText?: string;
        cancelText?: string;
        tone?: AdminConfirmTone;
        /** Boleh async: dialog menunggu Promise selesai sebelum tertutup; reject → tetap terbuka. */
        action?: () => unknown;
    }>(),
    {
        confirmText: 'Hapus',
        cancelText: 'Batal',
        tone: 'destructive',
    },
);

const emit = defineEmits<{
    confirm: [];
    cancel: [];
    error: [error: unknown];
}>();

const open = defineModel<boolean>('open', { default: false });
const loading = ref(false);
let confirming = false;

function onOpenChange(value: boolean) {
    if (!value && loading.value) return;
    open.value = value;
    if (!value && !confirming) emit('cancel');
}

async function onConfirm() {
    if (loading.value) return;
    loading.value = true;
    try {
        await props.action?.();
    } catch (error) {
        loading.value = false;
        emit('error', error);
        return;
    }
    loading.value = false;
    confirming = true;
    open.value = false;
    emit('confirm');
    confirming = false;
}

function blockWhileLoading(event: Event) {
    if (loading.value) event.preventDefault();
}
</script>

<template>
    <AlertDialog :open="open" @update:open="onOpenChange">
        <AlertDialogTrigger v-if="$slots.trigger" as-child>
            <slot name="trigger" />
        </AlertDialogTrigger>
        <AlertDialogContent
            data-testid="confirm-dialog"
            v-bind="description ? {} : { 'aria-describedby': undefined }"
            @escape-key-down="blockWhileLoading"
        >
            <AlertDialogHeader>
                <AlertDialogTitle>{{ title }}</AlertDialogTitle>
                <AlertDialogDescription v-if="description">{{ description }}</AlertDialogDescription>
            </AlertDialogHeader>
            <slot />
            <AlertDialogFooter>
                <AlertDialogCancel :disabled="loading" data-testid="confirm-cancel">{{ cancelText }}</AlertDialogCancel>
                <Button
                    :variant="tone === 'destructive' ? 'destructive' : 'default'"
                    :disabled="loading"
                    :aria-busy="loading || undefined"
                    data-testid="confirm-action"
                    @click="onConfirm"
                >
                    <Loader2 v-if="loading" class="animate-spin" aria-hidden="true" />
                    {{ confirmText }}
                </Button>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
