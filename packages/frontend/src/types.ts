export type Profile = {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  banner_url?: string;
  bio?: string;
  location?: string;
  website?: string;
  skills?: string[] | unknown;
  education?: unknown;
  experience?: unknown;
  resume_url?: string;
  social_links?: Record<string, string>;
  portfolio_links?: string[];
  role?: 'user' | 'admin';
  followers_count?: number;
  following_count?: number;
  profile_views?: number;
  theme?: 'system' | 'light' | 'dark';
  headline?: string;
  open_to_work?: boolean;
  contact_email?: string;
};

export type Post = {
  id: string;
  user_id: string;
  content: string;
  media?: string[];
  hashtags?: string[];
  mentions?: string[];
  visibility?: 'public' | 'followers' | 'private';
  like_count?: number;
  comment_count?: number;
  share_count?: number;
  save_count?: number;
  created_at?: string;
  profile?: Profile | null;
  comments?: Comment[];
};

export type Comment = {
  id: string;
  post_id: string;
  parent_id?: string | null;
  user_id: string;
  content: string;
  created_at?: string;
  profile?: Profile | null;
};

export type Project = {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  tech_stack?: string[] | unknown;
  thumbnail_url?: string;
  github_url?: string;
  live_url?: string;
  images?: string[];
  video_url?: string;
  tags?: string[];
  team_members?: string[] | unknown;
  category?: string;
  featured?: boolean;
  like_count?: number;
  comment_count?: number;
  save_count?: number;
  share_count?: number;
  created_at?: string;
  profile?: Profile | null;
};

export type NotificationItem = {
  id: string;
  user_id: string;
  actor_id?: string | null;
  type: string;
  entity_type?: string;
  entity_id?: string | null;
  data?: Record<string, unknown>;
  read_at?: string | null;
  created_at?: string;
};

export type Conversation = {
  id: string;
  title?: string;
  created_by: string;
  last_message_at?: string;
  conversations?: unknown;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content?: string;
  media?: string[];
  seen_at?: string | null;
  created_at?: string;
};
