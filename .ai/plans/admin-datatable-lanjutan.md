# DataTable lanjutan

Slug: `admin-datatable-lanjutan` · Milestone 4 · scope dikonfirmasi user 2026-11-29: kelima bagian dikerjakan; CSV di mode server lewat event ke app; opsi facet dari definisi kolom.

## Konteks

`AdminDataTable` (`src/admin/components/AdminDataTable.vue`) sudah punya client/server, sortir multi, pencarian global, seleksi, aksi baris, expand, dan kepadatan. Halaman admin di app masih butuh lima hal: mengatur kolom yang tampil, filter per kolom (status, kategori), kolom tersemat dengan lebar yang bisa diubah, header yang menempel saat tabel panjang, dan ekspor CSV. Sesuai rule `admin-vue.md`, semuanya ditambahkan ke `AdminDataTable` yang sama memakai state TanStack. Tidak ada tabel kedua.

## Desain API (semuanya opsional, perilaku lama tidak berubah)

**Meta kolom.** Augmentasi `ColumnMeta` TanStack dilakukan di `src/admin/table.types.ts` (`declare module '@tanstack/vue-table'`), jadi inti `/admin` tetap bebas TanStack:
- `meta.label?: string`: nama kolom di menu Kolom, chip filter, dan header CSV. Fallback ke `header` kalau berupa string, lalu ke `id`.
- `meta.filter?: { title?: string; options?: { label: string; value: string; icon?: Component }[] }`: membuat kolom ini punya filter faceted di toolbar. Kalau `filterFn` belum diisi, kolom otomatis memakai `arrIncludesSome`.
- `meta.csv?: (row: T) => string | number | null | undefined`: nilai CSV kalau berbeda dari `getValue()`, misalnya untuk kolom yang hanya punya `cell`. Kolom tanpa accessor dan tanpa `meta.csv` tidak ikut CSV.

**Props baru**
- `columnToggle?: boolean` (default `true`): tombol "Kolom" di toolbar. Isinya `DropdownMenuCheckboxItem` per kolom yang `getCanHide()`, ditambah sub-menu "Sematkan" (kiri / kanan / lepas) per kolom yang `getCanPin()`. Tombol ini tidak tampil kalau tidak ada kolom yang bisa disembunyikan.
- `resizable?: boolean` (default `false`): menampilkan pegangan geser di tepi kanan header (`columnResizeMode: 'onChange'`), dengan `<table>` memakai `table-fixed` dan lebar per kolom dari `getSize()`. Klik dua kali di pegangan mengembalikan lebar default.
- `stickyHeader?: boolean` dan `maxHeight?: string` (mis. `'32rem'`): kontainer tabel jadi area gulir vertikal dan `thead` memakai `sticky top-0 z-10 bg-background`.
- `exportable?: boolean` dan `csvFilename?: string` (default `'data.csv'`): menampilkan tombol "CSV" di toolbar.
  - Mode client: mengunduh semua baris yang sudah difilter dan diurutkan (`getPrePaginationRowModel`, bukan hanya halaman yang tampil). Kolom yang ikut adalah kolom tampil non-khusus.
  - Mode server: memancarkan `export` dengan `AdminTableState` plus `columns: { id, label }[]` (kolom tampil). App mengambil semua barisnya lalu memakai helper `toCsv` / `downloadCsv`.

**State.** `AdminTableState` ditambah `columnFilters`, `columnVisibility`, `columnPinning`, dan `columnSizing` (tipe re-export TanStack di `table.types.ts`).
- `state` prop: di mode client berfungsi sebagai state awal, di mode server sebagai state terkontrol. Polanya sama dengan yang sekarang. Dengan ini app bisa memulai dengan kolom tersemat atau tersembunyi dan menyimpan preferensi user dari `update:state`.
- Mengubah filter kolom mengembalikan tabel ke `pageIndex: 0` dan memancarkan `update:state` tanpa debounce, karena berasal dari klik checkbox.
- Mode server memakai `manualFiltering` (sudah ada), jadi `columnFilters` hanya diteruskan ke app.

**Filter faceted (toolbar).** Per kolom yang punya `meta.filter` ada tombol `outline sm` berikon `ListFilter` + judul.
- Kalau ada nilai terpilih, tombol menampilkan badge jumlah atau label-labelnya (maksimal 2 label, lebih dari itu "N dipilih").
- Isinya `DropdownMenuCheckboxItem` per opsi, dengan jumlah baris per opsi di kanan. Jumlah ini hanya ada di mode client (`getFacetedUniqueValues`) dan dihitung terhadap filter lain.
- Di bawah opsi ada item "Hapus filter".
- Opsi diambil dari `meta.filter.options`. Kalau kosong di mode client, opsi diturunkan dari nilai unik kolom.
- Kalau ada filter aktif, tombol "Reset" muncul untuk menghapus semua filter kolom.
- Saya pakai `DropdownMenu` yang sudah ada, bukan Popover + Command. Jadi tidak ada primitif baru dan tidak ada kotak cari di dalam facet (cukup untuk daftar opsi yang pendek).

