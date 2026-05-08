import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('panel p-5', className)}>{children}</div>;
}

export function Button({ className, variant = 'primary', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  const styles = {
    primary: 'bg-accent text-accent-fg hover:opacity-90 shadow-glow',
    secondary: 'bg-white/5 text-fg border border-white/10 hover:bg-white/10',
    ghost: 'bg-transparent text-fg hover:bg-white/5'
  };
  return (
    <button className={cn('inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-semibold transition', styles[variant], className)} {...props} />
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn('w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20', className)} {...props} />
));
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn('w-full min-h-32 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/20', className)} {...props} />
));
Textarea.displayName = 'Textarea';

export function Avatar({ src, name, size = 44 }: { src?: string | null; name: string; size?: number }) {
  return src ? (
    <img src={src} alt={name} width={size} height={size} className="rounded-2xl object-cover" />
  ) : (
    <div style={{ width: size, height: size }} className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-amber-300 text-sm font-bold text-slate-950">
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}

export function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">{children}</span>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-white/10', className)} />;
}
