<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: omikuji-draw
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/tasks/TASK-0d.md
  - .planning/epics/omikuji-draw/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 열다섯 인수 테스트와 env 시험, seo-geo-aeo 공개 주소 기대값 맞춤

## 판정 요약

- 만드는 것: 인수 시험 파일 일곱과 env 시험 둘, 도우미 여섯(`integration_test`·`test` 의 `acceptance/omikuji-draw/` 아래 신규 15개)과 seo-geo-aeo 시험 지원·시험 5개 수정. 사용자에게 보이는 변화는 없다. `apps/**` 는 바꾸지 않는다.
- 지금 판정할 것(무인 경로라 가장 관습적인 쪽으로 정했다):
  - V3 읽기: 실패 시험이 한국어 `/omikuji` 1건 때문에만 나야 한다는 V3 를 「그 주소의 등록표·사이트맵·대표 주소·렌더 단언」으로 넓혀 읽는다. 라우트 스텁이 `notFound()` 라 한국어판 렌더 시험(TC-seo-geo-aeo-055)도 같은 이유로 red 가 된다. 위치: tasks/TASK-0d.md V3.
  - 수정 범위: task 2절은 「등록표 종류·한국어 공개 주소를 글자로 견주는 시험 파일」 이라고만 적었다. Grep 으로 찾은 결과 `robots-llms.test.ts`(TC-018 의 링크 수 계산)와 `json-ld-quality.test.ts`(WebPage 블록 기대)가 `/omikuji` 를 모르면 TASK-1 뒤에 깨지므로 둘도 고친다(2절 근거).
  - 처리방침 기대값: 글자로 견주는 인수 시험(TC-epic-20261102-040 골든)은 시각을 2026-11-05 로 고정해 새 판(시행일 = 운영 배포일)이 닿지 않는다. 더할 기대값이 없어 고치지 않는다.
  - `PRAGMA table_info` 대신 `tableColumns(db)`(`apps/web/lib/__tests__/sqliteD1.ts`)를 쓴다. 이 D1 대역은 `select` 만 행을 돌려주는데 `tableColumns` 가 `pragma_table_info` 를 `select` 로 읽어 같은 칸 목록을 얻는다.
- 남은 위험: 페이지 기본 export 를 `vi.mock`·`vi.setSystemTime` 으로 부를 수 있는지는 구현 뒤에야 알 수 있다(미결 첫째 행). `next/font/google` 대체 경로를 이 worktree 에서 못 봤다(`apps/web/node_modules` 없음). V2 의 TC 별 첫 실패 단언 기록은 실행해야 나온다. `verify_gate_mapping.py` 는 `GATE_MAPPING=red` 를 낸다. 원인은 이 파일의 배정이 아니라 task V1 줄(`V1 [integration·widget]:`)의 꼴이다. 스크립트 정규식이 `V1` 바로 뒤에 `:` 를 요구해 V1 을 못 읽고 우리 V1 행 둘을 「task 에 없는 V」 로 센다(출력: `task 에 없는 V 번호가 있다: V1 (task: V2, V3, V4, V5)`). task 는 시점 박제라 고치지 않았고 V1 행을 뺄 수도 없어 손으로 V1~V5 가 4절에 모두 있고 게이트 값이 다섯 값뿐임을 확인했다. 나머지는 아래에 대응을 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 뽑기·결과 페이지 기본 export 를 `cookies()`·`getDrawStore`·`Date` 대체로 부를 수 있는지. `impl/TASK-0a.md` 에는 페이지 진입점 기록이 없다(Grep `omikujiPageElement`·`setSystemTime` 0건). TC 원문에 대체 진입점 문장도 없다 | TASK-1·TASK-3 구현 뒤 CIC-0002 결과 | 이 task 는 기본 export 를 `{ params: Promise.resolve(...) }` 로 부르고 오류는 `settle()` 로 감싸 assertion 으로 읽는다. 구현 뒤에 부를 수 없다고 드러나면 그 task 가 `omikujiPageElement(token, deps)` 를 더하고 시험 수정 task 로 TC-003 (6)·TC-005 (4) 를 고친다(context/TASK-0d.md 4절 1) |
| TASK-1 이 등록표에 `/omikuji` 를 넣은 뒤 seo-geo-aeo 렌더 시험(TC-049·055·051)이 뽑기 페이지를 그릴 때 `cookies()`·`getDrawStore` 가 대체된 환경에서 도는지 | TASK-1 PR 의 CIC-0002 | 이 task 는 못 본다. 그 PR 에서 깨지면 시험 수정 task 가 `request-host.ts` 대체를 보강한다 |

## 1. 가정·전제

