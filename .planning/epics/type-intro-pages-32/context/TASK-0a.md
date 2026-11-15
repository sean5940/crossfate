# TASK-0a 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 승인본 원문을 옮긴 사본이다. 인용은 원문 그대로이고 S4a 주는 「S4a 주」 로 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0032-type-pages-systems-hub.md | 13e6939b3aa8d175990f0e6d4f59817ee75fb156 |
| epics/type-intro-pages-32/test-plan.md | 149b143478b8a21cba54b2ba685ff7c82d27c520 |
| epics/type-intro-pages-32/ux/screens/UX-type-intro-pages-32-01.md | 4129b10e4f174f2ee3c077f2428fdb5cc1ea60c9 |
| epics/type-intro-pages-32/ux/screens/UX-type-intro-pages-32-02.md | a59912ce569b7bc4fc37b855ed82699dc0e4dc83 |
| epics/type-intro-pages-32/ux/keys.md | 04ede3b7c1cdd221d4906a5dbb6aa3b645953adb |

## 1. ADR-0032 2.1 표(체계와 값)

원본: `decisions/adr/0032-type-pages-systems-hub.md` 2.1 (git_blob `13e6939b3aa8d175990f0e6d4f59817ee75fb156`)

> | 체계 id | 체계 이름(화면) | 값 | 값 이름 꼴 | 값을 내는 곳 |
> |---|---|---|---|---|
> | `saju` | 사주 | 일간 10(갑·을·병·정·무·기·경·신·임·계) | `일간 갑목`·`일간 을목`·`일간 병화`·`일간 정화`·`일간 무토`·`일간 기토`·`일간 경금`·`일간 신금`·`일간 임수`·`일간 계수` | 엔진의 일주 천간(출생 시각 없는 입력). ADR-0033 의 `computePillars(input).day` 가 분기점 main 에 있으면 그 일주의 천간이다. 유형 계산(`computeAxes`)이 읽는 기둥과 같은 값이어야 한다 |
> | `western` | 서양 점성술 | 별자리 12 | `양자리`~`물고기자리` | 엔진의 태양 별자리 |
> | `numerology` | 수비학 | 생명수 | `생명수 <n>`. n 의 집합은 엔진의 생명수 함수가 내는 값 그대로(마스터 수를 두는지는 TASK-0a 가 적는다) | 엔진의 생명수 |
> | `thai` | 태국 점성술 | 태어난 요일 7 | `일요일`~`토요일` | 생년월일의 요일(KST 달력 날짜. 수요일 밤 나눔은 출생 시각이 필요해 두지 않는다) |

## 2. ADR-0032 6절 공개 API 시그니처

원본: 같은 ADR 6절 (git_blob `13e6939b3aa8d175990f0e6d4f59817ee75fb156`)

> 경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `TypeKey`·`TYPE_KEYS`·`computeAxes`·`BirthInput` 은 ADR-0026 6절, `PublicPage`·`PublicPageKind`·`listPublicPages`·`publicPageSlugs`·`faqItemsFor`·`FaqItem`·`FAQ_DOM_ATTRS`·`faqPageJsonLd`·`webPageJsonLd`·`JsonLdScript` 는 ADR-0009 6절, `birthInputPath`·`conventionsCopyCheck`·`CopyCheck`·`GuideIndexLink` 는 ADR-0010 6절, `publicPath` 는 ADR-0021, `trackEvent`·`trackEventThen`·`TrackOnMount`·`AnalyticsEventParamMap` 은 ADR-0024·0029 6절이다. UX Key 는 `data-ux-key` 에 `ux.type_intro_pages_32.<NN>.<element>` 를 단다.

