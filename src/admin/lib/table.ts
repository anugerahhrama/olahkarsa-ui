import type { Updater } from '@tanstack/vue-table';
import type { Ref } from 'vue';

/** Terapkan updater TanStack (nilai atau fungsi) ke ref — pola data-table shadcn-vue. */
export function valueUpdater<T>(updaterOrValue: Updater<T>, ref: Ref<T>) {
    ref.value = typeof updaterOrValue === 'function' ? (updaterOrValue as (old: T) => T)(ref.value) : updaterOrValue;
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
