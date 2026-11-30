import { ContourHero } from '#landing/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';

describe('ContourHero', () => {
    it('judul h1 diberi id dan menjadi label section', () => {
        const w = mount(ContourHero, { props: { title: 'Research for sustainability decisions', description: 'Free to read.' } });
        const h1 = w.get('h1');
        expect(h1.text()).toBe('Research for sustainability decisions');
        expect(w.get('section').attributes('aria-labelledby')).toBe(h1.attributes('id'));
        expect(w.text()).toContain('Free to read.');
    });

    it('as="h2" mengganti tag judul; slot title mengganti isi', () => {
        const w = mount(ContourHero, { props: { as: 'h2' }, slots: { title: () => h('span', 'Judul kustom') } });
        expect(w.find('h1').exists()).toBe(false);
        expect(w.get('h2').text()).toBe('Judul kustom');
    });

    it('peta kontur dekoratif: aria-hidden, 16 garis, satu kuning, animasi hanya motion-safe', () => {
        const svg = mount(ContourHero, { props: { title: 'x' } }).get('[data-testid="contour-hero-map"]');
        expect(svg.attributes('aria-hidden')).toBe('true');
        const paths = svg.findAll('path');
        expect(paths).toHaveLength(16);
        expect(svg.findAll('path[data-accent]')).toHaveLength(1);
        expect(paths[0]!.classes()).toContain('motion-safe:animate-contour-draw');
        expect(paths[0]!.attributes('pathLength')).toBe('1');
    });

    it('seed menentukan peta', () => {
        const d = (seed: number) => mount(ContourHero, { props: { title: 'x', seed } }).get('path').attributes('d');
        expect(d(7)).toBe(d(7));
        expect(d(7)).not.toBe(d(38));
    });

    it('konten di scope theme-landing-inverse; slot actions dan hashtag dirender', () => {
        const w = mount(ContourHero, {
            props: { title: 'x', hashtag: '#FutureStartsHere', hashtagCaption: 'for a sustainable tomorrow' },
            slots: { actions: () => h('a', { href: '#next', 'data-testid': 'cta' }, 'See the next event') },
        });
        expect(w.get('.theme-landing-inverse').find('[data-testid="cta"]').exists()).toBe(true);
        const tag = w.get('[data-testid="contour-hero-hashtag"]');
        expect(tag.get('b').text()).toBe('#FutureStartsHere');
        expect(tag.text()).toContain('for a sustainable tomorrow');
    });

    it('stats sebagai daftar definisi; bagian opsional kosong tidak dirender', () => {
        const w = mount(ContourHero, { props: { title: 'x', stats: [{ value: '40+', label: 'sessions held' }, { value: '4', label: 'event series' }] } });
        const stats = w.get('[data-testid="contour-hero-stats"]');
        expect(stats.findAll('dd').map((x) => x.text())).toEqual(['40+', '4']);
        expect(stats.findAll('dt').map((x) => x.text())).toEqual(['sessions held', 'event series']);

        const bare = mount(ContourHero, { props: { title: 'x' } });
        expect(bare.find('[data-testid="contour-hero-stats"]').exists()).toBe(false);
        expect(bare.find('[data-testid="contour-hero-hashtag"]').exists()).toBe(false);
        expect(bare.find('p').exists()).toBe(false);
    });
});
