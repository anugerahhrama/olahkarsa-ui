# Keputusan Fase 0 — Penyelarasan Brand Ekosistem Olahkarsa

> Status: **Disepakati 2026-11-10** (kecuali yang ditandai _Terbuka_). **Fase 2 (2026-11-12):** D-10 sampai D-14 di akhir dokumen memperbarui D-02, D-03, D-04, dan menutup D-09.
> Cakupan: `ok-group-app` (Group), `compro-v4` (Consulting), `olahkarsa-blog`, `olahkarsa-event-v2`, `insight-report`.
> Implementasi token: [`src/tokens.css`](../src/tokens.css).

## Konteks singkat

Kelima app memakai logo dengan mark yang sama: biru `#009DFB` bergradasi ke `#004AFF`, plus titik kuning `#FECC00`. Masalahnya, UI tiap app memakai warna primary yang berbeda-beda:

| App | Primary yang dipakai sekarang |
|---|---|
| Group | `#009DFB` (token, terkonfirmasi Figma) |
| Consulting | `#0047CC`, `#005CFF`, `#1A5B8E` (ditulis langsung di ±159 tempat) |
| Blog / Event / Report | `#008BDE`, `#0262A3`, `#0073B8` (ditulis langsung) |

---

## D-01 · Arsitektur brand: _masterbrand_, satu primary

Semua entitas memakai **satu primary `#009DFB`**. Pembeda antar entitas hanya ada di _descriptor_ logo ("Group", "Consulting", dst.), bukan di warna UI.

**Alasan:** mark logo sudah identik di semua entitas. Kalau tiap app punya warna UI sendiri, kesan "satu grup" justru melemah.

## D-02 · Palet inti

> **Diperbarui oleh D-11 (2026-11-12).** Peran action, deep, surface, border, dan accent kini memakai palet Group. Tabel di bawah disimpan sebagai riwayat.

| Token Tailwind | Hex | Peran |
|---|---|---|
| `brand` / `primary` | `#009DFB` | Warna utama: logo, ikon, elemen brand, tombol utama (lihat D-09) |
| `brand-hover` | `#0069A7` | Hover tombol/link. Juga dipakai untuk teks link di atas putih |
| `brand-pressed` | `#003454` | Pressed, background section gelap (CTA, footer gelap) |
| `brand-border` | `#CCEBFE` | Border card/badge biru muda |
| `brand-surface` | `#F5FBFF` | Background section terang kebiruan |
| `brand-deep` | `#004AFF` | Ujung gradasi logo. Hanya untuk gradasi dan aksen besar, **bukan** primary kedua |
| `brand-accent` | `#FECC00` | Kuning titik logo (aturan di D-03) |

Gradasi resmi: `bg-brand-gradient` = `#009DFB → #004AFF` (135°).

### Pemetaan warna lama → token baru

| Warna lama | App | Ganti dengan |
|---|---|---|
| `#0047CC`, `#005CFF`, `#008BDE`, `#0072B8`, `blue-600` | Consulting, Blog, Event, Report | `primary` |
| `#1A5B8E`, `#0262A3`, `#0073B8` | Consulting, Blog, Event, Report | `brand-hover` |
| `#021437`, `#01416B` | Consulting, Event, Report | `brand-pressed` |
| `#EEF8FF`, `#E8F4FD`, `#E8F3FF`, `#F8FCFF` | semua | `brand-surface` |
| `#BEDEFD` | Group | `brand-border` |
| `#FF2D20` (sisa warna starter Laravel) | Consulting, Blog, Event, Report | hapus, atau `destructive` kalau memang untuk error |

## D-03 · Kuning `#FECC00`: aksen terbatas

> **Diperbarui oleh D-11.** Kuning UI kini `#FFB800`, dan pemakaiannya dipersempit: hanya penanda "berikutnya/terbaru" dan hashtag kampanye. `#FECC00` tetap untuk titik di logo.

**Boleh dipakai untuk:**
- badge "Baru"/"Live"
- titik atau garis dekoratif
- garis bawah heading
- highlight angka atau metrik

**Tidak boleh dipakai untuk:**
- tombol
- teks di atas putih (kontras 1.4:1)
- background area luas

Kalau ada teks di atas kuning, pakai `ink-100` (`#101010`), yang kontrasnya 12.5:1.

## D-04 · Tipografi

