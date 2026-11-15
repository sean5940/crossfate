<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: epic-20261115-2
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 Worker 가 외부 문서 요청마다 착지 한 건을 Analytics Engine 에 쓰고 연기 테스트가 착지 제외 표지를 실으며 보고 스크립트와 배포 체크리스트를 둔다

## 판정 요약

- 만드는 것: 착지 분류·판정·기록의 스텁 몸체(`landing-classify`·`decide`·`landing-fetch`)와 운영 호스트 판정 export. `worker.ts` 의 `handler.fetch` 를 `withLanding` 으로 감싸는 일과 `wrangler.jsonc` 의 `LANDING` 바인딩. 연기 테스트가 `x-crossfate-smoke` 를 늘 싣도록 `smoke-lib`·`smoke.mjs` 를 고치는 일. `traffic-report` 계산·실행 몸체와 ops 진입점. 배포 체크리스트. 화면 변경은 없다.
- 지금 판정할 것:
  - 지원 언어 목록의 출처가 task 2절 첫 항목(`packages/narrate` 의 `LOCALES`)과 다르다. `landing-classify.ts` 는 `apps/web/i18n/config.ts` 의 `SUPPORTED_LOCALES`(같은 아홉 코드와 같은 순서)를 `../../i18n/config.ts` 로 가져온다. 단위 시험이 narrate `LOCALES` 와 같은지 고정한다. narrate 의 `index.ts` 는 engines·axes·match 를 끌고 온다. ops 스크립트를 Node 로 직접 읽는 길과 Worker 번들 모두에 부담이다. `config.ts` 는 "런타임 import 없이" 쓰도록 이미 설계됐다(1~15행 주석).
  - `newMarkedContext` 의 `{ locale: 'ko-KR' }` 는 `accept-language: ko-KR` 헤더로 옮긴다. `scripts/smoke.mjs` 를 읽은 결과 `locale` 을 넘기는 곳은 108행 `createGlobalFixtures` 하나다. `apps/web` 에는 `navigator.language` 를 읽는 코드가 없다(Grep 0건). 서버가 언어를 보는 곳은 `i18n/entry-locale.ts` 의 `pickEntryLocale(accept-language)` 하나라서 헤더가 같으면 단계 결과가 같다. `spec_gap` 으로 멈추지 않는다. Chromium 이 `extraHTTPHeaders` 의 `accept-language` 를 실제로 보내는지는 batch 5 에서 일회성으로 확인한다(5절 R5).
  - `decideEntryWithRelay` 가 돌려주는 `decision.request` 를 읽어 확인했다. 바뀌는 것은 헤더(접속 나라 머리와 서명 머리)뿐이다. URL·`referer`·`user-agent`·`x-crossfate-smoke` 는 그대로다. `withLanding` 이 보는 경로는 공개 경로와 같다. TASK-0a 대응표로 되돌릴 일이 없다.
- 남은 위험:
  - `decision.request` 는 `new Request(request, { headers })` 로 만든 사본이다. workerd 가 `cf` 를 옮기는지 코드로 알 수 없다. 옮기지 않으면 확인 봇 거르기는 User-Agent 목록뿐이다. 배포 체크리스트의 `cf` 칸 확인 항목과 조기 중단 (다)가 본다.
  - `cf:preview` 스크립트에 `--var` 가 없다. `--var LANDING_MODE:capture` 가 먹는지 이 문서가 확인하지 못했다. 체크리스트 배포 전 (3)이 막히면 `.dev.vars` 에 `LANDING_MODE=capture` 를 두는 길로 갈아탄다(체크리스트에 대안으로 적는다).
  - `verify_gate_mapping.py epic-20261115-2 TASK-2` 가 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」의 `V{n}` 항목을 못 읽음)를 냈다. 판정을 안 한 것이라 통과로 세지 않고 손으로 확인했다. V1~V6 이 4절 표에 모두 있고 게이트 칸은 `integration`·`unit`·`static` 세 값뿐이다.
  - 토큰 없이 로컬로 연기 테스트를 돌릴 때는 외부 origin 요청에서 표지를 빼는 `context.route` 가 걸리지 않는다(기존 `if (markerToken)` 유지). 로컬 개발 서버에서만 생기는 일이다. 외부 요청이 사전 요청에 걸려 단계가 실패하면 `spec_gap` 이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 인수 시험 파일(`integration_test/acceptance/**`)은 QA 소유라 고치지 않는다. 읽어서 뽑은 기대는 4절 아래 표와 batch 검증 칸에 있다. base 의 스텁 값(판정 늘 `record: true`, 칸 전부 `''`, `landingSkipHeaders` 는 `{}`)으로 시험이 단언에서 실패하는 것을 읽을 수 있어 `gate_verify.sh` 는 돌리지 않았다.
- A2: 판정 까닭 우선순위는 ADR 2.2 의 번호 순서를 따른다. `method` → `status` → (`rsc` 표시와 경로가 먼저 그 다음 `not_html`) → `internal_referer` → `host`(`checkHost` 일 때만) → `bot` → `smoke`. 인수 시험은 문서 아님 경우에 `not_html`·`rsc` 둘 다 받는다. 순서는 `decide.test.ts` 가 고정한다.
- A3: `recordLanding` 의 실패 줄은 고정 문자열 `landing_write_failed` 하나다. 오류 메시지와 요청 값을 붙이지 않는다. 모르는 모드의 `landing_mode_invalid` 는 `withLanding` 이 만든 처리기마다 한 번만 낸다(Worker isolate 당 한 번). 값 원문은 적지 않는다.
- A4: 보고 스크립트는 인자 오류와 자격 없음을 모두 종료 코드 2 로 낸다(ADR 2.5). 인자 오류 줄은 `사용: node apps/web/scripts/ops/traffic-report.ts ...` 로 시작하는 사용법 줄을 함께 낸다(기존 ops 꼴). 자격은 계정과 토큰이 둘 다 비어 있지 않아야 한다. `TRAFFIC_REPORT_SQL_URL` 만 있어도 자격 없음이다.
- A5: Worker env 타입은 `lib/geo/entry-gate.ts` 의 `EntryGateEnv` 를 고치지 않는다. `worker.ts` 안에서 `EntryGateEnv & { LANDING?: LandingSink; LANDING_MODE?: string }` 로 만든다(`lib` 가 `server` 를 import 하는 방향을 피한다. `worker.ts` 는 tsconfig 에서 빠져 있다).
- A6: 시험은 네트워크와 Cloudflare 계정에 닿지 않는다. 단위 시험은 `fetch` 를 주입한 대역으로 돌고 인수 시험은 127.0.0.1 서버로 돈다.
- A7: 이 task 는 화면 변경이 없다. 디자인·UI 명세 표를 두지 않는다. 결함 수정 task 가 아니라 근본 원인 표도 없다.

## 2. 영향 파일

