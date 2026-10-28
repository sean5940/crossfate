<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
epic-key: seo-geo-aeo
task-id: TASK-0d
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 새 TC 가 함께 쓸 주소·렌더·robots 판정 도우미와 글·운영 기록·비공개 페이지 픽스처를 QA 경로 지원 모듈에 두고 환경을 확인한다

## 판정 요약

- 만드는 것: `integration_test/acceptance/seo-geo-aeo/` 와 `test/acceptance/seo-geo-aeo/` 아래에 지원 모듈 15개와 환경 확인 테스트 둘(`env.test.ts` node, `env.test.tsx` jsdom)을 새로 둔다. 상수·`pp`·`expectedPublicUrls`·`robotsAllows`, `pageCall`·렌더·not-found 판정·사이트맵/robots 직렬화·JSON-LD 모으기, 글·운영 기록·비공개 페이지·결제 대역 픽스처, 문구 픽스처 vitest 설정이다. `apps/web/**` 와 공유 설정은 건드리지 않는다. 이전 에픽(open-to-unlock)의 `page-env`·`store-holder`·`temp-store`·`stubs`·`web-modules` 는 import 해서 재사용하고 다시 만들지 않는다.
- 지금 판정할 것:
  - 정본 원문(Product `test-plan.md`)이 이 워커에 오지 않아 `context/TASK-0b.md` 1·3절(원문 사본)을 정본으로 삼았다. 사본이 옮기지 않은 값은 아래 미결 표에 올렸다.
  - `expectedPublicUrls` 는 `pp(l,'/system')`·`pp(l,'/compare')` 대신 `SYSTEM_PATHS`(4개)·`COMPARE_PATHS`(6개)를 쓴다. 두 목록 경로가 없고 slug 페이지만 있기 때문이다(TASK-0a 대응표 S4 와 task 2절). 계획 원문의 `2 × 34` 와 다르다. 언어당 기대 주소는 ko 46(홈 1 체계 4 비교 6 유형 32 약관 3)이고 en 은 43(약관 0)에 해설 글 항목이 더해진다.
  - `TYPE_SLUGS` 는 언어별 `{ ko: 32개 en: 32개 }` 다. 유형 slug 는 언어마다 다른 유형 이름에서 나온다(`type/[slug]/page.tsx:16` 의 `toSlug`). 리터럴 이름 32개씩을 `packages/narrate/src/locales/{ko,en}/types.json` 에서 한 번 옮기고 slug 는 테스트가 가진 `toSlug` 사본으로 만든다. 규칙은 같지만 코드는 별개다.
  - `LEGAL_PATHS = { ko: ['/legal/terms','/legal/privacy','/legal/refund'] en: [] }` 이고 나머지 언어는 빈 배열이다. 근거는 `lib/legal.ts` 의 live 판이 KR/ko 하나뿐이라는 점이다(대응표 L1).
  - `RECORDS_OK` 칸 이름은 `records.ts` 스텁 타입을 따른다. 원문 뜻과 이어 붙인 대응 둘이 있다. 도구 행의 `tool` 에 '서치 콘솔'과 '서치어드바이저'를 `status` 에 '확인됨'을 넣는다. 주별 값의 `phase` 에 '기준'과 '배포 뒤'를 넣는다.
  - `RECORDS_BASELINE` 은 배포 B 이전(`stage: 'baseline'`)에 쌓인 기록으로 읽는다. 검색어 조사 20행 배포 A 한 행 도구 확인 두 행(사이트맵 제출 칸은 비움) 기준 네 주 값과 평균이 들어간다. 배포 B·배포 뒤·AI 인용·이어짐·판정·영어 행은 없다.
  - 주별 `measuredOn` 과 영어 유입 `measuredOn`(원문 "그 주 다음 날")은 그 주 일요일의 다음 날 곧 다음 주 월요일로 읽는다.
  - `expectedPublicUrls` 의 기본 글 목록은 `getGuideArticles()` 를 부른다. 이것 하나만 구현을 읽는 자리이고 기대값을 계산하는 것이 아니라 입력(글 출처)을 읽는 것이다.
  - 지금 스텁 `splitPublicPath`·`publicPath`·`getSiteOrigin` 은 빈 값을 낸다. 도우미는 이들에 기대지 않고 `pp` 도 독립 값이다.
- 남은 위험:
  - 여섯 쌍 `METRIC_ROWS` 의 id 가 입력에 없다. 스텁이 빈 배열이고 사본에는 `ai_cited_queries` 하나뿐이다. 나머지 다섯 쌍은 자리 이름으로 두었으므로 TASK-8 이 `METRIC_ROWS` 를 채울 때 `RECORDS_OK` 가 검사기에서 걸리면 이 task 의 픽스처를 고쳐야 한다.
  - `checkSeoRecords` 스텁이 늘 빈 배열을 내므로 "RECORDS_OK 가 빈 배열" 확인은 지금 의미가 없다. TASK-8 뒤에야 가려진다.
  - V1·V2 의 `env:` 테스트는 래퍼가 아니라 CIC-0002 명령으로 돈다(래퍼는 `--exclude '**/acceptance/**'`). 워커 allowlist 에 없으면 오케스트레이터 몫이다.
  - V4 의 base 는 task 가 `origin/epic/seo-geo-aeo` 로 적었으나 이 브랜치는 TASK-0a 위에서 잘렸다. TASK-0a 가 epic 에 합쳐지기 전에는 0a 파일 43개가 diff 에 섞이므로 `origin/feat/seo-geo-aeo-TASK-0a...HEAD` 로 같은 단언을 한다.
  - 문구 픽스처 두 시험 글의 내용이 입력에 없다(TC-026·052 본문 미수신). 미결 표 참고.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」의 `- [ ] V1 [integration·widget]:` 꼴에서 V 를 못 읽음)를 냈다. 판정을 안 한 것이라 통과로 세지 않고 4절의 V1~V4 배정과 게이트 값(integration·widget·static)을 손으로 확인했다.
  - 본문이 task 명세 5배(약 28KB)를 넘는다(약 33KB). 영향 파일 표와 batch 포함 파일은 줄이지 않는 규칙이라 파일별 구현 메모가 늘었다.
  - 이전 에픽의 `support-ux-copy`·`support-ux-registry` TC 둘이 base 에서도 실패한다(TASK-0a 6.1). CIC-0002 전체 종료 코드는 이 task 로 바뀌지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 지표 여섯 쌍 `METRIC_ROWS` 의 id·instrument 와 `phase` 값 원문 | 사람(ADR-0011 6절) 또는 TASK-8 | 원문이 오면 `METRIC_PAIRS` 리터럴만 고친다. 그 전에는 `ai_cited_queries` 와 자리 이름 다섯 개로 둔다 |
