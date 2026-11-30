import { provideSiteLink, SiteNav, type SiteNavItem } from '#landing/index';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';

const items: SiteNavItem[] = [
    { key: 'home', label: 'Home', href: '/', active: true },
    { key: 'about', label: 'About Us', href: '/about' },
    { key: 'insight', label: 'Insight', href: '/insight' },
    { key: 'report', label: 'Report', href: 'https://report.example.com', target: '_blank' },
];

const mounted: { unmount: () => void }[] = [];
afterEach(() => {
    mounted.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
    setScroll(0);
});

function setScroll(y: number) {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
}

function mountNav(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
    const w = mount(SiteNav, { props: { items, ...props }, slots: slots as never, attachTo: document.body });
    mounted.push(w);
    return w;
}

const sheet = () => document.querySelector<HTMLElement>('[data-testid="site-nav-sheet"]');

async function openSheet(w: ReturnType<typeof mountNav>) {
    await w.get('[data-testid="site-nav-menu-trigger"]').trigger('click');
    await flushPromises();
}

describe('SiteNav', () => {
    it('merender tautan desktop dengan aria-current pada item aktif', () => {
        const w = mountNav();
        const links = w.findAll('nav ul a');
        expect(links.map((a) => a.text())).toEqual(['Home', 'About Us', 'Insight', 'Report']);
        expect(links[0]!.attributes('aria-current')).toBe('page');
        expect(links[1]!.attributes('aria-current')).toBeUndefined();
    });

    it('tautan tab baru diberi rel noopener', () => {
        const report = mountNav().findAll('nav ul a')[3]!;
        expect(report.attributes('target')).toBe('_blank');
        expect(report.attributes('rel')).toBe('noopener noreferrer');
    });

    it('brand: slot logo + pemisah + nama produk, menaut ke homeHref', () => {
        const w = mountNav({ productName: 'Consulting', homeHref: '/beranda' }, { brand: () => h('img', { alt: 'Olahkarsa' }) });
        const home = w.get('[data-testid="site-nav-home"]');
        expect(home.attributes('href')).toBe('/beranda');
        expect(home.find('img').exists()).toBe(true);
        expect(home.find('[aria-hidden="true"]').exists()).toBe(true);
        expect(home.text()).toContain('Consulting');
    });

    it('CTA dirender sebagai tombol utama berisi tautan', () => {
        const cta = mountNav({ cta: { label: 'Contact Us', href: '#contact' } }).get('[data-testid="site-nav-cta"]');
        expect(cta.element.tagName).toBe('A');
        expect(cta.attributes('href')).toBe('#contact');
        expect(cta.attributes('data-slot')).toBe('button');
    });

    it('slot item-<key> mengganti satu item', () => {
        const w = mountNav({}, { 'item-insight': ({ mobile }: { mobile: boolean }) => h('button', { 'data-testid': `mega-${mobile}` }, 'Insight ▾') });
        expect(w.find('[data-testid="mega-false"]').exists()).toBe(true);
        expect(w.findAll('nav ul a').map((a) => a.text())).toEqual(['Home', 'About Us', 'Report']);
    });

    it('transparent: inverse di atas hero, bar putih setelah scroll melewati threshold', async () => {
        const w = mountNav({ transparent: true, scrollThreshold: 40 });
        const header = () => w.get('header');
        expect(header().attributes('data-tone')).toBe('dark');
        expect(header().classes()).toContain('theme-landing-inverse');
        expect(header().classes()).toContain('-mb-[72px]');

        setScroll(30);
        await w.vm.$nextTick();
        expect(header().attributes('data-tone')).toBe('dark');

        setScroll(41);
        await w.vm.$nextTick();
        expect(header().attributes('data-tone')).toBe('light');
        expect(header().classes()).not.toContain('theme-landing-inverse');
        expect(w.get('nav').classes()).toContain('bg-white/88');
        expect(header().classes()).toContain('-mb-[72px]');
    });

    it('tanpa transparent tidak pernah inverse dan tetap memakan tinggi', () => {
        const header = mountNav().get('header');
        expect(header.attributes('data-tone')).toBe('light');
        expect(header.classes()).not.toContain('theme-landing-inverse');
        expect(header.classes()).not.toContain('-mb-[72px]');
    });

    it('memakai komponen tautan dari provideSiteLink, kecuali tautan tab baru', () => {
        const FakeLink = defineComponent({ props: { href: String }, setup: (p, { slots }) => () => h('a', { href: p.href, 'data-router': '' }, slots.default?.()) });
        const w = mount(
            defineComponent({
                setup() {
                    provideSiteLink(FakeLink);
                    return () => h(SiteNav, { items });
                },
            }),
            { attachTo: document.body },
        );
        mounted.push(w);
        const links = w.findAll('nav ul a');
        expect(links[1]!.attributes('data-router')).toBe('');
        expect(links[3]!.attributes('data-router')).toBeUndefined();
    });

    it('Sheet mobile ber-scope theme-landing, berisi tautan, dan tertutup saat tautan diklik', async () => {
        const w = mountNav({ transparent: true, cta: { label: 'Contact Us', href: '#contact' } }, { 'mobile-footer': () => h('div', { 'data-testid': 'lang' }, 'EN | ID') });
        expect(sheet()).toBeNull();
        await openSheet(w);

        const content = sheet()!;
        expect(content.classList.contains('theme-landing')).toBe(true);
        expect(content.closest('.theme-landing-inverse')).toBeNull();
        const links = [...content.querySelectorAll('ul a')].map((a) => a.textContent?.trim());
        expect(links).toEqual(['Home', 'About Us', 'Insight', 'Report']);
        expect(content.querySelector('[data-testid="lang"]')).not.toBeNull();
        expect(content.textContent).toContain('Contact Us');

        (content.querySelector('ul a[href="/about"]') as HTMLElement).click();
        await flushPromises();
        expect(w.get('[data-testid="site-nav-menu-trigger"]').attributes('aria-expanded')).toBe('false');
    });

    it('Sheet tanpa brand memakai menuTitle sebagai judul', async () => {
        const w = mountNav({ menuTitle: 'Menu situs' });
        await openSheet(w);
        expect(sheet()!.querySelector('h2')?.textContent).toContain('Menu situs');
    });
});
