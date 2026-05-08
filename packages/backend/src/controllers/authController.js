import { supabase, supabaseAnon } from '../config/supabase.js';

function authPayload(user, profile, session) {
  return {
    user,
    profile,
    session
  };
}

export async function register(req, res, next) {
  try {
    const { email, password, fullName, username } = req.body;
    const { data, error } = await supabaseAnon.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          username
        },
        emailRedirectTo: `${req.headers.origin || process.env.FRONTEND_URL}/auth/callback`
      }
    });

    if (error) return res.status(400).json({ success: false, message: error.message });
    return res.status(201).json({ success: true, data: data.user, message: 'Account created. Check your email to verify your account.' });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabaseAnon.auth.signInWithPassword({ email, password });

    if (error) return res.status(400).json({ success: false, message: error.message });

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
    return res.json({ success: true, data: authPayload(data.user, profile || null, data.session) });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res) {
  res.json({ success: true, message: 'Logged out' });
}

export async function refreshSession(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
    return res.json({ success: true, data: authPayload(data.user, profile || null, null) });
  } catch (error) {
    next(error);
  }
}

export async function requestPasswordReset(req, res, next) {
  try {
    const { email } = req.body;
    const { error } = await supabaseAnon.auth.resetPasswordForEmail(email, {
      redirectTo: `${req.headers.origin || process.env.FRONTEND_URL}/auth/reset-password`
    });
    if (error) return res.status(400).json({ success: false, message: error.message });
    return res.json({ success: true, message: 'Password reset email sent.' });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { password } = req.body;
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const client = supabaseAnon.auth.setSession({ access_token: token, refresh_token: token });
    await client;
    const { error } = await supabaseAnon.auth.updateUser({ password });
    if (error) return res.status(400).json({ success: false, message: error.message });
    return res.json({ success: true, message: 'Password updated.' });
  } catch (error) {
    next(error);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const { email } = req.body;
    const { error } = await supabaseAnon.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${req.headers.origin || process.env.FRONTEND_URL}/auth/callback`
      }
    });
    if (error) return res.status(400).json({ success: false, message: error.message });
    return res.json({ success: true, message: 'Verification email sent.' });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', req.user.id).single();
  res.json({ success: true, data: authPayload(req.user, profile || null, null) });
}
