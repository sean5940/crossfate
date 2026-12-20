-- 오미쿠지 쪽지 발급 표 (ADR-0069 6절). 옛 원통 뽑기 표 omikuji_draws 는 그대로 둔다.
-- 생년월일·IP·센서 값 칸은 두지 않는다. item_lines 는 항목 여덟 개의 문구 번호 JSON 배열이다.
create table omikuji_slips (
  draw_id text primary key,
  request_key text not null,
  draw_token text not null,
  kst_day text not null,
  draw_index integer not null check (draw_index between 1 and 3),
  grade text not null check (grade in ('daikichi','kichi','chukichi','shokichi','hankichi','suekichi','sueshokichi','shokyo','kyo','daikyo')),
  stick_no integer not null check (stick_no between 1 and 100),
  poem_no integer not null check (poem_no >= 1),
  art_no integer not null check (art_no >= 1),
  item_lines text not null check (json_valid(item_lines) and json_array_length(item_lines) = 8),
  issued_at text not null,
  unique (draw_token, request_key),
  unique (draw_token, kst_day, draw_index)
);
create index omikuji_slips_token_day on omikuji_slips (draw_token, kst_day);
