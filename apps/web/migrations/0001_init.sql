-- 교차운세 데이터베이스 (Cloudflare D1 / SQLite)
--
-- 결과 주소에는 무작위 아이디만 들어가고 생년월일은 들어가지 않는다.
-- 그래서 아이디를 아는 사람만 그 결과를 열 수 있고, 주소만으로 남의 생일을
-- 알아낼 수 없다.
--
-- D1 은 Worker 에서만 닿는다. 브라우저가 직접 붙을 길이 없으므로 행 수준
-- 보안 같은 정책이 필요 없다. 서버가 모든 읽기와 쓰기를 중개한다.

-- 결과 --------------------------------------------------------------------

create table if not exists readings (
  id          text primary key,
  nickname    text,
  -- 계산에 쓴 입력(JSON 문자열). 생년월일과 시각과 성별과 좌표가 들어간다.
  -- 주소에는 절대 담기지 않는다.
  input       text not null,
  created_at  text not null
);

-- 궁합 --------------------------------------------------------------------

create table if not exists matches (
  id          text primary key,
  reading_a   text not null references readings(id) on delete cascade,
  reading_b   text not null references readings(id) on delete cascade,
  created_at  text not null
);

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
  -- 실제로 값을 받았는가(0/1). 결제 수단이 없는 동안에는 0 이다.
  settled         integer not null default 0,
  paid_at         text not null,

  -- 같은 사람이 같은 것을 두 번 사지 않게 한다.
  unique (product_id, target_id)
);
