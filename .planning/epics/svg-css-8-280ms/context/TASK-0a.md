# context TASK-0a — ADR-0056 사본과 S4a 가 본 Source 사실

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 설계 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다. TASK-1·TASK-0d 도 이 파일의 3·5절을 읽는다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0056-draw-motion-waapi.md | 51ac65810f4089fd51583c80d0e66b25a14a50c4 |
| epics/svg-css-8-280ms/ux/keys.md | 9078e8273a95560c3835515c138f8ee08ed1353c |
| epics/svg-css-8-280ms/test-plan.md | 900ccb1a20d4371a810ebba50f4e1b8fa596002d |

2026-12-01 S4a 재계획(둘째): S3 승인본(DESIGN-svg-css-8-280ms@80850a5)의 테스트 계획 판이 900ccb1 이다. 이 사본이 옮긴 TC 원문·4·5절은 앞 판(92c8c24)과 글자가 같아 해시만 바꿨다.

2026-12-01 S4a 재계획: S3 재개(Q-svg-css-8-280ms-02)로 ADR-0056·테스트 계획 판이 위 해시로 바뀌었다. ADR 은 N절에 2026-12-01 줄 하나가 붙었고 결정·6절 시그니처·7절은 그대로다. 테스트 계획은 TC-011 에 `phase: post_deploy` 가 붙었다. 이 파일 사본은 바뀌지 않는다.

2026-11-29 S4a 재계획: TASK-0a 는 PR #931 로 머지됐다(done). 확인 1~8 의 정본 답은 `impl/TASK-0a.md` 「확인 기록」 이다. 아래 5절 표는 S4a 가 먼저 본 값이라 확인 7 이 다르다(실제는 「있다」, 루트 `package.json` 의 `playwright`). 3절 `motionSample` 반환 타입은 S3 재개 ADR 판(위 해시)에 맞춰 `DeviceMotionSample` 로 고쳤다.

## 2. ADR-0056 결정(원문)

> **결정**: 흔드는 동안 패널은 센서 표본마다 `shake-tilt.ts` 의 순수 함수로 목표 각도만 계산해 산통 Key 요소의 인라인 `style.transform = rotate(<deg>deg)` 로 두고 CSS `transition: transform 120ms ease-out` 이 따라가게 하며, 확정 뒤 흔들림은 기존 CSS 키프레임을 각도 CSS 변수로 받게 하고, 막대 뽑힘과 판 펼침은 `element.animate(상수 키프레임, 상수 타이밍)` 로 그리되 단계 전이(`shake_end`·`pull_end`·`folded`→`unfolding`→`open`)는 `setTimeout` 이 끌고, 움직임 줄이기면 전이·`animate` 호출이 하나도 없으며, 뽑기 화면은 마운트 때 `trackEvent('page_view', { page_location })` 한 번을 보내 이미 정의된 지표 분모를 실제로 낸다.

## 3. ADR-0056 6절 공개 API 시그니처(원문)

ADR-0035·0047·0050·0052·0055 6절에서 바뀌거나 늘어나는 것만 적는다. 적지 않은 심볼은 그 ADR 그대로다. 발급 응답 타입(`DrawResponse`)·`DrawStore`·`DrawPageState`·`OmikujiDrawPanelProps` 와 결과 화면 컴포넌트 props 에 칸을 더하지 않는다(응답 타입 통째 비교 시험이 깨지지 않는다, design-engineer-03). 파일 위치는 TASK-0a 가 머지본 자리에 맞추고 N절에 적는다(시그니처는 그대로).