```text
apps/web/server/type-pages/system-values.ts   // 순수. 엔진 함수를 부른다(이름은 TASK-0a)
  export type SystemId = 'saju' | 'western' | 'numerology' | 'thai'
  export const SYSTEM_ORDER: readonly ['saju', 'western', 'numerology', 'thai']
  export const SYSTEM_NAMES_KO: Readonly<Record<SystemId, string>>   // '사주' | '서양 점성술' | '수비학' | '태국 점성술'
  export type SystemValueId = string   // saju: 'gap'|'eul'|'byeong'|'jeong'|'mu'|'gi'|'gyeong'|'sin'|'im'|'gye', western: 'aries'…'pisces', numerology: 생명수 문자열, thai: 'sun'…'sat'
  export const SYSTEM_VALUE_IDS: Readonly<Record<SystemId, readonly SystemValueId[]>>   // 2.1 표 순서
  export const SYSTEM_VALUE_LABELS_KO: Readonly<Record<SystemId, Readonly<Record<SystemValueId, string>>>>   // '일간 정화' | '물병자리' | '생명수 7' | '화요일'
  export const SYSTEM_VALUE_SHORT_KO: Readonly<Record<SystemId, Readonly<Record<SystemValueId, string>>>>   // '정화' | '물병자리' | '7' | '화요일'. 풀이 검증용
  export function allSystemValueLabelsKo(system: SystemId): readonly string[]   // AC-type-intro-pages-32-001 의 「값 이름 목록」
  export function systemValuesOf(input: BirthInput): Readonly<Record<SystemId, SystemValueId>>

apps/web/server/type-pages/type-profiles.ts
  export const TYPE_PROFILE_SCAN: { readonly from: '1950-01-01'; readonly to: '2009-12-31'; readonly genders: readonly [null, 'female', 'male'] }
  export const TYPE_EXAMPLE_SCAN_FIRST: { readonly from: '1985-01-01'; readonly to: '2004-12-31' }
  export const LEADING_LIFT_MIN = 1.25
  export const LEADING_VALUE_MAX = 2
  export const TYPE_EXAMPLE_MAX = 2
  export const TYPE_PROFILES_PATH: string   // 'apps/web/content/type-pages/type-system-profiles.generated.json'
  export interface SystemValueStat { value: SystemValueId; share: number; lift: number }   // 소수 넷째 자리
  export interface TypeExample { date: string; gender: 'female' | 'male' | null }   // date 'YYYY-MM-DD'. gender 는 성별 없이 이 유형이 나오지 않을 때만
  export interface TypeProfile { typeKey: TypeKey; inputs: number; systems: Readonly<Record<SystemId, readonly SystemValueStat[]>>; leading: Readonly<Record<SystemId, readonly SystemValueId[]>>; examples: readonly TypeExample[] }
  export interface TypeProfilesFile { version: 1; scan: typeof TYPE_PROFILE_SCAN; totalInputs: number; maxLiftBySystem: Readonly<Record<SystemId, number>>; types: Readonly<Record<TypeKey, TypeProfile>> }
  export function scanBirthInputs(scan?: typeof TYPE_PROFILE_SCAN): Iterable<BirthInput>   // 날짜 오름차순 × genders 순서. 출생 시각·출생지는 비움
  export function chooseLeading(stats: readonly SystemValueStat[]): readonly SystemValueId[]   // 2.1 끌림 규칙
  export function buildTypeProfiles(compute?: (input: BirthInput) => TypeKey): TypeProfilesFile   // 기본 compute 는 computeAxes(input).typeKey
  export function serializeTypeProfiles(file: TypeProfilesFile): string   // 키 정렬, 들여쓰기 2, 끝 개행
  export function getTypeProfiles(): TypeProfilesFile   // 생성 파일을 import 해 낸다. 시험은 vi.mock 으로 대체할 수 있다
  export function typeProfile(typeKey: TypeKey): TypeProfile
  export function exampleBirthInput(example: TypeExample): BirthInput   // 날짜·성별만 채운 입력
  export function formatTypeExampleLine(example: TypeExample): string   // '1992년 2월 11일생' (+ ' 여성' | ' 남성')
  export function parseTypeExampleLine(text: string): TypeExample   // 위 꼴. 공백 접기 뒤 읽는다. 꼴이 아니면 throw

apps/web/scripts/content/build-type-profiles.ts
  CLI 인자: (없음) | --check   // 없음: 생성 파일을 쓴다. --check: 다시 계산해 바이트가 다르면 종료 1. maxLiftBySystem < 1.1 인 체계가 있으면 표준 오류에 'weak_system <id> <maxLift>' 한 줄(종료 코드에 영향 없음)

apps/web/content/type-pages/type-system-profiles.generated.json   // TypeProfilesFile. 손으로 고치지 않는다

apps/web/content/type-pages/type-pages.ko.ts
  export interface TypePageCopy { systems: Readonly<Record<SystemId, string>>; faq: readonly [FaqItem, FaqItem] }
  export const TYPE_PAGE_COPY_KO: Readonly<Record<TypeKey, TypePageCopy>>
  export interface TypePageUiCopy {
    ctaLabel: '내 유형 확인하기'; systemsHeading: '이 유형을 이루는 네 가지 풀이'; systemsLead: string; systemsCtaLead: string
    exampleHeading: '이 유형이 나오는 생년월일 예시'; exampleLead: string; faqHeading: '자주 묻는 질문'; faqFixed: FaqItem
    hubLink: '32가지 유형 모두 보기'; hubTitle: '사주·별자리·수비학·태국 점성술로 본 32가지 유형'; hubLead: string
    genderFemale: '여성'; genderMale: '남성'
  }   // 값은 UX-type-intro-pages-32-01·02·03 3절 표와 글자까지 같다
  export const TYPE_PAGE_UI_COPY_KO: TypePageUiCopy

apps/web/server/type-pages/type-page-content.ts
  export function typeKeyForSlug(slug: string): TypeKey | null   // publicPageSlugs('type') 와 TYPE_KEYS 를 잇는다
  export function typePageSlug(typeKey: TypeKey): string
  export function typePagePath(typeKey: TypeKey): string   // publicPath('ko', '/type/' + slug)
  export function typeIndexPath(): string   // publicPath('ko', '/type') = '/type'
  export function typePageHeading(typeKey: TypeKey): string   // 지금 한국어 유형 페이지 h1 글. publicPageHeading 과 같은 값
  export function typeTagline(typeKey: TypeKey, locale: 'ko'): string   // 지금 한국어 유형 페이지 한 줄 소개
  export interface TypeSystemRow { system: SystemId; name: string; valueLabels: readonly string[]; body: string }
  export function typeSystemRows(typeKey: TypeKey): readonly TypeSystemRow[]   // SYSTEM_ORDER 순서 넷. valueLabels 는 leading 의 SYSTEM_VALUE_LABELS_KO
  export function typeSystemValueLine(row: TypeSystemRow): string   // valueLabels.join(', ')
  export function typeFaqItems(typeKey: TypeKey): readonly FaqItem[]   // [faq[0], faq[1], TYPE_PAGE_UI_COPY_KO.faqFixed]
  export function typePageTitle(typeKey: TypeKey): string   // 2.3 메타 꼴. 레이아웃 뒷붙이 앞
  export function typePageDescription(typeKey: TypeKey): string
  export function validateTypePageCopy(copy?: Readonly<Record<TypeKey, TypePageCopy>>, profiles?: TypeProfilesFile): readonly string[]   // 2.2 규칙. '<typeKey>: <이유>'
  export function typePageCopyViolations(copy?: Readonly<Record<TypeKey, TypePageCopy>>, check?: CopyCheck): readonly { typeKey: TypeKey | null; field: string; rule: string; detail: string }[]   // typeKey null 은 UI 고정 문구

apps/web/server/type-pages/ux-key.ts
  export const TYPE_INTRO_UX_KEYS: {
    readonly pageTitle: 'ux.type_intro_pages_32.01.page_title'; readonly ctaTop: 'ux.type_intro_pages_32.01.cta_top'
    readonly systemsSection: 'ux.type_intro_pages_32.01.systems_section'; readonly systemsHeading: 'ux.type_intro_pages_32.01.systems_heading'
    readonly systemItem: 'ux.type_intro_pages_32.01.system_item'; readonly systemName: 'ux.type_intro_pages_32.01.system_name'
    readonly systemValue: 'ux.type_intro_pages_32.01.system_value'; readonly systemBody: 'ux.type_intro_pages_32.01.system_body'
    readonly ctaSystems: 'ux.type_intro_pages_32.01.cta_systems'; readonly exampleSection: 'ux.type_intro_pages_32.01.example_section'
    readonly exampleHeading: 'ux.type_intro_pages_32.01.example_heading'; readonly exampleItem: 'ux.type_intro_pages_32.01.example_item'
    readonly faqSection: 'ux.type_intro_pages_32.01.faq_section'; readonly faqHeading: 'ux.type_intro_pages_32.01.faq_heading'
    readonly faqItem: 'ux.type_intro_pages_32.01.faq_item'; readonly faqQuestion: 'ux.type_intro_pages_32.01.faq_question'
    readonly faqAnswer: 'ux.type_intro_pages_32.01.faq_answer'; readonly ctaBottom: 'ux.type_intro_pages_32.01.cta_bottom'
    readonly typeHubLink: 'ux.type_intro_pages_32.01.hub_link'
    readonly hubTitle: 'ux.type_intro_pages_32.02.page_title'; readonly hubList: 'ux.type_intro_pages_32.02.type_list'
    readonly hubTypeLink: 'ux.type_intro_pages_32.02.type_link'; readonly hubTypeName: 'ux.type_intro_pages_32.02.type_name'
    readonly homeHubLink: 'ux.type_intro_pages_32.03.hub_link'
  }
  export type TypeCtaPosition = 'top' | 'systems' | 'bottom'
  export const TYPE_CTA_UX_KEY: Readonly<Record<TypeCtaPosition, string>>   // top → ctaTop, systems → ctaSystems, bottom → ctaBottom

apps/web/components/type-pages/TypeSystemsSection.tsx   // 서버 컴포넌트
  export function TypeSystemsSection(props: { rows: readonly TypeSystemRow[] }): JSX.Element   // section(systems_section) > h2(systems_heading) + p + ul > li(system_item) > h3(system_name) + p(system_value) + p(system_body)
apps/web/components/type-pages/TypeCtaLink.tsx   // 'use client'
  export function TypeCtaLink(props: { typeKey: TypeKey; position: TypeCtaPosition; href: string; variant: 'primary' | 'outline' }): JSX.Element   // a(data-ux-key=TYPE_CTA_UX_KEY[position]). 단순 클릭: preventDefault 뒤 trackEventThen('type_cta_click', { type_key, cta_position }, () => location.assign(href)). 보조 키·가운데 버튼: trackEvent 만, 기본 동작 그대로
apps/web/components/type-pages/TypeSystemsCta.tsx   // 서버 컴포넌트
  export function TypeSystemsCta(props: { typeKey: TypeKey; href: string }): JSX.Element   // p(systemsCtaLead) + TypeCtaLink(systems, outline). 네 체계 절 바로 뒤
apps/web/components/type-pages/TypeExamplesSection.tsx   // 서버 컴포넌트
  export function TypeExamplesSection(props: { examples: readonly TypeExample[] }): JSX.Element | null   // 비면 null. section(example_section) > h2 + p + ul > li(example_item, formatTypeExampleLine)
apps/web/components/type-pages/TypeFaqSection.tsx   // 서버 컴포넌트. details 를 쓰지 않는다
  export function TypeFaqSection(props: { items: readonly FaqItem[] }): JSX.Element   // section(faq_section, data-faq-list) > h2(faq_heading) + ul > li(faq_item, data-faq-item) > h3(faq_question, data-faq-question) + p(faq_answer, data-faq-answer)
apps/web/components/type-pages/TypeIndexLink.tsx   // 서버 컴포넌트
  export function TypeIndexLink(props: { uxKey: 'ux.type_intro_pages_32.01.hub_link' | 'ux.type_intro_pages_32.03.hub_link'; className?: string }): JSX.Element   // a(href=typeIndexPath(), 글 '32가지 유형 모두 보기')
apps/web/components/type-pages/TypeIndexList.tsx   // 서버 컴포넌트
  export function TypeIndexList(): JSX.Element   // h1(02.page_title) + p + ul(02.type_list) > li > a(02.type_link, href=typePagePath) > span(02.type_name) + span(한 줄 소개) + svg(aria-hidden). TYPE_KEYS 순서 32줄

apps/web/app/[locale]/type/page.tsx   // 새 라우트. 허브
  export async function generateMetadata({ params }): Promise<Metadata>   // ko 만: title = hubTitle, description = hubLead, alternates = alternatesMetadata(findPublicPage('type_index'), 'ko')
  export default async function TypeIndexPage({ params }): Promise<JSX.Element>   // locale !== 'ko' 면 notFound(). TypeIndexList + JsonLdScript(webPageJsonLd)

// 고치는 기존 파일(시그니처는 그대로, 내는 것만 는다)
apps/web/app/[locale]/type/[slug]/page.tsx
  generateMetadata: locale 'ko' 면 title = typePageTitle, description = typePageDescription. en 은 그대로
  본문(ko 만): 2.3 순서. TrackOnMount(key=typeKey, event 'type_page_view', params { type_key }). faqItemsFor 반환값 하나를 TypeFaqSection 과 faqPageJsonLd 에. webPageJsonLd 의 description 은 같은 변수
apps/web/app/[locale]/page.tsx   // 홈. ko 면 GuideIndexLink 바로 다음 형제로 <TypeIndexLink uxKey='ux.type_intro_pages_32.03.hub_link' className={GuideIndexLink 와 같은 클래스} />
apps/web/server/seo/public-pages.ts
  export type PublicPageKind = /* 기존 값(ADR-0009, ADR-0035 가 먼저 들어오면 'omikuji' 포함) */ | 'type_index'
  listPublicPages: 유형 32개 바로 앞에 { key: 'type_index', kind: 'type_index', slug: null, paths: ko → '/type', lastModified: null }. ko 가 꺼지면 없음
apps/web/server/seo/faq-items.ts
  faqItemsFor(page, 'ko'): page.kind === 'type' 이면 typeFaqItems(typeKeyForSlug(page.slug)). 다른 페이지·언어판은 지금 그대로
apps/web/server/seo/llms-txt.ts   // 종류 목록을 그대로 두어 type_index 를 담지 않는다
apps/web/lib/analytics/events.ts
  export interface AnalyticsEventParamMap { /* 기존 그대로 */ type_page_view: { type_key: TypeKey }; type_cta_click: { type_key: TypeKey; cta_position: TypeCtaPosition } }
  ANALYTICS_EVENT_PARAMS: type_page_view → ['type_key'], type_cta_click → ['type_key', 'cta_position']
  ANALYTICS_EVENT_PARAM_VALUES: type_cta_click → { cta_position: ['top', 'systems', 'bottom'] }   // type_key 는 기존 ANALYTICS_PARAM_VALUES.type_key
apps/web/lib/copy/haeyo.ts   // listKoreanScreenSentences 출처에 TYPE_PAGE_COPY_KO·TYPE_PAGE_UI_COPY_KO 를 더한다

// 시험(비인수, 필수 게이트)
apps/web/server/type-pages/__tests__/type-pages.test.ts
  it: 'type profile examples resolve'   // 생성 파일의 모든 예시가 exampleBirthInput → computeAxes 로 그 유형
  it: 'type page copy is valid'   // validateTypePageCopy() 가 빈 배열
  it.each: 'type page copy <typeKey>' · it: 'type page copy ui' · it: 'type page copy target count'   // typePageCopyViolations
  it: 'type example line round trip'   // parseTypeExampleLine(formatTypeExampleLine(x)) === x
```

