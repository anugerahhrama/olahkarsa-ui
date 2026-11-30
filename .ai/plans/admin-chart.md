# Chart admin (Overview + tab, donut, progress target) + dashboard contoh

## Context
Milestone 4 (paket admin `@olahkarsa/ui/admin`) sudah punya AdminShell + StatCard. Dashboard ala Zenith butuh chart: kartu Overview dengan area chart bulanan ber-tab, donut sumber trafik, dan progress target. Keputusan user (sesi ini): pakai **shadcn-vue chart (Unovis)**, scope persis 3 komponen + dashboard contoh di playground. Warna dari token `--chart-1…5` yang sudah ada di `src/tokens.css` (light + dark).

## Langkah

1. **Primitif shadcn-vue** (aturan `.ai/rules/admin-vue.md`):
   - `npx shadcn-vue@2.9.0 add chart tabs progress` → `src/admin/ui/{chart,tabs,progress}`.
   - Perbaiki impor `from "cn"` → `from "#admin/lib/utils"`, hapus dep `cn` yang ditambah CLI.
   - `package.json`: `@unovis/vue` + `@unovis/ts` di devDependencies, dan sebagai **peer optional** (pola peer yang sudah ada). Primitif tidak dioverride.

2. **Tipe** di `src/admin/types.ts`:
   - `AdminChartSeries { key: string; label: string; data: number[]; format?: (v:number)=>string }` — satu tab Overview.
   - `AdminDonutSlice { label: string; value: number; color?: AdminChartColor }`.
   - `AdminChartColor = 1|2|3|4|5` → dipetakan statis ke `var(--chart-N)` di `src/admin/lib/chart.ts` (bukan string dirakit untuk kelas Tailwind; warna Unovis diberi nilai CSS var lengkap).

3. **Helper murni** `src/admin/lib/chart.ts` (mudah dites, tidak tergantung Unovis):
   - `chartColor(n)` → `'var(--chart-n)'` dari peta statis; `legendClasses` peta kelas `bg-chart-N` lengkap.
   - `donutPercents(slices)` → persen dibulatkan 1 desimal, total 0 aman (semua 0%).
   - `progressPercent(value, target)` → clamp 0–100, target ≤ 0 → 0.

4. **Komposit** di `src/admin/components/`:
   - `AdminOverviewChart.vue` — Card + judul/deskripsi + `Tabs` (satu tab per `series`, v-model `active` opsional, default series pertama); di tab aktif tampil total/nilai terkini + `VisXYContainer`/`VisArea`/`VisLine`/`VisAxis` di dalam `ChartContainer`, tooltip `ChartTooltipContent`. Props: `title, description?, labels: string[]` (bulan), `series: AdminChartSeries[]`, `color?`, `loading?` (Skeleton), `height?` (default 260).
   - `AdminDonutChart.vue` — Card + `VisSingleContainer`/`VisDonut` + label tengah (total) + legenda daftar: titik warna, label, persen dari `donutPercents`. Props: `title, slices, centerLabel?, loading?`.
   - `AdminGoalProgress.vue` — Card "Target bulanan": daftar item `{ label, value, target, format? }` → `Progress` + teks `value / target` + persen. Props: `title, items, loading?`. Tanpa Unovis.
   - Ekspor ketiganya + tipe baru dari `src/admin/index.ts`.

5. **Playground** `playground/App.vue`: baris di bawah StatCard — Overview (lebar 2/3, tab Pendapatan/Pesanan/Profit, 12 bulan) + Donut (1/3, sumber trafik), lalu GoalProgress. Data dummy statis; ikut toggle `loading` yang ada.

6. **Test** `tests/admin/charts.spec.ts` + `tests/admin/chart-lib.spec.ts`:
   - lib: persen donut (pembulatan, total 0), clamp progress, peta warna.
   - Overview: render satu trigger tab per series, ganti tab → nilai/emit `update:active` berubah, loading → skeleton.
   - Donut: legenda memuat label + persen benar; GoalProgress: persen & `aria-valuenow`.
   - Komponen Unovis di-stub di mount (`global.stubs`) karena happy-dom tidak punya layout/SVG measuring — logika chart diuji lewat helper.

