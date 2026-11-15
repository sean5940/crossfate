<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: blocked
epic-key: scripts-smoke-mjs-db
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0031 6절 모듈을 스텁으로 두고 표지 표 이관·표지 저장소·시험 도움 모듈을 더하며 Source 확인 결과를 대응표로 남긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0031 6절 공개 API 시그니처(`context/TASK-0a.md` 2.3)와 N절이 TASK-0a 에 맡긴 Source 확인 항목(같은 파일 2.5). lite 경로(ADR-0028)지만 인수 테스트 경로가 QA 소유라 인수 테스트는 QA task TASK-0d 가 이 task 뒤에 쓴다(INDEX N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0d 가 6절 심볼을 import 해 인수 테스트 TC 아홉을 컴파일되고 assertion 으로 실패하게 쓸 수 있다. 구현 task 둘(TASK-1 표지 쓰기·연기 테스트, TASK-2 운영 스크립트)이 서로 기대지 않고 나란히 시작할 수 있다. ADR N절이 TASK-0a 에 맡긴 Source 확인 결과가 한 곳(PR 본문 대응표와 `impl/TASK-0a.md`)에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 이관 `apps/web/migrations/0009_smoke_markers.sql`: ADR 6절 SQL 한 문장 그대로. 마지막 번호가 0008 이 아니면 그 다음 번호를 쓰고 PR 본문에 적는다. 기존 이관은 바꾸지 않는다.
  - 스텁(6절 시그니처대로, 몸체는 타입 기본값: 함수는 `null`·`false`·`0`·빈 배열·빈 집합·빈 문자열·빈 객체, `Promise` 는 그 값으로 풀림, 결과 객체는 칸마다 기본값, `handleSmokeMarkerCheck` 는 `{ status: 404 }`, `guardSmokeTarget` 은 `{ ok: true }`, `finishSmokeRun` 은 `exitCode: 0` 과 빈 요약, `requests: 0`):
    - `apps/web/server/smoke-marker/marker.ts`, `smoke-marker-source.ts`, `handle-check.ts`, `result-row-writers.ts`, `apps/web/app/api/smoke-markers/check/route.ts`(빈 본문 404)
    - `apps/web/server/metrics/smoke-exclusion.ts`, `smoke-run-check.ts`, `smoke-backfill.ts`
    - `apps/web/scripts/ops/smoke-marker-check.ts`·`backfill-smoke-markers.ts`(기존 ops 진입점 꼴로, 종료 코드 1 을 내는 스텁)
    - `scripts/smoke-lib.mjs` 에 6절 함수 여덟을 더하고 `scripts/smoke-lib.d.mts`(기존 export 와 새 export 의 타입, `SmokeRunSummary` 따로 선언)를 만든다. 기존 export 와 `scripts/smoke.mjs` 는 바꾸지 않는다.
  - 값이 정해진 상수는 스텁이어도 그 값을 둔다: `SMOKE_TOKEN_HEADER`·`SMOKE_RUN_HEADER`·`SMOKE_MARKER_SECRET_ENV`·`SMOKE_MARKER_MIN_SECRET_LENGTH`·`SMOKE_RUN_ID_PATTERN`·`SMOKE_MARKER_COLUMNS`·`SMOKE_MARKER_CHECK_ENDPOINT`·`SMOKE_MARKER_CHECK_MAX_IDS`·`RESULT_COUNT_SCRIPTS`·`SMOKE_MARKER_READ_COLUMNS`·`DEPLOY_WINDOW_MS`·`BACKFILL_RUN_ID_PREFIX`. `RESULT_ROW_WRITERS` 는 Source 에서 찾은 개인 결과 행 호출부 전부로 채운다(S4a 후보는 `context/TASK-0a.md` 3절).
  - 몸체까지 짓는 공용 자리(두 구현 task 와 TASK-0d 가 함께 기대어 따로 짓지 않게 한다):
    - `apps/web/server/smoke-marker/smoke-marker-store.ts` 전부: `createD1SmokeMarkerStore`(세 메서드, `addMarkers` 는 한 `db.batch` 에 `on conflict (result_id) do nothing`), `createFileSmokeMarkerStore`(로컬 `.data/store.json` 과 같은 파일, 옛 파일은 빈 목록), `getSmokeMarkerStore`, `smokeMarkerInsertStatement`. 이 모듈은 결과 표를 쓰지 않는다.
    - `scripts/smoke-lib.mjs` 의 `formatSmokeRunSummary`(`JSON.stringify` 한 줄). TASK-2 의 TC-006 이 이 줄을 읽어 TASK-1 에 기대지 않게 한다.
    - 시험 도움 모듈 `apps/web/test-support/smoke-marker.ts`: `countingD1`(batch·run 호출 수), `createPersonalResultViaRequest`(`RESULT_ROW_WRITERS` 의 호출부를 실제로 부른다. `smoke-marker-source` 를 대체해 헤더·시크릿만 넣고 판정은 실제 `resolveSmokeMarker` 를 쓴다. 저장소는 넘긴 `db` 위 D1 구현, 소유 쿠키·`redirect`·`next/headers` 는 기존 test-support 도우미 꼴로 대체).
    - `Store.saveReading` 의 셋째 선택 인자 `marker?: SmokeMarker | null` 를 타입(`apps/web/lib/db/types.ts`, `apps/web/lib/store.ts`, `lib/genderPick.ts` 의 deps 타입)에만 더한다. 두 구현은 인자를 받고 무시한다(지금 동작 그대로).
  - 새 비인수 단위 테스트: `apps/web/server/smoke-marker/__tests__/`(표지 저장소·이관), `apps/web/test-support/__tests__/` 또는 같은 디렉터리의 도움 모듈 시험(V3).
  - Source 대응 기록: `context/TASK-0a.md` 2.5 의 확인 항목마다 정한 값·근거 파일과 행을 PR 본문 대응표와 `.planning/epics/scripts-smoke-mjs-db/impl/TASK-0a.md` 에 적는다. 특히 미리보기 판이 운영 D1(맨 위 `crossfate-db` 바인딩)을 쓰는지, 연기 테스트 각 결과 생성 단계에서 결과 아이디를 읽는 길(초대 흐름 상대 결과 포함), 연기 테스트가 실제로 만드는 결과 수(둘 이상인지), 지우기 단계가 `deleteReading` 을 거치는지. 이 표는 TASK-0d 가 TC 를 쓸 때 결과 표 이름·결과 저장 메서드 이름으로 읽는다.
- 명시적 제외 (non-goals): 인수 테스트 파일(`integration_test/acceptance/**`·`test/acceptance/**`, QA 소유라 TASK-0d). 표지 판정·확인 경로·결과 쓰기 batch·호출부가 표지를 넘기는 일(TASK-1). 연기 테스트 표지 함수 몸체와 `scripts/smoke.mjs`(TASK-1). 결과 수 계산·점검·과거분 몸체와 `conversion-rate`·`yearly-revisit` 출력(TASK-2). 배포 체크리스트(TASK-2). CI workflow·`ultra.config.json`·`package.json` 의존성. 운영 D1 이관 적용과 시크릿 설정(사람). Product 저장소 쓰기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, epic root 에서 green 인 앞 에픽 인수 TC, `scripts/smoke-lib.test.mjs` 의 기존 단언, `corepack pnpm build`, 이관 0001~0008 적용 결과, 결과 만들기 SQL(표지가 없으면 지금 그대로).

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 시그니처를 그대로 둘 수 없으면(예: `RESULT_ROW_WRITERS` 의 호출부를 시험에서 부를 길이 없음) 이 task 를 blocked 로 두고 S3 로 돌린다. 연기 테스트가 결과를 하나만 만들거나 초대 흐름 상대 결과 아이디를 읽을 길이 없으면 PR 본문 첫머리에 적어 사람에게 알린다(테스트 계획 N절 상류 확인). 스텁 머지는 막지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 2.3 의 export 마다 Grep(`export (async )?(function|const|interface|type) <이름>`)이 정확히 한 곳을 찾고, 6절 대조표(파일·이름·종류·값이 정해진 상수의 값)가 PR 본문에 있다. 빠진 export 가 0개다.
- [ ] V2 [static]: `apps/web/migrations/0009_smoke_markers.sql`(또는 PR 본문에 적은 다음 번호)의 SQL 이 ADR 6절 문장과 글자가 같다. 새 비인수 단위 테스트(`apps/web/server/smoke-marker/__tests__/`)가 `sqliteD1()` 에서 `pragma table_info(smoke_markers)` 칸 셋과, `createD1SmokeMarkerStore` 의 `addMarkers`(같은 아이디 두 번이면 `added` 0)·`findUnmarked`(받은 순서)·`listMarkedResultIds` 를 확인하고 `corepack pnpm test apps/web/server/smoke-marker` 로 통과한다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 `countingD1` 이 `batch`·`run` 호출을 하나씩 세고, `createPersonalResultViaRequest` 가 `RESULT_ROW_WRITERS` 의 항목마다 헤더 없이 불렀을 때 `resultId` 가 null 이 아니고 결과 표 행이 1 늘며 `smoke_markers` 행이 0 임을 확인하고 `corepack pnpm test apps/web/test-support apps/web/server/smoke-marker` 로 통과한다(TASK-0d 의 TC-001·002 가 기대는 도움 모듈이 스텁 위에서 실제로 결과를 만든다는 확인).
- [ ] V4 [static]: CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 인수 테스트는 필수 체크에서 빠진다: 둘째 명령은 `ultra.config.json` `gates` 둘째 줄·`ci.yml` 49행과 같은 `--exclude '**/acceptance/**'` 꼴이다(lite 의 인수 테스트 제외). 머지 전후 vitest 요약의 통과 수가 줄지 않았다.
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 2.5 항목마다 정한 값·근거 파일과 행이 있다. `RESULT_ROW_WRITERS` 의 각 항목에 그 호출부가 `saveReading` 을 부르는 행 번호가 있고 `Grep "saveReading\("` 로 `apps/web` 의 시험 밖 호출부를 모두 찾아 목록과 견준 결과(빠진 것 0, 뺀 것은 이유)가 있다.
- [ ] V6 [static]: `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 2절 대상 경로·새 단위 테스트·`.planning/epics/scripts-smoke-mjs-db/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`package.json` 이 목록에 없다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- 스텁 기본값은 TASK-0d 가 쓰는 TC 를 assertion 으로 실패시키는 자리다: TC-001·002 는 `resolveSmokeMarker` 가 `null` 이라 표지 행 0, TC-003 은 `finishSmokeRun` 의 `exitCode` 0, TC-004 는 `guardSmokeTarget` 의 `ok: true`, TC-005 는 `computeConversionExcludingMarked` 의 0, TC-006 은 `parseSmokeRunSummary`·`checkSmokeRun` 기본값, TC-007 은 `selectBackfillCandidates`·`parseDeployTimes`, TC-008 은 `applyBackfill`·`backfillRunId`. 그래서 표지 저장소·도움 모듈을 이 task 가 미리 지어도 red-first 가 선다. 스텁을 몸체로 채우지 않는다.
- 표지 저장소·`formatSmokeRunSummary`·시험 도움 모듈을 이 task 가 짓는 까닭: 두 구현 task 가 모두 기대는 공용 자리라 한쪽 task 가 지으면 다른 task 가 deps 로 이어져 나란히 돌지 못한다(sdlc-plan 처리 절차 4 「여러 task 가 함께 고칠 수밖에 없는 파일은 TASK-0a 가 자리를 미리 만든다」). 시험 도움 모듈 `apps/web/test-support/**` 는 QA 소유 glob 밖이다(S4a 게이트가 지목하지 않았다).

### blocked 사유 (2026-11-15)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #561 · head 5876e03 · scope: {"foreign": [{"evidence": "harness_write:hw-20261115121342-57318-626fc4e1", "kind": "cross_epic", "path": "DESIGN.md", "repo": "product"}, {"evidence": "harness_write:hw-20261115121704-53745-396f027e", "kind": "cross_epic", "path": "decisions/adr/0033-judgment-audit-and-solar-terms.md", "repo": "product"}, {"evidence": "harness_write:hw-20261115121342-57318-626fc4e1", "kind": "cross_epic", "path":… · 검증: sdlc_task_verify (2026-11-15)

### blocked 사유 (2026-11-15)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #561 · head b9b3859 · scope: {"foreign": [{"evidence": "harness_write:hw-20261115124333-41012-a9c56fd6", "kind": "cross_epic", "path": "DESIGN.md", "repo": "product"}, {"evidence": "harness_write:hw-20261115124333-41012-a9c56fd6", "kind": "cross_epic", "path": "decisions/adr/0033-judgment-audit-and-solar-terms.md", "repo": "product"}, {"evidence": "harness_write:hw-20261115125129-49640-e447a287", "kind": "cross_epic", "path":… · 검증: sdlc_task_verify (2026-11-15)
