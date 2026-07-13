import { supabase, supabaseProjectRef } from './supabase.js';

const REMEMBER_EMAIL_KEY = 'aidu-staff-email';

function staffSetupHint() {
  const project = supabaseProjectRef || 'your Supabase project';
  return `Open Supabase project "${project}" → SQL Editor, paste and run supabase/setup-heber-staff.sql, then try again.`;
}

function staffAccessError(reason, message) {
  switch (reason) {
    case 'table_missing':
      return `Staff access is not set up in Supabase project "${supabaseProjectRef || 'unknown'}". ${staffSetupHint()}`;
    case 'not_listed':
      return `Your account is not in staff_profiles yet. ${staffSetupHint()}`;
    case 'check_failed':
      return message || `Staff access check failed. ${staffSetupHint()}`;
    default:
      return `This account is not authorised for staff access. ${staffSetupHint()}`;
  }
}

export async function checkStaffAccess(user) {
  if (!user) return { ok: false, reason: 'no_user' };

  const { data, error } = await supabase
    .from('staff_profiles')
    .select('id, is_active')
    .eq('id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error('Staff profile check failed:', error.message, error.code, error.details);
    const missingTable =
      error.code === '42P01'
      || error.code === 'PGRST205'
      || error.message?.toLowerCase().includes('does not exist')
      || error.message?.toLowerCase().includes('could not find the table')
      || error.message?.toLowerCase().includes('schema cache');
    if (missingTable) {
      return { ok: false, reason: 'table_missing' };
    }
    return { ok: false, reason: 'check_failed', message: error.message };
  }

  if (!data) {
    return { ok: false, reason: 'not_listed' };
  }

  return { ok: true };
}

export async function isStaffUser(user) {
  const result = await checkStaffAccess(user);
  return result.ok;
}

export async function getStaffSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session?.user) return null;
  if (!(await isStaffUser(session.user))) return null;
  return session;
}

export async function signInStaff(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      return { error: 'Invalid email or password. Use Forgot password? to reset it in Supabase.' };
    }
    return { error: error.message };
  }

  const access = await checkStaffAccess(data.user);
  if (!access.ok) {
    await supabase.auth.signOut();
    return { error: staffAccessError(access.reason, access.message) };
  }

  return { user: data.user, session: data.session };
}

export async function requestPasswordReset(email) {
  const redirectTo = `${window.location.origin}/reset-password.html`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export function isRecoveryRedirect() {
  const query = new URLSearchParams(window.location.search);
  if (query.get('type') === 'recovery' && query.get('token_hash')) return true;

  const hash = window.location.hash.substring(1);
  if (!hash) return false;
  const params = new URLSearchParams(hash);
  return params.get('type') === 'recovery' && Boolean(params.get('access_token'));
}

export async function establishRecoverySession() {
  const query = new URLSearchParams(window.location.search);

  if (query.get('type') === 'recovery' && query.get('token_hash')) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: query.get('token_hash'),
      type: 'recovery',
    });

    if (error) return { error: error.message };
    window.history.replaceState({}, '', window.location.pathname);
    return { session: data.session };
  }

  const hash = window.location.hash.substring(1);
  if (hash) {
    const hashParams = new URLSearchParams(hash);
    if (hashParams.get('type') === 'recovery' || hashParams.get('access_token')) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) return { error: error.message };
      if (session) {
        window.history.replaceState({}, '', window.location.pathname);
        return { session };
      }
    }
  }

  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) return { error: error.message };
  if (session) return { session };

  return { error: 'This reset link is invalid or has expired. Request a new one from the login page.' };
}

export async function updateStaffPassword(password) {
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function signOutStaff() {
  await supabase.auth.signOut();
  localStorage.removeItem(REMEMBER_EMAIL_KEY);
}

export function getRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function saveRememberedEmail(email, remember) {
  if (remember) {
    localStorage.setItem(REMEMBER_EMAIL_KEY, email);
  } else {
    localStorage.removeItem(REMEMBER_EMAIL_KEY);
  }
}

export async function getStaffLoginUrl() {
  const session = await getStaffSession();
  return session ? '/staff.html' : '/login.html';
}

export async function attemptAutoLogin() {
  const session = await getStaffSession();
  return Boolean(session);
}

export async function setupStaffLoginLinks() {
  const links = document.querySelectorAll('.footer-staff-login');
  if (!links.length) return;

  const url = await getStaffLoginUrl();
  links.forEach((link) => {
    link.href = url;
    link.addEventListener('click', async (e) => {
      const session = await getStaffSession();
      if (session) {
        e.preventDefault();
        window.location.href = '/staff.html';
      }
    });
  });
}

export async function requireStaffSession() {
  const session = await getStaffSession();
  if (!session) {
    window.location.replace('/login.html');
    return null;
  }
  return session;
}

export async function getStaffProfile() {
  const session = await getStaffSession();
  if (!session) return null;

  const { data } = await supabase
    .from('staff_profiles')
    .select('email, display_name, created_at')
    .eq('id', session.user.id)
    .maybeSingle();

  return {
    email: data?.email || session.user.email,
    displayName: data?.display_name || session.user.email?.split('@')[0] || 'Staff',
    createdAt: data?.created_at || session.user.created_at,
    lastSignIn: session.user.last_sign_in_at,
  };
}
