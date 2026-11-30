# ContourHero, ContentCard, HighlightCard


## Context

Milestone 2 berlanjut setelah SiteNav/SiteFooter (v0.4.0). Kelima situs (Group, Consulting, Blog, Event, Report) butuh tiga blok konten yang sama: hero berpola kontur (ciri khas), kartu konten (event/laporan/artikel), dan kartu highlight (event berikutnya / laporan terbaru). Acuan visual: `docs/mockup/index.html` (`.hero`, `.card`/`.rcard`, `.feat`/`.lead`) + `docs/DESIGN-LANGUAGE.md`; aturan: D-15 (shadcn apa adanya, brand lewat variabel), D-16 (weight judul 500), D-18 (subpath `/landing`, props+slot, `SiteLink`). Hasil: 3 komponen di `@olahkarsa/ui/landing`, rilis v0.6.0.

Di luar scope: StatusDot, Countdown, SegmentedFilter, EmptyState (fitur berikutnya), pindah primitif ke `src/ui`, pilot app.

## Pendekatan

### 1. Generator kontur — `src/landing/contour.ts` (baru)
- Port fungsi `rng` (mulberry32) + `contour()` dari mockup jadi fungsi murni `contourPaths(seed, { rings = 16, accentRing = 4 })` → `{ d, accent, opacity, width, delay }[]`.
- Deterministik → aman SSR/hidrasi (tanpa `Math.random`, tanpa DOM).

### 2. `ContourHero.vue`
- `<section>` `rounded-3xl` (D-15: hero 24px), `bg-brand-deep`, `isolate overflow-hidden relative`; lapisan gradien radial (div `aria-hidden`, nilai dari mockup) + `<svg viewBox="0 0 600 600" aria-hidden>` posisi kanan atas (HP: bawah), opasitas .6.
- Konten dibungkus scope `theme-landing-inverse` → tombol shadcn di slot `actions` (`variant="secondary"` = tombol terang) ikut tema tanpa override.
- Props: `title`, `description?`, `seed = 7`, `as: 'h1' | 'h2' = 'h1'`, `hashtag?` + `hashtagCaption?` (pill kuning: aksen hanya untuk hashtag kampanye), `stats?: { value: string; label: string }[]` (baris angka bawah hero).
- Slot: `title` (ganti judul), `default` (konten ekstra di bawah deskripsi), `actions`.
- `aria-labelledby` → id judul dari `useId()`.
- Tipografi token: `text-display md:text-display-lg`, deskripsi `text-body md:text-lg` warna terang, angka `text-heading tabular-nums`.
- **Animasi:** path pakai `pathLength="1"`; kelas `motion-safe:[stroke-dasharray:1] motion-safe:[stroke-dashoffset:1] motion-safe:animate-contour-draw` + `animation-delay` per ring. Reduced-motion → garis langsung tampil.

### 3. Token animasi — `src/tokens.css`
- Di `@theme`: `--animate-contour-draw: contour-draw 2.4s cubic-bezier(.3,.6,.2,1) forwards;` + `@keyframes contour-draw { to { stroke-dashoffset: 0 } }`.
- Test di `tests/tokens/tokens.spec.ts` (compile + `build(['animate-contour-draw'])`), catat di `docs/DECISIONS.md` (D-21 kecil: komponen landing bersama v0.6) + README migrasi.

### 4. `ContentCard.vue`
- Pakai `Card` dari `#admin/ui/card` (dapat hover border+glow `.theme-landing` otomatis); kelas layout saja: `gap-0 overflow-hidden py-0 relative`.
- Props: `title`, `href?`, `target?`, `description?`, `eyebrow?` (mis. nama seri, `text-brand-action`), `image?`, `imageAlt = ''`, `media: 'photo' | 'document' = 'photo'` (photo 16:9; document 4:3 sampul berbingkai ala `.rcard`), `titleTag = 'h3'`.
- Judul `text-title` clamp 3 baris, deskripsi `text-meta text-ink-70` clamp 2.
- `href` → judul dibungkus `SiteLink` dengan stretched link (`after:absolute after:inset-0`) supaya seluruh kartu bisa diklik; elemen di slot `footer` diberi `relative z-10` oleh wrapper agar tetap bisa diklik.
- Slot: `image` (ganti gambar), `meta`, `footer` (baris bawah berbatas `border-t`).

