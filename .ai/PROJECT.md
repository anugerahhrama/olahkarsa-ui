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

- ✅ Milestone 1 — Token v0.2 (1 fitur, selesai 2026-11-29) → .ai/archive/milestones.md
- ✅ Milestone 4 — Paket admin (6 fitur, selesai 2026-11-29) → .ai/archive/milestones.md
- ✅ Milestone 5 — Admin lanjutan (3 fitur, selesai 2026-11-29) → .ai/archive/milestones.md

### Milestone 2 — Komponen bersama

- ⬜ SiteNav, SiteFooter
- ⬜ ContourHero, ContentCard, HighlightCard
- ⬜ StatusDot, Countdown, SegmentedFilter, EmptyState

### Milestone 3 — Pilot app

- ⬜ Pilot landing Group (di `ok-group-app`), lalu Consulting, Blog, Event, Report

### 🚧 Next up: SiteNav, SiteFooter (Milestone 2)

Plan: _(belum — diisi /kickoff setelah plan disetujui)_

Konfirmasi framework komponen dulu (lihat `## Backlog` → Komponen bersama).

## Backlog

- **ok-group-app** — hapus salinan glass/inverse di `app.css` setelah pakai tag v0.3.1 (sesi di repo app)
- **Tag v0.3.0 + v0.3.1** — user buat tag (v0.3.0 subpath admin breaking; v0.3.1 varian landing) & push; app ganti ref
- **Komponen bersama** — daftar di DESIGN-LANGUAGE; framework komponen (README bilang Vue, D-15 bilang shadcn) harus dikonfirmasi dulu.

## Known issues

- Belum ada linter/formatter (eslint/prettier); gate = typecheck + vitest + `npm pack --dry-run`.
- Admin memakai `--primary #009DFB`: tombol putih di atasnya kontras 2,9:1 (gagal AA, lihat DESIGN-LANGUAGE §Kontras).
- Komponen landing (D-15) belum ada di paket; `components.json` repo ini hanya untuk primitif admin di `src/admin/ui`.

## Log sesi

Maksimal 10 baris terbaru; yang lebih lama dipindah `/wrap` ke `.ai/archive/log-sesi.md`.

| Tanggal | Fitur | Ringkasan |
| --- | --- | --- |
| 2026-11-30 | Varian landing Group | Kartu kaca `data-surface=glass` + `.theme-landing-inverse` di tokens.css, v0.3.1; 122 test hijau |
| 2026-11-29 | Facet opsi async | `meta.filter.loadOptions`: cari opsi ke server (debounce, abort, error+Coba lagi); M5 selesai, 120 test hijau |
| 2026-11-29 | Facet dengan kotak cari | Facet tabel → Popover+Command, cari otomatis bila opsi >15 (`searchable`); 115 test hijau |
| 2026-11-29 | Form sheet admin | AdminFormSheet: Sheet + form native, action async (kunci tutup saat loading), demo; 111 test hijau |
| 2026-11-29 | Confirm/Form/Empty admin | AdminConfirmDialog + useConfirm (async), AdminFormSection, AdminEmptyState; M4 selesai, 103 test hijau |
| 2026-11-29 | DataTable lanjutan | Filter faceted, menu Kolom (sembunyi/pin), resize, header menempel, CSV client/server; 88 test hijau |
| 2026-11-29 | Subpath admin | `/admin/charts` & `/admin/table` terpisah, inti bebas Unovis/TanStack, v0.3.0; 69 test hijau |
| 2026-11-29 | DataTable admin | AdminDataTable client/server + seleksi, aksi baris, expand, multi-sort, nomor halaman; 65 test hijau |
| 2026-11-29 | Token v0.2 | Palet D-11, tipografi D-16, whitespace D-13, .theme-landing; v0.2.0, 38 test hijau |
| 2026-11-29 | Chart admin | OverviewChart (tab), DonutChart, GoalProgress via Unovis + dashboard playground; 31 test hijau |
