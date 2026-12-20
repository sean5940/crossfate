# TASK-0a 정본 사본

워커는 Product 를 읽지 못한다. 아래는 이 task 가 따르는 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트 `git_blob` 을 적는다.

## 1. ADR-0069 6절 공개 API 시그니처

원본: product/decisions/adr/0069-omikuji-hex-box-slips-free-open.md (git_blob edb1ef8f1c648f53b8c77b74b261d79aa517a5e2). 경로가 실제 배치와 다르면 실제 배치를 따른다(N절 확인 7). 실제 배치는 TASK-0a 2절이다.

```text
apps/web/src/omikuji/box-3d/load.ts
  export function loadBoxScene(): Promise<BoxSceneModule>          // 유일한 import('./scene')
apps/web/src/omikuji/box-3d/scene.ts
  export interface BoxSceneModule { createBoxScene(host: HTMLElement, opts: BoxSceneOptions): Promise<BoxScene> }
  export interface BoxSceneOptions { glbUrl: string; onFrame(fps: number): void; onContextLost(): void }
  export interface BoxScene {
    setShake(sample: { tilt: number; strength: number }): void
    playFlip(stickNo: number, t0: number): BoxFlipTimeline
    dispose(): void
  }
  export interface BoxFlipTimeline { exitAt: number; openAt: number }   // performance.now() 축
apps/web/src/omikuji/box-3d/proto-constants.ts
  export const STICK_COUNT = 24
  export const GRIP_PITCH_DEG: number                              // 시제품 hand.js 값(약 26)
  export const EXIT_AT_MS = 900
  export const OPEN_AT_MS = 1500
apps/web/content/omikuji/box-asset.ts
  export const OMIKUJI_BOX_GLB_URL = '/omikuji/box/omikuji-box.glb'
  export const OMIKUJI_BOX_GLB_SHA256: string
apps/web/src/omikuji/render-variant.ts                            // ADR-0057 고침
  export const OMIKUJI_RENDERS = ['webgl', 'fallback', 'svg_only'] as const
  export type OmikujiRender = (typeof OMIKUJI_RENDERS)[number]
  export const RENDER_LIMITS: { loadTimeoutMs: 6000; warmupMs: 600; warmupFps: 24; runningWindowMs: 2000; runningFps: 20 }
  export type FallbackReason = 'load_error' | 'timeout' | 'low_fps' | 'context_lost'
  export function renderEligibility(env: { webgl2: boolean; reducedMotion: boolean; online: boolean }): 'webgl' | 'svg_only'
  export function renderStep(state: RenderState, input: RenderInput): RenderState   // pickRenderArm 걷음
apps/web/src/omikuji/sound-sync.ts
  export interface SyncedCues { clickAudibleAt: number; openAudibleAt: number; late: boolean }
  export function scheduleSyncedCues(ctx: AudioContext, timeline: BoxFlipTimeline, now?: () => number): SyncedCues
  export function effectiveOutputLatency(ctx: AudioContext): number   // outputLatency → baseLatency → 0
  export const SYNC_MARKS = { stickExit: 'omikuji:stick-exit', numberShown: 'omikuji:number-shown',
    clickAudible: 'omikuji:click-audible', openAudible: 'omikuji:open-audible', late: 'omikuji:sync-late' } as const
apps/web/content/omikuji/slips.ko.ts
  export const OMIKUJI_SLIP_GRADES = ['daikichi','kichi','chukichi','shokichi','hankichi','suekichi','sueshokichi','shokyo','kyo','daikyo'] as const
  export type OmikujiSlipGrade = (typeof OMIKUJI_SLIP_GRADES)[number]
  export const OMIKUJI_SLIP_GRADE_LABELS: Record<OmikujiSlipGrade, { ko: string; hanja: string }>
  export const OMIKUJI_SLIP_GRADE_WEIGHTS: Record<OmikujiSlipGrade, number>   // 만분율, 합 10000
  export const OMIKUJI_HYUNG_SLIP_GRADES: readonly OmikujiSlipGrade[]         // shokyo, kyo, daikyo
  export const OMIKUJI_FORTUNE_ITEMS = ['wish','waiting','lost','travel','business','study','love','health'] as const
  export type OmikujiFortuneItem = (typeof OMIKUJI_FORTUNE_ITEMS)[number]
  export const OMIKUJI_FORTUNE_ITEM_LABELS: Record<OmikujiFortuneItem, string>
  export interface OmikujiPoem { no: number; chojang: string; jungjang: string; jongjang: string }
  export interface OmikujiArt { no: number; src: string; alt: string }
  export interface OmikujiSlipPool {
    lines: Record<OmikujiSlipGrade, Record<OmikujiFortuneItem, readonly string[]>>
    poems: Record<OmikujiSlipGrade, readonly OmikujiPoem[]>
    art: Record<OmikujiSlipGrade, readonly OmikujiArt[]>
  }
  export const OMIKUJI_SLIP_POOL_KO: OmikujiSlipPool
  export const HYUNG_SLIP_FORBIDDEN_TERMS: readonly string[]
  export const HEALTH_FORBIDDEN_TERMS: readonly string[]
  export function validateOmikujiSlips(pool: OmikujiSlipPool): string[]
apps/web/src/omikuji/draw.ts                                     // ADR-0035 모듈에 더함
  export const STICK_NO_MAX = 100
  export interface SlipOutcome { grade: OmikujiSlipGrade; stickNo: number; poemNo: number; artNo: number; itemLines: readonly number[] }  // itemLines 8개, 1부터
  export function drawSlipOutcome(random: RandomSource, pool?: OmikujiSlipPool): SlipOutcome
  export interface DrawIssuedResponse { status: 'issued'; kstDay: string; drawIndex: 1 | 2 | 3; remaining: number;
    resultPath: string; replay: boolean; visit: string; stickNo?: number }
apps/web/src/omikuji/draw-store.ts                               // DrawStore 에 더함(D1·파일·메모리 셋)
  issueSlip(input: { drawToken: string; requestKey: string; kstDay: string; issuedAt: string; outcome: SlipOutcome }): Promise<SlipRecord | { status: 'exhausted' }>
  findSlipByDay(drawToken: string, kstDay: string, drawIndex: number): Promise<SlipRecord | null>
  findSlipByRequestKey(drawToken: string, requestKey: string): Promise<SlipRecord | null>
  export interface SlipRecord extends SlipOutcome { drawId: string; requestKey: string; drawToken: string; kstDay: string; drawIndex: 1 | 2 | 3; issuedAt: string }
  export const OMIKUJI_SLIP_COLUMNS: readonly string[]            // 2.3 표의 열한 칸
apps/web/src/omikuji/result-view.ts
  export type ResultView = { kind: 'slip'; record: SlipRecord } | { kind: 'legacy'; record: DrawRecord }
  export function loadResultView(store: DrawStore, token: string, kstDay: string, drawIndex: number): Promise<ResultView | null>
apps/web/test/support/seeded-random.ts                           // 운영 소스에서 옮김
  export function createSeededRandom(seed: number): RandomSource
apps/web/src/monetization/free-open.ts
  export const FREE_OPEN = true
  export function isFreeOpen(): boolean
apps/web/src/analytics/events.ts                                 // ADR-0024 표 고침
  AnalyticsEventParamMap['omikuji_fallback']: Record<string, never>
  ANALYTICS_EVENT_PARAM_VALUES.omikuji_render.render = ['webgl','fallback','svg_only']
  ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw.grade = OMIKUJI_SLIP_GRADES
apps/web/migrations/<다음 번호>_omikuji_slips.sql
apps/web/public/omikuji/box/omikuji-box.glb                      // 시제품 바이트 그대로
apps/web/public/omikuji/art/<grade>-<n>.svg                       // 등급마다 2장 이상
UX Key: ux.epic_20261220.01.box_scene, .01.fallback_box, .01.stick_number, .01.notice,
  .02.stick_line, .02.grade_hanja, .02.item_list, .02.item_<item>, .03.free_note, .03.omikuji_link, .03.load_error, .03.reload_button
```

