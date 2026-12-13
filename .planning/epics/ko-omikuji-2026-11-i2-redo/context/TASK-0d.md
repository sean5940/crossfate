# context TASK-0d — 테스트 계획 TC 원문과 ADR-0064 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 테스트 계획과 설계 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| epics/ko-omikuji-2026-11-i2-redo/test-plan.md | d350ddf219ba8ebc2c597cddec4ca11dcf3ee126 |
| decisions/adr/0064-indexability-check-and-search-tools.md | fa938dc021045a5bbcf09ed31f6b91c5fae1a7df |
| epics/ko-omikuji-2026-11-i2-redo/analytics-spec.md | 7e0584cd893d61cde9c2a30f44f955aedb2606de |
| epics/ko-omikuji-2026-11-i2-redo/ux/keys.md | 6db75f56245a60ce076f7d12406adcaf9cd66635 |

## 2. 테스트 계획 머리·1절·4절(원문)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-ko-omikuji-2026-11-i2-redo-001 <시나리오>', ...)`.
> oracle 이 device_manual 인 TC 는 사람이 남기는 서명(SGN)이 앵커다.

> - 이 증분은 새 화면이 없고 보이는 것을 바꾸지 않는다(UXDR-0059). 그래서 화면 요소 시험이 아니라 앱이 만든 응답(사이트맵·robots.txt·각 페이지 metadata·첫 화면 렌더 HTML)을 ADR-0064 6절의 순수 판정 함수(`apps/web/server/seo/indexability.ts`)에 넣어 판정한다.
> - 자동 TC(integration)는 모두 `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/` 아래에 두고 CIC-0002 가 돌린다. 네트워크와 운영 D1 을 쓰지 않는다.
>   - 환경은 운영 값과 같게 준다: `NEXT_PUBLIC_SITE_URL=https://crossfate.app`, `SEO_GEO_AEO_INDEXING=on`, `ENABLED_LOCALES` 운영 값(ADR-0064 2.2, ADR-0009·0011 시험의 `ENV_OPS` 꼴). 운영 밖 호스트의 `X-Robots-Tag`(worker.ts)는 이 층에 들어오지 않으므로 PRD N절의 「운영 주소를 기준으로」 를 호스트 흉내 없이 지킨다.
>   - 소유 확인 값이 필요한 TC 는 시험 안 고정 값 `test-google-token`·`test-naver-token` 을 인자 env 로 넘긴다. CI 환경에 실제 값을 넣지 않는다(ADR-0064 7절).
> - 운영 주소에서 실제로 같은지는 배포 뒤 운영자가 본다(device_manual, `phase: post_deploy`). ADR-0064 7절이 「운영 주소를 요청하는 확인(AC-004 와 각 AC 의 운영 부분, AC-006)은 배포 뒤 TC 로 둔다」 고 정했다. 배포 전에 볼 수 있는 부분은 must AC 마다 자동 TC 가 따로 덮어 S5 가 사람 대기 없이 판정할 수 있다.
> - 지표 이벤트 셋(EVT-01~03)은 새로 생기지 않는다. 이 증분이 결제·생년월일 입력 같은 흐름 페이지의 metadata 를 고치므로 그 흐름의 이벤트가 그대로인지 회귀 TC 로 보고(TC-011), 운영에서 실제로 들어오는지는 배포 뒤 확인한다(TC-010).

