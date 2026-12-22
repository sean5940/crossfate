# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다.

## 1. ADR-0074 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0074-locale-route-and-expression-packs.md` 6절
- git_blob: 5aaf633ec9a67fe9d309262ec1512f9598d9435e

경로 머리는 ADR-0069 6절과 같다(앞 ADR 사이에 `apps/web/server/omikuji/` 와 `apps/web/src/omikuji/` 가 섞여 있다. TASK-0a 가 지금 경로로 맞춘다). `AppLocale`·`SUPPORTED_LOCALES`·`enabledLocales`·`isGlobalLaunchEnabled`·`pickEntryLocale`·`entryRedirectLocation`·`ENTRY_REDIRECT_HEADERS` 는 ADR-0014·0021·0022, `trackEvent`·`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 는 ADR-0024, `OmikujiSlipGrade`·`OmikujiFortuneItem`·`OMIKUJI_SLIP_GRADES`·`OMIKUJI_SLIP_GRADE_WEIGHTS`·`OmikujiSlipPool`·`SlipOutcome`·`drawSlipOutcome`·`RandomSource` 는 ADR-0035·0069 의 것이다.

```text
apps/web/i18n/locale-route.ts   // 새 파일. 순수. Worker 진입점과 시험이 함께 쓴다
  export const OPERATOR_LOCALES: readonly ['ko', 'en', 'ja', 'zh-hant', 'th', 'vi']
  export type OperatorLocale = (typeof OPERATOR_LOCALES)[number]
  export function openLocales(env: { ENABLED_LOCALES?: string }): readonly OperatorLocale[]   // enabledLocales(env) ∩ OPERATOR_LOCALES, 차례는 OPERATOR_LOCALES
  export function languageOfTag(tag: string): OperatorLocale | null   // 2.1 짝짓기. zh-TW/HK/MO/Hant → 'zh-hant', zh-CN/SG/Hans/zh → null
  export function rankedLanguages(acceptLanguage: string | null): readonly string[]   // q 내림차순, 같으면 적힌 차례. q=0·'*'·꼴 틀린 조각은 뺀다
  export function browserLangOf(acceptLanguage: string | null): string | null   // 처음 적힌 조각의 주 태그 소문자. 2~3자 영문자가 아니면 'und'. 헤더 없거나 비면 null
  export function pickOpenLocale(acceptLanguage: string, open: readonly OperatorLocale[]): OperatorLocale   // 처음 맞는 열린 언어, 없으면 'en'(열려 있지 않으면 'ko')

  export const LOCALE_PREF_COOKIE = 'cf_locale'
  export const LOCALE_PREF_MAX_AGE_S = 31_536_000   // 365일
  export function parseLocalePref(cookieHeader: string | null, open: readonly OperatorLocale[]): OperatorLocale | null   // 열린 언어와 글자까지 같을 때만
  export function localePrefCookieString(locale: OperatorLocale, secure: boolean): string   // 'cf_locale=<v>; Path=/; Max-Age=31536000; SameSite=Lax' (+ '; Secure'). Worker 와 비콘이 함께 쓴다
  export function localeOfPath(pathname: string): OperatorLocale | null   // 첫 마디가 지원 언어 이름이면 그 언어

  export type RequestKind = 'document' | 'rsc' | 'prefetch'
  export function classifyRequest(headers: Headers, url: URL): RequestKind   // 2.3 차례. prefetch(Next-Router-Prefetch, Sec-Purpose/Purpose 에 prefetch) > rsc(RSC, Next-Router-State-Tree, _rsc) > Sec-Fetch-Dest > Accept

  export type LocaleSignal =
    | { kind: 'auto_route'; locale: OperatorLocale; browserLang: string }
    | { kind: 'switch'; from: OperatorLocale; to: OperatorLocale }
    | { kind: 'pref_ignored'; pref: OperatorLocale; served: OperatorLocale }
  export interface LocaleRouteInput {
    url: URL
    acceptLanguage: string | null
    cookieHeader: string | null
    requestKind: RequestKind   // classifyRequest 결과. document 가 아니면 쿠키를 쓰지 않고 신호를 싣지 않는다
    globalLaunch: boolean
    open: readonly OperatorLocale[]
    secure: boolean
    ignorePref?: boolean   // 시험 전용. 운영 진입점은 넘기지 않는다(2.5)
  }
  export type LocaleRouteDecision =
    | { kind: 'redirect'; status: 307; location: string; headers: Readonly<Record<string, string>>; signal: LocaleSignal | null }   // location 에 '#cf-lr=…' 가 붙을 수 있다
    | { kind: 'pass'; setCookie: string | null; signal: LocaleSignal | null }   // signal 은 HTML meta 로 실린다
  export function resolveLocaleRoute(input: LocaleRouteInput): LocaleRouteDecision   // 2.2~2.5. globalLaunch false 면 지금 동작 그대로(쿠키 쓰기만 언어 경로 document 요청에서 한다). requestKind 가 rsc·prefetch 면 setCookie·signal 이 늘 null

  export const LOCALE_SIGNAL_HASH_KEY = 'cf-lr'
  export const LOCALE_SIGNAL_META_NAME = 'cf-locale-signal'
  export function encodeSignalHash(signal: Extract<LocaleSignal, { kind: 'auto_route' }>): string   // '#cf-lr=en.ja'
  export function encodeSignalMeta(signal: Extract<LocaleSignal, { kind: 'switch' | 'pref_ignored' }>): string   // 'switch.en.ko' | 'ignored.en.ko'
  export function parseLocaleSignal(raw: { hash?: string | null; meta?: string | null }): LocaleSignal | null   // 값 셋 밖이면 null