스텁 규칙(TASK-0a): 타입 기본값을 돌려준다. `FREE_OPEN` 은 스텁에서 `false` 다(TASK-1 이 참으로). 상수(`SYNC_MARKS`·`RENDER_LIMITS`·확률표·항목 순서·`EXIT_AT_MS`·`OPEN_AT_MS`·`STICK_NO_MAX`)는 ADR 값 그대로 둔다.

## 2. ADR-0069 2.3 표와 확률표

원본: 같은 ADR (git_blob edb1ef8f1c648f53b8c77b74b261d79aa517a5e2).

```sql
create table omikuji_slips (
  draw_id text primary key,
  request_key text not null,
  draw_token text not null,
  kst_day text not null,
  draw_index integer not null check (draw_index between 1 and 3),
  grade text not null check (grade in ('daikichi','kichi','chukichi','shokichi','hankichi','suekichi','sueshokichi','shokyo','kyo','daikyo')),
  stick_no integer not null check (stick_no between 1 and 100),
  poem_no integer not null check (poem_no >= 1),
  art_no integer not null check (art_no >= 1),
  item_lines text not null check (json_valid(item_lines) and json_array_length(item_lines) = 8),
  issued_at text not null,
  unique (draw_token, request_key),
  unique (draw_token, kst_day, draw_index)
);
create index omikuji_slips_token_day on omikuji_slips (draw_token, kst_day);
```

