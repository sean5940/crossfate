<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-09
last-reviewed: 2026-10-09
status: active
epic-key: payment-launch
task-id: TASK-7
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 포트원 취소 웹훅을 받으면 구매 기록에 환불이 남고 이중 결제는 운영자가 알아채고 취소할 수 있다

## 판정 요약

- 만드는 것: 포트원 취소·부분 취소 웹훅을 받으면 본문을 믿지 않고 결제 조회로 상태를 다시 본다. 조회가 CANCELLED·PARTIAL_CANCELLED 일 때만 구매 행에 환불 시각을 남겨 리포트를 잠근다. `duplicate_payment` 로 기록을 거절할 때는 결제·상품·대상 아이디 한 줄을 서버 로그에 남긴다. 포트원에는 PAID 인데 D1 에 없는 결제를 읽기 전용으로 찾아 `--orphan` 취소 명령 예시와 함께 보여 주는 대조 스크립트를 더한다. 코드 파일 16개(수정 8, 신규 8), 7 batch.
- 지금 판정할 것:
  1. 파서 반환 모양(V1 원문 「`Transaction.Paid` 는 지금처럼 결제 아이디를 내고」): "결제 아이디를 낸다"로 읽어 세 type 모두 `{ kind, paymentId }` 로 통일한다. Paid 의 반환이 `{ paymentId }` 에서 `{ kind: "paid", paymentId }` 로 바뀌므로 기존 `toEqual({ paymentId })` 단언도 바뀐다. 대안은 Paid 모양을 그대로 두고 취소 쪽에만 `kind` 를 붙이는 것인데 유니온이 비대칭이 된다.
  2. 응답 코드 표(task 「2. 범위」 원문 「서명 실패 401·403, 재시도해야 할 오류 408·429」): 현재 코드는 서명 실패에 400, 포트원 조회가 401·403·408·429·5xx·네트워크 오류면 500(재시도), 404·모양 오류·판정 거절이면 200 을 낸다. "같은 표"를 이 현재 코드의 표로 읽어 취소 경로도 그대로 쓴다. 서명 실패 코드는 바꾸지 않는다.
  3. 환불 시각은 포트원이 취소한 시각이 아니라 웹훅 처리 시각(`nowSeconds`)이다. 이미 있는 시각은 `markPurchaseRefunded` 계약(첫 시각 유지)이 지킨다.
  4. 대조 출력이 task 문구(「포트원에는 있는데 D1 에 없는」 결제 표)에 두 가지를 더한다. 하나는 같은 대상에 이미 기록된 다른 결제가 있는지 곁들이는 것이다. 이중 결제와 "결제만 되고 리포트가 안 열린 건"을 가르려는 목적이다. 다른 하나는 기본 `--until` 을 현재보다 10분 앞으로 두는 것이다. 결제 직후 확인 전인 결제를 이중 결제로 오인하지 않으려는 목적이다.
  5. TASK-4 산출물 `scripts/ops/refund-adapters.mjs` 를 고친다(`PORTONE_BASE` export / wrangler JSON 결과 파싱을 함수로 빼서 export / `createWranglerD1` 이 `query` 도 돌려줌). 동작은 그대로이고 기존 `refund-adapters.test.mjs` 가 손대지 않은 채 통과해야 한다.
- 남은 위험: 포트원 이름이 문서와 다르면 취소 웹훅이 파서에서 null 로 걸러져 조용히 200 이 되므로 구멍이 그대로 남는다. 포트원 콘솔의 취소 이벤트 켜기(TASK-6)와 대조 스크립트의 첫 운영 실행은 사람 몫이라 모의 데이터로만 검증한다. 결제 확인 직후 취소가 끼어들어 취소 웹훅이 구매 행보다 먼저 도착하는 좁은 경주는 막지 않는다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 포트원 문서 원문 대조를 못 함: 웹훅 type 이름(`Transaction.Paid`·`Transaction.Cancelled`·`Transaction.PartialCancelled`) / 결제 상태 이름(`PAID`·`CANCELLED`·`PARTIAL_CANCELLED`) / 결제 다건 조회(`GET /payments` 의 `requestBody` 쿼리 / 페이지 번호 시작값 / `items`·`page.totalCount` 응답) | 사람(머지 전). 이 무인 환경은 포트원 문서 도구와 WebFetch 권한이 거부돼 학습 지식과 기존 코드의 이름(`refund-rules.mjs` / 기존 웹훅 테스트)만 썼다 | 포트원 개발자센터 문서로 이름과 요청·응답 모양을 대조하고 다르면 해당 상수와 테스트만 고친다. 실제 취소 이벤트 수신은 TASK-6 의 테스트 키 취소로 확인 |
| TASK-4 `refund-run.mjs` 의 `describeTarget` 이 포트원 `customData` 를 `productId`·`targetId` 키로 읽는다. 실제 저장 모양(`verify.ts` 의 `encodeCustomData`)은 `p`·`t` 라서 `--orphan` dry-run 의 "대상" 줄이 늘 "읽을 수 없음" 으로 나온다 | TASK-4 쪽(이번 task 범위 밖이라 고치지 않음) | TASK-4 후속에서 키를 `p`·`t` 로 고칠지 정한다. 이번 대조 스크립트는 `p`·`t` 로 읽는다 |

## 1. 가정·전제

- A1: 웹훅 type 과 결제 상태 이름은 task 명세가 적은 대로 쓴다(`Transaction.Paid`·`Transaction.Cancelled`·`Transaction.PartialCancelled` / `PAID`·`CANCELLED`·`PARTIAL_CANCELLED`). 원문 대조는 못 했다(미결 사안 1행). 코드베이스 안에서는 일관된다. 기존 웹훅 테스트가 `Transaction.Cancelled` 를 쓰고 `scripts/ops/refund-rules.mjs` 가 `CANCELLED`·`PARTIAL_CANCELLED` 를 쓴다.
- A2: 취소 웹훅도 본문의 상태를 믿지 않고 결제 아이디만 쓴다. 조회가 상태의 정본이다(`Transaction.Paid` 경로와 같은 원칙). 거짓 취소 웹훅으로 남의 리포트를 잠그는 길은 서명 검증과 조회 확인 두 겹으로 막는다.
- A3: 조회 응답의 `id` 가 웹훅의 결제 아이디와 다르면 `verifyPayment` 의 `payment_id` 검사와 같게 거절한다(기록 없이 200 + 로그). task 에 없는 한 줄이지만 Paid 경로와 대칭이라 비용이 없다.
- A4: 조회까지의 실패 처리(`fetchPayment` 가 실패하면 재시도 가능 여부에 따라 500 또는 200)는 Paid 경로 코드를 그대로 공유한다. 저장소 함수가 예외를 던지면 Paid 경로처럼 잡지 않는다. Next 가 500 을 내므로 포트원이 다시 보낸다.
- A5: 조회 상태가 CANCELLED·PARTIAL_CANCELLED 가 아니면(PAID 포함) 기록하지 않고 200 이다. 취소 웹훅인데 PAID 이거나 그 밖의 상태면 이상 신호라 `console.error` 로 코드(`not_cancelled`)와 상태를 남긴다.
- A6: 환불 시각을 이미 가진 행은 덮이지 않는다. 확인한 근거는 `db/types.ts` 계약과 `d1.ts` 의 `update ... where payment_id = ? and refunded_at is null` 과 `file.ts` 의 `if (existing.refundedAt) return existing` 이다. 그래서 웹훅 쪽에서 먼저 조회하거나 분기하지 않고 `markPurchaseRefunded` 를 그대로 부른다. 환불 스크립트와 웹훅이 서로 먼저 쓰는 경주도 이 계약으로 수렴한다(`refund-run.mjs` 가 이미 "이미 기록돼 있어 덮지 않았다" 를 처리한다).
- A7: `markPurchaseRefunded` 가 null(그 결제 아이디의 구매 행이 없음)을 돌려주면 재시도하지 않고 200 이다. `--orphan` 으로 이중 결제를 취소하면 그 취소 웹훅이 정확히 이 경로로 온다. 500 으로 돌리면 포트원이 의미 없이 다시 보낸다. `console.warn` 한 줄만 남긴다.
- A8: 부분 취소는 환불로 기록해 잠그고 `console.warn` 으로 부분 취소였다고 남긴다. 부분 환불 기능은 만들지 않는다(task 제외). 웹훅 type 이 `PartialCancelled` 여도 처리와 로그는 조회가 말하는 상태(`PARTIAL_CANCELLED`)를 따른다.
- A9: 화면이 없는 task 라 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다. 문구도 사용자에게 보이지 않는다(서버 로그와 운영 스크립트 출력).
- A10: 대조 스크립트는 읽기 전용이다. 포트원에는 GET 만 보내고 D1 에는 고정된 `select` 한 문장만 보낸다. 취소 함수 자체를 이 스크립트의 어댑터에 두지 않는다. 취소는 TASK-4 의 `refund.mjs --orphan` 몫이다.
- A11: `scripts/ops/*.mjs` 는 Node CLI 라 `node:util`·`node:fs/promises` 를 쓸 수 있다. Workers 금지 규칙(`node:fs`·`node:crypto`)은 `apps/web` 서버 코드에 해당하고 `refund-adapters.mjs` 도 `node:child_process` 를 쓴다. 스크립트끼리의 import 는 기존 `refund-*.mjs` 처럼 `./x.mjs` 로 쓴다.
- A12: `docs/architecture.md`·`docs/conventions.md` 에 웹훅 처리 서술이 없다(확인함). 살아있는 문서는 이번 task 에서 고치지 않는다.

기존 동작의 구멍을 막는 task 라 근본 원인 표를 채운다.

| 근본 원인 | 내용 |
|---|---|
| 증상(재현 조건) | 포트원 콘솔이나 카드사 쪽에서 결제를 취소해도 구매 행에 환불 시각이 남지 않아 결과 페이지가 열린 채 남는다. `scripts/ops/refund.mjs` 로 취소할 때만 잠긴다 |
| 원인 | `parseWebhookPayload` 가 `Transaction.Paid` 만 받는다(`webhook.ts` 119행). 그 밖의 type 은 null 이라 `processWebhook` 이 조회 없이 200 으로 넘긴다(`webhookOutcome.ts` 68-69행). 환불 시각을 쓰는 곳은 환불 스크립트뿐이다 |
| 원인 확신도 | 확정. 코드와 현재 테스트가 같은 동작을 고정한다(`paymentWebhook.test.ts` 는 `Transaction.Cancelled` 를 null 로 기대하고 `paymentWebhookOutcome.test.ts` 는 조회 없이 200 을 기대한다) |
| 수정이 증상 경로에 닿는 근거 | 증상의 경로는 route.ts -> `processWebhookRequest` -> `processWebhook` -> `parseWebhookPayload` 다. 고치는 곳이 이 경로 위에 있다 |
| 검증 | V2 가 취소 웹훅 본문과 모의 조회로 같은 경로를 밟아 `markPurchaseRefunded` 호출과 200 을 본다. 두 번째 웹훅은 실제 D1 SQL(`sqliteD1`) 위에서 시각이 처음 값으로 남는지 본다 |

## 2. 영향 파일

