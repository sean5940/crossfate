# global-launch 설계 사본 — ADR-0014 2·6절 원문

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. 원문과 다르면 원문이 이긴다. Source 대응은 `context/TASK-0a.md` 4절이다.

## 1. 출처

| Product 경로 | 입력 사본 sha256 |
|---|---|
| decisions/adr/0014-english-locale-and-common-legal-edition.md | 083d6afd1ebc388ecd438ded9714786650d12e65bbe1ecad214d98ca84b19a8c |

## 2. 2절 Decision

**결정**: `isLocaleEnabled('en')` 은 스위치 `GLOBAL_LAUNCH` 를 읽고, 진입 미들웨어는 로케일 없는 경로에서만 `pickEntryLocale(acceptLanguage)` 의 값으로 같은 페이지의 로케일 경로로 보내며, 약관 페이지는 로케일 en 이면 판 `GLOBAL.en` 을 고르고, 리포트·궁합 유료 항목·무료 결과 문장 원천은 끝 인자 `locale`(기본 `'ko'`)을 받는다.

부연:

- 로케일 켜기: `AppLocale = 'ko' | 'en'`. `enabledLocales()` 는 스위치가 켜져 있으면 `['ko', 'en']`, 꺼져 있으면 `['ko']` 다. 스위치가 꺼져 있을 때 로케일 en 경로는 이 에픽 전 동작(꺼진 로캘 처리) 그대로다. 정적 생성 페이지(유형·체계 해설·체계 비교 등)는 빌드 때 `enabledLocales()` 로 경로를 만들므로 스위치는 빌드 값이기도 하다. 그래서 켜고 끄는 일은 환경 값을 바꾼 빌드·배포다(ADR-0015).
- 첫 진입 언어(`pickEntryLocale`, 순수 함수): 1) 헤더가 없거나 앞뒤 공백을 뗀 값이 빈 문자열이면 `ko`(REQ-global-launch-024) 2) 쉼표로 나눈 항목마다 언어 태그와 `q`(없으면 1, 0~1 밖이나 숫자가 아니면 그 항목을 버림)를 읽고 `q = 0` 항목은 버린다 3) 남은 항목이 없으면 브라우저 언어가 없는 것으로 보고 `ko` 4) `q` 가 가장 높은 항목, 같으면 헤더에 먼저 나온 항목이 브라우저 언어다(PRD 용어집 browser_language) 5) 그 태그의 첫 조각을 소문자로 바꿔 `ko` 이면 `ko`, 아니면 `en`(REQ-global-launch-021). `*` 도 `ko` 가 아니므로 `en` 이다. AC-global-launch-027 의 넷은 차례로 en, en, ko, ko 다(`en-US;q=0.5,ko;q=0.9` 는 ko 의 q 가 더 높다).
- 진입 미들웨어: 경로 첫 조각이 켜진 로케일이 아닌 요청(로케일 없는 경로)만 `/<locale><경로>` 로 보낸다. 질의 문자열은 그대로 붙인다. 응답에 `Vary: Accept-Language` 와 `Cache-Control: private, no-store` 를 단다. 같은 주소의 이동이 한 언어로 CDN 에 굳지 않게 하려는 것이다. 로케일이 있는 경로는 Accept-Language 를 보지 않고 그대로 넘긴다(AC-global-launch-028). 스위치가 꺼져 있으면 `pickEntryLocale` 을 부르지 않고 이 에픽 전처럼 ko 로 보낸다. 이동 상태 코드는 이 에픽 전 ko 이동과 같은 값이다. 막는 나라 판정은 이 미들웨어보다 앞(Worker 진입점)이라 로케일 en 요청도 같은 차단 응답이다(REQ-global-launch-014, AC-global-launch-017).
- 문서 언어: 루트 레이아웃은 `<html lang={locale}>` 이다. 로케일 en 이면 `en` 이다(AC-global-launch-001·028).
- 문구 키 짝 맞춤(REQ-global-launch-003): `flattenMessageKeys(locale)` 이 `apps/web/i18n/<locale>/` 의 JSON 파일마다 `<파일 이름>.<점으로 이은 키 경로>` 를 낸다. 배열 원소는 `[n]` 으로 잇는다. `missingMessageKeys('ko', 'en')` 는 ko 에 있고 en 에 없는 키, `emptyMessageKeys('en')` 는 값이 빈 문자열(앞뒤 공백 뒤)인 키다(AC-global-launch-004). 사전을 읽는 함수는 en 에 키가 없을 때 ko 값으로 대신 채우지 않는다. 기존 사전 읽기에 ko 대체가 있으면 로케일 en 에서는 그 대체를 끈다.
- 리포트 자리와 결제 화면 문구: `getOpenStepMessages('en')`·`getOpenStepCheckoutMessages('en')` 이 en 사전 값을 낸다. 값은 UX-global-launch-02·04 3절 표다. 다른 로캘(`'xx'` 등)은 지금처럼 ko 다. open-to-unlock 사전 키는 ADR-0001·0004 가 `apps/web/messages/<locale>.json` 으로 가정했으나 실제 문구 파일 자리는 `apps/web/i18n/<locale>/*.json` 이다. 키 이름(`openStep.*`·`openStepCheckout.*`)은 그대로 두고 파일 자리만 실제 배치를 따른다(N절).
- 리포트·궁합 유료 항목·무료 결과 문장: ADR-0001 의 원천과 읽기 함수(`ReportContentSource.report`, `MatchPaidItemsSource.items`, `loadReportOutline`, `loadReportSectionTitles`, `loadReportSections`, `loadMatchPaidItems`, `getReportView`)에 끝 인자 `locale: AppLocale = 'ko'` 를 더하고, 열어보기 요청 본문과 `openReport` 입력에 `locale?`(기본 `'ko'`)을 더한다. 페이지와 `OpenStepReport` 가 화면 로케일을 넘긴다. 기존 호출과 테스트는 그대로 ko 로 돈다. 열람 시각 판정은 로케일을 보지 않는다. 무료 결과·궁합 문장도 같은 규칙으로 로케일을 받는다. 영어 문장 원천이 이미 있으면 그것을 쓰고, 없는 자리는 구현 task 가 영어 문장을 만들고 모델 검수 대상(ADR-0015 체크리스트)에 올린다.
- 공통 영어 약관 판: 판 이름 `GLOBAL.en`, 본문 파일 `apps/web/i18n/legal/GLOBAL.en.json`(KR.ko.json 과 같은 꼴의 문서 셋 배열: 이용약관·개인정보처리방침·환불 정책)과 이 에픽 문장 파일 `apps/web/i18n/legal/global-en-clauses.json` 둘이다. 약관 페이지는 로케일 en 이면 접속 나라를 보지 않고 늘 `GLOBAL.en` 을 고른다(REQ-global-launch-015, AC-global-launch-018). 로케일 ko 의 판 고르기는 이 에픽 전 그대로다. 공통 영어 판 환불 정책의 문의 방법 문장은 한국어 판과 같은 문의처 값(ADR-0013 `getRefundContact()`)을 글자 그대로 담는다. 결제 미확인 리포트 자리의 문의처 줄과 같은 값이어야 해서다(REQ-global-launch-025, UXDR-0014 2절). 다른 `<국가>.en` 판 파일은 로케일 en 이 꺼져 있어 운영에 나간 적이 없고 이 에픽 뒤에도 읽히지 않는다. 지우지 않는다.
- 공통 영어 판 페이지 마크업: 지금 판 본문 컨테이너에 `ux.global_launch.05.legal_body` 를 단다. 환불 정책 페이지에는 그 안에 ADR-0003 의 `OpenStepTermsSection` 을 영어 값(`getCommonEnglishTermsMessages()`)으로 그리고, 그 절의 끝(`clause_toc_preview` 뒤)에 결제 통화 그대로 환불 문장(`refund_same_currency`)을 둔다(UX-global-launch-05 default). 이를 위해 `OpenStepTermsSection` 에 선택 prop `children`(절 끝에 붙임)을 더한다. 기존 호출은 그대로다. 이용약관 페이지는 다른 조항 뒤에 준거법 머리말과 문장(`governing_law`)을 둔다(UX-global-launch-05 terms). 영어 값은 UX-global-launch-05 3절 표다. KR.ko 판 열어보기 약관 파일 둘(`open-step-terms.json`·`open-step-legal.json`)과 `getOpenStepTermsMessages` 는 바꾸지 않는다(ADR-0003 "Page 는 KR.ko 판을 고른 요청에서만 부른다").
- 결제 화면 약관 링크: 로케일 en 이면 `/en/legal/<slug>`(공통 영어 판), ko 면 이 에픽 전 링크다(REQ-global-launch-016, AC-global-launch-019). `legalHref(locale, slug)` 하나가 낸다.
- 첫 화면·생년월일 입력·초대·유형·체계 해설·체계 비교 페이지는 문구 파일과 콘텐츠 파일의 en 값으로 그리는 것 밖에 바뀌지 않는다(UX-global-launch-01·06). 이 에픽이 붙이는 Key(`ux.global_launch.01.*`·`03.partner_*`·`06.*`)는 기존 요소에 `data-ux-key` 만 단다.

