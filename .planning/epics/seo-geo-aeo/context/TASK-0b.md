---
doc-type: task-context
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
related:
  - .planning/epics/seo-geo-aeo/tasks/TASK-0b.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0d.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# seo-geo-aeo 테스트 계획 사본 — 웨이브 2 에서 바뀐 공통 규칙·TC 와 배정

정본은 S3 재승인 테스트 계획 Product `epics/seo-geo-aeo/test-plan.md`(입력 sha256 `0e48e76b67166d62fcd91dbb5bbc944ddd065aa49f5a3114275f54b4adc0f6a4`)다. 웨이브 1 의 인수 테스트는 그 전 판으로 쓰여 epic root 에 머지돼 있다. 이 사본은 바뀐 1절 공통 규칙 원문, 바뀐 TC 목록과 그 가운데 구현 쪽 심볼이 바뀐 TC 의 원문, 웨이브 2 배정만 옮긴다. 바뀌지 않은 TC 원문과 4절·5절은 웨이브 1 판(이 파일의 git 이력)과 같다. TASK-0b 워커가 정본 원문을 입력으로 받지 못해 바뀐 TC 를 옮길 수 없으면 task 를 blocked 로 둔다.

## 1. 바뀐 것(테스트 계획 N절 1·2 요지)

- Q-seo-geo-aeo-20 답: 공개 페이지 수를 고정 개수(영어 45·46, 골든 `2 × 34`)로 적지 않고 `32 + N_SYS + N_CMP + …` 로 셈한다. 체계 해설·비교를 slug 마다 페이지로 본다. 주소 비교를 부분 문자열이 아니라 `pathOf`·`underPath`·`privateLike` 경로 비교로 바꿨다. 대상: TC-001·003·009·014·015·018·031·040·043·057·058·062.
- Q-seo-geo-aeo-21 답: 결제 화면 전용 주소의 404 단언을 걷고 영어 결제 시작의 관측을 `runUnlockReportForTest` 의 `purchasesCreated`·`providerCalls` 로, 한국어 대조군을 개인 결과·궁합 두 응답으로 바꿨다. 픽스처 `r-paid` 를 걷었다. 대상: TC-058·060·061·062.
- ADR-0009 판 변화: 홈 `WebSite.url` 을 언어와 상관없이 `siteRootUrl()` 로(TC-011). FAQ 대상 페이지·질문·답을 `faqItemsFor`·`listFaqPages` 로, 화면 FAQ 목록을 `FAQ_DOM_ATTRS`·`normalizeFaqText` 와 독립 도우미 `screenFaq` 로(TC-012). TC-010 골든 비교 전에 FAQ 표지 속성 넷만 지운다. TC-051 의 `FAQPage` 블록 수 기대를 `faqItemsFor` 로.
- ADR-0011 판 변화: `EnglishCheckRow.check` 에서 `checkout_404` 가 빠지고 `englishSmokeTargets(resultPath?)` 가 생겼다(TC-058·062). 운영 기록 픽스처 `RECORDS_OK` 의 칸 이름은 ADR-0011 6절 `SeoRecords` 원문(`context/TASK-0a.md` 2.3)을 따른다.
- TC ID 와 각 TC 가 덮는 AC 는 바뀌지 않았다. TC 수는 63(자동 56, device_manual 7)이다.

## 2. 1절 공통 규칙 가운데 바뀐 줄 원문

