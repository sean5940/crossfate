# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일이 TASK-0d 가 따르는 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. 시그니처는 `context/TASK-0a.md` 1절(ADR-0076 6절)과 1.2절을 본다. 경로 맞춤은 이 파일 1절 머리 말고 `tasks/TASK-0d.md` 2절을 따른다(테스트 루트는 루트 `test/acceptance/global-reach-10k/`).

## 1. 승인된 테스트 계획 머리말과 1절

- 원본: Product `epics/global-reach-10k/test-plan.md` 머리말·1절
- git_blob: bcb3d486e4d0c9b50d44debab8be8168c26afc37

S3 설계에서 QA 가 쓴다. 입력은 PRD, UXDR-0067, UXDR-0072(v5 조각보 판), UX Key 레지스트리, ADR-0076(6절 시그니처), analytics-spec, release.json, questions.md 이고 구현 코드는 보지 않는다.
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC 만 가리킨다(이 PRD 에는 NFR 이 없다). `oracle` 은 widget·integration·device_manual 가운데 하나다. golden TC 는 없다.
코드 앵커: Vitest `it('TC-global-reach-10k-NNN <시나리오>', ...)`. 테스트 이름 앞머리에 TC-ID 를 둔다. device_manual TC 는 사람 서명(SGN)이 앵커다.

### 1. 범위와 전략

이 에픽이 바꾸는 것은 넷이다. (1) 사이트맵·hreflang·llms.txt 의 언어 집합(등록표 `paths` 와 `PAGE_KIND_LOCALES`), (2) 체계 해설·체계 비교 본문의 겹친 문단(`data-cf-body`·`data-cf-template` 표지와 `paragraphOverlaps`), (3) 해설 묶음 페이지 끝의 이어 읽기 목록(`CLUSTER_RELATED`·`RelatedReadingBlock`), (4) 공유 표지 `share=<surface>` 와 세 이벤트(`entry_view`·`share_view`·`share_click`). 새 화면·새 주소는 없다(PRD 3절).

배포 전에 볼 수 있는 것은 모두 자동 시험으로 둔다(체크리스트 `design-engineer-14`). 사람 서명은 운영에서만 볼 수 있는 둘만 둔다. 하나는 운영 주소에서 돌리는 색인 점검과 Search Console URL 검사(TC-007)이고, 다른 하나는 운영 GA4 속성의 디버그 보기(TC-020)다. 운영 측정 ID 는 S6 빌드 때만 들어가서(ADR-0076 2.5, release.json `analytics.measurement_env`) 배포 전 빌드는 운영 GA4 디버그 보기에 이벤트를 남기지 못한다. 그래서 두 TC 는 `phase: post_deploy` 다. 모든 AC 에 배포 전에 볼 수 있는 자동 TC 가 둘 이상 함께 있다.

수준별 쓰임:

| oracle | 이 에픽에서 뜻 | 도구 |
|---|---|---|
| integration | Node 프로세스에서 앱이 만든 응답(`buildSitemap()`, 공개 페이지 `generateMetadata`, 페이지 요소를 서버 렌더한 HTML)과 ADR-0076 6절 순수 함수(`withShareMarker`·`entryViewParams`·`validateClusterRelated`·`checkHreflangSet`·`paragraphOverlaps` 등)를 불러 단언한다. 응답 수집은 ADR-0064 2.2 의 인수 시험 방식(가짜 fetcher 로 앱 응답을 `runIndexCheck`·`indexability.ts` 판정에 넣는 것)을 그대로 쓴다 | Vitest(node 환경) |
| widget | `EntryViewBeacon`·`ShareViewTracker`·`OmikujiShareBox`·`ShareBar`·`SendLinkBox` 를 jsdom 에 그리고 동의 상태·`sessionStorage`·IntersectionObserver·`navigator.share`·클립보드·카카오 SDK 를 가짜로 넣어 GA4 호출과 나가는 주소를 단언한다 | Vitest + Testing Library(jsdom) |
| device_manual | 운영 배포 뒤 사람이 운영 CLI 출력·Search Console·GA4 화면에서 본다 | 브라우저, Search Console, GA4 디버그 보기 |

공통 규칙(모든 자동 TC):

- 「운영과 같은 빌드」 는 ADR-0076 7절 전제의 운영 환경값이다. `NEXT_PUBLIC_SITE_URL=https://crossfate.app`, 색인 표지 on, 운영 `ENABLED_LOCALES`(`ko,en`). 이 값은 시험이 인자·`ENV_OPS` 로 넘기고 CI job env 에 넣지 않는다.
- 「자바스크립트 없이 요청」 은 페이지를 서버에서 그린 HTML 문자열만 보는 것이다. 클라이언트 스크립트를 돌리지 않는다.
- GA4 는 ADR-0024 의 `installGtagProbe` 로 가짜를 둔다. 「GA4 디버그 보기의 N건」 은 자동 TC 에서 그 가짜가 받은 `gtag('event', <이름>, <매개변수>)` 호출 수다. 운영 GA4·외부 네트워크·운영 D1 에 닿지 않는다.
- 「분석 쿠키에 동의한 세션」 은 ADR-0024 동의 저장 값을 granted 로 둔 jsdom 문맥이고, 「거절한 세션」 은 denied 다. 「새 세션」 은 비운 `sessionStorage` 다. 비콘 TC 는 `EntryViewBeaconProps` 의 `storage`·`read` 로 저장소와 주소·참조를 넣는다(ADR-0076 6절).
- 단언 머리마다 양성 대조를 하나 둔다. 견줄 대상이 빈 배열·빈 문자열이면 시험이 바로 실패한다(예: 사이트맵 주소 수가 0 이 아니다, 가짜 GA4 가 받은 호출이 0 이 아닌 시나리오가 하나 있다).
- 공유 표지 이름은 ADR-0076 2.4 가 정한 `share` 다. TASK-0a 가 이름을 `cf_share` 로 바꾸면(ADR-0076 N절 6) 이 계획의 `share` 를 모두 그 이름으로 읽는다.
- 인수 시험의 공통 머리 단언은 그 파일의 TC 를 소유한 task 가 만드는 심볼만 견준다. 다른 task 가 채울 상수·표를 머리에서 견주지 않는다(체크리스트 `plan-qa-07`).

TC 와 AC 의 짝: 모든 AC 에 자동 TC 가 둘 이상 있다. 한 TC 는 구현 task 하나로 green 이 되게 나눴다. 사이트맵 언어 집합(TC-001·002), hreflang 판정(TC-003·004), v5 언어 고르기 줄의 링크 대상과 `hreflang`(TC-021), 본문 겹침 판정과 틀 문구 표지(TC-005·006), 이어 읽기 표와 그리기(TC-008~010), 공유 표지 함수와 상자(TC-011~013), 유입 판정 함수와 비콘(TC-014~016), 공유 노출·누름(TC-017), 동의·매개변수(TC-018·019) 차례다.

#### 1.1 확인 주소 표(PRD 용어집 check_urls)

questions.md 「확인 주소 20개의 상태」(2026-12-22 09:45 감시 세션 측정, Search Console URL 검사 API)를 그대로 옮긴다. 20 주소 모두 응답 200·이동 없음·noindex 없음·자기 canonical·사이트맵 있음이었다. 색인되지 않은 9 의 원인 갈래는 「품질·시간」 이고 기술 원인이 없다. 그래서 승인된 PRD 는 이 주소를 고치는 AC 를 두지 않았다. 이 표는 (가) TC-001 의 양성 대조(고침 뒤에도 20 주소가 사이트맵에 남고 판정을 지난다)와 (나) TC-007 의 배포 뒤 참고 기록에만 쓴다. 색인 여부는 어느 TC 의 합격 조건도 아니다(PRD N절).

