<script setup lang="ts" generic="T">
// Internal AdminDataTable: tombol filter faceted per kolom (tidak diekspor publik).
// Popover + Command: kotak cari muncul bila opsi banyak (`facetSearchable`).
// Mode async (`meta.filter.loadOptions`): opsi dicari ke server; input memakai ListboxFilter sendiri
// supaya Command tidak menyaring ulang hasil server lewat textContent.
import { columnLabel, FACET_DEBOUNCE_MS, facetSearchable, mergeFacetOptions } from '#admin/lib/table';
import type { AdminFilterOption } from '#admin/table.types';
import { Badge } from '#admin/ui/badge';
import { Button } from '#admin/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '#admin/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '#admin/ui/popover';
import { Check, ListFilter, LoaderCircle, Search } from '@lucide/vue';
import type { Column } from '@tanstack/vue-table';
import { useDebounceFn } from '@vueuse/core';
import { ListboxFilter } from 'reka-ui';
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';

const props = defineProps<{
    column: Column<T, unknown>;
    /** Jumlah per opsi hanya bermakna di mode client (data lengkap ada di klien). */
    showCounts: boolean;
    clearText: string;
    selectedText: string;
    searchText: string;
    emptyText: string;
    loadingText: string;
    errorText: string;
    retryText: string;
}>();

const filterMeta = computed(() => props.column.columnDef.meta?.filter);
const title = computed(() => filterMeta.value?.title ?? columnLabel(props.column));
const isAsync = computed(() => typeof filterMeta.value?.loadOptions === 'function');
const withCounts = computed(() => props.showCounts && !isAsync.value);

const counts = computed(() => {
    const map = new Map<string, number>();
    if (!withCounts.value) return map;
    for (const [value, n] of props.column.getFacetedUniqueValues()) {
        const values = Array.isArray(value) ? value : [value];
        for (const v of values) map.set(String(v), (map.get(String(v)) ?? 0) + n);
    }
    return map;
});

const selected = computed(() => new Set((props.column.getFilterValue() as string[] | undefined) ?? []));

// ---- Mode async ----
const query = ref('');
const results = shallowRef<AdminFilterOption[]>([]);
const loading = ref(false);
const failed = ref(false);
// Cache label: seed dari `options` + semua hasil yang pernah diterima (untuk badge & opsi terpilih).
const known = shallowRef(new Map<string, AdminFilterOption>());
let controller: AbortController | null = null;
let seq = 0;

watch(
    () => filterMeta.value?.options,
    (seed) => {
        if (!seed?.length) return;
        const next = new Map(known.value);
        for (const o of seed) if (!next.has(o.value)) next.set(o.value, o);
        known.value = next;
    },
    { immediate: true },
);

async function load() {
    const loader = filterMeta.value?.loadOptions;
    if (!loader) return;
    controller?.abort();
    const current = new AbortController();
    controller = current;
    const id = ++seq;
    loading.value = true;
    failed.value = false;
    try {
        const found = await loader(query.value, { signal: current.signal });
        if (id !== seq) return; // hasil basi (loader mengabaikan signal)
        results.value = found;
        const next = new Map(known.value);
        for (const o of found) next.set(o.value, o);
        known.value = next;
    } catch (err) {
        if (id !== seq || current.signal.aborted || (err as { name?: string })?.name === 'AbortError') return;
        results.value = [];
        failed.value = true;
    } finally {
        if (id === seq) loading.value = false;
    }
}

const debouncedLoad = useDebounceFn(load, () => filterMeta.value?.debounce ?? FACET_DEBOUNCE_MS);
const open = ref(false);

function onOpenChange(value: boolean) {
    open.value = value;
    if (value && isAsync.value) void load();
    if (!value) {
        controller?.abort();
        seq++;
        loading.value = false;
    }
}

watch(query, () => {
    if (open.value && isAsync.value) void debouncedLoad();
});

onBeforeUnmount(() => controller?.abort());

// ---- Opsi ----
const options = computed<AdminFilterOption[]>(() => {
    if (isAsync.value) return mergeFacetOptions([...selected.value], known.value, results.value);
    const declared = filterMeta.value?.options;
    if (declared?.length) return declared;
    return [...counts.value.keys()]
        .filter((v) => v !== '' && v !== 'null' && v !== 'undefined')
        .sort((a, b) => a.localeCompare(b, 'id'))
        .map((v) => ({ label: v, value: v }));
});

const searchable = computed(() => !isAsync.value && facetSearchable(filterMeta.value, options.value.length));

const selectedLabels = computed(() => {
    if (isAsync.value) return [...selected.value].map((v) => known.value.get(v)?.label ?? v);
    return options.value.filter((o) => selected.value.has(o.value)).map((o) => o.label);
});

function toggle(value: string) {
    const next = new Set(selected.value);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    // Urutan mengikuti opsi supaya state stabil (mis. untuk query string). Mode async: daftar gabungan
    // (terpilih + hasil) supaya nilai terpilih yang tidak ada di hasil cari saat ini tidak hilang.
    const ordered = options.value.map((o) => o.value).filter((v) => next.has(v));
    props.column.setFilterValue(ordered.length ? ordered : undefined);
}
</script>

<template>
    <Popover :open="open" @update:open="onOpenChange">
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
                <!-- Mode async: markup sama dengan CommandInput, tapi v-model sendiri (tanpa penyaringan lokal). -->
                <div v-if="isAsync" data-slot="command-input-wrapper" class="flex h-9 items-center gap-2 border-b px-3">
                    <LoaderCircle v-if="loading" class="size-4 shrink-0 animate-spin opacity-50" aria-hidden="true" />
                    <Search v-else class="size-4 shrink-0 opacity-50" aria-hidden="true" />
                    <ListboxFilter
                        v-model="query"
                        auto-focus
                        :placeholder="searchText"
                        :aria-label="`${searchText} ${title}`"
                        :data-testid="`facet-search-${column.id}`"
                        class="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    />
                </div>
                <CommandList>
                    <CommandEmpty v-if="!isAsync" :data-testid="`facet-empty-${column.id}`">{{ emptyText }}</CommandEmpty>
                    <div v-if="isAsync" class="sr-only" aria-live="polite">{{ loading ? loadingText : failed ? errorText : '' }}</div>
                    <CommandGroup v-if="options.length">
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
                            <span v-if="withCounts" class="ml-4 font-mono text-xs text-muted-foreground tabular-nums">
                                {{ counts.get(option.value) ?? 0 }}
                            </span>
                        </CommandItem>
                    </CommandGroup>
                    <template v-if="isAsync">
                        <p v-if="loading && !results.length" class="py-6 text-center text-sm text-muted-foreground" :data-testid="`facet-loading-${column.id}`">
                            {{ loadingText }}
                        </p>
                        <template v-else-if="failed">
                            <p class="px-2 pt-4 pb-2 text-center text-sm text-destructive" :data-testid="`facet-error-${column.id}`">{{ errorText }}</p>
                            <CommandGroup>
                                <CommandItem value="__retry" class="justify-center" :data-testid="`facet-retry-${column.id}`" @select.prevent="load()">
                                    {{ retryText }}
                                </CommandItem>
                            </CommandGroup>
                        </template>
                        <p v-else-if="!loading && !results.length" class="py-6 text-center text-sm" :data-testid="`facet-empty-${column.id}`">
                            {{ emptyText }}
                        </p>
                    </template>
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
