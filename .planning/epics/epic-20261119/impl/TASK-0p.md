<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261119
task-id: TASK-0p
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-0p.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0p 인수 테스트 (QA)

## 판정 요약

- 만드는 것: 테스트 계획의 자동 TC 열여섯을 `test/acceptance/epic-20261119/` 의 시험 파일 열네 개(TC 004·007·008 은 한 파일)와 공용 support 셋으로 쓴다. 시험 도우미 `rollFor`·`randomForRoll` 은 `apps/web/test-support/omikuji.ts` 에 더한다. 앱 코드는 건드리지 않는다.
- 지금 판정할 것:
  1. TC-006 은 요소를 Key 대신 보이는 문구와 `role` 로 찾는다. 원문(context/TASK-0a.md 4절 TC-006)은 `e.01.hold_draw` 를 말한다. 그러나 스텁 패널의 Key 는 앞 증분 값이라 새 Key 로 찾으면 red 가 된다. task V3 는 TC-006 을 green 으로 정했으므로 이 쪽을 택했다. 새 Key 의 존재는 TC-002·009 가 본다.
  2. `stubMatchMedia` 는 새로 만들지 않는다. 앞 증분 `installMatchMedia({ reduceMotion })` 이 같은 일을 한다(task 2절 허용). `coarsePointer` 는 `installMotion` 문맥이 이미 낸다.
  3. TC-005 (라)의 문장이 모호하다. 「앞 문턱을 넘겨 한 번에 보내 2배를 넘기는 경우」로 읽는다. 새 렌더에서 `2×BASE` 만큼의 표본을 쉬지 않고 연속으로 보내 요청이 정확히 1건인지 본다.
  4. TC-011 의 서버 오류(500)는 가짜 서버에 그 모드가 없다. 시험 도우미가 `fetch` 를 한 겹 감싸 첫 발급 요청에만 500 을 낸다. 이어지는 요청은 실제 가짜 서버로 넘긴다.
  5. task V1 은 「인수 테스트가 스텁 대상으로 컴파일된다」 고 말한다. 그러나 인수 경로는 어느 tsconfig 범위에도 없어 `typecheck` 는 `apps/web/test-support/omikuji.ts` 만 본다. 인수 파일의 컴파일은 V3 의 「import 오류 0」 이 대신 본다.
- 남은 위험: TC-013 은 쓰는 시점에 green 일 수 있다. 앱이 `gtag('config', …, { page_location })` 로 경로를 이미 알리기 때문이다. 그러면 task N절대로 `needs_human` 이다. TC-015·017 도 같은 후보지만 새 Key 에 기대므로 red 가 맞다. 연출 시각표(TC-009~011)는 가짜 시계 한 칸 차이로 어긋나기 쉽다. 시험이 `t0` 를 `fetch` 호출 시각으로 직접 잰다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: TASK-0a 스텁이 머지된 `origin/epic/epic-20261119` 에서 자른 worktree 다. 스텁 export 이름은 context/TASK-0a.md 1절과 같다(`gauge.ts`·`grades.ts`·`draw-stage.ts`·`PullBucket.tsx`·`calm.ts`·`use-reduced-motion.ts` 를 Grep 으로 확인했다). 구현 본문은 읽지 않았다.
- A2: 쓰기 범위는 `test/acceptance/epic-20261119/` 와 `apps/web/test-support/` 뿐이다. 앞 증분 도우미는 import 만 하고 고치지 않는다.
- A3: `rollFor`·`randomForRoll`·`stubMatchMedia`·`stubGtag` 는 현재 `apps/web/test-support/omikuji.ts` 에 없다(Read 확인). `rollFor`·`randomForRoll` 만 더한다. 이 표는 `OMIKUJI_GRADE_WEIGHTS` 가 아니라 파일 안 독립 구간표를 쓴다. 스텁의 가중치가 옛 값이라서다.
- A4: 시험 하나가 TC 하나이고 `it` 도 하나다. 관측 항목은 앞 증분 `runSteps`(`omikuji-draw-i5/support/helpers.ts`)로 묶어 부분 통과 `it` 을 만들지 않는다. user-event·skip·todo 는 쓰지 않는다.
- A5: `shakeStep` 은 첫 표본을 기준으로만 삼고 이후 표본마다 `hypot` 차이에서 `SHAKE_NOISE_FLOOR`(3)를 뺀 양을 쌓는다(`gauge.ts` Read 확인). 그래서 `feedShake(total)` 은 표본 `total + 1` 개다. 짝수 번째는 `(0, my, mz)` 이고 홀수 번째는 `(3 + 1, my, mz)` 다. `my`·`mz` 는 두 표본에서 같은 상수라 차이가 정확히 0 이다. 센서 표식 값(`7.123456`·`-3.654321`)은 이 두 축과 `rotationRate` 에 싣는다. 이렇게 하면 부동소수점 오차 없이 표본마다 정확히 1 이 쌓인다.
- A6: 가짜 타이머는 앞 증분 `useFakeClock()`(`Date`·`performance`·`setTimeout`·`requestAnimationFrame` 가짜)을 쓴다. 연출 기준 `t0` 는 가짜 서버로 가는 첫 발급 `fetch` 가 불린 순간의 `Date.now()` 다. 시험이 `fetch` 를 감싸 그 값을 적는다. 시각 이동은 앞 증분 `advanceMs`(`advanceTimersByTimeAsync` 를 `act` 로 감쌈)로 한다.
- A7: 새 Key 는 레지스트리 값을 시험 안 상수로 글자째 쓴다. `uxKeyE20261119` 는 import 하지 않는다. 옛 Key 문자열은 이 에픽 시험 소스에 쓰지 않는다. 앞 증분 support 의 `k4`·`o3`·`old01` 도 쓰지 않는다. 문자열 `ux.omikuji_draw_i` 와 정규식으로 맞는 글은 한 줄도 두지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/omikuji.ts` | 수정 | `rollFor`·`randomForRoll` 을 더한다. 기존 export 의 시그니처는 그대로다 | read |
| `test/acceptance/epic-20261119/support/constants.ts` | 신규 | 독립 상수: 시각·단계·확률표·구간표·레지스트리 32개·Key·문구·`expectedGauge`·`shakeAmps` | read |
| `test/acceptance/epic-20261119/support/modules.ts` | 신규 | `vi.mock` 팩토리용 모듈 대역을 앞 증분 `omikuji-draw-i5/support/modules.ts`·`navigation.ts` 에서 다시 내보낸다 | read |
| `test/acceptance/epic-20261119/support/kit.ts` | 신규 | jsdom 전용 도우미 묶음. 앞 증분 `omikuji-draw-i5/support/{browser,ui,ga4,fake-server,world,helpers}.ts` 를 다시 내보내고 새 도우미를 더한다 | read |
| `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` | 신규 | TC-001 (node) | read |
| `test/acceptance/epic-20261119/tc-004-007-008-odds-gauge.test.ts` | 신규 | TC-004·007·008 (node) | read |
| `test/acceptance/epic-20261119/tc-002-keys-render.test.tsx` | 신규 | TC-002 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx` | 신규 | TC-017 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-005-shake-threshold.test.tsx` | 신규 | TC-005 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-006-hold-baseline.test.tsx` | 신규 | TC-006 (jsdom, baseline green) | read |
| `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx` | 신규 | TC-009 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx` | 신규 | TC-010 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx` | 신규 | TC-011 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx` | 신규 | TC-012 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-013-page-view.test.tsx` | 신규 | TC-013 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-014-share-events.test.tsx` | 신규 | TC-014 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-015-saju-cta.test.tsx` | 신규 | TC-015 (jsdom) | read |
| `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` | 신규 | TC-016 (jsdom) | read |