```text
apps/web/components/omikuji/shake-tilt.ts   // 새 파일. 순수
  export const TILT_MOTION: {
    readonly STRENGTH_FLOOR: 2; readonly STRENGTH_CEIL: 18; readonly GRAVITY: 9.81
    readonly TILT_MIN_DEG: 3; readonly TILT_RANGE_DEG: 11            // 3 + 11×s → 3°~14°
    readonly FOLLOW_MS: 120; readonly REST_AFTER_MS: 300; readonly REST_MS: 200
    readonly CARRY_WINDOW_MS: 500; readonly CARRY_MIN_DEG: 6; readonly CARRY_MAX_DEG: 14; readonly HOLD_SHAKE_DEG: 8
    readonly PIVOT: '50% 92%' }                                       // DESIGN.md motion.bucket-tilt-live·bucket-shake 를 옮긴 값
  export function shakeMagnitude(sample: MotionSample): number         // acceleration 크기, 없으면 |accelerationIncludingGravity 크기 − GRAVITY|, 둘 다 없으면 0
  export function shakeStrength(sample: MotionSample): number          // clamp((m − 2) / 16, 0, 1)
  export function liveTiltDeg(sample: MotionSample, prevDeg: number): number
    // 부호 × (TILT_MIN_DEG + TILT_RANGE_DEG × s). 부호는 x 부호, x 가 0 이면 prevDeg 의 반대쪽(prevDeg 가 0 이면 +)
  export function restDue(lastActiveAtMs: number | null, nowMs: number): boolean   // lastActiveAtMs 가 있고 nowMs − lastActiveAtMs ≥ REST_AFTER_MS
  export interface TiltHistory { push(atMs: number, deg: number): void; peakWithin(nowMs: number): number | null }   // 창 CARRY_WINDOW_MS 안 |deg| 최대. 창 밖은 버린다
  export function createTiltHistory(): TiltHistory
  export function confirmShakeAngleDeg(input: 'shake' | 'alt', peakAbsDeg: number | null): number
    // shake 이고 peak 가 있으면 clamp(peak, CARRY_MIN_DEG, CARRY_MAX_DEG), 그 밖은 HOLD_SHAKE_DEG
  // MotionSample 은 ADR-0035 gauge.ts 의 타입(acceleration·accelerationIncludingGravity 의 x·y·z)이다

apps/web/components/omikuji/draw-stage.ts   // 순수. 바뀌는 것(나머지는 ADR-0047·0050 6절 그대로)
  export const STAGE_MOTION: {
    readonly SHAKE_ANGLE_DEG: 8; readonly SHAKE_PERIOD_MS: 280; readonly SHAKE_JOLT_PX: 2
    readonly SHAKE_MIN_CYCLES: 2                                       // 앞 판 4
    readonly PULL_PEEK_PX: 18; readonly PULL_PEEK_MS: 140; readonly PULL_PAUSE_MS: 200
    readonly PULL_POP_PX: 58; readonly PULL_POP_MS: 240; readonly PULL_SETTLE_MS: 80
    readonly PULL_RISE_PX: 52                                          // 선 자리. 앞 판과 같다
    readonly PULL_RISE_MS: 660                                         // 앞 판 560. = PEEK + PAUSE + POP + SETTLE
    readonly PULL_HOLD_MS: 160                                         // 앞 판 700
    readonly REDUCED_HOLD_MS: 700 }
  export const MOTION_BUDGET_MS: 2380
  export const STICK_PULL_KEYFRAMES: readonly Keyframe[]
    // [{offset:0, transform:'translateY(0px)', easing:'ease-out'}, {offset:0.2121, transform:'translateY(-18px)', easing:'linear'},
    //  {offset:0.5152, transform:'translateY(-18px)', easing:'ease-out'}, {offset:0.8788, transform:'translateY(-58px)', easing:'ease-in-out'},
    //  {offset:1, transform:'translateY(-52px)'}]. 오프셋은 구간 길이 / PULL_RISE_MS 를 넷째 자리에서 반올림한 값
  export const STICK_PULL_TIMING: Readonly<KeyframeAnimationOptions>   // { duration: 660, fill: 'forwards' }
  export type StickPullPhase = 'rise' | 'pause'
  export function stickPullPhases(keyframes: readonly Keyframe[]): readonly StickPullPhase[]
    // 이웃 키프레임의 translateY 를 견줘 같으면 'pause', 위로(더 음수) 가면 'rise'. 이어진 같은 갈래는 하나로 접는다(넘침 뒤 내려섬은 'rise' 뒤에 붙지 않고 버린다). STICK_PULL_KEYFRAMES → ['rise','pause','rise']
  export function shakeEndDelayMs(elapsedMs: number): number   // 식 그대로: max(SHAKE_MIN_CYCLES, ceil(elapsed / 280)) × 280 − elapsed. (0)=560, (1)=559, (560)=0, (561)=279, (1000)=120
  export function pullDurationMs(motion: StageMotion): number  // full: PULL_RISE_MS + PULL_HOLD_MS(820), reduced: REDUCED_HOLD_MS(700)
  export function plannedRevealMs(): number                    // shakeEndDelayMs(0) + pullDurationMs('full') + PAPER_UNFOLD.TOTAL_MS = 1860

apps/web/components/omikuji/paper-unfold.ts   // 새 파일. 순수(sessionStorage 는 인자로 받는다)
  export type PaperState = 'folded' | 'unfolding' | 'open'
  export const PAPER_UNFOLD: { readonly FOLD_MS: 240; readonly FOLDS: 2; readonly TOTAL_MS: 480 }
  export const FOLD_KEYFRAMES: readonly Keyframe[]     // [{transform:'rotateX(-90deg)'}, {transform:'rotateX(0deg)'}]. transform-origin 은 CSS(그 겹의 위 접힌 선)
  export const FOLD_TIMING: Readonly<KeyframeAnimationOptions>   // { duration: 240, easing: 'ease-out', fill: 'forwards' }
  export const CLIP_KEYFRAMES: readonly Keyframe[]     // inset(0 0 66.667% 0) → inset(0 0 33.333% 0) → inset(0 0 0 0), duration 480, ease-out
  export const REVEAL_KEYFRAMES: readonly Keyframe[]   // [{opacity:0},{opacity:1}], duration 240, ease-out, fill forwards
  export const FRESH_UNFOLD_KEY: 'omikuji:unfold'
  export function rememberFreshUnfold(resultPath: string, storage?: Storage | null): void   // 실패는 삼킨다
  export function takeFreshUnfold(resultPath: string, storage?: Storage | null): boolean    // 같은 경로면 지우고 true, 아니면 false(다른 경로 값은 지운다)
  export function initialPaperState(opts: { fresh: boolean; reducedMotion: boolean }): PaperState   // fresh 이고 reducedMotion 이 아니면 'folded', 그 밖 'open'
  export function paperTimeline(): readonly { readonly atMs: number; readonly state: PaperState; readonly start: readonly ('fold_second' | 'fold_third' | 'reveal' | 'clip')[] }[]
    // unfolding 시작을 0 으로 [{0,'unfolding',['fold_second','clip']}, {240,'unfolding',['fold_third','reveal']}, {480,'open',[]}]

apps/web/components/omikuji/ux-key.ts   // 늘어나는 것
  export const UX_KEY_FOLD_SECOND: 'ux.svg_css_8_280ms.02.fold_second'
  export const UX_KEY_FOLD_THIRD: 'ux.svg_css_8_280ms.02.fold_third'
  export const SVG_CSS_8_280MS_KEYS: readonly ['ux.svg_css_8_280ms.02.fold_second', 'ux.svg_css_8_280ms.02.fold_third']   // keys.md 2절과 같다. EPIC_20261119_I2_KEYS 에 넣지 않는다
  // uxKeyE20261119I2·EPIC_20261119_I2_KEYS·MOVED_UX_KEYS·UX_KEY_MAIN_PATH_GUIDE 는 그대로

apps/web/components/omikuji/PullBucket.tsx   // 'use client'. 바뀌는 것
  export const PullBucket: React.ForwardRefExoticComponent<{ stage: DrawStage; motion: StageMotion; shakeAngleDeg: number } & React.RefAttributes<HTMLDivElement>>
    // ref 는 bucket Key 요소(래퍼). 인라인 style: --shake-angle: `${shakeAngleDeg}deg`, transform-origin 50% 92%, motion==='full' 이면 transition transform var(--tilt-follow,120ms) ease-out
    // data-ux-key·aria-hidden·data-stage·data-motion 은 그대로. 세기·각도 data-* 를 두지 않는다
    // stage 가 pull 이 되는 커밋 뒤 효과에서 pulled_stick 에 motion==='full' && typeof el.animate === 'function' 이면 el.animate(STICK_PULL_KEYFRAMES, STICK_PULL_TIMING) 한 번, 아니면 인라인 transform translateY(-52px)
    // 상승 CSS 키프레임은 지운다. 흔들림 CSS 키프레임은 rotate(var(--shake-angle)) 로 읽는다

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. props 그대로. 바뀌는 것
  // devicemotion 처리기: 지금의 shakeStep(게이지) 옆에서, stage 가 idle 이고 motion 이 full 이면 deg = restDue(...) ? 0 : liveTiltDeg(sample, prevDeg)
  //   → bucketRef.current.style.transform = `rotate(${deg}deg)`, 정지 때만 --tilt-follow 200ms, tiltHistory.push(now, deg). React 상태로 올리지 않는다
  // begin 순간: shakeAngleDeg = confirmShakeAngleDeg(input, tiltHistory.peakWithin(now)) 를 상태로 두고 인라인 transform 을 지운다
  // done 효과(ADR-0050·0052 의 한 곳, 순서 그대로)에서 router.replace 바로 앞에 rememberFreshUnfold(resultPath). replay 여도 부른다
  // 세기·각도·가속도 값을 요청·이벤트·storage·data-* 에 쓰지 않는다

apps/web/components/omikuji/OmikujiReveal.tsx   // 새 파일. 'use client'
  export interface OmikujiRevealProviderProps { resultPath: string; children: React.ReactNode; storage?: Storage | null; matchMedia?: (q: string) => MediaQueryList }
  export function OmikujiRevealProvider(props: OmikujiRevealProviderProps): JSX.Element
    // 처음 상태 'open'(서버 렌더와 같다). useLayoutEffect(서버 no-op) 에서 initialPaperState({ fresh: takeFreshUnfold(resultPath), reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches })
    // 'folded' 면 requestAnimationFrame 뒤 paperTimeline 대로 setTimeout 으로 상태를 바꾸고 각 start 에 animate 를 부른다(animate 가 없으면 부르지 않는다). 언마운트 때 타이머·rAF 를 지운다
  export function OmikujiPaperFigure(props: { className?: string; children: React.ReactNode }): JSX.Element
    // <figure data-ux-key="ux.epic_20261119_i2.02.result_art" data-paper={state}>{children}{state !== 'open' && 겹 둘}</figure>
    // 겹: <div aria-hidden="true" data-ux-key={UX_KEY_FOLD_SECOND}/> · <div aria-hidden="true" data-ux-key={UX_KEY_FOLD_THIRD}/>. 글자 없음
  export function OmikujiRevealGroup(props: { children: React.ReactNode }): JSX.Element   // state 가 'folded' 면 opacity 0(자리 유지), 'open' 이면 1

apps/web/components/omikuji/OmikujiResult.tsx   // 서버 컴포넌트. props 그대로. 바뀌는 것
  // 판 figure 를 OmikujiPaperFigure 로, 풀이(reading)부터 본편 길 묶음까지를 OmikujiRevealGroup 으로 감싸고 둘을 OmikujiRevealProvider(resultPath = 이 결과 경로) 안에 둔다
  // 회차 줄·grade_name 은 Provider 밖이나 Group 밖(처음부터 보인다). 판 안 내용·Key·문구·순서·저장 이미지 틀은 그대로

apps/web/components/omikuji/OmikujiPageViewTracker.tsx   // 새 파일. 'use client'
  export function omikujiPageLocation(href: string): string   // sanitizePageUrl(href) 에서 쿼리·조각을 뗀 값
  export function OmikujiPageViewTracker(): null               // 마운트 때 한 번 trackEvent('page_view', { page_location: omikujiPageLocation(window.location.href) })
  // apps/web/app/[locale]/omikuji/page.tsx 가 한 번 그린다. 결과·공유 페이지에는 두지 않는다

apps/web/lib/analytics/events.ts   // ADR-0024·0029·0035·0055. 바뀌는 것만
  export interface AnalyticsEventParamMap { /* 기존 그대로 */ page_view: { page_location: string } }
  ANALYTICS_EVENT_PARAMS: page_view → ['page_location']
  // ANALYTICS_EVENT_PARAM_VALUES 에는 page_view 줄을 두지 않는다(값은 sanitizePageUrl 이 거른다). 다른 이벤트의 키·값은 그대로

// 시험 진입점
apps/web/test-support/omikuji.ts   // 늘어나는 것. 머지본에 있는 것은 그대로
  export function stubAnimate(): { calls: { el: Element; keyframes: readonly Keyframe[]; options: KeyframeAnimationOptions | number | undefined }[]; restore(): void }
    // Element.prototype.animate 대역. 부를 때마다 기록하고 finished 가 이미 풀린 가짜 Animation 을 낸다
  export function motionSample(opts: { x: number; y?: number; z?: number; gravity?: boolean }): DeviceMotionSample   // devicemotion 표본 만들기
    // 머지본(TASK-0a PR #931)은 window 에 devicemotion 이벤트로 보낼 수 있게 반환 타입을 DeviceMotionSample 로 따로 냈다. gauge.ts 의 MotionSample 은 평평한 { x, y, z } 라 이벤트로 보낼 수 없다. shake-tilt.ts 의 인자 타입은 MotionSample 그대로다
  export function rotationDeg(el: HTMLElement): number   // style.transform 의 rotate(Ndeg) 에서 N. 없으면 0
  // stubGtag·stubAudio·stubVibrate·stubMatchMedia·rollFor·randomForRoll 은 그대로
test/acceptance/svg-css-8-280ms/disclaimer-baseline.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다). QA 작성 task 소유
  export interface OmikujiDisclaimerBaseline { sourceCommit: string; drawScreen: { disclaimer: string; consentChoices: readonly string[] }; resultScreen: { disclaimer: string; consentChoices: readonly string[] } }
  export function dumpOmikujiDisclaimerBaseline(): Promise<OmikujiDisclaimerBaseline['drawScreen']>   // 뽑기·결과 화면 렌더에서 바닥 안내 글과 동의 띠 선택지 글자를 뽑는다
  export function readOmikujiDisclaimerBaseline(): OmikujiDisclaimerBaseline   // disclaimer-baseline.json

// 시험(비인수, 필수 게이트. CIC-0001 의 pnpm test 안)
apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts
  it: 'omikuji shake strength and live tilt'        // 2.1. shakeStrength 경계(m 2→0, 18→1, 10→0.5), liveTiltDeg 가 세기에 단조 증가·3~14 안·x 부호, restDue 300ms
  it: 'omikuji carried shake angle'                 // 2.2. createTiltHistory 0.5초 창, confirmShakeAngleDeg 의 6·14 자르기와 alt 8
  it: 'omikuji stage motion values'                 // 2.3. STAGE_MOTION 이 DESIGN.md motion 과 같고 PULL_RISE_MS = 합, shakeEndDelayMs 표 값, pullDurationMs 820·700
  it: 'omikuji stick pull pauses then rises'        // 2.3. stickPullPhases(STICK_PULL_KEYFRAMES) = ['rise','pause','rise'], 끝 translateY(-52px)
  it: 'omikuji reveal fits motion budget'           // 2.4. plannedRevealMs() = 1860 ≤ MOTION_BUDGET_MS, paperTimeline 끝 480
  it: 'omikuji paper starts open unless fresh'      // 2.4. initialPaperState 네 조합, take/rememberFreshUnfold 의 경로 대조와 지우기
  it: 'omikuji fold keys match registry'            // SVG_CSS_8_280MS_KEYS 가 keys.md 2절과 같고 EPIC_20261119_I2_KEYS 와 겹치지 않음
  it: 'omikuji page view params sanitized'          // sanitizeEventParams('page_view', { page_location: 'https://x/omikuji?utm_source=a#b' }) 가 쿼리·조각 없는 값만, 다른 키는 버림
  it: 'omikuji motion adds no dependency'           // apps/web/package.json 의존 목록에 lottie·rive·three·gsap·framer-motion 등 애니메이션 라이브러리 이름 0건
```