신규 파일 8개는 아직 없다. 부모 디렉토리 `scripts/ops/` 와 짝이 되는 `refund-*.mjs` 가 실재함을 확인했다. 나머지 경로는 모두 읽어서 실재를 확인했다. task 가 적은 `paymentWebhookOutcome-test.ts` 는 qmd 의 경로 슬러그(점이 대시로 바뀜)이고 실제 파일은 `paymentWebhookOutcome.test.ts` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/payment/webhook.ts` | 수정 | `parseWebhookPayload` 가 취소·부분 취소 type 도 종류와 함께 낸다 | qmd, read |
| `apps/web/lib/payment/webhookOutcome.ts` | 수정 | 조회 뒤 취소 분기를 더하고 저장소 타입을 `markPurchaseRefunded` 까지 넓힌다 | qmd, read |
| `apps/web/lib/payment/settle.ts` | 수정 | `duplicate_payment` 두 지점에 구조화 로그 한 줄 | read |
| `apps/web/lib/__tests__/paymentWebhook.test.ts` | 수정 | V1. 기존 두 테스트의 기대가 바뀐다 | qmd, read |
| `apps/web/lib/__tests__/paymentWebhookOutcome.test.ts` | 수정 | V2. 기존 한 테스트의 기대와 저장소 픽스처가 바뀐다 | read |
| `apps/web/lib/__tests__/paymentWebhookBody.test.ts` | 수정 | 취소 type 을 쓰던 한 테스트와 `deps()` 의 저장소 모양이 바뀐다 | read |
| `apps/web/lib/__tests__/payment.test.ts` | 수정 | V3. `settlePayment` 중복 결제 로그 | read |
| `scripts/ops/refund-adapters.mjs` | 수정 | `PORTONE_BASE` export / wrangler 결과 파싱 함수 분리 / `query` 노출 | read |
| `scripts/ops/reconcile-core.mjs` | 신규 | D1 에 없는 포트원 결제 찾기와 보고·취소 명령 예시 조립(순수) | read |
| `scripts/ops/reconcile-core.test.mjs` | 신규 | V4 | read |
| `scripts/ops/reconcile-adapters.mjs` | 신규 | 포트원 PAID 결제 다건 조회(GET)와 D1 읽기(wrangler 또는 파일) | read |
| `scripts/ops/reconcile-adapters.test.mjs` | 신규 | V4 (GET 만 보내고 취소 주소가 없음) | read |
| `scripts/ops/reconcile-args.mjs` | 신규 | 인자·기간·D1 대상 해석(순수) | read |
| `scripts/ops/reconcile-args.test.mjs` | 신규 | V4 (조회 기간과 취소 명령 예시의 D1 대상) | read |
| `scripts/ops/reconcile-payments.mjs` | 신규 | 진입점과 사용법 머리말 / 흐름 연결 | read |
| `scripts/ops/reconcile-payments.test.mjs` | 신규 | V4 (끝에서 끝까지 / 취소 호출 없음) | read |

**손대지 말 것**

- `apps/web/app/api/payment/webhook/route.ts`: 고치지 않는다. `store()` 가 돌려주는 `Store` 가 넓힌 `WebhookStore` 를 구조적으로 만족한다.
- `apps/web/lib/payment/portoneClient.ts`·`verify.ts`: 조회와 Paid 판정은 그대로 둔다. 취소 판정은 `verifyPayment` 를 거치지 않는다(`verifyPayment` 는 PAID 만 통과시킨다).
- `apps/web/lib/payment/confirm.ts`: 브라우저 확인 경로다. 57행의 early refuse 는 `settlePayment` 를 거치지 않아 로그가 없지만 이번 task 범위(settle.ts 두 지점)가 아니다(5절).
- `apps/web/lib/db/types.ts`·`d1.ts`·`file.ts`와 `apps/web/lib/purchase.ts`: TASK-4 가 끝낸 `markPurchaseRefunded` 계약과 환불 행 기준 잠금이다. 이번 task 는 부르기만 한다.
- `readLimitedBody`(64KB 상한)와 `verifyWebhookSignature`(서명 검증): 회귀 금지.
- `scripts/ops/refund.mjs`·`refund-run.mjs`·`refund-rules.mjs`·`refund-adapters.test.mjs`: 건드리지 않는다. `refund-adapters.test.mjs` 는 `refund-adapters.mjs` 를 고친 뒤에도 그대로 통과해야 하는 회귀 방어선이다.

## 3. Commit 로드맵

첫 커밋은 이 문서다: `chore: TASK-7 취소 웹훅 환불 기록과 이중 결제 대조의 구현 문서를 더함`. 아래는 그 뒤 batch 다. batch 1 -> 2 와 batch 4·5·6 -> 7 은 순서를 지킨다. batch 3 은 어디에 끼어도 된다. 모든 batch 의 검증은 래퍼 한 줄로 돈다(테스트 러너·tsc·lint 를 따로 부르지 않는다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 웹훅 본문 읽기가 취소·부분 취소 type 을 종류와 함께 냄. 커밋: `feat: 웹훅 본문 읽기가 취소·부분 취소 type 을 종류와 함께 냄` | `apps/web/lib/payment/webhook.ts`, `apps/web/lib/payment/webhookOutcome.ts`, `apps/web/lib/__tests__/paymentWebhook.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새로 쓰거나 바꾸는 테스트: `paymentWebhook.test.ts` |
| 2 | 취소 웹훅을 포트원 조회로 확인해 구매 기록에 환불 시각을 남김. 커밋: `feat: 취소 웹훅을 포트원 조회로 확인해 구매 기록에 환불 시각을 남김` | `apps/web/lib/payment/webhookOutcome.ts`, `apps/web/lib/__tests__/paymentWebhookOutcome.test.ts`, `apps/web/lib/__tests__/paymentWebhookBody.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새로 쓰거나 바꾸는 테스트: `paymentWebhookOutcome.test.ts`, `paymentWebhookBody.test.ts` |
| 3 | 중복 결제로 기록을 거절할 때 결제·상품·대상 아이디를 서버 로그에 남김. 커밋: `feat: 중복 결제로 기록을 거절할 때 결제·상품·대상 아이디를 서버 로그에 남김` | `apps/web/lib/payment/settle.ts`, `apps/web/lib/__tests__/payment.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새로 쓰는 테스트: `payment.test.ts` |
| 4 | 결제 대조의 순수 판정(D1 에 없는 포트원 결제 찾기 / 보고와 취소 명령 예시). 커밋: `feat: 결제 대조의 순수 판정(D1 에 없는 포트원 결제 찾기, 보고와 취소 명령 예시)을 더함` | `scripts/ops/reconcile-core.mjs`, `scripts/ops/reconcile-core.test.mjs` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새 테스트: `reconcile-core.test.mjs` |
| 5 | 결제 대조의 포트원 목록 조회와 D1 읽기 어댑터. 커밋: `feat: 결제 대조의 포트원 결제 목록 조회와 D1 읽기 어댑터를 더함` | `scripts/ops/reconcile-adapters.mjs`, `scripts/ops/reconcile-adapters.test.mjs`, `scripts/ops/refund-adapters.mjs` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새 테스트: `reconcile-adapters.test.mjs`. 회귀: 손대지 않은 `refund-adapters.test.mjs` 통과 |
| 6 | 결제 대조 스크립트의 인자와 기간 해석. 커밋: `feat: 결제 대조 스크립트의 인자와 기간 해석을 순수 함수로 더함` | `scripts/ops/reconcile-args.mjs`, `scripts/ops/reconcile-args.test.mjs` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새 테스트: `reconcile-args.test.mjs` |
| 7 | 결제 대조 스크립트 진입점과 사용법 머리말. 커밋: `feat: 결제 대조 스크립트 진입점과 사용법 머리말을 더함` | `scripts/ops/reconcile-payments.mjs`, `scripts/ops/reconcile-payments.test.mjs` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4`. 새 테스트: `reconcile-payments.test.mjs` |

결함 종류 다섯 가운데 이 task 가 새로 쓰거나 고치는 것은 null·빈값 처리(결제 아이디 빈 값 / 구매 행 없음 / 목록 응답 모양)와 판정 순서(서명 -> 파싱 -> 조회 -> 상태 판정 -> 기록 / 인자 검증 순서)와 경계값(기간 `from` 과 `until` / 페이지 끝)이다. 각 batch 의 새 테스트 파일은 위 "포함 파일" 에 들어 있다.

### batch 상세

**batch 1: 파서가 취소 type 을 종류와 함께 냄**

- `webhook.ts`
  - `WebhookPayload` 유니온을 export 한다. 세 갈래 `{ kind: "paid" | "cancelled" | "partial_cancelled"; paymentId: string }` 다.
  - `parseWebhookPayload(rawBody): WebhookPayload | null`. type 문자열을 `switch` 로 종류에 옮긴다(객체 키 조회는 `constructor` 같은 이름이 걸려 쓰지 않는다). 그 밖의 type 이거나 깨진 JSON 이거나 객체가 아닌 본문이거나 `data` 가 객체가 아니거나 `paymentId` 가 문자열이 아니거나 빈 값이면 null 이다. 이 null 규칙은 지금 그대로다.
  - 머리 주석을 "결제 완료·취소·부분 취소 웹훅이면 확인할 결제 아이디를 종류와 함께 낸다. 본문은 믿지 않고 아이디만 쓴다" 로 바꾼다.
- `webhookOutcome.ts`: `parseWebhookPayload` 직후에 `payload.kind !== "paid"` 면 지금처럼 조회 없이 200 을 내는 가드 한 줄을 둔다(주석: 결제 완료가 아닌 웹훅은 아직 조회하지 않는다). 이 커밋만 있어도 응답이 달라지지 않고 기존 outcome·body 테스트가 그대로 통과한다. batch 2 가 이 가드를 취소 처리로 바꾼다.
- `paymentWebhook.test.ts` (「웹훅 본문 읽기」 describe)
  - 바뀌는 기존 테스트 「결제 완료 웹훅에서 결제 아이디를 꺼낸다」: `{ kind: "paid", paymentId: "pay-1" }` 를 기대한다.
  - 바뀌는 기존 테스트 「결제 완료가 아닌 type 과 깨진 본문은 null 이다」: `Transaction.Cancelled` 를 null 로 기대하던 줄을 `Transaction.Ready` 같은 알 수 없는 type 으로 바꾼다. 깨진 JSON(`not json`)과 `data: {}` 케이스는 그대로 둔다.
  - 새 테스트: `Transaction.Cancelled` 는 `kind: "cancelled"` 로 `Transaction.PartialCancelled` 는 `kind: "partial_cancelled"` 로 결제 아이디와 함께 나온다(`it.each` 한 묶음).
  - 새 테스트: 세 type 모두 `paymentId` 가 빈 문자열이면 null 이다(`it.each`).

**batch 2: 취소 웹훅 처리**

- `webhookOutcome.ts`
  - `import type { Store } from "../db/types"` 를 더하고 `export type WebhookStore = SettleStore & Pick<Store, "markPurchaseRefunded">` 를 둔다. `WebhookInput.store` 를 `WebhookStore` 로 바꾼다(`processWebhookRequest` 의 `Omit<WebhookInput, ...>` 가 따라온다).
  - 조회(`fetchPayment`)와 실패 처리 블록은 두 종류가 공유한다. 그 뒤에서 `kind === "paid"` 면 지금 코드(`verifyPayment` -> `settlePayment`)를 그대로 타고 아니면 `recordCancellation(store, fetched.payment, payload, nowSeconds)` 를 부른 뒤 200 을 낸다. batch 1 의 임시 가드는 이때 지운다.
  - `recordCancellation` 의 순서(앞이 우선이다):
    1. `payment.id !== paymentId` 면 `console.error("[payment] 웹훅 취소 확인 거절 {id}: payment_id")` 를 남기고 끝낸다.
    2. `payment.status` 가 `CANCELLED`·`PARTIAL_CANCELLED` 가 아니면 `console.error("[payment] 웹훅 취소 확인 거절 {id}: not_cancelled ({status})")` 를 남기고 끝낸다. PAID 도 여기에 걸린다.
    3. `at = new Date(nowSeconds * 1000).toISOString()` 로 `markPurchaseRefunded(paymentId, at)` 를 한 번 부른다. 예외는 잡지 않는다.
    4. 결과가 null 이면 `console.warn("[payment] 웹훅 취소 대상 구매 없음 {id}")` 를 남기고 끝낸다.
    5. `payment.status === "PARTIAL_CANCELLED"` 면 `console.warn("[payment] 부분 취소를 환불로 기록 {id}")` 를 남긴다.
  - 머리 주석의 흐름 설명에 취소 경로를 한 줄 더한다.
- `paymentWebhookOutcome.test.ts`
  - 기존 `fakeStore()` 에 `markPurchaseRefunded: vi.fn(async () => null)` 를 더하고 `run()` 의 `store` 타입을 `WebhookStore` 로 바꾼다. `run()` 에 `nowSeconds` 덮어쓰기 선택 인자를 더한다(서명 헤더는 `NOW` 로 만들어도 허용 오차 300초 안이면 통과한다).
  - 바뀌는 기존 테스트 「결제 완료가 아닌 type 은 조회 없이 200 을 낸다」: `Transaction.Cancelled` 대신 `Transaction.Ready` 로 바꾼다. 취소 type 은 아래 새 테스트가 받는다.
  - 새 describe 「취소 웹훅 처리」. 조회 응답 픽스처는 `paidBody({ status, amount: { total: 1000, paid: 1000, cancelled: 1000 } })` 처럼 `verifyPayment` 가 거절할 모양으로 만든다. 취소 경로가 그 판정을 거치지 않는다는 것도 함께 보인다. 각 테스트 위에 왜 있는지 주석을 단다.
    - `Transaction.Cancelled` + 조회 CANCELLED 와 `Transaction.PartialCancelled` + 조회 PARTIAL_CANCELLED(`it.each`): `markPurchaseRefunded` 가 `("pay-1", 웹훅 처리 시각 ISO)` 로 한 번 불리고 200 이다.
    - 웹훅 type 은 Cancelled 인데 조회가 PAID: 한 번도 불리지 않고 200 이다(본문 상태를 믿지 않는다는 증거).
    - 조회가 PARTIAL_CANCELLED: 불린다. `console.warn` 스파이가 결제 아이디와 "부분 취소" 를 담은 한 줄을 한 번 받는다.
    - 같은 웹훅을 `nowSeconds` 를 달리해 두 번 넣는다: 실제 D1 SQL 저장소(`d1Store(sqliteD1())` 에 `recordPurchase` 로 `pay-1` 행을 심는다)를 쓴다. 두 번째 뒤에도 `findPurchase().refundedAt` 이 첫 번째 시각이다. 모의 저장소로는 이 계약을 확인하지 못해 실제 저장소를 쓴다.
    - 조회 5xx: 500 이고 `markPurchaseRefunded` 는 불리지 않는다. 조회 404: 200 이고 불리지 않는다. (401·403·408·429 전부는 Paid 경로 테스트가 같은 `fetchPayment` 블록으로 받으므로 반복하지 않는다.)
    - `markPurchaseRefunded` 가 null 을 돌려줌(구매 행 없음): 200 이고 재시도 코드가 아니며 `console.warn` 이 한 줄이다.
    - 조회 응답의 `id` 가 웹훅 아이디와 다름: 불리지 않고 200 이다.
    - 서명이 틀린 취소 웹훅: 400 이고 조회도 기록도 없다(위조 취소로 리포트를 잠그지 못한다).
- `paymentWebhookBody.test.ts`: `deps()` 의 저장소에 `markPurchaseRefunded: vi.fn(async () => null)` 를 더하고 타입을 `WebhookStore` 로 맞춘다. 바뀌는 기존 테스트 「본문이 한도 안이고 서명이 맞으면 처리해서 200 을 낸다」: `Transaction.Cancelled` 본문을 `Transaction.Ready` 로 바꾼다. 바꾸지 않으면 `fetchImpl` 이 `vi.fn()`(undefined 반환)이라 취소 조회에서 TypeError 가 난다. 테스트가 보려는 것(서명이 맞으면 처리해서 200)은 그대로다.

diff 가 200줄에 가까운 batch 다(예상 약 190줄). 넘으면 「취소 웹훅 처리」 describe 의 로그·예외 테스트(구매 행 없음 / id 불일치)를 `test:` 커밋으로 떼어 낸다.

**batch 3: 중복 결제 로그**

- `settle.ts`: 비공개 함수 `logDuplicate(record)` 를 두고 `console.error("[payment] 중복 결제 기록 거절 paymentId={..} productId={..} targetId={..}")` 한 줄만 낸다. `duplicate_payment` 를 반환하는 두 지점(조회에서 다른 결제를 발견 / 저장 직전 경주로 다른 결제가 붙음)에서 반환 직전에 부른다. 반환값과 사용자 응답은 그대로다. 구매자 정보는 `PaymentRecord` 에 없으며 로그에도 이 세 아이디 말고 아무것도 싣지 않는다.
- `payment.test.ts`: `afterEach`·`vi` 를 import 에 더한다. 「결제 기록 멱등」 describe 에 `console.error` 스파이(`mockImplementation(() => {})`)를 `beforeEach` 로 걸어 기존 중복 테스트가 출력을 어지럽히지 않게 하고 `afterEach` 에서 복원한다.
  - 새 테스트: 다른 결제 아이디(`pay-0`)가 기록된 대상에 `pay-9` 를 기록하려 하면 `duplicate_payment` 이고 스파이가 `paymentId=pay-9`·`productId=luck-deep`·`targetId=abc` 를 담은 한 줄을 정확히 한 번 받는다. 이 테스트의 `record` 는 구매자 이름·휴대폰·이메일 값(감시용 문자열)을 실은 포트원 결제 객체를 `verifyPayment` 에 넣어 만든다(`PortonePayment` 로 타입 단언). 로그 문자열에 그 값들이 없음을 단언한다.
  - 새 테스트: 조회 때는 비어 있었지만 저장 직전에 다른 결제가 붙은 경주(기존 「조회 때는 비어 있었지만...」 와 같은 racing 저장소)에서도 로그가 한 번이다.
  - 새 테스트(양성 대조): 정상 기록(`recorded`)과 같은 결제 재기록(`already`)에서는 스파이가 불리지 않는다.

**batch 4: reconcile-core.mjs (순수)**

- `findUnrecordedPayments(portonePayments, d1Rows)`: 입력은 포트원 결제 배열(`id` / `status` / `amount.total` / `currency` / `channel.type` / `paidAt` / `customData`)과 D1 행 배열(`payment_id` / `product_id` / `target_id`)이다. `status === "PAID"` 인 것만 세고(목록 필터가 어긋나도 오탐을 막으려는 방어) 같은 `id` 는 한 번만 센다. D1 의 `payment_id` 집합에 없는 것을 `missing` 으로 돌린다. 각 항목에 `customData` 를 `JSON.parse` 해 `{p, t}` 로 읽은 대상(읽을 수 없으면 null)을 붙인다. 그 대상(`product_id`·`target_id`)에 D1 이 기록한 다른 결제 아이디(`sameTargetPaymentId` / 없으면 null)도 붙인다. 반환은 `{ checked, missing }` 이다.
- `orphanCommand(paymentId, d1Target)`: `node scripts/ops/refund.mjs {id} --reason "<사유>" --local 또는 --remote [--env {이름}] --orphan` 문자열을 만든다. 결제 아이디가 `PAYMENT_ID_PATTERN`(`refund-rules.mjs` 에서 import)에 맞지 않으면 null 이다. 포트원 응답의 값을 셸 명령에 그대로 붙여 복사 실행하는 일을 막으려는 것이다.
- `formatReport({ range, checked, missing, d1Target })`: 줄 배열을 돌려준다. 대조한 기간과 건수 한 줄로 시작한다. 없으면 "D1 에 없는 결제가 없다." 로 끝낸다. 있으면 건수와 표(결제 아이디 / 금액 / 채널 / 결제 시각 / 대상 / 같은 대상에 기록된 결제)와 항목별 명령 예시를 낸다(명령이 null 이면 "형식이 맞지 않아 명령 예시를 만들지 않는다"). 끝에 "dry-run 으로 계획을 먼저 보고 맞으면 `--execute` 를 붙인다. 이 스크립트는 취소하지 않는다." 를 둔다.
- 같은 대상에 기록된 결제가 있으면 "이중 결제로 보인다" 를 표시한다. 없으면 "기록된 결제 없음: 결제만 되고 리포트가 안 열린 건일 수 있으니 취소 전에 문의 내역을 본다" 를 표시한다.
- `reconcile-core.test.mjs` 케이스(각 테스트 위에 이유 주석):
  - V4 본 시나리오: 포트원 `pay-1`·`pay-2`·`pay-3` 과 D1 `pay-1`·`pay-2`. `missing` 이 `pay-3` 하나다. 보고 문자열에 `pay-3` 은 있고 `pay-1`·`pay-2` 는 없다. `--orphan` 이 든 `pay-3` 명령이 있다. `pay-3` 의 대상은 D1 에 없는 대상으로 두어 `pay-1` 이 보고에 새지 않게 한다.
  - 같은 대상에 다른 결제가 있으면 그 아이디가 표시된다.
  - PAID 가 아닌 항목과 중복 `id` 는 세지 않는다.
  - 형식이 맞지 않는 결제 아이디는 표에는 나오되 명령 예시는 없다.
  - `--local --env dev` 대상이 명령에 들어간다.
  - 불일치가 없으면 명령 예시 없이 "없다" 한 줄이다.
  - `customData` 가 없거나 깨지면 대상은 "읽을 수 없음" 이다.

**batch 5: reconcile-adapters.mjs + refund-adapters.mjs 수정**

- `refund-adapters.mjs` (동작 불변): `const PORTONE_BASE` 에 `export` 를 붙인다. `createWranglerD1` 안의 JSON 파싱(출력이 JSON 인지 / 첫 원소의 `success`·`results` 검사)을 `export function parseWranglerResults(stdout)` 로 빼서 `query` 가 그것을 부르게 한다. 반환 객체에 `query` 를 더한다. 던지는 오류 메시지는 한 글자도 바꾸지 않는다.
- `reconcile-adapters.mjs`
  - `createPortoneLister({ apiSecret, storeId = null, fetchImpl = fetch, pageSize = 100, maxPages = 50 })` 가 `listPaidPayments({ from, until })` 를 돌려준다. 요청은 `GET {PORTONE_BASE}/payments?requestBody={JSON}` 이며 헤더는 `Authorization: PortOne {apiSecret}` 하나와 타임아웃 30초다. 본문 JSON 은 `{ page: { number, size }, filter: { storeId(있을 때만) / timestampType: "STATUS_CHANGED_AT" / from / until / status: ["PAID"] } }` 이다. 응답 `{ items, page: { totalCount } }` 를 받아 `number` 를 0 부터 올리며 모은 개수가 `totalCount` 에 닿을 때까지 읽는다. 결과는 `{ kind: "ok", payments }` 또는 `{ kind: "error", message }` 다.
  - 오류로 보는 것은 네트워크 오류 / 2xx 가 아님(메시지는 `HTTP {상태}` 만 담고 비밀은 없음) / JSON 아님 / `items` 가 배열이 아니거나 `page.totalCount` 가 숫자가 아님(빈 목록으로 오판하지 않으려는 것) / `maxPages` 초과다.
  - `LIST_PURCHASES_SQL` 은 고정된 `select payment_id, product_id, target_id, refunded_at from purchases where payment_id is not null;` 이다. 사용자 입력이 SQL 에 들어가지 않는다.
  - `readD1RowsViaWrangler(d1)` 는 `d1.query(LIST_PURCHASES_SQL)` 를 부른다. `readD1RowsFromFile(path, readFile = fs.readFile)` 는 `wrangler d1 execute ... --json` 출력을 저장한 파일을 `parseWranglerResults` 로 읽는다. 둘 다 각 행의 `payment_id` 가 문자열인지 검사해 아니면 던진다.
- `reconcile-adapters.test.mjs` 케이스:
  - V4 지지(취소 호출이 어디에도 없음): 모의 `fetchImpl` 이 받은 요청이 모두 GET(메서드 미지정 또는 `GET`)이다. URL 어디에도 `/cancel` 이 없다. 어댑터가 돌려준 객체에 취소 함수가 없다.
  - 요청 본문 JSON 이 위 모양이다. 인증 헤더가 맞다.
  - 3건이고 `size` 가 2 면 2 페이지를 읽어 3건을 모은다.
  - 401 은 상태만 담은 오류이고 비밀이 없다. `totalCount` 가 없으면 오류다. `maxPages` 초과는 오류다.
  - wrangler 경로는 `exec` 모의로 `--command` 가 `select` 로 시작하는지 본다. 파일 경로는 저장된 출력에서 행을 읽고 깨진 파일은 던진다.

**batch 6: reconcile-args.mjs (순수)**

- `parseReconcileArgs(argv, env, now)` (`node:util` `parseArgs` / `strict: true` / 위치 인자 없음). 옵션은 `--from`(필수) / `--until` / `--local` 또는 `--remote`(정확히 하나) / `--env` / `--d1-json` / `--store` / `--help` 다. 환경 변수 `PORTONE_API_SECRET` 이 필수이고 `PORTONE_STORE_ID` 는 `--store` 의 기본값이다.
- 기간은 `YYYY-MM-DD`(UTC 자정으로 해석) 또는 ISO 8601 시각이다. 해석하지 못하면 거절한다. `until` 기본은 `now` 보다 10분 앞이다. `from` 이 `until` 이상이면 거절한다. 결과 `from`·`until` 은 `toISOString()` 문자열이다.
- `--local`/`--remote` 는 `--d1-json` 을 줘도 필수다. 그때는 D1 을 파일에서 읽고 이 값은 취소 명령 예시의 대상으로만 쓴다(머리말에 적는다). `--env` 형식은 `refund-rules.mjs` 와 같은 패턴(`^[a-z][a-z0-9_-]{0,31}$`)이다.
- 반환은 `{ ok: true, help: true }` 또는 `{ ok: true, args }` 또는 `{ ok: false, message }` 로 `refund-rules.mjs` 의 `parseRefundArgs` 와 같은 모양이다.
- `reconcile-args.test.mjs` 케이스:
  - 정상 argv 는 args 값을 낸다(기간 ISO / `until` 기본 = `now - 10분` / 대상 local·remote / `--env`).
  - `--from` 이 없으면 거절한다.
  - `--local` 과 `--remote` 를 둘 다 주거나 둘 다 안 주면 거절한다.
  - 날짜 형식이 틀리면 거절한다.
  - `from >= until` 경계에서 같은 값도 거절한다.
  - `PORTONE_API_SECRET` 이 없으면 거절한다. `--env` 형식이 틀리면 거절한다. `--help` 는 도움말이다.

**batch 7: reconcile-payments.mjs (진입점)**

- 머리말(사용법)은 `refund.mjs` 머리말의 문체와 모양을 따른다. 담을 것은 다음이다.
  - 한 줄 요약과 사용 형식 `node scripts/ops/reconcile-payments.mjs --from <날짜> [--until <날짜>] (--local 또는 --remote) [--env <이름>] [--d1-json <파일>] [--store <아이디>]`.
  - 환경 변수(`PORTONE_API_SECRET` 은 인자로 받지 않는다 / `PORTONE_STORE_ID` 는 선택).
  - 읽기 전용이며 취소하지 않는다는 말.
  - 운영 절차: 기간을 정한다 / 실행한다 / 출력을 읽는다(같은 대상에 다른 결제가 있으면 이중 결제이고 없으면 결제만 되고 안 열린 건일 수 있어 문의부터 본다) / 취소할 건은 출력의 `refund.mjs ... --orphan` 을 dry-run 으로 먼저 돌려 보고 맞으면 `--execute` 를 붙인다.
  - 종료 코드(0 완료 / 1 사용법 오류 / 3 외부 호출 실패)와 「에이전트는 사용자 승인 없이 `--remote` 로 돌리지 않는다」.
- `main(argv, env, deps)`: `parseReconcileArgs` -> 포트원 목록 조회 -> D1 읽기(파일 또는 wrangler) -> `findUnrecordedPayments` -> `formatReport` 를 이어 `{ exitCode, lines }` 를 돌려준다. `deps` 가 없으면 `createPortoneLister`·`createWranglerD1`·`readD1RowsFromFile` 로 실제 어댑터를 만든다(테스트는 항상 `deps` 를 준다). 포트원 조회 오류나 D1 읽기 예외는 메시지와 종료 코드 3 으로 끝낸다. 불일치가 있어도 종료 코드는 0 이다(읽기 전용 보고).
- `refund.mjs` 와 같은 `process.argv[1] === fileURLToPath(import.meta.url)` 가드로 직접 실행할 때만 돈다.
- `reconcile-payments.test.mjs` 케이스:
  - 포트원 3건과 D1 2건을 `main` 에 넣으면 종료 코드 0 이다. 출력에 D1 에 없는 1건의 `--orphan` 명령 예시가 있고 나머지 둘은 없다. `deps.portone.cancelPayment` 모의는 한 번도 불리지 않는다(V4).
  - `--from` 이 없으면 종료 코드 1 이고 포트원·D1 모의가 불리지 않는다.
  - 포트원 조회 오류면 종료 코드 3 이다. D1 읽기가 던져도 종료 코드 3 이다.
  - `--d1-json` 이면 wrangler 읽기를 부르지 않고 파일 읽기를 부른다.
  - `--help` 는 사용법을 낸다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch 에서 만족되는지 적는다. 마지막 열은 task 의 V 문구를 그대로 옮겼다. 모든 게이트는 `unit`(vitest / 협력자 모의가 하나뿐이거나 실제 SQLite D1 을 씀)이다. 화면이 없어 `widget`·`device` 는 없다. 검증 명령은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/payment-launch-task-4` 한 줄이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `paymentWebhook.test.ts`: Paid 본문은 `{ kind: "paid", paymentId }` / `Transaction.Cancelled` 는 `kind: "cancelled"` / `Transaction.PartialCancelled` 는 `kind: "partial_cancelled"`. 알 수 없는 type(`Transaction.Ready`)과 `not json` 과 세 type 의 빈 `paymentId` 는 null | `parseWebhookPayload` 단위 테스트에서 `Transaction.Paid` 는 지금처럼 결제 아이디를 내고, `Transaction.Cancelled`·`Transaction.PartialCancelled` 는 각각 종류가 다른 결과를 내며, 알 수 없는 type·깨진 JSON·결제 아이디가 빈 값인 본문은 null 이다. |
