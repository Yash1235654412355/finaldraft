import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { Card, Button, Badge } from '@/components/ui';
import type { NotificationItem } from '@/types';
import { timeAgo } from '@/lib/utils';

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = async () => setItems(await api.get<NotificationItem[]>('/notifications').catch(() => []));

  useEffect(() => {
    load();
    const channel = supabase.channel('notifications').on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => load()).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="space-y-6">
      <Card className="flex items-center justify-between">
        <div>
          <div className="heading-lg flex items-center gap-3"><Bell /> Notifications</div>
          <p className="text-sm text-slate-400">Realtime likes, comments, follows, messages, and mentions.</p>
        </div>
        <Button variant="secondary" onClick={() => api.patch('/notifications/read-all').then(load)}><CheckCheck size={16} className="mr-2" /> Mark all read</Button>
      </Card>
      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.id} className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium capitalize">{item.type.replace('_', ' ')}</div>
              <div className="text-sm text-slate-400">{timeAgo(item.created_at)}</div>
            </div>
            <Badge>{item.read_at ? 'read' : 'new'}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