## 4. TASK-0a 가 두는 것(실제·스텁 구분)

스텁은 import 가 되고 타입이 맞되 동작이 없다. 인수 시험이 import 오류가 아니라 assertion 으로 red 가 되게 하려는 것이다. 지금 화면과 지금 시험 결과를 바꾸지 않는다.

| 심볼 | 파일 | TASK-0a 상태 |
|---|---|---|
| `TILT_MOTION` | shake-tilt.ts(새) | 실제(상수) |
| `shakeMagnitude`·`shakeStrength`·`liveTiltDeg` | shake-tilt.ts | 스텁(0 을 낸다) |
| `restDue` | shake-tilt.ts | 스텁(false) |
| `TiltHistory`·`createTiltHistory` | shake-tilt.ts | 스텁(`push` 는 아무것도 안 하고 `peakWithin` 은 null) |
| `confirmShakeAngleDeg` | shake-tilt.ts | 스텁(`STAGE_MOTION.SHAKE_ANGLE_DEG` 8 을 낸다) |
| `MOTION_BUDGET_MS` | draw-stage.ts | 실제(상수 2380) |
| `STICK_PULL_KEYFRAMES`·`STICK_PULL_TIMING` | draw-stage.ts | 스텁(`[]`, `{ duration: 0 }`) |
| `StickPullPhase`·`stickPullPhases` | draw-stage.ts | 스텁(`[]`) |
| `plannedRevealMs` | draw-stage.ts | 스텁(0) |
| `STAGE_MOTION`·`shakeEndDelayMs`·`pullDurationMs` | draw-stage.ts | 바꾸지 않는다(TASK-1) |
| `PaperState`·`PAPER_UNFOLD`·`FOLD_KEYFRAMES`·`FOLD_TIMING`·`CLIP_KEYFRAMES`·`REVEAL_KEYFRAMES`·`FRESH_UNFOLD_KEY` | paper-unfold.ts(새) | 실제(상수) |
| `rememberFreshUnfold` | paper-unfold.ts | 스텁(아무것도 안 한다) |
| `takeFreshUnfold` | paper-unfold.ts | 스텁(false) |
| `initialPaperState` | paper-unfold.ts | 스텁('open') |
| `paperTimeline` | paper-unfold.ts | 스텁(`[]`) |
| `UX_KEY_FOLD_SECOND`·`UX_KEY_FOLD_THIRD`·`SVG_CSS_8_280MS_KEYS` | ux-key.ts | 실제(상수) |
| `OmikujiRevealProvider`·`OmikujiPaperFigure`·`OmikujiRevealGroup` | OmikujiReveal.tsx(새) | 스텁. Provider·Group 은 children 만 그린다. Figure 는 `<figure data-ux-key=result_art data-paper="open">` 에 children 만 그린다. 어디서도 아직 그리지 않는다 |
| `omikujiPageLocation`·`OmikujiPageViewTracker` | OmikujiPageViewTracker.tsx(새) | 스텁(`''`, 아무것도 안 보내고 null). 어디서도 아직 그리지 않는다 |
| `stubAnimate`·`motionSample`·`rotationDeg` | apps/web/test-support/omikuji.ts | 실제(시험 도움이라 TC 머리 단언이 성질을 본다) |
| `PullBucket` 의 ref·`shakeAngleDeg`, 패널·결과 화면 변경, `events.ts` 의 `page_view` | - | TASK-1 |
| `disclaimer-baseline.ts` | test/acceptance/svg-css-8-280ms/ | TASK-0d(QA 소유 경로) |
| 6절 필수 게이트 시험 아홉 | apps/web/server/omikuji/__tests__/ | TASK-1 |

