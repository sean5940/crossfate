-- 여럿이 이어 치는 제야의 종이다. 누가 쳤는지는 적지 않는다. 이름·IP·쿠키 값 칸이 없다.
create table bells (
  id text primary key,
  goal integer not null check (goal > 0),
  strikes integer not null default 0 check (strikes >= 0 and strikes <= goal),
  created_at text not null,
  last_struck_at text,
  completed_at text
);
-- 새 종을 만들 때마다 보관 기간이 지난 종을 지운다. 그때 표 전체를 훑지 않게 한다.
create index bells_created_idx on bells (created_at);
