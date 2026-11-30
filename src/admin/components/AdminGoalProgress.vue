<script setup lang="ts">
import { achievementPercent, formatNumber, progressPercent } from '#admin/lib/chart';
import type { AdminGoal } from '#admin/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#admin/ui/card';
import { Progress } from '#admin/ui/progress';
import { Skeleton } from '#admin/ui/skeleton';
import { computed } from 'vue';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        goals: AdminGoal[];
        loading?: boolean;
        /** Penanda teks saat capaian melewati target (> 100%). */
        exceededLabel?: string;
    }>(),
    { exceededLabel: 'Terlampaui' },
);

const rows = computed(() =>
    props.goals.map((g) => {
        const fmt = g.format ?? formatNumber;
        const achieved = achievementPercent(g.value, g.target);
        const exceeded = achieved > 100;
        return {
            ...g,
            // Bar dijepit (penuh di 100), label menampilkan capaian sebenarnya (mis. 113%).
            bar: progressPercent(g.value, g.target),
            achieved,
            exceeded,
            valueLabel: exceeded ? `${achieved}%, ${props.exceededLabel.toLowerCase()}` : `${achieved}%`,
            valueText: fmt(g.value),
            targetText: fmt(g.target),
        };
    }),
);
</script>

<template>
    <Card class="gap-4" :aria-busy="loading || undefined">
        <CardHeader>
            <CardTitle>{{ title }}</CardTitle>
            <CardDescription v-if="description">{{ description }}</CardDescription>
        </CardHeader>
        <CardContent class="space-y-5">
            <template v-if="loading">
                <div v-for="n in 3" :key="n" class="space-y-2" data-testid="goal-skeleton">
                    <Skeleton class="h-4 w-2/3" />
                    <Skeleton class="h-2 w-full" />
                </div>
            </template>
            <div v-for="row in rows" v-else :key="row.label" class="space-y-2" data-testid="goal">
                <div class="flex items-baseline justify-between gap-3 text-sm">
                    <span class="min-w-0 truncate font-medium">{{ row.label }}</span>
                    <span class="flex shrink-0 items-baseline gap-1.5">
                        <span v-if="row.exceeded" class="text-xs text-muted-foreground" data-testid="goal-exceeded">{{ exceededLabel }}</span>
                        <span class="font-semibold tabular-nums" data-testid="goal-percent">{{ row.achieved }}%</span>
                    </span>
                </div>
                <Progress :model-value="row.bar" :aria-label="row.label" :get-value-text="() => row.valueLabel" />
                <p class="text-xs text-muted-foreground tabular-nums">{{ row.valueText }} / {{ row.targetText }}</p>
            </div>
        </CardContent>
    </Card>
</template>