| 행 | 주소 | URL 검사 상태(측정 때) | 종류 |
|---|---|---|---|
| C01 | https://crossfate.app/ | Submitted and indexed | home |
| C02 | https://crossfate.app/en | Submitted and indexed | home |
| C03 | https://crossfate.app/system/saju | Submitted and indexed | system |
| C04 | https://crossfate.app/en/system/saju | URL is unknown to Google | system |
| C05 | https://crossfate.app/system/thai | Submitted and indexed | system |
| C06 | https://crossfate.app/en/system/thai | Submitted and indexed | system |
| C07 | https://crossfate.app/system/western | Submitted and indexed | system |
| C08 | https://crossfate.app/en/system/western | Submitted and indexed | system |
| C09 | https://crossfate.app/system/numerology | Submitted and indexed | system |
| C10 | https://crossfate.app/en/system/numerology | URL is unknown to Google | system |
| C11 | https://crossfate.app/compare/saju-vs-thai | URL is unknown to Google | compare |
| C12 | https://crossfate.app/en/compare/saju-vs-thai | Submitted and indexed | compare |
| C13 | https://crossfate.app/compare/saju-vs-western | Discovered - currently not indexed | compare |
| C14 | https://crossfate.app/en/compare/saju-vs-western | Discovered - currently not indexed | compare |
| C15 | https://crossfate.app/compare/thai-vs-western | URL is unknown to Google | compare |
| C16 | https://crossfate.app/en/compare/thai-vs-western | URL is unknown to Google | compare |
| C17 | https://crossfate.app/compare/saju-vs-numerology | Discovered - currently not indexed | compare |
| C18 | https://crossfate.app/en/compare/saju-vs-numerology | URL is unknown to Google | compare |
| C19 | https://crossfate.app/compare/thai-vs-numerology | Submitted and indexed | compare |
| C20 | https://crossfate.app/en/compare/thai-vs-numerology | Submitted and indexed | compare |

이 표는 `apps/web/test/acceptance/fixtures/global-reach-10k/check-urls.json` 으로 옮긴다(행마다 `row`·`url`·`state`·`kind`). 작성 task(TASK-0b)가 글자 그대로 옮긴다.

#### 1.2 유입 판정 표(AC-global-reach-10k-006 의 오라클)

`entryViewParams({ href, referrer })` 의 기대 값이다. 지금 호스트는 `crossfate.app` 이다. 「없음」 은 그 칸을 싣지 않는다는 뜻이다.

| 행 | href | referrer | entry | lang | page_type |
|---|---|---|---|---|---|
| E01 | `https://crossfate.app/ko/omikuji?share=omikuji` | (빈 값) | share | ko | omikuji |
| E02 | `https://crossfate.app/en/guides/x?share=result` | `https://www.google.com/` | share | en | guide |
| E03 | `https://crossfate.app/ko` | `https://www.google.com/` | search | ko | home |
| E04 | `https://crossfate.app/en/system/western` | `https://www.google.co.kr/` | search | en | system |
| E05 | `https://crossfate.app/ko/type` | `https://m.search.naver.com/search.naver?query=x` | search | ko | type |
| E06 | `https://crossfate.app/ko` | `android-app://com.google.android.googlequicksearchbox/` | search | ko | home |
| E07 | `https://crossfate.app/ko` | (빈 값) | direct | ko | home |
| E08 | `https://crossfate.app/` | (빈 값) | direct | ko | home |
| E09 | `https://crossfate.app/ko/match/abc` | `https://example.org/post` | other | ko | result |
| E10 | `https://crossfate.app/ko` | `https://gemini.google.com/app` | other | ko | home |
| E11 | `https://crossfate.app/ko` | `not a url` | other | ko | home |
| E12 | `https://crossfate.app/ko/guides` | `https://crossfate.app/ko` | (null, 보내지 않음) | | |
| E13 | `https://crossfate.app/ko/birth` | (빈 값) | direct | ko | 없음 |
| E14 | `https://crossfate.app/ko/invite/abc` | (빈 값) | direct | ko | result |
| E15 | `https://crossfate.app/ko?share=bogus` | (빈 값) | direct | ko | home |
| E16 | `https://crossfate.app/en/compare/saju-vs-western` | `https://duckduckgo.com/` | search | en | compare |
| E17 | `https://crossfate.app/ko/result/abc` | `https://www.bing.com/` | search | ko | result |
| E18 | `https://crossfate.app/compare/saju-vs-thai` | `https://www.google.com/` | search | ko | compare |

E13 은 ADR-0076 N절 상류 확인 요청 1 의 지금 답 (가)(일곱 값 밖이면 `page_type` 칸 없이 보낸다)를, E14 는 ADR-0076 N절의 「궁합 초대는 result」 를 따른다. 답이 바뀌면 이 두 행만 고친다. E16·E18 의 비교 경로는 questions.md 확인 주소(C11·C14)의 실제 주소다. E18 은 접두어 없는 한국어 주소다.

#### 1.3 틀 문구 목록(PRD N절, AC-global-reach-10k-003 에서 뺄 문구)

PRD N절은 틀 문구 목록을 S3 QA 가 시험 계획에 적게 했다. ADR-0076 2.9 의 표지 규칙과 같다. 이 목록의 요소는 `data-cf-template` 를 달거나(또는 그 조상이 달거나) `data-cf-body` 밖에 있어야 한다.

| 행 | 틀 문구 | 찾는 방법 | 처리 |
|---|---|---|---|
| T01 | 머리 메뉴·서랍·아래 탐색 막대 | `header`·`nav`·서랍 요소 | `data-cf-body` 밖 |
| T02 | 바닥글 | `footer` | `data-cf-body` 밖 |
| T03 | 참고용·오락용 안내 | 기존 안내 컴포넌트(TASK-0a 가 선택자를 적는다) | `data-cf-template` |
| T04 | 결과 안내와 결과 링크 | `[data-ux-key="ux.seo_geo_aeo.01.start_lead"]`·`[data-ux-key="ux.seo_geo_aeo.01.start_link"]` | `data-cf-template` |
| T05 | 이어 읽기 목록 | `[data-ux-key="ux.global_reach_10k.02.related_list"]` | `data-cf-template`(`RelatedReadingBlock` 이 스스로 단다) |
| T06 | 유형 링크 묶음 | `TypeLinkBlock`(TASK-0a 가 선택자를 적는다) | `data-cf-template` |
| T07 | 다른 체계 해설·비교로 가는 기존 링크 목록 | 기존 목록 컴포넌트(TASK-0a 가 선택자를 적는다) | `data-cf-template` |

목록 밖 요소(글 제목 `ux.seo_geo_aeo.01.page_title`, 짧은 답 `short_answer`, 본문 `body`, 비교 블록 `compare_block`)는 틀 문구가 아니라 견준다. 이 목록에 행을 더하려면 이 계획을 고친다(ADR-0076 3절 리스크 마지막 줄). 선택자는 `fixtures/global-reach-10k/template-selectors.json` 에 행마다 둔다.

## 2. 승인된 테스트 계획 2절(자동 TC 열아홉과 배포 뒤 TC 둘)

- 원본: Product `epics/global-reach-10k/test-plan.md` 2절
- git_blob: bcb3d486e4d0c9b50d44debab8be8168c26afc37

