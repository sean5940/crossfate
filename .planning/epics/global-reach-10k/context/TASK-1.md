# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-1 이 따르는 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. 6절 시그니처 전체와 스텁에 더한 ADR-0064·0065 심볼 시그니처는 `context/TASK-0a.md` 1절·1.2절에 있다. TASK-0a 가 확인한 값(감사 결과·선택자·콘텐츠 파일 위치·겹침 수)은 에픽 루트의 `impl/TASK-0a.md` 확인 표가 정본이다.

## 1. ADR-0076 2.1 사이트맵·hreflang 의 한 출처와 언어 집합

- 원본: Product `decisions/adr/0076-indexing-and-share-entry-events.md` 2.1절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 규칙: 등록표 항목의 `paths` 는 「그 언어 라우트가 200 이고 noindex 가 없고 canonical 이 그 주소 자신인 언어」 만 담는다. 사이트맵·`<link rel="alternate" hreflang>`·llms.txt 는 이 `paths` 만 읽으므로(ADR-0009) 이 규칙 하나로 세 출력이 함께 맞는다.
- 종류별 언어 표: `server/seo/public-pages.ts` 에 `PAGE_KIND_LOCALES` 를 둔다. 종류마다 `'enabled'`(켜진 언어 전부) 이거나 고정 언어 목록이다. `listPublicPages(env)` 는 `enabledLocales(env)` 와 이 표의 교집합으로 `paths` 를 만든다. 초기값은 `omikuji`·`type_index` 가 `['ko']` 이고 나머지는 지금 값 그대로다. 해설 글은 글 출처의 언어판이 있는 것만 담는 지금 규칙(ADR-0010) 그대로다.
- 유형 32쪽(`type`)과 그 밖의 종류의 영어 판이 운영에서 200 이 아니거나 noindex 거나 canonical 이 다르면 TASK-0a 감사(2.2)가 찾고 그 종류를 이 표에서 `['ko']` 로 둔다. 영어 판을 새로 열지 않는다(PRD 6절).
- 등록표를 거치지 않는 hreflang: 페이지 `generateMetadata` 가 `alternates.languages` 를 손으로 적은 곳(예: 영어 판 없는 페이지가 `en` 을 직접 적은 곳)이 있으면 `alternatesMetadata(findPublicPage(key), locale)` 로 바꾼다. 등록표 밖 페이지(결과·뽑기 결과·입력 화면 등)는 `alternates.languages` 를 내지 않는다. 이 규칙은 필수 게이트의 단위 시험 `metadataAlternatesFromRegistry` 가 지킨다(6절, 공개 페이지 라우트의 `generateMetadata` 결과의 `languages` 키 집합이 `pageAlternates(page, locale).languages` 와 같은지 본다).
- x-default 는 local-expressions 규칙(ADR-0074 2.6, ADR-0009)을 따른다. 접두어 없는 한국어 판이 있을 때 그 주소다. 이 에픽은 바꾸지 않는다. PRD N절 「두 에픽의 hreflang 배선이 한 곳이면 한 규칙」 은 `alternatesMetadata` 한 곳이라 이미 성립한다.
- `/en/omikuji` 는 열지 않는다(404 그대로). 사이트맵·다른 페이지 hreflang 에 나오지 않는 것은 위 표로 성립한다.

## 2. ADR-0076 2.2 사이트맵 전수 감사와 hreflang 판정

- 원본: 같은 ADR 2.2절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- `indexability.ts`(ADR-0064)에 hreflang 판정을 더한다. `hreflangLinksOf(html)` 이 `<link rel="alternate" hreflang href>` 를 문서 순서로 뽑고, `checkHreflangSet(views)` 가 사이트맵 주소마다 그 hreflang 대상이 200 인지(`hreflang_status`), 대상의 hreflang 이 처음 주소를 되가리키는지(`hreflang_return`)를 본다. `checkSitemapUrl` 은 지금처럼 200·noindex·자기 canonical 을 본다.
- `runIndexCheck`(운영 CLI)도 이 판정을 같이 돈다. 인수 시험은 ADR-0064 2.2 와 같이 앱이 만든 응답을 넣고, 운영에서 같은 판정을 배포 뒤 CLI 로 본다.
- 확인 주소 20 은 측정에서 기술 원인이 나오지 않았다(1절). 그래서 이 에픽은 확인 주소를 따로 고치지 않고, 사이트맵 전체(116 주소)를 위 판정으로 돌린 TASK-0a 감사 결과를 아래 표의 고침에 짝짓는다. 미색인 9 의 「품질·시간」 은 고치지 않고 판정 기록에 적는다(PRD 6절 첫 줄의 본문 보강이 다음 증분이다). 겹침은 2.9 가 따로 본다.

