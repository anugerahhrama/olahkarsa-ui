import type { AdminFilterOption } from '#admin/table.types';
import type { Updater } from '@tanstack/vue-table';
import type { Ref } from 'vue';

/** Terapkan updater TanStack (nilai atau fungsi) ke ref — pola data-table shadcn-vue. */
export function valueUpdater<T>(updaterOrValue: Updater<T>, ref: Ref<T>) {
    ref.value = typeof updaterOrValue === 'function' ? (updaterOrValue as (old: T) => T)(ref.value) : updaterOrValue;
}

/** Filter faceted dengan opsi lebih dari ini otomatis mendapat kotak cari. */
export const FACET_SEARCH_THRESHOLD = 15;

/** Kotak cari filter faceted: `searchable` eksplisit menang, selain itu otomatis bila opsi > ambang. */
export function facetSearchable(meta: { searchable?: boolean } | undefined, optionCount: number): boolean {
    return meta?.searchable ?? optionCount > FACET_SEARCH_THRESHOLD;
}

/** Jeda default (ms) sebelum `meta.filter.loadOptions` dipanggil setelah mengetik. */
export const FACET_DEBOUNCE_MS = 300;

/**
 * Daftar opsi facet async: nilai terpilih lebih dulu (label dari `known`, kalau tidak ada pakai nilainya),
 * lalu hasil cari yang belum terpilih — supaya pilihan tetap terlihat walau tidak ada di hasil saat ini.
 */
export function mergeFacetOptions(selected: string[], known: Map<string, AdminFilterOption>, results: AdminFilterOption[]): AdminFilterOption[] {
    const picked = new Set(selected);
    const head = selected.map((value) => known.get(value) ?? { label: value, value });
    const seen = new Set<string>();
    const tail = results.filter((o) => {
        if (picked.has(o.value) || seen.has(o.value)) return false;
        seen.add(o.value);
        return true;
    });
    return [...head, ...tail];
}

/** Jumlah halaman; minimal 1 supaya "halaman 1 dari 1" tetap valid saat kosong. */
export function pageCount(total: number, pageSize: number): number {
    if (pageSize <= 0) return 1;
    return Math.max(1, Math.ceil(total / pageSize));
}

/** Teks rentang baris, mis. "11–20 dari 42"; kosong → "0 dari 0". */
export function pageRangeText({ pageIndex, pageSize, total }: { pageIndex: number; pageSize: number; total: number }, of = 'dari'): string {
    const fmt = (n: number) => n.toLocaleString('id-ID');
    if (total <= 0) return `0 ${of} 0`;
    const start = Math.min(total, pageIndex * pageSize + 1);
    const end = Math.min(total, (pageIndex + 1) * pageSize);
    return `${fmt(start)}–${fmt(end)} ${of} ${fmt(total)}`;
}

/** Nama kolom untuk UI & CSV: `meta.label` → `header` (kalau string) → `id`. */
export function columnLabel(column: { id: string; columnDef: { header?: unknown; meta?: { label?: string } } }): string {
    const { meta, header } = column.columnDef;
    if (meta?.label) return meta.label;
    if (typeof header === 'string' && header) return header;
    return column.id;
}

// Awalan yang dibaca Excel/Sheets sebagai formula (CSV injection).
const FORMULA_START = /^[=+\-@\t\r]/;

function csvCell(value: unknown, delimiter: string): string {
    if (value === null || value === undefined) return '';
    let text = value instanceof Date ? value.toISOString() : String(value);
    if (FORMULA_START.test(text) && !(typeof value === 'number')) text = `'${text}`;
    if (text.includes('"') || text.includes(delimiter) || /[\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
    return text;
}

/** CSV RFC 4180 (pemisah baris `\r\n`). Sel yang diawali `= + - @` diberi awalan `'` supaya tidak dieksekusi sebagai formula. */
export function toCsv(headers: string[], rows: unknown[][], { delimiter = ',' }: { delimiter?: string } = {}): string {
    return [headers, ...rows].map((row) => row.map((v) => csvCell(v, delimiter)).join(delimiter)).join('\r\n');
}

/** Unduh CSV di browser (BOM UTF-8 supaya Excel membaca huruf non-ASCII dengan benar). */
export function downloadCsv(filename: string, csv: string): void {
    const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