- A1: TC-ID 는 테스트 이름 앞머리, 이름 뒤에 TC 제목을 그대로 쓴다. 저장소 셋을 도는 TC(003·005·007 (2)~(4)·013 (2)~(3))는 끝에 `(d1)`·`(file)` 을 붙인 `it` 둘이다. 저장소와 무관한 단계(007 (1)·013 (1))는 따로 `it` 하나다. 한 TC 에 `it` 여럿이어도 모두 같은 규칙으로 red 여야 한다.
- A2: 기대값은 TC 원문·테스트 계획 1절의 독립 상수(`T0`·`DAY0`·`TOKEN_A`·`GRADES`·`EXPECTED_SHARE`·`ANXIETY_TERMS` 등)와 brief 4.1·4.2 문구 표에서 가져온다. 구현 파일 본문은 열지 않는다. 구현에서 읽는 것은 export 이름·시그니처와 TASK-0a 가 채운 값(`OMIKUJI_*` 상수·`OMIKUJI_VERSES_KO`·문구 두 객체·`HYUNG_FORBIDDEN_TERMS`·`inkArtSrc`·`createMemoryDrawStore`·`remainingFor`)뿐이다.
- A3: 도우미는 시험 대상 심볼을 부르기만 하고 상수를 견주지 않는다(`plan-qa-07`). 공통 상수·문구는 `support/constants.ts` 에 글자 그대로 둔다. 파일 머리 단언은 그 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다. `kstDayDiff`(TASK-1 값)는 TC-013 머리에서 빼고 본문 `expect.soft` 로 둔다.
- A4: 새 시험 파일은 형제 파일의 모듈 대체 줄을 그대로 복사한다. node 파일은 `vi.mock("server-only", ...)`·`@/node_modules/server-only/index.js`·`@/node_modules/next/headers.js`·`@/node_modules/next/navigation.js`·`@/node_modules/next/server.js`(`connection`) 대체와 `// @vitest-environment node`, jsdom 파일은 `// @vitest-environment jsdom` 과 `// @vitest-environment-options {"url": "https://crossfate.app/"}`(형제 `task1-events.test.tsx` 와 같다)다. 결과 화면 모듈을 쓰는 파일은 `next/font/google` 대체를 더한다. 라우터·쿠키·저장소 대체는 `vi.hoisted` 홀더와 `vi.mock` 안 `await import("./support/...")` 꼴이다(`golden-body-text.test.ts` 26~35행).
- A5: 새 화면 컨테이너는 만들지 않는다(시험 task). 시험은 라우트 둘과 컴포넌트를 TASK-0a 스텁 이름 그대로 부른다.
- A6: 이 worktree 에는 `node_modules` 가 없다. 첫 batch 시작 전에 `corepack pnpm install --frozen-lockfile --prefer-offline` 을 맨 명령으로 돌린다. `apps/web/node_modules/next/font/google/index.js` 가 있는지 보고 있으면 그 경로(`@/node_modules/next/font/google/index.js`)로 대체한다. 없으면 `next/font/google` 문자열로 대체한다. 어느 쪽이 서는지는 env 시험이 확인한다.

### red-first 감싸기(스텁 위에서 TC 가 assertion 으로만 실패하게 하는 방법)

스텁이 내는 것: `handleDrawRequest` → 500 `store_failed` 응답과 `setCookie: null`, `drawOutcome` → `botong`·`verseNo 0`, `drawVisit` → `first`, `kstDayDiff` → 0, `loadResultView` → null, 컴포넌트 → null, 페이지 기본 export → `notFound()` 를 던짐. 공통 감싸기: 찾기는 배열을 돌리는 `allByKey` 만 쓰고 누르거나 읽을 대상은 `found()`(`open-to-unlock/support/assert-helpers.ts`, null 이면 assertion)를 거친다. 던질 수 있는 호출은 `settle()` 로 감싸 `expect(r.ok, 사유).toBe(true)` 로 읽는다. `setCookie` 는 `cookieValueOf()`(null 이면 빈 글)로 읽는다. 행 접근은 `rows[0]?.grade` 처럼 `?.` 로 한다.

| TC | 파일 | 머리 단언(스텁 위에서 통과) | 스텁 대응 | 예상 첫 실패(본문) |
|---|---|---|---|---|
| 001 | panel | `shakeStart`·`shakePrompt` 글자, `SHAKE_NOISE_FLOOR`·`SHAKE_TARGET`, `NEED >= 2` | 패널이 null. `requestPermission` 호출 수는 대역이 세므로 (1) 0번은 통과 | (1) `01.shake_start` 1개 |
| 002 | panel | `holdButton`·`deniedNotice`·`altHint` 글자, `HOLD_DURATION_MS >= 2` | 문맥마다 `it` 하나. `found()` 로 멈춘다 | `01.hold_button` 1개 |
| 004 | panel | `exhausted`·`lastResultLink`·`remaining(0..3)` 글자 | `remainingFor(store, null, DAY0)` 은 실제 값 3 | `01.remaining` 글 `remainingLine(3)` |
| 006 | panel | `waiting`·`failOffline`·`failServer`·`retry` 글자 | 요청 기록 `requests` 는 빈 배열 | 누를 `01.hold_button` 1개 |
| 003 | server | `DRAW_TOKEN_COOKIE`, `readDrawToken('omikuji_token=XYZ')` null, `REQUEST_KEY_PATTERN.test(rk(1))` | (6) 페이지 호출은 `settle()` | (1) 상태 200 |
| 007 | server | `OMIKUJI_GRADES`·가중치 비율·합 10000, `OMIKUJI_DRAW_COLUMNS` 차례 | `verseFor` null 이어도 던지지 않는다. `tableColumns(db)['omikuji_draws']` 는 undefined | (1) 단계 비율 |
| 013 | server | `OMIKUJI_VISITS`, `RETURN_WINDOW_DAYS` | `kstDayDiff` 두 값은 `expect.soft`. 응답 `visit` 은 undefined | (1) 표 아홉 줄 |
| 005 | route | `redraw(2)` 글자 | 시드 `S` 찾기는 몸통에 두고 못 찾으면 `S=1` 로 이어 마지막에 단언 | (1) 상태 200 |
| 008 | result | `inkAlt`·`sajuCta`·`todoPrefix` 글자, `validateOmikujiVerses()` 빈 배열, 단계마다 3편, `PRICE_RE` 참, 열아홉 낱말 포함 | `renderResult` 가 `loadResultView` null 을 `expect(view).not.toBeNull()` 로 멈춰 `OmikujiResult` 에 null 을 안 넘긴다 | `loadResultView` 가 null 이 아니다 |
| 009 | result | `saveButton`·`saveDone`·`copyDone`·`imageFooter` 글자 | `buildShareImageSpec` 은 view 확인 뒤에만 부른다 | 같다 |
| 011 | events | `saveFailed` 글자, `ANALYTICS_EVENT_PARAMS.omikuji_share_view` `['grade']`·`.omikuji_share` `['grade','method']` | `ANALYTICS_EVENT_PARAMS` 새 칸이 undefined | 머리의 `ANALYTICS_EVENT_PARAMS`(V2 예외) |
| 012 | events | 같은 꼴 `omikuji_saju_cta_view`·`_click` | 같다 | 같다(V2 예외) |
| 014 | events | `ANALYTICS_EVENT_PARAM_VALUES` 이 에픽 칸 | `trackEvent` 호출은 `try/catch` 로 감싸 던진 오류를 `thrown` 에 모은다 | 같다(V2 예외) |
| 015 | prior | 없음 | 실제 결제 화면 코드로 돈다 | 통과(`baseline: green`) |
| 010 | draw-event | `FRESH_DRAW_KEY` 글자, `ANALYTICS_EVENT_PARAMS.omikuji_draw` | 둘째가 undefined | 둘째 머리(V2 예외) |

