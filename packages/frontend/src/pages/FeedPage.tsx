import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth';
import { Button, Card, Input, Textarea } from '@/components/ui';
import { PostCard, PostSkeleton } from '@/components/feed';
import type { Post } from '@/types';
import { getErrorMessage } from '@/lib/utils';

export default function FeedPage() {
  const profile = useAuthStore((state) => state.profile);
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'global' | 'following' | 'trending'>('global');

  const load = async () => {
    setLoading(true);
    const endpoint = mode === 'trending' ? '/posts/trending' : `/posts?feed=${mode}`;
    const data = await api.get<Post[]>(endpoint).catch(() => []);
    setPosts(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const channel = supabase.channel('posts-feed').on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => load()).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [mode]);

  const createPost = async () => {
    try {
      await api.post('/posts', {
        content,
        hashtags: content.split(/\s+/).filter((item) => item.startsWith('#')),
        mentions: content.split(/\s+/).filter((item) => item.startsWith('@')),
        visibility: 'public'
      });
      setContent('');
      toast.success('Post published');
      load();
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Could not publish the post.'));
    }
  };

  const like = async (id: string) => {
    await api.post(`/posts/${id}/like`);
    load();
  };

  const bookmark = async (id: string) => {
    await api.post(`/posts/${id}/bookmark`);
    toast.success('Saved to bookmarks');
  };

  const comment = async (id: string) => {
    const content = prompt('Write a comment');
    if (!content) return;
    await api.post(`/posts/${id}/comments`, { content });
    load();
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(['global', 'following', 'trending'] as const).map((item) => (
            <Button key={item} variant={mode === item ? 'primary' : 'secondary'} onClick={() => setMode(item)}>{item}</Button>
          ))}
        </div>
        <Textarea placeholder={`Share something, ${profile?.full_name || 'creator'}...`} value={content} onChange={(e) => setContent(e.target.value)} />
        <div className="flex justify-end"><Button onClick={createPost}>Publish</Button></div>
      </Card>

      <div className="space-y-4">
        {loading ? Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={i} />) : posts.map((post) => <PostCard key={post.id} post={post} onLike={like} onBookmark={bookmark} onComment={comment} />)}
      </div>
    </div>
  );
}