| V2 | 2 | unit | `paymentWebhookOutcome.test.ts` 「취소 웹훅 처리」: 조회 CANCELLED 면 `markPurchaseRefunded("pay-1", ISO)` 한 번과 200 / 조회 PAID 면 0회와 200 / 조회 PARTIAL_CANCELLED 면 호출됨과 부분 취소 `warn` 한 줄 / 같은 웹훅 두 번(`nowSeconds` 를 달리 / 실제 `d1Store(sqliteD1())`) 뒤에도 `refundedAt` 이 첫 시각 / 조회 503 은 500 이고 404 는 200 이며 둘 다 미호출 / 구매 행 없음(null)은 200 / 서명이 틀린 취소 웹훅은 400 | 웹훅 처리 단위 테스트(`paymentWebhookOutcome-test.ts` 모양)에서 모의 포트원 조회가 CANCELLED 를 돌려주면 `markPurchaseRefunded` 가 그 결제 아이디로 한 번 불리고 200 이다. 조회가 PAID 를 돌려주면 한 번도 불리지 않는다. 조회가 PARTIAL_CANCELLED 면 불린다. 같은 웹훅을 두 번 넣어도 시각이 한 번만 기록된다. 조회 호출이 실패하면 재시도 코드(포트원이 다시 보내는 응답)를 낸다. |
| V3 | 3 | unit | `payment.test.ts`: 다른 결제(`pay-0`)가 있는 대상에 `pay-9` 를 기록하면 `duplicate_payment` 이고 `console.error` 스파이가 `paymentId=pay-9`·`productId=luck-deep`·`targetId=abc` 를 담은 한 줄을 한 번 받는다 / 그 문자열에 감시용 구매자 이름·휴대폰·이메일 값이 없다 / 저장 직전 경주에서도 한 번 / 정상 기록과 같은 결제 재기록은 0회 | `settle.ts` 단위 테스트에서 다른 결제 아이디의 기록이 있는 대상에 결제를 기록하려 하면 기존처럼 `duplicate_payment` 를 내고, 동시에 `console.error` 스파이가 결제 아이디·상품 아이디·대상 아이디를 포함한 한 줄을 한 번 받는다. 그 로그 문자열에 구매자 이름·휴대폰·이메일 값이 없는 것도 확인한다. |
| V4 | 4 | unit | `reconcile-core.test.mjs`: 포트원 `pay-1`·`pay-2`·`pay-3` 과 D1 `pay-1`·`pay-2` 를 넣으면 `missing` 이 `pay-3` 하나이고 보고에는 `pay-3` 만 나오며 `refund.mjs pay-3 ... --orphan` 명령 예시가 있다 | 대조 스크립트의 핵심 함수에 모의 포트원 목록(결제 아이디 3개)과 모의 D1 목록(그중 2개)을 넣은 단위 테스트에서 D1 에 없는 1개만 출력에 나오고, 취소 호출은 어디에도 일어나지 않는다. 출력에 그 결제 아이디를 넣은 `--orphan` 취소 명령 예시가 있다. |
| V4 | 5 | unit | `reconcile-adapters.test.mjs`: 모의 `fetchImpl` 이 받은 요청이 모두 GET 이고 URL 에 `/cancel` 이 없으며 어댑터에 취소 함수가 없다. D1 읽기는 `select` 한 문장이다 | 대조 스크립트의 핵심 함수에 모의 포트원 목록(결제 아이디 3개)과 모의 D1 목록(그중 2개)을 넣은 단위 테스트에서 D1 에 없는 1개만 출력에 나오고, 취소 호출은 어디에도 일어나지 않는다. 출력에 그 결제 아이디를 넣은 `--orphan` 취소 명령 예시가 있다. |
| V4 | 6 | unit | `reconcile-args.test.mjs`: `--local`/`--remote` 가 정확히 하나여야 하고 그 값이 명령 예시의 대상이 된다. 기간 경계(`from >= until` 거절 / `until` 기본은 10분 앞) | 대조 스크립트의 핵심 함수에 모의 포트원 목록(결제 아이디 3개)과 모의 D1 목록(그중 2개)을 넣은 단위 테스트에서 D1 에 없는 1개만 출력에 나오고, 취소 호출은 어디에도 일어나지 않는다. 출력에 그 결제 아이디를 넣은 `--orphan` 취소 명령 예시가 있다. |
| V4 | 7 | unit | `reconcile-payments.test.mjs`: `main` 에 포트원 3건과 D1 2건 모의를 넣으면 종료 코드 0 이고 출력에 D1 에 없는 1건만 나오며 `deps.portone.cancelPayment` 모의는 0회 호출되고 `--orphan` 명령 예시가 있다 | 대조 스크립트의 핵심 함수에 모의 포트원 목록(결제 아이디 3개)과 모의 D1 목록(그중 2개)을 넣은 단위 테스트에서 D1 에 없는 1개만 출력에 나오고, 취소 호출은 어디에도 일어나지 않는다. 출력에 그 결제 아이디를 넣은 `--orphan` 취소 명령 예시가 있다. |

