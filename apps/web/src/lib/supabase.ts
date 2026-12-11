import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local"
  );
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          avatar_url?: string;
        };
        Update: {
          email?: string;
          full_name?: string;
          avatar_url?: string;
        };
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          owner_id: string;
          created_at: string;
        };
      };
      businesses: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          category: string | null;
          description: string | null;
          website: string | null;
          logo_url: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id: string;
          organization_id: string;
          name: string;
          category?: string;
          description?: string;
          website?: string;
          logo_url?: string;
        };
        Update: {
          name?: string;
          category?: string;
          description?: string;
          website?: string;
          logo_url?: string;
        };
      };
      social_accounts: {
        Row: {
          id: string;
          business_id: string;
          platform: string;
          account_id: string;
          account_name: string;
          access_token_encrypted: string;
          token_expires_at: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          business_id: string;
          platform?: string;
          account_id: string;
          account_name: string;
          access_token_encrypted: string;
          token_expires_at?: string;
          is_active?: boolean;
        };
      };
      products: {
        Row: {
          id: string;
          business_id: string;
          title: string;
          description: string | null;
          price_cents: number | null;
          currency: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id: string;
          business_id: string;
          title: string;
          description?: string;
          price_cents?: number;
          currency?: string;
        };
      };
      media_assets: {
        Row: {
          id: string;
          product_id: string;
          file_path: string;
          file_type: string;
          file_size_bytes: number;
          width: number | null;
          height: number | null;
          created_at: string;
        };
        Insert: {
          id: string;
          product_id: string;
          file_path: string;
          file_type: string;
          file_size_bytes: number;
          width?: number;
          height?: number;
        };
      };
      content_projects: {
        Row: {
          id: string;
          business_id: string;
          product_id: string;
          status: string;
          headline: string | null;
          caption: string | null;
          cta: string | null;
          approved_by: string | null;
          approved_at: string | null;
          approved_asset_version: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          business_id: string;
          product_id: string;
          status?: string;
          headline?: string;
          caption?: string;
          cta?: string;
          approved_asset_version?: number;
        };
      };
      publishing_approvals: {
        Row: {
          id: string;
          content_project_id: string;
          user_id: string;
          asset_version: number;
          approved_at: string;
          is_valid: boolean;
        };
        Insert: {
          id: string;
          content_project_id: string;
          user_id: string;
          asset_version: number;
          approved_at?: string;
          is_valid?: boolean;
        };
      };
      publishing_jobs: {
        Row: {
          id: string;
          content_project_id: string;
          idempotency_key: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id: string;
          content_project_id: string;
          idempotency_key: string;
          status?: string;
        };
      };
      publishing_results: {
        Row: {
          id: string;
          publishing_job_id: string;
          instagram_post_id: string | null;
          status: string;
          error_message: string | null;
          published_at: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          publishing_job_id: string;
          instagram_post_id?: string;
          status: string;
          error_message?: string;
          published_at?: string;
        };
      };
    };
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Business = Database["public"]["Tables"]["businesses"]["Row"];
export type SocialAccount = Database["public"]["Tables"]["social_accounts"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type ContentProject = Database["public"]["Tables"]["content_projects"]["Row"];
export type PublishingApproval = Database["public"]["Tables"]["publishing_approvals"]["Row"];
export type PublishingJob = Database["public"]["Tables"]["publishing_jobs"]["Row"];
export type PublishingResult = Database["public"]["Tables"]["publishing_results"]["Row"];
