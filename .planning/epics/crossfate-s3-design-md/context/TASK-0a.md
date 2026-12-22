# context/TASK-0a: ADR-0078 사본(6절 시그니처, 7절 CI 체크, N절 확인 목록)

원본과 해시(입력 매니페스트의 `git_blob`):

- Product `decisions/adr/0078-jogakbo-tokens-santong-scene.md` `33a85b0ff929cdaf07698d6ec0819c12932d6224`
- Product `epics/crossfate-s3-design-md/test-plan.md` `83c2f7cc17b4849fe8dfe3892916fcd919a901a2`

워커는 Product 를 읽지 못한다. 아래는 원문 그대로다. 구현 task 셋도 6절 시그니처를 이 파일에서 읽는다. 색·글꼴·부품 규칙은 `../brief.md` 4.5(DESIGN.md v5 사본)에 있다.

## ADR-0078 6절. 공개 API 시그니처

경로 머리는 앞 ADR 사이에 `apps/web/src/` 와 `apps/web/lib/` 가 섞여 있다. TASK-0a 가 지금 구조에 맞춰 같은 이름으로 둔다. `publicPath`·`AppLocale` 는 ADR-0021, `openLocales`·`OperatorLocale`·`FeatureExpressionKey`·`featureExpressions` 는 ADR-0074, `OmikujiSlipGrade` 는 ADR-0069, `trackEvent`·`trackEventThen`·`TrackOnMount`·`ANALYTICS_EVENT_PARAM_VALUES` 는 ADR-0024, `OmikujiResultView` 는 ADR-0035·0042·0044 의 것이다.

