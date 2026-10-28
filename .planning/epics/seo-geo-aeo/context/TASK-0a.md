---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
related:
  - .planning/epics/seo-geo-aeo/tasks/TASK-0a.md
  - .planning/epics/seo-geo-aeo/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# seo-geo-aeo 설계 사본 — 스텁 대상 시그니처와 Source 대응

S4b 워커는 Product 를 읽지 못한다. 이 파일은 S3 승인본 ADR 넷의 6절 시그니처 원문과, S4a 세션이 Source 에서 확인한 대응을 옮긴다. 원문과 다르면 원문이 이긴다.

## 1. 입력 sha256

| 문서 | sha256 |
|---|---|
| Product `decisions/adr/0009-public-page-registry-and-indexing.md` | `47bec49c7d7e6cc775a8a97e3ab1e892dbb2f473d1b7477a5ebdb6d59cf7ee4d` |
| Product `decisions/adr/0010-guide-articles-source-and-routing.md` | `738adb2f3779e5baa84f5eea07c457d3a56efcac43608fd83ddb1fc588b74237` |
| Product `decisions/adr/0011-deployment-and-operator-records.md` | `d4df37a335f656215465ca50e55b35031834a34783f4272032b318e81bb2408e` |
| Product `decisions/adr/0021-english-locale-and-paid-block.md` | `4feb4265677489c7eb51de20d1475a0c22dc05032c813e0077c2aa4d5d3f9e51` |
| Product `epics/seo-geo-aeo/test-plan.md` | `0221a91bc4c4e54308253910e8fcce120deeed3dabb67bf0c7d36fce843788ed` |

테스트 계획은 ADR-0021 을 옛 임시 번호 `ADR-9001` 로도 부른다. 같은 문서다.

## 2. 6절 시그니처 원문

### 2.1 ADR-0021(켜진 언어·공개 경로·유료 결제 막기)

