import { ContentCard, provideSiteLink } from '#landing/index';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';

describe('ContentCard', () => {
    it('memakai Card shadcn (hover tema landing) dengan judul, eyebrow, deskripsi', () => {
        const w = mount(ContentCard, { props: { title: 'Zero Waste Real Impact', eyebrow: 'Sustainability Insight Series', description: 'Pengelolaan limbah.' } });
        expect(w.get('[data-slot="card"]').attributes('data-media')).toBe('photo');
        expect(w.get('h3').text()).toBe('Zero Waste Real Impact');
        expect(w.find('h3 a').exists()).toBe(false);
        expect(w.text()).toContain('Sustainability Insight Series');
        expect(w.text()).toContain('Pengelolaan limbah.');
        expect(w.find('[data-testid="content-card-media"]').exists()).toBe(false);
    });

    it('gambar: alt default kosong, media document memakai rasio 4:3', () => {
        const w = mount(ContentCard, { props: { title: 'Laporan', image: '/cover.png', media: 'document', titleTag: 'h2' } });
        const img = w.get('img');
        expect(img.attributes('src')).toBe('/cover.png');
        expect(img.attributes('alt')).toBe('');
        expect(w.get('[data-testid="content-card-media"]').classes()).toContain('aspect-[4/3]');
        expect(w.find('h2').exists()).toBe(true);
    });

    it('href: judul jadi stretched link lewat provideSiteLink; tab baru = <a> + rel', () => {
        const FakeLink = defineComponent({ props: { href: String }, setup: (p, { slots }) => () => h('a', { href: p.href, 'data-router': '' }, slots.default?.()) });
        const w = mount(defineComponent({ setup() { provideSiteLink(FakeLink); return () => [h(ContentCard, { title: 'Detail', href: '/events/1' }), h(ContentCard, { title: 'PDF', href: 'https://x.test/a.pdf', target: '_blank' })]; } }));
        const internal = w.get('a[href="/events/1"]');
        expect(internal.attributes('data-router')).toBe('');
        expect(internal.classes()).toContain('after:absolute');
        const external = w.get('a[href="https://x.test/a.pdf"]');
        expect(external.attributes('rel')).toBe('noopener noreferrer');
        expect(external.attributes('data-router')).toBeUndefined();
    });

    it('slot meta & footer; footer di atas stretched link', () => {
        const w = mount(ContentCard, { props: { title: 'x', href: '/x' }, slots: { meta: () => h('span', '15 October 2026'), footer: () => h('button', 'Certificate') } });
        expect(w.text()).toContain('15 October 2026');
        const footer = w.get('[data-testid="content-card-footer"]');
        expect(footer.classes()).toEqual(expect.arrayContaining(['relative', 'z-10']));
        expect(footer.find('button').text()).toBe('Certificate');
    });
});