```text
apps/web/lib/design/kr-tokens.ts   // 새 파일. 앱 쪽 색 정본. 값은 DESIGN.md v5 frontmatter 그대로
  export type KrColorToken = 'kr-changho' | 'kr-saemosi' | 'kr-yeonjjok' | 'kr-yeonchija' | 'kr-yeonssuk' | 'kr-chija'
    | 'kr-ottchil' | 'kr-ottchil-raised' | 'kr-jjok-night' | 'kr-ssuk-night' | 'kr-mosi' | 'kr-mosi-muted' | 'kr-ink-muted'
    | 'kr-hongwha' | 'kr-jagae' | 'kr-jagae-pink' | 'kr-seam-day' | 'kr-seam-night'
    // 위는 대표 이름이다. DESIGN.md v5 색 역할 표의 나머지 kr-* 이름을 같은 글자로 이 합집합에 더한다(표에 없는 이름은 두지 않는다)
  export type KrTheme = 'light' | 'dark'
  export const KR_TOKENS: Readonly<Record<KrTheme, Readonly<Record<KrColorToken, string>>>>
  export const KR_RADIUS: { readonly patch: 0; readonly button: 4 }
  export const KR_FONT: { readonly heading: 'Hahmlet'; readonly body: 'Gothic A1' }
  export const CONTRAST_PAIRS: Readonly<Record<KrTheme, ReadonlyArray<{ fg: KrColorToken; bg: KrColorToken; min: 4.5 | 3; role: 'text' | 'border' | 'focus' | 'error' }>>>
  export function contrastRatio(fgHex: string, bgHex: string): number
  export function krCssVariables(theme: KrTheme): string   // '--kr-changho:#…;…' 한 줄. 루트 레이아웃이 :root 와 prefers-color-scheme: dark 에 낸다

apps/web/lib/newyear/kr-tokens.ts   // ADR-0077. 값을 두지 않고 다시 내보낸다
  export const KR_COLORS: Readonly<Record<KrColorToken, string>>   // = KR_TOKENS.light (OG 는 밝은 판 하나)

apps/web/components/ui/Button.tsx
  export function Button(props: { variant?: 'primary' | 'secondary' | 'link'; href?: string; uxKey?: string; children: React.ReactNode }
    & React.ButtonHTMLAttributes<HTMLButtonElement>): JSX.Element
    // href 가 있으면 <a href>. data-ux-key=uxKey, data-ui="button-<variant>". 반경 4px. primary 는 화면마다 하나

apps/web/components/ui/Patch.tsx
  export type PatchTone = 'kr-saemosi' | 'kr-yeonjjok' | 'kr-yeonchija' | 'kr-yeonssuk' | 'kr-chija' | 'kr-ottchil-raised' | 'kr-jjok-night' | 'kr-ssuk-night'
  export function Patch(props: { tone: PatchTone; href?: string; uxKey?: string; weave?: boolean; children: React.ReactNode; className?: string }): JSX.Element
    // 조각 한 장. 반경 0, 그림자 없음. href 가 있으면 <a href>. data-ui="patch". weave 면 kr-mosi-weave 9% 층(aria-hidden)
  export function PatchGrid(props: { columns: 1 | 2 | 3; children: React.ReactNode; className?: string }): JSX.Element
    // 조각 사이 2px 틈에 판마다 kr-seam-day / kr-seam-night 솔기

apps/web/components/ui/Field.tsx
  export function Field(props: { label: string; error?: string; uxKey?: string } & React.InputHTMLAttributes<HTMLInputElement>): JSX.Element
    // 경계·포커스 고리·오류 테두리는 CONTRAST_PAIRS 의 border·focus·error 쌍(min 3)

apps/web/components/ui/ScreenFrame.tsx
  export function ScreenFrame(props: { locale: AppLocale; pathname: string; open: readonly OperatorLocale[]; title?: React.ReactNode;
    layout?: 'single' | 'two-column'; children: React.ReactNode }): JSX.Element
    // 머리줄 64/72, 1280 폭 서랍 280 + 본문 920(560|336, 틈 24), 390 폭 바닥 내비게이션 80. 머리·서랍·바닥에 data-frame-chrome

apps/web/components/ui/LanguageLinks.tsx
  export function LanguageLinks(props: { locale: AppLocale; pathname: string; open: readonly OperatorLocale[]; uxKeyPrefix: string }): JSX.Element
    // data-language-links. 지금 언어 표시 `${uxKeyPrefix}.lang_current`, 다른 열린 언어마다 <a href hreflang> `${uxKeyPrefix}.lang_<locale>`
    // 예: uxKeyPrefix 'ux.crossfate_s3_design_md.01' → .lang_current, .lang_en

apps/web/lib/i18n/language-links.ts   // 새 파일. 순수
  export const LOCALE_ROUTE_TABLE: Readonly<Record<OperatorLocale, readonly string[]>>
    // 언어마다 빌드에 있는 라우트 머리('/', '/birth', '/omikuji', '/newyear', …). 영어에 '/omikuji' 는 없다. TASK-0a 가 app/[locale] 아래에서 펼친다
  export function hasLocaleRoute(locale: OperatorLocale, pathname: string): boolean   // pathname 은 언어 접두 없는 경로
  export function languageAlternateHref(pathname: string, from: AppLocale, to: OperatorLocale): string
    // 등록표에 to 판이 있으면 그 주소, 아니면 hasLocaleRoute 면 publicPath(to, 같은 경로), 아니면 publicPath(to, '/')

apps/web/lib/i18n/stretch.ts   // 새 파일. 시험 빌드 전용(CF_TEXT_STRETCH)
  export const TEXT_STRETCH_ENV = 'CF_TEXT_STRETCH'
  export function stretchMessages<T>(messages: T, factor: number): T   // 문구 글자 수를 factor 배로. {자리표시자}·태그는 그대로
  export function textStretchFactor(env: Record<string, string | undefined>): number   // 없거나 꼴이 틀리면 1

apps/web/lib/home/feature-entries.ts   // 새 파일. 순수. 2.6 표
  export type FeatureEntryKey = 'newyear' | 'manseryeok' | 'iljin' | 'taekil'
  export interface FeatureEntry { key: FeatureEntryKey; covers: readonly FeatureExpressionKey[]; path: string | null; uxKey: string | null }
    // covers 는 ADR-0074 FEATURE_EXPRESSION_KEYS. newyear 는 ['tojeong', 'ddi_samjae'], path '/newyear'
  export const FEATURE_ENTRIES: readonly FeatureEntry[]
  export function openFeatureEntries(locale: AppLocale, open: readonly OperatorLocale[]): readonly (FeatureEntry & { href: string })[]
    // path 가 있고 locale 이 열렸고 hasLocaleRoute(locale, path) 일 때만. href = publicPath(locale, path)

apps/web/lib/home/layout.ts   // 기존(ADR-0055·0070)
  export const HOME_LAYOUT = 'jogakbo' as const
  export type HomeLayout = 'dashboard' | 'jogakbo'

apps/web/lib/analytics/events.ts   // 기존(ADR-0024)
  ANALYTICS_EVENT_PARAM_VALUES.home_view.layout: readonly ['dashboard', 'jogakbo']
  ANALYTICS_EVENT_PARAM_VALUES.home_card_click.card: readonly ['personal', 'group', 'match']   // 그대로
  ANALYTICS_EVENT_PARAM_VALUES.omikuji_render.render: readonly ['webgl', 'fallback', 'svg_only']   // 그대로

apps/web/app/[locale]/page.tsx   // 기존. 첫 화면
  <TrackOnMount event="home_view" params={{ layout: HOME_LAYOUT }} />
  진입 조각 셋: Patch href /birth · /birth?start=group · /birth?start=match, data-ux-key ux.epic_20261102.01.card_personal · card_group · card_match,
    누르면 trackEventThen('home_card_click', { card })
  기능 입구: openFeatureEntries(locale, open) 마다 Patch <a href>, Key ux.crossfate_s3_design_md.01.feature_newyear(_name, _desc), 묶음 .01.feature_list. 이벤트 없음
  새 Key: ux.crossfate_s3_design_md.01.lead · .01.guides_link · .01.types_link · .01.lang_current · .01.lang_en
  가격 절·결제·환불 문구 없음. 바닥 「취소 정책」 → /legal/refund

apps/web/components/omikuji/santong-scene.ts   // 새 파일. 장면이 읽는 상수(2.8)
  export const SANTONG_SCENE: {
    readonly model: '/omikuji/santong/santong.glb'; readonly boxNode: 'Santong'; readonly woodMaterial: 'SantongWood'
    readonly stickNode: 'Stick'; readonly glyphNode: 'Glyphs'
    readonly box: { H: 2.2; HOLE: readonly [0, 1.1, 0]; APO_IN: 0.43; HALF_IN: 1.03; CAP: 0.022 }
    readonly stick: { L: 1.7; glyphStart: 0.085; glyphGap: 0.074 }
    readonly rapier: { walls: 14; hole: readonly [0.13, 0.07]; capOffset: 0.07; penetrationCap: 0.13; spawnRadius: 0.33 }
    readonly fallback: { still: '/omikuji/santong/santong.webp'; top: '/omikuji/santong/santong-top.webp'; stick: '/omikuji/santong/sangaji.webp' }
  }
  export function stickGlyphText(no: number): string   // 15 → '제십오첨'
  export function escapedSticks(state: OmikujiSimState): number   // 통 안쪽 반지름·높이 밖 막대 수. 순수
  export function simulateDraw(input: { engine: 'rapier' | 'spring'; seed: number }): Promise<{ sticksOut: number; escaped: number }>   // 브라우저 없이 끝까지
  // OmikujiSimState 는 지금 장면의 물리 상태 타입(ADR-0069). 칸을 더하지 않는다

apps/web/components/omikuji/SceneFrame.tsx   // 기존(ADR-0070)을 바꾼다
  export const SCENE_CANVAS_SIZE: { readonly narrow: readonly [294, 330]; readonly wide: readonly [464, 476] }
  export function SceneFrame(props: { uxKey?: 'ux.crossfate_s3_design_md.02.scene_frame'; children: (host: HTMLElement | null) => React.ReactNode }): JSX.Element
    // 지금의 loadBoxScene() → createBoxScene(host, opts) 부르는 방식 그대로. WebGL 없음·동작 줄이기면 SANTONG_SCENE.fallback.still

apps/web/app/[locale]/omikuji/page.tsx   // 기존
  ScreenFrame > SceneFrame 안에 장면·정지 그림 물러서기. Key 는 keys.md 02 그대로(ux.omikuji_draw.01.*, ux.epic_20261220.01.*, ux.three_js_bucket.01.bucket_slot,
    ux.crossfate_s3_design_md.02.lang_current · .02.lang_en · .02.scene_frame). omikuji_render·omikuji_draw 는 ADR-0069 그대로

apps/web/components/omikuji/OmikujiSlipResult.tsx   // 기존(epic-20261220). props 그대로
  export function OmikujiSlipResult(props: 기존 그대로): JSX.Element
    // Patch·PatchGrid 로 다시 그린다. 항목은 view 의 칸 수·차례대로(쪽지 판 여덟, i2 열). Key 는 keys.md 03 그대로
  export function GradeFigure(props: { grade: OmikujiSlipGrade; alt: string; size: 'narrow' | 'wide' }): JSX.Element
    // <img alt> 자리 152x152 / 240x240 를 미리 잡고, 동작 줄이기가 아니면 결과 글 뒤에 GFX-02 로띠를 늦게 불러 1.2초 한 번 재생 후 GFX-01 에 멈춘다

apps/web/scripts/import-korean-kit.ts   // 기존(ADR-0077)에 대상만 더한다
  santong.glb, santong.webp, santong-top.webp, sangaji.webp → apps/web/public/omikuji/santong/

test/acceptance/crossfate-s3-design-md/helpers.ts   // 시험 도우미
  export function extractIndexedText(html: string): { title: string; h1: string; body: string }
    // data-language-links · data-frame-chrome · script · style 를 빼고 태그를 지운 글, 연속 공백은 하나
  export function linkTargets(html: string): readonly string[]   // <a href> 대상 집합(AC-004 배포 전 비교)

삭제: calm 부품(UXDR-0039 Calm*), paywall 상자·고정 구매 줄 부품, apps/web/public/omikuji/box/omikuji-box.glb, apps/web/src/omikuji/fixed-scene.ts(ADR-0070, 배포되지 않았으면)
```