```text
apps/web/i18n/config.ts   // 기존 파일. 지원 언어 목록과 기본 언어는 그대로 두고 아래를 더한다. 기존 켜진 언어 상수는 걷고 enabledLocales() 로 바꾼다
  export type SupportedLocale = <기존 지원 언어 9개의 유니언>   // 기존 타입 이름이 있으면 그것을 이 이름으로도 내보낸다
  export const SUPPORTED_LOCALES: readonly SupportedLocale[]   // 기존 9개, 기존 순서
  export const DEFAULT_LOCALE: 'ko'   // rewrite 가 접두어 없는 경로에 붙이는 언어. x-default(ADR-0009)
  export const ENABLED_LOCALES_ENV = 'ENABLED_LOCALES'
  export class EnabledLocalesError extends Error {}
  export function parseEnabledLocales(raw: string | undefined): readonly SupportedLocale[]   // 2절 규칙. 비면 ['ko']. 지원 언어 밖 값이나 'ko' 없음은 EnabledLocalesError
  export function enabledLocales(env?: Readonly<Record<string, string | undefined>>): readonly SupportedLocale[]   // parseEnabledLocales(env.ENABLED_LOCALES). env 기본 process.env
  export function isSupportedLocale(raw: string): raw is SupportedLocale
  export function isEnabledLocale(raw: string, env?: Readonly<Record<string, string | undefined>>): raw is SupportedLocale

apps/web/i18n/public-path.ts   // 순수 함수
  export function publicPath(locale: SupportedLocale, rest: string): string   // rest 는 '' 이거나 '/' 로 시작하고 쿼리가 없다. ko 는 rest 그대로(''면 '/'), 다른 언어는 '/<locale>' + rest
  export function splitPublicPath(pathname: string, env?: Readonly<Record<string, string | undefined>>): { locale: SupportedLocale; rest: string } | null   // 2절 규칙. '/ko/…' 와 꺼진 언어 경로는 null

apps/web/server/paid-sale/paid-sale-gate.ts   // 순수 함수
  export function isPaidSaleOpen(locale: string): boolean   // locale === 'ko'
  export const PAID_LOCALE_CLOSED = 'paid_locale_closed'
  export function shouldOmitPaidOffer(locale: string, purchased: boolean): boolean   // !isPaidSaleOpen(locale) && !purchased
  export function paidCheckoutRejection(locale: FormDataEntryValue | string | null | undefined): { error: 'paid_locale_closed' } | null   // 문자열 'ko' 면 null, 그 밖(없음·빈 값·File 포함)은 거절 값

apps/web/server/paid-sale/paid-entry.ts
  export interface PaidEntrySite { page: 'home' | 'type' | 'system' | 'compare' | 'birth' | 'result' | 'match' | 'invite' | 'guide'; module: string; selector: string }
  export const PAID_ENTRY_SITES: readonly PaidEntrySite[]   // TASK-0a 가 Source 에서 채운다. 적어도 result·match
  export const CHECKOUT_PAGE_PATTERNS: readonly RegExp[]   // 기존 결제 화면·계약 내용 화면의 공개 경로 꼴. TASK-0a 가 기존 라우트로 채운다
  export function isCheckoutHref(href: string): boolean
  export function checkoutPagePath(locale: SupportedLocale, product: PremiumProduct, subjectId: string): string
  export function countPaidEntryPoints(root: ParentNode): number   // PAID_ENTRY_SITES 의 selector 에 맞는 요소 수 + isCheckoutHref 인 a[href] 수. 겹친 요소는 한 번만 센다

// 고치는 기존 파일(시그니처는 그대로)
apps/web/app/actions.ts
  unlockReport(_prev, formData)   // 첫 문장: const rejected = paidCheckoutRejection(formData.get('locale')); if (rejected) return rejected
apps/web/app/[locale]/result/[id]/page.tsx · apps/web/app/[locale]/match/[id]/page.tsx
  유료 안내 자리: shouldOmitPaidOffer(locale, purchased) 가 true 면 그 자리 컴포넌트를 렌더하지 않는다
<기존 결제 화면 route>·<기존 계약 내용 화면 route>
  페이지 함수 첫 문장: if (!isPaidSaleOpen(locale)) notFound()

apps/web/test-support/locale-flows.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export function createFreeResultForTest(input: { birthDate: string; birthTime?: string; locale: SupportedLocale }): Promise<{ resultId: string; path: string }>
  export function createMatchForTest(input: { inviterBirthDate: string; partnerBirthDate: string; locale: SupportedLocale }): Promise<{ inviteId: string; invitePath: string; matchId: string; matchPath: string }>
  export function unlockReportFormForTest(input: { product: PremiumProduct; subjectId: string; locale: string | null }): FormData
```

### 2.2 ADR-0009(등록표·주소·JSON-LD·robots·llms.txt)

