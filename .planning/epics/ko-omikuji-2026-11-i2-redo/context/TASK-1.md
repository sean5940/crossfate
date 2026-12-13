# context TASK-1 — ADR-0064 결정 절, UXDR-0059, TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 설계와 테스트 계획 원문 사본이다. 정본은 Product 쪽이고 아래 해시로 낡았는지 대조한다.

## 1. 출처

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0064-indexability-check-and-search-tools.md | fa938dc021045a5bbcf09ed31f6b91c5fae1a7df |
| decisions/uxdr/0059-home-unchanged-indexing.md | 818212bded11bae503ba5d1508dc19744ab0e4dc |
| epics/ko-omikuji-2026-11-i2-redo/test-plan.md | d350ddf219ba8ebc2c597cddec4ca11dcf3ee126 |

2026-12-13 S4a 재계획 때 S3 다시 생산본의 blob 으로 바꿨다. 아래 원문 절은 옛 blob(ADR 7d6d002, UXDR 6e57151, 테스트 계획 cd24080)과 글자가 같다.

같은 blob 의 다른 절 사본:

- ADR-0064 6절 시그니처 전문: `context/TASK-0a.md` 3절.
- ADR-0064 N절 확인 항목 1~5: `context/TASK-0a.md` 4절. 답은 `impl/TASK-0a.md` 「확인 기록」.
- 자동 TC 일곱(001·002·003·004·006·007·011) 원문: `context/TASK-0d.md` 3절.

## 2. UXDR-0059 결정(원문)

> **결정**: 첫 화면의 링크·문구·배치·Tab 순서를 그대로 두고 링크 대상의 응답(robots 표시·대표 주소)과 사이트맵, 그리고 첫 화면 머리의 보이지 않는 `<meta>` 둘만 바꿔 AC-002·005 를 맞춘다.
>
> 부연: 링크 대상이 공개 페이지(ADR-0009 의 정의)이면 사이트맵에 넣고, 아니면(생년월일 입력·결제·그룹처럼 사람마다 다른 페이지) 그 페이지 응답에 noindex 를 단다. 어느 경로가 어느 쪽인지는 엔지니어가 ADR 에 정한다. 첫 화면에서 링크를 빼거나 숨기거나 대상을 바꾸는 것은 이 결정 밖이고 하려면 새 UXDR 과 사람 승인이 필요하다. 폭 1280 구성도 이번 증분에서 고치지 않는다(spec 이 보이는 변경을 범위에 두지 않았다).

## 3. ADR-0064 2절(원문)

> **결정**: 색인 조건은 응답 HTML·헤더·사이트맵·robots.txt 를 읽는 순수 판정 함수(`server/seo/indexability.ts`)로 시험하고 운영 확인 CLI 하나가 같은 함수로 운영 주소를 돈다. 첫 화면이 링크하는 등록표 밖 같은 사이트 경로에는 공통 `NOINDEX_ROBOTS` 메타데이터를 단다. 운영 빌드(`release:build`)는 두 소유 확인 값이 없으면 실패한다. 앞단 403 은 Cloudflare 설정에서 고치고 그 값과 두 검색 도구의 사이트맵 상태와 판정 기간 시작일을 ADR-0011 운영 기록에 남긴다.

### 2.1 공개 여부의 기준

