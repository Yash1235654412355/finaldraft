import { Link } from 'react-router-dom';
import { Bookmark, Heart, MessageCircle, Send, Share2, ExternalLink, Github, Play } from 'lucide-react';
import { Avatar, Badge, Button, Card, Skeleton } from './ui';
import { formatCount, timeAgo } from '@/lib/utils';
import type { Post, Project } from '@/types';
import type { MouseEventHandler } from 'react';

export function PostSkeleton() {
  return (
    <Card className="space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-32 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
      </div>
    </Card>
  );
}

export function PostCard({ post, onLike, onBookmark, onComment }: { post: Post; onLike?: (id: string) => void; onBookmark?: (id: string) => void; onComment?: (id: string) => void }) {
  const author = post.profile || { full_name: 'Unknown', username: 'unknown', avatar_url: null };
  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar src={author.avatar_url} name={author.full_name || 'User'} />
          <div>
            <Link to={`/u/${author.username}`} className="font-semibold hover:underline">{author.full_name}</Link>
            <div className="text-xs text-slate-400">@{author.username} · {timeAgo(post.created_at)}</div>
          </div>
        </div>
        <Badge>{post.visibility || 'public'}</Badge>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-200">{post.content}</p>
      {!!post.hashtags?.length && (
        <div className="flex flex-wrap gap-2">
          {post.hashtags.map((tag) => <Badge key={tag}>{tag}</Badge>)}
        </div>
      )}
      <div className="flex items-center gap-2 pt-1 text-sm text-slate-400">
        <Button variant="ghost" onClick={() => onLike?.(post.id)}><Heart size={16} className="mr-2" />{formatCount(post.like_count)}</Button>
        <Button variant="ghost" onClick={() => onComment?.(post.id)}><MessageCircle size={16} className="mr-2" />{formatCount(post.comment_count)}</Button>
        <Button variant="ghost"><Share2 size={16} className="mr-2" />{formatCount(post.share_count)}</Button>
        <Button variant="ghost" onClick={() => onBookmark?.(post.id)}><Bookmark size={16} className="mr-2" />Save</Button>
      </div>
    </Card>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="space-y-4 overflow-hidden">
      <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-white/5">
        {project.thumbnail_url ? <img src={project.thumbnail_url} alt={project.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-500">No preview</div>}
      </div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">{project.title}</div>
          <div className="text-sm text-slate-400">{project.category || 'Project showcase'}</div>
        </div>
        <Badge>{formatCount(project.like_count)} likes</Badge>
      </div>
      <p className="line-clamp-3 text-sm text-slate-300">{project.description}</p>
      <div className="flex flex-wrap gap-2">
        {(project.tech_stack as string[] || []).slice(0, 4).map((tech) => <Badge key={tech}>{tech}</Badge>)}
      </div>
      <div className="flex items-center gap-2">
        {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer"><Button variant="secondary"><Github size={16} className="mr-2" />Code</Button></a>}
        {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer"><Button><ExternalLink size={16} className="mr-2" />Live demo</Button></a>}
        {project.video_url && <a href={project.video_url} target="_blank" rel="noreferrer"><Button variant="ghost"><Play size={16} className="mr-2" />Video</Button></a>}
      </div>
    </Card>
  );
}
