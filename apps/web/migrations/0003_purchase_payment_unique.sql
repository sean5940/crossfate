-- 같은 결제 아이디가 구매 행 두 개에 붙지 못하게 한다.
-- 결제 아이디가 비어 있는 무료 기간 기록은 여러 줄이어도 걸리지 않는다.
create unique index if not exists purchases_payment_id_unique
  on purchases(payment_id) where payment_id is not null;
