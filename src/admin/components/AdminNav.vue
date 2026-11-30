<script setup lang="ts">
import AdminLink from '#admin/components/AdminLink.vue';
import type { AdminNavGroup } from '#admin/types';
import { Badge } from '#admin/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '#admin/ui/collapsible';
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '#admin/ui/sidebar';
import { ChevronDown } from '@lucide/vue';
import { computed, reactive } from 'vue';

defineProps<{ groups: AdminNavGroup[] }>();

const { state, isMobile } = useSidebar();
/** Saat sidebar diciutkan ke ikon, label tersembunyi, jadi semua item harus tetap tampil. */
const iconMode = computed(() => state.value === 'collapsed' && !isMobile.value);
const toggled = reactive<Record<string, boolean>>({});

const keyOf = (group: AdminNavGroup, index: number) => group.label ?? String(index);
const isOpen = (group: AdminNavGroup, index: number) =>
    !group.label || group.collapsible === false || (toggled[keyOf(group, index)] ?? group.defaultOpen ?? true);
</script>

<template>
    <Collapsible
        v-for="(group, gi) in groups"
        :key="keyOf(group, gi)"
        :open="iconMode || isOpen(group, gi)"
        :disabled="!group.label || group.collapsible === false"
        as-child
        @update:open="(value: boolean) => (toggled[keyOf(group, gi)] = value)"
    >
        <SidebarGroup>
            <SidebarGroupLabel v-if="group.label" as-child class="text-[11px] tracking-wider uppercase">
                <CollapsibleTrigger v-if="group.collapsible !== false" data-testid="admin-nav-group-toggle">
                    {{ group.label }}
                    <ChevronDown class="ml-auto transition-transform" :class="{ '-rotate-90': !isOpen(group, gi) }" aria-hidden="true" />
                </CollapsibleTrigger>
                <div v-else>{{ group.label }}</div>
            </SidebarGroupLabel>
            <CollapsibleContent>
                <SidebarGroupContent>
                    <SidebarMenu>
                        <SidebarMenuItem v-for="item in group.items" :key="item.href">
                            <SidebarMenuButton as-child :is-active="item.active" :tooltip="item.title">
                                <AdminLink :href="item.href" :aria-current="item.active ? 'page' : undefined">
                                    <component :is="item.icon" v-if="item.icon" />
                                    <span>{{ item.title }}</span>
                                    <span v-if="item.badge !== undefined" class="sr-only">, {{ [item.badge, item.badgeLabel].filter((v) => v !== undefined && v !== '').join(' ') }}</span>
                                </AdminLink>
                            </SidebarMenuButton>
                            <SidebarMenuBadge v-if="item.badge !== undefined" aria-hidden="true">
                                <Badge variant="secondary" class="rounded-full tabular-nums">{{ item.badge }}</Badge>
                            </SidebarMenuBadge>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroupContent>
            </CollapsibleContent>
        </SidebarGroup>
    </Collapsible>
</template>
