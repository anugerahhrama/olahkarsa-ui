<script setup lang="ts" generic="T">
import { pageCount, pageRangeText, valueUpdater } from '#admin/lib/table';
import type {
    AdminColumnDef,
    AdminRowSelection,
    AdminSortingState,
    AdminTableDensity,
    AdminTableLabels,
    AdminTablePagination,
    AdminTableState,
} from '#admin/table.types';
import { Button } from '#admin/ui/button';
import { Checkbox } from '#admin/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '#admin/ui/dropdown-menu';
import { Input } from '#admin/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '#admin/ui/select';
import { Skeleton } from '#admin/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '#admin/ui/table';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Check,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Ellipsis,
    Minus,
    Search,
} from '@lucide/vue';
import type { ExpandedState, Header, Row } from '@tanstack/vue-table';
import {
    FlexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useVueTable,
} from '@tanstack/vue-table';
import { useDebounceFn } from '@vueuse/core';
import { computed, ref, useSlots, watch } from 'vue';

const props = withDefaults(
    defineProps<{
        columns: AdminColumnDef<T, any>[];
        data: T[];
        /** `client`: sortir/filter/paginate lokal. `server`: app yang mengambil data dari `update:state`. */
        mode?: 'client' | 'server';
        /** Jumlah baris total di server (wajib di mode server). */
        total?: number;
        /** Mode server: state terkontrol. Mode client: state awal. */
        state?: Partial<AdminTableState>;
        pageSizes?: number[];
        searchable?: boolean;
        searchPlaceholder?: string;
        loading?: boolean;
        emptyText?: string;
        labels?: Partial<AdminTableLabels>;
        /** Id baris. Wajib untuk seleksi di mode server (default: indeks baris). */
        rowKey?: (row: T) => string;
        /** Tampilkan kolom checkbox; pakai bersama `v-model:selection`. */
        selectable?: boolean;
        selection?: AdminRowSelection;
        /** Baris mana yang bisa dibuka (butuh slot `#expanded`). Default semua. */
        canExpand?: (row: T) => boolean;
        density?: AdminTableDensity;
        /** Diisi lewat `@row-click`: baris jadi bisa diklik & dibuka dengan Enter. */
        onRowClick?: (row: T) => void;
    }>(),
    {
        mode: 'client',
        pageSizes: () => [10, 25, 50],
        searchable: true,
        emptyText: 'Tidak ada data.',
        density: 'normal',
    },
);

const emit = defineEmits<{
    'update:state': [state: AdminTableState];
    'update:selection': [selection: AdminRowSelection];
}>();

defineSlots<
    {
        /** Filter/aksi tambahan di samping kotak pencarian. */
        toolbar?: () => unknown;
        /** Aksi massal, tampil saat ada baris dipilih. `rows` hanya berisi baris yang ada di `data`. */
        'bulk-actions'?: (props: { rows: T[]; ids: string[]; count: number; clear: () => void }) => unknown;
        /** Isi menu ⋯ per baris (pakai `DropdownMenuItem`). */
        'row-actions'?: (props: { row: T }) => unknown;
        /** Panel detail di bawah baris yang dibuka. */
        expanded?: (props: { row: T }) => unknown;
        empty?: () => unknown;
    } & {
        [K in `cell-${string}`]?: (props: { row: T; value: unknown }) => unknown;
    }
>();

const slots = useSlots();

const text = computed<AdminTableLabels>(() => ({
    search: 'Cari…',
    rowsPerPage: 'Baris per halaman',
    previous: 'Halaman sebelumnya',
    next: 'Halaman berikutnya',
    first: 'Halaman pertama',
    last: 'Halaman terakhir',
    of: 'dari',
    page: 'Halaman',
    selectAll: 'Pilih semua baris di halaman ini',
    selectRow: 'Pilih baris',
    selected: 'dipilih',
    clearSelection: 'Batal pilih',
    expand: 'Buka detail',
    rowActions: 'Aksi',
    ...props.labels,
}));

const isServer = computed(() => props.mode === 'server');
const hasExpand = computed(() => !!slots.expanded);
const hasRowActions = computed(() => !!slots['row-actions']);
const clickable = computed(() => !!props.onRowClick);

const SELECT = '__select';
const EXPAND = '__expand';
const ACTIONS = '__actions';
const isSpecial = (id: string) => id === SELECT || id === EXPAND || id === ACTIONS;