## ADR-0078 2.4 말 길이 시험 판

- 문구는 `apps/web/messages/{locale}.json` 에서 읽는다. 시험 빌드에서만 `CF_TEXT_STRETCH=1.5` 환경 변수를 받아 `stretchMessages(messages, 1.5)` 가 문구마다 글자 수를 1.5배로 늘린다(원문 뒤에 원문 앞부분을 이어 붙여 길이를 맞춘다. 자리표시자 `{name}` 와 HTML 태그는 건드리지 않는다).
- 이 변수는 `next.config` 에서 읽어 빌드에 박는다. 운영 빌드(`release:build`)와 로컬 게이트 `build` 는 이 변수를 넘기지 않고, 빌드 환경은 허용 목록 변수만 옮기므로 운영에 들어가지 않는다. 인수 시험은 `build:stretch` 스크립트로 따로 지은 판을 띄운다.
- 화면 글이 아닌 서버 발급 결과 글(뽑기 결과 본문)과 색인 페이지 본문은 늘리지 않는다. 늘리는 것은 `messages` 의 화면 문구뿐이다(AC-002 「화면 글」).

## ADR-0078 7절 CI 체크 명령

- CIC-0001 로컬 게이트(필수):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- CIC-0002 인수 테스트(비필수): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`

## ADR-0078 N절이 TASK-0a 로 넘긴 확인

- 6절 경로 머리(`apps/web/lib/` 인지 `apps/web/src/` 인지)와 장면 코드 위치(ADR-0069 의 `box-3d/`)를 지금 구조에 맞춘다. 2.8 의 README 3절 값이 장면 코드의 어느 상수 자리에 흩어져 있는지 펼쳐 `SANTONG_SCENE` 으로 모을 자리를 적는다.
- `home_view` 배포 전 값이 `dashboard` 인지(ADR-0055), `design_v3` 가 운영에 나간 적 없는지 확인한다.
- epic root 첫 화면의 `<a href>` 대상 목록을 펼쳐 새 배치가 모두 남기는지 본다(2.5).
- 형제 에픽 newyear-screens 가 `kr-tokens.ts` 와 반입 스크립트를 이미 만들었는지 본다. 있으면 공통 모듈로 옮기고, 없으면 이 에픽이 만든다(2.1·2.8).
- `LOCALE_ROUTE_TABLE` 을 `app/[locale]` 아래 라우트에서 펼친다. 영어에 `/omikuji` 가 없는지, `/newyear` 가 어느 빌드부터 있는지 확인한다.
- Rapier wasm 을 Node(Vitest)에서 불러올 수 있는지 보고 `simulateDraw` 와 `window.__omikujiSceneProbe` 가운데 이탈 검사 길을 정한다(2.8).
- 배포 전 색인 페이지의 머리·바닥 글을 확인해 AC-008 비교에서 빼는 범위를 시험 계획과 맞춘다(2.7).

## 계획 때 Source 에서 본 것

ADR 과 다른 곳이다. 워커는 다시 확인하고 `impl/TASK-0a.md` 에 적는다.

| ADR 의 말 | Source |
|---|---|
| `apps/web/messages/{locale}.json` | `apps/web/i18n/<언어>/*.json` |
| `lib/i18n/language-links.ts` 는 새 파일 | 이미 있고 `languageLinksFor`(ADR-0076)를 내보낸다 |
| `apps/web/scripts/import-korean-kit.ts` 기존 | 루트 `scripts/import-newyear-kit.mjs`·`import-newyear-motion.mjs` |
| `SceneFrame.tsx`·`lib/home/layout.ts` 기존(ADR-0070) | 없다. ADR-0070 은 구현되지 않았다 |
| 신년 `kr-tokens.ts` 의 값만 있음 | `KrTheme = "day" \| "night"`, 객체를 돌려주는 `krCssVariables()`, `KR_THEMES`, `krThemeCss` 도 있다 |
| 강체 판·용수철 판 둘 | Rapier 판 하나 |
