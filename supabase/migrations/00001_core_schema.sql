-- Core schema for CF Design Admin
-- Creates all 7 tables, RLS policies, helper functions, triggers, and indexes

-- ============================================================
-- 1. TABLES
-- ============================================================

-- Users table (linked to auth.users)
CREATE TABLE public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'team_member' CHECK (role IN ('admin', 'team_member')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ============================================================
-- 2. HELPER FUNCTION (needs users table to exist)
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.users WHERE auth_id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- 3. REMAINING TABLES
-- ============================================================

-- Engagements
CREATE TABLE public.engagements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  project_type TEXT,
  stage TEXT NOT NULL DEFAULT 'interest' CHECK (stage IN ('interest', 'consultation', 'design', 'build', 'publication', 'integration')),
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Contacts
CREATE TABLE public.contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Engagement Notes
CREATE TABLE public.engagement_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Engagement Images
CREATE TABLE public.engagement_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  storage_path TEXT NOT NULL,
  filename TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  uploaded_by UUID REFERENCES public.users(id) NOT NULL,
  taken_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Transactions (financial columns use NUMERIC(12,2))
CREATE TABLE public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('invoice', 'material', 'labor', 'subcontractor')),
  transaction_date DATE NOT NULL,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Case Studies (content stored as versioned JSONB)
CREATE TABLE public.case_studies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  content JSONB NOT NULL DEFAULT '{"version": 1, "blocks": []}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ============================================================
-- 4. ENABLE RLS ON ALL TABLES
-- ============================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagement_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagement_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_studies ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 5. RLS POLICIES
-- ============================================================

-- Users: all authenticated can read, only self can update
CREATE POLICY "Users can view all users"
  ON public.users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  TO authenticated
  USING (auth_id = auth.uid());

-- Engagements: all authenticated can CRUD
CREATE POLICY "Authenticated users can view engagements"
  ON public.engagements FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create engagements"
  ON public.engagements FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update engagements"
  ON public.engagements FOR UPDATE
  TO authenticated
  USING (true);

-- Contacts: all authenticated can CRUD
CREATE POLICY "Authenticated users can view contacts"
  ON public.contacts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create contacts"
  ON public.contacts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update contacts"
  ON public.contacts FOR UPDATE
  TO authenticated
  USING (true);

-- Engagement Notes: all authenticated can read and create
CREATE POLICY "Authenticated users can view notes"
  ON public.engagement_notes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create notes"
  ON public.engagement_notes FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Engagement Images: all authenticated can read and create
CREATE POLICY "Authenticated users can view images"
  ON public.engagement_images FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can upload images"
  ON public.engagement_images FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Transactions: admin can do everything, all authenticated can view
CREATE POLICY "Authenticated users can view transactions"
  ON public.transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can create transactions"
  ON public.transactions FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.get_user_role()) = 'admin');

CREATE POLICY "Admin can update transactions"
  ON public.transactions FOR UPDATE
  TO authenticated
  USING ((SELECT public.get_user_role()) = 'admin');

CREATE POLICY "Admin can delete transactions"
  ON public.transactions FOR DELETE
  TO authenticated
  USING ((SELECT public.get_user_role()) = 'admin');

-- Case Studies: all authenticated can read, public can read published, admin can write
CREATE POLICY "Authenticated users can view case studies"
  ON public.case_studies FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Public can view published case studies"
  ON public.case_studies FOR SELECT
  TO anon
  USING (status = 'published');

CREATE POLICY "Admin can create case studies"
  ON public.case_studies FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.get_user_role()) = 'admin');

CREATE POLICY "Admin can update case studies"
  ON public.case_studies FOR UPDATE
  TO authenticated
  USING ((SELECT public.get_user_role()) = 'admin');

CREATE POLICY "Admin can delete case studies"
  ON public.case_studies FOR DELETE
  TO authenticated
  USING ((SELECT public.get_user_role()) = 'admin');

-- ============================================================
-- 6. AUTO-CREATE USER PROFILE TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (auth_id, email, role)
  VALUES (NEW.id, NEW.email, 'team_member');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 7. INDEXES
-- ============================================================

CREATE INDEX idx_users_auth_id ON public.users(auth_id);
CREATE INDEX idx_engagements_stage ON public.engagements(stage);
CREATE INDEX idx_engagements_created_by ON public.engagements(created_by);
CREATE INDEX idx_engagement_notes_engagement_id ON public.engagement_notes(engagement_id);
CREATE INDEX idx_engagement_images_engagement_id ON public.engagement_images(engagement_id);
CREATE INDEX idx_transactions_engagement_id ON public.transactions(engagement_id);
CREATE INDEX idx_case_studies_engagement_id ON public.case_studies(engagement_id);
CREATE INDEX idx_case_studies_status ON public.case_studies(status);

-- ============================================================
-- 8. UPDATED_AT TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_engagements_updated_at
  BEFORE UPDATE ON public.engagements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_case_studies_updated_at
  BEFORE UPDATE ON public.case_studies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
