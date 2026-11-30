import { HighlightCard } from '#landing/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';

describe('HighlightCard', () => {
    it('article dengan judul h2 default, tanpa gambar tidak merender media', () => {
        const w = mount(HighlightCard, { props: { title: 'Indonesia Sustainability 360 Forum recap', description: 'Ringkasan sesi.' } });
        const article = w.get('article');
        expect(article.attributes('data-media')).toBe('photo');
        expect(article.classes()).toContain('rounded-3xl');
        expect(w.get('h2').text()).toBe('Indonesia Sustainability 360 Forum recap');
        expect(w.find('[data-testid="highlight-card-media"]').exists()).toBe(false);
    });

    it('media cover: sampul 4:3, kolom 440px di desktop', () => {
        const w = mount(HighlightCard, { props: { title: 'x', image: '/cover.png', imageAlt: 'Sampul laporan', media: 'cover', titleTag: 'h3' } });
        expect(w.get('article').classes()).toContain('lg:grid-cols-[440px_1fr]');
        expect(w.get('[data-testid="highlight-card-media"]').classes()).toContain('aspect-[4/3]');
        expect(w.get('img').attributes('alt')).toBe('Sampul laporan');
        expect(w.find('h3').exists()).toBe(true);
    });

    it('slot eyebrow, meta, default, actions; href menautkan judul', () => {
        const w = mount(HighlightCard, {
            props: { title: 'Next', href: '/events/next' },
            slots: {
                eyebrow: () => h('span', { 'data-testid': 'status' }, 'Next event'),
                meta: () => h('span', 'Online via Zoom'),
                default: () => h('div', { 'data-testid': 'countdown' }),
                actions: () => h('a', { href: '/register' }, 'Register'),
            },
        });
        expect(w.get('[data-testid="status"]').text()).toBe('Next event');
        expect(w.text()).toContain('Online via Zoom');
        expect(w.find('[data-testid="countdown"]').exists()).toBe(true);
        expect(w.get('h2 a').attributes('href')).toBe('/events/next');
        expect(w.get('a[href="/register"]').text()).toBe('Register');
    });
});