### TC-global-reach-10k-001 운영과 같은 빌드의 사이트맵 주소가 모두 200·색인 허용·자기 canonical 이고 /en/omikuji 와 404 주소가 없다
verifies: AC-global-reach-10k-001; oracle: integration

- 전제: 운영과 같은 빌드 환경값. `buildSitemap()` 결과(색인 파일이 있으면 그 아래 파일 전부)의 주소 목록. 1.1 `check-urls.json`.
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

- 전제: 운영과 같은 빌드 환경값. `PAGE_KIND_LOCALES`, `listPublicPages(ENV_OPS)`, `buildLlmsTxt()` 결과.
- 동작: 종류가 `omikuji`·`type_index` 인 항목과, `PAGE_KIND_LOCALES` 값이 `['ko']` 인 모든 종류의 항목을 모은다.
- 관측 결과:
  - `PAGE_KIND_LOCALES.omikuji` 와 `PAGE_KIND_LOCALES.type_index` 가 `['ko']` 다.
  - 모은 항목마다 `paths` 에 `en` 키가 없다.
  - 그 항목들의 영어 주소(`/en` 접두 판)가 사이트맵과 llms.txt 에 0번 나온다.
  - 모든 항목의 `paths` 언어가 `enabledLocales(ENV_OPS)` 의 부분집합이다.
  - 양성 대조: 같은 환경에서 `PAGE_KIND_LOCALES` 가 `'enabled'` 인 종류 하나 이상은 `paths` 에 `ko`·`en` 이 둘 다 있다.

### TC-global-reach-10k-003 사이트맵 주소의 hreflang 이 가리키는 주소가 모두 200 이고 서로 되가리키며 한국어 뽑기·유형 쪽에 hreflang="en" 이 없다
verifies: AC-global-reach-10k-002; oracle: integration

- 전제: TC-001 과 같은 주소와 응답.
- 동작: 주소마다 `hreflangLinksOf(html)` 로 hreflang 링크를 모은다. 사이트맵 주소와 그 hreflang 대상 전부의 응답을 절대 주소 키로 묶어 `checkHreflangSet(views)` 를 부른다.
- 관측 결과:
  - `checkHreflangSet` 이 낸 문제 줄이 0개다(`hreflang_status`·`hreflang_return` 모두 0).
  - hreflang 대상마다 응답이 200 이고, 그 대상의 hreflang 목록에 처음 주소가 있다.
  - 한국어 뽑기(`/omikuji`·`/ko/omikuji` 가운데 사이트맵에 있는 판)·유형 허브(`/type` 계열)·유형 쪽(`/type/<slug>` 계열) 응답과 `PAGE_KIND_LOCALES` 가 `['ko']` 인 종류의 응답에 `hreflang="en"` 속성이 0개다(대소문자 무시). `<link rel="alternate">` 만이 아니라 응답 HTML 의 모든 요소(v5 언어 고르기 줄의 `<a>` 포함, ADR-0076 2.10)에서 센다.
  - 같은 응답에 언어 고르기 줄이 그려져 있으면 그 영어 링크는 href 가 `/en` 이고 `lang="en"` 이며 `hreflang` 속성이 없다.
  - x-default 는 ADR-0074 2.6 규칙 그대로다. 한국어 판이 있는 페이지의 x-default href 는 접두어 없는 한국어 주소다.
  - 양성 대조: 손으로 만든 두 응답 묶음(A 가 B 를 가리키지만 B 는 A 를 가리키지 않음, A 가 404 인 C 를 가리킴)을 `checkHreflangSet` 에 넣으면 `hreflang_return` 1줄·`hreflang_status` 1줄이 나온다. 한국어 첫 화면 응답에는 `hreflang="en"` 이 하나 있다.

### TC-global-reach-10k-004 공개 페이지의 메타데이터 언어 대응과 canonical 이 등록표에서만 나온다
verifies: AC-global-reach-10k-002; oracle: integration

- 전제: 운영과 같은 빌드 환경값. `listPublicPages(ENV_OPS)` 의 모든 항목과 그 `paths` 언어.
- 동작: 항목·언어마다 그 라우트의 `generateMetadata` 를 불러 `metadataAlternatesFromRegistry(page, locale, metadata)` 에 넣는다. 등록표 밖 라우트 대표 셋(생년월일 입력 `/ko/birth`·`/en/birth`, 결과 한 쪽, 뽑기 결과 한 쪽. 시험 인자는 `fixtures/global-reach-10k/share-links.json` 의 받는 쪽 주소를 쓴다)의 `generateMetadata` 도 부른다.
- 관측 결과:
  - 모든 공개 페이지·언어에서 반환이 빈 배열이다.
  - 등록표 밖 라우트의 메타데이터에 `alternates.languages` 가 없거나 빈 객체다.
  - 양성 대조: `languages` 에 등록표에 없는 `en` 을 더한 메타데이터를 손으로 만들어 넣으면 이유 줄이 하나 이상 나온다.

### TC-global-reach-10k-021 언어 고르기 줄의 링크는 등록표 짝일 때만 hreflang 을 달고 짝이 없으면 그 언어 첫 화면으로 간다
verifies: AC-global-reach-10k-002; oracle: integration

- 전제: 운영과 같은 빌드 환경값. ADR-0076 6절 `language-links.ts` 의 `languageLinksFor(pathname, env)` 와 `listPublicPages(ENV_OPS)`. 언어 고르기 줄 컴포넌트가 코드에 있는지와 상관없이 이 함수만 부른다(ADR-0076 2.10, 컴포넌트는 서비스 공통 틀 몫).
- 동작: 아래 경로와 등록표 항목·언어 전부로 `languageLinksFor` 를 부른다.
  - `/ko/omikuji`, `/omikuji`, `/ko/type`, `/ko/type/<유형 slug 하나>`(한국어 전용 종류)
  - 두 언어 판이 모두 있는 체계 해설 `/ko/system/saju`·`/en/system/saju`(C03·C04)
  - 영어 판이 없는 한국어 해설 글 하나(TASK-0a 가 fixture 에 적는다. 없으면 이 행은 건너뛰고 그 사실을 시험 이름 뒤에 남긴다)
  - 등록표 밖 경로 `/ko/birth`, `/ko/result/abc`
- 관측 결과:
  - `/ko/omikuji`·`/omikuji`·`/ko/type`·유형 쪽·`/ko/birth`·`/ko/result/abc` 는 `[{ locale: 'en', href: '/en', hreflang: null }]` 다.
  - `/ko/system/saju` 는 `[{ locale: 'en', href: '/en/system/saju', hreflang: 'en' }]`, `/en/system/saju` 는 `[{ locale: 'ko', href: <등록표의 한국어 경로>, hreflang: 'ko' }]` 다.
  - 영어 판이 없는 한국어 해설 글은 `{ locale: 'en', href: <영어 guide_index 경로>, hreflang: null }` 다.
  - 모든 등록표 항목·언어에서 반환 길이가 「열린 언어 수 − 1」 이고 지금 언어가 없으며, `hreflang` 이 null 이 아닌 링크의 href 는 그 항목 `paths` 의 그 언어 경로와 같고, 모든 href 가 TC-001 의 사이트맵 주소 안에 있다(404 로 가지 않는다).
  - 양성 대조: 반환 가운데 `hreflang` 이 null 인 것과 아닌 것이 각각 하나 이상이다.

### TC-global-reach-10k-005 같은 언어의 체계 해설·체계 비교 페이지 두 쪽마다 틀 문구를 뺀 같은 본문 문단이 0개다
verifies: AC-global-reach-10k-003; oracle: integration