| 감사에서 나온 문제 | 이 에픽의 고침 |
|---|---|
| 사이트맵 누락 | 그 주소가 등록표 종류의 페이지인데 `paths` 에 그 언어가 빠졌으면 `PAGE_KIND_LOCALES`·글 출처를 고친다. 등록표 밖 주소면 고치지 않고 색인 대상에서 뺀다(공개 페이지 정의, ADR-0009) |
| noindex | 등록표 항목이면 그 페이지의 `NOINDEX_ROBOTS` 를 뗀다. 등록표 밖이면 그대로 두고 사이트맵·hreflang 에 없는지 본다 |
| 다른 주소를 가리키는 canonical | `generateMetadata` 를 `alternatesMetadata` 로 바꾼다(2.1) |
| 다른 페이지에서 닿는 링크 없음 | 해설 묶음이면 2.3 의 표에 그 페이지를 대상으로 하나 이상 넣는다. 유형·뽑기면 기존 허브(`/type`)·첫 화면 링크가 이미 있는지 TASK-0a 가 보고, 없으면 그 허브 목록에 넣는다(새 페이지는 만들지 않는다) |
| 404·이동 | 사이트맵·hreflang 에서 뺀다(2.1 표). 이동이 옛 주소의 영구 이동이면 그대로 두고 사이트맵에는 이동한 뒤 주소만 둔다 |
| hreflang 대상이 200 이 아니거나 되가리키지 않음 | 대상 언어를 `PAGE_KIND_LOCALES` 에서 빼거나(2.1) 손으로 적은 `alternates.languages` 를 등록표 경유로 바꾼다 |
| 품질·시간(크롤됨·색인 안 됨 등) | 고치지 않는다. 판정 기록에 적는다(PRD N절, 6절 첫 줄) |

- 색인에서 일부러 빼는 주소는 등록표 `paths` 에 넣지 않아 사이트맵·hreflang 에 0번 나온다.

## 3. ADR-0076 2.3 해설 묶음의 이어 읽기

- 원본: 같은 ADR 2.3절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 해설 묶음 페이지: 등록표 종류 `guide`(해설 글)·`system`(체계 해설)·`compare`(체계 비교) 항목이다. 해설 글 목록(`guide_index`)은 이미 모든 글을 링크하는 목록이라 대상이 아니다.
- 표: `content/guides/cluster-related.ts` 의 `CLUSTER_RELATED[locale]['<kind>:<slug>']` 가 대상 셋(`ClusterRef[]`)을 화면 순서로 든다. 손으로 쓴다. 고르는 규칙은 (1) 같은 체계를 다루는 다른 페이지(체계 해설 ↔ 그 체계를 다루는 해설 글·비교), (2) 같은 질문 갈래(시간·궁합·결과 해석 같은 주제)의 해설 글, (3) 등록표 순서에서 가까운 페이지 차례다. 페이지마다 셋을 두고 같은 언어 묶음 페이지가 셋보다 적으면 있는 만큼 둔다.
- 검증(필수 게이트 단위 시험): `validateClusterRelated()` 가 두 언어의 해설 묶음 페이지마다 (가) 표 항목이 있다, (나) 대상이 `RELATED_READING_MIN`(2) 이상이다, (다) 대상이 모두 같은 언어로 등록표에 있다(그래서 사이트맵 안 200 주소다), (라) 자기 자신·겹침이 없다를 본다. 어기면 `'<locale> <kind>:<slug>: <이유>'` 줄을 낸다. 등록표에 글이 늘거나 영어 판이 빠지면 이 시험이 병합 전에 잡는다.
- 그리기: 서버 컴포넌트 `RelatedReadingBlock` 이 `relatedReadingFor(ref, locale)` 의 항목(주소·제목·한 줄 설명)을 `section[data-ux-key=ux.global_reach_10k.02.related_list]` 안의 제목(ko 「이어서 읽기」, en 「Keep reading」)과 줄마다 `a[data-ux-key=ux.global_reach_10k.02.related_link]` 로 그린다. 제목은 `publicPageHeading(page, locale)`(ADR-0009), 설명은 해설 글이면 글 데이터의 요약, 체계 해설·비교면 그 페이지의 설명 메타 문장이다. 새 문구를 만들지 않는다. 링크는 `next/link` 가 아닌 서버 렌더 `<a href>` 로 두어 자바스크립트 없이 본문에 있다. 이벤트는 달지 않는다(PRD 4절에 없다).
- 자리: 비교 블록 뒤, 결과 안내(`ux.seo_geo_aeo.01.start_lead`) 앞이다. 폭 1100 이상의 오른쪽 단 배치는 CSS 그리드로만 옮기고 DOM 순서는 그대로다(UX-02 1절).
- 개인 결과 입구: 해설 글의 결과 안내 링크(`ux.seo_geo_aeo.01.start_link`, `birthInputPath(locale)` ADR-0010)를 그대로 쓴다. 체계 해설·비교 가운데 그 링크가 없는 언어 판이 있으면(TASK-0a 확인) 같은 결과 안내 컴포넌트를 같은 자리에 더한다. 문구는 그 언어의 기존 결과 안내 문구다.
- 시험 진입점: `guidePageElement`·`systemGuidePageElement`(ADR-0065)에 `comparePageElement(slug, locale)` 를 더한다(없을 때만). 세 페이지는 이 함수를 불러 그린다.

