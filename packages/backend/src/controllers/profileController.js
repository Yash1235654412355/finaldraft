import { supabase } from '../config/supabase.js';
import { uploadToStorage } from '../services/upload.js';
import { createNotification, emitNotification } from '../services/notify.js';
import { attachProfiles } from '../utils/records.js';

async function recountFollows(profileId) {
  const [{ count: followersCount }, { count: followingCount }] = await Promise.all([
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', profileId),
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', profileId)
  ]);

  await supabase.from('profiles').update({
    followers_count: followersCount || 0,
    following_count: followingCount || 0
  }).eq('id', profileId);
}

export async function getPublicProfile(req, res, next) {
  try {
    const { username } = req.params;
    const { data: profile, error } = await supabase.from('profiles').select('*').ilike('username', username).single();
    if (error || !profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const { count: followersCount } = await supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', profile.id);
    const { count: followingCount } = await supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', profile.id);
    const { data: projects } = await supabase.from('projects').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(6);
    const { data: posts } = await supabase.from('posts').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(10);

    res.json({
      success: true,
      data: {
        ...profile,
        followers_count: followersCount || profile.followers_count,
        following_count: followingCount || profile.following_count,
        projects: projects || [],
        posts: await attachProfiles(posts || [], 'user_id')
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getProfileFeed(req, res, next) {
  try {
    const { id } = req.params;
    const [postsResult, projectsResult, achievementsResult] = await Promise.all([
      supabase.from('posts').select('*').eq('user_id', id).order('created_at', { ascending: false }).limit(20),
      supabase.from('projects').select('*').eq('user_id', id).order('created_at', { ascending: false }).limit(12),
      supabase.from('achievements').select('*').eq('user_id', id).order('issued_on', { ascending: false }).limit(12)
    ]);

    res.json({
      success: true,
      data: {
        posts: await attachProfiles(postsResult.data || [], 'user_id'),
        projects: projectsResult.data || [],
        achievements: achievementsResult.data || []
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const updates = req.body;
    const { data, error } = await supabase.from('profiles').update(updates).eq('id', req.user.id).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function uploadProfileMedia(req, res, next) {
  try {
    const { avatar_url, banner_url, resume_url, qr_code_url } = req.body;
    const updates = { avatar_url, banner_url, resume_url, qr_code_url };
    const { data, error } = await supabase.from('profiles').update(updates).eq('id', req.user.id).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function followUser(req, res, next) {
  try {
    const follower_id = req.user.id;
    const following_id = req.params.id;
    const { error } = await supabase.from('follows').upsert({ follower_id, following_id }, { onConflict: 'follower_id,following_id' });
    if (error) return res.status(400).json({ success: false, message: error.message });

    await recountFollows(follower_id);
    await recountFollows(following_id);
    await supabase.from('notifications').insert({
      user_id: following_id,
      actor_id: follower_id,
      type: 'follow',
      entity_type: 'profile',
      entity_id: following_id,
      data: { follower_id }
    });

    const io = req.app.get('io');
    if (io) io.to(`user:${following_id}`).emit('profile:follow', { follower_id, following_id });

    res.json({ success: true, message: 'Followed user' });
  } catch (error) {
    next(error);
  }
}

export async function unfollowUser(req, res, next) {
  try {
    const follower_id = req.user.id;
    const following_id = req.params.id;
    const { error } = await supabase.from('follows').delete().match({ follower_id, following_id });
    if (error) return res.status(400).json({ success: false, message: error.message });
    await recountFollows(follower_id);
    await recountFollows(following_id);
    res.json({ success: true, message: 'Unfollowed user' });
  } catch (error) {
    next(error);
  }
}

export async function endorseSkill(req, res, next) {
  try {
    const profile_id = req.params.id;
    const { skill } = req.body;
    const { error } = await supabase.from('skill_endorsements').insert({ profile_id, endorsed_by: req.user.id, skill });
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, message: 'Skill endorsed' });
  } catch (error) {
    next(error);
  }
}

export async function createProfileView(req, res, next) {
  try {
    const profile_id = req.params.id;
    await supabase.from('profile_views').insert({ profile_id, viewer_id: req.user.id });
    const { count } = await supabase.from('profile_views').select('*', { count: 'exact', head: true }).eq('profile_id', profile_id);
    await supabase.from('profiles').update({ profile_views: count || 0 }).eq('id', profile_id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
