"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Alert } from "../components/ui/Alert";
import {
  getInstagramAuthUrl,
  getConnectedAccounts,
  disconnectInstagram,
} from "../lib/instagram";

export function InstagramConnectPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<Array<{
    id: string;
    accountId: string;
    accountName: string;
    isActive: boolean;
    createdAt: string;
  }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [metaConfigured, setMetaConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    loadAccounts();
    checkMetaConfig();
  }, []);

  const checkMetaConfig = () => {
    const appId = import.meta.env.VITE_META_APP_ID;
    setMetaConfigured(!!appId);
  };

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const accts = await getConnectedAccounts();
      setAccounts(
        accts.map((a) => ({
          id: a.id,
          accountId: a.account_id,
          accountName: a.account_name,
          isActive: a.is_active,
          createdAt: a.created_at,
        }))
      );
    } catch (err: any) {
      setError(err.message || "Failed to load connected accounts.");
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = () => {
    if (!metaConfigured) {
      setError(
        "Instagram integration is not configured. Please contact the administrator to set up Meta App credentials."
      );
      return;
    }

    const redirectUri = `${window.location.origin}/auth/instagram/callback`;
    const state = crypto.randomUUID();
    localStorage.setItem("instagram_oauth_state", state);

    const authUrl = getInstagramAuthUrl(redirectUri, state);
    window.location.href = authUrl;
  };

  const handleDisconnect = async (id: string) => {
    if (!window.confirm("Disconnect this Instagram account?")) return;
    try {
      await disconnectInstagram(id);
      setAccounts((prev) => prev.filter((a) => a.id !== id));
    } catch (err: any) {
      setError(err.message || "Failed to disconnect account.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Instagram Connection</h1>
        <Button
          onClick={() => navigate("/dashboard")}
          variant="outline"
        >
          Back to dashboard
        </Button>
      </div>

      {!metaConfigured && (
        <Alert variant="destructive" className="mb-6">
          <strong>Instagram integration not configured.</strong> Meta App ID
          (VITE_META_APP_ID) is not set in environment variables. Connect your
          administrator to configure the Meta Developer app.
        </Alert>
      )}

      <Card className="mb-6">
        <div className="p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            Connect Instagram Professional Account
          </h2>
          <p className="text-slate-600 mb-4">
            Connect your Instagram Business or Creator account to publish
            content through NEXORA.
          </p>
          <ul className="list-disc list-inside text-sm text-slate-600 mb-6 space-y-1">
            <li>Only professional accounts (Business/Creator) are supported.</li>
            <li>Personal Instagram accounts cannot be connected.</li>
            <li>Content is never published without your explicit approval.</li>
          </ul>
          <Button
            onClick={handleConnect}
            disabled={!metaConfigured}
            className="w-full bg-slate-900 text-white"
          >
            {metaConfigured
              ? "Connect Instagram Account"
              : "Connect (Not Configured)"}
          </Button>
        </div>
      </Card>

      {accounts.length > 0 && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Connected Accounts
            </h2>
            <div className="space-y-3">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <span className="text-sm font-medium text-slate-600">
                        IG
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-slate-900">
                        {account.accountName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Account ID: {account.accountId}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDisconnect(account.id)}
                    variant="outline"
                    size="sm"
                  >
                    Disconnect
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {error && <Alert variant="destructive" className="mb-6">{error}</Alert>}
    </div>
  );
}