회귀 금지 항목을 받는 기존 테스트(이번에 바뀌는 기대 외에는 그대로 통과해야 한다):

- 기존 `Transaction.Paid` 웹훅 처리와 응답 코드: `paymentWebhookOutcome.test.ts` 의 404·400·500·200 케이스 전부.
- 64KB 상한: `paymentWebhookBody.test.ts` 의 본문 크기 제한과 413 케이스.
- 서명 검증: `paymentWebhook.test.ts` 의 서명 검증 describe 와 `paymentWebhookOutcome.test.ts` 의 400 케이스.
- 같은 결제의 중복 기록 방지: `payment.test.ts` 의 「결제 기록 멱등」 describe 전체와 `paymentWebhookOutcome.test.ts` 의 「같은 웹훅이 다시 와도...」·「이미 다른 결제가 기록된 대상의...」.
- 환불 스크립트: `refund-adapters.test.mjs`·`refund-run.test.mjs`·`refund-rules.test.mjs`·`refund.test.mjs` 가 손대지 않은 채 통과.

이번 task 로 의도적으로 바뀌는 기존 테스트 기대:

| 파일 | 테스트 | 지금 기대 | 바뀐 기대 | batch |
|---|---|---|---|---|
| `paymentWebhook.test.ts` | 결제 완료 웹훅에서 결제 아이디를 꺼낸다 | `toEqual({ paymentId })` | `toEqual({ kind: "paid", paymentId })` | 1 |
| `paymentWebhook.test.ts` | 결제 완료가 아닌 type 과 깨진 본문은 null 이다 | `Transaction.Cancelled` 가 null | 알 수 없는 type(`Transaction.Ready`)이 null. 취소 type 은 종류와 함께 나오는 새 테스트가 받는다 | 1 |
| `paymentWebhookOutcome.test.ts` | 결제 완료가 아닌 type 은 조회 없이 200 을 낸다 | `Transaction.Cancelled` 는 조회 없이 200 | 알 수 없는 type 이 조회 없이 200. 취소 type 은 조회 뒤 기록하는 새 테스트가 받는다 | 2 |
| `paymentWebhookBody.test.ts` | 본문이 한도 안이고 서명이 맞으면 처리해서 200 을 낸다 | `Transaction.Cancelled` 본문이 조회 없이 200 | 알 수 없는 type 본문으로 바꿔 같은 200 (바꾸지 않으면 모의 `fetchImpl` 이 undefined 를 돌려 TypeError) | 2 |
| `paymentWebhookOutcome.test.ts` 와 `paymentWebhookBody.test.ts` | 저장소 픽스처 | `SettleStore` | `markPurchaseRefunded` 추가(`WebhookStore`) | 2 |

## 5. 리스크·트레이드오프