```text
apps/web/server/seo/site-origin.ts
  export class SiteOriginError extends Error {}
  export function getSiteOrigin(): string   // NEXT_PUBLIC_SITE_URL 의 origin. 끝 '/' 없음. 없거나 http(s) URL 이 아니면 SiteOriginError. 요청 헤더를 읽지 않는다
  export function absoluteUrl(path: string): string

apps/web/server/seo/locales.ts
  export type SiteLocale = SupportedLocale
  export const SITE_LOCALES: readonly SiteLocale[]
  export const X_DEFAULT_LOCALE: SiteLocale
  export function isSiteLocale(raw: string): raw is SiteLocale
  export function hreflangOf(locale: SiteLocale): string

apps/web/server/seo/public-pages.ts
  export type PublicPageKind = 'home' | 'system' | 'compare' | 'type' | 'legal' | 'guide_index' | 'guide'
  export interface PublicPage { key: string; kind: PublicPageKind; slug: string | null; paths: ReadonlyMap<SiteLocale, string>; lastModified: string | null }
  export function listPublicPages(env?: Readonly<Record<string, string | undefined>>): readonly PublicPage[]
  export function findPublicPage(key: string, env?: Readonly<Record<string, string | undefined>>): PublicPage | null
  export const PRIVATE_PATH_SEGMENTS: readonly ['result', 'match', 'invite']
  export function isPrivatePath(pathname: string): boolean

apps/web/server/seo/alternates.ts
  export interface PageAlternates { canonical: string; languages: Readonly<Record<string, string>> }
  export function pageAlternates(page: PublicPage, locale: SiteLocale): PageAlternates
  export function alternatesMetadata(page: PublicPage, locale: SiteLocale): NonNullable<Metadata['alternates']>

apps/web/server/seo/json-ld.ts
  export type JsonLdType = 'WebSite' | 'Organization' | 'FAQPage' | 'Article' | 'WebPage'
  export const SCHEMA_ORG_CONTEXT = 'https://schema.org'
  export const JSONLD_REQUIRED: Readonly<Record<JsonLdType, readonly string[]>>
  export function organizationRef(): { '@type': 'Organization'; '@id': string; name: 'crossfate'; url: string }
  export function websiteJsonLd(input: { locale: SiteLocale; description: string }): string
  export function organizationJsonLd(): string
  export interface FaqItem { question: string; answer: string }
  export function faqPageJsonLd(input: { locale: SiteLocale; items: readonly FaqItem[] }): string | null
  export function articleJsonLd(input: { article: GuideArticle; canonical: string }): string
  export function webPageJsonLd(input: { locale: SiteLocale; name: string; canonical: string; description: string }): string
  export function serializeJsonLd(value: Readonly<Record<string, unknown>>): string
  export function missingJsonLdProperties(block: unknown): readonly string[]

apps/web/server/seo/page-seo.ts
  export function homeDescription(locale: SiteLocale): string
  export function publicPageTitle(page: PublicPage, locale: SiteLocale): string
  export function publicPageHeading(page: PublicPage, locale: SiteLocale): string

apps/web/server/seo/verification.ts
  export const SITE_VERIFICATION_ENV: { readonly google: 'GOOGLE_SITE_VERIFICATION'; readonly naver: 'NAVER_SITE_VERIFICATION' }
  export function siteVerificationMetadata(env?: Readonly<Record<string, string | undefined>>): Metadata['verification'] | undefined

apps/web/server/seo/sitemap-entries.ts
  export function buildSitemap(): MetadataRoute.Sitemap

apps/web/server/seo/robots-rules.ts
  export function privateDisallowPaths(env?: Readonly<Record<string, string | undefined>>): readonly string[]
  export function buildRobots(): MetadataRoute.Robots

apps/web/server/seo/llms-txt.ts
  export const LLMS_TXT_CONTENT_TYPE = 'text/markdown; charset=utf-8'
  export const LLMS_TXT_SECTIONS: readonly [{ lang: 'ko'; heading: '## 한국어' }, { lang: 'en'; heading: '## English' }]
  export function buildLlmsTxt(): string

apps/web/app/sitemap.ts      export default function sitemap(): MetadataRoute.Sitemap
apps/web/app/robots.ts       export default function robots(): MetadataRoute.Robots
apps/web/app/llms.txt/route.ts
  export const dynamic = 'force-static'
  export function GET(): Response   // 표지가 켜지면 200 buildLlmsTxt(), 꺼지면 404
apps/web/components/seo/JsonLdScript.tsx
  export function JsonLdScript(props: { json: string }): JSX.Element
```

JSON-LD 형식별 필수 속성(ADR-0009 2절 표)은 `JSONLD_REQUIRED` 의 정본이다. 홈 `WebSite`(`@context`·`@type`·`name`·`url`·`description`·`inLanguage`·`publisher`)와 `Organization`(`@context`·`@type`·`@id`·`name`·`url`), FAQ 를 보이는 페이지 `FAQPage`(`@context`·`@type`·`inLanguage`·`mainEntity`), 해설 글 `Article`(`@context`·`@type`·`headline`·`url`·`mainEntityOfPage`·`inLanguage`·`datePublished`·`dateModified`·`author`·`publisher`·`description`), 유형·체계 해설·비교 `WebPage`(`@context`·`@type`·`name`·`url`·`inLanguage`·`description`).

### 2.3 ADR-0010(해설 글)

