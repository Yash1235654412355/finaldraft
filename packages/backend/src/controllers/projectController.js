import { supabase } from '../config/supabase.js';
import { attachProfiles } from '../utils/records.js';

export async function listProjects(req, res, next) {
  try {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false }).limit(Number(req.query.limit || 24));
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data: await attachProfiles(data || [], 'user_id') });
  } catch (error) {
    next(error);
  }
}

export async function getProject(req, res, next) {
  try {
    const { data: project, error } = await supabase.from('projects').select('*').eq('id', req.params.id).single();
    if (error || !project) return res.status(404).json({ success: false, message: 'Project not found' });

    const [{ data: comments }, { data: likes }] = await Promise.all([
      supabase.from('project_comments').select('*').eq('project_id', project.id).order('created_at', { ascending: true }),
      supabase.from('likes').select('*').eq('project_id', project.id)
    ]);

    res.json({ success: true, data: { ...project, comments: comments || [], likes: likes || [] } });
  } catch (error) {
    next(error);
  }
}

export async function createProject(req, res, next) {
  try {
    const { data, error } = await supabase.from('projects').insert({ ...req.body, user_id: req.user.id }).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const { data: existing } = await supabase.from('projects').select('*').eq('id', req.params.id).single();
    if (!existing || (existing.user_id !== req.user.id && req.profile?.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { data, error } = await supabase.from('projects').update(req.body).eq('id', req.params.id).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const { data: existing } = await supabase.from('projects').select('*').eq('id', req.params.id).single();
    if (!existing || (existing.user_id !== req.user.id && req.profile?.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { error } = await supabase.from('projects').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
}

export async function toggleProjectLike(req, res, next) {
  try {
    const projectId = req.params.id;
    const userId = req.user.id;
    const { data: existing } = await supabase.from('likes').select('*').eq('user_id', userId).eq('project_id', projectId).maybeSingle();

    if (existing) {
      await supabase.from('likes').delete().eq('id', existing.id);
      return res.json({ success: true, liked: false });
    }

    const { error } = await supabase.from('likes').insert({ user_id: userId, project_id: projectId });
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, liked: true });
  } catch (error) {
    next(error);
  }
}

export async function toggleProjectBookmark(req, res, next) {
  try {
    const projectId = req.params.id;
    const userId = req.user.id;
    const { data: existing } = await supabase.from('bookmarks').select('*').eq('user_id', userId).eq('project_id', projectId).maybeSingle();

    if (existing) {
      await supabase.from('bookmarks').delete().eq('id', existing.id);
      return res.json({ success: true, bookmarked: false });
    }

    const { error } = await supabase.from('bookmarks').insert({ user_id: userId, project_id: projectId });
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, bookmarked: true });
  } catch (error) {
    next(error);
  }
}

export async function addProjectComment(req, res, next) {
  try {
    const project_id = req.params.id;
    const { content, parent_id = null } = req.body;
    const { data, error } = await supabase.from('project_comments').insert({ project_id, user_id: req.user.id, content, parent_id }).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
