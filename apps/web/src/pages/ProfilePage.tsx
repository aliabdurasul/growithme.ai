"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/Button";

export function ProfilePage() {
  const { user, profile, signOut, refreshProfile, loading } = useAuth();
  const navigate = useNavigate();
  const [updating, setUpdating] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name ?? "");

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      if (user) {
        await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ full_name: fullName }),
        });
        await refreshProfile();
      }
    } catch (err) {
      console.error("Profile update failed:", err);
    } finally {
      setUpdating(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900" />
      </div>
    );
  }

  if (!user) {
    navigate("/login", { replace: true });
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <Button onClick={handleSignOut} variant="destructive">
          Sign out
        </Button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={user.email ?? ""}
              readOnly
              className="w-full rounded-medium border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Full name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-medium border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <Button type="submit" disabled={updating}>
            {updating ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </div>
    </div>
  );
}
