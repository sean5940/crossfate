<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: active
epic-key: fortune-calendar
task-id: TASK-3
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 구매 저장소에 기간 키·멤버 칸과 스냅숏을 더하고 결제 시작 때 서버 시각의 기간으로 결제 확인 전 행을 만들거나 다시 쓴다

## 판정 요약

- 만드는 것: 여덟 batch 다.
  - batch 1은 세 저장소가 같이 쓰는 순수 규칙(`purchase-rules.ts`)이다.
  - batch 2~4는 메모리·D1·파일 구현의 일곱 메서드를 스텁에서 실제 동작으로 채운다. 세 구현이 같은 단언을 도는 공용 계약 테스트(`period-cases.ts`)와 세 상품 행을 섞은 기존 판정 회귀 테스트(`mixed-product-cases.ts`)를 함께 붙인다.
  - batch 5는 `products.ts`·`release.ts` 실제 구현이다.
  - batch 6은 `payment-requester.ts` 실제 구현이다.
  - batch 7은 `startPeriodPurchase`(week-deep·year-deep)·`precheckPeriodPayment`·`confirmPeriodPayment` 다.
  - batch 8은 전체 회귀 확인이다.
  - 인수 테스트(TC-005·022)는 고치지 않는다. 이미 있는 `startPeriodPurchase`·`createPendingPeriodPurchase` 시그니처를 그대로 만족시킨다.
