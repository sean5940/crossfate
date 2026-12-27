-- 1,000원 소원지다. 결제창을 열 때 한 줄이 생기고 결제가 확인되면 `hung_at` 이 찬다. 산 사람의 이름·연락처·IP 칸은 없다.
-- 구매 기록은 `purchases` 에 따로 있다(`product_id` 는 `bell-wish`, `target_id` 는 여기의 `id`). 글과 열쇠는 그쪽에 넣지 않는다.
create table bell_paid_wishes (
  id text primary key,                 -- 번호. 줄에서 쓴다. 글을 펴지 못한다
  read_key text not null unique,       -- 열쇠. 링크에 쓴다
  payment_id text not null unique,     -- 결제 번호. 소원지 한 장에 하나다
  whom integer not null check (whom between 1 and 9),
  body text check (body is null or length(body) between 1 and 400),
  open_wanted integer not null check (open_wanted in (0, 1)),
  review text check (review in ('wait', 'ok', 'no')),
  review_reason integer check (review_reason between 1 and 20),
  reported_at text,                    -- 줄에서 신고
  link_reported_at text,               -- 링크 화면에서 신고
  report_checked_at text,              -- 확인을 마친 글. 새 신고에도 가리지 않는다
  down_by text check (down_by in ('owner', 'refund', 'operator')),
  down_reason integer check (down_reason between 1 and 20),
  prayed integer not null default 0 check (prayed >= 0),
  created_at text not null,            -- 확인 칸을 누르고 결제를 시작한 시각
  hung_at text
);
create index bell_paid_wishes_line_idx on bell_paid_wishes (prayed, hung_at) where hung_at is not null and down_by is null;
create index bell_paid_wishes_draft_idx on bell_paid_wishes (created_at) where hung_at is null;
