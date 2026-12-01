# context TASK-1 — ADR-0056 2·7절, 분석 명세 EVT-02, TC 관측 결과 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 설계 원문 사본이다. 6절 시그니처 원문은 `context/TASK-0a.md` 3절, TC 전제·동작 원문은 `context/TASK-0d.md` 2·3절에 있다. 화면 명세 상태·문구 원문은 `brief.md` 4절이다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0056-draw-motion-waapi.md | 51ac65810f4089fd51583c80d0e66b25a14a50c4 |
| decisions/uxdr/0052-draw-motion.md | 2ba93ca0d6282da56941c9e7cf329c272f1f25e7 |
| epics/svg-css-8-280ms/analytics-spec.md | 04f2b3ac5d1b9eec809098ed73b3b828f493825b |
| epics/svg-css-8-280ms/test-plan.md | 900ccb1a20d4371a810ebba50f4e1b8fa596002d |
| epics/svg-css-8-280ms/ux/screens/UX-svg-css-8-280ms-01.md | 41b7fb71bb9ebd1c7ea65b517c3fb1668dfcd178 |
| epics/svg-css-8-280ms/ux/screens/UX-svg-css-8-280ms-02.md | 6f4c5158fdbf4e6a6c298ac262a6b6815dcbe416 |

2026-12-01 S4a 재계획: S3 재개(Q-svg-css-8-280ms-02)로 ADR-0056·테스트 계획 판이 위 해시로 바뀌었다. 이 task 에 닿는 차이는 하나다. TC-011 이 `phase: post_deploy` 라 운영 배포 뒤 서명한다. V8 의 「서명 절차를 PR 본문에 싣는다」 는 그대로이고 S5 는 이 TC 의 서명을 기다리지 않는다. ADR 결정·2절·6절·7절은 그대로다(N절에 2026-12-01 줄만 붙었다).

2026-11-29 S4a 재계획: S3 재개로 ADR-0056·테스트 계획 판이 위 해시로 바뀌었다. 이 task 에 닿는 차이는 셋이다. (1) TC-007 이 `baseline: green` 이다. 이 task 뒤에도 green 이어야 하는 지킴 TC 다(센서 값을 요청·이벤트·저장소·`data-*` 에 쓰지 않는다). (2) TC-001 관측 (5) 는 `data-ux-key` 밖 `data-*` 에 미끼 소수 표본과 정수 아닌 각도 글이 없는지 본다. 각도는 인라인 `style.transform` 에만 둔다. (3) 시험 도움 `motionSample` 반환 타입은 `DeviceMotionSample` 이고 jsdom 시험이 `@/test-support/omikuji` 를 부르면 `vi.mock("@/lib/__tests__/sqliteD1", …)` 가 있어야 한다. 이 task 가 쓰는 엔지니어 소유 jsdom 시험도 같다. 확인 1~8 의 정본 답은 `impl/TASK-0a.md` 「확인 기록」 이다.

## 2. ADR-0056 2.1~2.7(원문)

### 2.1 흔드는 동안의 기울기(REQ-001, AC-001)

- 순수 모듈 `apps/web/components/omikuji/shake-tilt.ts` 가 DESIGN.md `bucket-tilt-live` 값을 상수 `TILT_MOTION` 으로 옮긴다(6절). 세기 `shakeStrength(sample)` 는 `acceleration` 크기(없으면 `accelerationIncludingGravity` 크기에서 9.81 을 뺀 절댓값) m 으로 clamp((m − 2) / 16, 0, 1) 이다. 목표 각도 `liveTiltDeg(sample, prevDeg)` 는 부호 × (3 + 11 × s) 이고 부호는 `acceleration.x`(없으면 `accelerationIncludingGravity.x`) 의 부호, x 가 0 이면 `prevDeg` 의 반대쪽이다. 세기가 0 이면 3° 이다(살짝이라도 흔들면 기운다).
- 정지: m < 2 인 표본이 300ms 이어지면 목표를 0° 로 두고 그때만 전이 길이를 200ms 로 바꾼다(`restDue(lastActiveAtMs, nowMs)`). 다시 m ≥ 2 가 되면 120ms 로 돌아간다.
- 그리기: 패널의 `devicemotion` 처리기(지금 `shakeStep` 으로 게이지를 쌓는 같은 곳)가 같은 표본으로 각도를 구해 `bucketRef.current.style.transform = rotate(${deg}deg)` 를 쓴다. React 상태로 올리지 않는다(표본마다 다시 그리지 않는다). 산통 Key 요소(`ux.epic_20261119_i2.01.bucket`) 자체에 `transform-origin: 50% 92%` 와 `transition: transform var(--tilt-follow, 120ms) ease-out` 을 둔다. 안쪽 그림을 따로 돌리지 않는다(DESIGN.md).
- 왜 인라인 `transform` 과 CSS 전이인가: 시험이 `getComputedStyle(bucket).transform` 이나 `style.transform` 에서 각도를 읽어 「강하게 흔든 동안의 최대 각도 > 약하게 흔든 동안의 최대 각도」 를 본다(AC-001). jsdom 에는 CSS 애니메이션도 `element.animate` 도 없지만 인라인 스타일은 읽힌다. 브라우저 시험도 같은 값을 읽는다. 표본마다 `animate` 를 새로 만들면 애니메이션 객체가 쌓이고 따라가기가 끊긴다(대안 A).
- 범위: 이 기울기는 `data-stage` 가 `idle` 이고 게이지를 채우는 중(센서 듣기 중)에만 쓴다. 움직임 줄이기(`data-motion="reduced"`)면 인라인 `transform` 을 쓰지 않고 전이를 두지 않는다. 확정(`begin`) 순간 인라인 `transform` 을 지우고 2.2 로 넘긴다. 꾹 눌러서 뽑기는 센서 표본이 없어 기울지 않는다.
- 비공개: 세기·가속도·각도 값은 처리기 지역 변수와 ref 안의 최근 각도 기록(2.2)에만 있다. 상태 저장소·`sessionStorage`·요청 본문·이벤트 매개변수·`data-*` 속성에 쓰지 않는다. 인라인 `transform` 의 회전값 하나가 화면에 남는 유일한 흔적이고 어떤 요청에도 실리지 않는다(AC-007). 게이지·문턱(`shakeStep`·`SHAKE_TARGET`)은 바꾸지 않는다(PRD N절).

