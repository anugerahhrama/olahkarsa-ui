import { AdminEmptyState, AdminFormSection } from '#admin/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

describe('AdminFormSection', () => {
    it('split (default): judul, deskripsi, field, dan actions', () => {
        const w = mount(AdminFormSection, {
            props: { title: 'Profil', description: 'Nama dan email.' },
            slots: { default: '<input name="nama" />', actions: '<button>Simpan</button>' },
        });
        expect(w.find('[data-layout="split"]').exists()).toBe(true);
        expect(w.find('h2').text()).toBe('Profil');
        expect(w.text()).toContain('Nama dan email.');
        expect(w.find('input[name="nama"]').exists()).toBe(true);
        expect(w.find('[data-testid="form-section-actions"]').text()).toContain('Simpan');
    });

    it('stacked: judul di header kartu; tanpa actions tidak ada footer', () => {
        const w = mount(AdminFormSection, { props: { title: 'Keamanan', layout: 'stacked' }, slots: { default: '<input />' } });
        expect(w.find('[data-layout="stacked"]').exists()).toBe(true);
        expect(w.find('[data-slot="card"]').text()).toContain('Keamanan');
        expect(w.find('[data-testid="form-section-actions"]').exists()).toBe(false);
    });
});

describe('AdminEmptyState', () => {
    const Icon = { render: () => null };

    it('ikon, judul, deskripsi, actions, berbingkai putus-putus', () => {
        const w = mount(AdminEmptyState, {
            props: { title: 'Belum ada agenda', description: 'Tambahkan agenda.', icon: Icon },
            slots: { actions: '<button>Tambah</button>' },
        });
        const root = w.find('[data-testid="empty-state"]');
        expect(root.classes()).toContain('border-dashed');
        expect(w.find('[data-testid="empty-state-icon"]').classes()).toContain('bg-brand-surface');
        expect(w.text()).toContain('Belum ada agenda');
        expect(w.text()).toContain('Tambahkan agenda.');
        expect(w.find('button').text()).toBe('Tambah');
    });

    it('bordered=false tanpa bingkai; tanpa ikon tidak ada chip', () => {
        const w = mount(AdminEmptyState, { props: { title: 'Kosong', bordered: false } });
        expect(w.find('[data-testid="empty-state"]').classes()).not.toContain('border-dashed');
        expect(w.find('[data-testid="empty-state-icon"]').exists()).toBe(false);
    });
});
