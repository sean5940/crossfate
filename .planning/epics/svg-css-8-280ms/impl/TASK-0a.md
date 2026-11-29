<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: done
epic-key: svg-css-8-280ms
task-id: TASK-0a
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/tasks/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0056 확인 항목을 답하고 6절 새 심볼을 스텁으로, 시험 도움 셋을 실제로 둔다

## 판정 요약

- 만드는 것: ADR-0056 6절 새 심볼을 스텁(상수는 실제)으로 두고 시험 도움 셋 `stubAnimate`·`motionSample`·`rotationDeg` 를 실제로 둔다. 확인 1~8 답은 아래 「확인 기록」 에 있다. 화면·연출·이벤트는 바뀌지 않는다.
- 지금 판정할 것:
  - 확인 7 의 답이 S4a 표와 다르다. S4a 는 브라우저 실행기가 「없다」 고 봤지만 루트 `package.json:24` 에 `playwright` 가 있고 CI `CIC-0002` 가 인수 시험 앞에서 Chromium 을 받는다(`.github/workflows/ci.yml:87-88`). 기본 갈래(`context/TASK-0a.md` 6절 확인 7)대로 실행기 이름과 명령만 적고 TC 번호·기준은 바꾸지 않았다. AC-001·004 를 그 실행기로 옮길지는 TASK-0d(QA)가 테스트 계획 1절을 보고 정한다(ADR-0056 N절 확인 7).
  - `motionSample` 의 반환 타입이 6절 이름 `MotionSample` 과 다르다. 6절이 적은 `MotionSample` 은 `gauge.ts:13` 의 평평한 `{ x, y, z }` 라서 `window.dispatchEvent` 에 넘길 수 없다. 기본 갈래(같은 파일 6절 「확인 2(시험 도움)」)대로 `devicemotion` 이벤트 꼴을 내고 그 타입을 `DeviceMotionSample` 로 export 했다(`apps/web/test-support/omikuji.ts`).
- 남은 위험:
  - `@/test-support/omikuji` 를 jsdom 시험에서 불러오면 그 모듈이 import 하는 `@/lib/__tests__/sqliteD1` 이 불러오는 순간 `The URL must be of scheme file` 로 던진다. 인수 시험은 `vi.mock("@/lib/__tests__/sqliteD1", …)` 로 이를 피한다(예: `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx:53`). TASK-0d 가 시험 도움 셋을 쓸 때도 같은 대체가 있어야 한다. 이 task 의 export 시험도 같은 대체를 둔다.
  - `motionSample` 은 이벤트를 내고 `shake-tilt.ts` 함수는 `gauge.ts` 의 평평한 `MotionSample` 을 받는다. TASK-1 의 기울임 시험(세기 경계 m 2·18·10)은 함수에 넘길 평평한 표본을 따로 만든다. `motionSample` 은 화면에 센서 이벤트를 보낼 때 쓴다.
  - 확인 기록의 시간 값 시험 목록에 S4a 목록 밖 파일 하나(`test/acceptance/epic-20261119-i2/tc-017-reduced-motion-effects.test.tsx`)가 더 나왔다. 고치는 일은 TASK-2(QA) 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 확인 기록

ADR-0056 N절 확인 1~8 의 답이다. 근거는 cut base `origin/epic/svg-css-8-280ms`(`736327d0`) 의 파일·줄이다.

