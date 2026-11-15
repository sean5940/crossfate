# TASK-0a 설계 사본: ADR-0034 6절 시그니처·7절 CI·N절 확인 항목, S4a 가 Source 에서 본 값

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 승인 설계의 사본이다. 정본은 아래 원본이고 사본이 낡았는지는 blob 으로 대조한다.

| 원본(Product 경로) | git_blob |
|---|---|
| decisions/adr/0034-landing-source-measurement.md | 45f761b1b2d6e5b35df21836235b49302f4de884 |
| epics/epic-20261115-2/test-plan.md | e3e03535bdcc0ec459f812a332d6d34f340a75ae |
| epics/epic-20261115-2/ux/keys.md | e3f32fbf539a9399d707adbf92e7526c9af20da2 |
| epics/epic-20261115-2/prd.md | 67ce3aa94108c6450c2c047984c86a5fbd42015d |

## 1. 이 task 가 하는 일(요약)

- ADR-0034 6절의 새 모듈을 시그니처대로 스텁으로 둔다(값이 정해진 상수는 그 값).
- 시험 도움 모듈 `apps/web/test-support/landing.ts`·`share-capture.ts` 는 몸체까지 짓는다.
- UX Key 여덟(keys.md 2절)을 기존 공유 부품에 속성으로만 단다(동작은 그대로).
- N절이 TASK-0a 에 맡긴 Source 확인 결과를 PR 본문 대응표와 `.planning/epics/epic-20261115-2/impl/TASK-0a.md` 에 남긴다.

## 2. ADR-0034 6절 공개 API 시그니처(원문 그대로)

경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `formatKst`·`parseIsoWithOffset` 은 ADR-0001 6절, `publicPath` 는 ADR-0021, 지원 언어 목록은 `packages/narrate` 의 기존 상수(이름은 TASK-0a)다.

