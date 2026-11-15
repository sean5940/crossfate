<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: scripts-smoke-mjs-db
task-id: TASK-0a
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/tasks/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0031 6절 모듈을 스텁으로 두고 표지 표 이관·표지 저장소·시험 도움 모듈을 더하며 Source 확인 결과를 대응표로 남긴다

## 판정 요약

6절 시그니처를 그대로 둘 수 없는 곳(승인 전에 먼저 읽는다):

- `RESULT_ROW_WRITERS` 는 모듈 경로만으로 호출부를 가르지 못한다(`birth-submit.ts` 에 호출부 둘: 62·85행). 타입은 `readonly string[]` 그대로, 값을 `<경로>#<함수>` 로 적는다. TASK-0d 가 항목을 파일 경로로만 읽으면 깨진다.
- ADR 이 기존 포트라고 부른 `D1PreparedStatement` 는 `lib/db/d1.ts:29` 에서 export 되지 않는다. `export` 를 붙인다.
- 6절 `createResult(record, marker?)` 는 실제로 `Store.saveReading(input, nickname?)`(`lib/db/types.ts:57`)이다. `saveReading(input, nickname?, marker?)` 로 더한다.
- 파일 표지 저장소가 결과 쓰기에 지워지지 않으려면 `lib/db/file.ts` 의 `Database` 에 선택 칸 `smokeMarkers` 가 필요하다(`loadFileDb`·`saveFileDb` 가 아는 칸만 되쓴다). 칸이 있을 때만 키를 담아 기존 출력은 바꾸지 않는다.
- `sqliteD1().batch` 는 트랜잭션이 아니다(`lib/__tests__/sqliteD1.ts:57-61` 이 문장을 차례로 `run`). TC-001 의 "대조 db 에서 결과 행이 늘지 않는다" 가 이 대역에서 성립하지 않는다. `countingD1` 이 `batch` 를 begin·commit·rollback 으로 감싼다. `sqliteD1.ts` 는 건드리지 않는다.
- 계획 밖으로 `lib/db/file.ts` 의 `saveFileDb` 를 임시 파일 + `rename` 쓰기로 바꿨다. 새 시험이 늘자 전체 단위 시험에서 기존 경쟁(파일 저장소 시험의 쓰기와 결과 페이지 시험의 구매 읽기)이 세 번 연달아 드러났다. 근거는 6절 7행.

- 만드는 것: 이관 `0009_smoke_markers.sql`, 6절 스텁(서버 10·ops 2·`smoke-lib` 함수 여덟과 `.d.mts`), 몸체까지 짓는 공용 자리 넷(표지 저장소·`formatSmokeRunSummary`·`test-support/smoke-marker.ts`·`saveReading` 셋째 인자 타입), 새 단위 시험 일곱, Source 대응표(N절).
- 지금 판정할 것: (1) `RESULT_ROW_WRITERS` 값 꼴 `<경로>#<함수>`. (2) 트랜잭션 포장을 `countingD1` 에 두는 것(`sqliteD1.ts` 를 고치면 V6 범위 밖 파일이 늘고 다른 시험이 영향받는다). (3) `countingD1` 에 `writeCalls()` 를 6절 밖으로 더하는 것(TC-007 의 "쓰기 호출 0" 은 select 도 세는 `runCalls` 로 못 센다).
- 남은 위험: `pickGender` 어댑터가 `@/app/actions` 를 시험에서 import 할 수 있는지는 batch 6 에서 처음 드러난다(안 풀리면 blocked, S3 로). 궁합 상대 결과 아이디는 URL 에 없다(N절 4항, TASK-1 이 읽는 지점을 더한다). 미리보기(`cf:preview`)는 운영 D1 이 아닌 로컬 시뮬레이션 D1 이다. `verify_gate_mapping.py` 는 task 의 V 형식을 못 읽어 `skipped` 였고 배정은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-001 대조의 원자성을 `countingD1` 포장에 맡길지 `sqliteD1.ts` 직접 수정으로 할지 | TASK-0d(QA)·사람 | 이 문서의 포장안이면 조치 없음. 반대면 `sqliteD1.ts` 를 범위에 더하고 V6 를 고친다 |
| `getRequestSmokeMarker()` 호출 위치가 시험 어댑터가 닿는 함수 안이어야 한다 | TASK-1 | 항목 4 는 `result-creator.ts` `create` 안(`group-actions.ts` 쪽이면 어댑터가 못 닿는다). N절 6항 |

## 1. 가정·전제

- A1: lite 경로라 인수 테스트는 쓰지 않는다. 새 시험은 경로에 `acceptance` 가 없는 곳에 두어 CIC-0001 에서 돈다(`docs/conventions.md` 99행).
- A2: 스텁 기본값은 task 2절 규칙 그대로다. 애매한 칸: 기본 요약은 `kind:'smoke_run_summary'`·문자열 `''`·배열 `[]`·`unmarkedResultIds:null`·`markerCheck:'skipped'`, `appliedAt` 은 받은 `now`, `period` 는 받은 값, `ConversionResult` 기본 `{period, results:0, convertedResults:0, ratePercent:null, orphanPaid:0}`, `YearlyRevisitResult` 기본 `{cohortYear:0, weeks:[], denominator:0, numerator:0, ratePercent:null}`. 스텁 기본값을 단언하는 시험은 쓰지 않는다(TASK-1·2 가 채우면 깨진다).
- A3: `findUnmarked(ids)` 는 첫 등장만 남기고 표지 행이 없는 아이디를 받은 순서로 낸다. D1 바인딩 한도(쿼리당 100개) 때문에 90개씩 끊어 `where result_id in (...)` 를 돈다. `addMarkers` 도 중복을 제거하고 빈 목록이면 `batch` 를 부르지 않는다(`{added:0}`).
- A4: `marked_at` 은 `now.toISOString()`(UTC `Z`)이다. `readings.created_at`(`d1.ts:101`)과 같은 꼴이라 TASK-1 이 결과의 `createdAt` 으로 `new Date(...)` 를 넘기면 두 문자열이 같다(TC-001).
- A5: `smokeMarkerInsertStatement` 는 `addMarkers` 와 같은 SQL(`insert into smoke_markers (result_id, marked_at, run_id) values (?, ?, ?) on conflict (result_id) do nothing`)이다. 표가 없으면 문장이 던져 batch 가 실패한다.
- A6: `getSmokeMarkerStore()` 는 `getConversionSource`(`conversion-source.ts:120-134`)처럼 첫 호출에서 `../../lib/db/index.ts` 의 `d1Binding()` 을 동적으로 읽어 D1 이 있으면 D1, 없으면 `DATA_DIR` 파일을 쓴다. 운영자가 Node 로 직접 읽으므로 값 import 에 `@/` 를 쓰지 않고 상대 경로에 `.ts` 를 붙이며 `D1Database` 는 `import type`(`ops-cli.ts:8-11`).
- A7: 스텁의 안 쓰는 인자로 린트 경고(기준선 오류 0 경고 2)가 늘면 그 파일 머리에 `/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */` 를 둔다.
- A8: 화면·결함 수정 task 가 아니라 컨테이너 대안·근본 원인 표는 뺀다. 파일 저장소의 기존 쓰기는 이미 `exclusive` 로 감쌌고(`file.ts:104,124,141,171,208,225`) 표지 쓰기도 같다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/migrations/0009_smoke_markers.sql` | 신규 | ADR 6절 SQL 한 문장. 마지막 번호가 0008 | read |
| `apps/web/server/smoke-marker/marker.ts` | 신규(스텁+상수) | 상수 여섯·`SmokeMarker`·`tokenMatches`·`resolveSmokeMarker` | read |
| `apps/web/server/smoke-marker/smoke-marker-source.ts` | 신규(스텁) | `getSmokeMarkerSecret`·`getRequestSmokeMarker` | read |
| `apps/web/server/smoke-marker/smoke-marker-store.ts` | 신규(몸체) | 표지 저장소 D1·파일·`getSmokeMarkerStore`·`smokeMarkerInsertStatement` | read |
| `apps/web/server/smoke-marker/handle-check.ts` | 신규(스텁) | 상수 둘·타입·`handleSmokeMarkerCheck` | read |
| `apps/web/server/smoke-marker/result-row-writers.ts` | 신규(값) | `RESULT_ROW_WRITERS` 네 항목 | read, qmd |
| `apps/web/app/api/smoke-markers/check/route.ts` | 신규(스텁) | 빈 본문 404 `POST` | read |
| `apps/web/server/metrics/smoke-exclusion.ts` | 신규(스텁+상수) | 결과 수 제외 계산 | read |
| `apps/web/server/metrics/smoke-run-check.ts` | 신규(스텁) | 실행 요약 해석·점검 | read |
| `apps/web/server/metrics/smoke-backfill.ts` | 신규(스텁+상수) | 과거분 후보·적용 | read |
| `apps/web/scripts/ops/smoke-marker-check.ts` | 신규(스텁) | `main` 종료 코드 1, `runAsEntry` | read |
| `apps/web/scripts/ops/backfill-smoke-markers.ts` | 신규(스텁) | 같은 꼴 | read |
| `scripts/smoke-lib.mjs` | 수정 | 함수 여덟 추가(`formatSmokeRunSummary` 는 몸체). 기존 export 18개 그대로 | read |
| `scripts/smoke-lib.d.mts` | 신규 | 기존 18개·새 8개 타입, `SmokeRunSummary` 따로 선언 | read |
| `apps/web/test-support/smoke-marker.ts` | 신규(몸체) | `countingD1`·`createPersonalResultViaRequest` | read |
| `apps/web/lib/db/types.ts` | 수정 | `saveReading` 셋째 선택 인자 | read, qmd |
| `apps/web/lib/db/d1.ts` | 수정 | `export interface D1PreparedStatement`, 셋째 인자 수용(무시) | read |
| `apps/web/lib/db/file.ts` | 수정 | `Database.smokeMarkers?`·`loadFileDb` 보존, 셋째 인자 수용(무시) | read |
| `apps/web/lib/store.ts` | 수정 | 래퍼가 셋째 인자를 넘김 | read, qmd |
| `apps/web/lib/genderPick.ts` | 수정 | `GenderPickDeps.saveReading` 타입에 셋째 선택 인자(호출은 그대로) | read |
| `apps/web/server/smoke-marker/__tests__/smoke-markers-migration.test.ts` | 신규 | V2 이관 | read |
| `apps/web/server/smoke-marker/__tests__/smoke-marker-store.test.ts` | 신규 | V2 저장소 | read |
| `apps/web/server/smoke-marker/__tests__/save-reading-marker-argument.test.ts` | 신규 | 셋째 인자 수용·무시 | read |
| `apps/web/server/smoke-marker/__tests__/result-row-writers.test.ts` | 신규 | V5 전수 대조 | read |
| `apps/web/server/smoke-marker/__tests__/export-contract.test.ts` | 신규 | V1 한 곳·상수 값 | read |
| `apps/web/server/smoke-marker/__tests__/smoke-run-summary-line.test.ts` | 신규 | `formatSmokeRunSummary`·`.d.mts` | read |
| `apps/web/test-support/__tests__/smoke-marker.test.ts` | 신규 | V3 | read |

신규 폴더는 `apps/web/server/smoke-marker/` 뿐이고 나머지 상위 폴더는 실재한다.

**손대지 말 것**: `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·루트 `package.json`(V6). `lib/__tests__/sqliteD1.ts`. 이관 0001~0008. `conversion-rate.ts`·`yearly-revisit.ts`(TASK-2). `birth-submit.ts`·`actions.ts`·`result-creator.ts` 호출부(TASK-1). `scripts/smoke-lib.test.mjs` 기존 단언. `sqliteD1UpTo.test.ts`·`consent-record.test.ts`(N절 5항). 스텁 몸체 채우기.

