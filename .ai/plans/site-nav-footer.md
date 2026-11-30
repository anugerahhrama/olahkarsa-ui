# SiteNav, SiteFooter (Milestone 2)

## Context

Milestone 2 baru dimulai: belum ada satu pun komponen landing di paket (known issue). Navbar & footer saat ini hidup di `ok-group-app` (`layouts/AppLayout.vue`, `components/Common/AppFooter.vue`), terikat Inertia, `siteSettings`, dan form newsletter. Tujuan: dua komponen shell landing yang bisa dipakai semua situs (Group, Consulting, Blog, Event, Report), sesuai spesifikasi DESIGN-LANGUAGE §Komponen dan D-15 (shadcn-vue apa adanya, brand lewat variabel tema).

Keputusan user (sesi ini, 2026-11-30):
- **Struktur:** subpath baru `@olahkarsa/ui/landing` (`src/landing`, impor `#landing/*`). Primitif shadcn-vue **dipakai ulang dari `#admin/ui`**; memindahkan primitif ke `src/ui` bersama → Backlog.
- **Scope:** shell berbasis props + slot. Newsletter & mega menu lewat slot, logikanya tetap di app.

## Desain

### Paket
- `package.json`: `exports["./landing"]: "./src/landing/index.ts"`, `exports["./landing.css"]: "./src/landing.css"`, `imports["#landing/*"]: "./src/landing/*"`. Versi → `0.4.0`.
- `tsconfig.json` paths `#landing/*`.
- `src/landing.css`: `@source "./landing"; @source "./admin/ui";` (Tailwind memindai kelas komponen + primitif yang dipakai).
- `src/landing/context.ts`: `provideSiteLink(component)` / `useSiteLink()` (default `'a'`), pola sama dengan `src/admin/context.ts`. `src/landing/components/SiteLink.vue` (seperti `AdminLink.vue`, plus `target`/`rel` otomatis `noopener noreferrer` saat `_blank`).
- `src/landing/types.ts`: `SiteNavItem { key, label, href, active?, target? }`, `SiteFooterSection { title, text?, links?: SiteFooterLink[] }`, `SiteFooterLink { label, href, target? }`, `SiteSocialLink { label, href, icon?: Component }`, `SiteLinkComponent`.
- `src/landing/index.ts`: ekspor `SiteNav`, `SiteFooter`, `SiteLink`, `provideSiteLink`, `useSiteLink`, tipe.

### SiteNav (`src/landing/components/SiteNav.vue`)
Props: `items: SiteNavItem[]`, `productName?`, `homeHref = '/'`, `cta?: { label, href }`, `transparent = false` (mode di atas hero gelap), `scrollThreshold = 20`, `menuLabel = 'Buka menu navigasi'`.
Slots: `brand` (logo), `actions` (mis. pengalih bahasa, desktop), `item-<key>` (ganti satu item, mis. mega menu), `mobile-footer` (isi bawah Sheet).
Perilaku:
- `<header>` sticky top-0, wrapper `container-page`; `<nav>` bar 60px, `rounded-2xl` (16px), `bg-white/88` + `backdrop-blur`, border `neutral-30`, tampil sebagai pill mengambang (mt-3).
- `transparent`: selama `scrollY <= scrollThreshold` bar transparan, root diberi `data-tone="dark"` + kelas `theme-landing-inverse` (primary putih → tombol CTA otomatis putih, tanpa override kelas Button, D-15). Setelah scroll → pill putih, tanpa inverse. Listener scroll passive, dilepas di unmount; SSR-safe (cek `window` di `onMounted`).
- Desktop: logo │ nama produk, daftar tautan `<ul>` (aktif dari `item.active`, `aria-current="page"`), garis bawah bergeser mengikuti hover (port dari ok-group-app), `actions` slot, CTA `Button` ukuran `sm`.
- Mobile (`md:hidden`): `Sheet` dari `#admin/ui/sheet`, `SheetContent side="right"` diberi kelas `theme-landing` (portal, D-15). Isi: brand, tautan, `mobile-footer` slot, CTA `w-full`. Klik tautan menutup Sheet. Tanpa Description → `aria-describedby: undefined` (rule admin-vue).
- Tidak memakai NavigationMenu (tidak ada dropdown di scope ini; mega menu lewat slot) → tidak perlu generate primitif baru.

### SiteFooter (`src/landing/components/SiteFooter.vue`)
Props: `headline?`, `tagline?`, `sections: SiteFooterSection[]` (alamat kantor, kolom tautan), `legalLinks: SiteFooterLink[]`, `socials: SiteSocialLink[]`, `copyright` (teks tanpa tahun), `year = new Date().getFullYear()`, `homeHref = '/'`.
Slots: `brand`, `aside` (newsletter di kanan atas), `social-<label>` tidak perlu — ikon lewat prop `icon`, fallback teks label.
Layout mengikuti AppFooter: atas (brand + headline/tagline │ aside), divider, grid section (1 kolom HP, `md:grid-cols-2`, `lg` mengikuti jumlah ≤4), bawah (© tahun + legal │ sosial). Elemen kosong tidak dirender. Warna lewat token (`text-brand-deep`, `text-neutral-70`, hover `text-brand-action`).

### Playground
`playground/landing.html` + `landing.ts` + `Landing.vue` (multi-page dev Vite, tanpa ubah config): hero gelap dummy + SiteNav `transparent` + konten panjang + SiteFooter dengan slot newsletter dummy. Tautan dari playground admin tidak perlu.

