<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: seo-geo-aeo
task-id: TASK-9
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 홈 WebSite 주소를 운영 주소 하나로 바꾸고 FAQ 를 `faqItemsFor` 하나로 화면·JSON-LD 에 함께 넘기며 공개 페이지 수 셈을 둔다

## 판정 요약

- 만드는 것: TASK-0a 스텁 넷의 몸체를 채운다. `siteRootUrl()`(`absoluteUrl('/')`)과 `countPublicPages`(등록표에서 그 언어 경로가 있는 항목 수)와 `faqItemsFor`·`listFaqPages`·`normalizeFaqText` 다. 홈 `WebSite.url` 은 어느 언어 홈에서나 `siteRootUrl()` 로 바꾼다. 홈 FAQ 는 인라인 `details` 를 `FaqList` 컴포넌트로 꺼낸다. `faqItemsFor` 반환값 하나를 화면과 `homeJsonLdBlocks` 에 함께 넘기고 화면 FAQ 에 `data-faq-*` 속성 넷을 단다. 보이는 문구·순서·`details` 접힘은 그대로다.
- 지금 판정할 것:
  - task 2절은 테스트 파일을 제외하고 V4 는 diff 를 2절 경로와 impl 문서로 묶는다. 그런데 웨이브 1 단위 시험 `apps/web/server/seo/__tests__/json-ld.test.ts:91-94` 가 영어 `WebSite.url` 을 `${ORIGIN}/en` 으로 단언한다. `websiteJsonLd` 를 바꾸면 CIC-0001 의 `test` 명령이 실패해 V4 의 종료 코드 0 과 충돌한다. 이 문서는 그 단언 한 건을 새 결정(`${ORIGIN}/`)으로 고치는 일을 batch 1 에 넣는다. 원문 위치는 task 2절 「테스트 파일」 제외와 V4 다.
  - 같은 이유로 `faq-items.test.ts`(신규)와 `public-pages.test.ts` 한 건 추가를 batch 2 에 넣는다. null 판정과 공백 접기 규칙을 새로 쓰는 batch 라 impl-plan 규칙상 새 시험이 붙는다. 이 둘도 2절·V4 경계 밖이다.
  - 위 둘이 거절되면 V4 를 만족할 길이 없다. 옛 단언을 두면 test 가 실패하고 고치면 경계 밖이다. 그래서 무인 PR 은 draft 로 보낸다.
- 남은 위험:
  - V3 의 `rg -n "data-faq-(list|item|question|answer)" apps/web` 은 `faq-items.ts` 의 `FAQ_DOM_ATTRS` 에서도 넷이 모두 잡힌다. 이 문서는 "홈 FAQ 를 그리는 한 파일" 을 `FaqList.tsx` 로 읽고 거기에 리터럴 속성을 직접 단다. 두 파일에 넷이 있는 출력을 PR 본문에 그대로 붙인다.
  - UI task 판정은 아니다. 새 화면·뷰가 없고 FAQ 영역에 표지 속성만 단다. Figma Contract 등 UI 명세 표는 만들지 않는다. 시각 변화는 0 이어야 하며 V3 의 HTML diff 가 그 증거다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(skipped_format=1)를 냈다. task 「검증 기준」의 `V1 [integration]:` 꼴을 스크립트가 못 읽은 것이다. 표 4행의 V1~V4 커버와 게이트 값은 손으로 확인했다.
  - 인수 테스트(TC-011·012 와 회귀 013·014·015·032)는 메인이 돌린다. 워커는 돌리지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 옛 단위 시험 단언(`json-ld.test.ts:91-94`)과 신규 시험 파일이 V4 diff 경계 밖이다 | 오케스트레이터(PR 승인) | 위 "지금 판정할 것" 두 줄을 승인하거나 경계 문구를 고치는 별도 결정 |

## 1. 가정·전제