## 3. Commit 로드맵

「파일 5개」는 운영 코드·스텁 파일 수로 센다. 시험은 짝으로 붙는다. batch 마다 운영 코드 200줄 안이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표지 표 이관과 표지 저장소 | `0009_smoke_markers.sql`, `marker.ts`, `smoke-marker-store.ts`, `lib/db/d1.ts`(export 한 줄), `lib/db/file.ts`(`smokeMarkers?` 칸·`loadFileDb` 보존만), `__tests__/smoke-markers-migration.test.ts`, `__tests__/smoke-marker-store.test.ts` | 새 시험 둘. 판정 순서(받은 순서)·null 빈값(빈 목록·옛 파일)·경계값(90개 끊기)을 새로 쓰므로 시험을 이 batch 에 둔다 |
| 2 | `saveReading` 셋째 인자(타입만) | `lib/db/types.ts`, `lib/store.ts`, `lib/genderPick.ts`, `__tests__/save-reading-marker-argument.test.ts`. 계획은 `d1.ts`·`file.ts` 구현도 인자를 받게 했지만 실제로는 인터페이스에만 더했다(인자가 적은 함수도 대입되고 안 쓰는 인자가 린트 경고를 늘린다). TASK-1 이 표지를 쓸 때 두 구현에 인자를 더한다 | 기존 `db.test.ts`·`genderPick.test.ts`·`birth-submit*.test.ts` 통과, 새 시험, `typecheck` |
| 3 | 확인 경로·호출부 목록 스텁 | `smoke-marker-source.ts`, `handle-check.ts`, `result-row-writers.ts`, `app/api/smoke-markers/check/route.ts`, `__tests__/result-row-writers.test.ts`, `__tests__/export-contract.test.ts`(1차) | 새 시험, `build`(새 route) |
| 4 | 결과 수·점검·과거분 스텁 | `smoke-exclusion.ts`, `smoke-run-check.ts`, `smoke-backfill.ts`, `scripts/ops/smoke-marker-check.ts`, `scripts/ops/backfill-smoke-markers.ts`, `__tests__/export-contract.test.ts`(상수 추가) | `export-contract`, `typecheck`, `lint` 경고 수 |
| 5 | 연기 테스트 도우미 여덟 함수 | `scripts/smoke-lib.mjs`, `scripts/smoke-lib.d.mts`, `__tests__/smoke-run-summary-line.test.ts` | 새 시험, `scripts/smoke-lib.test.mjs` 기존 단언, `typecheck` |
| 6 | 시험 도움 모듈 | `apps/web/test-support/smoke-marker.ts`, `apps/web/test-support/__tests__/smoke-marker.test.ts` | V3 시험. null 빈값·판정 순서 새로 씀 → 시험 파일 포함 |

순서: 2 는 `SmokeMarker` 를 `marker.ts`(1)에서, 6 은 3 의 두 파일을 가져온다. batch 마다 해당 시험과 `typecheck`, CIC-0001 다섯 줄은 batch 6 뒤 한 번. batch 1 전에 base 의 vitest 통과 수를 적어 둔다(V4).

### 3.1 몸체까지 짓는 것의 설계

**표지 저장소**: D1 `listMarkedResultIds` 는 `select result_id from smoke_markers` 를 `Set` 으로. `findUnmarked` 는 A3. `addMarkers` 는 `smokeMarkerInsertStatement` 를 모아 `db.batch` 한 번, `added` 는 결과별 `meta.changes` 합(충돌은 0). `readings` 를 쓰지 않는다. 파일 `createFileSmokeMarkerStore(dir)` 는 `loadFileDb(dir).smokeMarkers`(없으면 `{}`, 값 `{markedAt, runId}`)를 읽고 `addMarkers` 는 `exclusive` 안에서 load→없는 아이디만 더함→`saveFileDb`. `file.ts` 는 `await import("../../lib/db/file.ts")` 로 늦게 부른다(`conversion-source.ts:99`). `deleteReading` 은 표지를 지우지 않는다(ADR 2.2).

**`formatSmokeRunSummary`**: 키 순서를 `kind, runId, baseUrl, resultIds, unmarkedResultIds, markerCheck` 로 고정한 새 객체를 `JSON.stringify` 한 한 줄. 호출자 객체의 키 순서에 기대지 않아 TC-003·006 이 글자 그대로 같다.

**`countingD1(db)`**: `prepare` 가 `bind`·`first`·`run` 을 감싼 문장을 내고 `WeakMap` 으로 바깥→안쪽 문장을 찾는다. `run()` 한 번이면 `runCalls` +1(select 도 센다), `first()` 는 안 센다. `batch` 한 번이면 `batchCalls` +1, 그 안 문장 실행은 `runCalls` 에 더하지 않는다. `writeCalls()` 는 SQL 이 `/^\s*(insert|update|delete|replace|drop|create|alter)\b/i` 인 문장 수. `batch` 는 안쪽 db 에 `prepare("begin").run()`→안쪽 `batch`→`commit`(던지면 `rollback` 뒤 다시 던짐)으로 감싸고 중첩은 깊이 표시로 막는다(빈 batch 는 `[]`). 운영 D1 batch 가 한 트랜잭션이라는 ADR 2.1 확인에 대응하는 대역 쪽 약속이다. `rawDb(countingDb)` 는 어댑터의 준비·정리 SQL 이 세기에 섞이지 않게 하는 모듈 안 함수다.