S4a 계획 메모: Source 에는 ADR-0065 시험 진입점이 없다. TASK-0a 가 `apps/web/test-support/page-elements.tsx` 에 세 진입점 스텁을 만들고 이 task 가 몸체를 채운다(`context/TASK-0a.md` 1.2절). 체계 해설·비교 페이지에는 `start_lead`·`start_link`·`compare_block` 이 지금 없으므로 이 task 가 결과 안내 컴포넌트를 더한다.

## 4. ADR-0076 2.9 체계·비교 본문 문단 겹침

- 원본: 같은 ADR 2.9절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 대상: 등록표 종류 `system`·`compare` 항목 가운데 그 언어의 `paths` 에 있는 페이지다(`listClusterPages` 와 같은 출처, 2.3). 두 언어 사이는 견주지 않는다(PRD N절).
- 본문 범위 표지: 세 페이지 틀이 본문 영역 바깥 요소 하나에 `data-cf-body` 를 단다. 그 안에서 모든 페이지에 같이 들어가는 틀 문구 요소에는 `data-cf-template` 를 단다. 틀 문구로 표시하는 요소는 참고용·오락용 안내, 결과 안내(`ux.seo_geo_aeo.01.start_lead`·`start_link`), 이어 읽기(`RelatedReadingBlock`, 2.3), 유형 링크 묶음(`TypeLinkBlock`), 다른 체계 해설·비교로 가는 기존 링크 목록이다. 머리·바닥 메뉴는 `data-cf-body` 밖이라 자동으로 빠진다. 시험 계획의 틀 문구 목록(PRD N절, QA 몫)은 이 표지가 달린 요소와 같아야 한다.
- 문단: `data-cf-body` 안이고 `data-cf-template` 조상이 없는 `p`·`li`·`dd`·`blockquote`·`td` 요소마다 텍스트 하나다. 텍스트는 태그를 떼고 HTML 엔티티를 풀고 앞뒤 공백을 지우고 연속 공백을 한 칸으로 줄인 값이다. 그 밖은 바꾸지 않는다(「글자까지 같은」). 빈 문단은 뺀다. 제목(`h1`~`h6`)은 문단이 아니다.
- 판정: 순수 모듈 `server/seo/body-overlap.ts` 의 `bodyParagraphsOf(html)` 가 위 규칙으로 문단을 뽑고 `paragraphOverlaps(pages)` 가 같은 언어 안 두 페이지마다 같은 문단을 `{ locale, a, b, text }` 로 낸다. 인수 시험은 사이트맵(앱 응답)에서 대상을 골라 `systemGuidePageElement`·`comparePageElement` 의 렌더 HTML 로 판정하고, 필수 게이트 단위 시험 `system and compare body paragraphs do not overlap` 이 같은 판정을 빈 목록으로 지킨다(새 체계·비교 글이 겹침을 다시 들이면 머지가 막힌다).
- 고침: TASK-0a 가 지금 코드로 `paragraphOverlaps` 를 돌려 겹침 묶음(같은 언어에서 같은 텍스트를 가진 문단 위치들)과 수를 센다. 묶음마다 등록표 순서에서 첫 페이지의 문단은 그대로 두고 나머지 페이지의 그 문단을 그 페이지의 체계·짝에 맞는 새 문장으로 다시 쓴다(ADR-0045 2.4 의 「첫 위치를 남기고 나머지를 다시 쓴다」 와 같은 규칙). 겹치지 않던 문단은 고치지 않는다. 문장은 그 페이지 글이 들어 있는 기존 콘텐츠 출처 파일에서 고친다(파일 위치는 TASK-0a 확인 항목 9). 한국어 문장은 ADR-0019 문체 검사를 그대로 지난다.
- 수가 많을 때: PRD N절은 「이 증분에 다 고치기 어려우면 S3 가 그 수를 적고 남은 고침을 6절로 넘긴다」 고 했다. 이 세션은 Source 를 읽지 못해 수를 셀 수 없다. 그래서 S4a 계획이 TASK-0a 의 수를 받아 다시 쓰는 문단을 언어당 task 하나 범위로 나눈다. 수가 이 증분에 맞지 않으면 AC-003 문장(짝마다 0개)이 이 증분에 지켜지지 않으므로 상류 확인 요청 2 로 올린다.

S4a 계획 메모: 계획 시점에는 겹침 수를 모른다. 기본 갈래는 상류 확인 요청 2 의 제안 (가)대로 이 task 가 모두 다시 쓰는 것이다(`tasks/TASK-1.md` N절).

## 5. ADR-0076 2.10 v5 언어 고르기 줄의 링크 대상과 hreflang