타입: 인수 경로는 tsconfig 밖이라 새 이벤트 이름은 `trackEvent as unknown as (name: string, params: Record<string, unknown>) => void` 로 불러도 컴파일 오류가 없다. 한 `it` 안에 아직 없는 이벤트 이름을 넣어 부르는 TC-014 가 이 꼴이다.

## 2. 영향 파일

`omikuji-draw` 시험 디렉터리 둘은 지금 없다(Glob 0건). 신규 경로는 task 2절과 형제 디렉터리 꼴(`integration_test/acceptance/type-intro-pages-32/`·`test/acceptance/type-intro-pages-32/`)에서 왔다. 수정 대상 5개는 모두 Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/omikuji-draw/support/constants.ts` | 신규 | 시각·날짜·토큰·단계·흉 낱말·경로·두 화면 고정 문구의 독립 상수 | read |
| `integration_test/acceptance/omikuji-draw/support/helpers.ts` | 신규 | `clockAt`·`drawReq`·`cookieValueOf`·`seedRecord`·`norm`·`pathOf`·`makeStore`(d1·file)·`settle`·쿠키·저장소 홀더 | read |
| `integration_test/acceptance/omikuji-draw/env.test.ts` | 신규 | `env:` 시험(node) | read |
| `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | 신규 | TC-003·007·013 | read |
| `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts` | 신규 | TC-005 | read |
| `test/acceptance/omikuji-draw/support/fake-server.ts` | 신규 | `fakeDrawServer`(쿠키 단지·`hold`·`offline`) | read |
| `test/acceptance/omikuji-draw/support/router.ts` | 신규 | `useRouter`·`location.assign` 대역과 기록 | read |
| `test/acceptance/omikuji-draw/support/browser-doubles.ts` | 신규 | `installMotion`·`motion`·IntersectionObserver 와 `reveal`·캔버스 | read |
| `test/acceptance/omikuji-draw/support/result-doubles.ts` | 신규 | 내려받기·클립보드·`navigator.share` 대역 | read |
| `test/acceptance/omikuji-draw/support/render.ts` | 신규 | `renderPanel`·`renderResult`·GA4 대역 놓기 | read |
| `test/acceptance/omikuji-draw/env.test.tsx` | 신규 | `env:` 시험(jsdom) | read |
| `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` | 신규 | TC-001·002·004·006 | read |
| `test/acceptance/omikuji-draw/task2-result.test.tsx` | 신규 | TC-008·009 | read |
| `test/acceptance/omikuji-draw/task2-events.test.tsx` | 신규 | TC-011·012·014 | read |
| `test/acceptance/omikuji-draw/task2-prior-events.test.tsx` | 신규 | TC-015(`baseline: green`). 꼴은 `type-intro-pages-32/task1-prior-events.test.tsx` | read |
| `test/acceptance/omikuji-draw/task3-draw-event.test.tsx` | 신규 | TC-010 | read |
| `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts` | 수정 | `OMIKUJI_URL_KO`·`omikujiCount` 를 더하고 `expectedCount`·`expectedPublicUrls` 에 한국어 1건(유형 바로 뒤, 약관 앞) | qmd, read |
| `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` | 수정 | `SEGMENT_PAGES` 에 `omikuji: { dir: "omikuji" }` | qmd, read |
| `integration_test/acceptance/seo-geo-aeo/env.test.ts` | 수정 | 81~85행 한국어 47 → 48(이름도 고침), 97행 `expectedCount("ko")` 식에 `omikujiCount`, `pageCall` 뽑기 주소 시험 하나 추가 | read |
| `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts` | 수정 | TC-018 198~199행. 뽑기 주소는 llms.txt 에 없으므로 기대 목록에서 `OMIKUJI_URL_KO` 를 빼고 링크 수 식에서 `omikujiCount` 를 뺀다 | read |
| `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` | 수정 | `expectedTypeCounts` 225행에 `rest === "/omikuji"` 를 더해 WebPage 1(ADR 6절 `webPageJsonLd`) | read |

**손대지 말 것**: `apps/**`·`packages/**`·`.github/**`·`ultra.config.json`·다른 task 문서/seo-geo-aeo 영어 기대값(`expectedPublicUrls(["en"])` 결과·46)·robots `Disallow` 여섯 목록·`test/acceptance/seo-geo-aeo/**`(본문 골든은 유형·체계·비교만 렌더하고 `expectedPublicUrls` 를 부르지 않는다)/앞 에픽 GA4 시험·홈 시험·`__golden__` 파일·`prior-acceptance-inventory.json`(골든 경로는 `english-smoke-targets` 하나뿐이라 영향 없음)/TC-016·017 코드.

## 3. Commit 로드맵

