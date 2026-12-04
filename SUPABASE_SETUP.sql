-- =====================================================================
-- SAMAXON DIGITAL SOLUTIONS — SUPABASE PRODUCTION DATABASE & RLS SETUP
-- =====================================================================
-- SECURITY ARCHITECTURE SUMMARY:
-- 1. Public Lead & Form Tables (`client_inquiries`, `audit_leads`, `job_applications`):
--    - Anonymous (`anon`) visitors can ONLY INSERT new submissions.
--    - SELECT, UPDATE, and DELETE are strictly restricted to `authenticated` admin sessions.
-- 2. Public CMS Catalog Tables (`samaxon_portfolio_projects`, `samaxon_services`,
--    `samaxon_testimonials`, `samaxon_blogs`, `site_settings`):
--    - Anonymous (`anon`) visitors have read-only (`SELECT`) access.
--    - All mutations (`INSERT`, `UPDATE`, `DELETE`) require an `authenticated` admin session.
-- 3. Telemetry & Audit Tables (`crawler_logs`, `site_events`, `webhook_logs`):
--    - Anonymous (`anon`) visitors can only `INSERT` telemetry events.
--    - Reading (`SELECT`) logs is restricted to `authenticated` admin sessions.
-- =====================================================================

-- 1. TEAM MEMBERS TABLE (Admin Users Authentication Profile Mapping)
CREATE TABLE IF NOT EXISTS team_members (
    id TEXT PRIMARY KEY, -- Matches Supabase Auth User ID (UUID)
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('super_admin', 'admin', 'sales_manager', 'career_manager', 'content_editor', 'viewer')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ,
    created_by TEXT
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public select on team_members for login lookup" ON team_members;
DROP POLICY IF EXISTS "Allow authenticated select on team_members" ON team_members;
CREATE POLICY "Allow authenticated select on team_members"
ON team_members FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Allow authenticated full write on team_members" ON team_members;
CREATE POLICY "Allow authenticated full write on team_members"
ON team_members FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 2. CLIENT INQUIRIES TABLE (Contact & Service Request Leads)
CREATE TABLE IF NOT EXISTS client_inquiries (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    business_name TEXT,
    phone TEXT,
    whatsapp TEXT,
    email TEXT,
    service_required TEXT,
    city TEXT,
    message TEXT,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'negotiating', 'won', 'lost')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    notes TEXT,
    assigned_to TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    desired_timeline TEXT,
    budget_range TEXT,
    complexity TEXT,
    selected_addons TEXT[],
    estimated_min_price INTEGER,
    estimated_max_price INTEGER,
    user_budget_preference TEXT
);

ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS desired_timeline TEXT;
ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS budget_range TEXT;
ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS complexity TEXT;
ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS selected_addons TEXT[];
ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS estimated_min_price INTEGER;
ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS estimated_max_price INTEGER;
ALTER TABLE client_inquiries ADD COLUMN IF NOT EXISTS user_budget_preference TEXT;

ALTER TABLE client_inquiries ENABLE ROW LEVEL SECURITY;

