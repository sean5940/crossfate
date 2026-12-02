# context/TASK-0a: ADR-0057 2.1·6·7절과 확인 항목 사본

S4b 워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 아래 원문은 S4a 입력 매니페스트의 승인본을 글자 그대로 옮겼다. 낡았는지는 해시로 대조한다.

## 1. 출처

| 사본 절 | 원본(Product 경로) | git_blob |
|---|---|---|
| 2 | `decisions/adr/0057-three-bucket-lazy-scene.md` 2.1절 | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |
| 3 | 같은 ADR 6절 | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |
| 5 | 같은 ADR N절 「TASK-0a 확인 항목」·「S4a 계획에 남기는 것」 | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |
| 6 | 같은 ADR 7절 | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |
| 4 | S4a 가 6절에서 뽑은 스텁 표(원문 아님) | - |

## 2. ADR-0057 2.1 three 를 처음 받는 자바스크립트 밖에 둔다(원문)

- `three` 를 정적으로 import 하는 파일은 `apps/web/components/omikuji/bucket-3d/scene.ts` 하나다. 그 파일을 부르는 곳은 `bucket-3d/load.ts` 의 `loadBucketSceneModule()` 안 `import('./scene')` 하나이고, 이 함수는 `OmikujiBucketSlot` 의 `useEffect` 안에서 배정이 `webgl` 일 때만 불린다. 그래서 첫 화면(/ko)과 뽑기 화면(/ko/omikuji)의 HTML 이 가리키는 스크립트에 three 코드가 없고, `svg_only`·`svg_control` 페이지 보기에서는 three 덩어리 요청이 0건이다(AC-005).
- `next/dynamic` 을 쓰지 않는다. 컴포넌트를 늦게 그리는 것이 아니라 그릴 장면 모듈만 늦게 받으면 되고, 배정 전에는 요청 자체를 하지 않아야 해서다.
- WebGL 판별은 three 를 부르지 않는다. three Capabilities 도우미(`WebGL.isWebGL2Available`)와 같은 판별을 `webgl-support.ts` 의 `canUseWebGL2()` 로 옮겨 쓴다(`window.WebGL2RenderingContext` 가 있고 새 캔버스의 `getContext('webgl2')` 가 값을 내면 참, 예외는 거짓). three r163 부터 WebGL1 을 그리지 않아 WebGL2 만 본다. venture-brief A-three-js-bucket-09 가 전제한 도우미를 부르면 판별 때 three 를 받게 되어 AC-005 의 「WebGL 없음에서 three 요청 0건」 을 지킬 수 없다.
- 의존: `apps/web/package.json` dependencies 에 `three` 를 `0.187.0` 으로 고정해 넣고 devDependencies 에 같은 판 대의 `@types/three` 를 넣는다. `pnpm-lock.yaml` 을 같은 커밋에서 바꾼다(CIC-0001 의 `--frozen-lockfile`). import 는 `import { WebGLRenderer, … } from 'three'` 이름 import 만 쓰고 `three/addons` 는 쓰지 않는다.
- 지킴 시험 둘: 게이트 시험(6절 `three only behind dynamic import`)이 소스의 정적 import 닫힘을 TypeScript 컴파일러 API 로 따라가 첫 화면·뽑기 화면 라우트(페이지·레이아웃)에서 `three` 에 닿지 않고 `three` 를 import 하는 파일이 `scene.ts` 하나임을 본다. 인수 시험(AC-002)은 운영과 같은 `next build` 결과를 `next start` 로 띄워 두 경로 HTML 의 `<script src>` 파일들에서 three 표지 문자열(6절 `THREE_MARKERS`)이 0건인지 본다.

## 3. ADR-0057 6절 공개 API 시그니처(원문)

ADR-0024·0035·0047·0056 6절에서 바뀌거나 늘어나는 것만 적는다. 적지 않은 심볼은 그 ADR 그대로다. 발급 응답 타입(`DrawResponse`)·`DrawStore`·`DrawPageState`·`OmikujiDrawPanelProps`·결과 화면 컴포넌트 props 에 칸을 더하지 않는다(응답 통째 비교 시험이 깨지지 않는다, design-engineer-03). 바뀌는 입력 타입은 `rememberFreshDraw` 의 entry(필수 칸 `render`)와 `AnalyticsEventParamMap['omikuji_draw']`(필수 칸 `render`) 둘이고 그 영향은 7절 「앞 증분 시험」 에 적었다. 파일 위치는 TASK-0a 가 머지본 자리에 맞추고 N절에 적는다(시그니처는 그대로).

