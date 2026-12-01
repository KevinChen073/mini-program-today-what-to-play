begin;

create table if not exists public.party_releases (
  bank text not null check (bank in ('question', 'game', 'garden', 'poetry')),
  release_version integer not null check (release_version > 0),
  payload jsonb not null check (jsonb_typeof(payload) = 'array'),
  published_at timestamptz not null default now(),
  primary key (bank, release_version)
);

create table if not exists public.party_item_versions (
  bank text not null check (bank in ('question', 'game', 'garden', 'poetry')),
  item_id text not null,
  item_revision text not null check (item_revision ~ '^[0-9a-f]{64}$'),
  primary key (bank, item_id, item_revision)
);

create table if not exists public.party_feedback (
  bank text not null,
  item_id text not null,
  item_revision text not null,
  voter_key text not null check (voter_key ~ '^[0-9a-f]{64}$'),
  vote smallint not null check (vote in (-1, 1)),
  updated_at timestamptz not null default now(),
  primary key (bank, item_id, item_revision, voter_key),
  foreign key (bank, item_id, item_revision)
    references public.party_item_versions (bank, item_id, item_revision)
);
create index if not exists party_feedback_voter_idx on public.party_feedback (voter_key);

alter table public.party_releases enable row level security;
alter table public.party_item_versions enable row level security;
alter table public.party_feedback enable row level security;
revoke all on public.party_releases, public.party_item_versions, public.party_feedback
  from public, anon, authenticated;
grant select on public.party_releases, public.party_item_versions to service_role;
grant select, insert, update, delete on public.party_feedback to service_role;

commit;