-- Public visitors may ONLY insert new inquiries
DROP POLICY IF EXISTS "Allow public inserts on client_inquiries" ON client_inquiries;
CREATE POLICY "Allow public inserts on client_inquiries"
ON client_inquiries FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only authenticated admin users can read or modify inquiries
DROP POLICY IF EXISTS "Allow select on client_inquiries" ON client_inquiries;
DROP POLICY IF EXISTS "Allow authenticated select on client_inquiries" ON client_inquiries;
CREATE POLICY "Allow authenticated select on client_inquiries"
ON client_inquiries FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow admin full write on client_inquiries" ON client_inquiries;
CREATE POLICY "Allow admin full write on client_inquiries"
ON client_inquiries FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 2B. AUDIT LEADS TABLE (6-Pillar Diagnostic & Remediation Tickets)
CREATE TABLE IF NOT EXISTS audit_leads (
    id TEXT PRIMARY KEY,
    ticket_number TEXT,
    client_name TEXT NOT NULL,
    business_name TEXT,
    email TEXT,
    phone TEXT,
    website_url TEXT NOT NULL,
    overall_score INTEGER DEFAULT 0,
    security_score INTEGER DEFAULT 0,
    seo_score INTEGER DEFAULT 0,
    code_score INTEGER DEFAULT 0,
    performance_score INTEGER DEFAULT 0,
    critical_issues_count INTEGER DEFAULT 0,
    warning_issues_count INTEGER DEFAULT 0,
    top_issues JSONB DEFAULT '[]'::jsonb,
    missing_keywords JSONB DEFAULT '[]'::jsonb,
    animation_issues JSONB DEFAULT '[]'::jsonb,
    internal_pages JSONB DEFAULT '[]'::jsonb,
    client_notes TEXT,
    priority TEXT DEFAULT 'standard',
    status TEXT DEFAULT 'new',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE audit_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public inserts on audit_leads" ON audit_leads;
CREATE POLICY "Allow public inserts on audit_leads"
ON audit_leads FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated manage on audit_leads" ON audit_leads;
CREATE POLICY "Allow authenticated manage on audit_leads"
ON audit_leads FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 3. JOB APPLICATIONS TABLE (Careers Hub Applications)
CREATE TABLE IF NOT EXISTS job_applications (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    gender TEXT,
    age INTEGER,
    city TEXT,
    phone TEXT,
    whatsapp TEXT,
    email TEXT,
    education TEXT,
    experience TEXT,
    languages TEXT,
    position TEXT,
    expected_salary TEXT,
    why_hire TEXT,
    voice_sample_link TEXT,
    resume_url TEXT,
    status TEXT DEFAULT 'New',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public inserts on job_applications" ON job_applications;
CREATE POLICY "Allow public inserts on job_applications"
ON job_applications FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select on job_applications" ON job_applications;
DROP POLICY IF EXISTS "Allow authenticated select on job_applications" ON job_applications;
CREATE POLICY "Allow authenticated select on job_applications"
ON job_applications FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Allow admin full write on job_applications" ON job_applications;
CREATE POLICY "Allow admin full write on job_applications"
ON job_applications FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 4. PORTFOLIO PROJECTS TABLE (Public Read, Admin Write)
CREATE TABLE IF NOT EXISTS samaxon_portfolio_projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT,
    category TEXT CHECK (category IN ('websites', 'apps', 'brand-identity', 'graphics', 'automations', 'bots', 'admin-ready')),
    problem TEXT,
    solution TEXT,
    result TEXT,
    "visualTag" TEXT,
    "accentColor" TEXT,
    "thumbnailUrl" TEXT
);

ALTER TABLE samaxon_portfolio_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on projects" ON samaxon_portfolio_projects;
CREATE POLICY "Allow public read on projects"
ON samaxon_portfolio_projects FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow admin full access on projects" ON samaxon_portfolio_projects;
CREATE POLICY "Allow admin full access on projects"
ON samaxon_portfolio_projects FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 5. SERVICES TABLE (Public Read, Admin Write)
CREATE TABLE IF NOT EXISTS samaxon_services (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    headline TEXT NOT NULL,
    category TEXT,
    "painPoint" TEXT,
    "solutionCopy" TEXT,
    deliverables TEXT[],
    "ctaText" TEXT,
    "benefitPoints" TEXT[]
);

ALTER TABLE samaxon_services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on services" ON samaxon_services;
CREATE POLICY "Allow public read on services"
ON samaxon_services FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow admin full access on services" ON samaxon_services;
CREATE POLICY "Allow admin full access on services"
ON samaxon_services FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 6. TESTIMONIALS TABLE (Public Read, Admin Write)
CREATE TABLE IF NOT EXISTS samaxon_testimonials (
    id TEXT PRIMARY KEY,
    quote TEXT NOT NULL,
    author TEXT NOT NULL,
    role TEXT NOT NULL,
    company TEXT NOT NULL,
    "founderNote" BOOLEAN DEFAULT false
);

ALTER TABLE samaxon_testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on testimonials" ON samaxon_testimonials;
CREATE POLICY "Allow public read on testimonials"
ON samaxon_testimonials FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow admin full access on testimonials" ON samaxon_testimonials;
CREATE POLICY "Allow admin full access on testimonials"
ON samaxon_testimonials FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 7. BLOG POSTS TABLE (Public Read, Admin Write)
CREATE TABLE IF NOT EXISTS samaxon_blogs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    excerpt TEXT,
    content TEXT,
    author TEXT,
    "publishedAt" TEXT,
    "readTime" TEXT
);

ALTER TABLE samaxon_blogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on blogs" ON samaxon_blogs;
CREATE POLICY "Allow public read on blogs"
ON samaxon_blogs FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Allow admin full access on blogs" ON samaxon_blogs;
CREATE POLICY "Allow admin full access on blogs"
ON samaxon_blogs FOR ALL
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);


-- 8. CRAWLER LOGS TABLE (Public Insert, Authenticated Read)
CREATE TABLE IF NOT EXISTS crawler_logs (
    id TEXT PRIMARY KEY,
    bot_name TEXT NOT NULL,
    user_agent TEXT,
    page_url TEXT,
    ip_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE crawler_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public inserts on crawler_logs" ON crawler_logs;
CREATE POLICY "Allow public inserts on crawler_logs"
ON crawler_logs FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select on crawler_logs" ON crawler_logs;
CREATE POLICY "Allow select on crawler_logs"
ON crawler_logs FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);


-- 9. SITE EVENTS TABLE (Public Insert, Authenticated Read)
CREATE TABLE IF NOT EXISTS site_events (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    page_url TEXT,
    referrer TEXT,
    user_agent TEXT,
    device_type TEXT,
    browser TEXT,
    country TEXT,
    city TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE site_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public inserts on site_events" ON site_events;
CREATE POLICY "Allow public inserts on site_events"
ON site_events FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select on site_events" ON site_events;
CREATE POLICY "Allow select on site_events"
ON site_events FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);


-- 10. WEBHOOK LOGS TABLE (Public Insert, Authenticated Read)
CREATE TABLE IF NOT EXISTS webhook_logs (
    id TEXT PRIMARY KEY,
    webhook_type TEXT NOT NULL,
    payload JSONB,
    status TEXT,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public inserts on webhook_logs" ON webhook_logs;
CREATE POLICY "Allow public inserts on webhook_logs"
ON webhook_logs FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select on webhook_logs" ON webhook_logs;
CREATE POLICY "Allow select on webhook_logs"
ON webhook_logs FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);
