<script setup lang="ts">
import AdminNav from '#admin/components/AdminNav.vue';
import AdminUserMenu from '#admin/components/AdminUserMenu.vue';
import type { AdminNavGroup, AdminUser } from '#admin/types';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '#admin/ui/sidebar';

withDefaults(
    defineProps<{
        nav: AdminNavGroup[];
        user?: AdminUser;
        navLabel?: string;
    }>(),
    { navLabel: 'Navigasi admin' },
);
</script>

<template>
    <Sidebar collapsible="icon">
        <SidebarHeader v-if="$slots.brand" class="h-16 justify-center border-b">
            <slot name="brand" />
        </SidebarHeader>
        <SidebarContent>
            <nav :aria-label="navLabel" class="flex flex-col gap-2">
                <AdminNav :groups="nav" />
            </nav>
        </SidebarContent>
        <SidebarFooter v-if="user || $slots.footer" class="border-t">
            <slot name="footer" />
            <AdminUserMenu v-if="user" :user="user">
                <slot name="user-menu" />
            </AdminUserMenu>
        </SidebarFooter>
        <SidebarRail />
    </Sidebar>
</template>
