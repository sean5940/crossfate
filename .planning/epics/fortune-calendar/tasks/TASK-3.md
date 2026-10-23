<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-3
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-005, REQ-fortune-calendar-006, REQ-fortune-calendar-018, REQ-fortune-calendar-042]
tested-by: [TC-fortune-calendar-005, TC-fortune-calendar-008, TC-fortune-calendar-022]
decided-by: [ADR-0006, ADR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 구매 저장소에 기간 키·멤버 칸과 스냅숏을 더하고 결제 시작 때 서버 시각의 기간으로 결제 확인 전 행을 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-005·018(그 궁합·결과의 이번 주·올해 하나를 사는 1,000원 단건), 006(산 기간에 직접 보낸 결제 시작은 결제 요청을 내지 않음), 042(경계를 넘긴 결제는 결제를 시작한 기간). ADR-0006 2절 상품과 금액·대상·기간 키·결제 시작 거절·고르기 규칙, ADR-0008 2절 단계 표지.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 `week-deep`·`year-deep` 결제 시작을 받으면 그때의 서버 시각으로 기간 키를 정해 결제 확인 전 행을 만들고 결제 요청을 한 번만 내며, 결제 확인은 그 행의 기간을 바꾸지 않는다. 같은 상품·대상·기간에 결제 확인되고 환불되지 않은 구매가 있으면 결제 요청을 내지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/purchases/purchase-store.ts` 와 D1·파일·메모리 세 구현: `createPendingPeriodPurchase`·`settlePeriodPurchase`·`findPeriodPurchase`(ADR-0006 2절 고르기 규칙 (1)(2)(3))·`listPeriodPurchases`·`listGroupDeepPurchases`·`getDeepSnapshot`·`putDeepSnapshot`(`on conflict do nothing`). `PurchaseRecord.product` 를 `StoredProduct` 로 넓히고 `periodKey`·`viewerResultId` 칸을 더한다.
  - `apps/web/server/fortune-calendar/products.ts`: `PERIOD_PRODUCT_PRICE`·`periodKeyOf`·`isPeriodProduct`·`isKoreanLocale`·`isCurrentPeriod`. 결제 복귀 표지와 `periodReturnPath` 는 TASK-7 이다.
  - `apps/web/server/fortune-calendar/release.ts`: `FORTUNE_CALENDAR_PHASES` 를 요청마다 읽는 `releasedPhases`·`isPhaseReleased`·`phaseOf`.
  - `apps/web/server/fortune-calendar/payment-requester.ts`: 기존 결제 대행사 클라이언트에 붙인 단건 결제 요청 포트(빌링키·정기 결제 메서드 없음).
  - `apps/web/server/fortune-calendar/start-purchase.ts`: `startPeriodPurchase`(week-deep·year-deep 갈래와 `invalid_input`·`not_found`·`already_bought`·`not_korean`·`not_released`·`store_failed`)와 `confirmPeriodPayment`. group-deep 갈래(`forbidden`·`solo_group`·그룹 없음 `not_found`, `viewerResultId`)는 TASK-13 이다.
- 명시적 제외 (non-goals): 서버 액션·결제 복귀 경로 연결(TASK-7), 상세 자리 판정과 열어보기(TASK-4), 이관 SQL 변경(TASK-0a 가 둔 0006 그대로), luck-deep·match-deep 의 판정 함수(`findBySubject`·`backfillOpenedAt`·`listPurchaseTimes`) 동작.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ADR-0001·0003 의 기존 저장소 테스트와 채우기 SQL(두 상품 id 로 거르므로 세 상품 행에 열람 시각을 쓰지 않는다, 테스트 계획 5절), 기존 `unlockReport`·`confirmPayment` 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`kstWeekKey`·`kstYear`)
- 외부 자원·결정: TASK-0a 대응표의 "기존 결제 시작이 결제 확인 전 행을 만드는지와 주문 id 가 구매 행 id 인지" 가 아니면 ADR-0006 3절 리스크대로 시작 처리에서 행을 만들게 바꾼다. 바꿀 수 없으면 blocked 로 두고 상류로 돌린다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-005·022 가 통과한다. 결제 요청이 한 번·`amount` 1000, 전역 `fetch` 0회, 결제 확인 전 행의 `product`·`subjectId`·`periodKey`(`2026-10-12`·`2027`)가 테스트 계획과 같다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-008 이 통과한다. 결제 확인 구매가 있으면 `already_bought`·결제 요청 0·새 행 0이고 결제 확인 전 행만·환불된 행만 있으면 `started` 다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 메모리·`sqliteD1()` 위 D1·임시 디렉터리 파일 세 구현에 같은 단언을 돈다. `findPeriodPurchase` 가 연 행 여럿이면 열람 시각이 가장 이른 행, 연 행이 없으면 `paid_at` 이 가장 이른 결제 확인 행, 결제 확인 전·환불된 행만 있으면 null 이다. `settlePeriodPurchase` 가 `period_key` 를 바꾸지 않고 두 번째 호출에 `settled: false` 다. `putDeepSnapshot` 두 번째 호출이 첫 내용을 바꾸지 않는다. `listPeriodPurchases` 정렬이 periodKey 내림차순·같은 기간 paid_at 오름차순이다.
- [ ] V4 [static]: 새 비인수 단위 테스트가 `releasedPhases()` 를 `FORTUNE_CALENDAR_PHASES` 가 없음·빈 문자열·`week`·`week, year,group`·`week,unknown` 일 때 빈 집합·빈 집합·{week}·{week,year,group}·{week} 로 단언하고 끝에서 값을 되돌린다. `startPeriodPurchase` 가 단계가 닫혔으면 `not_released`, 한국어가 아니면 `not_korean` 이고 두 경우 결제 요청 0 이다.
- [ ] V5 [static]: ADR-0003 의 채우기·`listPurchaseTimes`·`backfillOpenedAt` 기존 테스트와 open-to-unlock 인수 테스트가 세 상품 행을 섞은 저장소로도 기대값 그대로 통과한다(섞은 seed 를 더한 기존 테스트 줄과 결과를 PR 본문에 싣는다).
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 클라이언트가 보낸 기간 값은 받지 않는다(ADR-0006 2절 기간 키). 서버 액션에서 폼의 기간 값을 무시하는 것은 TASK-7 이 TC-fortune-calendar-055 (라)로 본다.
- 같은 기간 중복 구매를 막는 잠금이나 자동 취소를 두지 않는다(Q-fortune-calendar-39 답, ADR-0006 4절 E).
