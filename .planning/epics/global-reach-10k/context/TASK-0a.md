# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0a 가 따르는 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. 3·4절은 S4a 계획이 Source 에서 확인해 적은 것이다(원문 사본이 아니다).

## 1. ADR-0076 6절 공개 API 시그니처

- 원본: Product `decisions/adr/0076-indexing-and-share-entry-events.md` 6절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

```text
apps/web/lib/share/share-marker.ts   // 새 파일. 순수. 브라우저·서버 공용
  export type ShareSurface = 'omikuji' | 'result' | 'match' | 'group'
  export const SHARE_SURFACES: readonly ['omikuji', 'result', 'match', 'group']
  export const SHARE_MARKER_PARAM = 'share'
  export function withShareMarker(url: string, surface: ShareSurface): string   // 기존 share 를 모두 지우고 'share=<surface>' 를 쿼리 끝(해시 앞)에 하나. 다른 쿼리 조각은 원문 글자 그대로. 상대·절대 주소 모두
  export function stripShareMarker(url: string): string   // share 조각만 지운다. 쿼리가 비면 '?' 도 지운다
  export function shareMarkerOf(search: string): ShareSurface | null   // location.search 꼴('?a=1&share=match'). share 조각 가운데 값이 넷 안인 첫 값. 없거나 모두 넷 밖이면 null
  export type ShareClickMethod = 'kakao' | 'link' | 'system'
  export function shareClickMethodOf(method: ShareMethod): ShareClickMethod   // ADR-0034 ShareMethod: kakao → kakao, copy → link, native → system

apps/web/lib/analytics/entry-source.ts   // 새 파일. 순수
  export type EntrySource = 'share' | 'search' | 'direct' | 'other'
  export type EntryLang = 'ko' | 'en'
  export type EntryPageType = 'home' | 'guide' | 'system' | 'compare' | 'type' | 'omikuji' | 'result'
  export const SEARCH_ENGINE_HOSTS: readonly string[]   // analytics-spec EVT-01 의 정확 호스트 목록(소문자)
  export const SEARCH_APP_REFERRERS: readonly string[]   // 'android-app://com.google.android.googlequicksearchbox' 등. 앞부분 일치
  export function isSearchEngineReferrer(referrer: string): boolean   // 호스트가 목록에 있거나 google 국가 도메인 꼴(www.·m. 를 뗀 호스트가 'google.<tld>'·'google.co.<cc>'·'google.com.<cc>')이거나 검색 앱 참조. gemini.google.com 등 다른 하위 호스트는 false
  export function classifyEntry(input: { search: string; referrer: string; currentHost: string }): EntrySource | null   // 2.5 의 1~5. 같은 호스트 참조면 null
  export function entryLang(pathname: string): EntryLang | null
  export function entryPageType(pathname: string): EntryPageType | null   // 2.5 표. 밖이면 null
  export interface EntryViewParams { entry: EntrySource; lang?: EntryLang; page_type?: EntryPageType }
  export function entryViewParams(input: { href: string; referrer: string }): EntryViewParams | null   // classifyEntry 가 null 이면 null. lang·page_type 이 null 이면 칸을 두지 않는다
  export const ENTRY_VIEW_SESSION_KEY = 'cf_entry_view'
  export type EntryBeaconAction = 'send' | 'wait' | 'drop'
  export function entryBeaconStep(input: { consent: AnalyticsConsent; alreadySent: boolean; params: EntryViewParams | null }): EntryBeaconAction   // 2.5 보내기 규칙

apps/web/components/analytics/EntryViewBeacon.tsx   // 새 파일. 'use client'. 루트 레이아웃의 ConsentProvider 안에 하나
  export interface EntryViewBeaconProps { storage?: Pick<Storage, 'getItem' | 'setItem'> | null; read?: () => { href: string; referrer: string } }   // 시험 주입용. 기본 window.sessionStorage·{ location.href, document.referrer }
  export function EntryViewBeacon(props: EntryViewBeaconProps): null   // 첫 마운트에 entryViewParams 를 메모리에 두고 getConsent()·subscribeConsent 로 entryBeaconStep 을 돌린다. send 면 storage.setItem(ENTRY_VIEW_SESSION_KEY, '1') 뒤 trackEvent('entry_view', params) 한 번. 경로 변화로 다시 정하지 않는다

apps/web/lib/analytics/events.ts   // 기존 파일에 더한다
  export interface AnalyticsEventParamMap {
    /* 기존 */
    entry_view: EntryViewParams
    share_view: { surface: ShareSurface }
    share_click: { surface: ShareSurface; method: ShareClickMethod }
  }
  // ANALYTICS_EVENT_PARAMS: entry_view → ['entry', 'lang', 'page_type'], share_view → ['surface'], share_click → ['surface', 'method']
  // 이벤트별 값 표(ADR-0029 꼴): entry ∈ EntrySource, lang ∈ EntryLang, page_type ∈ EntryPageType, surface ∈ SHARE_SURFACES, method ∈ ShareClickMethod

apps/web/components/share/ShareBar.tsx   // 기존. props 에 선택 칸 하나
  // 기존 props + surface?: ShareSurface. 있으면 카카오 인자의 링크는 withShareMarker(url, surface), 복사·기기 공유는 withShareMarker(tagShareUrl(url, 수단), surface), 실행마다 trackEvent('share_click', { surface, method: shareClickMethodOf(실제 수단) })
apps/web/components/share/SendLinkBox.tsx   // 기존(ADR-0029). props 에 선택 칸 하나
  export function SendLinkBox(props: { title: string; url: string; children: React.ReactNode; surface?: ShareSurface }): JSX.Element   // surface 가 있으면 보이는 주소는 withShareMarker(url, surface). 안의 버튼은 ShareBar 와 같은 규칙
apps/web/components/omikuji/OmikujiShareBox.tsx   // 기존(ADR-0035·0042). props 에 선택 칸 하나
  // 기존 props + surface?: 'omikuji'. 있으면 보이는 주소·복사·기기 공유 주소가 withShareMarker(shareUrl, 'omikuji'). 「공유」 → system(시트 없으면 복사로 대신해 link), 「링크 복사」 → link
apps/web/components/share/ShareViewTracker.tsx   // 새 파일. 'use client'
  export function ShareViewTracker(props: { surface: ShareSurface; children: React.ReactElement }): JSX.Element   // TrackOnFirstView({ event: 'share_view', params: { surface }, threshold: 0.5, children }). 네 화면의 공유 묶음 바깥 요소 하나를 감싼다(2.6)

apps/web/server/seo/public-pages.ts   // 기존(ADR-0009)
  export const PAGE_KIND_LOCALES: Readonly<Record<PublicPageKind, 'enabled' | readonly SiteLocale[]>>   // omikuji·type_index → ['ko']. 그 밖은 TASK-0a 감사 결과대로
  // listPublicPages(env): paths = enabledLocales(env) ∩ PAGE_KIND_LOCALES[kind] (guide·guide_index 는 글 출처 언어판과도 교집합). 시그니처 그대로

apps/web/server/seo/indexability.ts   // 기존(ADR-0064)에 더한다
  export interface HreflangLink { hreflang: string; href: string }
  export function hreflangLinksOf(html: string): readonly HreflangLink[]   // <link rel="alternate" hreflang="…" href="…">, 문서 순서
  export function checkHreflangSet(views: ReadonlyMap<string, ResponseView>): readonly UrlIndexProblem[]   // 키는 절대 주소. 각 view 의 hreflang 대상이 map 에 없거나 status 200 이 아니면 'hreflang_status', 대상의 hreflang 이 처음 주소를 되가리키지 않으면 'hreflang_return'
  // UrlIndexProblem['reason'] 에 'hreflang_status' | 'hreflang_return' 을 더한다. runIndexCheck 가 사이트맵 주소 전부의 view 로 checkHreflangSet 도 돈다(시그니처 그대로)

apps/web/server/seo/metadata-alternates-check.ts   // 새 파일. 시험 도우미(순수)
  export function metadataAlternatesFromRegistry(page: PublicPage, locale: SiteLocale, metadata: Metadata): readonly string[]   // generateMetadata 결과의 alternates.languages 키 집합·canonical 이 pageAlternates(page, locale) 와 다르면 이유 줄. 같으면 빈 배열

apps/web/server/seo/body-overlap.ts   // 새 파일. 순수(2.9)
  export const BODY_DOM_ATTR = 'data-cf-body'
  export const TEMPLATE_DOM_ATTR = 'data-cf-template'
  export const BODY_PARAGRAPH_TAGS: readonly ['p', 'li', 'dd', 'blockquote', 'td']
  export function normalizeParagraphText(raw: string): string   // 태그 떼기·엔티티 풀기·앞뒤 공백 지우기·연속 공백 한 칸. 그 밖은 그대로
  export function bodyParagraphsOf(html: string): readonly string[]   // data-cf-body 안, data-cf-template 조상 없는 BODY_PARAGRAPH_TAGS 요소의 정규화 텍스트. 빈 값 제외. 문서 순서. data-cf-body 가 없으면 throw
  export interface BodyPage { locale: 'ko' | 'en'; url: string; paragraphs: readonly string[] }
  export interface ParagraphOverlap { locale: 'ko' | 'en'; a: string; b: string; text: string }   // a·b 는 주소, 입력 순서에서 a 가 앞
  export function paragraphOverlaps(pages: readonly BodyPage[]): readonly ParagraphOverlap[]   // 같은 locale 의 두 페이지마다 같은 문단. 다른 locale 끼리는 견주지 않는다. 한 페이지 안 반복은 내지 않는다

apps/web/app/[locale]/system/[slug]/page.tsx · apps/web/app/[locale]/compare/[slug]/page.tsx · apps/web/app/[locale]/guides/[slug]/page.tsx   // 기존. 본문 영역 바깥 요소에 data-cf-body, 틀 문구 요소(2.9 목록)에 data-cf-template. RelatedReadingBlock 은 스스로 data-cf-template 를 단다

apps/web/lib/i18n/language-links.ts   // 새 파일. 순수(등록표만 읽는다, 2.10)
  export interface LanguageLink { locale: SiteLocale; href: string; hreflang: SiteLocale | null }   // hreflang 이 null 이면 a 에 hreflang 속성을 달지 않고 lang 만 단다
  export function languageLinksFor(pathname: string, env?: Readonly<Record<string, string | undefined>>): readonly LanguageLink[]   // 지금 언어를 뺀 열린 언어마다 하나, enabledLocales 순서. 등록표 짝이 있으면 그 경로와 hreflang=locale, 없으면 해설 묶음 종류는 그 언어 guide_index·그 밖은 그 언어 홈이고 hreflang null

apps/web/content/guides/cluster-related.ts   // 새 파일. 손으로 쓰는 표
  export type ClusterKind = 'guide' | 'system' | 'compare'
  export interface ClusterRef { kind: ClusterKind; slug: string }
  export const CLUSTER_RELATED: Readonly<Record<'ko' | 'en', Readonly<Record<string, readonly ClusterRef[]>>>>   // 키 '<kind>:<slug>'. 값은 화면 순서

apps/web/server/guides/cluster-related.ts   // 새 파일. 순수(등록표·글 출처만 읽는다)
  export const RELATED_READING_MIN = 2
  export function clusterRefKey(ref: ClusterRef): string   // '<kind>:<slug>'
  export function listClusterPages(locale: 'ko' | 'en', env?: Readonly<Record<string, string | undefined>>): readonly ClusterRef[]   // listPublicPages(env) 가운데 kind 가 셋 중 하나이고 paths 에 locale 이 있는 항목. 등록표 순서
  export interface RelatedReadingItem { ref: ClusterRef; href: string; title: string; summary: string }   // href 는 공개 경로(publicPath). title = publicPageHeading, summary = 2.3
  export function relatedReadingFor(ref: ClusterRef, locale: 'ko' | 'en', env?: Readonly<Record<string, string | undefined>>): readonly RelatedReadingItem[]   // 표 순서. 등록표에 그 언어로 없는 대상은 건너뛴다
  export function validateClusterRelated(table?: typeof CLUSTER_RELATED, env?: Readonly<Record<string, string | undefined>>): readonly string[]   // 2.3 (가)~(라). '<locale> <kind>:<slug>: missing_entry|fewer_than_min|missing_target|self|duplicate'

apps/web/components/guides/RelatedReadingBlock.tsx   // 새 파일. 서버 컴포넌트
  export const RELATED_READING_UX_KEYS: { readonly list: 'ux.global_reach_10k.02.related_list'; readonly link: 'ux.global_reach_10k.02.related_link' }
  export const RELATED_READING_TITLE: { readonly ko: '이어서 읽기'; readonly en: 'Keep reading' }
  export function RelatedReadingBlock(props: { items: readonly RelatedReadingItem[]; locale: 'ko' | 'en' }): JSX.Element | null   // items 가 비면 null. Key: related_list(section aria-labelledby 제목 h2, data-cf-template) > 줄마다 related_link(a href) + 설명(p)

apps/web/server/type-pages/page-elements.tsx   // 기존(ADR-0065)에 더한다(없을 때만)
  export function comparePageElement(slug: string, locale: 'ko' | 'en'): Promise<JSX.Element>   // app/[locale]/compare/[slug]/page.tsx 가 그리는 것과 같은 요소. 없는 slug 면 throw
  // guidePageElement·systemGuidePageElement·comparePageElement 가 그린 트리에 RelatedReadingBlock 과 start_link 가 든다

단위 시험(CIC-0001 에서 돈다. apps/web/**/__tests__ 아래)
  it: 'share marker appends one surface and keeps other query bytes'
  it: 'entry classification share > search > direct > other, same host is null'
  it: 'search engine referrers include google ccTLDs and exclude gemini.google.com'
  it: 'entry beacon step waits on null consent and drops on denied'
  it: 'cluster related table validates for both locales'
  it: 'registry paths drop english for korean-only kinds'
  it: 'public page metadata alternates come from the registry'
  it: 'system and compare body paragraphs do not overlap'   // 두 언어의 system·compare 페이지 렌더 HTML 로 paragraphOverlaps 가 빈 목록
  it: 'body paragraphs skip template text'                  // data-cf-template 조상 문단과 data-cf-body 밖 문단을 내지 않는다
  it: 'language links carry hreflang only for registry pairs'   // /ko/omikuji·/ko/type 은 { en, '/en', null }, 짝 있는 해설은 짝 경로와 'en', 짝 없는 해설은 그 언어 guide_index 와 null

인수 시험(QA 가 test-plan 으로 정하고 TASK-0b 가 쓴다. CIC-0002 에서 돈다)
  apps/web/test/acceptance/global-reach-*.test.ts
```

