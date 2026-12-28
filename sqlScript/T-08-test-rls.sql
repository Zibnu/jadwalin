-- Mengecek data yang dilihat oleh user A | result semua task baris milik user A ter-select
BEGIN;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub": "48af65ff-a2a6-4298-bb11-994001e09fa3", "role": "authenticated"}';
SELECT auth.uid();
SELECT * FROM public.tasks;
ROLLBACK;


/*
    test insert data ke user B dengan id user A
    result:
    Error: Failed to run sql query: ERROR: 42501: new row violates row-level security policy for table "tasks"
*/
BEGIN;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub": "48af65ff-a2a6-4298-bb11-994001e09fa3", "role": "authenticated"}';


insert into public.tasks (user_id, category_id, title, description, start_time, end_time, google_event_id)
values 
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Learn English', 'Belajar bahasa inggris dengan duolingo', '2026-12-28T13:00:00+07:00', '2026-12-28T14:00:00+07:00', 'test_event_001');

insert into public.tasks (user_id, category_id, title, description, start_time, end_time, google_event_id)
values 
('6adca840-2edd-4380-a07b-b4e4d2f52871', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'test menyamar user 2', 'test spy user 2', '2026-12-28T13:00:00+07:00', '2026-12-28T14:00:00+07:00', 'test_event_001');

ROLLBACK;



/*
    Melakukan update dan delete task milik user B oleh user A | hasilnya seharusnya terhalang oleh policy
    result:
    update success
    delete success

    lah kok gak bekerja policynya? apakah karena behavior supabase?
*/
BEGIN;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub": "48af65ff-a2a6-4298-bb11-994001e09fa3", "role": "authenticated"}';

update public.tasks
set title = 'Test changed title by user A'
where user_id = '6adca840-2edd-4380-a07b-b4e4d2f52871';

delete from public.tasks
where user_id = '6adca840-2edd-4380-a07b-b4e4d2f52871';

ROLLBACK;


/*
    Select data table user_google_tokens;
    expected returned no rows or 0
    result: no rows returned 
*/
BEGIN;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub": "48af65ff-a2a6-4298-bb11-994001e09fa3", "role": "authenticated"}';

select * from public.user_google_tokens;

ROLLBACK;

/*
    test untuk pengguna yang belum login harusnya tidak menghasilkan data apapun ketika select table task
    result: yap no rows returned
*/

BEGIN;
SET LOCAL ROLE anon;

select * from public.tasks;

ROLLBACK;


