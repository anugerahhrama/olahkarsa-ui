# Bahasa visual Olahkarsa (Fase 2: remake UI)

> Status: **Disepakati 2026-11-12** sebagai arah visual. Keputusan resminya ada di [DECISIONS.md](DECISIONS.md) (D-10 sampai D-14).
> Acuan visual: [`docs/mockup/index.html`](mockup/index.html). Buka lewat server lokal, misalnya `python3 -m http.server` dari folder `docs/mockup`. Gambar di mockup diambil langsung dari event.olahkarsa.com dan report.olahkarsa.com.
> Catatan: `src/tokens.css` **belum** diperbarui ke nilai di dokumen ini. Itu jadi pekerjaan v0.2 (lihat bagian akhir).

## Ringkasan

| Aspek | Sumber | Isi |
|---|---|---|
| Warna | **OK Group** (ok-group-app) | Palet yang memang dipakai di landing Group, termasuk hex yang selama ini ditulis langsung di komponen |
| Gaya huruf | **OK Event** (olahkarsa-event-v2) | Inter Tight. Judul tebal dengan tracking rapat, isi tipis dengan leading lega |
| Ukuran huruf & whitespace | **Climo** (landing-climo-app) | Skala huruf, lebar konten, dan ritme jarak section |
| UI / komponen | Dirancang baru | Hero berpola kontur, kartu, countdown, filter, dan aturan aksen kuning |

Yang **tidak** diambil dari Climo: navbar pill glass, ilustrasi orbit, Poppins, navy sebagai warna utama, dan section pricing navy. Climo hanya dipakai sebagai acuan ukuran dan ruang.

Cakupan: Group, Consulting, Blog, Event, Report. **Nusantara tidak termasuk.**

- **Blog, Event, Report:** layout yang ada **dipertahankan**. Hanya UI/visualnya yang diganti. Rekomendasi perubahan layout bersifat opsional dan diputuskan satu per satu (lihat "Rekomendasi layout").
- **Group, Consulting:** layout bebas, mengikuti panduan ini.
- **Admin dashboard semua app:** pola ala Zenith (sidebar berkelompok, top bar, kartu KPI, chart) yang dibangun dari blok shadcn-vue (MIT). Template Zenith tidak disalin.

## Warna (dari OK Group)

| Peran | Hex | Asal di Group | Dipakai untuk |
|---|---|---|---|
| Primary | `#009DFB` | token `primary` | Logo, ikon, tautan aktif, ring fokus. **Bukan latar teks** |
| Action | `#0047C2` | tombol AboutHero, PortfolioHero, footer | Tombol utama, teks tautan |
| Deep | `#003875` | overlay video About | Latar hero, judul section, hover tombol |
| Sky | `#38BDF8` | gradien ikon About, hero 3D | Garis kontur, ujung terang gradien hero |
| Surface | `#F8FCFF` | latar section News/About/Portfolio | Latar kotak info, countdown, empty state |
| Border | `#BEDEFD` | border kartu | Border kartu aktif/hover, border kotak info |
| Glow | `#E8F3FF` | inner shadow kartu | Inner glow kartu saat hover (`inset 0 4px 24px`) |
| Accent | `#FFB800` | progress video About | **Hanya** penanda "berikutnya/terbaru" dan hashtag kampanye |
| Ink | `#101010`, `#606060`, `#EDEDED`, `#D6D6D6` | token `neutral-*` | Teks utama, teks sekunder, border, input |

Gradien hero: latar `#003875` dengan radial `#38BDF8 → #0047C2 → transparan` dari sudut kanan atas.

### Kontras

| Kombinasi | Rasio | Status |
|---|---|---|
| Putih di atas `#009DFB` | 2,9:1 | ❌ jangan dipakai untuk tombol |
| Putih di atas `#0047C2` | 7,8:1 | ✅ tombol utama |
| Putih di atas `#003875` | 11,5:1 | ✅ hero, hover |
| `#0047C2` di atas putih | 7,8:1 | ✅ teks tautan |
| `#101010` di atas `#FFB800` | ≈11:1 | ✅ teks di badge kuning |

## Tipografi (gaya OK Event, ukuran Climo)

Satu keluarga: **Inter Tight**, weight 300 / 400 / 500 / 600 / 700.

| Peran | Ukuran | Weight | Tracking | Leading |
|---|---|---|---|---|
| Hero (h1) | 36px, 48px mulai `md` | 700 | -0.025em | 1.25 |
| Judul section (h2) | 30px | 700 | -0.025em | 1.25 |
| Judul highlight (event/laporan unggulan) | 24–30px | 700 | -0.025em | 1.25 |
| Judul kartu | 18px | 700 | -0.015em | 1.375 |
| Isi | 16px (18px untuk lead hero di `md`) | 300 | normal | 1.625 |
| Isi kartu / meta | 14px | 300 | normal | 1.625 |
| Tombol, label status, tab | 14–15px | 500–600 | normal | — |
| Angka (countdown, statistik) | 30px | 700 | -0.02em | 1.1, `tabular-nums` |

Aturan:
- Judul section memakai warna Deep `#003875`, sedangkan isi memakai `#101010` atau `#606060`.
- Tidak memakai huruf kapital penuh untuk label atau eyebrow.
- Panjang baris paragraf maksimal ±65 karakter (`max-w-prose`).

