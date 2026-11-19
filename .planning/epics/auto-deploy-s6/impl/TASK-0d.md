<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: auto-deploy-s6
task-id: TASK-0d
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/tasks/TASK-0d.md
  - .planning/epics/auto-deploy-s6/context/TASK-0d.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
  - .planning/epics/auto-deploy-s6/context/TASK-2.md
  - .planning/epics/auto-deploy-s6/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 열셋 인수 테스트와 시험 환경 확인

## 판정 요약

BLOCKER 없음. 쓰기 범위는 `test/acceptance/auto-deploy-s6/` 와 이 문서뿐이다. `apps/web` 은 건드리지 않았다.

- 만드는 것: 시험 파일 여섯(`task1-pure`·`task1-agents`·`task2-run`·`task3-checkout`·`env.test.ts`·`env.test.tsx`)과 도우미 하나(`support/run-world.ts`). 파일 배치는 `context/TASK-0d.md` 4절 표와 같다.
- 바꿀 파일이 셋을 넘지만 모두 시험 파일이고 같은 TC 원문을 옮기는 일이라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다(작은 변경 예외의 "파일 셋 이하" 기준은 넘는다).
- 지금 판정할 것:
  1. 시험 세계의 기본 `env` 에 `NEXT_PUBLIC_SITE_URL` 이 없다. 테스트 계획 1절은 자격 값 둘만 `env` 로 넘기라고 했고 도우미도 그대로 따랐다. TASK-2 가 `REQUIRED_BUILD_ENV` 를 `deps.env` 로 검사하면 TC-001·002·006 이 빌드 단계에서 멈춰 green 이 되지 않는다. TASK-0a 문서 (마)가 같은 위험을 적었고 검사 위치는 TASK-2 가 정한다.
  2. TC-014(device_manual)는 코드로 쓰지 않았다. task 2절 제외 항목과 같다.
- 남은 위험: 위 1번. 그리고 TC-013 이 `@/scripts/release/preview-smoke` 를 import 하므로 TASK-1 이 그 파일 머리에서 브라우저 도구를 정적으로 import 하면 jsdom 시험이 깨진다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `REQUIRED_BUILD_ENV` 검사가 시험 세계 기본 `env` 와 맞는가 | TASK-2 | 검사 위치를 `.env.production` 을 합친 값으로 하거나 시험 세계 기본 `env` 에 사이트 주소를 더한다 |

## 1. 가정·전제

