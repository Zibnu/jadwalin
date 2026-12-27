insert into public.categories (user_id, name, color_hex)
values 
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'Kuadran I','#FED41A'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'Kuadran II','#FE8504'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'Kuadran III','#39AC00'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'Kuadran IV','#F5E2AB');
-- values di jalankan satu per satu karena jika di run sekaligus hasilnya pasti di tolak dan tidak ada task yang terbuat
-- Task 1 & 2 Aman lalu task 3 bentrok dan task 4 juga tidak valid so prediksi saya hasilnya cuma 2 yang masuk
-- coba masukkan task dengan time 12:00 - 17:00 untuk hangout apakah task ini juga di tolak
-- coba dengan memasukan task yang time nya berada di range task yg sudah ada tetapi user nya berbeda : hasil success
insert into public.tasks (user_id, category_id, title, description, start_time, end_time, google_event_id)
values 
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Learn English', 'Belajar bahasa inggris dengan duolingo', '2026-12-27T13:00:00+07:00', '2026-12-27T14:00:00+07:00', 'test_event_001'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Membaca Novel', 'Membaca novel dompet ayah sepatu ibu', '2026-12-27T14:00:00+07:00', '2026-12-27T15:00:00+07:00', 'test_event_001'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Test event  bentrok', 'bentrok task', '2026-12-27T13:30:00+07:00', '2026-12-27T14:30:00+07:00', 'test_event_001'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Test invalid time', 'End time <= start time', '2026-12-27T16:00:00+07:00', '2026-12-27T15:00:00+07:00', 'test_event_001'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Test task memakan seluruh time task before', 'memakan 2 task yang telah dibuat', '2026-12-27T12:00:00+07:00', '2026-12-27T17:00:00+07:00', 'test_event_001'),
('48af65ff-a2a6-4298-bb11-994001e09fa3', 'd3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e', 'Test task Memakan endTime', 'task bentrok dengan membaca novel', '2026-12-27T14:30:00+07:00', '2026-12-27T15:00:00+07:00', 'test_event_001'),
('6adca840-2edd-4380-a07b-b4e4d2f52871', '9927b962-67ff-46da-8e7e-dc208d581111', 'Makan siang', 'Makan siang with rice', '2026-12-27T13:30:00+07:00', '2026-12-27T14:00:00+07:00', 'test_event_001'),

/*
    Dan yap untuk task event bentrok ketika di run hasilnya
    Failed to run sql query: ERROR:  23P01: conflicting key value violates exclusion constraint "prevent_overlapping_tasks"
    DETAIL:  Key (user_id, tstzrange(start_time, end_time, '[)'::text))=(48af65ff-a2a6-4298-bb11-994001e09fa3,
    ["2026-12-27 06:30:00+00","2026-12-27 07:30:00+00")) conflicts with existing key (user_id, tstzrange(start_time, end_time,
    '[)'::text))=(48af65ff-a2a6-4298-bb11-994001e09fa3, ["2026-12-27 06:00:00+00","2026-12-27 07:00:00+00")).

    constraint prevent overlapping tasks bekerja 

    Taks invalid time:
    Failed to run sql query: ERROR:  23514: new row for relation "tasks" violates check constraint "check_valid_time_range"
    DETAIL:  Failing row contains (db14ebd5-ef2c-4a46-821f-2bdd350efccf, 48af65ff-a2a6-4298-bb11-994001e09fa3, 
    d3ce5c2c-e6e5-411c-a8e0-6e4f135e5b0e, Test invalid time, End time <= start time, 2026-12-27 09:00:00+00, 
    2026-12-27 08:00:00+00, f, test_event_001, null, 2026-12-27 03:05:36.930869+00, 2026-12-27 03:05:36.930869+00).

    constraint check valid time range bekerja

    task yang memakan 2 task juga menghasilkan error
    Failed to run sql query: ERROR:  23P01: conflicting key value violates exclusion constraint "prevent_overlapping_tasks"
    DETAIL:  Key (user_id, tstzrange(start_time, end_time, '[)'::text))=(48af65ff-a2a6-4298-bb11-994001e09fa3, 
    ["2026-12-27 05:00:00+00","2026-12-27 10:00:00+00")) conflicts with existing key (user_id, tstzrange(start_time, 
    end_time, '[)'::text))=(48af65ff-a2a6-4298-bb11-994001e09fa3, ["2026-12-27 06:00:00+00","2026-12-27 07:00:00+00")).

    task memakan end time task 2:
    Failed to run sql query: ERROR:  23P01: conflicting key value violates exclusion constraint "prevent_overlapping_tasks"
    DETAIL:  Key (user_id, tstzrange(start_time, end_time, '[)'::text))=(48af65ff-a2a6-4298-bb11-994001e09fa3, 
    ["2026-12-27 07:30:00+00","2026-12-27 08:00:00+00")) conflicts with existing key (user_id, tstzrange(start_time, 
    end_time, '[)'::text))=(48af65ff-a2a6-4298-bb11-994001e09fa3, ["2026-12-27 07:00:00+00","2026-12-27 08:00:00+00"))


*/