```text
apps/web/components/omikuji/render-variant.ts   // 새 파일. 순수(storage·random·시각은 인자)
  export const OMIKUJI_RENDERS: readonly ['webgl', 'fallback', 'svg_control', 'svg_only']
  export type OmikujiRender = (typeof OMIKUJI_RENDERS)[number]
  export type SlotRender = 'pending' | OmikujiRender                     // data-render 값
  export type RenderArm = 'webgl' | 'svg_control'
  export const RENDER_ARM_KEY: 'omikuji:render-arm'                     // sessionStorage 만
  export const RENDER_LIMITS: {
    readonly LOAD_TIMEOUT_MS: 4000                                       // 배정부터 scene_ready 까지
    readonly WARMUP_MS: 600; readonly WARMUP_MIN_FPS: 24                 // 넘겨받기 전 준비 구간
    readonly RUNNING_WINDOW_MS: 2000; readonly RUNNING_MIN_FPS: 20       // 넘겨받은 뒤 움직이는 동안
    readonly MAX_PIXEL_RATIO: 2; readonly HANDOVER_MS: 200 }             // HANDOVER_MS 는 DESIGN.md motion.bucket-3d-handover
  export function renderEligibility(env: { reducedMotion: boolean; online: boolean; webgl2: boolean }): 'eligible' | 'svg_only'
  export function pickRenderArm(storage: Storage | null | undefined, random: () => number): RenderArm | null
    // 저장된 값이 RenderArm 이면 그대로. 없거나 틀리면 random() < 0.5 ? 'webgl' : 'svg_control' 을 적고 돌려준다. 읽기·쓰기 예외면 null(→ svg_only)
  export type FallbackReason = 'load_error' | 'timeout' | 'slow' | 'context_lost'
  export type RenderEvent =
    | { type: 'svg_only' } | { type: 'assigned'; arm: RenderArm }
    | { type: 'scene_ready'; canHandover: boolean } | { type: 'handover_allowed' }
    | { type: 'fail'; reason: FallbackReason } | { type: 'draw_confirmed' } | { type: 'leave' } | { type: 'freeze' }
  export interface RenderState { readonly render: SlotRender; readonly arm: RenderArm | null; readonly sceneReady: boolean; readonly frozen: boolean }
  export function initialRenderState(): RenderState                     // { render: 'pending', arm: null, sceneReady: false, frozen: false }
  export function renderStep(state: RenderState, event: RenderEvent): { state: RenderState; emit: OmikujiRender | null; stopLoading: boolean }
    // 2.3 표 그대로. 표에 없는 조합은 상태 그대로·emit null·stopLoading false
  export function canHandover(s: { stage: DrawStage; gauge: number; holding: boolean }): boolean   // stage==='idle' && gauge===0 && !holding
  export function meanFps(frameTimesMs: readonly number[]): number      // (n−1) / (마지막 − 처음) × 1000. 두 개 미만이면 0
  export function isSlow(frameTimesMs: readonly number[], nowMs: number, windowMs: number, minFps: number): boolean
    // nowMs − windowMs 안의 시각만 본다. 첫 시각이 nowMs − windowMs 보다 늦으면(창이 덜 찼으면) false
  // DrawStage 는 ADR-0047 draw-stage.ts 의 타입이다

apps/web/components/omikuji/webgl-support.ts   // 새 파일. three 를 부르지 않는다
  export function canUseWebGL2(doc?: Document, win?: Window): boolean
    // three WebGL.isWebGL2Available 와 같은 판별: win.WebGL2RenderingContext 가 있고 doc.createElement('canvas').getContext('webgl2') 가 값을 내면 true. 예외는 false

apps/web/components/omikuji/bucket-3d/sticks-roll.ts   // 새 파일. 순수, three 를 부르지 않는다
  export const STICK_COUNT: 7
  export const STICKS_ROLL: {
    readonly LAG_RATIO: readonly [number, number, number, number, number, number, number]   // 막대마다 0.4~0.8 안 고정값
    readonly FOLLOW_MS: 120; readonly FLIP_BOUNCE_MAX_PX: 6
    readonly SHAKE_LEAN_MIN_DEG: -12; readonly SHAKE_LEAN_MAX_DEG: 16; readonly SHAKE_JUMP_MAX_PX: 14
    readonly SETTLE_MS: 140 }                                            // DESIGN.md motion.sticks-roll 을 옮긴 값
  export interface StickPose { leanDeg: number; liftPx: number }
  export function liveStickPose(index: number, bucketTiltDeg: number): StickPose          // 통 기울기 반대쪽으로 LAG_RATIO[index] 배
  export function shakeStickPose(index: number, elapsedMs: number): StickPose            // 280ms 주기, 막대마다 다른 위상. leanDeg 는 -12~16, liftPx 는 0~14 안
  export function pulledStickIndex(grade: OmikujiGrade): number          // OMIKUJI_GRADES 안 순번(0~6)
  export function stickPullOffsetPx(elapsedMs: number): number           // STICK_PULL_KEYFRAMES 를 시각에 따라 보간한 위로 간 거리(px). 0→0, 660 이상→52

apps/web/components/omikuji/bucket-3d/palette.ts   // 새 파일
  export const BUCKET_3D_COLORS: { readonly body: string; readonly band: string; readonly stick: string; readonly stickTip: string; readonly shadow: string }
    // DESIGN.md colors 의 card·line·ink-soft·gold-soft·text 값을 '#rrggbb' 글자 그대로. 다른 색 리터럴을 두지 않는다

apps/web/components/omikuji/bucket-3d/scene.ts   // 새 파일. three 를 정적으로 import 하는 유일한 파일
  export interface BucketScene {
    renderFrame(nowMs: number): void
    setLiveTilt(deg: number): void
    playShake(angleDeg: number): void                                    // 확정 직전 각도로 280ms 오감 + shakeStickPose
    settleAndPull(stickIndex: number): void                              // SETTLE_MS 동안 서고 막대 하나가 stickPullOffsetPx 궤적
    standStill(): void                                                   // idle·오류·소진: 통이 서고 막대 제자리
    onFrame(cb: (nowMs: number) => void): () => void                     // 그린 프레임 시각(fps 재기용). 값을 밖으로 보내지 않는다
    onContextLost(cb: () => void): () => void                            // webglcontextlost
    dispose(): void
  }
  export function createBucketScene(canvas: HTMLCanvasElement, opts: { pixelRatio: number }): BucketScene   // 200×208, 2.5 의 구성

apps/web/components/omikuji/bucket-3d/load.ts   // 새 파일
  export type BucketSceneModule = typeof import('./scene')
  export function loadBucketSceneModule(): Promise<BucketSceneModule>    // return import('./scene') 하나. 다른 곳에서 './scene' 을 import 하지 않는다

apps/web/components/omikuji/OmikujiBucketSlot.tsx   // 새 파일. 'use client'
  export interface BucketSlotHandle {
    svgBucket(): HTMLDivElement | null                                   // SVG 산통 Key 요소(ADR-0056 의 인라인 transform 대상)
    setLiveTilt(deg: number): void                                       // 판이 webgl 일 때만 장면에 넘긴다
    confirmDraw(): void                                                  // renderStep(draw_confirmed)
    currentRender(): OmikujiRender                                       // confirmDraw 뒤에만 부른다. pending 이면 'fallback' 을 정해 낸다(방어)
  }
  export interface OmikujiBucketSlotProps {
    stage: DrawStage; motion: StageMotion; shakeAngleDeg: number
    gauge: number; holding: boolean; pulledGrade: OmikujiGrade | null   // pull 단계에서 서버 응답 등급
    onFallback?: (stage: DrawStage) => void
    // 시험 주입(운영 페이지는 넘기지 않는다)
    storage?: Storage | null; random?: () => number; detectWebGL2?: () => boolean; online?: () => boolean
    loadScene?: () => Promise<BucketSceneModule>; now?: () => number
  }
  export const OmikujiBucketSlot: React.ForwardRefExoticComponent<OmikujiBucketSlotProps & React.RefAttributes<BucketSlotHandle>>
    // <div data-ux-key="ux.three_js_bucket.01.bucket_slot" data-render={render} style 200×208 relative>
    //   <PullBucket active={render !== 'webgl'} … />  (Key ux.epic_20261119_i2.01.bucket, 그대로)
    //   <canvas data-ux-key="ux.three_js_bucket.01.bucket_3d" aria-hidden="true" data-stage={stage} data-pulled={0|1} hidden={render !== 'webgl'} />
    // 마운트 효과: renderEligibility → pickRenderArm → renderStep. emit 이 있으면 trackEvent('omikuji_render', { render: emit })
    // pagehide·언마운트: renderStep(leave), emit 이 있으면 trackEvent(…, { transport: 'beacon' })
    // stage 가 done 이 되는 커밋: renderStep(freeze)

apps/web/components/omikuji/PullBucket.tsx   // 'use client'. 바뀌는 것(나머지는 ADR-0056 그대로)
  export const PullBucket: React.ForwardRefExoticComponent<{ stage: DrawStage; motion: StageMotion; shakeAngleDeg: number; active?: boolean } & React.RefAttributes<HTMLDivElement>>
    // active 기본 true. false 면 pulled_stick 을 그리지 않고 animate 를 부르지 않는다. false→true 가 pull 단계에서 오면 그 커밋 뒤 STICK_PULL_KEYFRAMES 를 처음부터 한 번

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. props 그대로. 바뀌는 것
  // PullBucket 을 직접 그리던 자리에 OmikujiBucketSlot(ref=slotRef) 를 그린다. bucketRef 는 slotRef.current.svgBucket()
  // devicemotion 처리기: ADR-0056 그대로 인라인 transform 을 쓰고 같은 deg 를 slotRef.current.setLiveTilt(deg)
  // begin 을 넣는 순간 slotRef.current.confirmDraw()
  // done 효과: router.replace 바로 앞에서 rememberFreshDraw({ …, render: slotRef.current.currentRender() })(replay 면 부르지 않는다) 뒤 rememberFreshUnfold
  // onFallback(stage): stage 가 pull 이면 pull_end 타이머를 지우고 지금부터 pullDurationMs(motion) 으로 다시 건다

apps/web/components/omikuji/fresh-draw.ts   // ADR-0035 의 자리(TASK-0a 확인). 바뀌는 것
  export function rememberFreshDraw(entry: { kstDay: DateKey; drawIndex: OmikujiDrawIndex; input: OmikujiInput; visit: OmikujiVisit; render: OmikujiRender }, storage?: Storage): void
  export function takeFreshDraw(kstDay: DateKey, drawIndex: OmikujiDrawIndex, storage?: Storage): { input: OmikujiInput; visit: OmikujiVisit; render: OmikujiRender } | null
    // render 가 OMIKUJI_RENDERS 밖이거나 없으면 null(다른 칸과 같은 규칙)

apps/web/components/omikuji/OmikujiDrawTracker.tsx   // 바뀌는 것
  // trackEvent('omikuji_draw', { grade, draw_index, input, visit, render })

apps/web/lib/analytics/events.ts   // ADR-0024·0029·0035·0055·0056. 바뀌는 것만
  export type AnalyticsEventName = /* 기존 */ | 'omikuji_render'
  export interface AnalyticsEventParamMap { /* 기존 */ omikuji_render: { render: OmikujiRender }; omikuji_draw: { grade; draw_index; input; visit; render: OmikujiRender } }
  ANALYTICS_EVENT_PARAMS: omikuji_render → ['render'], omikuji_draw → ['grade', 'draw_index', 'input', 'visit', 'render']
  ANALYTICS_EVENT_PARAM_VALUES: omikuji_render.render → OMIKUJI_RENDERS, omikuji_draw.render → OMIKUJI_RENDERS
  export function trackEvent<E extends AnalyticsEventName>(name: E, params: AnalyticsEventParamMap[E], options?: { transport?: 'beacon' }): void
    // options.transport 가 'beacon' 이고 보낼 수 있으면 gtag 매개변수에 transport_type: 'beacon' 을 더한다. 동의·거르기·줄 세우기는 그대로

apps/web/package.json
  dependencies.three: '0.187.0'; devDependencies['@types/three']: 같은 판 대(TASK-0a 가 고른 정확한 판)

// 시험 진입점
apps/web/test-support/omikuji.ts   // 늘어나는 것. 머지본에 있는 것은 그대로
  export function fakeBucketSceneModule(opts?: { failLoad?: boolean; neverResolve?: boolean; fps?: number }): { load: () => Promise<BucketSceneModule>; scenes: FakeBucketScene[] }
    // three 없이 BucketScene 을 흉내 낸다. fps 만큼 onFrame 을 가짜 타이머로 부르고 loseContext() 로 contextlost 를 일으킨다
  export interface FakeBucketScene extends BucketScene { readonly calls: { name: string; args: unknown[] }[]; loseContext(): void }
  export function isBucketShown(el: HTMLElement): boolean               // getComputedStyle 의 visibility 가 hidden 이 아니고 opacity 가 '0' 이 아니며 hidden 속성이 없다
  export function seedRenderArm(arm: RenderArm, storage?: Storage): void
  // stubAnimate·motionSample·rotationDeg·stubGtag·stubMatchMedia·rollFor 는 그대로
test/acceptance/three-js-bucket/web-server.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다). QA 작성 task 소유
  export function startProductionWeb(opts?: { ref?: string }): Promise<{ baseUrl: string; stop(): Promise<void> }>
    // ref 가 없으면 지금 트리, 있으면 임시 git worktree 에서 install --frozen-lockfile --prefer-offline → `corepack pnpm --filter @crossfate/web build` → next start(빈 포트). GA4_MEASUREMENT_ID 를 넣지 않는다
  export function initialScriptUrls(html: string, baseUrl: string): string[]   // HTML 의 <script src> 전부
  export const THREE_MARKERS: readonly ['THREE.WebGLRenderer', '#include <common>']   // three 축소본에 남는 문자열
  export function threeMarkersIn(jsText: string): string[]
  export function launchChromium(opts?: { reducedMotion?: boolean; offline?: boolean; webgl?: boolean }): Promise<import('playwright').Browser>
    // webgl 이 참이면 --use-angle=swiftshader --enable-unsafe-swiftshader, 거짓이면 --disable-webgl --disable-3d-apis
  export function measureMobileLcp(baseUrl: string, path: string, opts: { runs: 5; arm?: RenderArm }): Promise<number[]>
    // 모바일 실험실 조건(뷰포트 412×823·DPR 1.75, CDP CPU 4배 느리게, 왕복 150ms·내려받기 1.6Mbps·올리기 750kbps). arm 이 있으면 addInitScript 로 sessionStorage 에 넣는다. 매 회 새 맥락, PerformanceObserver 의 마지막 largest-contentful-paint 시각
test/acceptance/three-js-bucket/disclaimer-baseline.json   // B 에서 dumpOmikujiDisclaimerBaseline() 로 한 번 뽑는다

// 시험(비인수, 필수 게이트. CIC-0001 의 pnpm test 안)
apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts
  it: 'omikuji render step table'                   // 2.3 표의 모든 칸(emit·stopLoading 포함)과 freeze 뒤 무시
  it: 'omikuji render eligibility and arm'          // renderEligibility 여덟 조합, pickRenderArm 저장값 유지·틀린 값 덮기·예외 null·random 0.49/0.5 경계
  it: 'omikuji render arm split'                    // 새 저장소 1,000개에 Math.random 으로 pickRenderArm → webgl 이 450~550(시드 고정 난수 함수로 결정적)
  it: 'omikuji render fps limits'                   // meanFps·isSlow 의 창 미달 false, 24/20 경계
  it: 'omikuji sticks roll poses'                   // 범위(-12~16°, 0~14px), pulledStickIndex 가 등급 일곱을 서로 다른 0~6 으로, stickPullOffsetPx(0)=0·(660)=52·멈춤 구간 18
  it: 'omikuji 3d palette from design tokens'       // BUCKET_3D_COLORS 값이 모두 DESIGN.md colors 에 있다
  it: 'omikuji render event params'                 // sanitizeEventParams('omikuji_render', …) 가 render 하나만, 허용 값 밖이면 null. omikuji_draw 키 다섯
  it: 'three only behind dynamic import'            // 정적 import 닫힘: app/[locale]/page.tsx·app/[locale]/omikuji/page.tsx 와 그 레이아웃에서 'three' 에 닿지 않고, 'three' 를 import 하는 파일은 bucket-3d/scene.ts 하나, './scene' 을 부르는 곳은 load.ts 의 import() 하나
  it: 'webgl support check without three'           // canUseWebGL2 가 WebGL2RenderingContext 없음·getContext null·예외에서 false
```