### 1.2 ADR-0064 판정 심볼(Source 에 없어 이 에픽이 처음 만든다)

ADR-0076 은 `indexability.ts`·`checkSitemapUrl`·`runIndexCheck`·`UrlIndexProblem`·`ResponseView`·운영 CLI `seo-index-check` 가 이미 있다고 보았다(ADR-0064). 이 계획을 짤 때 Source 전체를 찾아 0건이었다. 그래서 TASK-0a 가 아래 꼴로 새로 만든다. 이름과 판정 뜻은 ADR-0076 2.2 와 테스트 계획 TC-001·003 이 부르는 그대로다. 몸통은 TASK-1 이다.

```text
apps/web/server/seo/indexability.ts   // 새 파일. 순수. 인수 시험과 운영 CLI 가 함께 쓴다
  export interface ResponseView { url: string; status: number; headers: Readonly<Record<string, string>>; html: string }   // url 은 요청한 절대 주소. headers 키는 소문자
  export type UrlIndexReason = 'status' | 'noindex' | 'canonical' | 'hreflang_status' | 'hreflang_return'
  export interface UrlIndexProblem { url: string; reason: UrlIndexReason; detail: string }
  export function checkSitemapUrl(view: ResponseView): readonly UrlIndexProblem[]   // 200 아님(3xx 포함)이면 status, robots 메타나 x-robots-tag 에 noindex 면 noindex, rel=canonical 이 정확히 하나이고 그 href 가 view.url 과 같지 않으면 canonical
  export interface HreflangLink { hreflang: string; href: string }
  export function hreflangLinksOf(html: string): readonly HreflangLink[]
  export function checkHreflangSet(views: ReadonlyMap<string, ResponseView>): readonly UrlIndexProblem[]
  export type ResponseFetcher = (url: string) => Promise<ResponseView>
  export function runIndexCheck(input: { sitemapUrls: readonly string[]; fetcher: ResponseFetcher }): Promise<readonly UrlIndexProblem[]>   // 사이트맵 주소와 그 hreflang 대상의 응답을 fetcher 로 받아 checkSitemapUrl 과 checkHreflangSet 을 함께 돈다. 같은 주소는 한 번만 받는다

apps/web/test-support/page-elements.tsx   // 새 파일. 시험 진입점(ADR-0065 의 server/type-pages/page-elements.tsx 자리가 Source 에 없다)
  export function guidePageElement(slug: string, locale: 'ko' | 'en'): Promise<JSX.Element>
  export function systemGuidePageElement(slug: string, locale: 'ko' | 'en'): Promise<JSX.Element>
  export function comparePageElement(slug: string, locale: 'ko' | 'en'): Promise<JSX.Element>   // 셋 모두 그 라우트 page.tsx 기본 내보내기를 params Promise 로 불러 그린 요소. 없는 slug 면 throw
```