| 확인 | 답 | 근거 | 고른 기본 갈래 |
|---|---|---|---|
| 1 | S4a 와 같다. `SHAKE_ANGLE_DEG: 8`, `SHAKE_PERIOD_MS: 280`, `SHAKE_JOLT_PX: 2`, `SHAKE_MIN_CYCLES: 4`, `PULL_RISE_PX: 52`, `PULL_RISE_MS: 560`, `PULL_HOLD_MS: 700`. ADR-0047 6절 값과 같아 상류 결함은 없다 | `apps/web/components/omikuji/draw-stage.ts:9-17` | 값이 같아 갈래를 탈 일이 없다. 뒤 task 는 6절 새 값(`SHAKE_MIN_CYCLES: 2` 등)을 쓴다 |
| 2 | 훅 `useShakeSensor` 가 `devicemotion` 을 듣는다(패널 밖 훅). `sampleOf` 가 `acceleration ?? accelerationIncludingGravity` 를 평평한 `MotionSample { x, y, z }` 로 바꾼다. 어느 칸에서 왔는지는 표본에 남지 않는다 | `apps/web/components/omikuji/use-shake-sensor.ts:16-20`·`:33-43`, `apps/web/components/omikuji/gauge.ts:13-17` | `shake-tilt.ts` 함수는 `gauge.ts` 의 `MotionSample` 을 받는다. 중력 포함 표본을 가르는 선택 칸(예: `gravity?: true`)을 `MotionSample` 에 더하고 `sampleOf` 가 채우는 일은 TASK-1 몫이다(ADR-0056 2.1). 시험 도움 `motionSample` 은 `gravity` 면 `accelerationIncludingGravity` 에만 값을 싣고 `acceleration` 은 null 로 둔다 |
| 3 | 산통 Key 는 감싼 `div` 에 있다(`data-stage`·`data-motion`·인라인 `style` 변수). 지금 흔들림 키프레임은 안쪽 SVG `g.bucket-body` 에 걸린다 | `apps/web/components/omikuji/PullBucket.tsx:48`(Key `div`), `:51`(`g.bucket-body`), `:69`(`pulled_stick` 의 `g.bucket-pulled`) | Key 요소인 감싼 `div` 를 돌린다. 확정 뒤 흔들림 키프레임은 지금 자리(`g.bucket-body`)에 두고 `--shake-angle` 을 읽게 해도 된다(ADR-0056 2.1·2.2) |
| 4 | 전역 CSS `globals.css` 의 `.bucket-body`·`.bucket-pulled` 규칙과 `@keyframes bucket-shake`(`--bucket-angle`)·`@keyframes bucket-rise`(`--bucket-rise`). 움직임 줄이기에서는 둘 다 `animation: none`. 값은 `PullBucket.tsx` 의 `motionVars` 가 CSS 변수로 넘긴다 | `apps/web/app/globals.css:264-302`(규칙·키프레임), `:304-309`(줄이기), `apps/web/components/omikuji/PullBucket.tsx:36-43`(`motionVars`) | `--shake-angle` 은 `motionVars` 처럼 Key `div` 인라인 style 변수로 넘기면 `g.bucket-body` 키프레임이 상속해 읽는다. 바꾸는 일은 TASK-1 몫이다 |
| 5 | `OmikujiResult` 는 서버 컴포넌트다(`"use client"` 없음). 판 `figure data-ux-key=result_art` 가 63-88행, 그 아래 풀이(`reading` 89행)·`today_task`(92행)·저장 묶음 `OmikujiResultActions`(95행)·다시 뽑기(96-106행)·본편 길 묶음(107-114행)이 `main` 안에 형제로 놓인다. `OmikujiDrawTracker` 는 `"use client"` 컴포넌트로 `main` 맨 앞 서비스 이름 줄 다음(56행)에 있고 아무것도 그리지 않는다 | `apps/web/components/omikuji/OmikujiResult.tsx:54-115`, `apps/web/components/omikuji/OmikujiDrawTracker.tsx:1` | 서버 컴포넌트가 클라이언트 Provider 를 그리고 그 children 으로 서버 렌더 요소를 넘기는 꼴이 된다. Provider 에는 문자열 `resultPath` 만 넘긴다(함수 prop 을 넘기면 운영 렌더가 실패한다는 주석, `OmikujiResult.tsx:8-9`). 감싸는 일은 TASK-1 몫이다 |
| 6 | 이벤트 이름은 타입 `AnalyticsEventName = keyof AnalyticsEventParamMap` 로만 막고 GA4 예약 이름을 거부하는 런타임 검사는 없다. `page_view` 는 표에 없다(`type_page_view` 만 있다). `sanitizeEventParams` 는 허용 값 목록이 없는 키를 null 로 거른다. 그래서 `page_location` 같은 자유 문자열을 받지 못한다. `sanitizePageUrl(href, siteOrigin)` 은 인자가 둘이다. `client.ts` 의 `send()` 는 모든 이벤트에 `page_location`·`page_referrer`·`page_title` 을 덧붙이고 `page_location` 이 이벤트 값(`...clean`)보다 뒤라 이긴다. GA4 `config` 는 `send_page_view: false` 라 자동 `page_view` 가 없다 | `apps/web/lib/analytics/events.ts:34`·`:50`·`:68`·`:70-98`·`:116-133`·`:141-163`(거르는 자리 `:153-154`)·`:168-182`, `apps/web/lib/analytics/client.ts:46-60`(덧붙이는 자리 `:53-58`)·`:98`(`trackEvent`), `apps/web/components/analytics/AnalyticsLoader.tsx:47-48`, `apps/web/components/analytics/TrackOnMount.tsx:13` | `page_view` 를 이벤트 표에 더하는 일과 `sanitizeEventParams` 가 `page_location` 을 주소 정리 규칙으로 받게 하는 일은 TASK-1 몫이다(ADR-0056 2.6). `send()` 가 `page_location` 을 덮어쓰므로 트래커가 보낸 값과 실제 전송 값이 같은 정리 규칙을 타야 한다는 점을 TASK-1 이 함께 본다 |
| 7 | S4a 와 다르다. 있다. 루트 개발 의존성에 `playwright`(`^1.63.0`)와 `@axe-core/playwright` 가 있다. CI `CIC-0002 acceptance` 가 인수 시험 앞에서 `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 으로 Chromium 을 받고 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돈다. 주석은 폭·위치를 재는 인수 시험이 실제 Chromium 을 띄운다고 적는다(ADR-0054 7절 명령 2). `apps/web/package.json` 에는 없다 | `package.json:20`·`:24`, `.github/workflows/ci.yml:84-92`, `scripts/smoke.mjs:18` | 실행기 이름(Playwright Chromium)과 명령(위 둘)만 적는다. TC 번호·기준은 바꾸지 않는다(테스트 계획 1절). AC-001·004 를 그 실행기로 둘지는 TASK-0d 가 정한다 |
| 8 | 없다. `apps/web/package.json` 의 `dependencies`·`devDependencies` 에 lottie·rive·three·gsap·framer-motion·motion·anime 이름이 0건이다 | `apps/web/package.json:28-37`(`dependencies`), `:38-54`(`devDependencies`) | `omikuji motion adds no dependency` 의 기준은 지금 목록 그대로다 |

### 시간 값을 글자로 단언하는 시험

1120·1260·560·700·`SHAKE_MIN_CYCLES`·`PULL_HOLD_MS`·`PULL_RISE_MS`(그리고 그 합에서 나온 1680·2380)를 글자로 단언하는 시험이다. `apps/` 아래 `*.test.*` 와 `test/acceptance/`·`integration_test/acceptance/` 를 훑었다. `integration_test/acceptance/` 에는 없다.

엔지니어 소유(`apps/`, TASK-1 이 고친다):

| 파일 | 시험 이름 | 단언 |
|---|---|---|
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts:144-145` | `omikuji draw stage reducer` | `pullDurationMs('full')` 1260, `('reduced')` 700 |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts:149` | `omikuji shake end delay` | `shakeEndDelayMs` 표 `[1120, 1119, 0, 279, 240]` |
| `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:110-117` | 꾹 눌러 뽑고 응답이 바로 오면 요청 뒤 1120ms 가 되는 순간 통이 서고 막대 하나가 올라온다 | 1119·1120 |
| `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:120-128` | 꾹 눌러 뽑고 응답이 바로 오면 요청 뒤 2380ms 가 되는 순간 결과 주소로 한 번만 간다 | 1120·2379·2380 |
| `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:132-142` | 응답이 요청 뒤 1500ms 에 오면 흔들림이 1680ms 까지 이어진 뒤 막대가 올라온다 | 1679·1680 |
| `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:146-158` | 움직임 줄이기를 켜고 뽑으면 흔들림 없이 응답 때부터 막대만 700ms 보인 뒤 결과 주소로 간다 | 300·999·1000(응답 300 + 700) |
| `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:175-190` | 서버 오류 뒤 다시 시도를 누르면 흔들림 없이 막대가 올라와 1260ms 뒤 결과 주소로 간다 | 1259·1260 |

QA 소유(`test/acceptance/`, TASK-2 가 고친다):

| 파일 | 시험 이름(TC) | 단언 |
|---|---|---|
| `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx:81`·`:189-191` | TC-epic-20261119-009 | `STAGE_MOTION.SHAKE_MIN_CYCLES` 4, `PULL_RISE_MS` 560, `PULL_HOLD_MS` 700 머리 단언, `PULL_TOTAL = 560 + 700` |
| `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx:73`·`:161` | TC-epic-20261119-010 | `STAGE_MOTION.PULL_HOLD_MS` 700 머리 단언 |
| `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx:91` | TC-epic-20261119-011 | `PULL_TOTAL = 560 + 700` |
| `test/acceptance/epic-20261119-i2/tc-014-stage-timeline.test.tsx:79`·`:165-166` | TC-epic-20261119-i2-014 | 머리 `MIN_SHAKE` 1120, `PULL_TOTAL` 1260 |
| `test/acceptance/epic-20261119-i2/tc-015-effects-at-done.test.tsx:99`·`:296-297` | TC-epic-20261119-i2-015 | 머리 1120·1260 |
| `test/acceptance/epic-20261119-i2/tc-016-effects-off-failure.test.tsx:95`·`:296-297` | TC-epic-20261119-i2-016 | 머리 1120·1260 |
| `test/acceptance/epic-20261119-i2/tc-017-reduced-motion-effects.test.tsx:89`·`:263` | TC-epic-20261119-i2-017 | 머리 `PULL_REDUCED` 700. S4a 목록 밖이다 |
| `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx:88-90`·`:185-187` | TC-epic-20261119-i3-007 | 머리 1120·1260·700 |

S4a 가 더 본 파일(`context/TASK-0a.md` 5절)은 모두 위 두 표에 들어 있다.

### 6절 새 심볼 상태

`context/TASK-0a.md` 4절 표와 같다. export 시험 `EXPORT_TABLE` 이 같은 표를 들고 있다.

| 심볼 | 파일 | 상태 |
|---|---|---|
| `TILT_MOTION` | `shake-tilt.ts` | 실제(상수) |
| `shakeMagnitude`·`shakeStrength`·`liveTiltDeg` | `shake-tilt.ts` | 스텁(0) |
| `restDue` | `shake-tilt.ts` | 스텁(false) |
| `TiltHistory`·`createTiltHistory` | `shake-tilt.ts` | 스텁(`push` 아무것도 안 함, `peakWithin` null) |
| `confirmShakeAngleDeg` | `shake-tilt.ts` | 스텁(`STAGE_MOTION.SHAKE_ANGLE_DEG` 8) |
| `MOTION_BUDGET_MS` | `draw-stage.ts` | 실제(2380) |
| `STICK_PULL_KEYFRAMES`·`STICK_PULL_TIMING` | `draw-stage.ts` | 스텁(`[]`, `{ duration: 0 }`) |
| `StickPullPhase`·`stickPullPhases` | `draw-stage.ts` | 타입·스텁(`[]`) |
| `plannedRevealMs` | `draw-stage.ts` | 스텁(0) |
| `PaperState`·`PAPER_UNFOLD`·`FOLD_KEYFRAMES`·`FOLD_TIMING`·`CLIP_KEYFRAMES`·`REVEAL_KEYFRAMES`·`FRESH_UNFOLD_KEY` | `paper-unfold.ts` | 실제(상수) |
| `rememberFreshUnfold` | `paper-unfold.ts` | 스텁(아무것도 안 함) |
| `takeFreshUnfold` | `paper-unfold.ts` | 스텁(false) |
| `initialPaperState` | `paper-unfold.ts` | 스텁('open') |
| `paperTimeline` | `paper-unfold.ts` | 스텁(`[]`) |
| `UX_KEY_FOLD_SECOND`·`UX_KEY_FOLD_THIRD`·`SVG_CSS_8_280MS_KEYS` | `ux-key.ts` | 실제(상수). `EPIC_20261119_I2_KEYS` 에 넣지 않았다 |
| `OmikujiRevealProvider`·`OmikujiPaperFigure`·`OmikujiRevealGroup` | `OmikujiReveal.tsx` | 스텁. 어디서도 그리지 않는다 |
| `omikujiPageLocation`·`OmikujiPageViewTracker` | `OmikujiPageViewTracker.tsx` | 스텁(`''`, null). 어디서도 그리지 않는다 |
| `stubAnimate`·`motionSample`·`rotationDeg` | `apps/web/test-support/omikuji.ts` | 실제. `motionSample` 반환 타입은 `DeviceMotionSample`(위 판정 요약) |

`CLIP_KEYFRAMES` 는 6절이 값 셋만 적어 칸 이름을 WAAPI 의 `clipPath` 로 골랐다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| `2d741b4a` (shake-tilt·paper-unfold 스텁) | V5 범위 안 · 게이트 래퍼 green | 사용 안 함(qmd MCP 연결 실패. 파일 단위 grep 으로 좌표를 잡았다) | 해당 없음(스텁) | 아래 export 시험이 본다 |
| `08333cd0` (draw-stage export·ux-key·새 컴포넌트 둘) | V3 충족 · `git diff --stat` 대상 파일 출력 빈 값, `draw-stage.ts` 지운 줄 0 | 사용 안 함 | 해당 없음(스텁) | 아래 export 시험이 본다 |
| 마지막 커밋 (시험 도움·export 시험·이 기록) | V4 충족 · 위 「확인 기록」 8줄과 시간 값 시험 두 표. V1 충족 · `gate_verify.sh --base origin/epic/svg-css-8-280ms` green. V5 충족 · `git diff --name-only` 가 범위 안 9개뿐. V2 충족 · `gate_verify.sh --only apps/web/test-support/__tests__/adr-0056-exports.test.ts` green(23건, 건너뜀 0). V3·V5 는 PR 전 `git diff` 로 확인 | 사용 안 함 | 시험 도움 셋을 넣기 전에 같은 시험을 돌려 9건 red(`motionSample is not a function` 등)를 봤다 | 테스트: `apps/web/test-support/__tests__/adr-0056-exports.test.ts`<br>테스트 이름: ADR-0056 6절 공개 이름(export 줄·겹침·클라이언트 경계·함수 여부·시그니처), ADR-0056 실제 상수의 값(5건), 시험 도움 stubAnimate(2건)·rotationDeg(2건)·motionSample(3건)<br>케이스 판단: 스텁 반환값은 단언하지 않는다(task V2). 시험 도움은 TC 머리 단언이 기대는 성질만 본다<br>모킹: `@/lib/__tests__/sqliteD1` 하나(jsdom 에서 불러오는 순간 던져서)<br>주석 문체: 한국어 평서문 |

## N. Notes

- 처음 jsdom 시험이 `@/test-support/omikuji` 를 불러오다 `sqliteD1.ts:25` 에서 던졌다. 탐침으로 시험 위치와 무관함을 확인했고 인수 시험의 `vi.mock("@/lib/__tests__/sqliteD1", …)` 를 따라 고쳤다. 탐침 파일은 지웠다.
