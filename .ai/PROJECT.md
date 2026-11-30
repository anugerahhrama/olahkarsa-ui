# @olahkarsa/ui — Project State

Design tokens & komponen bersama ekosistem Olahkarsa (Group, Consulting, Blog, Event, Report). Stack: CSS Tailwind v4 (`src/tokens.css`, `src/fonts.css`) + komponen admin Vue/shadcn-vue (`src/admin`, D-17), dipasang app lewat `github:anugerahhrama/olahkarsa-ui#vX.Y.Z`.

> **Baca file ini + `.ai/rules/` di awal tiap sesi.** Ritual kerja lengkap ada di `AGENTS.md`.

## Cara kerja

- **1 sesi = 1 fitur.** Selesai → update file ini → lapor → user tutup sesi & buka sesi baru untuk fitur berikutnya.
- **Git:** lokal, branch `develop` · remote: `origin` → github.com/anugerahhrama/olahkarsa-ui. Agent commit 1 fitur = 1 commit di `/wrap`; push & remote = user.
- **Gate kualitas** (wajib hijau sebelum "selesai", dijalankan penuh sekali di akhir): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`
- **Test cepat** (selama kerja): `npx vitest run tests/<area> --reporter=dot` (+ `npx vue-tsc --noEmit`)
- **"Next up"** di bawah selalu menunjuk persis satu fitur → briefing sesi baru bisa sesingkat "lanjut".
- **Konteks desain:** keputusan di `docs/DECISIONS.md` (D-01…D-20), bahasa visual di `docs/DESIGN-LANGUAGE.md`, mockup di `docs/mockup/index.html`.
- **Batas ukuran** (file ini dibaca penuh tiap sesi): total ≤ 12 KB · entri fitur di Milestone 1 baris ≤ 100 karakter, tanpa catatan · baris Log sesi ≤ 150 karakter · tiap Known issue 1 baris ≤ 200 karakter · tiap bullet Backlog ≤ 120 karakter. Detail (apa yang dibangun, file, keputusan kecil) → `## Outcome` di `.ai/plans/<slug>.md`, bukan di sini.

## Milestone & fitur

Status: ✅ selesai · 🚧 berjalan · ⬜ belum

Milestone yang semua fiturnya ✅ diringkas jadi 1 baris di sini; rinciannya pindah ke `.ai/archive/milestones.md`.

- ✅ **Fase 0 — Token v0.1.0:** palet brand, radius, font, `tokens.css` + `fonts.css` (tag v0.1.0)

- ✅ Milestone 1 — Token v0.2 (1 fitur, selesai 2026-11-29) → .ai/archive/milestones.md
- ✅ Milestone 4 — Paket admin (6 fitur, selesai 2026-11-29) → .ai/archive/milestones.md
- ✅ Milestone 5 — Admin lanjutan (3 fitur, selesai 2026-11-29) → .ai/archive/milestones.md
- ✅ Milestone 6 — Dashboard tuntas (1 fitur, selesai 2026-11-30) → .ai/archive/milestones.md

### Milestone 2 — Komponen bersama

- ✅ SiteNav, SiteFooter
- ✅ ContourHero, ContentCard, HighlightCard
- ⬜ StatusDot, Countdown, SegmentedFilter, EmptyState

### Milestone 3 — Pilot app

- ⬜ Pilot landing Group (di `ok-group-app`), lalu Consulting, Blog, Event, Report

### 🚧 Next up: StatusDot, Countdown, SegmentedFilter, EmptyState (Milestone 2)

Plan: _(belum — diisi /kickoff setelah plan disetujui)_

## Backlog

- **ok-group-app** — hapus salinan glass/inverse di `app.css` setelah pakai tag v0.3.1 (sesi di repo app)
- **Tag v0.3.0 … v0.7.0** — user buat tag & push (lihat README §Migrasi per versi)
- **package-lock.json** — `version` masih 0.5.0 (tertinggal dari package.json); samakan saat rilis
- **Primitif bersama** — pindahkan `src/admin/ui` → `src/ui` (`#ui/*`) dipakai admin & landing (keputusan 2026-11-30)
- **A11y landing** — ring fokus landing `#009DFB` <3:1; ikon/teks "tab baru" di link `_blank`; uji VoiceOver/NVDA
- **SiteNav/Footer polish** — CTA bar mobile, `bg-white`/`border-ink-30` → token; `@source` admin/ui dipersempit

## Known issues

- Belum ada linter/formatter (eslint/prettier); gate = typecheck + vitest + `npm pack --dry-run`.
- Primitif shadcn-vue hanya di `src/admin/ui`; landing (`src/landing`) memakainya via `#admin/ui/*` (D-18) sampai dipindah ke `src/ui`.

## Log sesi

Maksimal 10 baris terbaru; yang lebih lama dipindah `/wrap` ke `.ai/archive/log-sesi.md`.

| Tanggal | Fitur | Ringkasan |
| --- | --- | --- |
| 2026-11-30 | Dashboard polish | Ring-offset tombol, tabel tanpa gulir bersarang, sidebar ikon di tablet, capaian >100%; v0.7.0, 167 test hijau |
| 2026-11-30 | Hero & kartu konten | ContourHero (kontur deterministik+animasi token), ContentCard, HighlightCard; D-21, v0.6.0, 163 test hijau |
| 2026-11-30 | Dashboard admin a11y | Primary #0047C2, ring/border ≥3:1, skip link+nav, tabel data grafik, kolom tabel auto; v0.5.0, 146 test hijau |
| 2026-11-30 | SiteNav polish | Simplify + menu desktop di `lg`, garis aktif statis, tutup Sheet 40px, helper import-graph test |
| 2026-11-30 | SiteNav, SiteFooter | Subpath `/landing` (D-18): SiteNav transparan→pill+Sheet mobile, SiteFooter props+slot, v0.4.0; 140 test hijau |
| 2026-11-30 | Varian landing Group | Kartu kaca `data-surface=glass` + `.theme-landing-inverse` di tokens.css, v0.3.1; 122 test hijau |
| 2026-11-29 | Facet opsi async | `meta.filter.loadOptions`: cari opsi ke server (debounce, abort, error+Coba lagi); M5 selesai, 120 test hijau |
| 2026-11-29 | Facet dengan kotak cari | Facet tabel → Popover+Command, cari otomatis bila opsi >15 (`searchable`); 115 test hijau |
| 2026-11-29 | Form sheet admin | AdminFormSheet: Sheet + form native, action async (kunci tutup saat loading), demo; 111 test hijau |
| 2026-11-29 | Confirm/Form/Empty admin | AdminConfirmDialog + useConfirm (async), AdminFormSection, AdminEmptyState; M4 selesai, 103 test hijau |