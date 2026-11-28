<script setup lang="ts">
import { formatNumber, progressPercent } from '#admin/lib/chart';
import type { AdminGoal } from '#admin/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#admin/ui/card';
import { Progress } from '#admin/ui/progress';
import { Skeleton } from '#admin/ui/skeleton';
import { computed } from 'vue';

const props = defineProps<{
    title: string;
    description?: string;
    goals: AdminGoal[];
    loading?: boolean;
}>();

const rows = computed(() =>
    props.goals.map((g) => {
        const fmt = g.format ?? formatNumber;
        return { ...g, percent: progressPercent(g.value, g.target), valueText: fmt(g.value), targetText: fmt(g.target) };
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
                    <span class="shrink-0 font-semibold tabular-nums" data-testid="goal-percent">{{ row.percent }}%</span>
                </div>
                <Progress :model-value="row.percent" :aria-label="row.label" />
                <p class="text-xs text-muted-foreground tabular-nums">{{ row.valueText }} / {{ row.targetText }}</p>
            </div>
        </CardContent>
    </Card>
</template>
