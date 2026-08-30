import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePubKey = import.meta.env.VITE_SUPABASE_KEY;

if(!supabaseUrl || !supabasePubKey) {
    throw new Error("Supabase URL or SupabasePubKey is missing, please check .env local file");
}

const supabase = createClient(supabasePubKey, supabasePubKey);

export default supabase;