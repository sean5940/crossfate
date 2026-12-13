# context TASK-0a — ADR-0064 사본과 S4a 가 본 Source 사실

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 설계 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0064-indexability-check-and-search-tools.md | fa938dc021045a5bbcf09ed31f6b91c5fae1a7df |
| decisions/uxdr/0059-home-unchanged-indexing.md | 818212bded11bae503ba5d1508dc19744ab0e4dc |
| epics/ko-omikuji-2026-11-i2-redo/test-plan.md | d350ddf219ba8ebc2c597cddec4ca11dcf3ee126 |

2026-12-13 S4a 재계획 때 S3 다시 생산본의 blob 으로 바꿨다. 아래 원문 절은 옛 blob(ADR 7d6d002, UXDR 6e57151, 테스트 계획 cd24080)과 글자가 같다. 다시 생산에서 바뀐 곳은 ADR N절·7절 「로컬 게이트와 차이」 출처 문장과 테스트 계획 N절뿐이다.

## 2. ADR-0064 결정 한 줄과 2.1(원문)

> **결정**: 색인 조건은 응답 HTML·헤더·사이트맵·robots.txt 를 읽는 순수 판정 함수(`server/seo/indexability.ts`)로 시험하고 운영 확인 CLI 하나가 같은 함수로 운영 주소를 돈다. 첫 화면이 링크하는 등록표 밖 같은 사이트 경로에는 공통 `NOINDEX_ROBOTS` 메타데이터를 단다. 운영 빌드(`release:build`)는 두 소유 확인 값이 없으면 실패한다. 앞단 403 은 Cloudflare 설정에서 고치고 그 값과 두 검색 도구의 사이트맵 상태와 판정 기간 시작일을 ADR-0011 운영 기록에 남긴다.

> 2.1 공개 여부의 기준
>
> - 공개 페이지는 ADR-0009 등록표(`listPublicPages`)에 있는 것뿐이다. 이 에픽은 등록표에 항목을 더하지 않는다. PRD 5절은 제목·설명·주소 구조를 바꾸지 않는다.
> - 첫 화면(`/`)의 같은 사이트 `<a href>` 경로마다(쿼리와 `#` 뒤를 뗀 것) 아래 중 정확히 하나가 참이어야 한다.
>   - 사이트맵에 있다. 등록표의 한국어 경로다.
>   - 응답에 noindex 가 있다. 그 밖의 경로다.
> - noindex 는 그 경로 페이지(또는 그 경로를 담는 layout)의 `metadata.robots` 에 `NOINDEX_ROBOTS`(`{ index: false, follow: true }`)로 단다. `follow: true` 는 그 페이지의 링크를 로봇이 계속 따라가게 하려는 것이다.
> - 응답 헤더로 달지 않는다. 운영 밖 호스트의 `X-Robots-Tag`(worker.ts)와 섞이면 시험이 운영 호스트 흉내에 기대게 된다.
> - 지금 첫 화면이 링크하는 경로와 그 noindex 여부를 이 세션은 Source 에서 보지 못했다. 예상되는 등록표 밖 경로는 생년월일 입력(개인 운세 기능 줄의 대상), 그룹 운세, 궁합 시작, 결제(상세 풀이)다. 정확한 목록은 TASK-0a 가 `extractSameSiteLinks` 로 뽑아 N절 확인 항목 1에 적는다. 목록에 이미 noindex 인 경로가 있으면 고치지 않는다. 사이트맵에 있으면서 noindex 인 경로가 있으면 등록표 쪽이 맞는지 보고 noindex 를 뗀다. 등록표가 그 경로를 공개라 정했기 때문이다.
> - `/omikuji`(뽑기 입구 링크)는 지금 사이트맵에 있다(venture-brief A-01). 등록표 항목이면 그대로 둔다. 등록표 밖인데 사이트맵에 있으면 사이트맵을 내는 쪽이 등록표 말고 하나 더 있다는 뜻이다. TASK-0a 가 그 출처를 확인 항목 2에 적는다.
> - 첫 화면 링크·문구·배치는 바꾸지 않는다(UXDR-0059).

> 2.3 의 앱 쪽 갈래(원문 발췌): 앱이면 robots·sitemap 라우트는 쿠키·user-agent 를 읽지 않으므로 앱 코드를 고친다(TASK 로 연다).

## 3. ADR-0064 6절 공개 API 시그니처(원문)

> 경로 머리 `apps/web/` 와 그 아래 디렉터리 이름은 ADR-0009 6절과 같은 가정이다. `PublicPage`·`listPublicPages`·`isPrivatePath`·`privateDisallowPaths`·`buildSitemap`·`buildRobots` 는 ADR-0009 6절, `siteVerificationMetadata`·`SITE_VERIFICATION_ENV` 도 ADR-0009 6절의 것이다. `ReleaseBuildEnvError`·`REQUIRED_BUILD_ENV` 는 ADR-0055 6절·ADR-0043 2.9 의 것이다.

