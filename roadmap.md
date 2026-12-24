# Roadmap Jadwalin

> "Every project hasil dari AI bertanggung jawablah dalam maintenance and jangan up project sebelum kamu mengerti apa yang dihasilkan oleh AI"

Aturan: kerjakan berurutan, dan baru centang task setelah seluruh siklusnya selesai. Tanda (+) adalah tambahan di luar rancangan awal.

## Siklus setiap task (salin ke Log Belajar)
Small idea > Prompt 1 > Analisis (file, alur, per function) > Ubah sendiri > Prompt 2 (review) > Prompt 3 (dokumentasi) > Cek pemahaman

## Fase 1: Dasar dan UI
- [x] **T-01** Inisialisasi project React Vite dan library
  - Selesai jika: `npm run dev` jalan, `.env` ada di `.gitignore`
- [x] **T-02** Setup routing dasar
  - Selesai jika: halaman Landing, Dashboard, Settings bisa dibuka
- [x] **T-03** Tampilan time blocking dengan dummy data (pemilihan tanggal, form nama task, start, end)
  - Selesai jika: tampil rapi di desktop dan HP
- [x] **T-04** CRUD dengan `useState` (tambah, edit, hapus, checklist selesai)
  - Selesai jika: semua aksi mengubah tampilan tanpa reload
- [ ] **T-05** Function `checkIsOverlap` dengan `areIntervalsOverlapping`
  - Selesai jika: lolos tes di bawah
  - Tes dengan jadwal lama 13:00-14:00: 13:30-14:30 bentrok, 12:00-15:00 bentrok, 14:00-15:00 tidak bentrok, edit task itu sendiri tidak bentrok
- [ ] **T-06** Validasi dan toast
  - Selesai jika: bentrok atau jam selesai <= jam mulai membuat Save disabled atau ditolak, dengan pesan yang menyebut task yang bentrok

## Fase 2: Database
- [ ] **T-07** Setup tabel Supabase
  - Kolom minimal: `id, user_id, title, description, category, start_time, end_time (timestamptz), is_done, google_event_id`
  - (+) `sync_status` (`pending`, `synced`, `failed`, atau NULL jika tidak di-sync)
  - (+) Constraint anti bentrok di Postgres dan cek `end_time > start_time`
- [ ] **T-08** RLS dan policy
  - Selesai jika: user A tidak bisa membaca atau mengubah data user B
  - Catatan: tes penuh dengan dua akun dilakukan setelah T-12
- [ ] **T-09** Hubungkan CRUD React ke Supabase
  - Selesai jika: data tetap ada setelah reload
  - Catatan: karena login baru ada di T-12, pakai login sementara (misalnya email test) supaya RLS bisa dilewati dengan benar. Jangan matikan RLS.

## Fase 3: Auth
- [ ] **T-10** Google Cloud Console: aktifkan Calendar API, consent screen External mode Testing, tambah test users, buat OAuth Client ID
- [ ] **T-11** Google provider di Supabase (Client ID, Client Secret, callback URL)
- [ ] **T-12** Login dan protected route, termasuk (+) halaman landing
  - Selesai jika: Dashboard tidak bisa dibuka tanpa login, dan `provider_refresh_token` berhasil diterima

## Fase 4: Google Calendar
- [ ] **T-13** Service Google Calendar API (`Authorization: Bearer ${provider_token}`)
- [ ] **T-14** Sync create: cek bentrok > simpan DB (`pending`) > kirim ke Google Calendar > simpan `google_event_id` (`synced` / `failed`)
  - Catatan: urutan diubah dari Web > GCal > DB agar kegagalan jaringan tetap tercatat
  - (+) Tombol retry untuk status `failed`, tanpa membuat event ganda
- [ ] **T-15** Sync update dan delete (PATCH / DELETE)
  - Selesai jika: event yang sudah dihapus di Google Calendar tertangani (404/410/`cancelled`)
- [ ] **T-16** Handling token expired (401)
  - (+) Edge Function untuk menyimpan refresh token dan meminta access token baru
  - (+) Jika `invalid_grant`, arahkan login ulang
- [ ] **T-16b** (+) Halaman Settings: status koneksi, status sync terakhir, kalender tujuan (opsional, butuh scope tambahan)

## Fase 5: Finishing
- [ ] **T-17** Animasi halus dengan Framer Motion
- [ ] **T-17b** (+) Poles layout HP: toggle list/timeline, tombol + Task, bottom nav
- [ ] **T-18** Deploy ke Vercel atau Netlify
  - Selesai jika: URL produksi sudah didaftarkan di Supabase dan Google Cloud, login dan sync jalan di HP, tidak ada secret di kode

## Reward

| Fase selesai | Reward |
|---|---|
| Fase 1 | Marathon Anime 6 Eps |
| Fase 2 | Bermain game 2 jam |
| Fase 3 | Membaca komik/novel 1 sepuasnya |
| Fase 4 | Seharian tanpa koding |
| Fase 5 | Membeli mie setan level 1 |

feat(dashboard): implement task CRUD with       
    useState (T-04)
  
    - Add create, update, delete, and toggle        
    complete handlers in DashboardPage
    - Support add/edit mode and description input in
    AddEventForm
    - Add complete, edit, and delete buttons in     
    TaskCard
    - Add T-04 docs and update roadmap &            
    lesson-learned