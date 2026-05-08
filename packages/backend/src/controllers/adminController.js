import { supabase } from '../config/supabase.js';

export async function dashboardStats(req, res, next) {
  try {
    const [users, posts, projects, activeUsers, reports] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('posts').select('*', { count: 'exact', head: true }),
      supabase.from('projects').select('*', { count: 'exact', head: true }),
      supabase.from('user_activity').select('user_id').gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString()),
      supabase.from('reports').select('*', { count: 'exact', head: true })
    ]);

    res.json({
      success: true,
      data: {
        totalUsers: users.count || 0,
        totalPosts: posts.count || 0,
        totalProjects: projects.count || 0,
        activeUsers: new Set((activeUsers.data || []).map((row) => row.user_id)).size,
        openReports: reports.count || 0
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data: data || [] });
  } catch (error) {
    next(error);
  }
}

export async function banUser(req, res, next) {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('profiles').update({ role: 'user', open_to_work: false }).eq('id', id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, message: 'User updated' });
  } catch (error) {
    next(error);
  }
}

export async function removePost(req, res, next) {
  try {
    const { error } = await supabase.from('posts').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function listReports(req, res, next) {
  try {
    const { data, error } = await supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data: data || [] });
  } catch (error) {
    next(error);
  }
}

export async function resolveReport(req, res, next) {
  try {
    const { status = 'resolved', admin_notes = '' } = req.body;
    const { error } = await supabase.from('reports').update({ status, admin_notes }).eq('id', req.params.id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
