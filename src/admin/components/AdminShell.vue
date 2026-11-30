<script setup lang="ts">
import AdminConfirmHost from '#admin/components/AdminConfirmHost.vue';
import AdminSidebar from '#admin/components/AdminSidebar.vue';
import AdminTopbar from '#admin/components/AdminTopbar.vue';
import { provideAdminLink } from '#admin/context';
import type { AdminBreadcrumb, AdminLinkComponent, AdminNavGroup, AdminUser } from '#admin/types';
import { SidebarInset, SidebarProvider } from '#admin/ui/sidebar';
import { SIDEBAR_COOKIE_NAME } from '#admin/ui/sidebar/utils';

const props = withDefaults(
    defineProps<{
        nav: AdminNavGroup[];
        user?: AdminUser;
        breadcrumbs?: AdminBreadcrumb[];
        /** `'a'` (default) atau komponen router, mis. `Link` dari `@inertiajs/vue3`. */
        linkComponent?: AdminLinkComponent;
        /**
         * Kosongkan agar status dibaca dari cookie `sidebar_state`. Tanpa cookie, sidebar mulai dalam mode
         * ikon di tablet (768–1023 px) dan terbuka di desktop.
         */
        defaultOpen?: boolean;
        /** Nama landmark `<nav>` sidebar untuk pembaca layar. */
        navLabel?: string;
        /** Teks skip link (tampil saat difokus dengan Tab). */
        skipLinkLabel?: string;
    }>(),
    {
        breadcrumbs: () => [],
        navLabel: 'Navigasi admin',
        skipLinkLabel: 'Lewati ke konten',
        linkComponent: 'a',
        defaultOpen: undefined,
    },
);

provideAdminLink(props.linkComponent);

/** Tablet: rentang antara breakpoint mobile primitif sidebar (768) dan `lg` Tailwind (1024). */
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1023px)';

/**
 * Nilai awal sekali saat mount (tidak ikut resize). `undefined` = serahkan ke SidebarProvider (cookie/default).
 * Pilihan user yang tersimpan di cookie selalu menang; tanpa `window` (SSR) perilaku lama.
 */
function initialOpen(): boolean | undefined {
    if (props.defaultOpen !== undefined) return props.defaultOpen;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    if (document.cookie.includes(`${SIDEBAR_COOKIE_NAME}=`)) return undefined;
    return window.matchMedia(TABLET_QUERY).matches ? false : undefined;
}

const startOpen = initialOpen();
</script>

<template>
    <SidebarProvider v-bind="startOpen === undefined ? {} : { defaultOpen: startOpen }">
        <!-- WCAG 2.4.1: elemen fokus pertama, lompat melewati sidebar & topbar. -->
        <a
            href="#admin-content"
            class="sr-only z-50 rounded-md bg-background px-4 py-2 text-sm font-medium shadow-lg ring-2 ring-ring focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
            data-testid="admin-skip-link"
        >
            {{ skipLinkLabel }}
        </a>
        <AdminSidebar :nav="nav" :user="user" :nav-label="navLabel">
            <template v-if="$slots.brand" #brand><slot name="brand" /></template>
            <template v-if="$slots['sidebar-footer']" #footer><slot name="sidebar-footer" /></template>
            <template v-if="$slots['user-menu']" #user-menu><slot name="user-menu" /></template>
        </AdminSidebar>
        <SidebarInset class="min-w-0">
            <AdminTopbar :breadcrumbs="breadcrumbs">
                <template v-if="$slots.search" #search><slot name="search" /></template>
                <template v-if="$slots['topbar-actions']" #actions><slot name="topbar-actions" /></template>
            </AdminTopbar>
            <!-- SidebarInset sudah <main>; ini hanya target skip link (tabindex -1 agar bisa menerima fokus). -->
            <div id="admin-content" tabindex="-1" class="flex flex-1 flex-col gap-6 p-4 outline-none md:p-8">
                <slot />
            </div>
        </SidebarInset>
        <AdminConfirmHost />
    </SidebarProvider>
</template>
