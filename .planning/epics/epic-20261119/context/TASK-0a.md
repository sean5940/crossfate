# TASK-0a 컨텍스트: 스텁 + 인수 테스트 원문

> iteration 2 분리: 1절의 앱 코드 스텁은 TASK-0a(engineer)가, 2~4절 TC 원문과 1절의 시험 진입점(`apps/web/test-support/omikuji.ts` 의 `rollFor`·`randomForRoll`·`stubMatchMedia`)은 TASK-0p(qa)가 읽는다. `test/` 아래와 시험 도우미는 TASK-0a 가 쓰지 않는다.

워커는 Product 를 읽지 못하므로 이 사본이 정본이다. 원본과 해시:

- `decisions/adr/0047-calm-draw-odds-stage.md` git_blob 3d554eb8ff87f705cc6b1155c3a20dc1e7c5a734 (6절 사본)
- `epics/epic-20261119/test-plan.md` git_blob 1acadae04198e36cc7771edb47692601450619f5 (TC 원문 사본, 줄이 길어 줄바꿈만 손봤다. 2026-11-20 재생산 판: TC-013 에 `baseline: green` 이 붙었다. 앞 판 616ab03e 와 다른 곳은 그것뿐이다. `baseline: green` 은 TC-006·TC-013 둘이다)
- `epics/epic-20261119/ux/keys.md` git_blob 2efbf48d6da28d457462994f1e854731643ca169 (Key 32개)

## 1. ADR-0047 6절 공개 API 시그니처 (스텁 근거)

TASK-0a 는 아래 새 심볼을 타입 기본값을 돌려주는 스텁으로 만든다(기존 동작과 기존 시험은 green 그대로여야 한다). 값이 확정된 순수 상수·타입·시험 도우미(`ux-key.ts` 전부, `calm.ts` 상수, `rollFor`·`randomForRoll`)는 스텁이 아니라 실제 값으로 쓴다.

```text
apps/web/server/omikuji/grades.ts   // 순수
  export const OMIKUJI_WEIGHT_TOTAL = 100000            // 스텁: 기존 가중치(만분율)를 건드리지 않는다. 새 상수는 TASK-1 이 표와 함께 바꾼다
  export const OMIKUJI_GRADE_WEIGHTS: Readonly<Record<OmikujiGrade, number>>   // 십만분율. daeun 3750·jungun 5625·soun 9375·botong 11250·sohyung 42000·junghyung 21000·daehyung 7000. 합 100000. 앞 증분은 만분율(1000·1500·2500·3000·1200·600·200)이었다
  export const OMIKUJI_GRADE_PERCENT: Readonly<Record<OmikujiGrade, number>>   // OMIKUJI_GRADE_WEIGHTS / 1000. 3.75·5.625·9.375·11.25·42·21·7
  export function gradeForRoll(roll: number): OmikujiGrade   // 0 ≤ roll < 100000 정수. 구간 [0,3750) 대운 · [3750,9375) 중운 · [9375,18750) 소운 · [18750,30000) 보통 · [30000,72000) 소흉 · [72000,93000) 중흉 · [93000,100000) 대흉. 밖이면 RangeError
  export function validateGradeWeights(weights?: Readonly<Record<OmikujiGrade, number>>): readonly string[]   // 단계 일곱·양의 정수·합 100000·HYUNG_GRADES 합 70000·나머지 합 30000. 어긴 것마다 한 줄. 기본 OMIKUJI_GRADE_WEIGHTS

apps/web/server/omikuji/random.ts   // 순수. 바뀌는 것만
  export function drawOutcome(random?: RandomSource, pool?: ...): DrawOutcome   // 시그니처 그대로. 단계는 gradeForRoll(uniformInt(random, OMIKUJI_WEIGHT_TOTAL)). 입력은 난수뿐

apps/web/components/omikuji/gauge.ts   // 순수. 바뀌는 것만
  export const SHAKE_TARGET_BASE = 300       // 앞 증분 값(ADR-0035 2.6). 머지본이 다르면 머지본 값
  export const SHAKE_TARGET_FACTOR = 2
  export const SHAKE_TARGET: number          // SHAKE_TARGET_BASE * SHAKE_TARGET_FACTOR = 600
  // SHAKE_NOISE_FLOOR·HOLD_DURATION_MS·SENSOR_SILENCE_MS·shakeStep·holdGauge 는 그대로

apps/web/components/omikuji/draw-stage.ts   // 순수. 새 파일
  export type DrawStage = 'idle' | 'shake' | 'pull' | 'done'
  export type StageMotion = 'full' | 'reduced'
  export const STAGE_MOTION: { readonly SHAKE_ANGLE_DEG: 8; readonly SHAKE_PERIOD_MS: 280; readonly SHAKE_JOLT_PX: 2; readonly SHAKE_MIN_CYCLES: 4; readonly PULL_RISE_PX: 52; readonly PULL_RISE_MS: 560; readonly PULL_HOLD_MS: 700 }
  export const PULL_EASING: 'cubic-bezier(0.2, 0.7, 0.2, 1)'
  export interface DrawStageState { stage: DrawStage; motion: StageMotion; responded: boolean }
  export type DrawStageEvent =
    | { type: 'begin'; motion: StageMotion }
    | { type: 'response_ok' } | { type: 'response_failed' }
    | { type: 'shake_end' } | { type: 'pull_end' } | { type: 'reset' }
  export function initialDrawStage(): DrawStageState   // { stage: 'idle', motion: 'full', responded: false }
  export function drawStageReducer(state: DrawStageState, event: DrawStageEvent): DrawStageState
    // begin: idle → shake(motion 기록, responded false). response_ok: shake·full → responded true(단계 유지), shake·reduced → pull, idle → pull(재시도 성공), 그 밖은 그대로.
    // shake_end: shake 이고 responded 일 때만 pull. pull_end: pull → done. response_failed: shake·pull → idle(responded false). reset: 처음 상태. done 에서는 begin 만 받아 shake 로 간다
  export function shakeEndDelayMs(elapsedMs: number): number   // max(SHAKE_MIN_CYCLES, ceil(elapsedMs / SHAKE_PERIOD_MS)) × SHAKE_PERIOD_MS − elapsedMs. 0 이상
  export function pullDurationMs(motion: StageMotion): number   // full: PULL_RISE_MS + PULL_HOLD_MS(1260), reduced: PULL_HOLD_MS(700)

apps/web/components/omikuji/use-reduced-motion.ts   // 머지본에 같은 일을 하는 훅이 있으면 그것을 쓰고 새로 만들지 않는다
  export function usePrefersReducedMotion(): boolean   // matchMedia('(prefers-reduced-motion: reduce)'). 서버 렌더는 false, 마운트 뒤 읽고 change 를 듣는다

apps/web/components/omikuji/PullBucket.tsx   // 'use client'. 새 파일. 그리기만 한다
  export function PullBucket(props: { stage: DrawStage; motion: StageMotion }): JSX.Element
    // 래퍼 요소: data-ux-key=uxKeyE20261119('01','bucket'), aria-hidden="true", data-stage={stage}, data-motion={motion}. 안에 인라인 SVG(통, 산가지 일곱, 바닥 그림자). video·img 요소 0개
    // 산가지: 가운데 하나를 뺀 여섯은 늘 통 속. 가운데 산가지는 stage 가 pull|done 이면 data-ux-key=uxKeyE20261119('01','pulled_stick') 요소(정확히 1개, 52px 올라와 있음)로, 그 밖에는 키 없는 평범한 산가지로 그린다
    // 기울임·덜컥·올라옴 애니메이션은 motion==='full' 일 때만 거는 CSS

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 바뀌는 것만 (TASK-1 몫)
  // props 그대로. 안에서 drawStageReducer + usePrefersReducedMotion + setTimeout 으로 연출을 끈다
  // 게이지 100(loading 전이) 순간: 요청 1건 + { type: 'begin', motion }. 흔들기 시작 시각 t0 를 기억한다
  // issued 응답: 응답을 붙잡고 { type: 'response_ok' }. full 이면 setTimeout(shake_end, shakeEndDelayMs(now − t0)). pull 이 되면 setTimeout(pull_end, pullDurationMs(motion)). done 이면 rememberFreshDraw(replay 가 아닐 때) → router.replace(resultPath)
  // 서버 오류·연결 끊김·소진(409): { type: 'response_failed' }. 「다시 시도」: 단계는 idle 유지(흔들림 없음), 성공하면 idle → pull
  // 언마운트 때 모든 타이머를 지운다. sound.unlock() 위치(await 앞)는 그대로
  // Key(01): 레지스트리 열두 개를 uxKeyE20261119 로 단다. 레지스트리에 없는 요소(wish_hint 등)는 앞 Key 그대로

apps/web/components/omikuji/ux-key.ts   // 바뀌는 것만
  export type EpicKeyScreen = '01' | '02' | '03'
  export type EpicKeyElement<S extends EpicKeyScreen> = S extends '01'
    ? 'remaining' | 'sound_toggle' | 'bucket' | 'pulled_stick' | 'gauge' | 'shake_start' | 'hold_draw' | 'waiting_message' | 'fail_message' | 'retry_button' | 'sold_out_message' | 'last_result_link'
    : S extends '02'
    ? 'grade_name' | 'result_art' | 'ink_art' | 'reading' | 'today_task' | 'save_image' | 'save_status' | 'share_button' | 'copy_link' | 'redraw' | 'main_path' | 'not_found_title' | 'not_found_link'
    : 'shared_date' | 'grade_name' | 'ink_art' | 'reading_summary' | 'join_draw' | 'not_found_title' | 'not_found_link'
  export function uxKeyE20261119<S extends EpicKeyScreen>(screen: S, element: EpicKeyElement<S>): string   // 'ux.epic_20261119.<NN>.<element>'
  export const EPIC_20261119_KEYS: readonly string[]   // 레지스트리 32개(keys.md 2절)와 같은 값. 중복 없음
  export const MOVED_UX_KEYS: readonly { readonly from: string; readonly to: string }[]   // ADR-0046 의 둘에 이번에 옮긴 짝을 더한다. from 은 조각 이어 붙이기로 만든다

// 겉모습만 바뀌는 기존 파일(TASK-2 몫)
apps/web/components/omikuji/calm.ts   // 새 파일. 클래스 묶음 상수(CALM_PRIMARY·CALM_OUTLINE·CALM_TOGGLE 등)와 제목·읽는 글 클래스. 색 리터럴 없음
apps/web/app/[locale]/omikuji/page.tsx · result/[day]/[n]/page.tsx · s/[shareId]/page.tsx   // 틀에 data-calm="true"
apps/web/tailwind.config.* (테마 파일)   // rounded 토큰 calm(8px) 하나를 더한다

// 시험 진입점
apps/web/test-support/omikuji.ts   // 바뀌는 것만. 머지본에 있는 것은 그대로
  export function rollFor(grade: OmikujiGrade): number   // 그 단계 구간 안의 정수 하나(구간 가운데)
  export function randomForRoll(roll: number, verseRoll?: number): RandomSource   // 첫 호출은 roll(0 ≤ roll < 100000), 그 뒤 호출은 verseRoll(기본 0)을 낸다. uniformInt 가 raw 를 n 으로 나눈 나머지라 raw 가 n 보다 작으면 그 값이 나온다
  export function stubGtag(): ...   // 머지본에 있으면 그것
  export function stubMatchMedia(opts: { reducedMotion: boolean; coarsePointer?: boolean }): { restore(): void }   // 머지본에 같은 일을 하는 것이 있으면 그것

// 시험(비인수, 필수 게이트) — TASK-1·TASK-2 가 각자 몫을 쓴다
apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts
  it: 'omikuji grade weights table'                  // 2.1. 정수 가중치 일곱이 표와 같고 합 100000·흉 합 70000·나머지 합 30000. validateGradeWeights() 가 빈 배열. (앞 증분 'omikuji grade weights sum' 은 이 시험으로 대체한다)
  it: 'omikuji roll maps to grade'                   // 2.1. gradeForRoll 의 경계(0·3749·3750·9374·9375·18749·18750·29999·30000·71999·72000·92999·93000·99999)와 범위 밖 RangeError
  it: 'omikuji shake target is twice the base'       // 2.2. SHAKE_TARGET === SHAKE_TARGET_BASE × 2, shakeStep 로 쌓은 값이 2×BASE−1 이면 gauge 99, 2×BASE 이면 gauge 100
  it: 'omikuji draw stage reducer'                   // 2.3. begin→shake, 응답 먼저→shake_end→pull→pull_end→done, reduced 에서 response_ok 즉시 pull, 실패 뒤 idle, 재시도 성공 idle→pull
  it: 'omikuji shake end delay'                      // 2.3. shakeEndDelayMs(0)=1120, (1)=1119, (1120)=0, (1121)=279, (2000)=240
  it: 'omikuji epic keys unique'                     // 2.5. EPIC_20261119_KEYS 32개·중복 없음·'ux.epic_20261119.' 로 시작
  it: 'omikuji moved keys leave no old strings'      // ADR-0046 시험을 이번 짝까지 덮게 확장(MOVED_UX_KEYS 의 from 마다 소스 0건)
```

