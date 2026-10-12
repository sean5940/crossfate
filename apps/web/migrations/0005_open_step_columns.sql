-- 구매 기록에 본문을 연 시각, 환불 처리를 시작한 시각, 환불 문의를 접수한 시각을 더한다.
-- 세 열 모두 비어 있는 채로 시작하므로 이미 쌓인 기록은 그대로 읽힌다.

-- 구매자가 본문을 처음 연 시각(ISO 문자열). 아직 열지 않았으면 비어 있다.
alter table purchases add column opened_at text;
-- 환불 처리를 시작해 먼저 잡아 둔 시각(ISO 문자열). 처리를 시작하지 않았거나 잡아 둔 것을 풀었으면 비어 있다.
alter table purchases add column refund_claimed_at text;
-- 환불 문의를 접수한 시각(ISO 문자열). 접수하지 않았으면 비어 있다.
alter table purchases add column refund_inquiry_at text;
