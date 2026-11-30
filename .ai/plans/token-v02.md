# Perbarui tokens.css ke v0.2


## Context

Keputusan desain Fase 2 (D-11 sampai D-16 di `docs/DECISIONS.md`) belum masuk ke `src/tokens.css`, yang masih v0.1.0. Akibatnya `ok-group-app` menulis ulang palet, `--text-*`, dan `.theme-landing` di `resources/css/app.css` miliknya sendiri. Sesi ini memindahkan semua itu ke paket, supaya app cukup menulis `@import '@olahkarsa/ui/tokens.css'` lalu memasang kelas `theme-landing`. Versi naik ke 0.2.0.

Scope yang sudah disepakati: tokens + fonts + dokumen + versi + test. `src/admin.css`, `src/admin/**`, dan komponen bersama tidak disentuh. Tema landing ikut di v0.2. `brand-deep` diganti, dan nama-nama lama tetap ada sebagai alias.

## Perubahan

### 1. `src/tokens.css` (header → v0.2.0)

**Palet D-11** di `@theme`:
- `--color-brand-action #0047c2`, `--color-brand-deep #003875` (**berubah** dari #004aff), `--color-brand-sky #38bdf8`, `--color-brand-surface #f8fcff`, `--color-brand-border #bedefd`, `--color-brand-glow #e8f3ff`, `--color-brand-accent #ffb800`.
- `--color-brand-logo-end #004aff` (khusus aset/gradasi logo). `bg-brand-gradient` diubah ke `brand → brand-logo-end`, jadi tampilannya sama seperti sebelumnya.
- Alias deprecated (dihapus di v1.0): `--color-brand-hover: var(--color-brand-action)`, `--color-brand-pressed: var(--color-brand-deep)`. Nilainya ikut palet baru. Karena dibutuhkan referensi var, alias ini ditaruh di `@theme inline`.
- Alias `--color-primary-*` untuk ok-group-app **tidak diubah** (nilai lama), supaya Group tidak ikut bergeser sebelum pilot.

**Tipografi D-12/D-16** di `@theme`:
- `--font-weight-light: 300` sudah bawaan Tailwind, jadi tidak perlu token baru. Yang dilakukan hanya memuat weight 300 di `src/fonts.css` (`inter-tight:300,400,500,600,700`).
- `--text-display` (2.25rem) · `--text-display-lg` (3rem) · `--text-heading` (1.875rem) · `--text-heading-sm` (1.5rem) · `--text-title` (1.125rem), masing-masing dengan sub-variabel `--line-height`, `--letter-spacing`, dan `--font-weight: 500`. Nilainya disalin dari tabel D-16, yang sama dengan `ok-group-app`.
- `--text-body` (1rem / 1.625 / weight 300) dan `--text-meta` (0.875rem / 1.625 / 300) untuk isi (D-12 "isi 300, leading 1.625").

**Skala & spacing D-13** di `@theme`:
- `--container-content: 80rem` (1280px, revisi D-13) → `max-w-content`.
- `--spacing-gutter: 1rem`, `--spacing-gutter-md: 1.5rem`, `--spacing-section: 6rem`, `--spacing-section-md: 8rem`, `--spacing-section-head: 3rem`, `--spacing-card: 1.5rem` → otomatis jadi `px-gutter`, `py-section`, `mb-section-head`, `p-card`, `gap-card`, dan seterusnya.
- Dua utility komposit: `@utility container-page` (`mx-auto w-full max-w-content px-gutter`, `md` → `px-gutter-md`) dan `@utility section-y` (`py-section`, `md` → `py-section-md`). Breakpoint ditulis dengan `@variant md { … }`. Kalau ternyata tidak didukung di dalam `@utility`, fallback-nya `@media (width >= 48rem)`.

**Radius D-15:** `--radius-xl: calc(var(--radius) + 4px)` di `@theme inline`. Di admin (8px) hasilnya 12px, sama dengan default Tailwind, jadi admin tidak berubah.

**Tema landing D-15/D-16** (di bawah `.dark`):
- `.theme-landing { --primary: var(--color-brand-action); --primary-foreground: #fff; --ring: var(--color-brand); --secondary: #fff; --secondary-foreground: var(--color-brand-deep); --accent: var(--color-brand-surface); --accent-foreground: var(--color-brand-deep); --radius: 0.875rem; }`
- `.dark .theme-landing { --accent: #383838; --accent-foreground: #fff; }`
- Shadow tombol D-16: `[data-slot='button']` default dan secondary, mengikuti ok-group-app.
- Hover kartu (DESIGN-LANGUAGE "Kartu"): `[data-slot='card']:hover` → border `brand-border` + inset glow `brand-glow`.
- Varian khusus Group (`data-surface='glass'`, `.theme-landing-inverse`) **tidak** dibawa. Keduanya dicatat di Backlog sebagai kandidat yang menunggu dipakai lebih dari satu app.

`:root`/`.dark` tidak diubah (`--primary #009dfb` tetap untuk admin, sesuai D-15).

### 2. `src/fonts.css`
Tambah weight 300 dan ubah komentar jadi "D-04 → D-12: 300–700".

### 3. Test baru `tests/tokens/tokens.spec.ts`
Pakai `compile` dari `tailwindcss` (sudah ada di devDependencies) dengan `loadStylesheet` yang membaca `node_modules/tailwindcss/index.css` + `src/tokens.css`. Lalu `build([...kandidat])`, dan cek bahwa output memuat:
- `bg-brand-action` → `#0047c2`, `text-brand-deep` → `#003875`, `bg-brand-accent` → `#ffb800`, `bg-brand-hover` → referensi `--color-brand-action`.
- `text-display` membawa `font-weight: 500` dan `letter-spacing: -0.025em`; `font-light` → 300.
- `max-w-content` → 80rem, `py-section`, `container-page`, `section-y` (termasuk aturan `md`).
- `.theme-landing` memuat `--radius: 0.875rem` dan `--primary: var(--color-brand-action)`.
- `bg-brand-gradient` memakai `--color-brand-logo-end`.

### 4. Dokumen
- `README.md`: tabel "Isi token" ditambah Action/Deep/Sky/Glow, tipografi, spacing/container, dan tema landing (cara pasang `theme-landing` di root layout + portal). Tag install `#v0.1.0` → `#v0.2.0`. Catatan migrasi singkat: `brand-deep` berubah, `brand-hover`/`brand-pressed` deprecated.
- `docs/DECISIONS.md`: hapus "**Belum diterapkan**" di D-11, tambah baris "Diterapkan di v0.2.0" di D-11/D-13/D-15/D-16, dan catat token `brand-logo-end` + alias.
- `docs/DESIGN-LANGUAGE.md` §"Pekerjaan lanjutan": tandai poin 1 selesai (v0.2.0).
- `package.json`: `version` → `0.2.0`.

### 5. Ledger (sebelum kode)
Salin plan ke `.ai/plans/token-v02.md` dan isi `Plan:` di `.ai/PROJECT.md`. Fitur Milestone 1 ditandai 🚧.

## Asumsi
- **Asumsi:** `brand-hover`/`brand-pressed` menunjuk ke nilai baru (action/deep), bukan nilai lama. App yang memakainya akan melihat warna sedikit lebih gelap. Ini sesuai pilihan "ganti + alias".
- **Asumsi:** alias `primary-*` (ok-group-app) tetap memakai nilai lama sampai pilot Milestone 3.
- **Asumsi:** `text-body` dan `text-meta` adalah tambahan sesi ini (D-12/D-13 menyebut ukuran isi, tapi belum memberi nama token). Akan dicatat di DECISIONS.
- **Asumsi:** admin `bg-brand-surface` (`src/admin/lib/tone.ts`) ikut bergeser #f5fbff → #f8fcff. Perbedaannya tidak terlihat dan bisa diterima.

## Verifikasi
- Selama kerja: `npx vitest run tests/tokens --reporter=dot`
- Cek visual: `npm run dev` (playground admin) untuk memastikan admin tidak berubah.
- Akhir (sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`

## Outcome

**2026-11-29 — selesai (v0.2.0).** Gate hijau: typecheck OK, 38 test (7 baru di `tests/tokens`), `npm pack --dry-run` v0.2.0.

Yang dibangun:
- `src/tokens.css`: palet D-11 (`brand-action/deep/sky/surface/border/glow/accent`), `brand-logo-end #004AFF` untuk `bg-brand-gradient`; alias deprecated `brand-hover`→action, `brand-pressed`→deep (di `@theme inline`).
- Tipografi `text-display(-lg)`, `text-heading(-sm)`, `text-title` (500, D-16) + `text-body`/`text-meta` (300); `fonts.css` memuat weight 300.
- Whitespace D-13: `--container-content` 80rem, `--spacing-gutter(-md)`, `--spacing-section(-md)`, `--spacing-section-head`, `--spacing-card`; utility `container-page` dan `section-y` (`@variant md` di dalam `@utility` berfungsi).
- `.theme-landing` (+ `.dark` override), shadow tombol D-16, hover kartu + `prefers-reduced-motion`; `--radius-xl: calc(var(--radius) + 4px)`.
- Dokumen: README (tabel token, tema landing, migrasi v0.1), DECISIONS D-11/D-13/D-16 "Diterapkan di v0.2.0", DESIGN-LANGUAGE poin 1 selesai; `package.json` 0.2.0.

Keputusan kecil: alias `primary-*` tidak diubah; nama `text-body`/`text-meta` baru dari sesi ini; admin terverifikasi tidak berubah di playground (`--primary #009dfb`, radius 0.5rem).

Ditunda: varian Group `data-surface='glass'` & `.theme-landing-inverse` (Backlog); pembuatan tag `v0.2.0` oleh user.
