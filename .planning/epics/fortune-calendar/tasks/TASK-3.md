<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-18]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-005, REQ-fortune-calendar-006, REQ-fortune-calendar-018, REQ-fortune-calendar-042]
tested-by: [TC-fortune-calendar-005, TC-fortune-calendar-022]
decided-by: [ADR-0006, ADR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-3-768286e35a56
---

# TASK-3: 구매 저장소에 기간 키·멤버 칸과 스냅숏을 더하고 결제 시작 때 서버 시각의 기간으로 결제 확인 전 행을 만들거나 다시 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-005·018(그 궁합·결과의 이번 주·올해 하나를 사는 1,000원 단건), 006(산 기간에 직접 보낸 결제 시작은 결제 요청을 내지 않음, 환불된 기간은 다시 산다), 042(경계를 넘긴 결제는 결제를 시작한 기간). ADR-0006 2절 상품과 금액·대상·구매 표 유일성·기간 키·결제 시작 거절·같은 기간의 구매가 둘·고르기 규칙, ADR-0008 2절 단계 표지.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 `week-deep`·`year-deep` 결제 시작을 받으면 그때의 서버 시각으로 기간 키를 정하고, 같은 기간 키에 환불 안 된 행이 없으면 결제 확인 전 행을 새로 만들고(`created`), 결제 확인 전 행이 있으면 그 행과 주문 id 를 다시 쓰며(`reused`), 결제 확인 행이 있으면 결제 요청을 내지 않는다(`already_bought`). 결제 확인은 그 행의 기간을 바꾸지 않고, 이미 확인된 행은 승인 전에 `already_settled` 로 알아본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/purchases/purchase-store.ts` 와 D1·파일·메모리 세 구현: `createPendingPeriodPurchase`(결과 `created`·`reused`·`already_bought`, ADR-0006 6절 `CreatePendingPeriodPurchaseResult`)·`settlePeriodPurchase`·`findPeriodPurchase`(ADR-0006 2절 고르기 규칙 (1)(2)(3), 결제 확인 전 행은 돌려주지 않음)·`listPeriodPurchases`·`listGroupDeepPurchases`·`getDeepSnapshot`·`putDeepSnapshot`(`on conflict do nothing`). `PurchaseRecord.product` 를 `StoredProduct` 로 넓히고 `periodKey`·`viewerResultId` 칸을 더한다.
    - D1 구현의 `createPendingPeriodPurchase` 는 ADR-0006 2절 기간 키 문장대로 `insert … on conflict (product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')) where period_key is null or refunded_at is null do nothing` 뒤 같은 조건으로 그 행을 한 번 읽어 세 결과를 가른다. 충돌 대상은 TASK-0a 가 둔 유일 색인 `purchases_period_uq`(`PURCHASES_PERIOD_UNIQUE_INDEX`)와 글자까지 같아야 한다.
    - 메모리·파일 구현은 같은 상품·대상·기간(·멤버)에 환불 안 된 행이 있으면 새 행을 넣지 않는 같은 판정을 낸다(유일 색인과 같은 판정, ADR-0006 6절 주석). 메모리 구현의 seed 도 그런 두 행을 거절한다(테스트 계획 1절 구매 픽스처). 파일 구현은 지금 `store.json` 의 `purchases` 를 `${productId}:${targetId}` 키로 담으므로(`server/purchases/file-purchase-store.ts` 머리 주석) 세 상품 행은 기간·멤버마다 여러 행이 들 수 있는 키(예: 구매 id)로 담고 luck-deep·match-deep 행의 기존 키와 `lib/db/file.ts` 의 읽기는 바꾸지 않는다. 고른 키 꼴을 그 모듈 머리 주석에 적는다.
    - `toRecord` 가 두 상품 밖 행을 null 로 읽는 기존 판정(D1·파일 구현)은 세 상품 행을 읽도록 넓히되 ADR-0001·0003 의 함수(`findBySubject`·`backfillOpenedAt`·`listPurchaseTimes`)는 인자 꼴이 `PremiumProduct` 그대로이고 세 상품 행을 읽지 않는다(ADR-0006 N절).
  - `apps/web/server/fortune-calendar/products.ts`: `PERIOD_PRODUCT_PRICE`·`periodKeyOf`·`isPeriodProduct`·`isKoreanLocale`·`isCurrentPeriod`. 결제 복귀 표지와 `periodReturnPath` 는 TASK-7 이다.
  - `apps/web/server/fortune-calendar/release.ts`: `FORTUNE_CALENDAR_PHASES` 를 요청마다 읽는 `releasedPhases`·`isPhaseReleased`·`phaseOf`.
  - `apps/web/server/fortune-calendar/payment-requester.ts`: 기존 결제 대행사 클라이언트에 붙인 단건 결제 요청 포트(빌링키·정기 결제 메서드 없음).
  - `apps/web/server/fortune-calendar/start-purchase.ts`: `startPeriodPurchase`(week-deep·year-deep 갈래와 `invalid_input`·`already_bought`·`not_korean`·`not_released`·`store_failed`. 판정 차례는 ADR-0006 2절대로 `invalid_input` → `not_korean` → `not_released` → `createPendingPeriodPurchase` → 결제 요청이고 앞에서 걸리면 뒤를 보지 않는다. week-deep·year-deep 의 대상(궁합·결과)이 있는지는 보지 않는다. 대상 확인은 부르는 쪽 `unlockReport` 가 먼저 한다(Q-fortune-calendar-56 답, TASK-7). `created`·`reused` 일 때 그 행 id 를 주문 id 로 결제 요청 한 번), `precheckPeriodPayment`(`findById` 한 번, `approvable`·`already_settled`·`not_found`·`store_failed`), `confirmPeriodPayment`. group-deep 갈래(`forbidden`·`solo_group`·그룹 없음 `not_found`, `viewerResultId`)는 TASK-13 이다.
- 명시적 제외 (non-goals): 서버 액션·결제 복귀 경로 연결(`confirmPayment` 가 승인 전에 `precheckPeriodPayment` 를 부르는 차례 포함, TASK-7), 상세 자리 판정과 열어보기(TASK-4), 이관 SQL 변경(TASK-0a 가 둔 0006 그대로), `lib/db/d1.ts` 의 기존 `recordPurchase` SQL(TASK-0a 가 배포 순서 0 꼴로 고친 것 그대로), luck-deep·match-deep 의 판정 함수(`findBySubject`·`backfillOpenedAt`·`listPurchaseTimes`) 동작, 같은 기간 중복 행을 막는 잠금이나 자동 취소(Q-fortune-calendar-39 답).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ADR-0001·0003 의 기존 저장소 테스트와 채우기 SQL(두 상품 id 로 거르므로 세 상품 행에 열람 시각을 쓰지 않는다, 테스트 계획 5절), `lib/__tests__/db.test.ts` 의 D1·파일 저장소 `recordPurchase` 기대값, TASK-0a 가 둔 `purchases` 다시 만들기 저장소 시험, 기존 `unlockReport`·`confirmPayment` 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`kstWeekKey`·`kstYear`), TASK-18(Q-fortune-calendar-56 답대로 고친 TC-fortune-calendar-005 와 인수 시험 도우미 `seedPeriodRowsThroughStore`. V1 이 고친 TC 로 돈다)
- 외부 자원·결정: TASK-0a 대응표의 "기존 결제 시작이 결제 확인 전 행을 만드는지와 주문 id 가 구매 행 id 인지" 가 아니면 ADR-0006 3절 리스크대로 시작 처리에서 행을 만들게 바꾼다. 같은 대응표 행 22("결제 대행사가 한 주문 id 를 한 번만 승인하는지와 승인하지 않은 주문 id 로 결제 요청을 다시 받는지")는 TASK-0a 가 저장소 안 근거가 없어 "미확인" 으로 남겼고 S4b 워커가 확인할 수 없는 사람 확인이다. 이 task 는 그것 때문에 멈추지 않고 ADR-0006 2절대로 `reused` 를 구현한다. 저장소 코드는 그 성질에 기대지 않고, 결제 대행사 승인을 부르는 쪽(`confirmPayment`)은 TASK-7 이라 사람 확인은 TASK-7 머지 전에 받는다(TASK-7 3절). 사람이 "아니오" 를 적으면 그때 이 task 와 TASK-7 을 spec_gap 으로 돌린다(ADR-0006 3절 리스크 셋째 행).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-005·022 가 통과한다. 단계를 연 채 있는 대상으로 부른 결제 시작이 `started` 이고, 결제 요청이 한 번·`amount` 1000·`orderId` 가 결과의 `purchaseId` 와 같으며, 전역 `fetch` 0회, `listPeriodPurchases`·`findById` 로 읽은 결제 확인 전 행의 `product`·`subjectId`·`periodKey`(`2026-10-12`·`2027`)가 테스트 계획과 같고 그 행에 `findPeriodPurchase` 가 null 이다. `week` 단계를 닫은 같은 요청은 `not_released` 이고 결제 요청·행이 0이다.
- [ ] V2 [static]: 새 비인수 단위 테스트가 메모리·`sqliteD1()`(0006 까지 적용) 위 D1·임시 디렉터리 파일 세 구현에 같은 단언을 돈다. `createPendingPeriodPurchase` 를 같은 상품·대상·기간으로 (가) 행 없음에 부르면 `created`, (나) 결제 확인 전 행만 있으면 `reused` 이고 같은 id·행 수 그대로·그 행의 칸 불변, (다) 결제 확인 행이 있으면 `already_bought` 와 그 행, (라) 환불된 행(열람 시각 있음)만 있으면 `created` 이고 새 id 다. 기간이나 `viewerResultId` 만 다른 입력은 각각 `created` 다. 같은 입력을 `Promise.all` 로 두 번 부르면 행이 하나이고 두 결과의 id 가 같다. 메모리 구현 seed 에 같은 기간 환불 안 된 행 둘을 넣으면 거절된다.
- [ ] V3 [static]: 같은 세 구현 단위 테스트에서 `findPeriodPurchase` 가 연 행이 있으면 그 행, 연 행이 없으면 결제 확인 행, 결제 확인 전·환불된 행만 있으면 null 이다. `settlePeriodPurchase` 가 `period_key` 를 바꾸지 않고 두 번째 호출에 `settled: false` 다. `precheckPeriodPayment` 가 결제 확인 전 행에 `approvable`, 결제 확인 행에 `already_settled`, 없는 id 에 `not_found` 다. `putDeepSnapshot` 두 번째 호출이 첫 내용을 바꾸지 않는다. `listPeriodPurchases` 정렬이 periodKey 내림차순·같은 기간 paid_at 오름차순이다.
- [ ] V4 [static]: 새 비인수 단위 테스트가 `releasedPhases()` 를 `FORTUNE_CALENDAR_PHASES` 가 없음·빈 문자열·`week`·`week, year,group`·`week,unknown` 일 때 빈 집합·빈 집합·{week}·{week,year,group}·{week} 로 단언하고 끝에서 값을 되돌린다. `startPeriodPurchase` 가 단계가 닫혔으면 `not_released`, 한국어가 아니면 `not_korean`, 결제 확인 행이 있으면 `already_bought` 이고 세 경우 결제 요청 0·새 행 0 이다. 한국어가 아니고 단계도 닫혔으면 `not_korean` 이고, 단계가 닫히고 결제 확인 행이 있으면 `not_released` 다(판정 차례). 결제 확인 전 행만 있으면 `started`·그 행 id·결제 요청 한 번이다.
- [ ] V5 [static]: ADR-0003 의 채우기·`listPurchaseTimes`·`backfillOpenedAt` 기존 테스트와 open-to-unlock 인수 테스트가 세 상품 행을 섞은 저장소로도 기대값 그대로 통과한다(섞은 seed 를 더한 기존 테스트 줄과 결과를 PR 본문에 싣는다). `lib/__tests__/db.test.ts` 와 TASK-0a 의 `purchases` 다시 만들기 저장소 시험이 그대로 통과한다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 클라이언트가 보낸 기간 값은 받지 않는다(ADR-0006 2절 기간 키). 서버 액션에서 폼의 기간 값을 무시하는 것은 TASK-7 이 TC-fortune-calendar-055 (라)로 본다.
- TC-fortune-calendar-008 은 이 task 의 `createPendingPeriodPurchase` 세 갈래를 보지만 (다)가 환불 뒤 다시 산 행을 궁합 페이지의 열기 전 표시로 보므로 TASK-6 의 V 다. TC-fortune-calendar-017 은 기존 `confirmPayment` 의 승인 전 확인까지 보므로 TASK-7 의 V 다. 이 task 는 두 TC 의 저장소 쪽 단언을 V2·V3 의 비인수 단위 테스트로 먼저 막는다.
- 같은 기간 키의 환불 안 된 행은 저장소 유일성으로 하나뿐이라 같은 주를 거의 같이 시작한 두 사람은 같은 주문 id 를 쓰고, 두 번째 결제는 결제 대행사의 한 주문 id 한 번 승인으로 막힌다(ADR-0006 2절 같은 기간의 구매가 둘). 잠금이나 자동 취소는 두지 않는다(Q-fortune-calendar-39 답, ADR-0006 4절 E).

