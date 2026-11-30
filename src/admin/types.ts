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
    /** Arti angka badge untuk pembaca layar, mis. "belum dibaca" → "Kontak masuk, 4 belum dibaca". */
    badgeLabel?: string;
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

/** `destructive` (default) untuk hapus/arsip; `default` untuk konfirmasi biasa. */
export type AdminConfirmTone = 'destructive' | 'default';

export interface AdminConfirmOptions {
    title: string;
    description?: string;
    /** Default `'Hapus'`. */
    confirmText?: string;
    /** Default `'Batal'`. */
    cancelText?: string;
    tone?: AdminConfirmTone;
    /**
     * Dijalankan saat tombol konfirmasi diklik. Kalau mengembalikan Promise, tombol masuk status
     * loading dan dialog baru tertutup setelah selesai; kalau reject, dialog tetap terbuka.
     */
    action?: () => unknown;
}