### 2.2 확정 뒤 흔들림(UXDR-0052 부연 1)

- `createTiltHistory()` 가 최근 각도 기록(시각과 절댓값, 0.5초 창)을 들고 `peakWithin(nowMs)` 이 창 안 가장 큰 절댓값을 낸다. 확정 순간 `confirmShakeAngleDeg(input, peak)` 이 흔들기면 clamp(peak, 6, 14), 꾹 누르기나 기록 없음이면 8 을 낸다.
- 산통 Key 요소 인라인 스타일에 `--shake-angle: <deg>deg` 를 두고 기존 CSS 흔들림 키프레임(`data-stage="shake"` 이고 `data-motion="full"` 일 때만 걸린다)이 `rotate(var(--shake-angle))` 로 읽는다. 280ms 주기·2px 덜컥은 그대로다.
- 최소 횟수 4 → 2: `STAGE_MOTION.SHAKE_MIN_CYCLES` 를 2 로 바꾼다. `shakeEndDelayMs(elapsed)` 의 식은 그대로라 응답이 빨라도 560ms 흔들린다.

### 2.3 막대가 걸렸다 튀어 오른다(REQ-002, AC-002)

- `STAGE_MOTION` 의 막대 값을 DESIGN.md `stick-pull` 로 바꾼다(6절): 나옴 18px 140ms, 멈춤 200ms, 튀어 오름 58px 240ms, 섬 52px 80ms, 합 `PULL_RISE_MS` 660, 머묾 `PULL_HOLD_MS` 160. 움직임 줄이기 머묾 `REDUCED_HOLD_MS` 700 은 따로 둔다. `pullDurationMs('full')` = 660 + 160 = 820, `pullDurationMs('reduced')` = 700.
- 키프레임 상수 `STICK_PULL_KEYFRAMES`(오프셋 0·0.2121·0.5152·0.8788·1, `translateY` 0·−18·−18·−58·−52px, 구간 곡선 ease-out·linear·ease-out·ease-in-out)와 `STICK_PULL_TIMING`(`{ duration: 660, fill: 'forwards' }`). 오프셋 0.2121 과 0.5152 의 위치가 같아 「위치가 바뀌지 않는 정지 구간 뒤에 위로 올라가는 구간」 이 키프레임에 그대로 있다. 순수 검사 `stickPullPhases(keyframes)` 가 키프레임에서 `rise`·`pause`·`rise` 꼴을 읽는다(게이트 시험과 인수 시험이 같은 함수를 쓴다).
- 그리기: `PullBucket` 이 `stage` 가 `pull` 이 되는 커밋 뒤 효과에서 막대 Key 요소(`ux.epic_20261119_i2.01.pulled_stick`, 그때 정확히 1개)에 `el.animate?.(STICK_PULL_KEYFRAMES, STICK_PULL_TIMING)` 를 한 번 부른다. `animate` 가 없는 환경(jsdom·오래된 브라우저)이면 부르지 않고 끝 위치(`translateY(-52px)`)를 인라인으로 둔다. `motion` 이 `reduced` 면 부르지 않고 끝 위치로 바로 그린다. ADR-0047 의 CSS 상승 키프레임은 지운다(같은 요소에 두 애니메이션을 겹치지 않는다).
- 단계 전이는 타이머다: `pull_end` 는 `setTimeout(pullDurationMs(motion))` 가 보낸다. `animate()` 의 `finished` 를 기다리지 않는다(ADR-0047 2.3 그대로. 가짜 타이머 시험과 탭이 뒤로 갔을 때 애니메이션이 멈추는 브라우저 동작에 기대지 않는다).
- 영상·라이브러리: 막대·통·판 연출은 인라인 SVG·CSS·Web Animations API 만 쓴다. `video` 요소 0개, 새 npm 의존 0개, 외부 스크립트 요청 0개다(AC-002). 패키지 목록을 견주는 게이트 시험을 둔다(6절).