실재를 확인한 import 대상(전부 Read 또는 Grep 으로 봤다): `test/acceptance/omikuji-draw-i5/support/{constants,helpers,ui,ga4,fake-server,world,modules,navigation,browser,tc4to9}.ts`, `omikuji-draw-i4/support/*`, `omikuji-draw-i3/support/*`, `omikuji-draw/support/browser-doubles.ts`, `epic-20261102/support/consent-render.ts`, `apps/web/lib/analytics/__tests__/gtag-probe.ts`. 앱 쪽은 `@/components/omikuji/{gauge,draw-stage,OmikujiDrawPanel,copy}`, `@/server/omikuji/{grades,random,verses,handle-draw}`, `@/app/[locale]/omikuji/{result/[day]/[n],s/[shareId]}/page` 를 이름으로만 쓴다.

**손대지 말 것**: 앞 증분 `test/acceptance/omikuji-draw*/` 전부와 `apps/web/test-support/omikuji.ts` 의 기존 export(`createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`·`stubAudio`·`hyungPoolWithClosings`·`stubMonetizationMode`·`HOLD_ADVANCE_MS`). 앱 코드 전부.

## 3. Commit 로드맵

시험 파일은 길어서 줄 수 상한(200줄)을 TC 군집 단위로 푼다(task 지시). 파일 수 상한 5는 지킨다. 각 batch 는 승인 뒤 `epic/epic-20261119` 로 올릴 수 있는 한 책임이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 도우미와 integration TC(001·004·007·008) | `apps/web/test-support/omikuji.ts`, `test/acceptance/epic-20261119/support/constants.ts`, `test/acceptance/epic-20261119/support/modules.ts`, `test/acceptance/epic-20261119/tc-001-calm-source.test.ts`, `test/acceptance/epic-20261119/tc-004-007-008-odds-gauge.test.ts` | `corepack pnpm typecheck`. 두 시험 파일을 vitest 로 돌려 네 TC 가 모두 assertion 으로만 실패하는지 본다. 결함 종류(경계값·단위 변환·판정 순서)를 새로 쓰는 것은 시험뿐이라 새 테스트 파일은 위 둘이다 |
| 2 | 정적 화면 TC(002·017) | `test/acceptance/epic-20261119/support/kit.ts`, `test/acceptance/epic-20261119/tc-002-keys-render.test.tsx`, `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx` | 두 파일을 돌려 assertion 실패만 나는지 본다(TC-017 이 green 이면 남은 위험 2번) |
| 3 | 입력 TC(005·006) | `test/acceptance/epic-20261119/support/kit.ts`, `test/acceptance/epic-20261119/tc-005-shake-threshold.test.tsx`, `test/acceptance/epic-20261119/tc-006-hold-baseline.test.tsx` | 005 는 assertion 실패이고 006 은 green 이다 |
| 4 | 연출 시각표 TC(009·010) | `test/acceptance/epic-20261119/support/kit.ts`, `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`, `test/acceptance/epic-20261119/tc-010-reduced-motion.test.tsx` | 두 TC 가 assertion 으로만 실패한다. 스텁 reducer 가 상태를 그대로 돌려줘도 던지지 않는지 본다 |
| 5 | 연출 실패·재시도 TC(011) | `test/acceptance/epic-20261119/support/kit.ts`, `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx` | assertion 실패만 난다 |
| 6 | 이벤트 TC(012·013) | `test/acceptance/epic-20261119/support/kit.ts`, `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx`, `test/acceptance/epic-20261119/tc-013-page-view.test.tsx` | 012 는 assertion 실패이고 013 은 green 일 수 있다. green 이면 `V3 판정 방법: 결과 JSON 을 testcase 이름으로 견준다` 로 가르고 `needs_human` 으로 올린다 |
| 7 | 이벤트 TC(014·015·016) | `test/acceptance/epic-20261119/tc-014-share-events.test.tsx`, `test/acceptance/epic-20261119/tc-015-saju-cta.test.tsx`, `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` | 세 TC 가 assertion 으로만 실패한다. 마지막에 전체 V1~V6 을 돌린다 |

**TC 별 시험 설계 요약** (원문은 `context/TASK-0a.md` 4절 해당 TC 제목 줄 아래. 복사하지 않는다)

