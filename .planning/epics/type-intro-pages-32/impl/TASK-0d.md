<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: type-intro-pages-32
task-id: TASK-0d
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 계획의 TC 아홉을 인수 테스트로 쓰고 env 시험을 두며 seo-geo-aeo 기대값과 한국어 유형 골든을 맞춘다

## 판정 요약

- 만드는 것: 인수 시험 파일 넷(TC-001~009)과 env 시험 둘과 공용 상수·렌더 도우미 둘을 새로 쓴다. seo-geo-aeo 시험 여섯 파일의 기대값을 「한국어 허브 `/type` 1건」 몫만큼 맞추고 한국어 유형 골든 32개를 `-u` 로 다시 뽑는다. `apps/**` 는 바꾸지 않는다.
- 지금 판정할 것(task V·테스트 계획 원문과 다르게 가는 결정):
  - D1 단정 낱말 검사. TC-001 은 「`conventionsCopyCheck()` 의 단정 낱말 규칙」 을 쓰라고 하나 이 base 의 검사기는 `금지어:` 와 `AI 투 표현:` 뿐이다(`apps/web/server/guides/guide-copy.ts:97-109`). `impl/TASK-0a.md` 에도 규칙 이름이 없다. 그대로 쓰면 머리 단언(`반드시 큰돈이 들어와요.` 이 위반 1개 이상)이 어떤 구현 task 로도 green 이 못 된다. 시험 안에 독립 규칙(`반드시`·`틀림없이`·`확실히`)을 두고 검사기가 `단정` 으로 시작하는 사유를 내면 합친다.
  - D2 `FUN_NOTICE_KO`. `TypePage` 렌더에는 고지가 없다(`impl/TASK-0a.md` (마)). 레이아웃 기본 export 의 `children` 에 페이지 요소를 넣어 합성 렌더하고 그 본문에서 찾는다(A3). 막힐 때의 대안은 5절이다.
  - D3 TC-002 머리 위치. `exampleBirthInput` 은 TASK-0a 스텁이라 머리에 두면 V2 를 어긴다. 본문 첫 단언 뒤로 옮긴다.
  - D4 V3 읽는 법. 허브가 기대 목록에만 있는 동안 TC-seo-geo-aeo-005·055 는 「canonical 이 문자열이 아님」·「허브 not_found」 로도 실패한다. 메시지의 주소가 허브 `https://crossfate.example/type` 하나뿐이면 충족으로 읽는다.
  - D5 task 문구 정정. TC-seo-geo-aeo-012 는 `json-ld-pages.test.ts:174-233`(대조 페이지 `F` 는 `:218`)에 있다. `pageCall('/type')` 을 허브 모듈로 풀게 하므로 `env.test.ts:235`·`:83`·`:91` 도 고친다. `json-ld-quality.test.ts` 는 허브가 사이트맵에 들 때(TASK-2) 빨개지지 않도록 허브 `WebPage` 1개를 미리 기대에 넣는다.
  - D6 batch 12개(권장 4~5). 파일 5개·200줄 상한 때문이다.
- 남은 위험: 인수 경로는 tsconfig·eslint 밖이라 시험 파일 타입 오류를 게이트가 못 잡는다. TC-007·008 의 본문 뒷단계(StrictMode·영어 0건·거부 문맥, GA4 차단 문맥의 이동)와 TC-006 의 자식 vitest 단계는 첫 실패 단언 뒤라 스텁 위에서는 돌지 않았다. 구현 task 가 green 으로 돌릴 때 처음 실행된다. `HOME_TEST_BLOBS` 는 batch 4 워커가 `git rev-parse 521b13f5:<경로>` 로 채웠고 `git diff --stat 521b13f5 -- <여섯 경로>` 가 빈 출력이었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 단정 낱말 검사기가 base 에 없다(D1) | 오케스트레이터(TC-001 소유 상류) | 시험 안 독립 규칙을 승인하거나 TASK-1 범위에 `conventionsCopyCheck` 단정 규칙과 규칙 이름 기록을 넣는다 |

## 1. 가정·전제

새 화면을 띄우는 task 도 결함 수정 task 도 아니다.

- A1 구현 코드는 읽지 않는다. 입력은 `context/TASK-0a.md` 2·4·6절과 TASK-0a export 이름과 시험 도구다. base 의 `conventionsCopyCheck`·`faqItemsFor`·`FAQ_DOM_ATTRS`·`publicPageSlugs` 는 읽어도 된다.
- A2 red-first. 스텁 위에서 TC-001~008 은 AssertionError 로만 실패하고 TC-009 와 env 시험은 통과한다. 접근 전에 `expect(list).toHaveLength(n)` 으로 끊어 TypeError 를 막는다.
- A3 `FUN_NOTICE_KO` 는 `apps/web/i18n/ko/ui.json:15-16` 두 줄을 그대로 이은 글이다(`<br />` 라 공백이 없다). `render.ts` 의 `renderKoPageInLayout(slug)` 가 페이지 요소를 `layout.default({ children, params })` 에 넣고 `renderToHtmlStream` 한다. `next/headers` 는 seo `request-host.ts` 대체로 풀리며 `renderLocaleLayout('ko')`(`env.test.ts:268-274`)가 이미 같은 대체로 돈다. 값이 어긋나면 batch 5 env 시험이 드러내므로 관측한 값으로 고친다.
- A4 단정 규칙 `ASSERTIVE_WORDS = ['반드시','틀림없이','확실히']`. 한국어 문구 JSON 에서 세 낱말은 `luckReport.json` 밖에 없다. batch 7 에서 기준선 렌더의 건수를 먼저 센다. 있으면 시험을 느슨하게 고치지 않고 보고한다.
- A5 렌더는 seo 의 `renderUrl`(서버 렌더 문자열)·`renderOutcome`·`metadataOf`·`sitemapLocs`·`robotsText`·`robotsAllows` 를 재사용한다.
- A6 `vi.mock` 은 파일 머리에 복사한다. node 쪽은 `json-ld-pages.test.ts:19-32`, TC-007·008 은 `epic-20261102/consent-banner.test.tsx` 머리, TC-009 는 `checkout-events.test.tsx:41-61`.
- A7 `TZ`·`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 는 시험 안에서 정하고 `vi.unstubAllEnvs()` 로 되돌린다. 측정 아이디 `'G-TEST1234'`.
- A8 워크트리에 `node_modules` 가 없다. 첫 batch 전에 `corepack pnpm install --frozen-lockfile --prefer-offline`.
- A9 파일마다 `vi.setConfig({ testTimeout: 120_000 })`. 이름 앞머리 `TC-type-intro-pages-32-00N ` 와 `env: `. `skip`·`todo`·오류를 삼키는 `try/catch` 없음. 주석은 한국어 해요체.

## 2. 영향 파일

새 디렉터리 `integration_test/acceptance/type-intro-pages-32/`·`test/acceptance/type-intro-pages-32/` 는 아직 없고(Glob 확인) 부모는 실재한다. 수정 대상은 Read 로 줄을 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts` | 수정 | `expectedCount('ko')` +1. ko 기대 주소에 `pp('ko','/type')`. `hubCount`·`TYPE_HUB_URL_KO` export | read |
| `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` | 수정 | `/type` 을 `app/[locale]/type/page.tsx` 로 푼다. `TYPE_HUB_MODULE` export | read |
| `integration_test/acceptance/seo-geo-aeo/env.test.ts` | 수정 | `:83-84` ko 47. `:91` +1. `:235` 풀이. 허브 단언 | read, qmd |
| `integration_test/acceptance/seo-geo-aeo/robots-llms.test.ts` | 수정 | `:195-209` llms 기대에서 허브 제외 | read, qmd |
| `integration_test/acceptance/seo-geo-aeo/json-ld-pages.test.ts` | 수정 | TC-012 대조 페이지 `F` 를 영어 FAQ 없는 첫 type 항목으로 | read, qmd |
| `integration_test/acceptance/seo-geo-aeo/json-ld-quality.test.ts` | 수정 | `:225` 허브 `WebPage` 1개 | read |
| `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt`(32개) | 수정(생성물) | 허브 링크 줄을 담게 `-u` 재생성 | read |
| `integration_test/acceptance/type-intro-pages-32/support/constants.ts` | 신규 | 독립 상수 | read |
| `integration_test/acceptance/type-intro-pages-32/support/render.ts` | 신규 | 렌더·DOM 도우미·`resolvedTitle`·32쪽 캐시 | read |
| `integration_test/acceptance/type-intro-pages-32/env.test.ts` | 신규 | node env 시험 | read |
| `test/acceptance/type-intro-pages-32/env.test.tsx` | 신규 | jsdom env 시험 | read |
| `integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts` | 신규 | TC-001~004 | read |
| `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts` | 신규 | TC-005·006 | read |
| `test/acceptance/type-intro-pages-32/task1-events.test.tsx` | 신규 | TC-007·008 | read |
| `test/acceptance/type-intro-pages-32/task1-prior-events.test.tsx` | 신규 | TC-009 | read |