### 2.4 결과 종이 펼침(REQ-003, AC-003·004)

- 새 발급 표시: 패널이 `done` 효과(ADR-0050·0052 의 한 곳)에서 `router.replace(resultPath)` 바로 앞에 `rememberFreshUnfold(resultPath)` 를 부른다. `sessionStorage` 키 `omikuji:unfold` 에 결과 경로 하나를 적는다. `replay` 응답이어도 적는다(그 탭에서 방금 연출을 보았다). 앞 증분의 `omikuji:fresh`(`omikuji_draw` 이벤트용)와 키를 나눠서, `OmikujiDrawTracker` 가 마운트 때 그 값을 꺼내 지워도 펼침이 영향을 받지 않고 이벤트 시점(결과 화면이 처음 그려질 때, 펼침 끝을 기다리지 않음)도 그대로다.
- 결과 화면은 서버 렌더에서 늘 `data-paper="open"` 이다. 그래서 새로고침·저장해 둔 주소·마지막 결과 링크·자바스크립트 없음·검색 로봇은 펼친 판을 받는다. 클라이언트 쪽 `OmikujiRevealProvider` 가 `useLayoutEffect`(서버에서는 아무것도 하지 않는 꼴) 안에서 `takeFreshUnfold(resultPath)` 와 `matchMedia('(prefers-reduced-motion: reduce)')` 를 동기로 읽어 `initialPaperState({ fresh, reducedMotion })` 를 정한다. 클라이언트 이동(`router.replace`) 뒤 첫 칠하기 전에 `folded` 로 바뀌므로 펼친 판이 한 번 보였다 접히는 깜빡임이 없다.
- 펼침 순서(`paper-unfold.ts`, 값은 DESIGN.md `paper-unfold`): `folded` 를 그린 다음 프레임(`requestAnimationFrame`)에 `unfolding` 으로 바꾸고 둘째 겹 `animate(FOLD_KEYFRAMES, { duration: 240, easing: 'ease-out', fill: 'forwards' })`, 240ms 타이머 뒤 셋째 겹 같은 애니메이션과 풀이 이하 묶음 `animate(REVEAL_KEYFRAMES, { duration: 240 })`, 판 안쪽은 `animate(CLIP_KEYFRAMES, { duration: 480 })`(`clip-path: inset(0 0 66.667% 0)` → `inset(0 0 33.333% 0)` → `inset(0)`), 480ms 타이머 뒤 `open`. `open` 에서 겹 두 요소를 그리지 않는다(0개). 움직이는 속성은 `transform`·`clip-path`·`opacity` 셋뿐이다.
- 요소: 화선지 판 `figure`(Key `ux.epic_20261119_i2.02.result_art`)가 `data-paper` 를 단다. 겹 둘은 그 안의 빈 `div`(`aria-hidden="true"`, Key `ux.svg_css_8_280ms.02.fold_second`·`fold_third`)이고 `folded`·`unfolding` 동안 각 1개다. 판 자리는 처음부터 펼친 높이라 아래가 밀리지 않는다. 풀이 이하 묶음은 `folded` 동안 `opacity: 0`(자리는 차지), `open` 에서 `opacity: 1` 이다. 단계 이름·회차 줄은 처음부터 보인다.
- 구조: `OmikujiResult`(서버 컴포넌트)는 판 `figure` 대신 `OmikujiPaperFigure`(클라이언트, `children` 으로 시조·낙관·수묵화를 받는다)를, 풀이 이하 묶음을 `OmikujiRevealGroup`(클라이언트)으로 감싸고 둘을 `OmikujiRevealProvider` 안에 둔다. 판 안 내용과 Key·문구·순서·저장 이미지 원본(`CALM_CAPTURE_HOLDER` 의 화면 밖 틀)은 바꾸지 않는다. 결과별 공유 페이지의 판은 펼치지 않는다(화면 명세 UX-02 N절).
- 실패 처리: `animate` 가 없으면 부르지 않고 타이머 전이만 돈다(판은 `open` 에서 그대로 보인다). 펼침 중 다른 화면으로 가면 타이머를 지운다.
- 길이(AC-004): 확정(`begin`)부터 `router.replace` 까지 응답이 즉시면 `shakeEndDelayMs(0)` 560 + `pullDurationMs('full')` 820 = 1,380ms, 결과 화면 첫 칠하기 뒤 한 프레임 + 480ms 에 `open`. 계획 합 1,860ms 에 화면 전환 몫 520ms 를 더해 2,380ms 다. 순수 함수 `plannedRevealMs()` 가 1,860 을 내고 게이트 시험이 `≤ MOTION_BUDGET_MS(2380)` 을 본다. 실제 화면 전환이 520ms 를 넘으면 펼침을 줄이지 않고 머묾(160ms)부터 줄인다(UXDR-0052 Risks).

