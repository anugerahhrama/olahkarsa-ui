import { AdminConfirmDialog, AdminConfirmHost, AdminShell, useConfirm } from '#admin/index';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';

// Konten dialog di-portal ke <body>.
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const dialog = () => q('[data-testid="confirm-dialog"]');
const actionBtn = () => q('[data-testid="confirm-action"]') as HTMLButtonElement;
const cancelBtn = () => q('[data-testid="confirm-cancel"]') as HTMLButtonElement;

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

function mountDialog(props: Record<string, unknown>) {
    const w = mount(AdminConfirmDialog, {
        props: { title: 'Hapus berita?', open: true, 'onUpdate:open': (v: boolean) => w.setProps({ open: v }), ...props },
        attachTo: document.body,
    });
    mounted.push(w);
    return w;
}

describe('AdminConfirmDialog', () => {
    it('menampilkan judul, deskripsi, teks default, dan tone destructive', async () => {
        mountDialog({ description: 'Tidak bisa dikembalikan.' });
        await flushPromises();
        expect(dialog()?.textContent).toContain('Hapus berita?');
        expect(dialog()?.textContent).toContain('Tidak bisa dikembalikan.');
        expect(actionBtn().textContent).toContain('Hapus');
        expect(cancelBtn().textContent).toContain('Batal');
        expect(actionBtn().className).toContain('bg-destructive');
    });

    it('tone default memakai tombol utama', async () => {
        mountDialog({ tone: 'default', confirmText: 'Terbitkan' });
        await flushPromises();
        expect(actionBtn().className).not.toContain('bg-destructive');
        expect(actionBtn().textContent).toContain('Terbitkan');
    });

    it('konfirmasi → emit confirm dan menutup', async () => {
        const w = mountDialog({});
        await flushPromises();
        actionBtn().click();
        await flushPromises();
        expect(w.emitted('confirm')).toHaveLength(1);
        expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
        expect(w.emitted('cancel')).toBeUndefined();
    });

    it('batal → emit cancel', async () => {
        const w = mountDialog({});
        await flushPromises();
        cancelBtn().click();
        await flushPromises();
        expect(w.emitted('cancel')).toHaveLength(1);
        expect(w.emitted('confirm')).toBeUndefined();
        expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
    });

    it('action async → loading sampai selesai, lalu tertutup', async () => {
        const d = deferred();
        const w = mountDialog({ action: () => d.promise });
        await flushPromises();
        actionBtn().click();
        await flushPromises();
        expect(actionBtn().disabled).toBe(true);
        expect(actionBtn().getAttribute('aria-busy')).toBe('true');
        expect(cancelBtn().disabled).toBe(true);
        expect(w.emitted('update:open')).toBeUndefined();
        d.resolve();
        await flushPromises();
        expect(w.emitted('confirm')).toHaveLength(1);
        expect(w.emitted('update:open')?.at(-1)).toEqual([false]);
    });

    it('action reject → tetap terbuka, loading berhenti, emit error', async () => {
        const d = deferred();
        const w = mountDialog({ action: () => d.promise });
        await flushPromises();
        actionBtn().click();
        d.reject(new Error('gagal'));
        await flushPromises();
        expect((w.emitted('error')?.[0]?.[0] as Error).message).toBe('gagal');
        expect(w.emitted('confirm')).toBeUndefined();
        expect(w.emitted('update:open')).toBeUndefined();
        expect(actionBtn().disabled).toBe(false);
    });
});

describe('useConfirm', () => {
    function mountHost() {
        const w = mount(AdminConfirmHost, { attachTo: document.body });
        mounted.push(w);
        return w;
    }

    it('konfirmasi → true, batal → false', async () => {
        mountHost();
        const confirm = useConfirm();
        const yes = confirm({ title: 'Hapus A?' });
        await flushPromises();
        expect(dialog()?.textContent).toContain('Hapus A?');
        actionBtn().click();
        await expect(yes).resolves.toBe(true);

        const no = confirm({ title: 'Hapus B?', cancelText: 'Jangan' });
        await flushPromises();
        expect(cancelBtn().textContent).toContain('Jangan');
        cancelBtn().click();
        await expect(no).resolves.toBe(false);
    });

    it('panggilan baru menggantikan yang lama (lama → false)', async () => {
        mountHost();
        const confirm = useConfirm();
        const first = confirm({ title: 'Pertama' });
        const second = confirm({ title: 'Kedua' });
        await expect(first).resolves.toBe(false);
        await flushPromises();
        expect(dialog()?.textContent).toContain('Kedua');
        actionBtn().click();
        await expect(second).resolves.toBe(true);
    });

    it('action async ditunggu sebelum resolve true', async () => {
        mountHost();
        const d = deferred();
        let settled = false;
        const result = useConfirm()({ title: 'Hapus?', action: () => d.promise }).then((v) => ((settled = true), v));
        await flushPromises();
        actionBtn().click();
        await flushPromises();
        expect(settled).toBe(false);
        d.resolve();
        await expect(result).resolves.toBe(true);
    });

    it('dua host → hanya satu dialog', async () => {
        mountHost();
        mountHost();
        const p = useConfirm()({ title: 'Satu saja' });
        await flushPromises();
        expect(document.querySelectorAll('[data-testid="confirm-dialog"]')).toHaveLength(1);
        cancelBtn().click();
        await expect(p).resolves.toBe(false);
    });

    it('AdminShell sudah memasang host', async () => {
        const w = mount(AdminShell, { props: { nav: [] }, attachTo: document.body });
        mounted.push(w);
        const p = useConfirm()({ title: 'Dari shell' });
        await flushPromises();
        expect(dialog()?.textContent).toContain('Dari shell');
        actionBtn().click();
        await expect(p).resolves.toBe(true);
    });
});