apps/web/worker.ts   // 기존 진입점. 진입 판정 자리에서 resolveLocaleRoute 를 부른다
  // redirect → new Response(null, { status: 307, headers: { Location, ...ENTRY_REDIRECT_HEADERS, Vary: 'Accept-Language, Cookie' } })
  // 요청마다 classifyRequest(request.headers, url) 를 먼저 부르고 그 값을 requestKind 로 넘긴다
  // pass → Next 응답에 setCookie 를 더하고, signal 이 있고 HTML 이면 HTMLRewriter 로 <head> 끝에 meta 한 줄
  export function injectLocaleSignalMeta(response: Response, signal: LocaleSignal | null): Response   // HTML 이 아니거나 signal null 이면 그대로

apps/web/components/global-launch/__tests__/locale-screens.tsx   // 기존 시험 진입점. 선택 칸만 는다
  export function entryResponseForTest(input: { url: string; acceptLanguage?: string | null; cfCountry?: string | null; globalLaunch?: boolean;
    cookie?: string | null; enabledLocales?: string; ignorePref?: boolean; headers?: Record<string, string> }): Promise<Response | 'pass'>   // headers 없으면 문서 요청. 'pass' 대신 Set-Cookie·meta 를 보려면 아래
  export function localeRouteResponseForTest(input: { url: string; acceptLanguage?: string | null; cookie?: string | null;
    enabledLocales?: string; globalLaunch?: boolean; ignorePref?: boolean; headers?: Record<string, string> }): Promise<Response>   // 진입점 전체를 지나 Next 페이지까지 그린 응답. headers 로 RSC·미리 받기 요청을 흉내 낸다
  export const NEXT_PREFETCH_HEADERS: Readonly<Record<string, string>>   // { RSC: '1', 'Next-Router-Prefetch': '1', 'Sec-Fetch-Dest': 'empty' }
  export const NEXT_RSC_NAV_HEADERS: Readonly<Record<string, string>>    // { RSC: '1', 'Next-Router-State-Tree': '…', 'Sec-Fetch-Dest': 'empty' }
  export const BROWSER_PRERENDER_HEADERS: Readonly<Record<string, string>>   // { 'Sec-Fetch-Dest': 'document', 'Sec-Purpose': 'prefetch;prerender' }