공통 확인 명령: `corepack pnpm test <그 batch 파일> --reporter=json --outputFile.json=/tmp/omikuji-0d/b<N>.json` 뒤 `node /tmp/omikuji-0d/count-report.mjs /tmp/omikuji-0d/b<N>.json`. `count-report.mjs` 는 batch 1 에서 `mkdir -p /tmp/omikuji-0d` 뒤 그 아래 만드는 저장소 밖 파일이다(커밋하지 않는다). 파일·TC 별로 passed/failed/skipped/todo 를 세고 실패마다 `failureMessages[0]` 첫 줄과 `AssertionError` 여부를 찍으며 수집 오류(`assertionResults` 가 빈 실패 파일)와 TC-ID 집합을 낸다. 한 batch 는 1 책임·파일 5개 이하·200줄 안팎이고 TC 파일이 길어지면 같은 파일에 batch 를 나눠 더한다. 시험 이름은 `it.skip`·`it.todo`·`it.fails` 를 쓰지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 노드 도우미와 env 시험 | `integration_test/acceptance/omikuji-draw/support/constants.ts` `integration_test/acceptance/omikuji-draw/support/helpers.ts` `integration_test/acceptance/omikuji-draw/env.test.ts` | `env:` 전부 통과·건너뜀 0. 항목: 두 루트 경로가 CIC-0001 제외 패턴(`/acceptance/`)에 걸리고 `.github/workflows/ci.yml` 에 `test/acceptance integration_test/acceptance` 명령이 있다/`server-only` 대체 뒤 `@/server/omikuji/result-view` 를 부르고 `inkArtSrc("daeun")` 이 `/omikuji/ink/daeun.webp`/`sqliteD1()` 으로 `select 1` 한 줄 읽힘/`seedRecord`·`makeStore("file")` 가 임시 디렉터리를 만들고 지움 |
| 2 | 가짜 서버와 이동 대역 | `test/acceptance/omikuji-draw/support/fake-server.ts` `test/acceptance/omikuji-draw/support/router.ts` | 이 batch 만으로는 돌릴 시험이 없다. 두 파일은 batch 3 의 `env.test.tsx` 가 import 해 확인한다. 거기서 import 오류가 나면 이 batch 를 고친다 |
| 3 | 센서·관찰자·캔버스 대역과 jsdom env | `test/acceptance/omikuji-draw/support/browser-doubles.ts` `test/acceptance/omikuji-draw/env.test.tsx` | `env:` 전부 통과. 항목: `renderWithConsent`·`installGtagProbe`·`resetAnalyticsForTest`·`checkoutFlowScreenElement` import/`next/font/google`·`next/navigation`·`next/headers` 대체/`installMotion` 네 문맥 놓고 걷기(`none` 은 `DeviceMotionEvent` 없음)/IntersectionObserver 대역이 `reveal` 로 콜백/캔버스 대역이 `fillText`·`drawImage` 기록 |
| 4 | 렌더 도우미와 TC-015 | `test/acceptance/omikuji-draw/support/render.ts` `test/acceptance/omikuji-draw/task2-prior-events.test.tsx` | TC-015 통과(baseline). 나머지 안 돈다 |
| 5 | 뽑기 패널 TC-001·002 | `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` | 001 `it` 1·002 `it` 3(문맥별) 모두 `AssertionError` 로 실패, 수집 오류 0 |
| 6 | 뽑기 패널 TC-004·006 | `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` | 004·006 `it` 각각 `AssertionError` 로 실패. 앞 batch 의 결과 그대로 |
| 7 | 서버 TC-003 | `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | 003 `it` 둘(d1·file) `AssertionError` 로 실패 |
| 8 | 서버 TC-007·013 | `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | 007 `it` 셋·013 `it` 셋 모두 `AssertionError` 로 실패 |
| 9 | 결과 화면 TC-008 | `test/acceptance/omikuji-draw/task2-result.test.tsx` | 008 `AssertionError` 로 실패 |
| 10 | 저장·공유 대역 | `test/acceptance/omikuji-draw/support/result-doubles.ts` `test/acceptance/omikuji-draw/env.test.tsx` | env.test.tsx 에 내려받기·클립보드·`navigator.share` 대역 항목을 더하고 `env:` 전부 통과 |
| 11 | 결과 화면 TC-009 | `test/acceptance/omikuji-draw/task2-result.test.tsx` | 009 `AssertionError` 로 실패 |
| 12 | 이벤트 TC-011·012·014 | `test/acceptance/omikuji-draw/task2-events.test.tsx` | 셋 모두 `AssertionError` 로 실패(머리 `ANALYTICS_EVENT_PARAMS` 도 assertion) |
| 13 | 결과 라우트 TC-005 | `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts` | 005 `it` 둘(d1·file) `AssertionError` 로 실패 |
| 14 | 뽑기 이벤트 TC-010 | `test/acceptance/omikuji-draw/task3-draw-event.test.tsx` | 010 `AssertionError` 로 실패. 이어서 두 루트 전체를 JSON 으로 돌려 V1·V2·V4 를 센다 |
| 15 | seo-geo-aeo 기대값 | `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts` `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` `integration_test/acceptance/seo-geo-aeo/env.test.ts` `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts` `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` | 수정 전 seo-geo-aeo 두 경로를 JSON 으로 한 번 돌려 기준선을 남기고 수정 뒤 다시 돌려 V3 를 센다. `env.test.ts` 는 통과. 마무리로 `gate_verify.sh` 를 돈다 |