| TC | 파일 | 진입점과 방법 | red 사유(스텁 기준) |
|---|---|---|---|
| 001 | tc-001 | `node:fs` 로 `REPO_ROOT` 아래만 읽는다. 컴포넌트 `.ts`·`.tsx`(`__tests__`·`ux-key.ts` 제외)와 세 라우트 `page.tsx` 와 `tailwind.config.*` 를 훑는다. 정규식 둘·`data-calm` 개수·`calm.ts` 상수 셋·`calm`+`8px` 줄을 본다 | `data-calm` 0건·토큰 없음 |
| 004 | tc-004-007-008 | `gauge.ts` 상수와 `shakeStep` 에 `shakeAmps(total)` 표본을 접어 `expectedGauge(total, 2×BASE)` 와 견준다. `holdGauge` 는 0·절반·전부 | `SHAKE_TARGET_FACTOR` 가 1 이라 99·100 이 어긋남 |
| 007 | 같은 파일 | `grades.ts` 의 가중치·백분율·`validateGradeWeights`·`gradeForRoll`. 기대값은 파일 안 독립 표(`EXPECT_PERCENT`×1000)와 구간 경계 14개. 틀린 표 둘(흉 합 71000·소수 5625.5)은 위반 줄이 있어야 한다. 범위 밖 `-1`·`100000`·`1.5` 는 `RangeError` | 스텁 가중치가 옛 값 |
| 008 | 같은 파일 | `drawOutcome(createSeededRandom(20261119))` 십만 번을 센다(±1%p·합 100000·흉 70000±1000). 같은 시드 50번 두 열 동일. `drawOutcome(randomForRoll(rollFor(g)))` 일곱 단계. `rollFor` 값은 독립 구간표 안. `uniformInt(randomForRoll(r), 100000) === r` 를 전제 머리에서 먼저 본다 | `drawOutcome` 이 옛 표를 쓴다 |
| 002 | tc-002 | `renderPanel({remaining:3})`·`renderResult`·`renderOmikujiSharedPage`. 레지스트리 32개를 시험 안 상수로 두고 길이·중복을 먼저 본다. 세 화면의 Key 개수·`video`·인라인 폭·`role="alert"`·레지스트리 밖 Key 를 본다. `data-calm` 은 패널 단독 렌더라 건너뛴다(원문 허용) | 새 Key 요소 없음 |
| 005 | tc-005 | `installMotion('available-android')`·`useFakeClock`·`fakeServer`. `E_SHAKE` 를 누르고 `feedShake` 로 `BASE`·`2×BASE−1`·`+1` 을 보낸다. 요청 수·`E_WAIT`·본문 키 하나·표식 값 0 | 문턱이 1배라 `BASE` 에서 요청 |
| 006 | tc-006 | 센서 `none` 과 `denied-ios` 두 문맥. 「꾹 눌러서 뽑기」 문구의 `button` 과 `role="progressbar"` 로 찾는다. `pressHold` 로 `HOLD_ADVANCE_MS` 절반 후 뗌(0건)·전부(1건)·5000ms 뒤 `replaceSpy` 1번 | green 이 정상 |
| 009 | tc-009 | `E_BUCKET`·`E_STICK`·`E_WAIT` 의 `data-stage`·`data-motion` 을 `t0` 상대 시각 `+1119`·`+1120`·`+2379`·`+2380` 에서 읽는다. 느린 응답은 `t0+1500` 에 `release()`. 흔들기 경로도 같다. `video` 0·막대 최대 1·단계 이름 일곱 글자 없음 | 스텁 reducer 가 `idle` 고정 |
| 010 | tc-010 | `installMotion` 뒤 `installMatchMedia({reduceMotion:true})`. `t0+299`·`+300`·`+999`·`+1000` 을 본다. 통과 후손의 `animation`·`transition`·`transform` 인라인 선언과 `animate-` 클래스 수 0. 끝으로 `reduceMotion:false` 새 패널의 `data-motion` | `data-stage` 가 `idle` 고정 |
| 011 | tc-011 | `scriptedFetch` 로 첫 발급만 500. `offline` 모드 별도. 다시 시도는 `net='hold'` 로 누른 직후 `idle`+`E_WAIT` 를 보고 풀어 `pull` 을 본다. 소진은 같은 날 3건을 시드해 실제 409 를 받는다. 요청 키 동일성은 본문 JSON | 단계 표시가 없어 `idle` 단언 실패 |
| 012 | tc-012 | `installGa4`·`drawVia`(새 Key)·`renderResult`. 연출 중 0건·첫 렌더 뒤 1건 `{grade,draw_index,input,visit}`·새로고침·같은 날 둘째·다음 날·지난 날짜 0건·거부 문맥. 기대 키 집합은 파일 안 독립 상수 | 새 Key 로 버튼을 못 찾음 |
| 013 | tc-013 | `window.history.replaceState` 로 경로를 정하고 `renderWithConsent`. 호출 기록은 `probe.calls` 가 비면 `window.dataLayer` 를 읽는다(`ga4-privacy.test.tsx` 와 같은 방법). `event/page_view` 와 `config` 의 `page_location`·`page_path` 에서 경로를 뽑는다. 허용·거부·보류 후 허용 | 이미 green 일 수 있다 |
| 014 | tc-014 | `placeResultDoubles`·`installGa4`·`reveal`. 새 Key `E_SAVE`·`E_SHARE`·`E_COPY`·`E_SAVE_STATUS`. 아홉 경우(가~자)와 거부 문맥(차)를 한 `it` 에서 `runSteps` 로 | 새 Key 요소 없음 |
| 015 | tc-015 | 결과 화면 `E_MAIN`·`reveal`·`fireEvent.click`. 결제 화면은 `i5 task1-events.test.tsx` 의 `mountFlow` 방식과 같은 모듈 대체를 쓴다. 이벤트 순서는 `EventLog` 로 이동 기록과 견준다 | 새 Key `E_MAIN` 없음 |
| 016 | tc-016 | 세 화면을 모아 이벤트 키 집합·값 표(독립 상수)·`FORBID` 값을 `JSON.stringify(params)` 에서 찾는다. 연출은 `advanceMs(5000)` 로 지난다 | 새 Key 로 버튼을 못 찾음 |
| 017 | tc-017 | 흉 셋과 `daeun` 을 렌더해 `BURN`·`PRICE`·`BUY_PARTS`·버튼 글·`E_TODAY`·`E_READING`·`E_MAIN` href 를 본다. `verseFor` 로 「오늘 해 볼 일」 을 읽는다 | 새 Key `E_TODAY` 없음 |

