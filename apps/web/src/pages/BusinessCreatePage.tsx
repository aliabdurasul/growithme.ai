"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card } from "../components/ui/Card";
import { Alert } from "../components/ui/Alert";
import { createBusiness } from "../lib/business";

export function BusinessCreatePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await createBusiness({
        name,
        category: category || undefined,
        description: description || undefined,
        website: website || undefined,
      });
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      setError(err.message || "Failed to create business. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md">
        <div className="px-6 py-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Create your business
          </h2>
          <p className="text-slate-600 mb-6">
            Set up your business workspace to get started.
          </p>

          {error && (
            <Alert variant="destructive" className="mb-6">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Business name
              </label>
              <Input
                type="text"
                placeholder="Acme Bakery"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <Input
                type="text"
                placeholder="Food & Beverage"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Description
              </label>
              <Input
                type="text"
                placeholder="Artisan bread and pastries"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Website
              </label>
              <Input
                type="url"
                placeholder="https://acme.example.com"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                disabled={submitting}
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Creating..." : "Create business"}
            </Button>

            <p className="text-sm text-slate-600 text-center mt-4">
              Already have a business?{" "}
              <a href="/dashboard" className="font-medium text-blue-600 hover:underline">
                Go to dashboard
              </a>
            </p>
          </form>
        </div>
      </Card>
    </div>
  );
}
