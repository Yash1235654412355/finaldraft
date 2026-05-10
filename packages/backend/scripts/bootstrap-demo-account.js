import { supabase } from '../src/config/supabase.js';

const demo = {
  email: process.env.DEMO_EMAIL ?? 'demo@skillfolio.dev',
  password: process.env.DEMO_PASSWORD ?? 'Demo1234!',
  fullName: process.env.DEMO_FULL_NAME ?? 'Skillfolio Demo',
  username: process.env.DEMO_USERNAME ?? 'skillfolio-demo',
  bio: process.env.DEMO_BIO ?? 'A seeded demo profile for showing the Skillfolio experience.'
};

async function findUserByEmail(email) {
  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw error;
  return data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

async function provisionDemoUser() {
  const existingUser = await findUserByEmail(demo.email);
  const metadata = {
    full_name: demo.fullName,
    username: demo.username,
    avatar_url: ''
  };

  if (existingUser) {
    const { data, error } = await supabase.auth.admin.updateUserById(existingUser.id, {
      password: demo.password,
      user_metadata: metadata
    });

    if (error) throw error;
    return data.user;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: demo.email,
    password: demo.password,
    email_confirm: true,
    user_metadata: metadata
  });

  if (error) throw error;
  return data.user;
}

async function upsertDemoProfile(userId) {
  const profile = {
    id: userId,
    username: demo.username,
    full_name: demo.fullName,
    avatar_url: '',
    banner_url: '',
    bio: demo.bio,
    location: 'Remote',
    website: 'https://skillfolio.dev',
    skills: ['React', 'Supabase', 'Node.js', 'TypeScript'],
    education: [],
    experience: [],
    resume_url: '',
    social_links: {
      github: 'https://github.com/skillfolio',
      linkedin: 'https://www.linkedin.com'
    },
    portfolio_links: [
      {
        label: 'Skillfolio',
        url: 'https://skillfolio.dev'
      }
    ],
    role: 'user',
    email_verified: true,
    followers_count: 128,
    following_count: 42,
    profile_views: 2048,
    theme: 'system',
    headline: 'Product builder and frontend engineer',
    open_to_work: true,
    contact_email: demo.email,
    qr_code_url: ''
  };

  const { error } = await supabase.from('profiles').upsert(profile, { onConflict: 'id' });
  if (error) throw error;
}

async function main() {
  const user = await provisionDemoUser();
  await upsertDemoProfile(user.id);

  console.log(`Demo account ready: ${demo.email}`);
  console.log(`User id: ${user.id}`);
}

main().catch((error) => {
  console.error('Failed to provision demo account');
  console.error(error);
  process.exitCode = 1;
});
