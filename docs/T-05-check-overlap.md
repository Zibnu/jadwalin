# T-05: Function `checkIsOverlap` dengan `areIntervalsOverlapping`

## 1. Tujuan
Mengecek apakah jadwal task yang akan dibuat atau diedit bentrok dengan daftar task lain yang sudah ada pada tanggal yang sama.

## 2. Daftar File
| File | Tugas |
|---|---|
| `src/utils/collisionCheck_myFlow.js` | Berisi function murni `checkIsOverlap` menggunakan `areIntervalsOverlapping` dari `date-fns` |
| `src/utils/collisionCheck.test.js` | Skrip pengujian Node untuk memverifikasi seluruh skenario bentrok dan tidak bentrok |

## 3. Alur Data
1. Pemanggil mengirim `{ startTime, endTime, taskDate, existingTasks, editingTaskId = null }`.
2. `startTime` dan `endTime` digabung dengan `taskDate` lalu dikonversi menjadi objek `Date` (`newStart` dan `newEnd`).
3. Jika `newStart >= newEnd` (jam selesai lebih kecil atau sama dengan jam mulai), fungsi langsung mengembalikan `null` untuk mencegah `date-fns` v4 diam-diam menukar `start` dan `end`.
4. Fungsi melakukan *looping* ke setiap `task` di `existingTasks`:
   - Jika `task.id === editingTaskId`, lewati (`continue`) agar task yang sedang diedit tidak bentrok dengan dirinya sendiri.
   - Jika `task.task_date !== taskDate`, lewati (`continue`) agar hanya membandingkan task di tanggal yang sama.
   - Konversi jam task lama menjadi `existingStart` dan `existingEnd`, lalu cek dengan `areIntervalsOverlapping(...)`.
   - Jika bentrok (`true`), langsung hentikan fungsi dan kembalikan objek `task` yang bentrok.
5. Jika seluruh loop selesai tanpa bentrok, kembalikan `null`.

## 4. Function Penting
- `checkIsOverlap({ startTime, endTime, taskDate, existingTasks, editingTaskId = null })` — Mengembalikan objek `task` pertama yang bentrok pada tanggal yang sama, atau `null` jika aman.

## 5. Perubahan yang Dibuat Sendiri
- Menambahkan 2 kasus uji baru di `src/utils/collisionCheck.test.js`:
  - `res5`: menguji jam yang sama (`13:00–14:00`) pada tanggal berbeda (`2026-12-25`) menghasilkan `null`.
  - `res6`: menguji waktu bersentuhan di sisi awal (`12:00–13:00` terhadap `13:00–14:00`) menghasilkan `null`.

## 6. Side Effect & Edge Case
- File tes `collisionCheck.test.js` tidak ikut di-bundle oleh Vite sehingga tidak memengaruhi ukuran maupun kecepatan aplikasi web.
- Pada `date-fns` v4, `areIntervalsOverlapping` menormalisasi interval dengan `.sort((a, b) => a - b)`; jika `newStart >= newEnd` tidak dicegah di awal, jam terbalik akan diam-diam ditukar dan bisa salah dilaporkan sebagai bentrok.
- Batasan: validasi penolakan jam `end <= start` dan tampilan pesan error/toast baru akan dihubungkan di **T-06**.

## 7. Cara Mengetes
Jalankan `node src/utils/collisionCheck.test.js` dan pastikan semua skenario berikut lolos (dengan jadwal lama `13:00–14:00` di `2026-12-24`):
1. `13:30–14:30` → bentrok (mengembalikan `"task-1"`).
2. `12:00–15:00` → bentrok (mengembalikan `"task-1"`).
3. `14:00–15:00` (bersentuhan di akhir) → tidak bentrok (`null`).
4. `12:00–13:00` (bersentuhan di awal) → tidak bentrok (`null`).
5. Edit `task-1` itu sendiri (`13:30–14:30` dengan `editingTaskId: "task-1"`) → tidak bentrok (`null`).
6. Jam sama (`13:00–14:00`) di tanggal berbeda (`2026-12-25`) → tidak bentrok (`null`).

## 8. Hal yang Belum Dipahami
- Semua celah pada tahap dokumentasi (peran `editingTaskId`, filter tanggal, serta kasus uji batas bersentuhan dan edit diri sendiri) sudah dilengkapi dan ditutup.