- 확률표(만분율): 대길 1000, 길 1600, 중길 1400, 소길 1400, 반길 800, 말길 1000, 말소길 800, 소흉 1000, 흉 700, 대흉 300.
- 등급 라벨(PRD N절, git_blob c1fe658d49ac94c693c9c5b8aba4de9a0fa613e6): 대길 大吉, 길 吉, 중길 中吉, 소길 小吉, 반길 半吉, 말길 末吉, 말소길 末小吉, 소흉 小凶, 흉 凶, 대흉 大凶.
- 항목 라벨: 소원·기다리는 사람·잃은 물건·여행·장사·학업·연애·건강.
- 옛 표 `omikuji_draws` 는 칸·CHECK·행을 바꾸지 않는다. 이관은 표 하나와 색인만 더한다.

## 3. ADR-0069 2.1 장면 불러오기 경계와 첫 번들 표지

- 바깥에서 들어오는 길은 `box-3d/load.ts` 의 `import('./scene')` 한 곳뿐이다. 허용 addon 은 GLTFLoader·meshopt 디코더 둘이고 `box-3d/` 아래에서만이다.
- GLB 는 시제품 `model/omikuji-box.glb` 를 바이트 그대로 복사하고 sha256 을 `OMIKUJI_BOX_GLB_SHA256` 에 적는다.
- 첫 번들 표지: 기존 `THREE_MARKERS`, 새 `RAPIER_MARKERS`(wasm 머리 base64 `AGFzbQ`, `rapier` 식별자).
- 물러서기 실패는 시험 쪽 요청 가로채기와 `fakeBoxSceneModule` 로 만든다. 운영 코드에 시험 강제 스위치를 두지 않는다(7절).

## 4. ADR-0069 N절 TASK-0a 확인 항목

1. 유료 자리 목록: `isPaidSaleOpen`·`offerCheckoutHref`·상품 ID·결제 화면 경로·`Paywall`·붙박이 구매 바 사용처를 훑어 2.8 목록을 확정한다.
2. `@portone/browser-sdk` 의 클라이언트 사용처가 결제 화면 컴포넌트뿐인지 본다.
3. ADR-0035 `createSeededRandom` 의 지금 위치와 그것을 쓰는 시험 목록을 본다.
4. 이관 다음 번호를 확인한다.
5. 새 등급 공유 페이지에 쓸 기존 공통 미리보기 그림을 확인한다.
6. 운영 빌드에서 Rapier 청크 크기를 확인한다.
7. 6절 경로가 실제 파일 이름과 다르면 실제 이름을 따른다.

S4a 가 미리 본 사실: 4 는 0013(마지막 0012_omikuji_draw_shares.sql). 3 은 `apps/web/server/omikuji/random.ts`. 2 는 `components/premium/CheckoutForm.tsx` 와 `components/global-launch/payment-window.ts` 두 곳이라 결제 화면 컴포넌트 하나뿐이 아니다. 둘 다 목록에 적는다. 1 의 판정 함수는 `server/paid-sale/paid-sale-gate.ts`·`server/global-launch/sale-offer.ts` 에 있다.

## 5. ADR-0069 7절 CI 체크

- CIC-0001 로컬 게이트(필수): `corepack pnpm install --frozen-lockfile --prefer-offline` / `corepack pnpm test --exclude '**/acceptance/**'` / `corepack pnpm typecheck` / `corepack pnpm --filter @crossfate/web lint` / `corepack pnpm build`.
- CIC-0002 인수 시험(비필수): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
