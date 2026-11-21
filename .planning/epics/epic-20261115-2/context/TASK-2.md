# TASK-2 설계 사본: 서버 착지·연기 테스트 표지·보고 스크립트·배포(ADR-0034 2.2~2.6, TC-008~014)

워커는 Product 저장소를 읽지 못한다. 정본은 아래 원본이다.

| 원본(Product 경로) | git_blob |
|---|---|
| decisions/adr/0034-landing-source-measurement.md | 45f761b1b2d6e5b35df21836235b49302f4de884 |
| epics/epic-20261115-2/test-plan.md | e3e03535bdcc0ec459f812a332d6d34f340a75ae |
| epics/epic-20261115-2/analytics-spec.md | 132406824086256db5d81cd6f0ee8f4a149246c4 |

시그니처 원문은 `context/TASK-0a.md` 2절, S4a 가 본 `worker.ts`·`hostPolicy.ts`·`smoke.mjs` 의 지금 꼴은 같은 파일 4절이다.

## 1. ADR-0034 2.2 착지 판정과 칸 값(원문)

판정과 분류는 Worker 타입에 기대지 않는 순수 모듈 `apps/web/lib/traffic/landing-classify.ts` 이고 `apps/web/server/landing/` 이 Worker 쪽을 맡는다.

- 착지로 쓰는 요청(`landingDecision`, 아래가 모두 참). 하나라도 거짓이면 쓰지 않고 그 까닭(`LandingSkipReason`)만 돌려준다.
  1. 요청 방법이 `GET`(HEAD 제외)이다.
  2. 응답 상태가 200~299 다.
  3. 응답 `content-type` 이 `text/html` 로 시작한다. 요청에 `rsc` 헤더나 `next-router-prefetch` 헤더가 없고 쿼리에 `_rsc` 가 없다. 경로가 `/_next/`·`/api/` 로 시작하지 않는다. 정적 파일·이미지·API·RSC·서버 액션(POST) 요청이 여기서 빠진다.
  4. Referer 가 없거나 Referer 호스트가 `crossfate.app` 도 `*.crossfate.app` 도 아니다(`isInternalHost`). Referer 를 URL 로 읽지 못하면 없는 것으로 본다.
  5. 요청 호스트가 운영 호스트다(`isLandingHost`, 기본은 `worker.ts` 가 noindex 를 가르는 `lib/hostPolicy.ts` 의 운영 호스트 판정). 미리보기·`workers.dev`·로컬 요청은 같은 바인딩이 있어도 쓰지 않는다.
  6. 확인 봇이 아니다(`isVerifiedBot`): `request.cf.botManagement.verifiedBot === true`, `request.cf.verifiedBotCategory` 가 빈 문자열이 아님, User-Agent 가 `LANDING_CRAWLER_UA_PATTERN`(Googlebot·Yeti·bingbot·Daumoa·DuckDuckBot·Applebot·Baiduspider·YandexBot·facebookexternalhit·Twitterbot·Slackbot·Discordbot·kakaotalk-scrap·GPTBot·OAI-SearchBot·ClaudeBot·PerplexityBot·HeadlessChrome·`bot`·`crawl`·`spider`) 에 맞음 가운데 하나면 봇이다. 앞 둘은 요금제에 따라 비어 있을 수 있어(N절 TASK-0a) 셋째가 늘 돈다. User-Agent 는 판정에만 쓰고 어디에도 적지 않는다(A-epic-20261115-2-07).
  7. 연기 테스트 표지가 없다: 요청 헤더 `x-crossfate-smoke` 나 ADR-0031 의 `x-crossfate-smoke-run` 이 있으면 값과 상관없이 쓰지 않는다(`LANDING_SKIP_HEADERS`). 토큰을 검증하지 않는다(PRD N절: 아무나 달아도 자기 요청이 세지지 않을 뿐이다).
  - AC-epic-20261115-2-002 (마)의 「S3 가 정한 확인 봇 표시」 는 위 6의 셋이다. 시험은 요금제와 상관없는 User-Agent `Googlebot/2.1` 로 볼 수 있다.
  - 분석 쿠키 동의 쿠키는 읽지 않는다(동의와 상관없이 센다).
