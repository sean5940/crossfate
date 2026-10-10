-- 구매 기록에 청약철회 제한을 확인하고 동의한 시각을 더한다.

-- 서버가 확인 칸을 받은 시각(ISO 문자열). 동의 증거 없이 기록된 행은 비어 있다.
alter table purchases add column consented_at text;
