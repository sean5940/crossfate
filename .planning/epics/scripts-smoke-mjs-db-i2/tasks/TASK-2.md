<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-scripts-smoke-mjs-db-i2-002, REQ-scripts-smoke-mjs-db-i2-003, REQ-scripts-smoke-mjs-db-i2-004]
tested-by: [TC-scripts-smoke-mjs-db-i2-002, TC-scripts-smoke-mjs-db-i2-003, TC-scripts-smoke-mjs-db-i2-004, TC-scripts-smoke-mjs-db-i2-005]
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-2.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 연기 테스트 흐름을 가드로 감싸 시작 줄과 중단 요약을 내게 하고 표지 점검 스크립트가 요약·시각 창 두 모드로 세게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-scripts-smoke-mjs-db-i2-002(표지 점검이 끝까지 간 요약과 부분 요약을 세고 중단 표시를 낸다), 003(중간에 실패해도 그때까지의 아이디로 요약을 낸다), 004(요약 없는 실행을 시각 창으로 센다). ADR-0038 2.2·2.3·7절 전제(`context/TASK-2.md`)와 그 절이 「그대로」 라고 가리킨 ADR-0031 2.5. EVT-scripts-smoke-mjs-db-i2-02 기록 줄(`smoke_run_checked` 열 칸).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 연기 테스트 출력에서 시작 줄과 마지막 요약 줄을 늘 얻고(단계가 실패한 실행은 `"aborted":true`), 그 출력을 `smoke-marker-check --summary` 에 넣어 표지 없이 남은 결과와 중단 여부를 읽으며, 요약이 없는 실행은 `--window --from --to [--run-id]` 로 센다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `scripts/smoke-lib.mjs`: `formatSmokeRunStart`·`runGuardedSmoke` 몸체(레코더는 같은 아이디 한 번, 넣은 순서), `finishSmokeRun` 의 `aborted`·`abortOnCheckFailure` 갈래, `formatSmokeRunSummary` 의 `"aborted":true` 꼬리(키 순서 `kind`·`runId`·`baseUrl`·`resultIds`·`unmarkedResultIds`·`markerCheck`·`aborted`, 칸이 없으면 1증분 글자 그대로). 새 인자 없는 `finishSmokeRun` 호출의 동작·출력은 바꾸지 않는다.
  - `scripts/smoke.mjs`: 기존 모드의 `launch()` 부터 브라우저 닫기까지를 `body(recorder)` 로 옮겨 `runGuardedSmoke({ …, now: () => new Date(), fetch, log: console.log, logError: console.error, body })` 에 넘기고 그 `exitCode` 로 `process.exit` 한다. `body` 는 끝에 `summarizeResults(results).exitCode` 를 돌려주고 `finally` 에서 브라우저를 닫는다. `noteResult`·`noteMatchResults` 는 `recorder.addResultId` 를 부른다. `body` 안에 `process.exit`·`process.exitCode` 를 남기지 않는다(TASK-0a 대응표의 자리 목록). 인자 오류·대상 막기·영어판 모드 분기(`launch()` 앞 셋)는 그대로다. TASK-0a 대응표가 결과 만들기 단계에 실패를 통과로 남기는 길을 찾았으면 그 단계를 실패로 기록하게 고친다.
  - `scripts/smoke-lib.test.mjs`(새 함수 단위 시험)와 `scripts/smoke-marker-wiring.test.mjs`(70~77행의 `finishSmokeRun(` 한 번·`process.exit(finished.exitCode)` 단언을 「`runGuardedSmoke(` 한 번, 그 반환 종료 코드로 끝냄, `body` 안에 `process.exit` 없음, 시작 줄은 대상 막기 뒤」 로 고친다).
  - `apps/web/server/metrics/smoke-run-check.ts`: `parseSmokeRunSummary`(마지막 `smoke_run_summary` 줄, 시작 줄 무시, `aborted` 가 `true` 가 아닌 값이면 throw), `checkSmokeRun`(`mode: 'summary'`, `aborted = summary.aborted === true`, `window: null`), `inRunWindow`·`checkSmokeWindow`(`from > to` 면 throw), `formatSmokeRunCheck`(`중단된 실행: 예|아니오` 또는 `점검 창: <from>~<to> + 15분` 한 줄, 끝 JSON 열 칸, 결과 아이디 밖의 값 없음).
  - `apps/web/scripts/ops/smoke-marker-check.ts`: `--summary <파일>` 과 `--window --from --to [--run-id]` 두 모드, 섞거나 둘 다 없으면 1, 종료 코드 0·2·1, 읽기만. 단위 테스트 `apps/web/scripts/ops/__tests__/smoke-marker-check.test.ts`.
