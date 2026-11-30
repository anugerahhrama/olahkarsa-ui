<script setup lang="ts">
import type { AdminUser } from '#admin/types';
import { Avatar, AvatarFallback, AvatarImage } from '#admin/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '#admin/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '#admin/ui/sidebar';
import { ChevronsUpDown } from '@lucide/vue';
import { computed } from 'vue';

const props = defineProps<{ user: AdminUser }>();

const { isMobile, state } = useSidebar();

const initials = computed(() =>
    props.user.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]!.toUpperCase())
        .join(''),
);
</script>

<template>
    <SidebarMenu>
        <SidebarMenuItem>
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <SidebarMenuButton size="lg" data-testid="admin-user-menu">
                        <Avatar class="size-8">
                            <AvatarImage v-if="user.avatar" :src="user.avatar" :alt="user.name" />
                            <AvatarFallback class="text-xs font-medium">{{ initials }}</AvatarFallback>
                        </Avatar>
                        <div class="grid flex-1 text-left text-sm leading-tight">
                            <span class="truncate font-medium">{{ user.name }}</span>
                            <span v-if="user.role || user.email" class="truncate text-xs text-muted-foreground">{{ user.role ?? user.email }}</span>
                        </div>
                        <ChevronsUpDown class="ml-auto size-4" />
                    </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                    :side="isMobile ? 'bottom' : state === 'collapsed' ? 'right' : 'top'"
                    align="end"
                    :side-offset="4"
                >
                    <DropdownMenuLabel class="font-normal">
                        <div class="grid text-sm leading-tight">
                            <span class="truncate font-medium">{{ user.name }}</span>
                            <span v-if="user.email" class="truncate text-xs text-muted-foreground">{{ user.email }}</span>
                        </div>
                    </DropdownMenuLabel>
                    <template v-if="$slots.default">
                        <DropdownMenuSeparator />
                        <slot />
                    </template>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    </SidebarMenu>
</template>
