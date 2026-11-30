// Tipe AdminDataTable — terpisah dari types.ts karena bergantung pada @tanstack/vue-table (peer opsional).
// Hanya diekspor lewat `@olahkarsa/ui/admin/table`.
import type { RowData } from '@tanstack/vue-table';
import type { Component } from 'vue';

/** Satu opsi filter faceted. `value` dibandingkan dengan nilai sel (`String(getValue())`). */
export interface AdminFilterOption {
    label: string;
    value: string;
    icon?: Component;
}

/** Filter faceted per kolom, dideklarasikan lewat `meta.filter`. */
export interface AdminColumnFilterMeta {
    /** Judul tombol filter (default: label kolom). */
    title?: string;
    /** Wajib di mode server. Mode client: kosong → diturunkan dari nilai unik kolom. */
    options?: AdminFilterOption[];
    /** Kotak cari di atas daftar opsi. Default: otomatis bila opsi > 15 (`FACET_SEARCH_THRESHOLD`). */
    searchable?: boolean;
    /**
     * Muat opsi dari server menurut kata kunci (mode async). Dipanggil saat popover dibuka (query `''`)
     * dan tiap kata kunci berubah (setelah `debounce`). Request lama dibatalkan lewat `signal`.
     * Di mode async kotak cari selalu tampil, jumlah per opsi tidak ditampilkan, dan `options`
     * hanya dipakai sebagai label awal untuk nilai yang sudah terpilih (mis. dari URL).
     */
    loadOptions?: (query: string, ctx: { signal: AbortSignal }) => Promise<AdminFilterOption[]>;
    /** Jeda (ms) setelah mengetik sebelum `loadOptions` dipanggil. Default 300 (`FACET_DEBOUNCE_MS`). */
    debounce?: number;
}

declare module '@tanstack/vue-table' {
    // Nama parameter generic harus sama persis dengan deklarasi table-core.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface ColumnMeta<TData extends RowData, TValue> {
        /** Nama kolom di menu Kolom, filter, dan header CSV. Default: `header` (kalau string), lalu `id`. */
        label?: string;
        /** Tampilkan filter faceted di toolbar untuk kolom ini. */
        filter?: AdminColumnFilterMeta;
        /** Nilai CSV kalau berbeda dari `getValue()` (mis. kolom yang hanya punya `cell`). */
        csv?: (row: TData) => string | number | boolean | null | undefined;
        /** `'end'` untuk kolom angka: header & sel rata kanan, digit `tabular-nums`. */
        align?: 'start' | 'end';
    }
}

/** Definisi kolom AdminDataTable (= `ColumnDef` TanStack Table). */
export type AdminColumnDef<T, V = unknown> = import('@tanstack/vue-table').ColumnDef<T, V>;

export type AdminSortingState = import('@tanstack/vue-table').SortingState;
/** `[{ id: 'status', value: ['draft', 'terbit'] }]` — filter faceted selalu berupa array nilai. */
export type AdminColumnFiltersState = import('@tanstack/vue-table').ColumnFiltersState;
/** `{ views: false }` = kolom `views` disembunyikan. */
export type AdminColumnVisibilityState = import('@tanstack/vue-table').VisibilityState;
/** `{ left: ['title'], right: [] }`. */
export type AdminColumnPinningState = import('@tanstack/vue-table').ColumnPinningState;
/** Lebar kolom dalam px, `{ title: 240 }`. */
export type AdminColumnSizingState = import('@tanstack/vue-table').ColumnSizingState;

export interface AdminTablePagination {
    /** Mulai dari 0. */
    pageIndex: number;
    pageSize: number;
}

/** State tabel yang dipancarkan `update:state` — di mode server, app memakainya untuk query. */
export interface AdminTableState {
    sorting: AdminSortingState;
    globalFilter: string;
    pagination: AdminTablePagination;
    columnFilters: AdminColumnFiltersState;
}

/**
 * Tampilan kolom (`v-model:view`) — dipisah dari `AdminTableState` supaya menyembunyikan/menggeser kolom
 * tidak memicu query ulang di mode server. App boleh menyimpannya (mis. localStorage) untuk preferensi user.
 */
export interface AdminTableView {
    columnVisibility: AdminColumnVisibilityState;
    columnPinning: AdminColumnPinningState;
    columnSizing: AdminColumnSizingState;
}

/** Kolom yang ikut ekspor CSV. */
export interface AdminExportColumn {
    id: string;
    label: string;
}

/** Payload `export` (mode server): state query + kolom tampil, untuk dipakai bersama `toCsv`. */
export interface AdminTableExport {
    state: AdminTableState;
    columns: AdminExportColumn[];
}

/** Teks UI AdminDataTable (default Bahasa Indonesia). */
export interface AdminTableLabels {
    search: string;
    rowsPerPage: string;
    previous: string;
    next: string;
    /** Penghubung teks rentang, mis. "1–10 dari 42". */
    of: string;
    first: string;
    last: string;
    /** Awalan teks posisi, mis. "Halaman 2 dari 4". */
    page: string;
    selectAll: string;
    selectRow: string;
    /** Akhiran jumlah pilihan, mis. "3 dipilih". */
    selected: string;
    clearSelection: string;
    expand: string;
    rowActions: string;
    columns: string;
    pinLeft: string;
    pinRight: string;
    resetFilters: string;
    clearFilter: string;
    /** Placeholder kotak cari filter faceted. */
    filterSearch: string;
    /** Teks saat pencarian opsi filter tidak menemukan apa pun. */
    noOptions: string;
    /** Filter faceted async: sedang memuat opsi. */
    loadingOptions: string;
    /** Filter faceted async: `loadOptions` gagal. */
    optionsError: string;
    /** Filter faceted async: muat ulang setelah gagal. */
    retry: string;
    exportCsv: string;
    resize: string;
}

/** Baris terpilih, kunci = id baris (`rowKey`), mis. `{ '12': true }`. */
export type AdminRowSelection = Record<string, boolean>;

export type AdminTableDensity = 'normal' | 'compact';