- 전제: 운영과 같은 빌드 환경값. `listPublicPages(ENV_OPS)` 가운데 종류가 `system`·`compare` 이고 사이트맵에 있는 항목·언어 전부.
- 동작: 항목·언어마다 `systemGuidePageElement(slug, locale)`·`comparePageElement(slug, locale)` 로 페이지 요소를 만들어 서버 렌더 HTML 로 바꾼다(자바스크립트 없이). HTML 마다 `bodyParagraphsOf(html)` 로 문단을 뽑아 `BodyPage` 로 묶고 `paragraphOverlaps(pages)` 를 부른다.
- 관측 결과:
  - `paragraphOverlaps` 반환이 빈 배열이다. 실패하면 `{ locale, a, b, text }` 를 모두 실패 메시지에 낸다.
  - 모은 페이지의 주소가 모두 사이트맵 안이고, 사이트맵의 `system`·`compare` 주소가 하나도 빠지지 않았다(두 집합이 같다).
  - 페이지마다 `bodyParagraphsOf` 가 throw 하지 않는다(`data-cf-body` 가 있다).
  - 양성 대조: 두 언어 모두 페이지가 넷 이상이고 페이지마다 문단이 하나 이상이다. 1.1 의 C03~C20 주소가 모은 페이지에 모두 있다.

### TC-global-reach-10k-006 본문 문단 판정이 틀 문구와 본문 밖 문단과 다른 언어를 빼고 틀 문구 목록의 요소가 모두 표지 안에 있다
verifies: AC-global-reach-10k-003; oracle: integration

- 전제: ADR-0076 6절 `body-overlap.ts`. 1.3 틀 문구 목록과 `template-selectors.json`. TC-005 와 같은 렌더 HTML.
- 동작:
  1. 손으로 만든 HTML 셋을 `bodyParagraphsOf`·`paragraphOverlaps` 에 넣는다. (가) 두 한국어 페이지가 `data-cf-body` 안 같은 `p` 하나를 가짐, (나) 같은 글이 `data-cf-template` 조상 안에만 있음, (다) 같은 글이 `data-cf-body` 밖에만 있음, (라) 같은 글이 한국어 한 쪽과 영어 한 쪽에 있음, (마) `&amp;`·줄바꿈·연속 공백만 다른 두 문단, (바) 쉼표 하나가 다른 두 문단, (사) 한 페이지 안에서만 두 번 나오는 문단, (아) `h2` 제목만 같음.
  2. TC-005 의 렌더 HTML 마다 1.3 의 행별 선택자로 요소를 찾는다.
- 관측 결과:
  - 1번: (가) 1건, (마) 1건이고 나머지 (나)·(다)·(라)·(바)·(사)·(아) 는 0건이다. `data-cf-body` 가 없는 HTML 은 `bodyParagraphsOf` 가 throw 한다. `normalizeParagraphText('  a&amp;b\n  c ')` 가 `'a&b c'` 다.
  - 2번: T01·T02 요소는 `data-cf-body` 조상이 없다. T03~T07 요소는 자기나 조상에 `data-cf-template` 가 있다. `related_list` 섹션은 자기에 `data-cf-template` 를 단다.
  - 2번: `ux.seo_geo_aeo.01.page_title`·`short_answer`·`body`·`compare_block` 요소는 `data-cf-template` 조상이 없다(본문을 틀로 숨기지 않았다).
  - 양성 대조: 2번에서 두 언어 모두 T04·T05 요소가 페이지마다 하나 이상 찾아진다.

### TC-global-reach-10k-007 배포 뒤 운영 주소에서 사이트맵·hreflang 문제 줄이 없고 /en/omikuji 가 사이트맵에 없다
verifies: AC-global-reach-10k-001, AC-global-reach-10k-002; oracle: device_manual; web-path: /sitemap.xml, /ko, /en; phase: post_deploy

- 전제: 이 에픽이 운영 `https://crossfate.app` 에 배포됐다. 사이트맵을 두 검색 도구에 다시 냈다(ADR-0064 2.5).
- 동작:
  1. 운영 CLI `seo-index-check`(ADR-0064)를 운영 주소로 돌린다.
  2. 브라우저로 `https://crossfate.app/sitemap.xml` 을 열어 `/en/omikuji` 와 영어 유형 쪽 주소가 없는지 본다.
  3. Search Console 에서 1.1 표의 색인되지 않은 9 주소(C04·C10·C11·C13~C18)마다 URL 검사 「실시간 URL 테스트」 를 한다.
- 관측 결과:
  - 1번 출력의 사이트맵·hreflang 문제 줄(200 아님·noindex·canonical·`hreflang_status`·`hreflang_return`)이 0개다.
  - 2번: `/en/omikuji` 와 영어 유형 쪽 주소가 없다.
  - 3번: 9 주소 모두 「URL을 Google에 등록할 수 있음」 이고 noindex·canonical 불일치·404 경고가 없다.
  - 서명에 1번 출력과 3번의 주소별 결과 표를 붙인다. 색인 여부는 판정 기록의 참고 값이고 이 TC 의 합격 조건이 아니다(PRD N절).

### TC-global-reach-10k-008 이어 읽기 표가 두 언어의 해설 묶음 페이지마다 같은 언어 대상 둘 이상을 든다
verifies: AC-global-reach-10k-004; oracle: integration

- 전제: 운영과 같은 빌드 환경값. 기본 `CLUSTER_RELATED`.
- 동작: `validateClusterRelated()` 를 부른다. `listClusterPages('ko')`·`listClusterPages('en')` 의 항목마다 `relatedReadingFor(ref, locale)` 를 부른다.
- 관측 결과:
  - `validateClusterRelated()` 가 빈 배열이다.
  - 항목마다 `relatedReadingFor` 반환이 `RELATED_READING_MIN`(2) 이상이고, 모든 `href` 가 같은 언어 공개 경로이며 TC-001 의 사이트맵 주소 안에 있고, 자기 자신과 겹침이 없다.
  - `listClusterPages` 의 종류가 `guide`·`system`·`compare` 셋 가운데 하나뿐이고 `guide_index` 가 없다.
  - 양성 대조: 두 언어의 `listClusterPages` 가 각각 3개 이상이다. 손으로 만든 표(대상 하나뿐인 항목, 자기 자신을 가리키는 항목, 영어 항목이 한국어 전용 주소를 가리키는 항목, 빠진 항목, 같은 대상이 두 번인 항목)를 넣으면 `fewer_than_min`·`self`·`missing_target`·`missing_entry`·`duplicate` 줄이 하나씩 나온다.

### TC-global-reach-10k-009 자바스크립트 없이 그린 해설 묶음 페이지 본문에 이어 읽기 링크 둘 이상과 같은 언어 개인 결과 입구가 있고 입구가 그 언어 입력 화면을 연다
verifies: AC-global-reach-10k-004; oracle: integration

