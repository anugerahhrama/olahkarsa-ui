import { sparklinePaths } from '#admin/lib/sparkline';
import { describe, expect, it } from 'vitest';

describe('sparklinePaths', () => {
    it('kosong → path kosong', () => {
        expect(sparklinePaths([], 100, 40)).toEqual({ line: '', area: '' });
    });

    it('mulai di x=0, berakhir di x=width, nilai max di atas dan min di bawah', () => {
        const { line, area } = sparklinePaths([0, 10, 5], 100, 40, 2);
        expect(line.startsWith('M0,38')).toBe(true); // min → y = height - padding
        expect(line).toContain('50,2'); // max → y = padding
        expect(line.endsWith('100,20')).toBe(true);
        expect(area.endsWith('L100,40 L0,40 Z')).toBe(true);
    });

    it('top memberi ruang di atas garis', () => {
        expect(sparklinePaths([0, 10], 100, 40, 2, 16).line).toContain('100,16');
    });

    it('deret datar / satu nilai tidak menghasilkan NaN', () => {
        expect(sparklinePaths([5, 5, 5], 100, 40).line).not.toContain('NaN');
        expect(sparklinePaths([7], 100, 40).line).not.toContain('NaN');
    });
});
