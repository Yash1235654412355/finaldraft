import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useUiStore } from '@/store/ui';
import { api } from '@/lib/api';
import { Button, Card, Input } from './ui';
import { Link } from 'react-router-dom';

export function GlobalSearch() {
  const open = useUiStore((state) => state.searchOpen);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setSearchOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setSearchOpen]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim()) {
        const data = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(data as any);
      } else {
        setResults(null);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="mx-auto max-w-3xl space-y-4 pt-16">
        <Card>
          <div className="flex items-center gap-3">
            <Search size={18} className="text-slate-400" />
            <Input autoFocus placeholder="Search users, posts, projects, hashtags" value={query} onChange={(e) => setQuery(e.target.value)} className="border-0 bg-transparent p-0 text-lg focus:ring-0" />
            <Button variant="ghost" onClick={() => setSearchOpen(false)}><X size={18} /></Button>
          </div>
        </Card>
        {results && (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <div className="mb-3 font-semibold">People</div>
              <div className="space-y-2">
                {results.profiles?.map((profile: any) => <Link key={profile.id} to={`/u/${profile.username}`} className="block rounded-2xl p-3 hover:bg-white/5">{profile.full_name}</Link>)}
              </div>
            </Card>
            <Card>
              <div className="mb-3 font-semibold">Projects</div>
              <div className="space-y-2">
                {results.projects?.map((project: any) => <Link key={project.id} to={`/projects/${project.id}`} className="block rounded-2xl p-3 hover:bg-white/5">{project.title}</Link>)}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
