<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0038 6절의 새 심볼을 스텁으로 더하고 N절 확인 항목을 Source 에서 확인해 대응표로 남긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0038 6절 공개 API 시그니처 가운데 바뀌거나 새로 생기는 것(`context/TASK-0a.md` 1절)과 N절이 TASK-0a 에 맡긴 Source 확인 항목(같은 파일 2절). lite 경로(ADR-0028)지만 인수 테스트 경로가 QA 소유라 인수 테스트는 QA task TASK-0d 가 이 task 뒤에 쓴다(INDEX N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0d 가 새 심볼을 import 해 TC 열 개를 컴파일되고 assertion 으로 실패하게 쓸 수 있다. 구현 task 둘(TASK-1 결과 수·과거분·빼기, TASK-2 연기 테스트 가드·표지 점검)이 공용 타입을 따로 고치지 않고 나란히 시작한다. ADR N절 확인 결과가 한 곳(PR 본문 대응표와 `impl/TASK-0a.md`)에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 스텁(6절 시그니처대로, 몸체는 `context/TASK-0a.md` 4절의 기본값):
    - `apps/web/server/smoke-marker/marker.ts`: `BACKFILL_RUN_ID_PREFIX = "backfill-"` 를 여기 둔다(값). `resolveSmokeMarker` 몸체는 바꾸지 않는다(접두 거부는 TASK-1).
    - `apps/web/server/metrics/smoke-backfill.ts`: `BACKFILL_RUN_ID_PREFIX` 를 `marker.ts` 에서 다시 내보낸다(값 그대로). `BackfillRemoveResult`·`removeBackfill`·`formatBackfillRemove` 스텁.
    - `apps/web/server/smoke-marker/smoke-marker-store.ts`: `SmokeMarkerRow` 와 `SmokeMarkerStore` 의 `listMarkers`·`removeBackfillMarkers`. D1·파일·`getSmokeMarkerStore` 세 구현에 스텁(`[]`·`{ removed: [] }`)으로 더한다. 기존 세 메서드는 바꾸지 않는다.
    - `apps/web/server/metrics/smoke-run-check.ts`: `SmokeRunSummary.aborted?: true`, `SmokeCheckMode`, `SmokeRunWindow`, `RUN_WINDOW_TAIL_MS = 15 * 60 * 1000`(값), `SmokeRunCheckResult` 의 `mode`·`aborted`·`window` 와 `runId: string | null`, `inRunWindow`·`checkSmokeWindow` 스텁. `checkSmokeRun` 기본값에 새 칸을 채운다.
    - `scripts/smoke-lib.mjs`: `formatSmokeRunStart`·`runGuardedSmoke` 스텁. `finishSmokeRun` 은 선택 인자 `aborted`·`abortOnCheckFailure` 를 받기만 하고 1증분 몸체 그대로 둔다. `formatSmokeRunSummary` 는 그대로 둔다.
    - `scripts/smoke-lib.d.mts`: 위 변경을 6절과 같은 글자로 선언한다(`SmokeRunRecorder` 포함). `SmokeRunSummary` 에 `aborted?: true` 를 더해 `smoke-run-check.ts` 의 것과 글자까지 같게 한다.
  - 1증분 시험 가운데 엔지니어 소유인 것(`apps/web/server/smoke-marker/__tests__/export-contract.test.ts` 같은 export 목록 단언)이 새 export 로 깨지면 같은 PR 에서 목록에 더한다.
  - Source 대응 기록: `context/TASK-0a.md` 2절의 확인 항목마다 정한 값·근거 파일과 행을 PR 본문 대응표와 `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md` 에 적는다. 특히 (1) 결과 수를 쓰는 다른 운영 스크립트가 있는지와 두 목록 SQL 이 `readings` 만 읽는지, (2) `scripts/smoke.mjs` 기존 모드에서 `launch()` 뒤 흐름을 끊는 `process.exit`·`process.exitCode` 자리, `try` 밖에서 던질 수 있는 자리, 결과 아이디를 읽는 자리(행 번호), (3) 결과 만들기 단계가 2xx 가 아닌 응답이나 결과 페이지 도달 실패를 실패로 기록하는지(통과로 남는 길이 있으면 그 행), (4) 1증분 인수 시험의 `checkSmokeRun`·`formatSmokeRunCheck` 통째 비교 단언(S4a 가 본 것: TC-006 146·156·165행)과 영어판 모드 출력 전체를 견주는 시험, (5) 파일 저장소 표지 꼴(`smokeMarkers[resultId] = { markedAt, runId }`)에서 `listMarkers`·`removeBackfillMarkers` 를 낼 길. 이 표는 TASK-0d·TASK-1·TASK-2 가 읽는다.
- 명시적 제외 (non-goals): 인수 테스트 파일(`integration_test/acceptance/**`·`test/acceptance/**`, QA 소유라 TASK-0d). 스텁 몸체 채우기(`resolveSmokeMarker` 접두 거부, 결과 수·점검·과거분·빼기 계산, `runGuardedSmoke`·`formatSmokeRunStart`, 새 저장소 메서드 몸체). `scripts/smoke.mjs`(TASK-2). 운영 스크립트 진입점 `apps/web/scripts/ops/**` 몸체(TASK-1·TASK-2). 시험 대역 `sqliteD1()`. CI workflow·`ultra.config.json`·`package.json` 의존성. 이관(이 증분은 표를 바꾸지 않는다). Product 저장소 쓰기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs`, epic root 에서 green 인 1증분 인수 TC-scripts-smoke-mjs-db-001~004·009 와 앞 에픽 인수 TC, `createD1SmokeMarkerStore` 세 메서드와 결과 쓰기 batch, `finishSmokeRun` 의 1증분 동작·출력, `corepack pnpm build`·`corepack pnpm typecheck`(두 `SmokeRunSummary` 선언이 서로 넘겨져야 한다).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 6절 시그니처를 그대로 둘 수 없으면(예: 두 `SmokeRunSummary` 선언을 같은 글자로 둘 수 없음) 이 task 를 blocked 로 두고 S3 로 돌린다. 결과 만들기 단계에 실패를 통과로 남기는 길이 있으면 PR 본문 첫머리에 적어 TASK-2 범위로 넘긴다(ADR-0038 2.2). 스텁 머지는 막지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 1절의 새 export(`BACKFILL_RUN_ID_PREFIX`(marker.ts), `SmokeMarkerRow`, `SmokeCheckMode`, `SmokeRunWindow`, `RUN_WINDOW_TAIL_MS`, `inRunWindow`, `checkSmokeWindow`, `BackfillRemoveResult`, `removeBackfill`, `formatBackfillRemove`, `formatSmokeRunStart`, `runGuardedSmoke`, `.d.mts` 의 `SmokeRunRecorder`)마다 Grep(`export (async )?(function|const|interface|type|declare function|declare const) <이름>`)이 그 파일에서 정확히 한 곳을 찾는다. `smoke-backfill.ts` 의 `BACKFILL_RUN_ID_PREFIX` 는 `marker.ts` 를 다시 내보내는 줄이다. `SmokeMarkerStore` 에 `listMarkers`·`removeBackfillMarkers` 가 있고 세 구현이 둘을 가진다. 6절 대조표(파일·이름·종류·값이 정해진 상수의 값 `backfill-`·900000)가 PR 본문에 있다.
- [ ] V2 [static]: `scripts/smoke-lib.d.mts` 와 `apps/web/server/metrics/smoke-run-check.ts` 의 `SmokeRunSummary` 선언 본문이 글자까지 같고 둘 다 `aborted?: true` 를 가진다(PR 본문에 두 선언을 나란히 붙인다). `corepack pnpm typecheck` 가 종료 코드 0 이다.
- [ ] V3 [static]: 스텁이 1증분 동작을 바꾸지 않는다. `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ test/acceptance/scripts-smoke-mjs-db/ scripts/smoke` 에서 1증분 TC-scripts-smoke-mjs-db-001·002·003·004·009 와 `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 가 머지 전과 같이 통과하고, TC-005~008 은 머지 전과 같이 실패한다(PR 본문에 머지 전후 통과·실패 목록을 붙인다).
- [ ] V4 [static]: CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 인수 테스트는 필수 체크에서 빠진다: 둘째 명령은 `.github/workflows/ci.yml` 49행과 같은 `--exclude '**/acceptance/**'` 꼴이다(lite 의 인수 테스트 제외, plan-infra-07). 머지 전후 vitest 요약의 통과 수가 줄지 않았다.
- [ ] V5 [static]: PR 본문 대응표와 `impl/TASK-0a.md` 에 2절 확인 항목 (1)~(5) 마다 정한 값과 근거 파일·행이 있다. (2) 는 `Grep "process\.exit"` 로 `scripts/smoke.mjs` 의 모든 자리를 찾아 `launch()` 앞·뒤로 가른 목록이고 빠진 것이 0 이다.
- [ ] V6 [static]: `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 대상 파일·고친 엔지니어 단위 테스트·`.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`apps/web/scripts/ops/**`·`package.json` 이 목록에 없다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- 스텁 기본값은 TASK-0d 가 쓰는 TC 를 assertion 으로 실패시키는 자리다(`context/TASK-0a.md` 4절 표). 1증분 TASK-0a 가 둔 스텁(결과 수·점검·과거분 몸체)은 지금도 스텁이라 그대로 둔다. 스텁을 몸체로 채우지 않는다.
- 이 task 가 공용 타입을 미리 넓히는 까닭: `SmokeRunSummary`(두 파일)·`SmokeMarkerStore`·`SmokeRunCheckResult` 는 구현 task 둘과 TASK-0d 가 함께 기댄다. 한쪽 구현 task 가 넓히면 다른 task 가 deps 로 이어져 나란히 돌지 못한다(sdlc-plan 처리 절차 4).
- 확인 항목의 확정 값은 이 task 의 PR 본문과 `impl/TASK-0a.md` 에 둔다. ADR-0038 N절은 Product 문서라 S4b 가 고치지 않는다. 결과 수 스크립트를 더 찾았으면 PR 본문 첫머리에 적어 TASK-1 범위와 TASK-0d 의 TC-001 단언에 넣게 한다.
