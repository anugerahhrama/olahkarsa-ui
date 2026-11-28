# DataTable admin (client & server)

## Context
Milestone 4 (paket `@olahkarsa/ui/admin`) butuh tabel daftar data untuk halaman CRUD app (berita, leads, event). Dibuat satu komponen `AdminDataTable` di atas `@tanstack/vue-table` (pola data-table shadcn-vue). Komponen ini punya dua mode: **client** (sort, filter, dan paginate dilakukan lokal) dan **server** (state dikontrol app lewat props + event, data diambil app). Seleksi baris, ConfirmDialog, FormSection, dan EmptyState admin di luar scope.

## Pendekatan
1. **Dependensi**
   - `@tanstack/vue-table` masuk `devDependencies` dan `peerDependencies`, ditandai opsional di `peerDependenciesMeta` (pola sama seperti Unovis).
   - Primitif yang ditambah: `npx shadcn-vue@2.9.0 add table pagination select`. Setelahnya, perbaiki `from "cn"` → `from "#admin/lib/utils"` dan hapus dependensi `cn` dari `package.json` (sesuai rule admin-vue).
2. **`src/admin/lib/table.ts`** (logika murni, mudah diuji)
   - `valueUpdater(updater, ref)` mengikuti pola shadcn-vue.
   - `pageCount(total, pageSize)`.
   - `pageRangeText({ pageIndex, pageSize, total })` menghasilkan teks "1–10 dari 42", dengan kasus kosong "0 dari 0".
3. **Tipe di `src/admin/types.ts`**
   - `AdminTableState = { sorting: SortingState; globalFilter: string; pagination: { pageIndex: number; pageSize: number } }`.
   - Re-export `ColumnDef` sebagai `AdminColumnDef<T>`.
4. **`src/admin/components/AdminDataTable.vue`**: generic `<T>`. Props:
   - `columns: AdminColumnDef<T>[]` dan `data: T[]`.
   - `mode: 'client' | 'server'`, default `'client'`.
   - `total?: number`, wajib diisi di mode server.
   - `state?: Partial<AdminTableState>` (dikontrol di mode server; di mode client dipakai sebagai state awal) + `@update:state`.
   - `pageSizes`, default `[10, 25, 50]`.
   - `searchPlaceholder` dan `searchable` (default true).
   - `loading`, `emptyText`.
   - `rowKey?: (row: T) => string`.

   Perilaku per mode:
   - **Client:** `getSortedRowModel`, `getFilteredRowModel`, dan `getPaginationRowModel` dari tanstack.
   - **Server:** `manualSorting`, `manualFiltering`, `manualPagination`, dan `pageCount` dihitung dari `total`. Perubahan state memancarkan `update:state` (filter di-debounce 300 ms lewat `useDebounceFn` dari `@vueuse/core`). Saat filter atau page size berubah, `pageIndex` direset ke 0.

   Tampilan:
   - Toolbar: input pencarian global, plus slot `#toolbar` untuk filter/aksi milik app.
   - Header yang bisa diurutkan berupa tombol dengan ikon `ArrowUp`/`ArrowDown`/`ArrowUpDown` dan `aria-sort` di `<th>`.
   - Sel dirender lewat `FlexRender`. Slot `#cell-<columnId>` juga disediakan supaya app bisa merender sel di template.
   - Saat loading: baris `Skeleton` (sebanyak pageSize, maks 10) dan `aria-busy`.
   - Saat kosong: satu baris dengan `emptyText` (default "Tidak ada data.") plus slot `#empty`.
   - Footer: teks rentang, `Select` ukuran halaman, tombol prev/next (`Button` primitif tanpa override kelas).
   - Wrapper tabel memakai `overflow-x-auto` dan `min-w-0` supaya tidak luber di mobile.
5. **`AdminDataTableColumnHeader`** tidak dibuat terpisah. Header sortir cukup ditangani di dalam komponen lewat `column.getCanSort()`. `enableSorting: false` per kolom tetap dihormati.
6. **Ekspor** `AdminDataTable`, `valueUpdater`, dan tipe dari `src/admin/index.ts`.
7. **Playground**: tambah kartu "Berita terbaru" di `playground/App.vue` dengan ±30 baris dummy mode client dan contoh mode server yang disimulasikan dengan `setTimeout`.
8. **Test** `tests/admin/table-lib.spec.ts` dan `tests/admin/data-table.spec.ts`:
   - Client: sortir (klik header membalik urutan dan `aria-sort`), filter global menyaring baris, next/prev halaman, ganti page size mereset ke halaman 1.
   - Server: klik header atau next memancarkan `update:state` tanpa mengubah urutan data lokal; `total` menentukan teks rentang dan tombol next nonaktif di halaman terakhir; filter memancarkan event setelah debounce (fake timers).
   - Loading menampilkan skeleton dan `aria-busy`; data kosong menampilkan `emptyText`; slot `#cell-<id>` dirender.

