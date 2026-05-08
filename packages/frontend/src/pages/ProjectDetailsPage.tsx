import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Card, Badge, Button } from '@/components/ui';
import type { Project } from '@/types';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get<Project>(`/projects/${id}`).then(setProject).catch(() => null);
  }, [id]);

  if (!project) return <Card className="p-10 text-center">Project not found.</Card>;

  const submitComment = async () => {
    if (!id || !comment.trim()) return;
    await api.post(`/projects/${id}/comments`, { content: comment });
    setComment('');
    toast.success('Comment posted');
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4 overflow-hidden p-0">
        <div className="h-72 bg-gradient-to-br from-cyan-500 via-sky-500 to-amber-300" style={project.thumbnail_url ? { backgroundImage: `url(${project.thumbnail_url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined} />
        <div className="space-y-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-3xl font-bold">{project.title}</div>
              <div className="text-slate-400">{project.category}</div>
            </div>
            <Badge>{project.like_count || 0} likes</Badge>
          </div>
          <p className="max-w-4xl text-sm leading-7 text-slate-300">{project.description}</p>
          <div className="flex flex-wrap gap-2">
            {(project.tech_stack as string[] || []).map((tech) => <Badge key={tech}>{tech}</Badge>)}
          </div>
          <div className="flex flex-wrap gap-3">
            {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer"><Button variant="secondary">GitHub</Button></a>}
            {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer"><Button>Live demo</Button></a>}
          </div>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="text-lg font-semibold">Project discussion</div>
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-28 w-full rounded-3xl border border-white/10 bg-white/5 p-4 outline-none" placeholder="Write a project comment..." />
        <div className="flex justify-end"><Button onClick={submitComment}>Post comment</Button></div>
        <div className="text-sm text-slate-400">Comments are backed by Supabase and can be expanded into threaded discussion later.</div>
      </Card>
    </div>
  );
}