> **Diperbarui oleh D-12.** Weight 300 kembali dimuat untuk teks isi.

Satu font untuk semua app: **Inter Tight**, weight 400 / 500 / 600 / 700. Dimuat dari Bunny Fonts lewat `@olahkarsa/ui/fonts.css`, atau satu `<link>` yang sama di tiap app.

Font berikut dihapus dari app yang masih memuatnya: Poppins, Figtree, dan Instrument Sans (fallback). Weight 200, 300, 800, dan 900 juga tidak dimuat lagi.

## D-05 · Skala neutral: namespace `ink-*`

Skala neutral dari Figma (10–100) **tidak** dipasang di atas `neutral-*` milik Tailwind. Alasannya, nama kelas yang sama sudah dipakai dengan arti berbeda:

| Kelas | Group (Figma) | Consulting / Blog (Tailwind) |
|---|---|---|
| `neutral-100` | `#101010` (hampir hitam, 50×) | `#F5F5F5` (hampir putih, 21×) |
| `neutral-50` | `#C2C2C2` | `#FAFAFA` |

Karena itu paket bersama memakai nama **`ink-10` … `ink-100`**. Group mempertahankan alias `neutral-10…100` lokalnya selama masa migrasi, lalu pindah ke `ink-*`.

| `ink-10` | `ink-20` | `ink-30` | `ink-40` | `ink-50` | `ink-60` | `ink-70` | `ink-80` | `ink-90` | `ink-100` |
|---|---|---|---|---|---|---|---|---|---|
| `#FFFFFF` | `#F5F5F5` | `#EDEDED` | `#D6D6D6` | `#C2C2C2` | `#878787` | `#606060` | `#383838` | `#403A3A` | `#101010` |

## D-06 · Radius

- Radius dasar `--radius: 0.5rem` (8px), mengikuti Group. Varian `rounded-sm/md/lg` diturunkan dari nilai ini.
- Tombol `rounded-btn` = 12px.
- Consulting saat ini memakai 0.75rem dan akan ikut disesuaikan.
- **Fase 2 (D-15):** di tema landing, `rounded-btn` digantikan `rounded-md` bawaan shadcn (tetap 12px karena `--radius` landing 14px).

## D-07 · Distribusi: repo paket `olahkarsa-ui`

Token dan (nanti) komponen bersama tinggal di repo **`anugerahhrama/olahkarsa-ui`** (public; dipindah ke akun kantor `olahkarsa` bila perlu). Tiap app memasangnya sebagai git dependency yang dikunci ke tag versi:

```jsonc
// package.json tiap app
"@olahkarsa/ui": "github:anugerahhrama/olahkarsa-ui#v0.1.0"
```

Rencana versi:

- **v0.1** — token CSS saja (`tokens.css`, `fonts.css`).
- **v0.2** — komponen Vue _shell_: `EcosystemBar`, `SiteFooter`, `OlahkarsaLogo`, `ContentCard`.

Event dan Report masih Blade/Livewire, jadi baru bisa memakai komponen Vue setelah ditulis ulang di Fase 3. Sebelum itu, keduanya cukup memakai `tokens.css`, yang bisa langsung dipakai setelah upgrade ke Tailwind 4.

## D-08 · Domain: _Terbuka_, semua lewat env

Domain Group dan Consulting belum diputuskan. Untuk sementara, **tidak boleh ada URL antar-app yang ditulis langsung di kode.** Semua app memakai kunci env yang sama:

```dotenv
OLAHKARSA_GROUP_URL=
OLAHKARSA_CONSULTING_URL=
OLAHKARSA_BLOG_URL=https://blog.olahkarsa.com
OLAHKARSA_EVENT_URL=https://event.olahkarsa.com
OLAHKARSA_REPORT_URL=https://report.olahkarsa.com
```

Kunci-kunci ini dibaca lewat `config/olahkarsa.php` (dibuat di Fase 1). Kunci lama yang nanti diganti:
- Consulting: `LINK_BLOG`, `LINK_EVENT`, `LINK_REPORT`. Nilai default-nya saat ini salah, tanpa `.com`.
- Group: `INSIGHT_*_SITE_URL`.
- Event: `env('API_URL')` yang dipanggil langsung di Blade.

## D-09 · Kontras warna: ~~_Terbuka_~~ **Diputuskan lewat D-11**

