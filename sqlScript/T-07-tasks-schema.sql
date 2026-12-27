-- T-07: Setup tabel tasks dengan TIMESTAMPTZ, sync_status, dan constraint anti-bentrok

-- 1. Aktifkan extension btree_gist (dibutuhkan agar EXCLUDE USING gist bisa memakai operator = pada UUID)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 2. Hapus trigger dan function lama (yang masih mengacu pada task_date)
DROP TRIGGER IF EXISTS prevent_task_collision ON public.tasks;
DROP FUNCTION IF EXISTS public.check_task_collision();

-- 3. Buat ulang tabel tasks sesuai skema TIMESTAMPTZ
DROP TABLE IF EXISTS public.tasks;

CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    google_event_id TEXT,
    sync_status VARCHAR(20) DEFAULT NULL CHECK (sync_status IN ('pending', 'synced', 'failed')),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),

    -- Pastikan jam selesai selalu lebih besar dari jam mulai
    CONSTRAINT check_valid_time_range CHECK (end_time > start_time),

    -- Anti-bentrok per user_id dengan batas [) agar jadwal bersentuhan (13:00-14:00 & 14:00-15:00) tetap boleh
    CONSTRAINT prevent_overlapping_tasks EXCLUDE USING gist (
        user_id WITH =,
        tstzrange(start_time, end_time, '[)') WITH &&
    )
);
