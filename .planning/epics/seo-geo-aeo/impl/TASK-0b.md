<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: seo-geo-aeo
task-id: TASK-0b
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획의 자동 TC 56개를 인수 테스트로 쓰고 골든 두 묶음을 남겨 스텁 대상으로 assertion 실패하는지 확인한다

## 판정 요약

- 만드는 것: 자동 TC 56개를 `it` 56개(TC 당 1개)로 쓴 테스트 파일 18개와 골든 87개와 지원 모듈 둘이다. 위치는 `integration_test/acceptance/seo-geo-aeo/`(node)와 `test/acceptance/seo-geo-aeo/`(jsdom 1개와 골든 2개). TC-010·015 만 base 에서 green 이고 나머지 54개는 스텁 위에서 `AssertionError` 로만 red 여야 한다. device_manual 7개는 쓰지 않는다.
- 지금 판정할 것:
  - 정본은 Product `test-plan.md` HEAD 판이고 sha256 은 대조하지 못했다(A1).
  - TC-026 은 `docs/conventions.md` 7번 섹션에 영어 AI 투 규칙이 없어 `G_AITONE_EN` 전제가 서지 않는다(「사용자 노출 문구 규약」 표의 AI 투 줄은 한국어 표현뿐이다. Read 로 확인). 영어 표현을 지어내지 않고 빈 상수로 두어 전제 단언에서 red 로 만든다(task N.Notes·계획 N절 5). 상류 확인 요청은 PR 본문으로 옮긴다.
  - TC-026 의 시험 글 이름이 계획(`fixture-banned`·`fixture-ai-tone`)과 TASK-0d 픽스처(`copy-fixture-clean`·`copy-fixture-violation`)가 다르다. 0d 몸체는 바꾸지 않는다. (가)는 계획 이름의 로컬 글로 돌리고 (나)는 0d 의 이름으로 단언한다.
  - 계획 원문에 없는 "대상 집합 크기 > 0" 단언을 "0건" 계열 TC(003·009·031·033·056 등)에 더한다. 스텁이 빈 집합을 내서 공허하게 green 이 되는 것을 막으려는 것이다. 원문 단언은 하나도 빼지 않는다.
  - TC-033 의 `LEGACY_SITEMAP`·`LEGACY_ROBOTS` 단언은 스텁에서 green 일 수 있다. 원문대로 두고 같은 `it` 맨 앞에 "홈 `verification` 에 두 값이 있다" 단언을 둬 TC 단위로 red 로 만든다. 상류 결함 후보로 PR 본문과 INDEX 에 올린다(task N.Notes).
  - 체계 해설·비교가 slug 여럿이라(INDEX N절 1) 계획의 `pp(l,'/system')` 대신 0d 의 `SYSTEM_PATHS`(4)·`COMPARE_PATHS`(6)를 쓴다. 비-baseline TC 의 고정 개수 단언(TC-001 의 유형 `2 × 32`·목록 2·TC-057 의 45·TC-062 의 46)은 원문 그대로 둔다. 구현이 들어와도 어긋나면 상류 확인 요청 대상이다.
  - TC-015 의 "골든 파일 수가 `2 × 34`" 는 baseline green 을 지켜야 해서 "골든 파일 수 = 렌더한 페이지 수 = 84" 로 옮긴다(A12). 다른 까닭의 계산은 3절 B9 에 있다.
  - 새 지원 모듈 `support/tc-helpers.ts` 를 더한다. 0d 몸체는 건드리지 않는다.
- 남은 위험:
  - 스텁이 던지는 호출을 `attempt` 로 못 감싸면 그 TC 가 예외로 실패해 V2 를 어긴다. batch 마다 JSON 보고의 실패 메시지가 전부 `AssertionError` 인지 훑는다.
  - 골든 HTML 의 비결정 요소(`useId`·스트림 마커·시각)가 재생성 diff 를 만들 수 있다(V3).
  - TC-015 영어 골든은 base 의 페이지가 꺼진 영어에 `notFound()` 를 던지면 그 렌더 동안만 켜진 언어 상수를 모듈 대체해야 한다(계획 N절 11). 구현 코드를 읽지 않고 렌더 오류로 가려서 대체한다.
  - 구현이 채워진 뒤 어긋날 단언: 지표 여섯 쌍 id(0d 미결)와 `splitPublicPath('/')` 의 `rest`(0a 가 `''` 로 정함. TC-054 표에 고정).
  - 이전 에픽의 `support-ux-copy`·`support-ux-registry` 가 base 에서 이미 실패한다(0d 기록). 그래서 CIC-0002 전체 종료 코드로 판정하지 않고 TC 별 JSON 결과로 본다.
  - 이 세션은 Bash 가 거부돼 `verify_gate_mapping.py` 를 돌리지 못했다. 오케스트레이터가 돌려야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 영어 AI 투 규칙이 `docs/conventions.md` 7번 섹션에 없음(TC-026) | PO·사람(ADR-0010 N절 상류 확인 요청) | 규칙이 생기면 `EN_AITONE_PHRASES` 상수와 영어 글 단언만 채운다 |
| TC-033 `LEGACY_*` 단언이 스텁에서 green(task N.Notes) | 사람(S3 테스트 계획) | 계획은 고치지 않고 TC 단위 red 만 확보한다. PR 본문과 INDEX 에 상류 결함 후보로 적는다 |
| 체계 해설·비교 목록 경로 없음과 `2 × 34`·45·46 불일치(INDEX N절 1) | 사람 | 답이 목록 경로 신설이면 `expectedPublicUrls` 와 고정 개수 단언만 고친다 |
| 지원 모듈 `tc-helpers.ts` 추가 허용 여부 | 오케스트레이터 | 불가하면 각 테스트 파일에 로컬 복사로 바꾼다 |
| 시험 글 이름 불일치(TC-026) | TASK-0d 판 | 0d 이름을 따른다. 바꾸려면 0d `copy-fixture.articles.ts` 수정을 요청한다 |

## 1. 가정·전제

