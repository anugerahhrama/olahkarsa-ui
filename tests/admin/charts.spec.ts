import { AdminDonutChart, AdminOverviewChart } from '#admin/charts';
import { AdminGoalProgress } from '#admin/index';
import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

// Unovis butuh layout/pengukuran SVG yang tidak ada di happy-dom; logika chart diuji lewat lib/chart.
const stubs = { VisXYContainer: true, VisSingleContainer: true, VisArea: true, VisLine: true, VisAxis: true, VisDonut: true, VisCrosshair: true, VisTooltip: true };

const series = [
    { key: 'revenue', label: 'Pendapatan', data: [1, 2, 3], format: (v: number) => `Rp${v}` },
    { key: 'orders', label: 'Pesanan', data: [10, 20, 30] },
];

describe('AdminOverviewChart', () => {
    it('satu tab per series; default series pertama dengan total terformat', () => {
        const w = mount(AdminOverviewChart, { props: { title: 'Overview', labels: ['Jan', 'Feb', 'Mar'], series }, global: { stubs } });
        expect(w.findAll('[data-testid="overview-tab"]').map((t) => t.text())).toEqual(['Pendapatan', 'Pesanan']);
        expect(w.find('[data-testid="overview-total"]').text()).toBe('Rp6');
    });

    it('v-model:active memilih series dan klik tab meng-emit key', async () => {
        const w = mount(AdminOverviewChart, { props: { title: 'O', labels: ['a', 'b', 'c'], series, active: 'orders' }, global: { stubs } });
        expect(w.find('[data-testid="overview-total"]').text()).toBe('60');
        await w.findAll('[data-testid="overview-tab"]')[0]!.trigger('mousedown', { button: 0 });
        await flushPromises();
        expect(w.emitted('update:active')?.at(-1)).toEqual(['revenue']);
    });

    it('a11y: grafik aria-hidden, data series aktif tersedia sebagai tabel sr-only', () => {
        const w = mount(AdminOverviewChart, { props: { title: 'Overview', labels: ['Jan', 'Feb', 'Mar'], series }, global: { stubs } });
        const table = w.find('[data-testid="overview-sr-table"]');
        expect(table.classes()).toContain('sr-only');
        expect(table.find('caption').text()).toBe('Overview: Pendapatan');
        expect(table.findAll('tbody tr').map((r) => r.text())).toEqual(['JanRp1', 'FebRp2', 'MarRp3']);
        expect(w.find('[data-slot="chart"]').attributes('aria-hidden')).toBe('true');
    });

    it('loading → skeleton, tanpa tab', () => {
        const w = mount(AdminOverviewChart, { props: { title: 'O', labels: [], series, loading: true }, global: { stubs } });
        expect(w.find('[data-testid="overview-skeleton"]').exists()).toBe(true);
        expect(w.find('[data-testid="overview-tab"]').exists()).toBe(false);
        expect(w.find('[aria-busy="true"]').exists()).toBe(true);
    });
});

describe('AdminDonutChart', () => {
    it('legenda memuat label, persen, dan warna urut token', () => {
        const slices = [
            { label: 'Organik', value: 75 },
            { label: 'Langsung', value: 25, color: 4 as const },
        ];
        const w = mount(AdminDonutChart, { props: { title: 'Trafik', slices }, global: { stubs } });
        const rows = w.findAll('[data-testid="donut-legend"]');
        expect(rows).toHaveLength(2);
        expect(rows[0]!.text()).toContain('Organik');
        expect(w.findAll('[data-testid="donut-percent"]').map((p) => p.text())).toEqual(['75%', '25%']);
        expect(rows[0]!.find('span').classes()).toContain('bg-chart-1');
        expect(rows[1]!.find('span').classes()).toContain('bg-chart-4');
    });

    it('loading → skeleton', () => {
        const w = mount(AdminDonutChart, { props: { title: 'T', slices: [], loading: true }, global: { stubs } });
        expect(w.find('[data-testid="donut-skeleton"]').exists()).toBe(true);
    });
});

describe('AdminGoalProgress', () => {
    it('persen capaian > 100 tampil apa adanya + penanda teks, bar dijepit; nilai/target terformat', () => {
        const goals = [
            { label: 'Leads', value: 38, target: 50 },
            { label: 'Berita', value: 9, target: 8, format: (v: number) => `${v} artikel` },
        ];
        const w = mount(AdminGoalProgress, { props: { title: 'Target', goals } });
        expect(w.findAll('[data-testid="goal-percent"]').map((p) => p.text())).toEqual(['76%', '113%']);
        expect(w.findAll('[data-testid="goal-exceeded"]').map((p) => p.text())).toEqual(['Terlampaui']);
        expect(w.text()).toContain('9 artikel / 8 artikel');
        const bars = w.findAll('[role="progressbar"]');
        expect(bars.map((p) => p.attributes('aria-valuenow'))).toEqual(['76', '100']);
        expect(bars.map((p) => p.attributes('aria-valuetext'))).toEqual(['76%', '113%, terlampaui']);
        expect(bars.map((p) => p.attributes('aria-label'))).toEqual(['Leads', 'Berita']);
    });

    it('loading → skeleton', () => {
        const w = mount(AdminGoalProgress, { props: { title: 'T', goals: [], loading: true } });
        expect(w.findAll('[data-testid="goal-skeleton"]')).toHaveLength(3);
    });
});