- 원본: 같은 ADR 2.10절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- 출처: 순수 함수 `languageLinksFor(pathname, env)` 가 열린 다른 언어마다 `{ locale, href, hreflang }` 를 낸다. 언어 고르기 줄(kr-language-links)을 그리는 컴포넌트는 이 함수만 읽는다. 사이트맵·`<link rel="alternate">` 와 같은 등록표 `paths`(2.1)를 쓰므로 한 규칙이다.
- 대상: 지금 경로가 등록표 항목이고 그 항목 `paths` 에 대상 언어가 있으면 그 언어 경로(짝)다. 없으면 DESIGN.md Do 「없으면 그 언어 첫 화면」 대로 해설 묶음 종류(`guide`·`system`·`compare`)는 그 언어의 해설 목록(`guide_index`), 그 밖(뽑기·유형·결과·입력 화면 등 등록표 밖 포함)은 그 언어 홈이다. 대상은 늘 등록표에 그 언어로 있는 주소라 404 로 가지 않는다.
- 속성: 짝일 때만 `<a href hreflang="<locale>">` 이다. 첫 화면으로 대신할 때는 `hreflang` 을 달지 않고 `lang="<locale>"` 만 단다. 그래서 영어 짝 없는 한국어 뽑기·유형 쪽 응답에 `hreflang="en"` 이 0개라는 AC-002 문장이 언어 고르기 줄을 넣은 뒤에도 성립한다. DESIGN.md 511행의 `<a href hreflang>` 은 짝이 있는 링크의 꼴로 읽었다(N절).
- UX-global-reach-10k-01 1절은 뽑기 결과의 「English」 를 「영어 판 같은 화면」 으로 적었다. 영어 뽑기는 열지 않으므로(2.1, `/en/omikuji` 404) 이 규칙대로 `/en` 으로 간다. 해설 묶음(UX-02)의 「한국어」 는 짝이 있으면 `hreflang="ko"` 를 단 짝 주소다.
- 지금 언어는 링크가 아닌 글자라 이 함수가 내지 않는다. 열린 언어는 `enabledLocales(env)` 이고 운영은 ko·en 이라 링크가 하나다.
- 언어 고르기 줄 컴포넌트 자체는 서비스 공통 틀(DESIGN.md v5, crossfate-s3-design-md)이다. 이 에픽은 링크 대상·속성 규칙과 그 단위 시험만 맡는다. 컴포넌트가 이미 코드에 있으면 이 함수를 읽도록 바꾸고, 아직 없으면 이 함수만 두고 그 컴포넌트를 짓는 쪽이 쓴다(TASK-0a 확인 항목 10). 언어 고르기 누름의 기존 이벤트(`locale_switch`, ADR-0074)는 그대로다.

S4a 계획 메모: 계획 시점에 Source 에 언어 고르기 줄 컴포넌트는 없다. 이 task 는 함수와 단위 시험만 둔다.

## 6. ADR-0076 2.7(이 task 몫)과 2.8

- 원본: 같은 ADR 2.7·2.8절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

2.7 가운데 이 task 몫 문단:

- 응답 타입·컴포넌트 props 에 필수 칸을 더하지 않는다. 새 칸(`surface`)은 선택 칸이라 지금 props 로 렌더하는 기존 시험은 그대로 돈다. `UrlIndexProblem['reason']` 합 타입에 값 둘이 는다. 그 값으로 전수 `switch`·`Record` 를 쓰는 기존 시험은 타입 검사가 잡고 그 task 가 같은 커밋에서 갈래를 더한다.
- 등록표의 `paths` 가 줄어 사이트맵 주소 목록을 글자로 견주는 기존 시험(seo-geo-aeo, type-intro-pages 의 기대 목록)이 있으면 2.1 을 넣는 task 가 그 기대값에서 빠진 영어 주소를 지운다. 다른 기대값은 고치지 않는다.
- 2.9 의 본문 표지(`data-cf-body`·`data-cf-template`)는 속성만 더해 DOM 순서·글을 바꾸지 않는다. 겹침을 고치려 바꾸는 문단은 그 페이지의 글을 글자로 견주는 기존 시험(체계 해설 풀이·비교 문장 시험이 있으면)의 기대값을 같은 커밋에서 고친다. TASK-0a 가 그 시험 파일을 찾는다.

S4a 계획 메모: 위 기존 시험이 QA 소유 인수 시험 경로에 있으면 TASK-0d 가 먼저 고친다. 이 task 는 엔지니어 소유 단위 시험만 같은 커밋에서 고친다.

2.8 검색 노출과 SEO 파일 생산:

- 본문은 Next.js App Router 서버 렌더라 스크립트 전 HTML 에 있다(ADR-0009). 이어 읽기 링크도 서버 컴포넌트의 `<a href>` 다(2.3).
- 메타 태그·Open Graph 는 페이지 `generateMetadata`, schema.org(`FAQPage`·`Article`·`WebPage`·`WebSite`)는 `server/seo/json-ld.ts` 빌더와 `JsonLdScript`, sitemap.xml 은 `app/sitemap.ts`(`buildSitemap`), robots.txt 는 `app/robots.ts`(`buildRobots`), llms.txt 는 `app/llms.txt/route.ts`(`buildLlmsTxt`)가 요청 때 만든다(정적 파일 아님, ADR-0009). 이 에픽은 sitemap·hreflang·llms.txt 의 언어 집합(2.1)과 해설 묶음 본문 링크(2.3)만 바꾼다. robots.txt·JSON-LD·메타 문구는 바꾸지 않는다.

