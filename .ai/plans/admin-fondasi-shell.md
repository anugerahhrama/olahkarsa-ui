# Paket admin dashboard — fondasi Vue + AdminShell


## Context

Semua app Olahkarsa (Group, Consulting, Blog, Event, Report) butuh admin dengan pola yang sama: sidebar berkelompok, top bar, breadcrumb, kartu KPI, dan chart (DESIGN-LANGUAGE §Ringkasan, D-15). Saat ini tiap app menyalin sendiri layout starter kit Laravel. Contohnya `ok-group-app`, yang punya `AdminLayout`, `AdminSidebar`, `AppSidebarHeader`, `AdminPageHeader`, `DataTable`, dan lainnya. User memutuskan paket admin masuk **@olahkarsa/ui** dan berisi **tema + komponen Vue**, dibangun langsung (bukan dokumen saja).

Repo ini sekarang CSS-only, tanpa build atau test. Semua komponen admin sekaligus terlalu besar untuk 1 fitur, jadi admin dipecah jadi **Milestone 4 — Paket admin**:

1. 🚧 **Fondasi Vue + AdminShell + PageHeader + StatCard** ← sesi ini
2. ⬜ Chart (area/bar, dari shadcn-vue chart) + dashboard contoh di playground
3. ⬜ DataTable (client & server), ConfirmDialog, FormSection, EmptyState admin

## Keputusan desain (ditulis sebagai D-17 di `docs/DECISIONS.md`)

- **Distribusi = source SFC, tanpa build.** Paket mengirim `.vue` + `.ts` apa adanya, lalu Vite di app konsumen yang meng-compile. Cocok dengan pemasangan `github:…#vX.Y.Z`, jadi tidak perlu `prepare` atau `dist` yang ikut di-commit.
- **Primitif shadcn-vue disimpan di dalam paket** (`src/admin/ui/*`, di-generate CLI shadcn-vue, style `new-york-v4`, sama dengan ok-group-app). Komponen admin mengimpor primitif milik paket sendiri, bukan `@/components/ui` milik app.
- **Impor internal lewat subpath imports**: `package.json` `"imports": { "#admin/*": "./src/admin/*" }`. Resolusinya jalan di Vite konsumen tanpa alias tambahan. `components.json` di repo ini diarahkan ke alias `#admin/...`.
- **Router-agnostic:** paket tidak bergantung pada Inertia. `AdminShell` menerima prop `linkComponent` (default `'a'`, app Inertia mengoper `Link`), yang diteruskan ke turunan lewat provide/inject. Status aktif item ditentukan app lewat field `active` di data nav.
- **Tema admin = tema dasar `:root`/`.dark` yang sudah ada** di `src/tokens.css` (sidebar-*, chart-*, `--radius` 8px), sesuai D-15. Tidak ada kelas tema baru. Ditambah `src/admin.css`, yang hanya berisi `@source "./admin"` agar Tailwind memindai kelas komponen paket.
- **Tidak menimpa kelas primitif** (D-15). Komposit admin hanya menyusun primitif dan memakai kelas layout.

## Struktur & file

```
package.json            # exports ./admin, ./admin.css; imports #admin/*; peer & dev deps; scripts
components.json         # konfigurasi shadcn-vue → src/admin/ui
tsconfig.json           # strict, paths #admin/* (untuk vue-tsc), include src, tests, playground
vite.config.ts          # untuk playground + vitest (plugin-vue, @tailwindcss/vite, happy-dom)
src/admin.css           # @source "./admin"
src/admin/index.ts      # barrel export publik
src/admin/lib/utils.ts  # cn()
src/admin/types.ts      # AdminNavItem, AdminNavGroup, AdminBreadcrumb, AdminUser
src/admin/context.ts    # provide/inject linkComponent
src/admin/ui/           # sidebar, button, breadcrumb, dropdown-menu, avatar, separator, sheet, tooltip, card, badge, skeleton (hasil CLI)
src/admin/components/
  AdminShell.vue        # SidebarProvider + AdminSidebar + SidebarInset{AdminTopbar, <slot/>}; props: brand, nav, user, breadcrumbs, linkComponent, defaultOpen
  AdminSidebar.vue      # header brand (slot #brand), grup nav berlabel (collapsible ikon), footer user
  AdminNav.vue          # render AdminNavGroup[] → SidebarGroup/Menu, item pakai AdminLink
  AdminLink.vue         # <component :is="linkComponent" :href>
  AdminUserMenu.vue     # avatar + DropdownMenu; slot #menu untuk item (logout dll. dari app)
  AdminTopbar.vue       # SidebarTrigger + AdminBreadcrumbs + slot #actions
  AdminBreadcrumbs.vue
  AdminPageHeader.vue   # judul, deskripsi, slot #actions (acuan: ok-group-app AdminPageHeader.vue)
  AdminStatCard.vue     # KPI: label, value, delta (naik/turun → warna success/error), ikon, slot #footer; state loading (Skeleton)
tests/admin/*.spec.ts   # vitest + @vue/test-utils
playground/             # index.html + main.ts + App.vue: dashboard contoh (tidak ikut "files")
README.md               # bagian "Admin": pasang deps, import CSS, contoh AdminShell + Inertia Link
docs/DECISIONS.md       # D-17
```

