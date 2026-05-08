import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, Input, Badge } from '@/components/ui';
import { Link } from 'react-router-dom';
import { ProjectCard } from '@/components/feed';

export default function DiscoverPage() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<any>({ creators: [], projects: [], posts: [] });
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    api.get('/search/discover').then(setData).catch(() => null);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim()) {
        const response = await api.get(`/search?q=${encodeURIComponent(query)}`).catch(() => null);
        setResults(response);
      } else {
        setResults(null);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const creators = results?.profiles || data.creators;
  const projects = results?.projects || data.projects;

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="heading-lg">Discover creators, projects, posts, and hashtags.</div>
        <Input placeholder="Search by name, skill, technology, hashtag" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {['React', 'Supabase', '#design', '#webdev', 'AI'].map((tag) => <Badge key={tag}>{tag}</Badge>)}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="text-lg font-semibold">Trending creators</div>
          <div className="space-y-3">
            {creators?.map((creator: any) => <Link key={creator.id} to={`/u/${creator.username}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3"><div><div className="font-medium">{creator.full_name}</div><div className="text-xs text-slate-400">@{creator.username}</div></div><Badge>{creator.followers_count || 0} followers</Badge></Link>)}
          </div>
        </Card>
        <Card className="space-y-4">
          <div className="text-lg font-semibold">Featured projects</div>
          <div className="space-y-4">
            {projects?.map((project: any) => <ProjectCard key={project.id} project={project} />)}
          </div>
        </Card>
      </div>
    </div>
  );
}
