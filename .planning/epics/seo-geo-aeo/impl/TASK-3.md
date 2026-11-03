<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
task-id: TASK-3
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 JSON-LD 빌더와 서버 컴포넌트를 두고 홈·FAQ 페이지·유형·체계 해설·비교에 화면과 같은 값으로 단다

## 판정 요약

- 만드는 것: TASK-0a 스텁 `json-ld.ts`(`organizationRef`·빌더 다섯·`JSONLD_REQUIRED`·`serializeJsonLd`·`missingJsonLdProperties`)와 `JsonLdScript.tsx` 의 몸체를 채웁니다. 표지가 켜지면 홈은 `WebSite`·`Organization`·`FAQPage` 를 내고 유형·체계 해설·비교는 `WebPage` 블록을 서버 렌더 HTML 에 냅니다. 페이지와 빌더 사이에서 표지·등록표 판정을 맡는 새 파일 `server/seo/page-json-ld.ts` 를 둡니다.
- 지금 판정할 것:
  - 표지가 꺼지면 홈의 기존 인라인 `FAQPage`(`app/[locale]/page.tsx` 63~66행)도 사라집니다. task 2절 "표지가 꺼지면 블록을 내지 않는다"를 따른 결과입니다. `release.ts` 가 스텁(TASK-7 이 채움)이라 머지 직후 운영은 늘 꺼진 쪽이고 지금 나가는 FAQ 구조화 데이터가 표지가 켜질 때까지 빠집니다. FAQ 만 표지와 무관하게 계속 내려면 task 문장과 달라집니다. 이 문서는 task 문장을 따랐습니다.
  - TC-014 는 `name` 이 화면 `h1` 텍스트 및 `publicPageHeading` 과 모두 같아야 합니다. 비교 페이지 `h1` 은 `titlePair` 뒤에 `span` 이 바로 붙어 `textContent` 가 `사주와 태국 점성술,무엇이 다른가`(공백 없음)입니다. 증거는 골든 `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/compare__saju-vs-thai.txt` 입니다. TASK-2 의 `publicPageHeading` 은 한 칸을 띄워 어긋납니다(TASK-2 A7 이 추정이라 적은 부분). 그래서 B2 가 `page-seo.ts` 의 비교 갈래에서 공백을 뺍니다. 화면에 공백을 넣으면 TC-015 골든이 깨지므로 화면은 고치지 않습니다. `name` 이 쉼표 뒤 공백 없이 읽히는 점은 시험이 요구한 결과입니다.
  - ADR-0009 2절 본문(표 밖 문장)은 brief 에 없습니다. 필수 속성 표는 TASK-0a 대응표 2.2절과 TC-051 의 독립 표(`REQUIRED_BY_TYPE`)를 정본으로 삼았습니다. 키 순서는 그 표의 나열 순서입니다. 원문과 다르면 원문이 이깁니다.
  - 등록표에 그 언어판 경로가 없는 페이지(한국어·영어 밖 언어가 켜진 경우)는 블록을 내지 않습니다. TASK-2 의 `alternatesMetadata` 가 빈 객체를 내는 것과 같은 쪽입니다.
  - `lib/faq.ts` 의 `faqJsonLd` 는 홈이 더 쓰지 않지만 `lib/__tests__/faq.test.ts` 가 부르므로 지우지 않습니다(정리는 이 task 밖).
