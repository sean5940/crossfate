<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-0b
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0b.md
  - .planning/epics/seo-geo-aeo/context/TASK-0b.md
  - .planning/epics/seo-geo-aeo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b (웨이브 2) S3 재승인 테스트 계획에서 바뀐 공통 규칙과 TC 로 인수 테스트와 지원 모듈을 고치고 바뀐 단언이 assertion 으로 실패하는지 확인한다

웨이브 1 판(자동 TC 56개를 처음 쓴 문서)은 git 이력에 있다(`git log -p -- .planning/epics/seo-geo-aeo/impl/TASK-0b.md`). 이 판은 웨이브 1 테스트가 epic root 에 머지된 뒤 바뀐 것만 고친다.

## 판정 요약

- 만드는 것: 테스트 계획에서 바뀐 TC 17개(001·003·009·010·011·012·014·015·018·031·040·043·051·057·060·061·062)의 단언과 그 밑의 지원 모듈(slug 목록·경로 비교 도우미·`expectedCount`·운영 기록 픽스처·결제 표본)을 고친다. 새 파일은 `support/paths.ts` 하나다. `it` 은 56개 그대로이고 TC ID 는 늘지도 줄지도 않는다. TC-015 골든 84개는 이 에픽 전 코드(main 과 epic root 의 merge-base)에서 다시 렌더해 파일 이름만 새 꼴로 바꾼다. 결과 표 수집은 코드가 아니라 절차(4절)다.
- 지금 판정할 것(사본·task·계획 원문과 달라지거나 추정으로 정한 것):
  - 정본 Product `test-plan.md`(sha256 `0e48e76b67166d62fcd91dbb5bbc944ddd065aa49f5a3114275f54b4adc0f6a4`)를 2026-10-29 에 오케스트레이터가 이 기기의 `/Users/green5940/Product/crossfate/epics/seo-geo-aeo/test-plan.md` 로 직접 대조했다(task 명세가 요구한 해시와 같다). 대조 결과는 「원문 대조 (2026-10-29, 오케스트레이터)」 절에 있다. 워커가 쓴 `context/TASK-0b.md` 사본 기반 단언 가운데 원문과 다른 곳은 그 절에 적은 대로 고쳤다.
  - TC-015 의 `publicPageSlugs` 머리 확인은 TC 안에 두지 않고 `env.test.ts` 의 `env:` 테스트로 옮긴다. TC-015 는 이 에픽 전 코드에서 골든을 만들어 돌아야 하는데(baseline green) 그 코드에는 `publicPageSlugs` 가 없기 때문이다. 계획 1절의 "모든 slug 기반 TC 의 머리" 와 다르다. 나머지 slug 기반 TC 는 계획대로 머리에서 본다.
  - slug 목록 `SYSTEM_SLUGS`·`COMPARE_SLUGS`·`TYPE_SLUGS` 는 원문 1절대로 기존 slug 목록 모듈에서 `constants.ts` 가 직접 읽는다(`SYSTEM_SLUGS` 는 `apps/web/lib/systemGuide.ts`, 비교는 `getMessages('ko').compares` 의 slug 줄, 유형은 `packages/narrate` 의 `typeNames` 이름과 `apps/web/lib/typeSlug.ts` 의 `toSlug`). 에픽 전 코드에도 있는 모듈이라 골든 렌더에서 읽어도 꼬이지 않는다(재대조에서 확인). `TYPE_SLUGS` 는 실제 라우트대로 언어별(ko·en 이름이 달라 slug 도 다르다)이고 `publicPageSlugs('type')` 은 한국어 목록 `TYPE_SLUGS.ko` 와 견준다. 원문 1절은 언어 공통 목록 하나로 적었으므로 이 언어별 구분은 원문과 다르게 둔 곳이다.
  - TC-015 골든 파일 이름을 계획 원문 꼴 `body-text/<locale>/<kind>-<slug>.txt` 로 바꾼다(웨이브 1 은 `<kind>__<slug>.txt`). 내용은 같아야 하므로 git 에서 이름 변경으로 보인다. 개수는 `2 × (32 + N_SYS + N_CMP)` 로 지금 84다(N_SYS 4 N_CMP 6).
  - `CHECKOUT_HREF_SAMPLES` 는 원문 1절·TC-061 대로 TASK-0a 가 ADR-0021 N절에 적는 실제 href 표본을 옮긴다. TASK-0a 기록은 결제 링크가 화면 `a[href]` 에 0건이고 `CHECKOUT_LINK_PATTERNS` 가 빈 배열이라고 적었으므로 원문의 "표본이 없으면 빈 배열" 대로 빈 배열이다(r2 의 지어낸 세 꼴 `/ko/result/x#paywall` 등은 걷었다. `/ko` 접두 표본이 AC-039 와도 어긋났다). TC-061 의 조각 기대값은 표본이 없을 때 1(요소 하나, 결제 주소가 아닌 `a` 는 세지 않음), 표본이 있을 때 2(요소 + 밖의 결제 주소 `a`, 안의 `a` 는 요소와 겹쳐 한 번)로 갈린다. TASK-6 이 패턴을 채우면 표본도 함께 채운다.
  - 지표 여섯 쌍(`METRIC_ROWS`)은 PRD AC-seo-geo-aeo-026 문장(색인 페이지 수는 서치 콘솔·서치어드바이저, 인용 질문 수는 AI 인용 측정, 주간 검색 클릭 수는 서치 콘솔·서치어드바이저, 주간 검색 유입 방문 수는 Cloudflare 방문 통계)과 ADR-0011 6절 `METRIC_ROWS` 주석(AC-026 순서)으로 확인했다. `indexed_pages×google_search_console` `indexed_pages×naver_search_advisor` `ai_cited_queries×ai_citation_check` `search_clicks×google_search_console` `search_clicks×naver_search_advisor` `search_visits×cloudflare_web_analytics` 가 원문과 같다.
- 남은 위험:
  - 2026-10-29 재대조에서 base(`origin/epic/seo-geo-aeo`)와 PR 의 seo-geo-aeo 테스트를 같은 명령으로 돌려 TC 별 결과를 견줬다. base 에서 red 였다가 green 으로 뒤집힌 TC 는 0개다. 거꾸로 base 에서 green 이던 TC-011 은 `WebSite.url` 이 원문 대로 `siteRootUrl()` 이 되어 red 로 바뀌었다(스텁 `siteRootUrl()` 은 빈 문자열).
  - TC-015 를 에픽 전 코드에서 돌리려면 그 테스트가 닿는 지원 모듈(`constants.ts` `paths.ts` `page-call.ts` `request-host.ts` `tc-helpers.ts` `fixtures/records.ts`)이 에픽에서 새로 생긴 `apps/web` 모듈을 런타임 import 하면 안 된다. 지금 `public-urls.ts` 가 `server/guides/guide-source` 를 런타임 import 하므로 `pp` 를 `paths.ts` 로 뗀다.
  - 운영 기록 픽스처 칸 이름을 `SeoRecords` 원문으로 바꾸면 `tc-helpers.ts` 의 `mutate`·`problemsOf` 도 바뀐다. 기록 TC 11개가 전부 닿으므로 batch 3·4 를 한 번에 돌려 AssertionError 인지 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| (처리됨 2026-10-29) base 측정 | 오케스트레이터 | base 와 PR 결과를 견줬고 뒤집힌 TC 는 0개다(「원문 대조」 절) |
| (처리됨 2026-10-29) 정본 `test-plan.md`(sha256 `0e48e76b…`) 부재 | 오케스트레이터 | 원문을 읽어 TC 별로 대조했고 다른 곳은 원문대로 고쳤다 |
| (처리됨 2026-10-29) 지표 여섯 쌍의 짝과 차례 | PRD AC-026·ADR-0011 6절 | 원문과 같음을 확인했다 |

## 1. 가정·전제

