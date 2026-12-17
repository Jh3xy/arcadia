

/**
 * auth.js — guarantees a Supabase session exists before any RPC call.
 * Usage: await ensureSession()
 */
import { supabase } from "./supabase.js";

let sessionPromise = null;

export function ensureSession() {
  // Memoized: concurrent callers share one promise, so two quick calls
  // can't create two anonymous users.
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      if (data.session) return data.session;

      const { data: anon, error: anonError } =
        await supabase.auth.signInAnonymously();
      if (anonError) throw anonError;
      return anon.session;
    })().catch((err) => {
      sessionPromise = null; // allow a retry after a failure
      throw err;
    });
  }
  return sessionPromise;
}

// DEV ONLY: exposes helpers for the step 3 console tests.
// Vite replaces import.meta.env.DEV with false in production builds,
// so this block is stripped from the deployed site.
if (import.meta.env.DEV) {
  window.supabase = supabase;
  window.ensureSession = ensureSession;
}
