-- 쪽지가 어느 문구 판으로 발급됐는지 적는다 (ADR-0075 6절). 이미 있는 행은 1판이고 더한 항목 번호가 없다.
-- extra_item_lines 는 2판에서 더한 항목 둘(이사, 구설)의 문구 번호 JSON 배열이다.
alter table omikuji_slips add column copy_edition integer not null default 1
  check (copy_edition in (1, 2));
-- is not null 을 빼면 안 된다. 번호가 null 인 2판 행은 json_valid(null) 때문에 식이 null 이 되고 SQLite CHECK 는 null 을 통과시킨다.
alter table omikuji_slips add column extra_item_lines text
  check ((copy_edition = 1 and extra_item_lines is null)
      or (copy_edition = 2 and extra_item_lines is not null and json_valid(extra_item_lines) and json_array_length(extra_item_lines) = 2));
