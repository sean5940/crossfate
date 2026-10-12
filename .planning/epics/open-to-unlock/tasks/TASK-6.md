<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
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

# TASK-6: 배포 시각 D 로 기존 결제 확인 기록을 채우는 스크립트와 D 뒤 결제만 세는 미열람 비율·열람 뒤 환불 대조 스크립트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-014(배포 전 결제 확인 기록 채우기), REQ-open-to-unlock-015(배포 뒤 결제의 미열람 비율 대조), NFR-open-to-unlock-01·03 의 측정 도구. ADR-0003 2절 배포 순서 4 와 운영 대조 도구.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 체크리스트에 적은 배포 시각 D 로 채우기 스크립트를 한 번 돌려 D 앞에 결제가 확인된 기록(테스트 결제와 실구매)을 D 로 채운다. 매달 1일 00:00 KST 를 측정 시각으로, 같은 D 를 넣어 D 뒤에 결제가 확인된 기록만으로 미열람 비율과 열람 뒤 환불 수를 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/open-step/backfill-opened-at.ts`(`backfillOpenedAt(deployedAt, deps)` 가 저장소의 `backfillOpenedAt` 을 부른다).
  - `apps/web/server/metrics/unopened-rate.ts`: `computeUnopenedRate(rows, measuredAt, deployedAt)`·`countRefundedAfterOpen(rows, deployedAt)`·`formatUnopenedRate`·`formatRefundAfterOpen` 순수 함수와 상수. 분모는 `paymentConfirmedAt > deployedAt` 이고 `paymentConfirmedAt + 168시간 <= measuredAt` 인 행, 분자는 그 가운데 `openedAt` 이 없거나 `paymentConfirmedAt + 168시간` 보다 뒤인 행이다. `paymentConfirmedAt` 이 null 인 행은 뺀다. `refundedAfterOpen` 은 `paymentConfirmedAt > deployedAt` 인 행만, `claimedWithoutRefund` 는 모든 행을 센다. 두 format 함수는 첫 줄에 배포 시각(측정 시각)을 `formatKst` 로 쓰고 끝에 JSON 한 줄을 둔다.
  - `apps/web/scripts/ops/backfill-opened-at.ts`(`--deployed-at`, 출력은 넣은 D 와 바꾼 행 수)·`unopened-rate.ts`(`--deployed-at`·`--measured-at` 둘 다 필수)·`refunded-after-open.ts`(`--deployed-at` 필수): 시각 인자를 `parseIsoWithOffset` 으로 읽고 출력 시각을 `formatKst` 로 쓴다. 계산은 순수 함수에, 스크립트는 읽기·출력·종료 코드만 둔다. 운영자 터미널에서 운영 D1 에 닿는 방법은 기존 `scripts/ops/refund-adapters.mjs` 의 wrangler D1 어댑터와 같은 길을 쓰고, `.ts` 실행 방법(Node 22 타입 제거 실행 등)을 각 파일 머리말에 적는다. 새 실행 도구 의존성은 사람 승인 뒤에만 더한다.
