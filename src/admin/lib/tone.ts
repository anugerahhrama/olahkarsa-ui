import type { AdminTone } from '#admin/types';

/** Kelas lengkap (bukan dirakit) supaya terbaca pemindai Tailwind. Warna dari tokens.css. */
export const toneClasses: Record<AdminTone, { chip: string; stroke: string }> = {
    primary: { chip: 'bg-brand-surface text-brand dark:bg-brand/15', stroke: 'text-brand' },
    success: { chip: 'bg-success-surface text-success-pressed dark:bg-success/15 dark:text-success', stroke: 'text-success' },
    warning: { chip: 'bg-warning-surface text-warning-pressed dark:bg-warning/15 dark:text-warning', stroke: 'text-warning' },
    error: { chip: 'bg-error-surface text-error dark:bg-error/15', stroke: 'text-error' },
    info: { chip: 'bg-info-surface text-info dark:bg-info/15', stroke: 'text-info' },
};