- 남은 위험:
  - TC-013(Article)은 해설 글 페이지(TASK-4)가 있어야 닫힙니다. TC-016 은 글 20편(TASK-7)이 들어와야 닫히고 TC-051 은 사이트맵(TASK-7)이 있어야 닫힙니다. 셋은 red 로 남아도 됩니다(4절). `articleJsonLd` 는 이 task 가 단위 시험으로 닫습니다.
  - 이 세션에서 Bash 가 막혀 `verify_gate_mapping.py`·`ls`·테스트 실행을 하지 못했습니다. 경로 실재는 Read·Glob·Grep 으로 확인했습니다. 워커가 먼저 `python3 ~/.ai-config/scripts/verify_gate_mapping.py seo-geo-aeo TASK-3` 를 돌립니다.
  - `ultra.config.json` 은 저장소에 없는 로컬 파일이라 CIC-0001 명령은 `context/TASK-0c.md` 1절 기재를 따랐습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 필수 속성과 키 순서(ADR-0009 2절 표). TC-051 독립 표와 글자까지 같아야 합니다(`toEqual` 로 비교).
  - WebSite: `@context`·`@type`·`name`·`url`·`description`·`inLanguage`·`publisher`
  - Organization: `@context`·`@type`·`@id`·`name`·`url`
  - FAQPage: `@context`·`@type`·`inLanguage`·`mainEntity`
  - Article: `@context`·`@type`·`headline`·`url`·`mainEntityOfPage`·`inLanguage`·`datePublished`·`dateModified`·`author`·`publisher`·`description`
  - WebPage: `@context`·`@type`·`name`·`url`·`inLanguage`·`description`
- A2: 값의 출처(TC-011·012·014 가 단언).
  - `@context` 는 `SCHEMA_ORG_CONTEXT` 입니다. `inLanguage` 는 `hreflangOf(locale)` 입니다. 모든 주소는 `absoluteUrl` 로 만들어 요청 호스트를 읽지 않습니다.
  - `organizationRef()` 는 `{ "@type": "Organization", "@id": <origin>/#organization, name: "crossfate", url: <origin>/ }` 입니다. `organizationJsonLd()` 는 그 앞에 `@context` 를 붙입니다. `WebSite.publisher` 와 `Article.author`·`publisher` 는 `organizationRef()` 를 그대로 씁니다.
  - `websiteJsonLd` 의 `name` 은 `"crossfate"` 입니다. `url` 은 등록표 `findPublicPage("home")` 의 그 언어 경로를 `absoluteUrl` 로 감싼 값입니다(ko `/` 와 en `/en`). 등록표를 거치는 이유는 한국어 접두어를 `server/seo` 에 쓰지 않는다는 TASK-2 V2 때문입니다. 홈 항목이나 그 언어 경로가 없으면 일반 `Error` 를 던집니다.
  - `faqPageJsonLd` 의 `mainEntity` 원소는 `{ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }` 입니다. 빈 목록이면 `null` 입니다.
  - `articleJsonLd` 는 `headline = article.title`, `url = mainEntityOfPage = canonical`(문자열), `description = article.summary` 이고 날짜는 글 데이터 그대로입니다.
  - `webPageJsonLd` 는 입력 `name`·`canonical`·`description` 을 그대로 씁니다. 값을 만드는 쪽(페이지)이 화면에 쓰는 같은 변수를 넘기는 것이 "같은 문장 보장"입니다.
- A3: `serializeJsonLd(value)` 는 `JSON.stringify(value).replace(/</g, "\\u003c")` 입니다(들여쓰기 없음, 줄바꿈 없음). 키 순서는 빌더의 객체 리터럴 순서로 정하므로 따로 정렬하지 않습니다. 시각·난수·헤더와 `NEXT_PUBLIC_SITE_URL` 외 환경값을 읽지 않습니다(V3).
- A4: `missingJsonLdProperties(block)` 의 판정은 TC-051 파일의 `missingProperties` 와 같습니다.
  - 객체가 아니거나 `@type` 이 다섯 값 밖이면 `["@type"]` 을 냅니다.
  - `JSONLD_REQUIRED[type]` 중 빈 값(`undefined`·`null`·`""`)인 키를 모읍니다. `@context` 가 `"https://schema.org"` 가 아니어도 `@context` 를 모읍니다.
  - FAQPage 는 `mainEntity` 가 비었거나 원소가 Question/Answer 꼴이 아니면 `mainEntity` 를 더합니다.
  - Article 은 `author`·`publisher` 안 `@type`·`@id`·`name`·`url` 중 빈 칸이 있으면 그 키를 더합니다.
  - 대조군은 `http://schema.org` 로 바꾼 블록(`@context` 포함), `dateModified` 를 뺀 Article(포함), 정상 블록(`[]`)입니다.
