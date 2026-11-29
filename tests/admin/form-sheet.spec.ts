import { AdminFormSheet } from '#admin/index';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h } from 'vue';

// Konten sheet di-portal ke <body>.
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const sheet = () => q('[data-testid="form-sheet"]');
const form = () => q('[data-testid="form-sheet-form"]') as HTMLFormElement;
const submitBtn = () => q('[data-testid="form-sheet-submit"]') as HTMLButtonElement;
const cancelBtn = () => q('[data-testid="form-sheet-cancel"]') as HTMLButtonElement;
const submitForm = () => form().dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
const pressEscape = () => document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

function deferred() {
    let resolve!: () => void;
    let reject!: (e: unknown) => void;
    const promise = new Promise<void>((res, rej) => ((resolve = res), (reject = rej)));
    return { promise, resolve, reject };
}

const mounted: { unmount: () => void }[] = [];
afterEach(() => {
    mounted.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
});

function mountSheet(props: Record<string, unknown>) {
    const w = mount(AdminFormSheet, {
        props: { title: 'Tambah kategori', open: true, 'onUpdate:open': (v: boolean) => w.setProps({ open: v }), ...props },
        slots: { default: () => h('input', { name: 'nama', 'data-testid': 'field' }) },
        attachTo: document.body,
    });
    mounted.push(w);
    return w;
}

describe('AdminFormSheet', () => {
    it('menampilkan judul, deskripsi, field slot, dan teks default', async () => {
        mountSheet({ description: 'Kategori dipakai untuk berita.' });
        await flushPromises();
        expect(sheet()?.textContent).toContain('Tambah kategori');
        expect(sheet()?.textContent).toContain('Kategori dipakai untuk berita.');
        expect(q('[data-testid="field"]')).not.toBeNull();
        expect(submitBtn().type).toBe('submit');
        expect(submitBtn().textContent).toContain('Simpan');
        expect(cancelBtn().type).toBe('button');
        expect(cancelBtn().textContent).toContain('Batal');
    });

    it('submit form → emit submit dan menutup', async () => {
        const w = mountSheet({});
        await flushPromises();
        submitForm();
        await flushPromises();
        expect(w.emitted('submit')).toHaveLength(1);
        expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
        expect(w.emitted('cancel')).toBeUndefined();
    });

    it('action async → loading, tidak bisa ditutup, lalu tertutup setelah selesai', async () => {
        const d = deferred();
        const w = mountSheet({ action: () => d.promise });
        await flushPromises();
        submitForm();
        await flushPromises();
        expect(submitBtn().disabled).toBe(true);
        expect(submitBtn().getAttribute('aria-busy')).toBe('true');
        expect(cancelBtn().disabled).toBe(true);
        pressEscape();
        await flushPromises();
        expect(w.emitted('update:open')).toBeUndefined();
        expect(w.emitted('cancel')).toBeUndefined();
        d.resolve();
        await flushPromises();
        expect(w.emitted('submit')).toHaveLength(1);
        expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
    });

    it('action reject → tetap terbuka, loading berhenti, emit error', async () => {
        const d = deferred();
        const w = mountSheet({ action: () => d.promise });
        await flushPromises();
        submitForm();
        d.reject(new Error('gagal'));
        await flushPromises();
        expect((w.emitted('error')?.[0]?.[0] as Error).message).toBe('gagal');
        expect(w.emitted('submit')).toBeUndefined();
        expect(w.emitted('update:open')).toBeUndefined();
        expect(submitBtn().disabled).toBe(false);
    });

    it('batal → emit cancel dan menutup', async () => {
        const w = mountSheet({});
        await flushPromises();
        cancelBtn().click();
        await flushPromises();
        expect(w.emitted('cancel')).toHaveLength(1);
        expect(w.emitted('submit')).toBeUndefined();
        expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
    });

    it('Esc saat tidak loading → emit cancel', async () => {
        const w = mountSheet({});
        await flushPromises();
        pressEscape();
        await flushPromises();
        expect(w.emitted('cancel')).toHaveLength(1);
    });

    it('submitDisabled → tombol Simpan nonaktif dan submit diabaikan', async () => {
        const w = mountSheet({ submitDisabled: true });
        await flushPromises();
        expect(submitBtn().disabled).toBe(true);
        submitForm();
        await flushPromises();
        expect(w.emitted('submit')).toBeUndefined();
    });

    it('tanpa deskripsi → tidak ada aria-describedby; class diteruskan', async () => {
        mountSheet({ class: 'sm:max-w-lg' });
        await flushPromises();
        expect(sheet()?.hasAttribute('aria-describedby')).toBe(false);
        expect(sheet()?.className).toContain('sm:max-w-lg');
        expect(sheet()?.className).not.toContain('sm:max-w-md');
    });
});