- 칸 값(`landingPointFor`). 일곱 칸 순서가 데이터 포인트 `blobs` 순서다(`LANDING_BLOB_FIELDS`: `src_class`·`utm_source`·`utm_medium`·`utm_campaign`·`path_group`·`locale`·`ref_host` = blob1~blob7).
  - utm 셋(`sanitizeUtm`): 요청 URL 쿼리의 첫 값을 소문자로 바꾸고 `[a-z0-9._-]` 밖 글자를 지운 뒤 앞 64자(`UTM_MAX_LENGTH`). 없으면 빈 문자열.
  - `ref_host`(`refHostOf`): Referer 의 호스트 이름(소문자, 포트 없음)만. 없으면 빈 문자열.
  - `src_class`(`classifySource`, 위에서부터 처음 맞는 값). 다듬은 utm 과 `ref_host` 로 정한다.
    1. `utm_medium` 이 `share` → `share`
    2. `utm_medium` 이 `post` → `post`
    3. `ref_host` 가 `^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$` → `search_google`(그래서 `gemini.google.com` 은 아니다)
    4. `ref_host` 가 `NAVER_SEARCH_HOSTS`(`search.naver.com`·`m.search.naver.com`) → `search_naver`(`blog.naver.com`·`cafe.naver.com` 은 아니다)
    5. `ref_host` 가 `SEARCH_OTHER_HOSTS`(`bing.com`·`www.bing.com`·`search.daum.net`·`m.search.daum.net`·`duckduckgo.com`·`search.yahoo.com`·`search.yahoo.co.jp`·`yandex.com`·`yandex.ru`·`www.baidu.com`·`m.baidu.com`·`www.ecosia.org`·`search.brave.com`·`search.zum.com`·`m.search.zum.com`) → `search_other`
    6. `ref_host` 나 `utm_source` 가 `AI_HOSTS`(`chatgpt.com`·`chat.openai.com`·`gemini.google.com`·`bard.google.com`·`perplexity.ai`·`www.perplexity.ai`·`copilot.microsoft.com`·`claude.ai`·`chat.deepseek.com`·`grok.com`·`wrtn.ai`) → `ai`
    7. `ref_host` 가 비지 않음 → `referral`
    8. 그 밖 → `unknown`
  - `path_group`·`locale`(`pathGroupOf`): 요청 URL(공개 경로, `worker.ts` 가 rewrite 하기 전 원래 경로)의 첫 마디가 지원 언어 코드(`packages/narrate` 의 지원 언어 목록, ADR-0021)면 그 코드가 `locale` 이고 그 마디를 뗀다. 아니면 `locale` 은 `ko` 다(`/ko/…` 로 들어오면 `ko` 로 떼어 본다). 남은 첫 마디로 `''`→`home`, `birth`, `result`, `match`, `invite`, `group`, `type`, `system`·`compare`→`system`, `guides`, `legal`, 그 밖→`other` 다. 경로 속 아이디는 어느 칸에도 들지 않는다.
- 데이터 포인트(`toDataPoint`): `blobs` 는 위 일곱 값, `indexes` 는 `[src_class]`(샘플링 키), `doubles` 는 빈 배열이다. IP·쿠키·User-Agent·경로 아이디·생년월일을 담을 자리가 없다(AC-epic-20261115-2-003). 시각은 Analytics Engine 이 적는 `timestamp` 다.

## 2. ADR-0034 2.3 Worker 에서 쓰기(원문)

- `worker.ts` 의 `fetch` 가 지금 부르는 OpenNext 처리기를 `withLanding(inner)` 로 감싼다. 감싼 처리기는 `inner` 의 응답을 그대로(같은 객체) 돌려주고, 돌려주기 전에 `recordLanding(request, response, deps)` 를 한 번 부른다. 지금 `worker.ts` 가 응답에 noindex 헤더를 붙이는 단계보다 뒤든 앞이든 응답 객체를 바꾸지 않는다.
- `recordLanding` 은 동기이고 절대 던지지 않는다. 판정·분류·`writeDataPoint` 를 한 `try` 안에서 하고 예외는 `landing_write_failed` 한 줄(요청 값 없이)을 로그에 남기고 삼킨다. `writeDataPoint` 는 결과를 기다리지 않는 호출이라 `ctx.waitUntil` 이 필요 없고 응답 시간에 기다림이 붙지 않는다.
- 바인딩과 모드: `apps/web/wrangler.jsonc` 에 `"analytics_engine_datasets": [{ "binding": "LANDING", "dataset": "crossfate_landing" }]` 를 더한다. 데이터셋은 첫 쓰기에 생기고 이관이 없다. Worker 환경 값 `LANDING_MODE`(시크릿 아님)는 `prod`(기본, 비었을 때도)·`capture`·`off` 다.
  - `prod`: 위 판정대로 바인딩에 쓴다. 바인딩이 없으면 아무것도 하지 않는다.
  - `capture`: 호스트 판정(2.2 의 5)을 건너뛰고 바인딩 대신 로그에 `landing_point <JSON>` 한 줄(일곱 칸만)을 낸다. 로컬 Worker 미리보기(`cf:preview`, `--var LANDING_MODE:capture`)에서 연기 테스트를 돌려 착지 0건을 볼 때 쓴다(AC-epic-20261115-2-008 의 확인 길, 테스트 계획이 정한다).
  - `off`: 쓰지 않는다. 조기 중단 (가)에서 집계를 끄는 길이다(2.6). 모르는 값도 `off` 로 보고 첫 요청에 `landing_mode_invalid` 한 줄을 남긴다.
- 시험은 `withLanding(stubInner, deps)` 에 가로채는 데이터셋(`capturingLandingDataset`)이나 던지는 데이터셋(`throwingLandingDataset`)과 `isLandingHost` 를 넣어 부른다. `worker.ts` 자체는 빌드된 `.open-next` 를 import 해 시험에서 부르지 않는다.

## 3. ADR-0034 2.4 연기 테스트 표지(원문)