## 2. ADR-0076 N절 TASK-0a 확인 항목

- 원본: Product `decisions/adr/0076-indexing-and-share-entry-events.md` N절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- Source 저장소는 이 세션에서 읽지 않았다. 아래는 S4a 첫 task(TASK-0a)가 확인하고 스텁을 만들 항목이다.
  1. 감사: 지금 코드로 `runIndexCheck` 를 앱 응답(가짜 fetcher)으로 돌려 사이트맵·hreflang 문제 줄을 뽑는다. 영어 판이 404·noindex·다른 canonical 인 종류를 `PAGE_KIND_LOCALES` 에 `['ko']` 로 적고, 등록표를 거치지 않고 `alternates.languages` 를 내는 페이지를 적는다(2.1).
  2. 감사에서 나온 문제 줄마다 2.2 표의 고침에 짝지어 task 범위에 적는다. 확인 주소 20 은 questions.md 측정에서 기술 원인이 없었으므로 따로 고칠 줄이 없다.
  3. 체계 비교 라우트(`app/[locale]/compare/[slug]`, slug 꼴 `<a>-vs-<b>`, ADR-0009 N절·questions.md 주소)의 페이지 파일과 `comparePageElement` 가 이미 있는지. 체계 해설·비교의 언어 판마다 결과 안내 링크(`start_link`)가 있는지(2.3).
  4. 해설 글 요약 칸 이름과 체계 해설·비교의 설명 메타를 읽는 함수(2.3 summary).
  5. 네 공유 화면이 쓰는 상자와 수단(그룹 결과의 카카오 여부), 감쌀 바깥 요소 하나(2.4 표, 2.6).
  6. `share` 이름의 쿼리를 이미 읽는 코드가 있는지(2.4). 있으면 이름을 `cf_share` 로 바꾸고 이 ADR·analytics-spec 을 고친다.
  7. `trackEvent` 가 granted 이지만 gtag 가 아직 없을 때 줄에 넣고 `flushQueuedEvents` 로 보내는지(ADR-0024). 아니면 `EntryViewBeacon` 이 `AnalyticsLoader` 의 불러옴 뒤에 보내게 한다.
  8. 나가는 공유 주소·사이트맵 주소 목록을 글자로 견주는 기존 시험 파일(2.7).
  9. 체계 해설·비교 본문 글이 든 콘텐츠 출처 파일, 세 페이지 틀에서 `data-cf-body` 를 달 요소와 `data-cf-template` 를 달 틀 문구 요소. 지금 코드로 `paragraphOverlaps` 를 돌린 겹침 묶음 수와 다시 쓸 문단 수(언어별). 그 수를 S4a 계획과 상류 확인 요청 2 가 쓴다(2.9).
  10. v5 언어 고르기 줄 컴포넌트(kr-language-links)가 이미 코드에 있는지, 있으면 링크 대상·`hreflang` 을 어디서 정하는지(2.10). 손으로 정하면 `languageLinksFor` 로 바꾸는 일을 task 범위에 적는다.

