<script setup lang="ts">
import AdminLink from '#admin/components/AdminLink.vue';
import type { AdminBreadcrumb } from '#admin/types';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '#admin/ui/breadcrumb';

defineProps<{ items: AdminBreadcrumb[] }>();
</script>

<template>
    <Breadcrumb>
        <BreadcrumbList>
            <template v-for="(item, i) in items" :key="i">
                <BreadcrumbItem>
                    <BreadcrumbLink v-if="item.href && i < items.length - 1" as-child>
                        <AdminLink :href="item.href">{{ item.title }}</AdminLink>
                    </BreadcrumbLink>
                    <BreadcrumbPage v-else>{{ item.title }}</BreadcrumbPage>
                </BreadcrumbItem>
                <BreadcrumbSeparator v-if="i < items.length - 1" />
            </template>
        </BreadcrumbList>
    </Breadcrumb>
</template>
