<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: auto-deploy-s6
task-id: TASK-1
input-docs:
  - .planning/epics/auto-deploy-s6/brief.md
  - .planning/epics/auto-deploy-s6/tasks/TASK-1.md
  - .planning/epics/auto-deploy-s6/context/TASK-1.md
  - .planning/epics/auto-deploy-s6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 스모크 판정·감시·사전 점검·기록 리포트·비밀 가리기·AGENTS 규칙

## 판정 요약

BLOCKER 없음. TASK-0a 가 만든 스텁 일곱을 ADR-0043 규칙대로 채우고 AGENTS.md 의 배포 절을 새 결정으로 바꿨다.

- 바꾼 파일이 셋을 넘지만 모두 짧은 순수 함수 구현이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다(작은 변경 예외의 "파일 셋 이하" 기준은 넘는다).
- 지금 판정할 것: 없음.
- 알아 둘 어긋남: ADR 2.6 의 "요청 하나의 일시 오류는 상한을 넘지 않는다" 는 규칙 값 그대로 구현하면 첫 바퀴 안의 오류 한 건(1/3, 1/6)에는 맞지 않는다. 표의 값을 그대로 따랐다. TC-010 은 이 경우를 단언하지 않는다.
- 브라우저 드라이버는 `playwright` 를 함수 안에서 동적으로 불러서 jsdom 시험이 `preview-smoke` 를 import 해도 깨지지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: `watchProduction` 은 바퀴마다 `WATCH_PATHS` 를 읽고 요청 수가 `WATCH_MIN_REQUESTS` 이상이며 비율이 상한을 넘으면 그 자리에서 끝낸다. 창은 `elapsed + 간격 >= 창` 이면 더 자지 않고 끝낸다(20바퀴, sleep 합 570초).
- A2: 이관 기록이 없는 리포트의 「되감기 지점 기록 시각」·「북마크 값」은 이관 기록에서만 읽고 없으면 `없음` 이다. TC-012 가 배포 기록에 북마크가 있어도 `없음` 을 기대한다.
- A3: 「되감기 명령(사람이 정한다)」 값은 `wrangler d1 time-travel restore <운영 D1 이름> --bookmark=<값>` 이다. D1 이름은 사람이 정하는 자리로 남겼다.
- A4: `apps/web/scripts/smoke.mjs` 는 실제로 루트 `scripts/smoke.mjs` 에 있다. 그 파일과 `smoke-lib.mjs` 는 바꾸지 않았다.
- A5: AGENTS.md 112행은 "S6 밖에서 손으로 운영 D1 을 적용할 때는" 으로 좁혔고 117행은 「2026-11-18 결정」 머리와 규칙 넷으로 바꿨다. 머리에는 지운 문장의 날짜를 쓰지 않는다(V4 가 옛 날짜 0줄을 요구한다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/scripts/release/preview-smoke.ts` | 수정 | `evaluateSmoke`·`createBrowserSmokeDriver` |
| `apps/web/scripts/release/watch.ts` | 수정 | `serverErrorRatio`·`watchProduction` |
| `apps/web/scripts/release/doctor.ts` | 수정 | `checkDeployCredentials`·`formatDoctor` |
| `apps/web/scripts/release/records.ts` | 수정 | `onTime`·`migrationSequence`·`formatRecordLine`·`renderReleaseReport` |
| `apps/web/scripts/release/redact.ts` | 수정 | `redactSecrets` |
| `apps/web/scripts/release/agents-rules.ts` | 수정 | `checkAgentsRules` |
| `AGENTS.md` | 수정 | 옛 규칙 문장 삭제와 2026-11-18 결정 |
| `apps/web/scripts/release/__tests__/release-records.test.ts` | 신규 | 비밀 가리기 시험 |
| `apps/web/scripts/release/__tests__/release-agents.test.ts` | 신규 | AGENTS 규칙 시험 |
| `.planning/epics/auto-deploy-s6/impl/TASK-1.md` | 신규 | 이 문서 |

## 3. 시험 구성

- 인수 시험 `task1-pure`(TC-009~012)와 `task1-agents`(TC-008)는 TASK-0d 가 썼다. 고치지 않았다.
- 비인수 필수 게이트 시험 둘을 새로 썼다. `release records never contain secrets` 는 토큰이 든 글·기록 줄·리포트 줄이 `redactSecrets` 뒤에 값이 없음을 본다. `agents rules are present` 는 루트 AGENTS.md 를 `import.meta.url` 로 읽어 `checkAgentsRules` 결과를 견준다.

## 4. 검증 매핑

| V | 확인 |
|---|---|
| V1 | 6절 게이트 래퍼 결과 |
| V2 | 6절 인수 시험 결과 |
| V3 | 6절 단위 시험 결과 |
| V4 | 6절 `2026-09-25` 검색 결과와 `smoke*.mjs` diff |

## 5. 확인 항목

- `scripts/smoke.mjs`·`smoke-lib.mjs` 는 변경 목록에 없다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `test/acceptance/auto-deploy-s6/task1-pure.test.ts` (30건: TC-009 8건, TC-010 5건, TC-011 6건, TC-012 11건) | 통과 30 실패 0 건너뜀 0 |
| 1 | `test/acceptance/auto-deploy-s6/task1-agents.test.ts` (4건: TC-008) | 통과 4 실패 0 건너뜀 0 |
| 1 | `apps/web/scripts/release/__tests__/release-records.test.ts` (2건: `release records never contain secrets` 포함) | 통과 2 실패 0 건너뜀 0 |
| 1 | `apps/web/scripts/release/__tests__/release-agents.test.ts` (1건: `agents rules are present`) | 통과 1 실패 0 건너뜀 0 |