- A1: 쓰기 범위는 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·이 문서뿐이다(V5). `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json` 은 쓰지 않는다. `apps/web` 구현은 읽지 않았다. 웨이브 2 스텁(TASK-0a)은 `impl/TASK-0a.md` 웨이브 2 절과 `context/TASK-0a.md` 2절의 시그니처로만 안다. `apps/web/lib/systemGuide.ts` 는 export 이름 한 줄만 Grep 했다.
- A2: red-first. 스텁이나 구현을 부르는 호출은 전부 `attempt` 로 감싸 값으로 받고 `expect(r.ok, …)` 로 시작한다. 새로 부르는 `siteRootUrl`·`faqItemsFor`·`listFaqPages`·`normalizeFaqText`·`runUnlockReportForTest`·`isCheckoutHref`·`countPaidEntryPoints`·`englishSmokeTargets`·`countPublicPages`·`publicPageSlugs` 도 같다. skip·`todo`·`fails` 는 금지다. 정적 import 는 `import type` 뿐이다.
- A3: 스텁 값이 실패 메시지에 보이도록 `expect(값, "라벨")` 의 라벨에 대상 이름을 넣는다. V3 이 메시지에서 스텁 값을 읽는다. 스텁에서 먼저 틀어지는 단언을 각 TC 의 앞쪽에 둔다(011 은 한국어 홈 `WebSite.url` 과 `siteRootUrl()` 비교를 영어 홈 비교보다 앞에 둔다).
- A4: 웨이브 1 이 더한 전제 단언(대상 집합 길이 > 0 등)은 그대로 둔다. 이번에 새 단언을 더하지 않는다(task 비목표). 계획 3절이 적은 바뀐 줄만 고친다.
- A5: TC ID 는 `it` 이름 앞머리에만 둔다. 주석·지원 모듈·골든에 `TC-seo-geo-aeo-` 글자를 쓰지 않는다(V1). `r-paid` 글자는 두 디렉토리에서 0건이어야 한다(V1).
- A6: `pathOf`·`underPath`·`restOf`·`privateLike` 는 계획 1절 원문 그대로다. `SUPPORTED_LOCALES` 는 구현에서 읽지 않고 `["ko", "en", ...OFF_LOCALES]` 리터럴이다. 구현의 `isPrivatePath`·`splitPublicPath` 는 쓰지 않는다(TC-009 만 두 판정을 견준다).
- A7: 바뀌지 않은 TC 의 단언은 건드리지 않는다. 지원 모듈이 바뀌어 간접으로 닿을 때만 그 파일을 고친다(`pp` 는 `public-urls.ts` 가 다시 내보내 import 경로를 지킨다).
- A8: 새 화면 task 도 결함 수정 task 도 아니라 컨테이너 대안과 근본 원인 표는 해당 없다. UI task 가 아니다.

## 2. 영향 파일

신규 `support/paths.ts` 를 뺀 모든 경로를 Glob 으로 실재 확인했다. 줄임말은 `IT`=`integration_test/acceptance/seo-geo-aeo` 와 `TA`=`test/acceptance/seo-geo-aeo` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `IT/support/paths.ts` | 신규 | `pp`·`pathOf`·`underPath`·`restOf`·`privateLike`. 런타임 import 0개(에픽 전 코드에서 골든이 돌게 한다) | read |
| `IT/support/constants.ts` | 수정 | `SYSTEM_SLUGS`·`COMPARE_SLUGS`·`N_SYS`·`N_CMP`·`SUPPORTED_LOCALES_LIT` 를 더하고 `SYSTEM_PATHS`·`COMPARE_PATHS` 를 slug 에서 만든다. `TYPE_SLUGS` 는 그대로 | read |
| `IT/support/public-urls.ts` | 수정 | `pp` 를 `paths.ts` 로 옮기고 다시 내보냄. `expectedPublicUrls` 를 slug 목록으로. `expectedCount(l)` 추가 | read |
| `IT/support/tc-helpers.ts` | 수정 | `mutate`·`EditableRecords`·`problemsOf` 가 `SeoRecords` 칸 이름을 따른다. slug 머리 확인 도우미 `slugHead()` | read |
| `IT/env.test.ts` | 수정 | `publicPageSlugs` 와 기존 slug 모듈 동일성. `expectedCount`. 경로 도우미. `r-paid` 를 걷은 시드. 새 `RECORDS_OK` 칸 단언 | read |
| `IT/fixtures/private-pages.ts` | 수정 | `r-paid` 시드와 `SEED_PAID_RESULT_ID` 를 걷는다 | read |
| `IT/fixtures/payment-stub.ts` | 수정 | `r-paid` 문구와 시드 1건 가정을 걷고 `CHECKOUT_HREF_SAMPLES` 를 더한다 | read |
| `IT/fixtures/records.ts` | 수정 | `RECORDS_OK`·`RECORDS_BASELINE` 를 `SeoRecords` 원문 칸(`context/TASK-0a.md` 2.3절)으로 다시 쓴다 | read |
| `IT/sitemap.test.ts` | 수정 | TC-001·003 (049 는 `expectedCount` 영향만) | read |
| `IT/robots-llms.test.ts` | 수정 | TC-018 | read |
| `IT/private-release.test.ts` | 수정 | TC-009 | read |
| `IT/guide-links.test.ts` | 수정 | TC-031 | read |
| `IT/guide-redirects.test.ts` | 수정 | TC-040·043 | read |
| `IT/json-ld-pages.test.ts` | 수정 | TC-011·012·014 | read |
| `IT/json-ld-quality.test.ts` | 수정 | TC-051 | read |
| `IT/english-public.test.ts` | 수정 | TC-057 | read |
| `IT/english-smoke-targets.test.ts` | 수정 | TC-062 | read |
| `IT/paid-block.test.ts` | 수정 | TC-060·061. 옛 심볼 `checkoutPagePath` 를 걷는다(108·109·181·182줄) | read |
| `IT/records-baseline.test.ts` | 수정 | 021·022·034·035·036 이 새 칸 이름을 따른다 | read |
| `IT/records-judged.test.ts` | 수정 | 037·038·039·041·042·063 이 새 칸 이름을 따른다 | read |
| `TA/support/golden.ts` | 수정 | `stripFaqAttrs(html)` 추가. `pageName` 을 `<kind>-<slug>` 꼴로 | read |
| `TA/golden-private.test.ts` | 수정 | TC-010 비교 전 FAQ 표지 속성 넷을 지운다(골든 파일은 그대로) | read |
| `TA/golden-body-text.test.ts` | 수정 | TC-015 `pp` import 를 `paths.ts` 로. 개수 `2 × (32 + N_SYS + N_CMP)`. 파일 이름 집합 비교 | read |
| `TA/__golden__/body-text/{ko,en}/*.txt` 84개 | 삭제 후 신규 | 새 이름 꼴로 에픽 전 코드에서 재렌더 | read |

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·`package.json`. `TA/__golden__/private-*.ko.html` 3개(TC-010 골든). 바뀌지 않은 TC 의 단언. `IT/support/page-call.ts`·`request-host.ts`·`serialize.ts`·`json-ld.ts`·`robots.ts`. `IT/fixtures/guides.ts`·`copy-fixture.*`. 이전 에픽 `open-to-unlock/**`. CIC-0001 이 인수 경로를 돌리지 않는 성질.

## 3. Commit 로드맵

batch 는 책임 하나이고 commit 은 5개 파일 200줄 안이다. 실행은 `corepack pnpm exec vitest run <포함 테스트> --reporter=json --outputFile=<임시 경로>` 로 하고 실패 메시지가 전부 `AssertionError` 인지 본다. 모든 batch 의 verification_commands 는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 한 줄이다(래퍼는 acceptance 를 뺀다).

| Batch | 제목 | TC | 포함 파일 | 예상 줄 수 | 검증과 예상 결과 |
|---|---|---|---|---|---|
| 1 | slug 목록·경로 비교·개수 도우미 | — | `IT/support/paths.ts` `IT/support/constants.ts` `IT/support/public-urls.ts` `IT/env.test.ts` | 150 | `env:` 테스트 통과. TC 결과는 기준과 같다 |
| 2 | 비공개 픽스처에서 `r-paid` 걷기 | — | `IT/fixtures/private-pages.ts` `IT/fixtures/payment-stub.ts` `IT/env.test.ts` | 60 | `env:` 통과. `r-paid` 0건 |
| 3 | 운영 기록 픽스처를 `SeoRecords` 원문 칸으로 | — | `IT/fixtures/records.ts` `IT/support/tc-helpers.ts` `IT/env.test.ts` | 190 | `env:` 통과(월요일·8주·평균·인용 8×40 단언을 새 칸 이름으로) |
| 4 | 운영 기록 TC 가 새 칸을 따르게 | 021 022 034 035 036 037 038 039 041 042 063 | `IT/records-baseline.test.ts` `IT/records-judged.test.ts` | 120 | 11개 assertion red 유지(검사기 스텁이 `[]`) |
| 5 | 사이트맵·robots·llms.txt·비공개 개수와 경로 비교 | 001 003 009 018 | `IT/sitemap.test.ts` `IT/robots-llms.test.ts` `IT/private-release.test.ts` | 170 | 4개 assertion red |
| 6 | 해설 글 이동·링크 경로 비교 | 031 040 043 | `IT/guide-links.test.ts` `IT/guide-redirects.test.ts` | 120 | 043 red. 031·040 은 base 결과를 따른다(미결 첫 줄) |
| 7 | JSON-LD `WebSite.url`·FAQ·블록 수 | 011 012 014 051 | `IT/json-ld-pages.test.ts` `IT/json-ld-quality.test.ts` | 190 | 011·012·051 red(스텁 값). 014 는 base 결과 유지 |
| 8 | 영어 공개 페이지 수와 운영 확인 대상 | 057 062 | `IT/english-public.test.ts` `IT/english-smoke-targets.test.ts` | 110 | 2개 red |
| 9 | 영어 결제 시작 관측과 결제 링크 판정 | 060 061 | `IT/paid-block.test.ts` `IT/fixtures/payment-stub.ts` | 190 | 2개 red |
| 10 | TC-010 FAQ 표지 속성 지우기 | 010 | `TA/support/golden.ts` `TA/golden-private.test.ts` | 40 | green 유지. 골든 `private-*.ko.html` diff 0 |
| 11 | TC-015 골든 재생성 | 015 | `TA/golden-body-text.test.ts` `TA/support/golden.ts` `TA/__golden__/body-text/**` 84개 | 70 | 에픽 전 코드에서 만들고 이 PR 에서도 green |
| 12 | base/PR 결과 표 수집 | 전부 | 이 문서 6절 | — | 4절 절차. 코드 변경 없음 |