- 전제: TC-008 의 두 언어 해설 묶음 페이지 전부.
- 동작: 종류별 시험 진입점(`guidePageElement`·`systemGuidePageElement`·`comparePageElement`, ADR-0076 6절)으로 페이지 요소를 만들어 서버 렌더 HTML 로 바꾼다. 입구 링크의 href 를 운영과 같은 빌드에 요청한다.
- 관측 결과:
  - HTML 에 `section[data-ux-key="ux.global_reach_10k.02.related_list"]` 가 정확히 하나 있고, 그 안의 제목이 한국어 판은 「이어서 읽기」, 영어 판은 「Keep reading」 이다(`RELATED_READING_TITLE`).
  - 그 안에 `a[data-ux-key="ux.global_reach_10k.02.related_link"]` 가 둘 이상 있다. 모든 href 가 같은 언어 해설 묶음 페이지이고 자기 주소가 아니며, 그 주소의 응답이 200 이다.
  - 같은 HTML 에 `[data-ux-key="ux.seo_geo_aeo.01.start_link"]` 링크가 하나 이상 있고 href 가 `birthInputPath(locale)` 다(한국어 `/birth` 계열, 영어 `/en/birth`).
  - 그 href 의 응답이 200 이고 `<html lang>` 이 그 언어이며 생년월일 입력 폼(`form` 안 날짜 입력 요소)이 그려진다.
  - 이어 읽기 목록이 문서 순서에서 `ux.seo_geo_aeo.01.compare_block` 뒤, `ux.seo_geo_aeo.01.start_lead` 앞에 있다(비교 블록이 없는 페이지는 결과 안내 앞만 본다. UX-global-reach-10k-02 1절).
  - 양성 대조: 렌더 HTML 에서 `<script` 요소를 지운 뒤에도 위 링크가 남는다(링크가 클라이언트 전용이 아니다). 두 언어 모두 세 종류(guide·system·compare)에서 한 페이지 이상을 그렸다.

### TC-global-reach-10k-010 해설 묶음의 이어 읽기 링크가 다른 언어나 사이트맵 밖으로 가지 않는다
verifies: AC-global-reach-10k-004; oracle: integration

- 전제: TC-009 의 렌더 HTML 전부.
- 동작: 모든 `related_link` href 를 모아 언어 접두와 사이트맵 포함 여부를 센다.
- 관측 결과:
  - 한국어 판의 링크 가운데 `/en/` 으로 시작하는 것이 0개, 영어 판의 링크 가운데 `/en/` 으로 시작하지 않는 것이 0개다.
  - 사이트맵에 없는 링크가 0개다.
  - `RelatedReadingBlock` 에 빈 `items` 를 넘기면 `null` 이다(목록이 비면 그리지 않는다).
  - 양성 대조: 모은 링크 수가 해설 묶음 페이지 수 × 2 이상이다.

### TC-global-reach-10k-011 공유 표지 함수가 화면 종류 하나만 붙이고 다른 쿼리 글자를 그대로 둔다
verifies: AC-global-reach-10k-005; oracle: integration

- 전제: ADR-0076 6절 `share-marker.ts`.
- 동작: 아래 입력으로 `withShareMarker`·`stripShareMarker`·`shareMarkerOf` 를 부른다.
  - `https://crossfate.app/ko/result/abc` + result
  - `https://crossfate.app/ko/match/x?utm_source=share&utm_medium=copy` + match
  - `/ko/omikuji/s/abc?share=group&share=bogus#top` + omikuji
  - `https://crossfate.app/en/group/g?b=%2F1&a=1` + group
- 관측 결과:
  - 결과 주소마다 `share` 조각이 정확히 하나이고 값이 넘긴 surface 다. 그 조각이 쿼리 끝, 해시 앞에 있다.
  - 다른 쿼리 조각이 원문 글자 그대로(`%2F` 를 다시 인코딩하지 않음) 순서대로 남는다. 해시 `#top` 이 남는다. 상대 주소는 상대 주소로 남는다.
  - `stripShareMarker(withShareMarker(u, s))` 가 `u` 에서 `share` 조각만 뺀 주소와 같다. 쿼리가 비면 `?` 도 없다.
  - `shareMarkerOf('?a=1&share=match')` 는 `'match'`, `'?share=bogus'`·`''` 는 `null` 이다.
  - `SHARE_SURFACES` 가 `['omikuji', 'result', 'match', 'group']` 이다.
  - 양성 대조: 네 입력 결과가 서로 다르고 모두 입력과 다르다.

### TC-global-reach-10k-012 두 언어의 공유 화면 넷에서 수단마다 만든 링크에 표지가 하나뿐이고 표지를 떼면 바꾸기 전 링크와 같다
verifies: AC-global-reach-10k-005; oracle: widget

- 전제: 네 공유 화면의 공유 묶음(뽑기 결과 `OmikujiShareBox` omikuji, 개인 결과 result, 궁합 결과 match, 그룹 결과 group)을 화면이 넘기는 props 그대로, 한국어·영어 판으로 그린다. 화면마다 어느 상자를 어떤 props 로 쓰는지는 `fixtures/global-reach-10k/share-links.json`(TASK-0a 가 ADR-0076 2.4 표를 고친 값)을 쓴다. 생년월일이 든 공유 링크 fixture(예: 1990-05-17)를 쓴다. `navigator.share`·클립보드·카카오 SDK 는 받은 인자를 적는 가짜다.
- 동작: 화면·언어마다 (가) `surface` 를 넘긴 판과 (나) `surface` 를 뺀 판(바꾸기 전 동작, ADR-0076 2.6)을 그리고, 그 화면에 있는 수단(「공유」·「링크 복사」·카카오톡)을 하나씩 누른다.
- 관측 결과:
  - (가) 의 나가는 주소마다 `share` 조각이 정확히 하나이고 값이 그 화면의 surface 다.
  - (가) 의 주소에 `stripShareMarker` 를 하면 같은 수단의 (나) 주소와 글자까지 같다. 연·월·일 숫자(`1990`·`05`·`17`) 나옴 수도 따로 세어 (가) ≤ (나) 를 단언한다.
  - 화면에 보이는 공유 주소(`ux.omikuji_draw.02.share_url` 과 다른 상자의 주소 글자)가 표지가 붙은 같은 주소다.
  - 카카오 갈래 주소에는 utm 이 없고 `share` 하나만 있다(ADR-0076 2.4).
  - 양성 대조: 여덟 판(넷 × 두 언어) 모두 누른 수단이 하나 이상이고, (가)·(나) 주소가 서로 다르다.

### TC-global-reach-10k-013 표지가 붙은 링크를 쿠키 없이 열면 표지를 뗀 링크와 같은 화면 글이 그려지고 canonical 도 같다
verifies: AC-global-reach-10k-005; oracle: integration; baseline: green

- 전제: 네 공유 화면의 받는 쪽 주소 fixture(뽑기 결과 공유 주소, 개인·궁합·그룹 결과 주소, 두 언어). D1 이 필요한 화면은 ADR-0064 시험 문맥의 가짜 저장소를 쓴다. 표지는 쿼리 문자열 `share=<surface>` 를 시험이 직접 붙인다(새 함수에 기대지 않는다).
- 동작: 주소마다 쿠키 머리 없이 (가) `share=<surface>` 를 붙인 주소, (나) 붙이지 않은 주소를 운영과 같은 빌드에 요청한다. 해설 글 한 쪽(`/ko/guides/<slug>`)도 같은 방식으로 요청한다.
- 관측 결과:
  - (가)·(나) 의 상태 코드가 같고, `main` 의 보이는 글(태그를 뗀 글자, 빌드마다 바뀌는 nonce·시간 값 제외)이 같다.
  - (가)·(나) 의 canonical href 가 같다(있으면). 해설 글 (가) 의 canonical 은 쿼리 없는 주소다(PRD 5절).
  - 양성 대조: 네 화면 모두 (나) 의 `main` 글이 비어 있지 않다.

### TC-global-reach-10k-014 유입 판정 함수가 1.2 표의 행마다 정한 entry·lang·page_type 을 낸다
verifies: AC-global-reach-10k-006; oracle: integration