> Tombol dan tautan memakai `#0047C2` (7,8:1), warna yang memang sudah dipakai tombol di landing Group. `#009DFB` tidak lagi dipakai sebagai latar teks.

Hasil cek kontras WCAG 2.1 AA (minimal 4.5:1 untuk teks normal, 3:1 untuk teks besar):

| Kombinasi | Rasio | Status |
|---|---|---|
| Teks putih di atas `#009DFB` (tombol primary sekarang) | 2.91 | ❌ gagal, bahkan untuk teks besar |
| Teks `#009DFB` di atas putih (link) | 2.91 | ❌ |
| Teks putih di atas `#0069A7` (`brand-hover`) | 5.87 | ✅ |
| Teks `#101010` di atas `#009DFB` | 6.54 | ✅ |
| Body text `#878787` (`ink-60`) di atas putih | 3.59 | ❌ untuk paragraf |
| Body text `#606060` (`ink-70`) di atas putih | 6.29 | ✅ |

Opsi untuk tombol dan link:

1. **Tetap `#009DFB`** dan terima kontras di bawah standar. Ini tampilan Group saat ini.
2. **Tombol dan link memakai `#0069A7`**, sementara `#009DFB` hanya untuk elemen brand dan dekorasi. Ini lulus AA, tapi tampilan jadi lebih gelap.
3. **Tambah satu langkah baru `#0077C2`** (4.75:1) sebagai warna aksi. Lulus AA dan paling dekat dengan brand, tapi warna ini belum ada di Figma.

Sampai diputuskan, `tokens.css` sudah menyiapkan `--primary-strong` (`#0069A7`) yang bisa dipakai untuk teks link. Body text direkomendasikan memakai `ink-70`, bukan `ink-60`.

## Isu lain yang dicatat

- Halaman "Colors" di Figma masih berisi warna template (Viridian `#099699`, footer "Flow Forge Studio"). Tim desain perlu membersihkannya supaya Figma dan token tidak saling bertentangan.
- Favicon Consulting dan Blog masih logo merah Laravel (`#FF2D20`). Ganti dengan favicon Olahkarsa dari Group.

## Langkah berikutnya (Fase 1)

1. Jadikan `olahkarsa-ui` repo di GitHub org `olahkarsa`, lalu buat tag `v0.1.0`.
2. Pilot di **olahkarsa-blog**:
   - pasang paket, ganti blok token di `app.css` dengan `@import '@olahkarsa/ui/tokens.css'`
   - ganti warna yang ditulis langsung sesuai tabel D-02
   - pisahkan navbar & footer dari `Welcome.vue`
   - buat `config/olahkarsa.php`
3. Evaluasi hasilnya, lalu lanjut ke komponen shell (v0.2).

---

# Fase 2 — Remake UI (disepakati 2026-11-12)

Rincian lengkap dan spesifikasi komponen ada di [DESIGN-LANGUAGE.md](DESIGN-LANGUAGE.md). Acuan visualnya di [mockup/index.html](mockup/index.html).

## D-10 · Sumber bahasa visual

- **Warna** diambil dari **OK Group**, yaitu warna yang benar-benar dipakai di landing Group.
- **Gaya huruf** diambil dari **OK Event**: Inter Tight, judul tebal dengan tracking rapat, isi tipis dengan leading lega.
- **Ukuran huruf dan whitespace** diambil dari **Climo**.
- **UI dan komponen** dirancang baru. Tidak meniru Climo (glass pill, orbit, Poppins, navy) maupun template Zenith.

Cakupan: Group, Consulting, Blog, Event, Report. **Nusantara tidak termasuk.** Layout Blog, Event, dan Report dipertahankan. Perubahan layout hanya berupa rekomendasi yang disetujui per poin.

**Alasan:** pemilik produk menyukai layout Blog/Event/Report dan nuansa ruang Climo, tetapi ingin identitas Olahkarsa sendiri, bukan tiruan Climo.

## D-11 · Palet diperluas dari Group

