# Facet dengan kotak cari


## Context

Filter faceted `AdminDataTable` (`src/admin/components/AdminTableFacetFilter.vue`) saat ini `DropdownMenu` + `DropdownMenuCheckboxItem`. Untuk kolom dengan opsi banyak (kategori, wilayah, mitra) daftar panjang tanpa cara mencari. Fitur ini memindahkan facet ke pola shadcn "Data Table Faceted Filter": **Popover + Command**, dengan kotak cari yang muncul otomatis bila opsi > 15, dan bisa dipaksa per kolom.

Keputusan user (kickoff 2026-11-29):
- Pemicu: otomatis bila `options.length > 15`, override per kolom `meta.filter.searchable: true | false`. Semua facet pakai Popover+Command (tampilan seragam); hanya input cari yang kondisional.
- Scope: pencarian opsi di klien saja. Muat opsi async dari server **tidak** termasuk (catat ke Backlog).

## Langkah

1. **Primitif** — `yes n | npx shadcn-vue@2.9.0 add popover command` (rule admin-vue: ganti `from "cn"` → `#admin/lib/utils`, hapus dep `cn` dari `package.json`). Command shadcn-vue memakai reka-ui `ListboxRoot` + `useFilter` — tidak ada dependensi baru. Kalau CLI juga menarik `dialog` (CommandDialog), biarkan bila hanya file ui; jangan ekspor publik. Primitif tidak dimodifikasi (D-15).
2. **Tipe** — `src/admin/table.types.ts`:
   - `AdminColumnFilterMeta.searchable?: boolean` (doc: default otomatis bila opsi > 15).
   - `AdminTableLabels`: `filterSearch` (placeholder, default `'Cari…'` — atau `'Cari {title}'` dirakit di komponen) dan `noOptions` (default `'Tidak ada opsi.'`).
   - Konstanta `FACET_SEARCH_THRESHOLD = 15` di `src/admin/lib/table.ts` + helper murni `facetSearchable(meta, count)` supaya diuji tanpa DOM.
3. **AdminTableFacetFilter.vue** — ganti markup:
   - `Popover` > `PopoverTrigger as-child` > `Button` yang sama (badge terpilih tetap, `data-testid="facet-<id>"`).
   - `PopoverContent align="start" class="w-56 p-0"` > `Command` (multi-select, filter klien bawaan) > `CommandInput v-if="searchable"` > `CommandList` > `CommandEmpty` > `CommandGroup` berisi `CommandItem` per opsi (`data-testid="facet-option-<id>"`, `@select.prevent` → toggle; indikator centang ala shadcn: kotak dengan `Check` saat terpilih, ikon opsi, jumlah di kanan) > separator + item "Hapus filter" (`facet-clear-<id>`).
   - Pencarian cocok ke **label** (bukan value) — `CommandItem` diberi `:value="option.label"` atau filter kustom; state terpilih tetap berbasis `option.value`.
   - Logika `counts`, `options`, `selected`, `toggle` dipertahankan.
   - Props baru `searchText`, `emptyText` dioper dari `AdminDataTable.vue` (baris ~589) via `text.filterSearch`/`text.noOptions`.
4. **Test** — `tests/admin/data-table.spec.ts`: sesuaikan 2 test facet yang ada (popover reka di-portal; buka lewat `click()` trigger, `attachTo: document.body`, `flushPromises`). Tambah:
   - ≤ 15 opsi → tidak ada input cari; > 15 → ada; `searchable: true/false` menimpa.
   - Mengetik di input menyaring opsi menurut label; tak ada hasil → teks kosong.
   - Toggle opsi tetap memancarkan `columnFilters` & tidak menutup popover.
   - `tests/admin/table-lib.spec.ts`: `facetSearchable`.
5. **Playground** — `playground/App.vue`: tambah kolom contoh dengan > 15 opsi (mis. `region`, ~20 provinsi/kota) agar kotak cari terlihat.
6. **Rule** — saat `/wrap`, catat ke `.ai/rules/admin-vue.md`: facet = Popover+Command, ambang 15 + `searchable`; jebakan test Listbox reka (bila ada).

## Asumsi

- Ambang 15 dihitung dari jumlah opsi yang tampil (dideklarasikan atau diturunkan), bukan jumlah baris data.
- Pencarian case/aksen-insensitive bawaan `useFilter` reka (`contains`) cukup; tidak ada pencarian fuzzy.

## Di luar scope

Opsi async/server-side search (→ Backlog), perubahan facet di menu Kolom, varian facet single-select.

## Verifikasi

- Selama kerja: `npx vitest run tests/admin/data-table.spec.ts tests/admin/table-lib.spec.ts --reporter=dot` + `npx vue-tsc --noEmit`.
- Browser: `npm run dev` (preview_start) → tabel playground, buka facet kecil (tanpa input) & besar (dengan input), ketik, pilih, cek light/dark & mobile.
- Akhir: gate penuh `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Outcome

**2026-11-29 — selesai (✅).** Gate hijau: typecheck, 115 test, `npm pack --dry-run`.

- Primitif baru `src/admin/ui/popover`, `src/admin/ui/command` (+ `src/admin/ui/dialog` yang ditarik `CommandDialog`; tidak diekspor). Impor `cn` → `#admin/lib/utils`.
- `AdminTableFacetFilter.vue` ditulis ulang: Popover + Command `multiple`; `CommandItem @select.prevent` → `toggle()`; indikator centang kotak ala shadcn; item "Hapus filter" di grup terpisah. testid baru: `facet-content-<id>`, `facet-search-<id>`, `facet-empty-<id>`.
- `#admin/lib/table`: `FACET_SEARCH_THRESHOLD = 15`, `facetSearchable(meta, count)`.
- `table.types.ts`: `AdminColumnFilterMeta.searchable`, label `filterSearch` ('Cari opsi…') & `noOptions` ('Tidak ada opsi.'); dioper dari `AdminDataTable.vue`.
- Test: 3 test baru di `tests/admin/data-table.spec.ts` (ambang, override, cari + pilih + kosong), 1 di `tests/admin/table-lib.spec.ts`; test facet lama lolos tanpa diubah.
- Playground: kolom Wilayah (20 provinsi) dengan kotak cari. Dicek di browser: cari, pilih, mobile 375px, dark — console bersih.

Keputusan kecil:
- Pencarian memakai filter bawaan Command (textContent item), jadi angka jumlah ikut tercocokkan; kata kunci dikosongkan setelah memilih (bawaan primitif, D-15).
- CLI shadcn menaikkan `@lucide/vue` dev 1.83→1.84 di `package-lock.json`; `package.json` dikembalikan, lockfile dibiarkan di luar commit (keputusan user).

Ditunda: muat opsi async dari server → Backlog "Facet opsi async" (Next up).