- 표지: 색인 장치가 열린 동작을 보는 TC 는 `vi.mock('…/server/seo/release')` 로 `isIndexingReleased` 가 참을 내게 한다. TC 가 따로 적은 경우만 닫는다. baseline TC(TC-seo-geo-aeo-010·015)는 이 에픽 전 코드에 `release.ts` 가 없으므로 모듈 대체 대신 `process.env.SEO_GEO_AEO_INDEXING = 'on'` 을 정하고 끝에서 되돌린다(ADR-0011 7절).
- slug 목록: 체계 해설·비교는 페이지 하나가 아니라 slug 마다 따로 있는 페이지다(Q-seo-geo-aeo-20 답, ADR-0009 2절). 테스트는 기존 slug 목록 모듈(TASK-0a 가 ADR-0009 N절에 적는 출처)을 직접 읽어 `TYPE_SLUGS`·`SYSTEM_SLUGS`·`COMPARE_SLUGS` 로 두고, `publicPageSlugs('type')`·`publicPageSlugs('system')`·`publicPageSlugs('compare')` 가 각각 그 목록과 차례까지 같은지 먼저 본다. `TYPE_SLUGS` 길이가 32 이고 `SYSTEM_SLUGS`·`COMPARE_SLUGS` 가 비지 않았는지 본다. 그 길이를 `N_SYS`·`N_CMP` 라 적는다. 이 계획은 공개 페이지 수를 고정 개수로 적지 않고 이 길이에서 셈한다.
- 언어별 공개 페이지 수 `expectedCount(l)`: `1`(홈) `+ N_SYS + N_CMP + 32 + LEGAL_PATHS[l].length`, `l` 이 `ko`·`en` 이면 여기에 `1`(목록) `+` 글 출처의 그 언어 글 수를 더한다. 운영 글 출처에서 영어는 `1 + N_SYS + N_CMP + 32 + LEGAL_PATHS.en.length + 1 + 10` 이다. 테스트는 `countPublicPages(l, env)` 가 이 값과 같은지 본다.
- 기대 주소 집합 `expectedPublicUrls(locales)`: 테스트 도우미가 등록표와 `publicPath` 를 읽지 않고 만든다. `locales` 의 언어 `l` 마다 `pp(l, '')`, `SYSTEM_SLUGS` 마다 `pp(l, '/system/' + slug)`, `COMPARE_SLUGS` 마다 `pp(l, '/compare/' + slug)`, `TYPE_SLUGS` 마다 `pp(l, '/type/' + slug)`, TASK-0a 가 적는 언어별 약관 경로 목록을 테스트 상수 `LEGAL_PATHS[l]` 로 옮긴 것(영어판이 없는 약관은 `LEGAL_PATHS.en` 에 없다), 그리고 `l` 이 `ko`·`en` 일 때만 `pp(l, '/guides')` 와 글 출처의 그 언어 글마다 `pp(l, '/guides/' + slug)` 를 담고 모두 앞에 `PROD_ORIGIN` 을 붙인다. 기본 인자는 `['ko', 'en']` 이다. 언어 `l` 의 원소 수가 `expectedCount(l)` 인지 먼저 본다.
- 비공개 페이지 픽스처: 결과 `r-seo`·궁합 `m-seo`·초대 `i-seo` 를 기존 시험 대역 저장소에 하나씩 둔다. 결과 `r-seo`·궁합 `m-seo` 는 결제 확인된 구매가 없는 대상이라 한국어판에 결제 화면이 그려진다(TC-seo-geo-aeo-060 의 대조군).
- 결제 시험 대역: 결제 시작은 ADR-0021 6절의 `runUnlockReportForTest` 로 부른다. 운영 `unlockReport` 를 메모리 구매 저장소(ADR-0001 `createMemoryPurchaseStore`)와 결제 대행사 대역 아래에서 부르고 반환값·구매 기록 증가 수(`purchasesCreated`)·대행사 호출 수(`providerCalls`)를 돌려준다. 페이지 렌더에 쓰는 구매 저장소 대역은 open-to-unlock 테스트 계획 1절과 같은 출처를 쓴다.
- 경로 비교: 주소를 견줄 때 부분 문자열로 찾지 않는다(Q-seo-geo-aeo-20 답). 테스트 도우미 셋을 테스트 안에 둔다. `pathOf(url)` 은 `new URL(url, PROD_ORIGIN).pathname` 이고 끝 `/` 하나를 뗀다(뿌리 `/` 는 그대로). `underPath(path, base)` 는 `path === base || path.startsWith(base + '/')` 다. `restOf(path)` 는 첫 조각이 `SUPPORTED_LOCALES` 가운데 `ko` 가 아닌 언어면 그 조각을 뗀 나머지(비면 `/`), 아니면 `path` 그대로다. 비공개 경로는 `restOf(path)` 의 첫 조각이 `result`·`match`·`invite` 가운데 하나인 것으로 센다(`privateLike(path)`). 같은 주소인지는 `pathOf` 값이 글자 그대로 같은지로 본다. 그래서 `/en/guides/<slug>` 는 `/guides/<slug>` 와 다른 주소이고 `privateLike('/en/guides/result-x')` 는 거짓이다. 구현의 `isPrivatePath`·`splitPublicPath` 를 쓰지 않는 독립 판정이고 TC-seo-geo-aeo-009 가 두 판정이 같은지 본다.
- `RECORDS_OK` 의 배포 행에 `locales`(A `'ko'`, B `'ko,en'`), 영어 유입 네 행(값 `[0, 1, 2, 1]`)과 영어 판정 한 행(`afterAverage` `1`, `성공`, `judgedOn` `2027-03-09`)이 있다. 칸 이름은 `context/TASK-0a.md` 2.3 의 `SeoRecords` 원문이다.