- 리스크: 포트원 이름과 API 모양을 문서와 대조하지 못했다(미결 사안 1행). 웹훅 type 이름이 다르면 파서가 null 을 내서 취소 웹훅이 조용히 200 으로 무시되고 구멍이 그대로 남는다. 결제 다건 조회의 요청·응답 모양이 다르면 대조 스크립트가 틀린 결과를 낼 수 있다.
  - 대응: 대조 스크립트는 응답 모양이 기대와 다르면(`items` 가 배열 아님 / `totalCount` 없음) 빈 목록으로 오판하지 않고 오류로 끝낸다. 취소 웹훅의 실제 수신은 TASK-6 이 테스트 키로 취소한 뒤 D1 `refunded_at` 을 보는 것으로 확인한다. 이름은 상수와 테스트 몇 줄만 고치면 된다.
- 리스크: 거짓 취소 웹훅으로 남의 리포트를 잠그는 시도.
  - 대응: 서명 검증이 먼저다(서명이 틀린 취소 웹훅은 400 / 테스트 있음). 본문 상태는 믿지 않고 조회로 CANCELLED·PARTIAL_CANCELLED 를 다시 확인한다. 조회 응답 `id` 도 대조한다.
- 리스크: `--orphan` 으로 이중 결제를 취소하면 그 취소 웹훅이 오는데 그 결제 아이디의 구매 행이 없다. 이 경로가 500 이면 포트원이 의미 없이 재전송한다. 행을 잘못 닫으면 정상 결제의 리포트가 잠긴다.
  - 대응: `markPurchaseRefunded` 는 결제 아이디가 같은 행만 바꾸므로 정상 결제의 행은 닫히지 않는다. null 은 200 과 `warn` 으로 끝낸다(테스트 있음).
- 리스크: 환불 스크립트(TASK-4)와 웹훅이 같은 결제의 환불 시각을 서로 먼저 쓰려 한다.
  - 대응: 첫 시각 유지 계약(D1·파일 두 구현 / `db.test.ts` 계약 테스트)과 `refund-run.mjs` 의 "이미 기록돼 있어 덮지 않았다" 처리로 수렴한다. 이번 task 의 두 번 넣기 테스트가 실제 SQL 위에서 한 번 더 본다.
- 리스크: 결제 확인 직후 취소가 끼어들어 취소 웹훅이 구매 행보다 먼저 도착하면(행 없음 -> 200) 이후 만들어진 행에 환불 시각이 남지 않는다. 창은 수 밀리초라 발생 가능성이 낮다.
  - 대응: 이번 범위에서 막지 않는다. 필요하면 후속으로 「D1 에는 있는데 포트원은 CANCELLED」 방향의 대조를 따로 만든다. 이번 대조 스크립트는 반대 방향(포트원 PAID / D1 없음)만 본다.
- 리스크: 이중 결제 로그가 `settlePayment` 를 거친 경로에만 남는다. `confirm.ts` 57행의 early refuse(이미 다른 결제가 붙은 대상)는 `settlePayment` 를 거치지 않아 로그가 없다.
  - 대응: 같은 이중 결제는 Paid 웹훅이 `settlePayment` 로 들어와 로그를 남긴다. 웹훅이 안 오면 대조 스크립트가 잡는다. `confirm.ts` 는 이번 범위가 아니라 고치지 않는다.
- 리스크: 대조 스크립트가 "포트원에만 있는 결제" 를 전부 이중 결제로 오인할 수 있다(결제만 되고 리포트가 안 열린 건 / 결제 직후 확인 전 건).
  - 대응: 같은 대상에 기록된 다른 결제 유무를 표에 곁들이고 기본 `--until` 을 10분 앞으로 둔다. 출력에 취소 전 확인 문구와 dry-run 순서를 적는다. 취소는 사람이 `refund.mjs` 로 한다.
- 리스크: 로그에 대상 아이디가 들어간다.
  - 대응: 대상 아이디는 무작위 아이디이며 생년월일이 아니다(AGENTS.md 개인정보 규칙). 구매자 이름·휴대폰·이메일은 `PaymentRecord` 에 없고 로그에도 싣지 않는다. V3 테스트가 감시용 값으로 확인한다.
- 리스크: `refund-adapters.mjs` 는 TASK-4 산출물이라 고치면 환불 스크립트가 깨질 수 있다.
  - 대응: export 추가와 파싱 함수 분리뿐이며 오류 메시지를 바꾸지 않는다. 손대지 않은 `refund-adapters.test.mjs`(wrangler 어댑터 6개 테스트 포함)가 통과해야 batch 5 가 끝난다.
- 트레이드오프: 파서 반환에 `kind` 를 붙여 Paid 모양이 바뀐다(판정 요약 1). 호출자는 `webhookOutcome.ts` 한 곳이라 영향이 작다. 대신 세 type 을 한 유니온으로 다룬다.
- fan-in (graphify): 이 worktree 에는 `graphify-out/graph.json` 이 없어 기본 경로로는 `graph file not found` 였다. 메인 체크아웃의 `.planning/graphify-out/graph.json` 을 `--graph` 로 지정해 `graphify explain` 을 돌렸다. `settlePayment` 와 `parseWebhookPayload` 모두 contains 엣지 하나(Degree 1)뿐이었다. 대조군으로 route.ts 가 부른다고 읽어서 아는 `processWebhookRequest` 를 같은 방식으로 돌렸는데 이것도 contains 하나뿐이었다. 이 그래프는 호출 엣지가 없으며(`settlePayment` 줄 번호 L22 도 현재 L30 과 달라 낡았다) caller 0 은 근거가 못 된다. 그래서 단일 파일 Grep 으로 호출자를 직접 셌다.
  - `parseWebhookPayload`: 소스 호출자 `webhookOutcome.ts` 1곳 / 테스트 `paymentWebhook.test.ts`. 반환 타입이 바뀌지만 영향은 1곳이다.
  - `WebhookInput.store`(`processWebhook`·`processWebhookRequest`): 소스 호출자 `route.ts` 1곳(`Store` 전체를 넘겨 호환) / 테스트 `paymentWebhookOutcome.test.ts`·`paymentWebhookBody.test.ts` 두 파일이 픽스처를 맞춘다.
  - `settlePayment`: 소스 호출자 `confirm.ts`·`webhookOutcome.ts` 2곳 / 테스트 `payment.test.ts`. 반환값이 같고 `console.error` 한 줄만 늘어 호환된다.
  - `createWranglerD1`(`refund-adapters.mjs`): 호출자 `refund.mjs` 1곳과 `refund-adapters.test.mjs`. 순수 추가라 호환된다.
  - 모두 5 이하라 batch 분할이나 호환 전략은 따로 필요 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/lib/__tests__/paymentWebhook.test.ts (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 전체 528개 중 실패 0). Paid 는 `{ kind: "paid", paymentId }` / `Transaction.Cancelled`·`Transaction.PartialCancelled` 는 각각 `cancelled`·`partial_cancelled` / 알 수 없는 type(`Transaction.Ready`)·`not json`·`data: {}`·세 type 의 빈 `paymentId` 는 null | `parseWebhookPayload` 반환 타입 변경(export). 그래프(메인 체크아웃 `--graph`)는 contains 엣지 1개뿐이고 대조군 `processWebhookRequest` 도 1개뿐이라 caller 0 은 판정 불가. 단일 파일 Grep 으로 직접 센 소스 호출자는 `webhookOutcome.ts` 1곳이다. 그 호출 직후에 `kind !== "paid"` 가드를 더해 응답은 그대로다. 나머지 호출은 `paymentWebhook.test.ts` | 되돌린 줄: `webhook.ts` 의 `case "Transaction.Cancelled": return "cancelled";` 를 `return null;` 로 바꿨다. 결과는 red 이고 `paymentWebhook.test.ts > 웹훅 본문 읽기 > Transaction.Cancelled 웹훅에서 cancelled 종류와 결제 아이디를 꺼낸다` 1건 실패(`expected null to deeply equal { kind: 'cancelled' … }` / 528개 중 1 실패). 판별자 `grep -c 'return "cancelled"' webhook.ts` 는 복구 뒤 1. Edit 로 복구한 뒤 green 이고 tree 해시가 되돌리기 전 green 과 같다(`b89862a6…`) | 테스트: apps/web/lib/__tests__/paymentWebhook.test.ts ← V1 — 케이스 7개(기존 수정 2·신규 it.each 5) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0. 합계 4 가 7 과 다른 이유는 type 을 종류로 옮기는 3분기(paid·cancelled·partial_cancelled) 3개가 다섯 종류에 안 들어가기 때문이다. V1 원문이 직접 요구하는 판정이라 유지했다<br>테스트 이름: 제목 4개 대조 후 2개 고침. 「결제 완료가 아닌 type 과 깨진 본문은 null 이다」 → 「알 수 없는 type 과 깨진 본문은 null 이다」(취소 type 이 null 에서 빠져 앞 제목이 거짓이 됨) / 「결제 완료 웹훅에서 결제 아이디를 꺼낸다」 → 「결제 완료 웹훅에서 paid 종류와 결제 아이디를 꺼낸다」<br>케이스 판단: 시나리오 7개 = 케이스 7개 모두 V1 대응. 빈 `paymentId` 3개는 같은 결함 종류를 같은 방향으로 세 번 쌓은 모양이라 conventions 상 1개로 줄일 후보다. impl 문서 batch 1 절이 세 type 모두를 `it.each` 로 지정해 그대로 두었다. 줄일지는 메인이 판단한다<br>주석 문체: 직역·의인화·자리 0건 (새 주석 3개를 쓴 직후 「가른다」·「문이 닫혀」 를 「구분하지 못한다」·「조회하지 않고 null 로 넘겨야 한다」 로 고쳤다) |
