<script setup lang="ts">
import { chartColor, chartColorAt, formatNumber } from '#admin/lib/chart';
import type { AdminChartSeries } from '#admin/types';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '#admin/ui/card';
import { type ChartConfig, ChartContainer, ChartCrosshair, ChartTooltip, ChartTooltipContent, componentToString } from '#admin/ui/chart';
import { Skeleton } from '#admin/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '#admin/ui/tabs';
import { VisArea, VisAxis, VisLine, VisXYContainer } from '@unovis/vue';
import { computed, reactive, watchEffect } from 'vue';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        /** Label sumbu X (mis. nama bulan), sepanjang `data` tiap series. */
        labels: string[];
        /** Satu series = satu tab. */
        series: AdminChartSeries[];
        loading?: boolean;
        /** Tinggi area chart dalam px. */
        height?: number;
        /** Judul kolom label pada tabel data untuk pembaca layar. */
        periodLabel?: string;
    }>(),
    { height: 260, periodLabel: 'Periode' },
);

/** Key series aktif; tanpa v-model jatuh ke series pertama. */
const active = defineModel<string>('active');

const current = computed(() => props.series.find((s) => s.key === active.value) ?? props.series[0]);

const tabValue = computed({
    get: () => current.value?.key ?? '',
    set: (key: string | number) => (active.value = String(key)),
});

const format = (v: number) => (current.value?.format ?? formatNumber)(v);

const color = computed(() => {
    const s = current.value;
    if (!s) return chartColor(1);
    return chartColor(s.color ?? chartColorAt(props.series.indexOf(s)));
});

const total = computed(() => format((current.value?.data ?? []).reduce((sum, v) => sum + v, 0)));

interface Row {
    x: number;
    y: number;
    /** Nilai terformat untuk tooltip. */
    value: string;
}

const rows = computed<Row[]>(() => (current.value?.data ?? []).map((y, x) => ({ x, y, value: format(y) })));

// Config reaktif: template tooltip dibuat sekali di setup, isinya mengikuti tab aktif.
const tooltipConfig = reactive<ChartConfig>({});
watchEffect(() => {
    tooltipConfig.value = { label: current.value?.label ?? '', color: color.value };
});

const tooltip = componentToString(tooltipConfig, ChartTooltipContent, {
    labelFormatter: (x: number | Date) => props.labels[Number(x)] ?? '',
});

const tickFormat = (x: number | Date) => props.labels[Number(x)] ?? '';
const yTickFormat = (y: number | Date) => format(Number(y));
const gradientId = `overview-fill-${Math.random().toString(36).slice(2, 8)}`;
</script>

<template>
    <!-- min-w-0: item grid tidak boleh melebar mengikuti lebar SVG Unovis yang terukur sebelumnya. -->
    <Card class="min-w-0 gap-4" :aria-busy="loading || undefined">
        <CardHeader>
            <CardTitle>{{ title }}</CardTitle>
            <CardDescription v-if="description">{{ description }}</CardDescription>
            <CardAction v-if="$slots.actions"><slot name="actions" /></CardAction>
        </CardHeader>
        <CardContent class="min-w-0 space-y-4">
            <template v-if="loading">
                <Skeleton class="h-9 w-64" data-testid="overview-skeleton" />
                <Skeleton class="w-full" :style="{ height: `${height}px` }" />
            </template>
            <template v-else>
                <div class="flex flex-wrap items-end justify-between gap-3">
                    <Tabs v-if="series.length > 1" v-model="tabValue">
                        <TabsList>
                            <TabsTrigger v-for="s in series" :key="s.key" :value="s.key" data-testid="overview-tab">
                                {{ s.label }}
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <div class="text-right">
                        <p class="text-xs text-muted-foreground">Total {{ current?.label }}</p>
                        <p class="text-2xl font-semibold tracking-tight tabular-nums" data-testid="overview-total">{{ total }}</p>
                    </div>
                </div>
                <!-- Grafik hanya visual; datanya untuk pembaca layar ada di tabel sr-only di bawah (WCAG 1.1.1). -->
                <ChartContainer :config="tooltipConfig" class="aspect-auto" :style="{ height: `${height}px` }" cursor aria-hidden="true">
                    <svg width="0" height="0" class="absolute" aria-hidden="true">
                        <defs>
                            <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" :stop-color="color" stop-opacity="0.35" />
                                <stop offset="95%" :stop-color="color" stop-opacity="0.02" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <VisXYContainer :data="rows" :height="height" :margin="{ left: 8, right: 8 }" :y-domain-min-constraint="[undefined, 0]">
                        <VisArea :x="(d: Row) => d.x" :y="(d: Row) => d.y" :color="`url(#${gradientId})`" curve-type="monotoneX" />
                        <VisLine :x="(d: Row) => d.x" :y="(d: Row) => d.y" :color="color" :line-width="2" curve-type="monotoneX" />
                        <VisAxis type="x" :tick-format="tickFormat" :num-ticks="labels.length" :grid-line="false" :tick-line="false" :domain-line="false" />
                        <VisAxis type="y" :tick-format="yTickFormat" :num-ticks="4" :tick-line="false" :domain-line="false" />
                        <ChartTooltip />
                        <ChartCrosshair :template="tooltip" :color="color" />
                    </VisXYContainer>
                </ChartContainer>
                <table class="sr-only" data-testid="overview-sr-table">
                    <caption>{{ title }}: {{ current?.label }}</caption>
                    <thead>
                        <tr>
                            <th scope="col">{{ periodLabel }}</th>
                            <th scope="col">{{ current?.label }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(label, i) in labels" :key="label">
                            <th scope="row">{{ label }}</th>
                            <td>{{ rows[i]?.value ?? '' }}</td>
                        </tr>
                    </tbody>
                </table>
            </template>
        </CardContent>
    </Card>
</template>