출처 칸의 `read` 는 이 세션이 파일을 직접 읽어 찾았다는 뜻이다. `qmd` 는 qmd 검색으로 좌표를 좁혔다. 새 파일은 상위 디렉터리가 실재하는지 확인했다(`server/landing/__tests__/` 와 `server/metrics/__tests__/` 중 앞의 것만 새 디렉터리다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/traffic/landing-classify.ts` | 수정 | 스텁 몸체(`sanitizeUtm`·`refHostOf`·`isInternalHost`·`classifySource`·`pathGroupOf`·`landingPointFor`·`toDataPoint`)를 채운다. 상수는 그대로 | read, qmd |
| `apps/web/lib/traffic/__tests__/landing-classify.test.ts` | 신규 | 판정 순서·null 빈값·경계값 단위 시험 | read |
| `apps/web/server/landing/decide.ts` | 수정 | `isVerifiedBot`·`landingDecision` 몸체 | read |
| `apps/web/lib/hostPolicy.ts` | 수정 | `isProductionHost(host)` export 추가. `noindexOffProduction` 동작과 운영 호스트 둘은 그대로 | read, qmd |
| `apps/web/server/landing/__tests__/decide.test.ts` | 신규 | 까닭 우선순위·봇·표지 헤더 단위 시험 | read |
| `apps/web/server/landing/__tests__/production-host.test.ts` | 신규 | `isProductionHost` 와 `noindexOffProduction` 이 같은 집합을 본다는 고정 | read |
| `apps/web/server/landing/landing-fetch.ts` | 수정 | `landingModeOf`·`recordLanding`·`withLanding` 몸체 | read |
| `apps/web/server/landing/__tests__/landing-fetch.test.ts` | 신규 | 모드 세 값·모르는 값·쓰기 실패 삼킴·바인딩 없음 단위 시험 | read |
| `apps/web/worker.ts` | 수정 | `handler.fetch` 를 `withLanding` 으로 감싼다. env 타입에 `LANDING`·`LANDING_MODE` | read, qmd |
| `apps/web/wrangler.jsonc` | 수정 | 맨 위 묶음에 `analytics_engine_datasets`(`LANDING`·`crossfate_landing`). `env.dev` 에는 더하지 않는다 | read |
| `apps/web/server/landing/__tests__/worker-wiring.test.ts` | 신규 | `worker.ts`·`wrangler.jsonc` 소스 글을 읽어 감싼 곳과 바인딩 위치를 고정(V5 static) | read |
| `scripts/smoke-lib.mjs` | 수정 | `landingSkipHeaders`·`smokeContextOptions`·`newSmokeContext` 몸체. `smokeBrowserContextOptions` 는 `smokeContextOptions(smokeMarkerHeaders(..))` 로. `stripSmokeHeadersForOrigin` 이 `x-crossfate-smoke` 도 뺀다 | read |
| `scripts/smoke.mjs` | 수정 | `newMarkedContext` 가 `newSmokeContext` 로 문맥을 만든다. `fetchGlobal` 이 `landingSkipHeaders()` 를 싣는다. 108행 호출을 헤더 인자로 | read |
| `scripts/smoke-lib.test.mjs` | 수정 | 323·324행 기대값에 `x-crossfate-smoke: '1'` 을 더한다(뜻 그대로. `it` 수 불변) | read |
| `scripts/smoke-marker-wiring.test.mjs` | 수정 | 38~44행을 "문맥은 `newSmokeContext` 한 길"로 바꾼다(`it` 수 불변) | read |
| `apps/web/server/landing/__tests__/smoke-headers.test.ts` | 신규 | `LANDING_SKIP_HEADER` 와 서버 목록 동기·다른 origin 헤더 빼기·문맥 인자 동치 | read |
| `apps/web/server/metrics/traffic-report.ts` | 수정 | 입력부·셈·출력·실행 몸체 | read |
| `apps/web/scripts/ops/traffic-report.ts` | 수정 | 진입점 `main` 이 `runTrafficReport` 를 부른다 | read, qmd |
| `apps/web/server/metrics/__tests__/traffic-report-input.test.ts` | 신규 | 인자·SQL 주소·SQL·행 해석 단위 시험 | read |
| `apps/web/server/metrics/__tests__/traffic-report-build.test.ts` | 신규 | 주 경계·가중·반올림·게시 창·출력 단위 시험 | read |
| `apps/web/server/metrics/__tests__/traffic-report-run.test.ts` | 신규 | 자격·HTTP 실패·잘림·본문 오류의 종료 코드 시험 | read |
| `apps/web/server/metrics/__tests__/traffic-report-entry.test.ts` | 신규 | Node `--experimental-strip-types` 로 진입점을 읽어 import 그래프를 확인 | read |
| `.planning/epics/epic-20261115-2/deploy-checklist.md` | 신규 | ADR 2.6 항목. 상태는 모두 「미확인」 | read |

수정하지 않고 읽기로만 기대는 파일: `apps/web/i18n/config.ts`(`SUPPORTED_LOCALES`), `apps/web/server/time.ts`(`parseIsoWithOffset`·`formatKst`), `apps/web/scripts/ops/ops-cli.ts`(`runAsEntry`·`OpsResult`), `apps/web/test-support/landing.ts`, `scripts/smoke-lib.d.mts`(선언이 이미 맞아 고치지 않는다), `apps/web/lib/geo/entry-gate.ts`.

**손대지 말 것**: 모든 페이지 응답(상태·헤더·본문·noindex 헤더). 막는 나라 안내 응답(`decision.kind === "respond"` 는 감싸지 않는다). `scheduled`. `apps/web/lib/__tests__/hostPolicy.test.ts`. 연기 테스트의 결과 표지(ADR-0031) 동작과 다른 origin 헤더 빼기. `smoke-lib.test.mjs` 의 다른 단언. 기존 ops 스크립트. `integration_test/**`·`test/acceptance/**`·`apps/web/components/**`·`.github/**`. `apps/web/lib/geo/entry-gate.ts`.

## 3. Commit 로드맵

줄 수와 파일 수 때문에 권장 5개보다 늘려 9개로 나눴다. 한 batch 는 한 책임이다. 새 시험 파일은 포함 파일에도 넣었다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 착지 분류 몸체 | `apps/web/lib/traffic/landing-classify.ts` `apps/web/lib/traffic/__tests__/landing-classify.test.ts` | 인수 TC-011 통과. 새 시험(`landing-classify.test.ts`): "utm_medium 이 share 면 검색 Referer 보다 먼저 share 가 된다" "gemini.google.com 은 search_google 이 아니라 ai 다" "구글 국가 도메인은 search_google 이고 google.evil.com 은 아니다" "utm 값은 첫 값만 쓰고 63·64·65자 경계에서 64자로 자른다" "지원 언어 아홉 코드는 모두 언어로 떼고 경로 아이디는 어느 칸에도 들지 않는다" "isInternalHost 는 crossfate.app 과 하위 호스트만 참이다" "toDataPoint 는 blobs 를 LANDING_BLOB_FIELDS 순서로 낸다" |
| 2 | 착지 판정과 운영 호스트 판정 | `apps/web/server/landing/decide.ts` `apps/web/lib/hostPolicy.ts` `apps/web/server/landing/__tests__/decide.test.ts` `apps/web/server/landing/__tests__/production-host.test.ts` | 단위 시험 통과(인수 TC-008 의 `landingDecision` 단언은 batch 3 뒤에 함께 통과). 새 시험: `decide.test.ts` 의 "여러 조건이 어긋나면 ADR 순서로 첫 까닭을 낸다" "checkHost 가 거짓이면 호스트를 보지 않는다" "verifiedBot 거짓과 빈 verifiedBotCategory 는 봇이 아니고 User-Agent 목록은 늘 돈다" "표지 헤더는 값이 달라도 smoke 다" "읽지 못하는 Referer 는 없는 것으로 본다" "204·304 와 XHTML 은 기록하지 않는다". `production-host.test.ts` 의 "isProductionHost 는 운영 호스트 둘만 참이고 대소문자를 가리지 않는다" "noindexOffProduction 과 같은 집합을 본다" |
| 3 | 착지 기록과 감싸개 | `apps/web/server/landing/landing-fetch.ts` `apps/web/server/landing/__tests__/landing-fetch.test.ts` | 인수 TC-008·009·010 통과(V1). 새 시험: "landingModeOf 는 빈값과 undefined 가 prod 이고 모르는 값은 off 다" "off 는 쓰지 않고 prod 는 바인딩이 없으면 아무것도 하지 않는다" "capture 는 호스트를 보지 않고 dataset 이 null 이어도 일곱 칸 줄만 낸다" "모르는 모드는 처리기마다 landing_mode_invalid 를 한 번만 낸다" "overrides 의 dataset: null 은 env.LANDING 보다 앞선다" "안쪽 처리기가 reject 하면 그대로 reject 하고 기록하지 않는다" "log 가 던져도 recordLanding 은 던지지 않는다" |
| 4 | Worker 연결과 바인딩 | `apps/web/worker.ts` `apps/web/wrangler.jsonc` `apps/web/server/landing/__tests__/worker-wiring.test.ts` | V5 static. 새 시험: "worker.ts 는 withLanding 을 한 곳에서 불러 handler.fetch 를 감싸고 noindexOffProduction 이 그 바깥이다" "wrangler.jsonc 의 analytics_engine_datasets 는 한 곳이고 env 묶음 앞에 있으며 LANDING·crossfate_landing 이다" "env.dev 에는 바인딩이 없다". 커밋 밖 자가 확인: `cf:preview` 로 페이지 응답이 그대로인지(5절 R4) |
| 5 | 연기 테스트 표지 | `scripts/smoke-lib.mjs` `scripts/smoke.mjs` `scripts/smoke-lib.test.mjs` `scripts/smoke-marker-wiring.test.mjs` `apps/web/server/landing/__tests__/smoke-headers.test.ts` | 인수 TC-014 와 TC-scripts-smoke-mjs-db-003 통과(V4). 고친 두 `.mjs` 시험의 `it` 수 불변. 새 시험(`smoke-headers.test.ts`): "LANDING_SKIP_HEADER 는 서버 LANDING_SKIP_HEADERS 첫 항목과 같다" "stripSmokeHeadersForOrigin 은 다른 origin 에서 x-crossfate-smoke 를 대소문자와 상관없이 빼고 같은 origin 이면 받은 객체를 그대로 낸다" "smokeBrowserContextOptions 는 smokeContextOptions(smokeMarkerHeaders(..)) 와 깊게 같다" "newSmokeContext 는 extra 헤더(accept-language)를 표지 헤더와 함께 한 번 넘긴다" |
| 6 | 보고 입력부 | `apps/web/server/metrics/traffic-report.ts`(`parseTrafficArgs`·`sqlUrlFor`·`landingQuery`·`parseLandingRows`) `apps/web/server/metrics/__tests__/traffic-report-input.test.ts` | 인수 TC-013 의 인자 오류 시험 통과. 새 시험: "parseTrafficArgs 는 정상 인자와 단일·복수 --post 를 읽고 2026-02-30·from>to·--to 없음·모르는 플래그·--post 형식 오류를 TrafficArgsError 로 던진다" "sqlUrlFor 는 덮어쓰기 > 계정 주소 > null 순이고 빈 덮어쓰기는 없는 것으로 본다" "landingQuery 는 정수 초 둘만 넣고 FORMAT JSON 으로 끝난다" "parseLandingRows 는 숫자 문자열 ts 와 sample_interval 을 읽고 0·빠짐·비숫자 가중치는 1 로 읽으며 꼴 오류는 던진다" |
| 7 | 보고 셈과 출력 | `apps/web/server/metrics/traffic-report.ts`(`buildTrafficReport`·`formatTrafficReport`) `apps/web/server/metrics/__tests__/traffic-report-build.test.ts` | 새 시험: "KST 자정 경계(12-07T23:59:59 는 첫 주 12-08T00:00:00 은 둘째 주)와 기간 밖 줄 제외" "마지막 주가 짧으면 end 가 to 다" "전체 0 이면 unknownPercent 는 null" "비율은 소수 한 자리로 반올림한다(5/28 은 17.9)" "출처 나눔은 수 내림차순이고 같으면 이름순" "게시 창은 [게시, +7일) 이고 게시처 호스트 목록만 센다" "출력 끝 줄이 JSON 이고 요청하지 않은 게시처 줄이 없다" "사람이 읽는 줄은 50.0 처럼 소수 한 자리로 적는다" |
| 8 | 보고 실행과 ops 진입점 | `apps/web/server/metrics/traffic-report.ts`(`runTrafficReport`) `apps/web/scripts/ops/traffic-report.ts` `apps/web/server/metrics/__tests__/traffic-report-run.test.ts` `apps/web/server/metrics/__tests__/traffic-report-entry.test.ts` | 인수 TC-012·013 통과(V3). 새 시험: `traffic-report-run.test.ts` 의 "계정과 토큰 중 하나라도 비면 fetch 0 번에 종료 2" "인자 오류는 fetch 0 번에 종료 2" "HTTP 403 은 상태와 Cloudflare 오류 코드만 적고 종료 1" "fetch 가 던져도 토큰을 적지 않고 종료 1" "응답 줄이 10000 개면 잘림으로 보고 종료 1" "본문 꼴 오류는 종료 1". `traffic-report-entry.test.ts` 의 "Node 로 인자 없이 읽으면 사용법 줄을 내고 종료 코드 2" |
| 9 | 배포 체크리스트 | `.planning/epics/epic-20261115-2/deploy-checklist.md` | V6 static(Grep 으로 항목 확인. `git diff --name-only` 로 범위 확인) |

## 4. 검증 매핑

task V 원문은 마지막 칸에 그대로 옮겼다. V5 원문의 쉼표는 인용이라 같은 줄에 style-exempt 표시를 달았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-0(08\|09\|10)"` (`landing-record.test.ts`). 기본 요청 네 경우 1건씩과 거른 까닭 아홉 묶음. 일곱 칸 `blobs`·`indexes`·`doubles` 와 금지 문자열 없음. `throwingLandingDataset` 에서 같은 응답 객체와 `landing_write_failed` 한 줄 | `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-0(08\|09\|10)"` 에서 TC-008·009·010 이 통과한다(외부 문서 요청만 1건씩 4건, 거른 까닭, 일곱 칸 `blobs`·`indexes`·`doubles`, 금지 문자열 없음, 쓰기가 던져도 같은 응답 객체와 `landing_write_failed` 한 줄). |
| V1 | 2, 3 | unit | `decide.test.ts`·`landing-fetch.test.ts`. 까닭 우선순위, 모드 세 값과 모르는 값, `dataset: null` 우선, 쓰기 실패 삼킴 | (위 V1 문구와 같다) |
| V2 | 1 | integration | `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-011"` (`landing-classify.test.ts`). 출처 열 경우, 경로 열다섯 경우, utm 다듬기, `refHostOf` | `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-011"` 에서 TC-011 이 통과한다(출처 열 경우·경로 묶음·로케일·utm 다듬기·`refHostOf`). |
| V2 | 1 | unit | `landing-classify.test.ts`. 판정 순서, 구글 국가 도메인, utm 63·64·65자 경계, 지원 언어 아홉 코드 | (위 V2 문구와 같다) |
| V3 | 6, 7, 8 | integration | `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-01[23]"` (`traffic-report.test.ts`). 가중 주별 표 17.9·50.0·25.0, 출처 나눔, 자격 없음일 때 요청 0·종료 코드 0 아님, 게시 창, 잘못된 `--post` 셋 | `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-01[23]"` 에서 TC-012·013 이 통과한다(가중 주별 표 17.9·50.0·25.0, 출처 나눔, 자격 없으면 요청 0·종료 코드 0 아님, 게시 창 `[게시, +7일)`, 잘못된 `--post` 셋이 `TrafficArgsError`). 이 실행에서 시험 서버 밖 주소로 나간 요청이 없다. |
| V3 | 6, 7, 8 | unit | `traffic-report-input/build/run/entry.test.ts`. 날짜 경계, 반올림, 게시 창 반열림, 종료 코드 분기 | (위 V3 문구와 같다) |
| V4 | 2, 3, 5 | integration | `corepack pnpm test integration_test/acceptance/epic-20261115-2 integration_test/acceptance/scripts-smoke-mjs-db`. TC-014(`smoke-landing.test.ts`)와 TC-scripts-smoke-mjs-db-003(`smoke-run.test.ts`)이 통과하고 같은 폴더 다른 TC 결과가 epic root 와 같다 | `corepack pnpm test integration_test/acceptance/epic-20261115-2 integration_test/acceptance/scripts-smoke-mjs-db` 에서 TC-014 와 TC-scripts-smoke-mjs-db-003 이 통과하고 scripts-smoke-mjs-db 의 다른 TC 결과가 epic root 와 같다. Grep `\.newContext\s*\(` 를 `scripts/smoke.mjs` 에 돌린 결과가 0 줄이고 `newSmokeContext(` 가 1 줄 이상이다. |
| V4 | 5 | static | `scripts/smoke.mjs` 에 Grep `\.newContext\s*\(` 0 줄. Grep `newSmokeContext\(` 1 줄 이상(인수 TC-014 의 소스 글 시험이 같은 정규식을 돌린다) | (위 V4 문구의 Grep 줄과 같다) |
| V5 | 4 | static | `worker-wiring.test.ts` 가 `analytics_engine_datasets` 한 곳(맨 위이고 `env` 앞)과 `withLanding(` 한 곳을 센다. CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline` `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build`)이 종료 0 이다. `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 의 `it` 수를 base 와 견준다 | `apps/web/wrangler.jsonc` 에 `analytics_engine_datasets` 묶음(`LANDING`·`crossfate_landing`)이 맨 위 한 곳에 있고, Grep `withLanding` 이 `apps/web/worker.ts` 에서 `handler.fetch` 를 감싼 한 곳을 찾는다. CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 모두 종료 코드 0 이다. 고친 `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 의 시험 수가 epic root 와 같다. <!-- style-exempt: task V5 원문 인용 --> |
| V6 | 9 | static | Grep 으로 `deploy-checklist.md` 에 `context/TASK-2.md` 5절 항목이 있고 상태 칸이 모두 「미확인」인지 센다. `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 2절 대상 경로 밖을 담지 않는지 본다 | `.planning/epics/epic-20261115-2/deploy-checklist.md` 에 `context/TASK-2.md` 5절 항목(배포 전 넷, 배포, 1주차, 2주차 게시 셋과 글·표지 링크, 판정 기간 중 매주 보고, 조기 중단 셋, 롤백, 실패 관측, 운영 요청 `cf` 칸 확인)이 상태·확인 시각·근거 칸과 함께 있고 상태는 모두 「미확인」 이다. `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 2절 대상 경로·새 단위 시험·`.planning/epics/epic-20261115-2/impl/TASK-2.md` 밖 경로를 담지 않는다(`integration_test/**`·`test/acceptance/**`·`apps/web/components/**`·`.github/**` 없음). |

### 인수 시험이 기대하는 export 와 동작(읽어서 뽑은 것)

| 시험 파일 | 쓰는 export | 몸체가 지킬 동작 |
|---|---|---|
| `landing-record.test.ts` | `landing-classify`: `LANDING_BLOB_FIELDS`·`landingPointFor`·`toDataPoint`. `decide`: `LANDING_SKIP_HEADERS`·`landingDecision`. `landing-fetch`: `FetchHandler`·`LandingSink`·`recordLanding`·`withLanding`. `test-support/landing` | `withLanding(handler, { dataset, mode, isLandingHost, log })` 가 안쪽 응답을 같은 객체로 돌려준다. 판정은 `{ checkHost: true, isLandingHost }`. 로그에는 고정 줄과 capture 의 `landing_point` 줄만 남는다 |
| `landing-classify.test.ts` | `PATH_GROUPS`·`SRC_CLASSES`·`UTM_MAX_LENGTH`·`landingPointFor`·`pathGroupOf`·`refHostOf`·`sanitizeUtm` | 4절 위 시나리오 그대로. `pathGroupOf('/en')` 은 `home`·`en` 이고 `/ko/type/x` 는 `type`·`ko` |
| `smoke-landing.test.ts` | `smoke-lib`: `LANDING_SKIP_HEADER`·`landingSkipHeaders`·`newSmokeContext`·`smokeBrowserContextOptions`·`smokeContextOptions`. 서버 쪽 `landingDecision`·`withLanding` | `newSmokeContext(browser)` 가 `browser.newContext` 를 정확히 한 번 `smokeContextOptions()` 와 같은 인자로 부른다. `smoke.mjs` 소스에 `.newContext(` 가 0 개이고 `browser.newPage\|newContext(` 가 0 개다. 전역 `fetch(` 가 있으면 `landingSkipHeaders(` 가 1 개 이상이다 |
| `traffic-report.test.ts` | `traffic-report`: `POST_WINDOW_MS`·`PUBLISHER_HOSTS`·`TrafficArgsError`·`parseTrafficArgs`·`runTrafficReport` | `runTrafficReport({ argv, env, fetch, log, now })` 가 `{ exitCode, requests }` 를 돌려준다. 마지막 로그 줄은 JSON(`record: "traffic_report"`)이고 `unknownPercent` 는 JSON 숫자(50)이다. 사람이 읽는 줄은 `50.0` 이다. 요청하지 않은 게시처(`geeknews`·`x`)의 호스트와 홀로 선 `x` 낱말이 사람 줄에 없어야 한다 |
| `smoke-run.test.ts` | `smoke-lib`: `smokeBrowserContextOptions`·`smokeMarkerHeaders` 외 기존 | `smokeBrowserContextOptions(token, runId).extraHTTPHeaders` 가 `{ "x-crossfate-smoke": "1", ...표지 헤더 }` 이고 토큰이 null 이면 `{ "x-crossfate-smoke": "1" }` 이다 |
| `env.test.ts` | 이미 통과하는 바탕 시험 | 몸체를 채워도 통과(import 가능. 127.0.0.1 서버) |

## 5. 리스크·트레이드오프

- R1 (판정 순서가 시험 두 곳에 걸린다): 인수 시험은 `not_html`·`rsc` 를 둘 다 받는다. 단위 시험이 한 가지로 고정한다. 나중에 순서를 바꾸면 `decide.test.ts` 와 이 문서 A2 를 함께 고친다. 대응: 순서는 `landingDecision` 한 함수 안의 `if` 순서로만 쓴다.
- R2 (쓰기가 응답을 막지 않는다): `recordLanding` 은 동기이고 `writeDataPoint` 는 결과를 기다리지 않는다. 판정은 `status`·`content-type` 헤더와 문자열 비교 몇 번이라 응답 본문 스트림을 건드리지 않는다. 운영 응답 시간은 배포 체크리스트의 실패 관측이 본다. `LANDING_MODE=off` 가 끄는 길이다.
- R3 (공용 심볼 fan-in): graphify skip 사유는 worktree 에서 graphify MCP 가 막혀 있다는 것이다(오케스트레이터 지시). 단일 파일 Grep 으로 확인했다. `hostPolicy.ts` 의 `noindexOffProduction` 은 `worker.ts` 와 `hostPolicy.test.ts` 가 부르고 `isProductionHost` 는 신규 export 다. `smoke-lib.mjs` 의 변경 함수는 `smoke.mjs`·`smoke-lib.test.mjs`·`smoke-marker-wiring.test.mjs`·인수 시험 둘이 쓴다. `newMarkedContext` 는 `smoke.mjs` 안 호출 4곳(108·399·749·968행)이고 셋째 인자 모양이 바뀌는 곳은 108행 하나다. caller 가 5 이하라 batch 분할이나 호환 전략은 필요하지 않다. 모두 hit 가 있는 심볼이라 0건을 근거로 쓰지 않았다.
- R4 (workerd 프리뷰 실측): AGENTS.md 는 런타임을 건드리면 `cf:preview` 에서도 연기 테스트를 돌리라고 한다. batch 4 뒤에 `cd apps/web && corepack pnpm cf:preview` 를 띄워(`~/.ai-config/references/infra/cloudflare-workers.md` 의 포트와 종료 절차를 따른다) 문서 응답이 그대로인지 `curl` 로 보고 `node scripts/smoke.mjs http://localhost:8787` 이 81/81 인지 본다. `analytics_engine_datasets` 를 로컬 프리뷰가 받아들이는지도 여기서 확인된다. 막히면 `spec_gap` 으로 멈춘다(`wrangler.jsonc` 를 `env` 안으로 숨기는 식의 우회는 하지 않는다).
- R5 (Chromium 의 accept-language): `locale` 옵션은 `Accept-Language` 와 `navigator.language` 를 함께 바꾼다. 헤더만 옮기면 앞의 것만 같다. batch 5 에서 커밋하지 않는 일회성 확인을 한다. `node -e` 로 127.0.0.1 서버를 띄워 `newSmokeContext(browser, { "accept-language": "ko-KR" })` 문맥으로 연 페이지가 보낸 `accept-language` 를 읽는다. 결과를 6절 자가검증 기록에 적는다. `ko-KR` 이 아니면 `spec_gap` 으로 멈춘다(시그니처를 넓히지 않는다).
- R6 (개인정보): 데이터 포인트는 일곱 칸 문자열뿐이다. 로그에는 `landing_point` 줄(일곱 칸)과 고정 줄 둘만 남는다. User-Agent·IP·쿠키·경로 아이디는 어디에도 쓰지 않는다.
- R7 (워커가 걸리기 쉬운 곳): (a) `scripts/smoke-marker-wiring.test.mjs` 마지막 시험이 `apps/web` 과 `scripts` 의 시험이 아닌 소스에서 표지 토큰 환경 변수 이름이 든 줄을 정확히 둘로 센다. 새 코드와 주석에 그 이름을 쓰지 않는다. (b) `smoke.mjs` 주석에도 `.newContext(` 글자를 쓰지 않는다(인수 TC-014 가 소스 글을 센다). (c) `fetchGlobal` 의 `headers: { ...smokeMarkerHeaders(markerToken, smokeRunId), ...headers }` 줄은 그대로 둔다(wiring 시험 53~55행이 글자로 견준다). 표지는 `headers` 를 만드는 앞줄에서 더한다. (d) 새 `.ts` 시험은 `noUncheckedIndexedAccess` 와 ESLint 범위 안이라 배열 접근에 `?.` 나 `??` 를 쓴다. (e) `traffic-report.ts` 와 `landing-classify.ts` 는 Node 가 직접 읽는 import 그래프에 든다. `.ts` 확장자 상대 import, `import type`, `enum` 과 매개변수 속성 없음(기존 ops 규칙)을 지킨다.
- R8 (`cf` 보존): 위 남은 위험 첫 항목이다. `cf` 를 따로 복사하는 우회 코드는 넣지 않는다. 체크리스트가 값을 본다.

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
| 1 | V2 충족 · integration `integration_test/acceptance/epic-20261115-2/landing-classify.test.ts` (TC-011 네 시험 green) · unit `apps/web/lib/traffic/__tests__/landing-classify.test.ts` (10개 green). 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green` | skip: worktree 에서 graphify MCP 가 막혀 있다(오케스트레이터 지시). export 시그니처는 base 스텁 그대로이고 몸체만 채웠다 | 판정 순서(share 를 구글 앞으로)·`isInternalHost` 의 점 빼기·utm 자르기 63 으로 줄이기 세 변이를 한 번에 넣어 단위 시험 3개가 red 였고 되돌린 뒤 green | - 테스트: `apps/web/lib/traffic/__tests__/landing-classify.test.ts` ← V2 — 케이스 10개 / 경계값 5(구글 국가 도메인·utm 63·64·65자·내부 호스트·지원하지 않는 언어 접두어·utm 첫 값)·단위 변환 0·판정 순서 4(share 우선·gemini 는 ai·언어 코드 아홉 개 떼기·blobs 칸 순서)·null 빈값 0·화면 동작 0. 합계가 9 라 남는 1(경로 아이디가 칸에 들지 않음)은 결함 종류 다섯 밖이고 task 2절의 개인정보 조건(V2 칸 값)을 고정하려고 뒀다<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 9개는 V2·결함 종류 대응이고 1개(경로 아이디)는 종류 밖이라 근거를 위에 적었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부 충족 · unit `apps/web/server/landing/__tests__/decide.test.ts` 6개·`production-host.test.ts` 2개 green(기존 `hostPolicy.test.ts` 도 green). V1 의 integration(TC-008 의 `landingDecision` 단언)은 `withLanding` 몸체가 있는 batch 3 뒤에 함께 돌린다(impl 문서 3절 약속). 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green` | `hostPolicy.ts` 는 `isProductionHost` 신규 export 하나뿐이고 `noindexOffProduction` 시그니처·동작은 그대로다. caller 수는 graphify MCP 가 worktree 에서 막혀 skip, `noindexOffProduction` 의 caller 는 impl 문서 R3 가 Grep 으로 `worker.ts` 와 `hostPolicy.test.ts` 둘로 확인했다 | `isVerifiedBot` 의 빈 카테고리 제외 빼기·표지 판정을 봇 판정 앞으로 옮기기·`isProductionHost` 의 소문자 변환 빼기 세 변이를 한 번에 넣어 시험 4개가 red 였고 되돌린 뒤 green | - 테스트: `apps/web/server/landing/__tests__/decide.test.ts` ← V1 — 케이스 6개 / 경계값 2(빈 verifiedBotCategory·204/304/XHTML)·단위 변환 0·판정 순서 2(까닭 우선순위·checkHost 거짓일 때 호스트 안 봄)·null 빈값 2(읽지 못하는 Referer·표지 헤더의 빈 값)·화면 동작 0<br>- 테스트: `apps/web/server/landing/__tests__/production-host.test.ts` ← V1 — 케이스 2개 / 경계값 1(호스트 대소문자·하위 호스트)·판정 순서 0·null 빈값 0·같은 집합 1(`noindexOffProduction` 과 불일치 방지, 판정 일관성)<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V1·결함 종류 대응(production-host 의 같은 집합 1개는 경계값 쪽으로 센다)<br>- 주석 문체: 직역·의인화·자리 0건<br>- 계획과 다른 점: 204 는 원문(상태 200~299, `text/html` 로 시작)대로 상태 판정을 통과한다. 시험은 실제 204 처럼 `content-type` 없는 응답이 `not_html` 로 빠지는 것만 고정하고 204 에 `text/html` 이 붙은 경우는 단언하지 않는다 |
| 3 | V1 충족 · integration `integration_test/acceptance/epic-20261115-2/landing-record.test.ts` (TC-008·009·010 green) · unit `apps/web/server/landing/__tests__/landing-fetch.test.ts` 9개 green. V2 integration `landing-classify.test.ts`(TC-011)와 `env.test.ts` 도 같은 실행에서 green. 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green` | skip: worktree 에서 graphify MCP 가 막혀 있다. `landing-fetch.ts` 의 export 는 base 스텁과 시그니처가 같고 몸체만 채웠다. 이 파일을 부르는 곳은 아직 시험뿐이다(`worker.ts` 연결은 batch 4) | `capture` 모드가 호스트를 보게 바꾸기·`dataset: null` 이 env 바인딩에 밀리게 바꾸기·모르는 모드 로그를 한 번만 내는 표시 지우기 세 변이를 한 번에 넣어 단위 시험 3개가 red 였고 되돌린 뒤 green | - 테스트: `apps/web/server/landing/__tests__/landing-fetch.test.ts` ← V1 — 케이스 9개 / 경계값 1(모르는 값과 빈값의 모드 경계)·단위 변환 0·판정 순서 2(`dataset: null` 이 env 바인딩보다 앞섬·off 와 prod 바인딩 없음이 쓰기보다 앞섬)·null 빈값 4(바인딩 없음·capture 의 null dataset·overrides 없이 env 만·off 에서 invalid 줄 없음)·화면 동작 0. 합계가 7 이라 남는 2(안쪽 reject 전달·log 가 던져도 안 던짐)는 결함 종류 다섯 밖이지만 task V1 의 쓰기가 응답을 막지 않는다는 조건이라 뒀다<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 7개는 V1·결함 종류 대응이고 2개(안쪽 reject 전달·log 던짐)는 종류 밖이라 근거를 위에 적었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V5 일부 충족 · static `apps/web/server/landing/__tests__/worker-wiring.test.ts` 3개 green(`withLanding` 한 곳·`analytics_engine_datasets` 맨 위 한 곳과 `env.dev` 에 없음). CIC-0001 다섯 명령은 전체 래퍼로 green(끝 줄 `GATE_VERIFY_RESULT=green checks=5`). 고친 `.mjs` 시험 두 개의 `it` 수 비교는 batch 5 몫이라 V5 는 batch 5 뒤에 마무리한다. `cf:preview` 실측(R4)은 이 batch 에서 돌리지 않았다(미확인) | skip: worktree 에서 graphify MCP 가 막혀 있다. `worker.ts` 는 export 가 `default worker` 하나이고 시그니처 `fetch(request, env, ctx)` 의 env·ctx 타입만 좁혔다. 호출하는 쪽은 Cloudflare 런타임뿐이다 | 처리기 호출을 `withLanding` 없이 `handler.fetch` 로 되돌리고 `env.dev` 에 바인딩을 더하는 두 변이를 한 번에 넣어 시험 2개가 red 였고 되돌린 뒤 green | - 테스트: `apps/web/server/landing/__tests__/worker-wiring.test.ts` ← V5 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1(감싼 곳과 색인 막기 헤더의 안팎 순서)·null 빈값 0·화면 동작 0. 합계가 1 이라 남는 2(바인딩 한 곳과 위치·`env.dev` 에 없음)는 결함 종류 다섯 밖이지만 task V5 가 바인딩 위치를 명시해서 뒀다<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 1개는 V5·판정 순서 대응이고 2개는 종류 밖이라 근거를 위에 적었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 충족 · integration `integration_test/acceptance/epic-20261115-2/smoke-landing.test.ts` (TC-014 아홉 시험 green) · `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` (TC-003 green) · unit `apps/web/server/landing/__tests__/smoke-headers.test.ts` 5개 green · `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` green. static: `scripts/smoke.mjs` 에 Grep `\.newContext\s*\(` 0 줄, `newSmokeContext\(` 1 줄(helper 안), `landingSkipHeaders\(` 1 줄(`fetchGlobal`). `scripts-smoke-mjs-db` 의 `backfill.test.ts`(TC-008)·`result-counts.test.ts`(TC-006 등 둘)는 이 batch 와 상관없는 스텁(`backfill-smoke-markers.ts` 등)이라 base 와 같은 red 로 본다(파일 단위 확인, base 에서 직접 돌려 대조하지는 못함). V5 일부 충족 · 전체 래퍼 끝 줄 `GATE_VERIFY_RESULT=red`(`usd-reference-pages.test.tsx` 한 건이 `Unexpected end of JSON input`. 같은 파일 단독 재실행은 `GATE_PARTIAL_RESULT=green` 이라 AGENTS.md 의 간헐 실패로 가름). typecheck·lint·build 는 ok. 두 `.mjs` 시험의 `it` 수는 늘리거나 줄이지 않았다. R5(Chromium 이 `extraHTTPHeaders` 의 `accept-language` 를 보내는지)는 Node 직접 실행이 권한으로 막혀 미확인 | skip: worktree 에서 graphify MCP 가 막혀 있다. `smoke-lib.mjs` 의 `smokeBrowserContextOptions` 는 시그니처가 같고 값에 `x-crossfate-smoke` 한 칸이 더해졌다. `stripSmokeHeadersForOrigin` 도 시그니처가 같다. `newMarkedContext` 의 셋째 인자가 `options`(Playwright 옵션)에서 `extra`(헤더 객체)로 바뀌지만 호출은 `smoke.mjs` 안 4곳이고 모양이 바뀌는 곳은 108행 하나다(impl 문서 R3 와 같다) | 두 변이를 한 번에 넣었다. `stripSmokeHeadersForOrigin` 이 `x-crossfate-smoke` 를 안 빼게 하고 `smokeBrowserContextOptions` 가 `smokeContextOptions` 를 안 거치게 해서 시험 3개가 red 였고 되돌린 뒤 green | - 테스트: `apps/web/server/landing/__tests__/smoke-headers.test.ts` ← V4 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(토큰 null 일 때 두 함수가 같은 값을 냄)·화면 동작 0. 합계가 1 이라 남는 4(서버 목록과 값 동기·다른 origin 에서 헤더 빼기·같은 origin 에서 객체 그대로·extra 헤더를 표지와 함께 한 번 넘김)는 결함 종류 다섯 밖이지만 task V4 가 두 파일(서버 `LANDING_SKIP_HEADERS` 와 연기 테스트 `LANDING_SKIP_HEADER`)이 같은 값이어야 한다고 정해서 뒀다<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개. 계획 문서의 넷째 이름 "stripSmokeHeadersForOrigin 은 다른 origin 에서 ... 빼고 같은 origin 이면 ... 그대로 낸다"는 결과가 둘이라(빼기와 그대로 내기) 판정표대로 둘로 나눴다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 일부 충족 · integration `integration_test/acceptance/epic-20261115-2/traffic-report.test.ts` 에서 TC-013 인자 오류 시험 1개만 green(나머지 4개는 셈·실행 몸체가 스텁이라 red 로 두 번째 실행에서 확인, batch 7·8 몫) · unit `apps/web/server/metrics/__tests__/traffic-report-input.test.ts` 15개 green. 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green`(단위 시험만 고른 실행). V3 의 나머지(셈·출력·실행 단위 시험)는 batch 7·8 에서 쓴다 | skip: worktree 에서 graphify MCP 가 막혀 있다. `traffic-report.ts` export 는 base 스텁과 시그니처가 같고 몸체만 채웠다. 호출하는 곳은 ops 진입점(batch 8)과 시험뿐이다 | 가중치 읽기를 `interval !== null ? interval : 1` 로 바꾸고 `from > to` 를 `from >= to` 로 바꾸는 두 변이를 한 번에 넣어 단위 시험 2개가 red 였고 되돌린 뒤 green | - 테스트: `apps/web/server/metrics/__tests__/traffic-report-input.test.ts` ← V3 — 케이스 15개 / 경계값 3(같은 날 받기와 하루 늦으면 던지기·없는 날짜 2026-02-30·가중치 0 과 1 과 20)·단위 변환 3(오프셋 시각 읽기·초 정수 둘로 넣기·숫자 문자열 ts 와 가중치)·판정 순서 1(덮어쓰기 주소가 계정보다 앞)·null 빈값 4(--to 없음·빈 덮어쓰기·덮어쓰기와 계정 둘 다 없음·data 목록 없음)·화면 동작 0. 합계가 11 이라 남는 4(모르는 플래그·--post 의 = 없음·ts 가 숫자가 아님·src_class 가 글이 아님)는 결함 종류 다섯 밖이지만 task V3 가 잘못된 인자를 `TrafficArgsError` 로 던지고 본문 꼴 오류를 종료 1 로 끝낸다고 정해서 뒀다<br>- 테스트 이름: 제목 15개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 15개 = 케이스 15개, 11개는 V3·결함 종류 대응이고 4개는 종류 밖이라 근거를 위에 적었다. `it.each` 의 두 묶음은 입력마다 따로 센다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 일부 충족 · unit `apps/web/server/metrics/__tests__/traffic-report-build.test.ts` 13개 green(입력부 시험과 같이 돌려 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green`). integration TC-012 의 셈·출력 단언은 `runTrafficReport` 몸체가 있는 batch 8 뒤에 돌린다. V3 의 실행 단위 시험은 batch 8 몫 | skip: worktree 에서 graphify MCP 가 막혀 있다. `buildTrafficReport`·`formatTrafficReport` 는 base 스텁과 시그니처가 같고 몸체만 채웠다. 호출하는 곳은 `runTrafficReport`(batch 8)와 시험뿐이다 | 게시 창 끝을 포함(`>=` 를 `>` 로)·unknown 비율 반올림을 내림으로 바꾼 두 변이를 한 번에 넣어 시험 2개가 red 였고 되돌린 뒤 green. 기간 끝(`at >= endExclusive` 를 `>` 로)도 바꿨으나 주 번호 범위 검사(`week === undefined`)가 같은 줄을 걸러 시험이 red 가 되지 않았다. 동치 변이라 지우지 않는다 | - 테스트: `apps/web/server/metrics/__tests__/traffic-report-build.test.ts` ← V3 — 케이스 13개 / 경계값 5(주 경계 자정 앞뒤·기간 시작과 끝 앞뒤·마지막 주 end·소수 한 자리 반올림·게시 창 반열림)·단위 변환 2(KST 오프셋 글로 쓰기·사람 줄 소수 한 자리와 JSON 숫자)·판정 순서 0·null 빈값 2(전체 0 의 null 비율·게시처를 주지 않은 출력)·화면 동작 0. 합계가 9 라 남는 4(가중 합산·출처 나눔 정렬·referral 호스트 목록·기간 밖 게시 창)는 결함 종류 다섯 밖이지만 task V3 가 가중 주별 표·출처 나눔 정렬·게시 창을 정해서 뒀다<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개, 9개는 V3·결함 종류 대응이고 4개는 종류 밖이라 근거를 위에 적었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V3 충족 · integration `integration_test/acceptance/epic-20261115-2/traffic-report.test.ts` (TC-012 둘·TC-013 셋 모두 green. 래퍼 끝 줄 `GATE_PARTIAL_RESULT=green`) · unit `traffic-report-input/build/run/entry.test.ts` 15+13+8+1 개 green. 전체 래퍼 끝 줄 `GATE_VERIFY_RESULT=green checks=5`(설치·단위 시험·typecheck·lint·build). 시험 서버 밖 주소로 나간 요청이 없는지는 따로 재지 않았다. 인수 시험은 `TRAFFIC_REPORT_SQL_URL` 로 127.0.0.1 을 가리키고 단위 시험은 fetch 대역을 쓴다 | skip: worktree 에서 graphify MCP 가 막혀 있다. `runTrafficReport` 는 base 스텁과 시그니처가 같고 몸체만 채웠다. ops 진입점 `main` 은 base 와 시그니처가 같다. 호출하는 곳은 진입점과 시험뿐이다 | 응답 줄 수 검사를 `>=` 에서 `>` 로·fetch 오류 줄에 오류 문구 붙이기·계정 빈 문자열 검사 지우기 세 변이를 한 번에 넣어 단위 시험 3개가 red 였고 되돌린 뒤 green. 처음에는 계정 빈 문자열 변이가 걸리지 않았다(계정이 비면 `sqlUrlFor` 가 null 이라 같은 검사가 겹쳤다). 시험 서버 주소와 토큰이 있고 계정만 빈 경우를 더해 걸리게 했다 | - 테스트: `apps/web/server/metrics/__tests__/traffic-report-run.test.ts` ← V3 — 케이스 8개 / 경계값 1(응답 줄 10000 개와 9999 개)·단위 변환 0·판정 순서 0·null 빈값 4(계정 빈 문자열·토큰 없음·시험 서버 주소만 있음·본문에 data 없음)·화면 동작 0. 합계가 5 라 남는 3(인자 오류의 fetch 0 번·HTTP 403 의 상태와 오류 코드만 적기·fetch 오류에 든 토큰을 적지 않기)은 결함 종류 다섯 밖이지만 task V3 가 자격 없음은 요청 0·종료 코드 0 아님이고 토큰은 어느 줄에도 적지 않는다고 정해서 뒀다<br>- 테스트: `apps/web/server/metrics/__tests__/traffic-report-entry.test.ts` ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 결함 종류 밖이지만 ops 스크립트를 Node 로 직접 읽을 때 import 그래프가 풀리는지는 이 시험이 처음 확인한다(`apps/web/scripts/ops/__tests__/node-entry.test.ts` 와 같은 이유)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 5개는 V3·결함 종류 대응이고 4개는 종류 밖이라 근거를 위에 적었다. `it.each` 한 묶음은 입력마다 따로 센다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 9 | | | | |

## N. Notes

- 구현 힌트(워커가 다시 찾지 않도록):
  - `landingDecision` 이 읽는 것: `request.method`, `request.headers`(`referer`·`rsc`·`next-router-prefetch`·`user-agent`·표지 둘), `new URL(request.url)`(`pathname`·`searchParams` 의 `_rsc`·`hostname`), `(request as { cf?: { botManagement?: { verifiedBot?: boolean }; verifiedBotCategory?: string } }).cf`, `response.status`, `response.headers.get("content-type")`. 응답 본문은 건드리지 않는다.
  - `recordLanding` 은 `mode === "prod"` 일 때만 `checkHost: true` 다. `capture` 는 호스트를 건너뛰고 바인딩 대신 `landing_point ${JSON.stringify(point)}` 한 줄을 낸다. `off` 는 즉시 반환한다. 판정·분류·쓰기·로그 전부를 한 `try` 로 감싸고 `catch` 안의 `log` 도 한 번 더 감싼다.
  - `withLanding` 기본 deps: `dataset` 은 `overrides.dataset !== undefined ? overrides.dataset : (env.LANDING ?? null)`. `mode` 는 `overrides.mode ?? landingModeOf(env.LANDING_MODE)`. 호스트 판정은 `isProductionHost`. `log` 는 `console.log`. 호스트 판정에 넘기는 값은 `new URL(request.url).hostname` 이다. 모르는 모드 판정은 `landingModeOf(raw) === "off" && raw !== "off"`.
  - `pathGroupOf` 는 첫 마디가 `SUPPORTED_LOCALES` 에 있으면 언어로 떼고(대소문자 그대로 비교) 없으면 `ko` 다. 남은 첫 마디가 비면 `home`. `system` 과 `compare` 는 `system`. 경로 아이디가 칸에 들어가는 곳이 없다.
  - 보고 스크립트: 기간은 `parseIsoWithOffset(`${from}T00:00:00+09:00`)` 부터 `to` 다음 날 자정(+86_400_000ms. KST 는 서머타임이 없다) 앞까지다. 주 번호는 `Math.floor((at - 시작) / 604_800_000)`. 비율은 `Math.round((unknown * 1000) / total) / 10` 으로 정수 산술을 먼저 한다. 사람이 읽는 줄은 `toFixed(1)`. `posts` 의 `at` 은 JSON 에서 `formatKst` 문자열로 낸다. 조회 범위는 `min(기간 시작, 모든 게시 시각)` 부터 `max(기간 끝, 게시 시각 + POST_WINDOW_MS)` 까지이고 넣는 값은 `Math.floor(ms / 1000)` 정수 둘뿐이다. 오류 줄에 토큰과 요청 본문을 적지 않는다(`traffic_report_failed status=<N> codes=<코드들>`).
  - 사람이 읽는 줄은 첫 줄 기간과 실행 시각, 주 행 표, 기간 합계, 출처 나눔, 게시처 줄 순이고 JSON 한 줄이 마지막이다. 게시처 줄은 요청한 게시처만 적는다.
- 배포 체크리스트 모양: 항목마다 `상태 | 확인 시각 | 근거` 칸을 두고 상태는 모두 「미확인」으로 적는다. 게시 글 본문(ADR-0034 2.6)은 이 저장소에 없다. 체크리스트에는 표지 단 링크 셋(`https://crossfate.app/?utm_source=<disquiet|geeknews|x>&utm_medium=post&utm_campaign=maker`)을 적고 글은 "ADR-0034 2.6 원문(Product 저장소)에서 가져온다"고만 적는다. `cf:preview` 의 `LANDING_MODE=capture` 대안(`.dev.vars`)과 운영 요청 `cf` 칸 확인을 항목으로 둔다. frontmatter 는 `~/.ai-config/templates/_frontmatter.md` 에 맞는 doc-type 이 없으면 두지 않는다.
- 운영 배포·바인딩 적용·게시·기준선 기록·`LANDING_MODE` 환경 값 설정은 사람이 한다. 이 task 는 어느 것도 실행하지 않는다.
