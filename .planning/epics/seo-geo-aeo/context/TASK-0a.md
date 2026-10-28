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
  - .planning/epics/seo-geo-aeo/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# seo-geo-aeo 설계 사본 — 웨이브 2 에서 바뀐 6절 시그니처와 지금 코드의 차이

S4b 워커는 Product 를 읽지 못한다. 이 파일은 S3 재승인본 ADR 넷의 6절 가운데 웨이브 1 뒤에 바뀌거나 새로 생긴 시그니처 원문과, S4a 세션이 epic root 작업 사본에서 확인한 지금 코드와의 차이를 옮긴다. 원문과 다르면 원문이 이긴다. 웨이브 1 의 6절 사본은 git 이력(이 파일의 앞 판)에 있고, 웨이브 1 TASK-0a 가 확인한 Source 대응은 `impl/TASK-0a.md` 「S」·「L」 표가 정본이다. 바뀌지 않은 모듈은 epic root 에 머지된 코드가 기준이다.

## 1. 입력 sha256

| 문서 | sha256 |
|---|---|
| Product `decisions/adr/0009-public-page-registry-and-indexing.md` | `5ddfb5e0e41ebfef87782af93b21427500112e87f2285c96f5599173ba2e0dcf` |
| Product `decisions/adr/0010-guide-articles-source-and-routing.md` | `9f9c6f5e1c94bb68f53a3287b4f4a8230dcd23a2a77b5773bb6d6d92def59f51` |
| Product `decisions/adr/0011-deployment-and-operator-records.md` | `d11bcadb124fa86e2986db04b840d4259ae38f39d6b904c4c2c9d3d72cd3dca1` |
| Product `decisions/adr/0021-english-locale-and-paid-block.md` | `d03e1baa07f99abe1b152d6178c47dab8fb725e13f7969e08fa8e428b1709692` |
| Product `epics/seo-geo-aeo/test-plan.md` | `0e48e76b67166d62fcd91dbb5bbc944ddd065aa49f5a3114275f54b4adc0f6a4` |

ADR-0010 6절은 웨이브 1 사본과 같다(바뀐 것은 2절 서술과 N절뿐). 이 파일에 옮기지 않는다.

## 2. 바뀌거나 새로 생긴 6절 시그니처 원문

### 2.1 ADR-0009(Q-seo-geo-aeo-20 답, `WebSite.url`, FAQ 표지)