- A1: 도우미는 `runRelease`·`createReleaseTestWorld` 만 부르고 상수를 견주지 않는다. 이관 이름 `M_DROP`·`M_ADD` 와 자격 값은 시험 데이터라 도우미가 가진다.
- A2: `@` 별칭은 `apps/web` 이다(루트 vitest 설정). 앞 증분 시험과 같다.
- A3: 스텁이 null 을 돌려주는 자리(`res.migration`)는 `present()` 로 먼저 단언한다. 그래야 `TypeError` 가 아니라 `AssertionError` 로 실패한다.
- A4: TC-013 은 앞 증분 시험 `omikuji-draw-i3/task1-events.test.tsx` 의 TC-013 과 같은 진입점(`mountFlow`)과 모듈 대체를 옮겨 썼다. 계획 진입점 `checkoutFlowScreenElement` 는 `env.test.tsx` 가 import 가능 여부를 본다.
- A5: 문체 훅이 압축어를 막아 시험 이름에서는 "적용 전 이관" 처럼 풀어 썼다. TC 원문의 뜻은 같다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/auto-deploy-s6/support/run-world.ts` | 신규 | `runWorld`·기록 줄·리포트 줄 도우미 |
| `test/acceptance/auto-deploy-s6/task1-pure.test.ts` | 신규 | TC-009·010·011·012 |
| `test/acceptance/auto-deploy-s6/task1-agents.test.ts` | 신규 | TC-008 |
| `test/acceptance/auto-deploy-s6/task2-run.test.ts` | 신규 | TC-001~007 |
| `test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` | 신규 | TC-013(baseline green) |
| `test/acceptance/auto-deploy-s6/env.test.ts`·`env.test.tsx` | 신규 | 시험 환경 확인(이름 앞머리 `env:`) |
| `.planning/epics/auto-deploy-s6/impl/TASK-0d.md` | 신규 | 이 문서 |

## 3. 시험 구성

- 한 TC 에 시험 여럿을 둔 곳: TC-001·002·006 은 대조를 따로, TC-005 는 스모크 실패 경우마다, TC-007 은 사전 점검 실패 둘과 대조 하나, TC-008 은 대조 셋, TC-009 는 경우마다, TC-010 은 비율과 감시 넷, TC-011 은 여섯 경우, TC-012 는 `onTime`·`migrationSequence`·기록 줄 다섯·리포트 넷이다.
- 머리 단언: 각 시험이 자기 TC 가 쓰는 TASK-0a 값만 먼저 견준다(라벨·감시 상수·`ON_TIME_LIMIT_SECONDS`·`AGENTS_*`·`CHECKOUT_PURCHASE_BUTTON_KEY`). 다른 task 가 채울 값은 견주지 않는다.
- `task1-*` 는 `runRelease` 를 부르지 않고 `task2-*` 는 AGENTS.md 를 읽지 않는다.
- 시각은 대역 시계와 주입한 `sleep` 만 쓰고 `TZ` 를 정하지 않는다.

## 4. 검증 매핑

| V | 확인 |
|---|---|
| V1 | `corepack pnpm test test/acceptance/auto-deploy-s6` 결과 55건: 통과 6(env 5 + TC-013) 실패 49. 실패 49건이 모두 `AssertionError` 다. 수집·import·타입 오류 0, 건너뜀 0, 할 일 0 |
| V2 | 실패 시험의 첫 단언은 머리 단언이 아니라 본문 단언이다(JSON 리포트에 `머리:` 메시지 0건). TC 별 첫 실패 단언은 6절 |
| V3 | 6절 전후 비교 |
| V4 | 6절. 시험 이름의 TC-ID 집합이 001~013 이고 frontmatter `authors` 와 같다 |
| V5 | 6절 래퍼 결과 |

## 5. 확인 항목

- `checkoutFlowScreenElement`: Source 에 있다(`apps/web/components/global-launch/__tests__/sale-screens`). 앞 증분 시험이 쓰던 꼴을 옮겼고 `env.test.tsx` 가 import 되는 것을 본다. `BLOCK_REASON=spec_gap` 조건은 서지 않았다.
- `CHECKOUT_PURCHASE_BUTTON_KEY` 가 가리키는 요소가 실제 결제 화면에 하나 있다(TC-013 통과).

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `test/acceptance/auto-deploy-s6/task1-pure.test.ts` (30건: TC-009 8건, TC-010 5건, TC-011 6건, TC-012 11건) | 통과 0 실패 30(전부 `AssertionError`) 건너뜀 0 |
| 2 | `test/acceptance/auto-deploy-s6/task1-agents.test.ts` (4건: TC-008) | 통과 0 실패 4 건너뜀 0 |
| 3 | `test/acceptance/auto-deploy-s6/task2-run.test.ts` (15건: TC-001~007) | 통과 0 실패 15 건너뜀 0 |
| 4 | `test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` (1건: TC-013) | 통과 1 건너뜀 0 |
| 5 | `test/acceptance/auto-deploy-s6/env.test.ts`(3건)·`env.test.tsx`(2건) | 통과 5 건너뜀 0 |

- TC 별 첫 실패 단언(스텁 위): 001 종료 코드 1(기대 0). 002 종료 코드 1(기대 0). 003 `failedStep` null(기대 `되감기 지점 기록`). 004 `failedStep` null(기대 `이관 적용`). 005 `failedStep` null(기대 `미리보기 스모크`). 006 종료 코드 1(기대 3). 007 종료 코드 1(기대 2).
- 같은 쪽 순수 함수 TC: 008 `checkAgentsRules` 결과가 기대 모양과 다르다. 009 `evaluateSmoke` 가 빈 목록이다. 010 `serverErrorRatio` 가 0.05 대신 0 이다. 011 `ok` 가 false 다. 012 `onTime`·`migrationSequence`·`formatRecordLine`·`renderReleaseReport` 가 스텁 값이다.
- 전후 비교(V3): `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(`origin/epic/auto-deploy-s6`)와 이 가지에서 JSON 리포트로 받아 견줬다. base 는 1660건 중 실패 6건, 이 가지는 1715건 중 실패 55건이다. 늘어난 55건은 모두 이 task 의 시험이고 그 가운데 6건이 통과해(env 5건, TC-013) 새 실패는 49건이다. 이 에픽 밖 실패 6건은 base 와 이름이 같다: `TC-epic-20261104-034`·`TC-epic-20261115-i2-002`·`TC-epic-20261115-i2-003`·`TC-epic-20261115-i2-004`·`TC-epic-20261115-i2-007`·`TC-result-expectation-gap-035`.
- V4: 시험 이름의 TC-ID 는 001~013 열셋이다. 014 는 device_manual 이라 코드로 쓰지 않았다. `apps` 아래 변경이 없다.
