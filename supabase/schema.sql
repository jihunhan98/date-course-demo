-- ============================================================
-- 우리의 데이트 로그 (DateLog) · Supabase PostgreSQL Schema
-- Supabase Dashboard > SQL Editor에 붙여넣고 Run 클릭!
-- ============================================================

-- 1. 데이트 일정 / 이력 (플래너 + 완료 기록)
create table if not exists public.dates (
  id text primary key,
  couple_code text not null default 'default',
  date_str date not null,
  title text not null,
  status text not null default 'planned' check (status in ('planned', 'completed')),
  review text default '',
  rating smallint default 5,
  stops jsonb not null default '[]'::jsonb,
  route_legs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_dates_couple_date
  on public.dates (couple_code, date_str desc);

-- 2. 스팟별 사진 / 짧은 동영상 메타데이터 (파일 원본은 Storage 버킷 저장)
create table if not exists public.date_media (
  id text primary key,
  couple_code text not null default 'default',
  date_id text not null references public.dates(id) on delete cascade,
  stop_id text not null,
  media_type text not null check (media_type in ('image', 'video')),
  storage_path text not null,
  public_url text not null,
  caption text default '',
  size_bytes bigint default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_date_media_date
  on public.date_media (couple_code, date_id, stop_id);

-- 3. updated_at 자동 갱신 트리거
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_dates_updated_at on public.dates;
create trigger trg_dates_updated_at
  before update on public.dates
  for each row execute function public.set_updated_at();

-- 4. Row Level Security (커플 전용 시크릿 코드 헤더 기반 보호)
-- 앱 설정에 입력한 '커플 비밀코드'가 일치하는 요청만 읽기/쓰기 허용
alter table public.dates enable row level security;
alter table public.date_media enable row level security;

drop policy if exists "couple_code_dates_all" on public.dates;
create policy "couple_code_dates_all"
  on public.dates
  for all
  using (
    couple_code = coalesce(
      current_setting('request.headers', true)::json->>'x-couple-code',
      'default'
    )
  )
  with check (
    couple_code = coalesce(
      current_setting('request.headers', true)::json->>'x-couple-code',
      'default'
    )
  );

drop policy if exists "couple_code_media_all" on public.date_media;
create policy "couple_code_media_all"
  on public.date_media
  for all
  using (
    couple_code = coalesce(
      current_setting('request.headers', true)::json->>'x-couple-code',
      'default'
    )
  )
  with check (
    couple_code = coalesce(
      current_setting('request.headers', true)::json->>'x-couple-code',
      'default'
    )
  );

-- 5. 사진/동영상 저장용 Storage 버킷 생성
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'date-media',
  'date-media',
  true,
  52428800, -- 파일당 최대 50MB
  array['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do nothing;

drop policy if exists "date_media_public_read" on storage.objects;
create policy "date_media_public_read"
  on storage.objects for select
  using (bucket_id = 'date-media');

drop policy if exists "date_media_upload" on storage.objects;
create policy "date_media_upload"
  on storage.objects for insert
  with check (bucket_id = 'date-media');

drop policy if exists "date_media_delete" on storage.objects;
create policy "date_media_delete"
  on storage.objects for delete
  using (bucket_id = 'date-media');