### 2.5 움직임 줄이기와 센서 없음(REQ-004, AC-005·006)

- 움직임 줄이기는 지금처럼 패널이 `usePrefersReducedMotion` 으로 읽어 `begin` 의 `motion` 에 싣는다(ADR-0047 2.3). `reduced` 면: 2.1 의 인라인 회전·전이 없음, 2.2 의 CSS 흔들림은 `data-motion="full"` 에만 걸리므로 없음, 2.3 의 `animate` 호출 없음(막대는 끝 위치), 700ms 뒤 `done`, 2.4 의 판은 `initialPaperState` 가 `open` 이라 펼침·겹 요소 없음. 그래서 `element.animate` 호출과 진행 중인 CSS 애니메이션·전이가 0개다.
- 센서가 없거나 거부: 꾹 눌러서 뽑기(`HOLD_DURATION_MS` 1500, `SENSOR_SILENCE_MS` 3000)와 거부 안내는 그대로다. 확정 뒤 흔들림 8°·막대·펼침은 움직임 줄이기가 꺼져 있으면 똑같이 돈다(AC-006). 요청 1건·일찍 떼면 0건은 앞 증분 동작이고 이 증분이 그 코드를 건드리지 않는다.

### 2.6 이벤트와 안내(REQ-005, AC-007·008)와 North Star 분모

- `omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_saju_cta_view`·`omikuji_saju_cta_click`·`purchase_button_click`·`checkout_view` 의 이름·매개변수·시점은 앞 증분 그대로다(ADR-0035·0050·0052·0055). 연출은 이벤트를 보내지 않는다.
- `page_view`: 뽑기 화면 라우트(`app/[locale]/omikuji/page.tsx`)에 새 클라이언트 부품 `OmikujiPageViewTracker` 를 하나 둔다. 마운트 때 한 번 `trackEvent('page_view', { page_location: omikujiPageLocation(window.location.href) })` 이다. `omikujiPageLocation` 은 ADR-0024 `sanitizePageUrl` 을 거쳐 쿼리·조각을 뗀 주소다(`https://crossfate.app/omikuji` 나 `/ko/omikuji`). 이벤트 표에 `page_view: { page_location: string }` 를 더하고 `ANALYTICS_EVENT_PARAMS` 에 `page_view → ['page_location']` 을 더한다. 동의 규칙은 ADR-0024 한 길 그대로다(고르기 전이면 그 페이지 줄에 들었다가 허용하면 나가고 거부·떠남이면 버린다). 결과 화면·공유 페이지·다른 화면에는 두지 않는다.
  - 판단: hypothesis 머리말과 PRD N절이 「`page_view` 는 기존 명세 그대로, 새 이벤트를 두지 않는다」 고 했다. `page_view` 는 hypothesis 가 이미 이름과 쓰임(뽑기 화면 경로)을 정한 GA4 표준 이벤트이고 매개변수도 GA4 표준 칸 하나라 새 이벤트·새 수집이 아니다. 정의가 「자동」 인데 이 앱 설정에서 자동으로 나지 않을 뿐이라 정의된 이벤트를 실제로 내는 일로 본다. 이것을 하지 않으면 North Star 를 잴 수 없다(1절 발견). `send_page_view` 를 켜는 길은 모든 화면의 `page_view` 를 늘리고 앞 에픽 첫 화면 지표(`home_view`)와 겹치므로 고르지 않았다(대안 B).
- `omikuji_draw` 의 매개변수: 앞 증분 코드와 분석 명세는 `grade`·`draw_index`·`input` 에 `visit` 을 더해 보낸다(ADR-0035 2.8). 운영 중인 ko-omikuji-2026-11 의 판정 기준 MET-01 이 `visit` 으로 재방문을 센다. 그래서 이 증분은 `visit` 을 걷지 않는다. AC-007 의 시험은 「`grade`·`draw_index`·`input` 셋이 모두 있고 `input` 이 `shake` 이며 키 집합이 `grade`·`draw_index`·`input`·`visit` 안이고 센서 칸이 없다」 로 본다(ADR-0047 2.6 과 같은 길). AC-007 문장 「셋뿐」 과 어긋나므로 N절 「상류 확인 요청」 에 올린다.
- 센서 값 부재(AC-007): 시험은 흔들어 한 번 뽑는 동안 가로챈 모든 요청(`fetch` 대역의 주소·본문, `installGtagProbe` 의 이벤트 매개변수)을 문자열로 모아 센서 칸 이름(`acceleration`·`accelerationIncludingGravity`·`rotationRate`·`strength`·`tilt` 와 표본에 넣은 고유 수치)이 0건인지 본다. 뽑기 요청 본문은 요청 키 하나뿐이다(ADR-0035 2.4).
- 안내와 동의(AC-008): 바닥의 오락 목적 안내와 동의 띠는 사이트 공통 컴포넌트이고 이 증분이 바꾸지 않는다. 시험의 「배포 전과 같은 글」 기준은 이 증분 변경 직전 Source 기본 가지 커밋(B)에서 뽑은 기준 파일(`test/acceptance/svg-css-8-280ms/disclaimer-baseline.json`, 덤프 함수 `dumpOmikujiDisclaimerBaseline()`)이다. B 에서 한 번 뽑고 다시 뽑지 않는다.

