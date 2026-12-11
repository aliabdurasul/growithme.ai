import { supabase } from "./supabase";
import type { Product } from "./supabase";

export interface MediaAsset {
  id: string;
  product_id: string;
  file_path: string;
  file_type: string;
  file_size_bytes: number;
  width: number | null;
  height: number | null;
  created_at: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function getProducts(businessId: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("business_id", businessId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data;
}

export async function createProduct(input: {
  businessId: string;
  title: string;
  description?: string;
  priceCents?: number;
  currency?: string;
}): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert({
      business_id: input.businessId,
      title: input.title,
      description: input.description ?? null,
      price_cents: input.priceCents ?? null,
      currency: input.currency ?? "USD",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase
    .from("products")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Only JPEG, PNG, and WebP images are allowed.",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: "File size must be under 10 MB.",
    };
  }

  return { valid: true };
}

export async function uploadProductImage(
  businessId: string,
  productId: string,
  file: File
): Promise<MediaAsset> {
  const validation = validateFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const fileExt = file.name.split(".").pop() ?? "jpg";
  const fileName = `${businessId}/${productId}/${crypto.randomUUID()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("product-photos")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error } = await supabase
    .from("media_assets")
    .insert({
      product_id: productId,
      file_path: fileName,
      file_type: file.type,
      file_size_bytes: file.size,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMediaAssets(productId: string): Promise<MediaAsset[]> {
  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const { data: asset } = await supabase
    .from("media_assets")
    .select("file_path")
    .eq("id", id)
    .single();

  if (asset) {
    await supabase.storage.from("product-photos").remove([asset.file_path]);
  }

  const { error } = await supabase.from("media_assets").delete().eq("id", id);
  if (error) throw error;
}

export function getImageUrl(filePath: string): string {
  const { data } = supabase.storage
    .from("product-photos")
    .getPublicUrl(filePath);
  return data.publicUrl;
}