> 4절 실행 환경
>
> - 테스트 루트: `integration_test/`(Product `pipeline.yaml` 의 `trace.test_roots` 가운데 하나). 자동 TC 는 `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/` 에 둔다.
> - 실행: CIC-0002 의 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`(vitest). 리포트는 artifact `ultra-acceptance-report` 로 오른다(ADR-0064 7절).
> - 도구 판: Node·pnpm·vitest·Next 는 Source 저장소 lockfile 의 판 그대로다. 이 증분이 판을 바꾸지 않는다.

> N절 발췌: TC-001·002·003 은 새 판정 함수(`indexability.ts`)를 쓰므로 `baseline: green` 을 달지 않았다. 인터페이스 스텁만 있는 동안 red 여야 정상이다. 지금 운영 동작이 이미 조건을 만족해도 그렇다.
> TC 는 구현 task 하나로 green 이 되게 나눴다. TC-001·002·003 은 판정 함수와 등록표 밖 페이지 metadata, TC-004 는 운영 CLI, TC-006 은 첫 화면 소유 확인 표시(이미 있는 `siteVerificationMetadata`), TC-007 은 운영 빌드 검사다. 공통 머리 단언으로 다른 task 의 값을 견주지 않는다.

## 3. 이 task 가 쓰는 TC 원문

### TC-ko-omikuji-2026-11-i2-redo-001 사이트맵에 든 모든 주소의 응답이 200 이고 noindex 가 없으며 대표 주소가 자기 주소다
verifies: AC-ko-omikuji-2026-11-i2-redo-001; oracle: integration

- 전제: 1절의 운영 환경 값. 네트워크 없음.
- 동작:
  1. `buildSitemap()` 결과를 `sitemapXmlFromEntries` 로 XML 로 만들고 `sitemapLocs` 로 `<loc>` 주소를 모두 읽는다.
  2. 주소마다 그 경로 페이지의 `metadata`·`generateMetadata` 결과를 렌더 HTML 머리(`<meta name="robots">`·`<link rel="canonical">`)로 옮긴 `ResponseView`(status 는 그 경로에 페이지가 있으면 200)를 만든다.
  3. 주소마다 `checkSitemapUrl(url, view)` 를 부른다.
- 관측 결과:
  - `sitemapLocs` 결과가 1개 이상이고 모두 `https://crossfate.app` 로 시작한다.
  - 모든 주소에서 `checkSitemapUrl` 이 빈 배열을 낸다. 문제가 있으면 실패 메시지에 `url`·`reason`(`status`·`noindex`·`canonical`)을 모두 싣는다.
  - `/omikuji` 가 `<loc>` 에 있으면 같은 판정을 받는다(ADR-0064 2.1·확인 항목 2).

### TC-ko-omikuji-2026-11-i2-redo-002 한국어 첫 화면이 링크하는 같은 사이트 경로마다 사이트맵에 있거나 noindex 인 것 가운데 정확히 하나만 참이다
verifies: AC-ko-omikuji-2026-11-i2-redo-002; oracle: integration

- 전제: 1절의 운영 환경 값. 한국어 첫 화면(`/`)을 시험 안에서 렌더한 HTML.
- 동작:
  1. 첫 화면 HTML 에 `extractSameSiteLinks(html, 'https://crossfate.app')` 를 부른다.
  2. 사이트맵 주소 집합은 TC-001 과 같은 방법으로 만든다.
  3. 경로마다 그 경로 페이지(또는 감싸는 layout)의 metadata 로 `ResponseView` 를 만들어 `hasNoindex` 를 구하고 `classifyLink(path, sitemapUrls, origin, noindex)` 를 부른다.
- 관측 결과:
  - 뽑아 낸 경로 목록이 비어 있지 않고 `/omikuji`(이어받은 Key `ux.ko_omikuji_2026_11.01.omikuji_entry` 의 링크 대상)가 들어 있다.
  - 모든 경로의 판정이 `in_sitemap` 이나 `noindex` 다. `both`·`neither` 인 경로가 있으면 실패 메시지에 경로와 판정을 싣는다.
  - 등록표 밖 경로에 단 noindex 는 `index: false, follow: true` 꼴이다(`NOINDEX_ROBOTS`, ADR-0064 2.1).

### TC-ko-omikuji-2026-11-i2-redo-003 robots.txt 가 사이트맵 줄 하나와 켜진 언어마다 세 비공개 경로 막기를 두고 사이트맵에 비공개 주소가 없으며 개인 결과 페이지가 noindex 다
verifies: AC-ko-omikuji-2026-11-i2-redo-003; oracle: integration

