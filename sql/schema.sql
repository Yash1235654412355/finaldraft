create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_user_role()
returns text
language sql
security definer
set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'user');
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select public.current_user_role() = 'admin';
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    username,
    full_name,
    avatar_url,
    banner_url,
    bio,
    location,
    website,
    skills,
    social_links,
    portfolio_links,
    role,
    email_verified,
    followers_count,
    following_count,
    profile_views
  ) values (
    new.id,
    coalesce(split_part(new.email, '@', 1), 'user') || '_' || substr(new.id::text, 1, 8),
    coalesce(new.raw_user_meta_data ->> 'full_name', initcap(split_part(new.email, '@', 1))),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', ''),
    '',
    '',
    '',
    '',
    '[]'::jsonb,
    '{}'::jsonb,
    '[]'::jsonb,
    'user',
    coalesce(new.email_confirmed_at is not null, false),
    0,
    0,
    0
  ) on conflict (id) do nothing;
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  full_name text not null,
  avatar_url text default '',
  banner_url text default '',
  bio text default '',
  location text default '',
  website text default '',
  skills jsonb not null default '[]'::jsonb,
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  resume_url text default '',
  social_links jsonb not null default '{}'::jsonb,
  portfolio_links jsonb not null default '[]'::jsonb,
  role text not null default 'user' check (role in ('user', 'admin')),
  email_verified boolean not null default false,
  followers_count integer not null default 0,
  following_count integer not null default 0,
  profile_views integer not null default 0,
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  headline text default '',
  open_to_work boolean not null default true,
  contact_email text default '',
  qr_code_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_unique on public.profiles (lower(username));
create index if not exists profiles_role_idx on public.profiles (role);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  media jsonb not null default '[]'::jsonb,
  hashtags jsonb not null default '[]'::jsonb,
  mentions jsonb not null default '[]'::jsonb,
  visibility text not null default 'public' check (visibility in ('public', 'followers', 'private')),
  repost_of uuid references public.posts(id) on delete set null,
  like_count integer not null default 0,
  comment_count integer not null default 0,
  share_count integer not null default 0,
  save_count integer not null default 0,
  is_trending boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_user_created_idx on public.posts (user_id, created_at desc);
create index if not exists posts_trending_idx on public.posts (is_trending, created_at desc);
create index if not exists posts_visibility_idx on public.posts (visibility, created_at desc);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null,
  like_count integer not null default 0,
  reply_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists comments_post_created_idx on public.comments (post_id, created_at asc);

create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  project_id uuid,
  created_at timestamptz not null default now(),
  constraint likes_target_check check (
    num_nonnulls(post_id, comment_id, project_id) = 1
  )
);
create unique index if not exists likes_unique_post on public.likes (user_id, post_id) where post_id is not null;
create unique index if not exists likes_unique_comment on public.likes (user_id, comment_id) where comment_id is not null;
create unique index if not exists likes_unique_project on public.likes (user_id, project_id) where project_id is not null;

create table if not exists public.follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  constraint follows_not_self check (follower_id <> following_id)
);
create index if not exists follows_follower_idx on public.follows (follower_id);
create index if not exists follows_following_idx on public.follows (following_id);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  tech_stack jsonb not null default '[]'::jsonb,
  thumbnail_url text default '',
  github_url text default '',
  live_url text default '',
  images jsonb not null default '[]'::jsonb,
  video_url text default '',
  tags jsonb not null default '[]'::jsonb,
  team_members jsonb not null default '[]'::jsonb,
  category text not null default 'general',
  like_count integer not null default 0,
  comment_count integer not null default 0,
  save_count integer not null default 0,
  share_count integer not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_user_created_idx on public.projects (user_id, created_at desc);
create index if not exists projects_category_idx on public.projects (category, created_at desc);

create table if not exists public.project_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.project_comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists project_comments_project_created_idx on public.project_comments (project_id, created_at asc);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  type text not null check (type in ('certificate', 'achievement', 'competition', 'internship', 'workshop', 'hackathon')),
  issuer text not null default '',
  description text not null default '',
  credential_url text default '',
  media_url text default '',
  verified boolean not null default false,
  issued_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists achievements_user_idx on public.achievements (user_id, issued_on desc nulls last);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint bookmarks_target_check check (num_nonnulls(post_id, project_id) = 1),
  unique (user_id, post_id),
  unique (user_id, project_id)
);