스텁 규칙(TASK-0a): 이 에픽의 스텁은 「기존 동작과 기존 시험이 green 인 채로 새 심볼이 컴파일되게」 하는 것이다. 그래서 `OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET` 의 기존 값과 `drawOutcome` 의 기존 동작은 TASK-0a 가 바꾸지 않는다(바꾸면 앞 증분 필수 게이트 시험이 red 가 된다). 새로 더하는 `OMIKUJI_WEIGHT_TOTAL`·`OMIKUJI_GRADE_PERCENT`·`gradeForRoll`·`validateGradeWeights`·`SHAKE_TARGET_BASE`·`SHAKE_TARGET_FACTOR` 는 인수 테스트가 import 해 컴파일되게만 하되 값은 새 표와 달라도 된다(TC-004·007·008 이 red). `SHAKE_TARGET_BASE` 는 머지본 `SHAKE_TARGET` 값, `SHAKE_TARGET_FACTOR` 는 1(= 문턱 변경 전). `draw-stage.ts` 의 reducer 는 상태를 그대로 돌려주고 `PullBucket` 은 래퍼 요소만 그린다(`data-stage` 는 받은 값 그대로, 막대 없음).

## 2. 테스트 계획 1절 이 에픽이 더하거나 바꾸는 공통 규칙

공통 규칙: 앞 증분 계획(epics/omikuji-draw-i5/test-plan.md, i4, i3) 1절의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「기본 export 진입점」·「가짜 서버」·「이동」·「누르고 있기」·「센서 문맥」·「GA4 대역」·「화면에 들어옴」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「개인정보 대조」·「공유 주소 꼴」·「시각과 날짜」와 `server-only`·운영 주소·토큰·요청 키 상수)은 이 계획이 그대로 가져온다. 그 항목의 실체는 Source 의 앞 증분 인수 시험(`test/acceptance/omikuji-draw-i5/`·`i4/`·`i3/`)과 `apps/web/test-support/omikuji.ts` 에 있다. 새로 쓰는 시험 파일은 그 시험의 import·도우미를 그대로 재사용한다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.