```text
apps/web/server/guides/guide-types.ts
  export type GuideLang = 'ko' | 'en'
  export const GUIDE_LANGS: readonly ['ko', 'en']
  export function isGuideLang(raw: string): raw is GuideLang
  export interface GuideCompareRow { system: string; basedOn: string; looksAt: string }
  export type GuideBlock = { kind: 'heading'; text: string } | { kind: 'paragraph'; text: string } | { kind: 'compare'; rows: readonly GuideCompareRow[] }
  export interface GuideArticle { slug; lang; title; summary; shortAnswer; targetQuery; datePublished; dateModified; body: readonly GuideBlock[] }
  export const GUIDE_SLUG_PATTERN: RegExp
apps/web/content/guides/articles.ko.ts   export const GUIDE_ARTICLES_KO: readonly GuideArticle[]
apps/web/content/guides/articles.en.ts   export const GUIDE_ARTICLES_EN: readonly GuideArticle[]
apps/web/server/guides/guide-source.ts   export function getGuideArticles(): readonly GuideArticle[]
apps/web/server/guides/guide-validate.ts export function validateGuideArticles(articles): readonly string[]
apps/web/server/guides/guide-routing.ts
  guidePath(lang, slug) · guideIndexPath(lang) · birthInputPath(lang)
  type GuideAvailability · guideAvailability(articles) · findGuide(articles, lang, slug) · guidesOf(articles, lang)
  type GuideLocation = render | redirect{to} | not_found
  resolveGuideLocation(locale, slug | null, availability, enabled): GuideLocation
apps/web/server/guides/guide-redirects.ts
  interface GuideRedirectRule { source; destination; permanent: true }
  buildGuideRedirects({ articles, enabled }) · guideRedirectsForConfig(env?) · guideRedirectFor(publicPathname, env?): { status: 308; location } | null
apps/web/next.config.ts   async redirects(): 기존 규칙 뒤에 ...guideRedirectsForConfig() 를 잇는다
apps/web/server/guides/guide-ui-copy.ts   interface GuideUiCopy(indexTitle·homeLink·compareHeading·compareBasedOn·compareLooksAt·startLead·startLink) · GUIDE_UI_COPY
apps/web/server/guides/guide-copy.ts
  CopyUnit · CopyViolation · CopyCheck · guideCopyUnits(article) · uiCopyUnits(lang) · guideCopyViolations(articles, check?) · conventionsCopyCheck()
apps/web/server/guides/__tests__/guide-copy.test.ts   'guide copy <lang>/<slug>' · 'guide copy target count' · 'guide copy ui <lang>'
apps/web/server/guides/__tests__/guide-validate.test.ts   'guide articles are valid'
apps/web/components/guides/ux-key.ts   SEO_GEO_AEO_UX_KEYS(01.page_title·short_answer·body·compare_block·compare_heading·start_lead·start_link, 02.page_title·article_list·article_link, 03.guide_index_link)
apps/web/components/guides/GuideArticleView.tsx · GuideCompareBlock.tsx · GuideIndexList.tsx · GuideIndexLink.tsx   // 서버 컴포넌트
apps/web/app/[locale]/guides/page.tsx · apps/web/app/[locale]/guides/[slug]/page.tsx   // dynamicParams=false, generateStaticParams, generateMetadata, 기본 export
```

고정 문구(UXDR-0010 2절, ADR-0010 6절): ko `해설 글 모음`·`해설 글 모음 보기`·`체계별 비교`·`기준:`·`보는 것:`·`내 생년월일로 무료 결과를 만들어 볼 수 있습니다.`·`무료 결과 만들기`, en `Guides`·`Browse guides`·`Compare the systems`·`Based on:`·`Looks at:`·`You can make a free result from your birth date.`·`Make my free result`.

### 2.4 ADR-0011(표지·운영 기록)

```text
apps/web/server/seo/release.ts   SEO_INDEXING_ENV = 'SEO_GEO_AEO_INDEXING' · isIndexingReleased(): boolean
apps/web/server/seo/legacy.ts    LEGACY_ROBOTS · LEGACY_SITEMAP · legacyAlternates(pathname)
apps/web/server/seo-ops/measurement.ts   IsoDate · measurementWeekStart · baselineWeeks · earliestIndexingDeploy · afterWeeks · weeklyAverage · Judgment · judge · judgeEnglish
apps/web/server/seo-ops/records.ts       QueryResearchRow · parseQueryResearch · MetricId · Instrument · METRIC_ROWS · WeeklyValueRow · WeeklyAverageRow · AiCitationRow · FunnelRow · JudgmentRow · DeployRow · EnglishCheckRow · EnglishVisitRow · EnglishJudgmentRow · ToolRow · EdgeSettingRow · CrawlerCheckRow · SeoRecords · parseSeoRecords · RecordProblem · checkSeoRecords
apps/web/scripts/ops/seo-records-check.ts · seo-crawler-check.ts · seo-english-smoke.ts(englishSmokeTargets)
.planning/epics/seo-geo-aeo/query-research.md · ops-log.md · metrics.md   // 표 열은 ADR-0011 6절 원문
```