```text
apps/web/lib/traffic/share-tag.ts   // 브라우저·서버 공용 순수 모듈
  export type ShareMethod = 'kakao' | 'copy' | 'native'
  export type ShareCampaign = 'result' | 'match' | 'group'
  export const SHARE_UTM_MEDIUM = 'share'
  export const SHARE_UTM_KEYS: readonly ['utm_source', 'utm_medium', 'utm_campaign']
  export function shareCampaignOf(url: string): ShareCampaign | null   // 로캘 접두를 뗀 첫 마디 result→result, match·invite→match, group→group, 그 밖 null
  export function tagShareUrl(url: string, method: ShareMethod): string   // 캠페인이 null 이면 url 그대로. 기존 utm 셋을 지우고 source→medium→campaign 순으로 쿼리 끝(해시 앞)에. 다른 쿼리 조각은 원문 글자 그대로
  export function stripShareTag(url: string): string   // utm 셋만 지운 주소. 쿼리가 비면 '?' 도 뗀다

apps/web/components/share/ShareBar.tsx   // props 그대로. 카카오 카드·버튼의 모든 링크, 복사, navigator.share 에 tagShareUrl(url, 수단)
apps/web/components/invite/InviteLink.tsx   // (SendLinkBox 안 지금 버튼) props 그대로. 공유는 native(대신 복사면 copy), 복사는 copy
apps/web/components/fortune-calendar/LinkActions.tsx   // (GroupInviteLink 안, 경로는 TASK-0a) props 그대로. 같은 규칙
  // 위 세 파일은 Key(UX-epic-20261115-2-01·03 의 share_box·share_button·copy_button·invite_box)를 keys.md 대로 단다. 보이는 주소 요소는 표지 없는 url

apps/web/lib/traffic/landing-classify.ts   // 순수 모듈. Worker 타입에 기대지 않는다
  export const LANDING_BLOB_FIELDS: readonly ['src_class', 'utm_source', 'utm_medium', 'utm_campaign', 'path_group', 'locale', 'ref_host']   // blob1~blob7
  export type LandingField = (typeof LANDING_BLOB_FIELDS)[number]
  export const SRC_CLASSES: readonly ['share', 'post', 'search_google', 'search_naver', 'search_other', 'ai', 'referral', 'unknown']
  export type SrcClass = (typeof SRC_CLASSES)[number]
  export const PATH_GROUPS: readonly ['home', 'birth', 'result', 'match', 'invite', 'group', 'type', 'system', 'guides', 'legal', 'other']
  export type PathGroup = (typeof PATH_GROUPS)[number]
  export type LandingPoint = Readonly<Record<LandingField, string>>
  export const UTM_MAX_LENGTH = 64
  export const GOOGLE_SEARCH_HOST_PATTERN: RegExp   // /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/
  export const NAVER_SEARCH_HOSTS: readonly string[]
  export const SEARCH_OTHER_HOSTS: readonly string[]
  export const AI_HOSTS: readonly string[]
  export function sanitizeUtm(value: string | null): string   // 소문자, [a-z0-9._-] 밖 지움, 앞 64자. null 이면 ''
  export function refHostOf(referer: string | null): string   // 호스트 이름만, 소문자. 없거나 못 읽으면 ''
  export function isInternalHost(host: string): boolean   // 'crossfate.app' 이거나 '.crossfate.app' 으로 끝남
  export function classifySource(input: { utmSource: string; utmMedium: string; refHost: string }): SrcClass   // 2.2 순서. 입력은 다듬은 값
  export function pathGroupOf(pathname: string): { pathGroup: PathGroup; locale: string }
  export function landingPointFor(url: URL, referer: string | null): LandingPoint
  export function toDataPoint(point: LandingPoint): { blobs: string[]; indexes: string[]; doubles: number[] }   // blobs 는 LANDING_BLOB_FIELDS 순서, indexes [src_class], doubles []

apps/web/server/landing/decide.ts
  export const LANDING_SKIP_HEADERS: readonly ['x-crossfate-smoke', 'x-crossfate-smoke-run']
  export const LANDING_CRAWLER_UA_PATTERN: RegExp   // 2.2 의 6 목록, 대소문자 무시
  export type LandingSkipReason = 'method' | 'status' | 'not_html' | 'rsc' | 'internal_referer' | 'host' | 'bot' | 'smoke'
  export function isVerifiedBot(request: Request): boolean   // (request as { cf? }).cf 의 두 칸과 User-Agent
  export function landingDecision(request: Request, response: Response, opts: { checkHost: boolean; isLandingHost(host: string): boolean }): { record: true } | { record: false; reason: LandingSkipReason }

apps/web/server/landing/landing-fetch.ts
  export const LANDING_DATASET_BINDING = 'LANDING'
  export const LANDING_DATASET_NAME = 'crossfate_landing'
  export const LANDING_MODE_ENV = 'LANDING_MODE'
  export type LandingMode = 'prod' | 'capture' | 'off'
  export function landingModeOf(value: string | undefined): LandingMode   // undefined·'' → 'prod', 모르는 값 → 'off'
  export interface LandingSink { writeDataPoint(point: { blobs?: string[]; indexes?: string[]; doubles?: number[] }): void }   // Analytics Engine 바인딩과 같은 꼴
  export interface LandingDeps { dataset: LandingSink | null; mode: LandingMode; isLandingHost(host: string): boolean; log(line: string): void }
  export function recordLanding(request: Request, response: Response, deps: LandingDeps): void   // 동기, 던지지 않음. capture 는 'landing_point ' + JSON(일곱 칸) 로그
  export type FetchHandler<E> = (request: Request, env: E, ctx: { waitUntil(p: Promise<unknown>): void }) => Promise<Response>
  export function withLanding<E extends { LANDING?: LandingSink; LANDING_MODE?: string }>(inner: FetchHandler<E>, overrides?: Partial<LandingDeps>): FetchHandler<E>   // inner 응답을 같은 객체로 돌려줌. 기본 deps 는 env.LANDING·landingModeOf(env.LANDING_MODE)·hostPolicy 운영 호스트·console.log

apps/web/worker.ts   // 기존 Worker 진입점(경로는 TASK-0a). fetch 가 부르는 OpenNext 처리기를 withLanding 으로 감싼다. 다른 처리(noindex 헤더, rewrite, scheduled)는 그대로
apps/web/wrangler.jsonc
  "analytics_engine_datasets": [{ "binding": "LANDING", "dataset": "crossfate_landing" }]   // 환경 타입(cloudflare-env.d.ts 등)도 맞춘다

apps/web/server/metrics/traffic-report.ts
  export const TRAFFIC_REPORT_ACCOUNT_ENV = 'CLOUDFLARE_ACCOUNT_ID'
  export const TRAFFIC_REPORT_TOKEN_ENV = 'CLOUDFLARE_API_TOKEN'
  export const TRAFFIC_REPORT_SQL_URL_ENV = 'TRAFFIC_REPORT_SQL_URL'   // 시험용 덮어쓰기
  export const LANDING_QUERY_ROW_LIMIT = 10000
  export const POST_WINDOW_MS = 604800000   // 7일
  export const PUBLISHER_HOSTS: Readonly<{ disquiet: readonly ['disquiet.io', 'www.disquiet.io']; geeknews: readonly ['news.hada.io']; x: readonly ['x.com', 'twitter.com', 't.co'] }>
  export type Publisher = keyof typeof PUBLISHER_HOSTS
  export interface LandingRow { at: Date; srcClass: string; utmSource: string; utmMedium: string; utmCampaign: string; refHost: string; weight: number }
  export interface TrafficArgs { from: string; to: string; posts: ReadonlyArray<{ publisher: Publisher; at: Date }> }   // from·to 는 YYYY-MM-DD(KST)
  export class TrafficArgsError extends Error {}
  export function parseTrafficArgs(argv: readonly string[]): TrafficArgs   // 틀리면 TrafficArgsError
  export function sqlUrlFor(env: Readonly<Record<string, string | undefined>>): string | null   // 덮어쓰기 > 계정으로 만든 주소. 계정이 없으면 null
  export function landingQuery(from: Date, to: Date): string   // 2.5 SQL. 끝은 FORMAT JSON
  export function parseLandingRows(body: unknown): LandingRow[]   // { data: [{ ts, src_class, utm_source, utm_medium, utm_campaign, ref_host, sample_interval }] }. ts 는 유닉스 초(숫자나 숫자 문자열). 꼴이 틀리면 throw
  export interface SrcCounts { bySrc: Record<SrcClass, number>; total: number; identified: number; unknownPercent: number | null }
  export interface WeekRow extends SrcCounts { start: string; end: string }   // KST 날짜, end 는 그 주 마지막 날
  export interface BreakdownRow { srcClass: 'share' | 'post'; utmSource: string; utmCampaign: string; count: number }
  export interface PostRow { publisher: Publisher; at: Date; postLandings: number; referralLandings: number }
  export interface TrafficReport { from: string; to: string; weeks: WeekRow[]; total: SrcCounts; breakdown: BreakdownRow[]; posts: PostRow[] }
  export function buildTrafficReport(rows: readonly LandingRow[], args: TrafficArgs): TrafficReport   // 2.5 셈. 가중치 합
  export function formatTrafficReport(report: TrafficReport, ranAt: Date): string[]   // 끝 JSON {"record":"traffic_report",…}
  export function runTrafficReport(options: { argv: readonly string[]; env: Readonly<Record<string, string | undefined>>; fetch: typeof fetch; log(line: string): void; now: Date }): Promise<{ exitCode: 0 | 1 | 2; requests: number }>   // 자격이 없으면 fetch 0 번, 2
apps/web/scripts/ops/traffic-report.ts
  CLI 인자: --from <YYYY-MM-DD> --to <YYYY-MM-DD> [--post <disquiet|geeknews|x>=<ISO 8601 + 오프셋>]...   // runTrafficReport(process.argv, process.env, 전역 fetch, console.log, new Date())

scripts/smoke-lib.mjs   // 기존 연기 테스트 순수 도우미에 더한다
  export const LANDING_SKIP_HEADER = 'x-crossfate-smoke'
  export function landingSkipHeaders(): Record<string, string>   // { 'x-crossfate-smoke': '1' }
  export function smokeContextOptions(extra?: Record<string, string>): { extraHTTPHeaders: Record<string, string> }
  export function newSmokeContext(browser: { newContext(options: object): Promise<unknown> }, extra?: Record<string, string>): Promise<unknown>   // browser.newContext(smokeContextOptions(extra))
scripts/smoke-lib.d.mts   // 위 export 의 타입 선언
scripts/smoke.mjs   // 문맥은 newSmokeContext 로만, Node fetch 는 fetchGlobal 이 landingSkipHeaders 를 더함. 인자·단계·출력 그대로

apps/web/test-support/landing.ts   // 시험 도움 모듈. 운영 번들에 들지 않는다
  export function capturingLandingDataset(): LandingSink & { points(): Array<{ blobs: string[]; indexes: string[]; doubles: number[] }> }
  export function throwingLandingDataset(): LandingSink   // writeDataPoint 가 늘 throw
  export function landingRequest(options: { url: string; method?: string; headers?: Readonly<Record<string, string>>; cf?: Readonly<Record<string, unknown>> }): Request   // cf 칸을 붙인 Request
  export function htmlResponse(options?: { status?: number; body?: string; contentType?: string }): Response
apps/web/test-support/share-capture.ts
  export function captureOutgoingShares(win: Window): { sent(): Array<{ method: ShareMethod; urls: string[] }>; restore(): void }
    // navigator.share·navigator.clipboard.writeText·window.Kakao.Share.sendDefault 를 대역으로 바꿔 나간 링크를 모은다. Kakao 대역이 있어야 카카오 버튼이 그려진다. kakao 는 카드·버튼의 모든 링크를 urls 에 담는다
```

