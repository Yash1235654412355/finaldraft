import { Link, NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { Bell, Compass, LayoutDashboard, LogOut, MessageCircle, MoonStar, Search, Settings, Shield, Sparkles, SunMedium, UserCircle2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { Avatar, Button } from './ui';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/feed', label: 'Feed', icon: Sparkles },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export function AppShell({ children }: { children: ReactNode }) {
  const profile = useAuthStore((state) => state.profile);
  const signOut = useAuthStore((state) => state.signOut);
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  return (
    <div className="min-h-screen bg-[image:var(--bg-image)]">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="panel sticky top-4 flex h-[calc(100vh-2rem)] flex-col p-4">
            <Link to="/dashboard" className="mb-6 flex items-center gap-3 rounded-2xl px-2 py-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-fg font-black">S</div>
              <div>
                <div className="text-lg font-bold">Skillfolio</div>
                <div className="text-xs text-slate-400">Professional identity OS</div>
              </div>
            </Link>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
            <div className="space-y-3 border-t border-white/10 pt-4">
              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
                {theme === 'dark' ? <SunMedium size={18} /> : <MoonStar size={18} />}
                Toggle theme
              </button>
              <button onClick={signOut} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white">
                <LogOut size={18} />
                Log out
              </button>
              {profile?.role === 'admin' && (
                <NavLink to="/admin" className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-amber-400/15 text-amber-200' : 'text-amber-100/80 hover:bg-amber-400/10'}`}>
                  <Shield size={18} />
                  Admin panel
                </NavLink>
              )}
            </div>
          </div>
        </aside>
        <main className="flex-1">
          <Topbar />
          <div className="pt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

function Topbar() {
  const profile = useAuthStore((state) => state.profile);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);

  return (
    <div className="panel flex items-center justify-between gap-4 px-4 py-3">
      <div>
        <div className="text-xs uppercase tracking-[0.3em] text-slate-400">Skillfolio</div>
        <div className="text-lg font-semibold">Build, connect, and get discovered</div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={() => setSearchOpen(true)} className="hidden md:inline-flex">
          <Search size={16} className="mr-2" />
          Search
        </Button>
        <Link to={profile ? `/u/${profile.username}` : '/auth'}>
          <Avatar src={profile?.avatar_url} name={profile?.full_name || 'Me'} size={44} />
        </Link>
        <Link to="/settings" className="text-slate-400 hover:text-white">
          <UserCircle2 size={20} />
        </Link>
      </div>
    </div>
  );
}