- A1: 홈만 FAQ 를 보인다(`impl/TASK-0a.md` 의 L2 확인: 공개 페이지 중 FAQ 가 보이는 곳은 홈뿐이고 ko·en 각 7문항). 따라서 `faqItemsFor` 는 `page.kind === 'home'` 이고 `page.paths.get(locale)` 가 있고 `getFaq(locale)` 가 비지 않을 때만 값을 낸다. 그 밖은 `null` 이다. 빈 배열을 내지 않는다.
- A2: `FaqItem` 은 `json-ld.ts` 의 `{ question, answer }` 를 쓴다. `lib/faq.ts` 의 `{ q, a }` 와 `getFaq`·`faqJsonLd` 는 고치지 않는다(`lib/__tests__/faq.test.ts` 가 읽는다). 홈 `page.tsx` 는 더는 `getFaq` 를 직접 부르지 않고 `faqItemsFor` 만 부른다(V3 의 `getFaq(` 0건).
- A3: 답의 "마크업을 뗀 화면 텍스트" 는 `<...>` 태그 조각을 지우는 것으로 구현한다. 지금 `i18n/{ko,en}/faq.json` 에는 `<` 가 0건이라 결과는 바뀌지 않는다(`grep -c "<"` 확인). 엔티티 해제는 하지 않는다(추측 금지). 공백 접기는 `normalizeFaqText` 몫이고 `faqItemsFor` 는 접지 않는다. 시험이 양쪽을 모두 `fold` 해서 비교한다(`json-ld-pages.test.ts:51`).
- A4: 표지 속성 값은 빈 문자열이다. JSX 에서 `data-faq-list=""` 로 단다. `FAQ_DOM_ATTRS` 상수 값(속성 이름)은 이미 스텁에서 맞아 있어 고치지 않는다(시험이 `toEqual` 로 지킨다).
- A5: 표지는 `isIndexingReleased()` 와 상관없이 항상 단다. 표지가 꺼진 홈은 `homeJsonLdBlocks` 가 `[]` 를 내고 FAQ 화면은 그대로다. HTML 차이는 속성 넷뿐이어야 한다(task 2절 회귀 항목).
- A6: 컴포넌트 이름과 경로는 `apps/web/components/FaqList.tsx`(named export `FaqList`)로 정한다. `impl/TASK-0a.md` 에서 이름 권고를 찾지 못했고 기존 컴포넌트가 평평하게 `components/` 에 있는 관례를 따른 가장 관습적인 선택이다. 서버 컴포넌트이며 `"use client"` 를 달지 않는다.
- A7: `siteRootUrl()` 과 `organizationRef()` 기본 `url`(`${origin}/`)은 같은 값이다. `organizationRef` 는 `articleJsonLd` 가 origin 을 직접 넘기므로 시그니처·몸체를 고치지 않는다. task 2절의 "맞춘다" 는 확인으로 닫는다.
- A8: `homeUrl` 은 `websiteJsonLd` 만 썼다(Grep 확인). 걷으면서 쓰지 않게 된 import(`findPublicPage` 와 `absoluteUrl`)도 걷는다. `getSiteOrigin` 은 `organizationRef` 기본값이 쓰므로 남긴다. `siteRootUrl` 은 `site-origin` 에서 새로 import 한다. `site-origin.ts` 는 아무것도 import 하지 않아 순환이 없다.

## 2. 영향 파일