**Dependencies.** Peer: `vue ^3.5`, `reka-ui ^2`, `@lucide/vue`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@vueuse/core`. Peer yang hanya dipakai admin ditandai `peerDependenciesMeta.optional`, supaya app yang hanya memakai token tidak terganggu. Dev: `vite`, `@vitejs/plugin-vue`, `@tailwindcss/vite`, `tailwindcss`, `vitest`, `@vue/test-utils`, `happy-dom`, `vue-tsc`, `typescript`, plus peer di atas.

**Scripts:** `dev` (playground), `test` (`vitest run`), `typecheck` (`vue-tsc --noEmit`).

## Langkah

1. Tooling: package.json (deps, scripts, exports, imports, files tetap `src` + `docs`), tsconfig, vite.config, `npm install`.
2. `components.json`, lalu generate primitif via `npx shadcn-vue@latest add …` ke `src/admin/ui`. Pastikan semua impor memakai `#admin/…`.
3. Types, context, utils, lalu komposit satu per satu sambil menulis test-nya.
4. Playground: shell + PageHeader + 4 StatCard, dicek di browser pane (light/dark, sidebar collapse, mobile Sheet).
5. `src/admin.css`, README bagian Admin, D-17, dan entri Milestone 4 di PROJECT.md. Versi tetap 0.1.0; bump versi diputuskan saat rilis.
6. Gate penuh sekali di akhir.

## Asumsi (ditandai, belum dikonfirmasi)

- Semua app konsumen admin memakai Vue 3 + Tailwind v4 + Vite. ok-group-app sudah. olahkarsa-event-v2 masih Tailwind 3, jadi perlu upgrade sebelum bisa memakai paket.
- Ikon pakai `@lucide/vue` (sama dengan ok-group-app), bukan `lucide-vue-next`.
- Teks bawaan komponen (aria-label "Toggle sidebar", dll.) memakai bahasa Inggris, mengikuti shadcn. Label tampilan semua datang dari app.
- Fitur tokens v0.2 (Next up lama) tidak tersentuh. Admin memakai tema dasar yang tidak diubah D-11–D-16, jadi tidak saling menghalangi.

## Verifikasi

- **Test cepat (selama kerja):** `npx vitest run tests/admin --reporter=dot`, plus `npx vue-tsc --noEmit` untuk file yang disentuh.
- **Gate kualitas (sekali di akhir, juga jadi baris Gate baru di PROJECT.md):** `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.
- **Manual:** `npm run dev`, lalu cek playground di browser pane: nav grup aktif, collapse ikon, Sheet di mobile (375px), dark mode, StatCard loading/delta.
- Cek `npm pack --dry-run`: `playground/` dan `tests/` tidak ikut, `src/admin/**` ikut.

## Revisi 2026-11-29 — pola ala Zenith (dibangun sendiri)

User memberi acuan template Zenith (berbayar), jadi polanya ditiru tanpa menyalin kode atau aset. Masuk fitur ini:

- **Sidebar** varian penuh (bukan inset). `AdminBrand` (logo + nama + subjudul). Grup nav **collapsible** dengan label kecil berhuruf kapital + chevron. Badge item berbentuk pill. User di footer menampilkan `role`.
- **Topbar:** `AdminSearchTrigger` (tombol berbentuk input + kbd ⌘K, shortcut ⌘K/Ctrl+K → emit `open`; command palette disediakan app). Breadcrumb tetap opsional.
- **StatCard:** prop `tone` (primary/success/warning/error/info) → chip ikon berwarna. Prop `trend: number[]` → `AdminSparkline` (SVG, tanpa library chart) menempel di dasar kartu.

Tetap di fitur Chart berikutnya: grafik Overview + tab, donut Traffic Sources, progress Monthly Goals.

**Asumsi:** label grup berhuruf kapital penuh (gaya Zenith). D-12 melarang kapital penuh, tetapi aturan itu untuk tipografi landing; admin memakai tema dasar.

## Outcome

**2026-11-29 — selesai (✅).** Gate hijau: `vue-tsc` bersih, 20 test vitest (4 file), `npm pack --dry-run` 116 file (tanpa playground/tests/config dev).

**Yang dibangun**
- Tooling Vue di repo CSS-only: `package.json` (exports `./admin` + `./admin.css`, imports `#admin/*`, peer optional, scripts dev/test/typecheck), `tsconfig.json`, `vite.config.ts` (playground + vitest happy-dom), `components.json`, `.claude/launch.json` (playground port 5179).
- Primitif shadcn-vue new-york-v4 di `src/admin/ui/` (sidebar, button, breadcrumb, dropdown-menu, avatar, separator, sheet, tooltip, card, badge, skeleton, input, collapsible).
- Komposit `src/admin/components/`: AdminShell, AdminSidebar, AdminNav (grup collapsible terkontrol; mode ikon memaksa terbuka), AdminBrand, AdminLink, AdminUserMenu (role ?? email), AdminTopbar (slot search/actions), AdminBreadcrumbs, AdminSearchTrigger (⌘K/Ctrl+K → emit `open`), AdminPageHeader, AdminStatCard (tone + trend), AdminSparkline.
- `src/admin/lib/`: `utils.ts` (cn), `sparkline.ts` (Catmull-Rom → Bézier, param `top`), `tone.ts` (peta kelas statis). `types.ts`, `context.ts`, `index.ts` barrel.
- `src/admin.css` (`@source "./admin"`), playground dashboard di `playground/`.
- Docs: README §Admin, D-17 di `docs/DECISIONS.md`, Milestone 4 di PROJECT.md, gate & test cepat baru.

**Keputusan kecil**
- Base layer shadcn (`* { border-border }`) tidak dikirim paket; jadi syarat app (README). Tanpa itu border kartu jadi hitam.
- Sparkline menempati ~60% bawah kotak supaya kalem meski rentang data kecil.
- Label grup kapital penuh (gaya Zenith); D-12 dianggap hanya untuk landing.
- Versi tetap 0.1.0.

**Ditunda**
- Chart Overview/donut/progress → fitur berikutnya. DataTable, ConfirmDialog, FormSection → fitur ke-3.
- Command palette (app yang menyediakan). Kontras tombol primary admin 2,9:1 → known issue.