## 3. 6절 공개 API 시그니처

경로 규칙은 ADR-0012 6절 머리와 같다. ADR-0001·0003 의 심볼에 더하는 인자·prop 은 모두 끝 선택 인자이고 기본값이 이 에픽 전 동작이다.

```text
apps/web/i18n/config.ts   // 기존 파일에 더한다
  export type AppLocale = 'ko' | 'en'
  export function isGlobalLaunchEnabled(): boolean   // 환경 값 GLOBAL_LAUNCH === 'on'(ADR-0015). 빌드와 런타임에 같은 값
  export function enabledLocales(): readonly AppLocale[]   // 켜짐 ['ko', 'en'], 꺼짐 ['ko']
  export function isLocaleEnabled(locale: string): locale is AppLocale

apps/web/i18n/entry-locale.ts
  export function pickEntryLocale(acceptLanguage: string | null | undefined): AppLocale   // 2절 1)~5). null·undefined·빈 문자열·공백만은 'ko'
  export function entryRedirectLocation(url: URL, acceptLanguage: string | null | undefined, globalLaunch: boolean): string | null
    // 경로 첫 조각이 켜진 로케일이면 null(이동 없음). 아니면 '/<locale>' + 경로 + 질의 문자열. globalLaunch 가 false 면 locale 은 늘 'ko'
  export const ENTRY_REDIRECT_HEADERS: Readonly<Record<string, string>>   // { Vary: 'Accept-Language', 'Cache-Control': 'private, no-store' }
// 기존 진입 미들웨어(경로는 TASK-0a 가 N절에 적는다)는 entryRedirectLocation 이 값을 내면 이 에픽 전 이동 상태 코드와 ENTRY_REDIRECT_HEADERS 로 응답한다

apps/web/i18n/message-keys.ts   // 시험과 운영 점검이 함께 쓴다. 파일 시스템을 읽는 Node 전용 모듈
  export function flattenMessageKeys(locale: AppLocale, root?: string): Promise<Map<string, unknown>>   // root 기본 apps/web/i18n. 키는 '<파일 이름(확장자 뺌)>.<키 경로>', 배열 원소는 '[n]'
  export function missingMessageKeys(from: AppLocale, to: AppLocale, root?: string): Promise<string[]>   // from 에 있고 to 에 없는 키. 정렬
  export function emptyMessageKeys(locale: AppLocale, root?: string): Promise<string[]>   // 문자열 값이고 trim 뒤 빈 키. 정렬

apps/web/components/open-step/messages.ts   // ADR-0001 의 것에 더한다
  export const OPEN_STEP_MESSAGES_EN: OpenStepMessages   // UX-global-launch-02 3절: tocHeading 'Contents', notice, anyoneOpensNotice, openButton 'Open report', opening 'Opening…', errorServer, errorOffline 와 글자 그대로 같다
  // getOpenStepMessages('en') 은 OPEN_STEP_MESSAGES_EN 과 같은 값(en 사전). 다른 없는 로캘은 지금처럼 ko
  // getMatchPaidItemsLabels('en') 은 기존 궁합 화면 en 사전 값

apps/web/components/open-step/checkout-messages.ts   // ADR-0004 의 것에 더한다
  export const OPEN_STEP_CHECKOUT_MESSAGES_EN: OpenStepCheckoutMessages   // UX-global-launch-04 3절 en 값(상품 제공 방법, 청약철회 안내, 누구나 열기 고지, 결제 확인 칸, 'Pay now')과 글자 그대로 같다
  export interface CheckoutSectionHeadings { deliveryHeading: string; withdrawalHeading: string }
  export function getCheckoutSectionHeadings(locale: AppLocale): CheckoutSectionHeadings   // en: 'How the report is delivered'·'Cancellation and refunds'. ko: 이 에픽 전 머리말

apps/web/server/open-step/report-content-source.ts   // ADR-0001 의 것을 바꾼다
  export interface ReportContentSource { report(product: PremiumProduct, subjectId: string, locale?: AppLocale): Promise<ReportContent | null> }   // locale 기본 'ko'
apps/web/server/open-step/match-paid-items-source.ts
  export interface MatchPaidItemsSource { items(subjectId: string, locale?: AppLocale): Promise<MatchPaidItems | null> }
apps/web/server/open-step/report-content.ts
  export function loadReportOutline(product: PremiumProduct, subjectId: string, locale?: AppLocale): Promise<{ title: string; toc: string[] }>
  export function loadReportSectionTitles(product: PremiumProduct, subjectId: string, locale?: AppLocale): Promise<string[]>
  export function loadReportSections(product: PremiumProduct, subjectId: string, locale?: AppLocale): Promise<ReportSection[]>
  export function loadMatchPaidItems(subjectId: string, locale?: AppLocale): Promise<MatchPaidItems | null>
apps/web/server/open-step/report-view.ts
  export function getReportView(product: PremiumProduct, subjectId: string, deps?: ReportViewDeps, locale?: AppLocale): Promise<ReportView>
apps/web/server/open-step/open-report.ts
  export function openReport(input: { product: PremiumProduct; subjectId: string; locale?: AppLocale }, request: Request, deps?: OpenReportDeps): Promise<OpenReportResult>
apps/web/app/api/open-step/open/route.ts
  // 요청 본문에 locale?: AppLocale 이 는다. 없거나 켜진 로케일이 아니면 'ko'
apps/web/components/open-step/OpenStepReport.tsx
  // OpenStepReportProps 에 locale?: AppLocale 이 는다. 요청 본문에 그대로 싣는다

apps/web/server/results/free-result-locale.ts
  // 무료 결과·궁합 문장을 만드는 기존 함수(경로·이름은 TASK-0a 가 N절에 적는다)는 끝 인자 locale?: AppLocale(기본 'ko')을 받는다. 접속 나라는 받지 않는다(ADR-0012 2절)

apps/web/i18n/legal/editions.ts
  export const COMMON_ENGLISH_LEGAL_EDITION = 'GLOBAL.en'
  export function pickLegalEdition(input: { locale: AppLocale; country: string | null }): string   // locale 'en' 이면 늘 COMMON_ENGLISH_LEGAL_EDITION. 'ko' 면 이 에픽 전 판 고르기 그대로(그 규칙을 이 함수로 옮긴다)
  export function legalHref(locale: AppLocale, slug: string): string   // '/<locale>/legal/<slug>'
  export const PRIVACY_SLUG: string   // 개인정보처리방침의 기존 slug. 값은 TASK-0a 가 옮긴다. 이용약관·환불 정책은 ADR-0003 의 TERMS_SLUG·REFUND_POLICY_SLUG

apps/web/i18n/legal/GLOBAL.en.json
  // KR.ko.json 과 같은 꼴의 문서 셋 배열(이용약관·개인정보처리방침·환불 정책). 지금 한국어 판 조항의 영어 판. 한글 글자가 없다. 환불 정책 본문에 getRefundContact()(ADR-0013) 값이 그대로 든다
apps/web/i18n/legal/global-en-clauses.json
  // 맨 위는 객체 하나. 키: openTerms(heading, clauseOpenStart, clauseRefundWindow, clauseTocPreview), refundSameCurrency, governingLawHeading, governingLaw. 값은 UX-global-launch-05 3절 표

apps/web/components/global-launch/common-english-legal.ts
  export interface CommonEnglishLegalMessages { openTerms: OpenStepTermsMessages; refundSameCurrency: string; governingLawHeading: string; governingLaw: string }
  export const COMMON_ENGLISH_LEGAL_MESSAGES: CommonEnglishLegalMessages   // global-en-clauses.json 과 엄격히 같은 값
  export function getCommonEnglishTermsMessages(): OpenStepTermsMessages   // COMMON_ENGLISH_LEGAL_MESSAGES.openTerms

apps/web/components/open-step/OpenStepTermsSection.tsx   // ADR-0003 의 것을 바꾼다
  export interface OpenStepTermsSectionProps { messages: OpenStepTermsMessages; children?: React.ReactNode }   // children 은 clause_toc_preview 뒤, section 안 끝에 붙는다

apps/web/components/global-launch/CommonEnglishLegalParts.tsx   // 훅이 없는 표시 컴포넌트
  export function LegalBody(props: { children: React.ReactNode }): JSX.Element   // div. Key ux.global_launch.05.legal_body. 공통 영어 판 세 페이지의 지금 판 본문 컨테이너
  export function RefundSameCurrencySentence(props: { text: string }): JSX.Element   // p. Key ux.global_launch.05.refund_same_currency
  export function GoverningLawClause(props: { heading: string; text: string }): JSX.Element   // section > h2(heading) + p(Key ux.global_launch.05.governing_law)

apps/web/components/global-launch/__tests__/locale-screens.tsx   // 시험 진입점(도움 모듈)
  export type GlobalLaunchPage = 'home' | 'birth' | 'result' | 'invite' | 'match' | 'type' | 'system' | 'compare' | 'terms' | 'privacy' | 'refund' | 'checkout_luck' | 'checkout_match'
  export const EN_PAGES_FOR_HANGUL_CHECK: readonly GlobalLaunchPage[]   // AC-global-launch-005 의 열네 화면에 해당하는 값 전부
  export interface LocalePageInput { page: GlobalLaunchPage; locale: AppLocale; country: string | null; params?: Record<string, string>; globalLaunch?: boolean }   // params 를 빼면 픽스처 결과·궁합·slug 를 쓴다
  export function localePageElement(input: LocalePageInput): Promise<JSX.Element>
    // 운영 route 가 렌더하는 루트 레이아웃(<html lang>)과 페이지를 saleContextFor(ADR-0012) 로 만든 SaleContext 와 함께 렌더한 요소. 결과를 renderToStaticMarkup 이나 render 에 넘긴다
  export function createFreeResultForTest(input: { birthDate: string; birthTime?: string; birthPlace?: string; locale: AppLocale }): Promise<{ resultId: string; path: string }>   // 운영 생년월일 제출 경로와 같은 서버 코드로 결과를 만들고 이동할 경로('/<locale>/result/<id>')를 돌려준다
  export function createMatchForTest(input: { inviterBirthDate: string; partnerBirthDate: string; locale: AppLocale }): Promise<{ inviteId: string; invitePath: string; matchId: string; matchPath: string }>
  export interface EntryRequestInput { url: string; acceptLanguage?: string | null; cfCountry?: string; globalLaunch?: boolean }   // acceptLanguage 가 undefined 면 헤더 없음, '' 면 빈 헤더. globalLaunch 기본 true
  export function entryResponseForTest(input: EntryRequestInput): Promise<Response | 'pass'>
    // 운영 Worker 진입점과 같은 순서로 막는 나라 판정 → withAccessCountryHeader(ADR-0012) → 진입 미들웨어(entryRedirectLocation)를 돌린다. 막힘·이동이면 그 Response, 페이지 렌더로 넘기면 'pass'. 페이지는 렌더하지 않는다
    // AC-global-launch-017 은 SA·QA·CN 에서 '/en' 과 '/ko' 의 Response 상태·본문이 같은지, 027·032 는 Location, 028 은 'pass' 와 localePageElement 의 lang 으로 본다
  export function hangulCount(text: string, exclude?: readonly string[]): number   // exclude 의 각 문자열을 text 에서 모두 뗀 뒤 한글 음절·자모(U+1100–11FF, U+3130–318F, U+AC00–D7A3) 수
  export function visibleText(root: ParentNode): string   // textContent 에 title·aria-label·placeholder·alt 속성 값을 줄바꿈으로 이은 글. script·style 안은 뺀다
```

