<script setup lang="ts">
import AdminBreadcrumbs from '#admin/components/AdminBreadcrumbs.vue';
import type { AdminBreadcrumb } from '#admin/types';
import { Separator } from '#admin/ui/separator';
import { SidebarTrigger } from '#admin/ui/sidebar';

withDefaults(defineProps<{ breadcrumbs?: AdminBreadcrumb[] }>(), {
    breadcrumbs: () => [],
});
</script>

<template>
    <header class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-6">
        <SidebarTrigger class="-ml-1" />
        <template v-if="breadcrumbs.length">
            <Separator orientation="vertical" class="data-[orientation=vertical]:h-4" />
            <AdminBreadcrumbs :items="breadcrumbs" class="hidden md:block" />
        </template>
        <div v-if="$slots.search" class="min-w-0 flex-1">
            <slot name="search" />
        </div>
        <div v-if="$slots.actions" class="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <slot name="actions" />
        </div>
    </header>
</template>
