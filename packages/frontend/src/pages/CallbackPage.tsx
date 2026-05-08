import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Card, Skeleton } from '@/components/ui';

export default function CallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const finish = async () => {
      await supabase.auth.getSession();
      navigate('/dashboard', { replace: true });
    };
    finish();
  }, [navigate]);

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-md space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-20 w-full" />
        <div className="text-sm text-slate-400">Completing sign in...</div>
      </Card>
    </div>
  );
}
