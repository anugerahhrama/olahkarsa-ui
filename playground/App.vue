<script setup lang="ts">
import {
    AdminBrand,
    AdminConfirmDialog,
    AdminEmptyState,
    AdminFormSection,
    AdminFormSheet,
    AdminGoalProgress,
    AdminPageHeader,
    AdminSearchTrigger,
    AdminShell,
    AdminStatCard,
    DropdownMenuItem,
    useConfirm,
    type AdminChartSeries,
    type AdminDonutSlice,
    type AdminGoal,
    type AdminNavGroup,
} from '#admin/index';
import { AdminDonutChart, AdminOverviewChart } from '#admin/charts';
import {
    AdminDataTable,
    downloadCsv,
    toCsv,
    type AdminColumnDef,
    type AdminRowSelection,
    type AdminTableDensity,
    type AdminTableExport,
    type AdminTableState,
    type AdminTableView,
} from '#admin/table';
import { Badge } from '#admin/ui/badge';
import { Input } from '#admin/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#admin/ui/card';
import { Button } from '#admin/ui/button';
import { BarChart3, Bell, CalendarX2, CircleCheck, CircleDashed, Pencil, Trash2, Briefcase, Calendar, Eye, Handshake, Inbox, LayoutGrid, LogOut, Mail, Moon, Newspaper, Plus, Sun, UsersRound } from '@lucide/vue';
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

interface Post {
    id: number;
    title: string;
    category: string;
    region: string;
    author: string;
    status: 'Terbit' | 'Draf';
    views: number;
    date: string;
}
const categories = ['Program', 'Kemitraan', 'Riset', 'Acara'];
// > 15 opsi → filter faceted otomatis mendapat kotak cari.
const regions = [
    'Aceh', 'Bali', 'Banten', 'Bengkulu', 'DI Yogyakarta', 'DKI Jakarta', 'Gorontalo', 'Jambi', 'Jawa Barat', 'Jawa Tengah',
    'Jawa Timur', 'Kalimantan Barat', 'Kalimantan Timur', 'Lampung', 'Maluku', 'NTB', 'NTT', 'Papua', 'Riau', 'Sulawesi Selatan',
];
// Facet async: daftar penulis "di server" (60 orang), dicari lewat loadOptions dengan latensi palsu.
const authorNames = Array.from({ length: 60 }, (_, i) => `${['Ani', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar'][i % 6]} ${['Santoso', 'Lestari', 'Wijaya', 'Rahma', 'Putra', 'Sari', 'Hidayat', 'Kurnia', 'Pratama', 'Utami'][Math.floor(i / 6)]}`);
const authorOptions = authorNames.map((name, i) => ({ label: name, value: `u${i + 1}` }));
// Ketik "gagal" untuk mencoba status error + Coba lagi.
const loadAuthors = (query: string, { signal }: { signal: AbortSignal }) =>
    new Promise<typeof authorOptions>((resolve, reject) => {
        const timer = setTimeout(() => {
            if (query.toLowerCase().includes('gagal')) return reject(new Error('500'));
            const q = query.trim().toLowerCase();
            resolve(authorOptions.filter((o) => o.label.toLowerCase().includes(q)).slice(0, 10));
        }, 400);
        signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('aborted', 'AbortError'));
        });
    });