## 5. ADR-0056 N절 「TASK-0a 확인 항목」(원문)과 S4a 가 먼저 본 것

원문:

1. 머지본 `STAGE_MOTION` 값이 ADR-0047 6절(8°·280·2·4·52·560·700)과 같은지. 다르면 AC-004 의 2,380ms 가 실제 앞 판 합과 달라지므로 그 값을 적고 상류 결함(PRD N절 「S3 가 그 값으로 숫자를 고친다」)으로 올린다.
2. `devicemotion` 처리기 자리(패널 안인지 훅인지)와 `MotionSample` 타입 이름. `shake-tilt.ts` 를 같은 표본에 붙일 자리.
3. 산통 Key(`ux.epic_20261119_i2.01.bucket`)가 돌아가는 요소 자체에 달렸는지, 감싼 요소에 달렸는지. 감싼 요소면 Key 요소를 돌린다(시험이 Key 요소의 각도를 읽는다).
4. `PullBucket` 의 흔들림·상승 CSS 키프레임 자리(전역 CSS·모듈 CSS·Tailwind 임의 값)와 `--shake-angle` 을 넣을 방법.
5. `OmikujiResult` 의 판 `figure` 와 풀이 이하 묶음 구조, `OmikujiDrawTracker` 의 자리. Provider 로 감쌀 때 서버·클라이언트 경계.
6. `trackEvent`·`TrackOnMount` 의 이벤트 표 타입이 `page_view` 이름을 받는지(GA4 예약 이름 거부 같은 검사가 있는지)와 `sanitizePageUrl` 의 이름·자리.
7. 인수 시험 실행 환경에 브라우저 실행기(Playwright 등)가 있는지. 있으면 AC-001(실제 센서 대신 `devicemotion` 주입)·AC-004(실제 화면 전환 포함 실측)를 그 실행기로 둔다.
8. `apps/web/package.json` 의 지금 의존에 애니메이션 라이브러리가 없는지(`omikuji motion adds no dependency` 의 기준).