**`createPersonalResultViaRequest({ db, secret, headers, writer? })`**
1. `writer` 가 없으면 `RESULT_ROW_WRITERS[0]`. 목록에 없으면 던진다. `<경로>#<함수>` 로 갈라 아래 어댑터로 보낸다.
2. 소스 대체는 `vi.doMock` + `vi.resetModules()` + 동적 import 다. 도움 모듈은 시험 파일이 아니라 `vi.mock` 끌어올림이 닿지 않는다. 선례: `test-support/epic-20261104/screens.ts:111`(`vi.doMock`), `locale-flows.ts` 의 `await import("@/app/actions")`. `resetModules` 는 호출마다 부른다(앞선 호출이 캐시한 호출부가 옛 대체를 쥐지 않게).
3. 대체(모두 `doMock`): `server-only`·`@/node_modules/server-only/index.js`(`docs/conventions.md` 100행), `next/headers`·`@/node_modules/next/headers.js`(도움 모듈 안 쿠키 항아리. `headers()` 는 `new Headers(요청 헤더)`, `cookies()` 는 `get/getAll/has/set/delete`. `epic-20261104/fixtures.ts:40-72` 모양을 베끼고 그 파일은 import 하지 않는다), `next/navigation`(`redirect(url)` 이 `Object.assign(new Error("NEXT_REDIRECT"), {redirectUrl: url})` 을 던진다. `paid-entry-flow.test.ts:30-40`), `next/cache`(빈 함수 둘), `@/lib/db`(`d1Binding: () => db`, `store: () => d1Store(db)`, `storeKind: () => "d1"`. `store()` 는 시험에서 파일 저장소로 물러서므로 통째 대체가 유일한 길이고 `d1Binding` 도 대체해야 `getSmokeMarkerStore` 가 같은 db 를 본다), `@/server/smoke-marker/smoke-marker-source`(`getSmokeMarkerSecret: () => secret`, `getRequestSmokeMarker: () => resolveSmokeMarker(new Headers(headers), secret)`. 실제 `resolveSmokeMarker` 는 공장 안 `await import("@/server/smoke-marker/marker")`). 호출부가 `@/` 로 부르든 상대 경로로 부르든 같은 파일이라 둘 다 바뀐다.
4. `OWNER_SECRET` 을 도움 모듈이 `process.env` 에 고정값으로 잠깐 두고 끝에서 이전 값으로 되돌린다(`lib/ownership.ts:23-32` 가 `getCloudflareContext` 실패 뒤 `process.env` 를 읽는다. `vi.unstubAllEnvs` 는 시험 파일의 다른 stub 을 지우므로 쓰지 않는다).
5. 끝에서 `vi.doUnmock` 으로 대체를 풀고 `vi.resetModules()` 를 한 번 더 부른다. 호출부가 던지면 잡아 `{status:500, resultId:null}` 로 돌려준다(TC-001 대조가 행 수로 관측하도록). 준비·정리 SQL 은 `rawDb(db)` 로 돌린다.

| 항목 | 준비 | 부르는 것 | 상태·결과 아이디 | 정리 |
|---|---|---|---|---|
| `birth-submit.ts#submitReading` | 없음 | `submitReading(FormData{locale:"ko", date:"1990-05-17", unknownTime:"on"})` | `ok` 면 200 과 `result.id`, 아니면 400·null | 없음 |
| `birth-submit.ts#submitMatch` | `readings` 에 초대한 사람 행 `support-inviter` 직접 insert(`matches` 가 `readings` 를 외래 키로 가리키고 `node:sqlite` 는 외래 키를 켠 채 돈다: `0001_init.sql:25-26`) | `submitMatch(FormData{..., inviterId:"support-inviter"})` | `ok` 면 `matches.reading_b`(상대 결과)를 읽어 200 과 그 아이디 | `matches` 행과 `support-inviter` 행 삭제(결과 표 +1 이 상대 결과 하나가 되게) |
| `app/actions.ts#pickGender` | 성별 없는 `support-base` 직접 insert, 쿠키 항아리에 `ownerCookieHeader(["support-base"])`, `FormData{readingId, gender:"female", locale:"ko"}` | `pickGender({}, form)`(`actions.ts:57`) | 던진 `redirectUrl` 의 `/result/<id>` 가 새 결과, 200. 오류 상태면 400 | `support-base` 행 삭제 |
| `result-creator.ts#getResultCreator` | 없음 | `getResultCreator().create({date:"1990-05-17", unknownTime:true}, "ko")`(`:62-67`) | `resultId`, 200 | 없음 |

준비·정리 행은 표지 없이 직접 넣고 지워 `smoke_markers` 에 닿지 않고 결과 표 증가는 항상 1 이다. `pickGender` 어댑터는 `@/app/actions` 의 큰 import 사슬을 위 대체 아래서 푼다. 실패하면 batch 6 에서 멈추고 blocked 로 S3 에 돌린다. `addGenderReading` 직접 호출로 줄이지 않는다(표지 인자를 넘길 `actions.ts:64-69` 배선을 빼먹는다).

### 3.2 새 시험의 단언

파일 머리 `// @vitest-environment node`, 도움 모듈 시험은 `vi.setConfig({ testTimeout: 60_000 })` 추가.