> - 공개 페이지는 ADR-0009 등록표(`listPublicPages`)에 있는 것뿐이다. 이 에픽은 등록표에 항목을 더하지 않는다. PRD 5절은 제목·설명·주소 구조를 바꾸지 않는다.
> - 첫 화면(`/`)의 같은 사이트 `<a href>` 경로마다(쿼리와 `#` 뒤를 뗀 것) 아래 중 정확히 하나가 참이어야 한다.
>   - 사이트맵에 있다. 등록표의 한국어 경로다.
>   - 응답에 noindex 가 있다. 그 밖의 경로다.
> - noindex 는 그 경로 페이지(또는 그 경로를 담는 layout)의 `metadata.robots` 에 `NOINDEX_ROBOTS`(`{ index: false, follow: true }`)로 단다. `follow: true` 는 그 페이지의 링크를 로봇이 계속 따라가게 하려는 것이다.
> - 응답 헤더로 달지 않는다. 운영 밖 호스트의 `X-Robots-Tag`(worker.ts)와 섞이면 시험이 운영 호스트 흉내에 기대게 된다.
> - 지금 첫 화면이 링크하는 경로와 그 noindex 여부를 이 세션은 Source 에서 보지 못했다. 예상되는 등록표 밖 경로는 생년월일 입력(개인 운세 기능 줄의 대상), 그룹 운세, 궁합 시작, 결제(상세 풀이)다. 정확한 목록은 TASK-0a 가 `extractSameSiteLinks` 로 뽑아 N절 확인 항목 1에 적는다. 목록에 이미 noindex 인 경로가 있으면 고치지 않는다. 사이트맵에 있으면서 noindex 인 경로가 있으면 등록표 쪽이 맞는지 보고 noindex 를 뗀다. 등록표가 그 경로를 공개라 정했기 때문이다.
> - `/omikuji`(뽑기 입구 링크)는 지금 사이트맵에 있다(venture-brief A-01). 등록표 항목이면 그대로 둔다. 등록표 밖인데 사이트맵에 있으면 사이트맵을 내는 쪽이 등록표 말고 하나 더 있다는 뜻이다. TASK-0a 가 그 출처를 확인 항목 2에 적는다.
> - 첫 화면 링크·문구·배치는 바꾸지 않는다(UXDR-0059).

### 2.2 판정 함수와 시험 자리

> - `server/seo/indexability.ts` 는 순수 함수만 둔다(6절). 시험과 운영 CLI 가 같은 판정을 쓰게 하려는 것이다.
> - 자동 시험(인수 TC)은 네트워크를 쓰지 않는다. 앱이 만든 응답 그대로를 이 함수에 넣는다.
>   - 사이트맵: `buildSitemap()` 결과.
>   - robots: `buildRobots()` 결과를 `robotsTxtFromRules` 로 펼친 글.
>   - 각 페이지: `generateMetadata`·`metadata` 와 첫 화면 렌더 HTML.
> - 환경은 운영과 같은 값을 준다. `NEXT_PUBLIC_SITE_URL=https://crossfate.app`, 표지 `SEO_GEO_AEO_INDEXING=on`, `ENABLED_LOCALES` 는 운영 값이다. ADR-0009·0011 시험의 `ENV_OPS` 꼴이다. 운영 밖 호스트 `X-Robots-Tag` 는 `worker.ts` 층이라 이 시험에 들어오지 않는다. 그래서 「운영 주소를 기준으로」(PRD N절)를 호스트 흉내 없이 지킨다.
> - 운영 주소에서 실제로 같은지는 운영 CLI `seo-index-check`(6절)가 배포 뒤 돈다. 결과는 ADR-0011 `ops-log.md` 에 표 줄로 남긴다.

### 2.3 앞단 403(REQ-003)

> - 원인 가르기가 먼저다. 운영자가 curl 기본 user-agent 로 `/sitemap.xml` 을 요청한다. 응답에 `cf-mitigated: challenge` 헤더나 Cloudflare 차단 본문이 있으면 앞단이다. worker 응답(앱의 robots/sitemap 라우트)이 403 이면 앱이다.
> - 앞단이면 그 기능을 고친다. 대상은 Bot Fight Mode·Super Bot Fight Mode·WAF 사용자 정의 규칙·관리형 규칙 가운데 그 요청을 막은 것이다.
>   - 두 경로만 빼는 건너뛰기 규칙(경로가 `/sitemap.xml` 이거나 `/robots.txt`)을 쓸 수 있으면 그것을 쓴다.
>   - 요금제가 경로별 건너뛰기를 허용하지 않으면(무료 요금제의 Bot Fight Mode) 그 기능을 끈다. ADR-0011 은 공개 페이지에 대한 크롤러 차단을 이미 끄라고 정했다. 두 파일은 공개 정보라 끄는 비용이 작다.
> - 바꾼 설정의 이름·값·날짜는 `ops-log.md` 앞단 설정 표(ADR-0011 2절 배포 순서)에 적는다.
> - 앱이면 robots·sitemap 라우트는 쿠키·user-agent 를 읽지 않으므로 앱 코드를 고친다(TASK 로 연다).
> - 운영 CLI 는 두 파일을 user-agent 둘로 요청해 상태를 적는다. user-agent 는 `curl/8.7.1` 과 `Python-urllib/3.12` 다. Node 가 보내는 TLS 지문은 curl·Python 과 달라서 AC-004 자체는 테스트 계획이 실제 `curl` 과 `python3 -c urllib` 명령으로 본다. CLI 결과는 보조 기록이다.