```text
apps/web/server/seo/site-origin.ts
  export function siteRootUrl(): string   // absoluteUrl('/'). 운영 주소 origin 의 URL 꼴. WebSite.url·Organization.url·organizationRef().url 이 이 값

apps/web/server/seo/public-pages.ts
  // PublicPage.key 는 'home' | 'system:<slug>' | 'compare:<slug>' | 'type:<slug>' | 'legal:<slug>' | 'guide_index' | 'guide:<slug>'
  export function publicPageSlugs(kind: 'system' | 'compare' | 'type'): readonly string[]   // 기존 slug 목록(기존 순서). 등록표와 시험의 기대 개수가 같은 목록을 읽는다(Q-seo-geo-aeo-20)
  export function countPublicPages(locale: SiteLocale, env?: Readonly<Record<string, string | undefined>>): number   // listPublicPages(env) 가운데 paths 에 locale 이 있는 항목 수
  export function isPrivatePath(pathname: string): boolean   // splitPublicPath 의 rest 가 '/<segment>/…' 꼴

apps/web/server/seo/json-ld.ts
  export function websiteJsonLd(input: { locale: SiteLocale; description: string }): string   // url 은 언어와 상관없이 siteRootUrl(). description·inLanguage 만 언어마다 다르다
  export interface FaqItem { question: string; answer: string }   // 화면에 보이는 텍스트(태그를 뗀 것). lib/faq.ts 에서 바꾸는 어댑터는 faq-items.ts 의 faqItemsFor

apps/web/server/seo/faq-items.ts
  export function faqItemsFor(page: PublicPage, locale: SiteLocale): readonly FaqItem[] | null   // 그 언어판 화면에 보이는 FAQ(lib/faq.ts 를 읽어 화면 순서대로). FAQ 를 보이지 않는 페이지·언어판이면 null. 빈 배열을 내지 않는다. 페이지는 이 값 하나를 FAQ 컴포넌트와 faqPageJsonLd 에 넘긴다
  export function listFaqPages(locale: SiteLocale, env?: Readonly<Record<string, string | undefined>>): readonly PublicPage[]   // listPublicPages(env) 가운데 paths 에 locale 이 있고 faqItemsFor 가 null 이 아닌 항목. 등록표 순서
  export const FAQ_DOM_ATTRS: { readonly list: 'data-faq-list'; readonly item: 'data-faq-item'; readonly question: 'data-faq-question'; readonly answer: 'data-faq-answer' }   // 기존 FAQ 컴포넌트가 다는 표지. 값은 빈 문자열. UX Key 가 아니다
  export function normalizeFaqText(text: string): string   // 공백 문자 연속을 ' ' 하나로 접고 앞뒤 공백을 뗀다. 화면 텍스트와 JSON-LD 문자열을 이 값으로 비교한다

// 고치는 기존 파일
apps/web/app/[locale]/page.tsx   // 홈
  본문: faqItemsFor 가 null 이 아니면 그 값으로 faqPageJsonLd 블록과 FAQ 컴포넌트
<기존 FAQ 컴포넌트>   // 이름과 경로는 TASK-0a 가 N절에 적는다
  props 로 faqItemsFor 의 반환값(readonly FaqItem[])을 받는다. lib/faq.ts 를 직접 읽지 않는다. FAQ_DOM_ATTRS 의 속성 넷을 단다. 보이는 문구·순서·접힘 여부는 그대로
```

ADR-0009 2절 부연 요지(원문): 체계 해설·비교는 slug 마다 등록표 항목 하나다. 공개 페이지 수는 고정 개수가 아니라 "유형 32 + 체계 해설 slug 수 + 비교 slug 수 + …" 로 등록표가 센다. 홈의 `WebSite.url`·`Organization.url` 은 켜진 언어 어느 홈에서나 `siteRootUrl()` 하나이고 영어 홈에서도 `<운영 주소>/en` 을 쓰지 않는다. FAQ 묶음 바깥 요소에 `data-faq-list`, 질문·답 한 쌍마다 `data-faq-item`, 질문 글 요소에 `data-faq-question`, 답 글 요소에 `data-faq-answer`(값은 모두 빈 문자열). FAQ 답이 마크업을 담으면 `text` 에는 화면에 보이는 텍스트를 넣는다.

### 2.2 ADR-0021(Q-seo-geo-aeo-21 답: 결제 화면 전용 주소 없음)