| 2 | V2 충족 · unit apps/web/lib/__tests__/paymentWebhookOutcome.test.ts (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 검사 5개 전부, 전체 538개 중 실패 0. batch 1 의 528개에서 신규 10개가 늘었다). V2 원문 대조: CANCELLED 조회는 `markPurchaseRefunded("pay-1", 처리 시각 ISO)` 한 번과 200 / PARTIAL_CANCELLED 조회도 호출(it.each 두 번째)과 부분 취소 `warn` 한 줄 / PAID 조회는 0회와 200 / 같은 웹훅 두 번(`nowSeconds` 를 달리, 실제 `d1Store(sqliteD1())`) 뒤 `refundedAt` 이 첫 시각 / 조회 503 은 500 이고 404 는 200 이며 둘 다 미호출 / 구매 행 없음은 200 과 `warn` 한 줄 / 조회 `id` 불일치는 미호출과 200 / 서명이 틀린 취소 웹훅은 400 과 조회·기록 없음 | `WebhookInput.store` 타입 변경(`SettleStore` → `WebhookStore`, `WebhookStore` export 추가). 그래프(worktree `.planning/graphify-out/graph.json` 을 `--graph` 로 지정)는 `processWebhook` 의 contains 엣지 1개뿐이고(줄 번호 L38 도 현재 L58 과 달라 낡았다) 대조군 `processWebhookRequest` 도 route.ts 가 부르는데 contains 1개뿐이라 caller 0 은 판정 불가. 단일 파일 Grep 으로 직접 센 소스 호출자는 `route.ts` 의 `processWebhookRequest` 호출 1곳이고 `Store` 가 `WebhookStore` 를 만족해 route.ts 는 손대지 않았다(typecheck green). 테스트 호출은 두 파일. 5 이하라 호환 주석은 생략 | 되돌린 줄 3개를 하나씩 따로 시험했다. (1) `recordCancellation` 의 상태 검사 `payment.status !== "CANCELLED" && payment.status !== "PARTIAL_CANCELLED"` 를 `payment.status === undefined` 로 바꿈 → red, `취소 웹훅 처리 > 웹훅은 취소 type 이어도 조회가 PAID 면 환불을 기록하지 않고 200 을 낸다` 1건 실패(`expected "spy" to not be called at all, but actually been called 1 times` / 538개 중 1 실패). (2) `new Date(nowSeconds * 1000)` 에서 `* 1000` 을 뺌 → red, 3건 실패(처리 시각 it.each 두 건 `1970-01-21T20:00:00.060Z` 를 받음 + 두 번 넣기 테스트 `refundedAt` 불일치). (3) id 검사 `payment.id !== paymentId` 를 `payment.id === undefined` 로 바꿈 → red, `조회 응답의 결제 아이디가 웹훅과 다르면 환불을 기록하지 않고 200 을 낸다` 1건 실패. 판별자는 `webhookOutcome.ts` 단일 파일 Grep 개수 확인(`grep -c` 와 같다)으로 복구본의 세 원문 줄(`payment.id !== paymentId` / `nowSeconds * 1000` / 상태 검사 `&& payment.status !== "PARTIAL_CANCELLED"`)이 모두 1줄씩 있고 시험용 줄은 0임을 확인했다(세 패턴 합계 3). Edit 로 복구한 뒤 green 이고 tree 해시가 첫 green 과 같다(`ddee4300…`). 못 한 것: 두 번 넣기 테스트의 "처음 시각 유지" 는 약속이 `d1.ts` 의 SQL 에 있어 이번 batch 파일(`webhookOutcome.ts`)을 바꿔서는 빨개지지 않는다. 범위 밖이라 `d1.ts` 는 건드리지 않았다 | 테스트: apps/web/lib/__tests__/paymentWebhookOutcome.test.ts ← V2 — 신규 케이스 10개(it.each 두 묶음 4개 + 단독 6개) / 경계값 0·단위 변환 2·판정 순서 6·null 빈값 2·화면 동작 0. 합계가 10 으로 케이스 수와 같다. 단위 변환 2 는 처리 시각(초 → ISO) it.each 두 건, 판정 순서 6 은 PAID 미기록 1·조회 실패 it.each 2·id 불일치 1·서명 400 1·기록 뒤 부분 취소 로그 1, null 빈값 2 는 구매 행 없음 1·이미 있는 환불 시각 1<br>테스트: apps/web/lib/__tests__/paymentWebhookBody.test.ts ← V2 회귀 — 새 케이스 0. 기존 한 건의 입력 type 만 `Transaction.Ready` 로 바꾸고 `deps()` 저장소 타입을 `WebhookStore` 로 맞췄다<br>테스트 이름: 제목 10개 대조 후 4개 고침. 「결제 완료가 아닌 type 은 조회 없이 200 을 낸다」 → 「알 수 없는 type 은 조회 없이 200 을 낸다」(취소 type 이 조회 대상이 돼 앞 제목이 거짓이 됨) / 쓰는 중에 「%s 웹훅을 조회가 %s 로 확인하면」 → 「%s 웹훅에 조회가 %s 를 돌려주면」 / 헬퍼 주석 「기록이 남으면 ... 함께 보인다」 → 「환불이 기록되면 ... 증거도 된다」 / 「본문이 취소라고 말해도」 → 「본문에 취소라고 적혀 있어도」. 기존 `paymentWebhookBody.test.ts` 제목 「본문이 한도 안이고 서명이 맞으면 처리해서 200 을 낸다」 는 보려는 것이 그대로라 두었다<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V2·결함 종류 대응. 대체 협력자는 테스트마다 2개 이하다(fetchImpl 과 모의 저장소, 또는 fetchImpl 과 console 스파이에 실제 SQL 저장소). 상한 예외는 쓰지 않았다. 약한 후보 셋을 메인 판단용으로 남긴다. (a) 서명이 틀린 취소 웹훅 400: 기존 「서명이 틀린 요청은 조회 없이 400 을 낸다」 가 같은 서명 검사를 잡아 변이 방어로는 겹칠 수 있다. impl 문서가 V2 에 적어 두어 유지 (b) 부분 취소 로그 한 줄: V2 원문 「PARTIAL_CANCELLED 면 불린다」 는 it.each 가 받고 이 케이스는 로그 문구 단언이라 V2 원문 밖이다. impl 문서 시나리오 행이 요구해 유지 (c) 두 번 넣기: 위 revert-to-red 칸의 못 한 것 참고<br>주석 문체: 직역·의인화·자리 0건 (위 고친 제목·주석 4건 외에 새 주석에서 「덮지 않아」 → 「덮어쓰지 않아」 도 고쳤다) |
| 3 | V3 충족 · unit apps/web/lib/__tests__/payment.test.ts (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 검사 5개 전부). V3 원문 대조: 다른 결제 아이디(`pay-0`)가 기록된 대상에 `pay-9` 를 기록하면 `duplicate_payment` 이고 `console.error` 스파이가 `paymentId=pay-9`·`productId=luck-deep`·`targetId=abc` 를 담은 한 줄을 한 번 받는다 / 그 로그에 구매자 이름·휴대폰·이메일 감시용 값이 없다(값을 포트원 결제 객체의 `customer` 에 실어 `verifyPayment` 를 거쳐 만든 record 로 확인하며 값이 입력에 실제로 들어 있다는 것도 먼저 단언한다) / 저장 직전 경주에서도 로그가 한 번 / 정상 기록과 같은 결제 재기록은 0회 | skip: export 심볼 변경 없음. `settlePayment` 의 시그니처와 반환값은 그대로이고 새 `logDuplicate` 는 비공개다. 참고로 5절이 센 `settlePayment` 소스 호출자는 `confirm.ts`·`webhookOutcome.ts` 2곳이며 `console.error` 한 줄만 늘어 호환된다 | 되돌린 줄 3개를 하나씩 따로 시험했다. (1) 조회 단계 `if (existing && ...)` 안의 `logDuplicate(record);` 를 지움 → red 이고 `결제 기록 멱등 > 다른 결제가 기록된 대상에 결제를 기록하려 하면 결제·상품·대상 아이디만 담은 로그를 한 줄 남긴다` 1건 실패(`expected "error" to be called 1 times but got 0 times` / 541개 중 1 실패이며 경주 테스트는 통과). (2) 저장 직전 `if (saved?.paymentId !== ...)` 안의 호출을 지움 → red 이고 `조회 때는 비어 있었지만 저장 직전에 다른 결제가 붙으면 중복 결제 로그를 한 줄 남긴다` 1건 실패(같은 메시지이며 조회 단계 테스트는 통과). (3) 음성 대조를 시험하려 `already` 분기에 `logDuplicate(record);` 를 잘못 더함 → red 이고 `정상 결제를 기록하고 같은 결제를 다시 기록해도 중복 결제 로그를 남기지 않는다` 1건 실패(`expected "error" to not be called at all but actually been called 1 times`). 판별자는 `settle.ts` 단일 파일 Grep 개수(`grep -c logDuplicate` 와 같다)다. 원문은 3(정의 1 + 호출 2)이고 (1)·(2) 시험 중에는 2였다. (3) 시험 중에는 개수를 세지 않았고 복구 뒤 3으로 확인했다. 시험용 줄은 Edit 로 되돌렸고 복구 직후 green 의 tree 해시가 첫 green 과 같다(`442295bb…`). 그 뒤 테스트 주석 한 줄을 고치고 이 기록을 채운 최종 green 은 tree `fced19a8…` 이다 | 테스트: apps/web/lib/__tests__/payment.test.ts ← V3 — 케이스 3개(신규) / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 3개 대조 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개 모두 V3 대응. 판정 순서 3은 조회 단계 거절 로그 1·저장 직전 거절 로그 1·거절 판정 앞에서 로그를 찍는 실수를 막는 음성 대조 1이다(revert (3)이 이 케이스만 잡았다). 대체 협력자는 `console.error` 스파이와 모의 저장소 둘이다. 메인 판단용 후보 하나: 서버 로그를 남길지 가르는 판정은 test-conventions 「쓰지 않는 것」의 크래시 보고·분석 이벤트 항목과 가깝다. V3 원문이 로그 한 줄과 구매자 정보 부재를 직접 요구해 유지했다. 기존 describe 의 7개 테스트는 본문을 그대로 두고 스파이만 걸렸다<br>주석 문체: 직역·의인화·자리 0건 (쓰는 중에 「단언이 뜻을 가진다」 를 「단언이 의미가 있다」 로 고쳤다) |
| 4 | V4 중 batch 4 몫 충족 · unit scripts/ops/reconcile-core.test.mjs (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 검사 5개 전부, 전체 553개 중 실패 0, 테스트 파일 40개. batch 3 의 541개에서 신규 12개가 늘었고 변조 실행에서 이 파일만 `Test Files 1 failed` 로 잡혀 러너가 새 파일을 읽는 것을 확인했다). V4 원문 대조: 모의 포트원 3건(pay-1·pay-2·pay-3)과 모의 D1 2건(pay-1·pay-2)을 넣으면 `missing` 은 pay-3 하나이고 확인한 건수는 3 / 보고에는 pay-3 만 나오고 pay-1·pay-2 는 없다 / `refund.mjs pay-3 ... --orphan` 명령 예시가 있다 / 취소 호출은 core 가 데이터만 받는 순수 함수라 부를 대상이 인자에 없다(호출 0회 단언은 매핑표대로 batch 7 `deps.portone.cancelPayment` 모의 몫이라 여기서 단언하지 않음). V4 전체는 batch 5·6·7 이 남았다 | skip: 기존 export 의 시그니처·이름 변경 없음. 신규 파일 둘이고 새 export 셋(`findUnrecordedPayments`·`orphanCommand`·`formatReport`)은 아직 호출자가 없다(batch 7 이 연결). 읽어 쓰는 기존 심볼은 `refund-rules.mjs` 의 `PAYMENT_ID_PATTERN` 하나이고 고치지 않았다 | 되돌린 줄 2개를 하나씩 따로 시험했다. (1) 필터 `if (recorded.has(payment.id)) continue;` 를 `if (recorded.has(payment.id) && payment.id === undefined) continue;` 로 바꿈 → red, 553개 중 5 실패(모두 reconcile-core.test.mjs). 이름이 보인 것은 `대조 보고 > D1 에 없는 결제만 보고에 나오고 그 결제 아이디를 넣은 --orphan 취소 명령 예시가 붙는다`(`pay-1` 이 보고에 새서 `not.toContain` 실패)와 `대조 보고 > D1 에 없는 결제가 없으면 ...`(`expected length 2 but got 14`) 둘이다. 나머지 셋은 출력이 잘려 이름을 못 봤고 개수 5 는 필터에 기대는 찾기 테스트 셋과 보고 테스트 둘의 합과 맞는다. (2) 명령 조립 `${where}${env} --orphan` 에서 ` --orphan` 을 뺌 → red, 553개 중 3 실패. 이름이 보인 것은 `--local --env dev 대상으로 만든 취소 명령 예시를 ...`·`--remote 대상으로 만든 취소 명령 예시를 ...` 두 건(`orphan: false` 를 받음)이고 나머지 한 건은 이름이 잘려 못 봤다(보고 본 시나리오의 `--orphan` 정규식 단언으로 추정). 판별자는 `reconcile-core.mjs` 단일 파일 Grep 개수(`grep -c` 와 같다)다. (1) 원문 줄은 시험 중 0, 복구 뒤 1. (2) 원문 줄은 시험 중 0, 복구 뒤 1. 둘 다 Edit 로 복구했다. 복구 뒤 주석 쉼표·테스트 제목·보고 줄 머리(`[결제 아이디]`)를 고쳐 최종 green 의 tree 는 `990a8ad7…` 이고 변조 전 첫 green(`ec6cf2e2…`)과 다르다 | 테스트: scripts/ops/reconcile-core.test.mjs ← V4 — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 8·화면 동작 0. 합계 10 이 12 와 다른 이유는 명령 옵션 조립 it.each 두 건이 다섯 종류에 안 들어가기 때문이다. batch 설명이 `--orphan` 명령 예시를 요구하고 실제 `parseRefundArgs` 에 넣어 옵션 이름이 맞는지 보는 형식 계약이라 V4 대응으로 유지했다. 경계값 1 은 페이지 경계에서 겹쳐 오는 같은 결제를 한 번만 세는 케이스이고 5절의 「페이지 끝」 경계에 넣었다<br>테스트 이름: 제목 10개 대조 후 1개 고침. 「...환불 스크립트가 읽으면 그 D1 대상의 --orphan dry-run 이다」 → 「...환불 스크립트의 인자 해석에 넣으면 그 D1 대상의 --orphan dry-run 요청이 된다」(프로그램을 읽는 주체로 세운 문장)<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V4 대응. 대체 협력자는 0개다(순수 함수와 데이터 픽스처). 메인 판단용 약한 후보 둘. (a) 찾기 첫 케이스(세 건 중 한 건)는 보고 본 시나리오 케이스가 같은 `missing` 변이를 잡는다. 다만 `checked` 3 단언은 이 케이스에만 있고 V4 원문이 `missing` 을 직접 말해 유지했다. (b) 대상 정보가 없을 때와 JSON 이 아닐 때 it.each 두 건은 서로 다른 분기(타입 검사와 파싱 예외)를 하나씩 본다<br>주석 문체: 직역·의인화·자리 0건 (쓰는 중에 제목 1건의 의인화 후보와 주석 연결어미 뒤 쉼표 1건을 고쳤다)<br>분할: `reconcile-report.mjs`·`reconcile-report.test.mjs` 를 더해 판정(`reconcile-core`)과 보고(`orphanCommand`·`formatReport`)를 두 파일로 나눴다. 사유는 커밋 규모 훅이 `.test.mjs` 를 프로덕션으로 세어 한 커밋이 270줄이 됐기 때문이다. 동작과 출력 문구는 그대로이고 케이스 12개·전체 553개도 같다(테스트 파일은 41개) |
| 5 | V4 중 batch 5 몫 충족 · unit scripts/ops/reconcile-portone.test.mjs, scripts/ops/reconcile-d1.test.mjs (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 검사 5개 전부. 변조 실행 출력 기준 전체 567개 / 테스트 파일 43개. batch 4 의 553개에서 신규 14개(포트원 8·D1 6)가 늘었고 변조 실행 둘 모두에서 새 파일이 `Test Files 1 failed` 로 잡혀 러너가 새 파일을 읽는 것을 확인했다). V4 원문 대조(batch 5 몫): 모의 `fetchImpl` 이 받은 요청이 두 쪽에 걸쳐 모두 GET 이고 URL 에 `/cancel` 이 없으며 어댑터가 돌려준 객체의 키는 `listPaidPayments` 하나뿐 / D1 읽기는 `select` 로 시작하는 `--command` 한 개 / 요청 본문 모양과 인증 헤더 / 3건에 쪽 크기 2 면 두 쪽을 읽어 3건 / 401 은 상태만 담고 비밀 없음 / `totalCount` 없음·`items` 배열 아님·`maxPages` 초과는 error. 회귀: 손대지 않은 `refund-adapters.test.mjs` 가 통과했고(전체 green 에 포함) `git diff --stat` 로 이 파일의 변경이 0 임을 확인했다. V4 전체는 batch 6·7 이 남았다(기간 해석 / `main` 에서 `deps.portone.cancelPayment` 모의 0회 단언) | 변경한 export: `PORTONE_BASE`(export 추가)·`parseWranglerResults`(신규 export)·`createWranglerD1` 반환 객체에 `query` 추가. 순수 추가다. graphify 는 `graphify explain "createWranglerD1"` 을 메인 체크아웃 그래프와 worktree 그래프에 각각 돌렸고 `get_neighbors refund-adapters.mjs` 도 불렀다. 셋 모두 `No node matching` 이라 그래프가 scripts/ops 를 색인하지 않은 것이다. caller 0 으로 적지 않고 판정 불가로 적는다. 단일 파일 Grep 으로 직접 센 소스 호출자는 `refund.mjs` 의 `createWranglerD1` 1곳(36행 import / 56행 호출)이고 `refund-run.mjs` 는 0건이다. 기존 키·인자·오류 메시지가 그대로라 호환되고 5 이하라 호환 주석은 생략 | 되돌린 줄 2개를 하나씩 따로 시험했다. (1) 목록 조회 요청의 `fetchImpl(url, { headers, signal })` 에 `method: "POST"` 를 더함 → red 이고 567개 중 1 실패. `포트원 결제 목록 조회 > 여러 쪽을 읽어도 요청이 모두 GET 이고 취소 주소가 없으며 어댑터에 취소 함수도 없다` 가 `expected [ undefined, 'GET' ] to include 'POST'` 로 실패했다. 판별자 `method: "POST"` 의 `reconcile-portone.mjs` 단일 파일 Grep 개수는 시험 중 1 / 복구 뒤 0. (2) 쪽 모으기 루프의 종료 조건 `payments.length >= page.totalCount` 를 `payments.length >= 0` 으로 바꿔 첫 쪽만 읽게 함 → red 이고 567개 중 3 실패. 이름이 보인 것은 `3건이 쪽 크기 2 로 나뉘어 있으면 두 쪽을 읽어 3건을 모두 돌려준다`(2건만 받음)와 `maxPages 쪽을 읽고도 totalCount 에 못 닿으면 error 이고 ...`(`expected 'ok' to be 'error'`) 둘이고 나머지 하나는 출력이 잘려 이름을 못 봤다(첫 쪽만 읽으면 호출 횟수 단언이 어긋나는 읽기 전용 테스트로 추정). 판별자 `payments.length >= page.totalCount` 의 같은 파일 Grep 개수는 시험 중 0 / 복구 뒤 1. 둘 다 Edit 로 복구했다. 복구 뒤 주석 몇 줄을 고쳤고 이 기록을 쓰기 전 마지막 green 의 tree 는 `66477e2f…` 로 변조 전 첫 green(`2c56d8e0…`)과 다르다. 못 한 것: `parseWranglerResults` 분리는 동작 불변 리팩터링이라 되돌려서 빨개지는 새 테스트가 없다. 그 방어선은 손대지 않은 `refund-adapters.test.mjs` 의 wrangler 어댑터 6개다 | 테스트: scripts/ops/reconcile-portone.test.mjs ← V4 — 케이스 8개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0. 합계 5 가 8 과 다른 이유는 종류를 못 댄 케이스 3개 때문이다. 읽기 전용 케이스(GET 만 보내고 취소 주소와 취소 함수가 없음)는 V4 원문이 직접 요구해 유지했다. 요청 본문 모양과 인증 헤더 케이스는 문서 원문과 대조하지 못한 가정을 적어 두는 변경 감지 테스트이고 impl 문서 batch 5 절이 지정했다. 401 상태만 담은 error 케이스도 같은 절이 지정했다. 경계값 2 는 쪽 경계(3건에 쪽 크기 2)와 `maxPages` 초과이고 null 빈값 3 은 `storeId` 없음·`totalCount` 없음·`items` 배열 아님이다<br>테스트: scripts/ops/reconcile-d1.test.mjs ← V4 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0. 합계 4 가 6 과 다른 이유는 종류를 못 댄 케이스 2개 때문이다. wrangler 로 읽으면 `select` 한 문장만 보낸다는 케이스는 V4 의 읽기 전용 약속이다. 저장한 파일을 읽는 정상 케이스는 `--d1-json` 경로의 정상 분기다. null 빈값 4 는 JSON 아님과 `success` 거짓 파일을 던지는 2개, `payment_id` 가 문자열이 아닌 행을 던지는 each 2개(wrangler 경로와 파일 경로)다<br>테스트 이름: 제목 14개 대조 걸린 것 없음. 테스트 안 주석 3개는 사실과 어긋나 고쳤다(문체 문제는 아님). 「로컬에서 운영 데이터를 오프라인으로 맞춰 볼 수 있다」 → 「운영 D1 을 직접 부르지 않고 미리 저장해 둔 wrangler 출력으로도 대조할 수 있어야 한다」 / 「포트원이 필터를 거절하거나 아무 결제도 찾지 못할 수 있다」 → 「null 을 그대로 실으면 문서에 없는 값이 요청에 섞인다」 / 「테스트가 그 가정을 고정한다」 → 「가정을 고치면 이 테스트도 같이 고친다」(판단하지 않는 테스트를 주어로 세운 문장)<br>케이스 판단: 시나리오 14개 = 케이스 14개(each 확장 포함) 모두 V4 대응. 대체 협력자는 테스트마다 1개 이하(`fetchImpl` 또는 `exec` 또는 `readFile`)다. 메인 판단용 약한 후보 셋. (a) 401 단독 케이스: 같은 `!response.ok` 분기를 `refund-adapters.test.mjs` 가 `getPayment` 로 이미 본다. 다만 이 목록 조회는 별도 코드라 변이를 따로 문다 (b) 요청 본문 모양: 구현 상수를 되읽는 모양이라 변경 감지 용도다. impl 문서가 지정해 유지 (c) 저장한 파일의 정상 읽기: `parseWranglerResults` 위임을 고정할 뿐이라 가장 약하다<br>주석 문체: 직역·의인화·자리 0건 (위 고친 주석 3건 외에 파일 머리 주석과 오류 문구를 쓴 뒤 다시 읽어 걸린 것이 없었다)<br>분할: impl 문서 2절과 3절이 정한 `reconcile-adapters.mjs`·`reconcile-adapters.test.mjs` 를 `reconcile-portone.mjs`·`reconcile-portone.test.mjs`(포트원 목록 조회)와 `reconcile-d1.mjs`·`reconcile-d1.test.mjs`(D1 읽기)로 나눠 만들었다. 사유는 커밋 규모 훅이 `.test.mjs` 를 프로덕션으로 세어 한 파일에 담으면 한 커밋이 200줄을 넘기 때문이다. 동작과 시나리오는 그대로다. 커밋은 셋이다. (가) `refund-adapters.mjs` 31줄 (나) `reconcile-portone.mjs`·`reconcile-portone.test.mjs` 164줄 (다) `reconcile-d1.mjs`·`reconcile-d1.test.mjs` 80줄. batch 7 은 `createPortoneLister` 를 `./reconcile-portone.mjs` 에서 `readD1RowsViaWrangler`·`readD1RowsFromFile` 을 `./reconcile-d1.mjs` 에서 import 한다 |
| 6 | V4 중 batch 6 몫 충족 · unit scripts/ops/reconcile-args.test.mjs (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 검사 5개 전부. 신규 케이스 16개가 늘어 전체 583개 / 테스트 파일 44개다. 변조 실행 출력에서 새 파일이 `Test Files 1 failed` 로 잡혀 러너가 읽는 것을 확인했다). V4 원문 대조(batch 6 몫 / 매핑 표 시나리오 열): `--local`/`--remote` 가 정확히 하나여야 한다 → 둘 다 주거나 하나도 안 주면(`--d1-json` 을 줘도) 거절하고 각각 하나만 주면 `args.target` 이 그 값이다 / 그 값이 명령 예시의 대상이 된다 → `args` 의 `target`·`wranglerEnv` 가 batch 4 의 `formatReport` 가 받는 `d1Target` 과 같은 모양이다(둘을 잇는 단언은 batch 7 몫) / 기간 경계 `from >= until` 거절 → 같은 시각은 거절하고 1초 앞이면 통과하며 기본 종료 시각 이후의 `from` 도 거절 / `until` 기본은 10분 앞 → `now` 05:00 이면 04:50. V4 전체는 batch 7 이 남았다(`main` 끝에서 끝까지와 `deps.portone.cancelPayment` 0회 단언) | skip: 신규 파일이고 기존 export 의 시그니처·이름 변경이 없다. 새 export `parseReconcileArgs` 는 아직 호출자가 없다(batch 7 이 연결). `refund-rules.mjs` 의 `ENV_NAME_PATTERN` 은 비공개 상수라 export 를 더하려면 batch 밖 파일을 고쳐야 해서 같은 식을 복사하고 주석으로 짝을 밝혔다 | 되돌린 줄 2개를 하나씩 따로 시험했다. (1) `from.getTime() >= until.getTime()` 의 `>=` 를 `>` 로 바꿨다. red 이고 581개 중 1 실패다. `대조 스크립트 인자 해석 > --from 이 --until 과 같은 시각이면 거절하고 1초 앞서면 통과한다` 가 `expected true to be false` 로 실패했다. 판별자 `from\.getTime\(\) >= until\.getTime\(\)` 의 단일 파일 Grep 개수는 시험 중 0. (2) `DEFAULT_UNTIL_LAG_MS` 를 `10 * 60 * 1000` 에서 `0` 으로 바꿨다. red 이고 581개 중 2 실패다. `--until 을 안 주면 종료 시각은 현재보다 10분 앞이다`(기대 `04:50` 받은 값 `05:00`)와 `--until 을 안 줬을 때 --from 이 기본 종료 시각 이후이면 거절한다` 다. 판별자 `DEFAULT_UNTIL_LAG_MS = 10 \* 60 \* 1000` 의 같은 파일 Grep 개수는 시험 중 0. 둘 다 Edit 로 복구했고 두 판별자의 합산 개수가 2 임을 확인했다. 복구 뒤 green 의 tree 가 변조 전 첫 green 과 같다(`5ded7f5e…`). 이 시험 뒤에 주석 한 줄과 테스트 둘(상점 아이디 제목 고침 · 대상 it.each 추가)을 바꿔 최종 green 의 tree 는 `d5785347…` 이다. 못 한 것: 대상 it.each(local·remote)는 `target` 계산을 한쪽으로 굳히는 변조를 따로 시험하지 않았다 | 테스트: scripts/ops/reconcile-args.test.mjs ← V4 — 케이스 16개(it.each 확장 포함) / 경계값 2·단위 변환 3·판정 순서 0·null 빈값 5·화면 동작 0. 합계 10 이 16 과 다른 이유는 종류를 못 댄 케이스 6개 때문이다. 경계값 2 는 `from`·`until` 같은 시각 쌍과 기본 종료 시각 이후의 `from` 이다. 단위 변환 3 은 시간대 있는 시각의 UTC 변환 · 기본 10분 · 시간대 없는 시각 거절이다. null 빈값 5 는 `--from` 없음 · 대상 하나도 안 줌 · 날짜 모양이 아님 · `PORTONE_API_SECRET` 없음 · `--store` 없을 때 환경 변수 기본값이다<br>테스트 이름: 제목 16개 대조 후 1건 고침. 쓰는 중에 「상점 아이디는 %s」(조각 제목)를 행마다 입력 조건과 결과가 있는 완결 문장 둘로 바꿨다<br>케이스 판단: 시나리오 16개 = 케이스 16개 모두 대응. 종류를 못 댄 6개 가운데 대상 it.each 2개와 둘 다 주면 거절 1개는 V4 매핑 표 시나리오(`--local`/`--remote` 정확히 하나 · 그 값이 명령 예시의 대상)를 직접 받는다. 나머지 셋은 V4 원문 밖이라 메인 판단용 약한 후보다. (a) `--store` 가 환경 변수보다 앞서는 행은 impl 문서 batch 6 절의 `PORTONE_STORE_ID` 기본값 약속이다. 상점 아이디가 빠지면 같은 계정의 다른 상점 결제가 취소 후보로 나올 수 있어 남겼다. (b) `--env` 형식 거절과 (c) `--help` 는 impl 문서 batch 6 절 케이스 목록이 지정했다. 대체 협력자는 0개다(순수 함수와 `Date` 값)<br>주석 문체: 직역·의인화·자리 0건 (쓰는 중에 「Date 가 UTC 자정으로 읽는다」(판단하지 않는 것을 주어로 세움)를 「날짜만 적은 값을 new Date 에 넣으면 UTC 자정이 된다」로 고쳤다)<br>분할: 없음. 한 커밋에 `reconcile-args.mjs` 85줄 + `reconcile-args.test.mjs` 102줄 = 187줄 |
| 7 | V4 충족 (batch 4·5·6·7 합산) · unit scripts/ops/reconcile-payments.test.mjs (`gate_verify.sh --base origin/feat/payment-launch-task-4` green 검사 5개 전부. 신규 케이스 8개가 늘어 전체 591개 / 테스트 파일 45개다. 변조 실행 출력에서 새 파일의 케이스가 실패로 잡혀 러너가 읽는 것을 확인했다). V4 원문 전체 대조. 모의 포트원 3개와 모의 D1 2개를 넣으면 D1 에 없는 1개만 출력에 나온다 → `reconcile-core.test.mjs` 첫 케이스(`missing` 이 pay-3 하나이고 확인 건수 3) · `reconcile-report.test.mjs` 본 시나리오(보고에 pay-3 만 나오고 pay-1·pay-2 는 없음) · `reconcile-payments.test.mjs` 첫 케이스(`main` 에 포트원 3건과 D1 2건을 넣으면 출력에 pay-3 만 나오고 종료 코드 0). 취소 호출은 어디에도 일어나지 않는다 → `reconcile-payments.test.mjs` 둘째 케이스(`deps.portone.cancelPayment` 모의 0회와 목록 조회 한 번을 양성 대조로 함께 단언) · `reconcile-portone.test.mjs`(요청이 모두 GET / URL 에 `/cancel` 없음 / 어댑터 객체에 취소 함수 없음) · `reconcile-d1.test.mjs`(D1 에는 `select` 한 문장). 출력에 그 결제 아이디를 넣은 `--orphan` 취소 명령 예시가 있다 → `reconcile-report.test.mjs`(`refund.mjs pay-3 .*--orphan` 이 있고 환불 스크립트의 인자 해석에 넣으면 `orphan: true` 인 dry-run 요청이 된다) · `reconcile-payments.test.mjs` 첫 케이스(`/refund\.mjs pay-3 .*--remote --orphan/`). 위 batch 4 · 5 · 6 의 gate 는 각 행에 적었고 batch 7 의 래퍼 green 이 전체를 다시 돌렸다 | skip: 신규 파일이고 기존 export 의 시그니처·이름 변경이 없다. 새 export `main` 은 호출자가 없다(직접 실행 가드로만 돈다). import 한 기존 심볼 여덟 개는 읽기만 했다 | 되돌린 줄 2개를 하나씩 따로 시험했다. (1) `findUnrecordedPayments(listed.payments, d1Rows)` 를 `findUnrecordedPayments([], d1Rows)` 로 바꿨다(D1 에 없는 결제를 보고에 넣는 연결을 끊음). red 이고 591개 중 1 실패다. `결제 대조 진입점 > 포트원 결제 세 건 중 D1 에 없는 한 건만 --orphan 명령 예시와 함께 출력하고 종료 코드 0 으로 끝난다` 가 `expected '대조 기간 ... 포트원 결제 완료 0건을 D1 과 맞춰 봤다.' to contain 'pay-3'` 로 실패했다. 판별자 `findUnrecordedPayments\(listed\.payments, d1Rows\)` 의 단일 파일 Grep 개수는 시험 중 0. (2) 읽기 경로 선택 `args.d1JsonPath !== null ?` 의 `!==` 를 `===` 로 바꿨다. red 이고 591개 중 3 실패다. `--d1-json 을 주면 저장한 파일로만 D1 을 읽는다` 와 `--d1-json 을 안 주면 wrangler 로만 D1 을 읽는다` 두 건은 이름을 봤고 나머지 한 건은 출력이 잘려 이름을 못 봤다(wrangler 읽기가 던지는 케이스로 추정). 판별자 `args\.d1JsonPath !== null \?` 의 같은 파일 Grep 개수는 시험 중 0. 둘 다 Edit 로 복구했고 두 판별자의 합산 개수가 2 임을 확인했다. 복구 뒤 green 의 tree 가 변조 전 첫 green 과 같다(`4fb1d7c6…`) | 테스트: scripts/ops/reconcile-payments.test.mjs ← V4 — 케이스 8개(it.each 확장 포함) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0. 합계 3 이 8 과 다른 이유는 종류를 못 댄 케이스 5개 때문이다. 끝에서 끝까지 출력 케이스와 취소 0회 케이스는 V4 원문이 직접 요구하는 연결 단언이다. 읽기 경로 선택 2개와 `--help` 는 impl 문서 batch 7 절 케이스 목록이 지정했다. 판정 순서 1 은 인자 오류가 외부 호출보다 먼저 끝나는 케이스다. null 빈값 2 는 읽지 못한 것을 빈 목록으로 보고하지 않는 두 외부 실패(포트원 오류와 D1 예외)다<br>테스트 이름: 제목 8개 대조, 걸린 것 없음. 구현 이름(`fromFile`·`viaWrangler`)은 제목에 쓰지 않고 행 이름을 「저장한 파일」·「wrangler」 로 썼다<br>케이스 판단: 시나리오 8개 = 케이스 8개 모두 V4 또는 impl 문서 batch 7 절 케이스 목록 대응. 대체 협력자는 테스트마다 둘(포트원과 D1)이다. 취소 함수 모의는 포트원 협력자의 메서드라 따로 세지 않았다. 호출 0회를 보는 관측용이고 상한 예외는 쓰지 않았다. 메인 판단용 약한 후보 둘. (a) 둘째 케이스는 조회 기간 전달과 취소 0회 두 단언을 한 테스트에 묶었다. 둘 다 「포트원에 읽기만 한다」는 한 결과로 읽어 합쳤다. 나눠야 한다고 보면 둘로 쪼갠다 (b) `--help` 는 V4 원문 밖이다<br>주석 문체: 직역·의인화·자리 0건 (쓰는 중에 걸린 표현이 없었다. 머리말과 오류 문구도 쓴 뒤 다시 읽었다)<br>분할: 없음. 한 커밋에 `reconcile-payments.mjs` 98줄 + `reconcile-payments.test.mjs` 87줄 = 185줄 |