### 2.7 배포(release.json)와 검색 노출

- 대상: `cloudflare-workers`. Product `pipeline.yaml` 의 `release.enabled` 가 참이고 판정 기간이 운영 반영일부터 시작한다(hypothesis 3절). 빌드 명령·출력 디렉터리·서비스 이름·사이트는 ko-omikuji-2026-11 release.json 과 같다(`corepack pnpm --filter @crossfate/web release:build`, `apps/web/.open-next`, 「교차운세」, `crossfate`). 등록부(integrations.md 2절 「Cloudflare(Workers·Pages·도메인)」·「Cloudflare D1」·「GA4」 줄, 3절 「Cloudflare Workers + OpenNext」)를 따랐고 새 도구가 없다. D1 이관이 없다(`db_migrations` 빈 목록).
- 측정 ID: `GA4_MEASUREMENT_ID` 를 빌드 때 받고 운영 빌드는 값이 없거나 꼴이 틀리면 「빌드」 단계에서 멈춘다(ADR-0055 2.3 그대로). 값을 코드나 문서에 적지 않는다. 동의 전에는 GA4 를 부르지 않는다(ADR-0024).
- 배포 차례와 롤백: ADR-0043 실행기 그대로(관문을 켠 동안 `release:dev` → 사람 승인 → `release:promote`). 연출만 바뀌므로 되돌리려면 배포 커밋을 revert 한다. 데이터 정리가 없다. hypothesis 3절의 조기 중단(움직임 줄이기에서 뽑기가 끝나지 않거나 센서 값이 기기 밖으로 나간 것이 확인되면 그날 되돌림)도 같은 revert 다.
- 스모크: 뽑기 화면 `/omikuji`(제목 「흔들어 뽑는 오늘의 운세」). 이 에픽이 바꾸는 화면이고 검색이 들어오는 첫 페이지다(design-infra-09). 결과 화면은 뽑기를 거쳐야 열려 스모크 경로에 두지 않는다.
- 검색 노출: 뽑기 화면은 Next.js 서버 렌더라 제목·소개·본문이 스크립트 전 HTML 에 있고, 결과 화면도 서버 렌더에서 판이 `open` 이다(2.4). 메타·Open Graph·schema.org(WebPage JSON-LD)·sitemap.xml·robots.txt·llms.txt 는 기존 앱 코드(공개 페이지 등록표, ADR-0009·0035·0041)가 만들고 이 증분이 바꾸지 않는다(PRD 5절). 운영 주소가 박히는 산출물은 S6 가 넘기는 `SDLC_SITE_URL` 을 읽는 기존 빌드를 쓴다.

## 3. ADR-0056 7절 CIC-0001 과 「앞 증분 시험」(원문)