### 5. `HighlightCard.vue`
- `<article>` sendiri (bukan `Card`: highlight tanpa hover, radius 3xl, bayangan lembut) — `rounded-3xl border border-ink-30 bg-white shadow-*`.
- Props: `title`, `description?`, `image?`, `imageAlt = ''`, `media: 'photo' | 'cover' = 'photo'` (photo = gambar penuh tepi kiri, grid `1.35fr 1fr` mulai `lg`, ala `.feat`; cover = sampul 4:3 berradius dalam padding, kolom 440px, ala `.lead`), `titleTag = 'h2'`, `href?` (judul jadi tautan).
- Judul `text-heading-sm md:text-heading` warna `text-brand-deep`.
- Slot: `eyebrow` (tempat StatusDot nanti), `meta`, `default` (mis. Countdown nanti), `actions`.

### 6. Ekspor, tipe, playground
- `src/landing/index.ts` + `types.ts` (`ContourHeroStat`, `ContentCardMedia`, `HighlightCardMedia`), update daftar ekspor di `tests/landing/entrypoints.spec.ts`.
- `playground/Landing.vue`: ganti section placeholder dengan ContourHero (+stats, hashtag, tombol secondary), grid ContentCard (photo & document), dua HighlightCard. Gambar = blok `bg-brand-surface` (tanpa URL eksternal).
- `package.json` → 0.6.0, README §Migrasi ke v0.6.0.

### Test (`tests/landing/`)
- `contour.spec.ts`: seed sama → output sama; seed beda → beda; tepat 1 ring aksen; jumlah ring.
- `contour-hero.spec.ts`: judul + `aria-labelledby`, `as`, hashtag/stats opsional tidak dirender bila kosong, svg `aria-hidden`, scope inverse, slot actions.
- `content-card.spec.ts`: tanpa href = judul teks; dengan href via `provideSiteLink` + `_blank` → `rel`; media document; alt default kosong; slot footer.
- `highlight-card.spec.ts`: titleTag, media cover/photo, slot eyebrow/actions, tanpa image tidak merender figure.

## Asumsi (perlu diketahui user)
- **Weight judul ikut D-16 (500)**, bukan 700 seperti di mockup; radius hero & highlight 24px (`rounded-3xl`, D-15), bukan 28px.
- Penanda status ("Next event") belum dibangun — HighlightCard menyediakan slot `eyebrow`; StatusDot/Countdown masuk fitur berikutnya.
- Animasi lewat token `animate-contour-draw` di `tokens.css` (bukan `<style>` di SFC; belum ada SFC paket yang memakai `<style>`).
- Hero bukan komponen shadcn, jadi warna hero memakai token `brand-*` langsung (diizinkan D-15 untuk latar hero/gradien).

## Verifikasi
- Selama kerja: `npx vitest run tests/landing tests/tokens --reporter=dot` + `npx vue-tsc --noEmit`.
- Visual: `preview_start {name: "playground"}` → `/landing.html`, cek desktop 1280, `lg` 1024, mobile 375 (tanpa scroll horizontal), reduced-motion, screenshot.
- Akhir (sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Outcome

**2026-11-30 — selesai (✅), v0.6.0.** Gate hijau: typecheck, 163 test (20 file), `npm pack --dry-run`.

- **Dibangun:** `ContourHero`, `ContentCard`, `HighlightCard`, dan `contourPaths(seed)` di `@olahkarsa/ui/landing`; token `--animate-contour-draw` + `@keyframes contour-draw` di `tokens.css`.
- **File:** `src/landing/contour.ts`, `src/landing/components/{ContourHero,ContentCard,HighlightCard}.vue`, `src/landing/{index,types}.ts`, `src/tokens.css`, `tests/landing/{contour,contour-hero,content-card,highlight-card}.spec.ts`, `tests/landing/entrypoints.spec.ts`, `tests/tokens/tokens.spec.ts`, `playground/Landing.vue`, `README.md`, `docs/DECISIONS.md` (D-21), `docs/DESIGN-LANGUAGE.md`, `package.json`.
- **Keputusan kecil:**
  - Keyframes memakai `from { stroke-dashoffset: 1 }` dan fill `both`, jadi garis tetap tersembunyi selama `animation-delay` per ring.
  - Stats hero berupa `<dl>` (`dt` label, `dd` angka) dengan `flex-col-reverse`, supaya angka tampil di atas tapi pembaca layar membaca labelnya dulu.
  - Utility Tailwind `animate-*` mengeluarkan `animation: var(--animate-…)`, jadi test token memeriksa variabelnya.
  - Tipe bersama `CardHeadingTag` (`h2`/`h3`/`h4`) dipakai kedua kartu.
- **Verifikasi visual:** playground di 1280 / 1024 / 375 px tanpa scroll horizontal, tanpa error console. Reduced-motion hanya dijamin lewat test kelas `motion-safe:`.
- **Ditunda:** StatusDot & Countdown (sekarang lewat slot `eyebrow`/`default` HighlightCard), tag file "PDF, x MB" sebagai komponen, gambar dengan `srcset`.
