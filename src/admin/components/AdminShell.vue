<script setup lang="ts">
import AdminConfirmHost from '#admin/components/AdminConfirmHost.vue';
import AdminSidebar from '#admin/components/AdminSidebar.vue';
import AdminTopbar from '#admin/components/AdminTopbar.vue';
import { provideAdminLink } from '#admin/context';
import type { AdminBreadcrumb, AdminLinkComponent, AdminNavGroup, AdminUser } from '#admin/types';
import { SidebarInset, SidebarProvider } from '#admin/ui/sidebar';

const props = withDefaults(
    defineProps<{
        nav: AdminNavGroup[];
        user?: AdminUser;
        breadcrumbs?: AdminBreadcrumb[];
        /** `'a'` (default) atau komponen router, mis. `Link` dari `@inertiajs/vue3`. */
        linkComponent?: AdminLinkComponent;
        /** Kosongkan agar status dibaca dari cookie `sidebar_state`. */
        defaultOpen?: boolean;
    }>(),
    {
        breadcrumbs: () => [],
        linkComponent: 'a',
        defaultOpen: undefined,
    },
);

provideAdminLink(props.linkComponent);
</script>

<template>
    <SidebarProvider v-bind="defaultOpen === undefined ? {} : { defaultOpen }">
        <AdminSidebar :nav="nav" :user="user">
            <template v-if="$slots.brand" #brand><slot name="brand" /></template>
            <template v-if="$slots['sidebar-footer']" #footer><slot name="sidebar-footer" /></template>
            <template v-if="$slots['user-menu']" #user-menu><slot name="user-menu" /></template>
        </AdminSidebar>
        <SidebarInset class="min-w-0">
            <AdminTopbar :breadcrumbs="breadcrumbs">
                <template v-if="$slots.search" #search><slot name="search" /></template>
                <template v-if="$slots['topbar-actions']" #actions><slot name="topbar-actions" /></template>
            </AdminTopbar>
            <main class="flex flex-1 flex-col gap-6 p-4 md:p-8">
                <slot />
            </main>
        </SidebarInset>
        <AdminConfirmHost />
    </SidebarProvider>
</template>