도우미 사양(구현 batch 가 따른다):

- `rollFor(grade)`: 파일 안 구간표(`daeun [0,3750)`·`jungun [3750,9375)`·`soun [9375,18750)`·`botong [18750,30000)`·`sohyung [30000,72000)`·`junghyung [72000,93000)`·`daehyung [93000,100000)`)에서 `Math.floor((lo + hi) / 2)` 를 낸다.
- `randomForRoll(roll, verseRoll = 0)`: 첫 호출은 `roll` 을 내고 이후 호출은 `verseRoll` 을 낸다.
- `kit.ts`: `one(root, key, label)`(개수 1 단언)·`feedShake(total, marks?)`(A5 식)·`captureT0(server)`(발급 `fetch` 의 `Date.now()` 를 적음)·`advanceTo(absMs)`·`scriptedFetch(server, plan)`(`trackRestore` 로 걷힘)·`drawVia(...)`(새 Key 로 한 번 뽑고 결과 주소를 냄)·`ga4Calls(probe)`.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `corepack pnpm typecheck` 를 batch 1 과 마지막에 돌린다. 닿는 것은 `omikuji.ts` 의 새 export 이고 인수 파일 컴파일은 V3 의 import 오류 0 이 본다 | `corepack pnpm typecheck` 가 오류 0건이다. 인수 테스트가 스텁 대상으로 컴파일된다(gate 층: static). |
| V2 | 7 | unit | `corepack pnpm test --exclude '**/acceptance/**'` 를 마지막 batch 뒤에 돌려 green 인지 본다. `omikuji.ts` 의 새 export 가 기존 시험을 깨지 않는지가 대상이다 | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit). |
| V3 | 1 | integration | `corepack pnpm test test/acceptance/epic-20261119 --reporter=json --outputFile.json=/tmp/epic-20261119-0p.json`. JSON 의 testcase 이름으로 001·004·007·008 이 실패이고 실패 사유가 모두 `AssertionError` 인지 본다 | `corepack pnpm test test/acceptance/epic-20261119` 를 돌리면 TC-001·002·004·005·007~017 이 assertion 으로 실패한다(red-first, 컴파일 오류·`import` 오류가 아니다). TC-006 은 승인된 테스트 계획이 `baseline: green` 을 단 TC 라 green 이다(게이트 층: integration·widget). |
| V3 | 2~7 | widget | 같은 명령의 JSON 으로 002·005·009~017 이 `AssertionError` 로 실패하고 006 이 통과하는지 본다. 셋을 따로 센다. 실패 사유에 `Failed to resolve import`·`TypeError`·`is not a function` 이 없는지 본다. skip·todo 0 이고 `TC-epic-20261119-` 로 시작하는 testcase 이름이 정확히 16 이다. 013·015·017 이 green 이면 `V3 판정 방법: 결과 JSON 을 testcase 이름으로 견준다` 로 가르고 `needs_human` 으로 올린다 | `corepack pnpm test test/acceptance/epic-20261119` 를 돌리면 TC-001·002·004·005·007~017 이 assertion 으로 실패한다(red-first, 컴파일 오류·`import` 오류가 아니다). TC-006 은 승인된 테스트 계획이 `baseline: green` 을 단 TC 라 green 이다(게이트 층: integration·widget). |
| V4 | 7 | static | JSON 또는 Grep 으로 `it` 이름 16개가 `TC-epic-20261119-<NNN>` 로 시작하고 task `authors` 의 열여섯과 일대일인지 본다. 파일 머리 첫 줄을 Read 해 001·004·007·008 파일이 `node` 이고 나머지가 `jsdom` 인지 본다 | TC 열여섯의 `it` 이름이 모두 `TC-epic-20261119-<NNN>` 로 시작하고 `authors` 줄의 TC 와 일대일이다. 파일 머리 환경 주석은 integration TC(001·004·007·008)가 `node`, widget TC 가 `jsdom` 이다. |
| V5 | 7 | static | `grep -rn "ux.omikuji_draw_i" test/acceptance/epic-20261119` 가 0건이다. 각 batch 끝에도 같은 명령을 돌린다 | `grep -rn "ux.omikuji_draw_i" test/acceptance/epic-20261119` 가 0건이다(이 에픽 시험은 옛 Key 를 글자째 쓰지 않는다). |
| V6 | 7 | static | `git diff --name-only origin/epic/epic-20261119` 의 모든 경로가 두 접두사 아래인지 본다. 각 batch 끝에도 돌린다 | `git diff --name-only epic/epic-20261119` 의 경로가 `test/acceptance/epic-20261119/` 와 `apps/web/test-support/` 아래에만 있다(앱 코드 변경 없음). |

## 5. 리스크·트레이드오프