## 4. 3절 리스크 표와 N절 요지(원문 옮김)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 기존 사전 읽기가 en 에 없는 키를 ko 로 채움 | 영어 화면에 한글이 나온다(REQ-global-launch-003) | AC-global-launch-004 키 짝 TC 와 AC-global-launch-005 의 한글 글자 수 0 렌더 TC |
| 영어 리포트·무료 결과 문장 원천이 없음 | 영어 화면에 한글 결과가 나오거나 구현 분량이 커진다 | S4a TASK-0a 가 결과·리포트 문장 원천에 영어가 있는지 확인해 N절에 적는다. 없으면 S4a 계획에 문장 작성 task 를 둔다 |
| 도시 검색 결과의 도시 이름이 한글 데이터 | 생년월일 입력 화면에 한글이 나온다 | TASK-0a 가 도시 데이터의 언어를 확인한다(UX-global-launch-01 N절). 한글뿐이면 S4a 에서 PO 질문으로 돌린다 |
| CDN 이 Vary 를 무시하고 로케일 없는 경로의 이동을 캐시 | 다른 언어 손님이 잘못된 로케일로 간다 | `Cache-Control: private, no-store` 를 함께 단다. 연기 테스트가 같은 주소를 두 Accept-Language 로 연속 요청한다 |
| 공통 영어 판의 준거법 문장이 강행규정 보호를 덮지 못함 | 해외 손님 분쟁 때 약관이 다투어진다(A-global-launch-05) | 운영자 확인을 배포 체크리스트 항목으로 둔다(ADR-0015). 받아들인 위험이다 |

- N절 요지: 공통 영어 판의 분쟁 관할 조항은 지금 한국어 판에 있으면 옮기고 없으면 더하지 않는다. 개인정보처리방침에 새 개인정보 항목을 더하지 않는다. `pickEntryLocale` 의 2)·3) 규칙은 PRD 용어집 browser_language 를 이은 읽기다. 영어 opengraph 이미지에 한글이 박혀 있으면 그대로 두고 S4a 에서 알린다.
- S4a 가 본 Source 와 다른 점(INDEX N절 상류 확인 요청 2·6): 진입 미들웨어가 없고 로케일 없는 경로는 rewrite 다. open-to-unlock 사전은 `apps/web/i18n/open-step.json`·`open-step-checkout.json` 이다.
