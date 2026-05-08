import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Avatar, Badge, Button, Card } from '@/components/ui';
import { ProjectCard, PostCard } from '@/components/feed';
import type { Post, Project, Profile } from '@/types';

export default function PublicProfilePage() {
  const { username } = useParams();
  const me = useAuthStore((state) => state.profile);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    if (!username) return;
    api.get<Profile & { projects: Project[]; posts: Post[] }>(`/profiles/username/${username}`).then((data: any) => {
      setProfile(data);
      setProjects(data.projects || []);
      setPosts(data.posts || []);
    }).catch(() => null);
  }, [username]);

  if (!profile) return <Card className="p-10 text-center">Profile not found.</Card>;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden p-0">
        <div className="h-48 bg-gradient-to-r from-cyan-400 via-sky-500 to-amber-300" style={profile.banner_url ? { backgroundImage: `url(${profile.banner_url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined} />
        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <Avatar src={profile.avatar_url} name={profile.full_name} size={88} />
              <div>
                <div className="text-3xl font-bold">{profile.full_name}</div>
                <div className="text-slate-400">@{profile.username}</div>
                <div className="mt-2 text-sm text-slate-300">{profile.headline || profile.bio}</div>
              </div>
            </div>
            {me?.id !== profile.id ? <Button>Follow / Connect</Button> : <Link to="/profile"><Button variant="secondary">Edit profile</Button></Link>}
          </div>
          <div className="flex flex-wrap gap-2">
            {(Array.isArray(profile.skills) ? profile.skills : []).map((skill) => <Badge key={skill}>{skill}</Badge>)}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            {[['Followers', profile.followers_count], ['Following', profile.following_count], ['Views', profile.profile_views], ['Projects', projects.length]].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-2xl font-bold">{value as number}</div>
                <div className="text-xs text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-4">
          <div className="text-lg font-semibold">Projects</div>
          {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
        <div className="space-y-4">
          <div className="text-lg font-semibold">Posts</div>
          {posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      </div>
    </div>
  );
}