- 리뷰 수정 1회차: 목록 조회 페이지 루프가 모은 개수가 `totalCount` 에 못 미쳤는데 빈 쪽을 받으면 더 읽지 않고 "빈 쪽을 돌려줬다" error 로 끝나게 고치고(`reconcile-portone.test.mjs` 에 빈 쪽 케이스 1건), `reconcile-payments.mjs` 머리말에 날짜만 적은 `--from`·`--until` 이 UTC 자정(한국 오전 9시)이라는 점과 `+09:00` 시각 안내를 더했다. `webhookOutcome.ts` 주석 두 곳은 사실에 맞췄다(500 은 저장소 예외도 포함 / 구매 행 없음은 `--orphan` 취소와 취소가 먼저 온 좁은 경주 두 경우이고 후자는 환불 시각이 빠짐). 이 파일은 주석만 고쳤고 동작은 그대로다. `paymentWebhookOutcome.test.ts` 에 저장소가 `markPurchaseRefunded` 에서 예외를 던지면 `processWebhook` 이 200 으로 바꾸지 않고 reject 하는 케이스 1건을 더했다.
- 리뷰 수정 2회차: 목록 조회의 끝을 `totalCount` 대신 "받은 쪽이 쪽 크기보다 작으면 끝"으로 바꿨다. 포트원 문서가 `PageInfo` 를 "반환된 페이지 결과 정보"라고만 적어 `totalCount` 가 전체 건수인지 쪽 단위인지 알 수 없고 쪽 단위면 첫 쪽에서 멈춰 뒤쪽 결제를 놓친다. 1회차의 빈 쪽 error 케이스는 지우고 꽉 찬 두 쪽 뒤 빈 쪽에서 끝나는 케이스와 `totalCount` 가 쪽 단위로 와도 짧은 쪽까지 읽는 케이스를 더했다.