나머지 공통 규칙(운영 주소, 켜진 언어, 언어 상수, `pp`, 글 출처 픽스처, `pageCall`, 직렬화, robots 판정, 페이지 렌더, JSON-LD 모으기, Key 표기, 고정 문구)은 웨이브 1 판과 같다.

## 3. 구현 쪽 심볼이 바뀐 TC 의 원문 요지

정본 원문이 있으면 정본을 따른다. 아래는 정본을 받지 못했을 때 바뀐 단언을 찾는 길잡이다.

- TC-010(golden, `baseline: green`): 견주기 전에 양쪽 HTML 에서 `FAQ_DOM_ATTRS` 의 네 속성(`data-faq-list=""` 꼴)만 지운다. 이 에픽 전 코드에는 그 상수가 없으므로 네 속성 이름은 테스트 상수로 둔다. 그 밖의 차이는 지우지 않는다.
- TC-011: `WebSite.url` 이 한국어·영어 모두 `siteRootUrl()` 이고 `new URL(WebSite.url).href` 가 `new URL(PROD_ORIGIN).href` 와 같다. 영어 홈 블록에 `PROD_ORIGIN + '/en'` 이 든 칸이 없다. `Organization.url` 이 `siteRootUrl()` 이다.
- TC-012: 대상 페이지는 `listFaqPages('ko', ENV_OPS)`·`listFaqPages('en', ENV_OPS)` 이고 합친 것이 하나 이상이다. FAQ 없는 대조 페이지 `F` 는 `listPublicPages(ENV_OPS)` 의 `type` 항목 가운데 `faqItemsFor(page, 'ko')` 가 `null` 인 첫 항목이다(없으면 실패해 알린다). `screenFaq(document)` 는 `[data-faq-list] [data-faq-item]` 을 문서 순서로 돌아 `[data-faq-question]`·`[data-faq-answer]` 의 `textContent` 를 공백 접기한 독립 구현이다. `FAQ_DOM_ATTRS` 네 값이 선택자 속성 이름과 같은지, `normalizeFaqText(' a \n\t b ')` 가 `'a b'` 인지 먼저 본다. `mainEntity` 의 질문·답 목록이 `screenFaq` 와 `faqItemsFor` 를 접은 목록과 길이·차례까지 같다. `F` 렌더에 `FAQPage` 블록과 `[data-faq-list]` 가 0개다. `faqPageJsonLd({ locale: 'ko', items: [] })` 가 `null` 이다.
- TC-014·015: 렌더 대상이 `ko`·`en` × (`TYPE_SLUGS` 32, `SYSTEM_SLUGS` 마다, `COMPARE_SLUGS` 마다)이고 수가 `2 × (32 + N_SYS + N_CMP)` 다. TC-015 골든 파일 이름은 `__golden__/body-text/<locale>/<kind>-<slug>.txt` 이고 언어마다 파일 이름 집합이 세 slug 목록에서 만든 집합과 같다.
- TC-001·018·057: 개수 단언이 `expectedCount(l)`·`countPublicPages(l, ENV_OPS)` 다(TC-018 은 약관을 뺀다). TC-057 렌더 수는 `1 + 32 + N_SYS + N_CMP + 1 + 10` 이고 `countPublicPages('en', ENV_OPS) - LEGAL_PATHS.en.length` 와 같다.
- TC-003·009·031·040·043: 주소 비교가 `pathOf`·`underPath`·`privateLike` 다. TC-009 는 열 경로와 `expectedPublicUrls()` 의 모든 경로에서 `isPrivatePath` 와 `privateLike` 가 같은지 본다. TC-043 은 요청 경로와 `pathOf` 가 글자 그대로 같은 주소만 세고, 대조로 `PROD_ORIGIN + '/en/guides/fixture-en-only'` 가 사이트맵과 `fixture-en-only` 의 `languages` 에 하나씩 있는지 본다.
- TC-051: 페이지 종류별 블록 수 기대에서 `faqItemsFor(page, locale)` 가 `null` 이 아닌 페이지는 `FAQPage` 1 이 더해지고 그 밖에는 `FAQPage` 가 없다.
- TC-060: 영어 일곱 화면(홈·생년월일 입력·`r-seo`·`m-seo`·`i-seo`·유형 `T`·첫 en 해설 글)의 `countPaidEntryPoints` 가 0, 같은 HTML 에서 `PAID_ENTRY_SITES` 선택자 요소 0·`isCheckoutHref` 인 `a[href]` 0, 한국어 `r-seo`·`m-seo` 가 각각 1 이상. `runUnlockReportForTest({ formData: unlockReportFormForTest({ product: P, subjectId: 'r-seo', locale }) })` 를 `'en'`·`null`·`''` 로 부르면 `{ error: 'paid_locale_closed' }`·`checkout` 없음·`purchasesCreated` 0·`providerCalls` 0, `'ko'` 는 `paid_locale_closed` 가 아니고 지금 길로 넘어간다.
- TC-061: `CHECKOUT_HREF_SAMPLES`(TASK-0a 가 적는 표본, `CHECKOUT_LINK_PATTERNS` 마다 하나, 없으면 빈 배열)와 그 절대 주소에 `isCheckoutHref` 참, `/type/x`·`/en/result/x`·`/en/guides/x`·`/` 에 거짓. 조각 문서의 `countPaidEntryPoints` 가 손셈 기대값과 같고 빈 문서에서 0. `PAID_ENTRY_SITES` 에 `result`·`match` 가 있고 모든 `selector` 가 오류 없이 읽힌다. `checkoutPagePath` 단언은 없다.
- TC-062: `englishSmokeTargets()` 의 `check: 'page'` 경로 집합이 `expectedPublicUrls(['en'])` 에서 `LEGAL_PATHS.en` 을 뺀 것과 같고 수가 `1 + 32 + N_SYS + N_CMP + 1 + 10` 이다. `expectedHeading` 은 해설 글 `title`, 목록 `Guides`, 나머지 `publicPageHeading(page, 'en')`. `check: 'paid_entry'` 경로가 `/en`·`birthInputPath('en')` 둘. `englishSmokeTargets('/en/result/r-seo')` 는 `paid_entry` 한 줄만 더한다. 모든 `check` 가 `page`·`paid_entry`·`result_flow` 가운데 하나다.