- A5: `JsonLdScript` 는 훅과 `"use client"` 가 없는 서버 컴포넌트입니다. `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />` 하나만 냅니다(Next 16 안내 `docs/01-app/02-guides/json-ld.md` 와 같은 꼴). 이스케이프는 `serializeJsonLd` 가 이미 했으므로 여기서 다시 하지 않습니다.
- A6: `page-json-ld.ts` 의 두 함수가 표지·등록표 판정을 맡습니다. 빌더는 순수하게 둡니다.
  - `homeJsonLdBlocks(locale, faqItems): readonly string[]` 은 `isIndexingReleased()` 가 거짓이거나 홈 등록표에 그 언어 경로가 없으면 `[]` 를 냅니다. 아니면 `websiteJsonLd`·`organizationJsonLd`·`faqPageJsonLd`(`null` 이면 뺌) 순서로 냅니다. `websiteJsonLd` 의 설명은 `homeDescription(locale)` 입니다. 홈 `generateMetadata` 의 `description` 과 같은 함수입니다.
  - `webPageJsonLdBlock(page, locale, description): string | null` 은 표지가 꺼졌거나 `page` 가 `null` 이거나 `page.paths` 에 그 언어가 없으면 `null` 을 냅니다. 아니면 `name = publicPageHeading(page, locale)` 과 `canonical = pageAlternates(page, locale).canonical` 로 만듭니다.
- A7: 설명 문장은 각 페이지가 `generateMetadata` 와 본문에서 같은 지역 함수(`descriptionOf`)로 만들어 두 곳에 넘깁니다. 문장을 두 번 조립하지 않습니다. 새 UI 문구는 없습니다(`<script>` 는 화면에 안 보임).
- A8: 비-UI 메타 task 입니다. 화면 명세·컨테이너 대안·근본 원인 표는 해당 없습니다. 공개 페이지 본문 텍스트는 바뀌면 안 됩니다(TC-015 는 `script` 를 떼고 비교하므로 블록 추가는 영향이 없습니다).
- A9: FAQ 어댑터는 홈 페이지 안에서 `getFaq(locale).map(({ q, a }) => ({ question: q, answer: a }))` 입니다. `i18n/ko/faq.json`·`en/faq.json` 에 `<` 와 `&...;` 가 0건임을 Grep 으로 확인했으므로 태그 제거 단계는 두지 않습니다. 화면(`details > summary`·`details > p`)이 같은 `getFaq(locale)` 값을 그리니 순서까지 같습니다.

## 2. 영향 파일