> - 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
>   1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>   2. `corepack pnpm test --exclude '**/acceptance/**'`
>   3. `corepack pnpm typecheck`
>   4. `corepack pnpm --filter @crossfate/web lint`
>   5. `corepack pnpm build`
> - 이 증분에서 덮는 것: 6절 필수 게이트 시험 아홉이 2 에서 돈다. 연출 값이 DESIGN.md 와 어긋나거나, 막대 키프레임에 멈춤이 없거나, 계획 길이가 2,380ms 를 넘거나, 겹 Key 가 레지스트리와 다르거나, `page_view` 매개변수가 거르지 않은 주소를 싣거나, 애니메이션 라이브러리가 의존에 들어오면 병합이 막힌다. 3 이 `STAGE_MOTION` 리터럴 타입과 이벤트 표를 본다. 4 의 린트(`ui_lint` 규칙)가 SVG·CSS 색 리터럴을 본다(새 색이 없다).
> - 앞 증분 시험: 바뀌는 기대값은 ADR-0052 2.1 의 다섯 갈래에 여섯째 「연출 길이·횟수 값」 하나를 더한 것뿐이다. `omikuji shake end delay`(ADR-0047, `shakeEndDelayMs(0)=1120` 등)와 `omikuji draw stage reducer` 의 시간 단언, 최소 4번·머묾 700ms·상승 560ms 를 단언하던 곳을 같은 커밋에서 이 ADR 6절 값으로 바꾼다. 응답 직후 이동을 가짜 타이머 5000ms 로 앞당기던 시험은 그대로 통과한다(새 합이 더 짧다). 그 밖 단언을 지우거나 느슨하게 하지 않는다. 여섯 갈래로 고칠 수 없으면 고치지 않고 발견 목록에 적는다.
> - 이 증분이 지킬 전제: 시험은 네트워크·운영 GA4·운영 D1 을 쓰지 않는다. `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 두 job 환경에 넣지 않는다. 연출 시험은 `animationend`·`Animation.finished` 를 기다리지 않고 가짜 타이머로 `STAGE_MOTION`·`PAPER_UNFOLD` 값만큼 앞당긴다.

TASK-1 은 위 「앞 증분 시험」 가운데 엔지니어 소유(`apps/` 아래) 시험만 고친다. QA 소유(`test/acceptance/`·`integration_test/acceptance/`) 시험은 TASK-2 몫이다.

## 4. 분석 명세 EVT-02(원문)

> ### EVT-svg-css-8-280ms-02 뽑기 화면을 봤다
> instruments: MET-svg-css-8-280ms-01; event-name: page_view; trigger-path: /omikuji; trigger: load; conversion: false; collects: ga4_cookie
>
> 매개변수: `page_location` 하나(쿼리·조각을 뗀 주소). 다른 키를 싣지 않는다.
> 세는 시점: 뽑기 화면(`/omikuji`·`/ko/omikuji`)의 `OmikujiPageViewTracker` 가 마운트될 때 한 번 `trackEvent` 로 보낸다(ADR-0056 2.6). 동의를 아직 고르지 않았으면 그 페이지 줄에 들었다가 허용하면 나가고, 거부하거나 고르지 않고 떠나면 나가지 않는다. 결과 화면·공유 페이지·다른 화면은 이 이벤트를 보내지 않는다. 결과에서 「다시 뽑기」 로 돌아오면 다시 한 번 나지만 세션 셈에서는 1이다.

## 5. TC-001~009 링크 줄과 관측 결과(원문)

전제·동작 원문은 `context/TASK-0d.md` 3절이다.

- TC-svg-css-8-280ms-001 — verifies: AC-svg-css-8-280ms-001; oracle: widget
  > 관측 결과: (1) `BUCKET` 요소가 정확히 1개이고 (나)(라) 의 셈에 든 표본이 각각 2개 이상이다(모자라면 표본이 게이지를 너무 빨리 채운 것이라 판정하지 않고 실패한다). (2) `maxStrong = max |각도|(라)`, `maxWeak = max |각도|(나)` 일 때 `maxStrong > maxWeak` 이다. (3) 셈에 든 모든 각도가 `0 < |각도| ≤ TILT_MAX` 이고 `maxWeak ≥ TILT_MIN` 이다. (4) (다) 의 마지막 표본 뒤 각도는 0 이다(멈추면 서는 통). (다) 의 표본은 (나)(라) 의 최대 각도 셈에 넣지 않는다. (5) 흔드는 동안 `BUCKET` 요소와 그 자손의 어떤 `data-*` 속성 값에도 `WEAK`·`STRONG` 의 숫자와 각도 숫자가 글자로 없다.
- TC-svg-css-8-280ms-002 — verifies: AC-svg-css-8-280ms-002; oracle: widget
  > 관측 결과: (1) 확정 직후(`shake` 단계) `STICK` 이 0개이고 `pull` 단계에서 정확히 1개다. (2) `pull` 단계 동안 `STICK` 요소에 걸린 `animate` 호출이 정확히 1건이다. (3) 그 호출의 키프레임 위치 열 `p[0..k]` 에서, 오프셋이 서로 다른 이웃 키프레임 `i, i+1` 가운데 `p[i] === p[i+1]` 이고 `p[i] < 0`(이미 조금 나왔다)인 쌍이 하나 이상 있고, 그 쌍보다 뒤에 `p[j+1] < p[j]`(위로 올라감)인 이웃 쌍이 있으며, 그 쌍보다 앞에도 `p[j+1] < p[j]` 인 쌍이 있다(나옴 → 멈춤 → 튀어 오름). 마지막 위치가 음수다(통 위에 선다). (4) 그 호출의 타이밍 `duration` 이 0 보다 크다. (5) 세 렌더 어디서도 `video` 요소가 0개다. (6) 모은 요청 주소 가운데 `LIB` 에 맞는 것이 0개이고 같은 출처(`http://localhost` 나 상대 경로) 밖의 `script[src]` 가 0개다. (7) (라) 에서도 (1)~(3) 이 같다.
