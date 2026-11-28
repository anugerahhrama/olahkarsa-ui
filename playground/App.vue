<script setup lang="ts">
import { AdminBrand, AdminPageHeader, AdminSearchTrigger, AdminShell, AdminStatCard, DropdownMenuItem, type AdminNavGroup } from '#admin/index';
import { Button } from '#admin/ui/button';
import { BarChart3, Bell, Briefcase, Calendar, Eye, Handshake, Inbox, LayoutGrid, LogOut, Mail, Moon, Newspaper, Plus, Sun, UsersRound } from '@lucide/vue';
import { computed, ref } from 'vue';

const path = ref(location.hash.slice(1) || '/admin');
window.addEventListener('hashchange', () => (path.value = location.hash.slice(1) || '/admin'));

const nav = computed<AdminNavGroup[]>(() =>
    [
        {
            label: 'Overview',
            items: [
                { title: 'Dashboard', href: '/admin', icon: LayoutGrid },
                { title: 'Analitik', href: '/admin/analytics', icon: BarChart3 },
            ],
        },
        {
            label: 'Konten',
            items: [
                { title: 'Berita', href: '/admin/news', icon: Newspaper },
                { title: 'Portofolio', href: '/admin/portfolios', icon: Briefcase },
                { title: 'Partner', href: '/admin/partners', icon: Handshake },
                { title: 'Pimpinan', href: '/admin/leaders', icon: UsersRound },
            ],
        },
        {
            label: 'Leads',
            items: [
                { title: 'Kontak masuk', href: '/admin/leads', icon: Inbox, badge: 4 },
                { title: 'Newsletter', href: '/admin/newsletter', icon: Mail },
            ],
        },
        {
            label: 'Lainnya',
            defaultOpen: false,
            items: [{ title: 'Agenda', href: '/admin/calendar', icon: Calendar }],
        },
    ].map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, href: `#${i.href}`, active: path.value === i.href })) })),
);

const dark = ref(false);
const toggleDark = () => {
    dark.value = !dark.value;
    document.documentElement.classList.toggle('dark', dark.value);
};
const loading = ref(false);
const searchCount = ref(0);
</script>

<template>
    <AdminShell
        :nav="nav"
        :user="{ name: 'Siti Nur Aisyah', email: 'siti@olahkarsa.com', role: 'Admin' }"
    >
        <template #brand>
            <AdminBrand name="Olahkarsa" subtitle="Dashboard" href="#/admin">
                <template #logo><span class="text-xs font-bold">OK</span></template>
            </AdminBrand>
        </template>
        <template #search>
            <AdminSearchTrigger placeholder="Cari apa saja…" @open="searchCount++" />
        </template>
        <template #topbar-actions>
            <Button class="hidden sm:inline-flex"><Plus /> Berita baru</Button>
            <Button variant="ghost" size="icon" aria-label="Ganti tema" @click="toggleDark">
                <Sun v-if="dark" /><Moon v-else />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Notifikasi"><Bell /></Button>
        </template>
        <template #user-menu>
            <DropdownMenuItem><LogOut /> Keluar</DropdownMenuItem>
        </template>

        <AdminPageHeader title="Dashboard" description="Selamat datang kembali, Siti. Ini ringkasan aktivitas situs hari ini.">
            <template #actions>
                <span v-if="searchCount" class="text-xs text-muted-foreground">pencarian dibuka {{ searchCount }}×</span>
                <Button variant="outline" @click="loading = !loading">Muat ulang</Button>
            </template>
        </AdminPageHeader>
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard label="Pengunjung" value="12.480" :delta="12.5" delta-label="dari bulan lalu" :icon="Eye" tone="primary" :trend="[8, 9, 7, 10, 9, 11, 10, 12, 11, 13, 12, 14]" :loading="loading" />
            <AdminStatCard label="Kontak masuk" value="38" :delta="-4.2" delta-label="dari bulan lalu" :icon="Inbox" tone="error" :trend="[14, 15, 13, 12, 13, 11, 12, 10, 11, 10, 9, 10]" :loading="loading" />
            <AdminStatCard label="Berita terbit" value="9" :delta="0" delta-label="dari bulan lalu" :icon="Newspaper" tone="success" :trend="[3, 4, 3, 5, 4, 4, 5, 4, 5, 5, 4, 5]" :loading="loading" />
            <AdminStatCard label="Pelanggan newsletter" value="1.204" :delta="24.7" delta-label="dari bulan lalu" :icon="Mail" tone="warning" :trend="[4, 5, 5, 6, 6, 7, 7, 8, 9, 9, 10, 12]" :loading="loading" />
        </div>
    </AdminShell>
</template>
