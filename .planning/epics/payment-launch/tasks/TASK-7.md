<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-09
last-reviewed: 2026-10-09
status: done
epic-key: payment-launch
task-id: TASK-7
deps: [TASK-4]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - apps/web/lib/payment/webhook.ts
  - apps/web/lib/payment/webhookOutcome.ts
  - apps/web/lib/payment/settle.ts
  - apps/web/app/api/payment/webhook/route.ts
supersedes: null
superseded-by: null
issue: 29
---

# TASK-7: 포트원 취소 웹훅을 받으면 구매 기록에 환불이 남고 이중 결제는 운영자가 알아채고 취소할 수 있다

## 1. 목적

- 연결되는 brief 능력 (Capability): C4 보완(2026-10-09 보안 점검)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가:
  - 포트원 콘솔이나 카드사 쪽에서 결제가 취소돼도(`Transaction.Cancelled`·`Transaction.PartialCancelled` 웹훅) 구매 기록에 환불이 남아 그 리포트가 잠긴다. 스크립트로 취소할 때만 잠기는 구멍을 막는다.
  - 운영자는 같은 대상에 두 번 결제돼 `duplicate_payment` 로 기록되지 못한 결제를 서버 로그와 대조 스크립트로 알아채고 TASK-4 의 `--orphan` 취소로 되돌린다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/payment/webhook.ts` 의 `parseWebhookPayload`: 지금은 `Transaction.Paid` 만 낸다. `Transaction.Cancelled`·`Transaction.PartialCancelled` 도 결제 아이디와 종류를 낸다(그 밖의 type 은 지금처럼 null).
  - `apps/web/lib/payment/webhookOutcome.ts`와 `apps/web/app/api/payment/webhook/route.ts`: 취소 웹훅은 본문의 상태를 믿지 않고 포트원 결제 조회(`portoneClient.ts`)로 상태를 다시 확인한다. 조회 상태가 취소(CANCELLED) 또는 부분 취소(PARTIAL_CANCELLED)일 때만 TASK-4 의 `markPurchaseRefunded` 로 기록한다. 조회 상태가 PAID 면 기록하지 않고 200 을 낸다. 응답 코드 규칙(서명 실패 401·403, 재시도해야 할 오류 408·429 등)은 지금 `Transaction.Paid` 경로와 같은 표를 쓴다. 이미 기록된 결제의 취소 웹훅이 다시 와도 시각을 덮지 않는다.
  - 부분 취소: 이 서비스는 부분 환불을 하지 않는다. 부분 취소가 들어오면 운영자가 콘솔에서 손으로 한 것이므로 안전한 쪽(환불로 기록해 잠금)으로 처리하고 서버 로그에 부분 취소였다고 남긴다.
  - `apps/web/lib/payment/settle.ts` 에서 `duplicate_payment` 가 나는 두 지점에 구조화 로그 한 줄(`console.error`, 결제 아이디·상품 아이디·대상 아이디만, 이름·휴대폰·이메일 같은 구매자 정보 제외)을 남긴다. 사용자 응답은 지금과 같다.
  - `scripts/ops/` 아래 대조 스크립트(`reconcile-payments.mjs` 등): 포트원 V2 결제 다건 조회로 기간 내 PAID 결제 아이디를 읽고 D1 `purchases.payment_id` 목록(`wrangler d1 execute ... --json` 출력 또는 주입한 파일)과 대조해 "포트원에는 있는데 D1 에 없는" 결제를 표로 낸다. 읽기 전용이고 취소하지 않는다. 출력에 TASK-4 의 `--orphan` 취소 명령 예시를 붙인다. API 스펙은 포트원 MCP 문서로 확인한다. 사용법은 파일 머리말에 적는다.
- 명시적 제외 (non-goals): 자동 취소, 알림 서비스(메일·슬랙) 연동, 관리자 화면, 대조 스크립트의 운영 실행(사람 몫), 부분 환불 기능.
- 건드리면 회귀 나는 것: 기존 `Transaction.Paid` 웹훅 처리와 응답 코드(`paymentWebhookOutcome-test.ts`), 64KB 상한, 서명 검증, 같은 결제의 중복 기록 방지.

## 3. 의존성

- 선행 task: TASK-4(`markPurchaseRefunded`, 환불 행 기준의 `isUnlocked`. `settle.ts` 와 저장소 인터페이스를 함께 고친다)
- 외부 자원·결정:
  - 포트원 콘솔의 웹훅에 취소 이벤트를 켜는 일은 사람 몫이다(TASK-6 체크리스트).
  - 대조 스크립트의 실제 실행에 포트원 비밀값과 운영 D1 읽기가 필요하다. 무인 워커는 모의 데이터 테스트까지만 한다.

## 4. 검증 기준

- [ ] V1: `parseWebhookPayload` 단위 테스트에서 `Transaction.Paid` 는 지금처럼 결제 아이디를 내고, `Transaction.Cancelled`·`Transaction.PartialCancelled` 는 각각 종류가 다른 결과를 내며, 알 수 없는 type·깨진 JSON·결제 아이디가 빈 값인 본문은 null 이다.
- [ ] V2: 웹훅 처리 단위 테스트(`paymentWebhookOutcome-test.ts` 모양)에서 모의 포트원 조회가 CANCELLED 를 돌려주면 `markPurchaseRefunded` 가 그 결제 아이디로 한 번 불리고 200 이다. 조회가 PAID 를 돌려주면 한 번도 불리지 않는다. 조회가 PARTIAL_CANCELLED 면 불린다. 같은 웹훅을 두 번 넣어도 시각이 한 번만 기록된다. 조회 호출이 실패하면 재시도 코드(포트원이 다시 보내는 응답)를 낸다.
- [ ] V3: `settle.ts` 단위 테스트에서 다른 결제 아이디의 기록이 있는 대상에 결제를 기록하려 하면 기존처럼 `duplicate_payment` 를 내고, 동시에 `console.error` 스파이가 결제 아이디·상품 아이디·대상 아이디를 포함한 한 줄을 한 번 받는다. 그 로그 문자열에 구매자 이름·휴대폰·이메일 값이 없는 것도 확인한다.
- [ ] V4: 대조 스크립트의 핵심 함수에 모의 포트원 목록(결제 아이디 3개)과 모의 D1 목록(그중 2개)을 넣은 단위 테스트에서 D1 에 없는 1개만 출력에 나오고, 취소 호출은 어디에도 일어나지 않는다. 출력에 그 결제 아이디를 넣은 `--orphan` 취소 명령 예시가 있다.

## N. Notes

- 취소 웹훅의 본문(`data`)은 믿지 않고 결제 아이디만 쓴다. 조회가 상태의 정본이다. 지금 `Transaction.Paid` 처리와 같은 원칙이다.
- 부분 취소를 잠금으로 처리하는 것은 이 task 가 정한 안전 기본값이다. 부분 환불을 상품으로 지원하기로 하면 별도로 설계한다.
- 포트원 웹훅 이벤트 이름과 결제 상태 이름은 구현 때 포트원 MCP 문서로 확인하고 다르면 문서대로 고친다.
