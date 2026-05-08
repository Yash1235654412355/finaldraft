import { ArrowRight, BadgeCheck, Code2, Globe2, Layers3, MessageCircleMore, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/auth';
import { Avatar, Badge, Button, Card } from '@/components/ui';

const features = [
  { icon: BadgeCheck, title: 'Verified profiles', copy: 'Build trust with public identity signals, verified achievements, and professional badges.' },
  { icon: Layers3, title: 'Project showcase', copy: 'Present your work with rich visuals, tech stacks, live links, and team attribution.' },
  { icon: MessageCircleMore, title: 'Realtime networking', copy: 'Follow, connect, chat, and receive live updates as your network grows.' },
  { icon: Globe2, title: 'Discoverability', copy: 'Surface through search, trending feeds, hashtags, and featured creators.' }
];

export default function LandingPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen overflow-hidden bg-[image:var(--bg-image)]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-fg font-black">S</div>
          <div>
            <div className="font-bold">Skillfolio</div>
            <div className="text-xs text-slate-400">Professional identity platform</div>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm text-slate-300 hover:text-white">Sign in</Link>
          <Button onClick={() => navigate(user ? '/dashboard' : '/auth')}>Get started</Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-8">
            <Badge><Sparkles size={14} className="mr-2" /> Build Your Professional Digital Identity</Badge>
            <div className="space-y-5">
              <h1 className="heading-xl max-w-3xl">A premium portfolio, social network, and career presence in one place.</h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">Skillfolio blends the discoverability of LinkedIn, the polish of Behance, the rigor of GitHub, and the momentum of a modern creator platform.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate(user ? '/feed' : '/auth')} className="px-6 py-3 text-base"><ArrowRight size={18} className="mr-2" /> Start building</Button>
              <Link to="/discover"><Button variant="secondary" className="px-6 py-3 text-base">Explore creators</Button></Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ['10x', 'profile richness'],
                ['Realtime', 'updates and chat'],
                ['Searchable', 'skills and projects']
              ].map(([value, label]) => (
                <Card key={label} className="p-4">
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-sm text-slate-400">{label}</div>
                </Card>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="relative">
            <div className="absolute inset-0 -z-10 rounded-[2rem] bg-cyan-500/20 blur-3xl" />
            <Card className="space-y-5 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-400">Profile preview</div>
                  <div className="text-xl font-semibold">Ava Chen</div>
                </div>
                <Badge>Open to work</Badge>
              </div>
              <div className="h-44 rounded-[1.75rem] bg-gradient-to-br from-sky-500 via-cyan-500 to-amber-300" />
              <div className="flex items-start gap-4">
                <Avatar name="Ava Chen" size={72} />
                <div className="flex-1 space-y-3">
                  <p className="text-sm text-slate-300">Product engineer building AI tooling, design systems, and creator experiences.</p>
                  <div className="flex flex-wrap gap-2">
                    {['React', 'Supabase', 'Motion', 'Design systems'].map((skill) => <Badge key={skill}>{skill}</Badge>)}
                  </div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['128', 'followers'],
                  ['34', 'projects'],
                  ['17', 'achievements']
                ].map(([value, label]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-xl font-semibold">{value}</div>
                    <div className="text-xs text-slate-400">{label}</div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </section>

        <section className="mt-24 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.08 }}>
                <Card className="h-full space-y-4">
                  <Icon className="text-cyan-300" size={24} />
                  <div className="text-lg font-semibold">{feature.title}</div>
                  <p className="text-sm leading-6 text-slate-300">{feature.copy}</p>
                </Card>
              </motion.div>
            );
          })}
        </section>

        <section className="mt-24 grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <div className="text-sm uppercase tracking-[0.3em] text-slate-400">Why Skillfolio</div>
            <div className="heading-lg">Make your work, network, and reputation live in one place.</div>
            <p className="text-slate-300">From public profiles to realtime chat and analytics, Skillfolio gives every student, freelancer, and creator a polished presence that can grow with them.</p>
          </Card>
          <Card className="space-y-4">
            <div className="flex items-center gap-3 text-cyan-300"><Code2 size={18} /> Built for modern web creators</div>
            <div className="text-sm leading-6 text-slate-300">React + Vite, Express, Supabase, and realtime updates power the platform. Deploy frontend to Vercel, backend to Render or Railway, and manage data with Supabase.</div>
          </Card>
        </section>
      </main>
    </div>
  );
}
