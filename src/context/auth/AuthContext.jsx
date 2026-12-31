import { createContext, startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { withBuildRefresh } from '@/services/routes/ChunkRecoveryService.js';
import { mayHoldSession } from '@/services/supabase/SupabaseSessionService.js';

// Shares one fetch between callers. A failed fetch is forgotten, so the next sign-in
// tries again.
function once(load) {
  let pending;
  return () => {
    pending ??= load().catch((error) => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}

// Loaded after the first screen, since most visitors never sign in. Retries like the routes do,
// so a tab open across a deploy does not report a failed login for a real session.
const importClient = () => import('@/services/supabase/SupabaseClientService.js');
const loadClient = once(withBuildRefresh(importClient));
const getSupabase = () => loadClient().then((m) => m.supabase);
// The idle load never reloads the page: the visitor may be halfway through a form.
const getSupabaseQuietly = () => importClient().then((m) => m.supabase);

const loadStore = once(withBuildRefresh(() => import('@/services/store/StoreService.js')));
const getStore = () => loadStore().then((m) => m.store);

// Runs the work when the browser is idle, so the client still loads (for a sign-in from
// another tab, or the login form) without slowing the first screen. The timeout caps the wait.
function whenIdle(run) {
  const queue = () => {
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 4000 });
    else setTimeout(run, 1500);
  };
  if (document.readyState === 'complete') queue();
  else window.addEventListener('load', queue, { once: true });
}

// Supabase Auth error strings, translated into the shop's voice.
function friendlyAuthError(error) {
  const message = error?.message || '';
  if (/invalid login credentials/i.test(message)) return 'Wrong email or password.';
  if (/email not confirmed/i.test(message)) {
    return 'Confirm your email first. The link is in your inbox.';
  }
  if (/already registered/i.test(message)) return 'An account with that email already exists.';
  if (/email rate limit/i.test(message)) {
    return 'The shop has sent too many emails this hour. Try again a little later.';
  }
  if (/rate limit|too many/i.test(message))
    return 'Too many attempts. Wait a minute and try again.';
  return message || 'Something went wrong. Try again.';
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // The Supabase session says who is signed in; `user` is their profile row,
  // which carries the role the panels gate on.
  const [sessionUserId, setSessionUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    // The client arrives later, so cleanup reads the subscription from this binding. An
    // unmount before the client arrives leaves `active` false, so nothing leaks.
    let unsubscribe;
    const connect = (load) => {
      if (!active) return;
      load()
        .then((supabase) => {
          if (!active) return;
          // getClaims verifies the token's signature; getSession reports whatever
          // storage holds, which is user input where the role gates the panels.
          supabase.auth.getClaims().then(({ data }) => {
            if (!active) return;
            setSessionUserId(data?.claims?.sub ?? null);
            // With no session there is no profile to wait for.
            if (!data?.claims) setReady(true);
          });
          const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
            // No supabase calls in this callback: the client holds its auth lock while it runs.
            // The profile loads in the effect below.
            setSessionUserId(session?.user?.id ?? null);
          });
          unsubscribe = () => subscription.subscription.unsubscribe();
        })
        // A client that never arrives means nobody is signed in, so protected routes redirect
        // to login instead of waiting on an empty page.
        .catch(() => {
          if (active) setReady(true);
        });
    };
    // With no stored session, `ready` is already true, so the client download waits for idle
    // and the first screen keeps the connection to itself.
    if (mayHoldSession()) {
      connect(getSupabase);
    } else {
      setReady(true);
      whenIdle(() => connect(getSupabaseQuietly));
    }
    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Resolve the session to a profile whenever the signed-in user changes.
  useEffect(() => {
    if (!sessionUserId) {
      setUser(null);
      return undefined;
    }
    let active = true;
    getStore()
      .then((store) => store.getProfile(sessionUserId))
      .then((profile) => {
        if (!active) return;
        if (profile) {
          setUser(profile);
        } else {
          // A session for an account that no longer exists (a removed customer).
          getSupabase().then((supabase) => supabase.auth.signOut());
          setUser(null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [sessionUserId]);

  const login = useCallback(async ({ email, password }) => {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new Error(friendlyAuthError(error));
    const store = await getStore();
    const profile = await store.getProfile(data.user.id);
    if (!profile) {
      await supabase.auth.signOut();
      throw new Error('This account no longer exists.');
    }
    setUser(profile);
    return profile;
  }, []);

  // Signup may or may not open a session, depending on whether the project
  // requires email confirmation — callers branch on `confirmationRequired`.
  const signup = useCallback(async ({ name, email, password, company = '' }) => {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim(), company: company.trim() },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) throw new Error(friendlyAuthError(error));
    // Supabase obfuscates signups against taken emails as a user with no
    // identities rather than an error.
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('An account with that email already exists.');
    }
    if (!data.session) return { confirmationRequired: true };
    const store = await getStore();
    const profile = await store.getProfile(data.user.id);
    setUser(profile);
    return profile;
  }, []);

  // The state clears in the same transition as the logout navigation; a sync clear lets
  // ProtectedRoute's login redirect beat the move to home. Sign-out finishes in the background.
  const logout = useCallback(() => {
    getSupabase().then((supabase) => supabase.auth.signOut());
    startTransition(() => setUser(null));
  }, []);

  // Shows profile edits at once. A profile that arrives after a log out is dropped, or it
  // would sign the visitor back in on screen.
  const refresh = useCallback(() => {
    if (!sessionUserId) return;
    getStore()
      .then((store) => store.getProfile(sessionUserId))
      .then((profile) => {
        if (profile) setUser((current) => (current?.id === profile.id ? profile : current));
      })
      .catch(() => {});
  }, [sessionUserId]);

  // Supabase doesn't check the old password on update, so prove it first
  // with a fresh sign-in.
  const changePassword = useCallback(
    async (currentPassword, nextPassword) => {
      if (!user?.email) throw new Error('Not signed in.');
      const supabase = await getSupabase();
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthError) throw new Error('Current password is wrong.');
      const { error } = await supabase.auth.updateUser({ password: nextPassword });
      if (error) throw new Error(friendlyAuthError(error));
    },
    [user?.email],
  );

  const requestPasswordReset = useCallback(async (email) => {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw new Error(friendlyAuthError(error));
  }, []);

  // Used on the recovery landing page, where the emailed link has already
  // opened a session.
  const completePasswordReset = useCallback(async (password) => {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(friendlyAuthError(error));
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      isAuthed: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      signup,
      logout,
      refresh,
      changePassword,
      requestPasswordReset,
      completePasswordReset,
    }),
    [
      user,
      ready,
      login,
      signup,
      logout,
      refresh,
      changePassword,
      requestPasswordReset,
      completePasswordReset,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
