# T-06: Validasi Form dan Toast

## 1. Tujuan
Memberi tahu user jika jadwal yang dipilih bentrok dengan task lain di tanggal yang sama atau memiliki jam tidak valid (`endTime <= startTime`), menonaktifkan tombol submit saat input bermasalah, serta memberi notifikasi toast untuk aksi gagal maupun berhasil.

## 2. Daftar File
| File | Tugas |
|---|---|
| `src/pages/DashboardPage.jsx` | Mengirim `tasks` dan `selectedDateStr` ke `AddEventForm`, serta menampilkan `toast.success` saat task dihapus |
| `src/components/dashboard/AddEventForm.jsx` | Menjalankan validasi *live* (`isInvalidTime` dan `checkIsOverlap`), men-`disabled` tombol submit, menampilkan kotak pesan error, dan memicu `toast.error` / `toast.success` di `handleSubmit` |
| `src/App.jsx` | Merender `<Toaster />` dari `react-hot-toast` agar notifikasi toast tampil di layar |

## 3. Alur Data
1. Saat user mengubah `Start Time` atau `End Time` di `AddEventForm`, komponen me-render ulang dan langsung mengecek:
   - `isInvalidTime`: apakah `endTime <= startTime`. Jika ya, `validationError` diisi `"Jam selesai harus lebih besar dari jam mulai"` dan `checkIsOverlap` tidak perlu dipanggil.
   - Jika waktu valid, panggil `checkIsOverlap({ startTime, endTime, taskDate: selectedDateStr, existingTasks: tasks, editingTaskId: editingTask?.id ?? null })`. Jika ada task bentrok, `validationError` diisi `` `Jam ${startTime} - ${endTime} bentrok dengan task '${overlappingTask.title}'` ``.
2. Jika `validationError` ada isinya, kotak pesan merah tampil di form dan tombol Add/Save menjadi `disabled` (warna memudar & kursor *not-allowed*).
3. Jika user tetap memaksa submit (misalnya lewat DevTools / `requestSubmit()`), `handleSubmit` mengecek `if (validationError)` lalu memanggil `toast.error(validationError)` dan menghentikan fungsi (`return`).
4. Jika `validationError` kosong, tombol aktif. Task baru tersimpan saat user menekan **Add**/**Save**, lalu muncul `toast.success(...)`.

## 4. Function Penting
- Blok validasi *live* (`isInvalidTime`, `overlappingTask`, `validationError`) di `AddEventForm.jsx` — Menghitung status validasi setiap render tanpa menunggu klik submit.
- `handleSubmit(e)` di `AddEventForm.jsx` — Lapisan pelindung kedua dengan `toast.error(validationError)`, serta memicu `toast.success(...)` saat berhasil menambah/memperbarui task.
- `handleDeleteTask(taskId)` di `DashboardPage.jsx` — Menghapus task dan menampilkan `toast.success("Task berhasil dihapus")`.

## 5. Perubahan yang Dibuat Sendiri
- Menambahkan `toast.success("Task berhasil dihapus")` beserta import `toast` di `src/pages/DashboardPage.jsx` agar aksi hapus juga memberi umpan balik toast seperti Tambah dan Edit.

## 6. Side Effect & Edge Case
- Karena `checkIsOverlap` hanya dipanggil saat `!isInvalidTime`, error jam terbalik selalu diprioritaskan dan `date-fns` tidak menerima interval terbalik.
- Jika user menghapus beberapa task berturut-turut dengan cepat, toast akan menumpuk sementara selama durasi 4 detik sebelum hilang otomatis.

## 7. Cara Mengetes
1. **Jam tidak valid (`endTime <= startTime`):** Pilih `Start Time` lebih besar atau sama dengan `End Time` → pastikan pesan `"Jam selesai harus lebih besar dari jam mulai"` muncul dan tombol Add/Save menjadi `disabled` (memudar & tidak bisa diklik).
2. **Jadwal bentrok:** Pilih jam yang menabrak task yang sudah ada di tanggal tersebut → pastikan pesan `"Jam ... - ... bentrok dengan task '...'"` muncul dan tombol Add/Save `disabled`.
3. **Paksa submit:** Hapus atribut `disabled` lewat DevTools (atau panggil `requestSubmit()` dari Console) saat ada error → pastikan muncul `toast.error(...)` dan task tidak bertambah/berubah.
4. **Sukses CRUD:** Tambah, edit, dan hapus task dengan jam valid & tidak bentrok → pastikan `toast.success` muncul untuk masing-masing aksi.

## 8. Hal yang Belum Dipahami
- Celah mengenai alur tombol `disabled`, `toast.error` saat submit paksa, dan pemicu klik tombol untuk menyimpan sudah dilengkapi dan ditutup.