- `scripts/smoke-lib.mjs` 에 `LANDING_SKIP_HEADER = 'x-crossfate-smoke'`, `landingSkipHeaders()`(= `{ 'x-crossfate-smoke': '1' }`), `smokeContextOptions(extra)`(= `{ extraHTTPHeaders: { ...landingSkipHeaders(), ...extra } }`), `newSmokeContext(browser, extra)` 를 더한다.
- `scripts/smoke.mjs` 는 브라우저 문맥을 모두 `newSmokeContext` 로 만들고 페이지는 그 문맥의 `newPage()` 로 연다. `browser.newPage()` 와 다른 `browser.newContext(...)` 호출을 남기지 않는다(「다른 브라우저」 단계의 쿠키 없는 문맥 포함). Node `fetch` 를 쓰는 영어판 모드는 `fetchGlobal` 이 `landingSkipHeaders()` 를 더한다. 토큰이 없는 로컬 실행에도 늘 싣는다.
- ADR-0031 과 함께 설 때: 그 ADR 의 `smokeBrowserContextOptions(token, runId)` 는 `smokeContextOptions(smokeMarkerHeaders(token, runId))` 와 같은 값을 내게 하고 `smoke.mjs` 는 둘 가운데 하나의 길로만 문맥을 만든다. 둘 중 나중에 머지되는 task 가 맞춘다. 서버 판정은 두 헤더 어느 것이든 보므로(2.2 의 7) 어느 쪽이 먼저 들어와도 운영 연기 테스트는 착지로 세지 않는다.
- playwright `extraHTTPHeaders` 는 그 문맥의 모든 요청(외부 요청 포함)에 붙는다. ADR-0031 이 같은 길을 골랐고 연기 테스트는 동의를 누르지 않아 GA4 요청이 없다고 본다. 외부 요청이 사용자 정의 헤더 때문에 사전 요청(CORS)에 막혀 연기 테스트 단계가 실패하면 TASK-0a 가 그 문맥에 `context.route('<대상 origin>/**', …)` 로 대상 origin 요청에만 헤더를 더하는 꼴로 바꾸고 N절에 적는다.

S4a 주: ADR-0031 은 이미 main 에 있다(PR #573). 이 task 가 「나중에 머지되는 task」 다. 지금 `newMarkedContext` 는 `context.route` 로 다른 origin 요청에서 표지 헤더 둘을 뺀다. `x-crossfate-smoke` 도 같이 빼는 쪽이 위 마지막 불릿과 맞는다.

## 4. ADR-0034 2.5 보고 스크립트(원문)

- `apps/web/scripts/ops/traffic-report.ts --from <YYYY-MM-DD> --to <YYYY-MM-DD> [--post <게시처>=<ISO 8601 + 오프셋>]...`. 날짜는 한국 날짜이고 기간은 `[from 00:00 KST, to 다음 날 00:00 KST)` 다. `--post` 는 게시처마다 한 번 준다(같은 게시처 두 번이면 인자 오류). 게시처 값은 `disquiet`·`geeknews`·`x` 가운데 하나다(`PUBLISHER_HOSTS` 키). 실행 길은 기존 운영 스크립트와 같다(ADR-0003, N절 TASK-0a).
- 자격: 환경 변수 `CLOUDFLARE_ACCOUNT_ID`·`CLOUDFLARE_API_TOKEN`(등록부 Cloudflare 줄의 같은 계정·같은 토큰. 값은 `deploy.json`·Keychain 에서 운영자가 터미널에 꺼내 둔다). 토큰에 「Account Analytics: Read」 권한이 없으면 첫 조회가 403 이다. 새 토큰을 받지 않고 같은 토큰에 그 권한을 더한다. 두 값이 비면 API 를 부르지 않고 `traffic_report_credentials_missing` 줄을 내고 종료 코드 2 다(AC-epic-20261115-2-006). 시험은 `TRAFFIC_REPORT_SQL_URL` 로 SQL 주소를 시험 서버로 바꾼다(기본 `https://api.cloudflare.com/client/v4/accounts/<계정>/analytics_engine/sql`).
- 조회(`landingQuery`): `POST` 본문이 SQL 하나, `Authorization: Bearer <토큰>`. `SELECT toUnixTimestamp(timestamp) AS ts, blob1 AS src_class, blob2 AS utm_source, blob3 AS utm_medium, blob4 AS utm_campaign, blob7 AS ref_host, _sample_interval AS sample_interval FROM crossfate_landing WHERE timestamp >= toDateTime(<시작 초>) AND timestamp < toDateTime(<끝 초>) ORDER BY ts LIMIT 10000 FORMAT JSON`. 넣는 값은 숫자 둘뿐이다. 조회 범위는 기간과 모든 게시 창(게시 시각부터 7일)을 덮는 가장 이른 시각~가장 늦은 시각이다. 응답 `data` 줄이 10000 개면 잘렸을 수 있어 종료 1 이다(기간을 나눠 다시 돈다). 숫자 칸은 숫자나 숫자 문자열을 받는다(`parseLandingRows`).
- 셈(`buildTrafficReport`, 순수). 줄마다 `sample_interval` 을 가중치로 더한다(빠지거나 1 미만이면 1).
  - 주 행: 기간 시작일부터 7일씩 끊는다(마지막 주는 짧을 수 있다). 주마다 `src_class` 여덟 값의 수, 전체, 출처 확인(전체 − `unknown`), `unknown` 비율(%, 소수 한 자리 반올림, 전체 0 이면 null). 같은 꼴의 기간 합계 행.
  - 출처 나눔: 기간 안 `share`·`post` 줄을 `utm_source`·`utm_campaign` 쌍별 수로 낸다(수 내림차순, 같으면 이름순).
  - 게시처 줄: `--post` 로 준 게시처마다 `[게시 시각, 게시 시각 + 7일)` 안의 `src_class`=`post` 이고 `utm_source`=그 게시처인 수와 `src_class`=`referral` 이고 `ref_host` 가 그 게시처 호스트(`PUBLISHER_HOSTS`: disquiet → `disquiet.io`·`www.disquiet.io`, geeknews → `news.hada.io`, x → `x.com`·`twitter.com`·`t.co`)인 수. 기간과 상관없이 그 창으로만 센다. 주지 않은 게시처 줄은 내지 않는다(AC-epic-20261115-2-007).
- 출력(`formatTrafficReport`): 사람이 읽는 줄(주 행 표, 기간 합계, 출처 나눔, 게시처 줄) 뒤에 마지막 줄로 JSON 한 줄 `{"record":"traffic_report","from":…,"to":…,"ranAt":…,"weeks":[…],"total":{…},"breakdown":[…],"posts":[…]}`. 시각은 `formatKst` 다(ADR-0003 꼴). 종료 코드 0 성공, 1 조회·해석 실패(HTTP 상태와 Cloudflare 오류 코드만 적고 토큰은 적지 않는다), 2 인자 오류·자격 없음.

## 5. ADR-0034 2.6 배포(원문 요지, 체크리스트에 옮길 항목)

배포 체크리스트는 Source `.planning/epics/epic-20261115-2/deploy-checklist.md` 이고 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋 붙은 ISO 8601), 근거를 적는다. 이관이 없고 한 배포로 낸다.

