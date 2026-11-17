create table ad_unlock_requests (
  request_id text primary key,
  browser_token text not null,
  product text not null check (product in ('luck-deep', 'match-deep')),
  subject_id text not null,
  locale text not null check (locale in ('ko', 'en')),
  created_at text not null,
  granted_at text,
  grant_id text unique,
  transaction_id text unique
);
create index ad_unlock_requests_created_idx on ad_unlock_requests (created_at);
create table ad_unlocks (
  browser_token text not null,
  product text not null check (product in ('luck-deep', 'match-deep')),
  subject_id text not null,
  unlocked_at text not null,
  expires_at text not null,
  primary key (browser_token, product, subject_id)
);
create index ad_unlocks_expires_idx on ad_unlocks (expires_at);
create table ad_reward_counts (
  kst_day text not null,
  product text not null check (product in ('luck-deep', 'match-deep')),
  locale text not null check (locale in ('ko', 'en')),
  reward_count integer not null check (reward_count >= 0),
  primary key (kst_day, product, locale)
);