## 4. TC 배정(웨이브 2)

`authors` 는 TASK-0b 가 자동 TC 56개 전부를 다시 갖는다(두 번째 웨이브의 작성 task 는 동작이 그대로인 앞 웨이브 TC 까지 배정받는다). "맡는 task" 는 그 TC 를 `tested-by` 로 갖는 task 이고, done 인 웨이브 1 task 의 `tested-by` 는 고치지 않았다.

| TC | 테스트 계획에서 바뀜 | 맡는 task |
|---|---|---|
| 001 | 개수 셈 | TASK-7 |
| 002 | 아니오 | TASK-7 |
| 003 | 경로 비교 | TASK-7 |
| 004·005·008 | 아니오 | TASK-7 |
| 006 | 아니오 | TASK-2(done) |
| 007·017·024·025·026·029·044 | 아니오 | TASK-4(done) |
| 009 | 경로 비교 | TASK-7 |
| 010 | FAQ 표지 지우기 | TASK-6 |
| 011 | `WebSite.url` | TASK-9(웨이브 1 TASK-3) |
| 012 | FAQ 심볼 | TASK-9(웨이브 1 TASK-3) |
| 013·020·023·027·028·030·052 | 아니오 | TASK-5(done) |
| 014·015 | slug 셈 | TASK-3(done) |
| 016 | 아니오 | TASK-7 |
| 018 | 개수 셈·경로 비교 | TASK-7 |
| 019·021·022·034~039·041·042·046·047·048·063 | 아니오 | TASK-8 |
| 031·040·043 | 경로 비교 | TASK-7 |
| 032 | 아니오 | TASK-2(done) |
| 033·045·049·050·053·055·056 | 아니오 | TASK-7 |
| 051 | FAQ 블록 수 | TASK-7 |
| 054 | 아니오 | TASK-1(done) |
| 057 | 개수 셈 | TASK-7 |
| 058 | 결제 404 걷음·개수 셈 | TASK-8 |
| 059 | 아니오 | TASK-6 |
| 060·061 | 결제 관측 | TASK-6 |
| 062 | 대상 목록 꼴·개수 셈 | TASK-8 |

