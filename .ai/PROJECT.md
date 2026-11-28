# @olahkarsa/ui — Project State

Design tokens & komponen bersama ekosistem Olahkarsa (Group, Consulting, Blog, Event, Report). Stack: CSS Tailwind v4 (`src/tokens.css`, `src/fonts.css`) + komponen admin Vue/shadcn-vue (`src/admin`, D-17), dipasang app lewat `github:anugerahhrama/olahkarsa-ui#vX.Y.Z`.

> **Baca file ini + `.ai/rules/` di awal tiap sesi.** Ritual kerja lengkap ada di `AGENTS.md`.

## Cara kerja

- **1 sesi = 1 fitur.** Selesai → update file ini → lapor → user tutup sesi & buka sesi baru untuk fitur berikutnya.
- **Git:** lokal, branch `develop` · remote: `origin` → github.com/anugerahhrama/olahkarsa-ui. Agent commit 1 fitur = 1 commit di `/wrap`; push & remote = user.
- **Gate kualitas** (wajib hijau sebelum "selesai", dijalankan penuh sekali di akhir): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`
- **Test cepat** (selama kerja): `npx vitest run tests/<area> --reporter=dot` (+ `npx vue-tsc --noEmit`)
- **"Next up"** di bawah selalu menunjuk persis satu fitur → briefing sesi baru bisa sesingkat "lanjut".
- **Konteks desain:** keputusan di `docs/DECISIONS.md` (D-01…D-17), bahasa visual di `docs/DESIGN-LANGUAGE.md`, mockup di `docs/mockup/index.html`.
- **Batas ukuran** (file ini dibaca penuh tiap sesi): total ≤ 12 KB · entri fitur di Milestone 1 baris ≤ 100 karakter, tanpa catatan · baris Log sesi ≤ 150 karakter · tiap Known issue 1 baris ≤ 200 karakter · tiap bullet Backlog ≤ 120 karakter. Detail (apa yang dibangun, file, keputusan kecil) → `## Outcome` di `.ai/plans/<slug>.md`, bukan di sini.

## Milestone & fitur

Status: ✅ selesai · 🚧 berjalan · ⬜ belum

Milestone yang semua fiturnya ✅ diringkas jadi 1 baris di sini; rinciannya pindah ke `.ai/archive/milestones.md`.

- ✅ **Fase 0 — Token v0.1.0:** palet brand, radius, font, `tokens.css` + `fonts.css` (tag v0.1.0)

### Milestone 1 — Token v0.2

- ⬜ Perbarui `tokens.css` ke palet D-11, weight D-12, skala & spacing D-13

### Milestone 2 — Komponen bersama

- ⬜ SiteNav, SiteFooter
- ⬜ ContourHero, ContentCard, HighlightCard
- ⬜ StatusDot, Countdown, SegmentedFilter, EmptyState

### Milestone 3 — Pilot app

- ⬜ Pilot landing Group (di `ok-group-app`), lalu Consulting, Blog, Event, Report

### Milestone 4 — Paket admin (`@olahkarsa/ui/admin`, Vue)

- ✅ Fondasi Vue + AdminShell ala Zenith (sidebar, topbar, search ⌘K) + PageHeader + StatCard
- ⬜ Chart (area/bar shadcn-vue) + dashboard contoh di playground
- ⬜ DataTable (client & server), ConfirmDialog, FormSection, EmptyState admin

### 🚧 Next up: Chart admin (Overview + tab, donut, progress target) + dashboard contoh

Plan: _(belum — diisi /kickoff setelah plan disetujui)_

Lihat detailnya di `## Backlog`. Sesudahnya: tokens v0.2.

## Backlog

- **Chart admin** — pola ala Zenith, dibangun sendiri dari shadcn-vue chart; tema `--chart-*` dari tokens.css
  - Kartu Overview: area chart bulanan + tab (mis. Pendapatan/Pesanan/Profit)
  - Donut sumber trafik dengan legenda persen; progress target (Monthly Goals)
  - Dashboard contoh di playground; test + typecheck hijau

- **Perbarui tokens.css (v0.2)** — pakai `docs/DESIGN-LANGUAGE.md` §"Pekerjaan lanjutan"
  - Palet D-11 (`bg-brand-action`, `text-brand-deep`, kuning `#FFB800`) tersedia sebagai utility
  - Weight font D-12 dan skala/spacing D-13 masuk token
  - README & `docs/DECISIONS.md` selaras; versi `package.json` naik ke 0.2.0
- **Komponen bersama** — daftar di DESIGN-LANGUAGE; framework komponen (README bilang Vue, D-15 bilang shadcn) harus dikonfirmasi dulu.

## Known issues

- Belum ada linter/formatter (eslint/prettier); gate = typecheck + vitest + `npm pack --dry-run`.
- Admin memakai `--primary #009DFB`: tombol putih di atasnya kontras 2,9:1 (gagal AA, lihat DESIGN-LANGUAGE §Kontras).
- Komponen landing (D-15) belum ada di paket; `components.json` repo ini hanya untuk primitif admin di `src/admin/ui`.

## Log sesi

Maksimal 10 baris terbaru; yang lebih lama dipindah `/wrap` ke `.ai/archive/log-sesi.md`.

| Tanggal | Fitur | Ringkasan |
| --- | --- | --- |
| 2026-11-29 | Fondasi admin | `@olahkarsa/ui/admin`: AdminShell ala Zenith, search ⌘K, StatCard+sparkline; 20 test hijau |
| 2026-11-29 | Setup workflow | `/newproject`: workflow session-per-feature dipasang (brownfield) |
