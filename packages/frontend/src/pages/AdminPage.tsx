import { useEffect, useState } from 'react';
import { Shield, Trash2, UserX } from 'lucide-react';
import { api } from '@/lib/api';
import { Button, Card, Badge } from '@/components/ui';

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  const load = async () => {
    const [statsData, usersData, reportsData] = await Promise.all([api.get('/admin/stats').catch(() => null), api.get<any[]>('/admin/users').catch(() => []), api.get<any[]>('/admin/reports').catch(() => [])]);
    setStats(statsData);
    setUsers(usersData || []);
    setReports(reportsData || []);
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <Card className="space-y-2">
        <div className="heading-lg flex items-center gap-3"><Shield /> Admin dashboard</div>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['Users', stats?.totalUsers],
            ['Posts', stats?.totalPosts],
            ['Projects', stats?.totalProjects],
            ['Reports', stats?.openReports]
          ].map(([label, value]) => <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="text-2xl font-bold">{value as number || 0}</div><div className="text-xs text-slate-400">{label}</div></div>)}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="text-lg font-semibold">Users</div>
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
              <div>
                <div className="font-medium">{user.full_name}</div>
                <div className="text-xs text-slate-400">@{user.username}</div>
              </div>
              <Button variant="secondary" onClick={async () => { await api.patch(`/admin/users/${user.id}/ban`); load(); }}><UserX size={16} className="mr-2" /> Restrict</Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="text-lg font-semibold">Reports</div>
        <div className="space-y-2">
          {reports.map((report) => (
            <div key={report.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
              <div>
                <div className="font-medium">{report.target_type} · {report.reason}</div>
                <div className="text-xs text-slate-400">Status: {report.status}</div>
              </div>
              <Badge>{report.status}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