**Pin.** Sel dan header kolom yang tersemat memakai `sticky` + `left/right: column.getStart/After()px` + `bg-background` (baris terpilih tetap `bg-muted`). Kolom tersemat terakhir di kiri / pertama di kanan diberi bayangan tepi tipis. Kolom khusus `__select`/`__expand` otomatis tersemat kiri dan `__actions` tersemat kanan setiap kali ada pin, supaya urutannya tidak aneh.

**Label baru** di `AdminTableLabels`: `columns`, `pin`, `pinLeft`, `pinRight`, `unpin`, `resetFilters`, `clearFilter`, `exportCsv`, `resize`. Default dalam Bahasa Indonesia.

**Helper** di `src/admin/lib/table.ts` (murni, diekspor dari `/admin/table`):
- `toCsv(headers: string[], rows: unknown[][], { delimiter = ',' })`: meng-escape kutip, koma, dan baris baru (RFC 4180). Sel yang diawali `= + - @` (tab/CR) diberi awalan `'` untuk mencegah formula injection di Excel. `null`/`undefined` → kosong. Baris dipisah `\r\n`.
- `downloadCsv(filename, csv)`: membuat Blob dengan BOM UTF-8 (agar Excel membaca karakter dengan benar) lalu mengunduhnya lewat `<a download>` sementara.
- `columnLabel(column)`: dipakai bersama oleh menu dan CSV.

## Perubahan file

- `src/admin/table.types.ts`: augmentasi `ColumnMeta`, tipe state baru, perluasan `AdminTableState`/`AdminTableLabels`, dan tipe payload `AdminTableExport`.
- `src/admin/lib/table.ts`: `toCsv`, `downloadCsv`, `columnLabel`.
- `src/admin/table.ts`: ekspor helper baru.
- `src/admin/components/AdminDataTable.vue`: state, opsi `useVueTable` (`getFacetedRowModel`, `getFacetedUniqueValues`, `enableColumnResizing`, `columnResizeMode`), toolbar (facet, Reset, Kolom, CSV), header dan sel sticky/resize, emit `export`. File ini sudah 512 baris, jadi toolbar facet saya pecah ke komponen internal `src/admin/components/AdminTableFacetFilter.vue` (tidak diekspor publik) agar tetap terbaca.
- `src/admin/ui/table/Table.vue`: menambah prop `containerClass` (hanya layout) ke `div[data-slot=table-container]`. Ini dibutuhkan karena header menempel memerlukan max-height pada kontainer gulir yang sebenarnya. Kelas warna/radius tidak disentuh.
- `playground/App.vue`: contoh client dengan facet status, kolom tersemat, resizable, header menempel, dan CSV. Contoh server dengan facet + handler `@export`.
- `tests/admin/table-lib.spec.ts`: test `toCsv` (escape, injection, null, delimiter) dan `columnLabel`.
- `tests/admin/data-table.spec.ts`: describe baru "AdminDataTable kolom, filter, CSV":
  - state awal `columnVisibility` menyembunyikan kolom (th/td hilang, colspan menyesuaikan);
  - menu Kolom menyembunyikan kolom dan memancarkan `update:state`;
  - facet di client menyaring baris, menampilkan jumlah, mengembalikan ke halaman 1, dan Reset menghapus filter;
  - facet di server memancarkan `columnFilters` tanpa menyaring lokal;
  - `columnPinning` memberi `position: sticky` + offset `left`;
  - `stickyHeader`/`maxHeight` menempatkan kelas/style di kontainer dan thead;
  - `resizable` merender pegangan dan width per kolom;
  - CSV di client memanggil `downloadCsv` dengan semua baris terfilter (spy di modul lib);
  - CSV di server memancarkan `export` dengan state + kolom.
  Interaksi dropdown dicoba lewat trigger reka-ui di happy-dom. Kalau portal tidak terbuka, pakai `defineExpose({ table })` untuk mengubah state dan uji rendernya.
- `README.md`: bagian AdminDataTable (meta kolom, props baru, contoh `@export` + `toCsv`) dan daftar ekspor `/admin/table`.

