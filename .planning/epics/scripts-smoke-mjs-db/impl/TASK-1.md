<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: scripts-smoke-mjs-db
task-id: TASK-1
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/tasks/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 맞는 토큰 요청의 결과 행과 표지 행을 한 batch 로 쓰고 토큰 확인 경로를 두며 연기 테스트가 표지 헤더를 싣고 끝 확인·대상 막기·실행 요약을 하게 한다

## 판정 요약

- 만드는 것: TASK-0a 가 스텁으로 남긴 몸체를 채운다. 범위는 다섯이다.
  - 표지 판정 `tokenMatches`·`resolveSmokeMarker`·`getSmokeMarkerSecret`·`getRequestSmokeMarker`.
  - D1·파일 `saveReading` 의 셋째 인자 `marker`. 있으면 결과 insert 와 표지 insert 를 한 `db.batch` 로 쓰고 없으면 지금 SQL 그대로다.
  - 개인 결과를 쓰는 호출부 네 곳이 요청마다 표지를 한 번 읽어 넘김.
  - `handleSmokeMarkerCheck` 와 `POST /api/smoke-markers/check`.
  - `smoke-lib.mjs` 일곱 함수 몸체와 `smoke.mjs` 연결(대상 막기·헤더 싣기·결과 아이디 모으기·끝 확인).
  7 batch 에 영향 파일 25개다(신규 시험 8건과 기존 시험 수정 4건 포함).
- 지금 판정할 것:
  1. `getRequestSmokeMarker` 는 `headers()` 읽기나 판정이 던지면 `null` 로 물러선다. ADR-0031 2.1 의 `resolveSmokeMarker(await headers(), getSmokeMarkerSecret())` 한 줄에는 try/catch 가 없다(`context/TASK-1.md` 1절). 표지 읽기 실패가 이용자 결과 만들기를 깨면 안 된다(AC-002 「지금처럼」). 요청 범위 밖에서 이 함수를 부르는 기존 시험도 그대로 서야 한다. 이 두 까닭으로 ADR 에 없는 방어를 더한다.
  2. 영어판 모드(`--eu-uk` 등)는 두 헤더만 싣고 `finishSmokeRun` 은 부르지 않는다. 영어판 모드의 끝 두 줄(`eu_uk_payment_window_opened=…`·`control_payment_elements_ok=…`)은 `smoke.mjs:144` 주석이 다른 글을 붙이지 말라고 못박은 계약이다. ADR 2.2 의 끝 확인 문장은 기존 모드(`summarizeResults`)를 기준으로 쓰여 있다. 그래서 영어판 모드가 `createGlobalFixtures` 로 만든 결과 둘은 표지는 받되 끝 확인에는 들지 않는다.
  3. task V4 는 `[static]` 이지만 확인 수단이 vitest 단위 시험이라 검증 매핑 게이트는 `unit` 으로 적는다. V5 의 「호출부마다 표지를 넘기는 줄」은 PR 본문 표에 더해 소스를 읽어 세는 검사(`writers-marker-wiring.test.ts`)를 새로 둔다. 그래야 `static` 이 실제로 돈다.
  4. V6 의 diff 범위(「2절 대상 경로·새 단위 테스트·구현 문서 밖」)는 이 문서 「2. 영향 파일」 표 안으로 읽는다. 표에는 기존 시험 수정이 넷(조건부 하나 포함 다섯) 들어 있다. 스텁 동작이나 `saveReading` 인자 수를 고정한 시험이라 몸체를 채우면 바로 red 가 된다.
  5. (메인 결정, batch 6·7 위임 때 추가) 브라우저 문맥의 `extraHTTPHeaders` 는 외부 origin 요청(글꼴·분석·결제 SDK)에도 붙어 토큰이 제3자에게 나갈 수 있다. 그래서 `smoke.mjs` 는 토큰이 있을 때 문맥마다 `context.route("**/*")` 를 걸어 요청 origin 이 대상 주소 origin 과 다르면 두 표지 헤더를 뺀 헤더로 `route.continue({ headers })` 하고 같으면 그대로 `route.continue()` 한다. origin 비교와 헤더 빼기는 `smoke-lib.mjs` 의 `isSameOrigin`·`stripSmokeHeadersForOrigin` 순수 함수이고 `smokeBrowserContextOptions` 의 반환 꼴(TC-003)은 그대로다. 토큰이 없으면 route 를 걸지 않는다. 아래 미결 사안의 「후속 결정」을 이 항목이 앞당겨 처리한 것이다.
- 남은 위험:
  - 브라우저 문맥의 `extraHTTPHeaders` 는 외부 도메인 요청에도 붙을 수 있다(아래 미결 사안).
  - `smoke.mjs` 연결은 CI 에서 브라우저로 돌지 않는다. 소스 순서 검사와 TC-004 CLI 로 위치만 지키고 흐름은 운영 첫 실행(ADR-0031 2.7 ④)이 본다.
  - 상대 결과 아이디는 궁합 화면 링크에서 읽는 길이 코드상 있다(2절 표의 `match/[id]/page.tsx`). 실행 중 6건이 모이는지는 로컬 dev 첫 실행에서 확인해야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 맞는 토큰 헤더가 브라우저 문맥 때문에 외부 도메인(글꼴·분석·결제 SDK) 요청에도 실리는지. 실리면 시크릿이 제3자에게 나간다 | 운영자의 로컬 dev 첫 실행(batch 7 PR 검토)과 ADR-0031 소유자 | batch 7 워커가 로컬 dev 에서 `page.on("request")` 로 외부 origin 요청의 헤더를 한 번 찍어 PR 본문에 남긴다. 실리면 `context.route` 로 외부 origin 만 두 헤더를 빼는 후속 결정이 필요하다(TC-003 은 `extraHTTPHeaders` 값 자체를 단언하므로 옵션 모양은 못 바꾼다) |

## 1. 가정·전제

- A1: TASK-0a 의 스텁·상수·저장소는 그대로 믿고 쓴다. 결함이 보이면 고치지 않고 멈춘다(`smoke-marker-store.ts`·이관 `0009_smoke_markers.sql`·`lib/db/types.ts` 의 `saveReading(input, nickname?, marker?)` 시그니처·`lib/store.ts` 의 전달 래퍼). 그래서 `types.ts`·`store.ts` 는 이번에 건드리지 않는다.
- A2: `RESULT_ROW_WRITERS` 실제 값은 `apps/web/server/smoke-marker/result-row-writers.ts` 에서 읽은 넷이다(항목 꼴 `<경로>#<함수>`). 호출 줄은 2절 표 아래 「호출부 대응」에 적었다. 새 호출부가 생기면 `result-row-writers.test.ts`(TASK-0a)가 호출 파일 집합으로 잡는다.
- A3: 표지 insert 의 `marked_at` 은 결과 `created_at` 과 같은 `Date` 에서 만든다. `d1.ts` 는 `const now = new Date(); const createdAt = now.toISOString()` 하나로 두 값을 만든다. `smokeMarkerInsertStatement(db, id, marker, now)` 에도 같은 `now` 를 넘긴다(그 함수는 `now.toISOString()` 을 쓴다). TC-001 이 두 시각을 `getTime()` 으로 견준다.
- A4: 표지가 없으면 지금 방식 그대로다. D1 은 단일 `prepare().bind().run()` 이라 batch 호출 0에 run 호출 1이다. 파일은 지금 동기 쓰기 한 번이다. TC-002 가 표지 없는 네 경우의 batch·run 증가량이 기준 경우와 같은지 본다.
- A5: 시크릿은 `getCloudflareContext().env` 를 먼저 보고 `process.env` 를 본다(`lib/ownership.ts:23-32` 의 `OWNER_SECRET` 과 `server/fortune-calendar/release.ts:16-29` 선례). 비밀 값은 코드·`wrangler.jsonc`·`.dev.vars` 예시에 적지 않는다. 로컬 시험은 서버를 띄우는 셸에서 환경 변수를 직접 준다(`.env*` 는 Worker 번들에 들어가므로 쓰지 않는다. AGENTS.md 배포 절).
- A6: 거부 로그는 `console.warn("smoke_marker_rejected reason=token")` 꼴 한 줄이다. TC-002 가 `console.log·warn·error` 를 모두 모으므로 값(토큰·시크릿·헤더 값)만 안 넣으면 된다. 남기는 조건은 ADR 문장 그대로 「토큰 헤더가 있는데 판정 2(토큰)나 3(실행 아이디 꼴)이 거짓일 때」다. 시크릿이 없거나 짧아서(판정 1) 거짓이면 토큰 헤더가 와도 로그를 남기지 않는다. 판정 순서가 토큰 다음 실행 아이디 꼴이라 둘 다 틀리면 `reason=token` 이다.
- A7: 이 task 에 새 화면·뷰가 없다. 컨테이너 대안 검토는 해당 없음.
- A8: 상대 결과 아이디는 궁합 화면의 「<이름>의 결과」 링크 둘에서 읽는다(`apps/web/app/[locale]/match/[id]/page.tsx:205-219`, 주소 `/result/${match.a}`·`/result/${match.b}`). 초대 화면 주소에는 초대한 사람 아이디만 있다. 상대 아이디는 궁합이 만들어진 뒤에야 생긴다. 그래서 `**/match/**` 이동 직후 링크의 `href` 를 `resultIdFromUrl` 로 푼다. TASK-0a 대응표(`impl/TASK-0a.md`)는 task 문서 격리 때문에 읽지 않았고 그 표의 길과 같은지는 대조하지 못했다. 이 길은 코드를 직접 보고 확인했다.
- A9: 한 요청에서 `saveReading` 은 호출부마다 정확히 한 번이다. 그래서 「요청마다 표지를 한 번 읽어 모든 쓰기에 넘긴다」는 ADR 규칙은 호출부 함수 안 저장 직전에 한 번 읽는 것으로 지킨다.

