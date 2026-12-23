-- ============================================================================
-- CREATOR PORTFOLIO — SUPABASE SCHEMA + SECURITY (RLS) + STORAGE
-- Paste this whole script into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. Admin Allowlist Table
-- ONLY users listed in public.admin_users can modify content or view inquiries.
-- Even if someone tries to sign up with your public anon key, they get ZERO write access.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function used by all admin-only policies
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

drop policy if exists "Admins can read allowlist" on public.admin_users;
create policy "Admins can read allowlist"
  on public.admin_users for select
  using (auth.uid() = user_id);

-- 2. Site Profile & Live Status (single row, id = 1)
create table if not exists public.site_profile (
  id integer primary key default 1 check (id = 1),
  name text not null default 'Bhavya',
  handle text not null default '@ValkoraGaming',
  tagline text not null default 'FRONTEND DEVELOPER & CREATIVE CODER',
  intro text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  contact_email text not null default '',
  location text not null default '',
  availability_text text not null default 'Open for brand deals & sponsorships',
  brand_pitch text not null default '',
  subscribers_stat text not null default '120K+',
  views_stat text not null default '18M+',
  reels_stat text not null default '340+',
  collab_stat text not null default '25+',
  is_live boolean not null default false,
  live_title text not null default 'LIVE: Gaming Stream & Viewer Customs!',
  live_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_profile enable row level security;

drop policy if exists "Public can read site_profile" on public.site_profile;
create policy "Public can read site_profile"
  on public.site_profile for select
  using (true);

drop policy if exists "Admin can insert site_profile" on public.site_profile;
create policy "Admin can insert site_profile"
  on public.site_profile for insert
  with check (public.is_admin());

drop policy if exists "Admin can update site_profile" on public.site_profile;
create policy "Admin can update site_profile"
  on public.site_profile for update
  using (public.is_admin())
  with check (public.is_admin());

-- 3. YouTube Videos
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  youtube_id text not null,
  thumbnail_url text not null default '',
  category text not null default 'Gameplay',
  description text not null default '',
  views_label text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.videos enable row level security;

drop policy if exists "Public can read videos" on public.videos;
create policy "Public can read videos"
  on public.videos for select
  using (true);

drop policy if exists "Admin can insert videos" on public.videos;
create policy "Admin can insert videos"
  on public.videos for insert
  with check (public.is_admin());

drop policy if exists "Admin can update videos" on public.videos;
create policy "Admin can update videos"
  on public.videos for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete videos" on public.videos;
create policy "Admin can delete videos"
  on public.videos for delete
  using (public.is_admin());

-- 4. Instagram Reels
create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  thumbnail_url text not null default '',
  views_label text not null default '',
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.reels enable row level security;

drop policy if exists "Public can read reels" on public.reels;
create policy "Public can read reels"
  on public.reels for select
  using (true);

drop policy if exists "Admin can insert reels" on public.reels;
create policy "Admin can insert reels"
  on public.reels for insert
  with check (public.is_admin());

drop policy if exists "Admin can update reels" on public.reels;
create policy "Admin can update reels"
  on public.reels for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete reels" on public.reels;
create policy "Admin can delete reels"
  on public.reels for delete
  using (public.is_admin());

-- 5. Social Channels
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  handle text not null,
  url text not null,
  followers text not null default '',
  accent text not null default 'purple' check (accent in ('purple','cyan','red','pink','blue','green')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.channels enable row level security;

drop policy if exists "Public can read channels" on public.channels;
create policy "Public can read channels"
  on public.channels for select
  using (true);

drop policy if exists "Admin can insert channels" on public.channels;
create policy "Admin can insert channels"
  on public.channels for insert
  with check (public.is_admin());

drop policy if exists "Admin can update channels" on public.channels;
create policy "Admin can update channels"
  on public.channels for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin can delete channels" on public.channels;
create policy "Admin can delete channels"
  on public.channels for delete
  using (public.is_admin());

-- 6. Brand Deal Contact Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text not null default '',
  budget text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

-- Anyone can send a brand-deal inquiry, but ONLY admin can read/delete them!
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  with check (true);

drop policy if exists "Admin can read inquiries" on public.inquiries;
create policy "Admin can read inquiries"
  on public.inquiries for select
  using (public.is_admin());

drop policy if exists "Admin can delete inquiries" on public.inquiries;
create policy "Admin can delete inquiries"
  on public.inquiries for delete
  using (public.is_admin());

-- 7. Seed Initial Profile Row (safe to run multiple times)
insert into public.site_profile (
  id, name, handle, tagline, intro, bio, contact_email, location,
  availability_text, brand_pitch, subscribers_stat, views_stat,
  reels_stat, collab_stat, is_live, live_title, live_url
) values (
  1,
  'Bhavya',
  '@ValkoraGaming',
  'FRONTEND DEVELOPER & CREATIVE CODER',
  'Building Digital Experiences Beyond Imagination — and dropping high-energy YouTube gameplay & viral Instagram Reels under ValkoraGaming.',
  E'I''m Bhavya, the creator and developer behind ValkoraGaming. By day I engineer fast, cinematic web and mobile apps with React.js, Next.js, React Native, and TypeScript. By night I produce high-retention YouTube videos, intense clutch montages, and scroll-stopping Instagram Reels.\n\nMy goal is simple: merge open-world game aesthetics, crisp motion engineering, and unapologetic gamer energy into digital worlds people remember.',
  'deals@valkoragaming.com',
  'India · Worldwide Collabs',
  'Open for brand deals & freelance missions',
  'Custom YouTube integrations, viral Reels bundles, live stream takeovers, and cinematic web/app development built for gaming brands and ambitious founders.',
  '120K+',
  '18M+',
  '340+',
  '25+',
  false,
  'LIVE: ValkoraGaming Ranked Grind & Viewer Customs!',
  ''
) on conflict (id) do nothing;

-- 8. Storage Bucket for Profile Photo & Reel Thumbnails
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Admin can upload media" on storage.objects;
create policy "Admin can upload media"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin can update media" on storage.objects;
create policy "Admin can update media"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admin can delete media" on storage.objects;
create policy "Admin can delete media"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());

-- 9. Enable Realtime on site_profile so the LIVE NOW banner updates instantly!
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'site_profile'
  ) then
    alter publication supabase_realtime add table public.site_profile;
  end if;
end $$;

-- ============================================================================
-- FINAL STEP (after creating your user in Authentication -> Users):
-- Replace YOUR-USER-EMAIL@example.com with your friend's admin email and run:
--
--   insert into public.admin_users (user_id)
--   select id from auth.users where email = 'YOUR-USER-EMAIL@example.com'
--   on conflict do nothing;
--
-- Also go to Authentication -> Sign In / Providers -> turn OFF "Allow new users to sign up".
-- ============================================================================
