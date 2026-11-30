import { SiteFooter } from '#landing/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';

const Icon = defineComponent({ setup: (_, { attrs }) => () => h('svg', { ...attrs, 'data-icon': '' }) });

const props = {
    headline: 'Stay Ahead in Sustainability.',
    tagline: 'Insight terbaru setiap bulan.',
    sections: [
        { title: 'Head Office', text: 'Summarecon Bandung\nBandung 40296' },
        { title: 'Tautan', links: [{ label: 'Karier', href: '/karier' }, { label: 'Report', href: 'https://report.example.com', target: '_blank' as const }] },
    ],
    legalLinks: [{ label: 'Privacy Policy', href: '/privacy' }],
    socials: [
        { label: 'LinkedIn', href: 'https://linkedin.com/company/x', icon: Icon },
        { label: 'YouTube', href: 'https://youtube.com/@x' },
    ],
    copyright: 'OLAHKARSA GROUP HOLDING. All rights reserved.',
    year: 2026,
};

describe('SiteFooter', () => {
    it('merender headline, tagline, section, dan tautan', () => {
        const w = mount(SiteFooter, { props });
        expect(w.text()).toContain('Stay Ahead in Sustainability.');
        expect(w.text()).toContain('Insight terbaru setiap bulan.');
        const sections = w.get('[data-testid="site-footer-sections"]');
        expect(sections.findAll('h2').map((x) => x.text())).toEqual(['Head Office', 'Tautan']);
        expect(sections.text()).toContain('Summarecon Bandung');
        expect(sections.classes()).toContain('md:grid-cols-2');
        const report = sections.get('a[href="https://report.example.com"]');
        expect(report.attributes('rel')).toBe('noopener noreferrer');
    });

    it('baris bawah: © tahun + copyright, legal, sosial dengan ikon atau teks', () => {
        const w = mount(SiteFooter, { props });
        expect(w.get('[data-testid="site-footer-copyright"]').text()).toBe('© 2026 OLAHKARSA GROUP HOLDING. All rights reserved.');
        expect(w.get('a[href="/privacy"]').text()).toBe('Privacy Policy');
        const linkedin = w.get('a[href="https://linkedin.com/company/x"]');
        expect(linkedin.attributes('aria-label')).toBe('LinkedIn');
        expect(linkedin.attributes('target')).toBe('_blank');
        expect(linkedin.find('[data-icon]').exists()).toBe(true);
        const youtube = w.get('a[href="https://youtube.com/@x"]');
        expect(youtube.text()).toBe('YouTube');
        expect(youtube.attributes('aria-label')).toBeUndefined();
    });

    it('slot brand menaut ke beranda, slot aside dirender', () => {
        const w = mount(SiteFooter, { props: { homeHref: '/id' }, slots: { brand: () => h('img', { alt: 'Logo' }), aside: () => h('form', { 'data-testid': 'newsletter' }) } });
        expect(w.get('[data-testid="site-footer-home"]').attributes('href')).toBe('/id');
        expect(w.find('[data-testid="newsletter"]').exists()).toBe(true);
    });

    it('bagian kosong tidak dirender; tahun default = tahun berjalan', () => {
        const w = mount(SiteFooter);
        expect(w.find('[data-testid="site-footer-sections"]').exists()).toBe(false);
        expect(w.find('hr').exists()).toBe(false);
        expect(w.find('ul').exists()).toBe(false);
        expect(w.find('p').exists()).toBe(false);
        expect(w.get('[data-testid="site-footer-copyright"]').text()).toBe(`© ${new Date().getFullYear()}`);
    });
});
