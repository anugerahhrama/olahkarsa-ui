# Dashboard polish

## Context

Empat sisa dari fitur "Dashboard admin a11y" (Outcome `.ai/plans/admin-dashboard-a11y.md`) yang ditunda ke Backlog. Scope dikonfirmasi user: hanya empat butir ini, hanya `src/admin` (+ playground/test/docs). Temuan lain → Backlog.

## Perubahan

### 1. Ring fokus tombol primary terpisah dari isi tombol
- Masalah: `buttonVariants` default `bg-primary` + `focus-visible:ring-ring/70` (ring biru di atas tombol biru) → ring menyatu.
- `src/admin/ui/button/index.ts`: varian `default` (dan `destructive`, isi pekat juga) tambah `focus-visible:ring-offset-2 focus-visible:ring-offset-background`.
- Ini pengecualian D-15 untuk a11y (sama seperti D-20) → tambahkan ke daftar pengecualian di `.ai/rules/admin-vue.md` saat /wrap (supaya dipasang lagi bila `shadcn-vue add button` menimpa).
- Test: `tests/admin/shell.spec.ts` (atau cards) — tombol default memuat `ring-offset-2`.

### 2. Tabel tanpa scroll bersarang
- Masalah: `maxHeight` dipasang inline di kontainer gulir `Table` → di mobile/tablet ada area gulir di dalam halaman (scroll trap untuk sentuhan) dan bisa lebih tinggi dari viewport.
- `src/admin/components/AdminDataTable.vue`: `maxHeight` tidak lagi inline; wrapper (`min-w-0 overflow-hidden rounded-lg border`, baris ±711) diberi CSS var `--admin-table-max-h` + kelas layout
  `lg:[&>[data-slot=table-container]]:max-h-[min(var(--admin-table-max-h),calc(100dvh-10rem))]`.
  → Di bawah `lg` tabel mengikuti scroll halaman (gulir horizontal tetap), di `lg+` dibatasi tinggi viewport dikurangi topbar sehingga header menempel tetap terlihat dan tidak ada dua scrollbar vertikal setinggi layar.
- `stickyHeader` tanpa batas tinggi (di bawah `lg`) tidak menempel — dokumentasikan di JSDoc prop.
- Update test `data-table.spec.ts:610` (cek var + kelas, bukan `style` max-height). Cek di browser: `getComputedStyle(container).maxHeight` di 1280px vs 768px.

### 3. Sidebar di tablet (768–1023 px)
- Masalah: di tablet sidebar terbuka penuh (16rem) dan konten tinggal ±500px.
- `src/admin/components/AdminShell.vue`: kalau prop `defaultOpen` kosong **dan** cookie `sidebar_state` belum ada, nilai awal = `false` (mode ikon) saat `matchMedia('(min-width: 768px) and (max-width: 1023px)')`, selain itu `true`. Tidak menyentuh primitif `src/admin/ui/sidebar` (tertimpa shadcn add). Aman SSR (tanpa `window` → perilaku lama).
- Pilihan user (toggle/cookie) tetap dihormati; tidak ada auto-collapse saat resize.
- Test `shell.spec.ts`: mock `matchMedia` tablet → `data-state="collapsed"`; desktop → `expanded`; cookie `true` di tablet → `expanded`.

### 4. Capaian di atas target (9/8)
- Masalah: `progressPercent()` dijepit 0–100 → 9/8 tampil "100%", sama dengan target pas.
- `src/admin/lib/chart.ts`: tambah `achievementPercent(value, target)` (dibulatkan, min 0, tanpa batas atas; target ≤ 0 → 0). `progressPercent` tetap (dipakai lebar bar).
- `AdminGoalProgress.vue`: label pakai `achievementPercent` (9/8 → "113%"), bar tetap `progressPercent` (penuh). Bila > 100: teks "Terlampaui" kecil di samping persen (bukan hanya warna), `aria-valuetext` Progress = "113%, target terlampaui". Prop teks `exceededLabel` (default `'Terlampaui'`).
- Test: `chart-lib.spec.ts` (fungsi baru), `charts.spec.ts:74` jadi `['76%', '113%']` + teks Terlampaui; playground sudah punya data 9/8.

### Lain-lain
- `playground/App.vue` tidak perlu diubah selain memastikan demo masih pakai `max-height="28rem"`.
- Versi `package.json` → 0.7.0, README §Migrasi: perilaku `maxHeight` baru & persen goal > 100.

## Asumsi
- Tablet = 768–1023 px (breakpoint primitif 768 + `lg` Tailwind 1024).
- `calc(100dvh-10rem)` = topbar 4rem + padding konten + toolbar tabel; disetel lagi setelah dicek di browser.
- Penanda "Terlampaui" = teks netral `text-muted-foreground`, tanpa warna sukses baru (token tidak diubah).

## Verifikasi
- Selama kerja: `npx vitest run tests/admin --reporter=dot` + `npx vue-tsc --noEmit`.
- Browser (playground `npm run dev`): fokus Tab pada tombol primary (ada celah putih), tabel di 375/768/1280 px, sidebar di 900 px, kartu Target bulanan.
- Akhir (/wrap): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Outcome

- **Tanggal:** 2026-11-30 · **Versi:** 0.7.0 · **Test:** 167 hijau (gate penuh hijau)
- **Yang jadi:**
  - Tombol `default`/`destructive`: `focus-visible:ring-offset-2 ring-offset-background` (dicek di browser: celah putih 2px + ring 3px).
  - `AdminDataTable`: `maxHeight` → CSS var `--admin-table-max-h` di wrapper (`data-testid="table-frame"`), batas `min(maxHeight, 100dvh - 10rem)` hanya `lg`+. Di 375/900 px tidak ada gulir vertikal bersarang; gulir horizontal tetap.
  - `AdminShell`: `initialOpen()` — tablet 768–1023 tanpa cookie/prop → mode ikon; cookie/prop menang; SSR aman.
  - `achievementPercent()` (diekspor dari `/admin`); `AdminGoalProgress` label "113%" + teks `exceededLabel` ("Terlampaui"), bar tetap `progressPercent`, `aria-valuetext` "113%, terlampaui".
- **File:** `src/admin/ui/button/index.ts`, `src/admin/components/{AdminDataTable,AdminGoalProgress,AdminShell}.vue`, `src/admin/{index.ts,lib/chart.ts}`, `tests/admin/{button,chart-lib,charts,data-table,shell}.spec.ts`, `README.md` (§Migrasi v0.7.0), `package.json`.
- **Keputusan kecil:**
  - Arti "target >100%" di Backlog = capaian goal > 100% (dari Outcome fitur a11y), bukan zoom browser — dikonfirmasi user.
  - `getValueLabel` reka menimpa `aria-label` → pakai `getValueText`.
  - `calc(100dvh - 10rem)` dipertahankan (1024×768 → tetap 28rem).
- **Ditunda:** `package-lock.json` masih versi 0.5.0 (Backlog); `SidebarProvider` membaca cookie sekali saat modul dimuat (perilaku primitif lama, tidak diubah).
- **Revisi setelah /wrap (2026-11-30, permintaan user):** weight admin turun satu tingkat (D-22) dan ukuran teks setengah tingkat (D-23, sm 13 / xs 11 / 2xl 20 px; satu tingkat penuh ditolak karena teks utama = meta 12 px). Diimplementasikan via variabel tema di `src/admin.css`, test `tests/admin/typography.spec.ts`, 170 test hijau.