apps/web/components/analytics/LocaleSignalBeacon.tsx   // 새 파일. 'use client'. 보이는 요소 없음. 루트 레이아웃이 AnalyticsProvider 안에 한 번 그리고 클라이언트 이동 내내 붙어 있다
  export function LocaleSignalBeacon(props: { open: readonly OperatorLocale[] }): null
    // 첫 마운트: hash·meta 를 parseLocaleSignal 로 읽고 지운 뒤 trackEvent 한 번. 앞 경로를 지금 경로로 잡는다
    // usePathname 이 바뀔 때마다: clientLocaleTransition 결과대로 document.cookie 를 쓰고 signal 이 있으면 trackEvent 한 번
  export interface ClientLocaleTransition { writeCookie: OperatorLocale | null; signal: Extract<LocaleSignal, { kind: 'switch' }> | null }
  export function clientLocaleTransition(input: { prevPath: string; nextPath: string; cookieValue: string | null;
    open: readonly OperatorLocale[] }): ClientLocaleTransition   // 순수. 2.5 화면 안 이동 규칙. 첫 마디 언어가 같거나 새 언어가 열리지 않았으면 { null, null }
  export function signalToEvent(signal: LocaleSignal):
    | { name: 'locale_auto_route'; params: { locale: OperatorLocale; browser_lang: string } }
    | { name: 'locale_switch'; params: { from: OperatorLocale; to: OperatorLocale } }
    | { name: 'locale_pref_ignored'; params: { pref: OperatorLocale; served: OperatorLocale } }

apps/web/lib/analytics/events.ts   // ADR-0024 표에 더함(경로는 ADR-0069 의 apps/web/src/analytics/events.ts 일 수 있다)
  AnalyticsEventParamMap['locale_auto_route']: { locale: OperatorLocale; browser_lang: string }
  AnalyticsEventParamMap['locale_switch']: { from: OperatorLocale; to: OperatorLocale }
  AnalyticsEventParamMap['locale_pref_ignored']: { pref: OperatorLocale; served: OperatorLocale }
  ANALYTICS_EVENT_PARAMS: locale_auto_route → ['locale', 'browser_lang'], locale_switch → ['from', 'to'], locale_pref_ignored → ['pref', 'served']
  ANALYTICS_EVENT_PARAM_VALUES: locale·from·to·pref·served → OPERATOR_LOCALES, browser_lang → /^([a-z]{2,3}|und)$/ 를 통과한 값

apps/web/content/expressions/types.ts   // 새 파일. 확률·가중치·순서·막대 번호 칸이 없다
  export const EXPRESSION_LOCALES: readonly ['en', 'ja']
  export type ExpressionLocale = (typeof EXPRESSION_LOCALES)[number]
  export interface Sourced<T> { value: T; sources: readonly string[] }   // sources 는 'https://' 로 시작, 하나 이상
  export interface ExpressionPoem { no: number; lines: readonly [string, string, string] }   // no 는 한국어 OmikujiPoem.no 와 짝
  export interface OmikujiExpressionPack {
    locale: ExpressionLocale
    name: Sourced<string>   // 'Omikuji' | 'おみくじ'
    grades: Readonly<Record<OmikujiSlipGrade, { name: Sourced<string>; description: string }>>
    items: Readonly<Record<OmikujiFortuneItem, { name: Sourced<string> }>>
    lines: Readonly<Record<OmikujiSlipGrade, Readonly<Record<OmikujiFortuneItem, readonly string[]>>>>   // 칸마다 3줄 이상
    poemForm: string   // 'sijo, a Korean three-line verse' | '時調(韓国の三行詩)'
    poems: Readonly<Record<OmikujiSlipGrade, readonly ExpressionPoem[]>>   // 등급마다 3편 이상
  }
  export const FEATURE_EXPRESSION_KEYS: readonly ['tojeong', 'ddi_samjae', 'manseryeok', 'iljin', 'taekil']
  export type FeatureExpressionKey = (typeof FEATURE_EXPRESSION_KEYS)[number]
  export interface FeatureExpression { name: Sourced<string>; intro: string }   // en intro 40~300자·'Korea' 포함, ja 20~150자·'韓国' 포함
  export type FeatureExpressionPack = Readonly<Record<FeatureExpressionKey, FeatureExpression>>

