<script setup lang="ts">
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '#admin/ui/card';

withDefaults(
    defineProps<{
        title: string;
        description?: string;
        /** `split`: judul di kiri, kartu di kanan (md ke atas). `stacked`: judul di header kartu. */
        layout?: 'split' | 'stacked';
    }>(),
    { layout: 'split' },
);
</script>

<template>
    <section v-if="layout === 'split'" class="grid gap-4 md:grid-cols-3 md:gap-8" data-layout="split">
        <div class="space-y-1">
            <h2 class="text-base font-semibold">{{ title }}</h2>
            <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
            <slot name="aside" />
        </div>
        <Card class="min-w-0 md:col-span-2">
            <CardContent class="grid gap-4">
                <slot />
            </CardContent>
            <CardFooter v-if="$slots.actions" class="justify-end gap-2 border-t" data-testid="form-section-actions">
                <slot name="actions" />
            </CardFooter>
        </Card>
    </section>
    <Card v-else class="min-w-0" data-layout="stacked">
        <CardHeader>
            <CardTitle>{{ title }}</CardTitle>
            <CardDescription v-if="description">{{ description }}</CardDescription>
        </CardHeader>
        <CardContent class="grid gap-4">
            <slot />
        </CardContent>
        <CardFooter v-if="$slots.actions" class="justify-end gap-2 border-t" data-testid="form-section-actions">
            <slot name="actions" />
        </CardFooter>
    </Card>
</template>