### 2.4 소유 확인 값(REQ-004, AC-005)

> - 값은 ADR-0011 그대로 환경값이다. 두 도구가 준 공개 토큰이고 비밀이 아니다.
> - `release:build`(ADR-0043 2.9)가 빌드 직전에 `assertReleaseSiteVerification(env)` 를 부른다. 두 값 가운데 하나라도 비면 「빌드」 단계 실패(종료 1)다. ADR-0055 의 `assertReleaseMeasurementId` 와 같은 자리·같은 꼴이다. 두 이름을 `REQUIRED_BUILD_ENV` 에 더한다.
> - 메시지에는 변수 이름만 싣는다. 값이 공개 토큰이어도 로그에 값을 남기지 않는 규칙을 하나로 둔다.
> - 로컬·시험·CI 빌드(`cf:build`, `pnpm build`)에는 걸지 않는다. 그 빌드는 값 없이 표시가 빠지는 것이 정상이다(ADR-0011).
> - 빌드 뒤에 `homeHtmlHasVerification(outputDir)` 로 산출물 첫 화면 HTML 에 두 `<meta>` 가 있는지 본다. 첫 화면이 요청 때 그려져 산출물에 HTML 이 없으면 이 검사를 건너뛴다. 그때는 운영 CLI 와 AC-005 TC 가 본다.
> - S6 빌드 환경 허용 목록에 두 이름이 없으면 운영 빌드가 이 검사로 멈춘다. 표시가 빠진 채 배포되는 것보다 낫다고 보았다. 두 이름을 허용 목록과 배포 환경에 넣는 일은 운영자 몫이다(N절 운영자 확인 1).

### 2.5 검색 도구 제출과 판정 기간 시작일(AC-006)

> - 운영자가 이 에픽의 운영 배포 뒤 두 가지를 한다.
>   - 구글 Search Console 과 네이버 서치어드바이저에 `https://crossfate.app/sitemap.xml` 을 제출한다. 이미 제출돼 있으면 다시 제출한다.
>   - 상태가 성공이고 읽은 주소 수가 1 이상인지 본다.
> - 결과는 `.planning/epics/seo-geo-aeo/ops-log.md` 의 「검색 도구」 표(ADR-0011, 열 `tool | origin | verification | verified_on | sitemap_url | sitemap_status | submitted_on`)에 도구마다 한 줄 적는다. 세 열을 덧붙인다. 첫 줄 표 머리에 더하면 앞 줄은 빈칸이다.
>   - `sitemap_read_count`
>   - `checked_on`
>   - `epic`(값 `ko-omikuji-2026-11-i2-redo`)
> - 판정 기간 시작일은 두 줄의 `checked_on` 가운데 늦은 날이다. hypothesis 3절의 「두 도구에서 성공을 확인한 날」이다. 운영자는 같은 날을 이 에픽 측정 상태의 시작일로 넘긴다. 이 에픽 저장소 문서에는 따로 두지 않는다.
> - `seo-records-check`(ADR-0011)가 새 열의 꼴을 본다. `checked_on` 은 `YYYY-MM-DD`, 읽은 수는 0 이상 정수, `sitemap_status` 는 `success|error|pending` 이다. 열이 없는 옛 줄은 통과한다.

### 2.6 비공개 경로 보존(REQ-002, AC-003)

