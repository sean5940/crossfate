<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: seo-geo-aeo
task-id: TASK-9
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-seo-geo-aeo-008, REQ-seo-geo-aeo-009, NFR-seo-geo-aeo-03]
tested-by: [TC-seo-geo-aeo-011, TC-seo-geo-aeo-012]
decided-by: [ADR-0009]
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-9: 홈 WebSite 주소를 운영 주소 하나로 바꾸고 FAQ 를 `faqItemsFor` 하나로 화면·JSON-LD 에 함께 넘기며 공개 페이지 수 셈을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0009 재승인 2절 「JSON-LD 형식과 필수 속성」 표 아래 문단(`WebSite.url`·`Organization.url` 은 `siteRootUrl()`), 「FAQ 를 보이는 페이지와 그 목록」, 「화면 FAQ 영역의 표지」, 「등록표」(공개 페이지 수를 등록표가 센다)와 6절 `site-origin.ts`·`public-pages.ts`·`faq-items.ts`(`context/TASK-0a.md` 2.1). REQ-seo-geo-aeo-008·009, NFR-seo-geo-aeo-03. 웨이브 1 TASK-3 이 만든 JSON-LD 위에서 바뀐 결정만 고친다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어·영어 홈의 `WebSite` 블록 `url` 이 언어와 상관없이 `<운영 주소>/` 다. 홈 화면 FAQ 와 `FAQPage` 블록이 같은 `faqItemsFor` 반환값에서 나오고 화면 FAQ 영역에 `data-faq-*` 표지가 붙는다. `countPublicPages` 가 등록표의 언어판 수를 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/seo/site-origin.ts` 의 `siteRootUrl()` 몸체(`absoluteUrl('/')`). `json-ld.ts` 의 `websiteJsonLd` 가 `url` 에 `siteRootUrl()` 을 쓰고 `organizationRef()` 의 기본 `url` 도 같은 값인지 맞춘다. 쓰지 않게 된 `homeUrl` 은 걷는다.
  - `apps/web/server/seo/public-pages.ts` 의 `countPublicPages` 몸체(`listPublicPages(env)` 가운데 `paths` 에 `locale` 이 있는 항목 수).
  - `apps/web/server/seo/faq-items.ts` 몸체: `faqItemsFor`(홈 `kind: 'home'` 이고 `getFaq(locale)` 가 비지 않으면 화면 순서대로 `{ question, answer }`, 답의 마크업은 뗀 화면 텍스트, 그 밖은 `null`), `listFaqPages`, `normalizeFaqText`.
  - 홈 `apps/web/app/[locale]/page.tsx`: `faqItemsFor(findPublicPage('home'), locale)` 반환값 하나를 FAQ 화면과 `homeJsonLdBlocks`(`server/seo/page-json-ld.ts`)에 함께 넘긴다. 홈 FAQ 를 그리는 자리(지금 `page.tsx` 인라인 `details`)를 FAQ 컴포넌트로 꺼내거나 그 자리에 `FAQ_DOM_ATTRS` 속성 넷(`data-faq-list`·`data-faq-item`·`data-faq-question`·`data-faq-answer`, 값은 빈 문자열)을 단다. 보이는 문구·순서·접힘(`details`)은 그대로다. 컴포넌트 이름과 경로는 TASK-0a 대응표의 권고를 따른다.
- 명시적 제외 (non-goals): FAQ 를 홈 밖 페이지에 새로 보이기, FAQ 문구(`i18n/*/faq.json`) 수정, `Article`·`WebPage`·`Organization` 블록의 다른 칸, UX Key(`data-ux-key`) 더하기, 사이트맵·robots·llms.txt(TASK-7), 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 표지가 꺼진 홈의 HTML(`homeJsonLdBlocks` 가 빈 배열이고 FAQ 화면은 그대로), 홈 화면 문구(REQ-seo-geo-aeo-011), TC-seo-geo-aeo-013·014·032 와 웨이브 1 홈 시험, `lib/__tests__/faq.test.ts`, 해설 글 홈 링크(TASK-4).

## 3. 의존성

- 선행 task: TASK-0m(웨이브 2 스텁과 고친 인수 테스트)
- 외부 자원·결정: 없음. 홈 밖에 FAQ 를 보이는 공개 페이지가 있다고 TASK-0a 가 적으면 그 페이지도 `faqItemsFor` 가 덮는다.

## 4. 검증 기준

- [ ] V1 [integration]: TC-seo-geo-aeo-011·012 가 CIC-0002 명령에서 통과한다.
- [ ] V2 [integration·golden]: TC-seo-geo-aeo-013·014·015 가 이 PR 에서도 통과하고, base 에서 통과하던 다른 TC 가 이 PR 에서 하나도 실패하지 않는다(PR 본문 CIC-0002 TC 별 base·PR 결과 표).
- [ ] V3 [static]: `rg -n "getFaq\(" apps/web/app` 이 0건이고(홈이 `faqItemsFor` 하나로 읽는다) `rg -n "data-faq-(list|item|question|answer)" apps/web` 로 찾은 속성이 홈 FAQ 를 그리는 한 파일에 넷 모두 있다. 표지를 끈 빌드에서 렌더한 한국어 홈 HTML 을 이 PR 의 base 와 견줘 차이가 `data-faq-*` 속성 넷뿐이라는 diff 를 PR 본문에 붙인다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 종료 코드 0 이고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 경로와 `.planning/epics/seo-geo-aeo/impl/TASK-9.md` 밖을 내지 않는다.

## N. Notes

- 웨이브 2 에서 새로 둔 task 다. 웨이브 1 TASK-3 은 done 이고 그 frontmatter 의 `tested-by`(TC-011·012)는 고치지 않았다. 바뀐 결정으로 두 TC 를 다시 green 으로 만드는 일이 이 task 다.
- `countPublicPages` 를 이 task 에 둔 까닭은 `context/TASK-0a.md` 4절이다. 이 값이 실제가 되면 TC-001·057·062 의 개수 단언이 선다. 세 TC 는 TASK-7·8 몫이다.