### 파일별 구현 메모

순서는 batch 1 → 2 → 3 이 지원 모듈이라 먼저이고 그 뒤가 TC batch 다. batch 11 은 3 뒤에 한다(`tc-helpers.ts` 가 에픽 전 코드에서도 읽혀야 해서다).

B1: `paths.ts` 는 import 0개다. `pathOf(url)` 은 `new URL(url, PROD_ORIGIN).pathname` 에서 끝 `/` 하나를 뗀 값이다(뿌리 `/` 는 그대로). `expectedCount(l)` 은 `1 + N_SYS + N_CMP + 32 + LEGAL_PATHS[l].length` 이고 `l` 이 ko·en 이면 `+ 1 + 그 언어 글 수`를 더한다(글 출처는 `getGuideArticles()` 를 `public-urls.ts` 에서만 읽는다). `expectedPublicUrls` 기본 인자는 `['ko','en']` 이고 언어 `l` 의 원소 수가 `expectedCount(l)` 인지는 `env:` 테스트가 먼저 본다. `env:` 추가분은 셋이다. (a) `publicPageSlugs('type')` 이 `TYPE_SLUGS.ko` 와 `('system')` 이 `SYSTEM_SLUGS` 와 `('compare')` 가 `COMPARE_SLUGS` 와 차례까지 같고 길이가 32·`N_SYS`>0·`N_CMP`>0 이다. (b) `SYSTEM_SLUGS` 가 `lib/systemGuide` 의 `SYSTEM_SLUGS` 와 같고 `COMPARE_SLUGS` 가 `getMessages('ko').compares` 의 slug 줄과 같다. (c) `privateLike('/en/guides/result-x')` 는 거짓이고 `privateLike('/en/result/x')` 는 참이며 `pathOf` 의 끝 `/` 처리가 맞다. `publicPageSlugs` 는 스텁 예외로 실제 몸체라 (a) 는 기준에서 통과한다.

B2: `r-paid` 를 걷으면 결과 `r-seo`(구매 없음)만 남는다. `env.test.ts` 394줄 근처 "결제 확인된 구매는 r-paid 에만…" 테스트를 "r-seo·m-seo 에는 결제 확인된 구매가 없다" 로 바꾸고 `storedPurchases()` 시작값은 0 으로 둔다. 파일 머리 주석의 `r-paid` 도 지운다.

B3: 칸 대응(웨이브 1 → 원문)은 다음과 같다. `queryResearch`→`queries`. `weeklyValues`→`weekly`(`phase` 는 `baseline`/`after` 이고 `instrument` 칸이 붙는다). `weeklyAverages`→`averages`. `aiCitations`→`citations`(`cited` 는 `예`/`아니오`). `edgeSettings`→`edge`. `crawlerChecks`→`crawler`. `englishJudgments`(배열)→`englishJudgment`(객체 또는 null). `tools[].tool` 은 `google_search_console`/`naver_search_advisor` 이고 도구 행 `verification` 은 `확인됨` 이다. 새로 `robotsMatch`(`null`)가 생기고 배포 행에 `locales`(A `'ko'` B `'ko,en'`)가 붙는다. 영어 유입 네 행은 `[0,1,2,1]` 이고 영어 판정은 `afterAverage 1`·`성공`·`judgedOn 2027-03-09` 다. 판정 행은 지표 여섯 쌍마다 `baselineAverage`·`afterAverage`·`judgment`·`judgedOn`·`note` 를 가진다. 기준 4주와 배포 뒤 4주 시작일(월요일)과 평균(3.75 12 와 AI 2 5)과 인용 8×40 은 웨이브 1 값 그대로다. `tc-helpers.ts` 의 `mutate`·`EditableRecords`·`problemsOf` 는 새 칸 이름 기준으로 고친다.

B4: 변형 내용(어느 한 곳을 바꾸나)과 `ac`·`file` 단언은 그대로이고 접근 칸 이름만 바뀐다. 035 의 손계산 값 묶음은 `weekly`·`averages` 에서 읽는다. 063(아)의 `locales_change` 행은 `DeployRow` 원문(`name: 'locales_change'` 와 `indexing: 'off'`)이 이미 쓰였다.

B5: 001 은 `countPublicPages(l, ENV_OPS)` 가 `l` 마다 `expectedCount(l)` 과 같은지와 `loc` 집합이 `expectedPublicUrls()` 와 같은지를 본다. 고정 숫자 `2 × 32` 와 목록 2 는 `expectedCount` 와 `TYPE_SLUGS` 길이로 바꾼다. 003 은 `loc` 마다 `pathOf` 로 `underPath(path, '/result')` 등을 보고 `privateLike(path)` 로 비공개를 센다(`includes('/result/')` 같은 부분 문자열은 금지). 009 는 열 경로와 `expectedPublicUrls()` 의 모든 경로에서 `isPrivatePath` 와 `privateLike` 가 같은지 본다(구현 `isPrivatePath` 는 `attempt` 로 부른다). 018 은 `expectedCount` 에서 약관 몫(`LEGAL_PATHS[l].length`)을 뺀 링크 수와 `pathOf` 비교로 바꾼다.

B6: 031·040·043 은 사이트맵과 llms.txt 의 주소를 `pathOf` 로 비교한다. 043 은 요청 경로와 `pathOf` 가 글자 그대로 같은 주소만 세고 대조로 `PROD_ORIGIN + '/en/guides/fixture-en-only'` 가 사이트맵 `loc` 에 하나 있고 `fixture-en-only` 항목의 `languages` 에도 하나 있는지 본다. 스텁 사이트맵이 비어 있어 이 대조가 red 를 만든다.

B7: 011 은 `WebSite.url` 이 ko·en 모두 `siteRootUrl()` 이고 `new URL(WebSite.url).href` 가 `new URL(PROD_ORIGIN).href` 와 같으며 영어 홈 블록에 `PROD_ORIGIN + '/en'` 이 든 칸이 없고 `Organization.url` 이 `siteRootUrl()` 인지 본다. 012 는 대상 페이지 `listFaqPages('ko', ENV_OPS)` 와 `('en', ENV_OPS)` 의 합이 1개 이상인지 먼저 본다. 대조 페이지 `F` 는 `listPublicPages(ENV_OPS)` 의 `type` 항목 가운데 `faqItemsFor(page,'ko')` 가 `null` 인 첫 항목이고 없으면 실패한다. `screenFaq(document)` 는 독립 구현이다(`[data-faq-list] [data-faq-item]` 을 문서 순서로 돌아 `[data-faq-question]`·`[data-faq-answer]` 의 `textContent` 를 공백 접기). `FAQ_DOM_ATTRS` 네 값이 선택자 속성과 같은지 보고 `normalizeFaqText(' a \n\t b ')` 가 `'a b'` 인지 본다. `mainEntity` 의 질문과 답이 `screenFaq` 및 `faqItemsFor` 를 접은 목록과 길이·차례까지 같은지 본다. `F` 렌더에는 `FAQPage` 블록과 `[data-faq-list]` 가 0개이고 `faqPageJsonLd({ locale: 'ko', items: [] })` 는 `null` 이다. 014 는 렌더 대상을 slug 목록에서 만들고 `checked` 를 `2 × (32 + N_SYS + N_CMP)` 로 한다. 051 은 `faqItemsFor(page, locale)` 가 `null` 이 아닌 페이지에 `FAQPage` 1 을 더하고 그 밖에는 `FAQPage` 가 없게 한다.

