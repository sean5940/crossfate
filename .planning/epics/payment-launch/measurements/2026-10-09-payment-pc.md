# TASK-3 V4 — PC 테스트 결제 확인 (2026-10-09)

## 환경

- 서버: 개발 서버 `https://crossfate-dev.green5940.workers.dev` (Worker `crossfate-dev`, D1 `crossfate-dev-db`). 로컬 workerd 프리뷰가 아니라 Cloudflare 위의 workerd 다. 운영과 routes·D1 이 분리돼 있다.
- 결제: 포트원 V2, KG이니시스 테스트 채널(상점 아이디 `INIpayTest`), `PORTONE_CHANNEL_TYPE=TEST`.
- 배포 커밋: `cca7276` (결제 구획 강조·고정 바·결제자 닉네임 미리 채움까지).
- 결제한 사람: 사용자(PC 브라우저). 테스트 카드 결제는 실제 출금되고 이니시스가 당일 23:00~23:50 에 자동 취소한다.

## 절차

1. 결과를 만들고 상세 리포트(`luck-deep`) 결제 구획에서 결제자 이름·휴대폰·이메일을 넣고 확인 칸을 체크한 뒤 결제했다.
2. 결과에서 궁합을 만들고 궁합 풀이(`match-deep`)도 같은 방법으로 결제했다.
3. 결제 뒤 화면과 개발 D1 의 `purchases` 행을 확인했다.

## 결과

- 화면: 결제창(이니시스 PC 결제창)에서 결제를 마치자 같은 화면에서 리포트가 열렸고 맨 위에 계약 내용(상호·상품·1,000원·결제 시각·거래번호·청약철회·문의)이 보였다(사용자 확인).
- 개발 D1 `purchases` (2026-10-09 조회, `wrangler d1 execute crossfate-dev-db --env dev --remote`):

| product_id | settled | amount | payment_id(앞 8자) | paid_at | refunded_at |
|---|---|---|---|---|---|
| luck-deep | 1 | 1000 | ecd7b874 | 2026-10-09T06:05:03.749Z | null |
| match-deep | 1 | 1000 | c98306f4 | 2026-10-09T05:59:07.830Z | null |

## 판정

- V4 충족: 테스트 카드로 결제하면 리포트가 열리고 계약 내용이 보이며 구매 기록이 `settled = 1`, 금액 1000, 결제 아이디를 담는다.
- task 문구는 "workerd 프리뷰"이고 이번 확인은 Cloudflare 위 개발 서버(workerd)에서 했다. 같은 런타임에 실제 웹훅 수신 경로까지 열려 있어 더 넓은 확인이다.
- V5(모바일 390×844 결제창 복귀)는 이 기록에 들어가지 않는다. 별도 기록으로 남긴다.