batch 5~14 는 시험을 새로 쓰므로 판정 종류(경계값·판정 순서·null 빈값·화면 동작) 시험 파일이 포함 파일에 있다. 인수 시험은 게이트 밖이라 batch 마다 위 JSON 확인이 그 batch 의 검증이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 14 | integration | `corepack pnpm test integration_test/acceptance/omikuji-draw --reporter=json --outputFile.json=/tmp/omikuji-0d/v1-node.json` 을 `count-report.mjs` 로 센다. TC-003·005·007·013 의 모든 `it` 가 `AssertionError`, `env:` 통과 1 이상·실패 0·건너뜀 0 | `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 에서 TC-omikuji-draw-001~014 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-omikuji-draw-015 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다. |
| V1 | 14 | widget | 같은 방식으로 `test/acceptance/omikuji-draw`. TC-001·002·004·006·008~012·014·010 `AssertionError`, TC-015 통과, `env:` 통과. 두 루트 합쳐 수집 오류 0·skip 0·todo 0 | 위와 같음 |
| V2 | 14 | integration | 실패 TC 별 `failureMessages[0]` 첫 줄을 모아 TC-003·005·007·013 이 같은 한 줄로 몰리지 않는지 보고 머리 단언 통과(1절 표) 확인 | 실패한 TC 열넷이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(TASK-0a 가 채운 고정 문구·상수·경로·토큰 상수·문구 풀 성질)은 통과하고 본문 단언에서 실패한다. 단 TC-010·011·012·014 의 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 머리 단언은 그 TC 를 가진 task(TASK-2·TASK-3, TASK-3 은 TASK-2 에 기댄다)가 채우는 값이라 그 단언에서 실패해도 된다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다. |
| V2 | 14 | widget | 같다. jsdom TC 열 개의 첫 실패 줄을 표로 모아 PR 본문에 옮긴다. 008·009 는 `loadResultView` null 단언이 같은 줄이다(스텁 null 이 첫 본문 단언) | 위와 같음 |
| V3 | 15 | integration | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo --reporter=json --outputFile.json=/tmp/omikuji-0d/v3.json`. 예상 실패는 TC-seo-geo-aeo-001(등록표 수 47 대 48)·005(`/omikuji` 메타·등록표)·049(사이트맵 크기)·055(`/omikuji` 렌더 404). 모두 `/omikuji` 한 건이 이유여야 하고 골든·영어·robots·llms.txt 시험은 통과다. 실제 집합은 실행으로 확정한다 | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패 시험이 모두 「한국어 `/omikuji` 1건이 등록표·사이트맵·대표 주소에 없다」 는 단언에서만 난다. 본문 골든·영어 기대값·robots·llms.txt 단언의 실패는 0개다. PR 본문에 실패 시험 이름과 첫 실패 단언을 한 줄씩 적는다. |
| V3 | 15 | widget | 위 명령의 `test/acceptance/seo-geo-aeo` 쪽 시험이 기준선과 같이 통과(수정 파일 없음) | 위와 같음 |
| V4 | 15 | static | Grep 도구로 정규식 `TC-omikuji-draw-[0-9]{3}` 를 `-o` 로 두 경로에 돌려 집합을 만들고 frontmatter `authors` 열다섯과 견주며 016·017 은 0건이다. `git diff --stat origin/epic/omikuji-draw -- apps` 출력이 빈 것을 본다 | `rg -o --no-filename "TC-omikuji-draw-[0-9]{3}" test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw \| sort -u` 의 집합이 frontmatter `authors` 열다섯과 같고 016·017 은 0건이다. `git diff --stat epic/omikuji-draw -- apps` 출력이 비어 있다. |
| V5 | 15 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` 한 번. 새 시험 파일이 모두 인수 경로라 게이트가 돌리지 않으므로 green 은 기존 단위 시험·타입·린트·빌드가 그대로임을 뜻한다 | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |

## 5. 리스크·트레이드오프

- 리스크 1(공용 도우미 fan-in): `expectedPublicUrls`·`expectedCount` 를 고치면 부르는 시험이 일곱 파일이다(`canonical-alternates`·`robots-llms`·`locale-paths`·`private-release`·`sitemap`·`english-smoke-targets`·`env`, Grep 으로 셈). 5를 넘지만 시그니처와 기본 인자는 그대로이고 한국어 결과만 1건 늘며 영어 결과는 같다. 호출 시험별 영향(예상, batch 15 실행이 확정): sitemap TC-001·049 red / canonical-alternates TC-005 red / locale-paths TC-055 red(`/omikuji` 렌더 404)·054·056 통과 / robots-llms TC-004 통과·TC-018 은 위 수정으로 통과 / private-release·english-smoke-targets 통과 / env 수정 뒤 통과. graphify skip 사유: worktree 에서 graphify MCP 를 쓰지 못한다(위임 지시). Grep 으로 대신 셌다.
- 리스크 2(V3 경계): 예상 red 에 TC-055 가 든 것은 판정 요약의 읽기 때문이다. 기준선(수정 전)에서 통과하던 시험만 비교 대상으로 하고 기준선에서 이미 실패하던 시험(`open-to-unlock` 두 건처럼 base 부터 red 인 것)은 세지 않는다.
- 리스크 3(TASK-1 뒤 깨짐): robots-llms 수정이 없으면 TASK-1 이 llms.txt 에서 뽑기를 빼는 순간 TC-018 이 링크 수 불일치로 깨진다. json-ld-quality 수정이 없으면 TC-051 이 WebPage 블록 1건을 못 기대해 깨진다. 이 둘이 이 task 가 seo-geo-aeo 파일 다섯을 고치는 이유다.
- 리스크 4(처리방침 골든): `golden-changed.test.tsx` TC-040 이 처리방침 본문을 골든과 글자로 견준다. TASK-1 이 새 판 시행일을 운영 배포일로 두면 시각 2026-11-05 고정과 부딪히지 않는다. 시행일을 과거로 두거나 `KR.ko.json` 을 바로 고치면 깨지므로 TASK-1 PR 이 이 시험을 확인한다.
- 리스크 5(시험 길이·시간): TC-007 은 순수 함수를 10만 번 부른다. `vi.setConfig({ testTimeout: 60_000 })` 를 렌더가 많은 파일 머리에 둔다(AGENTS.md 검증 절 관례). 파일 저장소 시험은 `exclusive` 부딪힘을 피하려 `fs.mkdtemp` 임시 디렉터리를 `afterEach` 에서 지운다.
- 리스크 6(가짜 통과): TC-014·010 은 대역이 늘 0건을 내도 부정 단언이 통과한다. 원문대로 granted 문맥에서 맞는 값을 한 번 불러 1건이 잡히는지 먼저 본다.
- 대응: 첫 batch 부터 JSON 확인을 batch 마다 남기고 6절에 TC 별 첫 실패 줄을 쓴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit)`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | batch 검증 행 충족 · integration `integration_test/acceptance/omikuji-draw/env.test.ts` 29건 통과·건너뜀 0 | skip(시험 파일만 새로 씀. worktree 에서 graphify MCP 를 못 씀) | 해당 없음(환경 시험) | 테스트: `integration_test/acceptance/omikuji-draw/env.test.ts` ← env 29건(`env:` 앞머리)<br>테스트 이름: 제목 29개 대조, 걸린 것 없음<br>케이스 판단: 환경 확인 29개 = 케이스 29개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | batch 3 의 env 시험이 import 해 확인 | skip(위와 같음) | 해당 없음 | 테스트: 도우미 `test/acceptance/omikuji-draw/support/fake-server.ts`·`support/router.ts` ← `test/acceptance/omikuji-draw/env.test.tsx` 의 가짜 서버 6건·이동 2건<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 도우미 동작마다 1건<br>주석 문체: 0건 |
| 3 | batch 검증 행 충족 · widget `test/acceptance/omikuji-draw/env.test.tsx` 통과 | skip | 해당 없음 | 테스트: `test/acceptance/omikuji-draw/env.test.tsx` ← 센서 문맥 7건·관찰자 3건·캔버스 4건·모듈 대체 4건·앞 에픽 도우미 2건<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 대역 동작마다 1건<br>주석 문체: 연결어미 뒤 쉼표 1건을 고침 |
| 4 | V1 충족(TC-015 통과) · widget `test/acceptance/omikuji-draw/task2-prior-events.test.tsx` | skip | 해당 없음(`baseline: green`) | 테스트: `test/acceptance/omikuji-draw/task2-prior-events.test.tsx` ← TC-omikuji-draw-015 1건 통과. env.test.tsx 렌더·시간·GA4 도우미 6건<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>주석 문체: 0건 |
| 5 | V1·V2 충족 · widget `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` | skip | 해당 없음(구현이 스텁이라 되돌릴 대상이 없다. red 자체가 판별자다) | 테스트: `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` ← TC-001 1건·TC-002 3건(문맥별) 모두 `AssertionError`<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 화면 동작 4건<br>주석 문체: 0건 |
| 6 | V1·V2 충족 · widget 같은 파일 | skip | 해당 없음 | 테스트: `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` ← TC-004 1건·TC-006 3건(응답 대기·연결 끊김·서버 실패) 모두 `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 화면 동작 4건<br>주석 문체: 0건 |
| 7 | V1·V2 충족 · integration `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | skip | 해당 없음 | 테스트: `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` ← TC-003 2건(d1·file) `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 경계값·판정 순서 2건<br>주석 문체: 0건 |
| 8 | V1·V2 충족 · integration 같은 파일 | skip | 해당 없음 | 테스트: `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` ← TC-007 3건·TC-013 3건(순수 함수·d1·file) `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 경계값·판정 순서 6건<br>주석 문체: 0건 |
| 9 | V1·V2 충족 · widget `test/acceptance/omikuji-draw/task2-result.test.tsx` | skip | 해당 없음 | 테스트: `test/acceptance/omikuji-draw/task2-result.test.tsx` ← TC-008 8건(단계 일곱과 본편 길 누름) `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 단계마다 1건과 이동 1건<br>주석 문체: 0건 |
| 10 | batch 검증 행 충족 · widget `test/acceptance/omikuji-draw/env.test.tsx` | skip | 해당 없음 | 테스트: 도우미 `test/acceptance/omikuji-draw/support/result-doubles.ts` ← `test/acceptance/omikuji-draw/env.test.tsx` 내려받기·클립보드·공유 7건<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 대역 동작마다 1건<br>주석 문체: 0건 |
| 11 | V1·V2 충족 · widget `test/acceptance/omikuji-draw/task2-result.test.tsx` | skip | 해당 없음 | 테스트: `test/acceptance/omikuji-draw/task2-result.test.tsx` ← TC-009 5건 `AssertionError`. (1) 은 이미지 명세 단언에서, (2)~(5) 는 결과 보기 null 단언에서 멈춘다<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 단계마다 1건<br>주석 문체: 0건 |
| 12 | V1 충족, V2 는 예외 범위(머리 `ANALYTICS_EVENT_PARAMS` 단언에서 실패) · widget `test/acceptance/omikuji-draw/task2-events.test.tsx` | skip | 해당 없음 | 테스트: `test/acceptance/omikuji-draw/task2-events.test.tsx` ← TC-011 6건·TC-012 2건·TC-014 1건 `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 단계 묶음마다 1건. 부정 단언 앞에 1건이 잡히는 대조를 둠<br>주석 문체: 0건 |
| 13 | V1·V2 충족 · integration `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts` | skip | 해당 없음 | 테스트: `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts` ← TC-005 2건(d1·file) `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 판정 순서·null 빈값 2건<br>주석 문체: 0건 |
| 14 | V1 충족, V2 는 예외 범위 · widget `test/acceptance/omikuji-draw/task3-draw-event.test.tsx`. 두 루트 전체 실행으로 V1·V2·V4 를 셈(아래 실행 기록) | skip | 해당 없음 | 테스트: `test/acceptance/omikuji-draw/task3-draw-event.test.tsx` ← TC-010 3건(동의·거부·첫 방문) `AssertionError`<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 동의 문맥마다 1건<br>주석 문체: 0건 |
| 15 | V3·V5 충족 · integration `integration_test/acceptance/seo-geo-aeo` 와 게이트 래퍼 | skip(호출 시험 일곱은 Grep 으로 셈) | 해당 없음 | 테스트: `integration_test/acceptance/seo-geo-aeo/env.test.ts` ← 한국어 48건·뽑기 주소 1건·`pageCall` 뽑기 주소(새 시험 2건 통과). `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts` ← TC-018 기대 목록·링크 수에서 뽑기 몫을 뺌(기대값 고침, 통과 그대로). `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` ← TC-051 의 `/omikuji` WebPage 1건(기대값 고침, 통과 그대로)<br>테스트 이름: 대조, 걸린 것 없음<br>케이스 판단: 기대값 1건마다 1건<br>주석 문체: 0건 |

### 실행 기록 (2026-11-17, 커밋 d5f823f1 기준)

- V1: `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw --reporter=json --outputFile.json=/tmp/omikuji-0d/v1-all.json`. 전체 112건, 통과 69건, 실패 43건, 건너뜀 0, todo 0. 실패 43건은 모두 TC-001~014 이고 `failureMessages[0]` 이 `AssertionError` 로 시작한다. 통과 69건은 `env:` 68건(node 29·jsdom 39)과 TC-015 1건이다. 43 + 69 = 112 라 수집 오류로 빠진 시험은 없다.
- V2: TC 별 첫 실패 단언(같은 TC 의 `it` 가 여럿이면 첫 줄).
  - 001 `(1) 01.shake_start 개수: expected [] to have a length of 1`
  - 002 `렌더 직후 01.hold_button 개수: expected [] to have a length of 1`
  - 003 `(1) rk(1) 상태: expected 500 to be 200`
  - 004 `(1) 토큰이 없을 때 01.remaining 글: expected '' to be '오늘 남은 뽑기 3번'`
  - 005 `(1) 상태: expected 500 to be 200`
  - 006 `(가) 누를 01.hold_button: expected null not to be null`
  - 007 `단계 daeun 비율과 확률표의 차이: expected 0.1 to be less than or equal to 0.005`
  - 008 `loadResultView(2026-12-01, 1) 결과: expected null not to be null`
  - 009 `명세 gradeName: expected '' to be '중운'`
  - 010 `머리: ANALYTICS_EVENT_PARAMS.omikuji_draw: expected undefined to deeply equal [ Array(4) ]`(V2 예외)
  - 011 `머리: ANALYTICS_EVENT_PARAMS.omikuji_share_view: expected undefined to deeply equal [ 'grade' ]`(V2 예외)
  - 012 `머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view: expected undefined to deeply equal [ 'grade' ]`(V2 예외)
  - 013 `drawVisit 표 아홉 줄: expected [ 'first', 'first', 'first', … ] to deeply equal [ 'first', 'repeat', 'return', … ]`
  - 014 `머리: omikuji_draw 의 grade 허용 값: expected undefined to deeply equal [ 'botong', 'daehyung', 'daeun', … ]`(V2 예외)
- V3: `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo --reporter=json --outputFile.json=/tmp/omikuji-0d/v3.json`. 수정 전 기준선은 119건 모두 통과였다. 수정 뒤 121건(새 `env:` 2건), 통과 117건, 실패 4건이다.
  - TC-seo-geo-aeo-001 `countPublicPages(ko, ENV_OPS) 와 expectedCount(ko): expected 58 to be 59`
  - TC-seo-geo-aeo-005 `대표 주소가 어긋난 3건`(셋 모두 `/omikuji`)
  - TC-seo-geo-aeo-049 `사이트맵 주소 수와 기대 집합 크기: expected 115 to be 116`
  - TC-seo-geo-aeo-055 `한국어판 렌더 실패 1건: [ '/omikuji: not_found' ]`
- V4: 두 루트의 TC-ID 는 001~015 열다섯이고 016·017 은 0건이다(Grep). `git diff --stat origin/epic/omikuji-draw -- apps packages .github ultra.config.json` 출력이 비어 있다.
- V5: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/omikuji-draw` → `GATE_VERIFY_RESULT=green checks=5 sha=d5f823f1`.