- 배포 전: (1) 기준선 28일 기록(Search Console·네이버 서치어드바이저 노출·클릭·색인 주소 수, GA4 세션 수와 기본 채널 그룹별 값, Cloudflare Web Analytics 방문 수와 상위 리퍼러, 운영자가 적는다). (2) 배포할 커밋에서 CIC-0001 green, 이 에픽 자동 TC 와 epic-20261104 공유 상자 인수 TC green. (3) 같은 커밋을 `cf:preview`(`--var LANDING_MODE:capture`)로 띄워 연기 테스트를 끝까지 돌리고 종료 코드 0 과 `landing_point` 줄 0 개, 같은 미리보기에 Referer `https://www.google.com/` 을 단 `curl` 한 번으로 `landing_point` 줄 1 개. (4) `CLOUDFLARE_API_TOKEN` 에 Account Analytics Read 가 있는지 운영자가 대시보드에서 본다(값은 적지 않는다).
- 배포: 끝난 시각 D 를 적는다(판정 기간 시작). 운영 연기 테스트를 돌린다. `traffic-report --from <D 날짜> --to <D 날짜>` 종료 0 과 출력. 운영 화면 결과 공유 「링크 복사」 주소에 `utm_source=copy&utm_medium=share&utm_campaign=result` 가 붙었는지.
- 1주차: 게시하지 않는다(기준선 주).
- 2주차: 게시처 셋(디스콰이엇·GeekNews Show GN·X)에 ADR 2.6 의 글과 표지 단 링크(`https://crossfate.app/?utm_source=<disquiet|geeknews|x>&utm_medium=post&utm_campaign=maker`)를 한 번씩 올리고 올린 시각을 적는다. 올리기 직전 게시처 규칙을 다시 읽고 외부 링크·자기 홍보를 막으면 올리지 않고 적는다.
- 판정 기간 중: 매주 한 번 `traffic-report --from <D 날짜> --to <어제>`(게시 뒤에는 `--post` 를 함께)를 돌려 JSON 줄을 체크리스트에 붙인다. Analytics Engine 보관 기간(약 3개월)을 넘는 판단은 쌓아 둔 출력으로 한다. GA4 쪽 값(MET-epic-20261115-2-03·04)은 GA4 탐색 보고서에서 읽어 같이 적는다.
- 조기 중단: (가) 응답 시간·오류율이 눈에 띄게 오르면 `LANDING_MODE=off` 로 끄고 고친 뒤 다시 켠 날부터 다시 센다(한 번). (나) 게시처 운영진이 글을 지우거나 경고하면 그 게시처는 다시 올리지 않는다. (다) 기준선 주 착지가 연기 테스트 일정과 함께 튀거나 한 `path_group` 에 몰리면 거르기를 고친 배포 뒤 다시 센다(한 번). 세 경우 모두 날짜와 근거를 적는다.
- 롤백: 코드를 되돌리면 착지 쓰기와 링크 표지가 함께 멈춘다. 쓰기만 멈추려면 `LANDING_MODE=off`.
- 실패 관측: Workers 로그의 `landing_write_failed`·`landing_mode_invalid` 줄 수, 보고 스크립트 종료 코드, 전체가 0 인 주, Workers 대시보드 응답 시간·오류율.
- 배포 명세 `release.json` `target` 은 `none` 이다(운영자 배포. S6 가 배포하지 않는다).
- S4a 가 더한 항목: 운영 요청 하나의 `cf` 칸에 `botManagement`·`verifiedBotCategory` 가 있는지 적는다(TASK-0a 대응표가 「알 수 없음」 이면).

## 6. TC 원문(테스트 계획 2절)

1절 공통 규칙 가운데 착지·보고 스크립트 몫:

- 운영 호스트: `PROD_HOST` = `crossfate.app`. 착지 TC 는 `withLanding(stubInner, { dataset, mode: 'prod', isLandingHost: (h) => h === PROD_HOST, log })` 로 감싼다. `stubInner` 는 테스트 파일 안 대역이고 TC 가 정한 `Response` 를 돌려주며 받은 요청을 기록한다. 응답은 `htmlResponse(...)`, 요청은 `landingRequest(...)`(둘 다 `test-support/landing.ts`)로 만든다. 감싼 처리기에는 `env` `{}` 와 `waitUntil` 을 기록하는 `ctx` 를 넘긴다. `log` 는 줄을 모으는 대역이다.
- 사람 브라우저 User-Agent: `UA_IPHONE` = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1`, `UA_KAKAO_INAPP` = `UA_IPHONE` 뒤에 ` KAKAOTALK 10.8.0` 을 붙인 값. 착지 TC 의 요청은 따로 적지 않으면 `UA_IPHONE` 이다.
- 시각: 모든 시각은 오프셋을 붙인 ISO 문자열로 만든다. 테스트는 `TZ` 를 정하지 않는다.
- 보고 스크립트 TC 의 시험 서버: 테스트 파일 안에서 `node:http` 서버를 `127.0.0.1` 의 빈 포트에 띄운다. 받은 요청마다 메서드·경로·`Authorization` 헤더·본문을 기록하고 TC 가 정한 줄을 `{ "meta": [...], "data": [ ... ], "rows": <수> }` 꼴 200 JSON 으로 답한다. 줄의 칸은 `ts`(유닉스 초)·`src_class`·`utm_source`·`utm_medium`·`utm_campaign`·`ref_host`·`sample_interval` 이다. `runTrafficReport` 에는 전역 `fetch`, `env` = `{ CLOUDFLARE_ACCOUNT_ID: 'test-account', CLOUDFLARE_API_TOKEN: TEST_CF_TOKEN, TRAFFIC_REPORT_SQL_URL: <서버 주소> }`, 줄을 모으는 `log`, `now` = `2026-12-16T09:00:00+09:00` 을 넘긴다. `TEST_CF_TOKEN` 은 테스트 파일 안 고정 문자열 `cf-test-token-0123456789` 다. 시험 서버가 데이터셋 이름을 견주지 않고 늘 같은 줄을 돌려주므로 줄은 모두 TC 가 정한 셈 범위 안에 둔다.
- 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다. 공통 머리에서 다른 task 가 채울 값을 견주지 않는다.

### TC-epic-20261115-2-008 외부 문서 요청만 착지 한 건이 쓰이고 내부·실패·비문서·봇·연기 테스트 요청은 0건이다
verifies: AC-epic-20261115-2-002; oracle: integration; observes: EVT-epic-20261115-2-01

- 전제: `ds = capturingLandingDataset()`. `LANDING_SKIP_HEADERS` 가 `['x-crossfate-smoke', 'x-crossfate-smoke-run']` 인지 먼저 본다. 기본 요청은 `GET https://crossfate.app/type/x`, Referer `https://www.google.com/`, 응답 `htmlResponse({ status: 200 })`(content-type `text/html; charset=utf-8`)다. 동의 쿠키 이름과 값은 ADR-0024 의 동의 쿠키 상수다.
- 동작: 경우마다 감싼 처리기를 한 번 부르고 그 동안 늘어난 `ds.points()` 수를 적는다. 같은 요청·응답으로 `landingDecision(request, response, { checkHost: true, isLandingHost })` 도 부른다.
  - 쓰여야 할 것: (A) 기본 요청(쿠키 없음), (B) 기본 요청에 동의 허용 쿠키, (C) 기본 요청에 동의 거절 쿠키, (D) Referer 없음 + `UA_KAKAO_INAPP`.
  - 쓰이지 않아야 할 것: (가) Referer `https://crossfate.app/`, `https://www.crossfate.app/birth` 각각, (나) 응답 404 HTML, (다) `/_next/static/chunks/app.js`(application/javascript), `/og/result.png`(image/png), `/api/health`(application/json), `/api/health`(text/html), 요청 헤더 `rsc: 1`(응답 text/x-component, 그리고 text/html), 요청 헤더 `next-router-prefetch: 1`(text/html), 쿼리 `?_rsc=abc`(text/html), (라) `POST`(응답 200 HTML)와 `HEAD`, (마) User-Agent `Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)`, `cf: { botManagement: { verifiedBot: true } }`, `cf: { verifiedBotCategory: 'Search Engine Crawler' }` 각각, (바) 헤더 `x-crossfate-smoke: 1`, `x-crossfate-smoke-run: smoke-20261115T000000Z-a1b2c3` 각각, (사) 호스트 `crossfate-preview.example.workers.dev` 의 기본 요청.
- 관측 결과: (A)~(D) 는 각각 정확히 1개다. (A) 의 데이터 포인트 `blobs` 가 `['search_google', '', '', '', 'type', 'ko', 'www.google.com']` 이다(src_class·path_group·locale·ref_host 가 `search_google`·`type`·`ko`·`www.google.com`, utm 세 칸이 빈 값). (B)·(C) 의 `blobs` 가 (A) 와 같다(동의와 상관없다). (D) 는 `src_class` `unknown`, `ref_host` 빈 값이다. (가)~(사) 는 모두 0개이고 `landingDecision` 이 `record: false` 에 까닭이 (가) `internal_referer`, (나) `status`, (다) `not_html` 이나 `rsc`(경로 `/_next/`·`/api/` 와 RSC 표시는 그 가운데 하나), (라) `method`, (마) `bot`, (바) `smoke`, (사) `host` 다. (A)~(D) 의 `landingDecision` 은 `{ record: true }` 다. 모든 경우에 감싼 처리기가 돌려준 응답이 `stubInner` 가 낸 응답과 같은 객체다. 전체 쓰인 수가 4 다.