- TC-svg-css-8-280ms-003 — verifies: AC-svg-css-8-280ms-003; oracle: widget
  > 관측 결과: (1) (나) `data-paper === 'folded'`, `FOLD2`·`FOLD3` 가 각 정확히 1개이고 `aria-hidden="true"` 이며 글자가 비어 있다. `GRADE` 는 보이고 글자가 서버가 낸 단계 이름과 같다. `READING` 은 보이지 않는다. (2) (다) `data-paper === 'unfolding'` 이고 `FOLD2` 요소에 걸린 `animate` 호출이 1건 이상이며 그 키프레임에 `transform` 이 있다. (3) (라) 까지 `FOLD3` 요소에 걸린 `animate` 호출이 1건 이상이다. (4) (마) `data-paper === 'open'` 이고 `FOLD2`·`FOLD3` 가 0개다. `GRADE`·`READING`·`SAVE`·`SHARE` 가 각 정확히 1개이고 모두 보인다. (5) `FOLD2`·`FOLD3` 는 `ART` 요소의 자손이다((1) 에서 본다). (6) (바) 렌더 직후 `data-paper === 'open'` 이고 `FOLD2`·`FOLD3` 가 0개이며 `anim.calls` 가 (바) 동안 늘지 않는다.
- TC-svg-css-8-280ms-004 — verifies: AC-svg-css-8-280ms-004; oracle: widget
  > 관측 결과: (1) 두 입력 모두 `t1` 이 있고 `t1 - t0 ≤ MIN_SHAKE + PULL_FULL + FRAME`(1,396)이다. (2) `t3` 가 있고 (나) 직후 `data-paper` 가 `folded` 였으며 `t3 - t2 ≤ UNFOLD + 2 × FRAME`(512)이다. (3) `(t1 - t0) + (t3 - t2) ≤ PLANNED + 3 × FRAME`(1,908)이고 `(t1 - t0) + (t3 - t2) + 520 ≤ BUDGET + 3 × FRAME` 이다. 여유 `FRAME` 은 시계를 프레임 단위로 앞당겨서 생기는 측정 눈금이다.
- TC-svg-css-8-280ms-005 — verifies: AC-svg-css-8-280ms-005; oracle: widget
  > 관측 결과: (1) 흐름 전체(가~라)에서 `anim.calls` 가 0건이다. (2) (가) 모든 표본 뒤 `|rotationDeg(BUCKET)| === 0` 이고 인라인 `transition` 에 `transform` 이 없다. `BUCKET` 의 `data-motion` 이 `reduced` 다. (3) (나) 확정 뒤 `pull` 이 되기까지 `STICK` 이 0개이고 `pull` 이 된 첫 렌더에서 정확히 1개이며 그 요소(또는 그 안의 막대 그림)가 끝 위치(`translateY(-52px)`)를 인라인으로 갖고 `transition` 이 없다. (4) (다) 첫 읽기에서 0번, 둘째 읽기에서 정확히 1번이다. (5) (라) 렌더 직후부터 `data-paper === 'open'` 이고 `FOLD2`·`FOLD3` 가 0개이며 `GRADE`·`READING` 이 보인다. 뒤 읽기에서도 같다.
- TC-svg-css-8-280ms-006 — verifies: AC-svg-css-8-280ms-006; oracle: widget
  > 관측 결과: 두 문맥 모두 (1) `HOLD` 가 정확히 1개다. (2) (가) 뒤 뽑기 요청이 0건이고 `replaceSpy` 가 불리지 않았다. (3) (나) 뒤 뽑기 요청이 정확히 1건이고 `replaceSpy` 가 정확히 한 번 결과 경로로 불렸다. (4) (다) 렌더 직후 `data-paper === 'folded'` 이고 끝에서 `data-paper === 'open'`, `FOLD2`·`FOLD3` 0개, `GRADE`·`READING`·`SAVE`·`SHARE` 가 보인다. (5) 막대 단계에서 `STICK` 이 1개였고 `STICK` 요소에 `animate` 호출이 1건이었다(움직임을 켜면 꾹 눌러 뽑아도 같은 연출).
- TC-svg-css-8-280ms-007 — verifies: AC-svg-css-8-280ms-007; oracle: widget; observes: EVT-svg-css-8-280ms-01
  > 관측 결과: (1) (다) 의 요청·이벤트 글에 `FORBID` 의 어느 글도 없다(대소문자 구분 없음). `feedShake` 표본의 소수 값(정수가 아닌 것)도 글자로 없다. (2) 저장소·쿠키·`data-*` 모음에 `FORBID` 의 숫자 셋과 `strength`·`tilt` 가 없다. (3) `probe` 의 이벤트 가운데 `omikuji_draw` 가 정확히 1건이고 실은 값의 키가 `DRAW_REQUIRED` 를 모두 담으며 키 집합이 `DRAW_ALLOWED` 안이고 `input === 'shake'` 다. (4) 뽑기 요청 본문의 키 집합이 앞 증분 요청 키 상수와 같다(ADR-0035 2.4, 늘지 않았다).