const allColumns = computed<AdminColumnDef<T, any>[]>(() => {
    const fixed = { enableSorting: false, enableGlobalFilter: false, enableHiding: false } as const;
    return [
        ...(props.selectable ? [{ id: SELECT, ...fixed }] : []),
        ...(hasExpand.value ? [{ id: EXPAND, ...fixed }] : []),
        ...props.columns,
        ...(hasRowActions.value ? [{ id: ACTIONS, ...fixed }] : []),
    ];
});

const sorting = ref<AdminSortingState>(props.state?.sorting ?? []);
const globalFilter = ref(props.state?.globalFilter ?? '');
const search = ref(globalFilter.value);
const pagination = ref<AdminTablePagination>({ pageIndex: 0, pageSize: props.pageSizes[0] ?? 10, ...props.state?.pagination });
const rowSelection = ref<AdminRowSelection>({ ...props.selection });
const expanded = ref<ExpandedState>({});

// Mode server: state dari app menang (mis. setelah app membaca query string).
watch(
    () => props.state,
    (s) => {
        if (!isServer.value || !s) return;
        if (s.sorting) sorting.value = s.sorting;
        if (s.globalFilter !== undefined && s.globalFilter !== globalFilter.value) {
            globalFilter.value = s.globalFilter;
            search.value = s.globalFilter;
        }
        if (s.pagination) pagination.value = { ...pagination.value, ...s.pagination };
    },
    { deep: true },
);

watch(
    () => props.selection,
    (s) => {
        if (s) rowSelection.value = { ...s };
    },
    { deep: true },
);

function emitState() {
    emit('update:state', { sorting: sorting.value, globalFilter: globalFilter.value, pagination: { ...pagination.value } });
}

function applyFilter(value: string) {
    if (value === globalFilter.value) return;
    globalFilter.value = value;
    pagination.value = { ...pagination.value, pageIndex: 0 };
    emitState();
}

const applyFilterDebounced = useDebounceFn(applyFilter, 300);

watch(search, (value) => {
    if (isServer.value) applyFilterDebounced(value);
    else applyFilter(value);
});

const table = useVueTable({
    get data() {
        return props.data;
    },
    get columns() {
        return allColumns.value;
    },
    get manualSorting() {
        return isServer.value;
    },
    get manualFiltering() {
        return isServer.value;
    },
    get manualPagination() {
        return isServer.value;
    },
    get pageCount() {
        return isServer.value ? pageCount(props.total ?? 0, pagination.value.pageSize) : undefined;
    },
    get enableRowSelection() {
        return !!props.selectable;
    },
    getRowId: props.rowKey ? (row) => props.rowKey!(row) : undefined,
    getRowCanExpand: (row) => hasExpand.value && (props.canExpand?.(row.original) ?? true),
    // Semua tipe kolom: naik → turun → tanpa urutan. Shift-klik = sortir beberapa kolom.
    sortDescFirst: false,
    enableMultiSort: true,
    autoResetPageIndex: false,
    autoResetExpanded: false,
    state: {
        get sorting() {
            return sorting.value;
        },
        get globalFilter() {
            return globalFilter.value;
        },
        get pagination() {
            return pagination.value;
        },
        get rowSelection() {
            return rowSelection.value;
        },
        get expanded() {
            return expanded.value;
        },
    },
    onSortingChange: (u) => {
        valueUpdater(u, sorting);
        pagination.value = { ...pagination.value, pageIndex: 0 };
        emitState();
    },
    onPaginationChange: (u) => {
        valueUpdater(u, pagination);
        expanded.value = {};
        emitState();
    },
    onRowSelectionChange: (u) => {
        valueUpdater(u, rowSelection);
        emit('update:selection', { ...rowSelection.value });
    },
    onExpandedChange: (u) => valueUpdater(u, expanded),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
});

function setPageSize(size: unknown) {
    pagination.value = { pageIndex: 0, pageSize: Number(size) };
    emitState();
}

const totalRows = computed(() => (isServer.value ? (props.total ?? props.data.length) : table.getFilteredRowModel().rows.length));
const rangeText = computed(() => pageRangeText({ ...pagination.value, total: totalRows.value }, text.value.of));
const pages = computed(() => Math.max(1, table.getPageCount()));
const skeletonRows = computed(() => Math.min(pagination.value.pageSize, 10));
const columnCount = computed(() => Math.max(1, table.getVisibleLeafColumns().length));
const multiSorted = computed(() => sorting.value.length > 1);