S4a 가 2026-11-29 epic root(`d18a17a0`)에서 먼저 본 것. TASK-0a 는 같은 파일을 다시 열어 맞는지 보고 줄 번호와 함께 확인 기록에 옮긴다.

| 확인 | S4a 가 본 값 | 근거 |
|---|---|---|
| 1 | 같다. `SHAKE_ANGLE_DEG: 8`, `SHAKE_PERIOD_MS: 280`, `SHAKE_JOLT_PX: 2`, `SHAKE_MIN_CYCLES: 4`, `PULL_RISE_PX: 52`, `PULL_RISE_MS: 560`, `PULL_HOLD_MS: 700`. 상류 결함 없음 | `apps/web/components/omikuji/draw-stage.ts:9-17` |
| 2 | 훅 `useShakeSensor`(`apps/web/components/omikuji/use-shake-sensor.ts`)가 `devicemotion` 을 듣는다. `sampleOf` 가 `acceleration ?? accelerationIncludingGravity` 를 평평한 `MotionSample { x, y, z }`(`gauge.ts`)로 바꾼다. 어느 쪽에서 왔는지(중력 포함 여부)는 지금 표본에 남지 않는다 | `use-shake-sensor.ts:16-20`, `gauge.ts` 의 `MotionSample` |
| 3 | 산통 Key 는 감싼 `div`(`data-stage`·`data-motion`·인라인 `style` 변수)에 있다. 지금 기울임 키프레임은 안쪽 SVG `g.bucket-body` 에 걸린다 | `PullBucket.tsx:48-51` |
| 4 | 전역 CSS `apps/web/app/globals.css` 의 `.bucket-body`·`.bucket-pulled` 와 `@keyframes bucket-shake`(`--bucket-angle`)·`bucket-rise`. 값은 `PullBucket.tsx` 의 `motionVars` 가 CSS 변수로 넘긴다 | `globals.css:264-306`, `PullBucket.tsx:36-43` |
| 5 | `OmikujiResult.tsx` 의 `figure data-ux-key=result_art`(63행)와 `reading`(89행)·`today_task`·다시 뽑기·본편 길 묶음. TASK-0a 가 `OmikujiDrawTracker` 자리와 서버·클라이언트 경계를 적는다 | `OmikujiResult.tsx:60-110` |
| 6 | `AnalyticsEventParamMap` 에 `page_view` 가 없다. `sanitizeEventParams` 는 허용 값 목록이 없는 키를 null 로 거른다(`page_location` 같은 자유 문자열을 받지 못한다). `sanitizePageUrl(href, siteOrigin)` 은 인자가 둘이다. `client.ts` 의 `send()` 는 모든 이벤트에 `page_location`·`page_referrer`·`page_title` 을 덧붙이고 `page_location` 이 이벤트 값보다 뒤에 놓여 이긴다. GA4 `config` 는 `send_page_view: false` 라 자동 `page_view` 가 없다 | `events.ts:34-163`, `events.ts:168`, `client.ts:46-60`, `AnalyticsLoader.tsx:47-54` |
| 7 | (S4a 가 틀렸다. TASK-0a 확인 기록: 루트 `package.json:24` 에 `playwright` 가 있고 CIC-0002 가 Chromium 을 받는다. `.github/workflows/ci.yml:84-92`) 없다. `apps/web/package.json` 에 playwright 가 없다. AC-001·004 는 jsdom 인수 시험만 둔다 | `apps/web/package.json` |
| 8 | 없다. lottie·rive·three·gsap·framer-motion·motion·anime 0건 | `apps/web/package.json` |