- TC-svg-css-8-280ms-008 — verifies: AC-svg-css-8-280ms-008; oracle: widget; baseline: green
  > 관측 결과: (1) `now` 의 뽑기 화면 값이 `base.drawScreen` 과, 결과 화면 값이 `base.resultScreen` 과 깊게 같다(안내 글은 공백을 하나로 접고 앞뒤를 자른 값으로 견준다. 선택지는 순서까지). (2) (나) 동의 선택 기록이 없다(뽑기와 결과 보기가 동의를 대신 고르지 않는다).
- TC-svg-css-8-280ms-009 — verifies: AC-svg-css-8-280ms-007; oracle: widget; observes: EVT-svg-css-8-280ms-02
  > 관측 결과: (가) 이벤트 이름이 `page_view` 인 것이 정확히 1건이고(다시 그려도 늘지 않는다) 실은 값의 키 집합이 정확히 `PV_KEYS` 이며 `page_location` 이 `?`·`#`·`utm_` 을 담지 않고 `/omikuji` 로 끝난다. 실은 값 글에 TC-007 의 `FORBID` 가 없다. (나) 결과 화면 렌더로 `page_view` 가 늘지 않는다(이 증분이 손으로 보내는 것은 뽑기 화면 하나다). (다) GA4 요청 합이 0 이고 `window.dataLayer` 에 `page_view` 항목이 0건이다. (라) 고르기 전에는 0건이고 허용한 뒤 정확히 1건이다. (마) `page_location` 이 `/ko/omikuji` 로 끝나고 쿼리가 없다.

## 6. S4a 가 본 구현 사실과 기본 갈래

- `sanitizeEventParams`(`events.ts:141-163`)는 허용 값 목록이 없는 키를 null 로 거른다. `page_view` 의 `page_location` 은 자유 문자열이라 그대로 두면 이벤트가 나가지 않는다. 기본 갈래: `page_location` 키는 허용 값 목록 대신 주소 정리 규칙(주소로 읽히면 `origin + pathname`, 경로의 아이디 가리기는 `sanitizePageUrl` 과 같은 규칙, 읽히지 않으면 null)으로 거른다. `ANALYTICS_EVENT_PARAM_VALUES` 에는 `page_view` 줄을 두지 않는다(ADR-0056 2.6·6절 게이트 시험 `omikuji page view params sanitized`).
- `client.ts` 의 `send()`(46-60행)는 이벤트 값 뒤에 `page_location: sanitizePageUrl(window.location.href, origin)` 을 덧붙여 덮는다. 그래서 GA4 에 실리는 `page_location` 은 그 값이다. `omikujiPageLocation(href)` 는 `sanitizePageUrl(href, new URL(href).origin)` 처럼 인자 둘로 부른다(ADR-0056 6절 주석의 인자 하나는 지금 시그니처와 다르다). `send()` 는 바꾸지 않는다.
- `OmikujiPageViewTracker` 는 라우트 `apps/web/app/[locale]/omikuji/page.tsx` 에만 둔다. `OmikujiDrawPanel` 안에 두면 앞 증분 `test/acceptance/epic-20261119-i2/tc-004-page-view.test.tsx` (가) 가 경로 둘을 받아 red 다(그 시험은 패널만 그리고 `config` 호출도 센다).
- `MotionSample`(`gauge.ts`)은 평평한 `{ x, y, z }` 다. 중력 포함 표본을 가르려면 선택 칸 하나를 더하고 `use-shake-sensor.ts` 의 `sampleOf` 가 채운다(`context/TASK-0a.md` 6절). 기울기 계산 자리는 `useShakeSensor` 안이나 그 훅이 패널에 넘기는 새 콜백이다. 패널이 bucket ref 로 인라인 스타일을 쓴다.
- 지금 막대는 처음부터 올라온 y(`PULLED_TOP = top − PULL_RISE_PX`)에 그려지고 CSS `bucket-rise` 가 아래에서 올린다(`PullBucket.tsx:33·68-72`, `globals.css:277-298`). 새 꼴은 막대를 통 속 자리에 그리고 `translateY` 로 올린다. 끝 위치 `translateY(-52px)` 가 인라인 스타일로 보여야 TC-005 (3) 이 선다. `.bucket-pulled` 의 CSS 애니메이션과 `@keyframes bucket-rise` 는 지운다.
- 보임 판정이 인라인 스타일만 본다(`context/TASK-0d.md` 2절 「보임 판정」). `OmikujiRevealGroup` 의 `opacity: 0`·`1` 은 클래스가 아니라 인라인 `style` 로 둔다.
- 시간 값을 글자로 단언하는 엔지니어 소유 시험(TASK-0a 확인 기록이 목록을 낸다)은 이 task 가 6절 값으로 고친다. 예: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts:144-149`, `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:110-123·175-190`.