- 명시적 제외 (non-goals): 결과 수·과거분·빼기(`smoke-exclusion.ts`·`smoke-backfill.ts`·`smoke-marker-store.ts`·`marker.ts`·`backfill-smoke-markers.ts`, TASK-1). 영어판 모드에 요약·시작 줄 붙이기와 강제 종료 신호 처리(PRD 6절). 인수 테스트 파일(QA 소유. 1증분 TC-006 기대값 갱신은 TASK-0d 가 먼저 한다). 브라우저 흐름을 시험 서버에 돌리는 시험.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 1증분 TC-scripts-smoke-mjs-db-003(`finishSmokeRun` 직접 호출 네 경우)·004(대상 막기, 표준 출력에 첫 단계 줄 없음), `scripts/smoke-lib.test.mjs` 의 기존 단언(`parseSmokeArgs`·`summarizeResults` 등), 영어판 모드 출력 끝 두 줄 꼴(ADR-0015), `integration_test/acceptance/seo-geo-aeo/english-smoke-targets.test.ts`, `env.test.ts` 의 CLI 인자 오류 길(종료 코드 2).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/smoke-guard.test.ts` 에서 TC-scripts-smoke-mjs-db-i2-003 의 여섯 경우가 통과한다((i)·(ii) 아이디 하나·`aborted` true·종료 1·두 길 요약 같음·`reason=error`/`step_failed`, (iii) `marker_check_failed`, (iv) 칸 없음·종료 1, (v) 1증분 꼴 여섯 키·종료 0, (vi) 아이디 0·`skipped`·요청 0).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/run-check.test.ts` 에서 TC-scripts-smoke-mjs-db-i2-002(시작 줄 무시, `중단된 실행: 아니오`, 열 키), 004(`중단된 실행: 예`, `aborted` false·`"yes"` 는 throw), 005(창 안 셋·표지 없는 둘 `p2`·`p3`, 경계 true·true·false·false, `from > to` throw)가 통과한다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ scripts/smoke apps/web/scripts/ops` 에서 1증분 TC-scripts-smoke-mjs-db-003·004·006(TASK-0d 가 고친 열 칸 기대값)과 `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs`·`env.test.ts` 가 통과한다(1증분 TC-005·007·008 은 TASK-1 몫이라 이 V 에서 묻지 않는다). 새 단위 테스트가 `smoke-marker-check` CLI 의 종료 코드 0·2, 요약 줄 없음 1, `--summary` 와 `--window` 를 섞으면 1, 둘 다 없으면 1, `--window` 의 오프셋 없는 시각이면 1 을 확인한다. 고친 배선 시험이 `smoke.mjs` 글에서 `runGuardedSmoke(` 가 한 번이고 `body` 함수 안에 `process.exit` 가 없음을 단언한다.
- [ ] V4 [static]: `git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test test` 가 빈 출력이다(인수 시험을 고치지 않았다). `Grep "process\.exit" scripts/smoke.mjs` 결과가 TASK-0a 대응표의 `launch()` 앞 자리와 마지막 `runGuardedSmoke` 반환 종료 한 자리뿐이다.
- [ ] V5 [static]: CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고 `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 밖의 경로를 담지 않는다(`apps/web/server/metrics/smoke-exclusion.ts`·`smoke-backfill.ts`·`apps/web/server/smoke-marker/**`·`apps/web/scripts/ops/backfill-smoke-markers.ts`·`integration_test/**`·`test/acceptance/**` 없음).

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- 남은 위험: `smoke.mjs` 의 실제 브라우저 흐름이 `body` 로 옮겨졌는지, 결과 아이디를 읽는 자리마다 `recorder.addResultId` 를 부르는지는 인수 시험이 보지 않는다(테스트 계획 N절 받아들인 빈틈). V3 의 배선 시험과 PR 검토, 배포 뒤 운영 실행(시작 줄·요약 줄)이 본다. 로컬 개발 서버 대상 수동 실행 결과(시작 줄·요약 줄 두 줄)를 PR 본문에 붙인다.
- 1증분 TC-006 기대값 갱신은 진입 웨이브 QA task TASK-0d 가 한다(QA 소유 경로, INDEX N절). 그 시험이 이 task 구현과 어긋나 보이면 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- `SmokeRunSummary` 두 선언(`smoke-lib.d.mts`·`smoke-run-check.ts`)은 TASK-0a 가 이미 같은 글자로 넓혀 두었다. 이 task 는 선언을 바꾸지 않는다.