## 3. S4a 계획이 Source 에서 본 출발점(확인 표의 첫 값)

이 계획을 짤 때 에픽 worktree(`epic/global-reach-10k`, main 9534aae7 위)에서 찾아본 값이다. TASK-0a 는 이 값을 출발점으로 다시 확인한다. 다르면 다른 값과 근거 파일·행을 적는다.

| 항목 | 이 계획이 본 값 | 근거 |
|---|---|---|
| ADR-0064·0065 심볼 | `indexability.ts`·`checkSitemapUrl`·`runIndexCheck`·`UrlIndexProblem`·`ResponseView`·`hreflangLinksOf`·`guidePageElement`·`systemGuidePageElement`·`comparePageElement`·`TypeLinkBlock`·운영 CLI `seo-index-check` 가 모두 0건 | 저장소 전체 Grep. 그래서 1.2절 꼴로 새로 만든다 |
| 1 등록표 언어 | `listPublicPages` 는 이미 `omikuji`·`type_index` 를 한국어만 낸다. 유형 쪽(`type`)은 `typeNames(l)[typeKey]` 가 있는 언어마다 낸다. 해설 글은 `isIndexingReleased()` 일 때만 낸다. `PAGE_KIND_LOCALES` 는 없다 | `apps/web/server/seo/public-pages.ts` |
| 1 손으로 쓴 대체 언어 | 공개 페이지 라우트는 모두 `alternatesMetadata` 를 쓴다. 손으로 적은 `languages:` 는 0건. 등록표 밖 `omikuji/s/[shareId]` 는 `{ canonical }` 만 낸다 | `apps/web/app/[locale]/**/page.tsx`, `apps/web/server/seo/alternates.ts`, `sitemap-entries.ts` |
| 3 비교 라우트와 결과 안내 | `app/[locale]/compare/[slug]/page.tsx` 가 있다. 체계·비교 페이지 모두 `<main data-ux-key=...06.content>` 이고 `start_lead`·`start_link`·`compare_block`·`TypeLinkBlock` 이 없다. 끝에 `localePath(locale, "/birth")` 로 가는 CTA 버튼이 있다. 다른 체계·비교 목록(`othersTitle`)이 있다 | `apps/web/app/[locale]/system/[slug]/page.tsx`, `compare/[slug]/page.tsx` |
| 4 글 출처 | 체계 해설은 `@/lib/systemGuide`(`findGuide`·`systemGuides`·`SYSTEM_SLUGS`, 칸 intro·how·strengths·limits·usage·tagline·origin), 비교는 `@/lib/compareGuide`(`findCompare`·`compareGuides`·`compareNames`, 칸 tagline·difference·table·whenLeft·whenRight·together). 비교 slug 목록은 `getMessages("ko").compares`. 해설 글은 `getGuideArticles()`·`GuideArticleView` | 같은 파일들, `apps/web/components/guides/GuideArticleView.tsx` |
| 5 공유 상자 | `components/ShareBar.tsx`, `components/invite/SendLinkBox.tsx`, `components/omikuji/OmikujiShareBox.tsx`(`OmikujiResultActions.tsx` 가 쓴다). 결과·궁합·초대 화면이 `ShareBar`·`SendLinkBox` 를 쓴다. 그룹 화면은 `app/[locale]/group/[id]/page.tsx`. `InviteLink.tsx`·`fortune-calendar/LinkActions.tsx` 도 공유 주소를 만든다(공유 화면 넷 밖) | Grep `ShareBar`·`SendLinkBox`·`OmikujiShareBox` |
| 6 `share` 쿼리 | `get("share")`·`share=` 를 읽는 제품 코드 0건(`share={<ShareBar/>}` prop 만 있다) | `apps/web` Grep |
| 8 앞 에픽 시험 | 나가는 공유 주소를 견주는 인수 시험 후보: `test/acceptance/omikuji-draw-i2`~`i6`, `epic-20261119`·`-i2`·`-i3`, `epic-20261115-2`, `epic-20261104`, `epic-20261220`, `integration_test/acceptance/omikuji-draw`·`epic-20261115-2/share-tag.test.ts`. 사이트맵 목록 후보: `integration_test/acceptance/seo-geo-aeo/*`(`support/public-urls.ts` 의 `expectedPublicUrls`), `integration_test/acceptance/type-intro-pages-32/*`. `test/acceptance/local-expressions/locale-route-path.test.ts` 의 TC-local-expressions-004 는 이미 `/ko/omikuji`·`/ko/type` 을 영어 없는 화면으로 다룬다 | Grep `share_url`·`copy_link`·`tagShareUrl(` |
| 10 언어 고르기 줄 | `language-links`·`LanguageLinks`·`kr-language` 0건. 컴포넌트가 없다 | `apps/web` Grep |
| 시험 도우미 자리 | 인수 시험은 루트 `test/acceptance/`·`integration_test/acceptance/`(QA 소유). 엔지니어 시험 도우미는 `apps/web/test-support/`(예: `result-app-server.ts` 의 `resultAppServer`). 앞 에픽 인수 도우미 `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` 의 `renderUrl`, `tc-helpers.ts` 의 `stubEnvs`·`metadataOf`, `constants.ts` 의 `ENV_OPS = { ENABLED_LOCALES: "ko,en" }` | Glob |

