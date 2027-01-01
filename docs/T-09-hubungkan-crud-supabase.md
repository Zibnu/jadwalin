# T-09: Hubungkan CRUD React ke Supabase

## 1. Tujuan
Menyimpan data task dan kategori ke database Supabase (bukan hanya di state React) sehingga data yang dibuat, diubah, dicentang, atau dihapus tetap ada setelah halaman di-reload. Semua query berjalan dengan RLS aktif memakai JWT user yang login, dan sementara ini login memakai form email/password (login sementara) karena Auth Google baru dibuat di T-12.

## 2. Daftar File
| File | Tugas |
|---|---|
| `src/utils/taskMapper.js` (baru) | Berisi helper `mapDbTaskToUi` (mengubah row DB menjadi format UI) dan `toIsoTimeStamp` (mengubah tanggal + jam form menjadi string ISO) |
| `src/pages/DashboardPage.jsx` (diubah) | Mengambil data dari Supabase saat user login, menjalankan Insert/Update/Delete ke Supabase untuk CRUD, menampilkan status loading, dan form login sementara |

File terkait yang tidak diubah: `src/context/AuthProvider.jsx` (menyimpan state `user`/`session` lewat `getSession` dan `onAuthStateChange`, menyediakan `logout`), `src/components/dashboard/AddEventForm.jsx` (form tambah/edit), `src/lib/supabase.js` (client Supabase).

## 3. Alur Data
1. **Login sementara**: saat `user` masih `null`, DashboardPage menampilkan form login. Submit memanggil `handleTempLogin` → `supabase.auth.signInWithPassword`. AuthProvider mendengarkan `onAuthStateChange` lalu mengisi state `user` dan `session`.
2. **Fetch awal**: karena `user` berubah dari `null` menjadi objek user, `useEffect` dengan dependency `[user]` berjalan → `fetchDashboardData` memanggil `Promise.all` berisi dua query `select` (tabel `categories` dan `tasks`). Hasil sukses diisi ke state `categories` dan `tasks`; data `tasks` di-`map` dengan `mapDbTaskToUi` agar kolom `TIMESTAMPTZ` tampil sebagai `task_date` (`yyyy-MM-dd`) serta `start_time`/`end_time` (`HH:mm`).
3. **Tambah task**: submit form Add → `handleAddTask` mengubah jam mulai/selesai menjadi string ISO lewat `toIsoTimeStamp`, lalu `insert` ke tabel `tasks` dengan `user_id: user.id`, lalu `.select().single()` untuk mendapat row tersimpan. Row tersebut dipetakan ke format UI lalu ditambahkan ke state `tasks`.
4. **Edit task**: form Edit → `handleUpdateTask` menghitung ulang `startIso`/`endIso` dengan tanggal `updatedTask.task_date || selectedDateStr`, lalu `update` baris dengan `.eq("id", updatedTask.id)` dan `.select().single()`. State `tasks` diganti item yang id-nya sama dengan hasil `mapDbTaskToUi(data)`, lalu `editingTask` dikosongkan.
5. **Checklist selesai**: klik checkbox → `handleToggleComplete` mencari task di state, membalik `is_completed`, lalu `update` kolom `is_completed` di Supabase. Row hasil `.select().single()` menggantikan task lama di state.
6. **Hapus task**: klik tombol trash → `handleDeleteTask` menjalankan `delete().eq("id", taskId)`, lalu state `tasks` difilter untuk membuang task tersebut. Jika task yang dihapus sedang diedit, `editingTask` di-reset ke `null`.
7. **Reload (F5)**: browser memuat ulang halaman → AuthProvider memanggil `supabase.auth.getSession()` untuk memulihkan sesi login → `user` terisi → `useEffect` menjalankan `fetchDashboardData` lagi → data diambil ulang dari Supabase. Karena data yang tampil berasal dari database, perubahan tetap ada setelah reload.
8. **Logout**: tombol Logout → `handleLogout` memanggil `logout()` (yang menjalankan `supabase.auth.signOut()`), lalu mengosongkan state lokal: `categories`, `tasks`, `selectedDate`, `selectedCategoryId`, dan `editingTask`.

