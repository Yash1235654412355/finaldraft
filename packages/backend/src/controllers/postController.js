import { supabase } from '../config/supabase.js';
import { attachProfiles } from '../utils/records.js';
import { createNotification } from '../services/notify.js';

async function hydratePosts(posts = []) {
  return attachProfiles(posts, 'user_id');
}

export async function listPosts(req, res, next) {
  try {
    const feed = req.query.feed || 'global';
    let query = supabase.from('posts').select('*').order('created_at', { ascending: false }).limit(Number(req.query.limit || 20));

    if (feed === 'following' && req.user?.id) {
      const { data: follows } = await supabase.from('follows').select('following_id').eq('follower_id', req.user.id);
      const ids = (follows || []).map((row) => row.following_id);
      if (ids.length) query = query.in('user_id', ids);
      else query = query.eq('user_id', '00000000-0000-0000-0000-000000000000');
    }

    const { data, error } = await query;
    if (error) return res.status(400).json({ success: false, message: error.message });

    res.json({ success: true, data: await hydratePosts(data || []) });
  } catch (error) {
    next(error);
  }
}

export async function listTrendingPosts(req, res, next) {
  try {
    const { data, error } = await supabase.from('posts').select('*').eq('is_trending', true).order('created_at', { ascending: false }).limit(20);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data: await hydratePosts(data || []) });
  } catch (error) {
    next(error);
  }
}

export async function getPost(req, res, next) {
  try {
    const { data: post, error } = await supabase.from('posts').select('*').eq('id', req.params.id).single();
    if (error || !post) return res.status(404).json({ success: false, message: 'Post not found' });

    const [{ data: comments }, { data: likes }] = await Promise.all([
      supabase.from('comments').select('*').eq('post_id', post.id).order('created_at', { ascending: true }),
      supabase.from('likes').select('*').eq('post_id', post.id)
    ]);

    res.json({ success: true, data: { ...post, comments: comments || [], likes: likes || [] } });
  } catch (error) {
    next(error);
  }
}

export async function createPost(req, res, next) {
  try {
    const payload = { ...req.body, user_id: req.user.id };
    const { data, error } = await supabase.from('posts').insert(payload).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });

    const io = req.app.get('io');
    if (io) io.emit('post:new', data);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updatePost(req, res, next) {
  try {
    const { data: existing } = await supabase.from('posts').select('*').eq('id', req.params.id).single();
    if (!existing || (existing.user_id !== req.user.id && req.profile?.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { data, error } = await supabase.from('posts').update(req.body).eq('id', req.params.id).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function deletePost(req, res, next) {
  try {
    const { data: existing } = await supabase.from('posts').select('*').eq('id', req.params.id).single();
    if (!existing || (existing.user_id !== req.user.id && req.profile?.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { error } = await supabase.from('posts').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    next(error);
  }
}

export async function toggleLike(req, res, next) {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const { data: existing } = await supabase.from('likes').select('*').eq('user_id', userId).eq('post_id', postId).single();

    if (existing) {
      await supabase.from('likes').delete().eq('id', existing.id);
      await supabase.rpc('increment_post_like_count', { post_id: postId, delta_value: -1 }).catch(() => null);
      return res.json({ success: true, liked: false });
    }

    const { error } = await supabase.from('likes').insert({ user_id: userId, post_id: postId });
    if (error) return res.status(400).json({ success: false, message: error.message });

    await supabase.from('notifications').insert({
      user_id: (await supabase.from('posts').select('user_id').eq('id', postId).single()).data?.user_id,
      actor_id: userId,
      type: 'like',
      entity_type: 'post',
      entity_id: postId,
      data: { post_id: postId }
    });

    return res.json({ success: true, liked: true });
  } catch (error) {
    next(error);
  }
}

export async function toggleBookmark(req, res, next) {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const { data: existing } = await supabase.from('bookmarks').select('*').eq('user_id', userId).eq('post_id', postId).single();

    if (existing) {
      await supabase.from('bookmarks').delete().eq('id', existing.id);
      return res.json({ success: true, bookmarked: false });
    }

    const { error } = await supabase.from('bookmarks').insert({ user_id: userId, post_id: postId });
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true, bookmarked: true });
  } catch (error) {
    next(error);
  }
}

export async function addComment(req, res, next) {
  try {
    const post_id = req.params.id;
    const { content, parent_id = null } = req.body;
    const { data, error } = await supabase.from('comments').insert({ post_id, user_id: req.user.id, content, parent_id }).select('*').single();
    if (error) return res.status(400).json({ success: false, message: error.message });

    const io = req.app.get('io');
    if (io) io.emit('comment:new', data);

    const { data: post } = await supabase.from('posts').select('user_id').eq('id', post_id).single();
    if (post?.user_id && post.user_id !== req.user.id) {
      await createNotification({
        user_id: post.user_id,
        actor_id: req.user.id,
        type: 'comment',
        entity_type: 'post',
        entity_id: post_id,
        data: { comment_id: data.id }
      });
    }

    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const { data: existing } = await supabase.from('comments').select('*').eq('id', req.params.commentId).single();
    if (!existing || (existing.user_id !== req.user.id && req.profile?.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { error } = await supabase.from('comments').delete().eq('id', req.params.commentId);
    if (error) return res.status(400).json({ success: false, message: error.message });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