### QA 에게 넘길 값

`impl/TASK-0a.md` 에 아래 네 칸을 표로 둔다. TASK-0d 가 고정 파일로 옮긴다.

| 칸 | 쓰는 TC | 내용 |
|---|---|---|
| 공유 화면 넷의 상자·props·수단·받는 쪽 주소 | TC-012·013·017(`share-links.json`) | 화면마다 상자 컴포넌트 경로, 그 화면이 넘기는 props(시험용 값), 있는 수단(공유·링크 복사·카카오톡), 감쌀 바깥 요소, 두 언어의 받는 쪽 주소 |
| 틀 문구 선택자 T03·T06·T07 | TC-006(`template-selectors.json`) | 참고용·오락용 안내, 유형 링크 묶음, 다른 체계·비교 목록을 찾는 선택자. 그 요소가 없는 페이지 종류는 「없음」 |
| 겹침 앞 기준 수 | 판정 기록 | 언어별 겹침 묶음 수와 다시 쓸 문단 수 |
| 영어 판 없는 한국어 해설 글 | TC-021 | slug 하나. 없으면 「없음」 |

## 4. 스텁 기본값

| 심볼 | 스텁 |
|---|---|
| ADR 이 값을 정한 상수(`SHARE_SURFACES`·`SHARE_MARKER_PARAM`·`ENTRY_VIEW_SESSION_KEY`·`RELATED_READING_MIN`·`BODY_DOM_ATTR`·`TEMPLATE_DOM_ATTR`·`BODY_PARAGRAPH_TAGS`·`RELATED_READING_UX_KEYS`·`RELATED_READING_TITLE`) | ADR 값 |
| `PAGE_KIND_LOCALES` | 모든 종류 `'enabled'`(타입 기본값). `listPublicPages` 는 아직 읽지 않는다. 지금 `listPublicPages` 가 이미 뽑기·유형 허브를 한국어만 내므로, ADR 값(`['ko']`)을 스텁에 두면 TC-002 가 스텁에서 green 이 된다 |
| `checkSitemapUrl` | `[{ url: view.url, reason: 'status', detail: 'stub' }]`. 지금 앱 응답이 이미 판정을 지나면 빈 배열 스텁으로는 TC-001 이 거짓 green 이 된다 |
| `checkHreflangSet` | 입력 map 의 첫 키로 `[{ url, reason: 'hreflang_status', detail: 'stub' }]`(map 이 비면 빈 배열). 같은 까닭이다(TC-003) |
| `runIndexCheck` | `[{ url: '', reason: 'status', detail: 'stub' }]` 로 풀리는 Promise. 같은 까닭이다(TC-001) |
| `SEARCH_ENGINE_HOSTS`·`SEARCH_APP_REFERRERS` | 빈 배열 |
| `CLUSTER_RELATED` | `{ ko: {}, en: {} }` |
| `withShareMarker`·`stripShareMarker` | 입력 그대로 |
| `shareMarkerOf`·`classifyEntry`·`entryLang`·`entryPageType`·`entryViewParams` | `null` |
| `shareClickMethodOf` | `'link'` |
| `isSearchEngineReferrer` | `false` |
| `entryBeaconStep` | `'drop'` |
| `EntryViewBeacon`·`RelatedReadingBlock` | `null` |
| `ShareViewTracker` | `children` 을 그대로 돌려준다 |
| `hreflangLinksOf`·`bodyParagraphsOf`·`paragraphOverlaps`·`metadataAlternatesFromRegistry`·`languageLinksFor`·`listClusterPages`·`relatedReadingFor`·`validateClusterRelated` | 빈 배열 |
| `normalizeParagraphText` | 입력 그대로 |
| `clusterRefKey` | `` `${kind}:${slug}` `` |
| `guidePageElement`·`systemGuidePageElement`·`comparePageElement` | 지금 라우트를 그대로 그린다(1.2절) |
| 공유 묶음 셋의 `surface?` | 타입에만 있고 읽지 않는다 |