7. **Docs**: README §Admin (komponen chart + peer `@unovis/*`), catatan di `docs/DECISIONS.md` D-17 bahwa chart pakai Unovis via shadcn-vue.

## Asumsi (perlu dikonfirmasi bila salah)
- Nilai "total" di kartu Overview = jumlah seluruh deret tab aktif (bukan nilai bulan terakhir), dengan `format` dari series.
- Warna default: Overview `--chart-1`; donut urut `--chart-1…5` bila slice tidak memberi `color`.
- `@unovis/*` jadi peer **optional** (app yang tak pakai chart tak wajib pasang). Versi paket tetap 0.1.0.
- Tab aktif memakai gaya bawaan primitif `tabs` (tidak menambah kelas warna primary → tidak memperparah known issue kontras).

## File kritis
`src/admin/ui/{chart,tabs,progress}/*` (generate), `src/admin/lib/chart.ts`, `src/admin/types.ts`, `src/admin/components/Admin{OverviewChart,DonutChart,GoalProgress}.vue`, `src/admin/index.ts`, `package.json`, `playground/App.vue`, `tests/admin/charts.spec.ts`, `tests/admin/chart-lib.spec.ts`, `README.md`, `docs/DECISIONS.md`. Pakai ulang: `toneClasses` pola peta statis (`src/admin/lib/tone.ts`), `Card`/`Skeleton` (`#admin/ui/*`), pola test `tests/admin/cards.spec.ts`.

## Verifikasi
- Selama kerja: `npx vitest run tests/admin --reporter=dot` + `npx vue-tsc --noEmit`.
- Visual: playground lewat `preview_start` (`.claude/launch.json`, port 5179) — cek chart muncul, tab berpindah, tooltip, light/dark, lebar mobile; screenshot sebagai bukti.
- Akhir (sekali): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`.

## Outcome

**2026-11-29 — selesai (✅).** Gate hijau: `vue-tsc` bersih, 31 test vitest (6 file), `npm pack --dry-run` 133 file. Dicek visual di playground (light/dark, desktop & mobile 375px).

**Yang dibangun**
- Primitif shadcn-vue `chart`, `tabs`, `progress` di `src/admin/ui/` (impor `cn` → `#admin/lib/utils`, dep `cn` dihapus).
- `@unovis/vue` + `@unovis/ts`: devDependencies + peer optional di `package.json`.
- `src/admin/lib/chart.ts`: `chartColor`, `chartColorAt`, `chartDotClasses` (peta statis `--chart-1…5`), `donutPercents`, `progressPercent`, `formatNumber` (id-ID).
- Tipe baru di `src/admin/types.ts`: `AdminChartColor`, `AdminValueFormat`, `AdminChartSeries`, `AdminDonutSlice`, `AdminGoal`.
- Komposit: `AdminOverviewChart` (area+line gradien, tab per series, `v-model:active`, total, tooltip crosshair), `AdminDonutChart` (total di tengah, legenda nilai+persen), `AdminGoalProgress` (Progress + nilai/target). Diekspor dari `src/admin/index.ts` beserta helper.
- Playground: Overview (Pendapatan/Pesanan/Profit) + donut sumber trafik + target bulanan.
- Test: `tests/admin/chart-lib.spec.ts`, `tests/admin/charts.spec.ts` (Unovis di-stub; happy-dom tak bisa mengukur SVG).
- Docs: README §Admin (komponen + peer Unovis + catatan props), D-17 (chart via Unovis).

**Keputusan kecil**
- Total Overview = jumlah deret tab aktif. Warna default urut posisi `--chart-1…5`.
- Tooltip: `componentToString` dipanggil sekali di setup dengan `ChartConfig` reaktif yang mengikuti tab aktif; nilai diformat lebih dulu ke field `value`.
- Perbaikan dari cek visual: `min-w-0` pada kartu chart (luber horizontal di mobile); label tengah donut diwarnai lewat selektor `!fill-*` karena Unovis menimpa `--vis-donut-*` dan dark mode-nya memakai `body.theme-dark`.
- Versi tetap 0.1.0.

**Ditunda**
- Bar chart (belum dibutuhkan dashboard contoh). DataTable, ConfirmDialog, FormSection, EmptyState admin → fitur Milestone 4 berikutnya.
