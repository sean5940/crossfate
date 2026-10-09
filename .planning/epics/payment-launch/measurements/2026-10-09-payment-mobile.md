# TASK-3 V5 — 모바일 결제창 복귀 확인 (2026-10-09)

## 환경

- 서버: 개발 서버 `https://crossfate-dev.green5940.workers.dev` (Worker `crossfate-dev`, D1 `crossfate-dev-db`). 배포 커밋 `cca7276`.
- 결제: 포트원 V2, KG이니시스 테스트 채널(`INIpayTest`), `PORTONE_CHANNEL_TYPE=TEST`.
- 기기: 사용자의 휴대폰 브라우저. 모바일에서 이니시스는 팝업이 아니라 같은 창을 결제 페이지로 옮기는 REDIRECTION 방식이다(로컬 프리뷰 확인 때 `windowType: "REDIRECTION"`, `redirectUrl` 이 `/api/payment/return/{locale}/{productId}/{targetId}`).

## 절차

1. 휴대폰에서 결과를 만들고 궁합을 만든 뒤 궁합 풀이(`match-deep`) 결제 구획에서 결제자 칸을 채워 결제했다.
2. 이니시스 모바일 결제 페이지에서 결제를 마치고 복귀 라우트를 거쳐 궁합 화면으로 돌아왔다.
3. 화면과 개발 D1 의 `purchases` 행을 확인했다.

## 결과

- 화면: 결제 뒤 궁합 화면으로 돌아와 궁합 풀이가 열렸다(사용자 확인).
- 개발 D1 `purchases` (2026-10-09 조회):

| product_id | settled | amount | payment_id(앞 8자) | paid_at | target_id |
|---|---|---|---|---|---|
| match-deep | 1 | 1000 | 7280d3e8 | 2026-10-09T07:45:57.299Z | rA2Wo76d |

## 판정

- V5 충족: 모바일 결제창을 거쳐 돌아오는 경로에서 V4 와 같이 리포트가 열리고 구매 기록이 `settled = 1`, 금액 1000, 결제 아이디를 담는다.
- 확인한 상품은 궁합 풀이다. 같은 기기에서 만든 결과 두 개는 성별을 고르지 않아 상세 리포트(`luck-deep`) 결제 구획이 없었다. 성별이 없으면 열 해 흐름을 계산하지 못해 상품을 팔지 않는 지금 설계 때문이다(`app/[locale]/result/[id]/page.tsx` 의 `luckReport &&`). 이용자에게 이유를 알려 주는 안내가 없어 별도 task 로 다룬다.
