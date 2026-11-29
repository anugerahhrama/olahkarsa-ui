import { columnLabel, downloadCsv, FACET_DEBOUNCE_MS, FACET_SEARCH_THRESHOLD, facetSearchable, mergeFacetOptions, pageCount, pageRangeText, toCsv, valueUpdater } from '#admin/lib/table';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

describe('lib/table', () => {
    it('valueUpdater menerima nilai atau fungsi', () => {
        const r = ref(1);
        valueUpdater(5, r);
        expect(r.value).toBe(5);
        valueUpdater((old: number) => old + 1, r);
        expect(r.value).toBe(6);
    });

    it('facetSearchable: otomatis bila opsi > 15, searchable eksplisit menang', () => {
        expect(FACET_SEARCH_THRESHOLD).toBe(15);
        expect(facetSearchable(undefined, 15)).toBe(false);
        expect(facetSearchable({}, 16)).toBe(true);
        expect(facetSearchable({ searchable: false }, 40)).toBe(false);
        expect(facetSearchable({ searchable: true }, 2)).toBe(true);
    });

    it('mergeFacetOptions: terpilih dulu (label dari cache, fallback nilai), lalu hasil tanpa duplikat', () => {
        expect(FACET_DEBOUNCE_MS).toBe(300);
        const known = new Map([['a', { label: 'Ani', value: 'a' }]]);
        const results = [
            { label: 'Budi', value: 'b' },
            { label: 'Ani', value: 'a' },
            { label: 'Budi lagi', value: 'b' },
        ];
        expect(mergeFacetOptions(['a', 'x'], known, results)).toEqual([
            { label: 'Ani', value: 'a' },
            { label: 'x', value: 'x' },
            { label: 'Budi', value: 'b' },
        ]);
        expect(mergeFacetOptions([], known, [])).toEqual([]);
    });

    it('pageCount minimal 1', () => {
        expect(pageCount(0, 10)).toBe(1);
        expect(pageCount(42, 10)).toBe(5);
        expect(pageCount(40, 10)).toBe(4);
    });

    it('pageRangeText', () => {
        expect(pageRangeText({ pageIndex: 0, pageSize: 10, total: 42 })).toBe('1–10 dari 42');
        expect(pageRangeText({ pageIndex: 4, pageSize: 10, total: 42 })).toBe('41–42 dari 42');
        expect(pageRangeText({ pageIndex: 0, pageSize: 10, total: 0 })).toBe('0 dari 0');
        expect(pageRangeText({ pageIndex: 0, pageSize: 10, total: 1500 }, 'of')).toBe('1–10 of 1.500');
    });

    it('columnLabel: meta.label → header string → id', () => {
        expect(columnLabel({ id: 'a', columnDef: { header: 'Judul', meta: { label: 'Nama' } } })).toBe('Nama');
        expect(columnLabel({ id: 'a', columnDef: { header: 'Judul' } })).toBe('Judul');
        expect(columnLabel({ id: 'a', columnDef: { header: () => 'x' } })).toBe('a');
    });
});

describe('toCsv', () => {
    it('escape kutip, pemisah, baris baru; null → kosong', () => {
        const csv = toCsv(['Judul', 'Catatan'], [
            ['Halo, dunia', 'kata "kutip"'],
            ['baris\nbaru', null],
            [42, undefined],
        ]);
        expect(csv).toBe('Judul,Catatan\r\n"Halo, dunia","kata ""kutip"""\r\n"baris\nbaru",\r\n42,');
    });

    it('mencegah formula injection, angka negatif tetap angka', () => {
        expect(toCsv(['a'], [['=SUM(A1)'], ['+1'], ['@cmd'], [-5]])).toBe("a\r\n'=SUM(A1)\r\n'+1\r\n'@cmd\r\n-5");
    });

    it('delimiter kustom', () => {
        expect(toCsv(['a', 'b'], [['1;2', 3]], { delimiter: ';' })).toBe('a;b\r\n"1;2";3');
    });
});

describe('downloadCsv', () => {
    afterEach(() => vi.restoreAllMocks());

    it('membuat tautan unduhan .csv lalu membersihkannya', () => {
        const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
        const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
        downloadCsv('posts', 'a,b');
        expect(create).toHaveBeenCalledOnce();
        expect(click).toHaveBeenCalledOnce();
        expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('posts.csv');
        expect(revoke).toHaveBeenCalledWith('blob:x');
        expect(document.querySelector('a[download]')).toBeNull();
    });
});
