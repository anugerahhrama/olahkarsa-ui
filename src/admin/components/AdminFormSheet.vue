<script setup lang="ts">
import { cn } from '#admin/lib/utils';
import { Button } from '#admin/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '#admin/ui/sheet';
import { Loader2 } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { ref } from 'vue';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        submitText?: string;
        cancelText?: string;
        submitDisabled?: boolean;
        /** Boleh async: sheet menunggu Promise selesai sebelum tertutup; reject → tetap terbuka. */
        action?: () => unknown;
        /** Diteruskan ke SheetContent (mis. lebar `sm:max-w-lg`). */
        class?: HTMLAttributes['class'];
    }>(),
    {
        submitText: 'Simpan',
        cancelText: 'Batal',
    },
);

const emit = defineEmits<{
    submit: [];
    cancel: [];
    error: [error: unknown];
}>();

const open = defineModel<boolean>('open', { default: false });
const loading = ref(false);
let submitting = false;

function onOpenChange(value: boolean) {
    if (!value && loading.value) return;
    open.value = value;
    if (!value && !submitting) emit('cancel');
}

async function onSubmit() {
    if (loading.value || props.submitDisabled) return;
    loading.value = true;
    try {
        await props.action?.();
    } catch (error) {
        loading.value = false;
        emit('error', error);
        return;
    }
    loading.value = false;
    submitting = true;
    open.value = false;
    emit('submit');
    submitting = false;
}

function blockWhileLoading(event: Event) {
    if (loading.value) event.preventDefault();
}
</script>

<template>
    <Sheet :open="open" @update:open="onOpenChange">
        <SheetTrigger v-if="$slots.trigger" as-child>
            <slot name="trigger" />
        </SheetTrigger>
        <SheetContent
            data-testid="form-sheet"
            :class="cn('gap-0 sm:max-w-md', props.class)"
            v-bind="description ? {} : { 'aria-describedby': undefined }"
            @escape-key-down="blockWhileLoading"
            @pointer-down-outside="blockWhileLoading"
            @interact-outside="blockWhileLoading"
        >
            <SheetHeader class="border-b pr-10">
                <SheetTitle>{{ title }}</SheetTitle>
                <SheetDescription v-if="description">{{ description }}</SheetDescription>
            </SheetHeader>
            <form class="flex min-h-0 flex-1 flex-col" data-testid="form-sheet-form" @submit.prevent="onSubmit">
                <div class="grid flex-1 content-start gap-4 overflow-y-auto p-4">
                    <slot />
                </div>
                <SheetFooter class="flex-row justify-end border-t">
                    <Button type="button" variant="outline" :disabled="loading" data-testid="form-sheet-cancel" @click="onOpenChange(false)">
                        {{ cancelText }}
                    </Button>
                    <Button
                        type="submit"
                        :disabled="loading || submitDisabled"
                        :aria-busy="loading || undefined"
                        data-testid="form-sheet-submit"
                    >
                        <Loader2 v-if="loading" class="animate-spin" aria-hidden="true" />
                        {{ submitText }}
                    </Button>
                </SheetFooter>
            </form>
        </SheetContent>
    </Sheet>
</template>
