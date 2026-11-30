import { AdminShell } from '#admin/index';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

const nav = [
    { items: [{ title: 'Dashboard', href: '/admin', active: true }] },
    { label: 'Konten', items: [{ title: 'Berita', href: '/admin/news', badge: 3 }] },
];

describe('AdminShell', () => {
    it('merender grup nav, label, badge, dan item aktif', () => {
        const w = mount(AdminShell, { props: { nav }, slots: { default: '<p>isi</p>' } });
        expect(w.text()).toContain('Konten');
        expect(w.text()).toContain('isi');
        const links = w.findAll('nav a');
        expect(links.map((a) => a.attributes('href'))).toEqual(['/admin', '/admin/news']);
        expect(links[0]!.attributes('aria-current')).toBe('page');
        expect(links[0]!.attributes('data-active')).toBe('true');
        expect(links[1]!.attributes('aria-current')).toBeUndefined();
        expect(w.text()).toContain('3');
    });

    it('a11y: skip link pertama menuju konten, satu <main>, sidebar di landmark nav', () => {
        const w = mount(AdminShell, { props: { nav }, slots: { default: '<p>isi</p>' } });
        const skip = w.find('[data-testid="admin-skip-link"]');
        expect(skip.attributes('href')).toBe('#admin-content');
        expect(w.find('a').element).toBe(skip.element);
        expect(w.find('#admin-content').text()).toContain('isi');
        expect(w.findAll('main')).toHaveLength(1);
        expect(w.find('nav').attributes('aria-label')).toBe('Navigasi admin');
    });

    it('a11y: angka badge dibacakan dengan artinya di dalam tautan', () => {
        const withLabel = [{ items: [{ title: 'Kontak masuk', href: '/admin/leads', badge: 4, badgeLabel: 'belum dibaca' }] }];
        const w = mount(AdminShell, { props: { nav: withLabel } });
        expect(w.find('nav a .sr-only').text()).toBe(', 4 belum dibaca');
        expect(w.find('[data-sidebar="menu-badge"]').attributes('aria-hidden')).toBe('true');
    });

    it('grup berlabel bisa dilipat dan dibuka lagi', async () => {
        const w = mount(AdminShell, { props: { nav, defaultOpen: true }, attachTo: document.body });
        const toggle = w.find('[data-testid="admin-nav-group-toggle"]');
        expect(toggle.text()).toContain('Konten');
        expect(w.find('a[href="/admin/news"]').exists()).toBe(true);
        await toggle.trigger('click');
        expect(w.find('a[href="/admin/news"]').exists()).toBe(false);
        await toggle.trigger('click');
        expect(w.find('a[href="/admin/news"]').exists()).toBe(true);
        w.unmount();
    });

    it('grup dengan defaultOpen false tertutup di awal', () => {
        const w = mount(AdminShell, {
            props: { nav: [{ label: 'Apps', defaultOpen: false, items: [{ title: 'Mail', href: '/mail' }] }], defaultOpen: true },
        });
        expect(w.find('a[href="/mail"]').exists()).toBe(false);
    });

    it('sidebar diciutkan ke ikon → grup tertutup tetap menampilkan item', () => {
        const w = mount(AdminShell, {
            props: { nav: [{ label: 'Apps', defaultOpen: false, items: [{ title: 'Mail', href: '/mail' }] }], defaultOpen: false },
        });
        expect(w.find('a[href="/mail"]').exists()).toBe(true);
    });

    it('memakai linkComponent dari app untuk semua tautan', () => {
        const FakeLink = defineComponent({
            props: { href: String },
            setup: (p, { slots }) => () => h('a', { href: p.href, 'data-router': '' }, slots.default?.()),
        });
        const w = mount(AdminShell, {
            props: {
                nav,
                linkComponent: FakeLink,
                breadcrumbs: [{ title: 'Konten', href: '/admin/news' }, { title: 'Edit' }],
            },
        });
        const routed = w.findAll('a[data-router]');
        // 2 item nav + 1 breadcrumb (item terakhir bukan link)
        expect(routed).toHaveLength(3);
        expect(w.find('[aria-current="page"]').text()).toContain('Dashboard');
        expect(w.text()).toContain('Edit');
    });

    it('merender user menu dengan inisial bila tanpa avatar', () => {
        const w = mount(AdminShell, { props: { nav, user: { name: 'Siti Nur Aisyah', email: 's@x.id' } } });
        const trigger = w.find('[data-testid="admin-user-menu"]');
        expect(trigger.text()).toContain('SN');
        expect(trigger.text()).toContain('s@x.id');
        const withRole = mount(AdminShell, { props: { nav, user: { name: 'Siti', email: 's@x.id', role: 'Admin' } } });
        expect(withRole.find('[data-testid="admin-user-menu"]').text()).toContain('Admin');
        expect(withRole.find('[data-testid="admin-user-menu"]').text()).not.toContain('s@x.id');
    });

    it('slot brand dan topbar-actions tampil', () => {
        const w = mount(AdminShell, {
            props: { nav },
            slots: { brand: '<b>Olahkarsa</b>', search: '<input placeholder="cari">', 'topbar-actions': '<button>Baru</button>' },
        });
        expect(w.find('b').text()).toBe('Olahkarsa');
        expect(w.find('header').text()).toContain('Baru');
        expect(w.find('header input[placeholder="cari"]').exists()).toBe(true);
    });

    describe('sidebar di tablet', () => {
        const clearCookie = () => (document.cookie = 'sidebar_state=; path=/; max-age=0');
        /** Lebar viewport tiruan: query `min-width`/`max-width` dievaluasi terhadap `width`. */
        function viewport(width: number) {
            vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => {
                const min = /min-width:\s*(\d+)px/.exec(query);
                const max = /max-width:\s*(\d+)px/.exec(query);
                const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]));
                return { matches, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } as MediaQueryList;
            });
        }
        const state = (w: ReturnType<typeof mount>) => w.find('[data-state]').attributes('data-state');

        afterEach(() => {
            vi.restoreAllMocks();
            clearCookie();
        });

        it('tanpa cookie: mode ikon di tablet, terbuka di desktop', () => {
            viewport(900);
            expect(state(mount(AdminShell, { props: { nav } }))).toBe('collapsed');
            viewport(1280);
            expect(state(mount(AdminShell, { props: { nav } }))).toBe('expanded');
        });

        it('pilihan tersimpan (cookie) dan prop defaultOpen tetap menang di tablet', () => {
            viewport(900);
            document.cookie = 'sidebar_state=true; path=/';
            expect(state(mount(AdminShell, { props: { nav } }))).toBe('expanded');
            clearCookie();
            expect(state(mount(AdminShell, { props: { nav, defaultOpen: true } }))).toBe('expanded');
        });
    });
});
