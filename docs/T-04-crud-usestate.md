# T-04: CRUD Task dengan `useState`

## 1. Tujuan
Memungkinkan user membuat, mengubah, menghapus, dan menandai selesai (*checklist*) pada daftar task di halaman Dashboard secara langsung di layar tanpa perlu *reload* halaman (menggunakan state React `useState` sementara sebelum terhubung ke database).

## 2. Daftar File
| File | Tugas |
|---|---|
| `src/pages/DashboardPage.jsx` | Menyimpan state utama (`tasks` dan `editingTask`) serta seluruh fungsi CRUD |
| `src/components/dashboard/AddEventForm.jsx` | Form di panel kanan untuk menambah task baru atau mengedit task yang dipilih |
| `src/components/dashboard/TimelineSchedule.jsx` | Menampilkan grid jam 06:00–23:00 dan meneruskan fungsi aksi ke setiap `TaskCard` |
| `src/components/dashboard/TaskCard.jsx` | Menampilkan satu kartu task beserta tombol checklist selesai, Edit, dan Hapus |

## 3. Alur Data
1. **Tambah Task:** User mengisi judul, deskripsi, jam mulai, dan jam selesai di panel kanan (`AddEventForm`), lalu menekan **Add**. `handleSubmit` mengirim data ke `handleAddTask` di `DashboardPage`, yang menambahkan objek task baru ke state `tasks`. Timeline langsung menampilkan kartu baru.
2. **Edit Task:** User menekan tombol **ikon pena** di `TaskCard`. `onEditTask(task)` mengisi state `editingTask`, sehingga `AddEventForm` otomatis terisi data task tersebut dan berubah ke mode **Edit Event**. Setelah diubah, user menekan **Save** (`handleUpdateTask` memperbarui item yang sesuai di `tasks` dan mengosongkan `editingTask`) atau **Cancel** untuk membatalkan.
3. **Hapus Task:** User menekan tombol **ikon tempat sampah** di `TaskCard`. `handleDeleteTask(task.id)` menyaring array `tasks` agar task dengan `id` tersebut dibuang (dan menutup mode edit jika task yang dihapus kebetulan sedang diedit). Kartu langsung hilang dari timeline.
4. **Checklist Selesai:** User menekan **kotak checklist** di `TaskCard`. `handleToggleComplete(task.id)` membalik nilai `is_completed` (`true` ↔ `false`). Tampilan kartu berubah menjadi hijau redup dengan judul tercoret saat selesai.

## 4. Function Penting
- `handleAddTask({ title, description, start_time, end_time })` — Membuat objek task baru dengan `id` unik (`task-${Date.now()}`) dan menambahkannya ke array `tasks`.
- `handleUpdateTask(updatedTask)` — Mengganti task lama di `tasks` yang `id`-nya sama dengan `updatedTask.id`, lalu mereset `editingTask` ke `null`.
- `handleDeleteTask(taskId)` — Menghapus task dari `tasks` menggunakan `.filter((task) => task.id !== taskId)`.
- `handleToggleComplete(taskId)` — Membalik status `is_completed` menggunakan `.map()` tanpa mengubah objek lama secara langsung (*immutability*).
- `handleSubmit(e)` (di `AddEventForm.jsx`) — Mencegah *page reload* dengan `e.preventDefault()` lalu memilih `onUpdateTask` atau `onAddTask` sesuai ada tidaknya `editingTask`.

## 5. Perubahan yang Dibuat Sendiri
- Menambahkan state dan input `<textarea>` untuk field **`description` (Deskripsi)** di `AddEventForm.jsx` (mengisi otomatis saat edit dan mengosongkan saat tambah task).
- Memperbarui `handleAddTask` di `DashboardPage.jsx` agar menerima `description` dari form, bukan lagi string kosong `""`.

## 6. Side Effect & Edge Case
- **Edge case `null`/`undefined`:** Jika di masa depan ada task dengan `description` bernilai `null` atau `undefined`, `setDescription(editingTask.description)` berisiko memicu warning React atau error `.trim()`; aman jika diberi fallback `editingTask.description || ""`.
- **Belum persisten:** Karena masih memakai `useState`, semua perubahan akan hilang saat halaman di-refresh (akan diselesaikan di Fase 2 dengan Supabase).

## 7. Cara Mengetes
1. **Tambah:** Isi form di panel kanan lalu klik **Add** → pastikan kartu task baru muncul di jam yang sesuai pada timeline tanpa reload.
2. **Edit:** Klik **ikon pena** pada salah satu task → pastikan form terisi data task tersebut → ubah judul/jam/deskripsi → klik **Save** → pastikan perubahan langsung terlihat di timeline. Coba juga klik **Cancel** untuk memastikan mode edit batal.
3. **Checklist:** Klik kotak kecil di kiri judul task → pastikan warna kartu berubah menjadi hijau redup dan judul tercoret; klik lagi untuk mengembalikan ke status belum selesai.
4. **Hapus:** Klik **ikon tempat sampah** pada task → pastikan kartu langsung hilang dari timeline.

## 8. Hal yang Belum Dipahami (Sudah Ditutup saat Evaluasi)
- Konsep *immutability* & spread object (`{ ...task }`) vs *destructuring* — **tertutup**.
- Isi state `editingTask` (`null` vs objek task) dan penggunaan *optional chaining* (`editingTask?.id`) — **tertutup**.
- Perilaku bawaan `<form>` HTML yang me-reload halaman jika tidak ada `e.preventDefault()` — **tertutup**.