> - `buildRobots`·`privateDisallowPaths`·`isPrivatePath`(ADR-0009)를 바꾸지 않는다.
> - 개인 결과 페이지의 noindex 는 지금 그 페이지가 단 값을 그대로 쓴다. 그 값이 무엇인지는 TASK-0a 가 확인 항목 3에 적는다. 없으면 같은 `NOINDEX_ROBOTS` 를 단다.
> - 지금 동작과 맞으면 테스트 계획이 TC 에 `baseline: green` 을 달 수 있다.

## 4. ADR-0064 6절 운영 CLI·필수 게이트 시험(원문 발췌)

```text
apps/web/scripts/ops/seo-index-check.ts   // 새 운영자 CLI. AC-001~005 운영 주소 부분
  사용: pnpm --filter @crossfate/web exec tsx scripts/ops/seo-index-check.ts --origin https://crossfate.app [--checked-on YYYY-MM-DD]
  하는 일:
    1. /robots.txt 와 /sitemap.xml 을 user-agent 'curl/8.7.1'·'Python-urllib/3.12' 로 쿠키 없이 각각 요청한다(상태와 <urlset 포함 여부)
    2. sitemapLocs 의 주소마다 checkSitemapUrl
    3. parseRobotsTxt 로 checkRobots(expectedDisallow 는 운영 robots 의 locale 로 privateDisallowPaths 를 다시 만든 것)
    4. 첫 화면 extractSameSiteLinks 의 경로마다 classifyLink(noindex 는 그 경로를 요청해 hasNoindex)
    5. 첫 화면 checkHomeVerification
  내는 것: ops-log.md 「색인 조건 확인」 표 줄 꼴(check | url | status | result | checked_on). 문제가 하나라도 있으면 종료 1. 요청 실패는 status 빈칸·종료 2
  export function runIndexCheck(origin: string, fetcher: (url: string, userAgent?: string) => Promise<ResponseView>, checkedOn: string): Promise<{ rows: readonly string[]; problems: readonly UrlIndexProblem[] }>   // 시험은 가짜 fetcher 를 넘긴다

apps/web/scripts/ops/seo-records-check.ts   // ADR-0011 것을 고친다
  「검색 도구」 표의 덧붙인 열 sitemap_read_count·checked_on·epic 과 「색인 조건 확인」 표의 꼴을 본다. 열이 없는 옛 줄은 통과

// 필수 게이트 시험(비인수, CIC-0001 의 pnpm test 안). 이름이 곧 시험 이름이다
//   it: 'indexability helpers parse robots, sitemap, canonical and noindex'   // 손으로 만든 HTML·XML·robots 글로 각 함수의 참·거짓 쌍
//   it: 'release build requires site verification values'                    // assertReleaseSiteVerification 이 하나라도 비면 throw, 메시지에 값이 없음
//   it: 'seo index check reports problems with a fake fetcher'               // runIndexCheck 가 noindex 사이트맵 주소·link_both·verification 누락을 문제로 내고 종료 판정이 1
```

## 5. ADR-0064 7절 CIC-0001(원문 발췌)

> - 명령(이 순서로 한 job 에서 돌고 하나라도 실패하면 job 실패):
>   1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>   2. `corepack pnpm test --exclude '**/acceptance/**'`
>   3. `corepack pnpm typecheck`
>   4. `corepack pnpm --filter @crossfate/web lint`
>   5. `corepack pnpm build`
> - 이 증분에서 덮는 것:
>   - 6절 필수 게이트 시험 셋이 2 에서 돈다. 판정 함수가 틀리거나, 운영 빌드 소유 확인 검사가 빠지거나, 운영 CLI 판정이 틀리면 병합이 막힌다.
>   - 3 이 새 타입과 `NOINDEX_ROBOTS` 를 단 metadata 를 본다.
>   - 5 는 소유 확인 값 없이 빌드해도 통과해야 한다. 검사는 `release:build` 에만 건다.

## 6. 배포 뒤 TC 원문(PR 본문 「배포 뒤 확인」 절에 옮길 것)

