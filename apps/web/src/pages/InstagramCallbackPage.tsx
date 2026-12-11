"use client";

import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { supabase } from "../lib/supabase";

export function InstagramCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accountName, setAccountName] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const errorParam = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    // Check for OAuth errors from Meta
    if (errorParam) {
      setLoading(false);
      setError(
        `Meta OAuth error: ${errorParam}${
          errorDescription ? ` — ${errorDescription}` : ""
        }`
      );
      return;
    }

    // Validate state parameter (CSRF protection)
    const storedState = localStorage.getItem("instagram_oauth_state");
    if (!state || state !== storedState) {
      setLoading(false);
      setError(
        "OAuth state validation failed. The connection may have been tampered with. Please try again."
      );
      return;
    }

    if (!code) {
      setLoading(false);
      setError("No authorization code received from Meta. Please try again.");
      return;
    }

    // Exchange code for token via Edge Function
    handleOAuthCallback(code, state);
  }, [searchParams, navigate]);

  const handleOAuthCallback = async (code: string, state: string) => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token ?? "";

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/instagram-oauth-callback`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ code, state }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "OAuth callback failed.");
        setLoading(false);
        return;
      }

      setAccountName(result.accountName ?? "Instagram Account");
      setLoading(false);

      // Clear stored state
      localStorage.removeItem("instagram_oauth_state");

      // Redirect to dashboard after a brief delay
      setTimeout(() => {
        navigate("/instagram/connect", { replace: true });
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to complete Instagram connection.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Card className="p-6">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-slate-900" />
            <p className="text-slate-600">Connecting Instagram...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <Card className="w-full max-w-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Connection failed
          </h2>
          <Alert variant="destructive" className="mb-6">{error}</Alert>
          <Button onClick={() => navigate("/instagram/connect")} className="w-full">
            Try again
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            ✓
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Connected successfully
          </h2>
          <p className="text-slate-600">
            Your Instagram account "{accountName}" is now connected to NEXORA.
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-slate-900 text-white"
          >
            Go to dashboard
          </Button>
        </div>
      </Card>
    </div>
  );
}