apps/web/content/expressions/omikuji.en.ts
  export const OMIKUJI_EXPRESSIONS_EN: OmikujiExpressionPack
apps/web/content/expressions/omikuji.ja.ts
  export const OMIKUJI_EXPRESSIONS_JA: OmikujiExpressionPack   // grades[g].name.value 는 PRD N절 등급 표 일본어 칸과 같다
apps/web/content/expressions/features.en.ts
  export const FEATURE_EXPRESSIONS_EN: FeatureExpressionPack
apps/web/content/expressions/features.ja.ts
  export const FEATURE_EXPRESSIONS_JA: FeatureExpressionPack

apps/web/content/expressions/index.ts   // 순수
  export function omikujiExpressions(locale: ExpressionLocale): OmikujiExpressionPack
  export function featureExpressions(locale: ExpressionLocale): FeatureExpressionPack
  export const OMIKUJI_EXPRESSION_FILES: readonly string[]   // 자료 파일의 저장소 상대 경로. 시험이 원문을 읽어 확률·순서 칸이 없는지 본다

apps/web/content/expressions/check.ts   // 시험·서버 전용. 순수
  export const HANGUL_PATTERN: RegExp   // /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/
  export const EXPRESSION_FORBIDDEN_TERMS_EN: readonly string[]   // 시험 계획의 흉·건강 문구 기준표 영어 판
  export const EXPRESSION_FORBIDDEN_TERMS_JA: readonly string[]   // 같은 표 일본어 판
  export const FOREIGN_CUSTOM_FEATURE_NAME_TERMS: readonly ['厄年', '六曜', '大安', 'yakudoshi', 'rokuyo']
  export interface ExpressionViolation { locale: ExpressionLocale; path: string; rule: string; detail: string }   // path 예: 'omikuji.lines.daikichi.wish'
  export function expressionPackViolations(locale: ExpressionLocale, ko?: OmikujiSlipPool): readonly ExpressionViolation[]   // 키 덮음·줄 수·시 편 수·한글·금지 표현·기능 소개 길이·Korea/韓国·남의 풍습 이름
  export interface ExpressionSourceEntry { locale: ExpressionLocale; path: string; url: string }   // path 예: 'omikuji.grades.daikichi.name'
  export function collectExpressionSources(): readonly ExpressionSourceEntry[]   // 뽑기 이름·등급 이름·항목 이름·기능 이름 칸 전부

apps/web/src/omikuji/localized-draw.ts   // 새 파일. 순수. 화면 배선은 하지 않는다(2.7)
  export type DrawLocale = 'ko' | ExpressionLocale
  export interface LocalizedSlipView { locale: DrawLocale; drawName: string; gradeName: string; gradeDescription: string | null;
    items: readonly { item: OmikujiFortuneItem; name: string; line: string }[]; poemForm: string | null; poem: readonly [string, string, string] }
  export function localizeSlip(outcome: SlipOutcome, locale: DrawLocale): LocalizedSlipView   // outcome 을 바꾸지 않는다
  export function drawLocalizedSlip(input: { requestKey: string; locale: DrawLocale; random: RandomSource; pool?: OmikujiSlipPool }):
    { outcome: SlipOutcome; view: LocalizedSlipView }   // outcome = drawSlipOutcome(random, pool). requestKey·locale 은 outcome 에 닿지 않는다