- 지난 blocked(2026-10-23, PR #129, `needs_human`)의 두 사유를 이렇게 풀었다. (1) TC-fortune-calendar-005 가 단계 표지를 열지 않고 없는 궁합으로 `started` 를 기대하던 것과 도우미가 결제 확인 전 행을 `findPeriodPurchase` 로 다시 읽던 것은 Q-fortune-calendar-56 답(테스트 계획을 고치고 설계는 그대로)으로 TASK-18 이 인수 테스트를 고친다. 설계의 판정 차례와 고르기 규칙(결제 확인 전 행에 null)은 그대로 구현한다. (2) 포트원 확인(행 22)은 3절대로 TASK-7 머지 전 사람 확인으로 옮겼다. PR #129 의 구현은 고친 TC 에 맞춰 이어 쓴다.

### blocked 사유 (2026-10-23)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #129 · head 05ea0fb · tests: {"assigned": ["TC-fortune-calendar-005", "TC-fortune-calendar-022"], "counts": {"TC-fortune-calendar-002": {"run": 1, "skipped": 0}, "TC-fortune-calendar-005": {"run": 1, "skipped": 0}, "TC-fortune-calendar-012": {"run": 1, "skipped": 0}, "TC-fortune-calendar-022": {"run": 1, "skipped": 0}, "TC-fortune-calendar-082": {"run": 1, "skipped": 0}}, "expected": {"TC-fortune-calendar-005": 1, "TC-fortune… · 검증: sdlc_task_verify (2026-10-23)