## 7. ADR-0076 6절 가운데 이 task 가 몸체를 채우는 줄

- 원본: 같은 ADR 6절(전문은 `context/TASK-0a.md` 1절)
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

```text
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
  it: 'cluster related table validates for both locales'
  it: 'registry paths drop english for korean-only kinds'
  it: 'public page metadata alternates come from the registry'
  it: 'system and compare body paragraphs do not overlap'   // 두 언어의 system·compare 페이지 렌더 HTML 로 paragraphOverlaps 가 빈 목록
  it: 'body paragraphs skip template text'                  // data-cf-template 조상 문단과 data-cf-body 밖 문단을 내지 않는다
  it: 'language links carry hreflang only for registry pairs'   // /ko/omikuji·/ko/type 은 { en, '/en', null }, 짝 있는 해설은 짝 경로와 'en', 짝 없는 해설은 그 언어 guide_index 와 null
```

S4a 계획 메모: 시험 진입점은 `apps/web/server/type-pages/page-elements.tsx` 가 아니라 TASK-0a 가 만든 `apps/web/test-support/page-elements.tsx` 다(Source 에 ADR-0065 파일이 없다).

## 8. ADR-0076 7절 CI 체크

- 원본: 같은 ADR 7절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- CIC-0001(필수, job `.github/workflows/ci.yml#cic-0001-local-gates`): 로컬 게이트와 같은 다섯 명령이다. 2.3 의 `validateClusterRelated`, 2.1 의 등록표·메타데이터 단위 시험, 2.9 의 겹침 0 단위 시험이 여기서 돌아 머지를 막는다.
  - `corepack pnpm install --frozen-lockfile --prefer-offline`
  - `corepack pnpm test --exclude '**/acceptance/**'`
  - `corepack pnpm typecheck`
  - `corepack pnpm --filter @crossfate/web lint`
  - `corepack pnpm build`
- CIC-0002(비필수, job `.github/workflows/ci.yml#cic-0002-acceptance`): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 뒤 리포트를 올린다. 인수 시험이 실패해도 리포트가 올라간다.

## 9. 테스트 계획의 이 task tested-by TC

- 원본: Product `epics/global-reach-10k/test-plan.md` 2절
- git_blob: bcb3d486e4d0c9b50d44debab8be8168c26afc37

이 task 의 `tested-by` 는 TC-global-reach-10k-001·002·003·004·005·006·008·009·010·021 이다. 같은 blob 의 원문 전체가 `context/TASK-0d.md` 2절에 글자 그대로 있다. 아래는 그 가운데 이 task 의 TC 판정 줄 원문이다. 공통 규칙(운영과 같은 빌드 환경값, 양성 대조)과 1.1 확인 주소 표·1.3 틀 문구 목록은 `context/TASK-0d.md` 1절이다.

### TC-global-reach-10k-001 운영과 같은 빌드의 사이트맵 주소가 모두 200·색인 허용·자기 canonical 이고 /en/omikuji 와 404 주소가 없다
verifies: AC-global-reach-10k-001; oracle: integration

- 동작: 주소마다 ADR-0064 2.2 의 앱 응답 수집으로 자바스크립트 없는 응답을 만들고 `checkSitemapUrl` 로 판정한다. `runIndexCheck` 를 같은 가짜 fetcher 로 한 번 돌린다.
- 관측 결과:
  - 모든 주소의 응답이 200 이다. 404·3xx 가 0개다.
  - `robots` 메타·`X-Robots-Tag` 에 noindex 가 있는 응답이 0개다.
  - `<link rel="canonical">` 이 정확히 하나이고 그 href 가 요청한 절대 주소와 같다.
  - 사이트맵에 `https://crossfate.app/en/omikuji` 와 `/en/omikuji/` 로 시작하는 주소가 0개다.
  - `runIndexCheck` 가 사이트맵 주소에 대해 낸 문제 줄이 0개다.
  - 양성 대조: 주소 수가 0 이 아니고 ko·en 주소가 각각 하나 이상이다. 1.1 의 20 주소(C01~C20)가 모두 사이트맵에 있고 위 판정을 지난다. `/ko` 응답 본문에 「교차운세」, `/en` 응답 본문에 「Crossfate」 가 있다(release.json 스모크 `expect_text` 와 같다. 스모크 `tc` 가 이 TC 다).

### TC-global-reach-10k-002 한국어 전용 종류의 등록표 paths 에 영어가 없고 사이트맵·llms.txt 에도 영어 짝이 없다
verifies: AC-global-reach-10k-001; oracle: integration

- 관측 결과:
  - `PAGE_KIND_LOCALES.omikuji` 와 `PAGE_KIND_LOCALES.type_index` 가 `['ko']` 다.
  - 모은 항목마다 `paths` 에 `en` 키가 없다.
  - 그 항목들의 영어 주소(`/en` 접두 판)가 사이트맵과 llms.txt 에 0번 나온다.
  - 모든 항목의 `paths` 언어가 `enabledLocales(ENV_OPS)` 의 부분집합이다.
  - 양성 대조: 같은 환경에서 `PAGE_KIND_LOCALES` 가 `'enabled'` 인 종류 하나 이상은 `paths` 에 `ko`·`en` 이 둘 다 있다.

