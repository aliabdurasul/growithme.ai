"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card } from "../components/ui/Card";
import { Alert } from "../components/ui/Alert";
import {
  createProduct,
  uploadProductImage,
} from "../lib/product";

export function ProductCreatePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceCents, setPriceCents] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    const { valid, error: validationError } = validateFile(file);
    if (!valid) {
      setError(validationError ?? null);
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview(null);
    setError(null);
  };

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 10 * 1024 * 1024; // 10 MB

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: "Only JPEG, PNG, and WebP images are allowed." };
    }

    if (file.size > maxSize) {
      return { valid: false, error: "File size must be under 10 MB." };
    }

    return { valid: true };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      // Get business ID
      const { getBusinesses } = await import("../lib/business");
      const businesses = await getBusinesses();
      if (businesses.length === 0) {
        throw new Error("No business found. Please create a business first.");
      }
      const businessId = businesses[0].id;

      // Create product
      const product = await createProduct({
        businessId,
        title,
        description: description || undefined,
        priceCents: priceCents ? parseInt(priceCents, 10) : undefined,
        currency,
      });

      // Upload image if provided
      if (imageFile) {
        setUploading(true);
        await uploadProductImage(businessId, product.id, imageFile);
      }

      setMessage("Product created successfully.");
      setTimeout(() => {
        navigate("/products", { replace: true });
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Failed to create product. Please try again.");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Add product</h1>
        <Button
          onClick={() => navigate("/products")}
          variant="outline"
        >
          Back to library
        </Button>
      </div>

      {error && <Alert variant="destructive" className="mb-6">{error}</Alert>}
      {message && <Alert className="mb-6">{message}</Alert>}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Product name
            </label>
            <Input
              type="text"
              placeholder="e.g. Artisan Sourdough Bread"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <Input
              type="text"
              placeholder="Describe your product"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Price (cents)
              </label>
              <Input
                type="number"
                placeholder="e.g. 599"
                value={priceCents}
                onChange={(e) => setPriceCents(e.target.value)}
                disabled={submitting}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Currency
              </label>
              <Input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={submitting}
                maxLength={3}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Product photograph
            </label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                disabled={submitting || uploading}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-medium file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {imageFile && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-medium border border-red-200 bg-red-50 text-red-800 text-sm">
                  <span className="font-medium">Change image</span>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="text-red-600 hover:text-red-800 underline text-xs"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            {imagePreview && (
              <div className="mt-3">
                <img
                  src={imagePreview}
                  alt="Product preview"
                  className="h-32 w-32 object-cover rounded-medium border border-slate-200"
                />
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">
              JPEG, PNG, or WebP. Max 10 MB.
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={submitting || uploading}>
            {submitting || uploading ? "Creating..." : "Create product"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
