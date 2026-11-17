# TASK-1 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처·2.2·2.3·2.5 는 `context/TASK-0a.md` 1·2절, 공통 시험 규칙은 `context/TASK-0d.md` 1절, 화면 문구·상태·Key 는 brief.md 4.1 에 있다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0035-omikuji-server-draw.md | 3c0d9d2c97cb25129dbe43b04ae524238be5d822 |
| epics/omikuji-draw/test-plan.md | 670ae2f620d3880c2466b14d723641d766037fad |

## 1. ADR-0035 2.1·2.4·2.6·2.8(방문 구분)·2.9 원문

원본: `decisions/adr/0035-omikuji-server-draw.md` (git_blob `3c0d9d2c97cb25129dbe43b04ae524238be5d822`)

> ### 2.1 주소와 색인(PRD 5절, UX-omikuji-draw-01·02 1절)
>
> - 뽑기 화면: 한국어 공개 경로 `/omikuji`(`omikujiPath()` = `publicPath('ko', '/omikuji')`). 새 라우트 `app/[locale]/omikuji/page.tsx` 는 `locale !== 'ko'` 면 `notFound()` 다. 화면 명세의 시안 예시 `/ko/omikuji` 는 ADR-0021·0022 규칙대로 `/omikuji` 로 읽는다.
> - 등록표: ADR-0009 `PublicPageKind` 에 `'omikuji'` 를 더하고 `listPublicPages()` 가 유형 항목(`type_index`·`type`) 바로 뒤에 `{ key: 'omikuji', kind: 'omikuji', slug: null, paths: ko → '/omikuji', lastModified: null }` 을 낸다. 한국어가 꺼진 빌드에서는 담지 않는다. 그래서 사이트맵·대표 주소(쿼리 없는 `/omikuji`)·대체 주소(`ko`·`x-default`)·robots 허용이 ADR-0009 장치에서 그대로 나온다. utm 을 단 공유 주소의 대표 주소는 utm 없는 `/omikuji` 다(PRD 5절, ADR-0034 「페이지는 utm 을 읽지 않는다」). JSON-LD 는 ADR-0009 `WebPage` 블록 하나이고 FAQ 는 없다(`faqItemsFor` null). llms.txt 는 ADR-0009 2절 종류 목록을 그대로 두어 담지 않는다.
> - 메타: `title` 은 화면 명세 3절 제목 「흔들어 뽑는 오늘의 운세」(레이아웃 뒷붙이는 그대로), `description` 은 한 줄 소개 문장이다. 검색 엔진은 서버 렌더 HTML 에서 제목·한 줄 소개·남은 횟수 줄·소원 안내·대체 조작 버튼을 읽는다. 토큰이 없는 요청(검색 로봇 포함)의 남은 횟수는 3이다.
> - 결과 화면: `/omikuji/result/<kstDay>/<drawIndex>`(`omikujiResultPath(kstDay, drawIndex)`, 라우트 `app/[locale]/omikuji/result/[day]/[n]/page.tsx`). 주소에 뽑기 ID·토큰을 담지 않는다. 날짜와 회차는 그 브라우저의 토큰 쿠키와 함께만 기록을 찾는 열쇠다. `generateMetadata` 가 `robots: { index: false }` 를 내고 등록표·사이트맵에 없다. robots.txt 의 `Disallow` 는 더하지 않는다(로봇이 `noindex` 를 읽게 두고 ADR-0009 의 Disallow 목록 시험을 바꾸지 않는다). `locale !== 'ko'` 면 `notFound()`. `day` 가 `YYYY-MM-DD` 가 아니거나 `n` 이 1~3 이 아니거나 토큰이 없거나 그 토큰·날짜·회차의 기록이 없으면(다른 브라우저, 보관 기간이 지난 기록) `redirect(omikujiPath())` 다(UX-omikuji-draw-02 empty 절).
> - 두 라우트 모두 요청 쿠키를 읽어 동적 렌더다(`dynamic = 'force-dynamic'`). GA4 `page_title` 은 기존 `pageKind` 대로 `other` 이고 `sanitizePageUrl` 은 바꾸지 않는다. 결과 주소의 날짜·회차는 식별자가 아니라 남겨도 AC-omikuji-draw-008 의 「뽑기 토큰·뽑기 ID 0개」 에 닿지 않는다.
> - 이동: 발급이 끝나면 뽑기 화면이 `router.replace(resultPath)` 로 결과 화면이 된다. 결과의 「다시 뽑기」 도 `replace` 로 뽑기 화면에 간다(UX 두 화면 5절 닫힘 경로). 소진 상태의 「오늘 마지막 결과 다시 보기」 는 `omikujiResultPath(오늘, 3)` 링크다.
> - 응답 헤더: 운영 응답에 `Permissions-Policy` 로 `accelerometer`·`gyroscope` 를 막는 값이 있으면 `/omikuji` 경로에서는 `self` 를 허용한다(TASK-0a 확인, 없으면 아무것도 더하지 않는다).
>
> ### 2.4 발급 API(REQ-omikuji-draw-001~003, AC-omikuji-draw-001·003·004·005)
>
> route handler `POST /api/omikuji/draws`(`OMIKUJI_DRAWS_ENDPOINT`). 핵심은 deps 를 받는 `handleDrawRequest` 이고 시험은 시계·난수·저장소를 deps 로 넣는다.
>
> 1. `content-type` 이 `application/json` 이 아니면 415 `unsupported_media_type`(다른 출처 폼 전송을 막는다, ADR-0017 과 같다).
> 2. 본문은 `{ requestKey }` 하나만 읽는다. `requestKey` 는 `/^[A-Za-z0-9-]{16,64}$/` 이고 틀리면 400 `invalid_input`. 다른 칸은 읽지 않고 버린다. 그래서 본문의 어떤 값도 단계·문구 번호에 닿지 않는다(AC-omikuji-draw-005). 클라이언트는 `crypto.randomUUID()` 를 보낸다.
> 3. 쿠키 `omikuji_token` 을 `readDrawToken` 으로 읽고 없거나 꼴이 틀리면 `newDrawToken()`.
> 4. `now = clock.now()`, `kstDay = kstDateKey(now)`.
> 5. `drawOutcome(random)` 이 단계와 문구 번호를 정한다(2.5). 결과가 쓰이지 않아도(앞 발급·소진) 난수를 뽑는 비용뿐이다.
> 6. `issueDraw` 가 throw 하면 500 `store_failed`(한 문장이라 반쯤 쓴 상태가 없다).
> 7. 발급(`issued`)이면 `listTokenDraws(token)` 과 그 행의 날짜·회차로 `drawVisit` 이 방문 구분 `visit` 을 낸다(2.8). 이 읽기가 throw 하면 500 `store_failed` 다(행은 이미 있어 같은 요청 키로 다시 시도하면 같은 행을 돌려준다).
> 8. 응답 본문(모두 `Cache-Control: no-store`, `Set-Cookie` 로 토큰):
>    - 200 `{ status: 'issued', kstDay, drawIndex, remaining, resultPath, replay, visit }`. `kstDay`·`drawIndex` 는 그 행의 값, `remaining` 은 `3 − countDraws(token, 오늘)`, `replay` 는 `!fresh`, `visit` 은 7의 값.
>    - 409 `{ status: 'exhausted', kstDay, remaining: 0, lastResultPath }`. `lastResultPath = omikujiResultPath(kstDay, 3)`.
>    - 오류 `{ status: 'error', code }`.
>    단계·문구는 응답에 싣지 않는다. 그래서 기다리는 동안 뽑기 화면에 단계 이름이 나올 길이 없다(AC-omikuji-draw-004).
> - 뽑기 화면 서버 렌더의 남은 횟수는 `remainingFor(token, 오늘)` = 토큰이 없으면 3, 있으면 `3 − countDraws` 이고 0 이면 처음부터 소진 상태로 그린다.
>
> ### 2.6 흔들기·누르고 있기 게이지(REQ-omikuji-draw-001·002, AC-omikuji-draw-001·002)
>
> PRD 가 S3 에 맡긴 값은 아래 상수다. 실기기 조정(iOS Safari·Android Chrome)으로 S4 에서 바꿀 수 있고 바꾸면 그 task 가 이 절 N절에 값과 기기를 적는다. 인수 시험은 상수를 import 해 쓰므로 값이 바뀌어도 기대값을 고치지 않는다.
>
> | 상수 | 첫 값 | 뜻 |
> |---|---|---|
> | `SHAKE_NOISE_FLOOR` | 3 (m/s²) | 이웃한 두 가속도 표본 차이에서 이만큼을 빼고 남은 것만 쌓는다. 걷기·손 떨림을 거른다 |
> | `SHAKE_TARGET` | 300 (m/s² 누적) | 쌓인 값이 이것에 닿으면 게이지 100. 이것이 흔들기 임계값이다 |
> | `HOLD_DURATION_MS` | 1500 | 누르고 있기로 게이지 0→100 에 드는 시간 |
> | `SENSOR_SILENCE_MS` | 3000 | 권한을 받은 뒤 이 시간 동안 값이 있는 움직임 표본이 하나도 없으면 센서를 쓸 수 없는 것으로 보고 denied 로 간다 |
>
> - 센서 판정 `motionSupport(win)`: `DeviceMotionEvent` 가 없거나 `matchMedia('(pointer: coarse)')` 가 거짓이면 `'unavailable'`(「흔들기 시작」·권한 안내를 그리지 않고 「꾹 눌러서 뽑기」 를 판 안 주 버튼으로), 아니면 `'available'`. 서버 렌더는 판정 전이라 「흔들기 시작」 을 그리지 않고 마운트 뒤 판정한다.
> - 권한: 「흔들기 시작」 의 click 처리기 첫 문장에서 `requestMotionPermission(win)` 이 `DeviceMotionEvent.requestPermission()` 을 부른다(그 앞에 `await` 가 없다). 함수가 없으면(Android) 묻지 않고 `'granted'`. `'granted'` 면 shaking, 그 밖(거부·throw)이면 denied. 화면을 연 것만으로는 부르지 않는다(AC-omikuji-draw-001).
> - 흔들기: `devicemotion` 표본마다 `shakeStep(state, sample)` 이 `acceleration`(없으면 `accelerationIncludingGravity`)의 앞 표본과의 차이 크기에서 `SHAKE_NOISE_FLOOR` 를 뺀 양수만 더해 게이지 `min(100, floor(total / SHAKE_TARGET × 100))` 을 낸다. 흔든 세기는 게이지에만 쓰고 결과에 쓰지 않는다.
> - 누르고 있기: `hold_button` 의 `pointerdown`(그리고 `pointerup`·`pointercancel`·`pointerleave` 로 끝), 포커스 상태의 `keydown` Space·Enter(`repeat` 는 무시, `keyup`·`blur` 로 끝)가 시작한다. 진행은 `holdGauge(elapsedMs)` = `min(100, floor(elapsed / HOLD_DURATION_MS × 100))` 이고 `requestAnimationFrame` 마다 실제 경과 시각으로 센다. 다 차기 전에 떼면 누르고 있기 몫이 0 으로 돌아간다. 버튼은 `button type="button"` 이고 Space 의 기본 클릭은 막는다.
> - 같은 게이지: 보이는 값은 `max(흔들기 몫, 누르고 있기 몫)` 이다. 처음 100 에 닿게 한 조작이 `input`(`'shake'`·`'alt'`)이다. 100 에 닿는 순간 `drawPageReducer` 가 `loading` 으로 가고 요청 키를 만들어 요청을 한 번 보낸 뒤 그 뒤 입력을 무시한다. 센서 값은 요청 주소·본문에 없다(2.4 의 본문은 요청 키 하나).
> - 상태(`drawPageReducer`): `phase` 는 `idle`·`shaking`·`loading`·`error`·`offline`·`exhausted`, `sensor` 는 `unknown`·`available`·`unavailable`·`denied` 다. 화면 명세 상태와의 대응: default = `idle`, shaking = `shaking`, denied = `idle` + `sensor: 'denied'`, loading = `loading`, empty = `exhausted`, error = `error`, offline = `offline`. 응답이 409 면 `exhausted`(남은 0, 마지막 결과 링크), `fetch` 가 reject 되면 `offline`, 그 밖의 2xx 밖이면 `error` 이고 남은 횟수 표시는 바꾸지 않는다. 「다시 시도」 는 같은 요청 키로 한 번 보낸다(자동 재전송 없음). 게이지를 새로 채운 뽑기는 새 요청 키다.
> - 움직임 줄이기: `prefers-reduced-motion` 이면 게이지 채움을 25 단위로 끊어 보이고 전환을 끄며 기다림 점 셋을 멈춘다(CSS). `aria-valuenow` 는 실제 값이다. 소리·진동은 없다(PRD 6절).
>
> ### 2.8 이벤트 중 방문 구분(발췌)
>
> - 방문 구분 `visit`(MET-omikuji-draw-01 을 S7 판정 기준의 세션 비율 꼴로 재려고 둔다). 서버가 그 브라우저 토큰의 발급 기록으로 정한다(`drawVisit(history, current)`, 순수 함수). 그 토큰의 첫 뽑기 날을 F(가장 이른 `kst_day`), 이번 행의 날짜·회차를 D·I 라 하면:
>   - `first`: 이 행보다 앞선(날짜, 회차) 행이 없다. 그 브라우저의 첫 뽑기다.
>   - `return`: F < D ≤ F + 7(KST 날짜 차이), I = 1, 그리고 F 와 D 사이(양 끝 제외) 날짜의 행이 없다. 첫 뽑기 날 다음 날부터 7일 안의 다른 날에 처음 다시 뽑은 것이고 토큰마다 많아야 한 번이다. 같은 날 여러 번 뽑은 것은 `return` 이 아니다(hypothesis MET-omikuji-draw-01 측정 방법).
>   - `repeat`: 그 밖(같은 날 두·세 번째, 두 번째 이후의 다시 온 날, 8일 뒤에 처음 다시 온 날).
>   이 행보다 뒤의 행은 판정에 쓰지 않아 같은 행이면 언제 다시 계산해도 같은 값이다. 보관 130일이 판정 상한 120일보다 길어 판정 기간 안의 첫 뽑기 기록은 지워지지 않는다. 값은 셋 가운데 하나라 토큰이나 날짜를 담지 않는다.
> - `omikuji_draw` 는 발급 응답을 받은 그 탭에서 결과 화면이 처음 그려질 때 한 번이다. 뽑기 화면이 발급 응답을 받으면 `rememberFreshDraw({ kstDay, drawIndex, input, visit })` 로 `sessionStorage` 키 `omikuji:fresh` 에 적고 결과로 간다. (…) `replay: true` 응답이면 `rememberFreshDraw` 를 부르지 않는다.
>
> ### 2.9 처리방침 고지(PRD N절 확인 사항, A-omikuji-draw-06)
>
> 뽑기 토큰은 기능에 꼭 필요한 쿠키라 분석 동의를 받지 않는다. 다만 브라우저마다 다른 무작위 식별자와 그 브라우저의 뽑기 기록을 130일 두므로 한국어 개인정보처리방침에 항목을 더한다. ADR-0014·0020 의 처리방침 새 판 절차(새 판 파일, 개정일, 「이전 판」 접힘)를 그대로 쓰고 영어 판은 바꾸지 않는다(뽑기는 한국어에서만 열린다). 더할 글(해요체 검사 대상):
>
> - 제목: 흔들어 뽑는 운세
> - 처리하는 것: 뽑기를 한 브라우저에 저장하는 무작위 식별자(쿠키 `omikuji_token`)와 뽑은 날짜·회차·결과·발급 시각이에요. 생년월일, 소원, 움직임 센서 값은 받지 않아요.
> - 쓰는 곳: 하루 세 번 뽑기 제한, 같은 결과 다시 보기, 이용 통계에 써요.
> - 보관: 뽑기 기록은 발급 뒤 130일이 지나면 지워요. 쿠키는 마지막으로 뽑은 날부터 130일이 지나면 사라져요.
>
> 지금 처리방침이 쿠키를 이름으로 적지 않고 「서비스에 꼭 필요한 쿠키」 처럼 묶어 적으면 그 문단에 이 항목을 같은 꼴로 넣는다(TASK-0a 가 자리를 N절에 적는다). 새 판의 시행일은 운영 배포일이다(2.11).