### TC-global-reach-10k-003 사이트맵 주소의 hreflang 이 가리키는 주소가 모두 200 이고 서로 되가리키며 한국어 뽑기·유형 쪽에 hreflang="en" 이 없다
verifies: AC-global-reach-10k-002; oracle: integration

- 관측 결과:
  - `checkHreflangSet` 이 낸 문제 줄이 0개다(`hreflang_status`·`hreflang_return` 모두 0).
  - hreflang 대상마다 응답이 200 이고, 그 대상의 hreflang 목록에 처음 주소가 있다.
  - 한국어 뽑기(`/omikuji`·`/ko/omikuji` 가운데 사이트맵에 있는 판)·유형 허브(`/type` 계열)·유형 쪽(`/type/<slug>` 계열) 응답과 `PAGE_KIND_LOCALES` 가 `['ko']` 인 종류의 응답에 `hreflang="en"` 속성이 0개다(대소문자 무시). `<link rel="alternate">` 만이 아니라 응답 HTML 의 모든 요소(v5 언어 고르기 줄의 `<a>` 포함, ADR-0076 2.10)에서 센다.
  - 같은 응답에 언어 고르기 줄이 그려져 있으면 그 영어 링크는 href 가 `/en` 이고 `lang="en"` 이며 `hreflang` 속성이 없다.
  - x-default 는 ADR-0074 2.6 규칙 그대로다. 한국어 판이 있는 페이지의 x-default href 는 접두어 없는 한국어 주소다.
  - 양성 대조: 손으로 만든 두 응답 묶음(A 가 B 를 가리키지만 B 는 A 를 가리키지 않음, A 가 404 인 C 를 가리킴)을 `checkHreflangSet` 에 넣으면 `hreflang_return` 1줄·`hreflang_status` 1줄이 나온다. 한국어 첫 화면 응답에는 `hreflang="en"` 이 하나 있다.

### TC-global-reach-10k-004 공개 페이지의 메타데이터 언어 대응과 canonical 이 등록표에서만 나온다
verifies: AC-global-reach-10k-002; oracle: integration

- 관측 결과:
  - 모든 공개 페이지·언어에서 반환이 빈 배열이다.
  - 등록표 밖 라우트의 메타데이터에 `alternates.languages` 가 없거나 빈 객체다.
  - 양성 대조: `languages` 에 등록표에 없는 `en` 을 더한 메타데이터를 손으로 만들어 넣으면 이유 줄이 하나 이상 나온다.

### TC-global-reach-10k-021 언어 고르기 줄의 링크는 등록표 짝일 때만 hreflang 을 달고 짝이 없으면 그 언어 첫 화면으로 간다
verifies: AC-global-reach-10k-002; oracle: integration

- 관측 결과:
  - `/ko/omikuji`·`/omikuji`·`/ko/type`·유형 쪽·`/ko/birth`·`/ko/result/abc` 는 `[{ locale: 'en', href: '/en', hreflang: null }]` 다.
  - `/ko/system/saju` 는 `[{ locale: 'en', href: '/en/system/saju', hreflang: 'en' }]`, `/en/system/saju` 는 `[{ locale: 'ko', href: <등록표의 한국어 경로>, hreflang: 'ko' }]` 다.
  - 영어 판이 없는 한국어 해설 글은 `{ locale: 'en', href: <영어 guide_index 경로>, hreflang: null }` 다.
  - 모든 등록표 항목·언어에서 반환 길이가 「열린 언어 수 − 1」 이고 지금 언어가 없으며, `hreflang` 이 null 이 아닌 링크의 href 는 그 항목 `paths` 의 그 언어 경로와 같고, 모든 href 가 TC-001 의 사이트맵 주소 안에 있다(404 로 가지 않는다).
  - 양성 대조: 반환 가운데 `hreflang` 이 null 인 것과 아닌 것이 각각 하나 이상이다.

### TC-global-reach-10k-005 같은 언어의 체계 해설·체계 비교 페이지 두 쪽마다 틀 문구를 뺀 같은 본문 문단이 0개다
verifies: AC-global-reach-10k-003; oracle: integration

- 관측 결과:
  - `paragraphOverlaps` 반환이 빈 배열이다. 실패하면 `{ locale, a, b, text }` 를 모두 실패 메시지에 낸다.
  - 모은 페이지의 주소가 모두 사이트맵 안이고, 사이트맵의 `system`·`compare` 주소가 하나도 빠지지 않았다(두 집합이 같다).
  - 페이지마다 `bodyParagraphsOf` 가 throw 하지 않는다(`data-cf-body` 가 있다).
  - 양성 대조: 두 언어 모두 페이지가 넷 이상이고 페이지마다 문단이 하나 이상이다. 1.1 의 C03~C20 주소가 모은 페이지에 모두 있다.