| 이어짐 행 `resultFromBirthInput` 의 보이는 쪽 값과 `screens` 가 빈 행의 값 | 사람(테스트 계획 원문 1절) | 사본은 "셋째 주만 `볼 수 없음`" 만 적었다. 나머지 세 주는 '볼 수 있음' 이고 `screens` 는 '' 로 둔다 |
| 문구 픽스처 두 시험 글(TC-026·052)의 내용 | TASK-0b 가 TC 본문에서 정하는 값 | 깨끗한 글 `copy-fixture-clean` 과 금지어 `체계` 를 담은 글 `copy-fixture-violation` 으로 둔다(`docs/conventions.md` 7번 섹션 표). TC 본문이 다른 모양을 요구하면 TASK-0b 가 이 task 의 `copy-fixture.setup.ts` 수정을 요청한다 |
| 기준 단계 도구 행의 `sitemapStatus`·`submittedOn` 을 비울지 | 사람(계획 원문) | 비움('')으로 둔다. 배포 B 전에는 제출이 없다는 읽기다 |

## 1. 가정·전제

- A1: 쓰기 범위는 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·이 문서뿐이다(V4). `apps/web/**`·루트 `vitest.config.ts`·`package.json` 은 쓰지 않고 새 의존성도 없다.
- A2: 파일 이름에 `.test.` 가 없는 모듈이 지원 모듈이다. `.test.` 를 갖는 것은 `integration_test/acceptance/seo-geo-aeo/env.test.ts`(첫 줄 `// @vitest-environment node`)와 `test/acceptance/seo-geo-aeo/env.test.tsx`(첫 줄 `// @vitest-environment jsdom` 과 open-to-unlock `env.test.tsx` 와 같은 classic JSX pragma) 둘이다. 테스트 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
- A3: QA 는 구현을 오라클로 쓰지 않는다. 기대값 상수는 리터럴이다. 유형 이름 32+32 는 `packages/narrate/src/locales/{ko,en}/types.json` 의 `names.*.name` 을 단일 파일 Grep 으로 한 번 읽어 옮기고 출처 주석을 단다. 체계 slug 4개는 `apps/web/lib/systemGuide.ts:36` 에서 옮긴다. 비교 slug 6개는 `apps/web/i18n/ko/compares.json` 의 `slug` 줄에서 옮긴다(대응표 S4 와 같다). 약관 경로는 `apps/web/lib/legal.ts` 의 `EDITIONS` 와 `i18n/legal/KR.ko.json` 의 문서 slug 에서 옮긴다. 실제 경로 꼴은 route `app/[locale]/legal/[slug]/page.tsx` 라 `/legal/terms` 꼴이다(Read 로 확인).
- A4: `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 이전 에픽 방식대로 시험 파일 머리에 복사할 줄을 지원 모듈 머리 주석에 적는다. 대체 키는 `@/node_modules/next/headers.js`·`@/node_modules/server-only/index.js` 꼴이다(루트에는 next 가 풀리지 않는다). 루트의 `react`·`react-dom/server`·`react-dom/client`·`next/dist/...` 는 `requireFromWeb`(open-to-unlock `web-modules.ts`)로 apps/web 사본을 빌린다. 사이트맵·robots 직렬화와 not-found 판정(`isHTTPAccessFallbackError`)도 이 방식으로 불러 `serialize.ts`·`page-call.ts` 한 곳에서만 import 한다. 비공개 경로라 Next 버전을 올리면 깨질 수 있다(대응표 L5).
- A5: `TZ` 를 정하지 않는다. 날짜 계산은 `Date.UTC` 로 하고 시각은 오프셋을 붙인 ISO 문자열이다.
- A6: 지금(TASK-0a 스텁 시점) `isEnabledLocale('en')` 은 거짓이고 `publicPath` 는 빈 문자열이다. 환경 확인은 ko 렌더와 `pageCall` 의 순수 매핑까지만 하고 영어 렌더는 하지 않는다. TASK-1 이 이 동작을 바꿔도 환경 확인이 깨지지 않게 구현의 켜진 언어 판정에 기대는 단언은 넣지 않는다.
- A7: 새 화면 task 도 결함 수정 task 도 아니라 컨테이너 대안 비교와 근본 원인 표는 해당 없다.
- A8: 이전 에픽 지원 모듈은 읽기만 하고 고치지 않는다. import 는 상대 경로다(integration 쪽 `../../open-to-unlock/support/...` 와 위젯 쪽 `../../../../integration_test/...`). 교차 에픽 import 는 open-to-unlock `widget-shared.ts` 에 선례가 있다.
- A9: `fixtures/copy-fixture.config.ts` 는 루트 `vitest run` 의 기본 수집(`**/*.{test,spec}.?(c|m)[jt]s?(x)`)과 `vitest.config.*` 자동 탐색에 걸리지 않는 이름이다. TC-026·052 가 자식 프로세스에 `--config` 로 넘길 때만 쓰인다.

## 2. 영향 파일

기존 파일은 Read 로 확인했다(`page-env.ts`·`store-holder.ts`·`temp-store.ts`·`stubs.ts`·`web-modules.ts`·`fixtures.ts`·`env.test.ts`·`env.test.tsx`·`widget-shared.ts`). 새 디렉토리 `integration_test/acceptance/seo-geo-aeo/` 와 `test/acceptance/seo-geo-aeo/` 는 아직 없고 이 task 가 만든다(`ls integration_test/acceptance` 가 `open-to-unlock` 하나). 대상 모듈은 `apps/web/app/[locale]/` 아래 `page.tsx`·`layout.tsx`·`birth`·`type/[slug]`·`system/[slug]`·`compare/[slug]`·`legal/[slug]`·`[...rest]`·`guides`·`guides/[slug]`·`result/[id]`·`match/[id]`·`invite/[id]`·`deleted` 이고 `ls apps/web/app/[locale]` 로 확인했다. guides 둘은 TASK-0a 스텁이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/seo-geo-aeo/support/constants.ts` | 신규 | `PROD_ORIGIN`·`OTHER_ORIGIN`·`ENV_OPS`·`ENV_JA`·`ENV_KO`·`OFF_LOCALES`·`OFF_LOCALES_JA`·`ROBOTS_UAS` 와 리터럴 `TYPE_NAMES`·`TYPE_SLUGS`·`LEGAL_PATHS`·`SYSTEM_PATHS`·`COMPARE_PATHS`·`EN_HEADING_KEYS` | read |
| `integration_test/acceptance/seo-geo-aeo/support/public-urls.ts` | 신규 | `pp(l, rest)` 와 `expectedPublicUrls(locales, articles)` | read |
| `integration_test/acceptance/seo-geo-aeo/support/robots.ts` | 신규 | RFC 9309 `robotsAllows(text, userAgent, path)` | read |
| `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` | 신규 | `pageCall(url)` 과 경로 표 `renderUrl(url, opts)`(200/404 판정) `renderLocaleLayout(locale)` `htmlLangOf(html)` | read |
| `integration_test/acceptance/seo-geo-aeo/support/request-host.ts` | 신규 | `next/headers` 호스트 대체(`Host`·`X-Forwarded-Host`) `setRequestHost`·`nextHeadersHostModule` | read |
| `integration_test/acceptance/seo-geo-aeo/support/serialize.ts` | 신규 | `sitemapXml(entries)`·`robotsText(data)` | read |
| `integration_test/acceptance/seo-geo-aeo/support/json-ld.ts` | 신규 | `collectJsonLd(html)` 이 원문 `raw` 와 파싱 `value` 를 낸다 | read |
| `integration_test/acceptance/seo-geo-aeo/fixtures/guides.ts` | 신규 | `G_PAIR`(ko·en)·`G_KO_ONLY`·`G_EN_ONLY`·`GUIDE_FIXTURES` 와 `guideSourceModule` | read |
| `integration_test/acceptance/seo-geo-aeo/fixtures/records.ts` | 신규 | `RECORDS_OK`·`RECORDS_BASELINE`·`METRIC_PAIRS`·`firstCommitOf` 와 날짜 도우미 | read |
| `integration_test/acceptance/seo-geo-aeo/fixtures/private-pages.ts` | 신규 | 시험 대역 저장소에 `r-seo`·`m-seo`·`i-seo`·`r-paid` 시드와 `seoStoreModule` | read |
| `integration_test/acceptance/seo-geo-aeo/fixtures/payment-stub.ts` | 신규 | 구매 기록 수와 결제 요청 값 생성 횟수를 세는 결제 대역 | read |
| `integration_test/acceptance/seo-geo-aeo/fixtures/copy-fixture.config.ts` | 신규 | 자식 vitest 설정(이름이 기본 수집에 안 걸림) | read |
| `integration_test/acceptance/seo-geo-aeo/fixtures/copy-fixture.setup.ts` | 신규 | 실제 글 뒤에 두 시험 글을 더하는 `vi.mock` 과 `COPY_FIXTURE_ARTICLES` | read |
| `integration_test/acceptance/seo-geo-aeo/env.test.ts` | 신규 | node 환경 확인(`env:`). batch 마다 describe 를 더한다 | read |
| `test/acceptance/seo-geo-aeo/support/widget-shared.ts` | 신규 | 위젯 쪽 한 경로 모음(open-to-unlock `shared` 재노출과 seo 도우미) | read |
| `test/acceptance/seo-geo-aeo/env.test.tsx` | 신규 | jsdom 에서 `hydrateRoot` 가 서는지 확인 | read |

재사용(import 만 하고 수정 없음): `integration_test/acceptance/open-to-unlock/support/page-env.ts`(`navigationHooks`·`nextCacheModule`·`nextOgModule`·`renderToHtmlStream`·`absoluteModulePath`) `store-holder.ts`(`useStore`·`holderPurchaseStoreModule`) `temp-store.ts`(`createTempFileStore`) `stubs.ts`(`countingCanceller`·`purchaseStoreModule`) `web-modules.ts`(`requireFromWeb`·`React`·`ReactDOMServer`) 그리고 `apps/web/server/purchases/memory-purchase-store.ts`(`createMemoryPurchaseStore`).

**손대지 말 것**: `apps/web/**` 전부(읽기만) 루트 `vitest.config.ts`·`package.json` 이전 에픽의 `integration_test/acceptance/open-to-unlock/**`·`test/acceptance/open-to-unlock/**`(지원 모듈과 `env:` 테스트). CIC-0001 이 인수 테스트 경로를 돌리지 않는 성질.

## 3. Commit 로드맵

순서는 B1 → B2 → B3 → B4 이고 batch 끝마다 커밋 하나다. 지원 모듈과 그것을 확인하는 `env:` 테스트를 같은 batch 에 둔다. `env.test.ts` 는 B1 에서 만들고 B2~B4 에서 describe 를 더한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 상수·주소·robots 판정 도우미 | `integration_test/acceptance/seo-geo-aeo/support/constants.ts` `support/public-urls.ts` `support/robots.ts` `integration_test/acceptance/seo-geo-aeo/env.test.ts` | `corepack pnpm test integration_test/acceptance/seo-geo-aeo` 에서 상수·`pp`·`expectedPublicUrls`·`robotsAllows` describe 통과. 주소 조립과 접두 판정은 경계값·판정 순서 종류라 새 테스트 파일은 같은 batch 의 `env.test.ts` 다 |
| 2 | 페이지 호출·렌더·직렬화·JSON-LD 도우미 | `integration_test/acceptance/seo-geo-aeo/support/page-call.ts` `support/request-host.ts` `support/serialize.ts` `support/json-ld.ts` `integration_test/acceptance/seo-geo-aeo/env.test.ts` | 같은 명령. V1 (a)(b)(c)의 `pageCall` 매핑 유형 페이지 ko 렌더의 `h1` `[...rest]` 404 판정 `<urlset`. `pageCall` 표가 판정 순서(첫 조각이 `en`·`ja` 인지)를 가지므로 테스트는 같은 batch 의 `env.test.ts` |
| 3 | 글·운영 기록·비공개 페이지·결제 대역 픽스처 | `integration_test/acceptance/seo-geo-aeo/fixtures/guides.ts` `fixtures/records.ts` `fixtures/private-pages.ts` `fixtures/payment-stub.ts` `integration_test/acceptance/seo-geo-aeo/env.test.ts` | 같은 명령. V1 (d)와 V2 의 `RECORDS_OK` 월요일·여덟 주 × 40 단언과 시드 네 건 조회와 결제 대역 횟수 0 시작. 주 날짜 계산이 경계값이므로 테스트는 같은 batch |
| 4 | 문구 픽스처 설정과 jsdom 환경 확인 | `integration_test/acceptance/seo-geo-aeo/fixtures/copy-fixture.config.ts` `fixtures/copy-fixture.setup.ts` `test/acceptance/seo-geo-aeo/support/widget-shared.ts` `test/acceptance/seo-geo-aeo/env.test.tsx` `integration_test/acceptance/seo-geo-aeo/env.test.ts` | 같은 명령에 `test/acceptance/seo-geo-aeo` 를 더한다. V1 (e) `hydrateRoot` 와 문구 설정이 기본 수집에 안 걸리는지와 V3·V4 최종 확인과 래퍼 한 번 |

batch 줄 수는 각 150줄 안팎이 목표다. `page-call.ts` 가 200줄을 넘으면 경로 표를 `page-table.ts` 로 떼어 B2 포함 파일에 더한다.

### 파일별 구현 메모

B1 `constants.ts`
- `PROD_ORIGIN = 'https://crossfate.example'` `OTHER_ORIGIN = 'https://preview.crossfate-staging.example'` `ENV_OPS = { ENABLED_LOCALES: 'ko,en' }` `ENV_JA = { ENABLED_LOCALES: 'ko,en,ja' }` `ENV_KO = {}`. `OFF_LOCALES` 는 `ja zh-hant zh-hans th vi id ar` 7개이고 `OFF_LOCALES_JA` 는 거기서 `ja` 를 뺀 6개다. 구현의 `SUPPORTED_LOCALES` 에서 계산하지 않고 리터럴로 쓴다.
- `ROBOTS_UAS` 는 열 개 그대로다. `SYSTEM_PATHS` 는 `/system/saju` `/system/thai` `/system/western` `/system/numerology` 이고 `COMPARE_PATHS` 는 `saju-vs-thai` `saju-vs-western` `thai-vs-western` `saju-vs-numerology` `thai-vs-numerology` `western-vs-numerology` 여섯 개 앞에 `/compare/` 를 붙인다.
- `TYPE_NAMES: Record<'ko'|'en', readonly string[]>`(각 32)와 `toSlug(name)`(`encodeURIComponent(name.replace(/\s+/g,'-'))` 사본)과 이름에서 만든 `TYPE_SLUGS`.
- `EN_HEADING_KEYS` 는 코드에 없다(대응표 L1 의 `rg -c` 0건). 영어 페이지 제목 키 목록은 `i18n/en/ui.json` 의 `home`·`typePage`·`systemPage`·`comparePage`·`legalPage` 아래 제목 키를 단일 파일 Read 로 확인해 옮긴다. 확인한 키만 두고 모르는 페이지는 넣지 않는다.

B1 `public-urls.ts`
- `pp(l, rest)` 는 `l === 'ko'` 면 `rest === '' ? '/' : rest` 이고 아니면 `'/' + l + rest` 다.
- `expectedPublicUrls(locales = ['ko','en'], articles = getGuideArticles())` 는 언어 `l` 마다 `pp(l,'')` 와 `SYSTEM_PATHS`·`COMPARE_PATHS` 각각의 `pp(l, p)` 와 `TYPE_SLUGS[l]` 의 `pp(l,'/type/'+slug)` 와 `LEGAL_PATHS[l] ?? []` 를 담는다. `l` 이 ko·en 이면 `pp(l,'/guides')` 와 그 언어 글마다 `pp(l,'/guides/'+slug)` 를 더한다. 모두 앞에 `PROD_ORIGIN` 을 붙인다. ko·en 밖 언어는 유형 목록이 없어 유형 항목 0개로 둔다. 반환은 정렬하지 않은 배열이고 중복이 없음을 환경 확인에서 본다.

B1 `robots.ts`
- 텍스트를 `User-agent` 묶음으로 나눈다(연속한 User-agent 줄은 한 묶음). 이름이 대소문자 무시로 맞는 묶음을 쓰고 없으면 `*` 묶음을 쓴다. `Allow`·`Disallow` 에서 경로 접두가 맞는 것 가운데 가장 긴 것이 이기고 길이가 같으면 Allow 다. 빈 `Disallow:` 는 규칙이 없다. `Sitemap:` 줄은 판정에서 빼고 `robotsSitemaps(text)` 로 따로 낸다(TC-004 가 한 줄인지 본다).
- 환경 확인 케이스: 이름 묶음이 `*` 묶음보다 우선 / `Allow: /a/b` 와 `Disallow: /a` 에서 `/a/b/c` 허용 / 같은 길이 `Allow: /x`·`Disallow: /x` 에서 허용 / 규칙 없는 묶음은 전부 허용.

B2 `page-call.ts`
- `pageCall(url)` 은 `{ module, params }` 를 낸다. pathname 만 쓰므로 `PROD_ORIGIN` 이든 `OTHER_ORIGIN` 이든 상관없다. 첫 조각이 `en`·`ja` 면 그 언어고 아니면 `ko` 이며 나머지 조각을 표에 맞춘다. `[]` 는 홈 `apps/web/app/[locale]/page.tsx`. `['birth']` `['type',s]` `['system',s]` `['compare',s]` `['legal',s]` `['guides']` `['guides',s]` `['result',id]` `['match',id]` `['invite',id]` `['deleted']` 는 각 페이지. 그 밖은 `[...rest]` 페이지와 `{ locale, rest: [...조각] }` 이다. 모듈 이름은 저장소 루트 기준 경로이고 `absoluteModulePath` 로 절대 경로가 된다.
- `renderUrl(url, { searchParams })` 는 표로 모듈과 `params` 를 얻어 `await Page({ params: Promise.resolve(params) searchParams: Promise.resolve(searchParams ?? {}) })` 를 부른다. 결과 요소를 `withI18n(locale, element)` 로 감싸 `page-env.ts` 의 `renderToHtmlStream` 으로 HTML 을 만든다. 던진 오류가 `isHTTPAccessFallbackError` 이면 `{ status: 404, html: null }` 을 낸다. 그 밖의 오류는 그대로 던진다.
- 계획 원문은 `renderToStaticMarkup` 을 말한다. 페이지가 async 서버 컴포넌트를 품어 `allReady` 를 기다리는 스트림을 쓰는 것이 이전 에픽의 방식이고 같은 HTML 이 나온다. 이 차이를 6절에 적는다.
- `withI18n(locale, element)`: `page-env.ts` 의 비공개 `withI18n` 은 ko 고정이라 재사용하지 못한다. 같은 모양으로 `I18nProvider locale messages={pickClientMessages(getMessages(locale).ui)}` 를 이 파일에서 만든다. ko 밖 언어는 TASK-1 이후 TC 가 쓴다.
- `renderLocaleLayout(locale)` 는 `app/[locale]/layout.tsx` 기본 export 를 `params: Promise.resolve({ locale })` 와 빈 `children` 으로 불러 HTML 을 만든다. 꺼진 언어면 `pageContext` 가 `notFound()` 를 던져 404 로 판정한다. `htmlLangOf(html)` 은 JSDOM 으로 `html` 요소의 `lang` 을 읽는다.
- `vi.mock` 복사 줄은 머리 주석에 둔다: `@/node_modules/next/headers.js`(`nextHeadersHostModule`) `@/node_modules/server-only/index.js` 와 필요하면 `next/navigation`·`next/cache`·`next/og`·`@/lib/db`(open-to-unlock `page-env` 와 같은 줄).

B2 `request-host.ts`
- 보관 모듈 방식(`store-holder.ts` 와 같다). `setRequestHost(origin)` 이 현재 호스트를 정하고 `resetRequestHost()` 가 비운다. `nextHeadersHostModule = { headers: async () => new Headers({ host, 'x-forwarded-host': host }) cookies: <page-env 와 같은 빈 쿠키> }` 이고 `host` 는 `new URL(origin).host` 다. 정해지지 않았으면 헤더가 비어 있다.

B2 `serialize.ts`
- `requireFromWeb('next/dist/build/webpack/loaders/metadata/resolve-route-data')` 에서 `resolveSitemap`·`resolveRobots` 를 꺼내 `sitemapXml(entries)`·`robotsText(data)` 로 감싼다. 경로가 풀리지 않거나 함수가 없으면 이 파일에서 던져 환경 확인이 한 곳에서 실패한다.

B2 `json-ld.ts`
- `collectJsonLd(html): { raw: string; value: unknown }[]`. JSDOM 으로 파싱해 `script[type="application/ld+json"]` 마다 `textContent` 를 원문 그대로 `raw` 에 두고 `JSON.parse` 한 값을 `value` 에 둔다. 파싱 실패는 던진다.

B3 `guides.ts`
- 사본 1절 그대로다. `G_PAIR` 는 slug `fixture-pair` 이고 ko·en 두 판(`G_PAIR.ko`·`G_PAIR.en`)이다. 본문은 `heading` → `paragraph` → `compare`(행 둘: 사주/별자리 값은 사본 문장 그대로이고 en 판은 같은 뜻의 영어) → `paragraph` 이다. `datePublished` 는 `2026-11-02` 이고 `dateModified` 는 `2026-11-09` 다. `G_KO_ONLY`(slug `fixture-ko-only`)와 `G_EN_ONLY`(`fixture-en-only`)는 `compare` 가 없다. 네 글의 `title`·`summary`·`shortAnswer` 는 서로 다르고 `title` 이 `targetQuery` 를 담는다.
- `GUIDE_FIXTURES`(ko 쌍 · en 쌍 · ko 단독 · en 단독 순서의 4개)와 `guideSourceModule = { getGuideArticles: () => GUIDE_FIXTURES }` 를 낸다. 시험 파일이 머리에 `vi.mock("@/server/guides/guide-source", async () => (await import("./fixtures/guides")).guideSourceModule)` 를 복사한다. 타입은 `guide-types.ts` 에서 `import type` 한다. `validateGuideArticles(GUIDE_FIXTURES)` 가 빈 배열인지는 TC 가 먼저 본다(스텁은 늘 빈 배열이라 지금은 의미가 없다).

B3 `records.ts`
- `RECORDS_OK: SeoRecords`(스텁 타입을 `import type`)와 `RECORDS_BASELINE`. 칸 값은 사본 1절 그대로다.
- `METRIC_PAIRS` 는 `ai_cited_queries` 와 자리 이름 다섯(`metric-2`~`metric-6`)과 instrument 리터럴이다.
- 기준 네 주 `2026-11-09 2026-11-16 2026-11-23 2026-11-30` 과 배포 뒤 네 주 `2027-02-08 2027-02-15 2027-02-22 2027-03-01` 은 리터럴이다(구현의 `baselineWeeks`·`afterWeeks` 에서 계산하지 않는다). 환경 확인에서 모두 월요일인지 `Date.UTC` 로 본다. 원문의 2026-10-12(월요일)도 같다.
- 검색어 조사 20행(ko·en 곱하기 `q01`~`q10`. `targetQuery` 는 행마다 다른 질문 문장. `source` 비지 않음. `researchedOn` `2026-10-26`)과 배포 A·B와 도구 두 행.
- 주별 값은 `METRIC_PAIRS` 여섯 곱하기 기준 4주와 배포 뒤 4주다. 기준 `[3,4,4,4]` 배포 뒤 `[10,12,12,14]` 이고 `ai_cited_queries` 는 `[1,2,2,3]` 과 `[4,5,5,6]` 이다. 주별 `measuredOn` 은 다음 주 월요일이다. 평균 행은 phase·쌍마다 한 행(기준 `3.75` 와 `12`, AI 인용 `2` 와 `5`).
- AI 인용 여덟 주 × 20 검색어 × `chatgpt`·`perplexity` = 320행. `askedOn` 은 그 주 수요일이다. 그 주 `ai_cited_queries` 값만큼의 서로 다른 검색어가 한 엔진에서 '예'(`citedRef` 는 `PROD_ORIGIN + '/guides/q01'` 꼴)이고 나머지는 '아니오'(`citedRef` ''). 이어짐 네 행은 셋째 주만 `resultFromBirthInput` 이 `볼 수 없음` 이고 `screens` 가 `Web Analytics › Referrers` 다. 판정 여섯 쌍은 `성공` 이고 `judgedOn` 이 `2027-03-09` 다. 영어 유입은 `[0,1,2,1]` 이고 영어 판정은 `{ afterAverage: 1 judgment: '성공' judgedOn: '2027-03-09' }` 다. `englishChecks`·`edgeSettings`·`crawlerChecks` 는 사본이 값을 주지 않아 빈 배열이다.
- `firstCommitOf = () => '2026-10-27'`.
- `RECORDS_BASELINE` 은 `RECORDS_OK` 에서 검색어 20행 `deploys[0]` 도구 두 행(`sitemapStatus`·`submittedOn` 비움) 기준 네 주 값과 기준 평균 행만 가져온다.

B3 `private-pages.ts`
- `Store`(`apps/web/lib/db/types.ts`)를 구현한 메모리 대역을 만들어 `seoStoreModule = { store: () => current }` 를 `@/lib/db` 대체값으로 낸다. open-to-unlock `libDbModule` 은 어떤 id 에도 답해 시드를 구분하지 못하므로 재사용하지 않는다. 구매 조회는 `useStore` 로 넣은 `holderPurchaseStoreModule` 저장소를 거치는 방식을 그대로 둔다.
- 시드는 결과 `r-seo`·`r-paid`와 궁합 `m-seo`(`a`·`b` 가 결과 `r-seo`·`r-seo-b`)와 초대 `i-seo`(초대 페이지가 `getReading` 으로 읽는 결과 id. `invite/[id]/page.tsx` 33줄로 확인)다. 입력은 open-to-unlock `savedReading` 과 같은 `{ date: '1990-05-15' }` 꼴이다. `r-paid` 는 `createMemoryPurchaseStore([결제 확인된 luck-deep 기록])` 로 구매를 두고 `r-seo` 에는 구매가 없다. 그 밖의 id 는 null 이다. `resetSeoStore()` 로 시험마다 새로 만든다.

B3 `payment-stub.ts`
- `countingPayment()` 는 `paymentAdapter()` 를 대신하는 객체(`live: false` 와 `notice: 'devNotice'`)로 `prepare`·`confirm` 호출 횟수(`prepareCalls`)를 세고 `prepare` 는 고정 값을 낸다. `paymentAdapterModule = { paymentAdapter: () => adapter }`. 구매 기록 수는 `recordedPurchases()` 가 시드 저장소의 `recordPurchase` 호출 수와 `listPurchaseTimes()` 길이로 센다. 결제 취소 대역은 `countingCanceller`(재사용)를 그대로 다시 내보낸다.

B4 `copy-fixture.setup.ts`
- `vi.mock('@/server/guides/guide-source', async (importOriginal) => ...)` 가 실제 `getGuideArticles()` 뒤에 `COPY_FIXTURE_ARTICLES` 를 이어 붙인다. setupFiles 안의 `vi.mock` 은 모든 시험 파일에 적용된다. 두 글은 위 미결 표의 가정을 따른다.

B4 `copy-fixture.config.ts`
- `defineConfig` 로 `root` 를 apps/web 절대 경로에 두고 `resolve.alias['@']` 를 같은 경로로 두며 `test.setupFiles` 에 이 디렉토리의 setup 절대 경로를 넣고 `test.include` 에 `server/guides/__tests__/guide-copy.test.ts` 를 넣는다. 경로는 `dirname(fileURLToPath(import.meta.url))` 로 계산한다(`new URL` 상대 꼴이 jsdom 환경에서 깨진 선례가 `web-modules.ts` 머리 주석에 있다). 자식 프로세스가 `--config` 로 부른다.

B4 `widget-shared.ts`·`env.test.tsx`
- `widget-shared.ts` 는 open-to-unlock `test/acceptance/open-to-unlock/support/shared.ts` 를 재노출하고 seo 상수·`pp`·`GUIDE_FIXTURES` 를 한 경로로 낸다. 이름이 겹치면 겹치는 이름만 별칭으로 낸다.
- `env.test.tsx` 는 `ReactDOMServer.renderToString` 으로 만든 HTML 을 컨테이너에 넣고 `requireFromWeb('react-dom/client').hydrateRoot` 를 `act` 안에서 부른다. 버튼 클릭이 상태를 바꾸고 `console.error` 가 0번 불린다.

## 4. 검증 매핑

실행 수단은 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/seo-geo-aeo-TASK-0a` 한 줄이다. 래퍼는 install·`pnpm test --exclude '**/acceptance/**'`·typecheck·lint·build 를 돌려 V3 와 회귀 보존을 본다. V1·V2 의 `env:` 테스트는 인수 경로라 래퍼가 건너뛴다. 확인 수단은 CIC-0002 명령 `corepack pnpm test test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo` 다. 워커 allowlist 가 래퍼 밖 실행을 거부하면 이 명령은 오케스트레이터 몫이고 워커는 "미실행 오케스트레이터 몫" 으로 6절에 적는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `env.test.ts`(node)에서 (a) `pageCall(PROD_ORIGIN+'/')` 가 홈 모듈 경로와 `{ locale: 'ko' }` 를 내고 `pageCall(PROD_ORIGIN+'/en/type/x')` 가 유형 모듈 경로와 `{ locale: 'en', slug: 'x' }` 를 낸다. (b) 기존 유형 페이지 하나를 ko 로 렌더해 `h1` 을 찾고 `/no-such/page` 를 `[...rest]` 로 불러 404 로 판정한다. (c) `sitemapXml([{ url: 'https://a.example/' }])` 가 `<urlset` 을 담는다 | CIC-0002 명령에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `pageCall(PROD_ORIGIN + '/')` 가 홈 모듈과 `{ locale: 'ko' }` 를, `'/en/type/x'` 가 유형 모듈과 `{ locale: 'en', slug: 'x' }` 를 낸다, (b) 렌더 도우미가 기존 유형 페이지 하나를 `ko` 로 렌더해 `h1` 을 찾고 `[...rest]` 페이지를 not-found 로 판정한다, (c) `resolveSitemap([{ url: 'https://a.example/' }])` 결과가 `<urlset` 을 담는다, (d) `vi.mock` 으로 `guide-source` 를 대체하면 `getGuideArticles()` 가 픽스처 넷을 낸다, (e) jsdom 파일에서 `hydrateRoot` 가 선다. <!-- style-exempt: task V 문구 원문 --> |
| V1 | 3 | integration | (d) `vi.mock('@/server/guides/guide-source')` 를 `guideSourceModule` 로 걸고 `getGuideArticles()` 길이가 4 이며 slug·lang 조합이 ko/en 쌍 둘과 단독 둘이다 | 위 V1 문구 (d) |
| V1 | 4 | widget | (e) `env.test.tsx`(jsdom)에서 서버 HTML 을 컨테이너에 넣고 `hydrateRoot` 를 `act` 로 불러 버튼 클릭이 상태를 바꾸고 `console.error` 가 0회다 | 위 V1 문구 (e) |
| V2 | 1 | integration | `env.test.ts`에서 `robotsAllows` 의 RFC 9309 예시 케이스(이름 묶음 우선·가장 긴 접두·같은 길이 Allow)와 `pp('ko','')==='/'` 와 `pp('en','/type/x')==='/en/type/x'` 와 `expectedPublicUrls(['ko'])` 의 `/type/` 항목 32개와 전체 중복 없음과 ko 총 46 을 단언한다 | 도우미 자체 확인 `env:` 테스트가 통과한다. `robotsAllows` 가 RFC 9309 예시 표(이름 묶음 우선, 가장 긴 접두, 같은 길이 Allow)에서 기대값과 같고, `pp('ko', '')` 가 `/`·`pp('en', '/type/x')` 가 `/en/type/x` 이며, `expectedPublicUrls(['ko'])` 의 유형 항목이 32 개이고, `RECORDS_OK` 의 기준·배포 뒤 주 시작이 모두 월요일이며 AI 인용 행이 여덟 주 × 40 이다. <!-- style-exempt: task V 문구 원문 --> |
| V2 | 3 | integration | `env.test.ts`에서 `RECORDS_OK` 의 기준 4주와 배포 뒤 4주 시작일이 모두 `getUTCDay()===1` 이고 2026-10-12 도 월요일이다. 평균 행이 값 평균과 같고(기준 3.75·12 AI 2·5) AI 인용 행이 8×40 이며 '예' 검색어 수가 그 주 `ai_cited_queries` 와 같다 | 위 V2 문구 후반(`RECORDS_OK` 의 기준·배포 뒤 주 시작이 모두 월요일이며 AI 인용 행이 여덟 주 × 40) |
| V3 | 4 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 돌려 실행 파일 목록에서 `seo-geo-aeo` 경로를 세어 0 임을 본다. `copy-fixture.config.ts`·`copy-fixture.setup.ts` 이름이 기본 수집 패턴에 안 맞음을 파일 이름으로 확인한다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. |
| V4 | 4 | static | `git diff --name-only origin/feat/seo-geo-aeo-TASK-0a...HEAD`(epic 에 0a 가 합쳐진 뒤에는 task 원문의 `origin/epic/seo-geo-aeo...HEAD`)가 허용 경로 밖을 내지 않는다. 마지막 batch 뒤 한 번 실행해 6절에 적는다 | `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 `test/acceptance/seo-geo-aeo/**`·`integration_test/acceptance/seo-geo-aeo/**`·`.planning/epics/seo-geo-aeo/impl/TASK-0d.md` 밖의 경로를 담지 않는다. |

회귀: 이전 에픽 `env:` 테스트(`integration_test/acceptance/open-to-unlock/env.test.ts` 와 `test/acceptance/open-to-unlock/env.test.tsx`)가 base 와 같게 통과하는지 CIC-0002 한 번으로 본다. 지원 모듈을 import 만 하므로 영향이 없어야 한다.

## 5. 리스크·트레이드오프

- 리스크 1(루트에서 next 가 안 풀림): 루트 `node_modules` 에는 `next`·`react` 가 없다. 대응은 `requireFromWeb` 와 `@/node_modules/next/...` 대체 키를 이전 에픽 방식 그대로 쓰는 것이다. 유형 페이지 렌더가 `lib/typeArt.ts` 의 `next/headers` 를 부르므로 B2 의 ko 렌더 환경 확인이 첫 관문이다. 홈이 쓰는 `next/server` 의 `connection` 은 건드리지 않고 홈 렌더는 환경 확인 범위 밖에 둔다.
- 리스크 2(스텁 시점 의존): 스텁이 빈 값을 내는 함수(`publicPath` 등)에 도우미가 기대지 않게 해서 TASK-1~8 이 구현을 채워도 환경 확인이 깨지지 않게 한다(A6). `RECORDS_OK` 의 칸 값이 틀리면 TASK-8 PR 에서 빨갛게 되고 이 task 픽스처를 고쳐야 한다. 그래서 "검사기가 빈 배열을 낸다" 단언은 TC 몫으로 넘기고 환경 확인에는 `checkSeoRecords(RECORDS_OK ...)` 가 던지지 않는다는 호출 가능성만 둔다.
- 리스크 3(유형 이름 리터럴이 데이터와 어긋남): 이름을 한 번 옮기므로 유형 목록이 바뀌면 수동으로 따라가야 한다. 오라클 독립의 대가다. 대응은 길이 32 확인과 slug 중복 없음 확인을 환경 확인에 두는 것이다. 유형이 바뀌면 `docs/conventions.md` 5번 섹션의 32개 줄도 바뀌어 눈에 띈다.
- 리스크 4(공개 경로 구조 변동): 체계·비교가 목록 경로 없이 slug 페이지라는 상류 확인 요청(INDEX N절 1)의 답이 `/system` 목록을 만들라고 오면 `expectedPublicUrls` 와 `SYSTEM_PATHS`·`COMPARE_PATHS` 만 고친다.
- 리스크 5(문구 픽스처 자식 프로세스): `copy-fixture.config.ts` 는 이 task 에서 실행해 보지 않는다(자식 vitest 는 TC-026·052 가 부른다). 대응은 설정 모듈을 import 해 `setupFiles` 경로의 파일이 실재하는지만 확인하는 것이다. `include` 가 가리키는 `guide-copy.test.ts` 는 TASK-4 가 만들므로 존재 단언은 뺀다.
- 리스크 6(워커 권한): `corepack pnpm test` 와 `git diff` 가 allowlist 에 없을 수 있다. 대응은 4절 앞 문단이다. `node -e` 같은 임의 실행은 쓰지 않고 유형 이름은 Grep 으로 옮긴다.
- 공용 심볼 fan-in: 이 task 는 export 되는 운영 코드를 고치지 않는다. `apps/web` 심볼을 `import type` 이나 읽기 전용 import 로만 쓴다. graphify skip 사유: worktree 라 MCP 를 hook 이 막았고 신규 시험 파일뿐이라 caller 개념이 없다.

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
| 1 | V2 (batch 1 몫: robotsAllows RFC 9309 케이스·pp·유형 32개·중복 없음) 충족 · integration integration_test/acceptance/seo-geo-aeo/env.test.ts 14건 통과(CIC-0002 명령 그대로). V2 의 RECORDS_OK 월요일·8×40 단언은 batch 3 몫이라 미실행 | skip: worktree 라 MCP 를 hook 이 막았고 신규 시험 파일뿐이라 export 심볼 변경·caller 없음 | 미실행: 판별 대상이 신규 지원 모듈과 그 확인 테스트뿐이라 되돌릴 기존 로직이 없다 | 테스트: integration_test/acceptance/seo-geo-aeo/env.test.ts ← V2 — 케이스 14개 / 경계값 2·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0 (나머지 7개는 상수 개수·주소 조립 확인)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 (a)(b)(c) 충족 · integration integration_test/acceptance/seo-geo-aeo/env.test.ts 30건 통과(CIC-0002 명령 그대로, test/acceptance/seo-geo-aeo 는 아직 없음). (a) pageCall 홈·en 유형 매핑, (b) 유형 페이지 ko 렌더 h1 과 [...rest] 404 판정, (c) sitemapXml 이 `<urlset` 을 담음. 추가 보강: robotsAllows 에 `*`·`$` 패턴(RFC 9309 2.2.3)과 옥텟 길이 비교. 계획과 다른 점: renderToStaticMarkup 대신 스트림 렌더(이전 에픽 방식). 퍼센트 인코딩 정규화는 하지 않고 robots.ts 주석에 적음 | skip: worktree 라 MCP 를 hook 이 막았고 신규 시험 파일뿐이라 export 심볼 변경·caller 없음. robots.ts 의 robotsAllows 시그니처는 그대로 | 미실행: 신규 지원 모듈과 그 확인 테스트뿐이라 되돌릴 기존 로직이 없다. robotsAllows 패턴 처리는 `$` 와 `*` 케이스가 실제로 접두 비교만 하던 batch 1 판정과 다른 결과를 내므로 새 케이스가 그 변경을 문다 | 테스트: integration_test/acceptance/seo-geo-aeo/env.test.ts ← V1 — 케이스 16개 추가(누적 30개) / 경계값 2·단위 변환 0·판정 순서 3·null 빈값 0·화면 동작 2 (나머지 9개는 표 매핑·직렬화·도우미 동작 확인)<br>테스트 이름: 제목 16개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 (d) 충족 · integration integration_test/acceptance/seo-geo-aeo/env.test.ts (vi.mock 으로 guide-source 를 대체하면 getGuideArticles 가 ko 쌍·en 쌍·ko 단독·en 단독 넷). V2 RECORDS_OK 부분 충족 · 같은 파일 (기준·배포 뒤 8주와 2026-10-12 월요일, AI 인용 8×40=320, 평균 3.75·12·2·5, 예 검색어 수=ai_cited_queries). 합계 45건 통과(CIC-0002 명령 그대로, 이번 batch 15건 추가). 스텁 검사기(validateGuideArticles·checkSeoRecords)에 기대지 않고 픽스처 모양을 직접 단언. 계획과 다른 점: 비공개 페이지 대역은 seoStoreModule.store() 를 직접 불러 확인(@/lib/db 대체는 TC 가 건다), 결제 대역 확인용 storedPurchases 는 holder 저장소의 listPurchaseTimes 길이 | skip: 신규 시험 지원 모듈과 그 확인 테스트뿐이라 export 심볼 변경·caller 없음(worktree 라 graphify MCP 도 막힘) | 미실행: 신규 픽스처와 확인 테스트뿐이라 되돌릴 기존 로직이 없다. 첫 실행에서 en 글 title 이 targetQuery 를 대소문자까지 담지 않아 빨개진 것을 픽스처를 고쳐 초록으로 만들었다 | 테스트: integration_test/acceptance/seo-geo-aeo/env.test.ts ← V1(d)·V2 — 케이스 15개 추가(누적 45개) / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 10개는 픽스처 모양·시드 조회·대역 횟수 확인)<br>테스트 이름: 제목 15개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 (e) 충족 · widget test/acceptance/seo-geo-aeo/env.test.tsx (서버 HTML 을 컨테이너에 넣고 hydrateRoot 를 act 로 부르면 console.error 0회, 버튼 클릭이 상태를 1로 바꾸고 서버가 만든 버튼 노드를 그대로 쓴다). V3 충족 · static `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 종료 코드 0, 103파일 1252건 통과, 실행 파일 목록의 seo-geo-aeo 경로 0개(grep 에 걸린 2줄은 작업트리 경로가 든 머리 줄). V4 충족 · static `git diff --name-only origin/feat/seo-geo-aeo-TASK-0a...HEAD` 가 integration_test/acceptance/seo-geo-aeo/** 와 이 문서뿐(이번 batch 파일은 커밋 뒤 test/acceptance/seo-geo-aeo/** 가 더해짐). env 전체 `corepack pnpm exec vitest run integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 54건 통과(node 51, jsdom 3). 계획과 다른 점: 시험 글과 붙이는 함수를 `fixtures/copy-fixture.articles.ts` 로 떼었다(setup 파일을 env 테스트가 import 하면 vi.mock 이 그 파일의 모킹을 건드려서). 자식 vitest 프로세스는 실행하지 않고 설정 값·setup 파일 실재만 확인(guide-copy.test.ts 는 TASK-4 몫). hydrateRoot 불일치는 onRecoverableError 로 받는다 | skip: 신규 시험 지원 모듈과 확인 테스트뿐이라 export 심볼 변경·caller 없음(worktree 라 graphify MCP 도 막힘) | 미실행: 신규 설정·픽스처와 확인 테스트뿐이라 되돌릴 기존 로직이 없다. 첫 실행에서 불일치 케이스가 onRecoverableError 없이 미처리 오류로 빨개진 것을 콜백으로 받아 초록으로 만들었다 | 테스트: test/acceptance/seo-geo-aeo/env.test.tsx ← V1(e) — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2 (나머지 1개는 widget-shared 재노출 확인), integration_test/acceptance/seo-geo-aeo/env.test.ts ← 문구 픽스처 설정 — 케이스 6개 추가(누적 51개) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (나머지 5개는 설정 값·파일 이름 확인)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

### 6.1 리뷰 반영 (2026-10-28)

- `support/serialize.ts` 가 `resolveSitemap`·`resolveRobots` 를 정본 이름 그대로도 내보낸다. env 테스트 "env: 사이트맵 항목 하나를 직렬화하면 urlset 과 그 주소가 나온다" 가 V1 (c) 를 `resolveSitemap` 으로 부르고 `sitemapXml` 과 같은 값인지 함께 본다.
- `fixtures/payment-stub.ts` 머리 주석의 `vi.mock("@/lib/purchase", …)` 복사 줄을 `importOriginal` 을 펼친 뒤 `paymentAdapter` 만 덮는 꼴로 고쳤다. 결과·궁합 페이지가 같은 모듈의 `findUnlockedPurchase` 도 읽기 때문이다.
- 반영 뒤 env 전체 54건 통과(node 51, jsdom 3), 래퍼 green.
- 남긴 것: 렌더가 `renderToStaticMarkup` 대신 스트림 렌더라 Suspense 마커(`<!--$-->`)가 HTML 에 남을 수 있다. 골든 TC(010·015)를 쓰는 TASK-0b 가 정규화 여부를 정한다. 문구 픽스처 설정의 자식 프로세스 실행은 `guide-copy.test.ts`(TASK-4)가 생긴 뒤 처음 확인된다.

## N. Notes

- 정본 출처: 계획 원문(Product `test-plan.md`)은 받지 못했고 `context/TASK-0b.md` 1·3절을 정본으로 삼았다. 사본에 없는 값(지표 여섯 쌍 id 와 이어짐 나머지 값과 영어 제목 키)은 위 미결 표와 B1·B3 메모에 가정으로 적었다.
- TASK-0a 대응표에서 옮긴 것: 체계·비교 slug(S4) 약관 경로(L1) 비공개 페이지 대역 저장소와 결제 대역(L3) 꺼진 언어 404와 `<html lang>` 자리(L4 `app/[locale]/layout.tsx`) 직렬화 함수 경로와 not-found 판정(L5 S7) `splitPublicPath('/')` 의 `rest` 는 `''`(L6).
- 조회: qmd 대신 위 파일들을 직접 Read 하고 단일 파일 Grep 했다. graphify 는 worktree 라 건너뛰었다.