### 계획과 다르게 간 곳

- d1 저장소의 DB: 테스트 계획은 `createD1DrawStore(sqliteD1())` 인데 `createRecordingD1().db`(`open-to-unlock` 지원 모듈, `sqliteD1` 위에서 번호 자리표시 `?1` 을 풀어 준다)를 쓴다. 로컬 Node 가 22.19.0 이라 `sqliteD1()` 날것이 `?1` 을 묶지 못한다(`.nvmrc` 는 22.23.4). 이관은 그대로 모두 적용된다.
- 누르기: TC 원문은 `@testing-library/user-event` 인데 이 저장소 lockfile 에 없다. `fireEvent` 와 앞 에픽의 `pressTab`(`test/acceptance/epic-20261102/support/keyboard.ts`)으로 옮겼다.
- TC-007·TC-008 의 「여섯 칸」: `OmikujiVerse` 의 글 칸은 `chojang`·`jungjang`·`jongjang`·`reading`·`todo` 다섯이라 다섯 칸을 본다.
- TC-009 (1): `buildShareImageSpec` 에 `loadResultView` 결과 대신 시험이 만든 같은 모양의 보기를 넘긴다. 008 과 첫 실패 단언이 겹치지 않게 하려는 것이고 단계 순서는 원문 그대로다.
- TC-009 시드: `seedStore` 가 회차를 1부터 잇게 단언해서 2회차 기록 앞에 1회차 `botong` 기록을 하나 둔다.
- TC-013 (1): `kstDayDiff` 두 값은 TASK-1 이 채우는 값이라 머리가 아니라 본문 단언으로 뒀다.
- TC-014: 원문은 「다섯 호출」 인데 나열한 값이 여섯이라 여섯 호출을 본다. 부정 단언이 거짓으로 통과하지 않게 맞는 호출 셋을 먼저 부른다.
- TC-010: `renderResult` 도우미가 렌더 앞에서 `sessionStorage` 를 비워 패널이 적어 둔 새 뽑기 표시가 지워진다. 그래서 이 파일은 로컬 렌더 함수를 쓴다.
- TC-005 (5): 날짜 꼴이 틀린 경우와 회차 4 는 원문에 쿠키가 없어 `TOKEN_A` 로 뒀다.
- 스텁 위에서 가동해 보지 못한 곳: 008 본문 전체, 009 (2)~(5), 010 첫 시험의 패널 뒤 단계, 011·012 의 `reveal`·누르기 뒤 단계. `expect` 를 잠깐 `expect.soft` 로 바꿔 돌렸을 때 `TypeError`·`ReferenceError` 는 0건이었지만 화면이 있어야 도는 줄은 구현 뒤에 처음 돈다.