- 전제: 1.2 유입 판정 표 E01~E18(`fixtures/global-reach-10k/entry-cases.json`). ADR-0076 6절 `entry-source.ts`.
- 동작: 행마다 `entryViewParams({ href, referrer })` 를 부른다. 같은 행을 `classifyEntry({ search, referrer, currentHost: 'crossfate.app' })`·`entryLang(pathname)`·`entryPageType(pathname)` 으로도 부른다.
- 관측 결과:
  - 반환이 표의 값과 같다. 「없음」 칸은 반환 객체에 그 키가 없다(`'page_type' in result` 가 false). E12 는 `null` 이다.
  - 반환 객체의 키가 `entry`·`lang`·`page_type` 밖에 없다.
  - `isSearchEngineReferrer` 는 `https://www.google.de/`·`https://google.com.au/`·`https://m.google.co.jp/` 에 true, `https://gemini.google.com/`·`https://mail.google.com/`·`https://notgoogle.com/` 에 false 다.
  - 양성 대조: 표 행 수가 18 이고 네 entry 값이 모두 한 번 이상 나온다.

### TC-global-reach-10k-015 동의한 새 세션의 네 가지 들어옴마다 entry_view 가 1건이고 같은 세션의 다음 페이지 둘에서는 늘지 않는다
verifies: AC-global-reach-10k-006; oracle: widget; observes: EVT-global-reach-10k-01, EVT-global-reach-10k-02, EVT-global-reach-10k-03

- 전제: 분석 쿠키에 동의한 문맥. 시나리오마다 새 `sessionStorage` 와 새 가짜 GA4.
- 동작: 시나리오 넷(1.2 표의 E01 share, E03 search, E07 direct, E09 other)마다
  1. `EntryViewBeacon` 을 `read` 가 그 행을 내게 하여 그린다.
  2. 같은 마운트에서 경로만 바꿔 다시 그린다(화면 안 이동).
  3. 비콘을 내리고 같은 `storage` 로 다시 그린다. `read` 는 다른 해설 주소와 같은 호스트 참조(`https://crossfate.app/ko`)를 낸다(새 문서 불러오기).
- 관측 결과:
  - 1번 뒤 가짜 GA4 의 `entry_view` 호출이 정확히 1건이고 매개변수가 표의 행과 같다(차례로 share·search·direct·other).
  - `sessionStorage` 에 `cf_entry_view` 가 쓰였다(`ENTRY_VIEW_SESSION_KEY`).
  - 2·3번 뒤에도 `entry_view` 는 1건 그대로다.
  - 3번을 외부 참조(`https://example.org/`)로 바꿔도 `cf_entry_view` 가 있어 1건 그대로다.
  - `storage` 의 `setItem` 이 throw 하는 문맥에서는 1번 뒤 1건이고 2번 뒤에도 1건이다(그 문서 안에서만 한 번).
  - 양성 대조: 네 시나리오 합이 정확히 4건이다.

### TC-global-reach-10k-016 동의가 정해지지 않은 첫 화면은 기다렸다가 동의하면 첫 화면 값으로 한 번 보낸다
verifies: AC-global-reach-10k-006; oracle: widget

- 전제: 동의 저장 값이 없는 문맥(consent null). 새 `sessionStorage`.
- 동작: E03(search, `/ko`) 으로 비콘을 그린다. 경로를 `/ko/guides` 로 바꿔 다시 그린다. 그 뒤 동의 장치로 granted 를 고른다.
- 관측 결과:
  - 동의 전에는 `entry_view` 가 0건이고 `sessionStorage` 의 `getItem`·`setItem` 호출이 0회다.
  - granted 뒤 `entry_view` 가 정확히 1건이고 매개변수가 `{ entry: 'search', lang: 'ko', page_type: 'home' }` 다(첫 화면 값).
  - `entryBeaconStep` 이 `{ consent: null, alreadySent: false, params }` 에 `'wait'`, `{ consent: 'granted', alreadySent: true, params }` 에 `'drop'`, `{ consent: 'granted', alreadySent: false, params: null }` 에 `'drop'`, `{ consent: 'granted', alreadySent: false, params }` 에 `'send'` 를 낸다.
  - 양성 대조: granted 직후 `cf_entry_view` 가 있다.

### TC-global-reach-10k-017 동의한 세션에서 공유 화면 넷의 share_view 는 오르내림 두 번에도 1건이고 share_click 은 수단마다 1건씩 맞는 method 로 나간다
verifies: AC-global-reach-10k-007; oracle: widget; observes: EVT-global-reach-10k-04, EVT-global-reach-10k-05

- 전제: 분석 쿠키에 동의한 문맥. 네 공유 화면의 공유 묶음을 TC-012 와 같이 화면이 넘기는 props(`surface` 포함)로 그린다. IntersectionObserver 는 시험이 교차 비율을 넣는 가짜다. `navigator.share` 있는 문맥과 없는 문맥 둘.
- 동작: 화면마다
  1. 감싼 요소의 교차 비율을 0 → 0.6 → 0 → 0.6 → 0 으로 두 번 오르내린다.
  2. 그 화면에 있는 수단을 하나씩 실행한다(「공유」·「링크 복사」·카카오톡이 있으면 카카오톡).
  3. `navigator.share` 없는 문맥에서 「공유」 를 한 번 누른다.
- 관측 결과:
  - 1번 뒤 `share_view` 가 그 화면에 정확히 1건이고 `{ surface: <그 화면 값> }` 이다. 비율 0.4 만 넣으면 0건이다(threshold 0.5).
  - 한 화면에 공유 묶음이 둘이어도(궁합의 `ShareBar`·`SendLinkBox`) `share_view` 는 1건이다.
  - 2번에서 실행한 수단마다 `share_click` 이 1건씩이고 `method` 가 「공유」 system, 「링크 복사」 link, 카카오톡 kakao 다. `surface` 가 그 화면 값이다.
  - 3번은 복사로 대신하여 `method` 가 link 다. 시트를 사용자가 닫아도(`navigator.share` 가 AbortError 로 거부) system 1건이 센다.
  - 「이미지로 저장」 을 누르면 `share_click` 이 늘지 않는다.
  - 기존 이벤트(`omikuji_share_view`·`omikuji_share`·`match_share_box_view`·`match_share_click` 등, 그 화면에 있던 것)도 바꾸기 전과 같은 횟수로 나간다.
  - `shareClickMethodOf` 가 kakao→kakao, copy→link, native→system 이다.
  - 양성 대조: 네 화면 합 `share_view` 가 4건이다.

### TC-global-reach-10k-018 거절한 세션은 세 이벤트가 0건이고 분석 저장소를 쓰지 않는다
verifies: AC-global-reach-10k-008; oracle: widget

- 전제: 분석 쿠키를 거절한 문맥(denied). 나머지는 TC-015·TC-017 과 같다.
- 동작: TC-015 의 네 시나리오와 TC-017 의 1~3번을 그대로 다시 한다. 그 뒤 동의를 바꾸지 않은 채 비콘을 다시 그린다.
- 관측 결과:
  - 가짜 GA4 가 받은 `entry_view`·`share_view`·`share_click` 이 모두 0건이다. gtag 스크립트가 문서에 없다(ADR-0024 `AnalyticsLoader`).
  - `sessionStorage` 에 `cf_entry_view` 가 없고 비콘이 저장소를 읽거나 쓴 호출이 0회다.
  - `entryBeaconStep({ consent: 'denied', … })` 가 `'drop'` 이다.
  - 양성 대조: 이 TC 안에서 같은 절차를 granted 로 한 판 함께 돌려 세 이벤트 합이 0 보다 크다.

### TC-global-reach-10k-019 동의한 세션의 세 이벤트 매개변수가 정한 키와 값 목록 안에만 있다
verifies: AC-global-reach-10k-008; oracle: widget

