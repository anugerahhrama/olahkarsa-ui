<script setup lang="ts" generic="T">
// Internal AdminDataTable: tombol filter faceted per kolom (tidak diekspor publik).
// Popover + Command: kotak cari muncul bila opsi banyak (`facetSearchable`).
import { columnLabel, facetSearchable } from '#admin/lib/table';
import type { AdminFilterOption } from '#admin/table.types';
import { Badge } from '#admin/ui/badge';
import { Button } from '#admin/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '#admin/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '#admin/ui/popover';
import { Check, ListFilter } from '@lucide/vue';
import type { Column } from '@tanstack/vue-table';
import { computed } from 'vue';

const props = defineProps<{
    column: Column<T, unknown>;
    /** Jumlah per opsi hanya bermakna di mode client (data lengkap ada di klien). */
    showCounts: boolean;
    clearText: string;
    selectedText: string;
    searchText: string;
    emptyText: string;
}>();

const filterMeta = computed(() => props.column.columnDef.meta?.filter);
const title = computed(() => filterMeta.value?.title ?? columnLabel(props.column));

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
    const declared = filterMeta.value?.options;
    if (declared?.length) return declared;
    return [...counts.value.keys()]
        .filter((v) => v !== '' && v !== 'null' && v !== 'undefined')
        .sort((a, b) => a.localeCompare(b, 'id'))
        .map((v) => ({ label: v, value: v }));
});

const searchable = computed(() => facetSearchable(filterMeta.value, options.value.length));

const selected = computed(() => new Set((props.column.getFilterValue() as string[] | undefined) ?? []));
const selectedLabels = computed(() => options.value.filter((o) => selected.value.has(o.value)).map((o) => o.label));

function toggle(value: string) {
    const next = new Set(selected.value);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    // Urutan mengikuti opsi supaya state stabil (mis. untuk query string).
    const ordered = options.value.map((o) => o.value).filter((v) => next.has(v));
    props.column.setFilterValue(ordered.length ? ordered : undefined);
}
</script>

<template>
    <Popover>
        <PopoverTrigger as-child>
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
        </PopoverTrigger>
        <PopoverContent align="start" class="w-56 p-0" :data-testid="`facet-content-${column.id}`">
            <Command multiple :model-value="[...selected]">
                <CommandInput v-if="searchable" :placeholder="searchText" :aria-label="`${searchText} ${title}`" :data-testid="`facet-search-${column.id}`" />
                <CommandList>
                    <CommandEmpty :data-testid="`facet-empty-${column.id}`">{{ emptyText }}</CommandEmpty>
                    <CommandGroup>
                        <CommandItem
                            v-for="option in options"
                            :key="option.value"
                            :value="option.value"
                            :data-testid="`facet-option-${column.id}`"
                            :data-selected="selected.has(option.value) || undefined"
                            @select.prevent="toggle(option.value)"
                        >
                            <span
                                class="flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input"
                                :class="selected.has(option.value) ? 'border-primary bg-primary text-primary-foreground' : '[&_svg]:invisible'"
                                aria-hidden="true"
                            >
                                <Check class="size-3.5 text-current" />
                            </span>
                            <component :is="option.icon" v-if="option.icon" class="text-muted-foreground" aria-hidden="true" />
                            <span class="flex-1 truncate">{{ option.label }}</span>
                            <span v-if="showCounts" class="ml-4 font-mono text-xs text-muted-foreground tabular-nums">
                                {{ counts.get(option.value) ?? 0 }}
                            </span>
                        </CommandItem>
                    </CommandGroup>
                    <template v-if="selected.size">
                        <CommandSeparator />
                        <CommandGroup>
                            <CommandItem value="__clear" class="justify-center" :data-testid="`facet-clear-${column.id}`" @select.prevent="column.setFilterValue(undefined)">
                                {{ clearText }}
                            </CommandItem>
                        </CommandGroup>
                    </template>
                </CommandList>
            </Command>
        </PopoverContent>
    </Popover>
</template>
