-- Migration 0001: Initial schema
-- NEXORA Multi-tenant Data Model
-- Row Level Security enabled on all tenant tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- profiles (extends Supabase auth.users)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- ============================================
-- organizations
-- ============================================
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Org members can view org" ON organizations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = organizations.id
      AND organization_members.user_id = auth.uid()
    )
  );

-- ============================================
-- organization_members
-- ============================================
CREATE TABLE organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (organization_id, user_id)
);

ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view own membership" ON organization_members
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Org owners can manage memberships" ON organization_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = organization_members.organization_id
      AND om.user_id = auth.uid()
      AND om.role = 'owner'
    )
  );

-- ============================================
-- businesses
-- ============================================
CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT,
  description TEXT,
  website TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Org members can view businesses" ON businesses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = businesses.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Org owners can manage businesses" ON businesses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = businesses.organization_id
      AND om.user_id = auth.uid()
      AND om.role = 'owner'
    )
  );

-- ============================================
-- social_accounts
-- ============================================
CREATE TABLE social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'instagram',
  account_id TEXT NOT NULL,
  account_name TEXT NOT NULL,
  access_token_encrypted TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view social accounts" ON social_accounts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE b.id = social_accounts.business_id
      AND om.user_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can manage social accounts" ON social_accounts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE b.id = social_accounts.business_id
      AND om.user_id = auth.uid()
      AND om.role = 'owner'
    )
  );

-- ============================================
-- products
-- ============================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER,
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view products" ON products
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE b.id = products.business_id
      AND om.user_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can manage products" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE b.id = products.business_id
      AND om.user_id = auth.uid()
      AND om.role = 'owner'
    )
  );

-- ============================================
-- media_assets
-- ============================================
CREATE TABLE media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view media assets" ON media_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products p
      JOIN businesses b ON b.id = p.business_id
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE p.id = media_assets.product_id
      AND om.user_id = auth.uid()
    )
  );

-- ============================================
-- content_projects
-- ============================================
CREATE TABLE content_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft',
  headline TEXT,
  caption TEXT,
  cta TEXT,
  approved_by UUID REFERENCES profiles(id),
  approved_at TIMESTAMPTZ,
  approved_asset_version INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE content_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view content projects" ON content_projects
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE b.id = content_projects.business_id
      AND om.user_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can manage content projects" ON content_projects
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE b.id = content_projects.business_id
      AND om.user_id = auth.uid()
      AND om.role = 'owner'
    )
  );

-- ============================================
-- generated_videos
-- ============================================
CREATE TABLE generated_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_project_id UUID NOT NULL REFERENCES content_projects(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  preview_path TEXT,
  width INTEGER NOT NULL DEFAULT 1080,
  height INTEGER NOT NULL DEFAULT 1920,
  duration_seconds INTEGER,
  file_size_bytes BIGINT,
  status TEXT NOT NULL DEFAULT 'processing',
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE generated_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view generated videos" ON generated_videos
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM content_projects cp
      JOIN businesses b ON b.id = cp.business_id
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE cp.id = generated_videos.content_project_id
      AND om.user_id = auth.uid()
    )
  );

-- ============================================
-- publishing_approvals
-- ============================================
CREATE TABLE publishing_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_project_id UUID NOT NULL REFERENCES content_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  asset_version INTEGER NOT NULL,
  approved_at TIMESTAMPTZ DEFAULT NOW(),
  is_valid BOOLEAN DEFAULT TRUE
);

ALTER TABLE publishing_approvals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view approvals" ON publishing_approvals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM content_projects cp
      JOIN businesses b ON b.id = cp.business_id
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE cp.id = publishing_approvals.content_project_id
      AND om.user_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can manage approvals" ON publishing_approvals
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM businesses b
      JOIN organization_members om ON om.organization_id = b.organization_id
      JOIN content_projects cp ON cp.business_id = b.id
      WHERE cp.id = publishing_approvals.content_project_id
      AND om.user_id = auth.uid()
      AND om.role = 'owner'
    )
  );

-- ============================================
-- publishing_jobs
-- ============================================
CREATE TABLE publishing_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_project_id UUID NOT NULL REFERENCES content_projects(id) ON DELETE CASCADE,
  idempotency_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE publishing_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view publishing jobs" ON publishing_jobs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM content_projects cp
      JOIN businesses b ON b.id = cp.business_id
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE cp.id = publishing_jobs.content_project_id
      AND om.user_id = auth.uid()
    )
  );

-- ============================================
-- publishing_results
-- ============================================
CREATE TABLE publishing_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publishing_job_id UUID NOT NULL REFERENCES publishing_jobs(id) ON DELETE CASCADE,
  instagram_post_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
  error_message TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE publishing_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business members can view publishing results" ON publishing_results
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM publishing_jobs pj
      JOIN content_projects cp ON cp.id = pj.content_project_id
      JOIN businesses b ON b.id = cp.business_id
      JOIN organization_members om ON om.organization_id = b.organization_id
      WHERE pj.id = publishing_results.publishing_job_id
      AND om.user_id = auth.uid()
    )
  );

-- ============================================
-- usage_records
-- ============================================
CREATE TABLE usage_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('ai_text', 'video_processing', 'storage', 'bandwidth', 'publishing')),
  quantity INTEGER NOT NULL DEFAULT 1,
  estimated_cost_cents INTEGER,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE usage_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Org members can view usage records" ON usage_records
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_members.organization_id = usage_records.organization_id
      AND organization_members.user_id = auth.uid()
    )
  );

-- ============================================
-- Indexes
-- ============================================
CREATE INDEX idx_businesses_organization_id ON businesses(organization_id);
CREATE INDEX idx_products_business_id ON products(business_id);
CREATE INDEX idx_content_projects_business_id ON content_projects(business_id);
CREATE INDEX idx_content_projects_status ON content_projects(status);
CREATE INDEX idx_generated_videos_content_project_id ON generated_videos(content_project_id);
CREATE INDEX idx_publishing_jobs_content_project_id ON publishing_jobs(content_project_id);
CREATE INDEX idx_social_accounts_business_id ON social_accounts(business_id);
CREATE INDEX idx_media_assets_product_id ON media_assets(product_id);

-- ============================================
-- Updated at triggers
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_content_projects_updated_at BEFORE UPDATE ON content_projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();