"아니오" 인 TC 도 공통 규칙(slug 목록·`expectedPublicUrls`·경로 비교 도우미)이 바뀌어 지원 모듈을 거쳐 함께 바뀔 수 있다.

## 5. 웨이브 2 red-first

- task 검증은 배정 TC 가운데 진입 웨이브에서 얼린 TC 를 이번 웨이브 기준 커밋(마지막 S4a 승인 때의 epic root)에서 한 번 더 돌려 테스트 단위로 가른다. 기준에서 green 이고 이 PR 에서도 green 인 테스트는 유지 테스트로 받는다. 기준에서 green 이던 테스트가 이 PR 에서 assertion 실패면 관측이 바뀐 테스트로 받는다. 기준에서 red 거나 없던 테스트는 모두 assertion 실패여야 한다. 예외·skip 은 어느 경우든 막힌다.
- 그래서 기준에서 red 였던 TC 를 이 PR 이 고쳐 green 으로 만들면 막힌다. 테스트 쪽 결함(고정 개수·부분 문자열)만 고쳐서 이미 done 인 구현으로 바로 green 이 되는 TC 가 나오면 task 글로 풀지 않고 멈춘다. S3 테스트 계획을 고칠 상류 결함(`plan-qa-04`)이다. `countPublicPages` 를 스텁으로 둔 것(`context/TASK-0a.md` 4절)이 TC-057 같은 후보를 red 로 묶어 두는 장치다.
- `baseline: green` 은 S3 재승인본도 TC-010·015 둘뿐이다.

## N. Notes

- 이 파일은 S4a 가 쓴다. S4b 워커는 고치지 않는다.
- 웨이브 1 판의 공통 규칙 전문, TC 머리 표, 4절·5절 요지는 이 파일의 git 이력에 있다.
