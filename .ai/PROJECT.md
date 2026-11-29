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

### Milestone 2 — Komponen bersama

- ⬜ SiteNav, SiteFooter
- ⬜ ContourHero, ContentCard, HighlightCard
- ⬜ StatusDot, Countdown, SegmentedFilter, EmptyState

### Milestone 3 — Pilot app

- ⬜ Pilot landing Group (di `ok-group-app`), lalu Consulting, Blog, Event, Report

### Milestone 5 — Admin lanjutan

- ✅ Form sheet admin (create/edit pendek di Sheet)
- ✅ Facet dengan kotak cari (Popover + Command)
- ⬜ Facet opsi async (cari opsi ke server)

### 🚧 Next up: Facet opsi async — Milestone 5

Plan: _(belum — diisi /kickoff setelah plan disetujui)_

Lihat detailnya di `## Backlog`.

## Backlog

- **Facet opsi async** — muat opsi filter dari server menurut kata kunci (lanjutan facet-cari)
- **Varian landing Group** — `data-surface='glass'` & `.theme-landing-inverse` ke tokens.css bila app kedua memakainya
- **Tag v0.3.0** — user buat tag `v0.3.0` (subpath admin, breaking) & push; app ganti ref + impor (README)
- **Komponen bersama** — daftar di DESIGN-LANGUAGE; framework komponen (README bilang Vue, D-15 bilang shadcn) harus dikonfirmasi dulu.

## Known issues

- Belum ada linter/formatter (eslint/prettier); gate = typecheck + vitest + `npm pack --dry-run`.
- Admin memakai `--primary #009DFB`: tombol putih di atasnya kontras 2,9:1 (gagal AA, lihat DESIGN-LANGUAGE §Kontras).
- Komponen landing (D-15) belum ada di paket; `components.json` repo ini hanya untuk primitif admin di `src/admin/ui`.

## Log sesi

Maksimal 10 baris terbaru; yang lebih lama dipindah `/wrap` ke `.ai/archive/log-sesi.md`.

| Tanggal | Fitur | Ringkasan |
| --- | --- | --- |
| 2026-11-29 | Facet dengan kotak cari | Facet tabel → Popover+Command, cari otomatis bila opsi >15 (`searchable`); 115 test hijau |
| 2026-11-29 | Form sheet admin | AdminFormSheet: Sheet + form native, action async (kunci tutup saat loading), demo; 111 test hijau |
| 2026-11-29 | Confirm/Form/Empty admin | AdminConfirmDialog + useConfirm (async), AdminFormSection, AdminEmptyState; M4 selesai, 103 test hijau |
| 2026-11-29 | DataTable lanjutan | Filter faceted, menu Kolom (sembunyi/pin), resize, header menempel, CSV client/server; 88 test hijau |
| 2026-11-29 | Subpath admin | `/admin/charts` & `/admin/table` terpisah, inti bebas Unovis/TanStack, v0.3.0; 69 test hijau |
| 2026-11-29 | DataTable admin | AdminDataTable client/server + seleksi, aksi baris, expand, multi-sort, nomor halaman; 65 test hijau |
| 2026-11-29 | Token v0.2 | Palet D-11, tipografi D-16, whitespace D-13, .theme-landing; v0.2.0, 38 test hijau |
| 2026-11-29 | Chart admin | OverviewChart (tab), DonutChart, GoalProgress via Unovis + dashboard playground; 31 test hijau |
| 2026-11-29 | Fondasi admin | `@olahkarsa/ui/admin`: AdminShell ala Zenith, search ⌘K, StatCard+sparkline; 20 test hijau |
| 2026-11-29 | Setup workflow | `/newproject`: workflow session-per-feature dipasang (brownfield) |