## 4. TASK-0a 가 두는 것(S4a 정리, 원문 아님)

| 파일 | TASK-0a 에서의 꼴 | 채우는 task |
|---|---|---|
| `render-variant.ts` | 상수 넷(`OMIKUJI_RENDERS`·`RENDER_ARM_KEY`·`RENDER_LIMITS`, 타입 전부)은 실제 값. 함수는 시그니처대로 타입 기본값(`initialRenderState` 는 실제 초기값, `renderStep` 은 상태 그대로·emit null·stopLoading false, `pickRenderArm` null, `renderEligibility` `'svg_only'`, `canHandover` false, `meanFps` 0, `isSlow` false) | TASK-1 |
| `webgl-support.ts` | `canUseWebGL2` 가 false | TASK-1 |
| `bucket-3d/sticks-roll.ts` | `STICK_COUNT`·`STICKS_ROLL` 실제 값. 함수는 `{ leanDeg: 0, liftPx: 0 }`·0 | TASK-1 |
| `bucket-3d/palette.ts` | `BUCKET_3D_COLORS` 를 DESIGN.md 값 그대로(context/TASK-1.md 3절) | TASK-1 이 대조 |
| `bucket-3d/scene.ts` | three 를 정적 import 하고 `createBucketScene` 이 메서드가 비어 있는 객체를 낸다 | TASK-1 |
| `bucket-3d/load.ts` | `return import('./scene')` 그대로(실제 구현) | 그대로 |
| `OmikujiBucketSlot.tsx` | 핸들·props 타입 그대로, 자리 `div`(Key·`data-render="pending"`)만 그리고 패널에는 아직 붙이지 않는다. 핸들 메서드는 빈 몸통, `currentRender()` 는 `'fallback'` | TASK-1 |
| `events.ts` | `AnalyticsEventName` 에 `omikuji_render` 와 `AnalyticsEventParamMap['omikuji_render']` 타입만 더한다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 값과 `omikuji_draw` 키 넷은 그대로(허용 표를 글자로 견주는 기존 시험이 red 가 되지 않게) | TASK-1 이 표 값과 `render` 를 더한다 |
| `apps/web/package.json`·`pnpm-lock.yaml` | `three` 0.187.0, `@types/three` | 그대로 |
| 게이트 시험 `omikuji motion adds no dependency` | 금지 이름 목록에서 `three` 하나만 뺀다(7절 (1)) | 그대로 |
| `apps/web/test-support/omikuji.ts` | `fakeBucketSceneModule`·`FakeBucketScene`·`isBucketShown`·`seedRenderArm` 를 실제로 구현한다(인수 시험이 쓰는 도움이라 스텁이 아니다) | 그대로 |
| `apps/web/test-support/__tests__/adr-0057-exports.test.ts` | 6절 새 심볼이 export 되는지, 시험 도움 셋의 성질(`isBucketShown` 세 조건, `seedRenderArm` 저장, 장면 대역 `failLoad`·`neverResolve`·`fps`·`loseContext`) | 그대로 |