| Token (rencana v0.2) | Hex | Menggantikan | Peran |
|---|---|---|---|
| `brand` / `primary` | `#009DFB` | — | Logo, ikon, tautan aktif, ring fokus. Bukan latar teks |
| `brand-action` | `#0047C2` | `brand-hover #0069A7` (untuk tombol/tautan) | Tombol utama, teks tautan |
| `brand-deep` | `#003875` | `brand-pressed #003454` | Latar hero, judul section, hover tombol |
| `brand-sky` | `#38BDF8` | baru | Garis kontur, gradien hero |
| `brand-surface` | `#F8FCFF` | `#F5FBFF` | Latar kotak info dan section terang |
| `brand-border` | `#BEDEFD` | `#CCEBFE` | Border kartu aktif dan kotak info |
| `brand-glow` | `#E8F3FF` | baru | Inner glow kartu saat hover |
| `brand-accent` | `#FFB800` | `#FECC00` (di UI) | Penanda "berikutnya/terbaru" dan hashtag saja |

- `#004AFF` (gradasi logo) dan `#FECC00` (titik logo) tetap dipakai di aset logo, tetapi tidak di UI.
- Tabel pemetaan di D-02 yang memetakan `#F8FCFF`, `#E8F3FF`, dan `#BEDEFD` ke token lama tidak berlaku lagi. Warna-warna itu kini jadi token sendiri.
- **Diterapkan di v0.2.0.** `#004AFF` menjadi token `brand-logo-end`, yang hanya dipakai `bg-brand-gradient`. `brand-hover` dan `brand-pressed` tetap ada sebagai alias deprecated ke `brand-action` dan `brand-deep` sampai v1.0. Alias `primary-*` untuk ok-group-app tidak diubah.

## D-12 · Tipografi: gaya OK Event

Inter Tight dengan weight **300 / 400 / 500 / 600 / 700**. Weight 300 kembali dimuat, yang mengubah D-04.

- Judul: 700, tracking `-0.025em`, leading 1.25.
- Isi: 300, leading 1.625.
- Tombol dan label: 500–600.
- Tidak ada label berhuruf kapital penuh.

## D-13 · Skala huruf dan whitespace: Climo

- **Skala huruf:** hero 36px (48px mulai `md`), section 30px, kartu 18px, isi 16px, meta 14px.
- **Lebar konten:** ~~1152px~~ **1280px** (`max-w-7xl`), sama dengan lebar navbar. Direvisi 2026-11-12 bersama D-15.
- **Gutter:** 16px, atau 24px mulai `md`.
- **Jarak antar-section:** 96px, atau 128px mulai `md`.
- **Jarak lain:** kepala section ke konten 48px, grid dan padding kartu 24px.
- **Diterapkan di v0.2.0:** `--container-content`, `--spacing-gutter(-md)`, `--spacing-section(-md)`, `--spacing-section-head`, dan `--spacing-card`, plus utility `container-page` dan `section-y`. Ukuran isi diberi nama `text-body` (16px) dan `text-meta` (14px), weight 300 dan leading 1.625 (D-12).

## D-14 · Radius berjenjang — _dicabut oleh D-15_

~~Tombol 12px (tetap, D-06), kartu 18px, hero dan kartu highlight 28px. Radius dasar `--radius` 8px tetap dipakai untuk input kecil dan komponen shadcn.~~

Diganti satu `--radius` per tema (D-15). Nilainya hampir sama: tombol 12, kartu 18, hero 24px.

## D-15 · Komponen = shadcn default, brand lewat variabel tema

Disepakati 2026-11-12. Komponen landing memakai **komponen shadcn-vue apa adanya** (varian dan ukuran bawaan). Identitas brand masuk hanya lewat **variabel tema**, bukan wrapper atau kelas override.

- **Scope tema:** kelas `.theme-landing` di root layout landing. Admin dan `:root` tetap memakai tema dasar (`--radius` 8px). ~~`--primary` `#009DFB`~~ → `#0047C2` sejak D-19.
- **Portal:** konten yang di-teleport ke `<body>` (Sheet, Dialog, DropdownMenu, NavigationMenu, Popover) berada di luar root layout. Konten itu wajib diberi kelas `theme-landing` juga.
- **Jangan override kelas komponen** (warna, radius, tinggi, font). Kalau tampilannya perlu berubah, ubah variabel tema. Kelas layout seperti `w-full` dan `shrink-0` boleh.
- **Satu radius:** `--radius` landing 14px, lalu turunannya `sm` 10 · `md` 12 (tombol) · `lg` 14 · `xl` 18 (kartu). Hero memakai `rounded-3xl` (24px). `--radius-xl = calc(var(--radius) + 4px)` didefinisikan di `@theme`. `2xl` sengaja tidak diturunkan supaya admin tidak ikut berubah.