### TC-global-reach-10k-006 본문 문단 판정이 틀 문구와 본문 밖 문단과 다른 언어를 빼고 틀 문구 목록의 요소가 모두 표지 안에 있다
verifies: AC-global-reach-10k-003; oracle: integration

- 관측 결과:
  - 1번: (가) 1건, (마) 1건이고 나머지 (나)·(다)·(라)·(바)·(사)·(아) 는 0건이다. `data-cf-body` 가 없는 HTML 은 `bodyParagraphsOf` 가 throw 한다. `normalizeParagraphText('  a&amp;b\n  c ')` 가 `'a&b c'` 다.
  - 2번: T01·T02 요소는 `data-cf-body` 조상이 없다. T03~T07 요소는 자기나 조상에 `data-cf-template` 가 있다. `related_list` 섹션은 자기에 `data-cf-template` 를 단다.
  - 2번: `ux.seo_geo_aeo.01.page_title`·`short_answer`·`body`·`compare_block` 요소는 `data-cf-template` 조상이 없다(본문을 틀로 숨기지 않았다).
  - 양성 대조: 2번에서 두 언어 모두 T04·T05 요소가 페이지마다 하나 이상 찾아진다.

### TC-global-reach-10k-008 이어 읽기 표가 두 언어의 해설 묶음 페이지마다 같은 언어 대상 둘 이상을 든다
verifies: AC-global-reach-10k-004; oracle: integration

- 관측 결과:
  - `validateClusterRelated()` 가 빈 배열이다.
  - 항목마다 `relatedReadingFor` 반환이 `RELATED_READING_MIN`(2) 이상이고, 모든 `href` 가 같은 언어 공개 경로이며 TC-001 의 사이트맵 주소 안에 있고, 자기 자신과 겹침이 없다.
  - `listClusterPages` 의 종류가 `guide`·`system`·`compare` 셋 가운데 하나뿐이고 `guide_index` 가 없다.
  - 양성 대조: 두 언어의 `listClusterPages` 가 각각 3개 이상이다. 손으로 만든 표(대상 하나뿐인 항목, 자기 자신을 가리키는 항목, 영어 항목이 한국어 전용 주소를 가리키는 항목, 빠진 항목, 같은 대상이 두 번인 항목)를 넣으면 `fewer_than_min`·`self`·`missing_target`·`missing_entry`·`duplicate` 줄이 하나씩 나온다.

### TC-global-reach-10k-009 자바스크립트 없이 그린 해설 묶음 페이지 본문에 이어 읽기 링크 둘 이상과 같은 언어 개인 결과 입구가 있고 입구가 그 언어 입력 화면을 연다
verifies: AC-global-reach-10k-004; oracle: integration

- 관측 결과:
  - HTML 에 `section[data-ux-key="ux.global_reach_10k.02.related_list"]` 가 정확히 하나 있고, 그 안의 제목이 한국어 판은 「이어서 읽기」, 영어 판은 「Keep reading」 이다(`RELATED_READING_TITLE`).
  - 그 안에 `a[data-ux-key="ux.global_reach_10k.02.related_link"]` 가 둘 이상 있다. 모든 href 가 같은 언어 해설 묶음 페이지이고 자기 주소가 아니며, 그 주소의 응답이 200 이다.
  - 같은 HTML 에 `[data-ux-key="ux.seo_geo_aeo.01.start_link"]` 링크가 하나 이상 있고 href 가 `birthInputPath(locale)` 다(한국어 `/birth` 계열, 영어 `/en/birth`).
  - 그 href 의 응답이 200 이고 `<html lang>` 이 그 언어이며 생년월일 입력 폼(`form` 안 날짜 입력 요소)이 그려진다.
  - 이어 읽기 목록이 문서 순서에서 `ux.seo_geo_aeo.01.compare_block` 뒤, `ux.seo_geo_aeo.01.start_lead` 앞에 있다(비교 블록이 없는 페이지는 결과 안내 앞만 본다. UX-global-reach-10k-02 1절).
  - 양성 대조: 렌더 HTML 에서 `<script` 요소를 지운 뒤에도 위 링크가 남는다(링크가 클라이언트 전용이 아니다). 두 언어 모두 세 종류(guide·system·compare)에서 한 페이지 이상을 그렸다.

### TC-global-reach-10k-010 해설 묶음의 이어 읽기 링크가 다른 언어나 사이트맵 밖으로 가지 않는다
verifies: AC-global-reach-10k-004; oracle: integration

- 관측 결과:
  - 한국어 판의 링크 가운데 `/en/` 으로 시작하는 것이 0개, 영어 판의 링크 가운데 `/en/` 으로 시작하지 않는 것이 0개다.
  - 사이트맵에 없는 링크가 0개다.
  - `RelatedReadingBlock` 에 빈 `items` 를 넘기면 `null` 이다(목록이 비면 그리지 않는다).
  - 양성 대조: 모은 링크 수가 해설 묶음 페이지 수 × 2 이상이다.

