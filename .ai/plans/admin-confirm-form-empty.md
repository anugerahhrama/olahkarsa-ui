# ConfirmDialog, FormSection, EmptyState admin

## Context
Ini fitur terakhir Milestone 4. Halaman CRUD di app admin butuh tiga hal: konfirmasi sebelum aksi destruktif (misalnya hapus baris dari menu aksi AdminDataTable), seksi form berjudul yang tampilannya seragam, dan keadaan kosong yang lebih kaya daripada teks `emptyText`. Semuanya masuk inti `@olahkarsa/ui/admin` karena tidak butuh peer berat. Scope sudah disetujui user: ketiga komponen, dengan ConfirmDialog yang bisa dipakai secara deklaratif **dan** imperatif.

## Rancangan

### 1. Primitif `alert-dialog`
- `npx shadcn-vue@2.9.0 add alert-dialog` → `src/admin/ui/alert-dialog/*`. Sesuai rule: ganti `from "cn"` → `from "#admin/lib/utils"`, lalu hapus dependensi `cn` yang ditambahkan CLI ke `package.json`. Kelas primitif tidak di-override.

### 2. `AdminConfirmDialog.vue` (deklaratif)
- Props: `title`, `description?`, `confirmText` (default `'Hapus'`), `cancelText` (default `'Batal'`), `tone: 'destructive' | 'default'` (default `'destructive'`, dipetakan ke varian Button `destructive`/`default`), `action?: () => unknown` (rencana awal `onConfirm`, lihat Outcome).
- `v-model:open` (defineModel). Slot `default` untuk isi tambahan (misalnya nama item yang akan dihapus) dan slot `trigger` (memakai AlertDialogTrigger as-child).
- Async: kalau `action` mengembalikan Promise, tombol konfirmasi masuk status loading (`disabled` + ikon `Loader2` berputar, `aria-busy`), batal ikut dinonaktifkan, lalu dialog tertutup setelah Promise selesai. Kalau Promise reject, dialog tetap terbuka, loading berhenti, dan error di-emit (`error`), tidak ditelan. Event `confirm` dan `cancel` di-emit.
- Klik tombol konfirmasi memakai `@click.prevent` di AlertDialogAction supaya reka-ui tidak menutup dialog sebelum async selesai.

### 3. `useConfirm()` + `AdminConfirmHost.vue` (imperatif)
- `src/admin/composables/confirm.ts`: state reaktif modul-level (satu antrean global, cukup untuk satu SPA). `confirm(opts) → Promise<boolean>` mengisi opsi dan membuka dialog; resolve `true` saat konfirmasi, `false` saat batal atau Esc. Opsi = props ConfirmDialog (title, description, confirmText, cancelText, tone, `action?` async).
- Panggilan kedua saat dialog masih terbuka → panggilan lama di-resolve `false` dan diganti yang baru.
- `AdminConfirmHost.vue` merender satu `AdminConfirmDialog` yang terikat ke state itu. **AdminShell memasangnya otomatis**, sehingga app yang memakai shell tinggal memanggil `useConfirm()`. App tanpa shell memasang `<AdminConfirmHost />` sendiri.
- Ekspor: `useConfirm`, `AdminConfirmDialog`, `AdminConfirmHost`, dan tipe `AdminConfirmOptions` (di `types.ts`).

### 4. `AdminFormSection.vue`
- Props `title`, `description?`. Slot `default` (field), `actions?` (footer), `aside?` opsional.
- Layout dua kolom ala settings page: di `md:` judul/deskripsi di kiri (1/3) dan konten di kanan (2/3); di mobile ditumpuk. Konten dibungkus `Card` primitif tanpa override warna; `actions` berada di footer card dengan rata kanan dan border atas. Prop `layout: 'split' | 'stacked'` (default `'split'`). `stacked` = judul di header card.

### 5. `AdminEmptyState.vue`
- Props `title`, `description?`, `icon?: Component`. Slot `actions` dan `default`.
- Mengikuti DESIGN-LANGUAGE §Empty state: kotak `bg-surface` dengan border putus-putus (token, bukan hex), ikon dalam chip bulat, judul, kalimat ajakan, lalu tombol. Prop `bordered` (default `true`) supaya bisa dimatikan saat dipakai di dalam sel tabel: `<AdminDataTable>` slot `#empty` → `<AdminEmptyState :bordered="false">`. AdminDataTable tidak diubah.
- Token warna: pakai kelas yang sudah ada di admin.css (`bg-muted`/`border-border`, diverifikasi saat implementasi). Kalau perlu kelas surface brand, tulis lengkap (rule tone.ts).

### 6. Ekspor & playground
- `src/admin/index.ts`: ekspor ketiga komponen + Host + `useConfirm` + tipe. Tidak ada impor `@unovis`/`@tanstack` (dijaga entrypoints.spec).
- `playground/App.vue`: aksi baris "Hapus" di tabel memanggil `useConfirm()` dengan delay async 800 ms. Ditambah satu contoh FormSection (2 seksi: Profil, Keamanan) dan EmptyState (kartu "Belum ada berita" + slot empty di tabel saat filter tanpa hasil).
- README: bagian singkat pemakaian ConfirmDialog/useConfirm, FormSection, EmptyState.

