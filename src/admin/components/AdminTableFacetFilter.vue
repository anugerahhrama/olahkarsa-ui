<script setup lang="ts" generic="T">
// Internal AdminDataTable: tombol filter faceted per kolom (tidak diekspor publik).
import { columnLabel } from '#admin/lib/table';
import type { AdminFilterOption } from '#admin/table.types';
import { Badge } from '#admin/ui/badge';
import { Button } from '#admin/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '#admin/ui/dropdown-menu';
import { ListFilter } from '@lucide/vue';
import type { Column } from '@tanstack/vue-table';
import { computed } from 'vue';

const props = defineProps<{
    column: Column<T, unknown>;
    /** Jumlah per opsi hanya bermakna di mode client (data lengkap ada di klien). */
    showCounts: boolean;
    clearText: string;
    selectedText: string;
}>();

const title = computed(() => props.column.columnDef.meta?.filter?.title ?? columnLabel(props.column));

const counts = computed(() => {
    const map = new Map<string, number>();
    if (!props.showCounts) return map;
    for (const [value, n] of props.column.getFacetedUniqueValues()) {
        const values = Array.isArray(value) ? value : [value];
        for (const v of values) map.set(String(v), (map.get(String(v)) ?? 0) + n);
    }
    return map;
});

const options = computed<AdminFilterOption[]>(() => {
    const declared = props.column.columnDef.meta?.filter?.options;
    if (declared?.length) return declared;
    return [...counts.value.keys()]
        .filter((v) => v !== '' && v !== 'null' && v !== 'undefined')
        .sort((a, b) => a.localeCompare(b, 'id'))
        .map((v) => ({ label: v, value: v }));
});

const selected = computed(() => new Set((props.column.getFilterValue() as string[] | undefined) ?? []));
const selectedLabels = computed(() => options.value.filter((o) => selected.value.has(o.value)).map((o) => o.label));

function toggle(value: string, on: boolean) {
    const next = new Set(selected.value);
    if (on) next.add(value);
    else next.delete(value);
    // Urutan mengikuti opsi supaya state stabil (mis. untuk query string).
    const ordered = options.value.map((o) => o.value).filter((v) => next.has(v));
    props.column.setFilterValue(ordered.length ? ordered : undefined);
}
</script>

<template>
    <DropdownMenu>
        <DropdownMenuTrigger as-child>
            <Button variant="outline" size="sm" class="border-dashed" :data-testid="`facet-${column.id}`">
                <ListFilter aria-hidden="true" />
                {{ title }}
                <template v-if="selected.size">
                    <span class="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
                    <Badge v-if="selected.size > 2" variant="secondary" class="rounded-sm px-1 font-normal">
                        {{ selected.size }} {{ selectedText }}
                    </Badge>
                    <Badge v-for="label in selectedLabels" v-else :key="label" variant="secondary" class="rounded-sm px-1 font-normal">
                        {{ label }}
                    </Badge>
                </template>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="min-w-48">
            <DropdownMenuCheckboxItem
                v-for="option in options"
                :key="option.value"
                :model-value="selected.has(option.value)"
                :data-testid="`facet-option-${column.id}`"
                @select.prevent
                @update:model-value="(v) => toggle(option.value, v === true)"
            >
                <component :is="option.icon" v-if="option.icon" class="text-muted-foreground" aria-hidden="true" />
                <span class="flex-1">{{ option.label }}</span>
                <span v-if="showCounts" class="ml-4 font-mono text-xs text-muted-foreground tabular-nums">
                    {{ counts.get(option.value) ?? 0 }}
                </span>
            </DropdownMenuCheckboxItem>
            <template v-if="selected.size">
                <DropdownMenuSeparator />
                <DropdownMenuItem class="justify-center" :data-testid="`facet-clear-${column.id}`" @select="column.setFilterValue(undefined)">
                    {{ clearText }}
                </DropdownMenuItem>
            </template>
        </DropdownMenuContent>
    </DropdownMenu>
</template>