```text
apps/web/server/paid-sale/paid-entry.ts
  export interface PaidEntrySite { page: 'home' | 'type' | 'system' | 'compare' | 'birth' | 'result' | 'match' | 'invite' | 'guide'; module: string; selector: string }   // module 은 Source 상대 경로, selector 는 그 페이지 결제 화면 요소(구매 버튼·결제 폼)의 CSS 선택자
  export const PAID_ENTRY_SITES: readonly PaidEntrySite[]   // TASK-0a 가 Source 에서 채운다. 적어도 result·match
  export const CHECKOUT_LINK_PATTERNS: readonly RegExp[]   // 결제 화면으로 가는 링크의 href 꼴(결제 폼 자리 앵커 '#…' 와 그 자리를 여는 쿼리 등). 결제 화면 전용 route 는 없다(Q-seo-geo-aeo-21). TASK-0a 가 기존 링크로 채운다. 없으면 빈 배열
  export function isCheckoutHref(href: string): boolean   // 절대·상대 주소 모두 받아 CHECKOUT_LINK_PATTERNS 로 본다
  export function countPaidEntryPoints(root: ParentNode): number   // PAID_ENTRY_SITES 의 selector 에 맞는 요소 수 + unlockReport 를 action 으로 쓰는 form 수 + isCheckoutHref 인 a[href] 수. 겹친 요소는 한 번만 센다. 영어 응답 0, 한국어 결과·궁합 응답 1 이상(AC-seo-geo-aeo-042)

apps/web/test-support/locale-flows.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export function unlockReportFormForTest(input: { product: PremiumProduct; subjectId: string; locale: string | null }): FormData   // 운영 결제 시작 폼과 같은 칸. locale null 이면 그 칸을 빼고 만든다
  export interface UnlockReportObservation { result: FormState; purchasesCreated: number; providerCalls: number }
  export function runUnlockReportForTest(input: { formData: FormData; seed?: readonly PurchaseRecord[] }): Promise<UnlockReportObservation>
    // 운영 unlockReport 를 createMemoryPurchaseStore(seed)(ADR-0001)와 결제 대행사 대역 아래에서 한 번 부른다.
    // purchasesCreated 는 부른 뒤 구매 기록 수 - 부르기 전 수, providerCalls 는 대역이 받은 호출 수. 끝에서 대체를 되돌린다.
    // AC-seo-geo-aeo-042: locale 'en' 이면 result 에 checkout 이 없고 error 가 'paid_locale_closed', purchasesCreated 0, providerCalls 0. locale 'ko' 는 지금 결과 그대로
```

걷힌 것: `CHECKOUT_PAGE_PATTERNS`, `checkoutPagePath`, 결제·계약 내용 페이지의 `notFound()`. ADR-0021 2절 원문: "결제 화면은 개인 결과·궁합 페이지 안의 폼이고 따로 여는 route 가 없다. 이 에픽은 그런 route 를 만들지 않고 404 로 둘 결제 경로도 없다. 결제 복귀 route 는 고치지 않는다." `PremiumProduct`·`FormState`·`unlockReport`·`PurchaseRecord`·`createMemoryPurchaseStore` 는 ADR-0001 6절의 것이다.

### 2.3 ADR-0011(영어 운영 확인·운영 기록)

