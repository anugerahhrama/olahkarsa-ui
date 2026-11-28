import { pageCount, pageRangeText, valueUpdater } from '#admin/lib/table';
import { describe, expect, it } from 'vitest';
import { ref } from 'vue';

describe('lib/table', () => {
    it('valueUpdater menerima nilai atau fungsi', () => {
        const r = ref(1);
        valueUpdater(5, r);
        expect(r.value).toBe(5);
        valueUpdater((old: number) => old + 1, r);
        expect(r.value).toBe(6);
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
});