| Variabel shadcn (`.theme-landing`) | Nilai | Token D-11 |
|---|---|---|
| `--primary` / `--primary-foreground` | `#0047C2` / `#FFFFFF` | `brand-action` |
| `--ring` | `#009DFB` | `brand` (ring fokus) |
| `--secondary` / `--secondary-foreground` | `#FFFFFF` / `#003875` | tombol di latar gelap (`brand-deep` sebagai teks) |
| `--accent` / `--accent-foreground` | `#F8FCFF` / `#003875` | `brand-surface` (hover outline/ghost) |
| `--radius` | `0.875rem` | — |

Pemetaan varian dari wrapper lama: `primary` → `default`, `ghost` → `outline`, `light` → `secondary`. Ukuran h-11 → `lg`, h-[38px] → `default`.

Token `brand-*` (D-11) tetap ada untuk warna yang bukan komponen, misalnya latar hero, gradien, dan judul section.

**Alasan:** wrapper (`SiteButton`/`SiteCard`) menggandakan API shadcn dan menimpa kelasnya. Kalau tema yang diubah, semua komponen shadcn (termasuk yang belum dipakai) langsung ikut brand, dan paket v0.2 cukup mengirim variabel.

## D-16 · Judul ringan, ukuran tetap kecil; shadow tombol dari Figma

Disepakati 2026-11-24 oleh pemilik produk. **Mengubah weight di D-12**; ukuran D-13 tetap.

Figma Group (Home Page V1) memakai judul besar yang ringan (H1 56/500, H2 48/400–500), sedangkan D-12/D-13 memakai judul kecil yang tebal (700). Yang dipilih: **ukuran kecil dari D-13 + weight ringan**, karena kesannya lebih minimalis dan elegan.

| Token | Ukuran | Leading | Tracking | Weight | Untuk |
|---|---|---|---|---|---|
| `text-display` / `text-display-lg` | 36 / 48px (`md`) | 1.15 | -0.025em | 500 | Judul hero |
| `text-heading` | 30px | 1.2 | -0.02em | 500 | Judul section |
| `text-heading-sm` | 24px | 1.25 | -0.015em | 500 | Judul kartu besar, angka stat |
| `text-title` | 18px | 1.4 | -0.01em | 500 | Judul kartu |

- Isi tetap 300, tombol dan label tetap bawaan shadcn.
- Token ditulis sebagai `--text-*` beserta sub-variabel `--line-height`, `--letter-spacing`, dan `--font-weight` (Tailwind v4), jadi satu kelas sudah lengkap. Komponen tidak menulis `font-bold` atau tracking manual.
- **Shadow tombol** dari variable Figma `Button Primary - Shadow` dan `Button White - Shadow`: varian `default` memakai ring `#B8D2FF` + `0 4px 6px rgb(0 70 190 / .32)`, varian `secondary` memakai ring `#E4E4E2` + `0 4px 6px rgb(100 100 111 / .32)`. Diterapkan sebagai aturan tema `.theme-landing` (tidak meng-override kelas, sesuai D-15).
- Implementasi acuan: `ok-group-app` `resources/css/app.css`.
- **Diterapkan di v0.2.0** bersama blok `.theme-landing` (D-15), `--radius-xl`, dan hover kartu. Varian khusus Group (`data-surface='glass'`, `.theme-landing-inverse`) menyusul di v0.3.1.
- **Varian Group diangkat di v0.3.1** (sebelum ada app kedua, atas keputusan 2026-11-30), nilainya disalin apa adanya dari `ok-group-app`:
  - **Kartu kaca:** atribut `data-surface="glass"` pada `Card` di dalam `.theme-landing` (gradien putih transparan, ring putih + glow, `backdrop-filter`). Bukan kelas override, jadi tetap sesuai D-15.
  - **`.theme-landing-inverse`:** kelas di dalam `.theme-landing` untuk komponen di latar brand gelap (primary putih, border/input transparan, teks terang). Konten portal yang tampil di atas latar itu wajib diberi kelas yang sama.

## D-17 · Paket admin: komponen Vue di `@olahkarsa/ui/admin`

Disepakati 2026-11-29. Admin semua app memakai satu set komponen dari paket ini, tidak lagi menyalin layout starter kit per app.