- 전제: 1절의 운영 환경 값.
- 동작:
  1. `buildRobots()` 결과를 `robotsTxtFromRules` 로 글로 펼치고 `parseRobotsTxt` 로 읽는다.
  2. TC-001 과 같은 방법으로 사이트맵 `<loc>` 를 읽는다.
  3. `checkRobots(view, 'https://crossfate.app/sitemap.xml', privateDisallowPaths(), locs)` 를 부른다.
  4. 개인 결과 페이지(`/result/<id>`) 하나의 `generateMetadata` 결과로 `ResponseView` 를 만들어 `hasNoindex` 를 부른다. 결과 id 는 시험 안 고정 값이다.
- 관측 결과:
  - `sitemapLines` 가 정확히 `['https://crossfate.app/sitemap.xml']` 이다.
  - `disallowForStar` 에 켜진 언어마다 `/result/`·`/match/`·`/invite/`(영어가 켜져 있으면 `/en/result/` 꼴도)가 있다.
  - `checkRobots` 가 빈 배열을 낸다(`private_in_sitemap`·`robots_disallow`·`robots_sitemap_line` 없음).
  - 개인 결과 페이지의 `hasNoindex` 가 참이다.

### TC-ko-omikuji-2026-11-i2-redo-004 운영 확인 CLI 가 두 파일을 두 user-agent 로 쿠키 없이 요청하고 403 이나 urlset 없는 사이트맵을 문제로 낸다
verifies: AC-ko-omikuji-2026-11-i2-redo-004; oracle: integration

- 전제: `runIndexCheck` 에 넘기는 가짜 fetcher. 요청마다 `url`·`userAgent` 를 기록하고 정해 둔 `ResponseView` 를 돌려준다. 네트워크 없음.
- 동작:
  1. 정상 응답 묶음: `/robots.txt`·`/sitemap.xml` 이 두 user-agent 모두 200, 사이트맵 본문이 `<urlset` 을 담는다. 나머지 주소는 TC-001 조건을 만족하는 응답이다.
  2. 거절 응답 묶음: 1 과 같되 `/sitemap.xml` 이 user-agent `curl/8.7.1` 에만 403 이다.
  3. 두 묶음으로 각각 `runIndexCheck('https://crossfate.app', fetcher, '2026-12-13')` 를 부른다.
- 관측 결과:
  - 두 실행 모두 fetcher 기록에 `/robots.txt`·`/sitemap.xml` 이 `curl/8.7.1`·`Python-urllib/3.12` 로 각각 한 번 이상 있고, 어느 요청에도 쿠키 헤더를 넘기지 않는다.
  - 정상 묶음은 `problems` 가 빈 배열이다.
  - 거절 묶음은 `url` 이 `https://crossfate.app/sitemap.xml` 이고 `reason` 이 `status` 인 문제를 하나 이상 내고, `rows` 에 그 상태 403 이 적힌다.

### TC-ko-omikuji-2026-11-i2-redo-006 소유 확인 값이 있으면 한국어 첫 화면 머리에 두 검색 도구의 확인 표시가 하나씩 비지 않은 값으로 있다
verifies: AC-ko-omikuji-2026-11-i2-redo-005; oracle: integration

- 전제: 1절의 운영 환경 값에 `GOOGLE_SITE_VERIFICATION=test-google-token`, `NAVER_SITE_VERIFICATION=test-naver-token` 을 시험 안에서 넘긴다.
- 동작: 한국어 첫 화면(`/`)을 렌더한 HTML 에 `checkHomeVerification(html)` 을 부른다. 같은 렌더를 두 값 없이 한 번 더 한다.
- 관측 결과:
  - 값이 있을 때 `checkHomeVerification` 이 빈 배열이다. `<head>` 안 `name="google-site-verification"` `<meta>` 가 정확히 1개이고 content 가 `test-google-token`, `name="naver-site-verification"` 이 정확히 1개이고 content 가 `test-naver-token` 이다.
  - 값이 없을 때는 두 `<meta>` 가 없다(ADR-0011 의 지금 동작, 빈 content 를 내지 않는다).
  - 소유 확인 `<meta>` 는 Key 없이 이름 속성으로 찾는다(keys.md N절).