```text
apps/web/server/seo/indexability.ts   // 새 파일. 순수 함수. import 'server-only' 없음
  import type { Metadata, MetadataRoute } from 'next'
  export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']>   // { index: false, follow: true }
  export interface ResponseView { status: number; headers: Readonly<Record<string, string>>; html: string }   // 헤더 이름은 소문자
  export function hasNoindex(view: ResponseView): boolean
    // x-robots-tag 헤더나 <meta name="robots"|"googlebot"> content 에 'noindex' 가 있으면 참(대소문자 무시)
  export function canonicalOf(html: string): string | null   // 첫 <link rel="canonical"> 의 href. 없으면 null
  export function sitemapLocs(xml: string): readonly string[]   // <loc> 값, 문서 순서. <urlset 이 없으면 빈 배열
  export function sitemapXmlFromEntries(entries: MetadataRoute.Sitemap): string   // Next 가 내는 것과 같은 꼴의 XML. 시험에서 buildSitemap() 결과를 sitemapLocs 로 다시 읽으려고 둔다
  export function robotsTxtFromRules(rules: MetadataRoute.Robots): string   // Next 가 내는 robots.txt 글과 같은 줄 꼴
  export interface RobotsView { sitemapLines: readonly string[]; disallowForStar: readonly string[] }
  export function parseRobotsTxt(text: string): RobotsView   // 'Sitemap:' 줄 값 전부, 'User-agent: *' 묶음의 Disallow 값 전부
  export function extractSameSiteLinks(html: string, origin: string): readonly string[]
    // <a href> 가운데 origin 과 같거나 '/' 로 시작하는 것. 쿼리·'#' 뒤를 떼고 중복을 뺀 경로('/' 로 시작), 문서 순서
  export type LinkIndexState = 'in_sitemap' | 'noindex' | 'both' | 'neither'
  export function classifyLink(path: string, sitemapUrls: ReadonlySet<string>, origin: string, noindex: boolean): LinkIndexState
    // sitemapUrls 는 절대 주소 집합. origin + path 가 들었는지와 noindex 로 정한다. 'in_sitemap'·'noindex' 만 통과
  export interface UrlIndexProblem { url: string; reason: 'status' | 'noindex' | 'canonical' | 'private_in_sitemap' | 'link_both' | 'link_neither' | 'robots_sitemap_line' | 'robots_disallow' | 'verification' }
  export function checkSitemapUrl(url: string, view: ResponseView): readonly UrlIndexProblem[]
    // AC-001 한 주소: status 200, hasNoindex 거짓, canonicalOf === url
  export function checkRobots(view: RobotsView, sitemapUrl: string, expectedDisallow: readonly string[], locs: readonly string[]): readonly UrlIndexProblem[]
    // AC-003: sitemapUrl 줄이 정확히 1개, expectedDisallow(privateDisallowPaths()) 가 모두 Disallow 에 있음, locs 가운데 isPrivatePath 인 것 0
  export function checkHomeVerification(html: string): readonly UrlIndexProblem[]
    // AC-005: <head> 안 name="google-site-verification"·"naver-site-verification" <meta> 가 각각 정확히 1개, content 가 비지 않음

apps/web/server/seo/verification.ts   // ADR-0009 것에 더한다
  export function siteVerificationValues(env?: Readonly<Record<string, string | undefined>>): { google: string | null; naver: string | null }   // 앞뒤 공백을 뗀 값, 비면 null

apps/web/scripts/release/site-verification-check.ts   // 새 파일. 순수(파일 읽기는 인자로 받은 경로만)
  export function assertReleaseSiteVerification(env: Readonly<Record<string, string | undefined>>): void
    // siteVerificationValues(env) 의 둘 가운데 null 이 있으면 throw ReleaseBuildEnvError(variable: 'GOOGLE_SITE_VERIFICATION'|'NAVER_SITE_VERIFICATION', reason: 'missing'). message 에 값이 없다
  export function homeHtmlHasVerification(outputDir: string): Promise<boolean | null>
    // outputDir 아래 미리 그린 첫 화면 HTML 이 있으면 checkHomeVerification 결과가 빈 배열인지, 없으면 null(건너뜀)
  // release:build 가 빌드 직전 assertReleaseSiteVerification, 빌드 뒤 homeHtmlHasVerification 이 false 면 throw(reason 'not_in_bundle'). ReleaseBuildEnvError 의 variable·reason 타입에 두 이름과 값을 더한다
  // REQUIRED_BUILD_ENV 에 'GOOGLE_SITE_VERIFICATION'·'NAVER_SITE_VERIFICATION' 을 더한다

<첫 화면이 링크하는 등록표 밖 같은 사이트 경로의 page.tsx 또는 layout.tsx>   // 목록은 TASK-0a 확인 항목 1
  export const metadata: Metadata = { ..., robots: NOINDEX_ROBOTS }   // generateMetadata 를 쓰는 페이지는 반환 값에 robots: NOINDEX_ROBOTS
  // 보이는 것·주소·링크는 바꾸지 않는다(UXDR-0059)

apps/web/scripts/ops/seo-index-check.ts   // 새 운영자 CLI. AC-001~005 운영 주소 부분
  사용: pnpm --filter @crossfate/web exec tsx scripts/ops/seo-index-check.ts --origin https://crossfate.app [--checked-on YYYY-MM-DD]
  하는 일:
    1. /robots.txt 와 /sitemap.xml 을 user-agent 'curl/8.7.1'·'Python-urllib/3.12' 로 쿠키 없이 각각 요청한다(상태와 <urlset 포함 여부)
    2. sitemapLocs 의 주소마다 checkSitemapUrl
    3. parseRobotsTxt 로 checkRobots(expectedDisallow 는 운영 robots 의 locale 로 privateDisallowPaths 를 다시 만든 것)
    4. 첫 화면 extractSameSiteLinks 의 경로마다 classifyLink(noindex 는 그 경로를 요청해 hasNoindex)
    5. 첫 화면 checkHomeVerification
  내는 것: ops-log.md 「색인 조건 확인」 표 줄 꼴(check | url | status | result | checked_on). 문제가 하나라도 있으면 종료 1. 요청 실패는 status 빈칸·종료 2
  export function runIndexCheck(origin: string, fetcher: (url: string, userAgent?: string) => Promise<ResponseView>, checkedOn: string): Promise<{ rows: readonly string[]; problems: readonly UrlIndexProblem[] }>   // 시험은 가짜 fetcher 를 넘긴다

apps/web/scripts/ops/seo-records-check.ts   // ADR-0011 것을 고친다
  「검색 도구」 표의 덧붙인 열 sitemap_read_count·checked_on·epic 과 「색인 조건 확인」 표의 꼴을 본다. 열이 없는 옛 줄은 통과

// 필수 게이트 시험(비인수, CIC-0001 의 pnpm test 안). 이름이 곧 시험 이름이다
//   it: 'indexability helpers parse robots, sitemap, canonical and noindex'
//   it: 'release build requires site verification values'
//   it: 'seo index check reports problems with a fake fetcher'
```

