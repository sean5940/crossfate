-- 구매 기록에 결제 정보를 더한다. 무료 기간에 남은 기록은 세 열이 모두 비어 있다.

-- 결제 금액(원). 무료 기간 기록은 비어 있다.
alter table purchases add column amount integer;
-- 결제 대행사가 준 결제 아이디. 무료 기간 기록은 비어 있다.
alter table purchases add column payment_id text;
-- 환불한 시각(ISO 문자열). 환불하지 않았으면 비어 있다.
alter table purchases add column refunded_at text;