### TC-epic-20261115-2-009 착지 데이터 포인트는 일곱 칸뿐이고 IP·쿠키·User-Agent·경로 아이디가 어디에도 없다
verifies: AC-epic-20261115-2-003; oracle: integration; observes: EVT-epic-20261115-2-01

- 전제: `ds = capturingLandingDataset()`. `LANDING_BLOB_FIELDS` 가 `['src_class', 'utm_source', 'utm_medium', 'utm_campaign', 'path_group', 'locale', 'ref_host']` 인지 먼저 본다. 탐침 요청 P: `GET https://crossfate.app/result/probe_id_42`, 헤더 `cf-connecting-ip: 203.0.113.7`, `x-forwarded-for: 203.0.113.7`, `x-real-ip: 203.0.113.7`, `cookie: probe=cookie_marker_9`, `user-agent: ProbeAgent/9.1`, `referer: https://disquiet.io/`. 금지 문자열 `FORBIDDEN` = `203.0.113.7`·`cookie_marker_9`·`ProbeAgent`·`probe_id_42`.
- 동작: (1) `prod` 모드 감싼 처리기로 P 를 부른다. (2) 같은 P 를 `mode: 'capture'`, `dataset: null` 로 부른다. (3) `landingPointFor(new URL(P.url), 'https://disquiet.io/')` 와 그 `toDataPoint` 를 부른다.
- 관측 결과: (1) 쓰인 데이터 포인트가 정확히 1개다. 그 `blobs` 가 7개이고 `['referral', '', '', '', 'result', 'ko', 'disquiet.io']` 다(`path_group` 이 `result`). `indexes` 가 `['referral']`, `doubles` 가 `[]` 다. 데이터 포인트 객체의 키가 `blobs`·`indexes`·`doubles` 셋뿐이다. (3) `landingPointFor` 결과의 키 목록이 `LANDING_BLOB_FIELDS` 와 같은 일곱 이름이고 `toDataPoint` 가 (1) 의 데이터 포인트와 깊게 같다. (2) 로그에 `landing_point ` 로 시작하는 줄이 정확히 1개이고 그 뒤 JSON 의 키 집합이 일곱 이름과 같다. 데이터 포인트의 `JSON.stringify`, 두 실행의 모든 로그 줄, (3) 결과 어디에도 `FORBIDDEN` 의 문자열이 없다.

### TC-epic-20261115-2-010 착지 쓰기가 던져도 페이지 응답이 같다
verifies: AC-epic-20261115-2-004; oracle: integration

- 전제: 응답 본문 `BODY` = `<!doctype html><html><body><main><h1>유형</h1></main></body></html>`. `stubInner` 는 부를 때마다 `htmlResponse({ status: 200, body: BODY })` 를 새로 만든다. 던지는 쪽은 `throwingLandingDataset()` 을 감싸 `writeDataPoint` 부른 수를 세는 대역 `thrower`, 성공하는 쪽은 `capturingLandingDataset()` 이다. 요청은 TC-epic-20261115-2-008 의 기본 요청이다.
- 동작: (1) 성공 데이터셋으로 감싼 처리기를 부르고 응답 상태·`content-type`·본문 글을 읽는다. (2) `thrower` 로 같은 요청을 부르고 같은 것을 읽는다. (3) `recordLanding(request, htmlResponse(), { dataset: thrower, mode: 'prod', isLandingHost, log })` 를 직접 부른다.
- 관측 결과: (2) 의 호출이 reject 하지 않고 상태가 200 이며 상태·`content-type`·본문 글이 (1) 과 같다. (2) 가 돌려준 응답이 `stubInner` 가 낸 응답과 같은 객체다. `thrower` 가 (2)·(3) 에서 각각 1번 불렸다(쓰기 길에 닿았다). (3) 은 던지지 않고 `undefined` 를 낸다. (2)·(3) 의 로그에 `landing_write_failed` 줄이 각각 1개이고 그 줄에 `www.google.com`·`/type/x`·`iPhone` 이 없다.

### TC-epic-20261115-2-011 분류 규칙이 순서대로 출처·경로 묶음·로케일·utm 값을 정한다
verifies: AC-epic-20261115-2-005; oracle: integration

- 전제: `landing-classify.ts` 를 import 한다. `SRC_CLASSES`·`PATH_GROUPS`·`UTM_MAX_LENGTH`(64) 를 먼저 본다. 출처 경우는 `landingPointFor(new URL('https://crossfate.app/type/x' + 쿼리), Referer)` 의 `src_class` 로 읽는다.
- 동작과 관측 결과(출처, 입력 → `src_class`):
  - `?utm_medium=share` + `https://www.google.com/` → `share`
  - `?utm_medium=SHARE` → `share`
  - `?utm_medium=post&utm_source=geeknews` + `https://news.hada.io/` → `post`
  - `https://www.google.co.kr/` → `search_google`
  - `https://m.search.naver.com/` → `search_naver`
  - `https://search.daum.net/` → `search_other`
  - `https://gemini.google.com/` → `ai`
  - Referer 없이 `?utm_source=chatgpt.com` → `ai`
  - `https://blog.naver.com/` → `referral`
  - Referer 도 utm 도 없음 → `unknown`