### Dokumen
- `docs/DECISIONS.md` **D-18 · Komponen landing di `@olahkarsa/ui/landing`** (subpath, pakai ulang `#admin/ui`, tautan via `provideSiteLink`, props+slot, tanpa logika data app).
- README: bagian "Komponen landing" (pasang `landing.css`, contoh SiteNav/SiteFooter dengan Inertia `Link`).
- `.ai/rules/landing-vue.md` (paths `src/landing/**`, `tests/landing/**`, `src/landing.css`) — dibuat di /wrap, index diregenerasi.
- Backlog: pindahkan primitif `src/admin/ui` → `src/ui` bersama (`#ui/*`).

### Test (`tests/landing/`)
- `site-nav.spec.ts`: render item + `aria-current` pada aktif; `productName` & slot `brand`; CTA href; slot `item-<key>` mengganti item; `transparent` → `data-tone="dark"` + `theme-landing-inverse` di atas, hilang setelah `scrollY` > threshold (dispatch `scroll`); tanpa `transparent` tidak pernah inverse; link component dari `provideSiteLink` dipakai; Sheet mobile terbuka (click trigger, `attachTo: document.body`, cari di portal) dan konten ber-kelas `theme-landing`, klik tautan menutup.
- `site-footer.spec.ts`: section/legal/sosial dirender, `target=_blank` → `rel`, tahun + copyright, slot `aside`, elemen kosong tidak dirender.
- `entrypoints.spec.ts` (landing): `src/landing/index.ts` tidak menjangkau `@unovis/*`/`@tanstack/*` (pakai ulang pola `tests/admin/entrypoints.spec.ts`, resolver ditambah `#landing/`).

## Asumsi
- Ikon sosial: lucide v1 tidak punya ikon brand → app mengoper komponen ikon (`icon`) atau fallback teks; paket tidak membawa SVG brand.
- Pengalih bahasa (EN/ID) bukan bagian komponen — lewat slot `actions` / `mobile-footer`.
- Versi naik ke **v0.4.0** (subpath baru, tidak breaking); tag dibuat user.

## Verifikasi
- Selama kerja: `npx vitest run tests/landing --reporter=dot` + `npx vue-tsc --noEmit`.
- Browser: `npm run dev` lewat preview, buka `/landing.html` — cek mode transparan → pill saat scroll, Sheet mobile (resize 375px), posisi sticky (`getComputedStyle`), tanpa error console.
- Akhir (sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run` (pastikan `src/landing*` ikut di pack).

## Outcome

**2026-11-30 — selesai (v0.4.0).**

- **Dibangun:** subpath `@olahkarsa/ui/landing` + `landing.css` (`@source ./landing`, `./admin/ui`); `SiteLink` + `provideSiteLink/useSiteLink`; `SiteNav` (transparan → pill, garis bawah hover, Sheet mobile, slot `brand/actions/item-<key>/mobile-footer`); `SiteFooter` (headline/tagline, section maks. 4 kolom, legal, sosial ikon/teks, slot `brand/aside`).
- **File:** `src/landing/{index,context,types}.ts`, `src/landing/components/{SiteLink,SiteNav,SiteFooter}.vue`, `src/landing.css`, `package.json` (exports/imports/versi), `tsconfig.json`, `tests/landing/{site-nav,site-footer,entrypoints}.spec.ts`, `playground/{landing.html,landing.ts,Landing.vue,style.css}`, `docs/DECISIONS.md` (D-18), `docs/DESIGN-LANGUAGE.md`, `README.md`.
- **Keputusan kecil:**
  - Warna tautan nav pakai token semantik (`text-muted-foreground`/`text-foreground`, garis `bg-primary`) supaya inverse otomatis — tanpa kelas per-tone.
  - Header `transparent` selalu `-mb-[72px]` (tidak bergantung scroll) supaya layout tidak meloncat; listener scroll selalu terpasang karena `transparent` bisa berubah per halaman (layout persisten).
  - Padding bar sama di kedua mode (logo tidak bergeser saat jadi pill); akibatnya logo menjorok ±20px dari teks hero di mode transparan.
  - Tidak memakai NavigationMenu (tak ada dropdown di scope) → tidak generate primitif baru.
  - Baris copyright dirakit di computed: whitespace template Vue memadatkan spasi antara `{{ year }}` dan `<template>`.
- **Test:** 18 test landing; total 140 hijau.
- **Ditunda:** pindah primitif ke `src/ui` (Backlog); tag v0.4.0 (user); pilot di ok-group-app (Milestone 3).

## Outcome — lanjutan 2026-11-30 (polish, tanpa plan baru)

Sesi `/simplify` + `/design-critique` atas fitur ini; tidak ada plan tersendiri.

- **Simplify:** `SiteNav` indikator hover membaca `event.currentTarget` (buang `itemEls`/`setItemEl`); `SiteLink` tanpa computed; `types.ts` satu `SiteLinkItem` (`SiteNavCta`/`SiteFooterLink` jadi alias); penelusur impor test dipindah ke `tests/helpers/import-graph.ts` (dipakai spec admin & landing).
- **Kritik desain → perbaikan:** menu desktop `md` → `lg` + `whitespace-nowrap` (luber di 768–880 px); item aktif bergaris bawah statis (`after:`, hilang saat baris di-hover); item aktif di Sheet `bg-accent`; tombol tutup `SheetContent` 16 → 40 px (ikut admin).
- **File:** `src/landing/components/{SiteNav,SiteLink}.vue`, `src/landing/types.ts`, `src/admin/ui/sheet/SheetContent.vue`, `tests/{admin,landing}/entrypoints.spec.ts`, `tests/helpers/import-graph.ts`.
- **Dilewati (Backlog):** ring fokus landing masih `#009DFB` (<3:1); ikon tab baru di link eksternal; CTA di bar mobile; warna mentah `bg-white`/`border-ink-30` → token semantik; `@source ./admin/ui` dipersempit; Sheet lazy.