### TC-ko-omikuji-2026-11-i2-redo-005 운영 주소에 curl 과 Python urllib 기본 user-agent 로 쿠키 없이 두 파일을 요청하면 네 응답이 모두 200 이고 사이트맵이 urlset 을 담는다
verifies: AC-ko-omikuji-2026-11-i2-redo-004; oracle: device_manual; web-path: /sitemap.xml,/robots.txt; phase: post_deploy

- 전제: 이 증분이 운영에 배포됐고 ADR-0064 2.3 의 앞단 설정 변경이 끝났다. 쿠키 파일을 쓰지 않는다.
- 동작:
  1. `curl -s -o /dev/null -w '%{http_code}\n' https://crossfate.app/sitemap.xml` 과 같은 명령을 `/robots.txt` 에도 돈다.
  2. `python3 -c "import urllib.request as u; r=u.urlopen('https://crossfate.app/sitemap.xml'); print(r.status, b'<urlset' in r.read())"` 와 같은 명령을 `/robots.txt` 에도 돈다(상태만 본다).
  3. `curl -s https://crossfate.app/sitemap.xml | grep -c '<urlset'` 를 돈다.
- 관측 결과: 네 상태가 모두 200 이고 사이트맵 본문에 `<urlset` 이 있다. 네 상태와 날짜를 서명에 적고, 앞단 설정을 바꿨으면 `ops-log.md` 「앞단 설정」 표 줄이 있다.

### TC-ko-omikuji-2026-11-i2-redo-008 운영 배포 뒤 운영 확인 CLI 를 돌리면 사이트맵 주소·첫 화면 링크·robots.txt·소유 확인 표시에 문제가 없고 결과 표가 운영 기록에 남는다
verifies: AC-ko-omikuji-2026-11-i2-redo-001, AC-ko-omikuji-2026-11-i2-redo-002, AC-ko-omikuji-2026-11-i2-redo-003, AC-ko-omikuji-2026-11-i2-redo-005; oracle: device_manual; web-path: /,/sitemap.xml,/robots.txt; phase: post_deploy

- 전제: 이 증분이 운영에 배포됐다. 운영 배포 환경에 `GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION` 이 들어가 있다(ADR-0064 N절 운영자 확인 1).
- 동작:
  1. `pnpm --filter @crossfate/web exec tsx scripts/ops/seo-index-check.ts --origin https://crossfate.app --checked-on <오늘>` 을 돈다.
  2. 나온 표 줄을 Source `.planning/epics/seo-geo-aeo/ops-log.md` 「색인 조건 확인」 표에 옮긴다.
  3. 브라우저로 `https://crossfate.app/result/<아무 결과 id>` 를 열어 페이지 소스에 `noindex` 가 있는지 본다.
- 관측 결과: CLI 종료 코드가 0 이고 문제 줄(`status`·`noindex`·`canonical`·`private_in_sitemap`·`link_both`·`link_neither`·`robots_sitemap_line`·`robots_disallow`·`verification`)이 0개다. 개인 결과 페이지에 `noindex` 가 있다. 서명에 종료 코드와 확인 날짜를 적는다.

(PR 본문에는 동작 1 의 명령을 이 저장소에서 도는 꼴 `node apps/web/scripts/ops/seo-index-check.ts --origin https://crossfate.app --checked-on <오늘>` 로 옮긴다. tsx 가 없다.)

### TC-ko-omikuji-2026-11-i2-redo-009 운영 배포 뒤 구글 Search Console 과 네이버 서치어드바이저의 사이트맵 상태가 성공이고 읽은 주소 수가 1 이상이며 확인 날짜가 판정 기간 시작일로 운영 기록에 있다
verifies: AC-ko-omikuji-2026-11-i2-redo-006; oracle: device_manual; web-path: /sitemap.xml; phase: post_deploy