## N. Notes

### 근거 경로(task 2절이 시킨 있음·없음)

| 항목 | 있음·없음 | 근거 |
|---|---|---|
| 한국어 공개 주소 기대 목록·수를 만드는 곳 | 있음. `expectedPublicUrls`(29행)·`expectedCount`(22행, `hubCount` 합)·`TYPE_HUB_URL_KO`(14행) | `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts` |
| `pageCall` 표 | 있음. `SEGMENT_PAGES`(36~47행)에 `birth`·`type`·`system`·`compare`·`legal`·`guides`·`result`·`match`·`invite`·`deleted` | `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` |
| 공개 주소 수를 글자로 견주는 시험 | 있음 둘. 47·46 과 `expectedCount("ko")` 식(81~99행)/TC-018 링크 수 식(199행)·기대 목록(198행) | `seo-geo-aeo/env.test.ts`·`seo-geo-aeo/robots-llms.test.ts` |
| 등록표 종류별 기대 블록을 경로 정규식으로 견주는 시험 | 있음. `expectedTypeCounts` 225행 | `seo-geo-aeo/json-ld-quality.test.ts` |
| 등록표 종류 이름을 견주는 시험 | `kind === "guide" \|\| "guide_index"`(private-release 162행)·`kind === "home"`·`"type"`(json-ld-pages 187·218행)뿐이라 `omikuji` 를 더해도 영향 없음 | `seo-geo-aeo/private-release.test.ts`·`seo-geo-aeo/json-ld-pages.test.ts` |
| `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 키 집합을 고정한 인수 시험 단언 | 없음. `Object.keys/entries/values(ANALYTICS…)` 형 Grep 0건(`test`·`integration_test` 모두). 있는 단언은 이벤트 이름 하나로 읽는 `ANALYTICS_EVENT_PARAMS[name]`·`.type_page_view` 꼴이라 다섯 이벤트가 늘어도 그대로다 | `test/acceptance/epic-20261102/ga4-privacy.test.tsx` 224행·`epic-20261104/task6-events.test.tsx` 278~281행·`type-intro-pages-32/task1-events.test.tsx` 167·344행 |
| 처리방침 판 목록을 글자로 견주는 인수 시험 | 없음. `EDITIONS` 는 국가 목록을 동적으로 읽을 뿐이다 | `integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` 99~101행 |
| 처리방침 문단을 글자로 견주는 인수 시험 | 있음 하나. GA4 절을 뺀 본문을 골든과 견주고 시각을 2026-11-05 로 고정한다. 새 판이 닿지 않아 기대값을 더하지 않는다(리스크 4) | `test/acceptance/epic-20261102/golden-changed.test.tsx` 134~169행·`__golden__/privacy-page.ko.json` |

### 구현 메모

- 문구 상수(`support/constants.ts`)는 brief.md 4.1·4.2 표를 글자째 옮긴다. 남은 횟수 줄은 `remainingLine(n)`, 흉 낱말은 context/TASK-0d.md 1절 목록 열둘·일곱과 `PRICE_RE` 다. 대운 첫 글 풀이 셋째 문장은 TASK-0a 가 「좋은 일은」으로 바꿨다(impl/TASK-0a.md). 이 task 는 문구 풀 글자를 견주지 않고 `OMIKUJI_VERSES_KO` 를 읽어 화면과 대조한다.
- TC-013 은 `d(k)` 를 `DAY0` 에서 k 일 뒤로 따로 계산하고 `t(k, h)` 는 KST 날짜 h 시를 UTC `Z` 로 바꾼다. TC-003 (5) 의 동시 요청은 `Promise.all` 이고 파일 저장소에서도 같은 단언이다.
- TC-009 의 캔버스 대역은 `document.createElement("canvas")` 만 가로채고 `toBlob` 이 `null` 을 내는 변형을 TC-011 (6) 이 쓴다. 대역은 `afterEach` 에서 원래 프로토타입으로 되돌린다.
- TC-001·002: 표본은 `act` 안에서 `window.dispatchEvent(motion(...))` 로 보낸다. `AMP`·`NEED` 는 context/TASK-0d.md 1절 식(`NEED = Math.ceil(SHAKE_TARGET / 10.4321)`)을 테스트가 따로 계산한다. 「누름 직후 권한 호출 수」 는 `fireEvent.click` 이 돌아온 바로 다음 줄에서 읽는다(어떤 `await` 도 앞에 두지 않는다). 누르고 있기는 `fireEvent.pointerDown`·`pointerUp` 과 `fireEvent.keyDown`·`keyUp`(`key: " "`, 반복은 `repeat: true`)을 쓰고 시간은 `vi.advanceTimersByTime` 으로 `act` 안에서 옮긴다.
- TC-006: `hold` 모드는 응답 Promise 를 홀더에 붙잡아 두고 테스트가 `release()` 로 푼다. `offline` 모드는 처리기를 부르지 않아 `requests` 만 늘고 저장소 행은 0 이다. 「자동 재전송 없음」 은 다시 시도 전 `requests.length` 가 1 인지로 본다.
- TC-003 (6)·TC-005 (4): `getDrawStore` 는 `vi.mock("@/server/omikuji/draw-store", async (importOriginal) => ({ ...(await importOriginal<object>()), getDrawStore: () => holder.store }))` 로 바꾸고 `cookies()` 대역은 홀더의 쿠키 글을 읽는다. 시스템 시각은 `vi.useFakeTimers({ toFake: ["Date"] })`·`vi.setSystemTime(new Date(T0))` 이고 `afterEach` 에서 되돌린다. 렌더는 `renderToHtml`(`open-to-unlock/support/web-modules.ts`)과 JSDOM 이다. 이동 오류 판정은 `requireFromWeb("next/dist/client/components/redirect-error")` 의 `isRedirectError` 와 목적지 `pathOf` 다.
- TC-010: 결과 화면 렌더는 `renderWithConsent` 나 대역 문맥 안에서 한다. (다) 는 `<React.StrictMode>` 로 감싼다. `rememberFreshDraw` 는 구현이 `sessionStorage` 에 쓰므로 TC 마다 `sessionStorage.clear()` 로 시작한다.
- 시험 이름·주석 문체: 한국어 평서, 연결어미 바로 뒤 쉼표 없음, 한자·이모지 없음.
- worker_prompt.qa.md 규칙: 쓰기 범위는 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 문서뿐이다. 이 문서 6절 외 본문은 바꾸지 않는다. `lib/**`·`apps/**` 는 바꾸지 않고 구현 본문은 오라클로 읽지 않는다. 스텁이 예외를 던지는 곳은 1절 감싸기로 처리해 `BLOCK_REASON` 은 쓰지 않는다. 막히면 `BLOCK_REASON=spec_gap` 으로 멈추고 이유를 적는다.
