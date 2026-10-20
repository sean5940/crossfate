<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-6
deps: [TASK-0m, TASK-0b, TASK-1]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-open-to-unlock-014, REQ-open-to-unlock-015, NFR-open-to-unlock-01, NFR-open-to-unlock-03]
tested-by: [TC-open-to-unlock-024, TC-open-to-unlock-025, TC-open-to-unlock-026, TC-open-to-unlock-031, TC-open-to-unlock-032, TC-open-to-unlock-033, TC-open-to-unlock-034]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-6-05a97e329f84-r1
---

# TASK-6: 채우기 스크립트 출력 첫 줄에 실행 시각을 적어 체크리스트의 채우기 실행 시각으로 쓰게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-014(배포 전 결제 확인 기록 채우기)의 운영 도구. ADR-0003 6절 새 판의 `apps/web/scripts/ops/backfill-opened-at.ts` 출력("실행 시각(systemClock.now() 를 formatKst), 넣은 배포 시각, 바꾼 행 수. 실행 시각은 체크리스트의 채우기 실행 시각이다(AC-open-to-unlock-038)"). 첫 판 범위(채우기 함수, 미열람 비율·열람 뒤 환불 대조 순수 함수와 세 운영 스크립트)는 main 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 배포 순서 4 에서 채우기 스크립트를 돌리면 출력 첫 줄 `실행 시각: …`(`+09:00` 초 단위)을 체크리스트의 채우기 실행 시각 칸에 그대로 옮기고, 약관 배포 뒤 문의마다 환불 스크립트 출력의 실행 시각이 이 값보다 뒤인지 글자로 견준다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/scripts/ops/backfill-opened-at.ts`: 출력 줄을 `실행 시각: <formatKst(now)>` → `배포 시각 <formatKst(D)>` → `바꾼 행 수: <n>` → JSON 한 줄(`ranAt` 칸 더함) 순서로 둔다. `now` 는 지금처럼 `runOps` 가 넘기는 값(운영은 `systemClock.now()`, 시험은 `OpsDeps` 로 넣은 시계)이고 "배포 시각이 지금보다 뒤면 거절" 에 쓰는 값과 같다. 머리말의 출력 설명을 고치고 체크리스트 항목은 번호가 아니라 이름(열어보기 단계 운영 배포 항목)으로 가리킨다(TASK-8 이 절 번호를 바꿀 수 있다).
  - `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 의 출력 기대값.
- 명시적 제외 (non-goals): 채우기 SQL(TASK-1), 대조 도구(`unopened-rate.ts`·`refunded-after-open.ts`)와 순수 함수(바뀌지 않음), 환불 스크립트의 실행 시각(TASK-5), 체크리스트 문서(TASK-8), 운영 D1 에 실행(사람).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 인자 오류·오프셋 없음·배포 시각이 지금보다 뒤면 아무것도 쓰지 않고 종료 코드 1, 바꾼 행 0 건도 종료 코드 0, 같은 D 로 다시 돌려도 더 바뀌지 않음, `--local`·`--remote`·`--env` 처리, 두 대조 스크립트의 출력, 기존 `scripts/ops/reconcile-*.mjs`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브. TASK-0a 가 바꾼 공유 타입과 바뀐 TC 가 있는 main 위에서 시작한다, INDEX N절), TASK-1(`formatKst`·저장소 `backfillOpenedAt`. 첫 판에서 done)
- 외부 자원·결정: 운영 D1 자격은 운영자 터미널에만 있다. 문서·코드에 값을 적지 않는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-024·025·026 이 통과한다(관측이 바뀌지 않은 회귀 확인. 채우기 `{ updated: 2 }`·`{ updated: 0 }`, 분모 20·미열람 3·15·`judged`, 경계 정각 안).
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-031·033 이 통과한다(D 전 행 제외, 열람 뒤 환불 대조 `refundedAfterOpen` 1·0).
- [ ] V3 [integration]: 채우기 스크립트 비인수 단위 테스트가 시계를 `2026-11-20T06:10:00Z` 로 넣은 `main(['--deployed-at', '2026-11-20T15:00:00+09:00', '--local'], deps)` 의 출력 첫 줄이 `실행 시각: 2026-11-20T15:10:00+09:00`, 둘째 줄이 `배포 시각 2026-11-20T15:00:00+09:00`, 셋째 줄이 바꾼 행 수이고 마지막 줄을 `JSON.parse` 한 값에 `ranAt`·`deployedAt`·`updated` 가 있으며 종료 코드 0 임을, 배포 시각이 시계보다 뒤·오프셋 없음이면 쓰기 0회와 종료 코드 1 임을 확인하고 통과한다. `process.env.TZ` 를 `America/Los_Angeles` 로 바꿔도 첫 줄이 같다.
- [ ] V4 [device]: device_manual TC-open-to-unlock-032·034 가 운영자 터미널에서 부를 명령이 `unopened-rate.ts`·`refunded-after-open.ts` 머리말 실행 예에 그대로 남아 있고, 로컬 저장소(`--local`)에 대해 세 스크립트를 실제로 돌린 출력(채우기의 `실행 시각` 첫 줄 포함)이 PR 본문에 있다. 운영 값 서명은 열어보기 단계 운영 배포 D 뒤 한 달이 지나 사람이 한다(테스트 계획 N절 6).
- [ ] V5 [static]: `git diff --name-only main` 이 `apps/web/scripts/ops/backfill-opened-at.ts` 와 `apps/web/scripts/ops/__tests__/backfill-opened-at.test.ts` 둘만 담는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 채우기 CLI 진입점은 테스트 계획 N절 9 대로 인수 TC 가 시험하지 않는다. 채우기 실행 시각과 환불 스크립트 실행 시각의 선후는 TC-open-to-unlock-056(TASK-8)이 운영 기록에서 본다. 그래서 V3 은 비인수 단위 테스트다.
- 결제 확인이 정확히 D 인 행은 채우기(`< D`)에도 대조(`> D`)에도 들지 않는다(ADR-0003 N절).
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-6-53b78ef00896`, PR #67). ADR-0003 새 판이 채우기 출력에 실행 시각을 더해(AC-open-to-unlock-038) 다시 열었다. 대조 도구와 순수 함수는 바뀌지 않아 범위에서 뺐고, 선행에서 TASK-5 를 뺐다(이번 판 변경은 환불 모듈을 import 하지 않고 TC-open-to-unlock-024 가 부르는 `runRefund` 는 main 에 있다). tested-by TC 는 관측이 바뀌지 않아 이 task 의 PR 에서도 green 이어야 한다.