const selectedIds = computed(() => Object.keys(rowSelection.value).filter((id) => rowSelection.value[id]));
const selectedRows = computed(() => table.getSelectedRowModel().rows.map((r) => r.original));
const pageCheckState = computed<boolean | 'indeterminate'>(() =>
    table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? 'indeterminate' : false,
);
function clearSelection() {
    table.resetRowSelection(true);
}

const cellPadding = computed(() => (props.density === 'compact' ? 'py-1' : 'py-3'));

function ariaSort(header: Header<T, unknown>) {
    if (!header.column.getCanSort()) return undefined;
    const dir = header.column.getIsSorted();
    return dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none';
}

const INTERACTIVE = 'button, a, input, select, textarea, label, [role="checkbox"], [role="menuitem"], [data-no-row-click]';

function handleRowClick(event: MouseEvent, row: Row<T>) {
    if (!props.onRowClick) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest(INTERACTIVE)) return;
    props.onRowClick(row.original);
}

function handleRowKeydown(event: KeyboardEvent, row: Row<T>) {
    if (!props.onRowClick || event.key !== 'Enter' || event.target !== event.currentTarget) return;
    props.onRowClick(row.original);
}

defineExpose({ table, setPageSize, clearSelection });
</script>

<template>
    <div class="min-w-0 space-y-4" :aria-busy="loading || undefined">
        <div v-if="searchable || $slots.toolbar || selectedIds.length" class="flex flex-wrap items-center gap-2">
            <div v-if="searchable" class="relative w-full sm:max-w-xs">
                <Search class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                    v-model="search"
                    type="search"
                    class="pl-8"
                    :placeholder="searchPlaceholder ?? text.search"
                    :aria-label="searchPlaceholder ?? text.search"
                    data-testid="table-search"
                />
            </div>
            <slot name="toolbar" />
            <div v-if="selectable && selectedIds.length" class="flex flex-wrap items-center gap-2 sm:ml-auto" data-testid="table-bulk">
                <span class="text-sm font-medium tabular-nums" aria-live="polite">{{ selectedIds.length }} {{ text.selected }}</span>
                <slot name="bulk-actions" :rows="selectedRows" :ids="selectedIds" :count="selectedIds.length" :clear="clearSelection" />
                <Button variant="ghost" size="sm" data-testid="table-clear-selection" @click="clearSelection">{{ text.clearSelection }}</Button>
            </div>
        </div>

        <div class="min-w-0 overflow-hidden rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
                        <TableHead
                            v-for="header in headerGroup.headers"
                            :key="header.id"
                            :colspan="header.colSpan"
                            :aria-sort="ariaSort(header)"
                            :class="isSpecial(header.column.id) ? 'w-px' : undefined"
                        >
                            <Checkbox
                                v-if="header.column.id === SELECT"
                                :model-value="pageCheckState"
                                :aria-label="text.selectAll"
                                data-testid="select-all"
                                @update:model-value="(v) => table.toggleAllPageRowsSelected(v === true)"
                            >
                                <Minus v-if="pageCheckState === 'indeterminate'" class="size-3.5" aria-hidden="true" />
                                <Check v-else class="size-3.5" aria-hidden="true" />
                            </Checkbox>
                            <span v-else-if="header.column.id === EXPAND || header.column.id === ACTIONS" class="sr-only">
                                {{ header.column.id === ACTIONS ? text.rowActions : text.expand }}
                            </span>
                            <template v-else-if="!header.isPlaceholder">
                                <Button
                                    v-if="header.column.getCanSort()"
                                    variant="ghost"
                                    size="sm"
                                    class="-ml-3"
                                    :data-testid="`sort-${header.column.id}`"
                                    @click="header.column.getToggleSortingHandler()?.($event)"
                                >
                                    <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                                    <ArrowUp v-if="header.column.getIsSorted() === 'asc'" aria-hidden="true" />
                                    <ArrowDown v-else-if="header.column.getIsSorted() === 'desc'" aria-hidden="true" />
                                    <ArrowUpDown v-else class="opacity-50" aria-hidden="true" />
                                    <span
                                        v-if="multiSorted && header.column.getIsSorted()"
                                        class="text-xs text-muted-foreground tabular-nums"
                                        data-testid="sort-index"
                                    >
                                        {{ header.column.getSortIndex() + 1 }}
                                    </span>
                                </Button>
                                <FlexRender v-else :render="header.column.columnDef.header" :props="header.getContext()" />
                            </template>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <template v-if="loading">
                        <TableRow v-for="i in skeletonRows" :key="`skeleton-${i}`" data-testid="table-skeleton">
                            <TableCell v-for="c in columnCount" :key="c" :class="cellPadding">
                                <Skeleton class="h-4 w-full max-w-40" />
                            </TableCell>
                        </TableRow>
                    </template>
                    <template v-else-if="table.getRowModel().rows.length">
                        <template v-for="row in table.getRowModel().rows" :key="row.id">
                            <TableRow
                                data-testid="table-row"
                                :data-state="row.getIsSelected() ? 'selected' : undefined"
                                :tabindex="clickable ? 0 : undefined"
                                :class="clickable ? 'cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/50' : undefined"
                                @click="handleRowClick($event, row)"
                                @keydown="handleRowKeydown($event, row)"
                            >
                                <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id" :class="cellPadding">
                                    <Checkbox
                                        v-if="cell.column.id === SELECT"
                                        :model-value="row.getIsSelected()"
                                        :disabled="!row.getCanSelect()"
                                        :aria-label="text.selectRow"
                                        data-testid="select-row"
                                        @update:model-value="(v) => row.toggleSelected(v === true)"
                                    />
                                    <Button
                                        v-else-if="cell.column.id === EXPAND"
                                        v-show="row.getCanExpand()"
                                        variant="ghost"
                                        size="icon-sm"
                                        :aria-label="text.expand"
                                        :aria-expanded="row.getIsExpanded()"
                                        data-testid="row-expand"
                                        @click="row.toggleExpanded()"
                                    >
                                        <ChevronRight class="transition-transform" :class="{ 'rotate-90': row.getIsExpanded() }" aria-hidden="true" />
                                    </Button>
                                    <div v-else-if="cell.column.id === ACTIONS" class="flex justify-end">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger as-child>
                                                <Button variant="ghost" size="icon-sm" :aria-label="text.rowActions" data-testid="row-actions">
                                                    <Ellipsis aria-hidden="true" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <slot name="row-actions" :row="row.original" />
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <slot v-else :name="`cell-${cell.column.id}`" :row="row.original" :value="cell.getValue()">
                                        <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                                    </slot>
                                </TableCell>
                            </TableRow>
                            <TableRow v-if="row.getIsExpanded()" data-testid="row-detail">
                                <TableCell :colspan="columnCount" class="whitespace-normal">
                                    <div class="px-2 py-3">
                                        <slot name="expanded" :row="row.original" />
                                    </div>
                                </TableCell>
                            </TableRow>
                        </template>
                    </template>
                    <TableRow v-else>
                        <TableCell :colspan="columnCount" class="h-24 text-center text-muted-foreground" data-testid="table-empty">
                            <slot name="empty">{{ emptyText }}</slot>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <p class="tabular-nums" data-testid="table-range">{{ rangeText }}</p>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div class="flex items-center gap-2">
                    <span class="hidden sm:inline">{{ text.rowsPerPage }}</span>
                    <Select :model-value="pagination.pageSize" @update:model-value="setPageSize">
                        <SelectTrigger size="sm" :aria-label="text.rowsPerPage">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem v-for="size in pageSizes" :key="size" :value="size">{{ size }}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <p class="tabular-nums" data-testid="table-page">{{ text.page }} {{ pagination.pageIndex + 1 }} {{ text.of }} {{ pages }}</p>
                <div class="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="icon-sm"
                        class="hidden sm:inline-flex"
                        :aria-label="text.first"
                        :disabled="loading || !table.getCanPreviousPage()"
                        data-testid="page-first"
                        @click="table.firstPage()"
                    >
                        <ChevronsLeft aria-hidden="true" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        :aria-label="text.previous"
                        :disabled="loading || !table.getCanPreviousPage()"
                        data-testid="page-prev"
                        @click="table.previousPage()"
                    >
                        <ChevronLeft aria-hidden="true" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        :aria-label="text.next"
                        :disabled="loading || !table.getCanNextPage()"
                        data-testid="page-next"
                        @click="table.nextPage()"
                    >
                        <ChevronRight aria-hidden="true" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        class="hidden sm:inline-flex"
                        :aria-label="text.last"
                        :disabled="loading || !table.getCanNextPage()"
                        data-testid="page-last"
                        @click="table.lastPage()"
                    >
                        <ChevronsRight aria-hidden="true" />
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>
