# TASK-3 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3 이 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처는 `context/TASK-0a.md` 2절, 2.1(결과 화면 줄 포함)은 `context/TASK-1.md` 1절, 2.7 은 `context/TASK-2.md` 1절, 공통 시험 규칙은 `context/TASK-0d.md` 1절에 있다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0035-omikuji-server-draw.md | 3c0d9d2c97cb25129dbe43b04ae524238be5d822 |
| epics/omikuji-draw/test-plan.md | 670ae2f620d3880c2466b14d723641d766037fad |
| epics/omikuji-draw/analytics-spec.md | f0117910ab45fa839fc955e7a3608382b2751cde |

### S4a 재계획 주 (2026-11-17)

이 task 는 시간 상자로 빠졌다(`status: dropped`, WVR-omikuji-draw-01~04). S3 를 다시 연 뒤 승인본은 ADR-0035 git_blob `56227a2d8111d8aa3140676b3457b4fe9080ee66`, 테스트 계획 git_blob `86e503e4d6aaf733503803ef514e4d364d94f767` 이다. 이 task 가 따르는 2.1(결과 화면 줄)·2.8 은 바뀌지 않았다. 바뀐 것은 2.11 배포 전 7(미룬 AC 의 코드와 TC 가 green 이어야 운영에 낸다)이다. 테스트 계획 엔지니어 확인 요청 1(페이지 시험 진입점)은 열려 있다. 결과 라우트를 `cookies()`·`getDrawStore()`·`Date` 로 읽는 꼴(`tasks/TASK-3.md` 2절)을 지키면 TC-005 가 `vi.mock` 꼴로 부른다.

## 1. ADR-0035 2.8 `omikuji_draw` 원문

원본: `decisions/adr/0035-omikuji-server-draw.md` 2.8 (git_blob `3c0d9d2c97cb25129dbe43b04ae524238be5d822`)

> - `omikuji_draw` 는 발급 응답을 받은 그 탭에서 결과 화면이 처음 그려질 때 한 번이다. 뽑기 화면이 발급 응답을 받으면 `rememberFreshDraw({ kstDay, drawIndex, input, visit })` 로 `sessionStorage` 키 `omikuji:fresh` 에 적고 결과로 간다. 결과 화면의 `OmikujiDrawTracker` 가 마운트 때 `takeFreshDraw(kstDay, drawIndex)` 로 그 값을 꺼내 지우고, 날짜·회차가 같을 때만 `trackEvent('omikuji_draw', { grade, draw_index, input, visit })` 한 번이다. 새로고침·마지막 결과 링크·`replay` 응답으로 연 결과에는 그 값이 없어 보내지 않는다(PRD N절 확인 사항). `replay: true` 응답이면 `rememberFreshDraw` 를 부르지 않는다.

## 2. 지표 이벤트 명세 EVT-omikuji-draw-01

원본: `epics/omikuji-draw/analytics-spec.md` 1절 (git_blob `f0117910ab45fa839fc955e7a3608382b2751cde`)

> ### EVT-omikuji-draw-01 서버가 발급한 뽑기의 결과 화면이 처음 그려졌다
> instruments: MET-omikuji-draw-01; event-name: omikuji_draw; trigger-path: /omikuji/result; trigger: flow; conversion: true; collects: ga4_cookie
>
> 매개변수: `grade` = 발급 단계, `draw_index` = 그날 회차, `input` = 게이지를 채운 조작, `visit` = 방문 구분(위 1절 목록).
> 세는 시점: 뽑기 화면이 발급 응답을 받아 결과 화면으로 바뀐 그 탭에서 결과가 처음 그려질 때 한 번. 새로고침·「오늘 마지막 결과 다시 보기」·같은 요청 키의 재연결로 연 결과에는 나지 않는다(ADR-0035 2.8, `sessionStorage` 새 발급 표시). 앞 단계(흔들기나 누르고 있기)가 있어야 나는 이벤트라 trigger 는 `flow` 다.

## 3. 이 task 의 TC 원문

원본: `epics/omikuji-draw/test-plan.md` 2절 (git_blob `670ae2f620d3880c2466b14d723641d766037fad`). 공통 규칙은 `context/TASK-0d.md` 1절.