- 명시적 제외 (non-goals): 운영 D1 에 스크립트 실행(사람, 순서와 기록은 TASK-8 체크리스트), 저장소의 채우기 SQL(TASK-1), 대조 정의 변경(PRD 정의와 Q-open-to-unlock-19 답대로 센다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 `scripts/ops/reconcile-*.mjs` 운영 대조 스크립트와 그 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(저장소 `backfillOpenedAt`·`listPurchaseTimes`·`parseIsoWithOffset`·`formatKst`), TASK-5(TC-open-to-unlock-024 가 채운 기록에 `runRefund` 를 불러 거절을 본다)
- 외부 자원·결정: 운영 D1 자격은 운영자 터미널에만 있다. 문서·코드에 값을 적지 않는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-024 가 통과한다. 여섯 구매 가운데 D 앞 결제 확인·열람 없음인 (a) 테스트 결제 꼴과 (b) 실구매 꼴만 `{ updated: 2 }` 로 D 가 되고 결제 확인이 정확히 D 인 (h) 와 (c)·(d)·(e) 는 그대로이며, 두 번째 호출이 `{ updated: 0 }`, (b) 에 배포 뒤 문의로 부른 환불이 `rejected`·`opened`·`decision.openedAt` D·`cancel` 0회다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-025·026 이 통과한다. AC 픽스처 23행이 분모 20·미열람 3·15·`judged`·`판정함`(D 전 2행 제외)이고 결과의 `deployedAt`·`measuredAt` 이 넣은 값이며 출력 첫 줄에 D·M 이 `+09:00` 꼴로 있다. 하나 뺀 집합이 19·3·15.79·`not_judged`·`판정 안 함` 이다. 168시간 정각은 분모와 열람 양쪽에서 안으로 세고, 결제 확인이 정확히 D 인 행과 null 인 행은 분모에 들지 않으며 D + 1밀리초 행은 들고, 분모 0 이 `ratePercent` null 이다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다. `parseIsoWithOffset` 이 `2026-12-01T00:00:00+09:00` 을 `2026-11-30T15:00:00Z`, `2026-11-01T10:00:00+09:00` 을 `2026-11-01T01:00:00Z` 로 읽고 오프셋 없는 값이 `IsoOffsetError` 이며, D 전 행 셋을 더한 두 집합이 분모 25·20%·24% `judged` 다. 열람 뒤 환불 대조가 `{ deployedAt: D, refundedAfterOpen: 1, claimedWithoutRefund: 2 }` 와 `{ deployedAt: D, refundedAfterOpen: 0, claimedWithoutRefund: 2 }` 이고 `formatRefundAfterOpen` 첫 줄에 D 가 있다.
- [ ] V4 [integration]: 세 운영 스크립트의 비인수 단위 테스트가 (a) 필수 시각 인자 없음·오프셋 없음이면 종료 코드 1 과 사용법 줄(`unopened-rate` 는 `--deployed-at`·`--measured-at` 가운데 하나만 줘도 1), (b) 메모리 저장소를 넣으면 `backfill-opened-at` 이 넣은 D(`+09:00`)와 바꾼 행 수를, `unopened-rate` 가 `formatUnopenedRate` 줄을, `refunded-after-open` 이 `formatRefundAfterOpen` 줄을 내고 마지막 줄이 `JSON.parse` 로 읽히며 종료 코드 0 임을 확인하고 통과한다.
- [ ] V5 [device]: device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령(`apps/web/scripts/ops/unopened-rate.ts --deployed-at <D> --measured-at <그 달 1일 00:00+09:00>`, `apps/web/scripts/ops/refunded-after-open.ts --deployed-at <D>`)을 각 파일 머리말에 실행 예로 적고, 로컬 저장소에 대해 그 명령을 실제로 돌린 출력(첫 줄의 D 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6).
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 채우기는 테스트 결제와 실구매를 가리지 않는다(REQ-open-to-unlock-014, 테스트 계획 N절 8). D 는 운영자가 배포 순서 4 를 실행하기 직전에 정해 체크리스트에 적는 값이고 새 코드가 선 시각이나 마이그레이션 실행 시각이 아니다(ADR-0003 2절, 4절 대안 A·B).
- 결제 확인이 정확히 D 인 행은 채우기(`< D`)에도 대조(`> D`)에도 들지 않는다(ADR-0003 N절).
- 2026-10-12 재계획: ADR-0003 새 판이 대조 도구에 `--deployed-at` 과 `deployedAt` 인자, 결과의 `deployedAt`, `formatRefundAfterOpen` 을 더하고 채우기 출력에 D 를 더했다. 테스트 계획 새 판의 TC-024·025·026·031·033·032·034 관측을 V1~V5 에 반영했다.
