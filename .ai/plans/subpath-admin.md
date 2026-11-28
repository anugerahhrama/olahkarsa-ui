# Subpath `/admin/charts` & `/admin/table`

## Context

`src/admin/index.ts` mengekspor `AdminOverviewChart`/`AdminDonutChart` (impor statis `@unovis/vue`) dan `AdminDataTable` (`@tanstack/vue-table`). `types.ts` juga memuat `import('@tanstack/vue-table')`, dan tipe itu ikut lewat `export type * from './types'`. Akibatnya app yang tidak memasang peer opsional itu gagal resolve/typecheck impor **apa pun** dari `@olahkarsa/ui/admin`. Keputusannya sudah diambil (rule admin-vue): komponen dengan peer berat pindah ke subpath sendiri. Ini breaking change, jadi versi naik ke 0.3.0.

## Pembagian ekspor

| Entry | Isi |
| --- | --- |
| `@olahkarsa/ui/admin` (`src/admin/index.ts`) | Shell, nav, kartu, sparkline, **`AdminGoalProgress`** (tidak memakai Unovis), helper murni `chartColor`/`donutPercents`/`progressPercent`, `cn`, tipe non-tabel |
| `@olahkarsa/ui/admin/charts` (`src/admin/charts.ts`) | `AdminOverviewChart`, `AdminDonutChart` |
| `@olahkarsa/ui/admin/table` (`src/admin/table.ts`) | `AdminDataTable`, `pageCount`, `pageRangeText`, `valueUpdater`, semua tipe tabel |

**Asumsi:**
- `AdminGoalProgress` dan helper `lib/chart` tetap di inti karena tidak butuh peer. Hasilnya, perubahan breaking hanya mengenai komponen yang memang butuh Unovis/tanstack.
- `/admin/charts` hanya mengekspor komponen; tipe chart (`AdminChartSeries`, `AdminDonutSlice`) tetap di inti karena tidak bergantung pada Unovis.

## Langkah

1. **Tipe tabel:** pindahkan `AdminColumnDef`, `AdminSortingState`, `AdminTablePagination`, `AdminTableState`, `AdminTableLabels`, `AdminRowSelection`, `AdminTableDensity` dari `src/admin/types.ts` ke `src/admin/table.types.ts`. Perbarui impor `#admin/types` di `AdminDataTable.vue` (dan `lib/table.ts` bila perlu).
2. **Entry baru:** `src/admin/charts.ts` dan `src/admin/table.ts` (re-export, dan table juga `export type * from './table.types'`). Hapus ekspor chart Unovis dan tabel dari `src/admin/index.ts`.
3. **`package.json`:** tambah exports `"./admin/charts": "./src/admin/charts.ts"` dan `"./admin/table": "./src/admin/table.ts"`, lalu `version` → `0.3.0`.
4. **Konsumen internal:** `playground/App.vue`, `tests/admin/charts.spec.ts`, dan `tests/admin/data-table.spec.ts` mengimpor dari `#admin/charts` / `#admin/table`. `#admin/*` sudah memetakan ke `src/admin/*`, jadi `#admin/charts` resolve ke `charts.ts` lewat ekstensi; ini akan dicek saat implementasi dan dipakai path lengkap kalau tidak resolve.
5. **Test penjaga** `tests/admin/entrypoints.spec.ts`:
   - Menelusuri graf impor statis dari `src/admin/index.ts` secara rekursif. Pindai `from '…'`, `import '…'`, dan `import('…')`, lalu resolve `#admin/*` serta path relatif (`.ts`/`.vue`/`index.ts`). Test gagal kalau ada yang mencapai `@unovis/*` atau `@tanstack/*`.
   - Memeriksa bahwa `#admin/charts` dan `#admin/table` mengekspor nama yang diharapkan.
6. **README:** perbarui §Admin dashboard dengan contoh impor per subpath dan daftar peer per subpath, lalu tambah catatan migrasi 0.2 → 0.3 (impor mana yang pindah) di dekat §Rilis/perubahan.
7. **Ledger (saat /wrap):** hapus Known issue soal impor statis dan tandai fitur ✅.

Di luar scope: DataTable lanjutan, tag/push v0.3.0 (dikerjakan user).

## Verifikasi

- Selama kerja: `npx vitest run tests/admin --reporter=dot` + `npx vue-tsc --noEmit`
- Akhir (gate penuh sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`. Cek bahwa `charts.ts`, `table.ts`, dan `table.types.ts` ikut di daftar pack.
- Playground (`npm run dev`) tetap merender dashboard + tabel tanpa error console.

## Outcome

**2026-11-29 — selesai (✅).** Gate hijau: typecheck, 69 test (10 file), `npm pack --dry-run` (v0.3.0, 162 file).

Yang dibangun:
- `@olahkarsa/ui/admin` kini bebas Unovis & TanStack (termasuk tipe). `AdminOverviewChart`/`AdminDonutChart` → `src/admin/charts.ts` (`/admin/charts`); `AdminDataTable` + `pageCount`/`pageRangeText`/`valueUpdater` + tipe tabel → `src/admin/table.ts` (`/admin/table`).
- Tipe tabel pindah dari `src/admin/types.ts` ke `src/admin/table.types.ts` (`AdminDataTable.vue` mengimpor dari `#admin/table.types`).
- `package.json`: exports `./admin/charts`, `./admin/table`; versi 0.3.0.
- Test penjaga `tests/admin/entrypoints.spec.ts`: menelusuri graf impor dari `index.ts` (from/side-effect/`import()`, resolve `#admin/*` & relatif) dan gagal bila menjangkau `@unovis/*`/`@tanstack/*`; juga memastikan ekspor subpath dan bahwa inti tidak lagi mengekspor komponen yang dipindah.
- Playground, `tests/admin/charts.spec.ts`, `tests/admin/data-table.spec.ts` memakai `#admin/charts` / `#admin/table`.
- README: tabel subpath + peer per subpath, contoh impor, §"Migrasi admin dari v0.2", ref pasang → `v0.3.0`.

Keputusan kecil:
- `AdminGoalProgress`, helper `lib/chart`, dan tipe chart tetap di inti (tidak butuh Unovis) → breaking hanya untuk yang memang butuh peer.
- `#admin/charts` resolve tanpa ekstensi lewat `imports` `#admin/*` (Vite & vue-tsc OK).

Verifikasi playground: dev server 5179 dipakai sesi lain, jadi dicek lewat `vite build` (sukses), belum dibuka di browser.

Ditunda: tag & push `v0.3.0` (user); DataTable lanjutan (fitur berikutnya).