B8: 057 렌더 수는 `1 + 32 + N_SYS + N_CMP + 1 + 10` 이고 `countPublicPages('en', ENV_OPS) - LEGAL_PATHS.en.length` 와 같다(45 고정값을 걷는다). 062 의 `check: 'page'` 경로 집합은 `expectedPublicUrls(['en'])` 에서 `LEGAL_PATHS.en` 을 뺀 경로 집합과 같고 수도 같은 식이다. `expectedHeading` 은 해설 글 `title` 과 목록 `Guides` 와 나머지 `publicPageHeading(page,'en')` 이다. `check: 'paid_entry'` 경로는 `/en` 과 `birthInputPath('en')` 둘이다. `englishSmokeTargets('/en/result/r-seo')` 는 `paid_entry` 한 줄만 더한다. 모든 `check` 는 `page`·`paid_entry`·`result_flow` 중 하나다(옛 `checkout_404` 는 걷는다).

B9: 060 은 영어 일곱 화면(홈·생년월일 입력·`r-seo`·`m-seo`·`i-seo`·유형 `T`·첫 en 해설 글)의 `countPaidEntryPoints` 가 0이고 `PAID_ENTRY_SITES` 선택자 요소가 0이며 `isCheckoutHref` 인 `a[href]` 가 0인지 본다. 한국어 `r-seo`·`m-seo` 는 각각 1 이상이다. `runUnlockReportForTest({ formData: unlockReportFormForTest({ product: P, subjectId: 'r-seo', locale }) })` 를 `'en'`·`null`·`''` 로 부르면 `{ error: 'paid_locale_closed' }` 이고 `checkout` 이 없고 `purchasesCreated` 0 `providerCalls` 0 이다. `'ko'` 는 `paid_locale_closed` 가 아니다. 영어 호출을 먼저 단언해 스텁 값에서 먼저 실패하게 한다. 061 은 `CHECKOUT_HREF_SAMPLES` 와 그 절대 주소에 `isCheckoutHref` 가 참이고 `/type/x`·`/en/result/x`·`/en/guides/x`·`/` 에는 거짓인지 본다. 조각 문서의 `countPaidEntryPoints` 는 손셈 기대값(웨이브 1 A13 값 유지)이고 빈 문서는 0이다. `PAID_ENTRY_SITES` 에 `result`·`match` 가 있고 모든 `selector` 가 `querySelectorAll` 로 오류 없이 읽힌다. `checkoutPagePath`·`CHECKOUT_PAGE_PATTERNS` 단언과 결제 화면 404 단언은 지운다.

B10: `stripFaqAttrs(html)` 은 `data-faq-list=""`·`data-faq-item=""`·`data-faq-question=""`·`data-faq-answer=""` 네 속성(앞 공백 포함)만 지운다. 이름은 테스트 상수로 두고 `FAQ_DOM_ATTRS` 는 import 하지 않는다(에픽 전 코드에 없다). 비교 전 실제 HTML 에만 적용하고 다른 차이는 지우지 않는다.

B11: 명령은 4절 「TC-015 골든 재생성」을 따른다. 테스트 쪽 변경은 `pp` import(`paths.ts`)와 렌더 대상(slug 목록)과 파일 이름(`pageName` → `<kind>-<slug>`)과 파일 이름 집합 비교와 개수 `2 × (32 + N_SYS + N_CMP)` 다. 집합 비교는 갱신 실행이 아닐 때 디렉토리 목록이 계산한 집합과 같은지 본다. 갱신 실행 방식은 워커가 정하되 `-u` 실행이 이 비교 때문에 실패하면 안 된다. `it` 시간 제한 60초는 유지한다.

## 4. 검증 매핑

