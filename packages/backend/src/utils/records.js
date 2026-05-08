import { supabase } from '../config/supabase.js';

export async function attachProfiles(rows = [], field = 'user_id') {
  const ids = [...new Set(rows.map((row) => row?.[field]).filter(Boolean))];
  if (!ids.length) return rows;

  const { data: profiles } = await supabase.from('profiles').select('*').in('id', ids);
  const profileMap = Object.fromEntries((profiles || []).map((profile) => [profile.id, profile]));

  return rows.map((row) => ({ ...row, profile: profileMap[row[field]] || null }));
}

export function paginateQuery(query, { page = 1, limit = 20 } = {}) {
  const from = Math.max(page - 1, 0) * limit;
  const to = from + limit - 1;
  return query.range(from, to);
}