## Asumsi (brief tidak ada)
- Filter yang dibuat hanya pencarian global satu input. Filter per kolom (faceted) diserahkan ke slot `#toolbar` milik app.
- Teks UI dalam Bahasa Indonesia sebagai default ("Cari…", "Baris per halaman", "Sebelumnya", "Berikutnya"), bisa diganti lewat props `labels`.
- Pagination cukup prev/next + teks rentang + pilihan page size, tanpa daftar nomor halaman. Primitif `pagination` hanya di-generate kalau ternyata dipakai; kalau tidak, cukup `table` + `select`.
- Mode server tidak memotong `data`: app mengirim tepat satu halaman.

## File kritis
- Baru: `src/admin/components/AdminDataTable.vue`, `src/admin/lib/table.ts`, `src/admin/ui/table/*`, `src/admin/ui/select/*`, `tests/admin/data-table.spec.ts`, `tests/admin/table-lib.spec.ts`.
- Ubah: `src/admin/index.ts`, `src/admin/types.ts`, `package.json` (+ lock), `playground/App.vue`.
- Dipakai ulang: `cn` (`src/admin/lib/utils.ts`), `Button`, `Input`, `Skeleton`, `Card` dari `#admin/ui/*`.

## Verifikasi
- Selama kerja: `npx vitest run tests/admin --reporter=dot` dan `npx vue-tsc --noEmit`.
- Visual: jalankan playground (`npm run dev` lewat preview), cek sortir, filter, pagination, dark mode, dan lebar mobile 375 px.
- Akhir (sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Revisi 1 — fitur tambahan (disepakati setelah inti jadi)
User minta tabel "selengkap mungkin"; 12 tambahan dipecah dua. **Sesi ini:**
- **Seleksi + aksi massal:** prop `selectable`, `v-model:selection` (`Record<rowId, boolean>`, butuh `rowKey` di mode server agar seleksi bertahan antar-halaman). Kolom checkbox otomatis (pilih semua di halaman, indeterminate). Slot `#bulk-actions="{ rows, ids, count, clear }"` tampil di toolbar saat ada pilihan.
- **Aksi per baris:** slot `#row-actions="{ row }"` → kolom ⋯ di ujung kanan berisi `DropdownMenu`; app mengisi `DropdownMenuItem`.
- **Expand:** slot `#expanded="{ row }"` → kolom chevron + baris detail (colspan penuh); prop `canExpand?: (row) => boolean`.
- **Klik baris:** `@row-click(row)` → baris `cursor-pointer`, `tabindex=0`, Enter memicu; klik dari elemen interaktif (button, a, input, checkbox, `[data-no-row-click]`) diabaikan.
- **Sortir lengkap:** naik → turun → tanpa urutan untuk semua tipe (`sortDescFirst: false`), Shift-klik = multi-sort; nomor urutan tampil bila >1 kolom disortir.
- **Nomor halaman:** tombol pertama/terakhir + teks "Halaman 2 dari 4".
- **Kepadatan:** prop `density: 'normal' | 'compact'` (hanya padding sel — spacing, bukan override primitif).
- Primitif baru: `checkbox` (shadcn-vue).

**Sesi berikut (Backlog "DataTable lanjutan"):** tampil/sembunyi kolom, filter per kolom (faceted), pin & lebar kolom, header menempel, ekspor CSV.

## Outcome

**2026-11-29 — selesai (inti + Revisi 1).** Gate hijau: typecheck, 65 test (9 file), `npm pack --dry-run`.

Dibangun:
- `AdminDataTable` generic `<T>` di atas `@tanstack/vue-table` (peer opsional): mode client & server, pencarian global (server: debounce 300 ms), sortir naik → turun → tanpa urutan + Shift multi-sort (nomor urutan), pagination (rentang, page size, Halaman X dari Y, pertama/sebelum/berikut/terakhir), skeleton loading, kosong + slot `#empty`, slot `#cell-<id>`, `#toolbar`.
- Seleksi (`selectable` + `v-model:selection`, header indeterminate → ikon Minus) + toolbar `#bulk-actions`; menu ⋯ `#row-actions`; `#expanded` + `canExpand`; `@row-click` (Enter, abaikan elemen interaktif); `density`; `labels` untuk semua teks UI.
- `#admin/lib/table`: `valueUpdater`, `pageCount` (min 1), `pageRangeText` (format id-ID).
- Playground: tabel berita client (semua fitur) + arsip mode server dengan fetch tersimulasi.

File: `src/admin/components/AdminDataTable.vue`, `src/admin/lib/table.ts`, `src/admin/types.ts`, `src/admin/index.ts`, primitif `src/admin/ui/{table,select,checkbox}`, `tests/admin/{data-table,table-lib}.spec.ts`, `playground/App.vue`, `package.json`.

Keputusan kecil:
- Primitif `pagination` tidak di-generate (cukup tombol + teks).
- Density normal = `py-3` pada sel (lebih longgar dari default `p-2`), compact = `py-1`.
- State semi-terkontrol: internal ref selalu diperbarui; di mode server `props.state` menimpa; `update:state` dipancarkan di kedua mode.
- Kolom khusus `__select`, `__expand`, `__actions` dirender langsung di template (bukan via `FlexRender`).
- Test mount komponen generic lewat helper `mountTable` bertipe longgar.

Ditunda → Backlog "DataTable lanjutan": tampil/sembunyi kolom, filter faceted, pin & lebar kolom, header menempel, ekspor CSV.