```text
apps/web/server/seo-ops/records.ts   // 순수 함수. 마크다운 표를 읽는다
  export interface QueryResearchRow { slug: string; lang: 'ko' | 'en'; targetQuery: string; source: string; researchedOn: IsoDate }
  export function parseQueryResearch(markdown: string): readonly QueryResearchRow[]
  export type MetricId = 'indexed_pages' | 'ai_cited_queries' | 'search_clicks' | 'search_visits'
  export type Instrument = 'google_search_console' | 'naver_search_advisor' | 'ai_citation_check' | 'cloudflare_web_analytics'
  export const METRIC_ROWS: readonly { metric: MetricId; instrument: Instrument }[]   // 여섯 쌍(AC-seo-geo-aeo-026 순서)
  export interface WeeklyValueRow { phase: 'baseline' | 'after'; metric: MetricId; instrument: Instrument; weekStart: IsoDate; weekEnd: IsoDate; value: number; measuredOn: IsoDate }
  export interface WeeklyAverageRow { phase: 'baseline' | 'after'; metric: MetricId; instrument: Instrument; average: number }
  export interface AiCitationRow { phase: 'baseline' | 'after'; weekStart: IsoDate; query: string; engine: 'chatgpt' | 'perplexity'; cited: '예' | '아니오'; citedRef: string; askedOn: IsoDate }
  export interface FunnelRow { weekStart: IsoDate; guideVisits: number | '볼 수 없음'; birthInputFromGuide: number | '볼 수 없음'; resultFromBirthInput: number | '볼 수 없음'; screens: string }
  export interface JudgmentRow { metric: MetricId; instrument: Instrument; baselineAverage: number; afterAverage: number; judgment: Judgment; judgedOn: IsoDate; note: string }
  export interface DeployRow { name: 'A' | 'B' | 'indexing_off' | 'indexing_on' | 'locales_change'; commit: string; finishedAt: string; indexing: 'off' | 'on'; locales: string }
  export interface EnglishCheckRow { check: 'page' | 'paid_entry' | 'result_flow'; url: string; status: number | null; htmlLang: string; headingMatched: boolean | null; paidEntryCount: number | null; by: 'script' | 'browser'; checkedOn: IsoDate }
  export interface EnglishVisitRow { weekStart: IsoDate; weekEnd: IsoDate; value: number; measuredOn: IsoDate }
  export interface EnglishJudgmentRow { afterAverage: number; judgment: Judgment; judgedOn: IsoDate; note: string }
  export interface ToolRow { tool: 'google_search_console' | 'naver_search_advisor'; origin: string; verification: '확인됨' | '미확인'; verifiedOn: IsoDate; sitemapUrl: string; sitemapStatus: string; submittedOn: IsoDate | '' }
  export interface EdgeSettingRow { setting: string; value: string; checkedOn: IsoDate }
  export interface CrawlerCheckRow { userAgent: string; url: string; status: number; titleFound: boolean; checkedOn: IsoDate }
  export interface SeoRecords { queries: readonly QueryResearchRow[]; deploys: readonly DeployRow[]; tools: readonly ToolRow[]; edge: readonly EdgeSettingRow[]; crawler: readonly CrawlerCheckRow[]; robotsMatch: { matched: boolean; checkedOn: IsoDate } | null; weekly: readonly WeeklyValueRow[]; averages: readonly WeeklyAverageRow[]; citations: readonly AiCitationRow[]; funnel: readonly FunnelRow[]; judgments: readonly JudgmentRow[]; englishChecks: readonly EnglishCheckRow[]; englishVisits: readonly EnglishVisitRow[]; englishJudgment: EnglishJudgmentRow | null }
  export function parseSeoRecords(files: { queryResearch: string; opsLog: string; metrics: string }): SeoRecords
  export interface RecordProblem { file: 'query-research.md' | 'ops-log.md' | 'metrics.md'; line: number | null; ac: string; message: string }
  export function checkSeoRecords(records: SeoRecords, opts: { stage: 'baseline' | 'deployed' | 'judged'; firstCommitOf?: (slug: string, lang: 'ko' | 'en') => IsoDate | null }): readonly RecordProblem[]

apps/web/scripts/ops/seo-english-smoke.ts   // 운영자 CLI. AC-seo-geo-aeo-038·042 운영 주소 부분
  사용: ... seo-english-smoke.ts --origin <운영 주소> [--result-path <영어 개인 결과 공개 경로>]
  대상: listPublicPages({ ENABLED_LOCALES: 'ko,en' }) 의 영어판 전부(약관은 뺀다), 영어 생년월일 입력(birthInputPath('en')), --result-path 를 주면 그 개인 결과
  내는 것: 페이지마다 상태·<html lang>·맨 위 제목이 publicPageHeading(해설 글은 글 제목)과 같은지, 홈·생년월일 입력·개인 결과의 countPaidEntryPoints(0 기대). ops-log.md 「영어 확인」 표 줄 꼴. 어긋남이 있으면 1
  export function englishSmokeTargets(resultPath?: string): readonly { check: EnglishCheckRow['check']; path: string; expectedHeading: string | null }[]   // 순수 함수. 대상 수는 등록표의 영어판 수(약관 제외) + 생년월일 입력 1 + 결과 경로를 주면 1

.planning/epics/seo-geo-aeo/ops-log.md
  ## 영어 확인   표 열: check | url | status | html_lang | heading_matched | paid_entry_count | by | checked_on   // 해당 없는 칸은 '-'
.planning/epics/seo-geo-aeo/metrics.md
  ## 영어 유입   표 열: week_start | week_end | value | measured_on
  ## 영어 판정   표 열: after_average | judgment | judged_on | note
```