## 5. ADR-0057 N절 TASK-0a 확인 항목과 S4a 계획 메모(원문)

- TASK-0a 확인 항목(Source 를 읽어야 아는 것. 확인 뒤 이 절에 적는다):
  1. `PullBucket` 을 그리는 자리와 SVG 산통 Key 요소가 200×208 자리를 채우는지. 슬롯이 감쌀 때 기존 `overflow-x: clip` 부모와 `transform-origin` 이 바뀌지 않는지.
  2. 패널의 `devicemotion` 처리기·`begin`·`done` 효과의 자리(슬롯 핸들을 부를 곳).
  3. 게이지 값과 꾹 누르는 중(`holding`) 상태 이름. 슬롯 props 로 넘길 값.
  4. `rememberFreshDraw` 를 지금 발급 응답 때 부르는지 `done` 효과에서 부르는지. 발급 응답 때면 `done` 효과로 옮긴다(2.3).
  5. `trackEvent` 의 gtag 호출 꼴. 셋째 인자를 더해도 기존 호출 타입이 깨지지 않는지.
  6. `release:build` 뒤 OpenNext Worker 덩어리에 three 가 실리는지와 Worker 크기(3절 Risks 첫 줄).
  7. `@types/three` 의 0.187 에 맞는 판, 앱의 TypeScript·번들러 설정이 `import('./scene')` 를 따로 덩어리로 내는지.
  8. 루트 `playwright` 판과 CIC-0002 컨테이너 Chromium 에서 `--use-angle=swiftshader --enable-unsafe-swiftshader` 로 WebGL2 가 켜지는지.
