# TASK-1 설계 사본 (scripts-smoke-mjs-db)

TASK-1 이 따르는 ADR-0031 2.1·2.2·2.3절 원문 사본이다. 인용 줄(`> `)은 원문 그대로다. 6절 시그니처 전부, 7절 요지, S4a 가 Source 에서 본 값, 테스트 계획 1·4절과 TC 원문은 같은 디렉터리 [TASK-0a.md](./TASK-0a.md) 2.3·2.4·3·4절에 있다. 이 task 의 TC 는 그 4.3절의 TC-scripts-smoke-mjs-db-001·002·003·004·009 다.

| 출처(Product 경로) | git blob |
|---|---|
| decisions/adr/0031-smoke-test-markers.md | 262413e7d4656c0cd3669abef97b51504aa48c01 |
| epics/scripts-smoke-mjs-db/test-plan.md | 51e6444e3343ebe3697c11cc65504d41cf2ad02f |

## 1. ADR-0031 2.1 표와 표지 쓰기(REQ-scripts-smoke-mjs-db-001·002)

> - 이관 `apps/web/migrations/<다음 번호>_smoke_markers.sql`: `create table smoke_markers (result_id text primary key, marked_at text not null, run_id text not null)`. 칸은 이 셋뿐이고 개인정보 열이 없다(A-scripts-smoke-mjs-db-10). 결과 표를 외래 키로 가리키지 않는다(ADR-0017 4절 C 와 같은 까닭, 파일 구현과 같게 서야 한다). 기존 표와 칸은 바꾸지 않는다. 칸 목록은 상수 `SMOKE_MARKER_COLUMNS` 다.
> - 헤더 둘: 토큰 `x-crossfate-smoke-token`(`SMOKE_TOKEN_HEADER`), 실행 아이디 `x-crossfate-smoke-run`(`SMOKE_RUN_HEADER`). 실행 아이디 꼴은 `^[A-Za-z0-9._-]{1,64}$`(`SMOKE_RUN_ID_PATTERN`)이다.
> - 판정 `resolveSmokeMarker(headers, secret)`(순수, 비동기). 아래가 모두 참일 때만 `{ runId }` 이고 하나라도 거짓이면 `null` 이다.
>   1. 시크릿이 있고 길이가 `SMOKE_MARKER_MIN_SECRET_LENGTH`(32) 이상이다. 짧은 시크릿은 없는 것으로 본다.
>   2. 토큰 헤더가 있고 `tokenMatches(given, secret)` 가 참이다. 두 값의 SHA-256 다이제스트를 바이트마다 XOR 로 모아 견줘 길이·앞자리로 시간 차가 나지 않게 한다(Worker 와 Node 에서 같은 코드).
>   3. 실행 아이디 헤더가 꼴에 맞는다.
>   - 토큰 헤더가 있는데 2나 3이 거짓이면 서버 로그에 `smoke_marker_rejected reason=<token|run_id>` 한 줄을 남긴다. 토큰 값과 헤더 값은 로그에 적지 않는다. 응답과 결과 행은 표지 헤더 없는 요청과 같다(AC-scripts-smoke-mjs-db-002).
> - 요청에서 표지 얻기: `getRequestSmokeMarker()` 하나만 `next/headers` 와 런타임 시크릿을 읽는다. 따로 된 모듈 `smoke-marker-source.ts` 에 두어 시험이 `vi.mock` 으로 대체할 수 있게 한다(ADR-0012 `access-country-source.ts` 와 같은 규칙). 시크릿은 기존 런타임 환경 값 읽기(ADR-0008 `FORTUNE_CALENDAR_PHASES` 선례)로 `SMOKE_MARKER_TOKEN` 을 읽는다.
> - 결과 행 쓰기와 같은 batch: 개인 결과 행을 넣는 Store 메서드(이름은 TASK-0a, 6절은 `createResult` 로 가정)가 선택 인자 `marker?: SmokeMarker | null` 을 받는다. D1 구현은 `marker` 가 있으면 결과 행 insert 와 `smokeMarkerInsertStatement`(`insert into smoke_markers (result_id, marked_at, run_id) values (?1, ?2, ?3)`)를 한 `db.batch([...])` 호출로 낸다. 지금 결과 insert 가 단일 `run()` 이면 batch 로 바꾼다. 표지가 없으면 지금과 같은 SQL 을 지금과 같은 방식으로 낸다(AC-scripts-smoke-mjs-db-002 의 「지금처럼」). 파일 구현은 같은 동기 쓰기 안에서 결과와 표지를 함께 넣는다. `marked_at` 은 결과 행의 만든 시각과 같은 `Clock` 값이다.
> - 결과를 만드는 호출부(서버 액션·route handler)는 그 요청에서 `getRequestSmokeMarker()` 를 한 번 부르고 개인 결과 행을 쓰는 모든 Store 호출에 같은 값을 넘긴다. 궁합·초대·그룹 흐름이 개인 결과 행을 함께 쓰면 그 행도 같은 규칙으로 표지된다. 궁합·그룹 표의 행 자체는 어느 결과 수 스크립트도 세지 않아 이번 증분은 표지하지 않는다(A-scripts-smoke-mjs-db-11, N절). 개인 결과 행을 쓰는 호출부 목록을 상수 `RESULT_ROW_WRITERS` 로 두고 TASK-0a 가 Source 에서 모두 찾아 채운다(ADR-0001 `OPEN_STEP_GUARDED_ROUTES` 와 같은 꼴).
> - 결과 지우기(ADR-0017 `deleteResult`)는 표지 행을 지우지 않는다. 결과 행이 없으면 어느 결과 수에도 들지 않고(PRD N절), 표지 행이 남아야 연기 테스트가 지운 결과도 끝 확인에서 「표지 있음」 으로 읽힌다. 남는 표지 행에는 결과 아이디·시각·실행 아이디만 있다.