- 동작과 관측 결과(경로, `pathGroupOf(경로)` → `{ pathGroup, locale }`): `/` → `home`·`ko`, `/birth` → `birth`, `/result/x` → `result`, `/match/x` → `match`, `/invite/x` → `invite`, `/group/x/join` → `group`, `/type/x` → `type`, `/system/x` → `system`, `/compare/x` → `system`, `/guides` → `guides`, `/legal/x` → `legal`, `/nope` → `other`(모두 `ko`). `/en/type/x` → `type`·`en`, `/en` → `home`·`en`, `/ko/type/x` → `type`·`ko`.
- 동작과 관측 결과(utm·호스트): `landingPointFor(new URL('https://crossfate.app/?utm_campaign=Hello%20World!'), null)` 의 `utm_campaign` 이 `helloworld` 다. 영문 소문자 `a` 70자 `utm_source` 는 `a` 64자로 적힌다. `sanitizeUtm(null)` 은 `''` 다. `refHostOf('https://WWW.Google.com:443/search?q=1')` 은 `www.google.com`, `refHostOf('not a url')`·`refHostOf(null)` 은 `''` 다. 모든 경우의 `src_class`·`path_group` 값이 `SRC_CLASSES`·`PATH_GROUPS` 안에 있다.

### TC-epic-20261115-2-012 보고 스크립트가 가중한 주별 출처 표·unknown 비율·출처 나눔을 내고 자격이 없으면 API 를 부르지 않는다
verifies: AC-epic-20261115-2-006; oracle: integration

- 전제: 1절 시험 서버. 인자 `['--from', '2026-12-01', '--to', '2026-12-14']`. 서버가 돌려줄 줄(`sample_interval` 은 따로 적지 않으면 1):
  - 첫 7일(KST 12-01~12-07): `share`·`kakao`·`share`·`match` 셋(하나는 `2026-12-01T00:10:00+09:00`, UTC 로는 11-30), `search_google`·`ref_host` `www.google.com` 둘(`sample_interval` 하나는 숫자 10, 하나는 문자열 `"10"`), `unknown` 다섯(하나는 `2026-12-07T23:59:59+09:00`).
  - 다음 7일(KST 12-08~12-14): `post`·`disquiet`·`post`·`maker` 넷, `unknown` 넷(하나는 `2026-12-08T00:30:00+09:00`, UTC 로는 12-07).
- 동작: (1) `runTrafficReport` 를 1절 `env` 로 부른다. (2) 시험 서버 기록을 비우고 `CLOUDFLARE_API_TOKEN` 을 뺀 `env`(계정·`TRAFFIC_REPORT_SQL_URL` 은 둠)로, 그리고 `CLOUDFLARE_API_TOKEN: ''` 인 `env` 로 각각 부른다.
- 관측 결과: (1) 종료 코드 0 이고 시험 서버가 받은 요청이 `POST` 정확히 1건(반환 `requests` 1)이다. 그 `Authorization` 이 `Bearer cf-test-token-0123456789` 이고 본문에 `crossfate_landing`·`_sample_interval` 과 `toDateTime(<Date.parse('2026-12-01T00:00:00+09:00') / 1000>)`·`toDateTime(<Date.parse('2026-12-15T00:00:00+09:00') / 1000>)` 이 있다. 로그 마지막 줄이 JSON 한 줄이고 `record` 가 `traffic_report` 다. 그 `weeks` 가 2행이다. 첫 행은 `start` `2026-12-01`·`end` `2026-12-07`, `bySrc` 의 `share` 3·`search_google` 20·`unknown` 5·나머지 다섯 0, `total` 28, `identified` 23, `unknownPercent` 17.9 다. 둘째 행은 `2026-12-08`~`2026-12-14`, `post` 4·`unknown` 4·나머지 0, `total` 8, `identified` 4, `unknownPercent` 50.0 이다. `total` 행이 `total` 36, `identified` 27, `unknownPercent` 25.0 이다. `breakdown` 에 `{ srcClass: 'share', utmSource: 'kakao', utmCampaign: 'match', count: 3 }` 과 `{ srcClass: 'post', utmSource: 'disquiet', utmCampaign: 'maker', count: 4 }` 가 있고 그 밖의 행이 없다. `posts` 가 빈 목록이다. 사람이 읽는 줄에 `17.9`·`50.0`·`25.0` 이 있다. 모든 로그 줄에 `cf-test-token-0123456789` 가 없다. (2) 두 실행 모두 시험 서버가 받은 요청이 0건이고 반환 `requests` 가 0, 종료 코드가 0 이 아니며(ADR-0034 2.5 의 2) 로그에 `traffic_report_credentials_missing` 줄이 있다.

### TC-epic-20261115-2-013 게시처별 7일 착지 수는 게시 시각부터 7일 안만 세고 주지 않은 게시처 줄은 없다
verifies: AC-epic-20261115-2-007; oracle: integration