- S4a 계획에 남기는 것: TASK-0a 가 위 확인을 하고 스텁(`render-variant.ts`·`webgl-support.ts`·`bucket-3d/*`·`OmikujiBucketSlot.tsx` 빈 꼴, 이벤트 표의 새 칸, `three` 의존과 lockfile)을 만든다. 시험 작성 task 가 B 에서 `disclaimer-baseline.json` 을 뽑고 기준 커밋 B 를 `test/acceptance/three-js-bucket/` 에 적은 뒤 인수 시험을 쓴다. 구현 task 는 (가) 판 정하기·상태 기계·이벤트(2.2·2.3, 앞 증분 키 집합 기대값 갱신 포함), (나) 장면과 막대 구름(2.5), (다) 불러오기·준비·넘겨받기·물러서기(2.4·2.6) 셋으로 나눌 수 있다. (다)는 (가)·(나)를 함께 본다.

ADR 은 「확인 뒤 이 절에 적는다」 고 했지만 워커는 Product 를 고치지 못한다. 답은 Source `.planning/epics/three-js-bucket/impl/TASK-0a.md` 「확인 기록」 에 항목 번호대로 적는다. 뒤 task(0d·1·2)가 그 파일을 읽는다.

## 6. ADR-0057 7절 CI 체크(원문)