## Asumsi (belum ada BRIEF)

- **Asumsi:** pengaturan kolom (visibilitas/pin/lebar) tidak disimpan oleh paket. App yang menyimpannya dari `update:state` kalau mau persisten.
- **Asumsi:** CSV memakai delimiter `,` + BOM UTF-8. Bisa diganti lewat prop `csvDelimiter` (mis. `;` untuk Excel berlocale Indonesia).
- **Asumsi:** facet memakai DropdownMenu tanpa kotak cari. Kalau nanti opsinya banyak (>15), Popover + Command ditambahkan sebagai fitur Backlog.
- **Asumsi:** perluasan `AdminTableState` bersifat aditif dan tidak breaking, sehingga masuk v0.3.x. Tag diputuskan user.

## Verifikasi

- Selama kerja: `npx vitest run tests/admin/data-table.spec.ts tests/admin/table-lib.spec.ts tests/admin/entrypoints.spec.ts --reporter=dot` + `npx vue-tsc --noEmit`.
- Cek visual di playground (`npm run dev` lewat preview): facet, menu kolom, pin + gulir horizontal di lebar mobile, header menempel, resize, unduh CSV, dan dark mode.
- Gate penuh sekali di akhir: `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Perubahan saat implementasi

- **View dipisah dari state:** `columnVisibility`/`columnPinning`/`columnSizing` pindah ke `AdminTableView` (`v-model:view`, prop `view`), bukan bagian dari `AdminTableState`. Alasannya: di mode server, app melakukan query ulang tiap `update:state`, dan menggeser/menyembunyikan kolom tidak boleh memicu fetch. Lebar kolom dipancarkan sekali saat geser selesai. `AdminTableState` hanya ditambah `columnFilters` (wajib di tipe, jadi literal state di app perlu `columnFilters: []`).
- **filterFn facet:** filter khusus (nilai sel atau isi array ∈ nilai filter), bukan `arrIncludesSome`, karena `arrIncludesSome` mengharuskan nilai sel berupa array.
- **Table.vue:** prop `tableStyle` (lebar total saat `resizable`) menggantikan `containerClass`. `style`/`data-testid` sudah jatuh ke kontainer gulir lewat fallthrough attrs, jadi `max-height` bisa diterapkan tanpa prop baru.
- **Pin UI:** menu Kolom → dua sub-menu "Sematkan kiri/kanan" berisi checkbox per kolom. Label `pin`/`unpin` tidak dipakai.
- **Jebakan:** `cn()` (tailwind-merge) membuang `sticky` kalau digabung dengan `relative`. Header sticky tidak memakai `relative`.

## Outcome

2026-11-29 — selesai, gate hijau (typecheck, 88 test, `npm pack --dry-run`).

- **Dibangun:** filter faceted per kolom (`meta.filter`, jumlah per opsi di client, opsi otomatis dari nilai unik, Hapus filter / Reset), menu Kolom (sembunyi + sub-menu Sematkan kiri/kanan), `resizable` (pegangan geser, klik dua kali reset, view dipancarkan saat geser selesai), `sticky-header` + `max-height`, `exportable` (client: unduh semua baris terfilter & terurut; server: event `export` `{ state, columns }`), helper `toCsv` / `downloadCsv` / `columnLabel`.
- **File:** `src/admin/components/AdminDataTable.vue`, `src/admin/components/AdminTableFacetFilter.vue` (baru, internal), `src/admin/table.types.ts` (augmentasi `ColumnMeta`, `AdminTableView`, `AdminTableExport`, label baru), `src/admin/lib/table.ts`, `src/admin/table.ts`, `src/admin/ui/table/Table.vue` (prop `tableStyle`), `tests/admin/{data-table,table-lib,entrypoints}.spec.ts`, `playground/App.vue`, `README.md`.
- **Keputusan kecil:** kolom khusus otomatis tersemat begitu ada pin (ukuran 40/48/56 px); kolom tersemat diberi lebar pasti agar offset sticky tepat; menyembunyikan kolom data terakhir dinonaktifkan; nilai CSV dari `meta.csv` → `getValue()`, kolom tanpa accessor & tanpa `meta.csv` dilewati; delimiter default `,` + BOM UTF-8.
- **Breaking kecil:** `AdminTableState.columnFilters` wajib di tipe — literal state di app perlu `columnFilters: []`.
- **Ditunda:** kotak cari di facet (Popover + Command) → Backlog. Persistensi view diserahkan ke app.
- **Dicek di browser:** desktop, mobile 375px, dark; header menempel, pin saat gulir horizontal, filter Draf (11 baris), tanpa error console.