- 리스크: `omikuji.ts` 는 앞 증분 시험이 많이 부르는 공용 도우미다. 대응: 새 export 둘만 더하고 기존 시그니처는 건드리지 않는다. 호출 수는 센 적 없고 이름이 새로워 충돌이 없다. graphify skip 사유: 시험 파일·도우미 신규 추가뿐이고 앱 코드 변경 없음(`omikuji.ts` 는 export 추가만이다. graphify MCP 는 worktree 에서 hook 이 막는다).
- 리스크: 가짜 시계 한 칸 차이로 `+1119`·`+1120` 경계가 흔들린다. 대응: `t0` 를 발급 `fetch` 시각으로 직접 재고 `advanceTo` 가 절대 시각으로 이동한다. 첫 구현 batch 가 경계 둘이 스텁에서 assertion 으로 실패하는지 본다.
- 리스크: 가짜 서버에 500 모드가 없다. 대응: `scriptedFetch` 가 첫 발급만 500 으로 답하고 이후는 실제 가짜 서버로 넘긴다. 500 본문 꼴을 앱이 읽는다면 구현 task 가 시험을 고친다(`{status:"error",code:"server_error"}` 로 쓴다).
- 리스크: TC-013 의 호출 형태(`event/page_view` 인지 `config` 인지)는 구현 task 확인 항목이다. 대응: 둘을 모두 읽는 `ga4Calls` 로 쓴다. 이미 green 이면 `needs_human`. 해결은 테스트 계획에 `baseline: green` 을 다는 S3 수정이다.
- 리스크: 요소를 Key 로 못 찾으면 `one()` 의 `expect` 가 AssertionError 를 던진다. 대응: 찾기는 반드시 `one()` 으로 해 예외가 아니라 단언 실패가 되게 한다. 스텁이 던지는 호출(예: `gradeForRoll` 범위 밖)은 try/catch 로 감싸 기대값과 비교한다.
- 리스크: TC-006 을 문구로 찾으므로 문구가 바뀌면 시험이 깨진다. 대응: UX 문구 표 값(「꾹 눌러서 뽑기」)을 시험 안 상수로 둔다. 이 문구는 앞 증분부터 같다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `corepack pnpm typecheck` 오류 0건 (`omikuji.ts` 의 새 export 둘이 범위에 든다)<br>V3(001·004·007·008) 충족 · integration `gate_verify.sh --only` 두 파일: 네 TC 모두 AssertionError 로 실패했고 `Failed to resolve import`·`TypeError`·`is not a function` 0건 (006 은 batch 3 몫이라 이 batch 밖)<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 `apps/web/test-support/omikuji.ts` 하나이고 untracked 는 `test/acceptance/epic-20261119/` 와 이 문서뿐이다 | skip: 시험 도우미에 export 둘(`rollFor`·`randomForRoll`)을 새로 더했고 기존 export 시그니처는 그대로다. 호출자가 없는 새 이름이라 영향 대상이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-007` 의 기대 백분율 일곱 값을 스텁의 옛 값(10·15·25·30·12·6·2)으로 임시 교체하고 `TC-epic-20261119-004` 의 `SHAKE_TARGET_FACTOR` 기대를 2 에서 1 로 임시 교체했다. 판별자 `grep -c "(2) 백분율 일곱 값이 표와 정확히 같다 단계 일곱 백분율\|SHAKE_TARGET_FACTOR: expected 1 to be 2"` 가 교체 전 4 이고 교체 후 0 이었다. 곧 원복했다. 원복 뒤 `git diff --stat HEAD` 는 `omikuji.ts` 하나뿐이다 | 테스트: `test/acceptance/epic-20261119/tc-001-calm-source.test.ts`·`tc-004-007-008-odds-gauge.test.ts` ← V3 — 케이스 4개 / 경계값 3(004·007·008)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 001 은 소스 규약 정적 검사라 다섯 종류 밖이고 task V3 가 요구했다<br>테스트 이름: 제목 4개 대조, 걸린 것 없음 (`TC-epic-20261119-001`·`004`·`007`·`008`)<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 항목은 `runSteps` 로 묶었다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3(002·017) 충족 · widget `gate_verify.sh --only` 두 파일: 두 TC 모두 AssertionError 로 실패했고 `Failed to resolve import`·`TypeError`·`is not a function` 0건. 002 는 세 화면의 새 Key 가 모두 0개라서, 017 은 새 `today_task` Key 가 0개라서 red 다. 017 은 스텁 위에서 green 이 아니다(needs_human 대상 아님)<br>V1 충족 · static `corepack pnpm typecheck` 오류 0건<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건 (조각 이어 붙인 임시 교체도 원복했고 `PROBE` 도 0건)<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 허용 두 접두사와 이 문서뿐이고 untracked 는 `test/acceptance/epic-20261119/` 아래뿐이다 | skip: 시험 파일과 jsdom 도우미(`support/kit.ts`) 신규 추가뿐이고 앱 코드의 export 변경이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-002` 의 `DRAW_ONCE`·`RESULT_ONCE` 첫 항목을 스텁이 이미 가진 옛 Key(`remaining`·`todo_line`, 조각 이어 붙이기)로 임시 교체했다. 판별자는 실패 목록의 `새 Key: 0개` 건수다. 뽑기 6건에서 5건으로, 결과 11건에서 10건으로 줄었다. 바꾼 Key 가 1개로 잡혀 화면이 실제로 그려졌고 red 사유가 새 Key 부재임을 확인했다. `TC-epic-20261119-017` 은 `E_TODAY` 를 옛 `todo_line` Key 로 임시 교체했다. `E_TODAY 개수` 실패 세 건이 사라지고 실패가 `E_READING 글이 비어 있다` 로 옮겨 갔다. 곧 `오늘 해 볼 일` 글 머리·문구 풀 포함 단언이 서 있다. 둘 다 원복했고 `grep -c PROBE` 가 0 이다 | 테스트: `test/acceptance/epic-20261119/tc-002-keys-render.test.tsx`·`tc-017-hyung-result.test.tsx` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-002`·`017`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 항목은 `runSteps` 로 묶었다. 002 는 원문이 허용한 대로 패널 단독 렌더라 `data-calm` 단언을 건너뛰었다(TC-001 이 소스로 본다). 017 의 「글이 같다」 는 `오늘 해 볼 일: <todo>` 꼴을 못 박지 않고 「`^오늘 해 볼 일` 로 시작하고 풀의 todo 를 포함한다」 로 읽었다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(005) 충족 · widget `gate_verify.sh --only` 두 파일: 005 는 AssertionError 로 실패했다(`흔들기 시작 버튼 (ux.epic_20261119.01.shake_start) 개수: expected [] to have a length of 1 but got +0`). `Failed to resolve import`·`TypeError`·`is not a function` 0건<br>V3(006) 충족 · widget 같은 실행에서 통과했다. 테스트 계획이 `baseline: green` 을 단 TC 라 통과가 정상이다. 센서 없음과 권한 거부 두 문맥이 모두 선다<br>V1 충족 · static `corepack pnpm typecheck` 오류 0건<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 허용 두 접두사와 이 문서뿐이다 | skip: 시험 파일과 jsdom 도우미(`support/kit.ts`)에 export 를 더했을 뿐 앱 코드의 export 변경이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-005`: `E_SHAKE`·`E_GAUGE`·`E_WAIT` 를 스텁이 이미 가진 옛 Key(조각 이어 붙이기)로 임시 교체했다. 판별자는 실패 사유다. Key 부재(`개수: expected [] ... got +0`)에서 `(가) 게이지: expected 100 to be 50`·`(나) 게이지: expected 100 to be 99` 로 옮겨 갔다. 스텁 문턱이 1배라서 `BASE` 에서 게이지가 100 이 된다는 뜻이다. 이어서 (가) 를 151개와 148개 두 번(합 299)으로 임시 교체했더니 게이지가 99 로 나와 `shakeFeeder` 의 이어 보내기가 정확히 1 씩 쌓는 것을 확인했다. `TC-epic-20261119-006`: (가) 의 절반 누름을 전체 누름으로 임시 교체했더니 `(가) 누르는 동안 게이지는 0 과 100 사이다 (지금 100)` 로 red 가 되어 두 문맥 모두 단언이 살아 있음을 확인했다. 모두 원복했고 `grep -c PROBE` 가 0 이다 | 테스트: `test/acceptance/epic-20261119/tc-005-shake-threshold.test.tsx`·`tc-006-hold-baseline.test.tsx` ← V3 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (005 는 문턱 2배의 99·100 경계, 006 은 누름 시간 경계)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-005`·`006`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 항목은 `runSteps` 로 묶었다. 005 (라) 는 「새 렌더에서 `2×BASE` 만큼 표본을 쉬지 않고 한꺼번에 보내도 요청이 한 건」 으로 읽었다. 006 은 보이는 문구와 `role` 로 요소를 찾았고(판정 요약 1번) 권한 거부 안내는 글 「움직임 센서를 쓸 수 없어요」 로 찾았다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3(009·010) 충족 · widget `gate_verify.sh --only` 세 파일: 009·010 두 TC 모두 AssertionError 로 실패했다(`꾹 눌러서 뽑기 버튼 (ux.epic_20261119.01.hold_draw) 개수: expected [] to have a length of 1 but got +0`). `Failed to resolve import`·`TypeError`·`is not a function`·시간 초과 0건. 스텁 패널에는 새 Key 요소가 없어서 red 다<br>V1 충족 · static `corepack pnpm typecheck` 오류 0건<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건 (임시 교체의 `PROBE` 도 0건)<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 허용 두 접두사와 이 문서뿐이다 | skip: 시험 파일 둘과 jsdom 도우미(`support/kit.ts`)에 export 를 더했을 뿐 앱 코드의 export 변경이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-009`: 통·흔들기 시작·게이지의 새 Key 를 스텁 패널이 가진 옛 Key 로 조각 이어 붙여 임시 교체하고 꾹 누르기 버튼은 보이는 글로 찾게 바꿨다. 실패 사유가 Key 개수 단언에서 시각표 단언으로 옮겨 갔다(`(가) t0+1119 단계: expected null to be 'shake'`·`t0+1120 단계: expected null to be 'pull'`·`(나) t0+1680 단계`·`(다) t0+2379 단계`·`(라) 막대 최대 수: expected +0 to be 1`). 곧 `t0` 재기·꾹 누르기·흔들기 경로·절대 시각 이동이 스텁 위에서 끝까지 돈다. `TC-epic-20261119-010`: 같은 방식 교체에서 `(가) t0+300 단계: expected null to be 'pull'`·`(나) t0+0 단계`·`(다) t0 직후 움직임 방식: expected null to be 'full'` 로 옮겨 갔다. 판별자는 실패 사유 줄이고 교체 전 `hold_draw 개수` 줄이 세 경우에 모두 있던 것이 교체 뒤 0 줄이었다. 모두 원복했고 `PROBE` 가 0건이다. 원복 뒤 `git diff --stat HEAD` 는 `support/kit.ts` 하나뿐이다(새 시험 파일은 untracked) | 테스트: `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`·`tc-010-reduced-motion.test.tsx` ← V3 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (009 는 흔들림 최소 시간과 응답 지연의 +1119·+1120 경계, 010 은 움직임 줄이기의 +299·+300 경계)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-009`·`010`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 경우는 `runSteps` 로, 시각 하나는 `softChecks` 로 묶어 부분 실패가 모두 보고된다. 009 (가) 의 「눌리지 않는다」 는 눌리는 요소가 0개(없거나 `disabled`·`aria-disabled`)로 읽었다. 010 의 모든 시각 단언에는 `video` 0개·이동 애니메이션 0개를 함께 걸었고 막대가 끝난 뒤 시각(`+999`·`+1000`)은 이동 횟수만 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3(011) 충족 · widget `gate_verify.sh --only` 세 파일: 011 은 AssertionError 로 실패했다(`남은 횟수 줄 (ux.epic_20261119.01.remaining) 개수: expected [] to have a length of 1 but got +0`). `Failed to resolve import`·`TypeError`·`is not a function`·시간 초과 0건<br>V1 충족 · static `corepack pnpm typecheck` 오류 0건<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 허용 두 접두사와 이 문서뿐이다 | skip: 시험 파일 하나와 jsdom 도우미(`support/kit.ts`)에 export 를 더했을 뿐 앱 코드의 export 변경이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-011`: 남은 횟수 줄·통의 새 Key 를 스텁 패널이 가진 옛 Key 로 조각 이어 붙여 임시 교체하고 꾹 누르기 버튼은 보이는 글로 찾게 바꿨다. 실패 사유가 `남은 횟수 줄 개수` 에서 `(가) 응답 직후 단계: expected null to be 'idle'`·`(나) t0+5000 단계`·`(라) 통 개수: expected [] to have a length of 1` 로 옮겨 갔다. 곧 `scriptedFetch`·연결 끊김 모드·소진 시드(409)가 스텁 위에서 끝까지 돈다. 판별자는 `남은 횟수 줄 개수` 줄이 교체 전 네 경우에 있던 것이 교체 뒤 0 줄이었다. 원복했고 `PROBE` 가 0건이다. 원복 뒤 `git diff --stat HEAD` 는 `support/kit.ts` 하나뿐이다 | 테스트: `test/acceptance/epic-20261119/tc-011-failure-retry.test.tsx` ← V3 — 케이스 1개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (재시도 성공 뒤 막대 단계 1259·1260 경계)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음 (`TC-epic-20261119-011`)<br>케이스 판단: 시나리오 1개 = 케이스 1개, V3 대응. 한 TC 가 한 `it` 이고 관측 경우는 `runSteps` 로, 항목 하나는 `softChecks` 로 묶었다. 서버 오류는 `scriptedFetch` 가 첫 발급 요청에만 500 을 내고 요청 키 같음은 나간 요청 본문 JSON 으로 견줬다. (가) 의 실패 문구는 `FAIL_OFFLINE` 이 `FAIL_SERVER` 를 끝에 품어 포함 비교만으로는 둘이 안 갈려서 「인터넷 연결」 이 없음도 함께 걸었다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3(012) 충족 · widget `gate_verify.sh --only` 두 파일: 012 는 AssertionError 로 실패했다(`소리 토글 (ux.epic_20261119.01.sound_toggle) 개수: expected [] to have a length of 1 but got +0`, 다섯 경우 중 (가)(나)(다)(마) 가 새 Key 부재로 실패하고 (라) 는 통과). `Failed to resolve import`·`TypeError`·`is not a function`·시간 초과 0건<br>V3(013) 판정 보류 · widget 같은 실행에서 통과했다(스텁 위 green). 원문 (가)~(마) 단언이 모두 서 있고 앱은 `page_view` 이벤트가 아니라 `config` 의 `page_location`(`send_page_view: false`)으로 경로를 알린다. `V3 판정 방법: 결과 JSON 을 testcase 이름으로 견준다` 로 가르고 `needs_human` 으로 올린다<br>V1 충족 · static `corepack pnpm typecheck` 오류 0건<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건 (임시 교체의 `PROBE` 도 0건)<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 허용 두 접두사와 이 문서뿐이다 | skip: 시험 파일 둘과 jsdom 도우미(`support/kit.ts`)에 export·함수를 더했을 뿐 앱 코드의 export 변경이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-012`: 뽑기 버튼·소리 토글의 새 Key 를 스텁 패널이 가진 옛 Key 로 조각 이어 붙여 임시 교체했더니 시험 전체가 통과했다. 곧 `drawVia`·가짜 시계 이동·연출 중 관측·결과 렌더·세 번의 매개변수 단언이 스텁 위에서 끝까지 돌고 red 사유는 새 Key 부재 하나뿐이다. 이어 (나) 기대 `visit` 을 `repeat` 에서 `return` 으로, (가) 새로고침 뒤 누적 기대를 1건에서 2건으로 임시 교체했더니 실패가 `(가) 새로고침 렌더 뒤 누적 omikuji_draw 수: expected … length of 2 but got 1` 과 `(나) 둘째 omikuji_draw 매개변수: expected … to deeply equal …` 로 옮겨 갔다. `TC-epic-20261119-013`: 기대 경로 `/omikuji` 를 `/omikuji-x` 로 임시 교체했더니 (가)(마) 가 `expected [ '/omikuji' ] to deeply equal [ '/omikuji-x' ]` 로 red 가 되어 읽은 경로 값이 실제 `/omikuji`(쿼리 없음)임을 확인했다. 모두 원복했고 `PROBE` 가 0건이다. 원복 뒤 `git diff --stat HEAD` 는 `support/kit.ts` 하나뿐이다(새 시험 파일은 untracked) | 테스트: `test/acceptance/epic-20261119/tc-012-draw-event.test.tsx`·`tc-013-page-view.test.tsx` ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 1 (012 는 연출 끝 뒤 첫 렌더에서만 보내는 순서, 013 은 동의 전후 순서)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (`TC-epic-20261119-012`·`013`)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 경우는 `runSteps` 로 묶었다. 012 의 「omikuji_draw 외 이벤트도 0건」 은 결과 화면이 다른 이벤트(공유 보기 등)를 낼 수 있어 연출 중(패널을 그리기 전과 비교한 이벤트 수가 그대로)과 소리 토글 누름에만 걸었다. 013 은 `event`·`config` 두 꼴을 모두 읽고 (나)(다) 는 경로마다 새 문서에서 같은 동의로 열었다(분석 스크립트가 한 번만 불려 같은 문서에서는 새 호출이 없을 수 있어서다)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3(014·015·016) 충족 · widget `gate_verify.sh --only` 세 파일: 세 TC 모두 AssertionError 로 실패했다. 014 는 `e.02.save_image`·`share_button`·`copy_link` 가 0개라서(아홉 경우 모두 `개수: expected [] to have a length of 1 but got +0`), 015 는 `e.02.main_path` 가 0개라서((가)(다) 두 칸), 016 은 `e.01.shake_start` 가 0개라서 red 다. `Failed to resolve import`·`TypeError`·`is not a function`·시간 초과 0건. 015 의 (나) 결제 화면 칸은 스텁 위에서 이미 통과한다(`checkout_view`·`purchase_button_click` 이 앞 정의 그대로 나가고 순서도 선다). 이 칸이 서는 것은 원문 (나) 의 단언이 앞 증분 구현으로 이미 참이라는 뜻이다. TC 전체는 새 Key 때문에 red-first 다. 016 은 새 Key 가 없으면 연출·구조·내용 단언에 닿기 전에 멈춘다<br>V3(전체) 충족 · integration·widget 같은 명령 JSON(`corepack pnpm exec vitest run test/acceptance/epic-20261119 --reporter=json`): `TC-epic-20261119-` testcase 16개, failed 14(전부 `AssertionError`)·passed 2(006·013)·skipped/todo 0. 비 Assertion 실패 0건. 006 은 `baseline: green` 이라 통과가 정상이고 013 은 batch 6 이 이미 needs_human 으로 올렸다<br>V1 충족 · static `corepack pnpm typecheck` 오류 0건<br>V4 충족 · static 열여섯 `it` 이름이 모두 `TC-epic-20261119-<NNN>` 로 시작하고 파일 머리 환경은 001·004·007·008 이 node 이고 나머지가 jsdom 이다<br>V5 충족 · static `ux.omikuji_draw_i` 검색 0건 (임시 교체의 `PROBE` 도 0건)<br>V6 충족 · static `git diff --name-only origin/epic/epic-20261119` 가 `apps/web/test-support/`·`test/acceptance/epic-20261119/` 와 이 문서뿐이다<br>V2 미실행 · unit `corepack pnpm test --exclude '**/acceptance/**'` 는 메인이 래퍼로 돌린다(위임 지시) | skip: 시험 파일 셋 신규 추가뿐이고 앱 코드·`omikuji.ts`·`support/kit.ts` 의 export 변경이 없다. graphify MCP 가 worktree 에서 막힌다 | `TC-epic-20261119-014`: 새 Key 넷을 스텁 결과 화면이 가진 옛 Key 로 조각 이어 붙여 임시 교체했더니 시험 전체가 통과했다. 곧 red 사유는 새 Key 부재 하나뿐이고 아홉 경우의 조작·대역이 스텁 위에서 끝까지 돈다. 이어 (다) 기대 method 를 `link` 에서 `native` 로, (마) 기대 건수를 0 에서 1 로, (사) 실패 안내 횟수를 1 에서 2 로 바꿨더니 실패가 세 단언으로 옮겨 갔다(`(다) 링크 복사 뒤 omikuji_share`·`(마) 공유 취소 뒤 omikuji_share 수`·`(사) 화면 전체에서 실패 안내가 나온 횟수`). `TC-epic-20261119-015`: `E_MAIN` 을 옛 본편 길 Key 로 임시 교체했더니 통과했다. 이어 기대 grade 를 `daeun` 에서 `jungun` 으로, (나) 순서 단언의 두 인자를 맞바꿨더니 `(가) 첫 reveal 뒤 omikuji_saju_cta_view`·`(나) purchase_button_click 이 결제창 열기보다 앞` 로 실패했다. `TC-epic-20261119-016`: 뽑기 흔들기 시작·결과 화면 세 버튼을 옛 Key 로 임시 교체했더니(`support/kit.ts` 의 `DRAW_SHAKE_KEY` 도 임시) 처음에는 `input` 값 `shake` 가 단계 이름 `shake` 와 글자가 같아 `① omikuji_draw.input 값이 연출 단계 이름이 아니다` 로 거짓 실패했다. 시험을 고쳐(키 이름은 단계 이름과 견주고 값은 `input` 만 빼고 견준다) 통과시킨 뒤 금지 값에 `junghyung` 을 더했더니 `② omikuji_share_view 매개변수 … 에 금지 값` 으로, 값 표에서 `native` 를 빼면 `① omikuji_share.method 값` 으로 실패했다. 동의 거부 칸은 옛 Key 교체 위에서 통과해 연출·결과·공유 페이지 전 경로가 돈다. 모두 원복했고 판별자 `grep -c "PROBE"` 가 0 이다. 원복 뒤 `git status --short` 는 새 시험 파일 셋(untracked)뿐이고 추적 파일 변경은 0이다 | 테스트: `test/acceptance/epic-20261119/tc-014-share-events.test.tsx`·`tc-015-saju-cta.test.tsx`·`tc-016-event-privacy.test.tsx` ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 1 (014 는 저장을 마친 뒤에만 보내는 순서와 취소·실패에 안 보내는 판정, 015 는 이벤트가 이동·결제창 열기보다 앞서는 순서, 016 은 허용 키·값과 개인 값 부재)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음 (`TC-epic-20261119-014`·`015`·`016`)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응. 한 TC 가 한 `it` 이고 관측 경우는 `runSteps` 로 묶었다. 014 의 직접 복사 칸은 레지스트리 밖 요소라 Key 대신 읽기 전용 `textarea` 가 0개에서 1개로 열리는 것으로 읽었다. 014 (사) 의 실패 안내는 문구를 못 박지 않고 `e.02.save_status` 문단 글이 비어 있지 않고 화면 전체에서 한 번만 나오며 `role="alert"` 가 0개로 읽었다. 015 (다) 는 원문대로 결과 화면 (가) 를 거부 문맥에서 되풀이하는 것으로 읽었고 결제 화면 두 이벤트는 거부 문맥에서 따로 돌리지 않았다. 016 의 「단계 이름이 이벤트 이름·매개변수에 없다」 는 이벤트 이름과 매개변수 키는 모두, 값은 `input` 만 빼고 견주는 것으로 읽었다(`input` 의 허용 값 `shake` 는 뽑는 방법의 이름이다). 016 의 「공유 ID 는 GA4 기본 칸에만 남는다」 는 사용자 정의 매개변수에 없다는 쪽만 단언하고 기본 칸 쪽 존재는 단언하지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 확인 항목(context/TASK-0a.md 5절) 가운데 이 task 가 새로 확인한 것만 적는다.
  - 2번: `shakeStep` 은 첫 표본이 기준이고 이후는 `hypot` 차이에서 바닥 3 을 뺀다. `SHAKE_NOISE_FLOOR` 3·`SHAKE_TARGET` 300·`SHAKE_TARGET_BASE` 300·`SHAKE_TARGET_FACTOR` 1(스텁). A5 식은 이 확인에서 나왔다. 시험이 TC-004 머리에서 `shakeAmps(total)` 를 `shakeStep` 에 접어 총합이 `total` 인지 스스로 먼저 본다.
  - 3번: 가짜 타이머는 `Date`·`performance` 를 함께 올린다(`useFakeClock` 의 `toFake`). 패널이 어느 시계를 읽는지는 구현 본문을 읽지 않아 확인하지 않는다. `t0` 를 `fetch` 시각의 `Date.now()` 로 재서 이 의존을 피한다.
  - 7번: `use-reduced-motion.ts` 의 `usePrefersReducedMotion` 이 이미 있다(Grep 확인). `matchMedia` 대역은 앞 증분 `installMatchMedia` 를 쓴다. 센서 문맥을 먼저 놓고 이 대역을 놓아야 한다.
  - 1·4·6·8번: 구현 task 가 확인한다. 이 task 는 읽기만 맞춘다(TC-013 은 두 형태를 모두 읽는다. TC-017 은 `E_MAIN` 의 href 값이 아니라 `daeun` 결과와의 같음만 본다).
- 시험이 `vi.mock` 으로 대체해야 하는 모듈은 앞 증분 i5 `task1-events.test.tsx` 머리 줄과 같다(`server-only`·`sqliteD1`·`next/font/local`·`next/headers`·`next/navigation`, TC-015 는 결제 화면용 대체까지). node TC 는 `server-only` 와 `next/*` 만 필요하다.
- 착수 지점: _N/A_