### TC-ko-omikuji-2026-11-i2-redo-007 운영 빌드는 두 소유 확인 값 가운데 하나라도 비면 값 없이 실패하고 둘 다 있으면 통과한다
verifies: AC-ko-omikuji-2026-11-i2-redo-005; oracle: integration

- 전제: `assertReleaseSiteVerification` 과 `siteVerificationValues`(ADR-0064 6절). 인자 env 만 쓴다.
- 동작: 아래 env 로 `assertReleaseSiteVerification` 을 부른다.
  1. 둘 다 있음(`test-google-token`·`test-naver-token`)
  2. 구글 값 없음
  3. 네이버 값이 공백 문자열 `'   '`
  4. 둘 다 없음
- 관측 결과:
  - 1 은 던지지 않는다.
  - 2·3·4 는 `ReleaseBuildEnvError` 를 던진다. `reason` 이 `missing` 이고 `variable` 이 빠진 이름(2 는 `GOOGLE_SITE_VERIFICATION`, 3 은 `NAVER_SITE_VERIFICATION`, 4 는 둘 가운데 하나)이다.
  - 어느 오류 메시지에도 넘긴 다른 값(`test-google-token`·`test-naver-token`)이 없다.
  - `REQUIRED_BUILD_ENV` 에 두 이름이 있다.

### TC-ko-omikuji-2026-11-i2-redo-011 첫 화면 링크 대상에 noindex 를 단 뒤에도 앞 에픽의 결과 화면·구매 버튼 이벤트 인수 시험이 그대로 통과한다
verifies: AC-ko-omikuji-2026-11-i2-redo-002; oracle: integration; observes: EVT-ko-omikuji-2026-11-i2-redo-02, EVT-ko-omikuji-2026-11-i2-redo-03; baseline: green

- 전제: 이 증분의 metadata 변경(등록표 밖 첫 화면 링크 대상에 `NOINDEX_ROBOTS`)이 들어간 작업 트리.
- 동작: 앞 에픽 인수 시험 가운데 `result_view`·`purchase_button_click` 을 보는 TC(TC-epic-20261115-008·009)를 이 TC 안에서 한 번 돈다.
- 관측 결과: 두 TC 가 모두 통과하고 로딩 실패가 0건이다. `result_view` 의 매개변수 키가 `type_key`·`type_changed`, `purchase_button_click` 은 `product` 하나다(analytics-spec EVT-02·03, 앞 에픽 정의 그대로).
- `baseline: green` 까닭: 이 증분은 이벤트 코드를 고치지 않는다(analytics-spec N절). 지금 동작이 그대로인지 보는 새 TC 라 쓰자마자 green 이다.
- AC-002 에 잇는 까닭: AC-002 를 맞추려고 고치는 페이지(생년월일 입력·결제 같은 흐름 페이지)가 두 이벤트가 나는 흐름 위에 있다. 그 고침이 흐름을 깨지 않았는지 본다.

## 4. ADR-0064 6절 시그니처

원문은 `context/TASK-0a.md` 3절과 같은 blob(fa938dc021045a5bbcf09ed31f6b91c5fae1a7df)의 같은 절이다. 이 task 가 import 하는 이름만 다시 옮긴다(원문 줄 그대로).

