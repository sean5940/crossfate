-- 운영에 적용하지 않은 표다. 승인이 나면 migrations 로 옮긴다(번호는 그때 main 의 다음 번호를 쓴다).
-- 모두의 소원줄이다. 미리 써 둔 소원의 번호와 장수만 남는다. 누가 걸었는지 알 수 있는 칸(이름·IP·쿠키 값)이 없다.
-- 철(`2027`)마다 한 줄이다. `recent` 는 최근에 걸린 차례로, 글자 하나(a~l)가 소원 번호 하나(1~12)다.
create table bell_wish_lines (
  season text primary key,
  hung integer not null check (hung >= 0),
  recent text not null check (length(recent) <= 66)
);
create table bell_wish_counts (
  season text not null,
  wish integer not null check (wish between 1 and 12),
  hung integer not null check (hung >= 0),
  primary key (season, wish)
);
-- 걸린 때는 한국 시각의 시간 단위(`2026-12-31T23`)까지만 남긴다. 한 시간 상한을 세고, 갑자기 불어난 시간대를 나중에 덜어 낼 때 쓴다.
create table bell_wish_hours (
  season text not null,
  hour text not null check (length(hour) = 13),
  wish integer not null check (wish between 1 and 12),
  hung integer not null check (hung >= 0),
  primary key (season, hour, wish)
);
