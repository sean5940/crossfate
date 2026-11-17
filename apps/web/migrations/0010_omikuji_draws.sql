create table omikuji_draws (
  draw_id text primary key,
  request_key text not null,
  draw_token text not null,
  kst_day text not null,
  draw_index integer not null check (draw_index between 1 and 3),
  grade text not null check (grade in ('daeun', 'jungun', 'soun', 'botong', 'sohyung', 'junghyung', 'daehyung')),
  verse_no integer not null check (verse_no >= 0),
  issued_at text not null,
  unique (draw_token, request_key),
  unique (draw_token, kst_day, draw_index)
);
create index omikuji_draws_issued_idx on omikuji_draws (issued_at);
