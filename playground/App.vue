<script setup lang="ts">
import {
    AdminBrand,
    AdminDonutChart,
    AdminGoalProgress,
    AdminOverviewChart,
    AdminPageHeader,
    AdminSearchTrigger,
    AdminShell,
    AdminStatCard,
    DropdownMenuItem,
    type AdminChartSeries,
    type AdminDonutSlice,
    type AdminGoal,
    type AdminNavGroup,
} from '#admin/index';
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

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const rupiah = (v: number) => `Rp${(v / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
const overview: AdminChartSeries[] = [
    { key: 'revenue', label: 'Pendapatan', format: rupiah, data: [42, 48, 45, 61, 58, 72, 69, 80, 77, 91, 88, 104].map((v) => v * 1_000_000) },
    { key: 'orders', label: 'Pesanan', color: 3, data: [120, 132, 128, 150, 147, 171, 165, 190, 184, 210, 205, 236] },
    { key: 'profit', label: 'Profit', color: 5, format: rupiah, data: [8, 11, 9, 15, 13, 19, 17, 22, 20, 27, 25, 31].map((v) => v * 1_000_000) },
];
const activeSeries = ref('revenue');
const traffic: AdminDonutSlice[] = [
    { label: 'Pencarian organik', value: 5420 },
    { label: 'Langsung', value: 3180 },
    { label: 'Media sosial', value: 2240 },
    { label: 'Referral', value: 1060 },
    { label: 'Email', value: 580 },
];
const goals: AdminGoal[] = [
    { label: 'Pendapatan', value: 104_000_000, target: 120_000_000, format: rupiah },
    { label: 'Leads baru', value: 38, target: 50 },
    { label: 'Berita terbit', value: 9, target: 8 },
];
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
        <div class="grid gap-4 xl:grid-cols-3">
            <AdminOverviewChart
                v-model:active="activeSeries"
                class="xl:col-span-2"
                title="Overview"
                description="Performa bulanan tahun 2026"
                :labels="months"
                :series="overview"
                :loading="loading"
            />
            <AdminDonutChart title="Sumber trafik" description="30 hari terakhir" :slices="traffic" center-label="kunjungan" :loading="loading" />
        </div>
        <div class="grid gap-4 xl:grid-cols-3">
            <AdminGoalProgress title="Target bulanan" description="November 2026" :goals="goals" :loading="loading" />
        </div>
    </AdminShell>
</template>
