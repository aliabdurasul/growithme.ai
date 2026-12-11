"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Alert } from "../components/ui/Alert";
import { getProducts, deleteProduct } from "../lib/product";

export function ProductLibraryPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Array<{
    id: string;
    title: string;
    description: string | null;
    price_cents: number | null;
    currency: string | null;
    created_at: string;
  }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      // Need businessId - get from businesses
      const businesses = await import("../lib/business").then((m) =>
        m.getBusinesses()
      );
      if (businesses && businesses.length > 0) {
        const bizProducts = await getProducts(businesses[0].id);
        setProducts(bizProducts);
      } else {
        setProducts([]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      setError(err.message || "Failed to delete product.");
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
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Product Library</h1>
        <Button
          onClick={() => navigate("/products/create")}
          className="bg-slate-900 text-white"
        >
          Add product
        </Button>
      </div>

      {error && <Alert variant="destructive" className="mb-6">{error}</Alert>}

      {products.length === 0 ? (
        <Card className="p-8 text-center">
          <h3 className="text-lg font-medium text-slate-900 mb-2">
            No products yet
          </h3>
          <p className="text-slate-600 mb-4">
            Add your first product to start creating content.
          </p>
          <Button
            onClick={() => navigate("/products/create")}
            className="bg-slate-900 text-white"
          >
            Add product
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900">{product.title}</h3>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Delete
                </button>
              </div>
              {product.description && (
                <p className="text-sm text-slate-600 mb-4">
                  {product.description}
                </p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-900">
                  {product.price_cents != null
                    ? `$${(product.price_cents / 100).toFixed(2)}`
                    : "Price not set"}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(product.created_at).toLocaleDateString()}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