- A1: 정본은 Product `epics/seo-geo-aeo/test-plan.md` HEAD 판(594줄)이다. sha256 `0221a91b…` 대조는 못 했다. 글자가 다르면 TC 본문 단언을 원문 기준으로 다시 맞춘다.
- A2: 쓰기 범위는 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·이 문서뿐이다. `apps/web/**`·`packages/**`·설정·`package.json` 은 쓰지 않는다. `apps/web` 구현은 읽지 않았다. TASK-0a 스텁은 파일 실재만 Glob 으로 확인했다(41개).
- A3: TC 당 `it` 하나다. 변형이 여럿인 TC(022 의 가~라 등)는 `it` 안에서 반복하고 변형 이름을 `expect` 메시지에 싣는다. 진입 웨이브에서 이 `it` 수 56이 얼려지므로 나누지 않는다.
- A4: 테스트 이름은 `it('TC-seo-geo-aeo-NNN 제목', …)` 꼴이다. TC-ID 는 테스트 파일의 `it` 이름 앞머리에만 둔다. 주석·지원 모듈·골든 파일에는 `TC-seo-geo-aeo-` 글자를 쓰지 않는다(V1 의 `rg` 집합을 오염시키지 않으려는 것이다).
- A5: red-first 규칙. (1) 스텁·구현을 부르는 호출은 전부 `attempt(() => …)` 로 감싸 `{ ok, value, error }` 를 받는다. `expect(r.ok, '메시지').toBe(true)` 로 시작하면 예외도 `AssertionError` 가 된다. (2) 스텁에 없는 경로는 `await attempt(() => import(path))` 로 불러 정적 import 를 쓰지 않는다. 존재하는 스텁도 `import type` 이외에는 동적 import 로만 쓴다. (3) skip·`todo`·`fails` 금지. (4) 집합이 비어 공허하게 통과할 수 있는 "0건" 단언은 앞에 `expect(대조 집합.length).toBeGreaterThan(0)` 을 둔다. (5) 자식 프로세스·파일 읽기도 `attempt`.
- A6: 환경. node 파일 머리는 `// @vitest-environment node`. widget 은 `// @vitest-environment jsdom` 과 classic JSX pragma(0d `env.test.tsx` 와 같다). `vi.mock` 복사 줄은 `page-call.ts` 머리 주석의 다섯 줄을 쓰고 필요한 파일에 `@/lib/db`(`seoStoreModule`)·`@/server/guides/guide-source`(`guideSourceModule`)·`@/server/seo/release`·`@/lib/purchase`(`paymentAdapterModule`. `importOriginal` 을 펼친다)를 더한다. `NEXT_PUBLIC_SITE_URL=PROD_ORIGIN` 은 `beforeEach` 에서 `vi.stubEnv` 로 정하고 `afterEach` 에서 `vi.unstubAllEnvs()` 로 되돌린다. `TZ` 는 정하지 않는다. 시각은 오프셋 붙은 ISO 문자열이다.
- A7: 표지는 `vi.mock('@/server/seo/release', () => ({ isIndexingReleased: () => true, SEO_INDEXING_ENV: 'SEO_GEO_AEO_INDEXING' }))`. 스텁에 `release.ts` 가 있어(Glob) 정적 경로가 풀린다. 골든(010·015)만 모듈 대체 없이 `process.env.SEO_GEO_AEO_INDEXING='on'` 을 정하고 되돌린다.
- A8: 새 화면 task 도 결함 수정 task 도 아니라 컨테이너 대안과 근본 원인 표는 해당 없다.
- A9: 골든 생성 명령은 `UPDATE_GOLDEN=1 corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts test/acceptance/seo-geo-aeo/golden-body-text.test.ts` 하나다. 환경값이 없으면 비교만 한다. 파일이 없으면 `expect(exists).toBe(true)` 로 assertion 실패한다(만들어 쓰지 않는다). 생성된 파일은 커밋한다.
- A10: `SEO_GEO_AEO_INDEXING`·`ENABLED_LOCALES`·`GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION` 은 CI 에 없다. 각 TC 가 `vi.stubEnv` 로 정하고 되돌린다.
- A11: TC-010 의 결과 페이지 체계 비교 선택자는 기존 결과 페이지 시험 파일에서 옮긴다. TC-012 의 FAQ 선택자와 FAQ 를 보이는 페이지 목록은 TASK-0a 대응표(PR 본문)에서 옮긴다. 시험 파일 경로는 qmd 로 찾는다. 못 찾으면 선택자 상수가 비어 있지 않다는 전제 단언에서 red 로 둔다.
- A12: TC-015 의 골든 수 단언은 `fileCount === 2 * (32 + SYSTEM_PATHS.length + COMPARE_PATHS.length)` 다. 원문 `2 × 34` 는 코드에 쓰지 않는다. 차이는 PR 본문에 적는다.
- A13: TC-061 의 `countPaidEntryPoints` 기대값은 조각을 손으로 세어 상수로 둔다. 선택자에 맞는 요소 안의 결제 주소 `a` 는 같은 요소와 겹쳐 한 번만 세고 따로 둔 `a` 는 더해 2다.
- A14: 골든 파일 이름은 `<slug>` 의 `encodeURIComponent` 결과다. 255바이트를 넘는 이름이 있으면 `<NN>-` 번호 접두와 매핑 파일 `index.json` 으로 바꾼다. 생성 중 확인한다.

## 2. 영향 파일