이 증분은 새 CI 체크와 새 job 을 두지 않는다. ADR-0003 7절이 둔 workflow `.github/workflows/ci.yml` 과 job 둘(CIC-0001·CIC-0002)을 쓴다. CIC-ID 는 프로젝트 범위라 이 절에 CIC-0001·0002 제목줄을 다시 두면 같은 ID 가 두 ADR 에 정의된다(ADR-0047·0052·0055·0056 7절과 같은 까닭). 두 job 정의의 정본은 ADR-0003 7절(CIC-0002 의 컨테이너·`fetch-depth` 는 ADR-0053)이고 이 절은 이 증분이 무엇을 막는지 적는다.

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`, job name `CIC-0001 local gates`)
  - 필수 여부: 필수. task PR 과 머지 PR 에서 머지를 막는 체크는 이것 하나다.
  - 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
    1. `corepack pnpm install --frozen-lockfile --prefer-offline`
    2. `corepack pnpm test --exclude '**/acceptance/**'`
    3. `corepack pnpm typecheck`
    4. `corepack pnpm --filter @crossfate/web lint`
    5. `corepack pnpm build`
  - 로컬 게이트와 차이: 없다. 입력 사본 `settings/local-gates.json`(출처 Source `ultra.config.json`)의 `gates` 다섯 명령과 순서·글자가 같다. 2 는 인수 테스트를 뺀 꼴이다.
  - 이 증분에서 덮는 것: 6절 필수 게이트 시험 아홉이 2 에서 돈다. 판 표가 어긋나거나, 배정이 쿠키·localStorage 로 새거나 반반에서 벗어나거나, 프레임 하한 경계가 바뀌거나, 3D 색이 DESIGN.md 밖이거나, `omikuji_render` 매개변수가 `render` 밖을 싣거나, three 가 정적 import 로 첫 화면·뽑기 화면에 닿으면 병합이 막힌다. 1 이 lockfile 과 `three` 고정 판을 본다. 3 이 이벤트 표와 `RENDER_LIMITS` 리터럴 타입을 본다. 4 의 린트(`ui_lint` 규칙)가 `palette.ts` 색을 DESIGN.md 와 대조한다(`design_color_drift`). 5 가 `import('./scene')` 덩어리 나눔이 빌드되는지 본다.
  - 앞 증분 시험: 바뀌는 기대값은 셋뿐이다. (1) `omikuji motion adds no dependency`(ADR-0056)의 금지 이름 목록에서 `three` 하나를 뺀다(나머지 lottie·rive·gsap·framer-motion 등은 그대로). (2) `omikuji_draw` 매개변수 키 집합을 단언하는 곳(ADR-0035·0056 의 게이트 시험과 앞 증분 인수 시험의 「넷 안」 단언)에 `render` 를 더한다. (3) `rememberFreshDraw` 를 부르는 시험이 entry 에 `render` 를 싣는다. 같은 커밋에서 바꾸고 그 밖 단언을 지우거나 느슨하게 하지 않는다. 셋으로 고칠 수 없으면 고치지 않고 발견 목록에 적는다.
- CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`)
  - 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다.
  - 명령(이 순서로 한 job 에서):
    1. `corepack pnpm install --frozen-lockfile --prefer-offline`
    2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
    3. 업로드 단계 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)
  - 이 증분이 바꾸는 것: 없다. 명령·job id·이름·필수 여부·컨테이너·리포트 단계 그대로다(design-infra-10).
  - 로컬 게이트와 차이: 로컬 게이트에는 이 job 이 없다(인수 테스트는 S4b 동안 red 일 수 있다, ADR-0009 2.2·2.3). 리포터 인자·업로드·컨테이너는 CI 에만 있다.
  - 이 증분에서 덮는 것: 테스트 계획의 자동 TC 는 모두 `test/acceptance/three-js-bucket/` 아래에 두어 2 가 돌린다(design-engineer-07). jsdom 갈래는 `fakeBucketSceneModule`·`seedRenderArm`·`installGtagProbe`·`stubMatchMedia`·가짜 타이머로 판 표·물러서기 셋·이벤트 순서·센서 값 부재(AC-001 의 `data-pulled`·등급, AC-004~008)를 본다. 브라우저 갈래는 2 안에서 Playwright 라이브러리(`launchChromium`)를 부른다. AC-002 는 `startProductionWeb()` 의 HTML·스크립트, AC-005 의 「three 모듈 요청 0건」 은 요청 기록, AC-003 은 `startProductionWeb({ ref: B })` 와 지금 빌드의 `measureMobileLcp` 다섯 번 중앙값 차를 본다. 빌드 둘로 job 이 몇 분 길어진다.
