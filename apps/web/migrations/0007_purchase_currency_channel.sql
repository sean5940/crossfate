-- 구매 기록에 통화, 결제 채널, 결제 미확인 사유, 마지막 결제 확인 시도 시각을 더한다.
-- 이미 쌓인 기록은 모두 국내 원화 결제이므로 통화와 채널 칸은 기본값으로 채워진다.

-- 결제 통화(ISO 4217 코드). 금액(amount)은 이 통화의 최소 단위 정수다. 옛 기록은 'KRW' 로 읽힌다.
alter table purchases add column currency text not null default 'KRW';
-- 결제 채널. 'domestic'(포트원 국내 결제) 또는 'eximbay'(해외 결제). 옛 기록은 'domestic' 으로 읽힌다.
alter table purchases add column pay_channel text not null default 'domestic';
-- 결제 확인에 실패한 이유. 실패한 적이 없거나 나중에 결제가 확인됐으면 비어 있다.
alter table purchases add column settle_failure text;
-- 마지막으로 결제 확인을 시도한 시각(ISO 문자열). 시도한 적이 없으면 비어 있다.
alter table purchases add column settle_checked_at text;
