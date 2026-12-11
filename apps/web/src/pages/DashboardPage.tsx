"use client";

import { useAuth } from "../contexts/AuthContext";
import { NavLink } from "react-router-dom";

export function DashboardPage() {
  const { user, profile, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-slate-900 tracking-tight">
                NEXORA
              </span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <NavLink
                to="/dashboard"
                end
                className={({ isActive }) =>
                  isActive
                    ? "text-blue-600 font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/business"
                className={({ isActive }) =>
                  isActive
                    ? "text-blue-600 font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                Business
              </NavLink>
              <NavLink
                to="/instagram"
                className={({ isActive }) =>
                  isActive
                    ? "text-blue-600 font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }
              >
                Instagram
              </NavLink>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600 hidden sm:block">
                {user?.email}
              </span>
              <button className="rounded-medium border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Profile
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Dashboard
            </h1>
            <p className="text-slate-600 mt-1">
              Welcome back, {profile?.full_name ?? user?.email ?? "there"}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Businesses</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">0</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Products</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">0</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Instagram Accounts</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">0</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Published Posts</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">0</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-6">
            Getting started
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
              <div>
                <h3 className="font-medium text-slate-900">Create a business</h3>
                <p className="text-sm text-slate-500">
                  Set up your business workspace to get started.
                </p>
              </div>
              <a
                href="/business/create"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Create business →
              </a>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200">
              <div>
                <h3 className="font-medium text-slate-900">Connect Instagram</h3>
                <p className="text-sm text-slate-500">
                  Connect your professional Instagram account to publish content.
                </p>
              </div>
              <a
                href="/instagram/connect"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Connect account →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
