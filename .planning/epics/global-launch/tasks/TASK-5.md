<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-5
deps: [TASK-0m, TASK-2, TASK-3, TASK-4]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-018, NFR-global-launch-02]
tested-by: [TC-global-launch-030, TC-global-launch-031]
decided-by: [ADR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-5-544291fd7074
---

# TASK-5: 환불 스크립트가 엑심베이 달러 구매를 국내와 같은 판정으로 보고 구매 기록의 통화·금액 그대로 취소를 요청하며 채널별 결제 확인 건수 스크립트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0013 2절 「환불(ADR-0002 확장)」 1~3·「세기」의 운영 스크립트와 6절 `payment-canceller.ts`·`decide-refund.ts`·`run-refund.ts`·`count-purchases-by-channel` 진입점(원문 `context/TASK-0a.md` 3절). REQ-global-launch-018, NFR-global-launch-02 의 셈 도구.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 열지 않았고 기간 안인 엑심베이 구매를 환불하면 USD 199 전액 취소가 한 번 요청되고 출력이 `환불: 전액 US$1.99 취소 요청함` 이다. 연 구매·기간 지난 구매는 국내와 같은 거절이다. 운영자가 `count-purchases-by-channel --channel eximbay` 로 90일 지표 건수를 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/refund/decide-refund.ts`: `refund` 갈래에 `currency`(구매 기록 값). 판정 순서·기간·문의 접수 시각은 바꾸지 않는다.
  - `apps/web/server/refund/payment-canceller.ts`: `cancel` 입력 `currency`, 포트원 어댑터가 `PaymentLookup` 으로 읽은 결제 통화가 다르면 보내지 않고 `{ ok: false }`. 원화 바꾸기 계산이 없다.
  - `apps/web/server/refund/run-refund.ts`: `RefundRunResult` 의 `refunded` 갈래 `currency`, `formatRefundAmount`, 환불 줄과 끝 JSON 의 `currency`.
  - 운영 스크립트 `count-purchases-by-channel`: 환불 스크립트 진입점과 같은 디렉터리(TASK-0a 대응표, open-to-unlock 이 쓴 `scripts/ops/refund*.mjs` 자리로 보인다). `--channel <domestic|eximbay>`, 출력 줄 넷과 행마다 `<id> <currency> <amountMajor>`, 끝 JSON 한 줄. `countConfirmedByChannel`(TASK-2)을 부른다.
- 명시적 제외 (non-goals): 결제 미확인 구매 환불(콘솔 몫), 테스트 결제 빼기·콘솔 대조(사람, NFR-global-launch-02 `verification: manual`), 90일 체크리스트 행(TASK-11).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 환불 TC 와 `apps/web/server/refund/__tests__/*` 의 KRW 기대값(`환불: 전액 <금액>원 취소 요청함`), 실행 시각 첫 줄, 종료 코드.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`currency`·`countConfirmedByChannel`), TASK-3(`channel.ts` `formatMajorAmount`), TASK-4(포트원 어댑터의 통화 확인이 `payment-lookup.ts` 의 `getPaymentLookup` 을 쓴다)
- 외부 자원·결정: 포트원 결제 취소가 USD 결제에 부분 금액만 받는지는 운영 첫 환불 때 운영자가 콘솔에서 본다(ADR-0013 3절 리스크). 이 task 의 시험은 대역으로 요청 값만 본다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-03[01]"` 이 통과한다(`cancel` 1회 `{ amount: 199, currency: 'USD' }`·KRW 호출 0회·환불 시각·출력 줄·JSON `currency`, `formatRefundAmount` 두 값, 연 구매·기간 지난 구매 거절과 행 무변경, 국내 같은 꼴과 `decideRefund` 갈래 같음).
- [ ] V2 [static]: `node <스크립트 경로> --channel eximbay` 를 시험 DB(`sqliteD1()` 에 엑심베이 결제 확인 2건·환불 1건)로 돌리는 단위 테스트가 출력 줄 `결제 확인 건수: 2`·`그 가운데 환불: 1` 과 끝 JSON 을 단언하고 CIC-0001 테스트 명령에서 통과한다. `--channel` 이 없거나 값이 둘 밖이면 종료 코드가 0 이 아니다.
- [ ] V3 [static]: 기존 `apps/web/server/refund/__tests__/*` 가 기존 칸의 기대값을 고치지 않고 통과한다(diff 에서 지운 기대 줄이 없다. `cancel` 인자 단언에 `currency` 칸이 더해지는 것만 허용, 테스트 계획 5절).
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- 환불된 구매도 결제 확인된 구매라 세고 `refunded` 건수를 따로 낸다(ADR-0013 2절 「세기」).