- Key 표기: 이 에픽의 Key 는 keys.md 2절 레지스트리 32개이고 `ux.epic_20261119.<NN>.<element>` 꼴이다. 이 문서는 `e.<NN>.<element>`(= `ux.epic_20261119.<NN>.<element>`)로 줄여 적는다(예: `e.01.bucket`·`e.02.share_button`). 테스트는 레지스트리 값을 테스트 안 상수로 글자째 두고 `[data-ux-key="..."]` 로 찾는다. `uxKeyE20261119` 를 import 하지 않는다. 레지스트리에 없는 요소(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice`·`share_box`·`share_url`·`sijo_*`·`redraw_past`)는 앞 증분 Key 그대로 두고 이 계획은 그 요소를 단언하지 않는다.
- 옛 Key 문자열: 앞 증분 Key(`ux.omikuji_draw_i*.*`)를 코드에 글자째 적는 시험 파일은 ADR-0047 2.5 의 소스 훑기 시험에 스스로 걸린다. 이 계획의 TC 는 옛 Key 를 쓰지 않는다. 필요하면 조각 이어 붙이기로 만든다.
- 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(새 Key, 새 시험 도우미)을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다).
- 시각 대역: 연출 TC(009·010·011·012)는 `vi.useFakeTimers()` 로 시계를 고정하고 `await vi.advanceTimersByTimeAsync(ms)` 로 앞당긴다. CSS 애니메이션 종료 이벤트를 기다리지 않는다(ADR-0047 2.3). 연출 시각의 기준 `t0` 는 게이지가 100 에 닿아 요청을 보내는 그 시계 값이다. `Date.now()`·`performance.now()` 둘 다 가짜 시계가 올린다.
- 가짜 서버: 응답을 붙잡아 두었다가 원하는 시각에 푸는 꼴이다. `requests` 에 본문 문자열이 남고 성공 응답의 단계는 `seed`·`rollFor` 로 정한 값이다.
- 움직임 줄이기 대역: `stubMatchMedia({ reducedMotion: true })` 는 `(prefers-reduced-motion: reduce)` 에 `matches: true` 를 낸다.
- 흔들기 표본(`feedShake(total)`, 테스트 안 도우미): 움직임 센서 이벤트를 흉내 내 게이지에 쌓이는 값(`shakeStep` 이 노이즈 바닥 `SHAKE_NOISE_FLOOR` 를 뺀 가속도 변화를 합친 값)이 정확히 `total` 이 되게 표본 열을 보낸다. 표본은 크기 0 과 `SHAKE_NOISE_FLOOR + k` 를 번갈아 보내 표본마다 `k` 가 쌓이게 하고 `k = 1` 로 `total` 번 보낸다(첫 표본 처리와 크기 계산의 정확한 식은 첫 task 가 `shakeStep` 으로 확인해 이 도우미에 반영한다). 가속도 값은 매 표본에 서로 구별되는 숫자(`7.123456`·`-3.654321` 등)를 섞어 개인정보 대조에도 쓴다.
- 게이지 읽기: `e.01.gauge` 의 `aria-valuenow`. 기대값은 테스트 안 독립 식 `expectedGauge(total, target) = Math.min(100, Math.floor(total / target * 100))` 로 낸다(구현 상수가 아니라 이 식을 쓴다).
- 단계 일곱: `GRADES = ['daeun','jungun','soun','botong','sohyung','junghyung','daehyung']`, 흉 셋 `HYUNG = ['sohyung','junghyung','daehyung']`, 길·보통 넷 `NON_HYUNG = ['daeun','jungun','soun','botong']`.
- 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `DAY0 = '2026-12-01'`, `T1 = '2026-12-02T03:00:00.000Z'`, `DAY1 = '2026-12-02'`.
- 문구: 시험은 화면 명세의 예시 시조·풀이를 글자째 견주지 않고 문구 풀 `verseFor(grade, verseNo)` 에서 읽은 값과 견준다.

## 3. 테스트 계획 4절 실행 환경 (시험 파일 놓는 곳)

- 자동 TC 는 모두 `test/acceptance/epic-20261119/` 에 둔다. 경로에 `acceptance` 가 들어 CIC-0002 에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
- 실행기: vitest. integration TC(001·004·007·008) 파일 머리에 `// @vitest-environment node`, widget TC(002·005·006·009~017) 파일 머리에 `// @vitest-environment jsdom`. 렌더 HTML 파싱에는 jsdom `JSDOM`. 공유 설정 파일 없이 테스트 파일 안에서 정한다. user-event 는 들이지 않는다(모든 누름은 `fireEvent`).
- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261119-007 확률표 정수 가중치가 표와 같다', ...)`.
- widget TC 는 `createOmikujiTestWorld` 의 `db: 'memory'`. 난수는 `createSeededRandom`. 측정 아이디는 `'G-TEST1234'`. `GA4_MEASUREMENT_ID` 등 환경값을 넣지 않는다. 네트워크·운영 GA4·운영 D1 에 닿지 않는다.

## 4. 테스트 케이스 원문 (자동 TC 열넷: 001·002·004~017)

### TC-epic-20261119-001 세 화면의 소스는 고정 폭도 색 리터럴도 쓰지 않고 세 라우트 틀에 data-calm 표시가 있으며 클래스 묶음 상수와 calm 반경 토큰이 있다
verifies: AC-epic-20261119-001; oracle: integration

- 전제: 파일 읽기는 `node:fs` 이고 테스트 파일에서 저장소 루트까지 올라가 정한 `REPO_ROOT` 아래만 읽는다. 읽을 파일: 컴포넌트 `apps/web/components/omikuji/` 아래 `.ts`·`.tsx` 정규 파일 전부(`__tests__` 디렉터리와 `ux-key.ts` 를 뺀다), 세 라우트 `ROUTE_DRAW = apps/web/app/[locale]/omikuji/page.tsx`, `ROUTE_RESULT = apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx`, `ROUTE_SHARE = apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx`, 테마 파일 `apps/web/tailwind.config.*` 하나. 세 라우트와 테마 파일이 없으면 테스트를 어긋난 전제로 실패시킨다.
- 동작: (1) 컴포넌트 파일 텍스트마다 정규식 `/\bw-\[[0-9.]+px\]|\bmin-w-\[[0-9.]+px\]|\bmax-w-\[[0-9.]+px\]/` 로 찾는다. (2) 컴포넌트 파일과 세 라우트 파일 텍스트에서 색 리터럴 `/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/` 을 줄 주석(`//`)과 블록 주석을 뺀 뒤 찾는다. (3) 세 라우트 파일 텍스트에서 `data-calm="true"` 가 든 것을 센다. (4) `apps/web/components/omikuji/calm.ts` 가 내는 문자열 상수 `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 를 import 한다. (5) 테마 파일 텍스트에서 `calm` 과 `8px` 가 같은 줄(또는 이웃한 두 줄)에 있는지 찾는다.
- 관측 결과: (1) 일치가 0건이다(고정 폭 px 클래스 없음). (2) 일치가 0건이다(색은 테마 토큰 클래스만 쓴다). (3) 세 라우트 파일 모두에 `data-calm="true"` 가 정확히 1번 이상 있다. (4) 세 상수가 모두 비어 있지 않은 문자열이다. 세 상수와 컴포넌트 파일에 `rounded-full` 이 0번 나온다(알약 모양 컨트롤을 걷었다). (5) 테마 파일에 `rounded` 아래 `calm` 토큰이 있고 값이 `8px` 다.

### TC-epic-20261119-002 뽑기·결과·공유 세 화면이 레지스트리 Key 로 그려지고 틀에 data-calm 표시가 있으며 px 고정 너비 인라인 스타일과 영상 요소가 없다
verifies: AC-epic-20261119-001; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「기본 export 진입점」·「페이지 deps」. 레지스트리 32개(keys.md 2절)를 테스트 안 상수 `REGISTRY` 로 옮긴다(화면 01 열두 개, 화면 02 열세 개, 화면 03 일곱 개). `REGISTRY` 의 길이가 32 이고 중복이 없는지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'sohyung')`. 시계 `T0`.
- 동작: (1) 뽑기 화면: `remaining={3}` 으로 `OmikujiDrawPanel` 을 렌더한다. (2) 결과 화면: `rec` 의 결과를 결과 화면 진입점으로 렌더한다. (3) 결과별 공유 페이지: `renderOmikujiSharedPage({ locale: 'ko', shareId: sid(rec) }, pd(world, null))` 를 렌더한다. 세 렌더마다 `document.body` 를 읽는다. 앞 증분 요소(레지스트리에 없는 요소) Key 는 보지 않는다.
- 관측 결과: (1) `ux.epic_20261119.01.` 로 시작하는 `data-ux-key` 가 모두 `REGISTRY` 안이고 기본 상태에서 `e.01.remaining`·`e.01.sound_toggle`·`e.01.bucket`·`e.01.gauge`·`e.01.shake_start`·`e.01.hold_draw` 가 각 정확히 1개다(`pulled_stick` 은 0개). 패널과 화면 틀을 감싼 요소(`e.01.bucket` 의 조상 가운데 하나)에 `data-calm="true"` 가 있다(라우트 틀을 쓰지 않는 패널 단독 렌더에서는 이 항목을 건너뛰고 TC-001 이 소스로 본다). (2) `ux.epic_20261119.02.` 키가 모두 `REGISTRY` 안이고 `e.02.grade_name`·`e.02.result_art`·`e.02.ink_art`·`e.02.reading`·`e.02.today_task`·`e.02.save_image`·`e.02.save_status`·`e.02.share_button`·`e.02.copy_link`·`e.02.redraw`·`e.02.main_path` 가 각 정확히 1개다. (3) `ux.epic_20261119.03.` 키가 모두 `REGISTRY` 안이고 `e.03.shared_date`·`e.03.grade_name`·`e.03.ink_art`·`e.03.reading_summary`·`e.03.join_draw` 가 각 정확히 1개다. 세 렌더 모두에서 `video` 요소가 0개이고 인라인 `style` 에 `/(^|;)\s*(min-|max-)?width\s*:\s*[0-9.]+px/` 가 든 요소가 0개이며 `role="alert"` 요소가 0개다(오류 상태가 아니다). 세 화면에서 레지스트리 밖 `ux.epic_20261119.` Key 가 0개다.

### TC-epic-20261119-004 흔들기 문턱 상수가 앞 값의 2배이고 게이지는 그 문턱을 채우면 100 이며 문턱 직전에는 99 다
verifies: AC-epic-20261119-003; oracle: integration

- 전제: 순수 함수 시험이라 데이터베이스·시계가 필요 없다. `SHAKE_TARGET_BASE`(앞 증분 문턱, 머지본 값. ADR 은 300 으로 짐작했고 첫 task 가 확인한다)·`SHAKE_TARGET_FACTOR`·`SHAKE_TARGET`·`SHAKE_NOISE_FLOOR`·`shakeStep`·`holdGauge` 를 gauge.ts 에서 import 한다. `SHAKE_TARGET_BASE` 가 1 이상의 정수이고 `SHAKE_NOISE_FLOOR` 가 0 이상의 정수인지 먼저 본다. 게이지 기대값은 1절 `expectedGauge` 로 낸다. 쌓은 값은 `feedShake` 와 같은 꼴로 `shakeStep` 에 표본 열을 넣어 정확히 `total` 이 되게 한다.
- 동작: (1) 상수를 읽는다. (2) `total` 을 `BASE`, `2×BASE − 1`, `2×BASE`, `3×BASE`, `0` 으로 두고 `shakeStep` 으로 쌓은 뒤 게이지를 읽는다. (3) `holdGauge` 를 `HOLD_DURATION_MS`(앞 증분 값)의 0·절반·전부로 부른다.
- 관측 결과: (1) `SHAKE_TARGET_FACTOR` 가 2 이고 `SHAKE_TARGET === SHAKE_TARGET_BASE * 2` 다. (2) 게이지가 `total` 순서대로 `expectedGauge(total, 2×BASE)` 와 같다: `BASE` 에서 50, `2×BASE − 1` 에서 99, `2×BASE` 에서 100, `3×BASE` 에서 100, 0 에서 0. 앞 문턱(`BASE`)에 닿은 흔들림이 게이지 100 이 아니다. (3) `holdGauge` 의 값이 앞 증분 시험이 기대하던 값(0 → 0, 전부 → 100)과 같고 `HOLD_DURATION_MS` 가 1500 이며 문턱 상수 변경에 영향을 받지 않는다.

### TC-epic-20261119-005 센서로 흔든 누적이 앞 문턱의 2배에 못 미치면 뽑기 요청이 없고 2배에 닿으면 요청이 한 건 나가며 그 본문에 센서 값이 없다
verifies: AC-epic-20261119-003; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「센서 문맥」(`available-android`)·「이동」. `SHAKE_TARGET_BASE` 를 gauge.ts 에서 import 해 TC-004 가 확인한 성질(정수 1 이상)을 이 TC 안에서도 먼저 본다. 센서 표본에 쓰는 구별되는 숫자 `SENSOR_MARKS = ['7.123456', '-3.654321', '9.876543']` 를 표본의 가속도·회전 성분에 섞는다. 경우마다 새 세계·새 패널에서 시작하고 `remaining={3}` 이다. 흔들기는 `e.01.shake_start` 를 눌러 시작한다(권한 질문은 센서 문맥의 `available-android` 라 없다).
- 동작: 한 렌더에서 차례로 흔들기 표본을 `feedShake` 로 보내고 그때마다 게이지·요청 수를 적는다. (가) `BASE` 만큼. (나) 거기에 더해 누적 `2×BASE − 1` 이 되게. (다) 한 표본을 더해 누적 `2×BASE` 가 되게. (라) 다른 새 렌더에서 누적 `BASE` 의 정확히 두 번째 구간 표본(앞 문턱을 넘겨 보냄) 수만큼만 한 번에 보내 `2×BASE` 를 넘기는 경우의 요청 수를 적는다. (마) 요청 본문 문자열을 모은다.
- 관측 결과: (가) 게이지 50, `requests` 0건이다(앞 문턱에서 뽑기가 나가지 않는다). (나) 게이지 99, `requests` 0건, `e.01.waiting_message` 요소가 0개다. (다) 게이지 100 이 되는 같은 순간 `requests` 가 정확히 1건이고 이어 `e.01.waiting_message` 가 보인다. 표본을 더 보내도 `requests` 가 1건 그대로다(뽑기 요청을 한 번만 한다). (라) `requests` 1건이다. (마) 요청 본문이 JSON 이고 키가 정확히 하나(요청 키)이며 본문 문자열 어디에도 `SENSOR_MARKS` 의 어느 값도 글자로 나오지 않는다(가속도·회전 값 0개). 요청 헤더·주소에도 센서 값이 없다.

### TC-epic-20261119-006 센서가 없는 기기에서 꾹 눌러서 뽑기는 앞 증분이 정한 시간 동안 누르면 요청 한 건이고 그 전에 떼면 요청이 없다
verifies: AC-epic-20261119-004; oracle: widget; baseline: green

- 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「누르고 있기」·「센서 문맥」(`none`, 센서 없음)과 같은 경우의 `denied`(권한 거부) 둘. `HOLD_DURATION_MS` 가 1500 이고 `HOLD_ADVANCE_MS` 가 `HOLD_DURATION_MS + 50` 인지 먼저 본다(앞 증분 값). 이 증분이 바꾸지 않는 동작이라 쓰자마자 green 이다. 시험은 연출(가짜 타이머로 앞당기는 `setTimeout` 단계)이 생겨도 같은 단언이 서도록 요청 수와 `e.01.hold_draw` 의 눌림만 본다.
- 동작: 센서 없음 경우와 권한 거부 경우 각각 새 패널(`remaining={3}`)에서 (가) `e.01.hold_draw` 에 `pointerDown` 하고 `HOLD_ADVANCE_MS` 의 절반만 앞당긴 뒤 `pointerUp`(일찍 뗌). (나) 다시 `pointerDown` 하고 `HOLD_ADVANCE_MS` 만큼 앞당긴 뒤 `pointerUp`. (다) 응답을 풀고 시계를 5000ms 더 앞당긴 뒤 `replaceSpy` 를 본다(연출이 있어도 끝난다).
- 관측 결과: (가) `requests` 0건이고 게이지가 시간 비율대로 올랐다가 떼면 0 으로 돌아온다. (나) `requests` 정확히 1건이다. 게이지가 100 이다. (다) 응답 뒤 5000ms 안에 `replaceSpy` 가 결과 주소로 정확히 1번 불린다. 두 경우 모두 `e.01.shake_start` 없이 뽑을 수 있다. 센서 값이 요청에 실리지 않는다. 권한 거부 경우 거부 안내(`denied_notice`, 레지스트리 밖 앞 Key)가 보이고 `e.01.hold_draw` 는 눌린다.

### TC-epic-20261119-007 확률표의 정수 가중치가 PRD 표와 같고 흉 계열 합이 70% 이며 roll 구간이 누적 확률표와 같다
verifies: AC-epic-20261119-005; oracle: integration

- 전제: 순수 함수 시험이라 데이터베이스·시계가 필요 없다. grades.ts 에서 `OMIKUJI_GRADE_WEIGHTS`·`OMIKUJI_WEIGHT_TOTAL`·`OMIKUJI_GRADE_PERCENT`·`gradeForRoll`·`validateGradeWeights` 와 `HYUNG_GRADES` 를 import 한다. PRD 표를 테스트 안 독립 상수로 옮긴다: `EXPECT_PERCENT = { daeun: 3.75, jungun: 5.625, soun: 9.375, botong: 11.25, sohyung: 42, junghyung: 21, daehyung: 7 }`. 구현 상수를 보지 않고 `EXPECT_UNITS = EXPECT_PERCENT × 1000`(= 3750·5625·9375·11250·42000·21000·7000)을 독립 계산으로 만든다. `HYUNG_GRADES` 가 이름에 `hyung` 이 든 단계와 같은지 `GRADES.filter(g => g.includes('hyung'))` 로 독립 계산해 견준다.
- 동작: (1) 가중치 표를 읽고 일곱 값과 합을 적는다. (2) `OMIKUJI_GRADE_PERCENT` 일곱 값을 적는다. (3) `validateGradeWeights()` 를 인자 없이 부르고 틀린 표 둘로도 부른다: 흉 합이 71000 이 되게 한 표, 값 하나가 소수(`5625.5`)인 표. (4) `gradeForRoll` 에 경계 값 `0·3749·3750·9374·9375·18749·18750·29999·30000·71999·72000·92999·93000·99999` 를 넣는다. (5) `gradeForRoll(-1)`·`gradeForRoll(100000)`·`gradeForRoll(1.5)` 를 부른다.
- 관측 결과: (1) 일곱 값이 `EXPECT_UNITS` 와 단계별로 같고 `OMIKUJI_WEIGHT_TOTAL` 이 100000, 합이 100000 이다. 이름에 `hyung` 이 든 셋의 합이 70000 이고 나머지 넷의 합이 30000 이다. (2) 일곱 값이 `EXPECT_PERCENT` 와 같다(`toBe` 정확한 같음). (3) 인자 없이는 빈 배열이고 틀린 두 표는 각각 한 줄 이상의 위반 문자열을 낸다(흉 합 70000 이 아니거나 정수가 아니라고 말하는 줄). 위반 목록이 빈 배열을 항상 돌려주는 검사로는 이 단언을 통과할 수 없다. (4) 단계가 `daeun·daeun·jungun·jungun·soun·soun·botong·botong·sohyung·sohyung·junghyung·junghyung·daehyung·daehyung` 순서(구간 `[0,3750)`·`[3750,9375)`·`[9375,18750)`·`[18750,30000)`·`[30000,72000)`·`[72000,93000)`·`[93000,100000)`)다. (5) 세 호출 모두 `RangeError` 를 던진다.

### TC-epic-20261119-008 서버 발급 함수를 십만 번 돌려 단계별 비율이 표와 1%p 안이고 같은 난수는 같은 결과이며 발급 함수는 새 표로만 단계를 고른다
verifies: AC-epic-20261119-005; oracle: integration

- 전제: random.ts 의 `drawOutcome`·`createSeededRandom`(앞 증분 고정 시드 난수원)·`uniformInt` 와 test-support 의 `randomForRoll`·`rollFor` 를 import 한다. TC-007 의 `EXPECT_PERCENT` 와 같은 값을 이 TC 안에서도 테스트 안 상수로 다시 둔다(다른 TC 의 상수에 기대지 않는다). 문구 풀은 `OMIKUJI_VERSES_KO` 를 쓰고 모든 단계가 풀이 하나 이상(retired 가 아닌 글)을 가졌는지 먼저 본다.
- 동작: (1) `createSeededRandom(20261119)` 하나로 `drawOutcome(random)` 을 100000 번 부르고 단계별 개수를 센다. (2) 같은 시드로 처음 50번을 두 번 만들어 결과를 견준다. (3) `drawOutcome(randomForRoll(rollFor(g)))` 를 일곱 단계 g 마다 부르고 결과 단계를 적는다. (4) `rollFor(g)` 가 낸 값이 그 단계의 구간 안(가운데)에 있는지를 `gradeForRoll` 의 독립 구간표(TC-007 (4) 의 경계)로 견준다. (5) 흉 단계 개수 합과 나머지 단계 개수 합을 적는다.
- 관측 결과: (1) 일곱 단계 모두 `개수 / 100000 × 100` 이 `EXPECT_PERCENT` 의 그 단계 값에서 ±1 이하(%p)다. 개수 합이 100000 이다. (2) 두 결과 열이 같다(입력은 난수뿐이다). (3) 결과 단계가 g 와 같다(일곱 모두). 반환 결과의 시조·풀이가 `verseFor` 가 읽는 그 단계의 풀 안에 있다. (4) `rollFor(g)` 가 구간 안이라 테스트 도우미가 새 표를 쓴다. (5) 흉 세 단계 개수 합이 70000 ± 1000 이고 나머지 넷이 30000 ± 1000 이다.

### TC-epic-20261119-009 뽑기를 확정하면 통이 적어도 네 번 흔들린 뒤 막대 하나가 올라오고 머문 뒤 결과 화면으로 가며 응답이 늦으면 늦은 만큼 흔들림이 길어진다
verifies: AC-epic-20261119-006; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」(`replaceSpy`)·「누르고 있기」·「시각 대역」·「움직임 줄이기 대역」(`reducedMotion: false`). 연출 상수 `STAGE_MOTION`(draw-stage.ts)을 import 해 이 TC 안에서 먼저 확인한다: `SHAKE_PERIOD_MS` 280, `SHAKE_MIN_CYCLES` 4, `PULL_RISE_MS` 560, `PULL_HOLD_MS` 700. `HOLD_ADVANCE_MS` 를 먼저 본다. Key 는 테스트 안 상수 `E_BUCKET = 'ux.epic_20261119.01.bucket'`·`E_STICK = 'ux.epic_20261119.01.pulled_stick'`·`E_WAIT = 'ux.epic_20261119.01.waiting_message'`·`E_HOLD = 'ux.epic_20261119.01.hold_draw'`·`E_SHAKE = 'ux.epic_20261119.01.shake_start'`·`E_GAUGE = 'ux.epic_20261119.01.gauge'`. 시험 시간표 상수(독립 계산): `MIN_SHAKE = 4 × 280 = 1120`, `PULL_TOTAL = 560 + 700 = 1260`.
- 동작: 경우마다 새 패널(`remaining={3}`, 소리 꺼짐)에서 시작한다. (가) 빠른 응답, 꾹 눌러서 뽑기: `E_HOLD` 를 `pointerDown` → `HOLD_ADVANCE_MS` 앞당김 → `pointerUp`. 이 시각을 `t0` 로 삼는다. 응답은 즉시 풀어 둔다. `E_BUCKET` 의 `data-stage`·`data-motion`, `E_STICK` 요소 수, `E_WAIT`, `replaceSpy` 호출 수를 `t0` 직후와 `t0 + 1119`·`t0 + 1120`·`t0 + 1120 + 1259`·`t0 + 1120 + 1260` 에서 적는다. (나) 느린 응답: 같은 조작에서 응답을 `t0 + 1500` 에 푼다. `t0 + 1679`·`t0 + 1680`·`t0 + 1680 + 1260` 에서 적는다(흔들림 끝은 `max(4, ceil(1500 / 280)) × 280 = 1680`). (다) 흔들기 경로: 센서 문맥으로 `feedShake(2×BASE)` 를 보내 게이지가 100 이 된 시각을 `t0` 로 두고 (가) 와 같이 `t0 + 1120`·`t0 + 2380` 에서 적는다. (라) 전체 경로에서 `video` 요소 수와 `E_STICK` 요소가 한 번에 몇 개까지 있었는지(막대 최대 수)를 적는다.
- 관측 결과: (가) `t0` 직후 `data-stage="shake"`·`data-motion="full"` 이고 `E_STICK` 0개이며 `E_WAIT` 가 보이고 게이지 100 이다(`E_HOLD`·`E_SHAKE` 가 눌리지 않는다). `t0 + 1119` 까지 `shake` 그대로(응답이 와 있어도 막대 0개). `t0 + 1120` 에 `data-stage="pull"` 이고 `E_STICK` 이 정확히 1개다. `t0 + 1120 + 1259` 까지 `pull` 이고 `replaceSpy` 0번이다. `t0 + 1120 + 1260` 에 `replaceSpy` 가 결과 주소(`/omikuji/result/<KST 날짜>/<회차>`)로 정확히 1번 불린다. (나) `t0 + 1679` 까지 `shake`·막대 0개이고 `t0 + 1680` 에 `pull` 이다. `t0 + 1680 + 1260` 에 `replaceSpy` 1번이다. 응답이 늦을수록 `replaceSpy` 가 그만큼 늦다. (다) (가) 와 같은 시간표를 따른다. 흔들기든 꾹 누르기든 입력 방식이 연출에 영향이 없다. (라) 모든 시각에 `video` 가 0개이고 `E_STICK` 이 한 번에 0개 또는 1개뿐이다(최대 1). 연출 중 단계 이름(`GRADES` 의 한글 단계 이름 일곱)이 화면 어디에도 글자로 없다.

### TC-epic-20261119-010 움직임 줄이기에서는 이동 애니메이션이 없고 응답이 오면 바로 막대 하나가 보이다 결과 화면으로 간다
verifies: AC-epic-20261119-006; oracle: widget

- 전제: TC-009 와 같은 대역·상수·Key 를 이 TC 안에서도 둔다. 「움직임 줄이기 대역」 을 `reducedMotion: true` 로 놓는다(패널을 그리기 전에 놓는다). `STAGE_MOTION.PULL_HOLD_MS` 가 700 인지 먼저 본다.
- 동작: (가) 꾹 눌러서 뽑기로 `t0` 에 요청을 보내고 응답을 `t0 + 300` 에 푼다. `t0` 직후, `t0 + 299`, `t0 + 300`, `t0 + 300 + 699`, `t0 + 300 + 700` 에서 `E_BUCKET` 의 `data-stage`·`data-motion`, `E_STICK` 요소 수, `replaceSpy` 호출 수, 통 요소와 그 후손의 인라인 `style` 의 `animation`·`transition`·`transform` 선언과 `animate-` 로 시작하는 클래스 수를 적는다. (나) 응답을 `t0 + 0` 에 바로 푸는 경우도 같은 시각표로 적는다. (다) 같은 대역을 `reducedMotion: false` 로 바꾼 새 패널에서 (가) 의 `t0` 직후 `data-motion` 만 적는다.
- 관측 결과: (가) `t0` 직후 `data-stage="shake"`·`data-motion="reduced"` 이고 `E_STICK` 0개이며 「뽑기를 받는 중이에요」(`E_WAIT`)만 보인다. 응답이 오기 전 `t0 + 299` 까지 그대로다. `t0 + 300`(응답이 온 순간)에 최소 흔들림 횟수를 기다리지 않고 바로 `data-stage="pull"` 이고 `E_STICK` 이 정확히 1개다. `t0 + 300 + 699` 까지 `replaceSpy` 0번이고 `t0 + 300 + 700` 에 결과 주소로 정확히 1번 불린다. 모든 시각에 `animation`·`transition`·`transform` 선언과 `animate-` 클래스를 가진 요소가 0개다. `video` 가 0개다. (나) 응답이 즉시 와도 `t0` 에서 바로 `pull`·막대 1개이고 700ms 뒤 `replaceSpy` 1번이다. (다) `data-motion` 이 `full` 이다.

### TC-epic-20261119-011 응답이 오류이거나 연결이 끊기거나 소진이면 막대 없이 통이 서고 다시 시도가 성공하면 흔들림 없이 막대 단계로 가서 결과 화면으로 간다
verifies: AC-epic-20261119-006; oracle: widget

- 전제: TC-009 와 같은 대역·상수·Key 와 `E_FAIL = 'ux.epic_20261119.01.fail_message'`, `E_RETRY = 'ux.epic_20261119.01.retry_button'`, `E_SOLD = 'ux.epic_20261119.01.sold_out_message'`, `E_LAST = 'ux.epic_20261119.01.last_result_link'` 를 이 TC 안에서 둔다. 가짜 서버가 서버 오류(500)·연결 끊김(`fetch` 거부)·소진(409)·성공(200)을 낼 수 있다. 화면 문구는 UX-epic-20261119-01 3절 값을 테스트 안 상수로 둔다(`FAIL_SERVER = '뽑기를 받지 못했어요. 남은 횟수는 그대로예요.'`, `FAIL_OFFLINE = '인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.'`, `WAIT = '뽑기를 받는 중이에요'`). 움직임 줄이기는 꺼짐이다.
- 동작: (가) 서버 오류: 꾹 눌러 확정하고 `t0` 에서 500 응답을 푼 뒤 `t0 + 5000` 까지 앞당긴다. (나) 연결 끊김: 같은 조작에서 `fetch` 가 거부된다. (다) (가) 의 화면에서 `E_RETRY` 를 누르고 가짜 서버가 이번에는 성공(같은 요청 키)을 낸다. 누른 직후 `E_BUCKET` 의 `data-stage` 와 `E_WAIT`·`E_STICK`, 응답 직후 `data-stage`, 그리고 `+ 1260` 시각의 `replaceSpy` 를 적는다. (라) 소진: 같은 조작에서 409 응답을 푼다. 각 시각마다 `data-stage`·`E_STICK` 수·`replaceSpy` 호출 수·`requests` 를 적는다.
- 관측 결과: (가) 응답 직후 `data-stage="idle"` 이고 `E_STICK` 0개, 통이 서 있다. `E_FAIL`(`role="alert"`)에 `FAIL_SERVER` 가 보이고 `E_RETRY` 가 눌린다. `replaceSpy` 0번이다. 남은 횟수 줄 글이 바뀌지 않는다. `t0 + 5000` 까지 `pull`·`done` 으로 가지 않는다. (나) 같은 결과이고 `E_FAIL` 글이 `FAIL_OFFLINE` 이다. (다) 누른 직후 `data-stage` 가 `idle` 로 남고 `E_WAIT`(`WAIT`)만 보이며 흔들림 단계(`shake`)를 거치지 않는다. 성공 응답이 오면 곧바로 `pull` 이고 `E_STICK` 이 정확히 1개다. `pull` 시작 + 1260 에 `replaceSpy` 가 결과 주소로 1번 불리고 이 흐름 전체에서 뽑기 요청 본문의 요청 키가 처음 요청과 같다(`requests` 가 둘이고 요청 키 같음). (라) 소진 응답 뒤 `data-stage="idle"`·`E_STICK` 0개이고 `E_SOLD`·`E_LAST` 가 보이며 `E_HOLD`·`E_SHAKE` 와 `E_GAUGE` 가 DOM 에 없다. `replaceSpy` 0번이다.

### TC-epic-20261119-012 서버가 발급한 뽑기의 결과 화면이 연출을 마치고 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가고 연출 중·새로고침·지난 날짜·동의 전에는 나가지 않는다
verifies: AC-epic-20261119-007; oracle: widget; observes: EVT-epic-20261119-01

- 전제: 1절 「GA4 대역」(granted)·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」·「결과 화면 렌더」·「시각 대역」. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']`(앞 증분 규격)이고 `ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw.input` 이 `{'shake','alt'}`, `.visit` 이 `{'first','return','repeat'}` 인지 먼저 본다. 허용 매개변수 이름·값은 analytics-spec 1절을 테스트 안 독립 상수로 옮긴다. `GRADES` 일곱 값.
- 동작: (가) 시계 `T0`. 패널을 렌더하고 꾹 눌러서 뽑기(`input=alt`)로 확정한다. 확정 직후부터 연출이 끝나 `replaceSpy` 가 불리기 전까지 `omikuji_draw` 개수를 적는다. 결과 주소로 이동한 것으로 보고 결과 화면을 렌더한 직후 개수를 적고 같은 결과 화면을 새로고침한다(G1 = 저장소 행의 단계). (나) 같은 세계에서 새 패널을 렌더해 흔들기(`input=shake`, 센서 `available-android`)로 한 번 더 뽑아 결과를 렌더한다(G2, 같은 날 두 번째). (다) 시계를 `T1` 로 옮기고 새 패널로 한 번 더 뽑는다(G3, 다음 날 첫 뽑기). (라) 새 세계에서 `rec = seed(TOKEN_A, DAY0, 1, 'junghyung')` 를 `T0` 로 시드한 뒤 시계를 `T1` 로 옮기고 `sessionStorage` 를 비운 채 결과 화면(지난 날짜)을 렌더한다. (마) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 (가) 를 되풀이한다.
- 관측 결과: (가) 확정부터 연출 끝(`replaceSpy` 호출)까지 `omikuji_draw` 가 0건이다(연출 단계는 이벤트를 보내지 않는다). 결과 화면 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수에 `grade`·`draw_index`·`input` 세 키가 모두 있고 키 집합이 `{grade, draw_index, input, visit}` 안이다. `grade` 가 `GRADES` 안이고 G1 과 같으며 `draw_index` 가 `'1'`, `input` 이 `'alt'`, `visit` 이 `'first'` 다. 새로고침 뒤 더 늘지 않는다. (나) 1건 더 늘어 누적 2건이고 `{ grade: G2, draw_index: '2', input: 'shake', visit: 'repeat' }` 다. (다) 1건 더 늘고 `{ grade: G3, draw_index: '1', visit: 'return' }` 이고 `input`·`grade` 가 허용 값 안이다. 세 건 모두 매개변수 값이 `TOKEN_A`·단지 토큰·행의 `drawId`·시조 세 줄·`reading` 어느 것과도 같지 않고 담지도 않는다. (라) 렌더 전체에서 `omikuji_draw` 가 0건이다. (마) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다. 소리·진동을 켜는 누름과 연출 단계 변화는 어느 경우에도 이벤트를 만들지 않는다(`omikuji_draw` 외 이벤트도 0건).

### TC-epic-20261119-013 동의한 세션에서 뽑기 화면 경로를 열면 page_view 가 경로 /omikuji 로 한 번 나가고 쿼리는 빠지며 동의 전에는 나가지 않는다
verifies: AC-epic-20261119-007; oracle: widget; observes: EVT-epic-20261119-02; baseline: green

- 전제: 1절 「GA4 대역」(`installGtagProbe`)·`renderWithConsent`(epic-20261102 계획). 이 TC 는 앞 증분이 이미 만든 `page_view` 동작(뽑기 화면 경로 `/omikuji` 를 쿼리 없이 한 번 알리고 동의 전에는 보내지 않음)을 이 증분이 그대로 보존하는지 보는 새 TC 라 쓰는 시점에 green 이다(`baseline: green`). 이 증분은 그 동작을 바꾸지 않는다. 이 이벤트는 GA4 가 자동으로 내는 `page_view` 이고 코드를 더하지 않는다(analytics-spec EVT-02). 시험은 앱의 분석 제공자(ADR-0024 의 한 길)가 이 경로를 gtag 로 알리는 호출을 본다. `page_view` 가 `gtag('event','page_view',…)` 로 나가는지 `gtag('config', id, { page_path })` 의 자동 전송으로 나가는지는 첫 task 가 ADR-0024 구현으로 확인해(확인 항목 1) 기록의 읽기만 맞춘다. 이 TC 는 어느 쪽이든 「뽑기 화면 경로의 페이지 보기」 호출이 기록에 있는지를 본다.
- 동작: (가) 허용(`initialConsent: 'granted'`)한 세션에서 경로를 `/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3` 로 두고 앱 틀과 뽑기 화면을 렌더한다. (나) 같은 세션에서 경로를 `/omikuji/result/2026-12-01/1` 로 옮긴다. (다) 경로를 `/omikuji/s/abc` 로 옮긴다. (라) 거부(`denied`) 문맥에서 (가) 를 되풀이한다. (마) 고르기 전(`pending`) 문맥에서 (가) 를 하고 이어 허용을 고른다.
- 관측 결과: (가) 뽑기 화면 경로의 페이지 보기 호출이 정확히 1건이고 그 경로 값이 `/omikuji`(쿼리·`utm_*` 가 빠진 값)다. (나)(다) 결과 화면·공유 페이지 경로의 호출은 MET-03 이 세지 않는 다른 경로 값(`/omikuji/result/…`, `/omikuji/s/…`)이고 `/omikuji` 와 같지 않다. (라) GA4 요청 합이 0 이고 `window.dataLayer` 에 페이지 보기 항목이 0건이다. (마) 고르기 전에는 0건이고 허용한 뒤 한 번 나간다(메모리에 두었다가 보낸다, ADR-0024).

### TC-epic-20261119-014 이미지 저장·링크 복사·기기 공유는 omikuji_share 를 grade 와 method 두 매개변수로 한 번씩 보내고 실패·취소에는 보내지 않으며 저장·공유 버튼이 보이면 omikuji_share_view 가 나간다
verifies: AC-epic-20261119-007; oracle: widget; observes: EVT-epic-20261119-03, EVT-epic-20261119-04

- 전제: 1절 「결과 화면 렌더」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「GA4 대역」(granted)·「화면에 들어옴」. `ANALYTICS_EVENT_PARAMS.omikuji_share` 가 `['grade', 'method']`, `.omikuji_share_view` 가 `['grade']` 이고 `ANALYTICS_EVENT_PARAM_VALUES.omikuji_share.method` 가 `{'image','link','native'}` 인지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'sohyung')`. 경우마다 새 렌더에서 시작한다. 버튼 Key: `e.02.save_image`·`e.02.share_button`·`e.02.copy_link`(레지스트리 값을 글자째), 저장 상태 `e.02.save_status`.
- 동작: (가) 저장 버튼이 `reveal(…, 0.6)` 로 처음 보인다(두 번). (나) 이미지 저장을 눌러 마친다. (다) 링크 복사를 누른다(클립보드 허용). (라) 시스템 공유를 누르고 `navigator.share` 가 resolve 한다. (마) 시스템 공유를 누르고 `navigator.share` 가 `AbortError` 로 reject 한다(취소). (바) 클립보드 쓰기가 reject 해 직접 복사 칸이 열린다. (사) 저장 실패(`toBlob` 이 `null`). (아) `navigator.canShare` 가 거짓인 기기에서 이미지 저장을 눌러 내려받기로 돌아간다. (자) (나) 를 같은 화면에서 한 번 더 한다. (차) 거부 문맥에서 (가)(나) 를 되풀이한다.
- 관측 결과: (가) `omikuji_share_view` 가 1건 `{ grade: 'sohyung' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. (나) `omikuji_share` 가 저장을 마치기 전에는 0건이고 마친 뒤 정확히 1건 `{ grade: 'sohyung', method: 'image' }` 다. (다) 1건 `{ grade: 'sohyung', method: 'link' }`. (라) 1건 `{ grade: 'sohyung', method: 'native' }`. (마) 0건. (바) 0건이고 직접 복사 칸이 열린다. (사) 0건이고 저장 실패 안내는 `e.02.save_status` 문단 한 곳에만 나오며 `role="alert"` 요소가 0개다. (아) 내려받기(`URL.createObjectURL`·앵커 클릭)가 1번이고 `omikuji_share` 가 1건 `{ grade: 'sohyung', method: 'image' }` 다. (자) 누적 2건(누를 때마다 한 번). 모든 `omikuji_share` 의 사용자 정의 매개변수 키 집합이 정확히 `{grade, method}` 이고 값이 허용 값 안이다. (차) GA4 요청 합이 0 이다.

### TC-epic-20261119-015 결과 아래 본편 길 보기·누름과 상세 결제 화면 이벤트가 앞 정의 그대로 나가고 거부 문맥에서는 나가지 않는다
verifies: AC-epic-20261119-007; oracle: widget; observes: EVT-epic-20261119-05, EVT-epic-20261119-06, EVT-epic-20261119-07, EVT-epic-20261119-08

- 전제: MET-epic-20261119-05 의 분모(`omikuji_saju_cta_view`)·분자(`purchase_button_click`)와 해석 값(`omikuji_saju_cta_click`·`checkout_view`)이 기대는 이벤트가 이 증분에서도 앞 정의 그대로 나가는지 본다. GA4 대역(granted, `callbackDelayMs: 0`). `ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']` 인지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'daeun')` 으로 결과 화면을 렌더한다. 본편 길 Key 는 `E_MAIN = 'ux.epic_20261119.02.main_path'`. 결제 화면은 앞 증분 TC-omikuji-draw-i4-010 과 같은 진입점(epic-20261102 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)이고 Key `ux.open_to_unlock.04.consent_checkbox`·`ux.open_to_unlock.04.pay_button` 이다.
- 동작: (가) 결과 화면 렌더 직후와 `reveal(E_MAIN, 0.6)` 두 번 뒤, 이어 `E_MAIN` 을 `fireEvent.click` 한 뒤의 이벤트와 이동 기록. (나) 결제 화면을 렌더하고 동의를 체크한 뒤 결제 버튼을 누른다. (다) 거부 문맥에서 (가) 를 되풀이한다.
- 관측 결과: (가) 렌더 직후 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 0건이다. 첫 `reveal` 뒤 `omikuji_saju_cta_view` 1건 `{ grade: 'daeun' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. 누름 뒤 `omikuji_saju_cta_click` 이 1건 `{ grade: 'daeun' }` 이고 그 기록이 이동 기록보다 앞이다. (나) 렌더 뒤 `checkout_view` 가 정확히 1건 `{ product: 'luck-deep' }` 이다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method` 키가 섞이지 않는다. (다) 네 이벤트의 GA4 요청 합이 0 이다.

### TC-epic-20261119-016 뽑기 화면·결과 화면·결과별 공유 페이지에서 나가는 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다
verifies: AC-epic-20261119-007; oracle: widget; observes: EVT-epic-20261119-01, EVT-epic-20261119-03, EVT-epic-20261119-04

- 전제: 1절 「GA4 대역」(granted)·「개인정보 대조」·「공유 주소 꼴」. 시험이 만든 금지 값 `FORBID`(테스트 안 독립 상수, 서로 겹치지 않는 구별되는 글자): 생년월일 `1991-03-27`·`19910327`, 소원 글 `새 직장에서 인정받고 싶어요`, 브라우저 뽑기 토큰 `TOKEN_A`, 기록의 `rec.drawId`, 공유 ID `ss = sid(rec)`, 그 뽑기의 시조 세 줄과 풀이와 「오늘 해 볼 일」(`verseFor(g, rec.verseNo)`), 센서 값 숫자 `7.123456`·`-3.654321`(흔들기 표본의 가속도로 실제 보낸다). 생년월일·소원 글은 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심어 둔다. `ALLOWED_KEYS = { omikuji_draw: [grade, draw_index, input, visit], omikuji_share_view: [grade], omikuji_share: [grade, method], omikuji_shared_view: [grade] }` 와 값 표는 `ANALYTICS_EVENT_PARAM_VALUES` 를 읽지 않고 analytics-spec 1절을 테스트 안 독립 상수로 옮긴다(`grade` 일곱, `draw_index` `'1'`~`'3'`, `input` `shake`·`alt`, `visit` `first`·`return`·`repeat`, `method` `image`·`link`·`native`). 이 TC 는 연출이 끼어도 이 성질이 유지되는지 보려고 뽑기 확정부터 연출 끝까지를 가짜 타이머로 지난다.
- 동작: (1) 뽑기 화면: 패널을 렌더하고 흔들기 표본(센서 값 위 두 숫자 포함)으로 `feedShake(2×SHAKE_TARGET_BASE)` 해 연출을 끝까지(시계를 5000ms 앞당겨) 지난 뒤 결과를 렌더한다. (2) 결과 화면: 저장 버튼을 `reveal` 하고 이미지 저장·링크 복사·시스템 공유를 한 번씩 한다. (3) 결과별 공유 페이지: `renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 를 렌더한다. 세 화면의 이벤트 기록(`gtag` 대역의 호출 `{ name, params }`)을 모은다.
- 관측 결과: ① 구조: 이벤트가 네 이름(`omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_shared_view`)마다 정확히 1건 이상(`omikuji_share` 는 3건)이고 사용자 정의 매개변수 키가 `ALLOWED_KEYS` 의 그 이벤트 키 집합 안이며 값이 위 값 표 안이다(문자열이 표 밖이면 실패). `omikuji_shared_view` 는 1건 `{ grade }` 다. 연출 단계 이름(`idle`·`shake`·`pull`·`done`)이나 `data-stage` 값이 어느 이벤트의 이름·매개변수에도 없다. ② 내용: 네 이벤트 모든 호출의 `JSON.stringify(params)`(GA4 기본 칸을 뺀 사용자 정의 매개변수) 어디에도 `FORBID` 의 어느 값도 글자로 나오지 않는다. 공유 페이지 주소의 공유 ID 는 GA4 기본 칸(페이지 주소)에만 남고 사용자 정의 매개변수에는 없다. 거부 문맥에서는 GA4 요청 합이 0 이다.

### TC-epic-20261119-017 소흉·중흉·대흉 결과 화면에 불태우기·가격·구매 길이 없고 풀이가 오늘 해 볼 일 한 줄로 끝난다
verifies: AC-epic-20261119-008; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」. 단계 `HYUNG = ['sohyung','junghyung','daehyung']` 각각에 기록 `rec_g = seed(TOKEN_A, DAY0, 1, g)` 를 만든다. 비교용으로 `rec_ok = seed(TOKEN_A, DAY0, 1, 'daeun')` 도 만든다. Key: `E_TODAY = 'ux.epic_20261119.02.today_task'`, `E_READING = 'ux.epic_20261119.02.reading'`, `E_MAIN = 'ux.epic_20261119.02.main_path'`, 단계 이름 `e.02.grade_name`. 금지 낱말 `BURN = '불태우기'`, 가격 정규식 `PRICE = /[0-9][0-9,]*\s*원/`, 구매 길 주소 조각 `BUY_PARTS = ['/checkout', '/pay', 'purchase', '/result/pay']`(앞 증분 결제 경로, `a` 요소의 `href` 에서 찾는다). `verseFor(g, rec_g.verseNo)` 로 그 뽑기의 「오늘 해 볼 일」 글을 읽는다.
- 동작: 흉 셋과 `daeun` 의 결과 화면을 각각 새로 렌더하고 `document.body.textContent`, 모든 `a`·`button` 의 `href`·글, `E_TODAY`·`E_READING` 을 읽는다.
- 관측 결과: 흉 셋 모두에서 (1) 화면 전체 글에 `BURN` 이 0번이다. (2) `PRICE` 에 맞는 글이 0건이다(「원」 으로 끝나는 숫자 표시 없음). (3) 모든 `a` 의 `href` 에 `BUY_PARTS` 의 어느 조각도 없고 결제·구매를 말하는 버튼 글(「구매」「결제」「살래요」)이 0개다. `E_MAIN` 은 `daeun` 의 `E_MAIN` 과 같은 `href`(본편 길 생년월일 입력)를 가진다. (4) `E_TODAY` 가 정확히 1개이고 글이 `/^오늘 해 볼 일/` 에 맞으며 `verseFor` 가 낸 「오늘 해 볼 일」 글과 같다. `E_READING` 이 비어 있지 않다. (5) 단계 이름이 그 `g` 의 한글 단계 이름이고 흉 결과 화면의 화면 요소 Key 집합이 `daeun` 결과와 같다.

## 5. 엔지니어 확인 요청 (이 task 가 ADR-0047 N절 「첫 task 확인 항목」 에 확인한 값을 적는다)

1. `page_view` 가 앱에서 어떻게 나가는지(`gtag('event','page_view')` 인지 `config` 의 자동 전송인지)와 경로 값에서 쿼리를 빼는 곳(TC-013).
2. `shakeStep` 의 첫 표본 처리와 크기 계산(성분별 합인지 벡터 크기인지)과 `SHAKE_NOISE_FLOOR`·`SHAKE_TARGET` 의 머지본 값(TC-004·005 의 `feedShake`).
3. 가짜 타이머가 `Date.now()`·`performance.now()` 둘 다 올리는지, 패널의 `t0` 가 어느 시계를 읽는지(TC-009~011).
4. 「흔들기 시작」 단추와 「꾹 눌러서 뽑기」 의 Key 이름이 레지스트리 값으로 옮겨 가는지, 결과 화면 `e.02.main_path` 가 가리키는 주소(TC-015·017).
5. 저장소 시험 실행 환경에 브라우저 자동화(Playwright 등)가 있는지. 있으면 폭 375·1280 넘침을 integration TC 로 더할 수 있다(이 task 는 더하지 않는다).
6. 결과 화면·공유 페이지·패널의 진입점 이름과 `OmikujiDrawTracker` 가 `omikuji_draw` 를 내는 시점(TC-012).
7. 머지본에 `usePrefersReducedMotion` 같은 훅과 `matchMedia` 대역이 있는지(TC-010).
8. ADR-0047 N절 첫 task 확인 항목 1~9 전부(가중치 단위, 이전 확률표에 기댄 시험 위치, 패널의 `router.replace` 줄, 바탕 빛 자리, 테마 토큰 이름, 옛→새 Key 문자열, 앞 증분 시험의 `router.replace` 기대, main 의 CIC-0002 리포트 단계).