## 4. 확인 항목

1~5 는 ADR-0064 N절 「TASK-0a 확인 항목」 원문이다. 6 은 ADR-0064 2.3 의 「앱이면」 갈래를 가르려고 S4a 가 더했다.

> 1. 한국어 첫 화면 렌더 HTML 에서 `extractSameSiteLinks` 로 뽑은 경로 전부. 경로마다 등록표에 있는지, 응답에 noindex 가 있는지 표로 적는다. 등록표 밖인데 noindex 가 없는 경로가 이 증분에서 `NOINDEX_ROBOTS` 를 달 대상이다.
> 2. 운영 사이트맵에 `/omikuji` 가 있는데 등록표 항목인지. 아니면 사이트맵 출처가 `buildSitemap` 말고 또 있는지.
> 3. 개인 결과(`/result/…`)·궁합(`/match/…`)·초대(`/invite/…`) 페이지가 지금 다는 robots metadata 값.
> 4. `REQUIRED_BUILD_ENV` 와 `ReleaseBuildEnvError` 의 지금 꼴(ADR-0055 이후). 두 소유 확인 이름을 더할 자리.
> 5. 첫 화면이 빌드 때 HTML 로 미리 그려지는지(`homeHtmlHasVerification` 이 null 을 낼지).

6. `app/robots.ts`·`app/sitemap.ts` 와 그 아래 `buildRobots`·`buildSitemap` 이 쿠키·user-agent·요청 헤더를 읽는지, `worker.ts`·`proxy`·미들웨어가 두 경로를 막거나 바꾸는지.

## 5. 기본 갈래(멈추지 않고 「판정 요약」 에 적는다)

