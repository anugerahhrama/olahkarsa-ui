import type { AdminConfirmOptions } from '#admin/types';
import { reactive, shallowRef } from 'vue';

interface ConfirmState {
    open: boolean;
    options: AdminConfirmOptions | null;
}

/**
 * State global modul: satu dialog konfirmasi per app (SPA/Inertia). Tidak aman untuk SSR
 * karena dibagi antar-request.
 */
export const confirmState = reactive<ConfirmState>({ open: false, options: null });

/** Host yang sedang merender dialog; host kedua (mis. app memasang manual di dalam AdminShell) diam. */
export const confirmHostOwner = shallowRef<symbol | null>(null);

let pending: ((confirmed: boolean) => void) | undefined;

/** Menyelesaikan panggilan `confirm()` yang sedang menunggu. Dipanggil oleh AdminConfirmHost. */
export function settleConfirm(confirmed: boolean) {
    const resolve = pending;
    pending = undefined;
    resolve?.(confirmed);
}

function confirm(options: AdminConfirmOptions): Promise<boolean> {
    // Panggilan lama yang belum dijawab dianggap batal.
    settleConfirm(false);
    confirmState.options = options;
    confirmState.open = true;
    return new Promise<boolean>((resolve) => {
        pending = resolve;
    });
}

/**
 * `const confirm = useConfirm(); if (await confirm({ title: 'Hapus berita?' })) …`
 * Butuh `<AdminConfirmHost />` ter-mount (AdminShell sudah memasangnya).
 */
export function useConfirm() {
    return confirm;
}
