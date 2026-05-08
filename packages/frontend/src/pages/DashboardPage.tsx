import { useEffect, useState } from 'react';
import { Activity, BriefcaseBusiness, Eye, MessageCircle, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Badge, Card, Skeleton } from '@/components/ui';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const profile = useAuthStore((state) => state.profile);
  const [stats, setStats] = useState<any>(null);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const [statsData, postsData] = await Promise.all([api.get('/admin/stats').catch(() => null), api.get('/posts?limit=4').catch(() => [])]);
      setStats(statsData);
      setRecentPosts(Array.isArray(postsData) ? postsData : []);
    };
    load();
  }, []);

  const cards = [
    { label: 'Followers', value: profile?.followers_count || 0, icon: Users },
    { label: 'Projects', value: stats?.totalProjects || 0, icon: BriefcaseBusiness },
    { label: 'Messages', value: 0, icon: MessageCircle },
    { label: 'Views', value: profile?.profile_views || 0, icon: Eye }
  ];

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <Badge>Overview</Badge>
        <div className="heading-lg">Welcome back, {profile?.full_name || 'creator'}.</div>
        <p className="max-w-3xl text-sm text-slate-300">Manage your profile, publish work, and keep your network engaged from one dashboard.</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-400">{card.label}</div>
                <div className="text-3xl font-bold">{card.value}</div>
              </div>
              <Icon className="text-cyan-300" />
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-lg font-semibold">Recent posts</div>
            <Link to="/feed" className="text-sm text-cyan-300 hover:underline">Open feed</Link>
          </div>
          <div className="space-y-3">
            {recentPosts.length ? recentPosts.map((post) => <div key={post.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">{post.content}</div>) : <Skeleton className="h-28 w-full" />}
          </div>
        </Card>
        <Card className="space-y-4">
          <div className="flex items-center gap-3 text-cyan-300"><Activity size={18} /> Activity heatmap</div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }).map((_, index) => (
              <div key={index} className={`h-6 rounded-lg ${index % 5 === 0 ? 'bg-cyan-400/70' : index % 3 === 0 ? 'bg-cyan-300/40' : 'bg-white/10'}`} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