실행 수단은 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo` 와 아래 두 절차다. 래퍼는 install·`pnpm test --exclude '**/acceptance/**'`·typecheck·lint·build 를 돌려 V5 의 CIC-0001 부분을 본다. 인수 경로는 래퍼가 건너뛴다. task V 줄의 `golden` 은 게이트 다섯 값에 없어 `integration` 으로 받았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~11 | static | batch 끝마다 `rg -o --no-filename "TC-seo-geo-aeo-[0-9]{3}"` 를 두 디렉토리에 돌려 정렬·중복 제거한 집합이 56개이고 019·045·046·047·048·053·058 이 0건이다. `r-paid`·`checkoutPagePath`·`CHECKOUT_PAGE_PATTERNS` 의 `rg -n` 이 0건이다. 이름 밖 사용은 `rg -n "TC-seo-geo-aeo-" -g '!*.test.*'` 가 0건이다 | `rg -o --no-filename "TC-seo-geo-aeo-[0-9]{3}" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo \| sort -u` 의 집합이 frontmatter `authors` 56개와 같고 device_manual 7개(019·045·046·047·048·053·058)는 0건이다. 각 ID 는 `it(`·`test(` 의 이름 문자열 앞머리에만 나온다. `rg -n "checkoutPagePath\|CHECKOUT_PAGE_PATTERNS\|r-paid" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo` 가 0건이다. |
| V1 | 12 | integration | 「결과 표」의 PR 리포트에서 TC ID 56개가 모두 나오고 중복 이름이 없는지 센다 | 위 V1 문구의 56개 집합 |
| V2 | 12 | integration | 「결과 표」 절차로 base 와 PR 의 표를 만든다. 뒤집힘 0 이고 실패는 전부 `AssertionError` 이며 테스트가 0개인 실패 파일이 0 이다 | CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 을 이 PR 의 base 와 이 PR 에서 돌린 TC·테스트 별 결과 표가 PR 본문에 있다. 표에서 base 에서 red 이거나 없던 테스트가 이 PR 에서 green 인 것이 0개이고(TC-010·015 의 `baseline: green` 은 예외) 이 PR 의 실패는 모두 assertion 실패(`AssertionError`·`expect(` 계열)다. import·구문 오류로 실패한 파일이 0개다. |
| V2 | 12 | widget | jsdom 파일 `guide-components.test.tsx` 의 017·024·029 가 base 와 같은 결과(assertion red 유지)인지 같은 표에서 본다 | 위 V2 문구 중 widget TC |
| V3 | 7 8 9 12 | integration | 011·012·060·061·062 가 PR 에서 failed 이고 `failureMessages[0]` 에 스텁 값이 보인다. 011 은 `siteRootUrl` `''` 이다. 012 는 `normalizeFaqText`·`listFaqPages`·`faqItemsFor` 의 `''`·`[]`·`null` 이다. 060 은 `purchasesCreated 0` 과 `PAID_ENTRY_SITES` `[]` 다. 061 은 `CHECKOUT_LINK_PATTERNS` `[]` 때문에 거짓인 `isCheckoutHref` 다. 062 는 `englishSmokeTargets` `[]` 다. 메시지 한 줄씩 표에 옮긴다 | 이 PR 에서 TC-011·012·060·061·062 가 assertion 실패이고 실패 메시지가 웨이브 2 스텁 값(`siteRootUrl` `''`, `faqItemsFor` `null`, `runUnlockReportForTest` 의 0, `CHECKOUT_LINK_PATTERNS`·`PAID_ENTRY_SITES` 빈 배열, `englishSmokeTargets` `[]`)에서 나온다는 줄이 PR 본문 결과 표에 있다. |
| V4 | 11 | integration | 「TC-015 골든 재생성」 절차로 에픽 전 코드에서 84개를 만들고 PR 에서 015 가 green 이다. 파일 수 `2 × (32 + N_SYS + N_CMP)` 를 단언한다 | TC-015 골든 파일 수가 `2 × (32 + N_SYS + N_CMP)` 이고 이 에픽 전 코드 렌더에서 만들어졌다. PR 본문에 렌더한 커밋 sha·파일 수·만든 명령을 적고 골든 파일을 지운 뒤 같은 명령으로 다시 만들면 `git diff --exit-code` 가 0 이다. TC-010 골든 파일은 `git diff` 에 없다. |
| V4 | 10 11 | static | 재생성 뒤 `git diff --exit-code` 종료 코드가 0 이고 `git diff --stat -- test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 출력이 없다 | 위 V4 문구의 `git diff --exit-code` 0 과 TC-010 골든 diff 없음 |
| V5 | 12 | static | 래퍼가 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 와 CIC-0001 다섯 명령을 돌린다. 파일 목록에 `seo-geo-aeo` 경로가 0개다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 허용 경로 안이다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 가 더하거나 고친 파일이 0개이고 CIC-0001 다섯 명령이 종료 코드 0 이다. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·`.planning/epics/seo-geo-aeo/impl/TASK-0b.md` 밖을 담지 않는다. |

### 결과 표 수집 (V2·V3 batch 12)

게이트 래퍼는 acceptance 를 빼고 돌아서 표를 못 만든다. 워커가 아래로 만들고 리포트 파일은 커밋하지 않는다(저장소 밖 `/tmp` 에 둔다).

1. base: `git worktree add --detach /tmp/tc0b-base origin/epic/seo-geo-aeo` 를 만든 뒤 `corepack pnpm --dir /tmp/tc0b-base install --frozen-lockfile --prefer-offline` 을 돌린다. 이어서 `corepack pnpm --dir /tmp/tc0b-base test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=/tmp/tc0b-base/acceptance-report.json` 을 돌린다.
2. PR: 이 worktree 에서 같은 명령에 `--outputFile.json=/tmp/tc0b-pr/acceptance-report.json` 을 준다. 끝나면 `git status` 로 리포트가 작업트리에 새로 생기지 않았는지 본다.
3. TC·테스트 별 표: 각 리포트에서 `jq -r '.testResults[] | .name as $f | .assertionResults[] | [$f, .fullName, .status, ((.failureMessages[0] // "") | split("\n")[0])] | @tsv'` 를 뽑는다. `fullName` 의 TC ID(없으면 `fullName` 전체)로 base 와 PR 을 합친다(`sort` 와 `join`). 열은 파일·테스트·base 결과·PR 결과·PR 실패 첫 줄이다. 시간이 900초를 넘으면 두 실행을 나눠 돌리고 사유를 6절에 적는다.
4. 판정. (a) base 가 `failed` 거나 없는데 PR 이 `passed` 인 행이 TC-010·015 밖에 있으면 뒤집힘이다. 미결 첫 줄과 6절에 TC ID 를 적고 task 글로 풀지 않는다. (b) PR `failed` 행 가운데 `failureMessages[0]` 이 `AssertionError` 로 시작하지 않는 것이 0개여야 한다(`jq` 로 `select(.status=="failed")` 에 `startswith("AssertionError")` 가 거짓인 것을 센다). (c) 테스트가 0개인 실패 파일은 `jq -r '.testResults[] | select(.status=="failed" and (.assertionResults|length)==0) | .name'` 가 비어야 한다. (d) 이전 에픽의 실패 두 건(`support-ux-copy`·`support-ux-registry`)은 base 에서도 실패이므로 표에 그대로 적고 뒤집힘이 아니다.
5. 기대(측정 전 추정). 010·015 는 passed 다. 바뀐 TC 가운데 001·003·009·011·012·018·043·051·057·060·061·062 와 기록 TC 11개는 PR 에서 failed(AssertionError)다. 014 와 031·040 은 base 결과를 따라간다.

### TC-015 골든 재생성 (V4 batch 11)

1. 분기점: `PRE=$(git merge-base origin/main origin/epic/seo-geo-aeo)` 를 PR 본문에 적는다(이 문서를 쓴 때 값은 `c19c19d62eb7f76ebfbbaf1a70d82e608e27d112`).
2. `git worktree add --detach .worktrees/wt-seo-geo-aeo-TASK-0b-r2-base $PRE` 를 만든 뒤 `corepack pnpm install --frozen-lockfile --prefer-offline --dir <base>` 를 돌린다. `git diff $PRE origin/epic/seo-geo-aeo -- vitest.config.ts` 가 비어 있는지 본다(다르면 그 시점 설정이 테스트를 못 돌릴 수 있으니 6절에 적고 멈춘다).
3. 이 PR 의 테스트 파일을 base 에 둔다. 실제로 쓴 방법(이 기기는 `rsync`·`mkdir` 가 막혀 있다): `golden-body-text.test.ts`·`support/golden.ts`·`support/constants.ts`·`support/paths.ts`·`support/page-call.ts`·`support/request-host.ts` 는 이 PR 커밋 내용 그대로 base 같은 경로에 쓴다. `support/tc-helpers.ts` 는 에픽 신규 모듈을 런타임 import 해서 에픽 전 코드에서 import 오류가 나므로, 015 가 쓰는 세 함수(`attempt`·`errorText`·`stubEnvs`)만 이 PR 판 몸체 그대로 옮긴 줄인 판을 쓴다. base 쪽 `golden.ts` 의 `GOLDEN_ROOT` 만 이 worktree 의 `test/acceptance/seo-geo-aeo/__golden__` 절대 경로로 바꿔 골든이 이 worktree 에 바로 쓰이게 한다. 렌더하는 `apps/web` 코드는 에픽 전(`$PRE`) 그대로다. 사본은 base worktree 에만 있고 커밋하지 않는다.
4. 생성: 이 worktree 에서 `corepack pnpm exec vitest run --root <base> test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u`. 파일 수가 84(`2 × (32 + 4 + 6)`)인지 센다. 갱신 실행(`-u`)은 파일 이름 집합 단언을 건너뛴다. 그 밖의 실행은 골든이 비어 있어도 이름 집합을 견준다.
5. 재생성 검증: 골든을 커밋한 뒤 `git rm -r` 로 지우고 4번을 한 번 더 해서 `git diff --cached --exit-code HEAD -- test/acceptance/seo-geo-aeo/__golden__` 가 0 인지 본다(웨이브 1 방식).
6. 이름만 바뀐 것이므로 `git diff -M --stat` 이 이름 변경(내용 diff 0)으로 보여야 한다. 내용이 다르면 웨이브 1 골든과 에픽 전 코드 렌더가 다르다는 뜻이라 6절에 적고 멈춘다.
7. PR 에서 `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-body-text.test.ts` (`-u` 없이)가 통과한다.

게이트 배정 확인은 `python3 ~/.ai-config/scripts/verify_gate_mapping.py seo-geo-aeo TASK-0b` 마지막 줄을 6절에 적는다. task V 줄의 `[integration·widget·golden]` 꼴에서 V 를 읽지 못하면 `GATE_MAPPING=skipped` 일 수 있다(웨이브 1 에서도 같았다). 그때는 위 표의 게이트 값을 손으로 확인했다고 적는다.

## 5. 리스크·트레이드오프

- 에픽 전 코드에서 TC-015 가 안 돈다: 지원 모듈이 에픽 신규 모듈을 런타임 import 하면 골든 생성이 import 오류가 된다. 대응은 `paths.ts` 분리와 4절 3번의 import 점검이다.
- 뒤집힘(기준 red 인데 PR green): 경로 비교와 개수 셈만 고쳐서 이미 done 인 구현으로 green 이 되는 TC 가 있을 수 있다. 대응은 batch 12 표와 미결 첫 줄이다. 비목표 때문에 단언을 더해 억지로 red 로 만들지 않는다.
- 스텁 값이 메시지에 안 보이는 경우(V3): 구현이 이미 맞는 단언이 앞에 있으면 스텁 값 단언까지 가지 못해 메시지가 다른 데서 난다. A3 순서로 줄인다. 안 되면 6절에 TC 와 첫 실패 메시지를 적는다.
- `slugHead()` 중복: slug 머리 확인을 TC 마다 부르면 실패 원인이 한 곳(`publicPageSlugs`)이라 TC 전체가 한꺼번에 red 로 묶일 수 있다. `publicPageSlugs` 는 스텁 예외로 실제 몸체라 기준에서 통과한다.
- 지표 쌍은 2026-10-29 에 AC-026 과 ADR-0011 로 확인했다.
- 공용 심볼 fan-in: 이 task 는 export 되는 운영 코드를 고치지 않는다. 테스트 지원 모듈의 export(`pp` `expectedPublicUrls` `SYSTEM_PATHS` `COMPARE_PATHS` `mutate`)는 이름과 반환을 유지해 호환한다(`pp` 는 `public-urls.ts` 가 다시 내보낸다). 이 디렉토리 밖에서 import 하는 곳은 `TA` 의 `widget-shared.ts` 와 골든 두 테스트뿐이다(Grep). graphify skip 사유: worktree 라 MCP 를 쓰지 않았고 변경이 시험 파일뿐이다.
- 실행 시간: 결과 표 수집은 인수 시험 전체(자식 vitest 포함)를 두 번 돌리므로 길다. 한 번씩만 돌린다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static(TC 글자 없음, 이 batch 는 TC 를 안 건드림) / V5 범위 안(허용 경로 파일만) · `env.test.ts` 57개 통과 | skip: 시험 지원 모듈만 바꿨고 공용 운영 심볼 변경 없음(caller 조회 불필요) | 해당 없음(지원 모듈 batch, TC 단언 변경 없음) | 테스트: integration_test/acceptance/seo-geo-aeo/env.test.ts ← V1·V4 — 케이스 6개(env 지원 모듈 확인: 개수 1·slug 동일성 2·경로 비교 3)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static: 두 디렉토리에서 `r-paid`·`SEED_PAID` 0건(Grep) / V5 범위 안 · `env.test.ts` 57개 통과 | skip: 시험 픽스처만 바꿨고 운영 심볼 변경 없음 | 해당 없음(픽스처 batch, TC 단언 변경 없음) | 테스트: integration_test/acceptance/seo-geo-aeo/env.test.ts ← V1 — 기존 env 케이스 3개를 r-paid 없는 시드에 맞게 고침(시드 id 조회·구매 없음·결제 대역 시작값 0)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static(TC 글자 없음) / V5 범위 안 · `env.test.ts` 58개 통과(월요일·8주·평균·인용 8×40·새 칸 이름) | skip: 시험 픽스처·도우미만 바꿨고 운영 심볼 변경 없음 | 해당 없음(픽스처 batch). 기록 TC 11개는 이 batch 뒤 batch 4 전까지 옛 칸을 읽어 깨져 있음(batch 4 에서 맞춤) | 테스트: integration_test/acceptance/seo-geo-aeo/env.test.ts ← V1 — 기존 env 케이스 6개를 새 칸 이름(queries·weekly·averages·citations·funnel)으로 고치고 새 케이스 1개(배포 언어 칸·도구 확인·영어 판정 객체·판정 여섯 쌍)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static(TC ID 는 이름 앞머리에만) / V2 부분 · integration: 두 파일 실행에서 11개(021·022·034·035·036·037·038·039·041·042·063) 모두 AssertionError 로 failed(base 도 failed 라 뒤집힘 없음) / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(변형 내용과 ac·file 단언은 그대로, 칸 이름만 바꿈). 스텁 검사기가 `[]` 라 변형마다 "문제 0건" 이 assertion 으로 나옴 | 테스트: integration_test/acceptance/seo-geo-aeo/records-baseline.test.ts, records-judged.test.ts ← V1·V2 — 기존 케이스 11개를 새 칸 이름·지표 쌍·도구 이름·배포 행 꼴로 고침 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (기록 검사 판정이라 위 다섯 종류 밖, 새 케이스 없음)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · static / V2 부분 · integration: 세 파일 실행에서 001·003·009·018 모두 AssertionError 로 failed(001 은 `countPublicPages(ko, ENV_OPS)` 0 대 기대 57, 003 은 loc 0건, 009 는 robots 허용 판정 60건, 018 은 llms.txt 상태 404 대 200). 같은 파일의 002·004·049·033 도 base 처럼 failed / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(base 에서 이미 failed 인 TC 의 단언을 경로 비교와 개수 셈으로 바꿈) | 테스트: integration_test/acceptance/seo-geo-aeo/sitemap.test.ts(001·003), robots-llms.test.ts(018), private-release.test.ts(009) ← V1·V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (주소 판정 비교라 위 다섯 종류 밖, 새 케이스 없음)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · static / V2 부분 · integration: 두 파일 실행에서 031·040·043 모두 AssertionError 로 failed(셋 다 "사이트맵 항목 수: expected 0 to be greater than 0", base 도 failed 라 뒤집힘 없음). 044 는 base 처럼 passed 유지 / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(주소 비교를 pathOf 로 바꾼 TC, 043 은 `/en/guides/fixture-en-only` 가 사이트맵 loc 와 그 항목 languages 에 하나씩 있는 대조를 더함) | 테스트: integration_test/acceptance/seo-geo-aeo/guide-links.test.ts(031), guide-redirects.test.ts(040·043) ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (주소 비교라 위 다섯 종류 밖, 새 케이스 없음)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · static(TC ID 는 이름 앞머리에만) / V2 부분 · integration: 두 파일 실행에서 011·012·051 AssertionError 로 failed(base 도 051 은 failed, 011·012 는 base passed 에서 red 로 바뀐 것이 의도), 014·013·016 은 passed 유지 / V3 부분 · integration: 011 메시지 `ko WebSite url 과 siteRootUrl(): "https://crossfate.example/" (기대 "")`, 012 메시지 `listFaqPages(ko·en) 합 0건`·`faqItemsFor(홈, ko) 가 null`·`normalizeFaqText(" a \n\t b ") = ""` / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(스텁 값 위에서 assertion red 를 직접 확인. 011·012 는 base passed 였고 이 PR 에서 red 가 되는 변경이라 되돌릴 대상 아님) | 테스트: integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts(011·012·014), json-ld-quality.test.ts(051) ← V1·V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (012 의 faqItemsFor null 대조 페이지, 051 의 faqItemsFor null 페이지에 FAQPage 없음)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static(TC ID 는 이름 앞머리에만) / V2 부분 · integration: 두 파일 실행에서 057·062 AssertionError 로 failed(base 도 failed 라 뒤집힘 없음) / V3 부분 · integration: 062 메시지 `englishSmokeTargets() 가 낸 확인 대상 수(스텁이면 0): expected 0 to be greater than 0`. 057 은 `countPublicPages('en') 에서 약관 몫을 뺀 수(스텁이면 0): expected +0 to be 54`(V3 대상 밖이나 스텁 0 이 보임) / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(base 에서 이미 failed 인 TC 의 단언을 개수 식으로 바꿈) | 테스트: integration_test/acceptance/seo-geo-aeo/english-public.test.ts(057), english-smoke-targets.test.ts(062) ← V1·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (개수 식과 대상 집합 비교라 위 다섯 종류 밖, 새 케이스 없음)<br>테스트 이름: 제목 2개 대조, 062 제목의 "결제 페이지" → "결제 진입 확인"<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족 · static: 두 디렉토리에서 `checkoutPagePath`·`CHECKOUT_PAGE_PATTERNS`·`r-paid` 0건(Grep) / V2 부분 · integration: 060·061 AssertionError 로 failed(base 도 failed 라 뒤집힘 없음) / V3 부분 · integration: 060 메시지 `결제 진입점 목록과 한국어 결제 시작이 스텁 값을 낸다` 배열에 `PAID_ENTRY_SITES 길이 0 (스텁 [], 1 이상 기대)`·`ko 결제 시작 관측: purchasesCreated 0, providerCalls 0, checkout 없음`, 061 메시지 `결제 주소로 판정되지 않은 표본 (CHECKOUT_LINK_PATTERNS 0개)` 에 표본 여섯 개 / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(base 에서 이미 failed 인 TC 의 단언을 새 심볼로 바꿈) | 테스트: integration_test/acceptance/seo-geo-aeo/paid-block.test.ts(060·061) ← V1·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(영어·null·빈 값 결제 시작)·화면 동작 1(영어 화면 진입점 0)<br>테스트 이름: 제목 2개 대조, 060 제목의 "영어 결제 페이지는 404" 걷음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 충족 · static(TC ID 는 이름 앞머리에만) / V4 부분 · integration: `golden-private.test.ts` 실행에서 010 passed, `git status` 에 `__golden__/private-*.ko.html` 변경 없음(골든 diff 0) / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(010 은 baseline green 유지가 기대. 속성 지우기는 에픽 전 HTML 에 속성이 없어 지금은 결과가 같다. 구현이 속성을 달면 이 지우기가 없을 때 red 가 된다) | 테스트: test/acceptance/seo-geo-aeo/golden-private.test.ts(010) ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (골든 비교 입력 가공이라 위 다섯 종류 밖, 새 케이스 없음)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 충족 · static(TC ID 는 이름 앞머리에만) / V4 충족 · integration: 골든 84개(`2 × (32 + 4 + 6)`)를 에픽 전 코드 `c19c19d62eb7f76ebfbbaf1a70d82e608e27d112`(`git merge-base origin/main origin/epic/seo-geo-aeo`) 렌더로 만들었고 PR worktree 에서 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-body-text.test.ts` (`-u` 없이) 015 passed. 골든을 `git rm -r` 로 지우고 같은 명령으로 다시 만든 뒤 `git add` 하여 `git diff --cached -M --numstat HEAD -- .../body-text` 가 84건 모두 이름 변경 `0 0`(내용 diff 0). TC-010 골든 `private-*.ko.html` 은 git 변경에 없음 / V5 범위 안 | skip: 시험 파일만 바꿨고 운영 심볼 변경 없음 | 해당 없음(015 는 baseline green 유지가 기대) | 테스트: test/acceptance/seo-geo-aeo/golden-body-text.test.ts(015) ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (골든 비교와 파일 이름 집합 비교라 위 다섯 종류 밖, 새 케이스 없음)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응<br>주석 문체: 직역·의인화·자리 0건<br>골든 생성 명령(에픽 전 코드 worktree `.worktrees/wt-seo-geo-aeo-TASK-0b-r2-base`, `corepack pnpm install --frozen-lockfile --prefer-offline --dir <base>` 뒤): `corepack pnpm exec vitest run --root <base> test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u`. 이 기기는 `rsync`·`mkdir` 가 막혀 있어 base 에는 줄인 지원 파일 사본(constants·paths·page-call·request-host·tc-helpers 줄인 판·golden·테스트)을 Write 로 두었고 base 쪽 `golden.ts` 의 `GOLDEN_ROOT` 만 PR worktree 의 `__golden__` 절대 경로로 둬서 골든이 PR worktree 에 바로 쓰인다. 렌더 코드는 base(에픽 전)다. 테스트에는 실행 전 골든 디렉토리의 파일 이름 집합이 렌더에서 계산한 이름과 같은지 보는 줄을 더했고(`-u` 로 처음 만들 때는 실행 전 목록이 비어 건너뜀), `pageName` 을 `<종류>-<slug>` 로 바꿨다 |
| 12 | V2 충족 · integration: base(`origin/epic/seo-geo-aeo` d329119)와 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile.json=/tmp/seo-0b-r2-{base,pr}.json`. TC 56개가 두 실행에 모두 있고 base failed → PR passed 뒤집힘 0. PR 의 seo-geo-aeo 실패는 모두 `AssertionError` 로 시작(033 은 `AssertionError: Error: \`connection\` was called outside a request scope` 로 감싼 비교, base 도 같음). 0테스트 실패 파일 0. 이전 에픽 실패 두 건(`support-ux-copy`·`support-ux-registry`)은 base 에서도 실패 / V3 충족(011·012·060·061·062 메시지는 batch 7~9 행) / V5 범위 안 | skip: 문서·시험 파일만 | 리뷰 반영(015 이름 집합): 골든 디렉토리에 남는 파일 `en/type-Zz-Probe.txt` 를 넣고 돌리니 `골든 디렉토리의 파일 이름: expected [ …(85) ] to deeply equal [ …(84) ]` 로 red, 지운 뒤 green | 테스트: test/acceptance/seo-geo-aeo/golden-body-text.test.ts(015) ← V4 — 이름 집합 비교를 "실행 전 목록이 비면 건너뜀" 에서 "갱신 실행(`-u`)일 때만 건너뜀" 으로 좁힘 |

## N. Notes

- 정본 출처: `test-plan.md`(sha256 `0e48e76b67166d62fcd91dbb5bbc944ddd065aa49f5a3114275f54b4adc0f6a4`)를 2026-10-29 에 원문으로 직접 읽어 대조했다. `context/TASK-0b.md` 사본과 원문의 차이는 「원문 대조」 절에 있다.
- 웨이브 1 에서 이어받는 것: TC-026 은 영어 AI 투 규칙이 `docs/conventions.md` 에 없어 `G_AITONE_EN` 전제가 서지 않는다. 계획에서도 바뀌지 않았으므로 웨이브 1 판 그대로 둔다(항상 red). TC-033 `LEGACY_*` 단언은 웨이브 1 에서 올린 상류 결함 후보로 남는다.
- 위 batch 목록은 impl-worker 의 편집 경계다. 목록 밖 파일(예: `canonical-alternates.test.ts`)은 지원 모듈 호환을 지키면 건드릴 필요가 없다.
- 조회는 단일 파일 Read·Glob·Grep 으로 했다. 워커 세션은 테스트 실행(Bash)이 거부되어 기준 결과를 측정하지 못했다. 2026-10-29 오케스트레이터가 base 와 PR 을 돌려 견줬다(아래 절).

## 원문 대조 (2026-10-29, 오케스트레이터)

- 원문: `/Users/green5940/Product/crossfate/epics/seo-geo-aeo/test-plan.md`, sha256 `0e48e76b67166d62fcd91dbb5bbc944ddd065aa49f5a3114275f54b4adc0f6a4`(task 명세 TASK-0b.md:43 이 요구한 해시와 같다). 읽기만 했다.
- 배경: 워커가 원문 없이 `context/TASK-0b.md` 사본과 추정으로 TC 17개 단언과 운영 기록 픽스처를 고쳐 독립 검토가 차단했다. 위 판정 요약 28·33·206줄의 "원문 미수신·추정" 문장은 이제 원문으로 확인했다는 문장으로 고쳤다.

### TC 별 대조 결과

| TC | 결과 | 원문과 달랐던 곳과 고친 내용 |
|---|---|---|
| 001 | 고침 | 원문은 유형 `2 × 32`, 체계 해설 `2 × N_SYS`, 비교 `2 × N_CMP`, 해설 글, 목록 2 를 먼저 확인하고 `url` 수가 `expectedCount('ko') + expectedCount('en')` 이라 한다. 유형 개수를 `TYPE_SLUGS.ko.length` 로 셌고 체계·비교 개수와 `url` 수 합이 없었다. 셋을 더했다. |
| 003 | 일치 | 경로 비교(`privateLike`·`underPath`·`pathOf`)와 `isPrivatePath`·꺼진 언어·운영 밖·목록 밖 단언이 원문과 같다. |
| 009 | 고침 | 원문은 `isPrivatePath` 가 여섯 경로에 참, 유형 두 경로와 첫 ko·en 글 경로에 거짓이라 한다. 유형 확인을 걷고 `privateLike` 와의 일치로 바꿨던 것을 유형 두 경로와 첫 글 두 경로의 거짓을 직접 단언하도록 되살렸다. 열 경로와 `expectedPublicUrls()` 전체의 일치 비교는 원문대로 있다. |
| 010 | 일치 | FAQ 표지 속성 넷만 지우고 견주기, 골든 파일 이름(`private-<kind>.ko.html`). base 와 PR 모두 green(baseline). |
| 011 | 고침 | `WebSite.url`·`Organization.url` 이 `siteRootUrl()` 과 같고 `new URL(…).href` 가 `PROD_ORIGIN` 과 같다는 단언 중 Organization 쪽 href 비교와 "두 언어 홈의 Organization 블록 원문이 바이트 단위로 같다" 가 없었다. 더했다. 영어 홈 블록에 `PROD_ORIGIN/en` 이 든 칸이 없다는 단언은 원문대로 있다. |
| 012 | 고침 | 원문은 FAQ 없는 대조 페이지 `F` 를 `ko`·`en` 으로 렌더해 `FAQPage` 블록과 `[data-faq-list]` 가 0개라 한다. `F` 의 영어판이 FAQ 를 내면 건너뛰던 조건을 없애고 두 언어 모두 단언한다. 나머지(`listFaqPages`, 독립 `screenFaq`, `normalizeFaqText`, `FAQ_DOM_ATTRS`)는 원문과 같다. |
| 014 | 일치 | 렌더 수 `2 × (32 + N_SYS + N_CMP)`. |
| 015 | 일치 | 골든 파일 이름 `body-text/<locale>/<kind>-<slug>.txt`, 개수 `2 × (32 + N_SYS + N_CMP)`, 파일 이름 집합 일치, 영어는 레이아웃 상수를 모듈 대체해 렌더(N절 11). `publicPageSlugs` 머리 확인은 TC-015 안이 아니라 `env.test.ts` 에 있다. 원문 1절은 `publicPageSlugs` 가 이 에픽 전 코드에 없다고 적어(TC-015 전제) 이 위치가 원문과 어긋나지 않는다. base 와 PR 모두 green(baseline). |
| 018 | 일치 | 링크 수 `expectedCount(l) - LEGAL_PATHS[l].length`, 경로 비교, 홈 → 체계 해설 → 비교 → 유형 → 목록 → 글 차례. |
| 031 | 일치 | 경로 비교로 `no-such-guide` 주소를 센다. |
| 040 | 일치 | `underPath(pathOf(주소), '/ja/guides')` 비교. |
| 043 | 일치 | 요청 경로와 `pathOf` 가 같은 주소 0건, 정상 영어판 주소는 사이트맵과 `fixture-en-only` 의 `languages` 에 하나씩 있다는 대조가 원문대로 있다. |
| 051 | 일치 | `faqItemsFor` 가 `null` 이 아닌 페이지에만 `FAQPage` 1 블록. |
| 057 | 일치 | 렌더 수 `1 + 32 + N_SYS + N_CMP + 1 + 10`, `countPublicPages('en', ENV_OPS) - LEGAL_PATHS.en.length` 와 같다. |
| 060 | 고침 | 한국어 대조군 "지금 길로 넘어간다" 를 원문은 `purchasesCreated` 1 이상이거나 `result` 에 `checkout` 이라 한다. `providerCalls` 를 조건에 넣었던 것을 뺐다. 영어 일곱 화면, `en`·`null`·`''` 거절, 한국어 결과·궁합 대조는 원문과 같다. |
| 061 | 고침 | `CHECKOUT_HREF_SAMPLES` 를 빈 배열로 되돌렸다(위 판정 요약 32줄). 표본과 그 절대 주소의 판정, 조각의 기대값(표본 유무에 따라 1 또는 2)을 원문 문구대로 맞췄다. |
| 062 | 일치 | `page` 대상 경로 집합 = `expectedPublicUrls(['en'])` 에서 `LEGAL_PATHS.en` 을 뺀 것, `paid_entry` 두 경로, 결과 경로를 준 호출은 한 줄만 더한다. |

운영 기록 검사기 TC(022·034·035·036·037·038·039·041·042·063)의 변형 (가)~(차)는 원문과 대조했다. 변형 내용은 일치하고 아래 픽스처 두 곳만 고쳤다.

### 운영 기록 픽스처(`fixtures/records.ts`) 대조

- 지표 여섯 쌍: AC-026 문장과 ADR-0011 6절 `METRIC_ROWS` 주석 순서와 같다(일치). 주석의 "추정" 표기를 걷었다.
- 주별 값 `[3,4,4,4]`→`3.75`, `[10,12,12,14]`→`12`, `ai_cited_queries` `[1,2,2,3]`→`2`·`[4,5,5,6]`→`5`, 인용 "예" 행 검색어 수 = 그 주 값, `measuredOn` 은 그 주 다음 날, AI 인용 `askedOn` 은 수요일, 이어짐 셋째 주만 `볼 수 없음`, 영어 유입 `[0,1,2,1]`, 판정·영어 판정 `2027-03-09`: 일치.
- `RECORDS_BASELINE`: 고침. 원문은 `RECORDS_OK` 에서 배포 뒤 주별 값·주 평균·AI 인용·이어짐·판정·영어 유입·영어 판정만 뺀 것이다. 워커는 배포 B 행을 빼고 도구 행의 사이트맵 칸을 비웠으며 AI 인용을 모두 비웠다. 배포 A·B 와 도구 행은 `RECORDS_OK` 그대로, AI 인용은 기준 네 주(160행)를 남기도록 고쳤다. 이에 맞춰 TC-036 변형 (라)를 "배포 B 를 `2026-12-06T10:00:00+09:00` 로" 바꾸는 방식(기존 B 행 수정)으로 고치고 `env:` 픽스처 검사를 새 정의로 바꿨다.

### 고친 내용(요약)

- `support/constants.ts`: `TYPE_NAMES`·`TYPE_SLUGS`·`SYSTEM_SLUGS`·`COMPARE_SLUGS` 를 리터럴 사본 대신 기존 slug 목록 모듈에서 직접 읽는다. 이전 리터럴과 값이 같음을 임시 비교 테스트로 확인했고 골든 파일 이름이 그대로다.
- `env.test.ts`: 직접 읽게 되어 동어반복이 된 `SYSTEM_SLUGS`·`COMPARE_SLUGS` 동일성 테스트를 slug 목록 중복 없음 확인으로 바꿨다. `RECORDS_BASELINE` 정의 검사를 새 정의로 바꿨다.
- `sitemap.test.ts`(001), `private-release.test.ts`(009), `json-ld-pages.test.ts`(011·012), `paid-block.test.ts`(060·061), `fixtures/payment-stub.ts`, `fixtures/records.ts`, `records-baseline.test.ts`(036 변형 라).

### 원문과 다르게 둔 것

- `TYPE_SLUGS` 가 언어별인 것: 원문 1절·TC-006 은 유형 slug `T` 하나를 `/type/T`·`/en/type/T` 에 쓴다고 적었다. 실제 라우트는 영어판이 영어 이름 slug 라(`apps/web/server/seo/public-pages.ts` 가 `typeNames(l)` 로 경로를 만든다) 언어별로 둔다. Q-seo-geo-aeo-20 답("테스트를 실제에 맞춤")에 맞춘 것이고 `publicPageSlugs('type')` 은 한국어 목록과 견준다. TC-006·007·위 TC 의 단언이 원문 `T` 를 쓰는 곳은 TC-005~008 처럼 이번에 바뀌지 않은 파일이라 손대지 않았다.
- `CHECKOUT_HREF_SAMPLES` 가 빈 배열인 것: 원문이 "표본이 없으면 빈 배열" 이라고 한 경우다. TC-061 의 결제 주소 판정 단언은 TASK-6 이 `CHECKOUT_LINK_PATTERNS` 와 표본을 채울 때까지 공허하다.
- TC-033 은 스텁 상태에서도 red 로 남는다(`connection` 이 요청 범위 밖이라 홈 렌더가 던진다. base 도 같다). 원문 N절 8 의 "그 밖의 TC 는 작성 직후 red" 에는 맞지만 이유가 단언이 아니라 환경이다. 모듈 대체(`next/server` 의 `connection`)를 더하면 스텁만으로 green 이 되어 red-first 에 어긋나므로 두지 않았다. 웨이브 1 에서 올린 상류 결함 후보다.

### 테스트·타입 확인

- 명령: `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo --exclude '**/node_modules/**'`. 결과 22개 파일 중 7개 통과·15개 실패, 117개 테스트 중 83개 통과·34개 실패. 실패 34개는 TC 33개와 TC-033 이다. 통과한 TC 는 005·006·007·010·013·014·015·016·017·020·024·026·028·029·030·032·044·052·054 이고(026·052 는 이번에 건드리지 않은 `copy-check.test.ts` 이며 base 에서도 같은 결과다) `env:` 테스트 58개는 모두 통과한다.
- baseline green 인 TC-010·015 는 통과한다. base(`origin/epic/seo-geo-aeo`)와 비교해 red 에서 green 으로 뒤집힌 TC 는 0개, green 에서 red 로 바뀐 TC 는 011(원문 `siteRootUrl()` 단언) 하나다.
- 실패 TC 의 원인은 스텁 값이다(사이트맵 항목 0건, `countPublicPages` 0, `siteRootUrl()` 빈 문자열, `listFaqPages` 빈 배열, `isPaidSaleOpen` 거짓, 기록 검사기가 문제를 내지 않음 등). TC-002 는 기존 `next.config.ts` 의 `redirects()` 규칙 `/:path+` 와 한국어 rewrite 가 세 경로에 맞아서 실패한다(구현 쪽 실제 결과다).
- `corepack pnpm typecheck` 통과.

### V3 다시 잼 (2026-10-29, 오케스트레이터, 표본을 빈 배열로 되돌린 뒤)

batch 9·12 행의 V3 근거는 `CHECKOUT_HREF_SAMPLES` 에 표본 여섯 개가 있을 때 잰 값이다. 표본을 원문대로 비운 뒤에는 TC-061 의 결제 주소 단언이 비어 스텁에서도 통과해 첫 실패가 `isPaidSaleOpen` 표로 옮겨 갔다. V3 가 꼽은 스텁 값에서 첫 실패가 나오도록 TC-061 의 `PAID_ENTRY_SITES` 길이·`result`·`match` 확인을 함수 맨 앞으로 옮겼다(단언 내용은 같고 차례만 바뀌었다, 커밋 5507be3). 지금 head 에서 잰 첫 실패 메시지는 아래와 같다. 이 표가 batch 9·12 행의 V3 근거를 대신한다.

| TC | 첫 실패 메시지 | 나온 스텁 값 |
|---|---|---|
| 011 | `ko WebSite url 과 siteRootUrl(): "https://crossfate.example/" (기대 "")`, 같은 꼴의 `Organization url` 줄 | `siteRootUrl` `''` |
| 012 | `listFaqPages(ko·en) 합 0건 (스텁 [] , 1건 이상 기대)`, `faqItemsFor(홈, ko) 가 null (스텁 null, …)`, `normalizeFaqText(...) = "" (스텁 "", 기대 "a b")` | `faqItemsFor` `null`(같은 스텁 파일의 `listFaqPages`·`normalizeFaqText` 포함) |
| 060 | `PAID_ENTRY_SITES 길이 0 (스텁 [], 1 이상 기대)`, `ko 결제 시작 관측: purchasesCreated 0, checkout 없음 (스텁 0, …)` | `PAID_ENTRY_SITES` 빈 배열, `runUnlockReportForTest` 의 0 |
| 061 | `구매 진입점 선택자 목록 PAID_ENTRY_SITES 길이(스텁이면 0): expected 0 to be greater than 0` | `PAID_ENTRY_SITES` 빈 배열 |
| 062 | `englishSmokeTargets() 가 낸 확인 대상 수(스텁이면 0): expected 0 to be greater than 0` | `englishSmokeTargets` `[]` |

- 명령: `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts integration_test/acceptance/seo-geo-aeo/paid-block.test.ts integration_test/acceptance/seo-geo-aeo/english-smoke-targets.test.ts --exclude '**/node_modules/**'`. 다섯 TC 모두 AssertionError 로 실패한다. `corepack pnpm typecheck` 종료 코드 0.
- `CHECKOUT_LINK_PATTERNS` 는 TASK-0a 기록대로 결제 링크가 화면 `a[href]` 에 0건이라 빈 배열이 실제 값과 같다. 그래서 이 스텁 값으로는 실패를 만들 수 없다. V3 의 그 항목은 같은 파일의 `PAID_ENTRY_SITES` 실패로 덮는다.
- 같은 런타임 검토: 이 task 는 `risk: high` 이고 워커와 독립 검토가 모두 claude 런타임이다(교차 런타임 아님, `fallback: same_runtime`). 판정 이력에 그대로 남긴다.
- Refs: 5507be3 과 이 문서를 담은 커밋의 메시지 끝에 `Refs: TASK-0b` 가 있다. PR 본문에도 Refs 줄이 있다.
