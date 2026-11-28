<script setup lang="ts">
import { chartColor, chartColorAt, chartDotClasses, donutPercents, formatNumber } from '#admin/lib/chart';
import type { AdminDonutSlice, AdminValueFormat } from '#admin/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#admin/ui/card';
import { ChartContainer } from '#admin/ui/chart';
import { Skeleton } from '#admin/ui/skeleton';
import { VisDonut, VisSingleContainer } from '@unovis/vue';
import { computed } from 'vue';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        slices: AdminDonutSlice[];
        /** Teks kecil di bawah total di tengah donut. */
        centerLabel?: string;
        format?: AdminValueFormat;
        loading?: boolean;
        /** Diameter donut dalam px. */
        size?: number;
    }>(),
    { size: 200 },
);

const items = computed(() => {
    const percents = donutPercents(props.slices.map((s) => s.value));
    return props.slices.map((s, i) => {
        const tone = s.color ?? chartColorAt(i);
        return { ...s, tone, fill: chartColor(tone), dot: chartDotClasses[tone], percent: percents[i] ?? 0 };
    });
});

type Item = (typeof items.value)[number];

const fmt = (v: number) => (props.format ?? formatNumber)(v);
const total = computed(() => fmt(props.slices.reduce((sum, s) => sum + s.value, 0)));
</script>

<template>
    <Card class="min-w-0 gap-4" :aria-busy="loading || undefined">
        <CardHeader>
            <CardTitle>{{ title }}</CardTitle>
            <CardDescription v-if="description">{{ description }}</CardDescription>
        </CardHeader>
        <CardContent class="space-y-5">
            <template v-if="loading">
                <Skeleton class="mx-auto rounded-full" :style="{ width: `${size}px`, height: `${size}px` }" data-testid="donut-skeleton" />
                <Skeleton v-for="n in 3" :key="n" class="h-4 w-full" />
            </template>
            <template v-else>
                <!--
                    Unovis mendefinisikan ulang --vis-donut-* di elemennya sendiri (dan dark mode-nya pakai body.theme-dark, bukan .dark),
                    jadi warna label tengah dipaksa lewat selektor: teks pertama = total, kedua = centerLabel.
                -->
                <ChartContainer
                    :config="{}"
                    class="mx-auto aspect-square [&_text[class*='central-label']]:!fill-muted-foreground [&_text[class*='central-label']:first-of-type]:!fill-foreground [&_text[class*='central-label']:first-of-type]:!text-2xl [&_text[class*='central-label']:first-of-type]:!font-semibold"
                    :style="{ width: `${size}px`, height: `${size}px` }"
                >
                    <VisSingleContainer :data="items" :height="size">
                        <VisDonut
                            :value="(d: Item) => d.value"
                            :color="(d: Item) => d.fill"
                            :arc-width="22"
                            :pad-angle="0.02"
                            :corner-radius="4"
                            :central-label="total"
                            :central-sub-label="centerLabel"
                        />
                    </VisSingleContainer>
                </ChartContainer>
                <ul class="space-y-2.5 text-sm">
                    <li v-for="item in items" :key="item.label" class="flex items-center gap-2" data-testid="donut-legend">
                        <span class="size-2.5 shrink-0 rounded-full" :class="item.dot" aria-hidden="true" />
                        <span class="min-w-0 flex-1 truncate text-muted-foreground">{{ item.label }}</span>
                        <span class="tabular-nums">{{ fmt(item.value) }}</span>
                        <span class="w-14 text-right font-medium tabular-nums" data-testid="donut-percent">
                            {{ item.percent.toLocaleString('id-ID') }}%
                        </span>
                    </li>
                </ul>
            </template>
        </CardContent>
    </Card>
</template>