## 10. 화면 명세 UX-global-reach-10k-02(이 task 가 그리는 해설 끝)

- 원본: Product `epics/global-reach-10k/ux/screens/UX-global-reach-10k-02.md` 1절 일부·3절 일부·4절
- git_blob: 73dfdb052ee4efbcee05e9017efc152368a9b206

1절 일부:

- 이어 읽기 조각: 비교 조각 뒤, 결과 안내 앞. 연치자 조각 하나에 목록 제목 「Keep reading」(Hahmlet 700 20/28) 아래 같은 언어 해설 묶음 페이지 세 편의 제목 링크가 한 줄씩 있고 링크마다 아래에 한 줄 설명(kr-caption, ink-muted)이 붙는다. 줄 사이는 1px 솔기 선이다. 번호·아이콘·카드·화살표가 없다. 링크 제목은 쪽(#34506f) 글자에 밑줄이다. 링크는 자바스크립트 없이 서버에서 그린 `a` 이고 모두 200 을 내는 사이트맵 안 주소다. 세 편을 고르는 규칙(같은 체계·같은 주제 먼저)은 S3 엔지니어가 정하고 손으로 쓴 목록이어도 된다(PRD N절). 자기 자신은 넣지 않는다.
- 결과 안내 조각: 연쑥 조각에 「You can make a free result from your birth date.」 와 화면에 하나뿐인 홍화 채운 버튼 「Make my free result」(같은 언어 /en/birth, 높이 56, 모서리 4). 한국어 판은 같은 자리에 한국어 문구와 /birth 다.
- 폭 1280: 왼쪽 서랍 280(바탕 kr-changho, 오른쪽 1px 솔기, 서비스 이름 「Crossfate」, 그 아래 언어 고르기 줄, 메뉴 다섯과 높이 48 조각 선택 줄). 본문은 서랍 오른쪽 끝에서 24 띄운 왼쪽 기준선에 머리줄과 주인공 조각의 왼쪽을 맞추고 최대 폭 936 이다. 1100 이상은 두 단이다. 왼쪽 글 단 576(주인공 조각·본문·비교·결과 안내), 단 사이 24, 오른쪽 단 336 에 이어 읽기 조각을 위에 붙여 둔다. 옆 조각 폭은 64 다. 오른쪽 단 아래 남는 면은 kr-changho 바탕으로 비운다. 1100 미만은 한 단이고 이어 읽기 조각은 비교 조각 뒤에 온다.

3절 일부:

| 자리 | 문구 |
|---|---|
| 이어 읽기 제목 | Keep reading |
| 결과 안내 | You can make a free result from your birth date. |
| 결과 링크 | Make my free result |
| 이어 읽기 제목(한국어 판) | 이어서 읽기 |

이어 읽기 링크 세 편은 예시다. 실제로는 엔지니어가 정한 규칙으로 그 페이지와 가까운 같은 언어 해설 묶음 페이지 둘 이상을 고르고, 문구는 그 페이지의 제목과 그 페이지 짧은 답에서 뽑은 한 줄이다.

4절:

| 요소 | UXKEY | 동작 |
|---|---|---|
| 글 제목 | uxkey:ux.seo_geo_aeo.01.page_title | 이어받은 Key. h1 |
| 짧은 답 | uxkey:ux.seo_geo_aeo.01.short_answer | 이어받은 Key |
| 본문 | uxkey:ux.seo_geo_aeo.01.body | 이어받은 Key. 소제목과 문단 |
| 비교 블록 | uxkey:ux.seo_geo_aeo.01.compare_block | 이어받은 Key. 직계 글자 없음 |
| 비교 제목 | uxkey:ux.seo_geo_aeo.01.compare_heading | 이어받은 Key |
| 이어 읽기 목록 | uxkey:ux.global_reach_10k.02.related_list | 새 Key. 같은 언어 해설 묶음 링크 둘 이상을 담는다. 직계 글자 없음 |
| 이어 읽기 링크 | uxkey:ux.global_reach_10k.02.related_link | 새 Key. 링크마다 같은 Key. 제목만 감싸고 같은 언어 해설 묶음 페이지로 간다 |
| 결과 안내 | uxkey:ux.seo_geo_aeo.01.start_lead | 이어받은 Key |
| 결과 링크 | uxkey:ux.seo_geo_aeo.01.start_link | 이어받은 Key. 주 행동, 같은 언어 개인 결과 입력 화면으로 간다 |

UXDR-0072(git_blob c957d88a38b887facec981c7139110d502bd672e) 2절 부연 가운데 이 task 몫: 「02 이어 읽기 조각: 「Keep reading」 제목 아래 같은 언어의 다른 해설 묶음 페이지 셋을 쪽 밑줄 링크와 한 줄 설명으로 나열하고 줄 사이를 1px 솔기로 가른다(새 Key ux.global_reach_10k.02.related_list·related_link). 결과 안내 조각의 「Start my reading」 이 주 CTA 하나다.」 문구는 화면 명세 3절이 정본이다(「Make my free result」).
