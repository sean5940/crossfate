<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-10
status: todo
epic-key: open-to-unlock
task-id: TASK-6
deps: [TASK-0m, TASK-1, TASK-5]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-open-to-unlock-014, REQ-open-to-unlock-015, NFR-open-to-unlock-01, NFR-open-to-unlock-03]
tested-by: [TC-open-to-unlock-024, TC-open-to-unlock-025, TC-open-to-unlock-026, TC-open-to-unlock-031, TC-open-to-unlock-032, TC-open-to-unlock-033, TC-open-to-unlock-034]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 배포 시각으로 기존 결제 확인 기록을 채우는 스크립트와 7일 미열람 비율·열람 뒤 환불 대조 스크립트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-014(배포 전 결제 확인 기록 채우기), REQ-open-to-unlock-015(미열람 비율 대조), NFR-open-to-unlock-01·03 의 측정 도구. ADR-0003 2절 배포 순서 3과 운영 대조 도구.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 새 코드가 운영에 선 시각으로 채우기 스크립트를 한 번 돌려 기존 결제 확인 기록을 열람으로 채운다. 매달 1일 00:00 KST 를 측정 시각으로 미열람 비율과 열람 뒤 환불 수를 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/open-step/backfill-opened-at.ts`(`backfillOpenedAt(deployedAt, deps)` 가 저장소의 `backfillOpenedAt` 을 부른다).
  - `apps/web/server/metrics/unopened-rate.ts`: `computeUnopenedRate`·`countRefundedAfterOpen`·`formatUnopenedRate` 순수 함수와 상수.
  - `apps/web/scripts/ops/backfill-opened-at.ts`·`unopened-rate.ts`·`refunded-after-open.ts`: 시각 인자를 `parseIsoWithOffset` 으로 읽고 출력 시각을 `formatKst` 로 쓴다. 계산은 순수 함수에, 스크립트는 읽기·출력·종료 코드만 둔다. 운영자 터미널에서 운영 D1 에 닿는 방법은 기존 `scripts/ops/refund-adapters.mjs` 의 wrangler D1 어댑터와 같은 길을 쓰고, `.ts` 실행 방법(Node 22 타입 제거 실행 등)을 각 파일 머리말에 적는다. 새 실행 도구 의존성은 사람 승인 뒤에만 더한다.
  - `refunded-after-open` 은 처리 중 표시만 있고 환불 시각이 빈 행 수도 함께 낸다(ADR-0002 3절 리스크).
- 명시적 제외 (non-goals): 운영 D1 에 스크립트 실행(사람, 배포 체크리스트는 TASK-8), 채운 기록을 미열람 비율에서 빼는 정의 변경(ADR-0003 N절 상류 확인, PRD 정의대로 센다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 `scripts/ops/reconcile-*.mjs` 운영 대조 스크립트와 그 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(저장소 `backfillOpenedAt`·`listPurchaseTimes`·`parseIsoWithOffset`·`formatKst`), TASK-5(TC-open-to-unlock-024 가 채운 기록에 `runRefund` 를 불러 거절을 본다)
- 외부 자원·결정: 운영 D1 자격은 운영자 터미널에만 있다. 문서·코드에 값을 적지 않는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-024 가 통과한다. 다섯 구매 가운데 배포 시각 앞 결제 확인·열람 없음 둘만 `{ updated: 2 }` 로 채워지고 두 번째 호출이 `{ updated: 0 }` 이며 채운 기록의 환불이 `rejected`·`opened`·`cancel` 0회다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-025·026 이 통과한다. AC 픽스처가 분모 20·미열람 3·15·`judged`·`판정함`, 하나 뺀 집합이 19·3·15.79·`not_judged`·`판정 안 함` 이고, 168시간 정각이 분모와 열람 양쪽에서 안으로 세이며 분모 0 이 `ratePercent` null 이다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다. `parseIsoWithOffset('2026-12-01T00:00:00+09:00')` 이 `2026-11-30T15:00:00Z`, 오프셋 없는 값이 `IsoOffsetError`, 열람 뒤 환불 대조가 `{ refundedAfterOpen: 1, claimedWithoutRefund: 1 }` 과 `{ refundedAfterOpen: 0, claimedWithoutRefund: 1 }` 이다.
- [ ] V4 [integration]: 세 운영 스크립트의 비인수 단위 테스트가 (a) 시각 인자 없음·오프셋 없음이면 종료 코드 1 과 사용법 줄, (b) 메모리 저장소를 넣으면 `backfill-opened-at` 이 바꾼 행 수를, `unopened-rate` 가 `formatUnopenedRate` 줄을, `refunded-after-open` 이 두 수를 내고 마지막 줄이 `JSON.parse` 로 읽히며 종료 코드 0 임을 확인하고 통과한다.
- [ ] V5 [device]: device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령(`apps/web/scripts/ops/unopened-rate.ts --measured-at <그 달 1일 00:00+09:00>`, `apps/web/scripts/ops/refunded-after-open.ts`)을 각 파일 머리말에 실행 예로 적고, 로컬 저장소에 대해 그 명령을 실제로 돌린 출력이 PR 본문에 있다. 운영 값 서명은 운영 첫 실결제 뒤 S5 에서 한다(테스트 계획 N절 6).
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 채우기는 테스트 결제를 가리지 않는다(테스트 계획 N절 8). 배포 시각은 새 코드가 운영에 선 시각이고 마이그레이션 실행 시각이 아니다(ADR-0003 4절 대안 A 거절 이유).
- 분자 정의: 측정 시각 기준 결제 확인 뒤 168시간이 지난 결제 가운데 `opened_at` 이 없거나 결제 확인 + 168시간보다 뒤인 결제(열지 않고 환불된 결제 포함).
