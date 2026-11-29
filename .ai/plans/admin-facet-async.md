# Facet opsi async


## Context

Filter faceted di AdminDataTable (`AdminTableFacetFilter`) sekarang hanya menerima opsi statis (`meta.filter.options`) atau nilai unik kolom (mode client). Kolom dengan opsi ribuan, mis. penulis, organisasi, atau kota, tidak bisa dideklarasikan statis. App harus bisa mencari opsi ke server menurut kata kunci. Fitur ini lanjutan dari "Facet dengan kotak cari" (Milestone 5).

## Pendekatan

### API (`src/admin/table.types.ts`)
- `AdminColumnFilterMeta.loadOptions?: (query: string, ctx: { signal: AbortSignal }) => Promise<AdminFilterOption[]>`. Kalau diisi, facet masuk **mode async**:
  - kotak cari selalu tampil (`searchable` diabaikan),
  - jumlah per opsi tidak ditampilkan,
  - `options` (kalau ada) hanya dipakai sebagai **seed label** untuk nilai yang sudah terpilih dari state awal (mis. dari URL).
- `AdminColumnFilterMeta.debounce?: number` (ms, default `FACET_DEBOUNCE_MS = 300`).
- `AdminTableLabels` mendapat 3 teks baru: `loadingOptions` ("Memuat…"), `optionsError` ("Gagal memuat opsi."), dan `retry` ("Coba lagi"). Default-nya diisi di `AdminDataTable.vue`.

### Helper murni (`src/admin/lib/table.ts`)
- `FACET_DEBOUNCE_MS = 300`.
- `mergeFacetOptions(selected: string[], known: Map<string, AdminFilterOption>, results: AdminFilterOption[])`. Hasilnya: opsi terpilih lebih dulu (label dari `known`, kalau tidak ada fallback ke `{ label: value, value }`), lalu hasil cari yang belum terpilih, tanpa duplikat. Diuji di `tests/admin/table-lib.spec.ts`.
  - Tipe `AdminFilterOption` ada di `table.types.ts`, yang sudah boleh diimpor `lib/table.ts`. Graf impor inti (`index.ts`) tidak berubah, jadi `entrypoints.spec` tetap hijau.

### Komponen (`AdminTableFacetFilter.vue`)
- `isAsync = !!filterMeta.loadOptions`. Cabang client/statis yang sudah ada tidak berubah.
- State async: `query`, `results`, `loading`, `error`, dan `known: Map` (cache label dari seed `options` dan semua hasil yang pernah diterima).
- Muat saat popover dibuka (`@update:open`) dengan `query` saat ini, lalu tiap `query` berubah setelah debounce (`useDebounceFn` dari `@vueuse/core`, sudah ada di peer/dev). Request lama dibatalkan dengan `AbortController` dan diberi nomor urut, jadi hasil basi diabaikan walau loader mengabaikan `signal`. `AbortError` tidak dianggap error.
- **Input:** Command bawaan menyaring item lokal lewat `textContent` (`filterState.search`). Hasil server tidak boleh disaring ulang, karena server bisa mencocokkan field lain dan opsi terpilih yang tidak cocok tetap harus tampil. Jadi mode async memakai `ListboxFilter` reka-ui langsung dengan `v-model="query"` sendiri, dibungkus markup yang sama dengan `CommandInput` (wrapper + ikon `Search`). Primitif di `src/admin/ui` tidak diedit. Keyboard nav tetap dari `Command`/`ListboxRoot`.
- Daftar opsi = `mergeFacetOptions(...)`. Status dirender sendiri (bukan `CommandEmpty`, karena itu bergantung pada `filterState.search`):
  - loading → baris "Memuat…" (`facet-loading-<id>`, `aria-live="polite"`),
  - error → teks error + item "Coba lagi" (`facet-retry-<id>`),
  - hasil kosong → `noOptions` (`facet-empty-<id>`).
- `toggle()` sekarang mengurutkan nilai menurut daftar gabungan (opsi terpilih + hasil), bukan `options` statis. Kalau tidak, nilai terpilih yang tidak ada di hasil cari saat ini akan hilang. Label badge di tombol diambil dari `known`.