## N. Notes

- 착수 지점: `dbc5e5a` (`origin/feat/payment-launch-task-4` 와 같은 커밋이다. TASK-4 의 `markPurchaseRefunded` / 환불 행 기준 `isUnlocked` / 환불 스크립트와 `--orphan` 이 이미 들어 있다). `git rev-parse --short HEAD` 로 확인했다.
- 이 문서를 쓰는 동안 포트원 문서 도구(MCP)와 WebFetch 권한이 거부돼 포트원 스펙을 원문으로 확인하지 못했다. 쓴 이름과 요청·응답 모양의 출처는 task 명세와 기존 코드(`portoneClient.ts` / `refund-*.mjs` / 기존 테스트)와 학습 지식이다. 머지 전에 사람이 확인한다(판정 요약 미결 사안 1행).
- 응답 코드 표(판정 요약 2): 서명 실패 400 / 포트원 조회 401·403·408·429·5xx·네트워크 오류 500 / 조회 404·JSON 아님·판정 거절·구매 행 없음 200 / 본문 64KB 초과 413 / 포트원 설정이 아니면 404.
- 순서: batch 1 -> 2 는 이어서 해야 한다(batch 1 이 임시 가드를 두고 batch 2 가 지운다). batch 3 은 독립이다. batch 4·5·6 이 끝나야 7 을 시작한다.
- TASK-6 체크리스트에 넘길 것: 포트원 콘솔 웹훅에 취소 이벤트를 켜는 일 / 테스트 키로 결제한 뒤 콘솔에서 취소해 D1 `refunded_at` 이 채워지고 결과 페이지가 잠기는지 보는 일 / 대조 스크립트를 처음 `--remote` 로 돌리는 일(사용자 승인 뒤).
- 발견(TASK-4 쪽): `refund-run.mjs` 의 `describeTarget` 이 `customData` 키를 `productId`·`targetId` 로 읽는다(미결 사안 2행). 이번 task 는 고치지 않는다.
- qmd 가 보여 주는 테스트 경로(`...-test.ts`)는 점이 대시로 바뀐 슬러그이고 실제 파일은 `*.test.ts` 다. task 의 `paymentWebhookOutcome-test.ts` 도 같은 현상이다.