S4a 가 더 본 것(TASK-1 이 쓴다):

- 시간 값을 글자로 단언하는 엔지니어 소유 시험: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts:144-149`(`pullDurationMs('full')` 1260, `shakeEndDelayMs` 표), `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx:110-123·175-190`(1120·1260). TASK-0a 가 `apps/` 아래를 다시 찾아 전부 적는다.
- 같은 값을 단언하는 QA 소유 인수 시험: `test/acceptance/epic-20261119/tc-009-stage-timeline.test.tsx`·`tc-010-reduced-motion.test.tsx`(`STAGE_MOTION.PULL_HOLD_MS` 700 머리 단언)·`tc-011-failure-retry.test.tsx`, `test/acceptance/epic-20261119-i2/tc-014-stage-timeline.test.tsx`·`tc-015-effects-at-done.test.tsx`·`tc-016-effects-off-failure.test.tsx`, `test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx`. 고치는 일은 TASK-2(QA) 몫이다.
- 앞 증분 `test/acceptance/epic-20261119-i2/tc-004-page-view.test.tsx` 는 `OmikujiDrawPanel` 만 그리고 `config` 호출의 `page_location` 도 페이지 보기로 센다. `OmikujiPageViewTracker` 를 패널 안에 두면 그 시험 (가) 가 경로 둘을 받아 red 다. 그래서 트래커는 라우트 `page.tsx` 에만 둔다(ADR-0056 2.6 그대로).

## 6. 확인 답에 따른 기본 갈래

멈추지 않고 고른 갈래를 `impl/TASK-0a.md` 「확인 기록」 과 「판정 요약」 에 근거 절과 함께 적는다.

- 확인 1 이 S4a 값과 다르면 그 값을 적고 진행한다. 뒤 task 는 6절 새 값을 쓴다. AC-004 숫자 문제는 INDEX N절 상류 확인으로 사람이 본다(ADR-0056 N절 확인 1).
- 확인 2: `shake-tilt.ts` 함수는 `gauge.ts` 의 `MotionSample` 을 받는다(6절 이름 그대로). 중력 포함 표본을 가르려면 `MotionSample` 에 선택 칸 하나(예: `gravity?: true`)를 더하고 `sampleOf` 가 출처가 `accelerationIncludingGravity` 일 때만 채운다. 게이지 계산(`shakeStep`)은 그 칸을 읽지 않는다. 이 칸 추가는 TASK-1 몫이고 TASK-0a 는 기록만 한다(ADR-0056 2.1).
- 확인 2(시험 도움): `motionSample` 은 `window.dispatchEvent` 에 넘길 표본 꼴(`{ acceleration: { x, y, z } }`, `gravity: true` 면 `{ accelerationIncludingGravity: { x, y, z } }`)을 낸다. jsdom 에 `DeviceMotionEvent` 가 없으면 `Event` 에 그 칸을 붙여 보내는 기존 도우미(`test/acceptance/epic-20261119/support/kit.ts` 「센서 문맥」)와 같은 꼴이 되게 한다. 6절 반환 타입 이름 `MotionSample` 과 다르게 되면 실제 반환 타입을 export 해 「판정 요약」 에 적는다(테스트 계획 1절 「센서 표본」).
- 확인 3: Key 요소인 감싼 `div` 를 돌린다. 확정 뒤 흔들림 키프레임은 지금 자리(`g.bucket-body`)에 두고 `--shake-angle` 을 읽게 해도 된다(ADR-0056 2.1·2.2).
- 확인 6: `page_view` 를 이벤트 표에 더하는 일, `sanitizeEventParams` 가 `page_location` 을 주소 정리 규칙으로 받게 하는 일은 TASK-1 몫이다. TASK-0a 는 거르는 자리와 덧붙이는 자리를 줄 번호로 적는다(ADR-0056 2.6).
- 확인 7 이 「있다」 로 바뀌면 그 실행기 이름과 명령을 적는다. TC 번호·기준은 바꾸지 않는다(테스트 계획 1절).
