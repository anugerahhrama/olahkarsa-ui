# @olahkarsa/ui

Design tokens & komponen bersama ekosistem Olahkarsa (Group, Consulting, Blog, Event, Report). Stack: CSS (Tailwind v4 tokens), paket npm dari GitHub.

<!-- workflow-template: v6 -->
## Cara kerja: Session-per-Feature

**1 sesi AI = 1 fitur.** Kebenaran antar-sesi ada di file, bukan riwayat chat:

- `.ai/PROJECT.md` — di mana kita sekarang, apa berikutnya, known issues, log sesi terbaru.
- `.ai/rules/` — bagaimana kode harus jadi (keputusan & batasan). Tiap file rule menyimpan glob-nya sendiri di frontmatter `paths:`; `index.md` **dihasilkan** dari frontmatter itu (format sama dengan project rules Laravel Boost) — jangan edit baris index dengan tangan.
- `.ai/plans/<slug>.md` — desain fitur (path-nya dicatat di baris `Plan:` bawah "Next up").
- `.ai/BRIEF.md` — spesifikasi dari klien (dibuat `/brief`). **Jangan dibaca penuh tiap sesi** — saat plan, baca hanya bagian yang menyangkut fitur itu.
- `.ai/archive/` — log sesi lama & milestone selesai. **Jangan dibaca** kecuali user minta atau sedang menelusuri sejarah fitur tertentu.

Batas: *"bagaimana kode harus jadi"* → `.ai/rules/`. *"di mana kita / apa berikutnya"* → `.ai/PROJECT.md`.

### Awal sesi (`/kickoff`)

1. Baca `.ai/PROJECT.md` lalu `.ai/rules/` yang glob-nya cocok dengan file yang akan disentuh (`.ai/rules/index.md` memetakannya).
2. Tentukan SATU fitur: argumen `/kickoff`, kalau kosong ambil "Next up" dari `.ai/PROJECT.md`.
3. Konfirmasi scope + batas ke user. Kalau ambigu atau kelihatan lebih dari satu fitur — tanya, jangan asumsi.
4. Plan mode — baca bagian `.ai/BRIEF.md` yang relevan dulu kalau ada. Setelah plan disetujui, **sebelum menulis kode**: salin plan ke `.ai/plans/<slug>.md` dan isi baris `Plan:` di bawah "Next up" pada `.ai/PROJECT.md`.

### Selama sesi

- Kerjakan HANYA fitur itu. Tepat satu fitur "berjalan" (🚧) dalam satu waktu; scope antar-sesi tidak boleh tumpang tindih.
- Nemu hal lain yang perlu digarap → catat di `## Backlog` pada `.ai/PROJECT.md`, jangan dikerjakan.
- Rencana berubah secara berarti → update `.ai/plans/<slug>.md`.
- Ikuti `.ai/rules/`. Pakai generator/idiom bawaan stack. Aktifkan skill domain yang relevan.
- Brief tidak menjawab aturan bisnis yang dibutuhkan → jangan menebak. Tanya user, atau catat di `## Perlu dikonfirmasi` pada `.ai/BRIEF.md` dan kerjakan dengan asumsi yang ditulis jelas di plan.
- **Hemat kuota saat verifikasi.** Semua output perintah ikut terkirim ulang di tiap giliran berikutnya:
  - Selama kerja: jalankan **Test cepat** (baris di `.ai/PROJECT.md`) yang difilter ke test fitur ini, plus formatter/lint hanya untuk file yang disentuh.
  - **Gate kualitas penuh cukup sekali**, saat fitur dianggap selesai (dan di `/wrap`). Gagal → perbaiki, lalu ulangi hanya perintah yang gagal; gate penuh sekali lagi di akhir.
  - Pakai mode output ringkas (`--compact`, `--quiet`, reporter `dot`) dan tampilkan hanya bagian yang gagal — jangan tempel log panjang.

### Akhir sesi (`/wrap`)

1. Jalankan Gate kualitas. Ada yang merah → lapor perintah mana, jangan wrap diam-diam.
2. Update `.ai/PROJECT.md`: status fitur (✅/🚧/⬜), tulis ulang "Next up" agar menunjuk persis satu fitur, tambah 1 baris di Log sesi.
3. Jaga `.ai/PROJECT.md` tetap ramping — patuhi **Batas ukuran** yang tertulis di file itu: Log sesi maksimal 10 baris, milestone yang semua fiturnya ✅ diringkas jadi 1 baris, sisanya pindah ke `.ai/archive/`.
4. Tulis detail sesi (apa yang dibangun, file, keputusan kecil) ke `## Outcome` di `.ai/plans/<slug>.md` — bukan ke `.ai/PROJECT.md`.
5. Catat keputusan durable / jebakan baru ke `.ai/rules/` — glob masuk frontmatter `paths:` file rule, lalu `index.md` dibuat ulang.
6. **Commit fitur ini** (hanya kalau gate hijau): `git add -- <file fitur ini>` lalu `git commit` — lihat bagian Git.
7. Laporan ringkas: apa selesai, hasil test, hash commit, fitur berikutnya, pertanyaan terbuka.

### Git

Repo git **lokal**; remote (GitHub kantor) ditambahkan user belakangan. Pembagiannya:

- **Agent:** `git init`, `git add -- <file>`, `git commit` — hanya di titik ritual: `/newproject` (skeleton & setup), `/wrap` (1 fitur = 1 commit, setelah gate hijau), `/kickoff` (sisa perubahan sesi lama, setelah user setuju), `/brief` dan `/upgrade-workflow` (file yang mereka ubah). Tidak ada commit di tengah kerja.
  - Stage file per nama, hanya milik fitur ini. `git add -A` / `git add .` hanya kalau working tree tidak berisi apa pun selain fitur ini.
  - Pesan: konvensi commit di `AGENTS.md` kalau ada, selain itu Conventional Commits (`<type>(<scope>): <ringkasan>` ≤ 72 karakter + 2–5 bullet), bahasa mengikuti `git log`.
  - Identitas author = setelan **lokal** repo, diisi `/newproject`. `git config --local --get user.email` kosong → tanya user dulu, lalu `git config user.email <email>` (tanpa `--global`).
- **Tidak pernah** (juga dipaksakan `permissions.deny` di `.claude/settings.json` — jangan cari jalan memutar seperti `git -C`, alias, atau script): push, pull, fetch, remote add/set-url, merge, checkout, switch, rebase, reset, restore, stash, tag, cherry-pick, revert, clean, hapus/rename branch, `commit --amend`, `--no-verify`, `config --global`, membuat repo/PR di GitHub. Commit yang salah → laporkan; user yang membatalkan (`git reset --soft HEAD~1`).
- **User:** `git remote add` + `git push`, setelah `/publish` memeriksa repo.

## Gate kualitas

Lihat baris "Gate kualitas" di `.ai/PROJECT.md` (beda per project). Untuk file frontend yang disentuh, format file itu saja — jangan reformat massal repo.
<!-- /workflow-template -->