### 2.1 값이 정해진 상수(스텁이어도 이 값을 둔다)

ADR-0034 2.2·2.5 원문에서 옮긴다.

- `SHARE_UTM_MEDIUM` = `'share'`, `SHARE_UTM_KEYS` = `['utm_source', 'utm_medium', 'utm_campaign']`
- `LANDING_BLOB_FIELDS`, `SRC_CLASSES`, `PATH_GROUPS`, `UTM_MAX_LENGTH` = 64, `GOOGLE_SEARCH_HOST_PATTERN` = `/^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/`
- `NAVER_SEARCH_HOSTS` = `search.naver.com`·`m.search.naver.com`
- `SEARCH_OTHER_HOSTS` = `bing.com`·`www.bing.com`·`search.daum.net`·`m.search.daum.net`·`duckduckgo.com`·`search.yahoo.com`·`search.yahoo.co.jp`·`yandex.com`·`yandex.ru`·`www.baidu.com`·`m.baidu.com`·`www.ecosia.org`·`search.brave.com`·`search.zum.com`·`m.search.zum.com`
- `AI_HOSTS` = `chatgpt.com`·`chat.openai.com`·`gemini.google.com`·`bard.google.com`·`perplexity.ai`·`www.perplexity.ai`·`copilot.microsoft.com`·`claude.ai`·`chat.deepseek.com`·`grok.com`·`wrtn.ai`
- `LANDING_SKIP_HEADERS` = `['x-crossfate-smoke', 'x-crossfate-smoke-run']`
- `LANDING_CRAWLER_UA_PATTERN`(대소문자 무시): Googlebot·Yeti·bingbot·Daumoa·DuckDuckBot·Applebot·Baiduspider·YandexBot·facebookexternalhit·Twitterbot·Slackbot·Discordbot·kakaotalk-scrap·GPTBot·OAI-SearchBot·ClaudeBot·PerplexityBot·HeadlessChrome·`bot`·`crawl`·`spider`
- `LANDING_DATASET_BINDING` = `'LANDING'`, `LANDING_DATASET_NAME` = `'crossfate_landing'`, `LANDING_MODE_ENV` = `'LANDING_MODE'`
- `TRAFFIC_REPORT_ACCOUNT_ENV`·`TRAFFIC_REPORT_TOKEN_ENV`·`TRAFFIC_REPORT_SQL_URL_ENV`·`LANDING_QUERY_ROW_LIMIT` = 10000·`POST_WINDOW_MS` = 604800000·`PUBLISHER_HOSTS`(위 시그니처 그대로)
- `LANDING_SKIP_HEADER` = `'x-crossfate-smoke'`

