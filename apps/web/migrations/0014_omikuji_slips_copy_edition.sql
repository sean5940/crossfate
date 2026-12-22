-- 쪽지가 어느 문구 판으로 발급됐는지 적는다 (ADR-0075 6절). 이미 있는 행은 1판이고 더한 항목 번호가 없다.
-- extra_item_lines 는 2판에서 더한 항목 둘(이사, 구설)의 문구 번호 JSON 배열이다.
alter table omikuji_slips add column copy_edition integer not null default 1
  check (copy_edition in (1, 2));
alter table omikuji_slips add column extra_item_lines text
  check ((copy_edition = 1 and extra_item_lines is null)
      or (copy_edition = 2 and json_valid(extra_item_lines) and json_array_length(extra_item_lines) = 2));
