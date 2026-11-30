# Polish dashboard admin: desain & aksesibilitas

> Tidak ada plan yang disetujui sebelum kerja: sesi ini lahir dari `/design-critique` dan `/accessibility-review` atas playground admin (2026-11-30). File ini hanya mencatat hasilnya.

## Outcome

**2026-11-30 — selesai (v0.5.0).**

- **Kritik desain → perbaikan:**
  - `AdminStatCard`: delta warna `*-pressed` (kontras 8–9:1, sebelumnya 2,0/3,8), format `id-ID` (`+12,5%`), `whitespace-nowrap`, ringkas di bawah `sm` (tanpa chip ikon/sparkline).
  - `AdminDataTable` `resizable`: kolom tanpa `size` berbagi lebar (min 100 px), lebar dikunci saat mulai digeser (`startResize`), `meta.align: 'end'` (rata kanan + `tabular-nums`).
  - `--primary` admin → `#0047C2` (D-19): tombol/badge 7,8:1.
- **Audit a11y → perbaikan (D-20):**
  - Tabel data `sr-only` di `AdminOverviewChart` (`periodLabel`); grafik `aria-hidden`.
  - Ring `#0047C2`/`#33B1FC` + `ring-ring/70` di 6 primitif (±4:1); `--input` `#878787`/`#6B6B6B` (3,6:1).
  - `AdminShell`: skip link, `<nav aria-label>` di sidebar, `<main>` tunggal (`#admin-content`).
  - `CardTitle` default `<h2>` (`as`), `badgeLabel` di nav item, `rowLabel` di tabel, area klik checkbox 24 px.
- **File:** `src/tokens.css`, `src/admin/components/{AdminDataTable,AdminNav,AdminOverviewChart,AdminShell,AdminSidebar,AdminStatCard}.vue`, `src/admin/{types,table.types}.ts`, `src/admin/ui/{badge,button,card/CardTitle,checkbox/Checkbox,input/Input,select/SelectTrigger,tabs/TabsTrigger}`, `playground/App.vue`, `tests/admin/{cards,charts,data-table,shell}.spec.ts`, `tests/tokens/tokens.spec.ts`, `README.md`, `docs/DECISIONS.md`, `package.json` (0.5.0).
- **Keputusan kecil:**
  - Badge "Terbit" sempat ditambal di playground, lalu dikembalikan ke default setelah akar masalahnya (token) diperbaiki.
  - Kolom ber-`size` dideteksi dari definisi asli (TanStack mengisi `size: 150` ke semua `columnDef`).
  - Warna donut tidak diubah: sudah ada celah `pad-angle` dan datanya lengkap di legenda.
- **Test:** 146 hijau (+4 a11y, +3 tabel, cards diperbarui).
- **Ditunda (Backlog):** `ring-offset` di tombol primary (ring menyatu dengan warna tombol); scroll bersarang tabel (`max-height`); sidebar di tablet; target terlampaui (9/8) tampil sama dengan 100%; uji VoiceOver/NVDA.
