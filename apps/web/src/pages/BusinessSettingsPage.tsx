"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card } from "../components/ui/Card";
import { Alert } from "../components/ui/Alert";
import { updateBusiness } from "../lib/business";

interface BusinessFormValues {
  name: string;
  category: string;
  description: string;
  website: string;
}

export function BusinessSettingsPage() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<{
    id: string;
    name: string;
    category: string | null;
    description: string | null;
    website: string | null;
    logo_url: string | null;
  } | null>(null);
  const [values, setValues] = useState<BusinessFormValues>({
    name: "",
    category: "",
    description: "",
    website: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadBusiness();
  }, []);

  const loadBusiness = async () => {
    try {
      setLoading(true);
      const businesses = await import("../lib/business").then((m) =>
        m.getBusinesses()
      );
      if (businesses && businesses.length > 0) {
        const b = businesses[0];
        setBusiness(b);
        setValues({
          name: b.name,
          category: b.category ?? "",
          description: b.description ?? "",
          website: b.website ?? "",
        });
      }
    } catch (err: any) {
      setError(err.message || "Failed to load business.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    key: keyof BusinessFormValues,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setValues((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    if (!business) return;

    try {
      await updateBusiness(business.id, {
        name: values.name,
        category: values.category || undefined,
        description: values.description || undefined,
        website: values.website || undefined,
      });
      setMessage("Business updated successfully.");
    } catch (err: any) {
      setError(err.message || "Failed to update business. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            No business found
          </h2>
          <p className="text-slate-600 mb-4">
            You don't have a business yet. Create one to get started.
          </p>
          <Button
            onClick={() => navigate("/business/create")}
            className="w-full"
          >
            Create business
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Business settings</h1>
        <Button onClick={() => navigate("/dashboard")} variant="outline">
          Back to dashboard
        </Button>
      </div>

      {error && <Alert variant="destructive" className="mb-6">{error}</Alert>}
      {message && <Alert className="mb-6">{message}</Alert>}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Business name
            </label>
            <Input
              type="text"
              value={values.name}
              onChange={(e) => handleChange("name", e)}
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
              value={values.category}
              onChange={(e) => handleChange("category", e)}
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <Input
              type="text"
              value={values.description}
              onChange={(e) => handleChange("description", e)}
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Website
            </label>
            <Input
              type="url"
              value={values.website}
              onChange={(e) => handleChange("website", e)}
              disabled={submitting}
            />
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