## Whitespace (ritme Climo)

| Token | Nilai |
|---|---|
| Lebar konten | 1152px (`max-w-6xl`) |
| Gutter | 16px di HP, 24px mulai `md` |
| Jarak antar-section | 96px di HP, 128px mulai `md` (`py-24 md:py-32`) |
| Judul → paragraf pengantar | 16px (`gap-4`) |
| Kepala section → konten | 48px |
| Jarak grid kartu | 24px (`gap-6`) |
| Padding kartu | 24px (`p-6`) |
| Padding hero (kartu) | 64/24px di HP, 96/64px mulai `md` |
| Jarak kolom hero / highlight | 64px (`gap-16`) |

## Komponen

| Komponen | Spesifikasi |
|---|---|
| Navbar | Bar putih mengambang (sticky, top 12px), `bg-white/88` + blur, border `#EDEDED`, radius 16px, tinggi 60px. Isi: logo │ nama produk, tautan, tombol utama kecil |
| Tombol utama | `#0047C2`, teks putih, 600, tinggi 44px (38px versi kecil), radius 12px. Hover `#003875` |
| Tombol ghost | Transparan, border `#D6D6D6`, teks Deep. Hover: border Primary + latar Surface |
| Tombol terang | Putih di atas hero, teks Deep. Hover latar Surface |
| Hero | Kartu radius 28px, latar Deep + gradien, **pola kontur** (lihat di bawah), judul rata kiri |
| Kartu | Putih, border `#EDEDED`, radius 18px, padding 24px. Hover: border `#BEDEFD` + inner glow `#E8F3FF`. Tanpa animasi gerak |
| Kartu highlight | Event/laporan unggulan: kartu radius 28px dengan bayangan lembut, dua kolom di desktop |
| Penanda status | Titik kuning 8px + ring kuning 25% + teks 14/500 Deep ("Next event", "Latest report") |
| Countdown | 4 sel Surface + border `#BEDEFD`, radius 14px, angka 30/700 tabular |
| Tab / filter | Segmented control putih, tombol aktif berlatar Deep |
| Field | Tinggi 44px, radius 12px, fokus: border Primary + ring `#BEDEFD` 3px |
| Tag file | "PDF, 2,4 MB" di latar Surface + border `#BEDEFD`, radius 8px |
| Empty state | Kotak Surface dengan border putus-putus `#BEDEFD`, kalimat ajakan + tombol ghost |

### Radius berjenjang

Makin besar elemennya, makin besar radiusnya: tombol 12px (D-06), kartu 18px, hero dan kartu highlight 28px, pill/tag 8px atau `full`.

## Aturan ciri khas

1. **Peta kontur di hero.** Garis kontur Sky di atas latar Deep, digambar dari seed tetap (deterministik), dengan satu garis kuning. Ini pengganti gradien polos dan dipakai di semua situs.
2. **Kuning hanya untuk "berikutnya/terbaru".** Contohnya titik status event berikutnya, laporan terbaru, garis kontur kuning, dan hashtag `#FutureStartsHere`. Tidak dipakai untuk dekorasi lain, tombol, atau teks di atas putih.
3. **Satu animasi saja.** Garis kontur tergambar sekali saat halaman dibuka (±2,4 detik). Kartu tidak beranimasi. `prefers-reduced-motion` mematikan semuanya.
4. **Foto apa adanya.** Poster, sampul, dan foto asli tampil tanpa overlay berat, supaya konten tim marketing tetap terbaca.

## Rekomendasi layout (opsional, per poin)

Untuk Blog, Event, dan Report, layout lama dipertahankan. Poin-poin di bawah ini hanya usulan dan perlu disetujui satu per satu. Di mockup, semuanya ditandai lewat tombol **Catatan layout**.

| Situs | Usulan |
|---|---|
| Event, Report | Tambah tautan dan tombol utama di navbar (sekarang hanya logo) |
| Event | Baris statistik di bawah hero. **Angka di mockup masih contoh** |
| Event | "Upcoming events" yang kosong diganti ajakan follow LinkedIn, atau disembunyikan |
| Report | Laporan terbaru diberi kartu highlight sendiri |
| Report | Kolom pencarian laporan |

## Pekerjaan lanjutan (v0.2)

1. ~~Perbarui `src/tokens.css` ke palet D-11, weight font D-12, serta skala dan spacing D-13.~~ **Selesai di v0.2.0.** Kelas seperti `bg-brand-action`, `text-brand-deep`, `text-heading`, dan `container-page` bisa dipakai, bukan hex langsung.
2. Komponen Vue bersama: `SiteNav`, `ContourHero`, `ContentCard`, `HighlightCard`, `StatusDot`, `Countdown`, `SegmentedFilter`, `EmptyState`, `SiteFooter`. **`SiteNav` + `SiteFooter` ada di v0.4.0** (`@olahkarsa/ui/landing`, D-18); **`ContourHero`, `ContentCard`, `HighlightCard` di v0.6.0** (D-21).
3. Pilot di landing Group (sesi terpisah di `ok-group-app`), lalu Consulting, Blog, Event, dan Report.
