<script setup lang="ts">
import AdminSparkline from '#admin/components/AdminSparkline.vue';
import { toneClasses } from '#admin/lib/tone';
import type { AdminIcon, AdminTone } from '#admin/types';
import { Card } from '#admin/ui/card';
import { Skeleton } from '#admin/ui/skeleton';
import { TrendingDown, TrendingUp } from '@lucide/vue';
import { computed } from 'vue';

const props = withDefaults(
    defineProps<{
        label: string;
        value?: string | number;
        /** Perubahan dalam persen, mis. 12.5 atau -3. */
        delta?: number;
        /** Keterangan di samping delta, mis. "dari bulan lalu". */
        deltaLabel?: string;
        icon?: AdminIcon;
        /** Warna chip ikon & sparkline. */
        tone?: AdminTone;
        /** Deret angka untuk sparkline di dasar kartu. */
        trend?: number[];
        loading?: boolean;
    }>(),
    { tone: 'primary' },
);

const tones = computed(() => toneClasses[props.tone]);

const direction = computed(() => {
    if (props.delta === undefined) return null;
    if (props.delta > 0) return 'up';
    if (props.delta < 0) return 'down';
    return 'flat';
});

const deltaText = computed(() => {
    if (props.delta === undefined) return '';
    const sign = props.delta > 0 ? '+' : '';
    return `${sign}${props.delta.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
});
</script>

<template>
    <Card class="gap-0 overflow-hidden p-0" :aria-busy="loading || undefined">
        <!-- Di bawah `sm` kartu diringkas (tanpa chip ikon & sparkline) supaya muat dua kolom di ponsel. -->
        <div class="flex items-start justify-between gap-3 p-4 sm:p-5">
            <div class="min-w-0 space-y-2">
                <p class="text-sm text-muted-foreground">{{ label }}</p>
                <template v-if="loading">
                    <Skeleton class="h-8 w-28" data-testid="stat-skeleton" />
                    <Skeleton class="h-4 w-36" />
                </template>
                <template v-else>
                    <p class="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{{ value }}</p>
                    <p v-if="direction" class="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                        <span
                            :data-trend="direction"
                            class="inline-flex items-center gap-0.5 font-medium whitespace-nowrap"
                            :class="{
                                'text-success-pressed dark:text-success': direction === 'up',
                                'text-error-pressed dark:text-error': direction === 'down',
                            }"
                        >
                            <TrendingUp v-if="direction === 'up'" class="size-3.5" aria-hidden="true" />
                            <TrendingDown v-else-if="direction === 'down'" class="size-3.5" aria-hidden="true" />
                            {{ deltaText }}
                        </span>
                        <span v-if="deltaLabel" class="whitespace-nowrap">{{ deltaLabel }}</span>
                    </p>
                    <slot name="footer" />
                </template>
            </div>
            <div v-if="icon" class="hidden size-10 shrink-0 place-items-center rounded-lg sm:grid" :class="tones.chip" data-testid="stat-icon">
                <component :is="icon" class="size-5" aria-hidden="true" />
            </div>
        </div>
        <AdminSparkline v-if="trend?.length && !loading" :values="trend" :height="44" class="max-sm:hidden" :class="tones.stroke" />
    </Card>
</template>