## 4. Function Penting
| Function | Input | Proses | Output | Dipanggil oleh |
|---|---|---|---|---|
| `mapDbTaskToUi(row)` | Row task dari Supabase (string ISO untuk `start_time`/`end_time`) | Spread `...row` lalu menimpa `task_date`, `start_time`, `end_time` memakai `date-fns` `format(new Date(...))` | Objek task format UI: `task_date` `yyyy-MM-dd`, `start_time`/`end_time` `HH:mm` | `fetchDashboardData`, `handleAddTask`, `handleUpdateTask`, `handleToggleComplete` |
| `toIsoTimeStamp(dateStr, timeStr)` | `dateStr` (`yyyy-MM-dd`), `timeStr` (`HH:mm`) | Jika salah satu falsy → `return` (`undefined`); jika tidak, gabung `dateStr + "T" + timeStr + ":00"` menjadi `Date` lalu `.toISOString()` | String ISO untuk kolom `TIMESTAMPTZ`, atau `undefined` jika input kosong | `handleAddTask`, `handleUpdateTask` |
| `fetchDashboardData()` (di dalam `useEffect`) | Tidak ada (memakai `user` dari closure) | `setIsLoading(true)`, lalu `Promise.all` dua query `select`; tiap respons dicek `.error` (toast jika error) lalu `setCategories`/`setTasks`; `catch` untuk error tak terduga; `finally` selalu `setIsLoading(false)` | State `categories` dan `tasks` terisi; state `isloading` kembali `false` | `useEffect` saat `user` berubah |
| `handleTempLogin(e)` | Event submit form | `e.preventDefault()`, `setIsLoggingIn(true)`, `supabase.auth.signInWithPassword`; jika error → toast error; jika sukses → toast sukses dan kosongkan `tempEmail`/`tempPassword`; `setIsLoggingIn(false)` | Sesi login dibuat di Supabase; AuthProvider meng-update `user` (bukan langsung mengembalikan token ke komponen) | Submit form login sementara |
| `handleLogout()` | Tidak ada | `await logout()` (signOut dari AuthProvider), lalu reset `categories`, `tasks`, `selectedDate`, `selectedCategoryId`, `editingTask` ke nilai default | State lokal bersih; `user` menjadi `null` sehingga form login tampil | Klik tombol Logout |
| `handleAddTask(...)` | Objek `{ title, description, start_time, end_time }` | Tentukan `categoryId` (jika `"all"` pakai kategori pertama atau `null`), konversi waktu via `toIsoTimeStamp`, guard `if (!startIso || !endIso)` → toast + return, lalu `insert` + `.select().single()` | Row baru masuk DB dan state `tasks` | Submit form Add (`AddEventForm`) |
| `handleUpdateTask(updatedTask)` | Objek task hasil edit form | `taskDate` = `updatedTask.task_date || selectedDateStr`, konversi waktu, guard falsy, `update` by `id` + `.select().single()`, ganti item di state, reset `editingTask` | Perubahan tersimpan di DB dan tampil di UI | Submit form Edit (`AddEventForm`) |
| `handleToggleComplete(taskId)` | `id` task | Cari task di state, hitung `nextStatus = !is_completed`, `update({ is_completed: nextStatus })`, ganti item di state dengan hasil `mapDbTaskToUi(data)` | Status checklist tersimpan di DB dan UI ikut berubah | Klik checkbox di `TimelineSchedule` |
| `handleDeleteTask(taskId)` | `id` task | `delete().eq("id", taskId)`, buang task dari state, reset `editingTask` jika perlu, toast sukses | Task terhapus dari DB dan UI | Klik tombol hapus di `TimelineSchedule` |

## 5. Perubahan yang Dibuat Sendiri
- Membuat `src/utils/taskMapper.js` dan memindahkan `mapDbTaskToUi` dari `DashboardPage.jsx` ke file tersebut (`export const mapDbTaskToUi`), lalu mengimpornya kembali.
- Menambahkan `toIsoTimeStamp(dateStr, timeStr)` di `taskMapper.js` supaya konversi `.toISOString()` tidak ditulis dua kali di `handleAddTask` dan `handleUpdateTask`. Ditambahkan guard falsy (`if (!dateStr || !timeStr) return;`) agar input kosong mengembalikan `undefined` dan tertangkap guard `if (!startIso || !endIso)` di pemanggil.
- Menambahkan state `isloading` (boolean) untuk menampilkan status loading singkat saat `fetchDashboardData` berjalan; `setIsLoading(true)` di awal `try`, dan `setIsLoading(false)` di `finally` (blok `catch` juga ada untuk toast error tak terduga).
- Menghapus `setCategories([])` dan `setTasks([])` sinkron dari dalam `if (!user)` di `useEffect` untuk menghilangkan warning *cascading render* di VS Code. Pengosongan state saat logout dipindahkan ke `handleLogout`.
- Menambahkan form dan state login sementara (`tempEmail`, `tempPassword`, `isLoggingIn`) karena Auth Google baru dibuat di T-12.
- Memperbaiki bug hasil tes: `handleAddTask` sempat memakai objek `selectedDate` (bukan `selectedDateStr`) sehingga `new Date(...)` menjadi Invalid Date dan `toISOString()` melempar `RangeError`; `handleUpdateTask` sempat memanggil `toIsoTimeStamp` dua kali padahal `startIso`/`endIso` sudah dihitung.