## Asumsi
- Teks default berbahasa Indonesia (`Hapus`/`Batal`), sama seperti `emptyText` 'Tidak ada data.'.
- `useConfirm` memakai state global modul (bukan provide/inject): satu dialog konfirmasi per app sudah cukup. Konsekuensinya, pada SSR state ikut dibagi antar-request. Paket ini SPA/Inertia tanpa SSR, jadi diterima; dicatat di README.
- Error dari `action` tidak ditampilkan di dalam dialog. App yang menampilkan toast-nya sendiri (paket belum punya toast).

## File
- Baru: `src/admin/ui/alert-dialog/*`, `src/admin/components/AdminConfirmDialog.vue`, `AdminConfirmHost.vue`, `AdminFormSection.vue`, `AdminEmptyState.vue`, `src/admin/composables/confirm.ts`, `tests/admin/confirm.spec.ts`, `tests/admin/form-empty.spec.ts`
- Ubah: `src/admin/index.ts`, `src/admin/types.ts`, `src/admin/components/AdminShell.vue` (pasang Host), `playground/App.vue`, `README.md`, `package.json` (hanya kalau CLI menambah dependensi yang perlu dibuang)

## Test
- `confirm.spec.ts` (mount `attachTo: document.body`, query lewat `document.querySelector` karena di-portal, `flushPromises`):
  - deklaratif: `open=true` → judul/deskripsi tampil; klik konfirmasi → emit `confirm` + `update:open(false)`; batal → `cancel`.
  - async: action Promise belum selesai → tombol `disabled` + `aria-busy`, dialog tetap terbuka; setelah resolve → tertutup. Reject → tetap terbuka + emit `error`.
  - tone `destructive` → tombol berkelas `bg-destructive`.
  - `useConfirm`: Host ter-mount, `confirm()` → klik konfirmasi → resolve `true`; batal → `false`; dua panggilan beruntun → yang pertama `false`.
  - AdminShell merender Host (dialog muncul lewat `useConfirm` tanpa memasang Host manual).
- `form-empty.spec.ts`: FormSection merender judul/deskripsi/slot actions, `layout` stacked vs split. EmptyState merender ikon/judul/actions, `bordered=false` menghapus kelas border.

## Verifikasi
- Selama kerja: `npx vitest run tests/admin --reporter=dot` + `npx vue-tsc --noEmit`
- Browser: `npm run dev` (playground) lewat preview → klik Hapus di tabel → dialog muncul, loading, lalu tertutup; cek mobile (375 px) untuk FormSection dan dark mode.
- Akhir (sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`

## Outcome

**2026-11-29 — selesai (✅), Milestone 4 ditutup.** Gate: typecheck OK, 103 test hijau, `npm pack --dry-run` OK.

Yang dibangun:
- Primitif `src/admin/ui/alert-dialog/*` (shadcn-vue 2.9.0; impor `cn` diperbaiki, dependensi `cn` dibuang).
- `AdminConfirmDialog.vue`: `v-model:open`, slot `trigger`/`default`, `tone` destructive|default, `action` async (loading + `aria-busy`, Batal & Esc diblok selama loading, reject → tetap terbuka + emit `error`), emit `confirm`/`cancel` (cancel juga lewat Esc).
- `composables/confirm.ts` + `AdminConfirmHost.vue`: `useConfirm()` → `Promise<boolean>`, state global modul, panggilan baru me-resolve yang lama `false`, hanya host pertama yang merender. AdminShell memasang Host otomatis.
- `AdminFormSection.vue` (split|stacked, slot actions/aside) dan `AdminEmptyState.vue` (chip ikon `toneClasses.primary`, `bordered`).
- Ekspor di `index.ts`, tipe `AdminConfirmTone`/`AdminConfirmOptions` di `types.ts`, contoh di playground (hapus baris imperatif 800 ms, bulk delete deklaratif, empty di tabel, pengaturan 2 seksi), README.
- Test: `tests/admin/confirm.spec.ts` (11), `tests/admin/form-empty.spec.ts` (4).

Keputusan kecil:
- Prop async dinamai `action`, bukan `onConfirm`, karena Vue menganggap prop `onX` sebagai listener `@x`.
- Konfirmasi memakai `Button` biasa (bukan `AlertDialogAction`) supaya reka tidak langsung menutup dialog sebelum async selesai.
- Tanpa deskripsi → `aria-describedby: undefined` ke Content untuk mematikan warning reka.
- `package-lock.json` ikut berubah: versinya disamakan ke 0.3.0.

Dicek di browser (playground): hapus satu baris, batal dengan Esc, bulk delete, mobile 375 px tanpa scroll horizontal, dark mode, console bersih.

Ditunda: toast untuk error `action` (paket belum punya toast); facet dengan kotak cari → Milestone 5.
