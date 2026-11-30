<script setup lang="ts" generic="T">
import AdminTableFacetFilter from '#admin/components/AdminTableFacetFilter.vue';
import { columnLabel, downloadCsv, pageCount, pageRangeText, toCsv, valueUpdater } from '#admin/lib/table';
import type {
    AdminColumnDef,
    AdminColumnFiltersState,
    AdminColumnPinningState,
    AdminColumnSizingState,
    AdminColumnVisibilityState,
    AdminExportColumn,
    AdminRowSelection,
    AdminSortingState,
    AdminTableDensity,
    AdminTableExport,
    AdminTableLabels,
    AdminTablePagination,
    AdminTableState,
    AdminTableView,
} from '#admin/table.types';
import { Button } from '#admin/ui/button';
import { Checkbox } from '#admin/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '#admin/ui/dropdown-menu';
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
    Columns3,
    Download,
    Ellipsis,
    Minus,
    Pin,
    Search,
    X,
} from '@lucide/vue';
import type { Column, ColumnSizingInfoState, ExpandedState, FilterFn, Header, Row } from '@tanstack/vue-table';
import {
    FlexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useVueTable,
} from '@tanstack/vue-table';
import { useDebounceFn } from '@vueuse/core';
import { computed, ref, useSlots, watch, type CSSProperties } from 'vue';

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
        /** Nama baris untuk pembaca layar (mis. judul): "Pilih {nama}", "Aksi {nama}", dan nama baris yang bisa diklik. */
        rowLabel?: (row: T) => string;
        /** Tampilkan kolom checkbox; pakai bersama `v-model:selection`. */
        selectable?: boolean;
        selection?: AdminRowSelection;
        /** Baris mana yang bisa dibuka (butuh slot `#expanded`). Default semua. */
        canExpand?: (row: T) => boolean;
        density?: AdminTableDensity;
        /** Diisi lewat `@row-click`: baris jadi bisa diklik & dibuka dengan Enter. */
        onRowClick?: (row: T) => void;
        /** Tampilan kolom (visibilitas, pin, lebar); pakai `v-model:view` untuk menyimpannya. */
        view?: Partial<AdminTableView>;
        /** Tombol "Kolom" di toolbar: tampil/sembunyi & sematkan kolom. */
        columnToggle?: boolean;
        /** Lebar kolom bisa digeser dari tepi header. */
        resizable?: boolean;
        /** Header menempel saat tabel digulir; pakai bersama `maxHeight` (hanya berlaku di layar `lg`+). */
        stickyHeader?: boolean;
        /**
         * Tinggi maksimum area tabel (mis. `'32rem'`), selebihnya digulir — hanya di layar `lg`+ dan tidak
         * pernah melebihi tinggi viewport. Di bawah `lg` tabel ikut gulir halaman (tanpa gulir bersarang).
         */
        maxHeight?: string;
        /** Tombol "CSV". Client: unduh semua baris terfilter. Server: pancarkan `export`. */
        exportable?: boolean;
        csvFilename?: string;
        csvDelimiter?: string;
    }>(),
    {
        mode: 'client',
        pageSizes: () => [10, 25, 50],
        searchable: true,
        emptyText: 'Tidak ada data.',
        density: 'normal',
        columnToggle: true,
        csvFilename: 'data.csv',
        csvDelimiter: ',',
    },
);