### Dokumentasi & demo
- README §Filter faceted: satu paragraf `loadOptions` (+ contoh singkat `fetch` dengan `signal`).
- `playground/App.vue`: kolom "Penulis" dengan `loadOptions` palsu (latensi ±400 ms, sesekali error untuk mencoba "Coba lagi").

## Asumsi (brief tidak ada; konfirmasi kalau keliru)
- Opsi dimuat saat popover dibuka dengan query kosong. Tidak ada minimal karakter.
- Debounce default 300 ms.
- Tidak ada cache per query: tiap pembukaan atau ketikan memanggil server lagi. Cache cukup untuk label.
- Nilai terpilih tanpa label yang diketahui ditampilkan apa adanya (`value`). App bisa memberi label lewat `options` sebagai seed.
- Mode async bekerja di mode client maupun server. Penyaringan baris tetap mengikuti mode tabel.

## File
- `src/admin/table.types.ts`, `src/admin/lib/table.ts`, `src/admin/components/AdminTableFacetFilter.vue`, `src/admin/components/AdminDataTable.vue` (label baru + oper ke facet)
- `tests/admin/table-lib.spec.ts`, `tests/admin/data-table.spec.ts` (describe "facet async")
- `README.md`, `playground/App.vue`
- `.ai/rules/admin-vue.md` (saat /wrap: aturan mode async / ListboxFilter)

## Verifikasi
- Test cepat: `npx vitest run tests/admin --reporter=dot` + `npx vue-tsc --noEmit`.
- Test baru (fake timers + loader `vi.fn` berbasis promise):
  - buka → loader dipanggil dengan `''`;
  - ketik → loader dipanggil sekali setelah debounce, dan request sebelumnya `signal.aborted`;
  - hasil basi (resolve terlambat) diabaikan;
  - loading/error/retry tampil;
  - opsi terpilih tetap tampil saat tidak ada di hasil, dan labelnya dari cache/seed;
  - `columnFilters` terpancar benar;
  - tanpa jumlah;
  - item tidak disaring lokal (hasil server yang tidak memuat kata kunci tetap tampil).
- Cek browser: playground lewat preview (ketik, loading, error → Coba lagi, pilih, badge).
- Gate penuh sekali di akhir: `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Outcome

**2026-11-29 — selesai.** Gate hijau: typecheck, 120 test, `npm pack --dry-run`. Dicek di playground (cari, pilih → badge, error → Coba lagi, console bersih).

- **API:** `meta.filter.loadOptions(query, { signal })` + `meta.filter.debounce` (default `FACET_DEBOUNCE_MS = 300`); label baru `loadingOptions`, `optionsError`, `retry` di `AdminTableLabels`.
- **Helper:** `mergeFacetOptions(selected, known, results)` di `#admin/lib/table` (internal, tidak diekspor publik) — terpilih dulu, fallback label = nilai, tanpa duplikat.
- **Komponen:** `AdminTableFacetFilter` mode async — Popover terkontrol (`open`), muat saat dibuka, `useDebounceFn` saat mengetik, `AbortController` + nomor urut (hasil basi diabaikan, `AbortError` bukan error), cache label `known` (seed dari `options` + semua hasil), ikon `LoaderCircle` saat memuat, `aria-live` untuk status. Input `ListboxFilter` sendiri supaya Command tidak menyaring ulang hasil server. Popover ditutup → request dibatalkan.
- `toggle()` mengurutkan menurut daftar gabungan supaya nilai terpilih di luar hasil cari tidak hilang.
- **File:** `src/admin/table.types.ts`, `src/admin/lib/table.ts`, `src/admin/components/AdminTableFacetFilter.vue`, `src/admin/components/AdminDataTable.vue`, `tests/admin/table-lib.spec.ts`, `tests/admin/data-table.spec.ts` (4 test "facet async"), `README.md`, `playground/App.vue` (kolom Penulis, ketik "gagal" → error).
- **Ditunda / asumsi tetap:** tanpa minimal karakter, tanpa cache per query, tanpa paging hasil ("muat lebih banyak"). Nilai terpilih tanpa label → nilai mentah kecuali app memberi `options` seed.