### 2.2 스텁 몸체(인수 테스트가 assertion 으로 실패하는 자리)

- `shareCampaignOf` → `null`, `tagShareUrl`·`stripShareTag` → `''`(입력 그대로가 아니다. 그대로 돌려주면 TASK-0d 가 고치는 TC-epic-20261104-029 가 red-first 를 못 탄다), `sanitizeUtm`·`refHostOf` → `''`, `isInternalHost` → `false`, `classifySource` → `'unknown'`, `pathGroupOf` → `{ pathGroup: 'other', locale: '' }`, `landingPointFor` → 일곱 칸 모두 `''`, `toDataPoint` → `{ blobs: [], indexes: [], doubles: [] }`.
- `isVerifiedBot` → `false`, `landingDecision` → `{ record: true }`.
- `landingModeOf` → `'off'`, `recordLanding` → 아무것도 하지 않음, `withLanding(inner)` → `inner` 를 그대로 부르는 처리기(응답은 같은 객체).
- `parseTrafficArgs` → `{ from: '', to: '', posts: [] }`, `sqlUrlFor` → `null`, `landingQuery` → `''`, `parseLandingRows` → `[]`, `buildTrafficReport` → 빈 주·0 합계, `formatTrafficReport` → `[]`, `runTrafficReport` → `{ exitCode: 0, requests: 0 }`. `TrafficArgsError` 는 클래스로 둔다. CLI 진입점은 기존 ops 꼴(`runAsEntry`)로 종료 코드 1 스텁.
- `landingSkipHeaders` → `{}`, `smokeContextOptions` → `{ extraHTTPHeaders: {} }`, `newSmokeContext` → `Promise.resolve(undefined)`(브라우저를 부르지 않는다).