**읽기만 하는 도구**: seo `support/{tc-helpers,serialize,robots,paths,request-host,constants}.ts`, `open-to-unlock/support/{page-env,web-modules}.ts`, `e2-e3-54-23/support/{child-vitest,axes-access}.ts`, `test/acceptance/epic-20261102/support/{consent-render,shared}.ts`, `apps/web/lib/analytics/__tests__/gtag-probe.ts`, `test/acceptance/e2-e3-54-23/support/task7-support.ts`, `test/acceptance/global-launch/support/b13-15-flow.ts`, `apps/web/i18n/ko/ui.json`(15-16행).

**TC-009 가 따르는 시험**: 결과 화면 `test/acceptance/e2-e3-54-23/task7-events.test.tsx:91-115`(TC-e2-e3-54-23-022)와 결제 화면 `test/acceptance/epic-20261102/checkout-events.test.tsx:145-208`(TC-epic-20261102-024·025).

**손대지 말 것**: `apps/**`(V4). 홈 시험 여섯 파일(batch 4 목록)과 epic-20261102·20261104 의 나머지. `golden.ts`·`widget-shared.ts`. 영어·체계 해설·비교 골든. `ANALYTICS_EVENT_PARAMS` 를 이벤트별로 견주는 기존 단언(`ga4-privacy.test.tsx:224`·`task6-events.test.tsx:278-280`)은 키 전체 집합을 고정하지 않아 더할 이름이 없다. `conventionsCopyCheck` 자체.

## 3. Commit 로드맵