S4a 주: 2.8 발췌의 (…) 는 결과 화면 쪽 문장으로 `context/TASK-3.md` 1절에 있다.

## 2. 이 task 의 TC 원문

원본: `epics/omikuji-draw/test-plan.md` 2절 (git_blob `670ae2f620d3880c2466b14d723641d766037fad`). 공통 규칙은 `context/TASK-0d.md` 1절.

> ### TC-omikuji-draw-001 권한은 「흔들기 시작」 누름 안에서만 묻고 임계값에 닿을 때만 요청이 1건 나가며 센서 값은 실리지 않는다
> verifies: AC-omikuji-draw-001; oracle: widget
>
> - 전제: 1절 「센서 문맥」 `available-ios`, 가짜 서버(`createMemoryDrawStore()`, `clockAt(T0)`, `createSeededRandom(7)`), 이동 대역. 「흔들기 표본 수」 의 `AMP`·`NEED` 를 6절 상수로 계산하고 `NEED >= 2` 인지 먼저 본다. 문구 상수 `흔들기 시작`·`폰을 흔들어 게이지를 채워 주세요` 가 `OMIKUJI_DRAW_COPY_KO.shakeStart`·`.shakePrompt` 와 같은지 먼저 본다.
> - 동작: `<OmikujiDrawPanel remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} endpoint={OMIKUJI_DRAWS_ENDPOINT} />` 를 렌더하고 마운트 판정을 기다린다. (1) 아무것도 누르지 않고 `requestPermission` 호출 수를 적는다. (2) `01.shake_start` 에 `fireEvent.click` 을 보내고 그 호출이 돌아온 직후(어떤 `await` 도 하기 전) 호출 수를 적는다. 그 뒤 권한 처리를 기다린다. (3) 크기 `SHAKE_NOISE_FLOOR` 인 표본(`motion(0,0,0)` 과 `motion(SHAKE_NOISE_FLOOR,0,0)` 번갈아)을 300개 보낸다. (4) 「흔들기 표본 수」 대로 표본 `NEED` 개를 보낸다. (5) 표본 2개를 더 보낸다. 단계마다 요청 수와 `01.gauge` 의 `aria-valuenow` 를 적는다.
> - 관측 결과: (1) 호출 0번이고 `01.shake_start` 가 1개, `01.permission_note` 가 1개다. (2) 호출 1번이다. 권한 처리 뒤 `01.shake_prompt` 가 1개이고 글이 흔드는 중 안내 상수다. (3) 요청 0건, `aria-valuenow` 0 이다(바닥값 아래 흔들림은 쌓이지 않는다). (4) 요청 0건, `aria-valuenow` 가 1 이상 100 미만이다. (5) 요청이 정확히 1건이고(그 뒤 표본에도 늘지 않는다) `url` 의 `pathOf` 가 `OMIKUJI_DRAWS_ENDPOINT` 이며 쿼리가 없다. `JSON.parse(bodyText)` 의 키가 `requestKey` 하나뿐이고 `bodyText` 에 `String(AMP)`·`'10.4321'`·`'77.777'`·`acceleration`·`rotation` 이 0번 나온다. `replaceSpy` 가 1번 불리고 인자의 `pathOf` 가 `resultPathOf(DAY0, 1)` 이다.
>
> ### TC-omikuji-draw-002 센서가 있든 없든 거부되든 누르고 있기(포인터·Space)로 요청이 1건 나가고 다 차기 전에 떼면 0건이다
> verifies: AC-omikuji-draw-002; oracle: widget
>
> - 전제: 1절 「누르고 있기 시간」, 가짜 서버(`createMemoryDrawStore()`, `clockAt(T0)`), 이동 대역. 세 문맥 `available-ios`·`none`·`denied-ios`. 문구 상수 `꾹 눌러서 뽑기`·`움직임 센서를 쓸 수 없어요. 아래 버튼을 누르고 있어도 똑같이 뽑을 수 있어요.`·`흔들기 어렵다면 아래 버튼을 게이지가 찰 때까지 누르고 있어 주세요.` 가 `OMIKUJI_DRAW_COPY_KO.holdButton`·`.deniedNotice`·`.altHint` 와 같은지 먼저 본다. `HOLD_DURATION_MS >= 2` 인지 먼저 본다.
> - 동작: 문맥마다 새 저장소·새 단지로 TC-001 과 같은 패널을 새로 렌더하고 마운트 판정을 기다린다. `denied-ios` 는 `01.shake_start` 를 눌러 권한 처리를 기다린다. 그 뒤 차례로: (가) `01.hold_button` 에 `pointerdown`, `HOLD_DURATION_MS - 1` 만큼 앞당긴 뒤 `pointerup`, 다시 `HOLD_DURATION_MS` 만큼 앞당긴다. (나) `pointerdown`, `HOLD_DURATION_MS` 만큼 앞당긴다(그 뒤 `pointerup`). 요청이 풀리기를 기다린다. 그다음 같은 문맥을 새로 렌더해 (다) `userEvent.tab()` 을 `01.hold_button` 이 `document.activeElement` 가 될 때까지(많아야 20번) 누르고, Space `keydown`, `HOLD_DURATION_MS - 1` 앞당김, Space `keyup` 을 한다. (라) Space `keydown`(뒤이은 `repeat: true` keydown 3개 포함), `HOLD_DURATION_MS` 앞당김, Space `keyup`.
> - 관측 결과: 세 문맥 모두 렌더 직후 `01.hold_button` 이 1개이고 `button` 이며 접근 가능한 이름이 대체 조작 버튼 상수이고 `01.alt_hint` 가 1개다. `none` 에는 `01.shake_start`·`01.permission_note` 가 0개다. `denied-ios` 는 권한 처리 뒤 `01.denied_notice` 가 1개이고 글이 거부 안내 상수이며 `01.shake_start` 가 0개다. `available-ios`·`none` 에는 `01.denied_notice` 가 0개다. (가) 요청 0건이고 `pointerup` 뒤 `01.gauge` 의 `aria-valuenow` 가 0 이다. (나) 요청이 정확히 1건이고 본문 키가 `requestKey` 하나이며 `replaceSpy` 가 1번 불린다. (다) Tab 으로 `01.hold_button` 에 닿고 요청 0건이다. (라) 요청이 정확히 1건이다(`repeat` keydown 이 시간을 다시 세지 않는다).
>
> ### TC-omikuji-draw-003 같은 토큰은 KST 같은 날짜에 3번까지 받고 넷째는 소진이며 다음 날 0시에 다시 3번이고 토큰 없는 요청은 새 토큰으로 3에서 센다
> verifies: AC-omikuji-draw-003; oracle: integration
>
> - 전제: 1절 「저장소 셋」·「발급 요청」·「시각과 날짜」. `DRAW_TOKEN_COOKIE` 가 `'omikuji_token'` 인지, `readDrawToken('omikuji_token=' + BAD_TOKEN)` 이 null 인지 먼저 본다. 난수는 `createSeededRandom(11)`.
> - 동작: 저장소마다 (1) `clockAt(T0)` 에서 쿠키 `omikuji_token=TOKEN_A` 로 `rk(1)`~`rk(4)` 를 차례로 보낸다. (2) `clockAt(T_LAST)` 에서 같은 토큰으로 `rk(5)` 를 보낸다. (3) `clockAt(T_NEXT)` 에서 같은 토큰으로 `rk(6)`~`rk(9)` 를 보낸다. (4) `clockAt(T0)` 에서 쿠키 없이 `rk(10)`, 쿠키 `omikuji_token=BAD_TOKEN` 으로 `rk(11)` 을 보낸다. (5) 새 저장소에 `TOKEN_B` 의 `DAY0` 행 둘을 시드하고 `clockAt(T0)` 에서 같은 토큰으로 `rk(21)`·`rk(22)` 를 `Promise.all` 로 동시에 보낸다. (6) 한국어 뽑기 화면 기본 export 를 `{ params: Promise.resolve({ locale: 'ko' }) }` 로 부르고 렌더한다. `next/headers` 의 `cookies()` 는 테스트 단지를 읽는 대역, `getDrawStore` 는 (1)~(3) 을 마친 저장소를 내는 대역(`vi.mock` 의 `importOriginal` 로 그 함수만 바꾼다), 시스템 시각은 `T0` 다. 쿠키가 없을 때, `TOKEN_A` 일 때를 각각 렌더한다.
> - 관측 결과: (1) 앞 셋은 상태 200·`status: 'issued'`·`kstDay: DAY0` 이고 `drawIndex` 가 차례로 1·2·3, `remaining` 이 2·1·0, `replay` 가 false 이며 `resultPath` 의 `pathOf` 가 `resultPathOf(DAY0, drawIndex)` 다. 넷째는 상태 409·`{ status: 'exhausted', kstDay: DAY0, remaining: 0 }` 이고 `lastResultPath` 의 `pathOf` 가 `resultPathOf(DAY0, 3)` 이다. 그 뒤 `listDrawRows()` 의 `TOKEN_A` 행이 3개다. 응답마다 `setCookie` 의 값이 `TOKEN_A` 다. (2) 409 이고 행이 3개 그대로다. (3) 앞 셋이 `kstDay: DAY1`·`drawIndex` 1·2·3 으로 발급되고 넷째가 409 이며 `TOKEN_A` 의 `DAY1` 행이 3개다. (4) 두 요청 모두 200·`drawIndex: 1`·`remaining: 2` 이고 `setCookie` 값이 `TOKEN_RE` 에 맞으며 `TOKEN_A`·`BAD_TOKEN` 이 아니고 둘이 서로 다르다. `TOKEN_A` 의 행 수는 바뀌지 않는다. (5) 두 응답 가운데 `issued` 가 정확히 1개, `exhausted` 가 정확히 1개이고 `TOKEN_B` 의 `DAY0` 행이 3개다. 어느 토큰·날짜든 행이 4개 이상인 짝이 0개다. (6) 쿠키가 없으면 `01.remaining` 글이 `remainingLine(3)` 이고 `TOKEN_A` 면 `remainingLine(0)` 이며 `01.exhausted_message`·`01.last_result_link` 가 각 1개다. 응답 HTML 에 `TOKEN_A` 가 0번 나온다.
>
> ### TC-omikuji-draw-004 뽑기 화면의 남은 횟수가 3·2·1·0 으로 줄고 서버가 소진을 알리면 소진 안내와 오늘 마지막 결과 링크가 보인다
> verifies: AC-omikuji-draw-003; oracle: widget
>
> - 전제: 가짜 서버(`createMemoryDrawStore()`, `clockAt(T0)`), 이동 대역, 「누르고 있기 시간」. 문구 상수 `오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.`·`오늘 마지막 결과 다시 보기` 와 `remainingLine(0..3)` 이 `OMIKUJI_DRAW_COPY_KO.exhausted`·`.lastResultLink`·`.remaining(n)` 과 같은지 먼저 본다.
> - 동작: (1) 단지에 토큰이 없을 때 `n = await remainingFor(store, null, DAY0)` 로 패널을 렌더한다. (2) 누르고 있기로 한 번 뽑아 요청이 풀리기를 기다리고 패널을 지운다. 단지의 토큰 `t` 로 `n = await remainingFor(store, t, DAY0)` 를 얻어 패널을 다시 렌더한다. 이것을 세 번 한다. (3) 저장소에 `t` 의 `DAY0` 행이 3개인 채로 `remaining={1}` 인 패널을 렌더하고(다른 탭에서 다 쓴 뒤의 낡은 화면) 누르고 있기로 게이지를 채운다.
> - 관측 결과: (1)·(2) 차례로 렌더한 `01.remaining` 글이 `remainingLine(3)`·`remainingLine(2)`·`remainingLine(1)`·`remainingLine(0)` 이다. `remainingLine(0)` 패널에는 `01.exhausted_message` 가 1개이고 글이 소진 안내 상수이며 `01.last_result_link` 가 1개, 글이 링크 상수, `href` 의 `pathOf` 가 `resultPathOf(DAY0, 3)` 이고 `01.gauge`·`01.shake_start`·`01.hold_button` 이 0개다. (3) 요청이 1건 나가 409 를 받은 뒤 `01.exhausted_message`·`01.last_result_link`(`pathOf` 가 `resultPathOf(DAY0, 3)`)가 각 1개, `01.remaining` 글이 `remainingLine(0)` 이고 `replaceSpy` 가 0번이며 저장소의 `t` 행은 3개 그대로다.
>
> ### TC-omikuji-draw-006 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 는 같은 요청 키로 1건 보낸다
> verifies: AC-omikuji-draw-004; oracle: widget
>
> - 전제: 저장소 `createMemoryDrawStore()`, `clockAt(T0)`, 이동 대역, 「누르고 있기 시간」. 문구 상수 `뽑기를 받는 중이에요`·`인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.`·`뽑기를 받지 못했어요. 남은 횟수는 그대로예요.`·`다시 시도` 가 `OMIKUJI_DRAW_COPY_KO.waiting`·`.failOffline`·`.failServer`·`.retry` 와 같은지 먼저 본다.
> - 동작: 세 경우 모두 새 저장소·새 단지에서 `remaining={3}` 패널을 렌더하고 누르고 있기로 게이지를 채운다. (가) 가짜 서버 `hold` 모드. 응답을 풀기 전에 화면을 적은 뒤 응답을 푼다. (나) 가짜 서버 `offline` 모드. 실패 화면을 적고 서버를 정상 모드로 돌린 뒤 `01.retry_button` 을 한 번 누른다. (다) 정상 모드에 `store.failNext('issueDraw')` 를 건다. 실패 화면을 적고 `01.retry_button` 을 한 번 누른다.
> - 관측 결과: (가) 응답 전 `01.waiting_message` 가 1개이고 글이 기다림 상수이며 `role` 이 `status` 다. 그때 렌더된 전체 글(`norm(container.textContent)`)에 `GRADE_NAMES` 일곱 이름이 0번 나오고 `02.grade_name` 이 0개다. 요청은 1건이다. (나) `01.fail_message` 가 1개이고 글이 연결 끊김 상수, `role` 이 `alert` 이며 `01.retry_button` 이 1개, `01.remaining` 글이 `remainingLine(3)` 이고 저장소 행이 0개다(처리기가 불리지 않았다). (다) `01.fail_message` 글이 서버 오류 상수이고 `01.remaining` 글이 `remainingLine(3)` 이며 저장소 행이 0개다. (나)·(다) 모두 다시 시도 전까지 나간 요청이 1건이고(자동 재전송 없음) 다시 시도 뒤 정확히 1건 더 나가며 그 본문 `requestKey` 가 실패한 요청의 `requestKey` 와 같다. 그 요청이 발급되어 행이 1개가 되고 `replaceSpy` 가 1번 불린다.
>
> ### TC-omikuji-draw-007 단계 비율이 확률표와 0.5%p 안에서 같고 요청 본문은 결과를 바꾸지 못하며 기록 칸은 여덟뿐이다
> verifies: AC-omikuji-draw-005; oracle: integration
>
> - 전제: 1절 「단계」. `OMIKUJI_GRADES` 가 `GRADES` 와 차례까지 같고 `OMIKUJI_GRADE_WEIGHTS[g] / 10000` 이 `EXPECTED_SHARE[g]` 와 같으며(일곱 단계) 합이 10000 인지 먼저 본다. 기대 칸 `COLUMNS = ['draw_id', 'request_key', 'draw_token', 'kst_day', 'draw_index', 'grade', 'verse_no', 'issued_at']`(테스트 안 독립 상수).
> - 동작: (1) `r = createSeededRandom(20261115)` 로 `drawOutcome(r)` 를 100000번 부르고 단계별 수를 센다. 결과마다 `verseFor(grade, verseNo)` 를 부른다. (2) 저장소마다 시드 `S = 99` 로 새 저장소 둘을 만들어 쿠키 없이 같은 `rk(1)` 을 보낸다. 하나는 본문에 `requestKey` 만, 다른 하나는 `extra = { grade: 'daeun', verseNo: 0, seed: 1, input: 'shake', acceleration: { x: 40 }, birth: '1990-01-01' }` 를 더한다. 따로 `drawOutcome(createSeededRandom(99))` 를 부른다. (3) 저장소마다 머리 `cf-connecting-ip: 203.0.113.7`·`x-forwarded-for: 203.0.113.7` 을 단 요청을 한 번 보낸다. (4) `sqliteD1()` 에 `PRAGMA table_info(omikuji_draws)` 를 돌린다. 파일 저장소는 (3) 뒤 그 디렉터리의 모든 파일 글을 읽는다.
> - 관측 결과: (1) 단계마다 `|수 / 100000 − EXPECTED_SHARE[g]| <= 0.005` 이고 모든 결과의 `verseFor` 가 null 이 아니며 `retired` 가 아니다. (2) 두 요청이 모두 200 이고 두 저장소의 행 `grade`·`verseNo` 가 서로 같고 따로 부른 `drawOutcome` 결과와 같다. (3) 행의 어느 칸 값에도 `203.0.113.7` 이 없고 파일 저장소 파일 글에도 없다. (4) 칸 이름 집합이 `COLUMNS` 와 같고 `OMIKUJI_DRAW_COLUMNS` 와 차례까지 같다. `/ip|sensor|accel|rotation|birth|wish|input/i` 에 맞는 칸이 0개다. 파일 저장소의 행 객체 키를 칸 이름으로 바꾼 집합도 `COLUMNS` 와 같다(`listDrawRows()` 의 `DrawRecord` 키가 `drawId`·`requestKey`·`token`·`kstDay`·`drawIndex`·`grade`·`verseNo`·`issuedAt` 여덟이다).
>
> ### TC-omikuji-draw-013 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다
> verifies: AC-omikuji-draw-008; oracle: integration; observes: EVT-omikuji-draw-01
>
> - 전제: 1절 「저장소 셋」. `OMIKUJI_VISITS` 가 `['first', 'return', 'repeat']` 인지, `RETURN_WINDOW_DAYS` 가 7 인지, `kstDayDiff('2026-12-01', '2026-12-08')` 이 7·`kstDayDiff('2026-12-31', '2027-01-01')` 이 1 인지 먼저 본다. 날짜 `d(k)` 는 `DAY0` 에서 k 일 뒤의 `YYYY-MM-DD`(테스트가 따로 계산), 시각 `t(k, h)` 는 그 KST 날짜 h 시를 UTC `Z` 로 바꾼 값이다.
> - 동작: (1) 순수 함수 표: `drawVisit(history, current)` 를 아래 경우로 부른다. `[]` 와 `{d(0),1}` / `[{d(0),1}]` 와 `{d(0),2}` / `[{d(0),1}]` 와 `{d(1),1}` / `[{d(0),1}]` 와 `{d(7),1}` / `[{d(0),1}]` 와 `{d(8),1}` / `[{d(0),1},{d(2),1}]` 와 `{d(5),1}` / `[{d(0),1},{d(0),2}]` 와 `{d(3),1}` / `[{d(0),1},{d(3),1},{d(4),1}]` 와 `{d(3),1}`(뒤 행은 보지 않는다) / `[{d(2),1},{d(0),1}]` 와 `{d(0),1}`(순서 없는 history). (2) 저장소마다 쿠키 `TOKEN_A` 로 `t(0,9)`·`t(0,10)`·`t(3,9)`·`t(3,10)`·`t(5,9)` 에 새 요청 키로 하나씩 보내고 응답 `visit` 을 적는다. 쿠키 `TOKEN_B` 로 `t(0,9)`·`t(8,9)` 에 보낸다. (3) `TOKEN_A` 의 첫 요청 키를 `t(5,10)` 에 다시 보낸다.
> - 관측 결과: (1) 차례로 `first`·`repeat`·`return`·`return`·`repeat`·`repeat`·`return`·`return`·`first` 다. (2) `TOKEN_A` 응답이 `first`·`repeat`·`return`·`repeat`·`repeat`, `TOKEN_B` 응답이 `first`·`repeat` 이다. (3) `replay: true` 이고 `visit` 이 `first` 다(같은 행이면 언제 다시 계산해도 같다).
>
> ### TC-omikuji-draw-016 실기기에서 권한 요청·흔들기 임계값·누르고 있기가 의도대로 느껴진다
> verifies: AC-omikuji-draw-001, AC-omikuji-draw-002; oracle: device_manual; web-path: /omikuji
>
> - 전제: HTTPS 로 열리는 미리보기 배포(또는 운영과 같은 로컬 운영 빌드를 HTTPS 로 연 주소)에 이 에픽 커밋이 올라가 있다. iPhone(iOS Safari 최신 판) 한 대와 Android 폰(Chrome 최신 판) 한 대. 각 기기에서 그 브라우저의 사이트 데이터(쿠키·움직임 센서 권한)를 지운 뒤 시작한다. 서명에 기기·OS·브라우저 판과 ADR-0035 2.6 상수 값(바꿨으면 바꾼 값)을 적는다.
> - 동작: (1) `/omikuji` 를 연다. (2) iOS: 「흔들기 시작」 을 누른다. (3) 폰을 손에 쥐고 평소 걸음으로 20걸음 걷는다. (4) 손목으로 보통 세기로 흔들어 게이지가 찰 때까지 걸린 시간을 잰다. (5) 하루 3회 안에서 새 탭으로 다시 열어 「꾹 눌러서 뽑기」 를 엄지로 누르고 있다가 게이지 절반쯤에서 뗀 뒤, 다시 끝까지 누르고 있는다. (6) iOS 에서 사이트 데이터를 지우고 다시 열어 권한 창에서 「허용 안 함」 을 고른다.
> - 관측 결과: (1) 화면을 연 것만으로는 권한 창이 뜨지 않는다. (2) 누른 직후 iOS 권한 창이 한 번 뜬다. Android 는 권한 창 없이 흔드는 중 안내가 보인다. (3) 걷는 동안 게이지가 100 에 닿지 않고 결과 화면으로 넘어가지 않는다. (4) 흔들기 시작부터 2초 이상 10초 이하에 게이지가 차고 결과 화면이 열린다. 게이지가 흔드는 동안 눈에 띄게 오른다. (5) 뗀 순간 게이지가 0 으로 돌아가고 요청이 나가지 않으며, 끝까지 누르면 결과 화면이 열린다. 엄지를 떼지 않았는데 길게 누르기 메뉴(글 선택·확대경·문맥 메뉴)가 떠서 끊기지 않는다. (6) 거부 안내가 보이고 「꾹 눌러서 뽑기」 로 뽑을 수 있다. 어긋나면 상수를 고칠지 사람이 정하고 고친 값을 ADR-0035 N절에 적는다.

S4a 주: TC-016 (5) 의 「길게 누르기 메뉴가 뜨지 않는다」 는 `hold_button` 에 글 선택·터치 문맥 메뉴를 끄는 스타일(`select-none`, `-webkit-touch-callout: none`, `touch-action: none`)이 있어야 선다. 2.6 이 적지 않은 구현 세부라 이 task 가 넣는다.
