# T-10: Setup Google Cloud Console (Calendar API & OAuth 2.0)

## Tujuan
Menyiapkan akses **Google Calendar API** dan kredensial **OAuth 2.0** di Google Cloud Console agar aplikasi Jadwalin memiliki identitas resmi di Google, dapat menampilkan layar izin (*OAuth consent screen*) kepada *test users*, dan memperoleh **Client ID** serta **Client Secret** untuk dipakai pada setup Supabase Auth (T-11).

## Daftar File
Tidak ada file kode aplikasi yang dibuat atau diubah pada task ini; seluruh konfigurasi dilakukan di dashboard Google Cloud Console.

## Alur Data
1. User menekan tombol **Sign in with Google** di Jadwalin.
2. Browser mengirim permintaan OAuth ke Google dari origin yang diizinkan (`http://localhost:5173`) dengan membawa **Client ID** dan scope `https://www.googleapis.com/auth/calendar.events`.
3. Google memeriksa status aplikasi (*Testing*) dan memastikan email user termasuk dalam daftar **Test users**.
4. User memilih akun Google dan menyetujui izin akses event kalender di *OAuth consent screen*.
5. Google mengarahkan user kembali ke **Authorized redirect URI** (diisi di T-11 dengan Callback URL Supabase) sambil membawa kode otorisasi sementara.
6. Server (Supabase) menukar kode tersebut menggunakan **Client ID + Client Secret** untuk mendapatkan **access token** (berlaku ~1 jam) dan **refresh token** (berlaku 7 hari selama mode *Testing*), lalu user masuk ke Dashboard.

## Komponen / Konfigurasi Penting
- **Google Calendar API**: Layanan API di project `Jadwalin` yang diaktifkan (*Enable*) agar aplikasi diizinkan memanggil endpoint Google Calendar.
- **OAuth Consent Screen (External, Testing)**: Mengatur nama aplikasi (`Jadwalin`), scope minimal `calendar.events`, dan daftar *Test users*.
- **OAuth Client ID (Web application)**: Menghasilkan **Client ID** (identitas publik aplikasi) dan **Client Secret** (kunci rahasia untuk server/Supabase, tidak ditaruh di `VITE_`).

## Perubahan yang Dibuat User
- Membuat project `Jadwalin` di Google Cloud Console dan mengaktifkan **Google Calendar API**.
- Mengatur **OAuth consent screen** (External, mode *Testing*) dengan scope `https://www.googleapis.com/auth/calendar.events`.
- Menambahkan minimal 2 akun Gmail ke daftar **Test users** (untuk persiapan tes RLS dua akun).
- Membuat **OAuth Client ID** tipe *Web application* dengan *Authorized JavaScript origins* `http://localhost:5173`, serta menyimpan **Client ID** dan **Client Secret**.

## Side Effect
- Selama status aplikasi masih **Testing**, hanya email yang terdaftar di *Test users* yang boleh login.
- **Refresh token** otomatis kedaluwarsa setelah **7 hari** (akan memunculkan `invalid_grant` sehingga user perlu login ulang).
- *Authorized redirect URIs* masih kosong dan wajib diisi pada T-11 sebelum login diuji. effect ini mengakibatkan google melempar error `400: redirect_uri_missmatch`

## Cara Mengetes
Verifikasi penuh alur login dilakukan setelah T-11 dan T-12 selesai:
1. Pastikan **Client ID** dan **Client Secret** sudah tersimpan aman.
2. Pastikan di **Audience** status aplikasi adalah **Testing** dan terdapat minimal 2 email di **Test users**.
3. Pastikan di **Clients → Jadwalin Web** terdapat `http://localhost:5173` di *Authorized JavaScript origins*.
4. (Setelah T-12) Uji login dengan akun *Test user* (berhasil) dan akun Gmail lain di luar *Test users* (ditolak `403 access_denied`).

## Hal yang Belum Dipahami / Pertanyaan Lanjutan
- **Tombol Publish di Audience**: Membutuhkan pengisian field *Branding* (App logo, Home page URL, Privacy Policy URL, Terms of Service URL). Selama development dan hingga setelah deploy (T-18), aplikasi tetap aman dijalankan di mode **Testing** untuk penggunaan pribadi/terbatas; jika ingin dipublikasikan ke umum nanti, cukup buat halaman statis sederhana `/privacy` dan `/terms` setelah deploy.