## 3. ADR-0034 7절 CI 체크(요지)

- 새 CI 체크·job 이 없다. `.github/workflows/ci.yml` 의 CIC-0001(필수)과 CIC-0002(acceptance, 비필수)를 쓴다.
- CIC-0001 명령(이 순서): `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`. Source `ultra.config.json` `gates` 다섯 줄과 같다. 둘째 줄이 인수 테스트를 뺀 꼴이다.
- CIC-0002 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 업로드 단계. 리포트 단계가 main 에 없으면 TASK-0a 가 같은 글자로 더한다(S4a 가 본 결과는 4절).
- 지킬 전제: 시험은 네트워크·Cloudflare 계정·운영 데이터셋을 쓰지 않는다. `CLOUDFLARE_ACCOUNT_ID`·`CLOUDFLARE_API_TOKEN`·`LANDING_MODE`·`GA4_MEASUREMENT_ID`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다.

## 4. ADR N절이 TASK-0a 에 맡긴 확인 항목과 S4a 가 Source(epic root, HEAD `4ef657cb`)에서 본 값

TASK-0a 는 원격 epic root 에서 다시 확인해 PR 본문 대응표와 `impl/TASK-0a.md` 에 정한 값·근거 파일과 행을 적는다.

| 확인 항목 | S4a 가 본 값 |
|---|---|
| `worker.ts` 경로와 OpenNext 처리기 부르는 꼴 | `apps/web/worker.ts` 15행 `import { default as handler } from "./.open-next/worker.js"`, 30행 `await handler.fetch(decision.request, env, ctx)`. 앞에 `decideEntryWithRelay`(막는 나라면 `decision.kind === "respond"` 로 Next 를 거치지 않는다), 뒤에 `noindexOffProduction(request.url, response)`(32행) |
| 운영 호스트 판정 함수 | `apps/web/lib/hostPolicy.ts` 의 비공개 `PRODUCTION_HOSTS`(`crossfate.app`·`www.crossfate.app`)와 `noindexOffProduction`. 판정만 하는 export 가 없다. TASK-2 가 판정 함수(예: `isProductionHost`)를 export 로 더한다 |
| 한국어 rewrite 가 `worker.ts` 에 있는지 | `worker.ts` 에는 없다. `decideEntryWithRelay` 가 `decision.request` 를 바꿀 수 있다(`apps/web/lib/geo/entry-gate`). TASK-0a 가 바뀌는 경우를 적는다 |
| `wrangler.jsonc` 경로와 환경 타입 파일 | `apps/web/wrangler.jsonc`. `env.dev` 묶음이 따로 있다(바인딩은 상속되지 않는다). `cloudflare-env.d.ts` 는 보이지 않는다. Worker env 타입은 `EntryGateEnv`(`lib/geo/entry-gate`) |
| 운영 요청 `cf` 칸에 `botManagement`·`verifiedBotCategory` 가 있는지 | Source 로 알 수 없다(요금제). TASK-0a 는 「알 수 없음, User-Agent 목록이 늘 돈다」 로 적고 배포 체크리스트(TASK-2)에 운영 요청 하나의 `cf` 칸 이름을 적는 항목을 둔다 |
| 공유 부품 경로 | `ShareBar`·`MatchShareBox`·`matchShareUrl` 모두 `apps/web/components/ShareBar.tsx`(6절의 `components/share/ShareBar.tsx` 가 아니다). `InviteLink` 는 `apps/web/components/InviteLink.tsx`(6절의 `components/invite/` 가 아니다), 감싸는 `SendLinkBox` 는 `apps/web/components/invite/SendLinkBox.tsx`. `LinkActions` 는 `apps/web/components/fortune-calendar/LinkActions.tsx`. 파일을 옮기지 않는다 |
| 그룹 초대 상자 두 자리 | 그룹 화면: `GroupInviteLink`(`components/fortune-calendar/GroupInviteLink.tsx`, 07 Key)가 `LinkActions` 를 쓴다(`GroupPeerList` 32행, `app/[locale]/group/[id]/page.tsx` 133행). 결과 화면 그룹 자리: `GroupArea.tsx` 113~121행이 `GroupInviteLink` 없이 같은 상자를 직접 그리고 `LinkActions` 를 쓴다(05 Key). `invite_box` Key 는 두 상자 모두에 단다 |
| 지금 공유 실패 처리 | 세 부품 모두 `navigator.share` 가 없으면 `copy()` 로 대신하고, `navigator.share` 가 던지면(취소 포함) 아무것도 하지 않는다. 다른 실패에서 복사로 넘어가는 길은 없다 |
| 결과 공유 상자의 카카오 버튼 | 없다. `ShareBar`(결과)는 「공유」·「링크 복사」 두 버튼뿐이다 |
| 카카오 호출 인자 꼴 | `MatchShareBox` 가 `window.Kakao.Share.sendScrap({ requestUrl: fullUrl })` 를 부른다(`sendDefault` 가 아니다). 표지는 `requestUrl` 에 붙는다. `captureOutgoingShares` 는 `sendScrap`·`sendDefault` 둘 다 대역으로 바꾼다 |
| 보이는 주소 요소 | 궁합: `MatchShareBox` 의 `<a href={url}>{fullUrl}</a>`(Key 없음 → `02.share_url` 을 단다). 초대: `SendLinkBox` 의 `<p className={LINK_LINE_CLASS}>{url}</p>`(Key 없음 → `02.invite_url`) |
| 지원 언어 상수 이름 | `packages/narrate/src/locale.ts` 8행 `LOCALES` |
| 공유 링크를 글자로 견주는 앞 에픽 시험 | 인수: `test/acceptance/epic-20261104/task5-match-share.test.tsx` TC-epic-20261104-029(140행 `expectPlainMatchUrl` 이 복사 주소의 `?`·`utm_` 를 막는다. 146행 카카오는 `toContain(url)` 이라 표지가 붙어도 통과). `task6-events.test.tsx` TC-epic-20261104-045 는 `toContain('/match/<id>')` 라 그대로 통과. 비인수 단위: `apps/web/components/__tests__/match-share-box.test.tsx` 63·78행(복사·`sendScrap` 인자를 글자로 견준다) |
| UX Key 를 다는 데 걸리는 앞 시험 | 비인수 단위: `components/fortune-calendar/__tests__/group-ux-keys.test.tsx` 70~79행(`expectKeysInTables` 가 fortune_calendar 밖 Key 를 막는다), `group-display-pieces.test.tsx` 54·63행(07 Key 목록을 통째로 견준다). 인수: Key 목록을 모으는 도우미가 여럿 있다(`integration_test/acceptance/fortune-calendar/support/render.ts`·`b07-page.ts`·`b15-dom.ts`, `test/acceptance/open-to-unlock/support/current-version.ts` 등). 어느 TC 가 새 Key 로 red 가 되는지는 TASK-0a 가 돌려서 적는다 |
| ADR-0031 구현이 main 에 들어왔는지 | 들어왔다(PR #573). `scripts/smoke-lib.mjs` 에 `smokeMarkerHeaders`·`smokeBrowserContextOptions`(317행)·`stripSmokeHeadersForOrigin`, `scripts/smoke.mjs` 69~79행 `newMarkedContext` 가 `browser.newContext({ ...options, ...smokeBrowserContextOptions(...) })` 한 곳에서 문맥을 만들고 `context.route` 로 다른 origin 요청에서 표지 헤더를 뺀다. `fetchGlobal`(51행)이 `smokeMarkerHeaders` 를 싣는다 |
| `smoke.mjs` 의 문맥 만들기 자리 | 69행 `newMarkedContext` 하나(108·400·750·969행 근처가 그 문맥의 `newPage`). `options` 로 `locale: 'ko-KR'` 을 넘기는 곳이 있다(108행). 6절 `newSmokeContext(browser, extra)` 는 헤더만 받으므로 TASK-2 가 `locale` 을 어떻게 옮길지 정한다(TASK-2 N절) |
| 기존 연기 테스트 시험 | 비인수: `scripts/smoke-lib.test.mjs` 323·324행(`smokeBrowserContextOptions` 를 통째로 견준다), `scripts/smoke-marker-wiring.test.mjs` 38~42행(`browser.newContext(` 가 정확히 1곳). 인수: `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` 44·46행 TC-scripts-smoke-mjs-db-003 |
| `cf:preview` 에서 `--var` 가 먹는지 | `apps/web/package.json` 11행 `cf:preview` 는 `opennextjs-cloudflare preview --local-upstream localhost:8787`. `--var` 전달 여부는 TASK-0a 가 문서·도움말로 확인해 적는다 |
| 운영 스크립트 실행 길 | `apps/web/scripts/ops/*.ts` 가 `ops-cli.ts` 의 `runAsEntry(import.meta.url, main)` 꼴이다(예: `smoke-marker-check.ts`). 실행 명령은 TASK-0a 가 기존 문서에서 찾아 적는다 |
| Analytics Engine 보관 기간·SQL API 응답 꼴 | Source 로 알 수 없다. TASK-0a 가 Cloudflare 문서로 확인해 적는다(네트워크가 없으면 「미확인」 으로 두고 배포 체크리스트 항목으로 넘긴다) |
| main 의 CIC-0002 리포트 단계 | 있다(scripts-smoke-mjs-db INDEX N절이 `ci.yml` 에 리포트 업로드 단계가 있다고 적었다). TASK-0a 가 `ci.yml` 에서 다시 확인한다. 이 에픽은 workflow 를 바꾸지 않는다 |
| 배포 체크리스트 경로 | `.planning/epics/epic-20261115-2/deploy-checklist.md`(ADR 2.6 가정 그대로). TASK-2 가 만든다 |
| epic root 가 갈라진 main 커밋 | TASK-0d 의 골든이 이 커밋에서 뽑는다. TASK-0a 가 `git log --first-parent origin/epic/epic-20261115-2` 로 찾은 sha 를 대응표에 적는다(S4a 작업 트리 HEAD 는 `4ef657cb`) |