create table if not exists public.hashtags (
  id uuid primary key default gen_random_uuid(),
  tag text not null unique,
  usage_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'project', 'profile', 'message')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reports_status_idx on public.reports (status, created_at desc);

create table if not exists public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (requester_id, recipient_id),
  constraint connection_not_self check (requester_id <> recipient_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  is_group boolean not null default false,
  title text default '',
  last_message_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz default now(),
  is_muted boolean not null default false,
  primary key (conversation_id, user_id)
);
create index if not exists conversation_members_user_idx on public.conversation_members (user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  media jsonb not null default '[]'::jsonb,
  seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages (conversation_id, created_at asc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null check (type in ('like', 'comment', 'follow', 'mention', 'message', 'connection_request', 'project_like', 'achievement_verified', 'system')),
  entity_type text not null default '',
  entity_id uuid,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_read_idx on public.notifications (user_id, read_at, created_at desc);

create table if not exists public.profile_views (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  viewer_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists profile_views_profile_idx on public.profile_views (profile_id, created_at desc);

create table if not exists public.skill_endorsements (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  endorsed_by uuid not null references public.profiles(id) on delete cascade,
  skill text not null,
  created_at timestamptz not null default now(),
  unique (profile_id, endorsed_by, skill)
);

create table if not exists public.user_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger posts_updated_at before update on public.posts for each row execute function public.set_updated_at();
create trigger comments_updated_at before update on public.comments for each row execute function public.set_updated_at();
create trigger projects_updated_at before update on public.projects for each row execute function public.set_updated_at();
create trigger achievements_updated_at before update on public.achievements for each row execute function public.set_updated_at();
create trigger reports_updated_at before update on public.reports for each row execute function public.set_updated_at();
create trigger connection_requests_updated_at before update on public.connection_requests for each row execute function public.set_updated_at();
create trigger conversations_updated_at before update on public.conversations for each row execute function public.set_updated_at();
create trigger messages_updated_at before update on public.messages for each row execute function public.set_updated_at();

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.follows enable row level security;
alter table public.projects enable row level security;
alter table public.project_comments enable row level security;
alter table public.achievements enable row level security;
alter table public.bookmarks enable row level security;
alter table public.hashtags enable row level security;
alter table public.reports enable row level security;
alter table public.connection_requests enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.profile_views enable row level security;
alter table public.skill_endorsements enable row level security;
alter table public.user_activity enable row level security;

create policy "profiles are visible to everyone" on public.profiles for select using (true);
create policy "users can insert their profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users can update own profile" on public.profiles for update using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());

create policy "public posts visible" on public.posts for select using (
  visibility = 'public' or user_id = auth.uid() or public.is_admin() or visibility = 'followers' and exists (
    select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = user_id
  )
);
create policy "users can create posts" on public.posts for insert with check (auth.uid() = user_id);
create policy "users can edit own posts" on public.posts for update using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "users can delete own posts" on public.posts for delete using (auth.uid() = user_id or public.is_admin());

create policy "comments visible with posts" on public.comments for select using (
  exists (select 1 from public.posts p where p.id = post_id and (
    p.visibility = 'public' or p.user_id = auth.uid() or public.is_admin() or p.visibility = 'followers' and exists (
      select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = p.user_id
    )
  ))
);
create policy "users can create comments" on public.comments for insert with check (auth.uid() = user_id);
create policy "users can update own comments" on public.comments for update using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "users can delete own comments" on public.comments for delete using (auth.uid() = user_id or public.is_admin());

create policy "likes visible to engaged users" on public.likes for select using (auth.uid() = user_id or public.is_admin());
create policy "users can like as themselves" on public.likes for insert with check (auth.uid() = user_id);
create policy "users can remove own likes" on public.likes for delete using (auth.uid() = user_id or public.is_admin());

create policy "follows visible to everyone" on public.follows for select using (true);
create policy "users can follow others" on public.follows for insert with check (auth.uid() = follower_id);
create policy "users can unfollow own rows" on public.follows for delete using (auth.uid() = follower_id or public.is_admin());

create policy "projects visible to everyone" on public.projects for select using (true);
create policy "users can create projects" on public.projects for insert with check (auth.uid() = user_id);
create policy "users can edit own projects" on public.projects for update using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "users can delete own projects" on public.projects for delete using (auth.uid() = user_id or public.is_admin());

create policy "project comments visible to everyone" on public.project_comments for select using (true);
create policy "users can create project comments" on public.project_comments for insert with check (auth.uid() = user_id);
create policy "users can update own project comments" on public.project_comments for update using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "users can delete own project comments" on public.project_comments for delete using (auth.uid() = user_id or public.is_admin());

create policy "achievements visible to everyone" on public.achievements for select using (true);
create policy "users manage own achievements" on public.achievements for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

create policy "bookmarks owned by user" on public.bookmarks for select using (auth.uid() = user_id or public.is_admin());
create policy "users can manage bookmarks" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "users can remove bookmarks" on public.bookmarks for delete using (auth.uid() = user_id or public.is_admin());

create policy "hashtags visible to everyone" on public.hashtags for select using (true);
create policy "admins manage hashtags" on public.hashtags for all using (public.is_admin()) with check (public.is_admin());

create policy "users can report" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "reporters and admins can read reports" on public.reports for select using (auth.uid() = reporter_id or public.is_admin());
create policy "admins can manage reports" on public.reports for update using (public.is_admin()) with check (public.is_admin());

create policy "connection requests are visible to participants" on public.connection_requests for select using (auth.uid() = requester_id or auth.uid() = recipient_id or public.is_admin());
create policy "users can send request" on public.connection_requests for insert with check (auth.uid() = requester_id);
create policy "participants can update request" on public.connection_requests for update using (auth.uid() = requester_id or auth.uid() = recipient_id or public.is_admin()) with check (auth.uid() = requester_id or auth.uid() = recipient_id or public.is_admin());

create policy "conversation members can read conversations" on public.conversations for select using (
  public.is_admin() or exists (
    select 1 from public.conversation_members m where m.conversation_id = id and m.user_id = auth.uid()
  )
);
create policy "users can create conversations" on public.conversations for insert with check (auth.uid() = created_by);
create policy "conversation owners and admins can update" on public.conversations for update using (auth.uid() = created_by or public.is_admin()) with check (auth.uid() = created_by or public.is_admin());

create policy "members can read members" on public.conversation_members for select using (
  public.is_admin() or exists (
    select 1 from public.conversation_members m where m.conversation_id = conversation_id and m.user_id = auth.uid()
  )
);
create policy "users can join their conversations" on public.conversation_members for insert with check (auth.uid() = user_id or public.is_admin());
create policy "members can leave" on public.conversation_members for delete using (auth.uid() = user_id or public.is_admin());

create policy "members can read messages" on public.messages for select using (
  public.is_admin() or exists (
    select 1 from public.conversation_members m where m.conversation_id = conversation_id and m.user_id = auth.uid()
  )
);
create policy "members can send messages" on public.messages for insert with check (
  auth.uid() = sender_id and exists (
    select 1 from public.conversation_members m where m.conversation_id = conversation_id and m.user_id = auth.uid()
  )
);
create policy "senders or admins can update messages" on public.messages for update using (auth.uid() = sender_id or public.is_admin()) with check (auth.uid() = sender_id or public.is_admin());
create policy "senders or admins can delete messages" on public.messages for delete using (auth.uid() = sender_id or public.is_admin());

create policy "notifications visible to owner" on public.notifications for select using (auth.uid() = user_id or public.is_admin());
create policy "system and backend create notifications" on public.notifications for insert with check (auth.uid() = user_id or public.is_admin() or auth.role() = 'authenticated');
create policy "owners can mark read" on public.notifications for update using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "owners can delete notifications" on public.notifications for delete using (auth.uid() = user_id or public.is_admin());

create policy "profile views visible to owner and admin" on public.profile_views for select using (auth.uid() = profile_id or public.is_admin());
create policy "any authenticated user can create profile view" on public.profile_views for insert with check (auth.uid() is not null);

create policy "endorsements visible to everyone" on public.skill_endorsements for select using (true);
create policy "authenticated users can create endorsements" on public.skill_endorsements for insert with check (auth.uid() = endorsed_by);
create policy "endorsers or admins can delete" on public.skill_endorsements for delete using (auth.uid() = endorsed_by or public.is_admin());

create policy "activity visible to owner and admin" on public.user_activity for select using (auth.uid() = user_id or public.is_admin());
create policy "authenticated users can create activity" on public.user_activity for insert with check (auth.uid() = user_id);

insert into public.hashtags (tag)
values ('#javascript'), ('#react'), ('#supabase'), ('#design'), ('#devops')
on conflict (tag) do nothing;
