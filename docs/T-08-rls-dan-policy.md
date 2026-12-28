# T-08: Row Level Security (RLS) dan Policy

## 1. Tujuan
Melindungi data pada level **baris (*row*)** di PostgreSQL/Supabase sehingga setiap user hanya dapat membaca, menambah, mengubah, dan menghapus baris milik dirinya sendiri (`auth.uid() = user_id`), serta menutup akses browser/client terhadap tabel sensitif `user_google_tokens`.

## 2. Daftar File
| File | Tugas |
|---|---|
| `sqlScript/T-08-rls-policies.sql` | Mengaktifkan RLS di semua tabel (`tasks`, `categories`, `user_google_tokens`), memasang policy pemilik di `tasks` dan `categories`, serta menghapus policy client di `user_google_tokens` |
| `sqlScript/T-08-test-rls.sql` | Skrip pengujian RLS di SQL Editor menggunakan role `authenticated` (dengan `request.jwt.claims`) dan `anon` |

## 3. Alur Data
1. Client mengirim query (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) menggunakan kunci publik (`anon`/`publishable`) dan token JWT user (`auth.uid()`).
2. PostgreSQL memeriksa status RLS pada tabel tujuan:
   - Pada `tasks` dan `categories`:
     - `USING (auth.uid() = user_id)` menyaring baris lama untuk `SELECT`, `UPDATE`, dan `DELETE` (baris milik user lain disembunyikan / 0 baris terpengaruh).
     - `WITH CHECK (auth.uid() = user_id)` memvalidasi baris baru pada `INSERT` dan hasil perubahan pada `UPDATE` (jika `user_id` tidak cocok dengan `auth.uid()`, ditolak dengan error `42501`).
   - Pada `user_google_tokens`: RLS aktif **tanpa policy client**, sehingga browser ditolak/mendapat 0 baris untuk semua operasi; hanya Edge Function (menggunakan `service_role` dengan hak `BYPASSRLS`) yang dapat mengaksesnya.

## 4. Policy Penting
- `"User can manage their own categories"` (`FOR ALL` pada `public.categories`): `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`.
- `"User can manage their own tasks"` (`FOR ALL` pada `public.tasks`): `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`.
- `public.user_google_tokens`: RLS aktif tanpa policy client (`DROP POLICY IF EXISTS`).

## 5. Perubahan yang Dibuat Sendiri
- Menjalankan `sqlScript/T-08-rls-policies.sql` di Supabase SQL Editor.
- Menulis dan menjalankan `sqlScript/T-08-test-rls.sql` untuk menguji skenario `SELECT`, `INSERT`, `UPDATE`, `DELETE`, akses `user_google_tokens`, dan akses `anon`.

## 6. Side Effect & Edge Case
- Query `UPDATE` atau `DELETE` terhadap baris milik user lain tidak melempar error di SQL Editor, melainkan menyaring baris tersebut sehingga **0 baris terpengaruh** (terlihat saat menambahkan `RETURNING *`).
- Karena RLS aktif pada `tasks` dan `categories`, halaman frontend yang belum login di **T-09** tidak akan bisa membaca atau menyimpan data sebelum login sementara disiapkan.

## 7. Cara Mengetes
Jalankan blok `BEGIN; SET LOCAL ROLE ...; ... ROLLBACK;` di Supabase SQL Editor:
1. Sebagai `authenticated` (User A) → `SELECT * FROM public.tasks`: hanya tampil baris milik User A.
2. `INSERT` ke `public.tasks` dengan `user_id` User B → ditolak dengan error `42501`.
3. `UPDATE` / `DELETE` baris milik User B ditambah `RETURNING *` → 0 baris berubah (*no rows returned*).
4. `SELECT * FROM public.user_google_tokens` sebagai `authenticated` → 0 baris.
5. `SELECT * FROM public.tasks` sebagai `anon` (belum login) → 0 baris.

## 8. Hal yang Belum Dipahami
- Catatan: tes penuh langsung dari aplikasi frontend dengan dua akun login Google/email dilakukan setelah **T-12**.