S4a 의 읽기: 결과 저장 메서드는 `Store.saveReading` 이고 D1 은 지금 `new Date().toISOString()` 을 만든 시각으로 쓴다(`apps/web/lib/db/d1.ts:101`). `marked_at` 은 그 같은 값이다. 개인 결과 행을 쓰는 호출부는 TASK-0a 가 `RESULT_ROW_WRITERS` 에 채운 목록이다(S4a 가 본 후보는 TASK-0a.md 3절).

## 2. ADR-0031 2.2 연기 테스트(REQ-scripts-smoke-mjs-db-003)

> - `scripts/smoke.mjs` 는 지금 꼴 그대로 둔다. 이 파일은 모듈 최상위 `await` 로 playwright(`chromium`) 브라우저를 띄워 화면을 누르는 스크립트다. 결과는 브라우저 안 서버 액션이 만든다. 영어판 모드(`--eu-uk` 등, ADR-0015)만 Node `fetch` 로 HTML 을 읽고 결과·궁합 준비는 같은 브라우저 흐름이다. 그래서 `fetch` 를 주입해 전체 흐름을 네트워크 없이 돌리는 함수로 나누지 않는다(2026-11-15 S4a 가 Source 를 읽고 「`runSmoke` + fetch 주입」 가정이 실제와 다르다며 멈췄다. N절). 대신 브라우저가 필요 없는 표지 몫을 이미 순수 도우미를 모아 둔 `scripts/smoke-lib.mjs`(시험 `scripts/smoke-lib.test.mjs`)의 주입 가능한 함수로 두고 `smoke.mjs` 는 그 함수를 정해진 자리에서 부른다(6절). 기존 인자(위치 인자 하나인 기존 모드, `--base-url` 과 모드 플래그 하나인 영어판 모드)는 그대로다.
> - 토큰은 환경 변수 `SMOKE_MARKER_TOKEN` 으로 받는다. 인자로 받지 않는다(셸 기록에 남지 않게).
> - 대상 막기: 어떤 요청도 보내기 전에 `isLocalDevTarget(baseUrl)`(호스트 이름이 정확히 `localhost` 나 `127.0.0.1`)이 거짓이고 토큰이 비었으면 오류 줄 `smoke_marker_token_missing base_url=<origin>` 을 내고 종료 코드 2 로 끝난다. 요청 수 0 이다(AC-scripts-smoke-mjs-db-004). 판정은 `guardSmokeTarget({ baseUrl, token })` 이 한다. `smoke.mjs` 는 `parseSmokeArgs` 로 대상 주소를 안 바로 뒤, 영어판 모드 분기와 브라우저 띄우기(`launch()`·`createGlobalFixtures`)보다 앞에서 부르고 막히면 그 줄을 표준 오류에 쓰고 `process.exit(2)` 한다. 인자 오류(지금 종료 코드 2)는 그 앞이라 그대로다. 미리보기 주소도 막는다(PRD N절의 가정을 그대로 둔다. TASK-0a 가 바인딩을 보고 미리보기가 운영 D1 을 쓰지 않으면 대상만 좁힌다).
> - 실행 아이디: 실행마다 `newSmokeRunId(now, randomHex)` = `smoke-<YYYYMMDDTHHmmssZ>-<6자 16진수>` 하나를 만든다.
> - 헤더: 토큰이 있으면 그 실행이 보내는 모든 요청(페이지 GET 포함)에 `smokeMarkerHeaders(token, runId)` 의 두 헤더를 싣는다. 결과를 만드는 요청만 고르지 않는 것은 새 단계가 표지를 빠뜨리지 않게 하려는 것이다(venture-brief 7절 셋째 반증). 서버는 결과 행을 쓸 때만 헤더를 읽으므로 다른 요청의 동작은 같다. 브라우저 요청은 `smoke.mjs` 가 페이지를 `browser.newContext(smokeBrowserContextOptions(token, runId))` 로 만든 문맥에서 열어 싣는다(playwright `extraHTTPHeaders` 는 그 문맥의 이동·서버 액션 요청 모두에 붙는다). 기존 흐름의 `browser.newPage()`·`createGlobalFixtures` 의 페이지가 대상이다. 「다른 브라우저」 단계의 쿠키 없는 문맥(`stranger`)은 결과를 만들지 않고 읽기만 하니 같은 옵션으로 만들어도 동작이 같다. 영어판 모드의 Node 요청은 `fetchGlobal` 이 같은 두 헤더를 더한다.
> - 결과 아이디 모으기: 결과를 만든 뒤 이동한 주소(`page.waitForURL("**/result/**")` 뒤 `page.url()` 등)를 `resultIdFromUrl(url)` 로 읽어 실행 동안 모두 모은다. 연기 테스트가 지우는 결과(smoke.mjs 776-783행 단계)도 목록에 남긴다. 그 단계는 결과 지우기 경로 시험이라 그대로 둔다(PRD N절).
> - 끝 확인: 토큰이 있고 모은 아이디가 하나 이상이면 `POST <baseUrl>/api/smoke-markers/check` 에 두 헤더와 본문 `{ "resultIds": [...] }` 을 보내 표지 표에 없는 아이디(`unmarked`)를 받는다(2.3). 200 이 아니거나 네트워크 오류면 `markerCheck: 'failed'` 다. 토큰 없이 로컬 대상이면 `markerCheck: 'skipped'` 다. 끝 확인·요약 쓰기·종료 코드 셈은 `finishSmokeRun(options)` 하나가 한다. `smoke.mjs` 는 브라우저를 닫은 뒤 기존 `summarizeResults` 의 종료 코드를 `stepsExitCode` 로, Node 전역 `fetch` 를 `fetch` 로 넘기고 돌려받은 `exitCode` 로 끝낸다. 시험은 `fetch` 대역과 아이디 목록을 넣어 이 함수를 부른다.
> - 실행 요약: 마지막 줄에 JSON 한 줄 `{"kind":"smoke_run_summary","runId":…,"baseUrl":<origin>,"resultIds":[…],"unmarkedResultIds":[…] | null,"markerCheck":"ok" | "skipped" | "failed"}` 을 낸다(`formatSmokeRunSummary`). 다른 단계가 실패해도 끝까지 간 실행이면 낸다. 중간에 멈춘 실행의 요약은 PRD 6절 다음 증분이다.
> - 종료 코드: 기존 단계 실패면 지금 코드(1)다. 기존 단계가 모두 통과해도 `unmarkedResultIds` 가 비지 않았거나 `markerCheck` 가 `failed` 면 1 이다(AC-scripts-smoke-mjs-db-003). 대상 막기는 2, 모두 통과면 0 이다.