apps/web/test/support/request-key-seed.ts   // 시험 도우미
  export function seedOfRequestKey(requestKey: string): number   // FNV-1a 32비트. createSeededRandom 의 시드

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  apps/web/i18n/__tests__/locale-route.test.ts
    it('rankedLanguages orders by q then header order')
    it('parseLocalePref ignores closed and unknown values')
    it('classifyRequest treats router prefetch, rsc and browser prerender as non-document')
    it('resolveLocaleRoute writes no cookie and no signal for rsc and prefetch requests')
  apps/web/components/analytics/__tests__/locale-signal-beacon.test.ts
    it('clientLocaleTransition writes cookie and signals switch only when the open locale segment changes')
  apps/web/content/expressions/__tests__/types.test.ts
    it('expression pack types carry no weight or order fields')

인수 시험(QA 가 test-plan 으로 정하고 TASK-0b 가 쓴다. CIC-0002 에서 돈다)
  apps/web/test/acceptance/locale-route-*.test.ts
  apps/web/test/acceptance/expressions-*.test.ts
```

## 2. ADR-0074 N절 확인 항목(원문)

- 원본: 같은 ADR N절
- git_blob: 5aaf633ec9a67fe9d309262ec1512f9598d9435e

- Source 저장소는 이 세션에서 읽지 않았다. 아래는 S4a 첫 task(TASK-0a)가 확인하고 스텁을 만들 항목이다.
  1. 진입 판정이 있는 파일(`apps/web/worker.ts` 나 OpenNext 의 사용자 Worker 진입점)과 `entryRedirectLocation` 를 부르는 자리. `resolveLocaleRoute` 를 그 자리에 둔다.
  2. 헤더도 쿠키도 없는 `/` 요청의 지금 응답(상태 코드·주소). baseline 고정값으로 남긴다(AC-001 마지막 문장, AC-004 `/ja`·`/ja/omikuji` 상태 코드도 같이).
  3. 언어 설정 쿠키(`NEXT_LOCALE` 등)가 이미 있는지. 있으면 `LOCALE_PREF_COOKIE` 를 그 이름으로 둔다(2.3).
  4. `/ko`·`/en` 과 하위 HTML 응답이 Worker 진입점을 지나는지(3절 리스크).
  5. 뽑기 모듈의 지금 경로(`apps/web/server/omikuji/` 와 `apps/web/src/omikuji/`)와 `slips.ko.ts` 의 항목 키(i2 가 더한 다툼·이사 키가 있으면 그 이름).
  6. 새 기능 다섯의 코드 키(newyear-tojeong-ddi·manse-daily-taekil). 다르면 `FEATURE_EXPRESSION_KEYS` 를 그 키로 둔다.
  7. 진입 응답·이벤트 이름 목록을 글자로 견주는 기존 시험(2.8).
  8. 루트 레이아웃의 자리(`app/[locale]/layout.tsx` 인지, 언어마다 다른 루트 레이아웃인지)와 `/en` ↔ `/ko` 링크 이동이 클라이언트 이동인지 전체 적재인지. 비콘을 클라이언트 이동 내내 붙어 있는 가장 위 레이아웃에 둔다(2.5). 쓰는 Next 판의 RSC·미리 받기 헤더 이름이 2.3 의 가르기와 같은지도 본다.

## 3. 계획 세션이 Source 에서 본 값(확인 표의 출발점)

S4a 계획 세션이 `epic/local-expressions` 에서 읽은 값이다. 워커는 다시 보고 다르면 고친다.

| 번호 | 항목 | 본 값 | 근거 |
|---|---|---|---|
| 1 | 진입 판정 자리 | `worker.ts` 가 `decideEntryWithRelay(request, request.cf?.country, env)` 를 부르고 forward 면 `fetchWithLanding`, respond 면 그 응답, 끝에 `noindexOffProduction`. 판정 몸통은 `apps/web/lib/geo/entry-gate.ts` 의 `decideEntry`(막는 나라 → `withAccessCountryHeader` → `launchSwitchOn` 이고 `isDocumentRequest` 면 `entryRedirectLocation` 을 불러 307) | `apps/web/worker.ts`, `apps/web/lib/geo/entry-gate.ts` |
| 1a | 문서 요청 판정 | `NON_DOCUMENT_HEADERS = ["rsc","next-action","next-router-prefetch","next-router-state-tree"]`, `isDocumentRequest` 는 GET·HEAD 이고 이 헤더가 없을 때 | `apps/web/lib/geo/entry-gate.ts` |
| 1b | worker.ts 와 시험 | `worker.ts` 는 `.open-next/worker.js` 를 import 하고 tsconfig 밖이라 시험이 부르지 못한다. meta 주입 함수는 `apps/web/lib/geo/locale-signal-meta.ts` 에 둔다 | `apps/web/worker.ts` |
| 2 | 헤더·쿠키 없는 `/` | `pickEntryLocale(null)` 이 ko → `entryRedirectLocation` 이 null → 통과(pass). 운영은 `defaultLocaleRewrites` 가 `/` 를 `/ko` 로 다시 써서 200 으로 보인다. 확인 표에 실제 상태 코드를 잰 값으로 적는다 | `apps/web/i18n/entry-locale.ts`, `apps/web/i18n/config.ts` |
| 2a | `/ja`·`/ja/omikuji` | 재지 않았다. TASK-0a 가 잰다 | _N/A_ |
| 3 | 기존 언어 쿠키 | `NEXT_LOCALE`·`cf_locale` 0건 → `cf_locale` 그대로 | 저장소 전체 검색 |
| 4 | HTML 이 Worker 를 지나는가 | 재지 않았다. TASK-0a 가 OpenNext 설정(`open-next.config.ts`·`wrangler.jsonc` 의 `assets`)을 보고 적는다 | _N/A_ |
| 5 | 뽑기 모듈 | `apps/web/server/omikuji/`(`draw.ts` 의 `SlipOutcome {grade, stickNo, poemNo, artNo, itemLines}`·`drawSlipOutcome(random, pool=OMIKUJI_SLIP_POOL_KO)`, `random.ts` 의 `RandomSource = () => number`). `apps/web/src/omikuji/` 는 없다. 항목 키 `OMIKUJI_FORTUNE_ITEMS = wish·waiting·lost·travel·business·study·love·health`(다툼·이사 없음) | `apps/web/server/omikuji/draw.ts`, `apps/web/content/omikuji/slips.ko.ts` |
| 6 | 새 기능 키 | `tojeong` 등 코드 키 0건 → ADR 키 그대로 | 저장소 전체 검색 |
| 7 | 글자로 견주는 기존 시험 | `integration_test/acceptance/global-launch/entry-routing.test.ts` TC-global-launch-035(`ko-KR` 뿌리 pass, `vary` 가 정확히 `Accept-Language`, `ENTRY_REDIRECT_HEADERS` 상수 견줌), `apps/web/lib/__tests__/entryGate.test.ts` 20행(`vary`)·32행(rsc·prefetch 뿌리 forward). 앞 것은 TASK-0d, 뒤 것은 TASK-1 이 고친다. 이벤트 이름 목록 시험은 TASK-0a 가 찾는다 | 두 파일 |
| 8 | 루트 레이아웃 | `apps/web/app/[locale]/layout.tsx`(65행 `<html lang>`, 79행 `ConsentProvider`). `[locale]` 바뀜에서 다시 마운트되는지는 재지 않았다 | `apps/web/app/[locale]/layout.tsx` |
| - | 시험 도우미 자리 | `apps/web/test-support/`(`seeded-random.ts` 의 `createSeededRandom(seed)`, `result-app-server.ts` 의 `resultAppServer()` 가 ENABLED_LOCALES ko,en·GLOBAL_LAUNCH on 으로 `next dev` 를 띄워 `{ baseUrl }` 을 준다). `apps/web/test/` 는 없다 | `apps/web/test-support/` |
| - | 분석 | `apps/web/lib/analytics/events.ts`(`ANALYTICS_EVENT_PARAMS` 는 `as const satisfies Record<AnalyticsEventName, readonly string[]>`, 값 거르기 `PAGE_URL_PARAMS` 꼴), `trackEvent` 는 `apps/web/lib/analytics/client.ts`, GA4 가짜는 `apps/web/lib/analytics/__tests__/gtag-probe.ts` | 해당 파일 |
| - | `entryResponseForTest` | `https://example.test${url}`, env `{ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" }` 로 `decideEntry` 를 불러 응답이나 `"pass"` | `apps/web/components/global-launch/__tests__/locale-screens.tsx` |

