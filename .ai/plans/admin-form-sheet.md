# Form sheet admin

## Context

Rule `admin-vue.md` (keputusan user 2026-11-29) sudah menetapkan bahwa form create/edit yang **pendek** dibuka di Sheet dari kanan. Paket belum punya kompositnya, jadi tiap app terpaksa merakit sendiri `Sheet` + header + footer + loading. Fitur ini menambah `AdminFormSheet` ke `@olahkarsa/ui/admin`. Pola async-nya sama dengan `AdminConfirmDialog`, supaya perilakunya seragam di seluruh paket.

## API `AdminFormSheet`

```vue
<AdminFormSheet v-model:open title="Tambah kategori" description="…" :action="simpan"
                submit-text="Simpan" cancel-text="Batal" @submit @cancel @error>
  <template #trigger><Button>Tambah</Button></template>
  <!-- field -->
</AdminFormSheet>
```

- Props: `title`, `description?`, `submitText='Simpan'`, `cancelText='Batal'`, `action?: () => unknown` (boleh async), `submitDisabled?`, `class?` (diteruskan ke SheetContent, misalnya untuk lebar).
- Emit: `submit` (setelah `action` selesai, lalu sheet ditutup), `cancel` (ditutup tanpa submit: tombol Batal, X, Esc, atau klik overlay), `error` (kalau `action` reject, sheet tetap terbuka).
- Slot: `default` (field), `trigger` (opsional, `SheetTrigger as-child`).

## Perilaku

- Isi sheet dibungkus `<form novalidate=false @submit.prevent>`, sehingga Enter men-submit dan validasi native (`required`, `type=email`) jalan tanpa tambahan apa pun. Tombol Simpan memakai `type="submit"`, tombol Batal `type="button"`.
- Saat loading: tombol nonaktif, Simpan menampilkan `Loader2` animate-spin dan `aria-busy`, dan sheet **tidak bisa ditutup**. `onOpenChange(false)` diabaikan, `escape-key-down` dan `pointer-down-outside` di-`preventDefault`. Tombol X bawaan primitif juga tertahan karena tutupnya lewat `update:open`.
- Layout: `SheetHeader` → area field `flex-1 overflow-y-auto px-4 grid gap-4` → `SheetFooter` dengan `flex-row justify-end border-t` (Batal `outline`, Simpan `default`). Yang ditambah hanya kelas layout/spacing, warna dan radius primitif tidak disentuh (D-15).
- Tanpa `description` → oper `aria-describedby: undefined` ke Content (rule a11y).

**Asumsi:**
- Lebar default `sm:max-w-md` (primitif `sm:max-w-sm` terlalu sempit untuk label + input). App bisa menimpanya lewat `class`.
- Sheet **tidak** me-reset state form saat ditutup. State form milik app (cocok dengan `useForm` Inertia).
- Kalau `action` tidak diberikan, submit langsung emit `submit` lalu menutup sheet.
- Tidak ada validasi/skema form di paket. Pesan error per field tetap tanggung jawab app.

## File

- Baru: `src/admin/components/AdminFormSheet.vue` (meniru struktur `AdminConfirmDialog.vue`: `onOpenChange`, flag `submitting`, `blockWhileLoading`).
- `src/admin/index.ts`: export `AdminFormSheet`. Inti, tanpa peer berat.
- Baru: `tests/admin/form-sheet.spec.ts`, mengikuti pola `confirm.spec.ts` (`attachTo: document.body`, `document.querySelector` karena konten di-portal, `flushPromises`, helper `deferred()`). Kasus yang diuji:
  1. Menampilkan judul/deskripsi/teks default, dan field slot ter-render.
  2. Submit lewat event `submit` form → emit `submit`, `update:open` false, tanpa `cancel`.
  3. `action` async: loading (disabled, aria-busy), lalu Esc dan `update:open(false)` diabaikan; resolve → tertutup.
  4. `action` reject → emit `error`, tetap terbuka, tombol aktif lagi.
  5. Batal → emit `cancel` dan tertutup.
  6. `submitDisabled` → tombol Simpan disabled.
  7. Tanpa description → tidak ada `aria-describedby`.
- `playground/App.vue`: tombol "Tambah kategori" + `AdminFormSheet` dengan 2–3 `Input` dan `action` delay 800 ms.
- `README.md`: 1 bullet **Form sheet** di bagian admin, setelah bullet **Form**.

## Verifikasi

- Selama kerja: `npx vitest run tests/admin/form-sheet.spec.ts --reporter=dot` + `npx vue-tsc --noEmit`.
- Cek visual di playground: buka sheet, Enter men-submit, loading memblokir Esc/overlay/X, mobile 375 px.
- Akhir: gate penuh `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run` (termasuk `entrypoints.spec.ts`).

## Outcome

**2026-11-29** — selesai, gate hijau (typecheck, 111 test, `npm pack --dry-run`).

- **Dibangun:** `AdminFormSheet`, yaitu Sheet kanan berisi `<form>` (Enter submit + validasi native), header judul/deskripsi, area field yang bisa di-scroll, dan footer Batal/Simpan. `action` async meniru `AdminConfirmDialog`: loading, `aria-busy`, dan sheet tidak bisa ditutup (Esc, overlay, X, Batal) selama berjalan; kalau reject, sheet tetap terbuka dan memancarkan `error`.
- **File:** `src/admin/components/AdminFormSheet.vue`, `src/admin/index.ts` (export inti), `tests/admin/form-sheet.spec.ts` (8 test), `playground/App.vue` (demo "Kategori berita", simpan 800 ms), `README.md` (bullet Form sheet).
- **Keputusan kecil:** pembatalan diblok lewat `@update:open` (X primitif ikut tertahan), plus `escape-key-down`, `pointer-down-outside`, dan `interact-outside` di-`preventDefault`. Tombol Batal memanggil `onOpenChange(false)` (bukan `SheetClose`) supaya alurnya sama. `class` diteruskan ke SheetContent lewat `cn('gap-0 sm:max-w-md', class)`. Header dan footer diberi `border-t/b`.
- **Asumsi tetap:** lebar default `sm:max-w-md`; state form tidak di-reset saat ditutup; tanpa `action` → langsung emit `submit` lalu tutup; tidak ada validasi/skema di paket.
- **Ditunda:** tidak ada. Kontras tombol putih di atas `--primary` tetap tercatat di Known issues.