ADR-0011 6절의 인터페이스 칸 이름과 타입은 원문이 정본이다. 위 목록은 심볼 이름만 옮겼다. 칸이 필요한 스텁은 TASK-0b 의 테스트 계획 원문 1절 `RECORDS_OK` 가 쓰는 칸 이름과 맞춘다.

## 3. Source 대응(S4a 세션이 2026-10-28 `epic/seo-geo-aeo` 작업 사본에서 확인)

| 항목 | 확인한 것 | 설계 가정과 | TASK-0a 가 할 것 |
|---|---|---|---|
| 한국어 rewrite 자리 | `apps/web/next.config.ts` 의 `rewrites()` 가 `afterFiles: defaultLocaleRewrites()`(`apps/web/i18n/config.ts`)를 낸다. `worker.ts` 가 아니다 | ADR-0010 2절의 `next.config.ts` 갈래 | `/robots.txt`·`/sitemap.xml`·`/llms.txt` 가 파일 시스템 라우트로 먼저 걸리는지 적는다. 걸리지 않으면 TASK-7 이 keep 목록에 셋을 더한다 |
| 켜진 언어 판정 | `i18n/config.ts` 의 `LOCALE_SETTINGS[l].enabled`(ko 만 true)와 빌드 환경값 `NEXT_PUBLIC_PREVIEW_LOCALES` 로 만든 `ENABLED_LOCALES` 상수, `isEnabledLocale`, `localePath`. `[locale]/layout.tsx` 의 `generateStaticParams` 가 이 상수를 돈다 | 상수 이름 `ENABLED_LOCALES` 가 ADR-0021 의 환경값 이름과 같다 | 이 상수를 쓰는 곳 목록(`rg -n "ENABLED_LOCALES|isEnabledLocale|localePath" apps/web`)을 적는다. 미리보기 환경값의 처리는 TASK-1 몫이다 |
| 지원 언어 | `ko`·`en`·`ja`·`zh-hant`·`zh-hans`·`th`·`vi`·`id`·`ar` 9개, 타입 `Locale`(`@crossfate/narrate`). BCP 47 태그는 `LOCALE_SETTINGS[l].lang`(`zh-Hant`·`zh-Hans`) | `hreflangOf` 대응표 | 대응표 값을 적는다 |
| 체계 해설·비교 | `app/[locale]/system/[slug]`(`SYSTEM_SLUGS`)와 `app/[locale]/compare/[slug]`(`getMessages('ko').compares`) 이고 둘 다 slug 가 여럿이다 | ADR-0009 는 `system`·`compare` 를 페이지 하나로, 테스트 계획은 `pp(l, '/system')`·`pp(l, '/compare')` 와 `2 × 34` 로 적었다 | slug 수와 공개 경로를 적는다. 상류 확인 요청은 INDEX N절 1 |
| 결제 화면 route | `app/` 아래에 결제 화면·계약 내용 화면 route 가 없다. `CheckoutForm`·`PurchaseReceipt` 는 결과·궁합 페이지 안의 컴포넌트다 | ADR-0021 `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 와 테스트 계획 TC-060·061·062 가 별도 결제 페이지를 가정한다 | 결제 화면이 주소로 열리는 길(쿼리·결제 대행사 창)을 모두 적는다. 상류 확인 요청은 INDEX N절 2 |
| 생년월일 입력 | `app/[locale]/birth/page.tsx`. 공개 경로는 한국어 `/birth`, 영어 `/en/birth` 로 보인다 | `birthInputPath` | 확인해 적는다 |
| 없는 경로 | `app/[locale]/[...rest]/page.tsx` 가 `notFound()` 로 `[locale]/not-found.tsx` 를 띄운다 | 기존 없는 페이지 화면 | not-found 화면의 맨 위 제목과 Next 16 의 not-found 오류 판정 함수 이름을 적는다 |
| 비공개 페이지 noindex | 결과·궁합·초대·지운 결과 페이지가 `robots: { index: false, follow: false }` | ADR-0009 2절 그대로 | 없음 |
| 운영 밖 호스트 | `apps/web/lib/hostPolicy.ts` 가 `X-Robots-Tag: noindex, nofollow` 를 붙인다(시험 `lib/__tests__/hostPolicy.test.ts`) | ADR-0009 2절 그대로 | 운영 호스트 판정이 `NEXT_PUBLIC_SITE_URL` 을 읽는지 적는다 |
| 운영 주소 | `apps/web/.env.production` 이 `NEXT_PUBLIC_SITE_URL=https://crossfate.app`, `.env.example` 이 `https://crossfate.example.com`. `[locale]/layout.tsx` 는 값이 없으면 `http://localhost:3000` 으로 물러선다 | CI 빌드에서 `getSiteOrigin()` 이 던질지(ADR-0011 7절) | 빌드가 `.env.production` 을 읽는지 적는다 |
| 기존 robots·sitemap | `app/robots.ts`·`app/sitemap.ts` 가 없다 | ADR-0011 2절 표의 "지금 없으면" 갈래 | `apps/web/public/` 에 `robots.txt`·`sitemap.xml` 이 있는지 보고 `LEGACY_ROBOTS`(없으면 `User-agent: *`·`Allow: /`)·`LEGACY_SITEMAP`(없으면 `[]`)을 채운다 |
| CI | `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 job 이 있고 CIC-0002 에 JSON 리포터·업로드 단계가 없다 | ADR-0011 7절 | TASK-0c 몫이다(인프라 소유) |

## 4. TASK-0a 가 PR 본문 대응표에 더 적을 것

ADR-0009·0010·0011·0021 N절의 확인 목록과 테스트 계획 N절 3 의 목록이다. 행마다 값과 검색 명령·출력을 적는다.

- 유형 32개 slug 목록의 모듈과 export 이름, 언어별 약관 경로 목록과 영어판이 있는 약관(`LEGAL_PATHS`), 영어 문구 파일과 페이지별 제목 키(`EN_HEADING_KEYS`), 기존 홈 설명 메타 메시지 키
- `lib/faq.ts` 의 꼴, FAQ 를 보이는 공개 페이지와 질문·답 요소 선택자
- 결과·궁합·초대 페이지의 시험 대역 저장소와 결과 페이지의 체계 비교 요소 선택자, 구매 저장소·결제 대행사 대역
- 꺼진 언어 404 를 내는 자리와 루트 레이아웃의 `<html lang>` 자리
- Next 16 의 사이트맵·robots 직렬화 함수 경로(`resolveSitemap`·`resolveRobots`)와 not-found 오류 판정 함수 이름
- `splitPublicPath('/')` 의 `rest` 를 `''` 로 할지 `'/'` 로 할지(TASK-0a 가 정하고 스텁 주석에 적는다)
- `docs/conventions.md` 7번 섹션 문구 검사의 진입 함수와 꼴, 영어 AI 투 규칙이 있는지
- `unlockReport` 를 부르는 폼마다 `locale` 칸이 있는지, 구매 진입점이 있는 페이지와 요소(`PAID_ENTRY_SITES`), 기간 상품 `not_korean` 을 영어 요청 반환으로 단언하는 기존 시험
- 생년월일 제출·초대·궁합 만들기 서버 코드의 진입 함수(`locale-flows.ts` 몸체)
- 영어 문구 파일의 빈 키와 빠진 키 목록, 영어 결과 문장 원천에 한국어만 있는 자리
- `next.config.ts` 가 앱 TS 모듈(글 출처)을 import 할 수 있는지, `[locale]` 구간의 `loading.tsx` 유무
- `tsx` 가 이미 의존성에 있는지(없으면 기존 운영 스크립트의 실행 방법)

## N. Notes

- 이 파일은 S4a 가 쓴다. S4b 워커는 이 파일을 고치지 않고 확인 결과를 PR 본문 대응표와 `impl/TASK-0a.md` 에 남긴다. ADR N절에 옮기는 일은 PO·사람 몫이다.