권장 4묶음 대응: (1) seo 맞춤·골든 = batch 1~3 (2) env = 4·5 (3) integration TC = 6~9 (4) widget TC = 10~12. 확인은 `corepack pnpm test <경로들> --reporter=json --outputFile=/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-type-intro-pages-32-TASK-0d.<이름>.json` 뒤 Grep 으로 센다. 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/type-intro-pages-32` 다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | seo 공개 주소 도우미·env 맞춤 | `seo-geo-aeo/support/public-urls.ts` `seo-geo-aeo/support/page-call.ts` `seo-geo-aeo/env.test.ts` | seo `env.test.ts` 실패 0·건너뜀 0 |
| 2 | seo 시험 맞춤 | `seo-geo-aeo/robots-llms.test.ts` `seo-geo-aeo/json-ld-pages.test.ts` `seo-geo-aeo/json-ld-quality.test.ts` | 세 파일 green. 골든 전 seo 전체 실행의 실패는 TC-seo-geo-aeo-001·005·049·055 와 015 로 예측 |
| 3 | 한국어 골든 32개 재생성 | `test/acceptance/seo-geo-aeo/__golden__/body-text/ko/type-*.txt` | `-u` 한 번의 산출물이라 나눌 수 없다(5파일 상한 예외) |
| 4 | 공용 상수·렌더 도우미 | `type-intro-pages-32/support/constants.ts` `type-intro-pages-32/support/render.ts` | 게이트 |
| 5 | env 시험 둘 | `type-intro-pages-32/env.test.ts` `type-intro-pages-32/env.test.tsx` | `env:` 실패 0·건너뜀 0·통과 1 이상 |
| 6 | TC-001·002 | `task1-type-page.test.ts` | 두 TC AssertionError |
| 7 | TC-003·004 | `task1-type-page.test.ts` | 네 TC AssertionError. 첫 실패 단언이 서로 다름 |
| 8 | TC-005 | `task2-hub.test.ts` | AssertionError. `01.hub_link` 단계는 통과 |
| 9 | TC-006 | `task2-hub.test.ts` | AssertionError. 자식 실행 단계에는 도달하지 않음 |
| 10 | TC-007 | `task1-events.test.tsx` | AssertionError |
| 11 | TC-008 | `task1-events.test.tsx` | AssertionError |
| 12 | TC-009 | `task1-prior-events.test.tsx` | 통과. 건너뜀 0 |

batch 12 뒤 전체 확인은 `corepack pnpm test test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32 --reporter=json --outputFile=...v1.json` 이고 Grep 으로 `TypeError|ReferenceError|Failed to resolve|Cannot find module` 0건과 `numFailedTests` 8·`numPendingTests` 0 을 본다.

batch 규칙. TC 관측 결과는 원문(`context/TASK-1.md` 4절의 001~004·007~009, `context/TASK-2.md` 3절의 005·006)을 그대로 단언한다. 머리 단언은 그 TC 안에만 두고 공통 머리에서 다른 task 몫 값을 견주지 않는다. 아래는 이 task 가 정하는 것만 적는다.

- 1: `public-urls.ts` 에 `TYPE_HUB_URL_KO = PROD_ORIGIN + pp('ko','/type')` 와 `hubCount(l)`(ko 만 1)을 export 하고 `expectedCount` 에 `+ hubCount(l)`, ko 기대 주소의 유형 앞에 허브를 둔다(영어·ja 수 그대로). `page-call.ts` 는 `guides` 목록 갈래처럼 `head === 'type' && tail === undefined` 를 `SEGMENT_PAGES` 앞에 둔다. seo `env.test.ts` 는 `:83` 을 ko 47·en 46 으로 나누고 `:91` 에 `+ hubCount('ko')` 와 허브 한 건 단언 하나를 더하며 `:235` 의 `/type` 기대를 `{ module: TYPE_HUB_MODULE, params: { locale: 'ko' } }` 로 바꾼다.
- 2: `robots-llms.test.ts` TC-018 의 `expected` 에서 `TYPE_HUB_URL_KO` 를 빼고 링크 수 기대를 `expectedCount(lang) - LEGAL_PATHS[lang].length - hubCount(lang)` 로 하며 `/type` 링크 0개 단언을 더한다. `json-ld-pages.test.ts` TC-012 는 `:218` 을 `p.kind === 'type' && faqItemsFor(p, 'en') === null` 로 하고 `:220` 반복을 영어 한 번 렌더로 줄인다. `json-ld-quality.test.ts:225` 는 `/^\/(type|system|compare)\//.test(rest) || rest === '/type'`. V3 확인은 골든 뺀 seo 실행에서 실패 시험 이름과 `failureMessages` 안 `https://crossfate.example/` 주소를 Grep 으로 뽑아 허브(`/type` 끝)뿐인지 본다.
- 3: 명령은 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u` 다(`golden.ts` 머리가 「시험 명령에 `-u`」 라 하고 루트 `test` 가 `vitest run` 이라 `vitest run <파일> -u` 꼴이며 환경변수 접두는 없다). 이어 `-u` 없이 다시 돌려 green 을 본다. V4 는 `git diff --stat origin/epic/type-intro-pages-32 -- <경로>` 를 영어 골든·한국어 골든·`apps` 에 돌린다.
- 4: `constants.ts` 는 구현 목록을 읽지 않는 독립 값이다. `K` 에 레지스트리 Key(`ux.type_intro_pages_32.` + `01.page_title`·`cta_top`·`systems_section`·`system_item`·`system_name`·`system_value`·`system_body`·`cta_systems`·`example_section`·`example_item`·`faq_section`·`faq_item`·`faq_question`·`faq_answer`·`cta_bottom`·`hub_link`, `02.page_title`·`type_list`·`type_link`·`type_name`, `03.hub_link`)를 `context/TASK-0a.md` 2절과 글자 그대로 두고 `SAJU_LABELS`·`WESTERN_LABELS`(`사수자리`. 확인 기록 (라))·`NUMEROLOGY_LABEL`·`THAI_LABELS`·`SYSTEM_NAMES`·고정 문구 셋(`CTA_LABEL`·`HUB_LINK_LABEL`·`HUB_TITLE`)·`BIRTH_KO='/birth'`·`FUN_NOTICE_KO`·`HOME_CARD_LIST_KEY='ux.epic_20261102.01.card_list'`·`ASSERTIVE_WORDS`·`HOME_TEST_FILES`·`HOME_TEST_BLOBS` 를 둔다. `render.ts` 는 `norm`·`pathOf`·`docOf`·`byKey`·`bodyTextOf`(script 뺀 body 글)·`renderKoType`·`renderEnType`·`renderKoPageInLayout`·`renderHub`·`renderHome`·`koTypePages()`(32쪽 합성 렌더를 파일 안에서 한 번만)·`resolvedTitle`(`layoutMetadataOf('ko')` 의 `title.template` 이 있으면 `%s` 자리에 끼우고 없으면 페이지 `title`)을 낸다. `TYPE_SLUGS` 는 seo `constants.ts:49`, `TYPE_KEYS` 는 `loadAxes()` 에서 읽는다.
  - `HOME_TEST_FILES` 는 여섯이다. `test/acceptance/epic-20261102/{consent-banner,consent-persist,consent-withdraw}.test.tsx` 와 `integration_test/acceptance/epic-20261102/{home-cards,reading-count,reading-count-perf}.test.ts`. 근거는 홈 진입점 `homePageElement` 를 실제로 부르는 시험이 이 여섯뿐이라는 Grep 이다(`consent-banner.test.tsx:115-116`·`consent-persist.test.tsx:141·207`·`consent-withdraw.test.tsx:124`·`home-cards.test.ts:69`·`reading-count.test.ts:97`·`reading-count-perf.test.ts:64`). `home-dashboard`·`ga4-failure`·`ga4-privacy` 는 `HomeDashboard` 만 렌더해 허브 링크가 들어갈 `page.tsx` 를 거치지 않는다. `home-card-lint` 는 소스 글자만 본다. epic-20261104 는 홈을 렌더하지 않는다(`impl/TASK-0a.md` (나)). 워커는 Grep 을 다시 돌려 확인하고 `git rev-parse 521b13f5:<경로>` 로 blob 을 채우며 `git diff --stat 521b13f5 -- <여섯>` 이 빈 출력인지 본다. 다르면 정하지 말고 보고한다.
- 5: node env 시험은 (1) 대체가 서고 `@/server/seo/public-pages` 가 import 된다 (2) `renderKoType(TYPE_SLUGS.ko[0])` 가 200 이고 `h1` 이 유형 이름이다 (3) `renderKoPageInLayout` 본문에 `norm(FUN_NOTICE_KO)` 가 있다 (4) 빈 blob `sha1('blob 0\0')` 가 `e69de29bb2d1d6434b8b29ae775ad8c2e48c5391` 이다 (5) `runVitestFiles`(`e2-e3-54-23/support/child-vitest.ts`)로 jsdom 쪽 `env.test.tsx` 하나를 자식 vitest 로 돌려 종료 0·`numTotalTests` 1 이상·그 파일이 리포트에 있다. jsdom env 시험은 (1) `installGtagProbe` 아래 `trackEvent('home_view', …)` 한 건이 잡힌다 (2) `TypePage` 를 `renderToStaticMarkup` 과 `JSDOM` 으로 읽어 `h1` 이 유형 이름이다 (3) `renderWithConsent`·`installLocationRecorder` 를 import 해 `assign` 이 기록된다.
- 6: `task1-type-page.test.ts` 머리는 `// @vitest-environment node` 와 A6 대체 줄과 `stubEnvs({ ENABLED_LOCALES: 'ko,en', NEXT_PUBLIC_SITE_URL: PROD_ORIGIN })`·`setRequestHost`. TC-001 머리는 slug 짝과 값 이름 목록 대조와 `SYSTEM_ORDER.map(SYSTEM_NAMES_KO)` 와 단정 대조 문장(A4). 본문은 32쪽 합성 렌더로 보고 문장별 단정 위반 0 과 `norm(FUN_NOTICE_KO)` 포함을 단언한다. 첫 실패는 `01.systems_section` 개수다. TC-002 머리는 slug 짝과 독립 `readExample` 자기 점검이다. 본문 첫 단언은 `01.example_section` 1개이고 `exampleBirthInput` 의 날짜만 담는 꼴(D3)은 그 뒤에 둔다. 예시 절이 없으면 실패로 두고 `skip` 하지 않는다.
- 7: TC-003 머리는 slug 짝과 `FAQ_DOM_ATTRS` 네 값이 선택자 속성 이름과 같음이고 첫 실패는 `01.faq_section` 개수다. TC-004 머리는 slug 짝과 `resolvedTitle` 자기 점검이고 `<title>` 은 `metadataOf(url)` 의 `title` 을 `resolvedTitle` 로 만든 값이다(확인 기록 (마)). 첫 실패는 `01.system_value` 4칸이다. 이 batch 에서 A4 의 기준선 건수를 센다.
- 8: `task2-hub.test.ts`(node env) TC-005 머리는 slug 짝과 `robotsAllows('User-agent: *\nDisallow: /type\n','*','/type')` 가 거짓임이다. 본문 순서는 (a) 32쪽의 `01.hub_link` 글 단언(통과) (b) 허브 ko 200(첫 실패)과 원문의 목록·canonical·en 404 (c) 사이트맵 `PROD_ORIGIN + '/type'` 정확히 1건(`sitemapLocs()`) (d) `*`·`Googlebot`·`Yeti` 허용이다. 사이트맵 전체 수와 등록표 순서는 견주지 않는다.
- 9: TC-006 머리는 `HOME_TEST_FILES` 비지 않음과 `HOME_CARD_LIST_KEY` 다. 본문은 `renderHome()` 의 `03.hub_link` 1개(첫 실패)와 원문 (1)~(4)이다. 파일별 blob 은 `sha1('blob ' + 바이트 길이 + '\0' + 바이트)` 를 `HOME_TEST_BLOBS` 와 견준다. 자식 실행은 `runVitestFiles({ files: HOME_TEST_FILES, timeoutMs: 300_000 })` 이고 `--testTimeout=30000` 이 더해지고 `TZ` 가 지워진다(테스트 계획 「환경 그대로」 와 다른 점은 이 둘뿐). 자기 파일은 돌리지 않는다.
- 10: `task1-events.test.tsx` 는 `// @vitest-environment jsdom` 과 `@vitest-environment-options {"url": "https://crossfate.app/"}`. 요소는 `await TypePage({ params: Promise.resolve({ locale, slug }) })` 를 `I18nProvider`(`@/i18n/client`. 메시지 `pickClientMessages(getMessages(locale).ui)`)로 감싸 `renderWithConsent` 에 넣는다. TC-007 머리는 `ANALYTICS_EVENT_PARAMS.type_page_view` 와 (가) 문맥 `trackEvent('type_page_view', { type_key: K })` 1건(이어 `resetAnalyticsForTest()`)이고 첫 실패는 (가) ko 렌더 1건이다. 세기는 `ga4-count` 도우미를 쓴다.
- 11: TC-008 머리는 `TYPE_CTA_UX_KEY` 세 Key 와 `ANALYTICS_EVENT_PARAMS.type_cta_click` 이고 첫 실패는 `01.cta_top` 개수다. 이동 기록은 `installLocationRecorder` 와 `createEventLog`, GA4 차단은 `task7-support.ts` 의 `installGa4Block()`·`countErrors()`(나′ 는 `window.gtag` 를 throw 함수로 교체), 시계는 `vi.useFakeTimers()` 와 `ANALYTICS_HANDOFF_TIMEOUT_MS` 전진이다.
- 12: TC-009 는 두 시험의 대체 줄과 도구를 합친다. `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 로 두 화면을 보되 사이에 `probe.restore()`·`resetAnalyticsForTest()`·`cleanup()` 후 다시 놓는다. 결과는 `<ResultViewTracker typeKey={K} store={memoryTypeSeenStore({}).store} now={NOW_2026_11_10} />`(`/result/r-1`), 결제는 `mountElement(() => mountFlow({ product: 'luck-deep', subjectId: FIXTURE_SUBJECTS['luck-deep'][0], store: newStore(), opener: recordingOpener([PAID_RESULT], log), startCalls: newStartCalls() }), '결제 화면')` 와 `OTU_CONSENT_CHECKBOX`·`OTU_PAY_BUTTON` 으로 원문대로 단언한다.

## 4. 검증 매핑

모두 vitest JSON 리포트와 `git diff --stat` 를 명령으로 읽는 검사다. 시험 파일이 산출물이라 따로 unit 케이스를 두지 않는다. 거짓 통과 방지는 TC 머리 단언과 env 시험이 맡는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5-12 | static | batch 12 뒤 전체 확인 JSON 에서 TC-001~008 실패 사유가 AssertionError 뿐이고 TC-009 통과 | `corepack pnpm test test/acceptance/type-intro-pages-32 integration_test/acceptance/type-intro-pages-32` 에서 TC-type-intro-pages-32-001~008 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다. TC-type-intro-pages-32-009 는 승인된 테스트 계획의 `baseline: green` 이라 통과다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다. |
| V2 | 6-11 | static | JSON 의 TC 별 첫 `failureMessages` 줄을 Notes 표와 대조해 PR 본문 표로 옮긴다 | 실패한 TC 여덟이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(체계 값 이름 목록, Key 상수, 고정 문구, `ANALYTICS_EVENT_PARAMS` 두 줄, 유형 slug 짝)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다. TC-005 안의 「유형 페이지마다 `01.hub_link`」 단언은 통과한다(TASK-0a 가 두었다). |
| V3 | 1-3 | static | seo 전체 실행 JSON 에서 실패 시험 이름과 주소를 뽑아 허브뿐인지 본다(D4). 예측은 TC-seo-geo-aeo-001·005·049·055 | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패 시험이 모두 「한국어 허브 주소(`/type`) 1건이 등록표·사이트맵에 없다」 는 단언에서만 난다. 본문 골든·FAQ(TC-seo-geo-aeo-012)·영어 기대값 단언의 실패는 0개다. PR 본문에 실패 시험 이름과 첫 실패 단언을 한 줄씩 적는다. |
| V4 | 3 | static | `git diff --stat origin/epic/type-intro-pages-32 -- <경로>` 셋 | `git diff --stat epic/type-intro-pages-32 -- test/acceptance/seo-geo-aeo/__golden__/body-text/en` 출력이 비어 있고 `git diff --stat epic/type-intro-pages-32 -- test/acceptance/seo-geo-aeo/__golden__/body-text/ko` 가 `type-` 로 시작하는 파일 32개만 보인다. `git diff --stat epic/type-intro-pages-32 -- apps` 출력이 비어 있다. |
| V5 | 1-12 | static | batch 마다 `gate_verify.sh --base origin/epic/type-intro-pages-32` | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |

## 5. 리스크·트레이드오프

- D2 합성 렌더가 `layout.default({ children })` 에서 막힐 수 있다. batch 5 env 시험 (3)이 base 에서 먼저 드러낸다. 막히면 TC-001 머리에서 `renderLocaleLayout('ko')` 본문의 고지를 견주고 페이지별로는 `renderKoType` 본문과 레이아웃 바닥 글의 합본에서 찾는다. 같은 문서 안에 있는지는 못 보는 약한 단언이라 쓰게 되면 D2 와 자가검증 기록에 근거를 적는다.
- 허브가 기대 목록에 들면 seo 시험 넷이 TASK-2 전까지 빨갛다(CIC-0002 비필수). 이 task 가 의도한 상태이고 `json-ld-quality`·`robots-llms` 맞춤을 미리 해 TASK-2 에서 새 빨강이 안 난다. 한국어 골든은 TASK-1 이 유형 페이지를 바꾸면 다시 깨지며 Notes 의 명령으로 푼다.
- TC-006 자식 vitest 가 부하에서 시간 초과로 갈릴 수 있다. 제한 300초와 `--testTimeout=30000` 을 쓰고 갈리면 시간대·전역 상태 의존 결함으로 본다(테스트 계획 4절). `HOME_TEST_BLOBS` 는 줄바꿈 변환이 있는 checkout 에서 어긋날 수 있어 `.gitattributes` 의 `eol` 지정을 batch 4 에서 본다.
- 공용 심볼 fan-in. 수정하는 export 는 `public-urls.ts`(`expectedCount`·`expectedPublicUrls`)와 `page-call.ts`(`pageCall`)다. graphify skip 사유: 워크트리에 `.planning/graphify-out/graph.json` 이 없고 MCP 가 워크트리에서 막힌다. Grep 으로 셌다. `expectedPublicUrls`·`expectedCount` 사용처는 seo 시험 일곱 파일(`robots-llms`·`sitemap`·`locale-paths`·`canonical-alternates`·`private-release`·`english-smoke-targets`·`env`)과 `widget-shared.ts` 재내보내기이고 `pageCall` 은 `sitemap.test.ts:144`·`env.test.ts` 다. 반환 모양은 그대로이고 ko 항목 하나만 늘어 호출부는 고치지 않는다. 빨개지는 곳은 batch 1·2 에서 고치는 `env`·`robots-llms` 와 V3 의 네 시험이다. `english-smoke-targets` 는 `["en"]` 만 불러 수가 안 변한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 일부 충족 · static `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo`(seo 가 `env.test.ts` 실패 0·건너뜀 0, 허브 기대는 ko 47·en 46 으로 반영). V5 는 메인이 마지막에 한 번 돌림(미실행 — 동시 워커 때문에 전체 게이트 금지) | skip: 워크트리에 `.planning/graphify-out/graph.json` 없음. Grep 으로 셈 — `expectedPublicUrls`·`expectedCount` 사용처는 seo 시험 일곱 파일과 `widget-shared.ts` 재내보내기, `pageCall` 은 `sitemap.test.ts:144`·`env.test.ts`. 반환 모양은 그대로이고 ko 항목 하나만 늘었다 | 미실행 — 판별용 편집(허브 분기·허브 주소 한 줄을 지워 보기)을 시도했으나, 그 사이 `.planning/.edit-scope.txt` 가 batch 4·5 파일 목록으로 바뀌어 `pre-edit-scope-boundary-gate` 가 두 편집을 모두 막았다(파일은 그대로). 대신 base 대비 관측: 이 batch 전 base 는 TC-seo-geo-aeo-015 만 실패했고 이 batch 뒤 허브 기대가 들어가 001·005·049·055 가 허브 때문에 새로 실패했다 | 테스트: `integration_test/acceptance/seo-geo-aeo/env.test.ts` ← V3 — 케이스 4개 / 경계값 3·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(기대 주소 수 47·46, 허브 한 건, `expectedCount`, `/type` 이 허브로 풀리는 분기). 기존 「표에 없는 경로」 케이스는 `/type` 단언을 허브 케이스로 옮기며 제목에서 「조각이 모자란」 을 뺐다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · static 같은 seo 인수 실행. 세 파일(`robots-llms`·`json-ld-pages`·`json-ld-quality`)과 TC-seo-geo-aeo-012(FAQ)·018(llms) 모두 통과. 실패 4건(001·005·049·055)은 모두 한국어 허브 `/type` 하나에서만 난다 | skip: 사유는 batch 1 과 같다. 수정한 것은 시험 파일 안 단언뿐이고 export 시그니처는 그대로다 | 미실행 — batch 1 과 같은 사유(편집 경계가 바뀌어 편집이 막힘) | 테스트: `robots-llms.test.ts`·`json-ld-pages.test.ts`·`json-ld-quality.test.ts` ← V3 — 케이스 3개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음(제목은 고치지 않음)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(llms 허브 제외 개수·`/type` 링크 0개, 영어 FAQ 없는 대조 페이지, 허브 `WebPage` 1개). TC-012 대조 페이지는 한국어 유형 페이지가 FAQ 를 보이게 되므로 영어 한 번 렌더로 바꿨다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족(TC-seo-geo-aeo-015 통과)·V4 충족 · static `git diff --stat`: 영어 골든 0건, `apps` 0건, 한국어 골든은 `type-*.txt` 32개뿐(각 1줄, 32 insertions / 32 deletions). 단어 단위 diff 32건이 모두 줄 끝 `사람` → `사람32가지 유형 모두 보기` 한 가지다 | skip: 시험 산출물(골든)만 바뀌고 export 변경 없음 | 미실행 — 생성물이라 판별 편집 대상이 아니다. 골든은 재생성 전 TC-015 실패, 후 통과로 확인했다 | 테스트: 미작성 — 골든 32개는 `-u` 산출물이고 새 판정 코드가 없다(기존 `golden-body-text.test.ts` 가 견준다)<br>테스트 이름: 해당 없음(제목 변경 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건(주석 변경 없음) |
| 4 | V1 부분 충족(env 몫) · static `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 --reporter=json` 에서 env 시험 17건 통과·실패 0·건너뜀 0(`numPassedTests` 17). 상수·도우미가 컴파일되고 env 시험이 실제로 불러 쓴다. `HOME_TEST_BLOBS` 여섯 값은 `git rev-parse 521b13f5:<경로>` 로 구했고 `git diff --stat 521b13f5 -- <여섯 경로>` 출력이 비어 있다. `FUN_NOTICE_KO` 는 `apps/web/i18n/ko/ui.json:15-16` 두 줄을 `<br />` 라 공백 없이 이은 값이고 합성 렌더 본문에서 찾았다. V5 는 `gate_verify.sh --base origin/epic/type-intro-pages-32 --only integration_test/acceptance/type-intro-pages-32/env.test.ts` 가 `GATE_PARTIAL_RESULT=green` 이다(전체 게이트는 다른 워커가 동시에 돌고 있어 메인이 마지막에 한 번 돈다) | skip: 신규 파일만 추가했고 기존 export 를 바꾸지 않았다 | `FUN_NOTICE_KO` 의 두 줄 사이에 공백을 임시로 넣었다. 결과 node env 시험 실패 1건(합성 렌더 본문 고지). 되돌린 뒤 17건 통과 | 테스트: integration_test/acceptance/type-intro-pages-32/env.test.ts ← V1 — 도우미 자기 점검 케이스 5개(norm·pathOf·byKey·bodyTextOf·gitBlobSha) / 경계값 1(pathOf 뿌리는 끝 슬래시를 떼지 않음)·단위 변환 0·판정 순서 0·null 빈값 2(없는 Key 는 빈 배열·빈 파일의 블롭 해시)·화면 동작 0. 나머지 2개(norm·bodyTextOf)는 렌더 도우미의 입력 정리 확인이라 결함 종류 다섯 밖이고 env 시험 성격이다<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V1 의 env 시험 요구 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족(env 몫) · static 위와 같은 명령의 JSON 에서 `env:` 앞머리 시험 17건 모두 통과·`numFailedTests` 0·`numPendingTests` 0·`numTodoTests` 0. node 14건(모듈 대체와 상수 3·글·해시 도우미 5·페이지 렌더 5·자식 vitest 1)과 jsdom 3건(gtag 대역 1·유형 페이지 서버 렌더 1·동의 문맥 렌더와 이동 기록 1). 레이아웃 합성 렌더(`renderKoPageInLayout`)는 base 에서 실제로 돌아 본문에 고지가 있다(대안 경로로 가지 않았다). 한국어 유형 페이지 32쪽 합성 렌더도 모두 200 이다. 자식 vitest 는 jsdom `env.test.tsx` 를 종료 0 으로 돌리고 리포트에 그 파일이 든다. TC 단언은 넣지 않았다 | skip: 신규 파일만 추가했고 기존 export 를 바꾸지 않았다 | 위 batch 4 행과 같은 탐침(고지 상수에 공백 삽입)으로 합성 렌더 시험이 빨개지는 것을 확인했다. 자식 vitest 시험은 jsdom 시험이 통과해야 종료 0 이라 따로 탐침을 두지 않았다 | 테스트: integration_test/acceptance/type-intro-pages-32/env.test.ts, test/acceptance/type-intro-pages-32/env.test.tsx ← V1 — 케이스 12개(node 9·jsdom 3) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 시험 환경이 서는지만 보는 `env:` 시험이라 결함 종류 다섯 밖이다(V1 이 요구한 시험이다)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V1 의 env 시험 요구 대응(대체 선 것·렌더·합성 렌더·홈 렌더·제목 풀이·자식 실행·gtag 대역·동의 문맥 렌더 각 하나)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 부분 충족(TC-001·002)·V2 충족 · static `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 --reporter=json`. TC-001 은 머리(slug 짝·값 이름 목록·체계 이름·단정 대조 문장 위반 1 이상)가 통과하고 본문에서 `AssertionError: <첫 slug> 01.systems_section 개수: expected [] to have a length of 1 but got +0` 로 실패한다. TC-002 는 머리(slug 짝·`readExample` 자기 점검)가 통과하고 `AssertionError: <첫 slug> 01.example_section 개수: expected [] to have a length of 1 but got +0` 로 실패한다. `exampleBirthInput` 꼴 점검(D3)은 그 단언 뒤에 둬서 지금은 닿지 않는다. 단정 낱말 검사: 검사기에 단정 규칙이 없어(D1) 시험 안 `ASSERTIVE_WORDS` 와 검사기 결과 가운데 `단정` 으로 시작하는 사유를 합쳤다. A4 기준선은 한국어 유형 본문 문구(`apps/web/i18n/ko`·`packages/narrate/src` 의 유형 문구)에 세 낱말이 0건이고 `luckReport` 에만 있다. V5 는 마지막에 한 번 `gate_verify.sh` 로 돌렸고 `GATE_VERIFY_RESULT=green` | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | 거짓 통과 점검(인수 시험은 원래 red 라 revert-to-red 대신). (1) 머리 대조 문장 `반드시 큰돈이 들어와요.` 를 낱말 없는 `큰돈이 들어와요.` 로 바꿔 돌리니 TC-001 이 머리 단언 `단정 대조 문장의 위반 수: expected 0 to be greater than or equal to 1` 로 먼저 실패했다. 되돌려 본문 실패로 복귀(검사기가 늘 0 을 내도 머리가 잡는다). (2) 본문 단언은 렌더 HTML 의 `data-ux-key` 요소를 직접 세어 구현 값이 있어야 통과한다 | 테스트: integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts ← V1·V2 — 케이스 2개(TC-001·002) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2. 인수 TC 가 요구한 시험이라 결함 종류 다섯은 화면 동작 판정(조건부 렌더 게이트)에 해당<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(테스트 계획 TC 제목을 앞머리 `TC-type-intro-pages-32-00N ` 와 함께 그대로 둠)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 모킹: 모듈 대체는 렌더 환경 줄(server-only·next·db·release)이고 TC 판정 협력자가 아니다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 부분 충족(TC-003·004)·V2 충족 · static 위와 같은 실행. TC-003 은 머리(slug 짝·Key 넷·`FAQ_DOM_ATTRS` 네 값이 선택자 속성 이름과 같음)가 통과하고 `AssertionError: <첫 slug> 01.faq_section 개수: expected [] to have a length of 1 but got +0` 로 실패한다. TC-004 는 머리(slug 짝·Key 둘·`resolvedTitle` 자기 점검)가 통과하고 `AssertionError: <첫 slug> 01.system_value 칸: expected [] to have a length of 4 but got +0` 로 실패한다. 네 TC 의 첫 실패 단언이 모두 다르다. 이 batch 에서 센 A4 기준선은 batch 6 행과 같다(세 낱말 0건). V5 는 batch 6 행과 같은 게이트 한 번 | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | 거짓 통과 점검. TC-003 은 화면 FAQ 목록과 JSON-LD 의 `FAQPage` 블록을 서로 견주고 화면 FAQ 가 3 이상이어야 해서 빈 목록 둘이 같다는 이유로 통과하지 못한다. TC-004 는 `01.system_value` 4칸을 먼저 세므로 제목·설명이 기존 값이어도 체계 값 이름 포함 단언까지 닿아야 통과한다. 탐침 편집은 하지 않음 | 테스트: integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts ← V1·V2 — 케이스 2개(TC-003·004) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 부분 충족(TC-005)·V2 충족 · static 위와 같은 실행. 머리(slug 짝·Key 다섯·고정 문구 둘이 `TYPE_PAGE_UI_COPY_KO` 와 같음·`robotsAllows` 차단 대조)가 통과한다. 본문 (가) 유형 페이지 32쪽의 `01.hub_link` 단언은 통과하고(TASK-0a 가 둔 것) (나) 에서 `AssertionError: 허브 ko 상태: expected 404 to be 200` 로 실패한다. 사이트맵 1건·robots 허용 단계는 그 뒤라 지금은 닿지 않는다 | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | 거짓 통과 점검. 허브가 404 라 (가) 만 통과하는 지금 상태에서 첫 실패가 허브 200 이므로 (가) 의 `01.hub_link` 단언이 실제로 32쪽을 훑고 있다(유형 페이지 32쪽 합성 렌더 `koTypePages()` 가 먼저 돈다). `/type` 과 `/type/<slug>` 는 `pathOf` 가 글자 그대로 견주므로 부분 문자열로 통과하지 못한다 | 테스트: integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts ← V1·V2 — 케이스 1개(TC-005) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. 원문이 허브 화면·대표 주소·사이트맵·robots·유형 페이지 링크를 한 TC 로 묶어서 한 케이스로 뒀다<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 부분 충족(TC-006)·V2 충족 · static 위와 같은 실행. 머리(`HOME_TEST_FILES` 비지 않음·Key 둘·고정 문구)가 통과하고 홈 렌더 200 과 앞 에픽 카드 목록(`HOME_CARD_LIST_KEY`) 존재 단언도 통과한다. 본문 (1) 에서 `AssertionError: 03.hub_link 개수: expected [] to have a length of 1 but got +0` 로 실패한다. 자식 vitest 실행 단계에는 도달하지 않는다. V5 는 batch 6 행과 같은 게이트 한 번(`GATE_VERIFY_RESULT=green`) | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | 거짓 통과 점검. 홈 카드 목록을 머리에서 먼저 확인하므로 `03.hub_link` 의 조상 단언이 카드 목록이 없는 빈 홈에서 저절로 통과하지 못한다. 블롭 해시는 `HOME_TEST_BLOBS` 와 견주는 값이 파일 바이트에서 계산되어 상수를 되읽지 않는다(env 시험이 git 의 빈 파일 해시와 같음을 확인) | 테스트: integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts ← V1·V2 — 케이스 1개(TC-006) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. 원문 (1)~(4) 가 한 TC 라 한 케이스로 뒀다<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 부분 충족(TC-007)·V2 충족 · static `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 --reporter=json`. TC-007 은 머리(`ANALYTICS_EVENT_PARAMS.type_page_view` 가 `['type_key']`·유형 slug 짝·(가) 문맥에서 `trackEvent('type_page_view', { type_key: K })` 1건 잡힘)가 통과하고 본문 (가) ko 렌더에서 `AssertionError: (가) ko 렌더 뒤 type_page_view 수: expected [] to have a length of 1 but got +0` 로 실패한다. StrictMode·en 0건·(나) 거부·(다) 첫 방문 거부 단계는 그 뒤라 지금은 닿지 않는다. TypeError·import 오류 0. V5 는 마지막에 한 번 `gate_verify.sh` 로 돌렸고 `GATE_VERIFY_RESULT=green` | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | 거짓 통과 점검(인수 시험은 원래 red 라 revert-to-red 대신). 머리의 직접 `trackEvent` 호출 한 줄을 임시로 지우니 TC-007 이 `AssertionError: 머리: 대역이 직접 부른 type_page_view 수: expected [] to have a length of 1 but got +0` 로 머리에서 먼저 실패했다. 되돌려 본문 실패로 복귀(대역이 늘 0건을 내도 머리가 잡는다) | 테스트: test/acceptance/type-intro-pages-32/task1-events.test.tsx ← V1·V2 — 케이스 1개(TC-007) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(조건부 렌더 게이트: 동의·언어에 따라 이벤트를 보낼지)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(테스트 계획 TC 제목을 앞머리 `TC-type-intro-pages-32-007 ` 와 함께 그대로 둠)<br>케이스 판단: 시나리오 1개 = 케이스 1개. 원문이 (가) 동의·ko·StrictMode·en, (나) 거부, (다) 첫 방문 거부를 한 TC 로 묶어서 한 케이스로 뒀다. 모킹: 모듈 대체는 렌더 환경 줄(server-only·next headers·navigation)이고 TC 판정 협력자가 아니다<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 부분 충족(TC-008)·V2 충족 · static 위와 같은 실행. TC-008 은 머리(`TYPE_CTA_UX_KEY` 세 값·`TYPE_INTRO_UX_KEYS` 다섯 값·`ANALYTICS_EVENT_PARAMS.type_cta_click` 이 `['type_key','cta_position']`·버튼 글 상수와 `TYPE_PAGE_UI_COPY_KO.ctaLabel`·유형 slug 짝)가 통과하고 본문에서 `AssertionError: top 버튼 01.cta_top 개수: expected [] to have a length of 1 but got +0` 로 실패한다. (가) 눌림·(나)(나′) 막힌 문맥 단계는 그 뒤라 지금은 닿지 않는다. 일곱 TC 의 첫 실패 단언이 모두 다르다 | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | 거짓 통과 점검. 머리의 `TYPE_CTA_UX_KEY.top` 기대를 `K.ctaBottom` 으로 임시로 틀리게 하니 TC-008 이 `AssertionError: TYPE_CTA_UX_KEY top: expected '...01.cta_top' to be '...01.cta_bottom'` 로 머리에서 먼저 실패했다. 되돌려 본문 실패로 복귀. GA4 차단 문맥은 TASK-1 구현 전이라 눌림 단계에 닿지 못해 이번에는 동작을 못 봤다(TASK-1 구현 뒤 green 확인 대상) | 테스트: test/acceptance/type-intro-pages-32/task1-events.test.tsx ← V1·V2 — 케이스 1개(TC-008) / 경계값 0·단위 변환 0·판정 순서 1(type_cta_click 이 location.assign 보다 앞)·null 빈값 0·화면 동작 1(탭 뒤 이동 목적지와 GA4 가 막혀도 이동)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. 원문이 세 버튼 모양·문서 순서·(가) 이벤트와 이동·(나)(나′) 차단 문맥을 한 TC 로 묶어서 한 케이스로 뒀다. 모킹: GA4 요청 대역(fetch·sendBeacon·XHR open·Image.src 를 던지게 바꿈)과 gtag 대역, 이동 기록기 — 각각 V2 가 요구한 관측점이라 판정 분기와 무관하다<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 충족(전체 확인)·V2 충족(TC-009 는 통과라 대상 아님)·V5 충족 · static `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 --reporter=json` 전체 JSON: `numTotalTests` 26·`numPassedTests` 18(env 17 + TC-009)·`numFailedTests` 8(TC-001~008 각각 AssertionError)·`numPendingTests` 0·`numTodoTests` 0, `TypeError\|ReferenceError\|Failed to resolve\|Cannot find module` 0건. TC-009 는 `baseline: green` 대로 통과(건너뜀 0). 게이트 `gate_verify.sh --base origin/epic/type-intro-pages-32` 가 `GATE_VERIFY_RESULT=green checks=5` | skip: 신규 시험 파일만 추가했고 export 를 바꾸지 않았다 | revert-to-red. `checkout_view` 기대 매개변수 `{ product: 'luck-deep' }` 를 `match-deep` 으로 임시로 틀리게 하니 TC-009 가 `AssertionError: checkout_view 사용자 정의 매개변수: expected { product: 'luck-deep' } to deeply equal { product: 'match-deep' }` 로 빨개졌다. 되돌린 뒤 다시 통과를 확인했다 | 테스트: test/acceptance/type-intro-pages-32/task1-prior-events.test.tsx ← V1 — 케이스 1개(TC-009) / 경계값 0·단위 변환 0·판정 순서 1(purchase_button_click 이 결제창 열기보다 앞)·null 빈값 0·화면 동작 1(마운트마다 result_view·checkout_view 가 정해진 값으로 나가는지)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개. 원문이 결과 화면 `result_view`, 결제 화면 `checkout_view`, 결제 버튼 `purchase_button_click`, 유형 페이지 이벤트가 섞이지 않음을 한 TC 로 묶어서 한 케이스로 뒀다. 모킹: 모듈 대체는 앞 에픽 두 시험의 렌더 환경 줄을 그대로 옮긴 것이고 TC 판정 협력자가 아니다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1·V2 충족 유지 · 자율 리뷰 변경필요 1건을 고쳤다. TC-006 (4) 자식 vitest 가 `process.env` 를 물려받아 이 파일이 `beforeEach` 에서 심은 `ENABLED_LOCALES`·`NEXT_PUBLIC_SITE_URL` 이 넘어가던 것을, `runVitestFiles` 직전에 `vi.unstubAllEnvs()` 로 풀었다(테스트 계획 「환경은 지금 환경 그대로」). 다시 돌린 인수 JSON: 26건·통과 18·실패 8(TC-001~008 모두 AssertionError)·건너뜀 0. 자식 단계는 스텁 위에서 첫 실패 단언 뒤라 여전히 돌지 않는다 | skip: 시험 파일 한 줄만 바꿨다 | 해당 없음 — 스텁 위에서 닿지 않는 단계라 red 를 만들 수 없다. 확인필요로 남긴 것: 단정 규칙 이름(D1), TC-005~008 꼬리 단계의 첫 실행, TASK-2 뒤 허브를 처음 렌더하는 seo 시험 | 테스트: integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts ← V1 — 기존 케이스 수정, 새 케이스 0<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 전: 설치 뒤 기준선 `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 가 117건 중 TC-seo-geo-aeo-015 한 건만 실패인지 한 번 돌려 둔다. 첫 batch 에서 `python3 ~/.ai-config/scripts/verify_gate_mapping.py type-intro-pages-32 TASK-0d` 도 돌려 red 면 4절 게이트 칸을 고친다.
- 이 문서는 구현 코드를 읽지 않고 썼다. 읽은 base 코드는 `guide-copy.ts` 와 `docs/conventions.md` 7절(검사기 규칙 확인)과 시험 도구뿐이다.
- 골든 재생성 명령(TASK-1 뒤에도 같다): `corepack pnpm test test/acceptance/seo-geo-aeo/golden-body-text.test.ts -u`. 영어·체계 해설·비교 파일이 바뀌어 보이면 `-u` 를 쓰지 말고 원인을 본다.
- 스텁 위 TC 별 첫 실패 기대: 001 `01.systems_section 개수` / 002 `01.example_section 개수` / 003 `01.faq_section 개수` / 004 `01.system_value 4칸` / 005 `허브 ko 200` / 006 `03.hub_link 개수` / 007 `(가) type_page_view 건수` / 008 `01.cta_top 개수`.
- 명령에는 파이프·서브셸·리다이렉트·환경변수 접두를 쓰지 않았다. JSON 리포트는 `--outputFile=<절대 경로>` 로 워크트리 밖에 쓰고 Grep 으로 센다.
- 후속 task. TASK-1 은 `01.systems_section` 안 `01.system_item` 넷과 `01.faq_section` 의 `data-faq-*` 와 세 `01.cta_*` 의 `href` `/birth` 를 구현해야 TC-001~004·008 이 green 이다. TASK-2 는 허브를 등록표·사이트맵에 넣고 `generateMetadata` 의 `alternates.canonical` 을 내야 TC-005 와 seo 네 시험이 풀린다. llms 에는 허브를 넣지 않는다.