const emit = defineEmits<{
    'update:state': [state: AdminTableState];
    'update:selection': [selection: AdminRowSelection];
    'update:view': [view: AdminTableView];
    /** Mode server: app mengambil semua baris sesuai `state` lalu memakai `toCsv`/`downloadCsv`. */
    export: [payload: AdminTableExport];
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
    columns: 'Kolom',
    pinLeft: 'Sematkan kiri',
    pinRight: 'Sematkan kanan',
    resetFilters: 'Reset',
    clearFilter: 'Hapus filter',
    filterSearch: 'Cari opsi…',
    noOptions: 'Tidak ada opsi.',
    loadingOptions: 'Memuat…',
    optionsError: 'Gagal memuat opsi.',
    retry: 'Coba lagi',
    exportCsv: 'CSV',
    resize: 'Ubah lebar kolom',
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

// Filter faceted: nilai filter = array string; cocok kalau nilai sel (atau salah satu isinya, bila array) ada di sana.
const facetFilter: FilterFn<T> = (row, id, value: string[]) => {
    const cell = row.getValue(id);
    const values = Array.isArray(cell) ? cell : [cell];
    return values.some((v) => value.includes(String(v)));
};
facetFilter.autoRemove = (value: unknown) => !Array.isArray(value) || value.length === 0;

function withFacetFilter(columns: AdminColumnDef<T, any>[]): AdminColumnDef<T, any>[] {
    return columns.map((col) => {
        const children = (col as { columns?: AdminColumnDef<T, any>[] }).columns;
        if (children) return { ...col, columns: withFacetFilter(children) } as AdminColumnDef<T, any>;
        return col.meta?.filter && !col.filterFn ? { ...col, filterFn: facetFilter } : col;
    });
}

const allColumns = computed<AdminColumnDef<T, any>[]>(() => {
    const fixed = { enableSorting: false, enableGlobalFilter: false, enableHiding: false, enablePinning: false, enableResizing: false } as const;
    return [
        ...(props.selectable ? [{ id: SELECT, size: 40, ...fixed }] : []),
        ...(hasExpand.value ? [{ id: EXPAND, size: 48, ...fixed }] : []),
        ...withFacetFilter(props.columns),
        ...(hasRowActions.value ? [{ id: ACTIONS, size: 56, ...fixed }] : []),
    ];
});

const sorting = ref<AdminSortingState>(props.state?.sorting ?? []);
const globalFilter = ref(props.state?.globalFilter ?? '');
const search = ref(globalFilter.value);
const pagination = ref<AdminTablePagination>({ pageIndex: 0, pageSize: props.pageSizes[0] ?? 10, ...props.state?.pagination });
const columnFilters = ref<AdminColumnFiltersState>(props.state?.columnFilters ?? []);
const rowSelection = ref<AdminRowSelection>({ ...props.selection });
const expanded = ref<ExpandedState>({});

const columnVisibility = ref<AdminColumnVisibilityState>({ ...props.view?.columnVisibility });
const columnPinning = ref<AdminColumnPinningState>({ left: [], right: [], ...props.view?.columnPinning });
const columnSizing = ref<AdminColumnSizingState>({ ...props.view?.columnSizing });
const columnSizingInfo = ref<ColumnSizingInfoState>({
    startOffset: null,
    startSize: null,
    deltaOffset: null,
    deltaPercentage: null,
    isResizingColumn: false,
    columnSizingStart: [],
});

// Kolom khusus ikut tersemat begitu ada pin, supaya checkbox/chevron tetap di kiri dan ⋯ di kanan.
const effectivePinning = computed<AdminColumnPinningState>(() => {
    const left = (columnPinning.value.left ?? []).filter((id) => !isSpecial(id));
    const right = (columnPinning.value.right ?? []).filter((id) => !isSpecial(id));
    if (!left.length && !right.length) return { left: [], right: [] };
    const lead = [...(props.selectable ? [SELECT] : []), ...(hasExpand.value ? [EXPAND] : [])];
    return { left: left.length ? [...lead, ...left] : [], right: [...right, ...(hasRowActions.value ? [ACTIONS] : [])] };
});
const hasPinned = computed(() => !!(effectivePinning.value.left?.length || effectivePinning.value.right?.length));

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
        if (s.columnFilters) columnFilters.value = s.columnFilters;
    },
    { deep: true },
);

