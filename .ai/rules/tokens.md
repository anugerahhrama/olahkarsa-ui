---
paths:
  - src/tokens.css
  - src/fonts.css
  - tests/tokens/**
---

# Design tokens (tokens.css)

- Token yang nilainya `var(...)` (alias, turunan `--radius`) wajib di `@theme inline`, bukan `@theme`. Di `@theme inline` nilainya di-inline ke utility dan tidak muncul sebagai variabel `--radius-xl` dll. di output, jadi test memeriksa rule utility-nya.
- `:root`/`.dark` = tema dasar admin (`--primary #009DFB`, `--radius` 8px). Brand landing hanya lewat `.theme-landing` (D-15); jangan ubah `:root` untuk kebutuhan landing.
- Token baru wajib diuji di `tests/tokens/tokens.spec.ts` lewat `compile()` dari `tailwindcss` + `build([kandidat])`.
- Alias `--color-primary-*` (ok-group-app) dan `brand-hover`/`brand-pressed` (deprecated) dipertahankan sampai v1.0 / pilot Group; jangan hapus diam-diam.
- Perubahan token = catat di `docs/DECISIONS.md` + bagian migrasi README, lalu naikkan versi.
- Varian landing = atribut `data-*` pada komponen (mis. `Card data-surface="glass"`) atau kelas scope (`.theme-landing-inverse`) di dalam `.theme-landing` — bukan override kelas (D-15). Scope inverse wajib juga dipasang di konten portal yang tampil di latar gelap.
