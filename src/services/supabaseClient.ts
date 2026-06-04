import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://sjkolfvivrwcluajhvtk.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_wJLorfXXxj0JBoNOXIVj1w_KkHoinWD';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);