## 2. 영향 파일

실재를 Read·Glob 으로 확인한 경로만 적었다. 출처는 `qmd`·`read` 중 하나 이상이다(trace·seed 입력은 없었다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/smoke-marker/marker.ts` | 수정 | `tokenMatches`(SHA-256 두 다이제스트를 바이트마다 XOR 로 모아 견줌. Web Crypto)와 `resolveSmokeMarker`(판정 1~3과 거부 로그 한 줄) 몸체. 파일 머리의 `eslint-disable` 와 스텁 주석 제거. 상수·타입은 그대로 | read |
| `apps/web/server/smoke-marker/smoke-marker-source.ts` | 수정 | `getSmokeMarkerSecret`(Worker 환경 다음 `process.env`. 빈 문자열은 null. 키는 상수 `SMOKE_MARKER_SECRET_ENV`)와 `getRequestSmokeMarker`(`headers()` 읽기 실패·판정 throw 는 null). `server-only` 를 import 하지 않는다(호출부 시험이 깨진다) | read |
| `apps/web/lib/db/d1.ts` | 수정 | `saveReading(input, nickname?, marker?)`. 표지가 있으면 결과 insert 와 `smokeMarkerInsertStatement` 를 `db.batch([...])` 한 번으로 낸다. 없으면 지금 `.run()`. 상대 경로로 `../../server/smoke-marker/smoke-marker-store` 의 값을 가져온다(`worker.ts` 가 이 파일을 `@/` 없이 쓴다) | read |
| `apps/web/lib/db/file.ts` | 수정 | `saveReading` 이 `exclusive` 안에서 `readings` 와 `smokeMarkers[id] = { markedAt: createdAt, runId }` 를 한 번의 `save(db)` 로 쓴다. 표지가 없으면 `smokeMarkers` 키를 건드리지 않아 기존 출력 그대로 | read |
| `apps/web/lib/birth-submit.ts` | 수정 | `submitReading`(62행)·`submitMatch`(85행)가 저장 직전에 `getRequestSmokeMarker()` 를 한 번 부르고 `saveReading` 셋째 인자로 넘김 | read |
| `apps/web/lib/genderPick.ts` | 수정 | `addGenderReading(request, deps, marker = null)` 로 셋째 인자를 받아 77행 `deps.saveReading({ ...stored.input, gender }, stored.nickname, marker)` 로 넘김. 소유자 검사가 맨 앞이라는 기존 순서는 그대로 | read |
| `apps/web/app/actions.ts` | 수정 | `pickGender`(57행)가 `getRequestSmokeMarker()` 를 한 번 불러 `addGenderReading` 셋째 인자로 넘김 | read |
| `apps/web/server/groups/result-creator.ts` | 수정 | `getResultCreator().create`(64행)가 `getRequestSmokeMarker()` 값을 `saveReading(input, undefined, marker)` 로 넘김. 소유 쿠키 발급과 `remove` 는 그대로 | read |
| `apps/web/server/smoke-marker/handle-check.ts` | 수정 | `handleSmokeMarkerCheck` 몸체(2.3 순서: 토큰 판정 404 → 본문 꼴 400 → `findUnmarked` 200. 저장소 throw 는 500). `deps` 를 뺐을 때만 `getSmokeMarkerStore()` 와 `getSmokeMarkerSecret()`(동적 import)을 쓴다. 머리의 `eslint-disable` 제거 | read |
| `apps/web/app/api/smoke-markers/check/route.ts` | 수정 | 200 이면 `Response.json({ unmarked })`. 그 밖은 빈 본문과 그 상태 코드 | read |
| `scripts/smoke-lib.mjs` | 수정 | 스텁 여섯(`isLocalDevTarget`·`newSmokeRunId`·`smokeMarkerHeaders`·`smokeBrowserContextOptions`·`resultIdFromUrl`·`guardSmokeTarget`)과 `finishSmokeRun` 몸체. `formatSmokeRunSummary` 는 이미 있으니 건드리지 않는다. 헤더 이름 둘은 앱 값과 같은 글자를 이 파일 안에 옮겨 둔다(`TEST_COUNTRY_HEADER` 선례) | read |
| `scripts/smoke-lib.d.mts` | 수정(조건부) | TASK-0a 가 일곱 함수와 `SmokeRunSummary` 를 이미 선언했다. 몸체 시그니처가 선언과 어긋날 때만 맞춘다. 예상은 변경 없음 | read |
| `scripts/smoke.mjs` | 수정 | 대상 막기·실행 아이디·헤더·결과 아이디 모으기·끝 확인 연결(3절 「batch 7 연결 자리」 표) | read |
| `apps/web/server/smoke-marker/__tests__/marker.test.ts` | 신규 | `tokenMatches`·`resolveSmokeMarker` 단위 시험(경계값·판정 순서·null 빈값·로그에 값 없음) | read |
| `apps/web/server/smoke-marker/__tests__/smoke-marker-source.test.ts` | 신규 | `getSmokeMarkerSecret` 읽는 순서와 빈 값. `getRequestSmokeMarker` 의 헤더 전달과 읽기 실패 시 null | read |
| `apps/web/server/smoke-marker/__tests__/save-reading-marker-argument.test.ts` | 수정 | 첫 시험이 스텁 동작(표지를 넘겨도 `smoke_markers` 0행)을 단언한다. 실제 동작(표지 1행·`marked_at` 이 `created_at` 과 같음·batch 1)으로 바꾼다. 둘째 시험(`lib/store` 가 인자를 그대로 넘김)은 그대로 | read |
| `apps/web/server/smoke-marker/__tests__/save-reading-marker-write.test.ts` | 신규 | D1·파일 저장소의 표지 쓰기(같은 시각·표지 없을 때 호출 수·실패 시 결과 행 0) | read |
| `apps/web/server/smoke-marker/__tests__/writers-marker-wiring.test.ts` | 신규 | V5 static: `RESULT_ROW_WRITERS` 항목마다 호출 모듈에 `getRequestSmokeMarker(` 가 있고 `saveReading(` 줄마다 `marker` 가 인자로 들어 있음 | read |
| `apps/web/server/smoke-marker/__tests__/handle-check.test.ts` | 신규 | V4: `handleSmokeMarkerCheck` 404·400·500·200 | read |
| `apps/web/server/smoke-marker/__tests__/check-route.test.ts` | 신규 | route 가 결과를 응답으로 옮기는 꼴(200 JSON. 나머지는 빈 본문) | read |
| `apps/web/lib/__tests__/birth-submit.test.ts` | 수정 | `smoke-marker-source` 를 대체한다. `saveReading` 셋째 인자가 표지인 경우와 null 인 경우를 한 건씩 더한다. 기존 단언은 그대로 | read |
| `apps/web/lib/__tests__/birth-submit-start.test.ts` | 수정(조건부) | 대체 없이 실제 `getRequestSmokeMarker` 를 지나도 서야 한다. `@opennextjs/cloudflare` 로딩 등으로 서지 않을 때만 `smoke-marker-source` 대체 한 줄을 더한다 | read |
| `apps/web/lib/__tests__/genderPick.test.ts` | 수정 | 셋째 인자 `marker` 가 `deps.saveReading` 셋째 인자로 가는 시험 한 건을 더한다(기존 대역은 두 인자만 받아 기존 시험은 그대로 선다) | read |
| `apps/web/server/groups/__tests__/result-creator.test.ts` | 수정 | 74행 `toHaveBeenCalledWith(input)` 는 인자 수가 달라져 red 가 된다. `smoke-marker-source` 를 대체하고 표지 null 일 때 `(input, undefined, null)`·표지가 있을 때 `(input, undefined, marker)` 를 단언한다 | read |
| `scripts/smoke-lib-marker.test.mjs` | 신규 | 표지 함수 일곱의 단위 시험. 헤더 이름이 `marker.ts` 상수와 같은지도 묶는다 | read |
| `scripts/smoke-marker-wiring.test.mjs` | 신규 | `smoke.mjs` 소스 순서 검사(대상 막기 위치·`newPage(` 는 문맥에서만·`finishSmokeRun` 위치)와 V5 의 `SMOKE_MARKER_TOKEN` 줄 허용 목록 검사 | read |

**호출부 대응(V5 PR 본문 표의 원본)**

| `RESULT_ROW_WRITERS` 항목(파일에서 읽은 그대로) | 지금 `saveReading` 호출 줄 | 바꾼 뒤 |
|---|---|---|
| `apps/web/lib/birth-submit.ts#submitReading` | `birth-submit.ts:62` `const reading = await saveReading(parsed.input, readNickname(formData));` | 바로 앞에서 `const marker = await getRequestSmokeMarker();` 를 부른다. 호출은 `saveReading(parsed.input, readNickname(formData), marker)` |
| `apps/web/lib/birth-submit.ts#submitMatch` | `birth-submit.ts:85` `const partner = await saveReading(parsed.input, readNickname(formData));` | 같은 꼴. 표지는 초대받은 사람(상대) 결과에만 붙는다. 초대한 사람 결과는 이 요청이 만들지 않는다 |
| `apps/web/app/actions.ts#pickGender` | 호출은 `genderPick.ts:77` `deps.saveReading({ ...stored.input, gender }, stored.nickname)`. `actions.ts:64-69` 가 `saveReading` 을 deps 로 넘긴다 | `actions.ts` 가 `getRequestSmokeMarker()` 를 한 번 불러 `addGenderReading(…, deps, marker)` 로 넘긴다. `genderPick.ts:77` 은 `…, stored.nickname, marker)` |
| `apps/web/server/groups/result-creator.ts#getResultCreator` | `result-creator.ts:64` `const reading = await saveReading(input);` | `const marker = await getRequestSmokeMarker();` 다음 `saveReading(input, undefined, marker)` |

**손대지 말 것**: `apps/web/server/smoke-marker/smoke-marker-store.ts` 몸체, `apps/web/lib/db/types.ts`·`apps/web/lib/store.ts`(이미 `marker` 인자가 있다), `apps/web/server/metrics/**`, `apps/web/scripts/ops/**`, `integration_test/**`·`test/acceptance/**`, `.github/**`, 이관 `0009_smoke_markers.sql`, `deleteReading`·`purgeExpired`(표지 행을 지우지 않는다. ADR 2.1), 궁합·그룹 표 쓰기(`saveMatch`·그룹 저장소), 사이트맵·robots, `wrangler.jsonc`. `smoke.mjs` 의 검사 문구·단계 순서와 지우기 단계(884행 근처)도 그대로 둔다.

## 3. Commit 로드맵

판정 순서·경계값·null 빈값을 새로 쓰거나 고치는 batch(1·2·5·6)는 검증 칸에 새 시험 파일을 적었고 같은 파일을 포함 파일에도 넣었다. 중간 batch 마다 CIC-0001 이 green 이어야 한다. 스텁 동작을 단언하던 기존 시험은 그것을 바꾸는 batch 에 함께 둔다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표지 판정과 요청에서 표지 얻기 | `server/smoke-marker/marker.ts`, `smoke-marker-source.ts`, `__tests__/marker.test.ts`, `__tests__/smoke-marker-source.test.ts` | `corepack pnpm test apps/web/server/smoke-marker` (새 시험 두 파일). 경계: 시크릿 31자는 null 이고 32자는 통과. 실행 아이디 64자는 통과하고 65자와 허용 밖 글자는 거절. 토큰 길이가 달라도 거절. 토큰 헤더 없음과 빈 문자열. 시크릿 null 이면 토큰이 와도 로그 없음. 거부 로그에 토큰·시크릿 값 없음. 둘 다 틀리면 `reason=token` |
| 2 | 결과 저장이 표지를 같은 쓰기로 씀 | `lib/db/d1.ts`, `lib/db/file.ts`, `__tests__/save-reading-marker-argument.test.ts`(수정), `__tests__/save-reading-marker-write.test.ts` | `corepack pnpm test apps/web/server/smoke-marker apps/web/lib/__tests__/db.test.ts`. `countingD1(sqliteD1())` 로 표지가 있으면 batch 1·run 0·표지 1행·`marked_at` 이 `created_at` 과 같음. 표지가 없으면 batch 0·run 1(지금과 같음). `drop table smoke_markers` 한 db 는 던지고 결과 행 0. 파일은 `process.cwd` 를 임시 폴더로 돌린 뒤 `vi.resetModules()` 하고 `file.ts` 를 동적 import 해서 본다. 표지가 있으면 `smokeMarkers` 한 건이고 없으면 키가 없다 |
| 3 | 결과 만들기·그룹 참여 호출부가 표지를 넘김 | `lib/birth-submit.ts`, `server/groups/result-creator.ts`, `lib/__tests__/birth-submit.test.ts`(수정), `server/groups/__tests__/result-creator.test.ts`(수정), `lib/__tests__/birth-submit-start.test.ts`(조건부 수정) | `corepack pnpm test apps/web/lib/__tests__/birth-submit apps/web/server/groups`. 표지가 있을 때와 null 일 때 각각 `saveReading` 셋째 인자를 단언한다. `birth-submit-start.test.ts` 는 수정 없이 서는지 먼저 본다(실제 `getRequestSmokeMarker` 가 요청 범위 밖에서 null 로 물러남) |
| 4 | 성별 고르기 호출부와 호출부 연결 검사 | `lib/genderPick.ts`, `app/actions.ts`, `lib/__tests__/genderPick.test.ts`(수정), `server/smoke-marker/__tests__/writers-marker-wiring.test.ts` | `corepack pnpm test apps/web/lib/__tests__/genderPick apps/web/server/smoke-marker`. 이 batch 로 네 호출부가 모두 연결되므로 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/marker-write.test.ts` 로 TC-001·002 가 통과해야 한다 |
| 5 | 표지 확인 경로 | `server/smoke-marker/handle-check.ts`, `app/api/smoke-markers/check/route.ts`, `__tests__/handle-check.test.ts`, `__tests__/check-route.test.ts` | `corepack pnpm test apps/web/server/smoke-marker` (V4). 경계: 아이디 0개·1개·200개·201개. 문자열 아닌 원소. 배열 아님. 깨진 JSON. content-type `text/plain`. 틀린 토큰에 깨진 본문을 함께 보내면 400 이 아니라 404(순서). 저장소 던짐은 500 |
| 6 | 연기 테스트 표지 함수 몸체 | `scripts/smoke-lib.mjs`, `scripts/smoke-lib.d.mts`(조건부), `scripts/smoke-lib-marker.test.mjs` | `corepack pnpm test scripts` 와 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts -t TC-scripts-smoke-mjs-db-003`. 경계: `isLocalDevTarget` 다섯 값(TC-004 (4))과 주소가 아닌 글·IPv6 `[::1]`(false). `newSmokeRunId` 는 고정 시각이고 `randomHex` 가 6자 16진수가 아니면 던진다. `resultIdFromUrl` 은 로캘 앞마디·질의·조각을 무시하고 `/result/<id>/checkout`·`/birth` 는 null. `guardSmokeTarget` 은 토큰 null·빈 문자열·로컬. `finishSmokeRun` 은 네 경우(가~라)와 토큰은 있고 아이디 0개(요청 0·skipped)와 네트워크 오류(failed) |
| 7 | 연기 테스트 연결 | `scripts/smoke.mjs`, `scripts/smoke-marker-wiring.test.mjs` | `corepack pnpm test scripts`, `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/`(TC-004 CLI 네 프로세스 포함), `corepack pnpm test test/acceptance/scripts-smoke-mjs-db/`. 로컬 dev 서버에서 토큰을 준 실행 한 번으로 `resultIds` 가 6건인지와 외부 origin 요청의 헤더를 본다(미결 사안) |

**batch 7 연결 자리**(줄 번호는 이 worktree 기준이다. 편집하면 밀리므로 앵커 문장으로 찾는다)

| 자리 | 앵커 | 할 일 |
|---|---|---|
| import | `from "./smoke-lib.mjs"` 목록(17-32행) | `finishSmokeRun`·`guardSmokeTarget`·`newSmokeRunId`·`resultIdFromUrl`·`smokeBrowserContextOptions`·`smokeMarkerHeaders` 추가. `node:crypto` 의 `randomBytes` 추가 |
| 대상 막기 | `globalArgs.error` 블록(149-153행) 바로 뒤이고 `globalArgs.mode !== "legacy"` 앞 | `const markerToken = process.env.SMOKE_MARKER_TOKEN \|\| null;` 다음 `guardSmokeTarget({ baseUrl: globalArgs.base, token: markerToken })` 가 막으면 `console.error(guard.line)` 후 `process.exit(guard.exitCode)`. 이어서 `const smokeRunId = newSmokeRunId(new Date(), randomBytes(3).toString("hex"))`. 두 모드가 같은 `globalArgs.base` 를 쓴다 |
| 영어판 요청 | `fetchGlobal` 의 `headers` | `{ ...smokeMarkerHeaders(markerToken, smokeRunId), ...headers }`. `redirect: "manual"` 과 시간 제한은 그대로 |
| 영어판 결과 준비 | `createGlobalFixtures` 의 `browser.newPage({ locale: "ko-KR" })` | `browser.newContext({ locale: "ko-KR", ...smokeBrowserContextOptions(markerToken, smokeRunId) })` 다음 `context.newPage()` |
| 기존 모드 문맥 | `const page = await browser.newPage();`(336행) | `const context = await browser.newContext(smokeBrowserContextOptions(markerToken, smokeRunId)); const page = await context.newPage();` |
| 다른 문맥 둘 | `browser.newContext()`(681행 `outsider`·898행 `stranger`) | 같은 옵션을 준다. 이 둘은 결과를 안 만들고 읽기만 하므로 동작은 같다. 「모든 요청에 헤더」 규칙을 예외 없이 지키려는 것이다 |
| 결과 아이디 모으기 | 모듈 안 `const resultIds = new Set()` 와 `const noteResult = (url) => { const id = resultIdFromUrl(url); if (id !== null) resultIds.add(id); }` | `waitForURL("**/result/**")` 뒤(424·609·712·854행)와 성별 고르기 뒤(660행 `waitForURL` 다음)에서 `noteResult(page.url())`. 지우기 단계(884행)의 결과는 854행에서 이미 담겨 있다 |
| 상대 결과 | `waitForURL("**/match/**")`(493행) 뒤 `settled(page)` 다음 | `(await page.locator('main a[href*="/result/"]').evaluateAll((els) => els.map((e) => e.href))).forEach(noteResult)`. 초대한 사람 결과는 Set 이 중복을 거른다 |
| 끝 확인 | 끝 `const summary = summarizeResults(results);`(914행)와 `process.exit(summary.exitCode)`(916행) | `console.log(summary.line)` 다음 `const finished = await finishSmokeRun({ baseUrl: BASE, token: markerToken, runId: smokeRunId, resultIds: [...resultIds], stepsExitCode: summary.exitCode, fetch, log: console.log });` 를 부르고 `process.exit(finished.exitCode)`. 브라우저는 이미 `finally` 에서 닫혔다 |

주석에 환경 변수 이름을 풀어 쓰지 않는다(V5 grep 이 상수 정의와 환경 읽기 줄만 남도록). 파일 머리 사용법 주석에는 「표지 토큰 환경 변수」 로 적는다.

**batch 1 구현 요지**: `tokenMatches` 는 `new TextEncoder()` 로 두 값을 인코딩해 `crypto.subtle.digest("SHA-256", …)` 를 두 번 부르고 32바이트를 `diff |= a[i] ^ b[i]` 로 모아 `diff === 0` 을 돌려준다(Node 22 와 Workers 에 전역 `crypto` 가 있다). `resolveSmokeMarker` 는 `secret` 이 null 이거나 길이가 모자라면 null 이다. 이어서 `headers.get(SMOKE_TOKEN_HEADER)` 가 null 이면 null 이다. `tokenMatches` 가 거짓이면 로그 `reason=token` 을 남기고 null 이다. `headers.get(SMOKE_RUN_HEADER)` 가 `SMOKE_RUN_ID_PATTERN` 에 안 맞으면 로그 `reason=run_id` 를 남기고 null 이다. 모두 지나면 `{ runId }` 다. 이 파일은 운영자가 Node 로 직접 읽으므로 값 import 에 `@/` 를 쓰지 않는다(지금 import 가 없다).

**batch 5 구현 요지**: 판정은 `resolveSmokeMarker(request.headers, deps.secret) === null` 이면 404 다(같은 함수라 로그 정책도 같다). 본문은 `request.headers.get("content-type")` 이 `application/json` 으로 시작하는지 보고 `await request.json()` 을 try/catch 로 읽는다. `resultIds` 가 배열이고 길이가 1 이상 `SMOKE_MARKER_CHECK_MAX_IDS` 이하이며 모든 원소가 문자열일 때만 `deps.store.findUnmarked(ids)` 를 부른다. `findUnmarked` 가 던지면 500 이다. `deps` 를 뺀 호출은 `getSmokeMarkerStore()` 와 `(await import("./smoke-marker-source")).getSmokeMarkerSecret()` 를 쓴다(단위 시험이 `next/headers`·`@opennextjs/cloudflare` 를 끌어오지 않게 동적 import).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `marker.test.ts`: 시크릿 31/32자 경계, 실행 아이디 64/65자 경계, 토큰 길이 다름, 로그에 값 없음 | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 에서 TC-scripts-smoke-mjs-db-001·002 가 통과한다(쓰는 곳마다 결과 행 1·표지 행 1·batch 1, drop 대조에서 결과 행 0, 네 경우 표지 0 과 호출 수 같음, 로그에 토큰 값 없음). |
| V1 | 2 | unit | `save-reading-marker-write.test.ts`: 표지가 있으면 batch 1·표지 1행·같은 시각. 표지가 없으면 batch 0·run 1. 표 없는 db 에서 결과 행 0 | (V1 문구 위와 같음) |
| V1 | 4 | integration | `marker-write.test.ts` TC-001·002. 네 호출부(`RESULT_ROW_WRITERS` 전부)가 연결된 뒤 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/marker-write.test.ts` | (V1 문구 위와 같음) |
| V2 | 6 | integration | `smoke-run.test.ts` TC-003: `finishSmokeRun` 네 경우. 확인 경로 POST 정확히 하나. 마지막 로그 줄이 `formatSmokeRunSummary(summary)` 와 같음 | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 에서 TC-scripts-smoke-mjs-db-003·004 가 통과한다(실행 요약 JSON, 확인 경로 POST 하나, 원격 대상 CLI 네 프로세스 종료 코드 2 와 `[1] 랜딩` 줄 없음). |
| V2 | 7 | integration | `smoke-run.test.ts` TC-004: `guardSmokeTarget` 여섯 경우. CLI 네 프로세스(기존 모드·`--eu-uk` 각각 토큰 없음·빈 값)의 종료 코드 2 와 표준 오류 줄. `isLocalDevTarget` 다섯 값 | (V2 문구 위와 같음) |
| V3 | 7 | widget | `corepack pnpm test test/acceptance/scripts-smoke-mjs-db/` 의 `ga4-baseline.test.tsx` TC-009. 이 task 는 이용자 화면과 GA4 를 건드리지 않으므로 마지막 batch 에서 한 번 돌려 baseline green 을 확인한다 | `corepack pnpm test test/acceptance/scripts-smoke-mjs-db/` 에서 TC-scripts-smoke-mjs-db-009 가 그대로 통과한다. |
| V4 | 5 | unit | `handle-check.test.ts`(저장소 대역 `vi.fn`): 시크릿 null·틀린 토큰·31자 시크릿은 저장소 호출 0과 404. 본문 꼴 오류 5종은 400. 저장소 throw 는 500. 맞으면 받은 순서의 `unmarked` 200. `check-route.test.ts`: 200 JSON 과 나머지 빈 본문 | `handleSmokeMarkerCheck` 단위 테스트(`apps/web/server/smoke-marker/__tests__/`)가 시크릿 없음·틀린 토큰·짧은 시크릿에서 저장소를 부르지 않고 404, 본문 꼴 오류(문자열 아닌 값, 0개, 201개, json 아닌 content-type)에서 400, 저장소 throw 에서 500, 맞으면 받은 순서의 `unmarked` 200 임을 확인하고 `corepack pnpm test apps/web/server/smoke-marker` 로 통과한다. |
| V5 | 4 | static | `writers-marker-wiring.test.ts`: `RESULT_ROW_WRITERS` 항목마다 호출 모듈에 `getRequestSmokeMarker(` 가 있고 호출 파일의 `saveReading(` 줄마다 `marker` 가 인자다(`pickGender` 는 호출 파일을 `genderPick.ts` 로 매핑). PR 본문에는 2절 「호출부 대응」 표를 모듈·행 꼴로 옮긴다 | `RESULT_ROW_WRITERS` 의 항목마다 그 모듈 안에서 `getRequestSmokeMarker` 가 불리고 그 값이 `saveReading` 셋째 인자로 넘는 줄을 PR 본문 표(모듈·행)로 적는다. Grep `SMOKE_MARKER_TOKEN` 결과가 `apps/web`·`scripts` 안에서 상수 정의와 환경 읽기 줄뿐이고 값 문자열이 0건이다. |
| V5 | 7 | static | `smoke-marker-wiring.test.mjs`: `apps/web`·`scripts` 의 시험 아닌 소스에서 `SMOKE_MARKER_TOKEN` 이 든 줄은 `marker.ts` 상수 정의 한 줄과 `smoke.mjs` 환경 읽기 한 줄뿐이다(주석 포함 모든 줄을 센다) | (V5 문구 위와 같음) |
| V6 | 7 | static | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 모두 종료 코드 0 으로 돌린다. `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 2절 표 경로 밖을 담지 않는다 | CIC-0001 명령 다섯이 이 순서로 모두 종료 코드 0 이고 `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 밖의 경로를 담지 않는다(`integration_test/**`·`test/acceptance/**`·`apps/web/server/metrics/**`·`apps/web/scripts/ops/**`·`.github/**` 없음). |

기계로 받을 수 없는 V 는 없다. 사람 눈 확인은 미결 사안(외부 origin 헤더 관측)과 batch 7 의 6건 확인 한 번뿐이다. 둘 다 PR 본문에 관측 결과를 적는 절차다. 지금 `typecheck` 는 `scripts/`·`integration_test/` 를 보지 않는다(AGENTS.md 검증 절). 그래서 `scripts/*.mjs` 의 타입은 시험이 `.d.mts` 로 읽는 한도에서만 선다.

## 5. 리스크·트레이드오프

- 리스크 1(기존 시험이 스텁·인자 수를 고정한다). `save-reading-marker-argument.test.ts` 첫 시험(표지를 넘겨도 0행)과 `result-creator.test.ts:74`(`toHaveBeenCalledWith(input)`)는 몸체가 들어오면 바로 red 다. 대응: 각각 batch 2·3 에서 같이 고친다. `genderPick.test.ts`·`birth-submit*.test.ts` 는 대역이 인자를 느슨하게 받아 서지만 `birth-submit.test.ts` 는 대체를 더해 새 단언을 둔다. 다른 에픽 인수 시험(`global-launch/english-pages`·`epic-20261102/start-intent`·`fortune-calendar/support/module-mocks` 등)은 `submitReading` 을 실제로 불러 `getRequestSmokeMarker` 를 지난다. `headers` export 가 없거나 요청 범위 밖이어도 null 로 받는 방어(판정 요약 1)가 이 영향을 막는다. 대응 검증: batch 4 끝에 `corepack pnpm test integration_test/acceptance/global-launch integration_test/acceptance/epic-20261102 integration_test/acceptance/fortune-calendar` 를 한 번 돌려 회귀 0 을 본다. CIC-0002 는 머지 기준이 아니라서 놓치기 쉬운 자리다.
- 리스크 2(`Store.saveReading` fan-in). 호출 쪽 파일은 넷(`birth-submit.ts`·`genderPick.ts` deps 경유·`result-creator.ts`·`store.ts` 전달 래퍼)으로 다섯 이하다. 구현은 `d1.ts`·`file.ts` 둘이다. 시그니처의 셋째 인자는 TASK-0a 가 이미 선택 인자로 더했고 인자를 안 넘기는 호출은 의미가 변하지 않는다(호환). 호출 파일 집합은 `result-row-writers.test.ts` 가 고정한다. graphify skip 사유: 그래프(`.planning/graphify-out/graph.json`)에 호출 간선이 없다. 대조군으로 호출된다고 아는 `submitReading` 에 `graphify explain` 을 돌려도 `instance_of`·`contains` 간선뿐이라 `saveReading` 의 caller 0 을 근거로 쓰지 않았다. 호출부는 단일 파일 Grep 과 시험(`result-row-writers.test.ts`)으로 확인했다.
- 리스크 3(토큰 헤더의 외부 도메인 유출). `smokeBrowserContextOptions` 의 `extraHTTPHeaders` 는 그 문맥의 모든 요청에 붙는다. 사이트가 쓰는 외부 요청(글꼴 `<link>`·분석·결제 SDK)에도 붙을 수 있다. 그러면 시크릿이 제3자에게 나간다. ADR-0031 2.2 와 TC-003 이 이 옵션을 요구하므로 옵션 모양은 바꾸지 않는다. 판정 요약 미결 사안으로 올렸고 batch 7 에서 관측한다. 샜다고 판단되면 `wrangler secret put` 으로 시크릿을 바꾸는 것이 복구 수단이다(ADR 2.7).
- 리스크 4(인수 시험 기대와 ADR 어긋남). 어긋남은 찾지 못했다. 맞춰 본 곳은 다음과 같다.
  - TC-001 의 `marked_at` 이 `created_at` 과 같아야 한다는 단언은 ADR 2.1 「결과 `created_at` 과 같은 값」 과 같다(A3).
  - TC-001 대조의 결과 아이디 null: 표지 insert 실패가 batch 째 되돌려지고 `saveReading` 이 던진다. 호출부가 던지고 `createPersonalResultViaRequest` 가 500·null 로 받는다.
  - TC-002 호출 수 동일(A4).
  - TC-003 (다)의 404 는 `failed`·종료 코드 1(ADR 2.2 「200 이 아니거나」).
  - TC-004 의 `guardSmokeTarget` 반환은 `ok`·`exitCode`·`line` 세 키뿐이다(`toEqual` 이라 키를 더하면 red). 그래서 그 세 키만 낸다.
  - 약한 고리 하나: TC-004 CLI 는 `smoke.mjs` 모듈 머리의 `playwright` import 가 풀려야 한다(`env.test.ts` 가 이를 따로 본다). 설치가 안 된 환경에서는 red 이며 이 task 결함이 아니다.
- 리스크 5(`isLocalDevTarget` 의 범위). ADR 은 호스트 이름이 정확히 `localhost`·`127.0.0.1` 이다. `[::1]`·`0.0.0.0`·사설망 IP 는 로컬로 안 본다(`http://192.168.0.10:3000` 은 TC-004 가 원격으로 못박는다). 토큰 없이 IPv6 로컬을 대상으로 하면 막힌다. 안전한 쪽의 실패라 그대로 둔다.
- 리스크 6(연기 테스트가 모으는 결과 수). 기존 모드 한 번 실행에서 결과는 여섯이다. 처음 결과(424행)·궁합의 상대(493행 뒤 링크)·시간 모름(609행)·성별 고르기로 생긴 새 결과(660행 뒤)·음력(712행)·뉴욕(854행. 이후 지움)이다. 반려된 입력(394·401행)은 결과를 만들지 않는다. 상대 결과는 링크가 `locked` 궁합 화면에도 그려지는지가 코드만으로는 갈리지 않는다(`page.tsx` 의 `resultLinks` 가 294행 `tail` 과 401행 두 자리에 쓰인다). batch 7 첫 실행의 6건 확인에 맡긴다. 5건만 모이면 상대 결과가 끝 확인에 안 든다는 사실을 PR 본문에 적는다(task N절).
- 리스크 7(배포 순서). 표지 쓰기는 맞는 토큰 요청에서만 일어난다. 이관 0009 가 운영 D1 에 없어도 이용자 요청은 영향이 없고 연기 테스트 요청만 5xx 로 실패한다. AGENTS.md 의 「새 열에 쓰는 코드는 이관을 먼저」 규칙은 그대로 따른다(운영 적용은 사용자 승인 뒤. ADR 2.7).
- 리스크 8(확인 경로 입력 크기). ADR 은 아이디 개수만 제한하고 아이디 한 건의 길이는 제한하지 않는다. 토큰으로 막힌 경로라 이번에는 그대로 두고 필요하면 후속으로 올린다. `finishSmokeRun` 은 한 번에 보내므로 실행 하나의 결과가 200건을 넘으면 400 이 되어 `failed` 가 된다. 지금 흐름은 6건이다.
- 트레이드오프: 영어판 모드에서 끝 확인을 하지 않는다(판정 요약 2). 대신 영어판 모드가 만든 결과 둘의 표지 누락은 과거분 점검(`smoke-marker-check`·MET-02)이 드러낸다.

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
| 1 | V1 충족 · unit `apps/web/server/smoke-marker/__tests__/marker.test.ts`·`smoke-marker-source.test.ts`(게이트 래퍼 `--only` 두 파일 green, export-contract·result-row-writers 와 함께 4파일 green). 쓰는 곳 연결(TC-001·002)은 batch 2·4 몫이라 이 batch 에서는 미확인 | skip: export 시그니처·이름이 스텁과 같고 몸체만 채웠다. 그래프에 호출 간선이 없어 caller 수는 판정 불가(구현 문서 5절 리스크 2) | 변이 4건 red 확인 후 원복. marker.ts 시크릿 길이 `<` → `<=`, `tokenMatches` 끝을 `diff === 0 \|\| a.length === b.length` 로 바꿈 → marker.test.ts 6건 red. smoke-marker-source.ts 빈 값 판정 `if (value)` → `if (value !== undefined)`, 던짐 삼킴 catch → 다시 던짐 → smoke-marker-source.test.ts 2건 red | - 테스트: apps/web/server/smoke-marker/__tests__/marker.test.ts ← V1 — 케이스 13개 / 경계값 7·단위 변환 0·판정 순서 2·null 빈값 4·화면 동작 0<br>- 테스트: apps/web/server/smoke-marker/__tests__/smoke-marker-source.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 4·화면 동작 0<br>- 테스트 이름: 제목 20개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 20개 = 케이스 20개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit `apps/web/server/smoke-marker/__tests__/save-reading-marker-write.test.ts`·`save-reading-marker-argument.test.ts`(`--only` 래퍼로 write·argument·`lib/__tests__/db.test.ts`·`smoke-marker-store.test.ts` 4파일 green). 표지 있으면 batch 1·run 0·표지 1행·시각 같음, 없으면 batch 0·run 1, 표 없는 db 에서 결과 행 0. 쓰는 곳 연결 TC-001·002 는 batch 4 이후라 이 batch 에서는 미확인 | skip: `Store.saveReading` 인터페이스는 TASK-0a 가 이미 셋째 인자를 가졌고 구현 둘(`d1Store`·`fileStore`)만 선택 인자를 받게 했다. export 시그니처 변경 없음. 그래프에 호출 간선이 없어 caller 수는 판정 불가(구현 문서 5절 리스크 2) | 변이 2건 red 확인 후 원복. d1.ts 의 batch 를 `insert.run()` 과 표지 `.run()` 두 번으로 바꿈 → 표 없는 db 에서 결과 행이 남아 write 시험 1건 red. file.ts 가 표지 없을 때도 `smokeMarkers` 칸을 만들게 바꿈 → 칸 없음 시험 red | - 테스트: apps/web/server/smoke-marker/__tests__/save-reading-marker-write.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 1·판정 순서 1·null 빈값 4·화면 동작 0<br>- 테스트: apps/web/server/smoke-marker/__tests__/save-reading-marker-argument.test.ts ← V1 — 기존 첫 케이스를 스텁 동작(표지 0행)에서 실제 동작(표지 1행)으로 고침. 케이스 수는 그대로 2개 / null 빈값 1<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족 · unit `apps/web/lib/__tests__/birth-submit.test.ts`·`apps/web/server/groups/__tests__/result-creator.test.ts`(`--only` 래퍼로 두 파일과 `birth-submit-start.test.ts` 3파일 green). `submitReading`·`submitMatch`(초대받은 사람)·`getResultCreator().create` 가 `saveReading` 셋째 인자로 표지를 넘김. `birth-submit-start.test.ts` 는 수정 없이 선다(실제 `getRequestSmokeMarker` 가 요청 밖에서 null). `pickGender` 연결과 TC-001·002 는 batch 4 몫이라 이 batch 에서는 미확인 | skip: export 시그니처 변경 없음(`submitReading`·`submitMatch`·`getResultCreator` 인자·반환 그대로, 내부에서 `getRequestSmokeMarker` 만 추가로 부름). 그래프에 호출 간선이 없어 caller 수는 판정 불가(구현 문서 5절 리스크 2) | 변이 2건 red 확인 후 원복. birth-submit.ts `submitReading` 의 `saveReading` 에서 표지 인자를 뺌, result-creator.ts `create` 에서 표지 인자를 뺌 → 4건 red(birth-submit.test.ts 1건, result-creator.test.ts 3건). `submitMatch` 쪽 인자 제거는 변이를 따로 돌리지 않았다(같은 꼴의 한 줄) | - 테스트: apps/web/lib/__tests__/birth-submit.test.ts ← V1 — 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트: apps/web/server/groups/__tests__/result-creator.test.ts ← V1 — 케이스 1개 추가·기존 1개 단언 수정(`toHaveBeenCalledWith(input)` → `toHaveBeenLastCalledWith(input, undefined, null)`) / null 빈값 2<br>- 테스트: apps/web/lib/__tests__/birth-submit-start.test.ts — 수정 없음(조건부 파일, 대체 없이 서서 손대지 않음)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/marker-write.test.ts` TC-001·002 통과(맨 명령 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 로 돌림, 같은 디렉터리의 TC-003·004 는 batch 6·7 몫, TC-005~008 은 다른 task 몫이라 red). V5 충족 · static `apps/web/server/smoke-marker/__tests__/writers-marker-wiring.test.ts`(`--only` 래퍼 green). 네 호출부 모두 `getRequestSmokeMarker()` 를 한 번 부르고 `saveReading` 셋째 인자로 넘김. 다른 에픽 인수 시험 `global-launch`·`epic-20261102`·`fortune-calendar` 112파일 335건 통과(회귀 0) | skip: graphify 그래프 파일이 이 worktree 에 없다(`graphify explain` 이 `graph file not found`). `addGenderReading` 에 선택 인자 `marker`(기본 null)를 더했다. qmd 로 찾은 호출부는 `app/actions.ts` 1곳과 `genderPick.test.ts` 로 caller 2, 기본값이 있어 호환 | 변이 2건 red 확인 후 원복. genderPick.ts 에서 `saveReading` 셋째 인자를 뺌, actions.ts 에서 `addGenderReading` 의 `marker` 인자를 뺌 → genderPick.test.ts 1건·writers-marker-wiring.test.ts 3건 red. birth-submit.ts 쪽 `saveReading` 줄 변이는 이 batch 파일 목록 밖이라 편집 경계 훅이 막아 돌리지 못했다(batch 3 에서 같은 줄을 지워 birth-submit.test.ts 가 red 가 되는 것은 확인) | - 테스트: apps/web/lib/__tests__/genderPick.test.ts ← V1 — 케이스 2개 추가 / null 빈값 2<br>- 테스트: apps/web/server/smoke-marker/__tests__/writers-marker-wiring.test.ts ← V5 — 케이스 3개 / 결함 종류 다섯 밖의 소스 구조 검사라 종류 칸은 0(V5 의 배정 게이트가 static)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응(genderPick 2개는 null 빈값)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 충족 · unit `apps/web/server/smoke-marker/__tests__/handle-check.test.ts`·`check-route.test.ts`(`--only` 래퍼 green). 시크릿 없음·틀린 토큰·31자 시크릿·실행 아이디 꼴 오류는 저장소 미호출 404, 틀린 토큰에 깨진 본문은 400 이 아니라 404, 본문 꼴 오류 6종은 400, 아이디 1개·200개는 통과, 저장소 throw 는 500, 맞으면 받은 순서 `unmarked` 200. route 는 200 이면 JSON 이고 400·404·500 은 빈 본문. 게이트 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5` | skip: `handleSmokeMarkerCheck`·`POST` 시그니처와 export 이름은 스텁과 같고 몸체만 채웠다. graphify 그래프 파일이 이 worktree 에 없어 caller 수는 판정 불가 | 변이 3건 red 확인 후 원복. 아이디 상한 `>` → `>=`·토큰 판정과 본문 판정 순서 맞바꿈 → handle-check.test.ts 2건 red(200개 경계·깨진 본문 404 순서). `findUnmarked` 의 try/catch 제거 → 500 시험 red. route 의 비 200 응답을 JSON 본문으로 바꿈 → check-route.test.ts 3건 red | - 테스트: apps/web/server/smoke-marker/__tests__/handle-check.test.ts ← V4 — 케이스 14개(`it.each` 6개 포함) / 경계값 4·단위 변환 0·판정 순서 3·null 빈값 7·화면 동작 0<br>- 테스트: apps/web/server/smoke-marker/__tests__/check-route.test.ts ← V4 — 케이스 4개(`it.each` 3개 포함) / 결함 종류 다섯 밖의 응답 꼴 대응(상태 코드·본문 유무)이라 종류 칸은 0, V4 문구(200 JSON·나머지 빈 본문)에 대응<br>- 테스트 이름: 제목 18개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V 대응<br>- 모킹: 저장소 대역(`deps.store`) ← V4(저장소 미호출·throw·순서 관측점), 판정 함수 `handleSmokeMarkerCheck` ← V4(route 시험의 유일한 대체 협력자). 시험 하나당 대체 협력자는 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 부분 충족 · unit `scripts/smoke-lib.test.mjs`(게이트 래퍼 `--only` green, 새 케이스 23개 포함 51건). integration `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` TC-scripts-smoke-mjs-db-003 통과(`-t` 맨 명령). TC-004 의 CLI 네 프로세스는 batch 7(`smoke.mjs` 연결) 뒤라 이 batch 에서는 미확인 | skip: 스텁 일곱의 export 이름·시그니처는 그대로고 몸체만 채웠다. 새 export(`SMOKE_TOKEN_HEADER`·`SMOKE_RUN_HEADER`·`isSameOrigin`·`stripSmokeHeadersForOrigin`)는 호출자가 아직 없다. 이 worktree 에 graphify 그래프가 없고(MCP 가 worktree 에서 막히고 `.planning/graphify-out/graph.json` 도 없음) 그래프에 호출 간선이 없어 caller 수는 판정 불가(구현 문서 5절 리스크 2). 호출부는 `smoke.mjs` 1곳과 시험 2곳이다 | 변이 3건 red 확인 후 원복. `isLocalDevTarget` 를 `hostname?.startsWith("localhost")` 로 바꿈, `stripSmokeHeadersForOrigin` 이 토큰 헤더만 빼게 바꿈, `finishSmokeRun` 종료 코드에서 `unmarkedResultIds` 조건을 뺌 → 4건 red(로컬 판정 1·외부 origin 헤더 2·실행 마무리 1). 원복 뒤 green 재확인 | - 테스트: scripts/smoke-lib.test.mjs ← V2 — 케이스 23개 추가 / 경계값 8·단위 변환 2·판정 순서 6·null 빈값 6·화면 동작 0(헤더 이름이 `marker.ts` 값과 같은지 묻는 1개는 값 동기화 검사라 종류 칸 밖)<br>- 테스트 이름: 제목 23개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` TC-scripts-smoke-mjs-db-003·004 통과(TC-004 의 CLI 네 프로세스 포함, 맨 명령). V3 충족 · widget `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` TC-scripts-smoke-mjs-db-009 통과(맨 명령). V5 충족 · static `scripts/smoke-marker-wiring.test.mjs`(`--only` 래퍼 green, 환경 변수 이름이 든 줄이 `marker.ts` 상수 정의 한 줄과 `smoke.mjs` 환경 읽기 한 줄뿐). V6 충족 · static 게이트 래퍼 `--only` 없이 전체 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build). 같은 디렉터리의 TC-005~008 은 다른 task 몫이라 red 그대로. 미확인: 로컬 dev 서버로 토큰을 준 실행에서 결과 아이디 6건과 외부 origin 요청 헤더 관측(브라우저 실행은 이 위임 밖, 판정 요약 5와 5절 리스크 3·6의 대기 사안) | skip: `smoke.mjs` 는 모듈 최상위 스크립트라 export 가 없다. batch 6 의 새 export 호출자는 이 파일 한 곳이다. 이 worktree 에 graphify 그래프가 없어 caller 수는 판정 불가 | 변이 2건 red 확인 후 원복. 음력 결과 이동 뒤 `noteResult(page.url())` 를 지움, 끝의 `process.exit(finished.exitCode)` 를 `process.exit(summary.exitCode)` 로 되돌림 → `smoke-marker-wiring.test.mjs` 2건 red. 대상 막기를 끄는 변이(`if (false && …)`)는 TC-004 CLI 가 실제 브라우저를 띄워 원격 주소로 나가므로 돌리지 않았다. 막기 위치는 소스 순서 검사가 지킨다 | - 테스트: scripts/smoke-marker-wiring.test.mjs ← V5 — 케이스 8개 / 판정 순서 2(막기 위치·끝 확인 위치)·나머지 6개는 결함 종류 다섯 밖의 소스 구조 검사(V5 배정 게이트가 static)<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

메인 확인(batch 7 뒤, 커밋하지 않은 탐침): `scripts/zz-probe-route.test.mjs` 에서 로컬 http 서버 둘을 다른 origin(`localhost:<p1>`·`127.0.0.1:<p2>`)으로 띄우고 chromium 문맥에 `smokeBrowserContextOptions` 와 `smoke.mjs` 와 같은 `context.route` 를 걸어 대상 페이지가 외부 origin 의 그림·fetch 를 부르게 했다. 대상 origin 은 토큰 헤더를 받았고 외부 origin 요청 2건은 토큰·실행 아이디 헤더를 받지 않아 green 이었다. route 의 같은 origin 분기를 늘 참으로 바꾸자 외부 origin 2건이 두 헤더를 받아 red 였다. 그래서 `route.continue({ headers })` 가 `extraHTTPHeaders` 로 붙은 헤더를 실제로 뺀다. 탐침은 `git add` 뒤 `git rm -f` 로 지웠다. 미결 사안 표의 외부 origin 헤더 관측은 이것으로 닫는다. 결과 아이디 6건 관측(실제 dev 서버 실행)은 미확인으로 남는다.

리뷰 반영(메인, 리뷰 1회차 뒤):
- Worker 번들: `d1.ts` 가 `smoke-marker-store.ts` 를 값으로 가져와 `worker.ts` 번들에 그 파일의 동적 import(`lib/db/index.ts`·`file.ts`)가 따라 들어온다. `apps/web` 에서 `opennextjs-cloudflare build` 뒤 `wrangler deploy --dry-run --outdir .wrangler/dry-run-task1` 이 번들을 마치고 `--dry-run: exiting now.` 로 끝났다(배포 없음). `nodejs_compat` 이 켜져 있다. workerd 프리뷰 연기 테스트(`cf:preview` + `smoke.mjs`)는 돌리지 않았다.
- `finishSmokeRun`: 토큰이 있는데 모은 결과 아이디가 0개면 `skipped`·0 대신 요청 없이 `failed`·1 이다. 결과 주소 꼴이 바뀌어 아이디를 하나도 못 모으면 표지 누락을 놓친 채 초록으로 끝나기 때문이다. ADR 2.2 는 이 경우를 정하지 않았다(`skipped` 는 토큰 없는 로컬 대상만 말한다). 확인 요청에 `redirect: "manual"` 을 둬 리다이렉트로 토큰 헤더가 다른 주소에 실려 나가지 않게 했다. 3xx 는 200 이 아니라 `failed` 다.
- `handleSmokeMarkerCheck`: 저장소가 던지면 값 없이 `smoke_marker_check_failed` 한 줄을 남긴다(ADR 2.7 실패 관측).
- 테스트: scripts/smoke-lib.test.mjs ← V2 — 기존 케이스 1개 기대값을 `failed`·1 로 바꾸고 「확인 요청은 리다이렉트를 따르지 않고 3xx 면 failed 이다」 1개 추가. revert-to-red: 0개 분기를 끄고 `redirect` 를 빼자 두 케이스 red, 원복 뒤 green.

게이트 red 재확인(2026-11-15, 하네스가 `gate_red` 로 다시 연 뒤):
- 검증 게이트의 red 는 head `4363d7b3` 코드가 아니라 이 worktree 에 남은 빌드 산출물 때문이었다. 위 Worker 번들 확인에서 돌린 `opennextjs-cloudflare build` 가 `apps/web/.open-next/server-functions/default/` 아래에 소스 트리 사본을 만들고 그 안에 `*.test.ts` 47개가 들어 있었다. `.open-next` 는 gitignore 대상이라 `git status` 에 안 보이지만 루트 vitest 는 이 사본까지 모아 돌린다. 사본 안의 `period-actions.test.ts` 가 모듈 대체 경로가 어긋나 `revalidatePath` 의 `static generation store missing` 으로 5건 실패했다.
- 같은 head 에서 `corepack pnpm test --exclude '**/acceptance/**' --exclude '**/.open-next/**'` 는 391파일 4174건 통과였다. 실패 파일 수(438 − 391 = 47)가 사본 시험 수와 같다.
- `.open-next` 안 `*.test.*` 47개를 `git add -f` 뒤 `git rm -f` 로 지우고 게이트 래퍼를 다시 돌리자 `GATE_VERIFY_RESULT=green checks=5 sha=4363d7b3 tree=0761e4d68a0cc57b1a937f7ee02610dc7ea2baa5` 였다. 코드는 바꾸지 않았다.
- 이 저장소에서 `opennextjs-cloudflare build`·`cf:preview` 를 돌린 worktree 는 같은 거짓 red 를 낸다. 루트 `vitest.config.ts` 에 `.open-next` 제외를 두는 것은 이 task 범위(2절) 밖이라 하지 않았다.

## N. Notes

- 인수 시험이 구현에 기대는 시그니처(읽기만 했고 고치지 않는다):
  - `createPersonalResultViaRequest({ db, secret, headers, writer })`(`apps/web/test-support/smoke-marker.ts`)는 `vi.doMock("@/server/smoke-marker/smoke-marker-source")` 로 `getSmokeMarkerSecret`·`getRequestSmokeMarker` 둘을 대체한다. 판정은 실제 `resolveSmokeMarker(new Headers(...), secret)` 를 쓴다. 그래서 호출부는 `getRequestSmokeMarker` 를 이 모듈에서만 가져와야 한다(다른 경로로 `headers()` 를 읽으면 대체를 우회한다). 이름과 반환 꼴(`Promise<SmokeMarker | null>`)도 바꾸면 안 된다.
  - 같은 도움 모듈이 `@/lib/db` 를 `{ d1Binding, store, storeKind }` 로 대체한다. `d1Store(db).saveReading` 이 `countingD1` 의 `batch` 를 한 번 부르는 것이 TC-001 의 「batch 1」 이다. `smokeMarkerInsertStatement(db, …)` 의 `db` 는 `saveReading` 이 받은 같은 래퍼 db 여야 한다(`inner` 매핑으로 안쪽 문장을 알아본다).
  - `scripts/smoke-lib.mjs` 일곱 함수: `isLocalDevTarget(url): boolean`·`newSmokeRunId(now, randomHex): string`·`smokeMarkerHeaders(token | null, runId): Record`·`smokeBrowserContextOptions(token | null, runId): { extraHTTPHeaders }`·`resultIdFromUrl(url): string | null`·`guardSmokeTarget({ baseUrl, token }): { ok: true } | { ok: false, exitCode: 2, line }`·`finishSmokeRun({ baseUrl, token, runId, resultIds, stepsExitCode, fetch, log }): Promise<{ exitCode, summary, requests }>`.
  - `finishSmokeRun` 의 확인 요청은 `fetch(주소, { method: "POST", headers, body })` 꼴이다. 주소는 문자열 `<origin>/api/smoke-markers/check` 이고 `headers` 는 `new Headers(init.headers)` 로 읽히는 꼴이어야 한다(대역이 소문자 키로 읽는다). 요약은 `{ kind, runId, baseUrl: origin, resultIds: 입력 그대로, unmarkedResultIds, markerCheck }` 이고 마지막 `log` 인자가 `formatSmokeRunSummary(summary)` 와 글자까지 같다.
  - 종료 코드 규칙: `stepsExitCode === 1` 이거나 `markerCheck === "failed"` 이거나 `unmarkedResultIds` 가 비지 않으면 1 이고 아니면 0 이다. 기존 단계가 실패해도 확인 요청과 요약은 낸다(TC-003 (라)). 토큰이 없거나 아이디가 0개면 요청 0·`skipped`·`unmarkedResultIds: null` 이다.
  - `resultIdFromUrl` 은 URL 로 풀리지 않으면 null 이다. 경로가 `^/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?/)?result/([A-Za-z0-9_-]+)/?$` 에 맞을 때만 아이디를 낸다.
  - `newSmokeRunId` 는 UTC 로 `YYYYMMDDTHHmmssZ`(`toISOString()` 에서 `-`·`:`·소수 초 제거)를 만든다. TC-003 은 `+09:00` 21시 입력이 `…T120000Z` 로 나오는지 본다.
- 표지 insert 와 결과 insert 를 한 batch 로 쓰는 코드는 이 batch 가 운영에서 트랜잭션이라는 D1 문서 사실에 기댄다. 시험 대역 `sqliteD1()` 의 `batch` 는 트랜잭션이 아니라서 `countingD1` 이 begin·commit·rollback 으로 묶는다(`test-support/smoke-marker.ts`). `env.test.ts` 가 그 성질을 고정한다.
- 환경 변수 이름은 `SMOKE_MARKER_SECRET_ENV` 상수로만 읽는다(`env[SMOKE_MARKER_SECRET_ENV]`·`process.env[SMOKE_MARKER_SECRET_ENV]`). 값은 어디에도 적지 않는다.
- 이 세션은 `impl/TASK-0a.md` 와 다른 task 파일을 읽지 않았다. 설계 사본(`context/TASK-0a.md`·`context/TASK-1.md`)과 코드로만 판단했다.