## 6. Side Effect & Edge Case
- Teks loading `"Load Data....."` memakai `text-gray-900` di atas latar `bg-slate-900`, kontrasnya sangat rendah (hampir tidak terlihat). Ini sementara; rencana diganti animasi loading.
- Saat `isloading` bernilai `true`, seluruh halaman dashboard (header, kategori, timeline, form) tidak dirender karena `return` lebih awal; hanya teks loading yang tampil.
- Jika sesi kedaluwarsa tanpa menekan tombol Logout, `user` menjadi `null` tetapi state `categories`/`tasks` di memori tidak dikosongkan (karena `if (!user) return;`). Form login yang tampil, dan setelah login lagi data lama ditimpa hasil fetch baru; RLS tetap mencegah data user lain terbaca.
- `toIsoTimeStamp` hanya memeriksa nilai falsy, belum memvalidasi format. Jika `timeStr` tidak kosong tetapi tidak valid (misalnya `"25:99"`), `new Date(...)` menjadi Invalid Date dan `.toISOString()` melempar `RangeError` di luar `try/catch`. Risikonya kecil karena `<input type="time" required>` membatasi input dari UI.
- `handleLogout` hanya mengosongkan state saat tombol Logout diklik; logout dari sebab lain (sesi habis) tidak menjalankan reset state lokal ini.
- Handler CRUD (`handleAddTask`, `handleUpdateTask`, `handleToggleComplete`, `handleDeleteTask`) memeriksa `error` dari respons Supabase (`{ data, error }`), tapi tidak dibungkus `try/catch` sendiri; hanya `fetchDashboardData` yang punya `try/catch/finally`.
- Data task dari Supabase berisi kolom tambahan (`user_id`, `category_id`, `created_at`, `updated_at`, dll.) karena `select("*")` dan spread `...row`; ini belum mengganggu UI.

## 7. Cara Mengetes
1. Jalankan `npm run dev`, buka halaman Dashboard, login dengan email dan password akun test yang terdaftar di Supabase.
2. Pastikan data kategori dan task milik akun test tampil (diambil dari Supabase), dan status loading muncul singkat saat fetch.
3. **Tambah**: isi form title/description/start/end, klik Add → task muncul di timeline. Reload (F5) → task masih ada.
4. **Checklist**: klik checkbox pada task → tampilan berubah selesai/belum. Reload (F5) → status tetap.
5. **Edit**: klik task untuk edit, ubah salah satu field, klik Save → perubahan tampil. Reload (F5) → perubahan tetap ada.
6. **Hapus**: klik tombol trash → task hilang dari timeline. Reload (F5) → task tetap tidak ada.
7. **Logout & RLS**: klik Logout → form login tampil. Login dengan akun test B → data task milik akun A tidak tampil.

## 8. Hal yang Belum Dipahami
Tidak ada celah tersisa setelah evaluasi. Dua hal yang sempat ditanyakan saat menyusun dokumen sudah ditelusuri:
- Handler async tanpa `try/catch` tidak membuat aplikasi React crash; exception di titik `await` menghentikan eksekusi handler (kode setelahnya tidak jalan, state tetap, toast tidak muncul). `try/catch/finally` di handler dipakai agar error bisa dilaporkan ke user dan state loading/logging tetap di-reset.
- `toIsoTimeStamp` menerima `dateStr` (`yyyy-MM-dd`) dan `timeStr` (`HH:mm`). Jika yang dikirim `selectedDate` (objek `Date`), template string menghasilkan teks tanggal panjang sehingga `new Date(...)` menjadi Invalid Date dan `toISOString()` melempar `RangeError`. Guard falsy tidak menangkap `RangeError` karena eksekusi berhenti sebelum guard dievaluasi.