watch(
    () => props.view,
    (v) => {
        if (!v) return;
        if (v.columnVisibility) columnVisibility.value = { ...v.columnVisibility };
        if (v.columnPinning) columnPinning.value = { left: [], right: [], ...v.columnPinning };
        if (v.columnSizing) columnSizing.value = { ...v.columnSizing };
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

function currentState(): AdminTableState {
    return {
        sorting: sorting.value,
        globalFilter: globalFilter.value,
        pagination: { ...pagination.value },
        columnFilters: columnFilters.value,
    };
}

function emitState() {
    emit('update:state', currentState());
}

function emitView() {
    emit('update:view', {
        columnVisibility: { ...columnVisibility.value },
        columnPinning: { left: [...(columnPinning.value.left ?? [])], right: [...(columnPinning.value.right ?? [])] },
        columnSizing: { ...columnSizing.value },
    });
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
    get enableColumnResizing() {
        return !!props.resizable;
    },
    columnResizeMode: 'onChange',
    state: {
        get columnFilters() {
            return columnFilters.value;
        },
        get columnVisibility() {
            return columnVisibility.value;
        },
        get columnPinning() {
            return effectivePinning.value;
        },
        get columnSizing() {
            return columnSizing.value;
        },
        get columnSizingInfo() {
            return columnSizingInfo.value;
        },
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
    onColumnFiltersChange: (u) => {
        valueUpdater(u, columnFilters);
        pagination.value = { ...pagination.value, pageIndex: 0 };
        expanded.value = {};
        emitState();
    },
    onColumnVisibilityChange: (u) => {
        valueUpdater(u, columnVisibility);
        emitView();
    },
    onColumnPinningChange: (u) => {
        const next = typeof u === 'function' ? u(effectivePinning.value) : u;
        columnPinning.value = {
            left: (next.left ?? []).filter((id) => !isSpecial(id)),
            right: (next.right ?? []).filter((id) => !isSpecial(id)),
        };
        emitView();
    },
    onColumnSizingChange: (u) => {
        valueUpdater(u, columnSizing);
        // Saat digeser, lebar berubah tiap gerakan; view dipancarkan sekali ketika geser selesai.
        if (!columnSizingInfo.value.isResizingColumn) emitView();
    },
    onColumnSizingInfoChange: (u) => {
        const wasResizing = columnSizingInfo.value.isResizingColumn;
        valueUpdater(u, columnSizingInfo);
        if (wasResizing && !columnSizingInfo.value.isResizingColumn) emitView();
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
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

// ---- Toolbar: filter faceted, menu kolom, CSV ----
const dataColumns = computed(() => table.getAllLeafColumns().filter((c) => !isSpecial(c.id)));
const facetColumns = computed(() => dataColumns.value.filter((c) => c.columnDef.meta?.filter && c.getCanFilter()));
const hideableColumns = computed(() => dataColumns.value.filter((c) => c.getCanHide()));
const pinnableColumns = computed(() => dataColumns.value.filter((c) => c.getCanPin() && c.getIsVisible()));
const visibleDataCount = computed(() => dataColumns.value.filter((c) => c.getIsVisible()).length);
const hasColumnFilters = computed(() => columnFilters.value.length > 0);
const showToolbar = computed(
    () =>
        props.searchable ||
        !!slots.toolbar ||
        selectedIds.value.length > 0 ||
        facetColumns.value.length > 0 ||
        (props.columnToggle && hideableColumns.value.length > 0) ||
        props.exportable,
);

function resetColumnFilters() {
    table.resetColumnFilters(true);
}

function togglePin(column: Column<T, unknown>, side: 'left' | 'right', on: boolean) {
    column.pin(on ? side : false);
}

function exportColumns(): Column<T, unknown>[] {
    return table.getVisibleLeafColumns().filter((c) => !isSpecial(c.id) && (c.accessorFn || c.columnDef.meta?.csv));
}

function exportCsv() {
    const cols = exportColumns();
    const columns: AdminExportColumn[] = cols.map((c) => ({ id: c.id, label: columnLabel(c) }));
    if (isServer.value) {
        emit('export', { state: currentState(), columns });
        return;
    }
    // Semua baris terfilter & terurut, bukan hanya halaman yang tampil.
    const rows = table.getPrePaginationRowModel().rows.map((row) =>
        cols.map((c) => (c.columnDef.meta?.csv ? c.columnDef.meta.csv(row.original) : row.getValue(c.id))),
    );
    downloadCsv(props.csvFilename, toCsv(columns.map((c) => c.label), rows, { delimiter: props.csvDelimiter }));
}

/** "Aksi" → "Aksi: Judul baris" bila `rowLabel` diisi, supaya kontrol per baris bisa dibedakan. */
function labelFor(base: string, row: T) {
    const name = props.rowLabel?.(row);
    return name ? `${base}: ${name}` : base;
}

// ---- Lebar, pin, header menempel ----
const fixedLayout = computed(() => !!props.resizable);
/** Lebar minimum kolom tanpa `size` yang belum digeser; kolom seperti ini berbagi sisa lebar tabel. */
const AUTO_COLUMN_MIN = 100;

/** Id kolom yang `size`-nya ditulis di definisi (TanStack mengisi default 150 ke semua `columnDef`). */
const sizedColumnIds = computed(() => {
    const ids = new Set<string>();
    const walk = (defs: AdminColumnDef<T, any>[]) =>
        defs.forEach((def) => {
            const d = def as { id?: string; accessorKey?: string; size?: number; columns?: AdminColumnDef<T, any>[] };
            if (d.columns) walk(d.columns);
            else if (d.size !== undefined) ids.add(d.id ?? String(d.accessorKey).replaceAll('.', '_'));
        });
    walk(allColumns.value);
    return ids;
});

/** Kolom ber-`size` (atau sudah digeser) punya lebar pasti; sisanya mengisi ruang tersisa. */
function hasFixedWidth(column: Column<T, unknown>) {
    return sizedColumnIds.value.has(column.id) || column.id in columnSizing.value;
}

const tableStyle = computed<CSSProperties | undefined>(() => {
    if (!fixedLayout.value) return undefined;
    const min = table.getVisibleLeafColumns().reduce((sum, c) => sum + (hasFixedWidth(c) ? c.getSize() : AUTO_COLUMN_MIN), 0);
    return { width: '100%', minWidth: `${min}px` };
});

/** Kunci lebar tampilan kolom auto sebelum digeser, supaya pegangan tidak melompat ke lebar default. */
function startResize(header: Header<T, unknown>, event: MouseEvent | TouchEvent) {
    const id = header.column.id;
    if (!hasFixedWidth(header.column)) {
        const th = (event.currentTarget as HTMLElement).closest('th');
        if (th) columnSizing.value = { ...columnSizing.value, [id]: Math.round(th.getBoundingClientRect().width) };
    }
    header.getResizeHandler()(event);
}

const EDGE_LEFT = 'inset -1px 0 0 var(--border)';
const EDGE_RIGHT = 'inset 1px 0 0 var(--border)';
const EDGE_BOTTOM = 'inset 0 -1px 0 var(--border)';

function columnStyle(column: Column<T, unknown>, isHeader = false): CSSProperties | undefined {
    const pinned = column.getIsPinned();
    const style: CSSProperties = {};
    const shadows: string[] = [];
    // Kolom tersemat butuh lebar pasti supaya offset sticky kolom berikutnya tepat.
    if ((fixedLayout.value && hasFixedWidth(column)) || pinned) {
        const w = `${column.getSize()}px`;
        style.width = w;
        if (pinned) {
            style.minWidth = w;
            style.maxWidth = w;
        }
    }
    if (pinned === 'left') {
        style.left = `${column.getStart('left')}px`;
        if (column.getIsLastColumn('left')) shadows.push(EDGE_LEFT);
    } else if (pinned === 'right') {
        style.right = `${column.getAfter('right')}px`;
        if (column.getIsFirstColumn('right')) shadows.push(EDGE_RIGHT);
    }
    if (isHeader && props.stickyHeader) shadows.push(EDGE_BOTTOM);
    if (shadows.length) style.boxShadow = shadows.join(', ');
    return Object.keys(style).length ? style : undefined;
}

function headClass(header: Header<T, unknown>) {
    const pinned = !!header.column.getIsPinned();
    const sticky = props.stickyHeader || pinned;
    // `sticky` & `relative` sama-sama kelas position (tailwind-merge menyisakan yang terakhir); sticky sudah
    // menjadi containing block untuk pegangan resize, jadi `relative` hanya untuk header yang tidak sticky.
    return [
        isSpecial(header.column.id) && !fixedLayout.value && !pinned ? 'w-px' : undefined,
        sticky ? 'sticky bg-background' : props.resizable ? 'relative' : undefined,
        props.stickyHeader ? 'top-0' : undefined,
        props.stickyHeader && pinned ? 'z-20' : sticky ? 'z-10' : undefined,
        props.resizable ? 'overflow-hidden text-ellipsis' : undefined,
        header.column.columnDef.meta?.align === 'end' ? 'text-right' : undefined,
    ];
}

function cellClass(column: Column<T, unknown>) {
    const pinned = !!column.getIsPinned();
    return [
        cellPadding.value,
        pinned ? 'sticky z-[1] bg-background in-data-[state=selected]:bg-muted' : undefined,
        fixedLayout.value ? 'overflow-hidden text-ellipsis' : undefined,
        column.columnDef.meta?.align === 'end' ? 'text-right tabular-nums' : undefined,
    ];
}

// Batas tinggi lewat CSS var di wrapper; kelas `lg:` di template memasangnya ke kontainer gulir primitif Table.
const scrollFrameStyle = computed<CSSProperties | undefined>(() =>
    props.maxHeight ? ({ '--admin-table-max-h': props.maxHeight } as CSSProperties) : undefined,
);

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

defineExpose({ table, setPageSize, clearSelection, resetColumnFilters, exportCsv });
</script>

<template>
    <div class="min-w-0 space-y-4" :aria-busy="loading || undefined">
        <div v-if="showToolbar" class="flex flex-wrap items-center gap-2">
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
            <AdminTableFacetFilter
                v-for="column in facetColumns"
                :key="column.id"
                :column="column"
                :show-counts="!isServer"
                :clear-text="text.clearFilter"
                :selected-text="text.selected"
                :search-text="text.filterSearch"
                :empty-text="text.noOptions"
                :loading-text="text.loadingOptions"
                :error-text="text.optionsError"
                :retry-text="text.retry"
            />
            <Button v-if="hasColumnFilters" variant="ghost" size="sm" data-testid="table-reset-filters" @click="resetColumnFilters">
                {{ text.resetFilters }}
                <X aria-hidden="true" />
            </Button>
            <slot name="toolbar" />
            <div class="flex flex-wrap items-center gap-2 sm:ml-auto">
                <div v-if="selectable && selectedIds.length" class="flex flex-wrap items-center gap-2" data-testid="table-bulk">
                    <span class="text-sm font-medium tabular-nums" aria-live="polite">{{ selectedIds.length }} {{ text.selected }}</span>
                    <slot name="bulk-actions" :rows="selectedRows" :ids="selectedIds" :count="selectedIds.length" :clear="clearSelection" />
                    <Button variant="ghost" size="sm" data-testid="table-clear-selection" @click="clearSelection">{{ text.clearSelection }}</Button>
                </div>
                <DropdownMenu v-if="columnToggle && hideableColumns.length">
                    <DropdownMenuTrigger as-child>
                        <Button variant="outline" size="sm" data-testid="table-columns">
                            <Columns3 aria-hidden="true" />
                            {{ text.columns }}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" class="min-w-44">
                        <DropdownMenuLabel>{{ text.columns }}</DropdownMenuLabel>
                        <DropdownMenuCheckboxItem
                            v-for="column in hideableColumns"
                            :key="column.id"
                            :model-value="column.getIsVisible()"
                            :disabled="column.getIsVisible() && visibleDataCount <= 1"
                            :data-testid="`column-toggle-${column.id}`"
                            @select.prevent
                            @update:model-value="(v) => column.toggleVisibility(v === true)"
                        >
                            {{ columnLabel(column) }}
                        </DropdownMenuCheckboxItem>
                        <template v-if="pinnableColumns.length">
                            <DropdownMenuSeparator />
                            <DropdownMenuSub v-for="side in ['left', 'right'] as const" :key="side">
                                <DropdownMenuSubTrigger :data-testid="`pin-menu-${side}`">
                                    <Pin class="text-muted-foreground" :class="side === 'right' ? '-scale-x-100' : undefined" aria-hidden="true" />
                                    {{ side === 'left' ? text.pinLeft : text.pinRight }}
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent class="min-w-40">
                                    <DropdownMenuCheckboxItem
                                        v-for="column in pinnableColumns"
                                        :key="column.id"
                                        :model-value="column.getIsPinned() === side"
                                        :data-testid="`pin-${side}-${column.id}`"
                                        @select.prevent
                                        @update:model-value="(v) => togglePin(column, side, v === true)"
                                    >
                                        {{ columnLabel(column) }}
                                    </DropdownMenuCheckboxItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                        </template>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Button v-if="exportable" variant="outline" size="sm" :disabled="loading" data-testid="table-export" @click="exportCsv">
                    <Download aria-hidden="true" />
                    {{ text.exportCsv }}
                </Button>
            </div>
        </div>

        <!-- Gulir vertikal di dalam tabel hanya di `lg`+ dan dibatasi tinggi viewport (topbar + toolbar), supaya
             di mobile/tablet tidak ada area gulir bersarang yang menjebak sentuhan. -->
        <div
            class="min-w-0 overflow-hidden rounded-lg border"
            :class="maxHeight ? 'lg:[&>[data-slot=table-container]]:max-h-[min(var(--admin-table-max-h),calc(100dvh-10rem))]' : undefined"
            :style="scrollFrameStyle"
            data-testid="table-frame"
        >
            <!-- data-testid jatuh ke kontainer gulir primitif Table. -->
            <Table :class="fixedLayout ? 'table-fixed' : undefined" :table-style="tableStyle" data-testid="table-scroll">
                <TableHeader>
                    <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
                        <TableHead
                            v-for="header in headerGroup.headers"
                            :key="header.id"
                            :colspan="header.colSpan"
                            :aria-sort="ariaSort(header)"
                            :class="headClass(header)"
                            :style="columnStyle(header.column, true)"
                            :data-pinned="header.column.getIsPinned() || undefined"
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
                                    :class="header.column.columnDef.meta?.align === 'end' ? '-mr-3' : '-ml-3'"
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
                            <div
                                v-if="header.column.getCanResize() && !header.isPlaceholder"
                                role="separator"
                                aria-orientation="vertical"
                                :aria-label="`${text.resize} ${columnLabel(header.column)}`"
                                :aria-valuenow="header.getSize()"
                                class="absolute inset-y-0 right-0 w-1.5 cursor-col-resize touch-none select-none hover:bg-border"
                                :class="header.column.getIsResizing() ? 'bg-primary' : undefined"
                                :data-testid="`resize-${header.column.id}`"
                                @mousedown="startResize(header, $event)"
                                @touchstart="startResize(header, $event)"
                                @dblclick="header.column.resetSize()"
                                @click.stop
                            />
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
                                :aria-label="clickable && rowLabel ? rowLabel(row.original) : undefined"
                                :class="clickable ? 'cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/70' : undefined"
                                @click="handleRowClick($event, row)"
                                @keydown="handleRowKeydown($event, row)"
                            >
                                <TableCell
                                    v-for="cell in row.getVisibleCells()"
                                    :key="cell.id"
                                    :class="cellClass(cell.column)"
                                    :style="columnStyle(cell.column)"
                                    :data-pinned="cell.column.getIsPinned() || undefined"
                                >
                                    <Checkbox
                                        v-if="cell.column.id === SELECT"
                                        :model-value="row.getIsSelected()"
                                        :disabled="!row.getCanSelect()"
                                        :aria-label="labelFor(text.selectRow, row.original)"
                                        data-testid="select-row"
                                        @update:model-value="(v) => row.toggleSelected(v === true)"
                                    />
                                    <Button
                                        v-else-if="cell.column.id === EXPAND"
                                        v-show="row.getCanExpand()"
                                        variant="ghost"
                                        size="icon-sm"
                                        :aria-label="labelFor(text.expand, row.original)"
                                        :aria-expanded="row.getIsExpanded()"
                                        data-testid="row-expand"
                                        @click="row.toggleExpanded()"
                                    >
                                        <ChevronRight class="transition-transform" :class="{ 'rotate-90': row.getIsExpanded() }" aria-hidden="true" />
                                    </Button>
                                    <div v-else-if="cell.column.id === ACTIONS" class="flex justify-end">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger as-child>
                                                <Button variant="ghost" size="icon-sm" :aria-label="labelFor(text.rowActions, row.original)" data-testid="row-actions">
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