- 전제: 1절 시험 서버. `POST_WINDOW_MS` 가 604800000 이고 `PUBLISHER_HOSTS.disquiet` 에 `disquiet.io` 가 있는지 먼저 본다. 인자 `['--from', '2026-12-08', '--to', '2026-12-14', '--post', 'disquiet=2026-12-08T10:00:00+09:00']`. 서버가 돌려줄 줄(`sample_interval` 모두 1):
  - `post`·`utm_source` `disquiet`: `2026-12-08T09:59:00+09:00`, `2026-12-08T10:00:00+09:00`, `2026-12-15T09:59:00+09:00`, `2026-12-15T10:00:00+09:00`.
  - `referral`·`ref_host` `disquiet.io`: `2026-12-10T12:00:00+09:00`.
  - 대조: `post`·`geeknews` `2026-12-09T12:00:00+09:00`, `referral`·`news.hada.io` `2026-12-09T13:00:00+09:00`, `referral`·`www.disquiet.io` `2026-12-16T12:00:00+09:00`(창 밖).
- 동작: `runTrafficReport` 를 1절 `env` 로 부른다. 따로 `parseTrafficArgs` 를 `--post disquiet=…` 를 두 번 준 인자와 `--post naver=2026-12-08T10:00:00+09:00` 인자와 오프셋 없는 `--post disquiet=2026-12-08T10:00:00` 인자로 부른다.
- 관측 결과: 종료 코드 0 이다. 시험 서버가 받은 SQL 의 시작 초가 `Date.parse('2026-12-08T00:00:00+09:00') / 1000` 이하이고 끝 초가 `Date.parse('2026-12-15T10:00:00+09:00') / 1000` 이상이다(조회 범위가 게시 창을 덮는다). 마지막 JSON 줄의 `posts` 가 정확히 1행이고 `publisher` `disquiet`, `postLandings` 2(12-08 10:00 과 12-15 09:59), `referralLandings` 1 이다. `geeknews`·`x` 행이 없고 사람이 읽는 줄에도 두 게시처 줄이 없다. 세 잘못된 인자는 모두 `TrafficArgsError` 를 던진다.

### TC-epic-20261115-2-014 연기 테스트가 싣는 표지가 모든 문서 요청을 착지에서 빼고 연기 테스트 문맥은 표지 길로만 만든다
verifies: AC-epic-20261115-2-008; oracle: integration

- 전제: 실제 `scripts/smoke-lib.mjs` 를 import 한다(`scripts/smoke.mjs` 는 import 하지 않는다. 4절). `LANDING_SKIP_HEADER` 가 `x-crossfate-smoke` 인지 먼저 본다. 브라우저 대역 `browserDouble` 은 `newContext(options)` 의 인자를 기록하고 문맥 대역을 낸다. 연기 테스트가 여는 문서 경로 목록 `SMOKE_PATHS` = `/`·`/birth`·`/result/s1`·`/match/s1`·`/invite/s1`·`/group/s1`·`/group/s1/join`·`/type/x`·`/en`·`/en/type/x`·`/guides`·`/legal/privacy`.
- 동작:
  1. `landingSkipHeaders()`, `smokeContextOptions()`, `smokeContextOptions({ 'x-extra': 'v' })` 를 부르고 `newSmokeContext(browserDouble)` 를 부른다. `smoke-lib.mjs` 가 `smokeBrowserContextOptions` 를 내보내면(ADR-0031 이 들어온 판) `smokeBrowserContextOptions('t', 'smoke-20261115T000000Z-a1b2c3')` 도 부른다.
  2. `ds = capturingLandingDataset()` 로 `prod` 모드 감싼 처리기를 만든다. `SMOKE_PATHS` 마다 `https://crossfate.app<경로>` `GET`(Referer `https://www.google.com/`, 응답 200 HTML)을 (가) 헤더 `smokeContextOptions().extraHTTPHeaders` 를 실어, (나) 대조로 헤더 없이 부른다. 같은 (가) 요청을 `mode: 'capture'`, `dataset: null` 로 한 번 더 부르고, 대조로 (나) 요청 하나를 `capture` 로 부른다.
  3. `scripts/smoke.mjs` 의 소스 글을 읽는다.
- 관측 결과:
  1. `landingSkipHeaders()` 가 `{ 'x-crossfate-smoke': '1' }` 와 깊게 같다. `smokeContextOptions()` 가 `{ extraHTTPHeaders: { 'x-crossfate-smoke': '1' } }`, 인자를 준 것이 두 헤더를 함께 담는다. `browserDouble.newContext` 가 정확히 1번 `smokeContextOptions()` 와 깊게 같은 인자로 불렸다. `smokeBrowserContextOptions` 가 있으면 그 `extraHTTPHeaders` 에 `x-crossfate-smoke: '1'` 이 있다.
  2. (가) 의 `prod` 실행 동안 `ds.points()` 가 0개이고 각 요청의 `landingDecision` 까닭이 `smoke` 다. (가) 의 `capture` 실행 로그에 `landing_point ` 줄이 0개다. (나) 의 `prod` 실행은 경로마다 정확히 1개(합 `SMOKE_PATHS` 수)이고 `capture` 대조 로그에 `landing_point ` 줄이 1개다(집계가 켜져 있다는 대조).
  3. 소스가 `./smoke-lib.mjs` 에서 `newSmokeContext` 를 가져오고 `newSmokeContext(` 호출이 1개 이상이다. `/\bbrowser\s*\.\s*(newPage|newContext)\s*\(/` 와 `/\.newContext\s*\(/` 에 맞는 곳이 0개다(문맥은 `newSmokeContext` 로만 만든다, ADR-0034 2.4). 소스에 전역 `fetch(` 호출이 있으면 `landingSkipHeaders(` 호출도 1개 이상이다.
