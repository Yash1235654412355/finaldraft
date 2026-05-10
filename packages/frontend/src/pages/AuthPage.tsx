import { useState } from 'react';
import { Github, Globe2, Mail, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth';
import { Button, Card, Input } from '@/components/ui';
import { getErrorMessage } from '@/lib/utils';

export default function AuthPage() {
  const navigate = useNavigate();
  const signIn = useAuthStore((state) => state.signIn);
  const signUp = useAuthStore((state) => state.signUp);
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const demoEmail = import.meta.env.VITE_DEMO_EMAIL ?? 'demo@skillfolio.dev';
  const demoPassword = import.meta.env.VITE_DEMO_PASSWORD ?? 'Demo1234!';

  const signInAsDemo = async () => {
    try {
      setLoading(true);
      await signIn(demoEmail, demoPassword);
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Could not sign in with the demo account. Run the backend demo setup script first.'));
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    try {
      setLoading(true);
      if (mode === 'login') {
        await signIn(form.email, form.password);
        navigate('/dashboard');
      } else if (mode === 'register') {
        await signUp(form);
        toast.success('Check your inbox to verify your account.');
        navigate('/dashboard');
      } else {
        await supabase.auth.resetPasswordForEmail(form.email, { redirectTo: `${window.location.origin}/auth/reset-password` });
        toast.success('Reset email sent');
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error, 'Could not complete sign in. Check your email and password, then try again.'));
    } finally {
      setLoading(false);
    }
  };

  const oauth = async (provider: 'google' | 'github') => {
    await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}/auth/callback` } });
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[image:var(--bg-image)] p-4">
      <Card className="w-full max-w-xl space-y-6">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-fg"><Sparkles /></div>
          <h1 className="text-3xl font-bold">Welcome to Skillfolio</h1>
          <p className="text-sm text-slate-400">Create your profile, connect with people, and grow your professional presence.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => oauth('google')}><Globe2 size={16} className="mr-2" /> Google</Button>
          <Button variant="secondary" onClick={() => oauth('github')}><Github size={16} className="mr-2" /> GitHub</Button>
        </div>

        <Button variant="ghost" onClick={signInAsDemo} disabled={loading} className="w-full border border-dashed border-white/15 text-slate-200">
          <Sparkles size={16} className="mr-2" /> Use demo account
        </Button>

        <div className="space-y-3 rounded-3xl border border-white/10 bg-white/5 p-4">
          <div className="flex gap-2">
            {(['login', 'register', 'forgot'] as const).map((item) => (
              <button key={item} onClick={() => setMode(item)} className={`rounded-2xl px-4 py-2 text-sm font-medium ${mode === item ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}>
                {item}
              </button>
            ))}
          </div>

          {mode === 'register' && <Input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />}
          {mode === 'register' && <Input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />}
          <Input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {mode !== 'forgot' && <Input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
          <Button onClick={submit} disabled={loading} className="w-full">{mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset email'}</Button>
        </div>

        <div className="flex items-center justify-center gap-3 text-sm text-slate-400">
          <Mail size={14} /> Real Supabase Auth
        </div>
      </Card>
    </div>
  );
}