- 지금 판정할 것:
  - (a) 메인이 판정한 외부 전제 둘을 "예"로 두고 `reused` 갈래를 구현한다. 하나는 기존 결제 시작이 구매 행을 만들지 않는다는 것이다. 다른 하나는 포트원이 한 paymentId 를 한 번만 승인하고 미승인 paymentId 로는 재시도를 받는다는 것이다. 둘째 전제는 공식 문서 구절을 검색 스니펫으로만 확인했고 원문 페이지를 직접 열람하지 못했다. 사람이 원문(https://developers.portone.io/opi/ko/integration/start/v2/checkout?v=v2 의 "같은 paymentId에 대해 여러 번의 결제 시도가 가능하나 최종적으로 결제에 성공하는 것은 단 한 번만 가능합니다.")으로 재확인한다. batch 6이 `payment-requester.ts` 머리 주석의 "미확인" 문장을 이 근거(문서 URL·구절)와 "원문 직접 열람 전" 표기로 바꾼다. task 3절은 "아니면 spec_gap" 이라 했으므로 원문이 반대면 batch 2~4의 `reused` 갈래와 batch 7을 되돌려야 한다.
  - (b) 구매 행 id 는 ASCII 다. 기존 `newId(crypto.getRandomValues(new Uint8Array(6)))`(`lib/db/types.ts:98` 의 base64url 과 `lib/db/d1.ts:61-63` 의 `freshId`)와 같은 식으로 만든 8글자 `[A-Za-z0-9_-]` 다. `PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/`(`lib/payment/confirm.ts:27`)를 통과한다. 새 id 생성기를 만들지 않고 이 식을 `purchase-rules.ts` 의 `newPurchaseId()` 한 곳에 둔다.
  - (c) task·ADR 이 정하지 않은 값을 가정으로 정했다. `group-deep` 갈래는 TASK-13 몫이라 `ko` 로캘·열린 단계에서도 `invalid_input` 을 돌려준다(A5). 결제창 `orderName` 은 "운세 달력 이번 주 상세"·"운세 달력 올해 상세" 로 둔다(A6). 대상(궁합·결과) 존재 확인은 `startPeriodPurchase` 에 두지 않고 서버 액션(TASK-7)에 남긴다(A4). 결제 요청기가 던지면 `store_failed` 로 낸다(A7). 파일 저장소의 기간 행 키는 `period:<구매 id>` 다(A8).
  - (d) V2~V5 는 task 가 `[static]` 으로 적었으나 실제 수단은 vitest 단위 테스트라 게이트 칸에는 `unit` 으로 적는다. V6 만 `static` 이다.
  - (e) 지난 시도(PR #129 첫 판)를 막은 두 가지는 TASK-18(PR #132)이 인수 테스트를 고쳐 풀었다. TC-fortune-calendar-005 는 이제 단계를 연 채 대상이 있는 궁합으로 부르고, 도우미 `seedPeriodRowsThroughStore` 는 결제 확인 전 행을 `findById` 로 읽고 `findPeriodPurchase` 는 결제 확인 뒤에만 부른다. 그래서 이 task 의 구현(판정 차례와 결제 확인 전 행에 null 을 내는 고르기 규칙)을 바꾸지 않고 V1 이 통과한다. 이 브랜치는 TASK-18 머지 전 에픽 끝에서 잘렸고 무인 경로에 병합 명령이 없어 에픽 끝을 다시 합치지 않았다. 바뀐 파일이 겹치지 않아 PR 은 그대로 병합된다. V1 은 TASK-18 의 테스트 파일을 얹은 임시 사본에서 돌렸다(6절 batch 8).
  - (f) 포트원 확인(TASK-0a 대응표 행 22)은 task 3절대로 TASK-7 머지 전 사람 확인으로 옮겨졌다. 이 PR 에서 판정할 것은 아니다.
- 남은 위험:
  - 운영 D1 에 0006 이관이 먼저 적용돼야 한다. `toRecord`·`PURCHASE_COLUMNS` 가 `period_key`·`viewer_result_id` 를 읽으므로 0006 적용 전 운영에 올리면 기존 구매 조회가 `no such column` 으로 깨진다(AGENTS.md 배포 규칙). 배포 순서는 TASK-0a·TASK-10 몫이나 이 task 의 읽기 변경이 그 순서에 걸린다.
  - D1 `insert … on conflict (표현식 목록) where … do nothing` 문법을 `node:sqlite` 가 받는지는 batch 3에서 처음 확인한다. 거절하면 5절 R2 의 대안으로 간다.
  - 포트원 둘째 전제는 원문 직접 열람 전이다((a)). 사람 확인은 TASK-7 머지 전에 받는다((f)). "아니오" 면 이 task 와 TASK-7 이 spec_gap 으로 돌아간다.
  - 개발용 결제 모드·설정 불완전 모드에서 결제 요청기는 던지고 `startPeriodPurchase` 는 `store_failed` 를 낸다(A7). 모드별 화면 갈래는 TASK-7 이 서버 액션에서 정한다.
  - graphify 는 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 MCP 가 hook 으로 막혀 쓰지 못했다. 이 세션은 Bash 도 거부돼 `verify_gate_mapping.py` 를 돌리지 못했다. 4절을 손으로 대조했고 워커가 첫 batch 전에 `GATE_MAPPING` 을 돌려 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | 포트원 확인과 개발용 모드 갈래는 TASK-7 몫으로 옮겨졌다(남은 위험), 도우미 불일치는 TASK-18 이 풀었다((e)) |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0a.md` 2.2(ADR-0006 2절)·3.2(6절)와 `context/TASK-0b.md` 의 TC-fortune-calendar-005·022 다. 이 task 는 스텁의 시그니처를 바꾸지 않고 함수 몸체만 채운다. `PurchaseRecord`·`PurchaseStore`·`PendingPeriodPurchase` 등 타입은 TASK-0a 가 이미 넓혀 두었다(`purchase-store.ts:37-133`).
- A2: 기간 행 유일성 규칙은 `purchases_period_uq`(`migrations/0006_fortune_calendar.sql:49`)와 글자까지 같다. 키는 `(product, subject, period ?? "", viewerResultId ?? "")` 이고 색인에 드는 행은 `period_key is null or refunded_at is null` 이다. 환불 처리 중(`refund_claimed_at` 만 있음)인 행은 아직 환불되지 않은 행이다.
- A3: 결제 확인 전 행의 `payment_id` 는 null 이다. D1 의 부분 유일 색인 `purchases_payment_id_unique` 때문에 빈 문자열을 넣으면 안 된다(`support/purchase-stores.ts:12` 가 같은 이유를 적었다). `paid_at` 은 비울 수 없는 칸(`0006:19`)이라 `startedAt` 을 넣고 결제 확인 때 결제 확인 시각으로 덮는다.
- A4: 대상(궁합·결과) 존재 확인은 `startPeriodPurchase` 에 두지 않는다. 인수 테스트 005 는 `m-fc-x` 를 어떤 저장소에도 넣지 않은 채 `started` 를 기대한다(`week-start-purchase.test.ts:34-46`). `StartPeriodPurchaseDeps` 에도 읽기 저장소가 없다. 기존 `unlockCore` 가 이미 `targetExists` 를 서버 액션 쪽에서 부르는 구조(`lib/unlock.ts:55-57`)라 TASK-7 의 액션이 `startPeriodPurchase` 앞에서 같은 확인을 한다. 그래서 `not_found` 갈래는 이 task 에서 어떤 입력으로도 나오지 않는다. group-deep 의 그룹 없음은 TASK-13 이다.
- A5: `group-deep` 은 `isPeriodProduct` 를 통과하지만 `viewerResultId`·그룹 존재·`forbidden`·`solo_group` 은 이 task 가 구현하지 않는다(task 2절). 로캘·단계 검사를 먼저 둔다. 인수 테스트 `non-korean-hidden.test.ts:273-281` 이 group-deep 의 비한국어 로캘에 `not_korean` 을 기대하기 때문이다. `ko` 이고 단계가 열린 group-deep 에는 `invalid_input` 을 돌려준다. 결제 요청도 행 생성도 하지 않는다. 코드 주석에 "TASK-13 이 이 줄을 대체한다" 고 적는다.
- A6: `orderName` 상수는 `products.ts` 에 `PERIOD_ORDER_NAME_KO = { "week-deep": "운세 달력 이번 주 상세", "year-deep": "운세 달력 올해 상세" }` 로 둔다. UXDR-0006 이 결제창 주문명을 정했는지 이 세션은 입력에서 확인하지 못했다. TASK-7 이 결제 화면 문구를 정하면서 바꾼다.
- A7: 결제 요청기(`requestSinglePayment`)가 던지면 `startPeriodPurchase` 는 `store_failed` 를 돌려준다. `StartPeriodPurchaseErrorCode` 에 결제 실패 갈래가 없고 TASK-0a 가 정한 목록을 이 task 에서 바꾸지 않는다. 이미 만든 결제 확인 전 행은 지우지 않는다. 다음 시작이 `reused` 로 다시 쓴다. 실제 `getPaymentRequester()` 는 `readPaymentConfig()`(`lib/payment/env.ts:18`)가 `portone` 모드일 때만 `storeId`·`channelKey` 를 채운 `CheckoutRequest` 를 돌려준다. `dev`·`misconfigured` 모드는 원인을 밝힌 오류를 던진다. `customData` 는 빈 문자열이다. 승인 시 대조는 TASK-7 이 구매 행 id 로 한다.
- A8: 파일 저장소 키. luck-deep·match-deep 행은 기존 `${productId}:${targetId}` 키를 그대로 쓴다. 세 상품 행은 한 상품·대상에 기간·멤버마다 여러 행(환불된 행 포함)이 들 수 있어 `period:<구매 id>` 키로 같은 `store.json` 의 `purchases` 객체에 담는다. `lib/db/file.ts` 는 읽을 때 `...p` 로 모르는 칸을 보존하고(`file.ts:40-48`) 되쓸 때 최상위 `readings`·`matches`·`purchases` 만 쓴다(`file.ts:49-53`). 그러므로 스냅숏은 `store.json` 최상위에 두지 않고 별도 파일 `<dir>/period-deep-snapshots.json` 에 둔다. 최상위에 새 키를 두면 `lib/db/file.ts` 의 다음 쓰기에서 사라진다. 고른 키 꼴은 `file-purchase-store.ts` 머리 주석에 적는다.
- A9: 정렬 기준 시각. `listPeriodPurchases` 정렬(기간 내림차순 · 같은 기간은 `paid_at` 오름차순)은 D1·파일에서 `paid_at` 칸을 쓴다. 메모리 구현은 `PurchaseRecord` 에 이 칸이 없으므로 내부 맵 `sortTimes` 에 `startedAt` 을 두고 결제 확인 때 바꾼다. 메모리 seed 의 결제 확인 전 행은 시각을 알 수 없어 같은 기간 안에서 결제 확인 행보다 뒤에 두고 같은 종류끼리는 seed 순서를 지킨다. 계약 테스트는 결제 확인 행끼리의 순서만 단언한다.
- A10: 열람 시각이 있는 환불 행은 공개 메서드로 만들 수 없다(`markOpened` 뒤 `claimRefund` 는 `opened` 를 돌려준다). 계약 테스트 (라) 의 "열람 시각 있는 환불 행" 변형은 `seedPeriod` 옵션(메모리는 생성자 seed 로 D1은 `insert` 로)이 있는 구현에서만 돌린다. 파일 구현은 "열람 시각 없는 환불 행" 변형만 돈다. 인수 테스트 `week-restart-stores.test.ts:126-127` 이 같은 방식으로 다룬다.
- A11: 이 task 는 새 화면을 띄우지 않는다. 컨테이너 대안 판정은 해당 없음이다.

## 2. 영향 파일

신규 파일의 디렉터리(`apps/web/server/purchases/__tests__/support/`·`apps/web/server/fortune-calendar/`)는 실재를 확인했다. qmd codebase 인덱스가 worktree 경로를 내지 않아 모든 파일을 worktree 에서 직접 읽어 확인했다. 출처는 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/purchases/purchase-rules.ts` | 수정 | 세 구현이 같이 쓰는 순수 규칙 추가: `isStoredProduct`·`isPeriodProductValue`·유일 키와 살아 있는 행 판정·`pickPeriodPurchase`(ADR-0006 고르기 규칙)·정렬 비교·`newPurchaseId()`. 타입은 `import type` 만 쓴다(머리 주석 규칙) | read |
| `apps/web/server/purchases/__tests__/purchase-rules.test.ts` | 수정 | 위 순수 규칙의 경계 단위 테스트 | read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 수정 | 일곱 메서드 구현 · seed 중복 거절 · `backfillOpenedAt` 를 두 상품으로 거르기 · `failNext` 대상 확인 | read |
| `apps/web/server/purchases/__tests__/memory-purchase-store.test.ts` | 수정 | 공용 계약 테스트 등록 · seed 에 살아 있는 중복 둘 거절 · 섞은 상품 회귀 등록 | read |
| `apps/web/server/purchases/__tests__/support/period-cases.ts` | 신규 | 세 구현이 같이 도는 기간 행 계약 사례(V2·V3). `registerPeriodCases(label, empty, options)` | read |
| `apps/web/server/purchases/__tests__/support/mixed-product-cases.ts` | 신규 | luck-deep·match-deep 에 세 상품 행을 섞은 seed 로 `backfillOpenedAt`·`listPurchaseTimes`·`findBySubject` 기대값을 단언하는 공용 사례(V5) | read |
| `apps/web/server/purchases/d1-purchase-store.ts` | 수정 | `PURCHASE_COLUMNS` 에 두 칸 추가 · `toRecord` 가 세 상품도 읽게 · 일곱 메서드의 SQL | read |
| `apps/web/server/purchases/__tests__/d1-purchase-store.test.ts` | 수정 | `rowOf` 에 `period_key`·`viewer_result_id` 칸 추가 · 계약 사례와 섞은 상품 사례 등록 · D1 SQL 한정 시험(`on conflict` 대상이 유일 색인과 같은 칸·조건) | read |
| `apps/web/server/purchases/file-purchase-store.ts` | 수정 | `StoredPurchase` 에 두 칸 · `toRecord` 확대 · `period:<id>` 키 행 · 스냅숏 별도 파일 · 머리 주석에 키 꼴 | read |
| `apps/web/server/purchases/__tests__/file-purchase-store.test.ts` | 수정 | 계약 사례와 섞은 상품 사례 등록 · `lib/db/file.ts` 가 `period:` 행을 읽고 되써도 칸이 남는 시험 | read |
| `apps/web/server/fortune-calendar/products.ts` | 수정 | 스텁 다섯(`periodKeyOf`·`isPeriodProduct`·`isKoreanLocale`·`isCurrentPeriod`·주문명 상수 추가)을 채운다. `PaidMarker`·`formatPaidMarker`·`parsePaidMarker`·`periodReturnPath` 는 TASK-7 이라 스텁 유지 | read |
| `apps/web/server/fortune-calendar/products.test.ts` | 신규 | 기간 키 경계(월요일 00:00 KST 전후와 연말 연초) · 로캘 · `isCurrentPeriod` | read |
| `apps/web/server/fortune-calendar/release.ts` | 수정 | `releasedPhases`·`isPhaseReleased`·`phaseOf` 구현. Worker 바인딩 다음 `process.env` 순서(`lib/payment/env.ts` 와 같은 패턴) | read |
| `apps/web/server/fortune-calendar/release.test.ts` | 신규 | `FORTUNE_CALENDAR_PHASES` 다섯 입력과 되돌리기(V4 앞부분) | read |
| `apps/web/server/fortune-calendar/payment-requester.ts` | 수정 | 실제 `getPaymentRequester`(포트원 모드 값 채움)와 머리 주석 "미확인" 문장 교체 | read |
| `apps/web/server/fortune-calendar/payment-requester.test.ts` | 신규 | 포트원 모드 값 채움 · dev·불완전 모드 던짐 · 빌링키·정기 결제 메서드 부재 | read |
| `apps/web/server/fortune-calendar/start-purchase.ts` | 수정 | `startPeriodPurchase`(week·year) · `precheckPeriodPayment` · `confirmPeriodPayment` · 기본 deps | read |
| `apps/web/server/fortune-calendar/start-purchase.test.ts` | 신규 | V4 뒷부분과 V3 의 precheck 줄: 단계 닫힘 · 비한국어 · 산 기간 · 결제 확인 전 행 재사용 · store 실패 · confirm | read |

**손대지 말 것**:
- `apps/web/migrations/0006_fortune_calendar.sql` 과 다른 이관 파일(TASK-0a 몫이고 적용된 파일은 고치지 않는다).
- `apps/web/lib/db/d1.ts` 의 `recordPurchase` SQL(TASK-0a 가 배포 순서 0 꼴로 고친 것)과 `apps/web/lib/db/file.ts`.
- `findBySubject`·`backfillOpenedAt`·`listPurchaseTimes` 의 동작과 인자 꼴(`PremiumProduct`). 메모리·파일의 `backfillOpenedAt` 는 `toRecord` 확대 때문에 두 상품 조건을 새로 더하되 결과는 지금과 같아야 한다.
- `PremiumProduct`·`PREMIUM_PRODUCTS`. 넓히면 `open-report.ts:55` 의 `isOpenInput` 이 새 상품을 받는다(TASK-0a A6).
- `test/acceptance/**`·`integration_test/acceptance/**` 전부.
- 서버 액션·결제 복귀 경로(`apps/web/app/actions.ts`·`app/api/payment/return/**`)와 `PaidMarker`·`periodReturnPath`(TASK-7).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 세 저장소가 같이 쓰는 순수 규칙 | `server/purchases/purchase-rules.ts` · `server/purchases/__tests__/purchase-rules.test.ts` | `purchase-rules.test.ts`: 고르기 규칙 세 갈래(열람한 행 중 가장 이른 열람 시각 / 없으면 가장 이른 결제 확인 / null) · 환불·결제 확인 전 제외 · 정렬(기간 내림차순 · 같은 기간 `paid_at` 오름차순) · 유일 키(null 기간 행은 항상 살아 있고 환불된 기간 행은 빠짐) · `newPurchaseId` 가 `[A-Za-z0-9_-]{8}`. 결함 종류: 판정 순서·경계값·null 빈값 |
| 2 | 메모리 구현과 공용 계약 테스트 | `server/purchases/memory-purchase-store.ts` · `server/purchases/__tests__/memory-purchase-store.test.ts` · `server/purchases/__tests__/support/period-cases.ts` · `server/purchases/__tests__/support/mixed-product-cases.ts` | 메모리 위에서 계약 사례 전부(created·reused·already_bought·환불 뒤 created · 기간 또는 멤버만 다르면 created · `Promise.all` 두 호출이 하나의 행 · 칸 불변 · 정렬 · 스냅숏 두 번째 불변) · seed 중복 거절 · 섞은 상품 회귀 |
| 3 | D1 구현 | `server/purchases/d1-purchase-store.ts` · `server/purchases/__tests__/d1-purchase-store.test.ts` | `numberedD1()`(0006 적용) 위에서 같은 계약 사례와 섞은 상품 사례. `on conflict` 문장이 `PURCHASES_PERIOD_UNIQUE_INDEX` 와 같은 칸·조건인지 SQL 글자 단언 |
| 4 | 파일 구현 | `server/purchases/file-purchase-store.ts` · `server/purchases/__tests__/file-purchase-store.test.ts` | 임시 디렉터리 위에서 같은 계약 사례와 섞은 상품 사례 · `lib/db/file.ts` 가 `period:` 행을 읽고 되써도 칸이 남는지 |
| 5 | 기간 상품 규칙과 단계 표지 | `server/fortune-calendar/products.ts` · `server/fortune-calendar/products.test.ts` · `server/fortune-calendar/release.ts` · `server/fortune-calendar/release.test.ts` | `periodKeyOf` 경계(2026-10-18 23:59:59 KST 와 2026-10-19 00:00:00 KST · 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST) · `isKoreanLocale` 은 `ko` 만 · `releasedPhases` 다섯 입력과 되돌리기. 결함 종류: 경계값·null 빈값 |
| 6 | 결제 요청기 | `server/fortune-calendar/payment-requester.ts` · `server/fortune-calendar/payment-requester.test.ts` | 포트원 모드에서 `paymentId`·`orderId` 가 입력 `orderId` 와 같고 `totalAmount` 가 `amount` · dev·불완전 모드는 던짐 · 객체 키가 `requestSinglePayment` 하나. 머리 주석의 "미확인" 문장이 문서 URL·구절과 "원문 직접 열람 전" 으로 바뀜 |
| 7 | 결제 시작·확인 전 점검·결제 확인 | `server/fortune-calendar/start-purchase.ts` · `server/fortune-calendar/start-purchase.test.ts` | 메모리 저장소 위에서 `started`·`already_bought`·`not_korean`·`not_released`·`invalid_input`·`store_failed` · 결제 요청 횟수와 새 행 수 · `reused` 의 같은 id · precheck 세 갈래 · confirm 의 `period_key` 불변. 결함 종류: 판정 순서 |
| 8 | 전체 회귀 확인 | 없음(코드 변경 없음. 실패하면 해당 batch 로 돌아가 고친다) | `gate_verify.sh` 로 V1(TC-005·022)·V5(기존 저장소·open-to-unlock·`lib/__tests__/db.test.ts`·`purchase-recreate`)·V6 |

batch 크기 점검:
- batch 1은 2파일 약 150줄이다.
- batch 2는 4파일이고 구현 약 120줄에 계약 사례 약 180줄이라 200줄을 넘기 쉽다. 넘으면 두 커밋으로 가른다. 첫 커밋은 구현과 `period-cases.ts` 와 memory test 이고 둘째 커밋은 `mixed-product-cases.ts` 와 등록이다.
- batch 3은 2파일 약 150줄, batch 4는 2파일 약 130줄이다.
- batch 5는 4파일 약 120줄, batch 6은 2파일 약 70줄, batch 7은 2파일 약 200줄이다.

## 4. 검증 매핑

task 파일 V 문구는 사용자 의도 그대로 마지막 열에 옮겼다. 게이트 칸 사유는 판정 요약 (d) 에 있다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | integration | `integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts`(TC-005: 고정 시계 2026-10-14 · 메모리 저장소 · `countingRequester` · `blockFetch`)와 `year-start-purchase.test.ts`(TC-022: 2027-03-01)가 `started` · `periodKey` `2026-10-12`/`2027` · 결제 요청 한 번 · `amount` 1000 · `orderId === purchaseId` · 객체 키 `["requestSinglePayment"]` · 전역 fetch 0회 · 결제 확인 전 행 칸을 단언한다. batch 2·5·6·7 이 합쳐서 만족한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-005·022 가 통과한다. 결제 요청이 한 번·`amount` 1000·`orderId` 가 결과의 `purchaseId` 와 같고, 전역 `fetch` 0회, 결제 확인 전 행의 `product`·`subjectId`·`periodKey`(`2026-10-12`·`2027`)가 테스트 계획과 같다. <!-- style-exempt: task V1 원문 인용 --> |
| V2 | 2 | unit | 메모리 위 `period-cases.ts`: (가) 행 없음이면 created (나) 결제 확인 전 행만 있으면 reused 이고 같은 id·행 수 그대로·그 행의 칸 불변 (다) 결제 확인 행이 있으면 already_bought 와 그 행 (라) 환불된 행만 있으면 created 이고 새 id. 기간만 다른 입력과 `viewerResultId` 만 다른 입력은 각각 created. 같은 입력 `Promise.all` 두 번이 행 하나·같은 id. seed 에 살아 있는 중복 둘이면 거절 | 새 비인수 단위 테스트가 메모리·`sqliteD1()`(0006 까지 적용) 위 D1·임시 디렉터리 파일 세 구현에 같은 단언을 돈다. `createPendingPeriodPurchase` 를 같은 상품·대상·기간으로 (가) 행 없음에 부르면 `created`, (나) 결제 확인 전 행만 있으면 `reused` 이고 같은 id·행 수 그대로·그 행의 칸 불변, (다) 결제 확인 행이 있으면 `already_bought` 와 그 행, (라) 환불된 행(열람 시각 있음)만 있으면 `created` 이고 새 id 다. 기간이나 `viewerResultId` 만 다른 입력은 각각 `created` 다. 같은 입력을 `Promise.all` 로 두 번 부르면 행이 하나이고 두 결과의 id 가 같다. 메모리 구현 seed 에 같은 기간 환불 안 된 행 둘을 넣으면 거절된다. |
| V2 | 3 | unit | `numberedD1()` 위 같은 계약 사례(D1 SQL 의 `on conflict` 와 재읽기) | 위 V2 문구와 같다 |
| V2 | 4 | unit | 임시 디렉터리 위 같은 계약 사례(열람 시각 있는 환불 행 변형은 파일 구현에서 제외 · A10) | 위 V2 문구와 같다 |
| V3 | 2 | unit | 메모리 위 계약 사례: `findPeriodPurchase` 가 연 행 우선(가장 이른 열람) · 없으면 결제 확인 행(가장 이른 결제 시각) · 결제 확인 전과 환불 행만이면 null. `settlePeriodPurchase` 가 `periodKey` 를 안 바꾸고 두 번째 호출에 `{ settled: false }`. `putDeepSnapshot` 두 번째가 첫 내용 유지. `listPeriodPurchases` 정렬(기간 내림차순 · 같은 기간 결제 시각 오름차순) | 같은 세 구현 단위 테스트에서 `findPeriodPurchase` 가 연 행이 있으면 그 행, 연 행이 없으면 결제 확인 행, 결제 확인 전·환불된 행만 있으면 null 이다. `settlePeriodPurchase` 가 `period_key` 를 바꾸지 않고 두 번째 호출에 `settled: false` 다. `precheckPeriodPayment` 가 결제 확인 전 행에 `approvable`, 결제 확인 행에 `already_settled`, 없는 id 에 `not_found` 다. `putDeepSnapshot` 두 번째 호출이 첫 내용을 바꾸지 않는다. `listPeriodPurchases` 정렬이 periodKey 내림차순·같은 기간 paid_at 오름차순이다. |
| V3 | 3 | unit | D1 위 같은 계약 사례 | 위 V3 문구와 같다 |
| V3 | 4 | unit | 파일 위 같은 계약 사례(스냅숏은 별도 파일) | 위 V3 문구와 같다 |
| V3 | 7 | unit | `start-purchase.test.ts`: `precheckPeriodPayment` 가 결제 확인 전 행에 `approvable` · 결제 확인 행에 `already_settled` · 없는 id 에 `not_found` · 저장소가 던지면 `store_failed`. `confirmPeriodPayment` 가 `settled` 와 이미 확인된 행의 `already_settled` | 위 V3 문구 중 `precheckPeriodPayment` 줄과 같다 |
| V4 | 5 | unit | `release.test.ts`: `FORTUNE_CALENDAR_PHASES` 가 없음 · 빈 문자열 · `week` · `week, year,group` · `week,unknown` 일 때 빈 집합 · 빈 집합 · {week} · {week,year,group} · {week}. `afterEach` 로 원래 값을 복원 | 새 비인수 단위 테스트가 `releasedPhases()` 를 `FORTUNE_CALENDAR_PHASES` 가 없음·빈 문자열·`week`·`week, year,group`·`week,unknown` 일 때 빈 집합·빈 집합·{week}·{week,year,group}·{week} 로 단언하고 끝에서 값을 되돌린다. `startPeriodPurchase` 가 단계가 닫혔으면 `not_released`, 한국어가 아니면 `not_korean`, 결제 확인 행이 있으면 `already_bought` 이고 세 경우 결제 요청 0·새 행 0 이다. 결제 확인 전 행만 있으면 `started`·그 행 id·결제 요청 한 번이다. |
| V4 | 7 | unit | `start-purchase.test.ts`: 단계를 비워 두면 `not_released` · `locale: "en"` 이면 `not_korean` · 결제 확인 행이 있으면 `already_bought`(세 경우 결제 요청 0 · 행 수 그대로) · 결제 확인 전 행만 있으면 `started` 이고 `purchaseId` 가 그 행 id 이며 결제 요청 한 번 | 위 V4 문구 중 `startPeriodPurchase` 줄과 같다 |
| V5 | 2 | unit | `mixed-product-cases.ts` 를 메모리에 등록: luck-deep·match-deep 에 week-deep·year-deep 행(결제 확인 · 열람 시각 없음)을 섞은 seed 에서 `backfillOpenedAt` 의 `updated` 가 두 상품 행 수와 같고 세 상품 행의 열람 시각이 비어 있음. `listPurchaseTimes` 가 두 상품 행만 냄. `findBySubject` 가 같은 대상 id 의 세 상품 행을 못 읽음 | ADR-0003 의 채우기·`listPurchaseTimes`·`backfillOpenedAt` 기존 테스트와 open-to-unlock 인수 테스트가 세 상품 행을 섞은 저장소로도 기대값 그대로 통과한다(섞은 seed 를 더한 기존 테스트 줄과 결과를 PR 본문에 싣는다). `lib/__tests__/db.test.ts` 와 TASK-0a 의 `purchases` 다시 만들기 저장소 시험이 그대로 통과한다. |
| V5 | 3 | unit | 같은 섞은 상품 사례를 D1 에 등록(SQL 의 상품 조건이 이미 두 상품이라 결과가 같음을 확인) | 위 V5 문구와 같다 |
| V5 | 4 | unit | 같은 섞은 상품 사례를 파일에 등록(`toRecord` 를 넓힌 뒤 `backfillOpenedAt` 에 두 상품 조건을 추가) | 위 V5 문구와 같다 |
| V5 | 8 | integration | `gate_verify.sh` 가 도는 기존 저장소 테스트(ADR-0003 채우기·`listPurchaseTimes`·`backfillOpenedAt`) · `integration_test/acceptance/open-to-unlock/**` · `apps/web/lib/__tests__/db.test.ts` · `apps/web/server/purchases/__tests__/purchase-recreate.test.ts` 가 변경 없이 통과한다. 통과한 테스트 이름을 6절에 적고 PR 본문에 옮긴다 | 위 V5 문구와 같다 |
| V6 | 8 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 래퍼가 `install --frozen-lockfile` · `test --exclude '**/acceptance/**'` · `typecheck` · `lint` · `build` 를 이 순서로 돌려 모두 종료 코드 0 이다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮긴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- R1 (배포 순서): D1 `toRecord`·`PURCHASE_COLUMNS` 가 두 새 칸을 읽는다. 0006 이 운영에 적용되기 전에 이 코드가 올라가면 `findBySubject`·`findById` 가 던진다. 대응은 배포 순서 0(TASK-0a 의 `recordPurchase` 고침)과 0006 적용이 이 코드보다 먼저임을 PR 본문 첫 줄에 쓰는 것이다. 코드로는 막지 못한다.
- R2 (SQLite 문법): `insert … on conflict (product_id, target_id, coalesce(period_key,''), coalesce(viewer_result_id,'')) where period_key is null or refunded_at is null do nothing` 은 표현식 충돌 대상과 부분 색인 `where` 를 쓴다. 실제 D1 과 `node:sqlite` 가 모두 받는지 batch 3 첫 단계에서 확인한다. 받지 못하면 대안은 `insert … select … where not exists (살아 있는 같은 키 행)` 이다. 두 요청이 같은 순간 지나가 UNIQUE 위반이 나면 그 오류를 잡아 같은 조건으로 한 번 다시 읽는다. 두 경우 모두 동시 두 호출이 같은 id 를 얻는다.
- R3 (재읽기 경쟁): `do nothing` 뒤 읽을 때 그 사이 그 행이 환불돼 살아 있는 행이 없을 수 있다. 대응은 `insert` 부터 한 번 더 시도하고 그래도 없으면 던지는 것이다. `startPeriodPurchase` 가 `store_failed` 로 받는다. 열람 전 기간 내 환불에만 해당하는 드문 경로라 자동 반복을 더 두지 않는다.
- R4 (결제 승인 중복): 같은 기간을 거의 같이 시작한 두 사람은 같은 주문 id 를 쓰고 두 번째 승인은 포트원의 한 paymentId 한 번 승인으로 막힌다(ADR-0006 2절). 잠금과 자동 취소는 두지 않는다(Q-fortune-calendar-39). 원문 직접 열람 전이다.
- R5 (공용 심볼 fan-in): graphify skip 사유는 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 가 worktree hook 으로 막혀 있으며 CLI 는 Bash 거부로 돌리지 못한 것이다. 대신 직접 확인했다.
  - `PurchaseStore`·`PurchaseRecord` 는 이 task 에서 타입 꼴을 바꾸지 않는다(TASK-0a 가 이미 넓힘).
  - 수정하는 export 는 `purchase-rules.ts` 의 신규 함수 추가뿐이라 기존 호출자에 영향이 없다.
  - `findById` 의 비테스트 호출자는 `server/refund/run-refund.ts:47,71` 둘이다. `toRecord` 확대로 `run-refund` 가 세 상품 행을 읽게 되는데 TASK-0a A6 이 의도한 변화다.
  - 호출자가 5 이하라 batch 를 더 쪼개지 않는다. caller 0 대조군은 만들지 못했다.
- R6 (보존 기한): `purgeExpired` 는 `paid_at` 이 기준보다 오래된 구매를 지운다(`lib/db/d1.ts:266`·`lib/db/file.ts:206-209`). 결제 확인 전 행은 `paid_at` 이 `startedAt` 이라 같은 기한 규칙을 받는다. 이 task 는 보존 정책을 바꾸지 않는다.
- R7 (결제 키 중복): `settlePeriodPurchase` 가 이미 다른 행에 붙은 `paymentKey` 로 확인하려 하면 `purchases_payment_id_unique` 위반으로 던진다. `confirmPeriodPayment` 는 이를 `store_failed` 로 받는다.
- R8 (id 충돌): 6바이트(48비트) 무작위 id 의 충돌 확률은 무시할 수 있어 재시도하지 않는다. 기존 `freshId` 와 같은 길이다.
- R9 (메모리 seed 거절이 기존 테스트를 깨는 경우): 기존 메모리 저장소 테스트가 같은 상품·대상의 luck-deep 행을 두 번 seed 하면 새 거절 규칙에 걸린다. 대응은 batch 2 첫 단계에서 `memory-purchase-store.test.ts` 와 `support/*-cases.ts` 의 seed 를 읽어 확인하는 것이다. 있으면 기존 테스트를 고치지 않고 거절 범위를 "기간 키가 있는 세 상품 행의 같은 키" 로 좁혀 원래 동작을 유지한다. 좁힌 이유는 Notes 에 적는다.
- R10 (인수 도우미 불일치): TASK-18 이 도우미를 고쳐 풀었다(판정 요약 (e)). 구현은 고르기 규칙 그대로다.
- 트레이드오프: 파일 저장소 스냅숏을 별도 파일에 두면 파일이 하나 늘지만 `lib/db/file.ts` 의 되쓰기에 지워지지 않는다. 계약 테스트를 `period-cases.ts` 한 곳에 두면 세 구현이 같은 단언을 갖는다. 구현별 세부(SQL 문장 글자나 파일 키 꼴)는 각 테스트 파일의 한정 시험으로 나눈다.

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
| 1 | batch 1 에 매핑된 V 없음(V2~V5 의 기반 규칙). 고르기·유일 키·정렬 규칙은 purchase-rules.test.ts 로 unit 통과, gate_verify.sh green(install·test·typecheck·lint·build) | skip: 신규 export 추가뿐이라 기존 호출자 영향 없음(R5). graphify 는 worktree 에서 MCP 가 막혀 쓰지 못함 | `pickPeriodPurchase` 끝줄 `opened ?? confirmed` 를 `confirmed ?? opened` 로 뒤집음 → 「열람한 행이 있으면 결제가 더 이른 행이 있어도…」 1건 실패(expected 'early-opened', received 'early-paid'). 되돌린 뒤 green | - 테스트: apps/web/server/purchases/__tests__/purchase-rules.test.ts ← V2·V3·V5 기반 — 신규 케이스 17개 / 경계값 2·단위 변환 0·판정 순서 6·null 빈값 9·화면 동작 0<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit memory-purchase-store.test.ts 의 period-cases(created·reused·already_bought·환불 뒤 created·기간만/멤버만 다름 created·Promise.all 한 행·칸 불변·seed 거절). V3 충족 · unit 같은 파일(findPeriodPurchase 고르기·settle 두 번째 settled false·스냅숏 첫 내용 유지·정렬). V5 충족 · unit mixed-product-cases(backfill updated 2·listPurchaseTimes 두 상품·findBySubject). gate_verify.sh green(install·test·typecheck·lint·build). R9: 기존 seed 는 새 거절 규칙에 걸리지 않아 범위를 좁히지 않음 | graphify: skip: 신규 export 없음(memory 구현 몸체 교체와 테스트 support 신설). `createMemoryPurchaseStore` 시그니처 불변. worktree 에서 MCP 막힘. 관련 caller 는 테스트 파일들뿐 | `createPendingPeriodPurchase` 의 `paymentConfirmedAt === null ? "reused" : "already_bought"` 를 `!== null` 로 뒤집음 → 3건 실패(결제 확인 행이 있으면 already_bought…·환불 처리 중 표시만 있는 행…·reused 칸 불변 검사, expected 'already_bought' received 'reused'). 되돌린 뒤 green | - 테스트: apps/web/server/purchases/__tests__/support/period-cases.ts(memory test 에서 등록) ← V2·V3 — 케이스 19개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 13·화면 동작 0<br>- 테스트: support/mixed-product-cases.ts ← V5 — 케이스 3개 / 판정 순서 0·null 빈값 3<br>- 테스트: memory-purchase-store.test.ts 의 시드 검사 ← V2 — 케이스 2개 / 경계값 2<br>- 테스트 이름: 제목 24개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 24개 = 케이스 24개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · unit d1-purchase-store.test.ts 의 period-cases(만들기·reused·already_bought·환불 뒤 created·기간만/멤버만 다름·Promise.all 한 행·열람 있는 환불 행 변형). V3 충족 · unit 같은 파일(고르기·settle 두 번째 settled false·정렬·스냅숏). V5 충족 · unit mixed-product-cases 를 D1 에 등록(backfill updated 2·listPurchaseTimes·findBySubject). R2: node:sqlite 가 표현식 충돌 대상과 where 를 받음, 대안 불필요. gate_verify.sh green(install·test·typecheck·lint·build) | graphify: skip: 신규 export 는 PERIOD_CONFLICT_CLAUSE 하나뿐이고 createD1PurchaseStore 시그니처 불변. worktree 에서 MCP 막힘. toRecord 는 파일 내부 함수 | `createPendingPeriodPurchase` 의 `paymentConfirmedAt === null ? "reused"` 를 `!== null` 로 뒤집음 → 3건 실패(결제 확인 행이 있으면 already_bought…·환불 처리 중 표시만 있는 행…·reused 칸 불변 검사). 되돌린 뒤 green | - 테스트: apps/web/server/purchases/__tests__/d1-purchase-store.test.ts(period-cases·mixed-product-cases 등록, 기존 사례 재사용) ← V2·V3·V5 — 새 사례 추가 없이 공용 사례 등록<br>- 테스트: 같은 파일의 충돌 대상 시험 ← V2 — 케이스 1개 / 판정 순서 0·null 빈값 1(coalesce 와 where 조건 글자 일치)<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · unit file-purchase-store.test.ts 의 period-cases(파일 구현에서도 열람 시각 있는 환불 행 변형을 돈다: store.json 에 `period:<id>` 행을 직접 쓰는 seed 를 `registerPeriodCases` 의 `seed` 로 넘겨 A10 의 제외를 없앴다). V3 충족 · unit 같은 파일(고르기·settle 두 번째 settled false·스냅숏 첫 내용 유지·정렬). V5 충족 · unit mixed-product-cases(같은 seed 사용). `lib/db/file.ts` 가 읽고 되써도 기간 행 칸·스냅숏이 남음 · unit 같은 파일. gate_verify.sh green(install·test·typecheck·lint·build) | graphify: skip: export 시그니처 변경 없음(`createFilePurchaseStore(dir)` 불변, 몸체와 파일 내부 함수만 변경). 비테스트 호출자는 `purchase-store.ts` 의 `getPurchaseStore` 하나. MCP 는 worktree 에서 막힘 | `createPendingPeriodPurchase` 의 `paymentConfirmedAt === null ? "reused" : "already_bought"` 를 `!== null` 로 뒤집음 → 파일 구현 2건 실패(결제 확인 행이 있으면 already_bought…·환불 처리 중 표시만 있는 행…, expected 'already_bought' received 'reused'). 되돌린 뒤 green | - 테스트: apps/web/server/purchases/__tests__/file-purchase-store.test.ts(period-cases·mixed-product-cases 등록) ← V2·V3·V5 — 공용 사례 재사용(새 케이스 0개, 파일 구현 등록 22개)<br>- 테스트: file-purchase-store.test.ts 의 「기간 행 저장 꼴」 ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(스냅숏이 별도 파일, 되쓰기 뒤 칸 보존)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 앞부분 충족 · unit release.test.ts(없음·빈 문자열·week·`week, year,group`·`week,unknown` 다섯 입력과 되돌리기). 기간 키 경계 충족 · unit products.test.ts. V4 뒷부분(startPeriodPurchase)은 batch 7. gate_verify.sh green(install·test·typecheck·lint·build) | graphify: skip: 기존 스텁 몸체 교체뿐이고 export 시그니처 불변. worktree 에서 MCP 막힘 | `releasedPhases` 의 `name.trim()` 을 제거 → 「쉼표 뒤 공백이 있어도 세 단계를 모두 연다」 1건 실패(expected [group,week,year] received [group,week]). 되돌린 뒤 green | - 테스트: apps/web/server/fortune-calendar/release.test.ts ← V4 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0(나머지 3은 되돌리기 1·단계 열림 판정 1·상품-단계 대응 1)<br>- 테스트: products.test.ts ← V4 — 케이스 9개 / 경계값 5(주 2·연 2·지금 기간 비교 쌍 포함 아님)·null 빈값 0<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 일부(결제 요청기 쪽) 충족 · unit payment-requester.test.ts(포트원 모드 paymentId·orderId = 입력 orderId, totalAmount = amount, 객체 키 `["requestSinglePayment"]`, 전역 fetch 0회). 인수 테스트 TC-005·022 자체는 batch 7 에서 돈다(여기서는 포트 꼴만 맞춤). gate_verify.sh green(install·test·typecheck·lint·build). 머리 주석의 "미확인" 문장을 문서 URL·구절과 "원문 직접 열람 전"·되돌릴 조건으로 교체 | graphify: skip: 스텁 몸체 교체뿐이고 export 시그니처(`PaymentRequester`·`CheckoutRequest`·`getPaymentRequester`) 불변. worktree 에서 MCP 막힘 | `paymentId: input.orderId` 를 `input.orderName` 으로 바꿈 → 「포트원 모드에서 요청하면 주문 id 가 결제 id 로…」 1건 실패(toEqual 불일치). 되돌린 뒤 green. 같은 회차에 batch 5 의 release.test.ts 1건도 red 였으나 batch 5 중간 상태라 무시 | - 테스트: apps/web/server/fortune-calendar/payment-requester.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 5(포트원 값 채움 1·dev 던짐 1·불완전 던짐 1·fetch 0회 1·메서드 키 1)·화면 동작 0. 판정 순서 1 = 한글 id 를 설정 읽기 전에 거절<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>- 모킹: 설정 읽기(`readPaymentConfig`) ← V1 (협력자 1개)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 미충족 · integration week-start-purchase.test.ts(TC-005) 실패: 이 테스트가 단계를 열지 않아(`useReleased`·env 없음) 단계 닫힘 검사에 걸려 `not_released` 가 나온다. year-start-purchase.test.ts(TC-022)는 통과. 인수 테스트를 고치지 않는 규칙과 「단계 닫힘 검사가 저장소·결제 요청보다 앞」 규칙이 충돌한다. V3(precheck 세 갈래+store_failed·confirm)·V4(not_released·not_korean·already_bought·started·reused 같은 id) 충족 · unit start-purchase.test.ts. gate_verify.sh green(install·test·typecheck·lint·build) | graphify: skip: 기존 스텁 3개의 몸체 교체뿐이고 export 시그니처·이름 불변. worktree 에서 MCP 막힘. 비테스트 caller 없음(TASK-7 서버 액션이 연결 예정) | 단계 검사와 로캘 검사 순서를 뒤집음 → 「한국어가 아니고 단계도 닫혀 있으면 not_korean 이 먼저 나온다」 1건 실패(expected not_korean received not_released). 되돌린 뒤 green | - 테스트: apps/web/server/fortune-calendar/start-purchase.test.ts ← V3·V4 — 케이스 17개 / 경계값 0·단위 변환 0·판정 순서 4(단계 닫힘·비한국어·group-deep 앞 검사·이미 구매)·null 빈값 13(오류 갈래·reused·precheck·confirm)<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · integration week-start-purchase.test.ts(TC-005)·year-start-purchase.test.ts(TC-022) 2건 통과. 이 브랜치에는 TASK-18 의 고친 인수 테스트가 없어 HEAD 46c7c8d 의 임시 사본에 epic 끝(426ed68)의 `week-start-purchase.test.ts`·`year-start-purchase.test.ts`·`support/target-seed.ts`·`support-target-seed.test.ts` 를 그대로 얹고 `support/purchase-stores.ts` 의 seed 도우미 고침을 옮겨 `corepack pnpm exec vitest run` 으로 돌렸다(support-target-seed 4건 포함 6/6). 같은 사본에서 fortune-calendar 인수 테스트 전체의 나머지 red 는 화면 Key 스텁(TASK-5 이후)·열람 기록(TASK-9)·누출 막기(TASK-4) 몫이다. V5 충족 · integration open-to-unlock 인수 테스트 169/171 통과, 실패 2건(support-ux-copy·support-ux-registry)은 open-to-unlock brief.md 원문 대조라 이 브랜치가 바꾼 파일과 겹치지 않는다. 기존 저장소 테스트·`lib/__tests__/db.test.ts`·`purchase-recreate` 는 unit 게이트 안에서 통과. V6 충족 · static gate_verify.sh green(install·test·typecheck·lint·build, sha 46c7c8d) | skip: 코드 변경 없음 | 해당 없음: 코드 변경 없는 회귀 확인 batch | - 테스트: 새로 쓴 테스트 없음(회귀 확인만)<br>- 테스트 이름: 해당 없음<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 해당 없음 |

## N. Notes

- 착수 지점: 4f9cd30
- 계획 단계에서 확인한 사실(워커가 같은 줄을 다시 확인할 필요 없음):
  - `purchase-store.ts` 가 `PeriodProduct`·`StoredProduct`·`PendingPeriodPurchase`·`CreatePendingPeriodPurchaseResult` 를 이미 갖고 있다.
  - 세 구현의 일곱 메서드는 스텁이다.
  - `migrations/0006_fortune_calendar.sql` 이 `purchases_period_uq` 와 `period_deep_snapshots(purchase_id pk, content, created_at)` 를 이미 만든다.
  - `PAYMENT_ID_PATTERN` 은 `lib/payment/confirm.ts:27`, `newId` 는 `lib/db/types.ts:98` 에 있다.
- 인수 테스트 중 V1 이 요구하는 것은 TC-005·022 둘이다. `corepack pnpm test test/acceptance integration_test/acceptance` 는 다른 task 의 인수 테스트도 함께 돌려 그것들은 red 일 수 있다. 워커는 두 테스트의 통과만 본다.
- TC-fortune-calendar-008·017 의 저장소 쪽 단언은 V2·V3 의 비인수 테스트가 먼저 막는다(task N절). 008 의 (다) 화면 부분과 017 의 승인 전 확인은 TASK-6·7 의 V 다.
- 이 세션의 한계: Bash 가 거부돼 `verify_gate_mapping.py` 와 `gate_verify.sh` 를 돌리지 못했다. 4절은 손으로 V1~V6 이 모두 들어 있는지와 게이트 값이 `unit`·`integration`·`static` 뿐인지 확인했다.
