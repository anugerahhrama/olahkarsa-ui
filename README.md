# @olahkarsa/ui

Design tokens dan (mulai v0.2) komponen bersama untuk semua app Olahkarsa: Group, Consulting, Blog, Event, dan Report.

Keputusan brand dan alasannya ada di [docs/DECISIONS.md](docs/DECISIONS.md). Bahasa visual remake UI (Fase 2) ada di [docs/DESIGN-LANGUAGE.md](docs/DESIGN-LANGUAGE.md), dengan acuan visual di [docs/mockup/index.html](docs/mockup/index.html).

## Pasang

```jsonc
// package.json app
"dependencies": {
    "@olahkarsa/ui": "github:anugerahhrama/olahkarsa-ui#v0.5.0"
}
```

```css
/* resources/css/app.css */
@import '@olahkarsa/ui/fonts.css';
@import 'tailwindcss';
@import 'tw-animate-css';
@import '@olahkarsa/ui/tokens.css';

/* blok @theme, :root, dan .dark lokal dihapus. Isinya sudah ada di tokens.css */
```

Butuh Tailwind CSS v4.

## Isi token

| Kelompok | Contoh utility |
|---|---|
| Brand (D-11) | `bg-brand` (logo, ikon, ring), `bg-brand-action` (tombol, tautan), `bg-brand-deep` (hero, judul section), `stroke-brand-sky`, `bg-brand-surface`, `border-brand-border`, `bg-brand-glow`, `bg-brand-gradient` (gradasi logo) |
| Aksen kuning (hanya "berikutnya/terbaru") | `bg-brand-accent`, `decoration-brand-accent` |
| Tipografi (D-13, D-16) | `text-display md:text-display-lg` (hero), `text-heading` (section), `text-heading-sm`, `text-title` (kartu), `text-body`, `text-meta` (isi 300). Satu kelas sudah membawa leading, tracking, dan weight |
| Whitespace (D-13) | `container-page` (1280px + gutter 16→24px), `section-y` (96→128px), `max-w-content`, `px-gutter`, `mb-section-head` (48px), `p-card` / `gap-card` (24px) |
| Neutral Figma | `text-ink-100`, `text-ink-70`, `border-ink-30` |
| Semantik shadcn | `bg-primary`, `text-primary-strong`, `bg-muted`, `text-muted-foreground`, `border-border` |
| Status | `bg-success-surface text-success-pressed`, `bg-error`, `bg-warning-surface`, `bg-info` |
| Radius | `rounded-lg` (8px, 14px di landing), `rounded-xl` (`--radius` + 4px), `rounded-btn` (12px) |

### Tema landing (D-15)

Situs landing memakai komponen shadcn-vue apa adanya. Brand masuk lewat kelas `theme-landing`, yang mengganti `--primary` (`brand-action`), `--secondary`, `--accent`, `--ring`, dan `--radius` (14px), serta memberi shadow tombol (D-16) dan hover kartu.

```vue
<!-- root layout landing -->
<div class="theme-landing">…</div>
<!-- konten portal (Dialog, Sheet, DropdownMenu, Popover) berada di luar root: beri kelas yang sama -->
<DialogContent class="theme-landing">…</DialogContent>
```

Admin tidak memakai kelas ini dan tetap memakai `:root`/`.dark`.

Dua varian landing (v0.3.1):

```vue
<!-- kartu kaca di atas latar gradien/kontur -->
<Card data-surface="glass">…</Card>
<!-- komponen di latar brand gelap (panel kontak, CTA): primary putih, border/input transparan -->
<form class="theme-landing-inverse">…</form>
```

`ok-group-app`: setelah naik ke tag ini, hapus salinan `.theme-landing-inverse` dan aturan `[data-surface='glass']` dari `resources/css/app.css`.

### Migrasi dari v0.1

- `brand-deep` kini `#003875` (sebelumnya `#004AFF`). Ujung gradasi logo pindah ke `brand-logo-end`, dan `bg-brand-gradient` tidak berubah tampilannya.
- `brand-hover` dan `brand-pressed` **deprecated** (dihapus di v1.0). Keduanya sekarang alias ke `brand-action` dan `brand-deep`.
- `brand-surface`, `brand-border`, dan `brand-accent` bergeser ke nilai D-11 (`#F8FCFF`, `#BEDEFD`, `#FFB800`).
- Alias `primary-main/hover/pressed/border/surface` untuk ok-group-app tidak berubah.
- `fonts.css` kini memuat weight 300.

