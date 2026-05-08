import { supabase } from '../config/supabase.js';

export function db(table) {
  return supabase.from(table);
}
