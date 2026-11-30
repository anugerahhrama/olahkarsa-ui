---
paths:
  - src/landing/**
  - src/landing.css
  - tests/landing/**
  - playground/Landing.vue
---

# Komponen landing Vue (D-18)

- Impor internal lewat `#landing/*`; primitif shadcn-vue diambil dari `#admin/ui/*` (jangan generate salinan kedua). Primitif baru yang dipakai landing → pastikan `src/landing.css` tetap `@source "./admin/ui"`.
- Tidak bergantung router/Inertia: tautan lewat `SiteLink` (`provideSiteLink`), status aktif dari app (`active`). `target="_blank"` selalu `<a>` biasa + `rel="noopener noreferrer"`.
- Data & logika situs (setting DB, newsletter, pengalih bahasa, mega menu) tetap di app → masuk lewat props/slot, bukan diport ke paket.
- Tampilan di latar gelap = scope `.theme-landing-inverse` + warna token semantik (`text-foreground`, `text-muted-foreground`, `bg-primary`), bukan kelas warna per tone. Konten portal (Sheet, Dialog) wajib kelas `theme-landing` sendiri.
- Teks gabungan dengan spasi (mis. "© 2026 Nama") dirakit di computed: compiler Vue memadatkan whitespace antara interpolasi dan `<template>`.
- Test scroll di happy-dom: `Object.defineProperty(window, 'scrollY', { value, configurable: true })` lalu dispatch `scroll`; reset di `afterEach`. Playground landing: `/landing.html`.
- `tests/landing/entrypoints.spec.ts` menjaga `/landing` bebas `@unovis/*`/`@tanstack/*` dan export `./landing(.css)` menunjuk file yang ada.
- `SiteNav` desktop mulai `lg` (1024 px): di `md` (768–880 px) menu + aksi + CTA meluber. Item baru di menu → cek lebar 1024 px tidak scroll horizontal. Item aktif = garis bawah statis via `after:` (disembunyikan saat baris di-hover), bukan JS.
