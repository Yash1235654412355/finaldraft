import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { Button, Card, Input } from '@/components/ui';
import { getErrorMessage } from '@/lib/utils';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) return toast.error(getErrorMessage(error, 'Could not update your password.'));
    toast.success('Password updated');
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold">Reset password</h1>
        <Input type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button onClick={submit} disabled={saving} className="w-full">Update password</Button>
      </Card>
    </div>
  );
}
