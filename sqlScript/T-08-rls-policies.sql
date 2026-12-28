-- T-08: Aktifkan RLS di semua tabel dan pasang policy pemilik data

-- 1. Pastikan RLS aktif di semua tabel
ALTER TABLE public.user_google_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 2. Policy untuk public.categories (hanya pemilik user_id yang bisa akses)
DROP POLICY IF EXISTS "User can manage their own categories" ON public.categories;
CREATE POLICY "User can manage their own categories"
ON public.categories FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 3. Policy untuk public.tasks (hanya pemilik user_id yang bisa akses)
DROP POLICY IF EXISTS "User can manage their own tasks" ON public.tasks;
CREATE POLICY "User can manage their own tasks"
ON public.tasks FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 4. Hapus policy client pada public.user_google_tokens
-- Dengan RLS aktif dan tanpa policy client, browser diblokir total.
-- Hanya Edge Function (memakai service_role key dengan hak BYPASSRLS) yang bisa mengakses tabel ini.
DROP POLICY IF EXISTS "User can access their own google tokens" ON public.user_google_tokens;
