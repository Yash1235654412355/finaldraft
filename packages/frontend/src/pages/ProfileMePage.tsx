import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth';
import { Avatar, Badge, Button, Card, Input, Textarea } from '@/components/ui';
import { getErrorMessage } from '@/lib/utils';

export default function ProfileMePage() {
  const profile = useAuthStore((state) => state.profile);
  const syncProfile = useAuthStore((state) => state.syncProfile);
  const [skills, setSkills] = useState('');

  useEffect(() => {
    setSkills(Array.isArray(profile?.skills) ? profile.skills.join(', ') : '');
  }, [profile]);

  const uploadFile = async (file: File) => {
    const path = `${profile?.id}/${crypto.randomUUID()}-${file.name}`;
    const { error } = await supabase.storage.from('skillfolio-assets').upload(path, file, { upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from('skillfolio-assets').getPublicUrl(path);
    return data.publicUrl;
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload = { ...profile, skills: skills.split(',').map((skill) => skill.trim()).filter(Boolean) };
    const { data, error } = await supabase.from('profiles').update(payload).eq('id', profile?.id).select('*').single();
    if (error) return toast.error(getErrorMessage(error, 'Could not save your profile changes.'));
    syncProfile(data);
    toast.success('Profile updated');
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <Card className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src={profile?.avatar_url} name={profile?.full_name || 'Me'} size={80} />
          <div>
            <div className="heading-lg">Edit profile</div>
            <div className="text-sm text-slate-400">Public profile URL: /u/{profile?.username}</div>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input defaultValue={profile?.full_name} onChange={(e) => syncProfile(profile ? { ...profile, full_name: e.target.value } : profile)} placeholder="Full name" />
          <Input defaultValue={profile?.username} onChange={(e) => syncProfile(profile ? { ...profile, username: e.target.value } : profile)} placeholder="Username" />
        </div>
        <Textarea defaultValue={profile?.bio} onChange={(e) => syncProfile(profile ? { ...profile, bio: e.target.value } : profile)} placeholder="Bio" />
        <Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (comma separated)" />
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm text-slate-300">
            <span>Avatar</span>
            <Input type="file" accept="image/*" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const url = await uploadFile(file);
                const { data } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', profile?.id).select('*').single();
                syncProfile(data);
                toast.success('Avatar uploaded');
              } catch (error: any) {
                toast.error(getErrorMessage(error, 'Could not upload the avatar.'));
              }
            }} />
          </label>
          <label className="space-y-2 text-sm text-slate-300">
            <span>Banner</span>
            <Input type="file" accept="image/*" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const url = await uploadFile(file);
                const { data } = await supabase.from('profiles').update({ banner_url: url }).eq('id', profile?.id).select('*').single();
                syncProfile(data);
                toast.success('Banner uploaded');
              } catch (error: any) {
                toast.error(getErrorMessage(error, 'Could not upload the banner.'));
              }
            }} />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Array.isArray(profile?.skills) ? profile.skills : []).map((skill) => <Badge key={skill}>{skill}</Badge>)}
        </div>
        <div className="flex justify-end gap-3">
          <Button type="submit">Save profile</Button>
        </div>
      </Card>
      <Card className="space-y-3">
        <div className="text-lg font-semibold">Resume and social links</div>
        <p className="text-sm text-slate-400">Upload a PDF resume and add URLs from the settings screen.</p>
      </Card>
    </form>
  );
}
