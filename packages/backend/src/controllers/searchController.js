import { supabase } from '../config/supabase.js';

export async function searchAll(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.json({ success: true, data: { profiles: [], posts: [], projects: [], hashtags: [] } });

    const like = `%${q}%`;
    const [profiles, posts, projects, hashtags] = await Promise.all([
      supabase.from('profiles').select('*').or(`full_name.ilike.${like},username.ilike.${like},bio.ilike.${like},skills.cs.["${q}"]`).limit(10),
      supabase.from('posts').select('*').ilike('content', like).limit(10),
      supabase.from('projects').select('*').or(`title.ilike.${like},description.ilike.${like},category.ilike.${like}`).limit(10),
      supabase.from('hashtags').select('*').ilike('tag', like).limit(10)
    ]);

    res.json({
      success: true,
      data: {
        profiles: profiles.data || [],
        posts: posts.data || [],
        projects: projects.data || [],
        hashtags: hashtags.data || []
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function discoverFeed(req, res, next) {
  try {
    const [users, projects, posts] = await Promise.all([
      supabase.from('profiles').select('*').order('followers_count', { ascending: false }).limit(12),
      supabase.from('projects').select('*').eq('featured', true).order('created_at', { ascending: false }).limit(12),
      supabase.from('posts').select('*').eq('is_trending', true).order('created_at', { ascending: false }).limit(12)
    ]);

    res.json({
      success: true,
      data: {
        creators: users.data || [],
        projects: projects.data || [],
        posts: posts.data || []
      }
    });
  } catch (error) {
    next(error);
  }
}
