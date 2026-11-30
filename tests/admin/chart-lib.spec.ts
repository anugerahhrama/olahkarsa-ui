import { achievementPercent, chartColor, chartColorAt, chartDotClasses, donutPercents, progressPercent } from '#admin/lib/chart';
import { describe, expect, it } from 'vitest';

describe('lib/chart', () => {
    it('donutPercents membulatkan 1 desimal terhadap total', () => {
        expect(donutPercents([1, 1, 1])).toEqual([33.3, 33.3, 33.3]);
        expect(donutPercents([3, 1])).toEqual([75, 25]);
    });

    it('donutPercents aman untuk total 0 dan nilai negatif', () => {
        expect(donutPercents([0, 0])).toEqual([0, 0]);
        expect(donutPercents([-5, 5])).toEqual([0, 100]);
        expect(donutPercents([])).toEqual([]);
    });

    it('progressPercent dijepit 0–100, target ≤ 0 → 0', () => {
        expect(progressPercent(38, 50)).toBe(76);
        expect(progressPercent(9, 8)).toBe(100);
        expect(progressPercent(-2, 10)).toBe(0);
        expect(progressPercent(5, 0)).toBe(0);
    });

    it('achievementPercent tanpa batas atas, min 0, target ≤ 0 → 0', () => {
        expect(achievementPercent(9, 8)).toBe(113);
        expect(achievementPercent(8, 8)).toBe(100);
        expect(achievementPercent(-2, 10)).toBe(0);
        expect(achievementPercent(5, 0)).toBe(0);
    });

    it('warna dipetakan statis ke token --chart-N, berputar per 5', () => {
        expect(chartColor(3)).toBe('var(--chart-3)');
        expect(chartColorAt(0)).toBe(1);
        expect(chartColorAt(5)).toBe(1);
        expect(chartDotClasses[chartColorAt(1)]).toBe('bg-chart-2');
    });
});
