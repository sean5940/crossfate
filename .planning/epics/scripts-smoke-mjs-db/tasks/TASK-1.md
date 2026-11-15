<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-scripts-smoke-mjs-db-001, REQ-scripts-smoke-mjs-db-002, REQ-scripts-smoke-mjs-db-003]
tested-by: [TC-scripts-smoke-mjs-db-001, TC-scripts-smoke-mjs-db-002, TC-scripts-smoke-mjs-db-003, TC-scripts-smoke-mjs-db-004, TC-scripts-smoke-mjs-db-009]
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 맞는 토큰 요청의 결과 행과 표지 행을 한 batch 로 쓰고 토큰 확인 경로를 두며 연기 테스트가 표지 헤더를 싣고 끝 확인·대상 막기·실행 요약을 하게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-scripts-smoke-mjs-db-001(맞는 토큰이면 같은 batch 로 표지), 002(토큰이 없거나 틀리면 지금처럼), 003(연기 테스트가 표지를 싣고 끝에 확인). ADR-0031 2.1·2.2·2.3(`context/TASK-1.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 `SMOKE_MARKER_TOKEN` 을 둔 터미널에서 연기 테스트를 돌리면 그 실행이 만든 개인 결과마다 표지 행이 결과 행과 한 트랜잭션으로 남고, 실행 끝에 실행 요약 JSON 한 줄과 표지 누락 여부가 종료 코드로 나온다. 토큰 없이 원격을 대상으로 하면 요청 없이 멈춘다. 이용자 요청은 지금과 같은 SQL·응답이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 표지 판정: `apps/web/server/smoke-marker/marker.ts`(`tokenMatches`·`resolveSmokeMarker`, 거부 로그 한 줄 값 없이), `smoke-marker-source.ts`(`getSmokeMarkerSecret`·`getRequestSmokeMarker`, 런타임 환경의 `SMOKE_MARKER_TOKEN`).
  - 결과 쓰기: `apps/web/lib/db/d1.ts`·`file.ts` 의 `saveReading` 이 `marker` 가 있으면 결과 insert 와 `smokeMarkerInsertStatement` 를 한 `db.batch` 로(파일은 같은 동기 쓰기로) 쓰고 없으면 지금 SQL 그대로. `marked_at` 은 결과 `created_at` 과 같은 값.
  - 호출부: `RESULT_ROW_WRITERS`(TASK-0a 가 채운 목록)의 모든 호출부가 요청마다 `getRequestSmokeMarker()` 를 한 번 불러 그 요청의 모든 `saveReading` 에 넘긴다(S4a 후보: `lib/birth-submit.ts`, `app/actions.ts` → `lib/genderPick.ts`, `server/groups/result-creator.ts`).
  - 확인 경로: `apps/web/server/smoke-marker/handle-check.ts`(2.3 처리 순서), `apps/web/app/api/smoke-markers/check/route.ts`.
  - 연기 테스트: `scripts/smoke-lib.mjs` 의 `isLocalDevTarget`·`newSmokeRunId`·`smokeMarkerHeaders`·`smokeBrowserContextOptions`·`resultIdFromUrl`·`guardSmokeTarget`·`finishSmokeRun` 몸체와 `scripts/smoke-lib.d.mts` 맞춤, `scripts/smoke.mjs` 연결(대상 막기는 `parseSmokeArgs` 인자 오류 처리 뒤·영어판 모드 분기 앞, 페이지는 `browser.newContext(smokeBrowserContextOptions(...))` 문맥에서, `fetchGlobal` 에 두 헤더, 결과 이동마다 `resultIdFromUrl` 로 아이디 모으기, 브라우저를 닫은 뒤 `finishSmokeRun` 의 `exitCode` 로 끝내기).
- 명시적 제외 (non-goals): 표지 저장소 `smoke-marker-store.ts` 몸체(TASK-0a 가 지었다. 결함이 보이면 고치지 않고 멈춘다). 운영 스크립트와 `server/metrics/**`(TASK-2). 결과 지우기에서 표지 행 지우기(ADR 2.1 은 지우지 않는다). 궁합·그룹 표 행 표지. 이용자 화면·GA4. 인수 테스트 파일. `SMOKE_MARKER_TOKEN` 값을 코드·설정·`wrangler.jsonc` 에 적기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 만들기·궁합·성별 고르기·그룹 참여 흐름과 그 시험(표지 없는 호출의 `run()`·batch 호출 수 포함), 결과 지우기 batch, `scripts/smoke-lib.test.mjs` 기존 단언(`parseSmokeArgs`·`summarizeResults`), 연기 테스트 기존 인자와 종료 코드 1·2 의 뜻, 사이트맵·robots(새 경로를 넣지 않는다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음. 운영 Worker 시크릿 설정은 배포 때 사람 몫이다(ADR-0031 2.7).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 에서 TC-scripts-smoke-mjs-db-001·002 가 통과한다(쓰는 곳마다 결과 행 1·표지 행 1·batch 1, drop 대조에서 결과 행 0, 네 경우 표지 0 과 호출 수 같음, 로그에 토큰 값 없음).
- [ ] V2 [integration]: 같은 명령에서 TC-scripts-smoke-mjs-db-003·004 가 통과한다(실행 요약 JSON, 확인 경로 POST 하나, 원격 대상 CLI 네 프로세스 종료 코드 2 와 `[1] 랜딩` 줄 없음).
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/scripts-smoke-mjs-db/` 에서 TC-scripts-smoke-mjs-db-009 가 그대로 통과한다.
- [ ] V4 [static]: `handleSmokeMarkerCheck` 단위 테스트(`apps/web/server/smoke-marker/__tests__/`)가 시크릿 없음·틀린 토큰·짧은 시크릿에서 저장소를 부르지 않고 404, 본문 꼴 오류(문자열 아닌 값, 0개, 201개, json 아닌 content-type)에서 400, 저장소 throw 에서 500, 맞으면 받은 순서의 `unmarked` 200 임을 확인하고 `corepack pnpm test apps/web/server/smoke-marker` 로 통과한다.
- [ ] V5 [static]: `RESULT_ROW_WRITERS` 의 항목마다 그 모듈 안에서 `getRequestSmokeMarker` 가 불리고 그 값이 `saveReading` 셋째 인자로 넘는 줄을 PR 본문 표(모듈·행)로 적는다. Grep `SMOKE_MARKER_TOKEN` 결과가 `apps/web`·`scripts` 안에서 상수 정의와 환경 읽기 줄뿐이고 값 문자열이 0건이다.
- [ ] V6 [static]: CIC-0001 명령 다섯이 이 순서로 모두 종료 코드 0 이고 `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 밖의 경로를 담지 않는다(`integration_test/**`·`test/acceptance/**`·`apps/web/server/metrics/**`·`apps/web/scripts/ops/**`·`.github/**` 없음).

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- 초대 흐름의 상대 결과처럼 연기 테스트가 이동 주소로 결과 아이디를 알 수 없는 단계는 TASK-0a 대응표가 적은 길을 쓴다. 길이 없으면 그 단계를 PR 본문에 적고 끝 확인이 그 결과를 보지 못한다는 사실을 남긴다(ADR-0031 3절 리스크, 표지 점검과 MET-02 가 드러낸다).
- 남은 위험: 브라우저 흐름 전체를 시험 서버에 돌리는 시험은 CI 에 없다(테스트 계획 N절 받아들인 빈틈). `smoke.mjs` 가 표지 함수를 정해진 자리에서 부르는지는 이 PR 검토와 운영 첫 실행(ADR-0031 2.7 ④)이 본다.