ADR-0011 6절의 나머지 기록 표 열(배포·검색 도구·앞단 설정·크롤러 확인·robots 대조·미리보기, 주별 값·주 평균·AI 인용·이어짐·판정)은 웨이브 1 판과 같다. 실행 방법은 웨이브 1 확인(L12)대로 `node apps/web/scripts/ops/<이름>.ts` 이고 `tsx` 를 들이지 않는다.

## 3. 지금 코드와의 차이(S4a 세션이 2026-10-28 epic root 작업 사본에서 확인)

| 원문 심볼 | 지금 코드 | 웨이브 2 TASK-0a | 몸체를 채우는 task |
|---|---|---|---|
| `siteRootUrl` | 없음 | 스텁(`''`) | TASK-9 |
| `publicPageSlugs` | 없음. 등록표는 이미 `system:<slug>`·`compare:<slug>` 로 slug 마다 항목을 낸다(`public-pages.ts:48-58`). 출처는 `SYSTEM_SLUGS`(`lib/systemGuide.ts`), `getMessages('ko').compares`, `typeNames('ko')`+`toSlug`(`lib/typeSlug.ts`) | 실제 몸체(아래 4절 예외) | TASK-0a |
| `countPublicPages` | 없음 | 스텁(`0`) | TASK-9 |
| `isPrivatePath` | 앞 조각이 지원 언어면 떼고 본다(`public-pages.ts:98-103`). `/ko/result/x` 도 참이다 | 바꾸지 않는다 | TASK-7 이 TC-009 판정 비교에서 어긋나면 `splitPublicPath` 로 맞춘다 |
| `websiteJsonLd` | `url` 이 그 언어 홈의 대표 주소(`json-ld.ts:45-56` `homeUrl`) | 바꾸지 않는다 | TASK-9 |
| `faq-items.ts` 넷 | 파일 없음. 홈만 FAQ 를 보인다. 홈 `page.tsx` 가 `getFaq(locale)` 를 직접 읽어 JSON-LD(`page.tsx:74`)와 화면(`page.tsx:175-` 인라인 `details > summary`·`details > p`)에 쓴다. 별도 FAQ 컴포넌트가 없다 | `FAQ_DOM_ATTRS` 는 원문 값, `faqItemsFor` 는 `null`, `listFaqPages` 는 `[]`, `normalizeFaqText` 는 `''` | TASK-9 |
| `CHECKOUT_LINK_PATTERNS` | 없음. 옛 `CHECKOUT_PAGE_PATTERNS`·`checkoutPagePath` 스텁이 있다(`paid-entry.ts:14-23`) | 새 상수는 `[]`. 옛 둘은 지우지 않고 `@deprecated` 주석만 단다(웨이브 1 인수 테스트가 import 할 수 있다) | TASK-6(옛 둘도 TASK-6 이 지운다) |
| `UnlockReportObservation`·`runUnlockReportForTest` | 없음 | 스텁(`{ result: {} as FormState, purchasesCreated: 0, providerCalls: 0 }` 꼴의 타입 기본값) | TASK-6 |
| `englishSmokeTargets` | `(): readonly { path: string }[]`(원문과 다름) | 원문 시그니처로 바꾸고 `[]` | TASK-8 |
| `records.ts` 타입 | `EnglishCheckRow` 가 `item`·`result`·`checkedOn`, `SeoRecords` 가 `edgeSettings`·`englishJudgments` 등 원문과 다른 칸(`records.ts:65-118`) | 2.3 원문 칸으로 맞춘다. 함수 몸체는 스텁 그대로 | TASK-8 |

## 4. 웨이브 2 스텁 규칙