## Komponen landing (`@olahkarsa/ui/landing`)

`SiteNav`, `SiteFooter`, `ContourHero`, `ContentCard`, dan `HighlightCard` untuk semua situs landing (D-18, D-21). Paket mengirim source `.vue`; syaratnya sama dengan admin (Vue 3.5, Vite, Tailwind v4, `reka-ui`, `@lucide/vue`, `@vueuse/core`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`).

```css
/* resources/css/app.css */
@import '@olahkarsa/ui/landing.css'; /* Tailwind memindai kelas komponen paket */
```

```vue
<script setup lang="ts">
import { Link, usePage } from '@inertiajs/vue3';
import { provideSiteLink, SiteFooter, SiteNav, type SiteNavItem } from '@olahkarsa/ui/landing';
import { computed } from 'vue';

provideSiteLink(Link); // tanpa ini tautan memakai <a> biasa

const page = usePage();
const items = computed<SiteNavItem[]>(() =>
    [
        { key: 'home', label: 'Home', href: '/' },
        { key: 'about', label: 'About Us', href: '/about' },
        { key: 'insight', label: 'Insight', href: '/insight' },
    ].map((item) => ({ ...item, active: page.url === item.href })),
);
</script>

<template>
    <div class="theme-landing">
        <!-- transparent: di atas hero gelap (inverse) sampai halaman di-scroll -->
        <SiteNav :items="items" product-name="Group" :transparent="page.component === 'Home'" :cta="{ label: 'Contact Us', href: '#contact' }">
            <template #brand><img src="/logo.svg" alt="Olahkarsa" class="h-8" /></template>
            <template #actions><LanguageSwitcher /></template>
            <template #item-insight="{ mobile, close }"><InsightMegaMenu :mobile="mobile" @navigate="close" /></template>
            <template #mobile-footer="{ close }"><LanguageSwitcher mobile @change="close" /></template>
        </SiteNav>
        <main><slot /></main>
        <SiteFooter
            headline="Stay Ahead in Sustainability."
            :sections="[{ title: 'Head Office', text: 'Summarecon Bandung…' }]"
            :legal-links="[{ label: 'Privacy Policy', href: '/privacy' }]"
            :socials="[{ label: 'LinkedIn', href: 'https://linkedin.com/company/…', icon: LinkedinIcon }]"
            copyright="OLAHKARSA GROUP HOLDING. All rights reserved."
        >
            <template #brand><img src="/logo.svg" alt="Olahkarsa" class="h-10" /></template>
            <template #aside><NewsletterForm /></template>
        </SiteFooter>
    </div>
</template>
```

- `SiteNav` — props `items`, `productName`, `homeHref`, `cta`, `transparent`, `scrollThreshold` (20), label a11y (`navLabel`, `menuLabel`, `menuTitle`). Slot `brand`, `actions`, `item-<key>` (`{ item, mobile, close }`), `mobile-footer` (`{ close }`). Header ber-`data-tone="dark|light"`.
- `SiteFooter` — props `headline`, `tagline`, `sections` (`{ title, text?, links? }`, maks. 4 kolom), `legalLinks`, `socials` (`{ label, href, icon? }`; lucide tidak punya ikon brand, jadi app mengoper komponen ikonnya), `copyright`, `year`, `homeHref`. Slot `brand`, `aside`.
- `ContourHero` — hero kartu Deep berpola kontur. Props `title`, `description`, `seed` (7; bedakan per halaman), `as` (`h1`/`h2`), `hashtag` + `hashtagCaption` (pill kuning), `stats` (`{ value, label }[]`). Slot `title`, `default`, `actions` (pakai `Button variant="secondary"` untuk tombol terang). Garis kontur tergambar sekali; `prefers-reduced-motion` mematikannya.
- `ContentCard` — kartu event/laporan/artikel di atas `Card`. Props `title`, `href` + `target` (seluruh kartu jadi area klik), `description`, `eyebrow`, `image`, `imageAlt` (''), `media` (`photo` 16:9 / `document` sampul 4:3), `titleTag` (`h3`). Slot `image`, `meta`, `footer`.
- `HighlightCard` — event berikutnya / laporan terbaru, dua kolom mulai `lg`. Props `title`, `description`, `href`, `image`, `imageAlt`, `media` (`photo` / `cover`), `titleTag` (`h2`). Slot `eyebrow`, `image`, `meta`, `default`, `actions`.
- `contourPaths(seed)` — generator garis kontur (murni, deterministik) kalau app butuh peta kontur di tempat lain.
- Playground: `npm run dev` lalu buka `/landing.html`.

## Admin dashboard (`@olahkarsa/ui/admin`)

Komponen Vue untuk admin semua app, dengan pola ala Zenith yang dibangun sendiri (kode dan aset template tidak disalin): `AdminShell` (sidebar dengan grup yang bisa dilipat, top bar, breadcrumb, menu user), `AdminBrand`, `AdminSearchTrigger` (⌘K), `AdminPageHeader`, `AdminStatCard` (chip ikon bertone + sparkline), `AdminSparkline`, serta chart dashboard: `AdminOverviewChart` (area chart bulanan dengan tab per series), `AdminDonutChart` (donut + legenda persen), dan `AdminGoalProgress` (progress capaian target), serta `AdminDataTable` (tabel client/server). Paket mengirim source `.vue`, yang di-compile Vite di app. Alasannya ada di D-17.

Syarat app: Vue 3.5, Vite, Tailwind v4, dan peer dependency berikut.

```bash
npm i reka-ui @lucide/vue @vueuse/core class-variance-authority clsx tailwind-merge tw-animate-css
# hanya kalau memakai @olahkarsa/ui/admin/charts:
npm i @unovis/vue @unovis/ts
# hanya kalau memakai @olahkarsa/ui/admin/table:
npm i @tanstack/vue-table
```

Komponen yang butuh peer opsional berat punya subpath sendiri, jadi app yang tidak memasang Unovis atau TanStack tetap bisa memakai `@olahkarsa/ui/admin`:

| Impor | Isi | Peer tambahan |
|---|---|---|
| `@olahkarsa/ui/admin` | Shell, nav, kartu, sparkline, `AdminGoalProgress`, helper `chartColor`/`donutPercents`/`progressPercent`/`achievementPercent`, tipe chart | — |
| `@olahkarsa/ui/admin/charts` | `AdminOverviewChart`, `AdminDonutChart` | `@unovis/vue`, `@unovis/ts` |
| `@olahkarsa/ui/admin/table` | `AdminDataTable`, `toCsv`, `downloadCsv`, `columnLabel`, `pageCount`, `pageRangeText`, `valueUpdater`, tipe tabel (`AdminColumnDef`, `AdminTableState`, `AdminTableView`, …) | `@tanstack/vue-table` |

```ts
import { AdminShell, AdminStatCard } from '@olahkarsa/ui/admin';
import { AdminOverviewChart } from '@olahkarsa/ui/admin/charts';
import { AdminDataTable, type AdminColumnDef } from '@olahkarsa/ui/admin/table';
```

```css
/* resources/css/app.css (lanjutan dari blok Pasang) */
@import '@olahkarsa/ui/admin.css'; /* Tailwind memindai kelas komponen paket */

/* Base layer standar shadcn. Biasanya sudah ada di app starter kit Laravel. */
@layer base {
    * { @apply border-border outline-ring/50; }
    body { @apply bg-background text-foreground font-sans; }
}
```

```vue
<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { AdminBrand, AdminPageHeader, AdminSearchTrigger, AdminShell, AdminStatCard, DropdownMenuItem, type AdminNavGroup } from '@olahkarsa/ui/admin';
import { Eye, LayoutGrid, Newspaper } from '@lucide/vue';

const nav: AdminNavGroup[] = [
    { label: 'Overview', items: [{ title: 'Dashboard', href: '/admin', icon: LayoutGrid, active: true }] },
    { label: 'Konten', items: [{ title: 'Berita', href: '/admin/news', icon: Newspaper, badge: 3 }] },
    { label: 'Lainnya', defaultOpen: false, items: [/* … */] },
];
</script>

<template>
    <AdminShell :nav="nav" :user="{ name: 'Siti', role: 'Admin' }" :link-component="Link">
        <template #brand><AdminBrand name="Olahkarsa" subtitle="Dashboard" href="/admin" /></template>
        <template #search><AdminSearchTrigger placeholder="Cari…" @open="paletteOpen = true" /></template>
        <template #topbar-actions>…tombol aksi, tema, notifikasi…</template>
        <template #user-menu><DropdownMenuItem @click="logout">Keluar</DropdownMenuItem></template>
        <AdminPageHeader title="Dashboard" description="Ringkasan 30 hari terakhir" />
        <AdminStatCard label="Pengunjung" value="12.480" :delta="12.5" delta-label="dari bulan lalu" :icon="Eye" tone="primary" :trend="[8, 9, 7, 10, 12]" />
    </AdminShell>
</template>
```

- **Router:** paket tidak bergantung pada Inertia. Oper `Link` lewat `link-component` (default `<a>`). Status `active` tiap item nav ditentukan app.
- **Slot `AdminShell`:** `default` (isi halaman), `brand`, `search`, `topbar-actions`, `user-menu`, dan `sidebar-footer`.
- **Grup nav** berlabel bisa dilipat (`collapsible: false` untuk mematikan, `defaultOpen: false` untuk tertutup di awal). Saat sidebar diciutkan ke ikon, semua item tetap tampil.
- **Sidebar di tablet:** tanpa cookie `sidebar_state` dan tanpa prop `default-open`, sidebar mulai dalam mode ikon di 768–1023 px dan terbuka di desktop. Pilihan user tetap disimpan di cookie.
- **Pencarian:** `AdminSearchTrigger` hanya memancarkan `open` (klik atau ⌘K/Ctrl+K). Command palette disediakan app.
- **Aksesibilitas (WCAG 2.1 AA):**
  - `AdminShell` merender skip link "Lewati ke konten" (`skip-link-label`) menuju `#admin-content`, dan menu sidebar ada di landmark `<nav>` (`nav-label`, default "Navigasi admin"). Isi halaman tidak perlu `<main>` sendiri.
  - Badge nav: isi `badgeLabel` (mis. `'belum dibaca'`), supaya tautan dibacakan "Kontak masuk, 4 belum dibaca".
  - `AdminOverviewChart` menyediakan tabel data `sr-only` untuk series aktif (`period-label`, default "Periode").
  - `AdminDataTable`: `row-label="(row) => row.title"` membuat label kontrol per baris bisa dibedakan ("Aksi: Judul"), dan memberi nama baris yang bisa diklik.
  - `CardTitle` default `<h2>`, karena kartu biasanya langsung di bawah judul halaman. Untuk kartu bersarang, pakai `as="h3"`.
- **`tone`** pada `AdminStatCard`: `primary` · `success` · `warning` · `error` · `info`, dipetakan ke token status di `tokens.css`. Di bawah `sm` kartu diringkas (tanpa chip ikon dan sparkline), jadi grid KPI bisa `grid-cols-2` sejak ponsel. Delta diformat `id-ID` (`+12,5%`), dan warna teksnya memakai tingkat `*-pressed` supaya lulus AA.
- **Chart:** `AdminOverviewChart` menerima `labels` (sumbu X) dan `series` (`{ key, label, data, format?, color? }`, satu tab per series; `v-model:active` opsional). Total di kartu = jumlah deret aktif. `AdminDonutChart` menerima `slices` (`{ label, value, color? }`). `AdminGoalProgress` menerima `goals` (`{ label, value, target, format? }`). Bar penuh di 100%, sedangkan label menampilkan capaian sebenarnya (9 dari 8 → "113%") plus teks `exceeded-label` (default "Terlampaui"). `color` = 1–5 → token `--chart-1…5`; tanpa `color`, warna urut posisi.
- **Tabel lanjutan (`AdminDataTable`):**
  - *Filter faceted:* tambahkan `meta: { filter: { options: [{ label, value, icon? }] } }` di kolom. Tombol filter muncul di toolbar. Mode client menampilkan jumlah per opsi; kalau `options` kosong, opsi diambil dari nilai unik. Mode server **wajib** mendeklarasikan `options`, dan filter dikirim di `update:state` sebagai `columnFilters: [{ id, value: string[] }]`.
  - *Facet async:* untuk opsi yang banyak (penulis, organisasi), isi `meta.filter.loadOptions: (query, { signal }) => Promise<{ label, value, icon? }[]>`. Fungsi ini dipanggil saat popover dibuka (query `''`) dan tiap kata kunci berubah, setelah jeda `debounce` (default 300 ms). Request lama dibatalkan lewat `signal`, dan hasil basi diabaikan. Kotak cari selalu tampil, jumlah per opsi tidak ditampilkan, dan hasil tidak disaring lagi di klien. Opsi terpilih tetap tampil di atas walau tidak ada di hasil. Untuk nilai terpilih dari state awal (mis. URL), berikan labelnya lewat `options`. Contoh: `loadOptions: (q, { signal }) => fetch('/api/penulis?q=' + encodeURIComponent(q), { signal }).then((r) => r.json())`.
  - *Kolom:* tombol **Kolom** (`column-toggle`, default aktif) untuk menyembunyikan dan menyematkan kolom kiri/kanan. `resizable` membuat lebar kolom bisa digeser. Kolom ber-`size` memakai lebar itu, sedangkan kolom tanpa `size` berbagi sisa lebar tabel (minimal 100 px) sampai digeser. Klik dua kali mengembalikan lebar awal. Kolom angka: `meta: { align: 'end' }` membuat header dan sel rata kanan dengan `tabular-nums`. Semuanya ada di `v-model:view` (`columnVisibility`, `columnPinning`, `columnSizing`). View ini terpisah dari `update:state`, jadi tidak memicu query ulang, dan app bebas menyimpannya (mis. localStorage). Di layar kecil, sematkan seperlunya saja karena kolom tersemat tidak ikut tergulir.
  - *Header menempel:* `sticky-header` + `max-height="32rem"`. Batas tinggi hanya berlaku mulai `lg` dan tidak melebihi tinggi viewport. Di bawah `lg` tabel ikut gulir halaman, jadi tidak ada area gulir bersarang.
  - *CSV:* `exportable` (+ `csv-filename`, `csv-delimiter`). Mode client mengunduh semua baris terfilter & terurut dari kolom yang tampil. Nama kolom diambil dari `meta.label` → `header` → `id`, dan nilainya dari `meta.csv(row)` kalau ada. Mode server memancarkan `export` (`{ state, columns }`): app mengambil semua baris lalu memanggil `downloadCsv(nama, toCsv(columns.map((c) => c.label), rows))`. `toCsv` meng-escape sel yang diawali `= + - @` supaya tidak dieksekusi sebagai formula Excel.
- **Konfirmasi:** `const confirm = useConfirm(); if (await confirm({ title: 'Hapus berita?', description, confirmText?, cancelText?, tone?, action? })) …`. Hasilnya `true` kalau dikonfirmasi, `false` kalau dibatalkan, ditekan Esc, atau digantikan panggilan baru. `action` boleh async: tombol akan loading dan dialog baru tertutup setelah selesai. Kalau `action` reject, dialog tetap terbuka (tampilkan error sendiri, misalnya dengan toast). `AdminShell` sudah memasang `<AdminConfirmHost />`. Tanpa shell, pasang sekali di root app. State-nya global per modul, jadi tidak untuk SSR. Versi deklaratif: `<AdminConfirmDialog v-model:open title="…" :action="hapus" @confirm @cancel>` dengan slot `trigger` dan `default`. `tone` default `destructive`, teks default `Hapus`/`Batal`.
- **Form:** `<AdminFormSection title description? layout="split|stacked">` berisi field (slot `default`), `actions` (footer kartu, rata kanan), dan `aside`. `split` = judul di kiri dan kartu di kanan mulai `md`.
- **Form sheet:** `<AdminFormSheet v-model:open title description? :action submit-text? cancel-text? submit-disabled? @submit @cancel @error>` untuk form create/edit pendek (± ≤ 6 field), muncul dari kanan. Field diisi lewat slot `default`, tombol pembuka lewat slot `trigger`. Isinya `<form>`, jadi Enter men-submit dan validasi native (`required`) ikut jalan. `action` boleh async: selama berjalan tombol loading dan sheet tidak bisa ditutup. Kalau reject, sheet tetap terbuka dan memancarkan `error`. State form milik app (tidak di-reset saat sheet ditutup). Lebar default `sm:max-w-md`, bisa diganti lewat `class`. Form panjang → halaman sendiri dengan `AdminFormSection`.
- **Kosong:** `<AdminEmptyState title description? :icon>` dengan slot `actions` dan `default`. Di dalam tabel/kartu pakai `:bordered="false"`, misalnya slot `#empty` milik `AdminDataTable`.
- **Status sidebar** disimpan di cookie `sidebar_state`. Untuk SSR, oper `:default-open`.
- **Tema** memakai `:root`/`.dark` dari `tokens.css`. Dark mode aktif lewat kelas `.dark` di `<html>`.

### Migrasi admin dari v0.2

Impor berikut pindah dari `@olahkarsa/ui/admin` (breaking):

- `AdminOverviewChart`, `AdminDonutChart` → `@olahkarsa/ui/admin/charts`
- `AdminDataTable`, `pageCount`, `pageRangeText`, `valueUpdater`, serta tipe `AdminColumnDef`, `AdminSortingState`, `AdminTablePagination`, `AdminTableState`, `AdminTableLabels`, `AdminRowSelection`, `AdminTableDensity` → `@olahkarsa/ui/admin/table`

`AdminGoalProgress`, tipe chart (`AdminChartSeries`, `AdminDonutSlice`, `AdminGoal`), dan helper warna chart tetap di `@olahkarsa/ui/admin`.

### Migrasi ke v0.5.0

Tidak ada perubahan impor. Yang berubah tampilan dan aksesibilitasnya (D-19, D-20):

- `--primary` admin `#009DFB` → `#0047C2` (tombol, badge default, checkbox terpilih). `#009DFB` tetap untuk grafik dan logo.
- Ring fokus lebih tegas (`--ring` `#0047C2`, primitif `ring-ring/70`) dan border input lebih gelap (`--input` `#878787`). Tema landing ikut mewarisi `--input`.
- `CardTitle` kini `<h2>`. Kartu yang bersarang di bawah judul kartu lain → `as="h3"`.
- `AdminShell` merender `<main>` sendiri plus skip link. Jangan bungkus isi halaman dengan `<main>` lagi.
- `AdminDataTable` `resizable`: kolom tanpa `size` kini berbagi lebar (bukan 150 px tetap). Beri `size` kalau butuh lebar pasti.
- `AdminStatCard` diringkas di bawah `sm`, jadi grid KPI bisa `grid-cols-2` di ponsel.
- `SiteNav`: menu desktop muncul mulai `lg` (1024 px). Di bawahnya hamburger.

### Migrasi ke v0.6.0

Hanya penambahan: `ContourHero`, `ContentCard`, `HighlightCard`, `contourPaths` di `@olahkarsa/ui/landing`, dan token `animate-contour-draw` di `tokens.css`. Hero lama berlatar gradien polos di app bisa diganti `ContourHero`.

### Migrasi ke v0.7.0

Tidak ada perubahan impor. Yang berubah tampilannya:

- `AdminDataTable` `max-height`: hanya berlaku mulai `lg` (dibatasi juga oleh tinggi viewport). Di ponsel/tablet tabel kini setinggi isinya.
- `AdminGoalProgress`: persen di atas 100 tidak lagi dijepit di label (bar tetap penuh), dan ada penanda "Terlampaui".
- `AdminShell` di tablet: sidebar mulai dalam mode ikon kalau belum ada pilihan tersimpan. Oper `:default-open="true"` untuk perilaku lama.
- Tombol `default`/`destructive`: ring fokus diberi jarak (`ring-offset-2`) dari isi tombol.
- Ukuran teks admin turun setengah tingkat (D-23): `text-sm` 13 px, `text-xs` 11 px, `text-2xl` 20 px, dan seterusnya. Cakupan dan syaratnya sama dengan weight di bawah.
- Weight teks admin turun satu tingkat (D-22): `font-semibold` tampil 500 dan `font-medium` tampil 400 di halaman ber-`AdminShell`. Butuh `@import '@olahkarsa/ui/admin.css'` (sudah wajib) dan browser dengan dukungan `:has()`.

Pengembangan lokal: `npm run dev` (playground di `playground/`), `npm test`, `npm run typecheck`. Primitif shadcn-vue ada di `src/admin/ui` dan di-generate dengan `npx shadcn-vue@2.9.0 add <nama>`. Setelah generate, cek bahwa impornya memakai `#admin/...`, bukan `cn`.

## Rilis

1. Ubah token dan catat alasannya di `docs/DECISIONS.md`.
2. Naikkan `version` di `package.json`, lalu buat tag `vX.Y.Z`.
3. Di tiap app, ganti ref tag di `package.json`, jalankan `npm install` dan `npm run build`.