- 확인 1 에서 등록표 밖인데 이미 noindex 인 경로(예: `follow: false` 꼴)는 고칠 대상에 넣지 않는다(ADR-0064 2.1 「목록에 이미 noindex 인 경로가 있으면 고치지 않는다」). 표에 「이미 noindex(값)」 로 적는다.
- 확인 1 에서 사이트맵에 있으면서 noindex 인 경로가 나오면 「noindex 를 뗄 대상」 으로 적는다(ADR-0064 2.1).
- 확인 1 의 경로가 동적 세그먼트 페이지 하나로 모이면(예: `/birth?start=group` 과 `/birth`) 그 페이지 파일 하나를 대상으로 적는다. 쿼리를 뗀 경로로 견주기 때문이다(ADR-0064 2.1).
- 확인 2 에서 `/omikuji` 가 등록표 밖인데 사이트맵에 있으면 그 출처 파일·함수를 적고 TASK-1 이 손댈 곳으로 넘긴다. TASK-0a 는 고치지 않는다(ADR-0064 2.1·3절 Risks 셋째 줄).
- 확인 5 에서 첫 화면이 요청 때 그려지면 「`homeHtmlHasVerification` 은 null」 로 적는다(ADR-0064 2.4).
- 확인 6 에서 두 라우트나 worker 가 쿠키·user-agent 를 읽으면 그 파일·줄을 적고 TASK-1 이 고칠 곳으로 넘긴다. 읽지 않으면 「앱 원인 아님, 앞단 설정은 운영자 몫」 으로 적는다(ADR-0064 2.3).

## 6. 이 task 가 두는 심볼과 상태

| 심볼 | 상태 | 스텁 값 |
|---|---|---|
| `NOINDEX_ROBOTS` | 실제 | `{ index: false, follow: true }` |
| `ResponseView`·`RobotsView`·`LinkIndexState`·`UrlIndexProblem` | 실제(타입) | - |
| `hasNoindex` | 스텁 | `false` |
| `canonicalOf` | 스텁 | `null` |
| `sitemapLocs` | 스텁 | `[]` |
| `sitemapXmlFromEntries` | 스텁 | `''` |
| `robotsTxtFromRules` | 스텁 | `''` |
| `parseRobotsTxt` | 스텁 | `{ sitemapLines: [], disallowForStar: [] }` |
| `extractSameSiteLinks` | 스텁 | `[]` |
| `classifyLink` | 스텁 | `'neither'` |
| `checkSitemapUrl` | 스텁 | `[]` |
| `checkRobots` | 스텁 | `[]` |
| `checkHomeVerification` | 스텁 | `[{ url: '', reason: 'verification' }]`(task N절) |
| `siteVerificationValues` | 스텁 | `{ google: null, naver: null }` |
| `assertReleaseSiteVerification` | 스텁 | 던지지 않는다 |
| `homeHtmlHasVerification` | 스텁 | `null` |
| `runIndexCheck` | 스텁 | fetcher 를 부르지 않고 `{ rows: [], problems: [] }` |

`seo-index-check.ts` 의 명령줄 입구(인자 읽기·종료 코드)는 TASK-1 이 둔다. 이 task 는 `runIndexCheck` export 만 둔다.

## 7. S4a 가 본 Source 사실(2026-12-13, epic root)

- 이미 있는 심볼: `listPublicPages`·`isPrivatePath`(`apps/web/server/seo/public-pages.ts`), `privateDisallowPaths`·`buildRobots`(`robots-rules.ts`), `buildSitemap`(`sitemap-entries.ts`), `alternatesMetadata`(`alternates.ts`), `SITE_VERIFICATION_ENV`·`siteVerificationMetadata`(`verification.ts`).
- `REQUIRED_BUILD_ENV` 는 `apps/web/scripts/release/run.ts:29` 에 `["NEXT_PUBLIC_SITE_URL", "GA4_MEASUREMENT_ID"]` 로 있다.
- `ReleaseBuildEnvError` 는 `apps/web/scripts/release/measurement-id-check.ts:23` 에 있고 `variable` 이 `"GA4_MEASUREMENT_ID"` 로 고정이다. reason 은 `missing|malformed|not_in_bundle` 이다.
- `release:build` 는 `node scripts/release/build.mjs` 다. 순서는 측정 ID 검사 → 설치 → `cf:build` → 산출물 측정 ID 검사이고 검사는 strip-types 자식 프로세스(`measurement-id-check-cli.ts`)로 부른다.
- 운영 CLI 는 `tsx` 없이 `node apps/web/scripts/ops/<이름>.ts` 로 돈다(`seo-records-check.ts` 머리 주석 「tsx 없음」). ADR 6절 「사용」 줄의 `tsx` 꼴은 이 저장소에 없다.
- 지금 robots metadata 를 다는 페이지: `deleted`·`group/[id]`·`group/[id]/join`·`group/[id]/checkout`·`invite/[id]`·`match/[id]`·`match/[id]/checkout`·`result/[id]`·`result/[id]/checkout`·`legal/[slug]/editions/[date]` 는 `{ index: false, follow: false }`, `omikuji/result/[day]/[n]` 은 `OMIKUJI_RESULT_ROBOTS`, `omikuji/s/[shareId]` 는 못 찾았을 때만 `{ index: false }`. `apps/web/app/[locale]/birth/page.tsx` 에는 robots 가 없다.