S4a 주: TASK-0a 가 이 가운데 무엇을 실제로 채우고 무엇을 스텁으로 두는지는 `tasks/TASK-0a.md` 2절이다. 비인수 단위 시험 파일은 TASK-1 이 쓴다(지금 쓰면 CIC-0001 이 red 다).

## 3. ADR-0032 2.6 이벤트 원문

원본: 같은 ADR 2.6 (git_blob `13e6939b3aa8d175990f0e6d4f59817ee75fb156`)

> - ADR-0024·0027·0029 의 `AnalyticsEventParamMap` 에 둘을 더한다: `type_page_view → { type_key: TypeKey }`, `type_cta_click → { type_key: TypeKey; cta_position: TypeCtaPosition }`. `ANALYTICS_EVENT_PARAMS` 는 `['type_key']`·`['type_key', 'cta_position']` 이다. `type_key` 의 허용 값은 기존 `ANALYTICS_PARAM_VALUES.type_key`(`TYPE_KEYS`) 그대로이고 `cta_position` 은 `ANALYTICS_EVENT_PARAM_VALUES.type_cta_click.cta_position = ['top', 'systems', 'bottom']` 로 이벤트별 값 표에 둔다(ADR-0029 2.12). 값이 셋 밖이면 `sanitizeEventParams` 가 보내지 않는다. 그래서 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`) 밖의 매개변수는 이 둘뿐이다(AC-type-intro-pages-32-007).

## 4. 고정 문구

원본: `UX-type-intro-pages-32-01.md` 3절 (git_blob `4129b10e4f174f2ee3c077f2428fdb5cc1ea60c9`) 의 「(고정)」 줄

> | 버튼 세 자리(고정) | 내 유형 확인하기 |
> | 네 체계 절 제목(고정) | 이 유형을 이루는 네 가지 풀이 |
> | 네 체계 절 안내(고정) | 같은 생년월일을 네 가지 풀이가 어떻게 읽는지 모았어요. 아래 값을 가진 사람에게서 이 유형이 자주 나와요. |
> | 체계 이름 1(고정) | 사주 |
> | 체계 이름 2(고정) | 서양 점성술 |
> | 체계 이름 3(고정) | 수비학 |
> | 체계 이름 4(고정) | 태국 점성술 |
> | 체계 절 뒤 안내(고정) | 내 생년월일로는 네 풀이가 어디서 겹치는지 확인해 보세요. |
> | 예시 절 제목(고정) | 이 유형이 나오는 생년월일 예시 |
> | 예시 절 안내(고정) | 계산에 넣으면 이 유형이 나오는 지어낸 날짜예요. 같은 날 태어나도 성별에 따라 다른 유형이 나올 수 있어요. |
> | FAQ 제목(고정) | 자주 묻는 질문 |
> | FAQ 질문 3(고정) | 내 유형은 어떻게 확인하나요? |
> | FAQ 답 3(고정) | 생년월일을 넣으면 내 유형과 네 가지 풀이를 무료로 볼 수 있어요. 성별은 넣지 않아도 돼요. |
> | 허브 링크(고정) | 32가지 유형 모두 보기 |

원본: `UX-type-intro-pages-32-02.md` 3절 (git_blob `a59912ce569b7bc4fc37b855ed82699dc0e4dc83`)

> | 제목 | 사주·별자리·수비학·태국 점성술로 본 32가지 유형 |
> | 안내 | 생년월일 하나를 네 가지 풀이로 읽고 32가지 유형 가운데 하나로 묶어요. 유형을 누르면 그 유형이 나오는 일간·별자리·생명수·요일을 볼 수 있어요. |
> | 유형 한 줄 소개 | 그 유형 페이지의 한 줄 소개와 같은 문장(새로 쓰지 않는다) |

S4a 주: `TypePageUiCopy` 의 칸 대응은 `systemsLead` = 네 체계 절 안내, `systemsCtaLead` = 체계 절 뒤 안내, `exampleLead` = 예시 절 안내, `faqFixed` = FAQ 질문·답 3, `hubLead` = 허브 안내다.

## 5. TASK-0a 확인 항목과 S4a 가 이미 본 Source 값

ADR-0032 N절 원문(git_blob `13e6939b3aa8d175990f0e6d4f59817ee75fb156`):

> - Source 를 읽지 못해 가정으로 둔 것(S4a TASK-0a 가 확인해 이 절에 적는다): 네 체계 값을 내는 엔진 함수 이름과 네 값이 유형 판정 입력에 드는지(2.1, 들지 않으면 S4 멈춤), 생명수 값 집합(마스터 수 유무), `BirthInput` 의 성별 값 이름과 출생 시각·출생지를 비운 꼴, `computeAxes`·`TYPE_KEYS` 의 실제 이름, 유형 slug 목록과 유형 키를 잇는 기존 자리, 지금 한국어 유형 페이지의 `h1`·한 줄 소개·「내 유형 확인하기」 버튼 자리와 `href`, 한국어 유형 페이지가 공통 FAQ(`lib/faq.ts`)를 보이는지, 기존 FAQ 컴포넌트 이름, 홈 `GuideIndexLink` 의 자리와 클래스, `/type` 경로에 기존 라우트·이동 규칙이 있는지, `ANALYTICS_PARAM_VALUES.type_key` 가 `TYPE_KEYS` 인지, `conventionsCopyCheck` 의 진입 함수, `PublicPageKind` 로 `switch` 하는 코드, 홈·seo-geo-aeo 시험 가운데 링크 목록·종류 목록·FAQ 페이지 집합을 글자로 견주는 것, epic-20261102 GA4 TC 의 실행기, main 의 CIC-0002 에 리포트 단계가 있는지, 생성 스크립트 첫 실행 시간, 체크리스트 경로.

S4a 가 epic root base(main `521b13f5`)에서 본 값(워커가 다시 확인한다):

| 항목 | 본 값 |
|---|---|
| `computeAxes`·`TYPE_KEYS`·`TypeKey` | `packages/axes/src/index.ts:134`, `packages/axes/src/keys.ts:15·21`(`TypeKey = string`). `@crossfate/narrate` 도 `TYPE_KEYS` 를 다시 낸다 |
| 체계별 원시 값 | `packages/axes/src/index.ts` 가 `@crossfate/engines` 의 `computeBirthReadings` 를 부르고 `readings.saju.raw`·`thai.raw`·`western.raw`·`numerology.raw` 를 축별 규칙(`rules/<체계>.ts`)에 넘긴다. 일간·태양 별자리·생명수·요일이 각 규칙에서 쓰이는지는 워커가 규칙 파일로 확인한다 |
| 유형 페이지 | `apps/web/app/[locale]/type/[slug]/page.tsx`. `h1` = `found.type.name`, 한 줄 소개 = `found.type.blurb`(그 아래 `scene`·`shownAs` 줄이 더 있다). slug 는 `toSlug(typeNames(locale)[key].name)`(`@/lib/typeSlug`) |
| 「내 유형 확인하기」 | 다섯 절 뒤 안내 카드(`cardAccent`) 안 `Link`(`localePath(locale, "/birth")`, 글 `ui.typePage.cta`). 그림·소개 바로 아래가 아니다 → ADR-0032 2.3 대로 지우고 `cta_bottom` 이 맡는다(TASK-1) |
| 유형 페이지 FAQ | 없다. `faqItemsFor` 는 `kind === 'home'` 만 FAQ 를 낸다(`apps/web/server/seo/faq-items.ts:14`) |
| `/type` 라우트 | 없다(`app/[locale]/type/` 아래는 `[slug]` 뿐) |
| `PublicPageKind` | `"home" \| "system" \| "compare" \| "type" \| "legal" \| "guide_index" \| "guide"`(`public-pages.ts:15`) |
| 홈 `GuideIndexLink` | `apps/web/app/[locale]/page.tsx:101` `{guideLinkLang && <GuideIndexLink lang={guideLinkLang} />}`, `HomeDashboard` 바로 뒤, 첫 `section`(whyTitle) 앞 |
| `birthInputPath`·`conventionsCopyCheck` | `apps/web/server/guides/guide-routing.ts:14`, `apps/web/server/guides/guide-copy.ts:97` |
| `homePageElement` | `apps/web/components/home/home-page-element.ts:17` |
| 이름 겹침 | 기존 `typePagePath(locale, typeSlug)` 가 `apps/web/server/result-view/assemble.ts:201` 에 있다. ADR-0032 의 `typePagePath(typeKey)` 는 `server/type-pages/type-page-content.ts` 라 모듈이 다르다(테스트 계획 N절 확인 요청 2). 시험은 모듈 경로를 밝혀 불러온다 |
| 시험 도구 | `renderWithConsent`(`test/acceptance/epic-20261102/support/consent-render.ts:27`), `installGtagProbe`(`apps/web/lib/analytics/__tests__/gtag-probe.ts:43`), `TYPE_SLUGS`(`integration_test/acceptance/seo-geo-aeo/support/constants.ts:49`) |
| ADR-0033·0034·0035 | `computePillars`·`pathGroupOf`·`omikuji` 가 이 base 에 없다 |
| CIC-0002 | `.github/workflows/ci.yml` 에 JSON 리포터와 `ultra-acceptance-report` 업로드가 이미 있다(`if-no-files-found: ignore`). 이 에픽은 workflow 를 바꾸지 않는다 |
| 생성 스크립트 실행 | 저장소 Node 는 22.23.4(`.nvmrc`, 타입 걷기 기본). 웹 코드는 `@/` 별칭과 워크스페이스 TS 를 import 해 맨 `node` 로 돌지 않을 수 있다. 실행 꼴을 정해 `impl/TASK-0a.md` 에 적는다 |

## 6. 테스트 계획 1절 공통 규칙·4절

원본: `epics/type-intro-pages-32/test-plan.md` (git_blob `149b143478b8a21cba54b2ba685ff7c82d27c520`)

> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0032 6절과 거기서 가리키는 앞 ADR) |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 페이지 기본 export·`generateMetadata`·`app/sitemap.ts`·`app/robots.ts` 기본 export 와 순수 함수를 부르고 반환값·렌더 HTML 을 본다. HTML 은 `react-dom/server` 의 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `TYPE_INTRO_UX_KEYS`, `SYSTEM_ORDER`·`SYSTEM_NAMES_KO`·`allSystemValueLabelsKo`, `typeKeyForSlug`·`typePageSlug`·`typePageHeading`, `parseTypeExampleLine`·`exampleBirthInput`, `TYPE_PAGE_UI_COPY_KO`, ADR-0026 `TYPE_KEYS`·`computeAxes`, ADR-0009 `faqItemsFor`·`FAQ_DOM_ATTRS`·`publicPageSlugs`, ADR-0010 `conventionsCopyCheck`·`CopyCheck` |
> | widget | jsdom 에서 페이지 요소를 `@testing-library/react` 로 렌더하고 누른 뒤 GA4 기록과 `location.assign` 기록을 본다 | ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`trackEventThen`·`ANALYTICS_HANDOFF_TIMEOUT_MS`·`ANALYTICS_EVENT_PARAMS`, epic-20261102 테스트 계획 1절 「동의 문맥」 의 `renderWithConsent`, `TYPE_CTA_UX_KEY`·`TypeCtaPosition` |
>
> 공통 규칙:
>
> - Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.type_intro_pages_32.` 를 붙인 문자열이다(예: `01.cta_top` = `ux.type_intro_pages_32.01.cta_top`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수로 두고, 그 TC 가 쓰는 Key 가 `TYPE_INTRO_UX_KEYS` 의 같은 값과 글자 그대로 같은지 그 TC 안에서 먼저 본다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다).
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
> - 운영 주소: `process.env.NEXT_PUBLIC_SITE_URL` 을 `PROD_ORIGIN = 'https://crossfate.example'` 로 정하고 끝에서 되돌린다(seo-geo-aeo 테스트 계획 1절과 같다).
> - 켜진 언어: 영어 페이지를 렌더하는 TC 는 `vi.stubEnv('ENABLED_LOCALES', 'ko,en')` 로 정하고 `vi.unstubAllEnvs()` 로 되돌린다. 그 밖은 정하지 않는다. 색인 장치 표지가 아직 코드에 있으면 seo-geo-aeo 테스트 계획 1절 「표지」 와 같이 열린 값으로 모듈 대체한다.
> - 유형 목록: `TYPE_KEYS` 길이가 32 인지 본다. slug 는 seo-geo-aeo 테스트 계획 1절과 같은 출처의 `TYPE_SLUGS`(기존 slug 목록 모듈)를 읽고 길이가 32 인지 본다. slug 마다 `k = typeKeyForSlug(slug)` 가 null 이 아니고 `typePageSlug(k) === slug` 이며 32 slug 의 `k` 가 `TYPE_KEYS` 와 같은 집합인지 본다. 아래 「유형 키 K 의 페이지」 는 이 짝이다.
> - 페이지 렌더: `await TypePage({ params: Promise.resolve({ locale, slug }) })`(기존 `app/[locale]/type/[slug]/page.tsx` 기본 export)를 `renderToStaticMarkup` 으로 HTML 로 만든다. 허브는 새 `app/[locale]/type/page.tsx` 기본 export 를 `{ locale }` 으로 부른다. `notFound()` 를 던지면 404, 던지지 않으면 200 으로 본다(not-found 판정은 seo-geo-aeo 테스트 계획 1절 「페이지 렌더」 와 같다). JSON-LD 는 `script[type="application/ld+json"]` 의 `textContent` 를 `JSON.parse` 해 모은다.
> - 글 접기: `norm(s)` 는 공백 문자 연속을 `' '` 하나로 접고 앞뒤 공백을 뗀 값이다. 화면 글은 모두 `norm(textContent)` 로 견준다.
> - 경로: `pathOf(href)` 는 `decodeURI(new URL(href, PROD_ORIGIN).pathname)` 이고 끝 `/` 하나를 뗀다(뿌리는 그대로). 주소는 `pathOf` 값이 글자 그대로 같은지로 견주고 부분 문자열로 찾지 않는다. 그래서 `/type` 과 `/type/<slug>` 는 다른 주소다.
> - 체계 값 이름 목록(테스트 안 독립 상수, 구현의 목록을 쓰지 않는다):
>   - `SAJU_LABELS` = `일간 갑목`·`일간 을목`·`일간 병화`·`일간 정화`·`일간 무토`·`일간 기토`·`일간 경금`·`일간 신금`·`일간 임수`·`일간 계수`(10, ADR-0032 2.1 표).
>   - `WESTERN_LABELS` = `양자리`·`황소자리`·`쌍둥이자리`·`게자리`·`사자자리`·`처녀자리`·`천칭자리`·`전갈자리`·`사수자리`·`염소자리`·`물병자리`·`물고기자리`(12). ADR-0032 표는 양끝(`양자리`~`물고기자리`)만 적었다. TASK-0a 가 ADR N절에 적은 표기가 이 상수와 다르면(예: `궁수자리`) 그 기록을 따라 이 상수만 고친다.
>   - `NUMEROLOGY_LABEL` = 정규식 `^생명수 [1-9][0-9]?$`(값 집합은 엔진이 정한다, ADR-0032 2.1).
>   - `THAI_LABELS` = `일요일`·`월요일`·`화요일`·`수요일`·`목요일`·`금요일`·`토요일`(7).
>   - 체계 이름 `SYSTEM_NAMES` = `사주`·`서양 점성술`·`수비학`·`태국 점성술`(이 차례).
> - 고정 문구: 정본은 UX-type-intro-pages-32-01·02·03 3절 표다. 그 TC 가 쓰는 고정 문구(버튼 글 `내 유형 확인하기`, 허브 링크 글 `32가지 유형 모두 보기`, 허브 제목 `사주·별자리·수비학·태국 점성술로 본 32가지 유형`)를 테스트 상수로 두고 `TYPE_PAGE_UI_COPY_KO` 의 같은 칸과 글자 그대로 같은지 먼저 본다.
> - 생년월일 입력 경로: 한국어 생년월일 입력의 공개 경로는 `/birth` 다(epic-20261102 테스트 계획 TC-epic-20261102-003 의 `publicPath('ko', '/birth')`). 테스트 상수 `BIRTH_KO = '/birth'` 로 둔다.
> - 재미용 고지: TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 한국어 유형 페이지를 렌더해 바닥 재미용 고지 문장을 뽑고 테스트 상수 `FUN_NOTICE_KO` 로 커밋한다(이 에픽은 그 문장을 바꾸지 않는다, keys.md N절).
> - GA4 대역: 이벤트를 보는 widget TC 는 epic-20261102 테스트 계획 1절 「GA4 대역」·「동의 문맥」·「이동」 을 그대로 쓴다. 동의가 granted 인 경우는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 동의 전·거부는 대역 대신 실제 `renderWithConsent(element, { locale, initialConsent })` 로 돌리고 「GA4 요청」 을 그 절의 (ㄱ)·(ㄴ)·(ㄷ) 합으로 센다. 「사용자 정의 매개변수」 는 이벤트 매개변수에서 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키다. `window.location.assign` 은 `vi.spyOn` 으로 바꿔 인자와 차례를 GA4 기록과 한 배열에 쌓는다.