S4a 의 읽기(지금 판 `scripts/smoke.mjs` 916행): `parseSmokeArgs(process.argv)` 는 149행, 영어판 모드 분기는 155행, 기존 모드 첫 페이지는 336행 `browser.newPage()` 다. 대상 막기는 149~152행 인자 오류 처리 바로 뒤, 155행 앞에 둔다. 기존 모드의 대상 주소는 위치 인자(`process.argv[2]`, 기본 `http://localhost:4310`)다. ADR 이 적은 「776-783행」 지우기 단계는 지금 판 884행 근처(`**/deleted`)다. 결과 만들기 뒤 `**/result/**` 이동은 424·609·712·854행, 궁합 이동은 493행이다. 궁합을 만드는 초대 흐름의 상대 결과 아이디는 `**/match/**` 주소에 없으니 그 결과를 아는 길(궁합 화면이나 이동 전 주소)을 PR 본문에 적고, 알 수 없으면 그 사실을 적는다(ADR-0031 3절 리스크).

## 3. ADR-0031 2.3 표지 확인 경로

> - route handler `POST /api/smoke-markers/check`(`SMOKE_MARKER_CHECK_ENDPOINT`). 처리 순서: 1) `resolveSmokeMarker` 와 같은 시크릿·토큰 판정(실행 아이디 헤더도 꼴 검사)이 거짓이면 404 빈 본문. 저장소를 부르지 않는다. 시크릿이 없는 환경도 404 다. 2) 본문이 `content-type: application/json` 이고 `resultIds` 가 문자열 1~200개(`SMOKE_MARKER_CHECK_MAX_IDS`) 배열이 아니면 400. 3) `SmokeMarkerStore.findUnmarked(resultIds)` 의 결과를 200 `{ "unmarked": [...] }` 로 돌려준다(받은 순서, 표지 행이 없는 아이디만). 저장소가 throw 하면 500.
> - 이 경로는 결과가 있는지, 개인정보, 다른 아이디를 알려 주지 않는다. 맞는 토큰이 없는 요청에는 없는 경로와 같은 404 다. PRD 5절 「표지 헤더와 표지 여부는 응답 본문이나 페이지 어디에도 드러나지 않는다」 를 이용자·검색 엔진이 받는 응답(토큰 없는 요청)의 규칙으로 읽었다. 토큰을 가진 운영자에게만 표지 여부를 돌려주는 것이 REQ-scripts-smoke-mjs-db-003 의 끝 확인을 시험할 수 있게 하는 길이다(4절 대안과 N절).
> - 사이트맵·robots·공개 페이지 목록(ADR-0009)에 넣지 않는다. `/api/` 아래라 색인 대상이 아니다.

## 4. ADR-0031 2.7 배포 가운데 TASK-1 이 코드로 지킬 것

> - 실패 관측: 연기 테스트 종료 코드(1 표지 누락·확인 실패, 2 토큰 없음), `smoke-marker-check` 종료 코드 2, 서버 로그의 `smoke_marker_rejected` 줄 수, 결과 만들기 경로의 5xx(표지 batch 실패는 결과 행도 쓰지 않으므로 기존 오류와 같은 꼴로 보인다).

`SMOKE_MARKER_TOKEN` 값을 코드·설정·`wrangler.jsonc`·`.dev.vars` 예시에 적지 않는다. 시크릿은 운영자가 `wrangler secret put` 으로 둔다(ADR-0031 2.7 배포 전 확인 4).