아래 경로는 Read·Glob·Grep 으로 실재를 확인했습니다. 신규 파일은 같은 이름이 없음을 Glob 으로 확인했습니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo/json-ld.ts` | 수정 | 스텁 몸체: `JSONLD_REQUIRED`·`organizationRef`·빌더 다섯·`serializeJsonLd`·`missingJsonLdProperties` | read |
| `apps/web/components/seo/JsonLdScript.tsx` | 수정 | 스텁 `<div />` 를 `<script type="application/ld+json">` 로 | read |
| `apps/web/server/seo/page-json-ld.ts` | 신규 | 표지·등록표 판정 뒤 블록 문자열을 내는 페이지용 함수 둘 | read |
| `apps/web/server/seo/page-seo.ts` | 수정 | `publicPageHeading` 비교 갈래의 공백 제거(화면 `h1` 텍스트와 일치) | read |
| `apps/web/server/seo/__tests__/json-ld.test.ts` | 신규 | 빌더·직렬화·판정 단위 시험 | read |
| `apps/web/server/seo/__tests__/page-json-ld.test.ts` | 신규 | 표지 꺼짐·경로 없음·블록 순서 시험 | read |
| `apps/web/server/seo/__tests__/page-seo.test.ts` | 신규 | `publicPageHeading` 비교 제목 시험 | read |
| `apps/web/components/seo/__tests__/JsonLdScript.test.tsx` | 신규 | 서버 렌더 마크업 시험 | read |
| `apps/web/app/[locale]/page.tsx` | 수정 | 인라인 `faqJsonLd` 스크립트를 `JsonLdScript` 셋(WebSite·Organization·FAQPage)으로 | qmd,read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | `generateMetadata` 와 본문이 같은 `descriptionOf` 를 쓰고 `WebPage` 블록을 단다 | read |
| `apps/web/app/[locale]/system/[slug]/page.tsx` | 수정 | 같은 처리 | read |
| `apps/web/app/[locale]/compare/[slug]/page.tsx` | 수정 | 같은 처리 | read |

읽기만 하고 고치지 않는 의존: `server/seo/{alternates,locales,site-origin,public-pages,release,legacy}.ts`, `lib/faq.ts`(`getFaq`·`FaqItem{q,a}`), `server/guides/guide-types.ts`(`GuideArticle`), `i18n/server.ts`(`pageContext`).

**손대지 말 것**: `release.ts`·`legacy.ts`, 해설 글 페이지·목록(TASK-4), 약관 페이지(JSON-LD 없음), 비공개 페이지, `lib/faq.ts` 와 그 시험, 화면 문구와 `h1` 마크업, `integration_test/acceptance/**`·`test/acceptance/**`·골든 파일, `server/seo/{sitemap-entries,robots-rules,llms-txt}.ts`.

**주석 주의(TASK-2 V2 유지)**: `server/seo` 아래 어느 파일에도 주석을 포함해 `next/headers`·`headers()`·`x-forwarded-host` 글자와 따옴표·백틱으로 시작하는 한국어 접두어 경로 리터럴을 적지 않습니다.

## 3. Commit 로드맵

순서는 B1 → B2 → B3 → B4 입니다. B1~B2 는 호출처가 없어 화면이 변하지 않습니다. B3 에서 홈이 처음 바뀌고 B4 가 나머지 세 갈래를 잇습니다. 검증 칸의 게이트는 모두 아래 한 줄입니다.

`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-2`

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | JSON-LD 빌더와 서버 컴포넌트 몸체 | `apps/web/server/seo/json-ld.ts` `apps/web/components/seo/JsonLdScript.tsx` `apps/web/server/seo/__tests__/json-ld.test.ts` `apps/web/components/seo/__tests__/JsonLdScript.test.tsx` | null 빈값(FAQ 빈 목록)과 경계값(필수 속성 빠짐·`<` 이스케이프)을 새로 씁니다. 새 단위 시험 두 파일이 받습니다. 래퍼 게이트. 커밋 메시지 초안: `feat: JSON-LD 빌더와 서버 컴포넌트 몸체를 채움` |
| 2 | 비교 페이지 제목을 화면 h1 글과 맞춘다 | `apps/web/server/seo/page-seo.ts` `apps/web/server/seo/__tests__/page-seo.test.ts` | 경계값(제목 사이 공백)을 고칩니다. 새 단위 시험이 받습니다. 래퍼 게이트와 TC-015. 커밋 메시지 초안: `fix: 비교 페이지 제목 함수가 화면 h1 과 같은 글을 내도록 공백을 뺌` |
| 3 | 홈에 WebSite·Organization·FAQPage 를 단다 | `apps/web/server/seo/page-json-ld.ts` `apps/web/app/[locale]/page.tsx` `apps/web/server/seo/__tests__/page-json-ld.test.ts` | 판정 순서(표지 꺼짐이면 빌더·운영 주소를 부르지 않음)와 null 빈값(홈 항목 없음·FAQ 없음)을 새로 씁니다. 새 단위 시험이 받습니다. 래퍼 게이트와 TC-011·012. 커밋 메시지 초안: `feat: 홈에 WebSite·Organization·FAQPage 구조화 데이터를 단다` |
| 4 | 유형·체계 해설·비교에 WebPage 를 단다 | `apps/web/app/[locale]/type/[slug]/page.tsx` `apps/web/app/[locale]/system/[slug]/page.tsx` `apps/web/app/[locale]/compare/[slug]/page.tsx` | `webPageJsonLdBlock` 호출 연결이고 새 판정이 없어 새 시험은 없습니다(판정은 B3 시험이 받음). TC-014 가 받습니다. 래퍼 게이트와 TC-010·014·015. 커밋 메시지 초안: `feat: 유형·체계 해설·비교에 WebPage 구조화 데이터를 단다` |

B3 는 `page-json-ld.ts` 신설과 홈 배치를 한 커밋에 묶었습니다(UI 커밋 단위 규칙). `webPageJsonLdBlock` 도 이 파일에 함께 만들고 B4 가 호출합니다.

## 4. 검증 매핑

CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline` / `corepack pnpm test --exclude '**/acceptance/**'` / `corepack pnpm typecheck` / `corepack pnpm --filter @crossfate/web lint` / `corepack pnpm build`)은 래퍼 안에서 돕니다. 인수 TC 의 정의는 CIC-0002 의 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 입니다(`context/TASK-0c.md` 1절). 인수 파일은 `integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts`(TC-011·012·013·014)와 `json-ld-quality.test.ts`(TC-016·051)입니다. 골든은 `test/acceptance/seo-geo-aeo/golden-body-text.test.ts`·`golden-private.test.ts` 입니다. 시험은 `@/server/seo/release` 를 켜진 쪽으로 대체합니다.

테스트가 요구하는 export 는 다음과 같습니다. `@/server/seo/page-seo` 의 `homeDescription`·`publicPageHeading`. `@/server/seo/locales` 의 `hreflangOf`. `@/server/seo/public-pages` 의 `listPublicPages`. `@/server/seo/json-ld` 의 `organizationRef`·`websiteJsonLd`·`organizationJsonLd`·`faqPageJsonLd`·`articleJsonLd`·`webPageJsonLd`·`serializeJsonLd`·`missingJsonLdProperties`·`JSONLD_REQUIRED`. 시그니처는 TASK-0a 스텁과 같고 바꾸지 않습니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `json-ld.test.ts`: `JSONLD_REQUIRED` 가 A1 표와 `toEqual`. 다섯 빌더의 결과가 `missingJsonLdProperties` 에서 `[]`. `faqPageJsonLd` 빈 목록은 `null`. `serializeJsonLd({a:"x<y"})` 에 `<` 와 줄바꿈 없음. 같은 입력 두 번 호출이 바이트 같음. `missingJsonLdProperties` 대조군(`http://schema.org`·`dateModified` 뺌·비객체·미지의 `@type`·빈 `mainEntity`·Article 의 `publisher.url` 빈 칸). `JsonLdScript.test.tsx`: 렌더 결과가 `<script type="application/ld+json">` 하나이고 안의 글이 입력과 같음 | TC-seo-geo-aeo-011·012·014 가 CIC-0002 명령에서 통과한다. |
| V1 | 3 | unit | `page-json-ld.test.ts`: 표지를 거짓으로 대체하면 `homeJsonLdBlocks` 가 `[]` 이고 `NEXT_PUBLIC_SITE_URL` 이 비어도 던지지 않음. 참이면 WebSite·Organization·FAQPage 순서이고 FAQ 가 비면 둘만 냄. 그 언어 경로가 없으면 `[]`. `webPageJsonLdBlock` 의 `null` 세 갈래(꺼짐·`page` null·경로 없음)와 정상 갈래의 `name`·`url` 값 | TC-seo-geo-aeo-011·012·014 가 CIC-0002 명령에서 통과한다. |
| V1 | 3 | integration | 래퍼가 도는 인수 시험에서 TC-seo-geo-aeo-011(홈 두 언어판의 WebSite·Organization 각 1개 · 설명이 `homeDescription` 및 메타 description 과 같음 · `inLanguage` 가 대체 주소 키와 같음)과 TC-seo-geo-aeo-012(FAQPage 1개 · 질문·답 목록이 화면 `details > summary`·`details > p` 와 순서까지 같음 · 유형 페이지에는 FAQPage 없음 · 빈 목록은 `null`) 통과 | TC-seo-geo-aeo-011·012·014 가 CIC-0002 명령에서 통과한다. |
| V1 | 2, 4 | integration | TC-seo-geo-aeo-014(유형 64·체계·비교 페이지의 WebPage 1개 · `name` 이 `h1` 및 `publicPageHeading` 과 같음 · `url` 이 canonical · `inLanguage`·`description` 이 메타와 같음) 통과. B2 가 비교 `name` 어긋남을 닫고 B4 가 블록을 낸다 | TC-seo-geo-aeo-011·012·014 가 CIC-0002 명령에서 통과한다. |
| V1 | 2 | unit | `page-seo.test.ts`: 한국어 `saju-vs-thai` 의 `publicPageHeading` 이 `사주와 태국 점성술,무엇이 다른가`(골든과 같은 글)이고 영어판도 `titlePair` 와 `titleQuestion` 이 사이 공백 없이 이어짐 | TC-seo-geo-aeo-011·012·014 가 CIC-0002 명령에서 통과한다. |
| V2 | 2~4 | integration | 래퍼가 도는 인수 시험에서 TC-seo-geo-aeo-015(유형·체계 해설·비교 본문 텍스트 골든)와 TC-seo-geo-aeo-010(비공개 골든)이 base 와 PR 모두 통과. 골든은 인수 시험으로 돌아 integration 에 둡니다(게이트 다섯에 golden 이 없음). base·PR 결과 표를 PR 본문에 둡니다 | TC-seo-geo-aeo-015 와 TC-seo-geo-aeo-010 이 이 PR 에서도 통과한다(base·PR 결과 표를 PR 본문에 둔다). |
| V3 | 1 | static | `rg -n "new Date\|Date\.now\|Math\.random\|headers\(\|process\.env\.(?!NEXT_PUBLIC_SITE_URL)" -P apps/web/server/seo/json-ld.ts` 0건과 `rg -n "use client\|use[A-Z]" apps/web/components/seo/JsonLdScript.tsx` 0건(두 출력을 PR 본문에 첨부). 단일 파일 대상 | `rg -n "new Date\|Date\.now\|Math\.random\|headers\(\|process\.env\.(?!NEXT_PUBLIC_SITE_URL)" -P apps/web/server/seo/json-ld.ts` 결과가 0건이다. `JsonLdScript.tsx` 에 `"use client"` 와 훅이 없다(`rg -n "use client\|use[A-Z]" apps/web/components/seo/JsonLdScript.tsx` 0건). |
| V4 | 1~4 | static | 래퍼 안의 CIC-0001 다섯 명령이 종료 코드 0. 표지가 꺼지고 `NEXT_PUBLIC_SITE_URL` 이 없는 빌드(CI 와 같은 환경)에서 `page-json-ld.ts` 가 꺼진 갈래에 운영 주소를 부르지 않아 통과해야 한다 | CIC-0001 다섯 명령이 종료 코드 0 이다. |

**red 로 남아도 되는 TC**: TC-013 은 `/guides/<slug>` 페이지(TASK-4)와 글 20편이 없어 닫히지 않습니다. TC-016 은 글 20편이 들어와야 닫힙니다(task N절). 이 task 는 그 TC 의 직접 호출 부분(`websiteJsonLd`·`organizationJsonLd`·`webPageJsonLd` 의 시각·호스트 무관 바이트 동일)만 만족하게 만듭니다. TC-051 은 `@/app/sitemap` 이 TASK-7 몫이라 앞부분(`JSONLD_REQUIRED` 일치와 대조군 `missingJsonLdProperties` 판정)만 통과하면 됩니다. 워커는 이 셋이 red 인 사유가 위 이유인지 실패 메시지로 확인합니다. 다른 사유(빌더 값 어긋남 등)면 멈추고 보고합니다.

## 5. 리스크·트레이드오프

- 리스크 1(표지가 꺼진 동안 홈 FAQPage 소실): 판정 요약 첫 항목입니다. 되돌리려면 B3 를 revert 하면 인라인 스크립트가 돌아옵니다. 어느 쪽이든 승인자가 정합니다.
- 리스크 2(fan-in): `json-ld.ts` 와 `JsonLdScript` 는 스텁이라 호출처가 0입니다. 대조군으로 `faqJsonLd` 를 Grep 하니 `app/[locale]/page.tsx` 와 `lib/__tests__/faq.test.ts` 가 잡혀 검색이 호출처를 놓치지 않음을 보았습니다. `page-seo.ts` 의 `publicPageHeading` 은 호출처가 시험과 TASK-3 새 코드뿐이라 B2 의 공백 제거가 다른 화면에 퍼지지 않습니다. graphify skip 사유: 이 worktree 에서 MCP 가 막히고 CLI 는 Bash 거부로 못 돌렸습니다. Grep 전수로 대신했습니다.
- 리스크 3(하이드레이션): 블록은 서버 컴포넌트 안 정적 `script` 입니다. 값이 시각·난수에 의존하지 않아 서버와 브라우저 문자열이 어긋나지 않습니다. 홈은 `connection()` 으로 요청마다 그려지므로 `isIndexingReleased()` 도 요청 때 판정됩니다. 이 호출을 걷지 않습니다.
- 리스크 4(비교 `name` 의 공백): JSON-LD `name` 이 쉼표 뒤 공백 없이 `…,무엇이 다른가` 로 이어집니다. 시험(TC-014)과 골든이 요구하는 값이라 따랐습니다. 화면 `h1` 에 공백 노드를 넣는 대안은 TC-015 골든을 깨서 배제했습니다.
- 리스크 5(설명 이중 조립): `generateMetadata` 와 본문이 같은 지역 함수를 쓰지 않으면 TC-014 의 `description` 이 어긋날 수 있습니다. `descriptionOf` 한 곳에서만 `fmt` 를 부릅니다.
- 리스크 6(주소 원천): `webPageJsonLdBlock`·`homeJsonLdBlocks` 는 표지가 켜졌을 때만 `getSiteOrigin()` 을 부릅니다. 표지가 켜진 배포에 `NEXT_PUBLIC_SITE_URL` 이 없으면 `SiteOriginError` 로 페이지가 500 이 됩니다. 이는 TASK-2 가 정한 정책과 같습니다. 운영 값 주입은 TASK-8 입니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/server/seo/__tests__/json-ld.test.ts, apps/web/components/seo/__tests__/JsonLdScript.test.tsx / V3 충족 · static(json-ld.ts 의 시각·난수·헤더·환경값 패턴 0건, JsonLdScript.tsx 의 use client·훅 패턴 0건, Grep 단일 파일) / V4 충족 · 래퍼 GATE_VERIFY_RESULT=green | skip: 기존 호출처 0인 스텁 몸체 채움이고 시그니처 불변 | 미실행 — 구현 전 스텁이 빈 값을 내 새 테스트가 처음부터 빨갛다(첫 래퍼 실행의 json-ld.test.ts 실패는 테스트 자체의 모듈 평가 순서 오류였고 고쳤다) | 테스트: json-ld.test.ts, JsonLdScript.test.tsx ← V1 — 케이스 18개 / 경계값 6·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 1 (나머지는 빌더 값 대조)<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit apps/web/server/seo/__tests__/page-seo.test.ts / V2 충족 · integration test/acceptance/seo-geo-aeo/golden-body-text.test.ts(TC-015) · golden-private.test.ts(TC-010) 통과 / V4 충족 · 래퍼 green | skip: publicPageHeading 의 내용만 바꿨고 시그니처 불변 | 미실행 — 한 줄 공백 제거이고 되돌리면 한국어 제목 단언이 어긋남을 눈으로 확인하지 못함 | 테스트: page-seo.test.ts ← V1 — 케이스 2개 / 경계값 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · unit apps/web/server/seo/__tests__/page-json-ld.test.ts, integration json-ld-pages.test.ts(TC-011·012 통과) / V4 충족 · 래퍼 green | skip: page-json-ld.ts 는 신규 파일이고 홈 페이지는 기본 내보내기 컴포넌트만 바뀜 | 미실행 — 표지 꺼짐 갈래는 NEXT_PUBLIC_SITE_URL 을 비워 던지지 않음으로 단언 | 테스트: page-json-ld.test.ts ← V1 — 케이스 8개 / 판정 순서 2·null 빈값 4·화면 동작 2<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · integration json-ld-pages.test.ts(TC-014 통과) / V2 충족 · integration golden-body-text.test.ts(TC-015)·golden-private.test.ts(TC-010) 통과 / V4 충족 · 래퍼 green | skip: 세 페이지는 기본 내보내기 컴포넌트와 지역 함수만 바꿔 공용 심볼 변경 없음 | 미실행 — 새 판정 없음, 호출 연결만 | 테스트: 미작성 — 새 판정이 없고 webPageJsonLdBlock 판정은 batch 3 시험이 받는다<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 구현 꼴 참고(이름은 TASK-0a 정본 시그니처를 따른다):
  - `json-ld.ts`: `websiteJsonLd({ locale, description })` 는 `serializeJsonLd({ "@context": SCHEMA_ORG_CONTEXT, "@type": "WebSite", name: "crossfate", url, description, inLanguage: hreflangOf(locale), publisher: organizationRef() })` 를 냅니다. 빌더 다섯이 같은 꼴이고 `url` 계산은 `findPublicPage("home")?.paths.get(locale)` 를 `absoluteUrl` 로 감쌉니다.
  - 페이지 연결 꼴(홈): `{homeJsonLdBlocks(locale, getFaq(locale).map(({ q, a }) => ({ question: q, answer: a }))).map((json) => <JsonLdScript key={json} json={json} />)}`. 다른 세 페이지는 `const ld = webPageJsonLdBlock(page, locale, description)` 뒤에 `{ld && <JsonLdScript json={ld} />}` 를 둡니다. `page` 는 `generateMetadata` 와 같은 `findPublicPage(...)` 키(`type:<축 키>`·`system:<slug>`·`compare:<slug>`)로 찾습니다.
  - 새 단위 시험은 `vi.mock("../release", ...)` 로 표지를 정하고 `vi.stubEnv("NEXT_PUBLIC_SITE_URL", ...)`·`vi.stubEnv("ENABLED_LOCALES", "ko,en")` 을 건 뒤 `vi.unstubAllEnvs()` 로 되돌립니다(TASK-2 시험과 같은 방식). `JsonLdScript.test.tsx` 는 `react-dom/server` 의 `renderToStaticMarkup` 을 씁니다.
- 해설 글 `Article` 블록을 페이지에 다는 일은 TASK-4 입니다. `page-json-ld.ts` 에 글용 함수를 더할지는 TASK-4 가 정합니다.
