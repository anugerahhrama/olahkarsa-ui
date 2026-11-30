---
paths:
  - src/admin/**
  - src/admin.css
  - tests/admin/**
  - components.json
---

# Paket admin Vue (D-17)

- Impor internal wajib lewat subpath `#admin/*` (`package.json` `imports`), jangan `@/` atau path relatif lintas folder. Alias `@/` milik app konsumen tidak ada di paket.
- Generate primitif: `yes n | npx shadcn-vue@2.9.0 add <nama>` (tanpa `yes n` CLI macet di prompt overwrite primitif yang sudah ada, mis. button). CLI salah membaca alias utils: ganti `from "cn"` → `from "#admin/lib/utils"` dan hapus dependensi `cn` yang ditambahkan CLI ke `package.json`.
- Kelas warna ditulis lengkap di peta statis (`src/admin/lib/tone.ts`), jangan dirakit (`bg-${tone}`), supaya terbaca pemindai Tailwind.
- Paket tidak bergantung pada router/Inertia: tautan lewat `AdminLink` (`linkComponent` dari provide/inject), status `active` dari app.
- Jangan override kelas warna/radius/tinggi primitif di `src/admin/ui` (D-15). Komposit hanya menambah kelas layout/spacing.
- Chart (Unovis): item grid/flex yang berisi chart wajib `min-w-0`, kalau tidak lebar SVG yang terukur sebelumnya mendorong layout melebar (luber di mobile).
- Unovis mendefinisikan ulang `--vis-*` di elemennya sendiri dan dark mode-nya pakai `body.theme-dark`, bukan `.dark`. Mengoper `--vis-*` dari container tidak berpengaruh; warnai lewat selektor + `!` (mis. `[&_text[class*='central-label']]:!fill-foreground`). Warna seri pakai `chartColor()` (`var(--chart-N)`).
- Test komponen chart: stub `Vis*` di `global.stubs` (happy-dom tidak bisa mengukur SVG); logika angka diuji lewat `#admin/lib/chart`.
- Komponen generic (`<script setup generic="T">`, mis. `AdminDataTable`): `mount()` di test tidak bisa menginstansiasi T (jatuh ke `unknown`, props error di vue-tsc). Mount lewat helper bertipe longgar (`mount(Komponen as any, options)`).
- Tabel: pakai `@tanstack/vue-table` (peer opsional) dan perluas `AdminDataTable` — jangan buat tabel kedua. Kolom khusus (`__select`, `__expand`, `__actions`) dirender di template; checkbox indeterminate wajib diberi ikon `Minus` lewat slot (primitif selalu menampilkan `Check`).
- Komponen yang butuh peer opsional berat (Unovis, @tanstack/vue-table) diekspor lewat subpath sendiri (`/admin/charts`, `/admin/table`), bukan dari `#admin/index` — supaya app yang tidak memasangnya tetap bisa memakai `/admin` (keputusan user 2026-11-29).
- Tipe yang memakai `import('@tanstack/vue-table')` (atau Unovis) masuk `src/admin/table.types.ts`, bukan `types.ts` — `types.ts` diekspor dari inti dan app tanpa peer itu gagal typecheck. `tests/admin/entrypoints.spec.ts` menjaga graf impor `index.ts` bebas `@unovis/*`/`@tanstack/*`; komponen baru yang butuh peer berat masuk `charts.ts`/`table.ts`.
- `cn()` (tailwind-merge) menyisakan satu kelas `position`: `sticky` + `relative` → `sticky` hilang. Elemen sticky sudah jadi containing block untuk anak `absolute`, jadi jangan tambah `relative` di sana. Bug ini tidak tertangkap happy-dom — cek `getComputedStyle(...).position` di browser.
- AdminDataTable: state query (`update:state`: sorting, globalFilter, pagination, columnFilters) dipisah dari tampilan kolom (`v-model:view`: visibility, pinning, sizing) supaya UI kolom tidak memicu fetch di mode server. Fitur tampilan baru masuk `AdminTableView`, bukan `AdminTableState`.
- Test dropdown reka-ui: menu dibuka dengan `click()` pada trigger (bukan pointerdown), mount `attachTo: document.body`, cari item lewat `document.querySelector` (konten di-portal), lalu `await flushPromises()`.
- Prop berisi fungsi jangan dinamai `onX` (mis. `onConfirm`): Vue memperlakukannya sebagai listener `@x` dan bentrok dengan emit `x`. Pakai nama lain (`action`).
- Dialog konfirmasi: pakai `useConfirm()` / `AdminConfirmDialog` (Host sudah dipasang AdminShell), jangan bikin dialog baru. Dialog reka tanpa Description → oper `aria-describedby: undefined` ke Content supaya tidak muncul warning a11y.
- Form create/edit yang **pendek** (± ≤ 6 field, satu kolom, tanpa seksi) dibuka di **`AdminFormSheet`** (Sheet kanan, `<form>` native, `action` async), bukan dialog dan jangan merakit `#admin/ui/sheet` sendiri. Form panjang (banyak field/seksi, editor konten, upload banyak) → halaman sendiri dengan `AdminFormSection` (keputusan user 2026-11-29; batas 6 field = asumsi).
- Overlay yang punya `action` async (ConfirmDialog, FormSheet) mengunci penutupan selama loading: abaikan `update:open(false)` di `onOpenChange`, dan `preventDefault` pada `escape-key-down` / `pointer-down-outside` / `interact-outside`. Komposit overlay baru ikuti pola yang sama.
- Filter faceted AdminDataTable = Popover + Command (`AdminTableFacetFilter`), bukan DropdownMenu. Kotak cari muncul otomatis bila opsi > 15 (`facetSearchable()` / `FACET_SEARCH_THRESHOLD` di `#admin/lib/table`); kolom bisa memaksa lewat `meta.filter.searchable`. Command mencari di `textContent` item (ikut angka jumlah) dan mengosongkan kata kunci setelah memilih — bawaan primitif, jangan diubah.
- `npx shadcn-vue add` juga bisa menaikkan devDependency lain (mis. `@lucide/vue`) di `package.json`/lock selain menambah `cn` — selalu cek `git diff package.json package-lock.json` setelah generate.
- Facet async (`meta.filter.loadOptions`): input pakai `ListboxFilter` reka-ui dengan v-model sendiri (markup sama dengan `CommandInput`), bukan `CommandInput` — Command menyaring item lokal lewat `textContent` dan bisa menyembunyikan hasil server/opsi terpilih. Status kosong/loading/error dirender sendiri, bukan `CommandEmpty` (bergantung `filterState.search`). Test async: tunggu debounce dengan `setTimeout` sungguhan + `flushPromises()`.
- Pengecualian D-15 untuk a11y (D-20): primitif sengaja memakai `ring-ring/70` (bukan `/50`), `Checkbox` punya area klik `after:-inset-1`, tombol tutup `SheetContent` `size-10`, dan varian `default`/`destructive` `buttonVariants` punya `focus-visible:ring-offset-2 ring-offset-background` (ring tidak menyatu dengan isi tombol). **`shadcn-vue add` menimpa ini** → setelah generate ulang, cek `git diff src/admin/ui` dan pasang lagi.
- Aksesibilitas admin: `AdminShell` sudah merender `<main>`, skip link, dan `<nav>` sidebar, jadi jangan tambah `<main>` di halaman. `CardTitle` default `<h2>` (`as="h3"` untuk kartu bersarang). Grafik visual `aria-hidden` + tabel data `sr-only`. Kontrol per baris tabel diberi nama lewat `rowLabel`.
- Kontras/fokus di browser: warna & box-shadow ber-`transition` → baca `getComputedStyle` setelah ±0,5 detik (dan ±1,5 detik setelah ganti tema), kalau tidak yang terbaca nilai di tengah transisi.
- Gulir bersarang: `AdminDataTable` `maxHeight` hanya berlaku di `lg`+ (CSS var `--admin-table-max-h` di wrapper + kelas `lg:[&>[data-slot=table-container]]:max-h-[min(...)]`). Jangan pasang `max-height` inline/di bawah `lg` pada area gulir di dalam halaman.
- Default sidebar per viewport diatur di `AdminShell` (`initialOpen()`, tablet 768–1023 → ikon bila tanpa cookie/prop), bukan di primitif `SidebarProvider` (tertimpa shadcn add).
- reka `Progress`: `getValueLabel` **menimpa `aria-label`**. Teks nilai untuk pembaca layar lewat `getValueText` (`aria-valuetext`). Persen capaian > 100 → `achievementPercent()`; `progressPercent()` (dijepit) hanya untuk lebar bar.
- Tipografi admin (D-22 weight, D-23 ukuran) diatur dengan memetakan ulang `--font-weight-*` / `--text-*` di `src/admin.css` (`body:has([data-slot='sidebar-wrapper'])`), bukan mengganti kelas `font-*`/`text-*` di komponen atau primitif. Tetap pakai kelas Tailwind standar; ukuran arbitrer (`text-[11px]`) tidak ikut dipetakan. Batas bawah 11 px (`text-xs`).