신규 파일뿐이다. 재사용하는 기존 파일은 수정하지 않으며 모두 존재를 확인했다. 지원 모듈은 `integration_test/acceptance/seo-geo-aeo/support/{constants,public-urls,robots,page-call,request-host,serialize,json-ld}.ts`와 `fixtures/{guides,records,private-pages,payment-stub,copy-fixture.articles,copy-fixture.config,copy-fixture.setup}.ts`와 `test/acceptance/seo-geo-aeo/support/widget-shared.ts`다. 이전 에픽 `integration_test/acceptance/open-to-unlock/support/{page-env,store-holder,temp-store,stubs,web-modules}.ts`도 import 만 한다. 호출 대상 스텁은 `apps/web/server/{seo,seo-ops,guides,paid-sale}/*`·`components/{guides,seo}/*`·`app/{sitemap,robots}.ts`·`app/llms.txt/route.ts`·`app/[locale]/guides/**`·`i18n/{config,public-path}.ts`·`test-support/locale-flows.ts`·`scripts/ops/seo-*.ts`이며 Glob 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/seo-geo-aeo/support/tc-helpers.ts` | 신규 | `attempt`·XML(`loc`·`lastmod`)과 HTML 파싱·환경과 시각 되돌림·빈 집합 방지 도우미 | read |
| `integration_test/acceptance/seo-geo-aeo/sitemap.test.ts` | 신규 | TC-001·003·049 | read |
| `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts` | 신규 | TC-002·004·018 | read |
| `integration_test/acceptance/seo-geo-aeo/private-release.test.ts` | 신규 | TC-009·033 | read |
| `integration_test/acceptance/seo-geo-aeo/canonical-alternates.test.ts` | 신규 | TC-005·006·007·050 | read |
| `integration_test/acceptance/seo-geo-aeo/origin-verification.test.ts` | 신규 | TC-008·032 | read |
| `integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts` | 신규 | TC-011·012·013·014 | read |
| `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` | 신규 | TC-016·051 | read |
| `integration_test/acceptance/seo-geo-aeo/guide-pages.test.ts` | 신규 | TC-020·023·025·027 | read |
| `integration_test/acceptance/seo-geo-aeo/guide-links.test.ts` | 신규 | TC-028·030·031 | read |
| `integration_test/acceptance/seo-geo-aeo/locale-paths.test.ts` | 신규 | TC-054·055·056 | read |
| `integration_test/acceptance/seo-geo-aeo/english-public.test.ts` | 신규 | TC-057·059 | read |
| `integration_test/acceptance/seo-geo-aeo/guide-redirects.test.ts` | 신규 | TC-040·043·044 | read |
| `test/acceptance/seo-geo-aeo/guide-components.test.tsx` | 신규 | widget TC-017·024·029 | read |
| `integration_test/acceptance/seo-geo-aeo/records-baseline.test.ts` | 신규 | TC-021·022·034·035·036 | read |
| `integration_test/acceptance/seo-geo-aeo/records-judged.test.ts` | 신규 | TC-037·038·039·041·042·063 | read |
| `integration_test/acceptance/seo-geo-aeo/paid-block.test.ts` | 신규 | TC-060·061 | read |
| `integration_test/acceptance/seo-geo-aeo/english-smoke-targets.test.ts` | 신규 | TC-062 | read |
| `integration_test/acceptance/seo-geo-aeo/copy-check.test.ts` | 신규 | TC-026·052(자식 vitest. 제한 120초) | read |
| `test/acceptance/seo-geo-aeo/support/golden.ts` | 신규 | 골든 읽기·쓰기(`UPDATE_GOLDEN`)와 `bodyText(html)` 정규화와 시각 고정 | read |
| `test/acceptance/seo-geo-aeo/golden-private.test.ts` | 신규 | TC-010(node) | read |
| `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` | 신규 | TC-015(node) | read |
| `test/acceptance/seo-geo-aeo/__golden__/private-{result,match,invite}.ko.html` | 신규 | 비공개 골든 3 | read |
| `test/acceptance/seo-geo-aeo/__golden__/body-text/{ko,en}/<page>.txt` | 신규 | 본문 텍스트 골든 84 | read |

**손대지 말 것**: `apps/web/**` 전부. 루트 `vitest.config.ts`·`package.json`. TASK-0d 지원 모듈·픽스처 몸체(모자라면 테스트 파일 로컬 도우미). 이전 에픽 `open-to-unlock/**`. CIC-0001 이 인수 경로를 돌리지 않는 성질.

## 3. Commit 로드맵

batch 는 책임 단위이고 검증은 batch 끝에 한 번 돈다. 커밋은 5개 파일·200줄 안에서 batch 안을 파일 단위로 나눈다(batch 1·3·5·7·8 은 커밋이 둘 이상이다). 모든 batch 의 verification_commands 는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0d` 한 줄이다. 래퍼가 인수 경로를 건너뛰므로 워커는 red-first 판정용으로 `corepack pnpm exec vitest run <batch 파일들> --reporter=json --outputFile=<임시 경로>` 를 돌려 실패 메시지가 전부 `AssertionError` 인지 본다.

| Batch | 제목 | TC | 포함 파일 | 예상 줄 수 | 검증 |
|---|---|---|---|---|---|
| 0 | 공통 도우미 | — | `support/tc-helpers.ts` `test/acceptance/seo-geo-aeo/support/golden.ts` | 120 | B1 의 첫 TC 가 예외를 `{ok:false}` 로 받는지 확인 |
| 1 | 사이트맵·robots·llms.txt·비공개·배포 A | 001 002 003 004 009 018 033 049 | `sitemap.test.ts` `robots-llms.test.ts` `private-release.test.ts` | 400 | 8개 red |
| 2 | 대표·대체 주소·소유 확인·운영 밖 호스트 | 005 006 007 008 032 050 | `canonical-alternates.test.ts` `origin-verification.test.ts` | 300 | 6개 red |
| 3 | JSON-LD 페이지·품질 | 011 012 013 014 016 051 | `json-ld-pages.test.ts` `json-ld-quality.test.ts` | 380 | 6개 red |
| 4 | 해설 글 페이지·링크·404 | 020 023 025 027 028 030 031 | `guide-pages.test.ts` `guide-links.test.ts` | 330 | 7개 red |
| 5 | 켜진 언어·공개 경로·영어 공개·언어판 이동 | 040 043 044 054 055 056 057 059 | `locale-paths.test.ts` `english-public.test.ts` `guide-redirects.test.ts` | 420 | 8개 red |
| 6 | 해설 글 widget | 017 024 029 | `test/acceptance/seo-geo-aeo/guide-components.test.tsx` | 200 | 3개 red(jsdom) |
| 7 | 운영 기록 검사기 | 021 022 034 035 036 037 038 039 041 042 063 | `records-baseline.test.ts` `records-judged.test.ts` | 420 | 11개 red. 커밋 7a(021 022 034 035 036)와 7b(나머지) |
| 8 | 영어 결제 막기·운영 확인 대상·문구 테스트 | 026 052 060 061 062 | `paid-block.test.ts` `english-smoke-targets.test.ts` `copy-check.test.ts` | 280 | 5개 red. 026·052 의 자식 vitest 로 120초 넘게 걸릴 수 있다 |
| 9 | 골든 | 010 015 | `golden-private.test.ts` `golden-body-text.test.ts` `__golden__/**` 87개 | 200 | 2개 green. 골든을 지우고 재생성해 `git diff --exit-code` 0 |

B9 골든 수 계산: 언어당 유형 32 + 체계 해설 4 + 비교 6 = 42이므로 `ko`·`en` 합이 84다. 비공개가 3이라 골든은 87개다. 계획의 `2 × 34 = 68` 은 체계 해설과 비교를 각 1쪽(32+1+1)으로 본 값이다. 실제는 체계 4쪽·비교 6쪽이라 언어당 8쪽이 더 있어 `68 + 2 × 8 = 84` 가 된다.

### 파일별 구현 메모

공통: 파일 머리 환경 주석 → `vi.mock` 복사 줄 → 지원 모듈은 정적 import 해도 되지만 스텁은 `await attempt(() => import("@/server/…"))` 로만 부른다. 각 `it` 은 필수 호출 결과 `r.ok` 단언으로 시작해 원문 관측 결과를 순서대로 단언한다.

B0 `tc-helpers.ts`: `attempt`·`parseXml`(jsdom XML 파서 오류 검사)·`locsOf`·`lastmodOf`·`mdLinks`·`withEnv`·`fakeDate`·`nonEmpty`. `golden.ts`: `goldenPath`·`readGolden`·`writeGolden`(`UPDATE_GOLDEN === '1'` 일 때만)·`bodyText(html)`(JSDOM 으로 `script` 전부 제거 후 `body.textContent` 를 다듬음)·`FIXED_NOW='2026-10-22T12:00:00+09:00'`. 골든 생성과 비교가 같은 `bodyText` 를 쓴다(원문은 비교 때 JSON-LD 만 빼라고 했으나 생성과 같은 함수를 쓰는 편이 일치하기 쉽다. 가정).

B1 `sitemap.test.ts`
- 001: 표지 켬과 `ENV_OPS`. `app/sitemap.ts` 기본 export → `resolveSitemap` → XML. 단언은 파싱 오류 없음·뿌리 `urlset`·`loc` 집합 = `expectedPublicUrls()`·중복 없음·`PROD_ORIGIN + '/'` 시작·`?` 없음·ko 홈 `PROD_ORIGIN + '/'`·en 홈 `PROD_ORIGIN + '/en'`·글 항목만 `lastmod`(= `dateModified`)·기대 집합의 유형 항목 `2 × 32`·글 항목 = 글 출처 수·목록 항목 2다. 스텁이 `[]` 를 내므로 집합 비교에서 red.
- 003: 비공개 픽스처 셋을 저장하고 `OTHER_ORIGIN` 호스트를 둔다. `/result/`·`/match/`·`/invite/` 0건·`isPrivatePath` 참 0건·`OFF_LOCALES` 접두 0건·다른 origin 0건·기대 집합 밖 0건·`r-seo`·`m-seo`·`i-seo` 없음. 앞에 `locs.length > 0`.
- 049: `사이트맵 주소 <n>: 200 아님 <a>, noindex <b>, 대표 주소 다름 <c>` 를 만드는 로컬 `measure(urls)`. 대조군을 먼저 본다(결과 주소 하나를 더하면 noindex 1. `PROD_ORIGIN + '/ja'` 를 더하면 200 아님 1). 기준값 a=b=c=0이고 n = `expectedPublicUrls().length` 이며 n > 0.

B1 `robots-llms.test.ts`
- 002: `ENV_OPS`·`ENV_JA` 두 번. 세 경로의 `guideRedirectFor` 가 null. `guideRedirectsForConfig`·`next.config.ts` 기본 export 의 `redirects()` 의 `source` 에 세 경로 없음. `rewrites()` 가 있으면 `/ko` 로 옮기는 규칙 없음(경로 맞춤은 로컬 정규식). `GET()` 200. `next.config.ts` 는 `attempt(() => import(절대 경로))`.
- 004: `resolveRobots(robots())` 글에서 `ROBOTS_UAS × expectedPublicUrls()` 경로가 모두 허용. `Sitemap:` 한 줄. `User-agent` 는 `*` 하나. `Disallow` 집합 여섯 개이고 `privateDisallowPaths(ENV_OPS)` 와 같음. `*`·`$` 없음. `/ko/` 없음. 경로 목록 길이 > 0.
- 018: `GET()` 상태 200과 `content-type` `text/markdown; charset=utf-8`. 첫 줄 `# crossfate`. 둘째 비지 않은 줄 `> ` 시작. 나머지 = `homeDescription('en')`. `## 한국어`·`## English` 절 각 하나. 절별 링크 주소 집합 = 기대 집합(약관 제외). 차례는 홈 → 체계 해설 → 비교 → 유형 → 목록 → 글. 링크 글 = `publicPageTitle`. 비공개·약관 0건. `\n` 끝. `ENV_KO` 에서 `## English` 없음.

B1 `private-release.test.ts`
- 009: `ko`·`en` × 결과·궁합·초대 여섯 렌더의 메타 `robots` 가 색인을 막음. 다섯 `@type` JSON-LD 0개. `ROBOTS_UAS × 여섯 경로` 차단. `isPrivatePath` 여섯 참과 유형 두 경로 거짓. 사이트맵·llms.txt 에 비공개 0건(앞에 길이 > 0).
- 033: 맨 앞 단언은 홈 `generateMetadata` 의 `verification.google`·`other['naver-site-verification']` 두 값이다(red 보장). 이어서 `LEGACY_SITEMAP`·`LEGACY_ROBOTS` 같음·`GET()` 404·글 페이지 not-found·`guideRedirectsForConfig()` `[]`·홈 HTML 에 `03.guide_index_link`·JSON-LD 없음·등록표에 `guide`·`guide_index` 없음과 `paths` 에 `en` 없음·`enabledLocales()` `['ko']`·`en` 레이아웃 not-found.

B2 `canonical-alternates.test.ts`: 005(기대 주소마다 `generateMetadata` 를 쿼리 없이와 `{ utm_source: 'test' }` 로 부르고 `canonical` 동일. `pageAlternates` 도 동일), 006(유형 첫 slug 의 `ko`·`en` `alternates.languages` 키 셋과 값. `x-default` 는 ko 판), 007(`guideSourceModule` 대체. `fixture-ko-only` 는 `ko`·`x-default` 둘. `fixture-en-only` 는 `en` 하나. 대조군 `fixture-pair` 셋), 050(두 설정으로 m·k·n 계산. 대조군 한 쌍 제거 시 m ≥ 1).
B2 `origin-verification.test.ts`: 008(`setRequestHost(OTHER_ORIGIN)` 아래 세 페이지의 `canonical`·`languages` 와 llms.txt 링크가 `PROD_ORIGIN`. `NEXT_PUBLIC_SITE_URL` 삭제와 `'ftp://x'` 에서 `getSiteOrigin()` 이 `SiteOriginError` — 클래스 이름 문자열로 판정), 032(값 있음·빈 값·없음. 유형 페이지에는 없음. `siteVerificationMetadata` 부분 입력. `SITE_VERIFICATION_ENV` 값).

B3 `json-ld-pages.test.ts`: 011(홈 `ko`·`en` 의 `WebSite`·`Organization` 필드 전부), 012(FAQ 페이지 목록이 비어 있지 않은지 먼저. 질문·답 요소 `textContent` 와 `mainEntity` 의 길이·차례. 유형 페이지 FAQ 없음. `faqPageJsonLd({items:[]})` null), 013(글 20편 `Article` 필드. `articles.length === 20` 을 먼저 단언), 014(`ko`·`en` × 유형 32·`SYSTEM_PATHS`·`COMPARE_PATHS` 의 `WebPage` 블록).
B3 `json-ld-quality.test.ts`: 016(`vi.useFakeTimers({ toFake: ['Date'] })` 로 두 시각 × 호스트 둘 = 네 조합의 원문 바이트 비교. 빌더 직접 호출과 같음. `<`·줄바꿈 없음), 051(`REQUIRED_BY_TYPE` 를 테스트 안에 옮겨 `JSONLD_REQUIRED` 와 같은지 먼저. 블록마다 p·q·r 계산. 대조군 둘. 홈 2·글 1·`WebPage` 1·약관과 목록 0. n > 0). `REQUIRED_BY_TYPE` 는 `context/TASK-0a.md` 2.2절 끝 문단에서 옮긴다.

B4 `guide-pages.test.ts`: 020(두 배열 길이 10·10. 합 20. 중복 없음. 20 렌더. 첫 `h1`. `generateStaticParams` 집합. `validateGuideArticles` 빈 배열. `guidePath` = `pp`), 023(첫 `h1` 의 `data-ux-key` 와 다음 형제 `p`), 025(`[G_PAIR.ko, G_PAIR.en]` 대체. `compare_block` 하나·`details` 없음·숨김 속성 없음·여섯 문자열 포함), 027(루트 레이아웃 모듈의 `metadata.title.template` 을 적용. 20편 사이 중복 0).
B4 `guide-links.test.ts`: 028(목록 `ko`·`en` 렌더·링크 10개·`href` 차례·홈 `03.guide_index_link`·`ENV_JA` 의 `ja` 홈에는 없음), 030(글 20편 본문 뒤 링크 `birthInputPath`. 두 페이지 렌더), 031(전제로 `getGuideArticles().length > 0` 와 `no-such-guide` 부재를 먼저 단언한다. 세 `guideRedirectFor` null·두 페이지 not-found·사이트맵과 llms.txt 에 0건).
`SEO_GEO_AEO_UX_KEYS` 와 같은지 먼저 확인하고 고정 문구는 `context/TASK-0a.md` 2.3절 글자 그대로 상수로 둔다.

B5 `locale-paths.test.ts`: 054(`parseEnabledLocales` 아홉 입력·`enabledLocales`·`isEnabledLocale`·`publicPath` 전 조합 = `pp`·`splitPublicPath` 표. `/` 의 `rest` 는 `''`), 055(수집한 주소에 `/ko` 접두 0건. 수집 수 > 0. 한국어판 렌더 not-found 없음), 056(`OFF_LOCALES` 7개 × 레이아웃·홈·글 페이지 not-found와 이동 null. `generateStaticParams` 집합. `ENV_JA` 대조군).
B5 `english-public.test.ts`: 057(영어 홈·유형 32·체계 4·비교 6·목록·글 10 렌더와 원문 `45` 단언은 그대로 둔다), 059(`createFreeResultForTest`·`createMatchForTest` 경로와 렌더. 루트 레이아웃 `html[lang]`).
B5 `guide-redirects.test.ts`: 040(`ENV_JA` 308 셋·규칙 둘·이동 렌더 `h1`·`/ja/guides` 0건), 043(`fixture-ko-only`·`fixture-en-only` 이동·규칙·렌더 `h1`·요청 주소가 목록에 0건), 044(설정 셋 × `SUPPORTED_LOCALES` 9 × slug 5 의 기대 표를 리터럴로 둔다. 규칙 수 = `redirect` 판정 수).

B6 `guide-components.test.tsx`: 017(`G_PAIR.ko`·`console.error`/`warn` 감시·시각 두 개 사이 `hydrateRoot`. `requireFromWeb('react-dom/client')`), 024(`G_PAIR` 두 판과 `G_KO_ONLY` 의 순서·Key·고정 문구·`details` 0·`data-*` 0·`countPaidEntryPoints` 0), 029(`GuideIndexList`·`GuideIndexLink` 언어별). 컴포넌트는 `attempt(() => import("@/components/guides/…"))`.

B7: 변형은 `structuredClone` 뒤 한 곳만 바꾸는 로컬 `mutate`. `checkSeoRecords` 는 `attempt`. 변형마다 `ac`·`file` 을 단언하고 대조군(022 다·034 마·039 마·063 자)도 같은 `it` 에서 본다. 스텁 검사기가 늘 `[]` 를 내므로 "문제가 하나 이상" 에서 red 다. 021 은 `.planning/epics/seo-geo-aeo/query-research.md` 가 아직 없어(Glob) 읽기 실패가 `attempt` 로 떨어져 red 다. 035 는 원문 값 표를 그대로 쓴다. "`RECORDS_OK` 가 빈 배열" 전제는 스텁에서 green 이어도 된다(뒤 단언이 red).

B8: `paid-block.test.ts`의 060(영어 일곱 화면 `countPaidEntryPoints`·한국어 대조군 ≥ 1·결제 페이지와 계약 화면 not-found·`unlockReport` 세 호출 전후 대역 횟수)과 061(순수 함수 표). `english-smoke-targets.test.ts` 의 062(집합 비교. 원문 46 단언 유지). `copy-check.test.ts` 의 026(영어 AI 투 규칙 상수가 비어 있지 않다는 전제를 맨 앞에서 단언. (가)는 로컬 글 둘. (나)(다)는 `spawnSync('corepack', ['pnpm','--filter','@crossfate/web','exec','vitest','run','server/guides/__tests__/guide-copy.test.ts', …])` 와 JSON 보고 읽기)과 052(`t=20 f=0 u=0 v=0`. `guide-copy.test.ts` 가 아직 없어 JSON 이 없으므로 보고 null 단언에서 red). 자식 프로세스 실행은 파일 최상단 `beforeAll` 에서 한 번만 하고 두 TC 가 결과를 나눠 쓴다.

B9 `golden-private.test.ts`(010): `SEO_GEO_AEO_INDEXING='on'`·`ENABLED_LOCALES` 미설정·시각 고정·`@/lib/db` 를 `seoStoreModule` 로 대체. 세 페이지를 `renderUrl` 로 `ko` 렌더해 골든과 견준다. 체계 비교 요소가 1개 이상이고 모두 `details` 후손인지 본다. `golden-body-text.test.ts`(015): 페이지는 유형 32(`TYPE_SLUGS[l]`)·`SYSTEM_PATHS`·`COMPARE_PATHS`이고 언어는 `ko`·`en`. `renderUrl` → `bodyText` → 골든 비교. 영어가 not-found 면 `@/i18n/config` 의 켜진 언어 상수를 그 렌더 동안만 대체한다. 파일 수 단언은 A12.
- 계획 변경(batch 9, 무인 경로): 환경값을 명령 앞에 붙이는 `UPDATE_GOLDEN=1 ...` 이 allowlist 접두 매칭에 걸려 거부된다. 그래서 골든 쓰기와 비교를 vitest 의 `toMatchFileSnapshot` 으로 하고 생성은 같은 명령에 `-u` 를 붙인다(A9 의 `UPDATE_GOLDEN` 방식을 대신한다). 스냅샷은 시험이 끝날 때 쓰이므로 파일 수 단언은 디렉터리를 읽지 않고 골든 경로 집합 크기로 본다.

## 4. 검증 매핑

실행 수단은 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0d` 한 줄이다. 인수 경로는 래퍼가 건너뛰므로 워커는 batch 포함 파일에 `corepack pnpm exec vitest run <파일들> --reporter=json --outputFile=<임시 경로>` 와 task 문구의 CIC-0002 명령으로 V2·V3 을 본다. V1·V4·V5 는 `rg`·`git diff` 명령이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~9 | static | batch 끝마다 `rg -o --no-filename "TC-seo-geo-aeo-[0-9]{3}" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo \| sort -u` 로 누적 집합이 그 batch 까지의 TC 와 같은지 본다. 마지막에 56개 전부이고 device_manual 7개가 0건인지 본다. `it` 이름 밖 사용은 `rg -n "TC-seo-geo-aeo-" -g '!*.test.*'` 가 0건인 것으로 본다 | `rg -o --no-filename "TC-seo-geo-aeo-[0-9]{3}" test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo \| sort -u` 의 집합이 frontmatter `authors` 56개와 같고, device_manual 7개(019·045·046·047·048·053·058)는 0건이다. 각 ID 는 `it(`·`test(` 의 이름 문자열 앞머리에만 나온다. <!-- style-exempt: task V 문구 원문 --> |
| V2 | 1~5 7~9 | integration | CIC-0002 명령을 누적으로 돌려 JSON 보고를 읽는다. TC 별 `status`(010·015 passed. 나머지 failed)와 실패 메시지가 `AssertionError` 꼴인지와 테스트가 0개인 실패 파일(import·구문 오류)이 0개인지를 본다 | CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 의 JSON 보고에서 TC-seo-geo-aeo-010·015 는 통과하고(`baseline: green`), 나머지 54개는 모두 실패이며 실패 메시지가 assertion 실패(`AssertionError`·`expect(` 계열)다. import·구문·타입 오류로 실패한 파일이 0개다. TC 별 결과 표가 PR 본문에 있다. <!-- style-exempt: task V 문구 원문 --> |
| V2 | 6 | widget | jsdom 파일의 TC 017·024·029 가 assertion 실패로만 red 인지 같은 JSON 에서 본다 | 위 V2 문구 중 widget TC 017·024·029 |
| V3 | 9 | integration | `UPDATE_GOLDEN=1` 로 생성한 뒤 커밋하고 `__golden__` 을 지워 같은 명령으로 재생성한다. 생성 전 `git rev-parse origin/feat/seo-geo-aeo-TASK-0d` 를 기록한다. 수는 비공개 3·본문 텍스트 `ko` 42와 `en` 42 | 골든 파일이 base 커밋 렌더에서 만들어졌다. PR 본문에 base sha, 골든 파일 수(비공개 3개, 본문 텍스트 `ko`·`en` × 실제 페이지 수), 만든 명령을 적고, 골든 파일을 지운 뒤 같은 명령으로 다시 만들면 `git diff --exit-code` 가 0 이다. <!-- style-exempt: task V 문구 원문 --> |
| V3 | 9 | static | 재생성 뒤 `git diff --exit-code -- test/acceptance/seo-geo-aeo/__golden__` 종료 코드가 0 | 위 V3 문구의 `git diff --exit-code` 0 |
| V4 | 9 | static | 래퍼가 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 돌린다. 파일 목록에 `seo-geo-aeo` 경로가 0개이고 CIC-0001 다섯 명령이 0 이다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 CIC-0001 다섯 명령이 종료 코드 0 이다. |
| V5 | 9 | static | `git diff --name-only origin/epic/seo-geo-aeo...HEAD`. epic 에 0d 가 합쳐지기 전에는 0d 파일이 섞이므로 `origin/feat/seo-geo-aeo-TASK-0d...HEAD` 로 같은 단언을 한다 | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**` 밖의 경로를 담지 않는다(`impl/TASK-0b.md` 는 예외). |

V3 의 base 는 이 브랜치가 0d 위에서 잘렸으므로 `origin/feat/seo-geo-aeo-TASK-0d` 다. 0d 가 시험 파일뿐이라 `apps/web` 렌더는 epic root 와 같다. `git diff origin/epic/seo-geo-aeo -- apps packages` 가 비어 있는지 한 번 확인해 PR 본문에 적는다.

## 5. 리스크·트레이드오프

- 예외형 실패: 스텁이 던지는 호출을 `attempt` 로 못 감싸면 V2 위반이다. 대응은 batch 마다 JSON 의 `failureMessages` 가 전부 `AssertionError` 인지 훑는 것이다. `await import("@/…")` 도 `attempt` 안에 둔다.
- 공허 통과: 스텁이 빈 값을 내면 "0건" 단언이 green 이 된다. 모든 "없음" 단언 앞에 길이 단언을 둔다. TC-033 은 맨 앞에 새 동작 단언을 둔다.
- 거짓 red: 스텁 시점에 지은 단언이 구현 뒤에도 어긋나면 구현 task 의 `tested-by` 가 영영 red 다. 원문과 다르게 지은 단언(공허 방지·`SYSTEM_PATHS` 반복·A12)은 판정 요약에 모두 열거했다.
- 골든 비결정: 시각을 고정하고 필요하면 정규화를 생성과 비교 양쪽에 같이 둔다. 재생성 diff 가 나면 6절에 쓴다.
- 자식 프로세스 시간: 026·052 는 상한 120초라 batch 8 검증이 느리다. 한 번만 돌려 나눠 쓴다.
- 읽기 제한: TC-012·010 의 선택자는 워커가 기존 시험 파일에서 옮겨야 한다(A11).
- 공용 심볼 fan-in: 이 task 는 export 되는 운영 코드를 고치지 않는다. graphify skip 사유: worktree 라 MCP 를 쓰지 않았고 변경이 신규 시험 파일뿐이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 0 | V1 static 해당 없음(TC 없는 도우미 batch). 도우미가 batch 1 에서 쓰여 예외를 값으로 받는 것을 확인(gate: integration, satisfied: yes) | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | batch 1 의 8개 TC 가 도우미 `attempt` 위에서 예외 없이 AssertionError 로만 실패 | 테스트: 미작성 — 시험 도우미 모듈이라 판정 로직이 없음(batch 1 TC 가 사용)<br>테스트 이름: 해당 없음(it 없음)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 1 | V1 충족: 누적 TC 001 002 003 004 009 018 033 049 여덟 개가 `it` 이름 앞머리에만 있음(static: Grep 8건). V2 충족: 8개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: sitemap·robots-llms·private-release 세 파일 vitest JSON). 게이트 래퍼 green | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 8건, passed 0, 파일 오류 0). 001 loc 집합 91건 빠짐, 002 이동 규칙 점검 6건, 003·049 사이트맵 비어 있음, 004 Sitemap 줄 없음, 009 영어 결과 메타가 404, 018 GET 404, 033 verification 값 없음 | 테스트: sitemap.test.ts·robots-llms.test.ts·private-release.test.ts ← V1·V2 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 8(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·TC 대응<br>모킹: release ← V2, 비공개 시드 저장소 ← V2, next/headers 호스트 ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족: 누적 TC 005 006 007 008 032 050 여섯 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 6개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: canonical-alternates·origin-verification 두 파일 vitest JSON) | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 6건, passed 0, 파일 오류 0). 005 등록표 항목 0건, 006 영어 유형 페이지 404, 007 languages 키 빈 배열, 008 canonical 없음, 032 verification 값 없음, 050 사이트맵 항목 0건 | 테스트: canonical-alternates.test.ts·origin-verification.test.ts ← V1·V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(032 빈 값·없음, 007 한쪽 언어판)·화면 동작 4(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·TC 대응<br>모킹: release ← V2, 글 출처(007 만 픽스처) ← V2, next/headers 호스트 ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족: 누적 TC 011 012 013 014 016 051 여섯 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 6개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: json-ld-pages·json-ld-quality 두 파일 vitest JSON) | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 6건, passed 0, 파일 오류 0). 011 WebSite 블록 0개, 012 FAQPage 의 inLanguage 없음, 013 글 출처가 20편이 아님(0편), 014 등록표 항목 0건, 016 조합 간 어긋남 48건, 051 JSONLD_REQUIRED 가 빈 표 | 테스트: json-ld-pages.test.ts·json-ld-quality.test.ts ← V1·V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(012 빈 목록)·화면 동작 5(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·TC 대응<br>모킹: release ← V2, next/server connection ← V2(홈이 요청 범위 밖에서 던져 렌더가 실패하던 것을 막음), 저장소·구매 대역 ← V2, next/headers 호스트 ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족: 누적 TC 020 023 025 027 028 030 031 일곱 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 7개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: guide-pages·guide-links 두 파일 vitest JSON). 게이트 래퍼 결과는 batch 5 행 뒤 최종 실행 기록 | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 7건, passed 0, 파일 오류 0). 020 articles.ko 의 GUIDE_ARTICLES_KO 길이 0(기대 10), 023·027·030·031 글 출처가 비어 검사할 글 수 0, 025 fixture-pair 렌더가 404, 028 글 출처 글 수 0 | 테스트: guide-pages.test.ts·guide-links.test.ts ← V1·V2 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(031 없는 글 이름)·화면 동작 6(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·TC 대응<br>모킹: release ← V2, 글 출처(025 만 픽스처) ← V2, next/server connection ← V2, 저장소 ← V2, next/headers 호스트 ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족: 누적 TC 040 043 044 054 055 056 057 059 여덟 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 8개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: locale-paths·english-public·guide-redirects 세 파일 vitest JSON). 057 의 렌더 수 45 단언은 계획 원문 그대로이고 구현 뒤 54(1+32+4+6+1+10)와 어긋날 수 있어 상류 확인 요청 대상 | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 8건, passed 0, 파일 오류 0). 040·056 en 판 첫 글 없음, 043 guideRedirectFor 가 null, 044 판정 어긋남 23건, 054 parseEnabledLocales(undefined) 가 [], 055 사이트맵 항목 0건, 057 영어 해설 글 0편, 059 birthInputPath('en') 가 빈 문자열 | 테스트: locale-paths.test.ts·english-public.test.ts·guide-redirects.test.ts ← V1·V2 — 케이스 8개 / 경계값 1(054 파싱 입력 아홉 개)·단위 변환 0·판정 순서 1(044 언어판 판정)·null 빈값 1(054 빈 입력)·화면 동작 5(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·TC 대응<br>모킹: release ← V2, 글 출처(040 외 픽스처) ← V2, next/server connection ← V2, 저장소 ← V2, next/headers 호스트 ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족: 누적 TC 017 024 029 세 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 3개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(widget: guide-components.test.tsx vitest JSON). 게이트 래퍼 결과는 batch 7 행 뒤 최종 실행 기록 | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 3건, passed 0, 파일 오류 0). 셋 다 `GUIDE_UI_COPY` 고정 문구가 빈 값이라 문구 대조 단언에서 실패. 스텁 `GuideArticleView` 등이 props 에 `copy` 를 받지 않아 구현이 채워진 뒤에 뒤쪽 단언(Key 순서·href·하이드레이트)은 처음 돌아가므로 어긋나면 구현 task 가 확인 | 테스트: guide-components.test.tsx ← V1·V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1(024 문서 순서)·null 빈값 0·화면 동작 2(017 하이드레이트, 029 목록·링크)·024 는 화면 동작 겸함(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·TC 대응<br>모킹: console.error·warn 감시 ← V2(017 의 경고 0건 관측점), Date 가짜 시계 ← V2(017 의 시각 차이)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족: 누적 TC 021 022 034 035 036 037 038 039 041 042 063 열한 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 11개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: records-baseline·records-judged 두 파일 vitest JSON, widget 3개와 합친 14개 모두 AssertionError). 가정: 지표 id 가 입력에 없어 계획의 지표 이름 대신 픽스처 여섯 쌍을 차례로 가리킴, `stage: 'deployed'` 와 `file` 칸은 스텁 타입에 없어 형 변환으로 부름, 063(아) 의 `locales_change` 행은 `indexing: 'locales_change'` 로 추정(ADR-0011 6절 원문 미수신), 063(아) 의 기대 첫 주 `2027-01-18` 은 손계산(2026-11-16 주 시작 + 63일). 게이트 래퍼 결과는 최종 실행 기록 | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음(`support/tc-helpers.ts` 는 도우미만 더했고 기존 export 는 그대로) | 스텁 대상 red 확인(AssertionError 11건, passed 0, 파일 오류 0). 021 query-research.md 읽기 ENOENT 를 `attempt` 가 값으로 받아 단언 실패, 022·034·036·037·038·039·041·042·063 은 변형 기대와 어긋난 점 목록이 빈 배열이 아님(대조군은 스텁에서도 통과), 035 손계산 값 묶음이 빈 값과 다름 | 테스트: records-baseline.test.ts·records-judged.test.ts ← V1·V2 — 케이스 11개 / 경계값 3(022 같은 날 대조군·034 같은 날 대조군·035 주 시작 경계)·단위 변환 0·판정 순서 3(034·036·039 날짜 순서)·null 빈값 3(022 source 빈칸·039 submittedOn 빈칸·042 빈 칸)·화면 동작 0(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1, 나머지 037·038·041·063 은 판정 규칙 위반 변형이라 종류 표 밖)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·TC 대응<br>모킹: server-only ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것. 검사기는 실제 몸체를 부름)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족: 누적 TC 026 052 060 061 062 다섯 개가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 5개 모두 failed 이고 failureMessages 가 전부 AssertionError, 파일 로드 오류 0(integration: paid-block·english-smoke-targets·copy-check 세 파일 vitest JSON). 가정: 060 의 계약 내용 화면은 별도 route 가 없어(TASK-0a 대응표) 결제 페이지 주소로 함께 봄. 026 (나)는 0d 픽스처에 영어 AI 투 글이 없어 실패 이름을 `guide copy ko/copy-fixture-violation` 하나로 단언. 026 (가)는 계획 이름의 로컬 글. 게이트 래퍼 결과는 최종 실행 기록 | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | 스텁 대상 red 확인(AssertionError 5건, passed 0, 파일 오류 0). 026 영어 AI 투 규칙 상수가 비어 있음(0 > 0 실패), 052 문구 테스트 대상 0(기대 20), 060 구매 진입점 선택자 목록이 비어 있음, 061 isPaidSaleOpen 이 ko 에서 거짓, 062 확인 대상 0건 | 테스트: paid-block.test.ts·english-smoke-targets.test.ts·copy-check.test.ts ← V1·V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(061 paidCheckoutRejection 빈 값·null·undefined)·화면 동작 4(060 구매 진입점·결제 거절, 062 확인 대상, 026·052 문구 지목은 인수 TC 단위)(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·TC 대응<br>모킹: release ← V2, 결제 대역 ← V2, 비공개 시드 저장소 ← V2, next/headers 호스트 ← V2, next/server connection ← V2 (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족: 누적 TC 010 015 가 `it` 이름 앞머리에만 있음(static: Grep). V2 충족: 010·015 passed(baseline green, integration: golden-private·golden-body-text 두 파일 vitest JSON, 통과 2 실패 0). V3 충족: base sha `94f9a1323b6018b05c6a837a168dbe3d54966b61`(origin/feat/seo-geo-aeo-TASK-0d)에서 골든 87개(비공개 3, 본문 텍스트 ko 42·en 42)를 만들어 커밋한 뒤 `git rm -r` 로 지우고 같은 `-u` 명령으로 다시 만들어 `git diff --cached --exit-code HEAD -- test/acceptance/seo-geo-aeo/__golden__` 종료 코드 0(static). `git diff --stat origin/epic/seo-geo-aeo -- apps packages` 출력 비어 있음. 생성 명령 `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u`. 변경(무인 경로가 환경값 접두 명령을 거부): 골든 쓰기를 `UPDATE_GOLDEN` 대신 vitest `toMatchFileSnapshot` 과 `-u` 로 바꾸고 golden.ts 의 `readGolden`·`writeGolden`·`isUpdatingGolden` 을 지우고 `pageName` 을 더함. 파일 수 단언은 스냅샷 쓰기가 시험 끝에 일어나 디렉터리를 못 읽어서 `Set` 에 모은 골든 경로 수 = 렌더 수 = 84 로 옮김(A12). 가정: 체계 비교 요소 선택자는 기존 시험에 없어 smoke.mjs 의 "개 체계만 봐요" 안내 문장을 가진 말단 요소로 잡음(결과 골든에 1건, 조상 details 확인). 영어는 `@/i18n/config` 의 `ENABLED_LOCALES`·`isEnabledLocale` 를 ko·en 으로 모듈 대체해 렌더 | skip: 신규 시험 파일뿐이라 export 한 운영 심볼 변경 없음 | baseline green 확인: 두 TC passed, 골든 재생성 diff 0 | 테스트: golden-private.test.ts·golden-body-text.test.ts ← V1·V2·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(인수 TC 이고 결함 종류 표 밖의 시나리오 단위. 테스트 계획 TC 단위로 1:1)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·TC 대응<br>모킹: server-only·next 모듈 넷 ← V2, 저장소·구매 대역(010 만) ← V2, i18n/config 켜진 언어(015 만) ← V2, Date 가짜 시계 ← V3(렌더 시각 고정) (인수 시험 대체 협력자는 테스트 계획 1절이 정한 것)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 정본 출처: Product `test-plan.md` HEAD 판을 부분 Read 로 읽었다(sha256 미대조). TC 본문은 이 판 기준이다.
- 비공개 `renderUrl` 은 스트림 렌더라 Suspense 마커가 HTML 에 남을 수 있다(0d 6.1). 정규화 여부는 B9 에서 정한다.
- 탐색은 qmd 대신 단일 파일 Read·Glob·Grep 으로 했다. Bash 가 거부돼 `ls`·`wc`·`verify_gate_mapping.py` 를 돌리지 못했다.
- 리뷰 뒤 고친 것(2026-10-28). 구현이 맞아도 red 로 남던 단언과 구현 꼴에 기대던 단언이다. 고친 뒤 다섯 파일 18개 TC 가 그대로 AssertionError 로만 red 이고 게이트 래퍼는 green 이다.
  - TC-044: 설정별 redirect 판정 수 기대를 `[0, 2, 7]` 에서 `[0, 2, 6]` 으로 고쳤다. 계획 원문 403행과 같은 파일의 기대 표로 세면 `['ko','en','ja']` 은 ko 1·en 1·ja 4 로 6이다.
  - TC-055: robots 의 `Sitemap:` 값처럼 메타데이터 라우트 주소(`/sitemap.xml`·`/robots.txt`·`/llms.txt`)를 한국어판 렌더 대상에서 뺐다. 페이지가 아니라 `[...rest]` 로 가서 늘 not-found 였다.
  - TC-051: FAQPage 기대를 홈에만 건다. 약관 이전 판 접힘처럼 다른 페이지의 `details > summary` 를 FAQ 로 세던 것을 막았다.
  - TC-011: 대체 주소에서 언어 키를 찾을 때 `x-default` 를 뺀다. 구현이 `x-default` 를 `ko` 앞에 두면 키가 `x-default` 로 잡혔다.
  - TC-063 (아): 배포 행을 ADR-0011 6절 `DeployRow` 꼴(`name: 'locales_change'`·`commit`·`indexing: 'off'`)로 넣는다. 전에는 `indexing` 칸에 `locales_change` 를 넣었다.
  - TC-015: `it` 시간 제한을 60초로 두었다(84쪽 렌더).
- 리뷰에서 남긴 것(PR 본문으로 옮김): TC-026 은 영어 AI 투 규칙이 생길 때까지 구현과 무관하게 red 다. TC-026 (나)에 영어 글 단언이 없다(0d 픽스처에 영어 AI 투 글이 없다). TC-056 은 0d `pageCall` 이 `en`·`ja` 만 언어로 보아 나머지 꺼진 언어 다섯이 `[...rest]` 로 가서 늘 not-found 다(0d 도우미 몸체). TC-060 은 계약 내용 화면을 따로 단언하지 않는다. 스텁 타입(`RecordProblem.file`·`stage: 'deployed'`·`Judgment` 값·`earliestIndexingDeploy` 인자)이 ADR-0011 6절과 달라 테스트가 ADR 을 따르고 형 변환으로 부른다. `private-release.test.ts` 는 표지 대체 값을 TC 사이에 바꾸고 `vi.resetModules` 를 부르지 않는다(표지를 호출 때 평가하는 구현이면 문제없다).