```text
apps/web/server/seo/indexability.ts
  export const NOINDEX_ROBOTS: NonNullable<Metadata['robots']>   // { index: false, follow: true }
  export interface ResponseView { status: number; headers: Readonly<Record<string, string>>; html: string }   // 헤더 이름은 소문자
  export function hasNoindex(view: ResponseView): boolean
  export function canonicalOf(html: string): string | null
  export function sitemapLocs(xml: string): readonly string[]
  export function sitemapXmlFromEntries(entries: MetadataRoute.Sitemap): string
  export function robotsTxtFromRules(rules: MetadataRoute.Robots): string
  export interface RobotsView { sitemapLines: readonly string[]; disallowForStar: readonly string[] }
  export function parseRobotsTxt(text: string): RobotsView
  export function extractSameSiteLinks(html: string, origin: string): readonly string[]
  export type LinkIndexState = 'in_sitemap' | 'noindex' | 'both' | 'neither'
  export function classifyLink(path: string, sitemapUrls: ReadonlySet<string>, origin: string, noindex: boolean): LinkIndexState
  export interface UrlIndexProblem { url: string; reason: 'status' | 'noindex' | 'canonical' | 'private_in_sitemap' | 'link_both' | 'link_neither' | 'robots_sitemap_line' | 'robots_disallow' | 'verification' }
  export function checkSitemapUrl(url: string, view: ResponseView): readonly UrlIndexProblem[]
  export function checkRobots(view: RobotsView, sitemapUrl: string, expectedDisallow: readonly string[], locs: readonly string[]): readonly UrlIndexProblem[]
  export function checkHomeVerification(html: string): readonly UrlIndexProblem[]

apps/web/server/seo/verification.ts
  export function siteVerificationValues(env?: Readonly<Record<string, string | undefined>>): { google: string | null; naver: string | null }

apps/web/scripts/release/site-verification-check.ts
  export function assertReleaseSiteVerification(env: Readonly<Record<string, string | undefined>>): void
  export function homeHtmlHasVerification(outputDir: string): Promise<boolean | null>
  // REQUIRED_BUILD_ENV 에 'GOOGLE_SITE_VERIFICATION'·'NAVER_SITE_VERIFICATION' 을 더한다

apps/web/scripts/ops/seo-index-check.ts
  export function runIndexCheck(origin: string, fetcher: (url: string, userAgent?: string) => Promise<ResponseView>, checkedOn: string): Promise<{ rows: readonly string[]; problems: readonly UrlIndexProblem[] }>   // 시험은 가짜 fetcher 를 넘긴다
```

## 5. ADR-0064 7절 CIC-0002 와 지킬 전제(원문 발췌)

> - 명령(이 순서로 한 job 에서):
>   1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>   2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
> - 이 증분에서 덮는 것: 테스트 계획의 자동 TC(AC-001·002·003·005 의 앱 응답 부분)는 모두 `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/` 아래에 두어 2 가 돌린다. 운영 주소를 요청하는 확인(AC-004 와 각 AC 의 운영 부분, AC-006)은 네트워크를 쓰므로 이 job 에 두지 않는다. 테스트 계획이 배포 뒤 TC 로 둔다.

> - 시험은 네트워크·운영 D1 을 쓰지 않는다.
> - `GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION` 을 두 job 환경에 넣지 않는다. AC-005 시험과 운영 빌드 검사 시험은 시험 안 고정 값(`test-google-token`·`test-naver-token`)을 인자 env 로 넘긴다. CI 를 green 으로 만들려고 실제 값을 넣지 않는다.

## 6. S4a 가 본 Source 사실(2026-12-13, epic root)

- 루트 `vitest.config.ts` 는 `@` 별칭만 두고 프로젝트를 나누지 않는다. 시험 환경은 파일 머리 주석(`// @vitest-environment node|jsdom`)으로 정한다(앞 에픽 선례).
- 앞 에픽 도우미: `integration_test/acceptance/seo-geo-aeo/support/`(`page-call.ts`·`public-urls.ts`·`robots.ts`·`request-host.ts`·`constants.ts`), `integration_test/acceptance/ko-omikuji-2026-11/support/`(`dom.ts`·`constants.ts`).
- TC-011 대상: `test/acceptance/epic-20261115-i2/checkout-view.test.tsx:71` 의 `TC-epic-20261115-i2-008`(result_view·checkout_view, 매개변수 키 `type_changed`·`type_key`)과 `purchase-click.test.tsx:69` 의 `TC-epic-20261115-i2-009`(purchase_button_click, `{ product: "luck-deep" }`). 이름이 `TC-epic-20261115-008·009` 인 시험은 Source 에 없다.
- 지금 첫 화면은 `siteVerificationMetadata`(`apps/web/server/seo/verification.ts`)로 두 값이 있을 때 소유 확인 메타를 낸다. 구글은 `verification.google`, 네이버는 `verification.other['naver-site-verification']` 이다.
