import { AdminPageHeader, AdminStatCard } from '#admin/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

describe('AdminStatCard', () => {
    it('delta positif → tren naik dengan tanda +', () => {
        const w = mount(AdminStatCard, { props: { label: 'Pengunjung', value: '12.400', delta: 12.5, deltaLabel: 'dari bulan lalu' } });
        const trend = w.find('[data-trend]');
        expect(trend.attributes('data-trend')).toBe('up');
        expect(trend.classes()).toContain('text-success-pressed');
        expect(trend.text()).toContain('+12,5%');
        expect(w.text()).toContain('dari bulan lalu');
    });

    it('delta negatif → tren turun', () => {
        const w = mount(AdminStatCard, { props: { label: 'Leads', value: 40, delta: -3 } });
        const trend = w.find('[data-trend]');
        expect(trend.attributes('data-trend')).toBe('down');
        expect(trend.classes()).toContain('text-error-pressed');
        expect(trend.text()).toContain('-3%');
    });

    it('tanpa delta tidak merender tren', () => {
        const w = mount(AdminStatCard, { props: { label: 'Berita', value: 8 } });
        expect(w.find('[data-trend]').exists()).toBe(false);
    });

    it('loading → skeleton, nilai disembunyikan', () => {
        const w = mount(AdminStatCard, { props: { label: 'Berita', value: 8, loading: true } });
        expect(w.find('[data-testid="stat-skeleton"]').exists()).toBe(true);
        expect(w.text()).not.toContain('8');
        expect(w.find('[aria-busy="true"]').exists()).toBe(true);
    });
});

describe('AdminStatCard tone & sparkline', () => {
    it('tone memberi warna chip ikon dan sparkline; tanpa trend tidak ada sparkline', () => {
        const Icon = { render: () => null };
        const w = mount(AdminStatCard, { props: { label: 'L', value: 1, icon: Icon, tone: 'warning', trend: [1, 3, 2] } });
        expect(w.find('[data-testid="stat-icon"]').classes()).toContain('bg-warning-surface');
        expect(w.find('[data-testid="admin-sparkline"]').classes()).toContain('text-warning');
        const plain = mount(AdminStatCard, { props: { label: 'L', value: 1, icon: Icon } });
        expect(plain.find('[data-testid="stat-icon"]').classes()).toContain('bg-brand-surface');
        expect(plain.find('[data-testid="admin-sparkline"]').exists()).toBe(false);
    });

    it('loading menyembunyikan sparkline', () => {
        const w = mount(AdminStatCard, { props: { label: 'L', trend: [1, 2], loading: true } });
        expect(w.find('[data-testid="admin-sparkline"]').exists()).toBe(false);
    });
});

describe('AdminPageHeader', () => {
    it('judul, deskripsi, dan slot actions', () => {
        const w = mount(AdminPageHeader, {
            props: { title: 'Berita', description: 'Kelola berita' },
            slots: { actions: '<button>Tambah</button>' },
        });
        expect(w.find('h1').text()).toBe('Berita');
        expect(w.text()).toContain('Kelola berita');
        expect(w.find('button').text()).toBe('Tambah');
    });
});
