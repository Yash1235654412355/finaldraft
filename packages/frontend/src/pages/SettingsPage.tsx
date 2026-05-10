import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { Button, Card, Input, Textarea } from '@/components/ui';
import { getErrorMessage } from '@/lib/utils';

export default function SettingsPage() {
  const profile = useAuthStore((state) => state.profile);
  const syncProfile = useAuthStore((state) => state.syncProfile);
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    location: profile?.location || '',
    website: profile?.website || '',
    headline: profile?.headline || '',
    contact_email: profile?.contact_email || ''
  });

  const save = async () => {
    const { data, error } = await supabase.from('profiles').update(form).eq('id', profile?.id).select('*').single();
    if (error) return toast.error(getErrorMessage(error, 'Could not save your settings.'));
    syncProfile(data);
    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <div className="heading-lg">Settings</div>
        <div className="flex flex-wrap gap-2">
          {(['light', 'dark', 'system'] as const).map((item) => <Button key={item} variant={theme === item ? 'primary' : 'secondary'} onClick={() => setTheme(item)}>{item}</Button>)}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="text-lg font-semibold">Profile details</div>
        <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Full name" />
        <Input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="Headline" />
        <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio" />
        <div className="grid gap-4 md:grid-cols-2">
          <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" />
          <Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="Website" />
        </div>
        <Input value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} placeholder="Contact email" />
        <div className="flex justify-end"><Button onClick={save}>Save profile</Button></div>
      </Card>
    </div>
  );
}