- 전제: TC-015·TC-017 의 granted 판에서 가짜 GA4 가 받은 세 이벤트 호출 전부. 생년월일 fixture `1990-05-17` 이 든 결과 화면과 참조 `https://example.org/post?id=secret`.
- 동작: 호출마다 매개변수 키와 값을 모은다. `sanitizeEventParams` 에 목록 밖 값(`page_type: 'birth'`, `surface: 'newyear'`, `method: 'copy'`)과 목록 밖 키(`referrer`)를 넣어 본다.
- 관측 결과:
  - `entry_view` 키는 `entry`·`lang`·`page_type` 의 부분집합, `share_view` 는 `surface` 뿐, `share_click` 은 `surface`·`method` 뿐이다(ADR-0024 의 기존 공통 칸 `page_location` 등은 이 증분 매개변수가 아니라 보지 않는다).
  - 값이 모두 목록 안이다. entry ∈ share·search·direct·other, lang ∈ ko·en, page_type ∈ home·guide·system·compare·type·omikuji·result, surface ∈ omikuji·result·match·group, method ∈ kakao·link·system.
  - 어느 값에도 `1990`·`05-17`·`example.org`·`secret` 글자가 없다.
  - 목록 밖 값과 키는 `sanitizeEventParams` 가 떼어 보내지 않는다.
  - 양성 대조: 모은 호출이 세 이벤트 모두 하나 이상이다.

### TC-global-reach-10k-020 배포 뒤 운영 GA4 디버그 보기에서 네 가지 들어옴과 공유 노출·누름이 정한 건수로 보이고 거절한 세션은 0건이다
verifies: AC-global-reach-10k-006, AC-global-reach-10k-007, AC-global-reach-10k-008; oracle: device_manual; web-path: /ko, /en/guides, /ko/omikuji; observes: EVT-global-reach-10k-01, EVT-global-reach-10k-02, EVT-global-reach-10k-03, EVT-global-reach-10k-04, EVT-global-reach-10k-05; phase: post_deploy

- 전제: 이 에픽이 운영에 배포됐다. GA4 디버그 보기를 켠 브라우저(디버그 확장이나 `debug_mode`). 시나리오마다 새 시크릿 창.
- 동작:
  1. 동의 배너에서 수락(`[data-sdlc-consent=accept]`)을 누른 새 세션으로 차례로 연다. 공유 표지 링크 `https://crossfate.app/ko/omikuji?share=omikuji`, 구글 검색 결과에서 누른 `/ko`, 주소창에 친 `/en/guides`, 다른 사이트(운영자 메모 페이지 등)의 링크로 연 `/ko`.
  2. 그중 한 세션에서 다른 페이지 둘을 더 연다.
  3. 뽑기 결과 화면과 개인 결과 화면 하나에서 공유 묶음이 보이도록 두 번 오르내린 뒤 「공유」·「링크 복사」 를 누른다.
  4. 거절을 고른 새 세션으로 1·3번을 다시 한다.
- 관측 결과:
  - 1번 세션마다 `entry_view` 1건, `entry` 가 차례로 share·search·direct·other 다. 2번 뒤에도 1건이다.
  - 3번: 그 화면의 `share_view` 1건, 누른 수단마다 `share_click` 1건이고 `method` 가 system·link 다.
  - 4번: 세 이벤트 0건이다.
  - 서명에 디버그 보기 캡처와 세션별 건수 표를 붙인다. 이 세션들은 판정 셈에서 뺀다(`smoke_excluded`).

## 3. 승인된 테스트 계획 4·5절

- 원본: Product `epics/global-reach-10k/test-plan.md` 4절·5절
- git_blob: bcb3d486e4d0c9b50d44debab8be8168c26afc37

### 4. 실행 환경

- 테스트 루트: `apps/web/test/` 아래 `test/acceptance/`. 이 에픽 파일은 `apps/web/test/acceptance/global-reach-10k-*.test.ts` 다(ADR-0076 6절 `global-reach-*.test.ts` 와 같다). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 안이다.
- 파일 나눔(구현 task 하나로 green 이 되게): `global-reach-10k-sitemap.test.ts`(TC-001·002), `global-reach-10k-hreflang.test.ts`(TC-003·004), `global-reach-10k-language-links.test.ts`(TC-021), `global-reach-10k-body-overlap.test.ts`(TC-005·006), `global-reach-10k-related.test.ts`(TC-008~010), `global-reach-10k-share-marker.test.ts`(TC-011~013), `global-reach-10k-entry.test.ts`(TC-014~016), `global-reach-10k-share-events.test.ts`(TC-017), `global-reach-10k-consent.test.ts`(TC-018·019).
- fixture: `apps/web/test/acceptance/fixtures/global-reach-10k/` 아래에 `check-urls.json`(1.1 표), `entry-cases.json`(1.2 표), `template-selectors.json`(1.3 표), `share-links.json`(네 공유 화면의 주소·props, TASK-0a 확인 값)을 둔다.
- 실행: ADR-0076 7절 CIC-0002 명령. 로컬은 `corepack pnpm test test/acceptance` 다. 필수 체크 CIC-0001 은 `--exclude '**/acceptance/**'` 로 이 파일들을 빼고 돈다.
- Node·pnpm·Vitest 판: Source 저장소 설정 그대로다(`packageManager`·`engines`). 이 에픽이 판을 바꾸지 않는다.
- integration TC: Vitest node 환경. 앱 응답 수집은 ADR-0064 인수 시험과 같은 도움을 쓴다. 네트워크를 부르지 않는다.
- widget TC: Vitest jsdom 환경과 Testing Library. GA4 는 `installGtagProbe`, IntersectionObserver·`navigator.share`·`navigator.clipboard`·카카오 SDK 는 시험 안 가짜다. 앞 에픽 공유 묶음 시험과 같은 설정이다.
- device_manual TC(TC-007·020): 운영 `https://crossfate.app`, 데스크톱 Chrome 최신판과 Search Console·GA4 속성 접근권이 있는 운영자 계정.

### 5. 회귀 보존

- ADR-0024·0027 이벤트 시험: 동의 전 미전송, `trackEvent` 줄, `TrackOnFirstView` 인스턴스당 한 번 규칙이 그대로여야 한다.
- 앞 에픽 공유 이벤트(`omikuji_share_view`·`omikuji_share`·`match_share_box_view`·`match_share_click` 등) 시험: 이름·매개변수·횟수가 그대로라 green 이어야 한다(TC-017 이 같이 본다).
- 나가는 공유 주소를 글자로 견주는 앞 에픽 시험(ADR-0034 utm 기대값, AC-epic-20261104-i2-redo-002 카카오 인자, 뽑기 공유 주소, 화면에 보이는 주소 단언): `surface` 를 넘기는 task 가 같은 커밋에서 기대값을 `withShareMarker(<지금 기대값>, <surface>)` 로만 바꾼다(ADR-0076 2.7). 표지를 뗀 나머지가 바뀌면 회귀다.
- 사이트맵 주소 목록 기대값 시험(seo-geo-aeo, type-intro-pages-32): 2.1 을 넣는 task 가 빠진 영어 주소만 지운다. 다른 주소가 빠지거나 늘면 회귀다.
- ADR-0064 `indexability.ts`·`runIndexCheck` 시험: 기존 판정(200·noindex·canonical)이 그대로다. `UrlIndexProblem['reason']` 에 두 값이 는 만큼만 바뀐다.
- local-expressions TC-local-expressions-004: ADR-0076 2.7 대로 2.1 을 넣는 task 가 같은 커밋에서 기대값을 「`PAGE_KIND_LOCALES` 가 허락한 열린 언어와 x-default」 로 바꾼다. `ja`·`zh-Hant` 등이 0개라는 단언과 x-default 단언은 그대로다.
- ADR-0065 해설 페이지 시험(`guidePageElement`·`systemGuidePageElement`, 「무료 결과 만들기」·`TypeLinkBlock`): 그대로 green 이어야 한다. 이어 읽기 블록과 `data-cf-*` 속성이 더해져도 기존 Key·문구가 남는다.
- 체계 해설·비교 글을 글자로 견주는 기존 시험: 겹침을 없애려 다시 쓴 문단만 기대값을 고친다(ADR-0076 2.7). 다시 쓰지 않은 문단의 기대값이 바뀌면 회귀다.
- 공유 묶음의 Key·버튼 수·DOM 순서(UXDR-0072): v5 겉모습은 CSS 로만 바뀐다(ADR-0076 2.6). `ux.omikuji_draw.02.share_box`·`share_url`·`native_share`·`copy_link` 를 찾는 앞 에픽 시험과 복사 뒤 상태 줄 시험이 그대로 green 이어야 한다. 언어 고르기 줄의 기존 이벤트 `locale_switch`(ADR-0074) 시험도 그대로다.