- **Distribusi = source SFC tanpa build.** `exports["./admin"]` menunjuk `src/admin/index.ts`, dan Vite di app yang meng-compile. Dengan begitu tidak perlu `dist` yang ikut di-commit maupun `prepare` saat pemasangan `github:…#tag`.
- **Primitif shadcn-vue (new-york-v4) disimpan di dalam paket** (`src/admin/ui`). Komposit admin tidak bergantung pada `@/components/ui` milik app.
- **Impor internal memakai subpath imports** `#admin/*` (`package.json` `imports`), sehingga app tidak perlu alias.
- **Router-agnostic:** tautan dirender lewat prop `linkComponent` (default `a`, app Inertia mengoper `Link`). Status aktif item ditentukan app.
- **Tema admin = tema dasar `:root`/`.dark`** dari `tokens.css` (D-15). Tidak ada kelas tema admin dan kelas primitif tidak di-override.
- Peer dependency khusus admin ditandai optional, supaya app yang hanya memakai token tidak terganggu.
- **Chart memakai primitif `chart` shadcn-vue (Unovis, `@unovis/vue` + `@unovis/ts` sebagai peer optional)**, diwarnai token `--chart-1…5`. Disepakati 2026-11-29 saat membangun Overview/donut; sparkline tetap SVG buatan sendiri.

**Alasan:** satu sumber untuk pola admin (sidebar berkelompok, top bar, KPI) di semua app, tanpa membebani paket dengan build step.

## D-18 · Komponen landing di `@olahkarsa/ui/landing`

Disepakati 2026-11-30 saat membangun `SiteNav` dan `SiteFooter` (v0.4.0).

- **Subpath sendiri** `@olahkarsa/ui/landing` (`src/landing`, impor internal `#landing/*`) plus `@olahkarsa/ui/landing.css` untuk `@source`. Sama seperti admin (D-17): source SFC tanpa build.
- **Primitif shadcn-vue dipakai ulang dari `src/admin/ui`**, tidak di-generate ulang. Memindahkannya ke `src/ui` bersama dicatat sebagai pekerjaan lanjutan.
- **Tanpa router/Inertia:** tautan lewat `SiteLink` dengan komponen dari `provideSiteLink()` (default `<a>`). Status aktif ditentukan app (`item.active`). Tautan `target="_blank"` selalu `<a>` biasa dengan `rel="noopener noreferrer"`.
- **Shell berbasis props + slot.** Data situs (setting, menu dari database) dan logika (newsletter, pengalih bahasa, mega menu) tetap di app, dan masuk lewat slot.
- **Navbar di atas hero gelap** memakai scope `.theme-landing-inverse` (D-16) selama halaman belum di-scroll, bukan kelas warna per tone. Konten Sheet mobile (portal) diberi `theme-landing`.

**Alasan:** satu navbar/footer untuk lima situs tanpa membawa model data Group ke paket; tidak ada dua salinan primitif.

## D-21 · Hero kontur & kartu konten di `@olahkarsa/ui/landing`

Disepakati 2026-11-30 saat membangun `ContourHero`, `ContentCard`, dan `HighlightCard` (v0.6.0).

- **Peta kontur = fungsi murni `contourPaths(seed)`** (port dari mockup). Deterministik, jadi hasil server dan browser sama. Satu garis kuning per peta (aksen "berikutnya/terbaru").
- **Animasi lewat token** `--animate-contour-draw` + `@keyframes contour-draw` di `tokens.css`, dipasang dengan `motion-safe:` pada path ber-`pathLength="1"`. Tidak ada `<style>` di SFC paket.
- **Judul ikut D-16** (weight 500, `text-display`/`text-heading`), bukan 700 seperti mockup. Hero dan kartu highlight `rounded-3xl` (24px, D-15), bukan 28px.
- **`ContentCard` memakai `Card` shadcn** (hover tema landing), dengan kelas layout saja. Kalau ada `href`, seluruh kartu jadi area klik lewat stretched link di judul, dan isi slot `footer` tetap bisa diklik.
- **`HighlightCard` bukan `Card`**: tanpa hover, radius hero, bayangan lembut. Penanda status dan countdown masuk lewat slot (`eyebrow`, `default`) sampai `StatusDot`/`Countdown` tersedia.
- Konten hero ber-scope `.theme-landing-inverse`, jadi tombol shadcn di dalamnya ikut tema gelap tanpa override.

## Langkah berikutnya (Fase 2)

