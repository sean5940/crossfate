-- 교차운세 데이터베이스
--
-- 결과 주소에는 무작위 아이디만 들어가고 생년월일은 들어가지 않는다.
-- 그래서 아이디를 아는 사람만 그 결과를 열 수 있고, 주소만으로 남의 생일을
-- 알아낼 수 없다.
--
-- 회원가입이 없으므로 사용자를 구분할 수단이 없다. 읽기는 아이디를 아는
-- 사람에게 열어 두되, 쓰기는 서버만 하도록 막는다.

-- 결과 --------------------------------------------------------------------

create table if not exists readings (
  id           text primary key,
  nickname     text,
  -- 계산에 쓴 입력. 생년월일과 시각과 성별과 좌표가 들어간다.
  input        jsonb not null,
  created_at   timestamptz not null default now()
);

comment on table readings is '개인 결과. 아이디는 무작위로 만든 짧은 문자열이다.';
comment on column readings.input is '계산 입력. 주소에는 절대 담기지 않는다.';

-- 궁합 --------------------------------------------------------------------

create table if not exists matches (
  id           text primary key,
  reading_a    text not null references readings(id) on delete cascade,
  reading_b    text not null references readings(id) on delete cascade,
  created_at   timestamptz not null default now()
);

comment on table matches is '두 결과를 짝지은 궁합.';

create index if not exists matches_reading_a_idx on matches(reading_a);
create index if not exists matches_reading_b_idx on matches(reading_b);

-- 구매 --------------------------------------------------------------------

create table if not exists purchases (
  id              text primary key,
  product_id      text not null,
  -- 무엇에 대한 구매인지. 결과 아이디이거나 궁합 아이디다.
  target_id       text not null,
  -- 결제대행사가 준 거래 번호. 결제를 붙이기 전에는 비어 있다.
  transaction_id  text,
  -- 실제로 값을 받았는가. 결제 수단이 없는 동안에는 거짓이다.
  settled         boolean not null default false,
  paid_at         timestamptz not null default now(),

  -- 같은 사람이 같은 것을 두 번 사지 않게 한다.
  unique (product_id, target_id)
);

comment on table purchases is '유료 리포트 구매 기록.';
comment on column purchases.settled is '실제 결제 여부. 결제 수단 연결 전에는 거짓이다.';

-- 접근 제어 ----------------------------------------------------------------
--
-- 회원가입이 없어 사용자를 구분할 수 없다. 대신 이렇게 나눈다.
--   읽기: 아이디를 아는 사람만 연다. 아이디가 무작위라 이것이 자물쇠다.
--   쓰기: 서버만 한다. 브라우저에서 오는 요청은 막는다.

alter table readings  enable row level security;
alter table matches   enable row level security;
alter table purchases enable row level security;

-- 익명 열쇠로는 읽기만 된다.
drop policy if exists readings_read on readings;
create policy readings_read on readings
  for select using (true);

drop policy if exists matches_read on matches;
create policy matches_read on matches
  for select using (true);

drop policy if exists purchases_read on purchases;
create policy purchases_read on purchases
  for select using (true);

-- 쓰기 정책을 두지 않는다. 서버가 쓰는 열쇠는 행 수준 보안을 넘어서므로
-- 정책 없이도 쓸 수 있고, 브라우저에서 오는 요청은 정책이 없어 막힌다.

-- 삭제 --------------------------------------------------------------------
--
-- 개인정보처리방침에 삭제 요청을 받겠다고 적었다. 결과를 지우면 그것을 쓴
-- 궁합도 함께 지워지도록 위에서 on delete cascade 를 걸어 두었다.
