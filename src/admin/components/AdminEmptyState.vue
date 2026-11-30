<script setup lang="ts">
import { toneClasses } from '#admin/lib/tone';
import { cn } from '#admin/lib/utils';
import type { AdminIcon } from '#admin/types';

withDefaults(
    defineProps<{
        title: string;
        description?: string;
        icon?: AdminIcon;
        /** Matikan saat dipakai di dalam kartu/sel tabel (mis. slot `#empty` AdminDataTable). */
        bordered?: boolean;
    }>(),
    { bordered: true },
);
</script>

<template>
    <div
        :class="cn('flex flex-col items-center justify-center gap-3 px-6 py-10 text-center', bordered && 'rounded-lg border border-dashed border-border bg-muted/40')"
        data-testid="empty-state"
    >
        <div
            v-if="icon"
            :class="cn('flex size-12 items-center justify-center rounded-full [&_svg]:size-6', toneClasses.primary.chip)"
            data-testid="empty-state-icon"
        >
            <component :is="icon" aria-hidden="true" />
        </div>
        <div class="max-w-sm space-y-1">
            <p class="font-medium text-foreground">{{ title }}</p>
            <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
        </div>
        <slot />
        <div v-if="$slots.actions" class="flex flex-wrap items-center justify-center gap-2">
            <slot name="actions" />
        </div>
    </div>
</template>