S4a 주: lite 라 TASK-0b 가 없고, 이 저장소의 인수 시험 경로가 QA 소유라 인수 테스트는 TASK-0d(QA)가 쓴다. 위 「TASK-0b」 는 TASK-0d 로 읽는다. 「TASK-0a 가 ADR N절에 적은 기록」 은 `impl/TASK-0a.md` 의 확인 기록이다. 「재미용 고지」 는 유형 페이지 파일 밖(레이아웃 바닥)에 있을 수 있다. TASK-0a 가 렌더 범위를 정해 `impl/TASK-0a.md` 에 적고 TASK-0d 가 그 범위로 `FUN_NOTICE_KO` 를 뽑는다. 이 절은 TASK-0a 에는 시험 머리 단언이 견줄 공용 값을 정하는 근거이고 TASK-0d 에는 시험 작성 규칙이다.

4절 원문:

> - 테스트 루트: integration TC(001~006)는 `integration_test/acceptance/type-intro-pages-32/`, widget TC(007~009)는 `test/acceptance/type-intro-pages-32/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0032 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - 실행기: vitest. integration TC 파일 머리에 `// @vitest-environment node`, widget TC 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - TC-type-intro-pages-32-006 의 자식 프로세스는 같은 저장소의 vitest CLI 를 `process.execPath` 로 띄운다. CIC-0002 와 같은 job 안이라 같은 판의 도구를 쓴다. 자식이 돌리는 파일은 CIC-0002 본 실행에서도 돌므로 결과가 갈리면 시간대·전역 상태 의존 결함이다.
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. 생년월일 예시 계산은 기준 시각을 읽지 않는다(ADR-0032 7절 전제). CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0032 7절). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘기고, 켜진 언어와 운영 주소는 1절대로 시험 안에서 정하고 되돌린다.
> - 외부 호출: 운영 GA4·운영 검색 도구·네트워크에 닿지 않는다. 생성 파일 `type-system-profiles.generated.json` 은 커밋된 파일을 그대로 읽고 시험이 날짜 범위를 훑지 않는다(ADR-0032 2.1).
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

## 7. TC 원문

TC-001~009 원문은 `context/TASK-1.md` 4절(001·002·003·004·007·008·009)과 `context/TASK-2.md` 3절(005·006)에 있다. 아홉을 모두 TASK-0d 가 쓴다. 이 task 는 그 TC 들의 머리 단언이 견줄 공용 값(Key 상수·체계 값 이름 목록·고정 문구·유형 slug 짝·이벤트 두 줄·유형 페이지 허브 링크)을 실제 값으로 둔다.
