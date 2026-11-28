<script setup lang="ts">
import AdminNav from '#admin/components/AdminNav.vue';
import AdminUserMenu from '#admin/components/AdminUserMenu.vue';
import type { AdminNavGroup, AdminUser } from '#admin/types';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '#admin/ui/sidebar';

defineProps<{
    nav: AdminNavGroup[];
    user?: AdminUser;
}>();
</script>

<template>
    <Sidebar collapsible="icon">
        <SidebarHeader v-if="$slots.brand" class="h-16 justify-center border-b">
            <slot name="brand" />
        </SidebarHeader>
        <SidebarContent>
            <AdminNav :groups="nav" />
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