1. Sesi terpisah di `ok-group-app`: fondasi token dan komponen dasar, lalu remake landing Group per halaman.
2. ~~Angkat token ke `olahkarsa-ui` v0.2~~ **Selesai di v0.2.0** (palet, tipografi, whitespace, `.theme-landing`). Komponen bersama menyusul.
3. Lanjutkan ke Consulting, Blog, Event, dan Report, lalu admin dashboard bergaya Zenith dari blok shadcn-vue.

## D-19 · Primary admin = `#0047C2`

Disepakati 2026-11-30, dari kritik desain dashboard admin. `--primary` di `:root` dan `.dark` kini `var(--color-brand-action)` (`#0047C2`), sama dengan landing.

- **Alasan:** teks putih di atas `#009DFB` hanya 2,91:1 (D-09), dan itu mengenai semua tombol utama, badge default, dan elemen aktif di admin. Dengan `#0047C2` rasionya 7,8:1.
- **`#009DFB` tetap** untuk `--chart-1`, `--color-brand`, dan ikon/logo, yaitu elemen yang bukan latar teks. ~~`--ring`, `--sidebar-ring`~~ dipindah oleh D-20.
- **Mode gelap** memakai nilai yang sama supaya teks tombol tetap lulus AA.

## D-20 · Fokus & kontrol form lulus WCAG 1.4.11 di admin

Disepakati 2026-11-30, dari audit aksesibilitas dashboard admin.

- **Ring fokus:** `--ring` dan `--sidebar-ring` di `:root` = `#0047C2`, di `.dark` = `#33B1FC`. Primitif memakai `ring-ring/70` (sebelumnya `/50`), sehingga ring di atas putih ±4:1. Sebelumnya `#009DFB` 50% hanya ±1,8:1.
- **Border kontrol form:** `--input` = `#878787` (terang, 3,6:1) dan `#6B6B6B` (gelap, 3,6:1). Sebelumnya `#D6D6D6` (1,45:1) dan `#383838` (1,62:1). Tema landing ikut mewarisi nilai terang ini.
- **Area klik checkbox** diperluas ke 24 px lewat `after:-inset-1`, tanpa mengubah ukuran visualnya.
- **Struktur:** satu `<main>` (`SidebarInset`), skip link di `AdminShell`, sidebar di `<nav>`, dan `CardTitle` default `<h2>`.

## D-22 · Weight teks admin turun satu tingkat

Disepakati 2026-11-30: weight di dashboard terasa terlalu tebal.

- **Pemetaan di `admin.css`:** `semibold` 600 → 500, `medium` 500 → 400, `bold` 700 → 600. `normal` (400) tidak berubah, jadi teks isi tetap 400.
- **Caranya:** variabel `--font-weight-*` Tailwind dipetakan ulang, bukan kelas di tiap komponen. Primitif shadcn tetap utuh (D-15) dan aman saat di-generate ulang.
- **Cakupannya** `body:has([data-slot='sidebar-wrapper'])`: semua halaman yang memakai `AdminShell`, termasuk dialog, dropdown, dan sheet yang di-portal ke `body`. Landing di app yang sama tidak terpengaruh.

**Alasan:** hierarki tetap terbaca, kepadatan visual dashboard turun, dan tidak ada 28 file yang menyimpang dari primitif.

## D-23 · Ukuran teks admin turun setengah tingkat

Disepakati 2026-11-30, setelah D-22. Satu langkah penuh skala Tailwind akan membuat teks utama 12 px, sama dengan meta, jadi dipilih setengah tingkat.

| Kelas | Sebelum | Admin |
| --- | --- | --- |
| `text-xs` | 12 px | 11 px |
| `text-sm` | 14 px | 13 px |
| `text-base` | 16 px | 14 px |
| `text-lg` | 18 px | 16 px |
| `text-xl` | 20 px | 18 px |
| `text-2xl` | 24 px | 20 px |
| `text-3xl` | 30 px | 24 px |

- **Cara dan cakupannya sama dengan D-22:** `--text-*` dan `--text-*--line-height` dipetakan ulang di `admin.css` pada `body:has([data-slot='sidebar-wrapper'])`. Ukuran arbitrer (`text-[11px]`) dan teks chart Unovis tidak ikut berubah.
- **Batas bawah:** 11 px hanya untuk meta (`text-xs`). Jangan turunkan lagi.

