-- 운세 달력: 구매 표를 다시 만들어 기간 키·멤버 칸을 더하고, 상세 스냅숏·그룹·열람·재열람 기록 표를 만든다.
--
-- 표 제약 unique (product_id, target_id) 를 빼고 유일 색인 purchases_period_uq 로 바꾸려고 purchases 를 다시 만든다.
-- 다시 만든 표의 칸은 0001~0005 가 정한 칸을 이름·꼴·기본값·null 허용·기본 키까지 그대로 옮긴 것이다.
--   0001: id, product_id, target_id, transaction_id, settled, paid_at (+ 표 제약 unique (product_id, target_id), 이 이관이 뺀다)
--   0002: amount, payment_id, refunded_at
--   0004: consented_at
--   0005: opened_at, refund_claimed_at, refund_inquiry_at
-- 색인은 0003 의 purchases_payment_id_unique 하나이고 트리거는 0001~0005 에 없다.

pragma defer_foreign_keys = true;

create table purchases_new (
  id              text primary key,
  product_id      text not null,
  target_id       text not null,
  transaction_id  text,
  settled         integer not null default 0,
  paid_at         text not null,
  amount          integer,
  payment_id      text,
  refunded_at     text,
  consented_at    text,
  opened_at       text,
  refund_claimed_at text,
  refund_inquiry_at text,
  period_key      text,
  viewer_result_id text
);

insert into purchases_new (
  id, product_id, target_id, transaction_id, settled, paid_at,
  amount, payment_id, refunded_at, consented_at,
  opened_at, refund_claimed_at, refund_inquiry_at
) select
  id, product_id, target_id, transaction_id, settled, paid_at,
  amount, payment_id, refunded_at, consented_at,
  opened_at, refund_claimed_at, refund_inquiry_at
from purchases;

drop table purchases;

alter table purchases_new rename to purchases;

-- 0003 의 색인을 같은 정의로 다시 만든다.
create unique index if not exists purchases_payment_id_unique
  on purchases(payment_id) where payment_id is not null;

create unique index purchases_period_uq on purchases (product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')) where period_key is null or refunded_at is null;
create index purchases_period_idx on purchases (product_id, target_id, period_key);

create table period_deep_snapshots (purchase_id text primary key, content text not null, created_at text not null);

create table work_groups (id text primary key, creator_result_id text not null, created_at text not null, next_member_no integer not null, create_request_id text unique);
create table work_group_members (group_id text not null, result_id text not null, member_no integer not null, joined_at text not null, join_request_id text unique, primary key (group_id, result_id), unique (group_id, member_no));
create index work_group_members_result_idx on work_group_members (result_id);

create table group_deep_kept_panels (purchase_id text primary key, group_id text not null, group_created_at text not null, viewer_result_id text not null, viewer_member_no integer not null, year integer not null, reason text not null, kept_at text not null);
create index group_deep_kept_panels_viewer_idx on group_deep_kept_panels (viewer_result_id);
create index group_deep_kept_panels_group_idx on group_deep_kept_panels (group_id);

create table group_deep_kept_peers (purchase_id text not null, peer_result_id text not null, peer_member_no integer not null, content text not null, primary key (purchase_id, peer_result_id));
create index group_deep_kept_peers_peer_idx on group_deep_kept_peers (peer_result_id);

create table weekly_views (kind text not null, target_id text not null, week_start text not null, first_viewed_at text not null, primary key (kind, target_id, week_start));
create index weekly_views_week_idx on weekly_views (week_start, kind);

create table revisit_reports (report text not null, target text not null, kind text not null, denominator integer not null, numerator integer not null, rate_percent real, ran_at text not null);
