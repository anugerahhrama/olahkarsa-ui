import type { Component } from 'vue';

/** Komponen ikon (mis. dari `@lucide/vue`). */
export type AdminIcon = Component;

export interface AdminNavItem {
    title: string;
    href: string;
    icon?: AdminIcon;
    /** Ditentukan app (paket tidak tahu router). */
    active?: boolean;
    badge?: string | number;
}

export interface AdminNavGroup {
    /** Kosongkan untuk grup tanpa label. */
    label?: string;
    items: AdminNavItem[];
    /** Grup berlabel bisa dilipat (default true). */
    collapsible?: boolean;
    /** Status awal grup yang bisa dilipat (default terbuka). */
    defaultOpen?: boolean;
}

export interface AdminBreadcrumb {
    title: string;
    /** Item terakhir biasanya tanpa href (halaman aktif). */
    href?: string;
}

export interface AdminUser {
    name: string;
    email?: string;
    /** Ditampilkan di bawah nama (mis. "Admin"); jatuh ke email bila kosong. */
    role?: string;
    avatar?: string;
}

/** Komponen link yang dipakai semua tautan admin: `'a'` (default) atau mis. `Link` dari Inertia. */
export type AdminLinkComponent = string | Component;

/** Warna aksen kartu/ikon, dipetakan ke token status di tokens.css. */
export type AdminTone = 'primary' | 'success' | 'warning' | 'error' | 'info';

/** Indeks warna chart, dipetakan ke token `--chart-1…5` di tokens.css. */
export type AdminChartColor = 1 | 2 | 3 | 4 | 5;

/** Formatter angka untuk nilai chart (mis. rupiah, persen). */
export type AdminValueFormat = (value: number) => string;

/** Satu deret (satu tab) di kartu Overview. Panjang `data` sama dengan `labels`. */
export interface AdminChartSeries {
    key: string;
    label: string;
    data: number[];
    format?: AdminValueFormat;
    color?: AdminChartColor;
}

export interface AdminDonutSlice {
    label: string;
    value: number;
    /** Default urut `--chart-1…5` sesuai posisi. */
    color?: AdminChartColor;
}

export interface AdminGoal {
    label: string;
    value: number;
    target: number;
    format?: AdminValueFormat;
}

/** Definisi kolom AdminDataTable (= `ColumnDef` TanStack Table). */
export type AdminColumnDef<T, V = unknown> = import('@tanstack/vue-table').ColumnDef<T, V>;

export type AdminSortingState = import('@tanstack/vue-table').SortingState;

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
}

/** Baris terpilih, kunci = id baris (`rowKey`), mis. `{ '12': true }`. */
export type AdminRowSelection = Record<string, boolean>;

export type AdminTableDensity = 'normal' | 'compact';