> ### TC-omikuji-draw-005 새로고침과 같은 요청 키 재시도는 결과를 바꾸지 않고 횟수도 줄이지 않는다
> verifies: AC-omikuji-draw-004; oracle: integration
>
> - 전제: 1절 「저장소 셋」. 고를 시드 `S`: 1 부터 차례로 늘려 `drawOutcome(r)` 를 같은 `r = createSeededRandom(S)` 로 두 번 불렀을 때 두 결과(`grade`·`verseNo`)가 다른 첫 `S` 를 찾는다(1000 안에 없으면 실패). 문구 상수 `다시 뽑기(오늘 2번 남음)` 가 `OMIKUJI_RESULT_COPY_KO.redraw(2)` 와 같은지 먼저 본다.
> - 동작: 저장소마다 `random = createSeededRandom(S)`, `clockAt(T0)`. (1) 쿠키 `TOKEN_A` 로 `rk(1)` 을 보낸다. (2) 같은 쿠키·같은 `rk(1)` 을 한 번 더 보낸다(같은 `random` 을 이어 쓴다). (3) `clockAt(T_NEXT)` 에서 같은 쿠키·`rk(1)` 을 다시 보낸다. (4) 결과 화면 기본 export 를 `{ params: Promise.resolve({ locale: 'ko', day: DAY0, n: '1' }) }` 로 두 번 부르고(새로고침) 렌더한다. `cookies()` 대역은 `TOKEN_A`, `getDrawStore` 대역은 이 저장소, 시스템 시각 `T0`(TC-003 (6) 과 같다). 같은 페이지의 `generateMetadata` 도 부른다. (5) 쿠키 `TOKEN_B`(이 날짜·회차 기록이 없는 다른 브라우저)로, 쿠키 없이, `{ day: '2026-13-40', n: '1' }`·`{ day: DAY0, n: '4' }` 로 각각 부른다.
> - 관측 결과: (1) 200·`drawIndex: 1`·`remaining: 2`·`replay: false`. (2) 200·`kstDay: DAY0`·`drawIndex: 1`·`remaining: 2`·`replay: true` 이고 `listDrawRows()` 가 1행이며 그 행의 `grade`·`verseNo` 가 (1) 직후에 읽은 값과 같다. (3) 200·`kstDay: DAY0`·`drawIndex: 1`·`replay: true` 이고 행이 1개 그대로다. (4) 두 렌더의 `02.grade_name`·`02.sijo_chojang`·`02.sijo_jungjang`·`02.sijo_jongjang`·`02.reading`·`02.todo_line` 글과 `02.ink_art` 의 `src`·`alt` 가 서로 같고 `02.grade_name` 글이 `GRADE_NAMES[행의 grade]` 다. `02.redraw` 글이 `다시 뽑기(오늘 2번 남음)` 이고 렌더 뒤에도 행이 1개, `countDraws(TOKEN_A, DAY0)` 가 1 이다. `generateMetadata` 의 `robots` 가 `index: false` 를 담는다. 렌더 HTML 에 `TOKEN_A` 와 행의 `drawId` 가 0번 나온다. (5) 네 경우 모두 `redirect` 가 던지는 이동 오류가 나고 그 목적지의 `pathOf` 가 `DRAW_PATH` 다(Next `redirect` 의 오류 판정은 seo-geo-aeo 테스트 계획 1절 「페이지 렌더」 의 not-found 판정과 같은 꼴로 `isRedirectError` 와 그 목적지로 본다).
>
> ### TC-omikuji-draw-010 동의한 브라우저에서 새로 발급된 뽑기의 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나간다
> verifies: AC-omikuji-draw-008; oracle: widget; observes: EVT-omikuji-draw-01
>
> - 전제: 1절 「GA4 대역」, 가짜 서버(`createMemoryDrawStore()`, `clockAt(T0)`, `createSeededRandom(5)`), 이동 대역, 센서 문맥 `available-android`. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']` 인지, `FRESH_DRAW_KEY` 가 `'omikuji:fresh'` 인지 먼저 본다. 거짓 통과를 막으려고 granted 문맥에서 `trackEvent('omikuji_draw', { grade: 'botong', draw_index: '1', input: 'alt', visit: 'first' })` 를 한 번 불러 1건이 잡히는지 본 뒤 대역을 다시 놓는다.
> - 동작: (가) granted 문맥. 패널을 렌더하고 `01.shake_start` 를 눌러 흔들기로 게이지를 채운다. `replaceSpy` 가 불리면 패널을 지우고 그 경로의 날짜·회차와 단지 토큰으로 결과 화면을 렌더한다(G1 = 저장소 행의 단계). 결과 화면을 지우고 같은 결과를 다시 렌더한다(새로고침). (나) 같은 문맥에서 `remainingFor` 값으로 패널을 다시 렌더하고 누르고 있기로 채운 뒤 같은 방식으로 결과를 렌더한다(G2). (다) 셋째 뽑기를 흔들기로 받아 그 결과를 `<StrictMode>` 로 감싸 렌더한다. (라) `renderWithConsent` 의 `initialConsent` 가 거부인 문맥과 저장된 선택이 없는 첫 방문(렌더 뒤 배너에서 거부) 문맥에서 각각 (가) 를 되풀이한다.
> - 관측 결과: (가) 결과 첫 렌더 뒤 `omikuji_draw` 가 정확히 1건이고 사용자 정의 매개변수가 `{ grade: G1, draw_index: '1', input: 'shake', visit: 'first' }` 넷뿐이다. 다시 렌더한 뒤 `omikuji_draw` 는 더 늘지 않는다(누적 1건). 패널 단계에서는 `omikuji_draw` 가 0건이다. (나) 1건 더 늘고 매개변수가 `{ grade: G2, draw_index: '2', input: 'alt', visit: 'repeat' }` 다. (다) `StrictMode` 렌더에서도 1건만 는다(`draw_index: '3'`). (가)~(다) 의 모든 `omikuji_draw` 매개변수 값이 단지 토큰·저장소 행의 `drawId`·그 글의 시조 세 줄·`reading`·`todo`·`String(AMP)`·`'77.777'` 가운데 어느 것과도 같지 않고 그것들을 담지도 않는다. (라) 두 문맥 모두 GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다.

S4a 주: TC-010 (다) 의 `StrictMode` 는 마운트 효과를 두 번 돌린다. `takeFreshDraw` 가 꺼내며 지우므로 둘째 마운트에서는 값이 없어 한 번만 보낸다. 효과 안에서 꺼낸 값을 ref 에 붙잡아 두 번 보내지 않게 한다.
