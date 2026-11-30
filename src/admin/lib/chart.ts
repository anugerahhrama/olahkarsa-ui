import type { AdminChartColor } from '#admin/types';

/** Nilai CSS lengkap (untuk Unovis/inline style), bukan kelas dirakit. */
const colorVars: Record<AdminChartColor, string> = {
    1: 'var(--chart-1)',
    2: 'var(--chart-2)',
    3: 'var(--chart-3)',
    4: 'var(--chart-4)',
    5: 'var(--chart-5)',
};

/** Kelas titik legenda, ditulis lengkap supaya terbaca pemindai Tailwind. */
export const chartDotClasses: Record<AdminChartColor, string> = {
    1: 'bg-chart-1',
    2: 'bg-chart-2',
    3: 'bg-chart-3',
    4: 'bg-chart-4',
    5: 'bg-chart-5',
};

export function chartColor(color: AdminChartColor): string {
    return colorVars[color];
}

/** Warna default berdasarkan posisi: 0 → 1, …, 5 → 1 lagi. */
export function chartColorAt(index: number): AdminChartColor {
    return ((index % 5) + 1) as AdminChartColor;
}

/** Persen tiap nilai terhadap total, dibulatkan 1 desimal. Total ≤ 0 → semua 0. */
export function donutPercents(values: number[]): number[] {
    const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
    if (total <= 0) return values.map(() => 0);
    return values.map((v) => Math.round((Math.max(0, v) / total) * 1000) / 10);
}

/** Persen capaian `value / target`, dijepit 0–100. Target ≤ 0 → 0. */
export function progressPercent(value: number, target: number): number {
    if (!(target > 0)) return 0;
    return Math.min(100, Math.max(0, Math.round((value / target) * 100)));
}

/** Persen capaian tanpa batas atas (9 dari 8 → 113), min 0; target ≤ 0 → 0. Lebar bar tetap pakai `progressPercent`. */
export function achievementPercent(value: number, target: number): number {
    if (!(target > 0)) return 0;
    return Math.max(0, Math.round((value / target) * 100));
}

export function formatNumber(value: number): string {
    return value.toLocaleString('id-ID');
}
