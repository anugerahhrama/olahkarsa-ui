# Varian landing Group — token


## Context

v0.2.0 sengaja tidak membawa dua varian khusus Group (D-16, plan `token-v02.md`): kartu kaca `data-surface='glass'` dan scope `.theme-landing-inverse`. Akibatnya `ok-group-app/resources/css/app.css` masih menyimpan salinannya sendiri. Syarat Backlog ("bila app kedua memakainya") belum terpenuhi, tapi user memutuskan tetap mengangkatnya sekarang supaya app berikutnya (Consulting, Event, …) langsung mendapatkannya dari paket.

## Scope

Hanya repo ini: `src/tokens.css`, `tests/tokens/tokens.spec.ts`, `docs/DECISIONS.md`, `README.md`, `package.json` (versi). Menghapus salinan di `ok-group-app` **di luar scope** → catat di Backlog (dikerjakan di sesi app tersebut).

## Implementasi

### 1. `src/tokens.css` — tambah setelah blok hover kartu, sebelum `@media (prefers-reduced-motion)`

Disalin dari `ok-group-app/resources/css/app.css` (baris 121–131 dan 253–270), format 4 spasi + hex huruf kecil sesuai file ini:

```css
/* Kartu kaca (Figma Home V1 "Shadow New"): <Card data-surface="glass">. Hover = inner glow lebih tebal, tanpa gerak. */
.theme-landing [data-slot='card'][data-surface='glass'] {
    border-color: var(--color-brand-border);
    background-image: linear-gradient(180deg, rgb(255 255 255 / 0.15) 0%, rgb(255 255 255 / 0.64) 100%);
    background-color: transparent;
    box-shadow: 0 0 0 1px #ffffff, 0 0 12px rgb(255 255 255 / 0.64), inset 0 4px 24px var(--color-brand-glow);
    backdrop-filter: blur(8px);
}
.theme-landing [data-slot='card'][data-surface='glass']:hover {
    box-shadow: 0 0 0 1px #ffffff, 0 0 16px rgb(255 255 255 / 0.64), inset 0 4px 28px var(--color-brand-border);
}
```

Blok tema baru tepat setelah `.dark .theme-landing`:

```css
/* Scope terbalik untuk komponen shadcn di latar brand gelap (panel kontak, CTA). Pasang di dalam .theme-landing. */
.theme-landing-inverse {
    --foreground: #ffffff;
    --muted-foreground: rgb(255 255 255 / 0.72);
    --border: rgb(255 255 255 / 0.2);
    --input: rgb(255 255 255 / 0.32);
    --primary: #ffffff;
    --primary-foreground: var(--color-brand-deep);
    --ring: var(--color-brand-sky);
    --destructive: #fca5a5;
    color: var(--foreground);
}
```

- Transisi kartu sudah diwarisi dari `.theme-landing [data-slot='card']` (dan reduced-motion-nya), jadi glass tidak perlu transisi sendiri.
- Header file: `(v0.2.0)` → versi baru; tambah satu baris "Varian: `data-surface="glass"` pada Card, `.theme-landing-inverse` untuk latar gelap".

### 2. `tests/tokens/tokens.spec.ts` — 2 test baru di describe yang sama, pola `css.match(...)` seperti test "tema landing D-15"

- Glass: rule `[data-surface='glass']` ada di bawah `.theme-landing`, memuat `backdrop-filter: blur(8px)` dan `inset 0 4px 24px var(--color-brand-glow)`; hover memuat `inset 0 4px 28px var(--color-brand-border)`.
- Inverse: blok `.theme-landing-inverse { … }` memuat `--primary: #ffffff`, `--primary-foreground: var(--color-brand-deep)`, `--ring: var(--color-brand-sky)`; dan `:root` **tidak** berubah (`--primary: #009dfb` masih ada — sesuai rule tokens).

### 3. Dokumen

- `docs/DECISIONS.md` D-16: ganti kalimat "belum diangkat ke paket" → "Diangkat di v0.3.1" + 2 bullet pemakaian (glass = atribut pada `Card`, inverse = kelas di dalam `.theme-landing`, wajib juga di konten portal yang tampil di latar gelap).
- `README.md` §Tema landing: paragraf singkat + contoh `<Card data-surface="glass">` dan `<form class="theme-landing-inverse">`; catatan untuk ok-group-app: hapus salinan di `app.css` setelah naik ke tag ini.
- `package.json`: `0.3.0` → `0.3.1`.

### 4. Ledger

- `.ai/PROJECT.md` Backlog: tambah "ok-group-app — hapus salinan glass/inverse di app.css setelah pakai tag v0.3.1" (dikerjakan di repo app).

## Asumsi

- **Versi 0.3.1** (tambahan non-breaking). Tag `v0.3.0` belum dibuat user; keduanya bisa di-tag berurutan, atau user cukup tag `v0.3.1` saja.
- Tidak ada override `.dark .theme-landing-inverse` — Group tidak mendefinisikannya dan landing belum punya mode gelap untuk panel ini.
- Nilai disalin apa adanya dari ok-group-app (acuan implementasi D-16), tanpa desain ulang.

## Verifikasi

- Selama kerja: `npx vitest run tests/tokens --reporter=dot`
- Akhir (/wrap): `npm run typecheck && npm test -- --reporter=dot && npm pack --dry-run`

## Outcome

2026-11-30 — selesai, gate hijau (typecheck, 122 test, pack).

- `src/tokens.css`: `.theme-landing-inverse` (setelah `.dark .theme-landing`) dan kartu kaca `.theme-landing [data-slot='card'][data-surface='glass']` + `:hover` (sebelum blok reduced-motion). Nilai disalin apa adanya dari `ok-group-app/resources/css/app.css`; header file → v0.3.1.
- `tests/tokens/tokens.spec.ts`: 2 test (glass base/hover; inverse + `:root --primary #009dfb` tetap). Regex selector menerima kutip tunggal/ganda karena output Tailwind.
- `docs/DECISIONS.md` D-16: varian diangkat di v0.3.1 + cara pakai. `README.md`: contoh pemakaian, catatan bersih-bersih ok-group-app, install `#v0.3.1`.
- `package.json` + `package-lock.json` (root) → 0.3.1.
- Diangkat sebelum ada app kedua (keputusan user saat kickoff).
- Ditunda: hapus salinan di ok-group-app (Backlog, repo app); `.dark .theme-landing-inverse` tidak dibuat; tag v0.3.0/v0.3.1 oleh user.
