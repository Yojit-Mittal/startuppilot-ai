"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import { getSafePostAuthPath } from "@/lib/auth/redirects";

export function GoogleButton({ nextPath = "/dashboard" }: { nextPath?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function continueWithGoogle() {
    setLoading(true); setError(undefined);
    const next = getSafePostAuthPath(nextPath);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      if (oauthError) setError(getAuthErrorMessage(oauthError));
    } catch (error) {
      setError(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return <div className="space-y-2"><Button type="button" variant="outline" size="lg" className="w-full border-white/15 bg-white/[0.06] text-white hover:bg-white/10 hover:text-white" loading={loading} onClick={continueWithGoogle} aria-label="Continue with Google"><span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-800">G</span>Continue with Google</Button>{error && <p role="alert" className="text-center text-xs text-rose-300">{error}</p>}</div>;
}