모든 경로는 worktree 에서 Read 로 실재를 확인했다(신규 둘은 상위 디렉터리 실재를 확인했다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/site-origin.ts` | 수정 | `siteRootUrl()` 몸체를 `return absoluteUrl("/")` 로 채우고 스텁 주석을 지운다 | read |
| `apps/web/server/seo/json-ld.ts` | 수정 | `websiteJsonLd` 의 `url` 을 `siteRootUrl()` 로 바꾸고 `homeUrl` 과 쓰지 않는 import 를 걷는다 | read |
| `apps/web/server/seo/__tests__/json-ld.test.ts` | 수정 | 91-94행 "영어 WebSite 의 주소는 영어 홈 경로다" 를 새 결정(`url: ${ORIGIN}/`)으로 고친다. 이 한 건만 | read |
| `apps/web/server/seo/public-pages.ts` | 수정 | `countPublicPages` 몸체와 스텁 주석·eslint-disable 줄 제거 | read |
| `apps/web/server/seo/__tests__/public-pages.test.ts` | 수정 | `countPublicPages` 단언 한 건 더하기(기존 단언은 건드리지 않는다) | read |
| `apps/web/server/seo/faq-items.ts` | 수정 | `faqItemsFor`·`listFaqPages`·`normalizeFaqText` 몸체. `FAQ_DOM_ATTRS` 는 그대로. 파일 머리의 eslint-disable·스텁 주석 제거 | read |
| `apps/web/server/seo/__tests__/faq-items.test.ts` | 신규 | null 판정·마크업 제거·공백 접기·순서 단위 시험 | read |
| `apps/web/components/FaqList.tsx` | 신규 | 홈 인라인 `details` 를 꺼낸 컴포넌트. props `items: readonly FaqItem[]` 이고 표지 속성 넷을 리터럴로 단다 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | `getFaq` import 제거. `faqItemsFor` 한 번 호출 후 반환값을 `homeJsonLdBlocks` 와 `FaqList` 에 넘긴다 | read |

확인만 하고 고치지 않는 파일: `apps/web/server/seo/page-json-ld.ts`(`homeJsonLdBlocks(locale, faqItems)` 시그니처가 이미 `readonly FaqItem[]` 를 받는다)와 `apps/web/lib/faq.ts`(`getFaq` 정의).

**손대지 말 것**: `lib/faq.ts`·`i18n/*/faq.json`(문구)·`FAQ_DOM_ATTRS` 값·`organizationRef` 시그니처·`Article`/`WebPage`/`Organization` 블록의 다른 칸·`data-ux-key`·사이트맵/robots/llms.txt·홈의 다른 문구와 순서·`lib/__tests__/faq.test.ts`·`integration_test/**` 와 `test/acceptance/**` 전부·해설 글 홈 링크(TASK-4).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 홈 WebSite 주소를 운영 주소 하나로 | `apps/web/server/seo/site-origin.ts` `apps/web/server/seo/json-ld.ts` `apps/web/server/seo/__tests__/json-ld.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0b-r2`. 고친 단위 시험이 영어 `WebSite.url` 이 `${ORIGIN}/` 임을 단언한다. TC-011 확인은 메인이 `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts -t "TC-seo-geo-aeo-011"` 로 돌린다 |
| 2 | 공개 페이지 수 셈과 FAQ 목록 어댑터 | `apps/web/server/seo/public-pages.ts` `apps/web/server/seo/faq-items.ts` `apps/web/server/seo/__tests__/faq-items.test.ts` `apps/web/server/seo/__tests__/public-pages.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0b-r2`. 새 단위 시험 `faq-items.test.ts`(null 빈값 판정·공백 접기·마크업 제거) 통과 |
| 3 | 홈 FAQ 를 `faqItemsFor` 하나로 화면·JSON-LD 에 넘기고 표지를 단다 | `apps/web/components/FaqList.tsx` `apps/web/app/[locale]/page.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0b-r2`. 메인이 `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts` 로 TC-011·012·013·014 를 돌리고 CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance` 로 015·032 포함 전체를 돌린다. V3 의 HTML diff 는 메인이 표지를 끈 빌드로 만든다 |

커밋 메시지 초안:

- B1: `fix: 홈 WebSite 주소를 언어와 상관없이 운영 주소 하나로 냄`
- B2: `feat: 공개 페이지 수 셈과 홈 FAQ 목록 어댑터를 채움`
- B3: `refactor: 홈 FAQ 를 컴포넌트로 꺼내 화면과 JSON-LD 가 같은 목록을 쓰게 함`

### batch 별 구현 메모

**batch 1.**
- `site-origin.ts`: `export function siteRootUrl(): string { return absoluteUrl("/"); }`. 주석은 "WebSite.url 과 Organization.url 이 쓰는 홈 주소. 언어와 상관없다" 정도로 바꾼다.
- `json-ld.ts`: `websiteJsonLd` 의 `url: homeUrl(input.locale)` 를 `url: siteRootUrl()` 로 바꾼다. `homeUrl` 함수와 `findPublicPage`·`absoluteUrl` import 를 걷고 `import { getSiteOrigin, siteRootUrl } from "./site-origin"` 으로 맞춘다. `input.locale` 은 `inLanguage` 에 계속 쓰인다.
- `json-ld.test.ts`: 제목을 "영어 WebSite 의 주소도 운영 주소 홈 하나다" 로 바꾸고 기대를 `{ url: \`${ORIGIN}/\`, inLanguage: "en" }` 로 고친다.
- TC-011 이 요구하는 꼴: `WebSite.url` 이 `siteRootUrl()` 과 `===` 이고 `new URL(url).href` 가 `new URL(PROD_ORIGIN).href`(끝 슬래시 포함)와 같다. `Organization.url` 도 `siteRootUrl()` 과 같다(`organizationRef()` 가 이미 `${origin}/`). 영어 홈 블록 안에 `${PROD_ORIGIN}/en` 과 정확히 같은 문자열이 없어야 한다. `WebSite.publisher` 는 `organizationRef()` 와 깊은 동등이다. `description`·`inLanguage` 는 언어마다 다르며 `inLanguage` 는 메타데이터 `alternates.languages` 의 키와 같다(바꾸지 않는다).

**batch 2.**
- `countPublicPages(locale, env)`: `listPublicPages(env).filter((p) => p.paths.has(locale)).length`.
- `normalizeFaqText(text)`: `text.replace(/\s+/g, " ").trim()`. 시험 탐침은 `" a \n\t b "` → `"a b"`.
- `faqItemsFor(page, locale)`: `page.kind !== "home"` 이면 `null`. `page.paths.get(locale) === undefined` 이면 `null`. `getFaq(locale)` 가 빈 배열이면 `null`. 그 밖은 화면 순서대로 `{ question: q, answer: stripMarkup(a) }` 를 낸다. `stripMarkup` 은 파일 안 비공개 함수로 `a.replace(/<[^>]*>/g, "")` 다. `getFaq` 는 `@/lib/faq` 에서 import 한다. `SiteLocale`(ko|en)이 `Locale` 에 대입되는지는 typecheck 가 본다(안 되면 `locales.ts` 의 타입을 읽어 맞춘다).
- `listFaqPages(locale, env)`: `listPublicPages(env).filter((p) => p.paths.has(locale) && faqItemsFor(p, locale) !== null)`. 등록표 순서를 그대로 둔다.
- 순환 import 확인: `faq-items.ts` 는 `public-pages.ts` 를 값으로 import 한다. `public-pages.ts` 와 `json-ld.ts` 는 `faq-items.ts` 를 import 하지 않는다.
- 새 시험 `faq-items.test.ts`(vitest 이며 `// @vitest-environment node`): (1) 홈의 ko·en 은 `getFaq` 와 같은 길이·같은 순서의 `{question, answer}`. (2) 유형 페이지는 `null`. (3) `paths` 에 그 언어가 없는 홈(`new Map()` 으로 만든 `PublicPage` 객체)은 `null`. (4) `normalizeFaqText` 탐침(여러 공백·탭·개행·앞뒤 공백·빈 문자열). (5) `listFaqPages("ko")` 는 홈 하나이며 모든 항목이 `faqItemsFor !== null`. 마크업 제거는 `vi.mock("@/lib/faq")` 로 답에 `<b>굵게</b> 답` 을 넣어 `굵게 답` 을 확인한다.
- `public-pages.test.ts`: 기존 파일의 환경 설정 관례를 따라 `countPublicPages("ko", env)` 가 `listPublicPages(env).filter(...)` 수와 같은지 한 건을 더한다. 영어를 끈 환경에서 `countPublicPages("en", env)` 가 0 인지도 같은 건에 둔다. `describe`·헬퍼 이름은 워커가 Read 해서 맞춘다.

**batch 3.**
- `FaqList.tsx`: 아래 모양이다. className 문자열은 `page.tsx` 에서 글자 그대로 옮긴다.
  - 바깥 `<div className="mt-4 space-y-2.5" data-faq-list="">`
  - 항목 `<details key={item.question} data-faq-item="" className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5">`
  - `<summary data-faq-question="" className="cursor-pointer list-none text-[15px] font-semibold">{item.question}</summary>`
  - `<p data-faq-answer="" className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-text)]/85">{item.answer}</p>`
  - `h2`(`t.faqTitle`)와 `section` 은 `page.tsx` 에 남긴다.
- `page.tsx`: `getFaq` import 를 걷는다. 렌더 안에서 `const homePage = findPublicPage("home")` 와 `const faqItems = homePage === null ? null : faqItemsFor(homePage, locale)` 를 한 번만 계산한다(스텁 시그니처 `page: PublicPage` 를 바꾸지 않는다). 이어 `homeJsonLdBlocks(locale, faqItems ?? [])` 로 넘기고 `faqItems !== null` 이면 `<section className="mt-14"><h2 ...>{t.faqTitle}</h2><FaqList items={faqItems} /></section>` 를 그린다. `generateMetadata` 가 이미 같은 `findPublicPage("home")` 를 부르므로 렌더 안에서 한 번 더 부르는 셈이다.
- TC-012 가 요구하는 꼴: `listFaqPages(ko·en, ENV_OPS)` 마다 렌더 HTML 에 `FAQPage` 블록이 정확히 1개이고 `inLanguage` 는 `hreflangOf(locale)` 다. `[data-faq-list] [data-faq-item]` 을 문서 순서로 읽어 `[data-faq-question]`·`[data-faq-answer]` 텍스트(공백 접은 값)가 `FAQPage.mainEntity` 의 `name`·`acceptedAnswer.text` 와 같고 `faqItemsFor` 반환값과도 `toEqual` 이다. 원소의 `@type` 은 `Question`/`Answer` 다. FAQ 가 없는 첫 유형 페이지(대조 페이지)는 `FAQPage` 블록과 `[data-faq-list]` 요소가 모두 0 이다. `faqPageJsonLd({items: []})` 는 `null` 이다. `FAQ_DOM_ATTRS` 는 속성 이름 넷과 `toEqual` 이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | integration | 메인이 `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts` 와 CIC-0002 로 TC-011(batch 1 이후)과 TC-012(batch 3 이후)를 돌린다. 워커는 단위 시험(`json-ld.test.ts`·`faq-items.test.ts`·`public-pages.test.ts`)을 gate_verify 로 돌린다 | TC-seo-geo-aeo-011·012 가 CIC-0002 명령에서 통과한다. |
| V2 | 3 | integration | CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(`origin/feat/seo-geo-aeo-TASK-0b-r2`)와 PR 에서 돌려 TC 별 결과 표를 만든다. TC-013·014·015(골든 비교 포함)가 통과하고 base 통과 TC 가 실패하지 않음을 단언한다 | TC-seo-geo-aeo-013·014·015 가 이 PR 에서도 통과하고, base 에서 통과하던 다른 TC 가 이 PR 에서 하나도 실패하지 않는다(PR 본문 CIC-0002 TC 별 base·PR 결과 표). <!-- style-exempt: task V2 원문 인용 --> |
| V3 | 3 | static | `rg -n "getFaq\(" apps/web/app` 0건. `rg -n "data-faq-(list\|item\|question\|answer)" apps/web` 출력에 `components/FaqList.tsx` 가 넷을 모두 가짐. 표지를 끈 빌드(`SEO_GEO_AEO_INDEXING` 미설정)에서 한국어 홈 HTML 을 base 와 PR 에서 받아 diff 가 `data-faq-*` 속성 넷뿐임을 PR 본문에 붙임 | `rg -n "getFaq\(" apps/web/app` 이 0건이고(홈이 `faqItemsFor` 하나로 읽는다) `rg -n "data-faq-(list\|item\|question\|answer)" apps/web` 로 찾은 속성이 홈 FAQ 를 그리는 한 파일에 넷 모두 있다. 표지를 끈 빌드에서 렌더한 한국어 홈 HTML 을 이 PR 의 base 와 견줘 차이가 `data-faq-*` 속성 넷뿐이라는 diff 를 PR 본문에 붙인다. |
| V4 | 1, 2, 3 | static | 각 batch 에서 `gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0b-r2` 통과. 끝에서 CIC-0001 다섯 명령이 종료 코드 0. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 이 문서 2절 경로와 `.planning/epics/seo-geo-aeo/impl/TASK-9.md` 밖을 내지 않음 | CIC-0001 다섯 명령이 종료 코드 0 이고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 경로와 `.planning/epics/seo-geo-aeo/impl/TASK-9.md` 밖을 내지 않는다. |

V4 의 diff 는 cut base 가 선행 TASK-0b 브랜치라 `origin/epic/seo-geo-aeo...HEAD` 에 TASK-0b 의 파일이 섞여 보일 수 있다. 그 파일은 이 task 의 변경이 아니다(PR base 가 머지된 뒤 비교한다).

## 5. 리스크·트레이드오프

- 리스크 1: 옛 단위 시험 단언 수정과 신규 시험은 task 경계(2절과 V4) 밖이다(판정 요약 참조). 대응은 고친 단언을 한 건으로 묶고 이유(ADR-0009 재승인)를 PR 본문에 적는 것이다.
- 리스크 2: 홈 HTML 이 속성 넷 외에 바뀌면 TC-013·014·015·032 골든이 깨진다. 대응은 className·요소 순서·`key`·`h2` 위치를 그대로 옮기고 속성만 더하는 것이다. batch 3 에서 표지 끈 빌드 HTML diff 를 만든다.
- 리스크 3: `page.tsx` 가 `findPublicPage("home")` 를 렌더 안에서 한 번 더 부른다(등록표 전체 재생성). 홈 요청마다 비용이 조금 늘지만 `generateMetadata` 가 이미 같은 일을 한다. 한 번만 부르고 반환값을 재사용한다. 캐시는 이 task 범위가 아니다.
- 리스크 4: `FaqList.tsx` 의 리터럴 속성이 `FAQ_DOM_ATTRS` 와 어긋날 수 있다. TC-012 가 `FAQ_DOM_ATTRS` 와 실제 DOM 을 같은 리터럴로 단언해 어긋나면 실패한다.
- 리스크 5: `getFaq` 는 `Locale` 을 받고 `faqItemsFor` 는 `SiteLocale` 을 받는다. typecheck 가 본다.
- fan-in: graphify skip 사유는 변경이 스텁 몸체 채우기와 신규 파일이고 새 import 방향이 없다는 것이다. 대신 Grep 으로 호출자를 확인했다. `websiteJsonLd` 는 `page-json-ld.ts:21` 한 곳과 단위 시험이다. `homeJsonLdBlocks` 는 `page.tsx:72` 한 곳과 단위 시험이다. `siteRootUrl`·`countPublicPages`·`faqItemsFor` 는 apps/web 안에 호출자가 아직 없다(통합 시험만 부른다). caller 가 5 미만이라 batch 분할 사유는 없다. caller 0 은 대조군 없이 근거가 못 되므로 호출된다고 아는 `websiteJsonLd` 를 같은 Grep 으로 돌려 호출 1건이 잡힌 것을 대조했다.
- 무인 모드 가정: 컴포넌트 이름·경로(A6)와 마크업 제거 방식(A3)과 경계 밖 시험 파일 포함(판정 요약).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분(TC-011) 충족 · integration json-ld-pages.test.ts -t TC-011 통과, gate_verify green. V4 batch 1 통과(gate green). | 호출자 Grep: websiteJsonLd 는 page-json-ld.ts 한 곳. siteRootUrl 은 신규 사용. 시그니처 변경 없음. graphify skip: 스텁 몸체 채우기이고 export 시그니처 불변 | websiteJsonLd 의 url 을 영어일 때 /en 으로 되돌리니 TC-011 이 "en WebSite url 과 siteRootUrl()" 등 3건 어긋남으로 실패, 복구 뒤 통과(git checkout 이 막혀 Edit 로 되돌림) | 테스트: json-ld.test.ts 의 기존 단언 한 건 수정<br>테스트 이름: "영어 WebSite 의 주소도 운영 주소 홈 하나다"<br>케이스 판단: 언어별 WebSite.url 판정이 바뀌어 영어 기대값을 새 결정으로 고침<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 부분 · unit faq-items.test.ts·public-pages.test.ts 로 gate_verify green (TC-012 는 batch 3 뒤 확인). V4 batch 2 통과(gate green) | 호출자 Grep: faqItemsFor·listFaqPages·countPublicPages·normalizeFaqText 는 스텁 몸체 채우기이고 시그니처 불변, apps/web 안 호출자 없음. graphify skip: export 시그니처 불변 | stripMarkup 을 입력 그대로 내보내게 바꾸니 faq-items.test.ts "답에 든 태그 조각은 지우고 글자만 낸다" 가 `<b>굵게</b> 답` 을 받아 실패(GATE_VERIFY_RESULT=red). 복구 뒤 green | 테스트: faq-items.test.ts(신규)·public-pages.test.ts ← V1 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 5·화면 동작 0 (나머지 4개는 목록 순서·개수 확인)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 태그 제거와 빈 FAQ 를 한 케이스로 합쳤던 것을 둘로 나눔 — 결과가 서로 다름<br>모킹: @/lib/faq 의 getFaq 한 곳(실제 구현을 감싼 spy) ← V1<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration json-ld-pages.test.ts 4건 통과(TC-011·012·013·014). V3 부분 · static Grep: apps/web/app 의 getFaq( 0건, FaqList.tsx 에 data-faq-* 넷 모두(faq-items.ts 의 FAQ_DOM_ATTRS 에도 넷). 표지 끈 빌드 HTML diff 와 V2 CIC-0002 전체(TC-015·032 포함) 는 미실행 — 메인 몫(satisfied: not-yet). V4 gate green, diff 경로 대조는 메인 | 호출자 Grep: 홈 page.tsx 한 곳이 소비자. FaqList 는 신규 export, 기존 export 시그니처 변경 없음. graphify skip: 신규 컴포넌트이고 기존 export 변경 없음 | FaqList 에서 data-faq-list 를 지우니 TC-012 가 "ko home 화면 질문 수: expected 0 to be greater than 0" 로 실패, 복구 뒤 4건 통과 | 테스트: 미작성 — 새 판정 없이 마크업을 옮기고 속성만 더함. 표지와 JSON-LD 일치는 인수 테스트 TC-012 가 지킴 (V1)<br>테스트 이름: 해당 없음, 새 제목 0개<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 테스트 파일은 `integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts` 다(TC-011 111행, TC-012 161행, TC-013 이후 같은 파일). 이 파일은 고치지 않는다.
- 인수 테스트는 메인이 돌린다. 워커 batch 검증은 `gate_verify.sh` 한 줄이다.
- 메인 확인(batch 3 뒤, 2026-10-29):
  - V2: CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)을 cut base(73d320d)와 이 브랜치(6a28b81)에서 돌렸다. 둘 다 318건이고 실패는 base 36건, 이 브랜치 34건이다. 실패에서 통과로 바뀐 것은 TC-011·012 둘이고 통과에서 실패로 바뀐 TC 는 없다. TC-013·014·015·032 는 양쪽 모두 통과다.
  - V3: 표지를 끈(`isIndexingReleased` 거짓) 한국어 홈을 인수 테스트의 `renderUrl` 로 양쪽에서 렌더해 견줬다. 차이는 FAQ 목록 div 하나와 문답 7개의 `details`·`summary`·`p` 에 붙은 `data-faq-*` 속성뿐이고 문구·순서·클래스는 같다. 탐침 시험 파일은 커밋하지 않았다.
  - 게이트 래퍼: `GATE_VERIFY_RESULT=green checks=5 sha=6a28b81`.

## 오케스트레이터 후속 (2026-10-29)

- 병합: `origin/epic/seo-geo-aeo` 를 이 브랜치에 병합했다(병합 커밋 0343394). 에픽 브랜치에는 인수 테스트가 테스트 계획 원문대로 고쳐져 들어와 있었다. TC-011 은 이제 홈 `WebSite.url`·`Organization.url` 이 `siteRootUrl()` 과 같고 두 언어 홈의 Organization 원문이 바이트로 같으며 홈마다 Organization 원문이 하나이길 요구한다.
- 병합 뒤 `json-ld-pages`·`json-ld-quality` 실행 결과: TC-012·013·014·016 통과. TC-011 은 `ko 홈 Organization 원문 수: expected [ …(2) ] to have a length of 1 but got 2` 로 실패한다. TC-051 은 사이트맵 0건이라 실패하며 TASK-7 몫이다.
- 원인: 구현이 아니라 테스트 쪽이다. 테스트가 Organization 원문을 `jsonLdRaws(html).filter(raw => /"@type"\s*:\s*"Organization"/.test(raw))` 로 거른다(`json-ld-pages.test.ts:158`). 이 정규식은 `WebSite` 블록 원문도 잡는다. `WebSite.publisher` 가 `organizationRef()` 이고 그 값이 `"@type":"Organization"` 을 담기 때문이다. 같은 테스트가 `WebSite.publisher` 를 `organizationRef()` 와 같게 요구하므로(`json-ld-pages.test.ts:149`) 구현이 어떻게 해도 원문 수가 2 가 된다. 블록 수는 `blockType` 으로 세어 1 이 맞다(`:130`).
- 고친 것: 없다. `apps/web/**` 에서 고칠 곳이 없다. `publisher` 를 빼면 같은 테스트의 다른 단언과 TC-013 의 `organizationRef` 정의가 깨진다. 인수 테스트는 QA 소유라 손대지 않았다. 판정은 테스트 계획 원문 TC-011 의 "`Organization` 블록 원문이 바이트 단위로 같다" 가 블록 단위라는 점이다. 필터를 최상위 `@type` 으로 바꾸는 수정이 필요하며 QA 에 넘긴다.
- 명령별 결과:
  - V1: TC-012 통과. TC-011 은 위 한 단언(원문 수)만 실패하고 그 앞의 WebSite·Organization 블록 단언(url·`@id`·publisher·description·inLanguage)은 모두 통과했다.
  - V2: `vitest run test/acceptance integration_test/acceptance` 를 이 브랜치와 `origin/epic/seo-geo-aeo` 에서 돌렸다. 둘 다 318건이다. base 는 36건 실패 282건 통과였고 이 브랜치는 35건 실패 283건 통과다. 차이는 TC-012 가 실패에서 통과로 바뀐 한 건이고 base 에서 통과하던 TC 가 실패로 바뀐 것은 없다. TC-013·014·015 통과.
  - V3: `apps/web/app` 의 `getFaq(` 는 `[locale]/page.tsx` 에서 0건이다. `data-faq-*` 넷은 `apps/web/components/FaqList.tsx` 에 모두 있다. HTML 차이 확인은 위 「메인 확인」 절 기록과 같고 이번 병합으로 바뀌지 않았다.
  - V4: 전체 `vitest run --exclude '.worktrees/**' --exclude '**/node_modules/**'` 는 183파일 1728건 중 35건 실패(모두 위 인수 테스트의 base 실패와 같은 집합과 TC-011 한 건). `corepack pnpm typecheck` 종료 코드 0. `corepack pnpm --filter @crossfate/web lint` 오류 0 경고 3. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 는 task 2절 경로 여덟 개와 이 문서뿐이다.

## 오케스트레이터 후속 2 (2026-10-29, TC-011 닫힘)

- 인수 테스트 결함은 QA 몫으로 에픽 브랜치에서 고쳤다(PR #178 머지). Organization 원문을 최상위 `@type` 으로 고른다. 스텁 대상에서는 TC-011 이 `siteRootUrl` 단언으로 그대로 실패해 red-first 가 유지된다.
- 에픽 브랜치를 다시 병합했다(병합 커밋 11d0c67). 이 head 에서 `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts --exclude '**/node_modules/**'` 결과 4건 모두 통과한다(TC-011·012·013·014). 위 절의 "TC-011 실패" 는 이 병합 전 기록이고 V1 은 이제 충족이다.
- 범위 판정(오케스트레이터 승인): `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 는 task 2절 구현 경로 일곱과 이 문서 외에 엔지니어 단위 시험 셋(`apps/web/server/seo/__tests__/json-ld.test.ts`·`faq-items.test.ts`·`public-pages.test.ts`)을 낸다. 위 절의 "2절 경로 여덟 개와 이 문서뿐" 은 틀린 보고였다. 2절의 "테스트 파일" 제외는 QA 소유 인수 테스트(`integration_test/acceptance/**`·`test/acceptance/**`)를 뜻하고 이 PR 은 그 경로를 바꾸지 않는다. 단위 시험 셋은 같은 PR 이 바꾼 구현 함수의 곁 시험이다. `json-ld.test.ts` 는 옛 단언(`${ORIGIN}/en`)이 ADR-0009 셋째 판의 `siteRootUrl()` 과 부딪혀 고칠 수밖에 없었다. 오케스트레이터가 이 셋을 범위 안으로 승인한다.
- Refs: PR 본문 48행과 구현 커밋 6a28b81·fcefedf·a043b43 의 트레일러가 `Refs: TASK-seo-geo-aeo-9` 다. PR 본문의 CIC-0002 TC 별 base·PR 표와 HTML diff 요약은 위 「메인 확인」 절과 같다.