- 전제: 이 증분이 운영에 배포됐고 운영자가 두 도구에 `https://crossfate.app/sitemap.xml` 을 제출(또는 다시 제출)했다(ADR-0064 2.5).
- 동작:
  1. Search Console 의 사이트맵 화면과 서치어드바이저의 사이트맵 제출 화면에서 `https://crossfate.app/sitemap.xml` 줄을 본다.
  2. Source `.planning/epics/seo-geo-aeo/ops-log.md` 「검색 도구」 표에 도구마다 한 줄(`sitemap_status`·`sitemap_read_count`·`checked_on`·`epic=ko-omikuji-2026-11-i2-redo`)을 적는다.
  3. `seo-records-check` 를 돈다.
- 관측 결과: 두 도구 모두 상태가 성공(`success`)이고 읽은 주소 수가 1 이상이다. 두 줄의 `checked_on` 가운데 늦은 날이 판정 기간 시작일로 측정 상태에 넘겨졌다. `seo-records-check` 가 통과한다. 서명에 두 화면의 상태·읽은 수·날짜를 적는다.

### TC-ko-omikuji-2026-11-i2-redo-010 판정 기간 시작 전에 운영 사이트에서 동의하고 결과 화면까지 가서 구매 버튼을 누르면 세 지표 이벤트가 운영 GA4 실시간 보고에 보인다
verifies: AC-ko-omikuji-2026-11-i2-redo-006; oracle: device_manual; observes: EVT-ko-omikuji-2026-11-i2-redo-01, EVT-ko-omikuji-2026-11-i2-redo-02, EVT-ko-omikuji-2026-11-i2-redo-03; web-path: /,/result; phase: post_deploy

- 전제: 이 증분이 운영에 배포됐다. 새 브라우저 세션(쿠키 없음)이다. 운영자가 운영 GA4 속성의 실시간 보고를 연다.
- 동작: `https://crossfate.app/` 를 열고 분석 쿠키에 동의한다. 생년월일을 넣어 개인 결과 화면까지 간 뒤 상세 구매 버튼을 누른다. 결제는 하지 않는다.
- 관측 결과: 실시간 보고에 `session_start`·`result_view`·`purchase_button_click` 이 각각 1건 이상 보인다. `purchase_button_click` 이 주요 이벤트로 표시돼 있다. 서명에 날짜와 세 이벤트 이름을 적는다.

## 7. S4a 가 본 Source 사실(2026-12-13, epic root)

- `apps/web/scripts/release/measurement-id-check.ts`: `ReleaseBuildEnvError` 의 `variable` 은 `"GA4_MEASUREMENT_ID"` 상수, `reason` 은 `missing|malformed|not_in_bundle`. `assertReleaseMeasurementId`·`bundleHasMeasurementId`·`runReleaseMeasurementIdCheck(argv)` 를 export 하고 `measurement-id-check-cli.ts` 가 부른다.
- `apps/web/scripts/release/build.mjs` 순서: 측정 ID env 검사 → `corepack pnpm install --frozen-lockfile --prefer-offline` → `--filter @crossfate/web cf:build` → 측정 ID 번들 검사(`.open-next/assets`). 검사는 `--experimental-strip-types` 자식 프로세스로 돈다.
- `apps/web/scripts/release/run.ts:29`: `export const REQUIRED_BUILD_ENV: readonly string[] = ["NEXT_PUBLIC_SITE_URL", "GA4_MEASUREMENT_ID"];`
- `apps/web/server/seo/verification.ts`: `SITE_VERIFICATION_ENV`, `siteVerificationMetadata(env?)`(구글은 `verification.google`, 네이버는 `verification.other['naver-site-verification']`, 둘 다 없으면 undefined).
- 지금 robots metadata: `{ index: false, follow: false }` 를 단 페이지는 group/[id](join·checkout 포함), invite/[id], match/[id](checkout 포함), result/[id](checkout 포함), 삭제 안내, 약관 판. 뽑기 결과는 `OMIKUJI_RESULT_ROBOTS`. `apps/web/app/[locale]/birth/page.tsx` 는 robots 가 없다.
- `apps/web/scripts/ops/` 의 기존 CLI(`seo-records-check.ts`·`seo-crawler-check.ts`)는 tsx 없이 `node` 로 돈다.
