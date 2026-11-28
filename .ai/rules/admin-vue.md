---
paths:
  - src/admin/**
  - tests/admin/**
  - components.json
---

# Paket admin Vue (D-17)

- Impor internal wajib lewat subpath `#admin/*` (`package.json` `imports`), jangan `@/` atau path relatif lintas folder. Alias `@/` milik app konsumen tidak ada di paket.
- Generate primitif: `npx shadcn-vue@2.9.0 add <nama>`. CLI salah membaca alias utils: ganti `from "cn"` → `from "#admin/lib/utils"` dan hapus dependensi `cn` yang ditambahkan CLI ke `package.json`.
- Kelas warna ditulis lengkap di peta statis (`src/admin/lib/tone.ts`), jangan dirakit (`bg-${tone}`), supaya terbaca pemindai Tailwind.
- Paket tidak bergantung pada router/Inertia: tautan lewat `AdminLink` (`linkComponent` dari provide/inject), status `active` dari app.
- Jangan override kelas warna/radius/tinggi primitif di `src/admin/ui` (D-15). Komposit hanya menambah kelas layout/spacing.