## 4. 스텁 기본값

스텁은 컴파일되고 인수 시험이 assertion 으로 실패해야 한다. ADR 이 값을 정한 상수는 처음부터 그 값이다.

| 이름 | 스텁 |
|---|---|
| `OPERATOR_LOCALES`·`LOCALE_PREF_COOKIE`·`LOCALE_PREF_MAX_AGE_S`·`LOCALE_SIGNAL_HASH_KEY`·`LOCALE_SIGNAL_META_NAME` | ADR 값 그대로 |
| `openLocales` | `[]` |
| `languageOfTag`·`parseLocalePref`·`localeOfPath`·`browserLangOf`·`parseLocaleSignal` | `null` |
| `rankedLanguages` | `[]` |
| `pickOpenLocale` | `'en'` |
| `localePrefCookieString` | `''` |
| `classifyRequest` | `'document'` |
| `resolveLocaleRoute` | `{ kind: 'pass', setCookie: null, signal: null }` |
| `encodeSignalHash`·`encodeSignalMeta` | `''` |
| `injectLocaleSignalMeta` | 받은 응답 그대로 |
| `entryResponseForTest` | 새 칸을 받되 쓰지 않는다. 동작은 지금 그대로 |
| `localeRouteResponseForTest` | `new Response('', { status: 200, headers: { 'content-type': 'text/html' } })` |
| `NEXT_PREFETCH_HEADERS`·`NEXT_RSC_NAV_HEADERS`·`BROWSER_PRERENDER_HEADERS` | ADR 주석의 값 그대로(`Next-Router-State-Tree` 는 Next 판이 받는 꼴의 문자열) |
| `LocaleSignalBeacon` | `null` 을 돌려주고 아무것도 하지 않는다 |
| `clientLocaleTransition` | `{ writeCookie: null, signal: null }` |
| `signalToEvent` | 신호 종류에 맞는 이름과 빈 문자열 매개변수(타입을 맞추려는 값) |
| 이벤트 표 세 줄 | ADR 6절 값 그대로. `browser_lang` 거르기는 자리만 두고 모든 값을 통과시킨다 |
| `EXPRESSION_LOCALES`·`FEATURE_EXPRESSION_KEYS`·`FOREIGN_CUSTOM_FEATURE_NAME_TERMS`·`HANGUL_PATTERN`·`OMIKUJI_EXPRESSION_FILES` | ADR 값 그대로 |
| 표현 자료 네 상수 | 모든 칸이 빈 문자열·빈 배열, `sources: []`. 키는 타입이 요구하는 만큼 둔다 |
| `omikujiExpressions`·`featureExpressions` | 언어에 맞는 빈 자료 상수 |
| `EXPRESSION_FORBIDDEN_TERMS_EN`·`_JA` | `[]` |
| `expressionPackViolations`·`collectExpressionSources` | `[]` |
| `localizeSlip` | 빈 글의 보기(`poem: ['', '', '']`) |
| `drawLocalizedSlip` | 난수기를 부르지 않고 고정 결과(`grade: OMIKUJI_SLIP_GRADES[0]`, `stickNo: 1`, 나머지 기본값) |
| `seedOfRequestKey` | FNV-1a 32비트 그대로(시험 도우미라 처음부터 실제 값) |
