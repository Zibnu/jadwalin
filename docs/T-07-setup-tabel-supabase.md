# T-07: Setup Tabel Supabase (`tasks`)

## 1. Tujuan
Memperbarui skema tabel `public.tasks` di PostgreSQL/Supabase agar `start_time` dan `end_time` bertipe `TIMESTAMPTZ` (menggabungkan tanggal + jam + zona waktu untuk kebutuhan Google Calendar dan constraint rentang waktu), menambahkan `sync_status`, serta memasang dua constraint langsung di level database untuk mencegah jam terbalik dan jadwal bentrok (*anti race condition*).

## 2. Daftar File
| File | Tugas |
|---|---|
| `sqlScript/T-07-tasks-schema.sql` | Mengaktifkan `btree_gist`, menghapus trigger/function lama, dan membuat ulang tabel `public.tasks` dengan `TIMESTAMPTZ`, `sync_status`, `check_valid_time_range`, dan `prevent_overlapping_tasks` |
| `sqlScript/T-07-test-constraints.sql` | Kumpulan query `INSERT` untuk menguji kedua constraint di Supabase SQL Editor |

## 3. Alur Data
1. Aplikasi atau SQL Editor mengirim query `INSERT` / `UPDATE` ke tabel `public.tasks` berisi `user_id`, `start_time`, dan `end_time`.
2. PostgreSQL memeriksa constraint `check_valid_time_range` (`end_time > start_time`):
   - Jika bernilai salah (`end_time <= start_time`), database menolak dengan error SQL `23514`.
   - Jika bernilai benar, proses lanjut ke constraint berikutnya.
3. PostgreSQL memeriksa constraint `prevent_overlapping_tasks` (`EXCLUDE USING gist` dengan `user_id WITH =` dan `tstzrange(start_time, end_time, '[)') WITH &&`):
   - Jika ada baris lain dengan `user_id` sama dan rentang waktunya beririsan, database menolak dengan error SQL `23P01`.
   - Jika aman (termasuk jika hanya bersentuhan di batas `end_time = start_time` atau milik `user_id` berbeda), baris berhasil disimpan.

## 4. Function / Constraint Penting
- `check_valid_time_range`: `CHECK (end_time > start_time)` — memastikan jam selesai selalu lebih besar dari jam mulai.
- `prevent_overlapping_tasks`: `EXCLUDE USING gist (user_id WITH =, tstzrange(start_time, end_time, '[)') WITH &&)` — mencegah jadwal bentrok per user menggunakan index `gist` (membutuhkan extension `btree_gist`).
- `sync_status`: `VARCHAR(20) DEFAULT NULL CHECK (sync_status IN ('pending', 'synced', 'failed'))` — menyimpan status sinkronisasi Google Calendar (`NULL` jika tidak di-sync).

## 5. Perubahan yang Dibuat Sendiri
- Me-restore project Supabase yang sempat *paused* dan menjalankan `sqlScript/T-07-tasks-schema.sql` di SQL Editor.
- Menulis dan menjalankan skrip pengujian `sqlScript/T-07-test-constraints.sql` dengan berbagai kasus (valid, bersentuhan, bentrok sebagian, bentrok penuh, jam terbalik, dan beda user).

## 6. Side Effect & Edge Case
- Karena `tasks` di-`DROP` dan dibuat ulang, policy RLS lama pada `tasks` ikut terhapus dan status RLS perlu dipastikan aktif lagi beserta policy-nya di **T-08**.
- PostgreSQL otomatis menyimpan `TIMESTAMPTZ` dalam UTC (contoh: `+07:00` tersimpan sebagai `-7 jam` di `+00`), dan akan dikonversi kembali sesuai zona waktu saat dibaca.
- Batas `'[)'` (awal inklusif, akhir eksklusif) membuat jadwal bersentuhan seperti `13:00–14:00` dan `14:00–15:00` tidak dianggap bentrok.

## 7. Cara Mengetes
Jalankan query `INSERT` di Supabase SQL Editor secara bertahap dengan `user_id` yang terdaftar di `auth.users`:
1. Task valid `13:00–14:00` → berhasil masuk.
2. Task bersentuhan `14:00–15:00` → berhasil masuk.
3. Task bentrok `13:30–14:30` (atau `12:00–17:00`) → ditolak dengan error `23P01` (`prevent_overlapping_tasks`).
4. Task jam terbalik `16:00–15:00` → ditolak dengan error `23514` (`check_valid_time_range`).
5. Task jam sama `13:30–14:00` milik `user_id` lain → berhasil masuk.

## 8. Hal yang Belum Dipahami
- Celah mengenai fungsi `tstzrange(start_time, end_time, '[)')` dan kombinasi batas interval (`[]`, `[)`, `(]`, `()`) sudah diuji dan ditutup.
