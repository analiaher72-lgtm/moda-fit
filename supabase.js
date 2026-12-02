
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// CONEXIÓN MODA FIT - SUPABASE

const SUPABASE_URL = "https://lvmoivsenjrxzbtsjruc.supabase.co";

const SUPABASE_KEY = "sb_publishable_oZw2J8MsxnEFaKsP5szLXg_Hc5tZYFH";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