- 새 함수 몸체는 타입 기본값(빈 문자열·빈 배열·`null`·0·`false`)이다. 새 상수 가운데 값이 설계에 글자로 정해진 것(`FAQ_DOM_ATTRS`)은 그 값이다. 웨이브 1 규칙과 같다.
- 예외 하나: `publicPageSlugs` 는 기존 slug 목록을 기존 순서 그대로 낸다. 테스트 계획 1절이 모든 slug 기반 TC 의 머리에서 `publicPageSlugs(kind)` 가 기존 목록과 같은지 먼저 본다. 빈 배열이면 웨이브 1 에서 green 이던 TC(014·015 등, done task 몫)가 모두 red 가 되어 그 TC 를 다시 맡을 todo task 가 없다. 이 함수는 기존 목록을 읽기만 해 동작을 바꾸지 않는다(웨이브 1 의 `LEGACY_*` 와 같은 자리다).
- `countPublicPages` 는 일부러 스텁(0)이다. TC-001·057·062 가 이 값으로 기대 개수를 맞춘다. 실제 값이면 TC-057 처럼 done task 로 이미 동작이 맞는 TC 가 TASK-0b 에서 바로 green 이 되어 red-first 를 깨뜨릴 수 있다.
- 몸체가 이미 있는 함수(`websiteJsonLd`·`isPrivatePath`·`listPublicPages` 등)와 페이지·컴포넌트는 고치지 않는다.

## 5. TASK-0a 가 PR 본문 대응표에 더 적을 것

웨이브 1 대응표(`impl/TASK-0a.md`)에 이미 있는 행은 다시 확인만 하고, 아래는 새로 적는다. 행마다 값과 검색 명령·출력을 적는다.

- 결제 화면으로 가는 링크의 실제 `href` 표본(테스트 계획 TC-061 의 `CHECKOUT_HREF_SAMPLES`). 웨이브 1 확인 S5 의 `#paywall` 앵커(`Paywall.tsx:55`·`actions.ts:108`)가 `a[href]` 로 나오는 곳이 있는지, `?pay=failed` 처럼 결제 자리를 여는 쿼리가 링크로 나오는지. `CHECKOUT_LINK_PATTERNS` 권고 값.
- `PAID_ENTRY_SITES` 권고 행(웨이브 1 L8 의 `section#paywall`·`[data-gender-pick]`·궁합 `Paywall`·`StickyBuyBar`)과 `unlockReport` 를 action 으로 쓰는 form 을 렌더 HTML 에서 고르는 방법(서버 액션 폼의 숨은 칸 이름).
- FAQ 를 보이지 않는 유형 페이지가 있는지(테스트 계획 N절 3, TC-012 의 대조 페이지 `F`). 홈 밖에 FAQ 를 보이는 공개 페이지가 없음을 다시 확인한다.
- 홈 FAQ 를 그리는 자리(`page.tsx` 인라인인지 컴포넌트인지)와 TASK-9 가 컴포넌트로 꺼낼 때의 이름 권고.
- `runUnlockReportForTest` 의 결제 대행사 대역 자리(웨이브 1 L3 의 `paymentAdapter()`, `lib/purchase.ts:186`)와 구매 기록 수를 셀 방법.
- `confirmPayment`(`actions.ts:167`)와 결제 복귀 GET(`/api/payment/return/...`)이 영어 locale 을 받는 길. ADR-0021 은 결제 복귀 route 를 고치지 않는다고 적었고 `confirmPayment` 는 적지 않았다. 고치지 않고 사실만 적는다.

## N. Notes

- 이 파일은 S4a 가 쓴다. S4b 워커는 이 파일을 고치지 않고 확인 결과를 PR 본문 대응표와 `impl/TASK-0a.md` 에 남긴다. ADR N절에 옮기는 일은 PO·사람 몫이다.
- 웨이브 1 판(2026-10-28 첫 S4a)의 6절 전체 사본과 Source 대응 3절은 이 파일의 git 이력에 있다.