const posts: Post[] = Array.from({ length: 32 }, (_, i) => ({
    id: i + 1,
    title: ['Pelatihan UMKM', 'Kolaborasi CSR', 'Laporan dampak', 'Lokakarya desa', 'Forum mitra'][i % 5] + ` #${i + 1}`,
    category: categories[i % 4]!,
    region: regions[(i * 7) % regions.length]!,
    author: authorOptions[(i * 11) % authorOptions.length]!.value,
    status: i % 3 === 0 ? 'Draf' : 'Terbit',
    views: (i * 137) % 2400,
    date: `2026-${String(11 - (i % 11)).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
}));
const postColumns: AdminColumnDef<Post>[] = [
    { accessorKey: 'title', header: 'Judul', size: 220 },
    { accessorKey: 'category', header: 'Kategori', meta: { filter: {} } },
    { accessorKey: 'region', header: 'Wilayah', meta: { filter: { options: regions.map((r) => ({ label: r, value: r })) } } },
    {
        accessorKey: 'author',
        header: 'Penulis',
        cell: ({ getValue }) => authorOptions.find((o) => o.value === getValue())?.label ?? '',
        meta: { filter: { loadOptions: loadAuthors }, csv: (r) => authorOptions.find((o) => o.value === r.author)?.label },
    },
    {
        accessorKey: 'status',
        header: 'Status',
        meta: { filter: { options: [{ label: 'Terbit', value: 'Terbit', icon: CircleCheck }, { label: 'Draf', value: 'Draf', icon: CircleDashed }] } },
    },
    { accessorKey: 'views', header: 'Dilihat', cell: ({ getValue }) => (getValue() as number).toLocaleString('id-ID') },
    { accessorKey: 'date', header: 'Tanggal' },
];

// Mode server: opsi filter wajib dideklarasikan (data lengkap tidak ada di klien).
const serverColumns: AdminColumnDef<Post>[] = postColumns.map((c) =>
    'accessorKey' in c && c.accessorKey === 'category'
        ? { ...c, meta: { filter: { options: categories.map((k) => ({ label: k, value: k })) } } }
        : c,
);

const postList = ref<Post[]>(posts);

const selection = ref<AdminRowSelection>({});
const view = ref<Partial<AdminTableView>>({ columnPinning: { left: ['title'] } });
const density = ref<AdminTableDensity>('normal');
const lastAction = ref('');
const onAction = (msg: string) => (lastAction.value = msg);

const categorySheet = ref(false);
const categoryName = ref('');
const saveCategory = () => new Promise<void>((resolve) => setTimeout(resolve, 800)).then(() => onAction(`kategori ${categoryName.value} disimpan`));

// Konfirmasi imperatif: dialog menunggu "API" (800 ms) sebelum tertutup.
const confirm = useConfirm();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function removePost(post: Post) {
    const ok = await confirm({
        title: `Hapus “${post.title}”?`,
        description: 'Berita akan dihapus permanen dan tidak bisa dikembalikan.',
        action: () => wait(800),
    });
    if (!ok) return onAction(`batal hapus ${post.title}`);
    postList.value = postList.value.filter((p) => p.id !== post.id);
    onAction(`hapus ${post.title}`);
}
function removeSelected(clear: () => void) {
    const ids = new Set(Object.keys(selection.value).filter((k) => selection.value[k]));
    postList.value = postList.value.filter((p) => !ids.has(String(p.id)));
    onAction(`hapus ${ids.size} berita`);
    clear();
}

// Contoh mode server: "API" disimulasikan dengan setTimeout.
const serverRows = ref<Post[]>([]);
const serverTotal = ref(0);
const serverLoading = ref(false);
function fetchPosts(state: AdminTableState) {
    serverLoading.value = true;
    setTimeout(() => {
        let rows = filterPosts(state);
        const sort = state.sorting[0];
        if (sort) {
            const key = sort.id as keyof Post;
            rows = [...rows].sort((a, b) => (a[key] > b[key] ? 1 : -1) * (sort.desc ? -1 : 1));
        }
        const { pageIndex, pageSize } = state.pagination;
        serverTotal.value = rows.length;
        serverRows.value = rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
        serverLoading.value = false;
    }, 600);
}
function filterPosts(state: AdminTableState) {
    return posts.filter(
        (p) =>
            p.title.toLowerCase().includes(state.globalFilter.toLowerCase()) &&
            state.columnFilters.every((f) => (f.value as string[]).includes(String(p[f.id as keyof Post]))),
    );
}
// Ekspor server: app mengambil SEMUA baris sesuai state (di sini disimulasikan), lalu memakai helper paket.
function exportPosts({ state, columns }: AdminTableExport) {
    const rows = filterPosts(state).map((p) => columns.map((c) => p[c.id as keyof Post]));
    downloadCsv('arsip-berita.csv', toCsv(columns.map((c) => c.label), rows));
    onAction(`ekspor ${rows.length} baris arsip`);
}
fetchPosts({ sorting: [], globalFilter: '', pagination: { pageIndex: 0, pageSize: 5 }, columnFilters: [] });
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
        <Card>
            <CardHeader>
                <CardTitle>Berita terbaru</CardTitle>
                <CardDescription>Mode client — filter faceted, menu Kolom (sembunyi/sematkan), lebar kolom bisa digeser, header menempel, CSV, seleksi, menu ⋯, expand</CardDescription>
            </CardHeader>
            <CardContent>
                <p v-if="lastAction" class="mb-3 text-xs text-muted-foreground" data-testid="last-action">Aksi terakhir: {{ lastAction }}</p>
                <AdminDataTable
                    v-model:selection="selection"
                    v-model:view="view"
                    resizable
                    sticky-header
                    max-height="28rem"
                    exportable
                    csv-filename="berita.csv"
                    :columns="postColumns"
                    :data="postList"
                    :loading="loading"
                    :row-key="(p) => String(p.id)"
                    :density="density"
                    selectable
                    search-placeholder="Cari berita…"
                    @row-click="(p) => onAction(`buka ${p.title}`)"
                >
                    <template #toolbar>
                        <Button variant="outline" size="sm" @click="density = density === 'normal' ? 'compact' : 'normal'">
                            {{ density === 'normal' ? 'Rapatkan' : 'Longgarkan' }}
                        </Button>
                    </template>
                    <template #bulk-actions="{ count, clear }">
                        <AdminConfirmDialog
                            :title="`Hapus ${count} berita?`"
                            description="Semua berita terpilih akan dihapus permanen."
                            :confirm-text="`Hapus ${count}`"
                            @confirm="removeSelected(clear)"
                        >
                            <template #trigger>
                                <Button variant="destructive" size="sm"><Trash2 /> Hapus</Button>
                            </template>
                        </AdminConfirmDialog>
                    </template>
                    <template #empty>
                        <AdminEmptyState :bordered="false" :icon="Newspaper" title="Tidak ada berita" description="Coba ubah kata kunci atau filter." />
                    </template>
                    <template #cell-status="{ value }">
                        <Badge :variant="value === 'Terbit' ? 'default' : 'secondary'">{{ value }}</Badge>
                    </template>
                    <template #expanded="{ row }">
                        <p class="text-sm text-muted-foreground">
                            Ringkasan “{{ row.title }}” — kategori {{ row.category }}, dilihat {{ row.views.toLocaleString('id-ID') }} kali sejak {{ row.date }}.
                        </p>
                    </template>
                    <template #row-actions="{ row }">
                        <DropdownMenuItem @select="onAction(`edit ${row.title}`)"><Pencil /> Edit</DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" @select="removePost(row)"><Trash2 /> Hapus</DropdownMenuItem>
                    </template>
                </AdminDataTable>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Arsip berita</CardTitle>
                <CardDescription>Mode server — data diambil ulang dari update:state (simulasi 600 ms)</CardDescription>
            </CardHeader>
            <CardContent>
                <AdminDataTable
                    mode="server"
                    exportable
                    :columns="serverColumns"
                    :data="serverRows"
                    :total="serverTotal"
                    :loading="serverLoading"
                    :page-sizes="[5, 10, 20]"
                    @update:state="fetchPosts"
                    @export="exportPosts"
                />
            </CardContent>
        </Card>
        <div class="grid gap-4 xl:grid-cols-3">
            <AdminEmptyState
                class="xl:col-span-1"
                :icon="CalendarX2"
                title="Belum ada agenda"
                description="Agenda yang dijadwalkan akan tampil di sini."
            >
                <template #actions>
                    <Button variant="ghost"><Plus /> Tambah agenda</Button>
                </template>
            </AdminEmptyState>
            <Card class="xl:col-span-2">
                <CardHeader>
                    <CardTitle>Kategori berita</CardTitle>
                    <CardDescription>AdminFormSheet — form pendek di Sheet, Enter submit, simulasi simpan 800 ms</CardDescription>
                </CardHeader>
                <CardContent>
                    <AdminFormSheet
                        v-model:open="categorySheet"
                        title="Tambah kategori"
                        description="Kategori dipakai untuk mengelompokkan berita."
                        :action="saveCategory"
                        @cancel="onAction('form kategori dibatalkan')"
                    >
                        <template #trigger>
                            <Button><Plus /> Tambah kategori</Button>
                        </template>
                        <label class="grid gap-2 text-sm font-medium">Nama <Input v-model="categoryName" required placeholder="mis. Riset" /></label>
                        <label class="grid gap-2 text-sm font-medium">Slug <Input placeholder="riset" /></label>
                        <label class="grid gap-2 text-sm font-medium">Deskripsi <Input placeholder="Opsional" /></label>
                    </AdminFormSheet>
                </CardContent>
            </Card>
        </div>
        <AdminPageHeader title="Pengaturan" description="Contoh AdminFormSection (split & stacked)." />
        <AdminFormSection title="Profil" description="Nama dan email yang tampil di dashboard.">
            <label class="grid gap-2 text-sm font-medium">Nama <Input default-value="Siti Nur Aisyah" /></label>
            <label class="grid gap-2 text-sm font-medium">Email <Input type="email" default-value="siti@olahkarsa.com" /></label>
            <template #actions>
                <Button variant="outline">Batal</Button>
                <Button @click="onAction('simpan profil')">Simpan</Button>
            </template>
        </AdminFormSection>
        <AdminFormSection layout="stacked" title="Keamanan" description="Ganti kata sandi akun admin.">
            <label class="grid gap-2 text-sm font-medium">Kata sandi baru <Input type="password" autocomplete="new-password" /></label>
            <template #actions>
                <Button @click="onAction('simpan keamanan')">Perbarui</Button>
            </template>
        </AdminFormSection>
    </AdminShell>
</template>
