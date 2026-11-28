<script setup lang="ts">
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '#admin/ui/sidebar';
import AdminLink from '#admin/components/AdminLink.vue';

withDefaults(defineProps<{ name: string; subtitle?: string; href?: string }>(), { href: '/' });
</script>

<template>
    <SidebarMenu>
        <SidebarMenuItem>
            <SidebarMenuButton size="lg" as-child>
                <AdminLink :href="href">
                    <div class="flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary text-primary-foreground">
                        <slot name="logo">{{ name.charAt(0) }}</slot>
                    </div>
                    <div class="grid flex-1 text-left leading-tight">
                        <span class="truncate text-sm font-semibold">{{ name }}</span>
                        <span v-if="subtitle" class="truncate text-[11px] tracking-wider text-muted-foreground uppercase">{{ subtitle }}</span>
                    </div>
                </AdminLink>
            </SidebarMenuButton>
        </SidebarMenuItem>
    </SidebarMenu>
</template>