- 이 증분이 지킬 전제:
  - 시험은 운영 GA4·운영 D1·외부 네트워크를 쓰지 않는다. 브라우저 시험은 로컬 `next start` 만 연다.
  - `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 두 job 환경에 넣지 않는다. CI 를 green 으로 만들려고 키나 자리값을 넣지 않는다.
  - 운영 코드에 시험용 판 강제 스위치(쿼리·전역 변수)를 두지 않는다. 시험은 `sessionStorage` 에 배정을 미리 넣거나(`seedRenderArm`, `addInitScript`) props 로 대역을 넘긴다.
- 운영 항목: 실행 환경은 ADR-0003·0053 job 그대로다. 실패는 PR 체크 결과로 보고 task 검증이 원장 ci 칸에 남긴다. 배포 롤백은 2.8(ADR-0043 실행기, 배포 커밋 revert)이고 CI 와 무관하다.

NFR 과의 관계: 이 증분 PRD 에 NFR 이 없다. 두 job 의 `checks:` 줄은 ADR-0003 의 것이다.

S4a 메모(원문 아님): 7절 「같은 커밋에서 바꾼다」 의 (2)·(3) 가운데 `test/acceptance/` 아래(QA 소유) 시험은 TASK-2 가 고친다. 엔지니어 소유 `apps/` 아래 시험은 TASK-1 이 고친다. TASK-0a 는 (1) 만 한다.
