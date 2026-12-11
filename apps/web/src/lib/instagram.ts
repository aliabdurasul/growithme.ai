import { supabase } from "./supabase";
import type { SocialAccount } from "./supabase";

export interface InstagramAccountInfo {
  id: string;
  accountId: string;
  accountName: string;
  isActive: boolean;
}

export interface PublishResult {
  success: boolean;
  instagramPostId?: string;
  errorMessage?: string;
}

/**
 * Get the OAuth authorization URL for Meta login.
 * This is generated client-side but the actual OAuth flow
 * is handled server-side via Supabase Edge Functions.
 */
export function getInstagramAuthUrl(
  redirectUri: string,
  state: string
): string {
  const metaAppId = import.meta.env.VITE_META_APP_ID;
  if (!metaAppId) {
    throw new Error(
      "VITE_META_APP_ID is not configured. Set it in .env.local to connect Instagram."
    );
  }

  const scopes = [
    "instagram_basic",
    "instagram_content_publish",
    "pages_show_list",
    "pages_manage_posts",
  ].join(",");

  const params = new URLSearchParams({
    client_id: metaAppId,
    redirect_uri: redirectUri,
    scope: scopes,
    state,
    response_type: "code",
    auth_type: "rerequest",
    display: "page",
  });

  return `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`;
}

/**
 * List connected Instagram accounts for the user's businesses.
 */
export async function getConnectedAccounts(): Promise<SocialAccount[]> {
  const { data: businesses } = await supabase
    .from("businesses")
    .select("id")
    .is("deleted_at", null);

  if (!businesses || businesses.length === 0) return [];

  const businessIds = businesses.map((b) => b.id);

  const { data, error } = await supabase
    .from("social_accounts")
    .select("*")
    .in("business_id", businessIds)
    .eq("platform", "instagram")
    .eq("is_active", true);

  if (error) throw error;
  return data ?? [];
}

/**
 * Disconnect an Instagram account (revoke access).
 */
export async function disconnectInstagram(accountId: string): Promise<void> {
  const { error } = await supabase
    .from("social_accounts")
    .update({ is_active: false })
    .eq("id", accountId);

  if (error) throw error;
}

/**
 * Get the access token for a connected Instagram account (server-side only).
 * This is called via Edge Function, not directly from the browser.
 */
export async function getAccessToken(accountId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("social_accounts")
    .select("access_token_encrypted, token_expires_at")
    .eq("id", accountId)
    .eq("is_active", true)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }

  const expiresAt = data.token_expires_at
    ? new Date(data.token_expires_at)
    : null;
  if (expiresAt && expiresAt <= new Date()) {
    return null; // Token expired
  }

  return data.access_token_encrypted;
}

/**
 * Publish an image to Instagram (server-side via Edge Function).
 * The actual Meta API call is made server-side to protect the access token.
 */
export async function publishImageToInstagram(
  socialAccountId: string,
  imageUrl: string,
  caption: string,
  idempotencyKey: string
): Promise<PublishResult> {
  const { data, error } = await supabase.functions.invoke("publish-instagram", {
    body: {
      socialAccountId,
      imageUrl,
      caption,
      idempotencyKey,
    },
  });

  if (error) {
    return {
      success: false,
      errorMessage: error.message || "Publishing failed.",
    };
  }

  return {
    success: data?.success ?? false,
    instagramPostId: data?.instagramPostId,
    errorMessage: data?.errorMessage,
  };
}