- **`smoke-markers-migration.test.ts`**: `*_smoke_markers.sql` 이 ADR 문장을 글자 그대로 담음(`resultReactionsMigration.test.ts:33-40` 꼴), 번호 > 8, `tableColumns(sqliteD1()).smoke_markers` = `[...SMOKE_MARKER_COLUMNS]` 와 `pragma_table_info`(pk·notnull), `pragma_foreign_key_list` 빈 목록, `sqliteD1UpTo(번호-1)` 에 표 없음.
- **`smoke-marker-store.test.ts`**: D1: `addMarkers(["a","b"])` → `added` 2·`marked_at`=`now.toISOString()`·`run_id`. 같은 아이디 다시 → `added` 0, 행 수·첫 행 값 불변. `["a","a"]` → 1. 빈 목록 → `{added:0}`·`batch` 0회. 세 아이디 → `batch` 1회. `findUnmarked(["c","a","b"])`(a 표지) → `["c","b"]`, 빈 입력 `[]`, 190개 입력의 길이·순서, 중복은 첫 등장만. `d1Store(db).deleteReading` 뒤에도 표지 행이 남는다. `smokeMarkerInsertStatement` 를 결과 insert 와 한 batch 에 넣으면 두 행이 생긴다. 파일(`mkdtemp`, `.data` 안 건드림): 파일 없음·`smokeMarkers` 없는 옛 파일은 빈 `Set`·`findUnmarked` 가 입력 전부. `addMarkers` 뒤 `loadFileDb`→`saveFileDb` 를 거쳐도 표지와 기존 `readings` 가 남는다.
- **`save-reading-marker-argument.test.ts`**: `d1Store(sqliteD1()).saveReading(input, "닉", {runId})` → `readings` +1·`smoke_markers` 0·반환 꼴 불변. `lib/store.ts` 가 셋째 인자를 `store().saveReading` 에 넘긴다(`lib/db` `vi.mock`).
- **`result-row-writers.test.ts`**: 항목을 `<경로>#<함수>` 로 갈라 파일 실재·함수 선언 확인. `apps/web` 시험 밖 소스(`__tests__`·`test-support`·`node_modules`·`.next`·`.open-next` 제외)에서 주석 줄을 뺀 `\bsaveReading\(` 호출 파일 집합 = 항목의 호출 파일(`pickGender` 는 `genderPick.ts`) ∪ 예외 `{lib/store.ts, lib/db/d1.ts·file.ts·types.ts, scripts/qa/seed-fixtures.ts}`.
- **`export-contract.test.ts`**: 6절 export 이름마다 `export (async )?(function|const|interface|type) <이름>` 이 소스 한 곳뿐. 상수 값 단언(N절 1항 값 전부, 패턴은 `smoke-20261114T120000Z-a1b2c3` 일치·65자 불일치). batch 3 에서 만들고 4 에서 상수를 더한다.
- **`smoke-run-summary-line.test.ts`**: `formatSmokeRunSummary` 가 `\n` 없는 한 줄, `JSON.parse` 가 입력과 깊게 같음, 키 순서 고정, 같은 입력은 같은 글자, `unmarkedResultIds: null` 유지. 컴파일 단언: `.d.mts` 의 `SmokeRunSummary` 와 `smoke-run-check.ts` 의 같은 이름 타입이 서로 대입된다(`apps/web` 시험은 `typecheck` 범위라 `.d.mts` 가 선다는 증거).
- **`smoke-marker.test.ts`**: `countingD1` — `run` 한 번 `runCalls` 1, `first` 안 셈, 문장 둘 batch 는 `batchCalls` 1·`runCalls` 그대로, `writeCalls` 는 write 문만, `[정상 insert, 없는 표 insert]` batch 는 던지고 정상 행도 안 남는다. `createPersonalResultViaRequest` — 항목마다 새 `countingD1(sqliteD1())` 에 헤더 없이 부르면 200·`resultId` null 아님·`readings` +1(그 아이디 행 있음)·`smoke_markers` 0. `readings` 를 drop 한 db 는 던지지 않고 `{status:500, resultId:null}`. 목록 밖 `writer` 는 던진다. 호출 뒤 `@/lib/db` 대체가 풀렸는지 확인. 헤더 실은 요청의 표지 행은 단언하지 않는다(스텁이라 0, TASK-1 이후는 TC-001 몫).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3,4 | static | `export-contract.test.ts` 가 6절 export 이름마다 정의 줄이 정확히 한 곳임을 소스를 읽어 센다. `corepack pnpm typecheck` 가 스텁 시그니처를 컴파일한다. 대조표(N절 1항)를 PR 본문에 옮긴다 | `context/TASK-0a.md` 2.3 의 export 마다 Grep(`export (async )?(function\|const\|interface\|type) <이름>`)이 정확히 한 곳을 찾고, 6절 대조표(파일·이름·종류·값이 정해진 상수의 값)가 PR 본문에 있다. 빠진 export 가 0개다. |
| V2 | 1 | static | `smoke-markers-migration.test.ts` 가 SQL 파일 글자·칸·번호를 읽어 비교한다 | `apps/web/migrations/0009_smoke_markers.sql`(또는 PR 본문에 적은 다음 번호)의 SQL 이 ADR 6절 문장과 글자가 같다. 새 비인수 단위 테스트(`apps/web/server/smoke-marker/__tests__/`)가 `sqliteD1()` 에서 `pragma table_info(smoke_markers)` 칸 셋과, `createD1SmokeMarkerStore` 의 `addMarkers`(같은 아이디 두 번이면 `added` 0)·`findUnmarked`(받은 순서)·`listMarkedResultIds` 를 확인하고 `corepack pnpm test apps/web/server/smoke-marker` 로 통과한다. |
| V2 | 1 | unit | `smoke-marker-store.test.ts` 의 `addMarkers` 두 번(`added` 0)·`findUnmarked`(받은 순서·190개)·`listMarkedResultIds`·파일 구현·`deleteReading` 뒤 표지 잔존 | 위 V2 행과 같은 문구 |
| V3 | 6 | integration | `smoke-marker.test.ts`: 실제 호출부 네 곳을 `sqliteD1()` 위에서 헤더 없이 불러 `resultId` null 아님·`readings` +1·`smoke_markers` 0. `countingD1` 의 batch·run 세기와 batch 포장 | 새 비인수 단위 테스트가 `countingD1` 이 `batch`·`run` 호출을 하나씩 세고, `createPersonalResultViaRequest` 가 `RESULT_ROW_WRITERS` 의 항목마다 헤더 없이 불렀을 때 `resultId` 가 null 이 아니고 결과 표 행이 1 늘며 `smoke_markers` 행이 0 임을 확인하고 `corepack pnpm test apps/web/test-support apps/web/server/smoke-marker` 로 통과한다(TASK-0d 의 TC-001·002 가 기대는 도움 모듈이 스텁 위에서 실제로 결과를 만든다는 확인). |
| V4 | 6 | static | CIC-0001 다섯 명령을 순서대로. 통과 수를 batch 1 전 base 값과 견주고 린트 경고가 기준선 2건을 넘지 않는지 본다 | CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 인수 테스트는 필수 체크에서 빠진다: 둘째 명령은 `ultra.config.json` `gates` 둘째 줄·`ci.yml` 49행과 같은 `--exclude '**/acceptance/**'` 꼴이다(lite 의 인수 테스트 제외). 머지 전후 vitest 요약의 통과 수가 줄지 않았다. |
| V5 | 3 | static | `result-row-writers.test.ts` 가 `saveReading(` 호출 파일 전수와 항목 목록을 대조한다. 대응표는 N절 2·3항 | PR 본문 대응표에 `context/TASK-0a.md` 2.5 항목마다 정한 값·근거 파일과 행이 있다. `RESULT_ROW_WRITERS` 의 각 항목에 그 호출부가 `saveReading` 을 부르는 행 번호가 있고 `Grep "saveReading\("` 로 `apps/web` 의 시험 밖 호출부를 모두 찾아 목록과 견준 결과(빠진 것 0, 뺀 것은 이유)가 있다. |
| V6 | 6 | static | `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 를 2절 표와 대조(마지막 batch 뒤 한 번) | `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 2절 대상 경로·새 단위 테스트·`.planning/epics/scripts-smoke-mjs-db/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`package.json` 이 목록에 없다. |

`device`·`out-of-scope` 로 받은 V 없음.

## 5. 리스크·트레이드오프

- 리스크: `saveReading` fan-in. 시험 밖 호출·전달 지점이 `lib/store.ts:15`, `birth-submit.ts:62,85`, `genderPick.ts:43,75`, `actions.ts:67`, `result-creator.ts:64`, `seed-fixtures.ts:61,62`, `locale-flows.ts:30` 로 5개를 넘는다. 대응: 인자를 선택으로만 더해 기존 호출이 그대로 컴파일된다(batch 2 가 `typecheck` 와 기존 시험으로 확인). 두 구현은 인자를 받고 무시한다. graphify skip 사유: 이 작업트리에 `.planning/graphify-out/graph.json` 이 없다. 대체 근거는 `saveReading(` Grep 전수(N절 2항).
- 리스크: `Database` 에 선택 칸을 더하면 `loadFileDb` 사용처(`file-reaction-store.ts`, `conversion-source.ts`)가 영향을 받는다. 대응: 칸이 있을 때만 키를 담아 기존 출력을 바꾸지 않는다. `file-purchase-store.ts:111-117` 은 파일 전체를 되써 다른 칸을 보존한다.
- 리스크: `vi.resetModules()` 가 호출마다 큰 import 사슬을 다시 읽어 느리다(특히 `pickGender`). 대응: `vi.setConfig({ testTimeout: 60_000 })`(AGENTS 선례). TASK-0d 시험도 필요하다(N절 6항).
- 리스크: `countingD1` 포장이 이미 열린 트랜잭션 위에서 `begin` 으로 던질 수 있다. 대응: 깊이 표시로 중첩하지 않는다. 스텁 route 가 라우트 목록에 `/api/smoke-markers/check` 를 더한다. 대응: 빈 본문 404 라 노출이 없고 V4 `build` 가 본다(목록 고정 시험은 못 찾음). D1 `batch` 문장 수 한도는 TASK-2 가 과거분 목록 상한으로 정한다.
- 트레이드오프: 호출부별 어댑터를 위해 `<경로>#<함수>` 꼴을 새로 정했다. 모듈 단위 목록이면 `submitMatch` 가 시험에서 빠진다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · static `apps/web/server/smoke-marker/__tests__/smoke-markers-migration.test.ts`(6건 green), unit `apps/web/server/smoke-marker/__tests__/smoke-marker-store.test.ts`(17건 green). 전체 게이트 `GATE_VERIFY_RESULT=green` | skip: 이 작업트리에 `.planning/graphify-out/graph.json` 이 없다(get_neighbors 가 graph.json not found). `D1PreparedStatement` 에 `export` 만 붙였고 시그니처는 그대로다. 대체 근거는 `saveReading` Grep(시험 포함 25파일) | `smoke-marker-store.ts` 의 `INSERT_SQL` 에서 `on conflict (result_id) do nothing` 을 빼면 「이미 표지가 있는 아이디를 다시 더하면 added 0」 1건이 `UNIQUE constraint failed` 로 red. 되돌린 뒤 green | 테스트: `apps/web/server/smoke-marker/__tests__/smoke-markers-migration.test.ts` ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0 (이관 글자·칸·번호·외래 키 없음을 고정하는 계약 단언이라 결함 종류 다섯에는 안 든다)<br>테스트: `apps/web/server/smoke-marker/__tests__/smoke-marker-store.test.ts` ← V2 — 케이스 17개 / 경계값 1(190개 끊기)·단위 변환 0·판정 순서 3(받은 순서·첫 등장만·다시 더해도 처음 행 유지)·null 빈값 5(빈 목록 더하기·빈 목록 묻기·저장 파일 없음·표지 칸 없는 옛 파일·표지 칸 없는 파일 되쓰기). 나머지 8개는 V2 가 직접 적은 저장소 계약(added 수·한 묶음 호출·삭제 뒤 표지 잔존·한 묶음 두 행)<br>테스트 이름: 제목 23개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V2 대응. `describe`: 「연기 테스트 표지 표 이관」·「D1 표지 저장소」·「파일 표지 저장소」<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V 직접 배정 없음(task 의 V 를 새로 채우는 batch 가 아니고 batch 3·6 이 기대는 타입 기반이다). 로드맵 검증은 충족: 기존 `db.test.ts`·`genderPick.test.ts`·`birth-submit.test.ts`·`birth-submit-start.test.ts` 와 새 `save-reading-marker-argument.test.ts` 5파일 green, 전체 게이트(typecheck 포함) green | `saveReading` 시그니처 변경(셋째 선택 인자)이라 graphify 대상이지만 skip: `.planning/graphify-out/graph.json` 없음. 대체로 `saveReading` Grep 시험 포함 25파일 80줄, 시험 밖 호출·전달 지점은 계획 5절의 목록과 같다(`lib/store.ts`·`birth-submit.ts` 2곳·`genderPick.ts` 2곳·`actions.ts`·`result-creator.ts`·`seed-fixtures.ts`·`locale-flows.ts`). 인자를 선택으로만 더해 호출부 수정 0, 호환 주석: 시그니처 변경은 추가뿐이고 caller 전수 수정은 필요 없다 | `lib/store.ts` 가 셋째 인자를 `store().saveReading` 에 넘기는 줄을 빼면 「받은 표지를 그대로 넘긴다」 1건이 red(저장소가 `(input, "닉")` 만 받음). 되돌린 뒤 green | 테스트: `apps/web/server/smoke-marker/__tests__/save-reading-marker-argument.test.ts` ← 계획 batch 2 검증 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0 (둘 다 인자 전달·무시 계약 단언)<br>모킹: `@/lib/db` 하나(`store()` 를 대체, 협력자 1개라 상한 안)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 계획 batch 2 검증에 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V5 충족 · static `apps/web/server/smoke-marker/__tests__/result-row-writers.test.ts`(3건 green, `saveReading(` 호출 파일 전수 = 목록 호출 파일 + 예외 다섯). V1 은 batch 4 와 함께 채운다: 이 batch 몫 서버 파일 여섯 export 는 `export-contract.test.ts` 1차(4건 green). `build`(새 route 포함)와 `typecheck` 는 전체 게이트 `GATE_VERIFY_RESULT=green` 에 든다 | skip: 새 export 만 더했다(기존 심볼 시그니처 변경 0). 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | `result-row-writers.ts` 에서 `result-creator.ts#getResultCreator` 항목을 빼면 「항목 네 개」와 「호출 파일 전수」 2건이 red(`result-creator.ts` 가 목록에 없는 호출 파일로 잡힘). 되돌린 뒤 green | 테스트: `apps/web/server/smoke-marker/__tests__/result-row-writers.test.ts` ← V5 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(빈 목록·중복 항목 가드). 나머지 2개는 V5 가 직접 적은 목록과 호출부 전수 대조<br>테스트: `apps/web/server/smoke-marker/__tests__/export-contract.test.ts`(1차) ← V1 — 케이스 4개 / 경계값 1(실행 아이디 64자 통과·65자 탈락)·단위 변환 0·판정 순서 0·null 빈값 0. 나머지 3개는 V1 이 직접 적은 export 정의 한 곳 확인과 상수 값(표지·확인 경로)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V1·V5 대응. `describe`: 「개인 결과 행을 쓰는 호출부 목록」·「ADR-0031 6절 export 계약」<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족(서버·ops 몫) · static `apps/web/server/smoke-marker/__tests__/export-contract.test.ts`(6건 green: 서버 여섯 파일·ops 둘의 export 정의 한 곳, 상수 값 포함). `typecheck`·`lint`(오류 0, 래퍼가 경고 수를 내지 않아 경고 2건 기준선 유지는 직접 못 셈)·`build` 는 전체 게이트 `GATE_VERIFY_RESULT=green`. V1 의 `smoke-lib.mjs` 여덟 export 와 `test-support` 둘은 batch 5·6 몫이라 남는다. 6절 대조표를 PR 본문에 옮기는 일은 오케스트레이터 몫 | skip: 새 export 만 더했다(기존 심볼 시그니처 변경 0). `.planning/graphify-out/graph.json` 없음 | `smoke-backfill.ts` 의 `DEPLOY_WINDOW_MS` 를 `20 * 60 * 1000` 으로 바꾸면 「배포 창은 30분이고…」 1건이 red(1200000 ≠ 1800000). 되돌린 뒤 green | 테스트: `apps/web/server/smoke-marker/__tests__/export-contract.test.ts`(상수 추가) ← V1 — 추가 케이스 2개(위 1차 4개와 합쳐 파일 6개) / 경계값 0·단위 변환 1(배포 창 30분 = 1_800_000ms)·판정 순서 0·null 빈값 0. 나머지 1개는 결과 수 스크립트 이름·표지 표 읽기 칸 값<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응. 스텁 기본값을 단언하는 시험은 쓰지 않았다(TASK-1·2 가 채우면 깨진다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | 이 batch 에 직접 배정된 V 는 없다(로드맵 검증: 새 시험·기존 `scripts/smoke-lib.test.mjs`·`typecheck`). 모두 충족: 새 `apps/web/server/smoke-marker/__tests__/smoke-run-summary-line.test.ts`(4건 green), 기존 `smoke-lib.test.mjs` 는 단언을 바꾸지 않았고 전체 게이트 `GATE_VERIFY_RESULT=green` 에 든다. V1 의 `smoke-lib.mjs` 몫: Grep `export (async )?function <이름>` 이 여덟 이름마다 `scripts/smoke-lib.mjs` 한 곳(`export-contract.test.ts` 는 이 batch 파일이 아니라 넓히지 않았다). 기존 export 는 계획의 18개가 아니라 17개다(`^export ` 17줄) | skip: 새 export 만 더했다(기존 export 시그니처 변경 0). `.planning/graphify-out/graph.json` 없음 | (1) `formatSmokeRunSummary` 를 `JSON.stringify(summary)` 로 바꾸면 「키 순서가 다른 요약을 넣어도…같은 글자가 나온다」 1건이 red. 되돌린 뒤 green. (2) `.d.mts` 의 `unmarkedResultIds` 를 `string[]` 로 바꾸면 전체 게이트 `typecheck`·`build` 가 이 시험 파일에서 TS2345·TS2344 로 red(`.d.mts` 가 typecheck 범위에 든다는 확인). 되돌린 뒤 green | 테스트: `apps/web/server/smoke-marker/__tests__/smoke-run-summary-line.test.ts` ← V1(`.d.mts`)·로드맵 batch 5 검증 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(`unmarkedResultIds` null 유지). 나머지 3개는 TASK-2 TC-003·006 이 기대는 줄 계약(한 줄·되읽기 동일, 키 순서 고정)과 두 `SmokeRunSummary` 타입 동일(컴파일 단언)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 계획 3.2 의 단언에 대응. `describe`: 「연기 테스트 실행 요약 줄」. 스텁 기본값을 단언하는 시험은 쓰지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족 · integration `apps/web/test-support/__tests__/smoke-marker.test.ts`(11건 green: `countingD1` 4건, `RESULT_ROW_WRITERS` 네 항목마다 헤더 없이 불러 200·`resultId` 있음·`readings` +1·그 아이디 행 있음·`smoke_markers` 0, 결과 표 없는 db 의 500, 목록 밖 호출부 던짐, 호출 뒤 대체·환경 값 복원). `pickGender` 는 `@/app/actions` import 사슬이 대체 아래서 풀렸다. V4 충족 · static 전체 게이트(설치·`test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build` 다섯 줄) `GATE_VERIFY_RESULT=green`. 래퍼가 통과 수와 경고 수를 내지 않아 직접 견주지 못했다. 대신 batch 5·6 diff 는 시험을 지우지 않고 더하기만 했다(`git diff --numstat` 삭제 0, 나머지는 새 파일). 한 회차 red 로그에서 전체 384파일 4089건을 봤다. V6 충족 · static `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 22경로와 작업트리 새 경로 다섯이 모두 2절 표 안이고 `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`package.json` 은 없다 | skip: 새 시험 도움 모듈의 새 export 둘뿐이다(기존 심볼 변경 0). `.planning/graphify-out/graph.json` 없음 | (1) `countingD1` 의 batch 가 begin·commit 을 건너뛰게 바꾸면 「batch 안의 문장 하나가 실패하면…행도 남지 않는다」 red(행 1). (2) `pickGender` 어댑터가 소유 쿠키를 빈 목록으로 만들면 그 항목이 400 으로 red. 둘 다 되돌린 뒤 green | 테스트: `apps/web/test-support/__tests__/smoke-marker.test.ts` ← V3 — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(결과 표가 없을 때 빈 결과 아이디). 나머지 10개는 V3 가 직접 적은 세기 계약(run·first, batch, 쓰기 호출, batch 되돌림)과 호출부 네 항목, 목록 밖 호출부 거절, 호출 뒤 복원<br>모킹: 도움 모듈이 `vi.doMock` 으로 여섯 모듈을 바꾼다. `server-only`·`next/headers`·`next/navigation`·`next/cache` 는 Next 요청 범위 대역이다. `@/lib/db` 는 V3 의 결과 표 관측점이고 `smoke-marker-source` 는 TC-001·002 의 헤더·시크릿 주입점이다. 상한 3 을 넘지만 계획 3.1 이 정한 integration 도움 모듈이라 그대로 두었다<br>테스트 이름: 제목 8개(it.each 하나 포함) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V3·계획 3.2 대응. 헤더를 실은 요청의 표지 행은 단언하지 않았다(판정이 스텁이라 0, TASK-0d TC-001 몫). 그래서 `smoke_markers` 0 단언의 양성 대조는 아직 없다. `describe`: 「countingD1」·「createPersonalResultViaRequest」<br>주석 문체: 직역·의인화·자리 0건 |
| 7(게이트 경쟁) | V4 충족 · batch 1~6 커밋 뒤 메인이 돌린 전체 게이트가 세 번 연달아 `test` 한 줄만 red 였다(typecheck·lint·build green). 떨어진 것은 매번 `components/global-launch/__tests__/offer-area-pages.test.tsx`(또는 `en-paywall-pages.test.tsx`)의 결과 페이지 렌더 1건이고 사유는 `SyntaxError: Unexpected end of JSON input` 이다. 같은 base(`f8f3ce3a`)를 `-base` worktree 에서 두 번 돌리면 4040건 모두 통과했고 head 에서 `test-support/__tests__/smoke-marker.test.ts` 만 빼고 돌려도 0건 실패였다. 렌더 오류에 스택을 싣는 임시 탐침(커밋 안 함, 되돌림)으로 던진 자리를 `server/purchases/file-purchase-store.ts:100` `readJson` ← `open-step/report-view.ts:74` ← 결과 페이지 `page.tsx:206` 으로 확인했다. `lib/__tests__/db.test.ts` 가 `<cwd>/.data/store.json` 을 `saveFileDb`(그 자리 잘라 쓰기)로 쓰는 동안 결과 페이지 시험이 같은 파일을 읽은 것이다. 새 시험 파일이 늘며 실행 순서가 바뀌어 두 파일이 겹쳤다. `lib/db/file.ts` 의 `saveFileDb` 를 임시 파일에 쓴 뒤 `rename` 하도록 고쳤다(구매 저장소가 이미 쓰는 방식, 표지 파일 저장소도 같은 파일을 쓴다). 고친 뒤 전체 게이트 `GATE_VERIFY_RESULT=green` | skip: 함수 시그니처 변경 없음(쓰기 방식만). `graph.json` 없음 | 고치기 전 판이 그 자체로 red 세 번이라 따로 깨뜨리지 않았다 | 테스트: 새 시험 없음. 기존 `lib/__tests__/db.test.ts`(71건)가 파일 저장소 쓰기·읽기를 그대로 덮고 전체 게이트에서 green<br>케이스 판단: 경쟁 재현 시험은 실행 순서에 기대 결정적으로 못 만든다. 대신 base·head·새 시험 뺀 head 세 갈래 실행으로 원인을 갈랐다 |
| 범위 막힘 재확인 (2026-11-15) | 검증이 PR 을 범위 밖 변경으로 막은 근거는 PR diff 가 아니라 Product 저장소 쓰기 기록 셋(`DESIGN.md`·`decisions/adr/0033-judgment-audit-and-solar-terms.md` 등, 다른 에픽 경로)이다. 이 task 는 Product 를 쓰지 않는다(2절 non-goals). 다시 연 세션은 Product 를 읽지도 쓰지도 않았다. `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD`(HEAD `a528198b`, epic root 합친 뒤) 28경로는 모두 2절 대상·새 단위 테스트·이 문서이고 `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`package.json` 은 없다. 같은 HEAD 에서 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`. 문서 커밋 뒤 다시 돌린 게이트는 `test` 한 줄만 red 였다. 4089건 중 `export-contract.test.ts` 의 「6절 export 이름마다…한 곳뿐이고」 1건이 5초 한도를 넘겼다(apps/web 소스 전체를 읽는 시험이라 병렬 부하에 민감하다). 이 파일 머리에 `vi.setConfig({ testTimeout: 60_000 })` 를 두었다(AGENTS.md 검증 절의 렌더 많은 시험 관례). 단언은 바꾸지 않았다 | 해당 없음 | 시간 초과라 단언을 깨뜨려 확인할 대상이 없다 | 테스트: 기존 `export-contract.test.ts` 한도만 올림. 새 시험 없음 |

## N. Notes

착수 지점 줄은 `/implement` 가 더한다. 아래는 PR 본문에도 옮기는 Source 대응표다. 경로는 `apps/web` 기준, 행 번호는 base(`f8f3ce3a`) 기준, S4a 값(`context/TASK-0a.md` 3절)과 다르면 "다름" 이다.

### 1. 6절 export 대조표(파일·이름·종류·값)

| 파일 | 이름(종류) | 값이 정해진 상수의 값 / 스텁 기본값 |
|---|---|---|
| `server/smoke-marker/marker.ts` | `SMOKE_TOKEN_HEADER`·`SMOKE_RUN_HEADER`(const) | `'x-crossfate-smoke-token'`·`'x-crossfate-smoke-run'` |
| | `SMOKE_MARKER_SECRET_ENV`·`SMOKE_MARKER_MIN_SECRET_LENGTH`(const) | `'SMOKE_MARKER_TOKEN'`·`32` |
| | `SMOKE_RUN_ID_PATTERN`·`SMOKE_MARKER_COLUMNS`(const) | `/^[A-Za-z0-9._-]{1,64}$/`·`['result_id','marked_at','run_id'] as const` |
| | `SmokeMarker`(interface), `tokenMatches`·`resolveSmokeMarker`(function) | `{ runId: string }`, 스텁 `false`·`null` |
| `server/smoke-marker/smoke-marker-source.ts` | `getSmokeMarkerSecret`·`getRequestSmokeMarker`(function) | 스텁 `null`·`null` |
| `server/smoke-marker/smoke-marker-store.ts` | `SmokeMarkerStore`(interface), `getSmokeMarkerStore`·`createD1SmokeMarkerStore`·`createFileSmokeMarkerStore`·`smokeMarkerInsertStatement`(function) | 몸체(3.1) |
| `lib/db/types.ts` | `Store.saveReading`(메서드) | 셋째 선택 인자 `marker?: SmokeMarker \| null` |
| `server/smoke-marker/result-row-writers.ts` | `RESULT_ROW_WRITERS`(const) | 2항 네 항목 |
| `server/smoke-marker/handle-check.ts` | `SMOKE_MARKER_CHECK_ENDPOINT`·`SMOKE_MARKER_CHECK_MAX_IDS`(const) | `'/api/smoke-markers/check'`·`200` |
| | `SmokeMarkerCheckResult`(type), `SmokeMarkerCheckDeps`(interface) | |
| | `handleSmokeMarkerCheck`(function) | 스텁 `{ status: 404 }` |
| `app/api/smoke-markers/check/route.ts` | `POST`(function) | 스텁 빈 본문 404 |
| `server/metrics/smoke-exclusion.ts` | `RESULT_COUNT_SCRIPTS`(const) | `['conversion-rate','yearly-revisit']`(3항 12: 더 찾은 이름 없음) |
| | `SMOKE_MARKER_READ_COLUMNS`(const) | `{ smoke_markers: ['result_id'] }` |
| | `MarkedConversionResult`·`MarkedYearlyRevisitResult`(interface) | |
| | `excludeSmokeMarked`·`computeConversionExcludingMarked`·`computeYearlyRevisitExcludingMarked`·`formatMarkedConversion`·`formatMarkedYearlyRevisit`(function) | 스텁 `{kept:[],excluded:[]}`·A2 기본+`excludedMarked:0` 둘·`[]` 둘 |
| `server/metrics/smoke-run-check.ts` | `SmokeRunSummary`(interface), `LeakBucket`(type), `SmokeRunCheckResult`(interface) | |
| | `parseSmokeRunSummary`·`checkSmokeRun`·`formatSmokeRunCheck`(function) | 스텁 빈 요약(A2)·`{runId:'',checked:0,missingFromResults:0,unmarked:0,unmarkedResultIds:[],leak:'none'}`·`[]` |
| `server/metrics/smoke-backfill.ts` | `DEPLOY_WINDOW_MS`·`BACKFILL_RUN_ID_PREFIX`(const) | `1800000`·`'backfill-'` |
| | `SettledPurchaseTargetSource`·`UnmarkedResultWindow`·`BackfillCandidates`·`BackfillApplyResult`·`BackfillApplyDeps`(interface) | |
| | `backfillRunId`·`parseDeployTimes`·`inDeployWindow`·`formatCandidateList`·`parseCandidateList`·`formatBackfillCandidates`·`formatBackfillApply`(function) | 스텁 `''`·`[]`·`false`·`''`·`[]`·`[]`·`[]` |
| | `getSettledPurchaseTargetSource`·`createD1SettledPurchaseTargetSource`(function) | 스텁 `{listSettledTargetIds: async () => new Set()}` |
| | `selectBackfillCandidates`·`applyBackfill`(function) | 스텁 `{period, deployCount:0, resultIds:[], unmarked:[], unmarkedResults:0, unmarkedInWindow:0, windowSharePercent:null}`·`{runId:'', appliedAt: now, listed:0, skippedMissing:0, added:0}` |
| `scripts/ops/smoke-marker-check.ts`·`backfill-smoke-markers.ts` | `main`+`runAsEntry` | 스텁 종료 코드 1, 빈 `lines` |
| `scripts/smoke-lib.mjs` | `isLocalDevTarget`·`newSmokeRunId`·`smokeMarkerHeaders`·`smokeBrowserContextOptions`·`resultIdFromUrl`·`guardSmokeTarget`·`finishSmokeRun`(function) | 스텁 `false`·`''`·`{}`·`{extraHTTPHeaders:{}}`·`null`·`{ok:true}`·`{exitCode:0, summary:빈 요약, requests:0}` |
| | `formatSmokeRunSummary`(function) | **몸체**(JSON 한 줄) |
| `scripts/smoke-lib.d.mts` | 기존 17 + 위 8 + `SmokeRunSummary` | 타입 선언 |
| `test-support/smoke-marker.ts` | `countingD1`·`createPersonalResultViaRequest`(function) | 몸체(3.1). 6절 밖 추가 `writeCalls()` |

### 2. `RESULT_ROW_WRITERS` 와 `saveReading(` 호출부 전수 대조

값(첫 항목이 기본 어댑터):

| 항목 | `saveReading(` 호출 행 | 근거 |
|---|---|---|
| `apps/web/lib/birth-submit.ts#submitReading` | `lib/birth-submit.ts:62` | `submitReading`(55행). 호출처 `app/actions.ts:46`, `components/start-intent/birth-flow.ts:66` |
| `apps/web/lib/birth-submit.ts#submitMatch` | `lib/birth-submit.ts:85` | 초대받은 사람 결과(`saveMatch` 는 87행). 호출처 `app/actions.ts:265` |
| `apps/web/app/actions.ts#pickGender` | `lib/genderPick.ts:75`(`deps.saveReading`) | `actions.ts:57-69` 가 `saveReading` 을 deps 로 넘긴다(`:67`). 표지 인자는 이 배선이나 `addGenderReading` 안에서 TASK-1 이 정한다 |
| `apps/web/server/groups/result-creator.ts#getResultCreator` | `server/groups/result-creator.ts:64`(`create`) | 호출처 `group-actions.ts:149`(`d.results.create`), 기본 deps `:170-178` |

`Grep "saveReading\("`(`apps/web`)의 시험 밖 호출 줄 전수:

| 위치 | 처리 | 이유 |
|---|---|---|
| `lib/birth-submit.ts:62`, `:85` | 항목 1·2 | 위 |
| `lib/genderPick.ts:75` | 항목 3 | `:43` 은 deps 타입(셋째 선택 인자 추가) |
| `server/groups/result-creator.ts:64` | 항목 4 | `:19` 는 주석이라 세지 않음 |
| `lib/store.ts:15` | 뺌 | `store().saveReading` 으로 넘기는 전달 래퍼. 셋째 인자만 넘김(batch 2) |
| `lib/db/d1.ts:99`, `lib/db/file.ts:102`, `lib/db/types.ts:57` | 뺌 | 정의. 셋째 인자 수용(batch 2) |
| `scripts/qa/seed-fixtures.ts:61`, `:62` | 뺌 | QA 시드 스크립트, 요청 경로 아님(context 3절) |
| `test-support/locale-flows.ts:30` | 뺌 | 시험 도움 모듈, 운영 번들에 안 든다 |

빠진 것 0. `readings` 에 직접 쓰는 곳은 `d1.ts:104` insert 와 `file.ts:112` 대입뿐이다(`legacy-results.ts:28` 은 시험 도움). `actions.ts` 의 `saveReading` 은 import(17행)와 deps 전달(67행)이다.

### 3. context 2.5 확인 항목별 값

| 항목 | 정한 값 | 근거 |
|---|---|---|
| 1 Store 메서드·기록 타입 | `Store.saveReading(input: BirthInput, nickname?: string): Promise<StoredReading>`, 기록 `StoredReading{id, nickname?, input, createdAt}`. ADR `createResult(record, marker?)` 아님 | `lib/db/types.ts:14-19,57`, `lib/store.ts:14-16` |
| 2 `RESULT_ROW_WRITERS` | 2항 네 항목 | 위 |
| 3 결과 표 이름 | `readings(id, nickname, input, created_at)`, 만든 시각 UTC `Z` ISO | `migrations/0001_init.sql:12-19`, `d1.ts:101-107` |
| 4 결과 insert 단일 run 인가 | 단일 `prepare().bind().run()` 한 번(batch 아님). 파일은 `exclusive` 안 load→`db.readings[id]=`→save | `lib/db/d1.ts:99-109`, `file.ts:102-116` |
| 5 런타임 시크릿 읽기 | `getCloudflareContext().env.<이름>` 을 try 로 읽고 실패하면 `process.env.<이름>`. `getSmokeMarkerSecret()` 이 이 꼴로 `SMOKE_MARKER_TOKEN` 을 읽고 비면 null(개발 기본 키는 두지 않음) | `lib/ownership.ts:23-32`, `lib/db/index.ts:23-30` |
| 6 `smoke.mjs` 위치·인자 | `scripts/smoke.mjs`. 위치 인자 `BASE = process.argv[2] ?? "http://localhost:4310"`(158행), `parseSmokeArgs`(`smoke-lib.mjs:120`)·149-156행(인자 오류 `exit(2)` 152행, 영어판 `runGlobalMode` 155행), `browser.newPage()` 336행, 끝 `process.exit(summary.exitCode)` 916행. ADR 의 776-783행 지우기 단계는 **다름**: 877-886행 | `scripts/smoke.mjs` |
| 7 결과 생성 단계와 아이디 읽는 길 | 4항. **실제로 만드는 결과 6개**(둘 이상 충족) | 같음 |
| 8 지우기 단계가 삭제를 거치는가 | 거친다. `smoke.mjs:877-886` → `deleteMyReading`(`actions.ts:88-108`, `:99`) → `lib/store.ts:31` → D1 `result_reactions`·`matches`·`readings` 세 문장 한 batch(`d1.ts:121-132`). ADR 의 `deleteResult` 가 `deleteReading`. 표지 행은 안 지운다 | 같음 |
| 9 미리보기 판 D1 바인딩 | **다름**: `cf:preview` = `pnpm d1:local && opennextjs-cloudflare build && opennextjs-cloudflare preview --local-upstream localhost:8787`(`package.json:11`), `d1:local` = `wrangler d1 migrations apply crossfate-db --local`(`:13`). 바인딩 이름은 맨 위 `crossfate-db`(`wrangler.jsonc:34-42`)와 같지만 `--remote` 없는 preview 라 **로컬 시뮬레이션 DB 이고 운영 D1 이 아니다**. 개발 서버는 `env.dev` 의 `crossfate-dev-db`(`:58-71`) 원격이라 이관(`--env dev --remote`)과 `wrangler secret put SMOKE_MARKER_TOKEN --env dev` 가 필요하다 | `apps/web/package.json`, `wrangler.jsonc` |
| 10 이관 마지막 번호 | `0008_result_reactions.sql` → `0009_smoke_markers.sql`. 번호는 `origin/main` 최신 다음이어야 해서 머지 때 겹치면 PR 본문에 적고 올린다 | `apps/web/migrations/` |
| 11 CIC-0002 리포트 단계 | 있다: `--reporter=default --reporter=json --outputFile.json=acceptance-report.json`(86행), `ultra-acceptance-report` 업로드 `if: always()`·`if-no-files-found: ignore`·`retention-days: 14`(88-95행). ADR 의 `warn` 과 다르지만 workflow 를 바꾸지 않는다. CIC-0001 test 는 49행 | `.github/workflows/ci.yml` |
| 12 결과 수 세는 스크립트 | `conversion-rate`(`conversion-source.ts:21`), `yearly-revisit`(`yearly-revisit.ts:39` → `revisit-cli.ts:124` → `result-created-source.ts:31`). `--remote` 는 `revisit-cli.ts:131` 의 `createWranglerResultCreatedSource`(`revisit-wrangler.ts:79-80`)가 따로 읽는다. 더 찾은 이름 없음. 뺀 것: `weekly-revisit.ts`(결과 목록 안 읽음), `unopened-rate`·`refunded-after-open`·`backfill-opened-at`(구매), `reaction-tally`, `seo-*`, `server/home/reading-count-source.ts:35`(홈 화면, PRD 범위 밖) | Grep |
| 13 배포 체크리스트 경로 후보 | 에픽마다 `.planning/epics/<key>/deploy-checklist.md`(여덟 에픽에 있음). 후보 `.planning/epics/scripts-smoke-mjs-db/deploy-checklist.md`. 형식 시험 `apps/web/scripts/qa/__tests__/deploy-checklist.test.ts`. TASK-2 가 정한다 | `git ls-files` |

### 4. `scripts/smoke.mjs` 결과 생성 단계(TASK-1 입력)

| 단계 | 행 | 만드는 경로 | 결과 아이디를 읽는 길 |
|---|---|---|---|
| [4] 결과 생성 | 406-429 | `submitReading` | `waitForURL("**/result/**")`(424) 뒤 `resultUrl = page.url()`(429) |
| [6] 상대 입력·궁합 | 488-495 | `submitMatch`(상대 결과 하나) | URL 은 `/match/<궁합 아이디>`(493)라 상대 결과 아이디가 **없다**. 궁합 화면 앵커 `a[href*="/result/"]` 둘(`match/[id]/page.tsx:209,215`, 렌더 `:294,401`)이 `match.a`(초대한 사람)·`match.b`(상대)다. 둘의 `href` 를 `resultIdFromUrl` 에 넘긴다 |
| [7] 시간 모름 | 604-623 | `submitReading` | `noGenderUrl = page.url()`(623) |
| [7-2] 성별 고르기 | 659-670 | `pickGender`(옛 결과는 두고 새 결과) | 660 `waitForURL` 뒤 `page.url()`(`#paywall` 조각, `resultIdFromUrl` 은 조각 무시) |
| [8] 음력 | 704-712 | `submitReading` | 712 뒤 `page.url()`(변수에 안 담음. TASK-1 이 읽는 줄을 더함) |
| [8-7] 출생지 | 851-863 | `submitReading` | `placeResultUrl = page.url()`(863). [8-8] 이 지움 |

- 결과 만들기 `**/result/**`(424·609·712·854) 넷 + 660 의 새 결과 + `**/match/**`(493)의 상대 결과로 합계 6. 결제 흐름(244·532·771행)은 결과를 안 만든다.
- `--eu-uk` 모드(`createGlobalFixtures`, 70-100행)는 결과 2개를 만들고 URL(87행)과 `matchId`(95행)만 읽는다. `browser.newPage({locale})`(79행)도 표지 헤더 문맥이어야 한다.
- 표지 헤더를 실을 문맥 생성 지점(TASK-1): `browser.newPage`(79·336행), `browser.newContext`(681·898행). 대상 막기는 `launch()` 앞(영어판 모드는 155행 앞).

### 5. 이관 0009 가 함께 고칠 시험에 미치는 영향

- `lib/__tests__/sqliteD1UpTo.test.ts`(18-36,60행)와 `server/purchases/__tests__/consent-record.test.ts`(19-20,51-52행)는 `sqliteD1UpTo(4)`·`(5)` 만 쓴다. 5 이하 이관만 적용하므로 0009 에 영향받지 않는다. 고칠 곳 없음.
- `sqliteD1()`(모든 이관)로 표 목록 전체를 고정한 시험은 없다: `weekly-views.test.ts:35`·`fortune-calendar/env.test.ts:166-176` 은 표 하나의 칸만 본다. `resultReactionsMigration.test.ts` 는 번호를 파일 이름에서 읽는다. `purchase-recreate.test.ts:123`·`env.test.ts:180` 은 `(6)`, 인수 시험 `open-to-unlock/consent-record.test.ts` 는 `(4)`·`(5)` 라 영향 없다.

### 6. TASK-0d·TASK-1·TASK-2 에 넘기는 사실

- TASK-0d: 항목은 `<경로>#<함수>`. `sqliteD1().batch` 가 트랜잭션이 아니라(`sqliteD1.ts:57-61`) TC-001 대조는 `countingD1` 로 감싼 db 에서만 성립한다(N절 4.4 가 맡긴 대역 성질 확인 결과, `skip` 금지). 도움 모듈은 호출부가 던지면 `{status:500, resultId:null}`. 시험 파일 머리에 `vi.setConfig({ testTimeout: 60_000 })`. TC-007 의 쓰기 호출 0 은 `writeCalls()`. TC-005·007 은 `insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)`(`test-support/legacy-results.ts:28`). 도움 모듈은 호출 끝에 `MOCKED_PATHS` 열 개(`server-only`·`next/headers`·`next/navigation`·`next/cache` 의 두 꼴, `@/lib/db`, `smoke-marker-source`)를 `vi.doUnmock` 하고 `vi.resetModules()` 한다. 시험 파일이 같은 경로를 최상단 `vi.mock` 으로 대체해 두었으면 첫 호출 뒤 그 대체가 풀린다. 그래서 도움 모듈을 부르는 시험 파일은 이 경로들을 따로 대체하지 않는다. `countingD1` 의 batch 트랜잭션 포장은 직렬 호출 전제다(`Promise.all` 로 batch 둘을 겹치면 둘째가 첫째 트랜잭션 안에서 돈다). 호출부가 던지면 원인을 남기지 않고 `{status:500}` 만 낸다.
- TASK-1: `getRequestSmokeMarker()` 를 항목 1·2 는 `birth-submit.ts` 안, 항목 3 은 `genderPick.ts` 호출 앞 또는 `actions.ts` deps, 항목 4 는 `result-creator.ts` `create` 안에서 불러야 시험 어댑터가 닿는다. 파일 저장소는 `file.ts` `saveReading` 의 같은 `exclusive` 쓰기 안에서 표지를 더한다(`saveFileDb` 가 `smokeMarkers` 를 보존). 구매 파일 저장소(`file-purchase-store.ts` `writeDatabase`)는 같은 `store.json` 을 `exclusive` 없이 통째로 되쓴다. 로컬 `next dev` 에서 두 쓰기가 겹치면 한쪽 갱신이 옛 사본에 덮일 수 있다(전부터 있던 위험, 이번 rename 은 깨진 읽기만 막는다).
- TASK-2: 원격 ops 는 wrangler D1 을 읽기 전용으로 감싼 어댑터(`ops-readonly-d1.ts`, `ops-period-cli.ts:7`)를 거치므로 `createD1SmokeMarkerStore(db)` 에 넘길 수 있는지, `--apply` 의 쓰기 길이 따로 필요한지 정해야 한다. `yearly-revisit --remote` 는 `revisit-wrangler.ts:79` 에도 표지를 반영한다(3항 12).