## 4. ADR-0076 2.7 이벤트 표와 기존 시험

- 원본: Product `decisions/adr/0076-indexing-and-share-entry-events.md` 2.7절
- git_blob: 4d0de1db733e309bf974c990ec13fc4fe10a51a3

- `AnalyticsEventParamMap` 에 세 이벤트를 더하고 이벤트별 매개변수 표(`ANALYTICS_EVENT_PARAMS`)와 이벤트별 값 표(ADR-0029 꼴)에 키·값을 더한다. `entry_view` 의 `lang`·`page_type` 은 선택 칸이다. `sanitizeEventParams` 가 값 셋 밖이면 보내지 않는 지금 규칙(ADR-0024)이 AC-008 을 지킨다.
- 응답 타입·컴포넌트 props 에 필수 칸을 더하지 않는다. 새 칸(`surface`)은 선택 칸이라 지금 props 로 렌더하는 기존 시험은 그대로 돈다. `UrlIndexProblem['reason']` 합 타입에 값 둘이 는다. 그 값으로 전수 `switch`·`Record` 를 쓰는 기존 시험은 타입 검사가 잡고 그 task 가 같은 커밋에서 갈래를 더한다.
- 나가는 공유 주소를 글자로 견주는 앞 에픽 시험(ADR-0034 N절이 고친 utm 기대값 시험, AC-epic-20261104-i2-redo-002 카카오 시험, 뽑기 공유 주소 시험)은 네 화면에 `surface` 를 넘기는 task 가 같은 커밋에서 기대값을 `withShareMarker(<지금 기대값>, <surface>)` 로 바꾼다. 승인된 REQ-004 의 직접 결과다. 화면에 글로 보이는 주소를 견주는 단언도 같은 꼴로 바꾼다. TASK-0a 가 그 시험 파일을 찾아 task 범위에 적는다.
- 등록표의 `paths` 가 줄어 사이트맵 주소 목록을 글자로 견주는 기존 시험(seo-geo-aeo, type-intro-pages 의 기대 목록)이 있으면 2.1 을 넣는 task 가 그 기대값에서 빠진 영어 주소를 지운다. 다른 기대값은 고치지 않는다.
- local-expressions 의 TC-local-expressions-004 는 `/ko/omikuji` 의 hreflang 이 「열린 언어 둘과 x-default」 를 담는다고 단언한다. 2.1 로 뽑기는 `['ko']` 라 그 응답에 `hreflang="en"` 이 없어(AC-global-reach-10k-002) 두 단언이 맞선다. PRD N절이 두 에픽을 한 규칙으로 맞추라 했으므로 이 에픽의 규칙(그 언어 라우트가 200 인 언어만)이 정본이다. 2.1 을 넣는 task 가 같은 커밋에서 그 시험의 기대값을 「`PAGE_KIND_LOCALES` 가 허락한 열린 언어와 x-default」 로 바꾼다. local-expressions 가 영어 뽑기를 열면 표의 `omikuji` 를 `'enabled'` 로 바꾸는 것이 그 에픽의 몫이다.
- 2.9 의 본문 표지(`data-cf-body`·`data-cf-template`)는 속성만 더해 DOM 순서·글을 바꾸지 않는다. 겹침을 고치려 바꾸는 문단은 그 페이지의 글을 글자로 견주는 기존 시험(체계 해설 풀이·비교 문장 시험이 있으면)의 기대값을 같은 커밋에서 고친다. TASK-0a 가 그 시험 파일을 찾는다.

S4a 계획 메모: 위 「2.1 을 넣는 task·surface 를 넘기는 task 가 같은 커밋에서」 고치는 시험이 QA 소유 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)에 있으면 엔지니어 task 가 고칠 수 없다(`scope_violation foreign_owned`). 그래서 TASK-0d 가 진입 웨이브에서 먼저 새 기대값으로 고친다(sdlc-plan 처리 절차 4, 시험 고침 QA task 를 앞에 둔다). 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`)은 TASK-1·2 가 같은 커밋에서 고친다. TC-local-expressions-004 는 이미 `/ko/omikuji`·`/ko/type` 을 영어 없는 화면(`KO_ONLY`)으로 다루므로, TASK-0a 감사가 다른 종류를 `['ko']` 로 바꾸지 않으면 고칠 것이 없다.

## 5. analytics-spec 1절 유입 판정 순서와 검색 엔진 목록

- 원본: Product `epics/global-reach-10k/analytics-spec.md` 1절
- git_blob: f77a3081955d566e6e34fd6830f66c9362167b34

`entry` 판정 순서(ADR-0076 2.5 `entryViewParams`):
1. 참조가 같은 호스트(crossfate.app)면 세션 첫 화면이 아니므로 보내지 않는다.
2. 주소에 공유 표지(`share` 값이 omikuji·result·match·group 가운데 하나)가 있으면 `share`.
3. 참조 호스트가 아래 검색 엔진 목록에 들면 `search`.
4. 참조가 비었으면 `direct`.
5. 그 밖은 `other`.

검색 엔진 호스트 목록(소문자로 비교, 정확히 같은 호스트만):
- Google: `google.<ccTLD>`·`www.google.<ccTLD>`·`m.google.<ccTLD>` 와 `google.co.<cc>`·`google.com.<cc>` 꼴(앞에 `www.` 가능). `gemini.google.com` 등 그 밖의 google 하위 호스트는 넣지 않는다.
- Bing: `bing.com`·`www.bing.com`·`cn.bing.com`
- Naver: `naver.com`·`www.naver.com`·`m.naver.com`·`search.naver.com`·`m.search.naver.com`
- Daum: `daum.net`·`www.daum.net`·`m.daum.net`·`search.daum.net`·`m.search.daum.net`
- Yahoo: `search.yahoo.com`·`search.yahoo.co.jp`
- DuckDuckGo: `duckduckgo.com`·`html.duckduckgo.com`
- Baidu: `baidu.com`·`www.baidu.com`·`m.baidu.com`
- Yandex: `yandex.ru`·`yandex.com`
- 그 밖: `www.ecosia.org`·`search.brave.com`·`www.startpage.com`·`www.qwant.com`·`search.zum.com`
- 검색 앱 참조: `android-app://com.google.android.googlequicksearchbox`
