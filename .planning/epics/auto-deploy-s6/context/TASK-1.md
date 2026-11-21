# TASK-1 설계 사본

워커가 읽는 ADR-0043 사본과 TC 원문이다. 시그니처 전문은 `context/TASK-0a.md` 3절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0043-source-release-runner.md | d18d40c1d3f1a3fc9a134338c7ac3b249a002d37 |
| epics/auto-deploy-s6/test-plan.md | 3950a7b6b911235633ea15d55e287fc483b6a254 |

## 1. ADR-0043 2.3 사전 점검(원문)

> - `checkDeployCredentials` 가 둘을 본다. 「wrangler 인증」: 환경에 `CLOUDFLARE_API_TOKEN` 이 비어 있지 않거나 `ReleaseTarget.whoami()` 가 참(wrangler 로그인 상태)이다. 「계정 id」: 환경에 `CLOUDFLARE_ACCOUNT_ID` 가 비어 있지 않거나 `apps/web/wrangler.jsonc` 에 `account_id` 가 있다.
> - 하나라도 없으면 `deploy_doctor missing=<이름>` 줄을 빠진 항목마다 내고 종료 코드 2 로 끝난다. 빌드와 미리보기 배포를 시작하지 않는다(`deployPreview` 호출 0번).
> - 권한 범위(Workers 쓰기·D1 쓰기)는 미리 보지 않는다.

## 2. ADR-0043 2.4 스모크 판정(원문)

> - 스모크가 보는 것(`SmokeObservations`): 홈 `/`, 만든 결과의 결과 화면, 그 결과의 상세 결제 화면 세 곳의 응답 상태와, 결제 화면에 구매 버튼(`CHECKOUT_PURCHASE_BUTTON_KEY` 의 `data-ux-key` 요소)이 보이는지다. 브라우저가 미리보기 출처를 벗어나면 그 화면은 응답 없음으로 센다.
> - 판정(`evaluateSmoke`, 순수 함수): 확인 넷을 이 순서로 낸다. 「홈」·「결과 화면」·「결제 화면」 은 응답이 없거나 상태가 500 이상이면 실패, 「결제 화면 구매 버튼」 은 버튼이 보이지 않으면 실패다. 결과를 만들지 못해 결제 화면을 열지 못한 경우도 버튼이 보이지 않은 것이라 넷째 확인이 실패한다.
> - 운영 드라이버(`createBrowserSmokeDriver`)는 기존 연기 테스트(`scripts/smoke.mjs`)와 같은 Playwright 기동·입력 단계를 쓴다. 인수 시험은 대역 드라이버로 관측값을 주고 판정과 차례를 본다. 브라우저 드라이버 자체는 CI 에서 돌지 않는다.

## 3. ADR-0043 2.6 감시(원문 발췌)

> - 감시: 운영 주소의 `WATCH_PATHS` 를 `WATCH_INTERVAL_MS`(30초)마다 한 바퀴씩 `WATCH_WINDOW_MS`(10분) 동안 읽는다. 읽기 요청만 보낸다. 운영 5xx 비율은 그 감시 요청 가운데 응답이 없거나 상태가 500 이상인 요청의 비율이다(`serverErrorRatio`).
> - 감시 상한: `WATCH_MAX_5XX_RATIO` 0.05. 바퀴가 끝날 때마다 보고, 요청이 `WATCH_MIN_REQUESTS`(6) 이상이고 비율이 상한을 넘으면 창이 끝나기를 기다리지 않고 되돌린다(`breached`). 경로 하나가 계속 5xx 면 첫 두 바퀴(1분) 안에 넘는다.

`watchProduction` 은 되돌리지 않는다(되돌림은 TASK-2 의 `runRelease`). 결과(`WatchResult`)만 낸다. 바퀴 사이에 `sleep(WATCH_INTERVAL_MS)` 를 부르고 `clock.now()` 로 표본 시각을 적는다. 창이 끝나면 `endedAt` 을 적고 끝낸다.

## 4. ADR-0043 2.7 기록과 배포 리포트(원문)

> - 기록 둘은 JSON 한 줄(`record` 칸이 이름)이고 GA4 로 보내지 않는다.
> - `release_deployed`: 배포 차례가 끝날 때(어느 꼴이든) 한 번. 병합 커밋·병합 커밋 시각·미리보기 스모크 통과 시각·운영 반영 끝 시각·사람 승인 기록 수·끝난 꼴·실패 단계·실패한 확인·단계별 끝난 시각을 싣는다. `on_time` 은 끝난 꼴이 `live` 이고 사람 승인 기록 수가 0 이고 병합 커밋 시각부터 운영 반영 끝 시각까지가 `ON_TIME_LIMIT_SECONDS`(600) 이하일 때만 `yes` 다. 사전 점검에서 멈춘 차례도 이 기록을 쓴다.
> - `release_migration_applied`: 미적용 이관이 있던 차례에서 이관 단계가 끝날 때 한 번. `sequence` 는 `unbookmarked`(북마크 없이 적용된 이관이 있다) → `violation`(그 병합 커밋의 코드가 이관 단계 시작 때 이미 운영 활성 배포다) → `halted`(적용하지 못한 이관이 남았다) → `clean` 순으로 먼저 맞는 값이다.
> - 배포 리포트 줄(`renderReleaseReport`): 「병합 커밋 시각」·「미리보기 스모크 통과 시각」·「되감기 지점 기록 시각」·「북마크 값」·「적용한 이관」·「이관 적용 시각」·「운영 반영 끝 시각」·「사람 승인 기록 수」·「끝난 꼴」 을 이 순서로 내고, 멈췄으면 「실패 단계」·「실패한 확인」·「실패한 이관」·「사유」, 되돌렸으면 「돌린 시각」·「스스로 되돌림: 예」·「되감기 명령(사람이 정한다)」 을 더한다. 없는 값은 「없음」 이다. 줄 꼴은 `- <표지>: <값>`.
> - 비밀: 실행기가 로그·기록·리포트 줄에 쓰는 모든 글은 `redactSecrets` 를 거친다. `CLOUDFLARE_API_TOKEN` 값이 어디에도 남지 않는다.

## 5. ADR-0043 2.8 저장소 규칙(원문)

> - Source 루트 `AGENTS.md` 에서 「운영 배포와 운영 D1 반영은 사용자 승인 뒤」 를 정한 2026-09-25 규칙 문장을 지우고 그 자리에 「2026-11-18 결정」 머리와 `AGENTS_RELEASE_RULES` 의 네 문장을 글자 그대로 적는다.
> - 시험이 같은 글자로 보게 규칙 문장과 지운 문장을 상수로 둔다. `checkAgentsRules(text)` 가 공백을 접어 견준다.
> - AGENTS.md 의 다른 곳에 같은 규칙을 되풀이한 문장(배포 절차 안내 등)이 있으면 같은 PR 에서 새 규칙에 맞게 고친다.

S4a 주: 지금 AGENTS.md 「배포」 절 117행이 옛 규칙 문장(`AGENTS_RETIRED_RULE`)이고 112행(「운영 적용은 사용자 승인 뒤 이 순서로 한다 …」)이 되풀이한 문장이다. 112행은 「S6 밖에서 손으로 돌 때」 로 범위를 좁히고 순서 안내는 남긴다. 2.8 의 「2026-11-18 결정」 머리는 117행 자리에 둔다. 규칙 문장 넷은 `AGENTS_RELEASE_RULES` 와 글자가 같아야 한다.

## 6. TC 원문(테스트 계획 2절)

### TC-auto-deploy-s6-008 저장소 루트 AGENTS.md 에 2026-09-25 규칙 문장이 없고 2026-11-18 결정과 규칙 넷이 있다
verifies: AC-auto-deploy-s6-008; oracle: integration

- 전제: `AGENTS_RULES_DECIDED_ON` 이 `2026-11-18` 이고 `AGENTS_RELEASE_RULES` 의 네 문장이 ADR-0043 6절에 적힌 글자와 같은지 먼저 본다(테스트 파일에 네 문장을 글자로 적어 견준다). `AGENTS_RETIRED_RULE` 이 빈 글이 아니다. 저장소 루트 `AGENTS.md` 는 테스트 파일 위치에서 `new URL('../../../AGENTS.md', import.meta.url)` 로 읽는다(`process.cwd()` 에 기대지 않는다).
- 동작: `r = checkAgentsRules(text)` 를 부른다. 따로 `text` 의 공백을 한 칸으로 접은 글 `flat` 을 만든다. 대조로 `checkAgentsRules` 를 지어낸 글 셋으로 부른다: (가) `AGENTS_RETIRED_RULE` 한 문단뿐인 글, (나) `2026-11-18 결정` 머리와 네 문장을 문장 가운데에서 줄을 바꾸고 공백을 여럿 넣어 적은 글, (다) (나)에서 `AGENTS_RELEASE_RULES[2]` 만 뺀 글.
- 관측 결과: `r` 이 `{ retiredPresent: false, datePresent: true, missingRules: [] }` 다. `flat` 에 `2026-11-18` 과 네 문장이 각각 들어 있고 공백을 접은 `AGENTS_RETIRED_RULE` 은 들어 있지 않다. 대조 (가) 는 `retiredPresent` true, `datePresent` false, `missingRules` 길이 4 다. (나) 는 `retiredPresent` false, `datePresent` true, `missingRules` `[]` 다. (다) 는 `missingRules` 길이 1 이고 `AGENTS_RELEASE_RULES[missingRules[0]]` 이 뺀 문장이다.

### TC-auto-deploy-s6-009 스모크 판정은 확인 넷을 정한 순서로 내고 5xx·응답 없음·구매 버튼 없음만 실패로 본다
verifies: AC-auto-deploy-s6-005; oracle: integration

- 전제: `SMOKE_CHECK_LABELS_KO` 가 `home` `홈`, `result` `결과 화면`, `checkout` `결제 화면`, `checkout_purchase_button` `결제 화면 구매 버튼` 인지 먼저 본다. 기준 관측값 `ok` = 세 화면 `status` 200, `purchaseButtonVisible` true.
- 동작: `evaluateSmoke` 를 `ok` 와, `ok` 에서 한 곳만 바꾼 관측값으로 부른다: 구매 버튼 false / 홈 500 / 홈 404 / 홈 499 / 결과 화면 null / 결제 화면 502 / 결제 화면 null 과 구매 버튼 false 를 함께.
- 관측 결과: 모든 경우 길이 4 이고 `id` 순서가 `home`·`result`·`checkout`·`checkout_purchase_button` 이다. `ok` 는 넷 모두 `ok` true 다. 구매 버튼 false 는 넷째만 false 다. 홈 500 은 첫째만 false, 홈 404·499 는 넷 모두 true 다. 결과 화면 null 은 둘째만 false, 결제 화면 502 는 셋째만 false 다. 마지막 경우는 셋째와 넷째가 false 이고 처음 실패한 확인이 `checkout` 이다.

### TC-auto-deploy-s6-010 운영 감시는 정한 창과 간격으로 읽고 최소 요청 수 뒤 5xx 비율이 상한을 넘을 때만 창이 끝나기 전에 멈춘다
verifies: AC-auto-deploy-s6-006; oracle: integration

- 전제: `WATCH_WINDOW_MS` 600000, `WATCH_INTERVAL_MS` 30000, `WATCH_MAX_5XX_RATIO` 0.05, `WATCH_MIN_REQUESTS` 6 이고 `WATCH_PATHS` 가 `/` 를 담은 셋 이상(N 개)인지 먼저 본다. 대역: 시각 `t` 를 쥔 `clock`(`now()` 가 `new Date(t)`), `t` 를 받은 만큼 앞으로 옮기고 받은 값을 모으는 `sleep`, 받은 주소를 모으고 규칙대로 상태를 답하는 `probe`. `origin` 은 `https://prod.test` 다.
- 동작: `serverErrorRatio` 를 빈 목록, 200 열아홉에 500 하나, `[500, null, 200, 200]`, `[499, 404, 200]` 으로 부른다. `watchProduction` 을 `probe` 규칙 넷으로 부른다: (가) 늘 200, (나) `/` 만 늘 500, (다) 늘 null, (라) `/` 의 열다섯째 요청만 500 이고 나머지는 200.
- 관측 결과: 비율은 차례로 0, 0.05, 0.5, 0 이다. (가) 는 `breached` false, `breachedAt` null, `serverErrors` 0, `ratio` 0 이고 `requests` 가 `probe` 가 받은 요청 수와 같으며 N 의 배수이고 `requests / N` 이 19 이상 21 이하다. 받은 주소가 모두 `origin` 에 `WATCH_PATHS` 의 경로를 붙인 것이고 `sleep` 이 받은 값의 합이 `WATCH_WINDOW_MS` 이하다. (나) 는 `breached` true, `breachedAt` 이 null 이 아니고 `requests` 가 6 이상 `2 × N` 이하이며 `ratio` 가 0.05 보다 크다. (다) 는 `breached` true 다. (라) 는 `breached` false 이고 `serverErrors` 1 이다(그 바퀴 끝의 요청이 45 이상이라 비율이 상한 아래다). 어느 경우도 실제 시간을 기다리지 않는다.

### TC-auto-deploy-s6-011 사전 점검은 wrangler 인증과 계정 id 를 따로 보고 빠진 항목을 정한 순서와 이름으로 낸다
verifies: AC-auto-deploy-s6-007; oracle: integration

- 전제: `T` = `token-test-0123456789`, `A` = `acct-test`. `deps` 는 `{ whoami: async () => <값>, configAccountId: <값> }` 이다.
- 동작: `checkDeployCredentials(env, deps)` 와 `formatDoctor(result)` 를 여섯 경우로 부른다: (1) `{ CLOUDFLARE_API_TOKEN: T, CLOUDFLARE_ACCOUNT_ID: A }`·whoami false·null, (2) `{}`·false·null, (3) `{ CLOUDFLARE_API_TOKEN: '', CLOUDFLARE_ACCOUNT_ID: '' }`·false·null, (4) `{ CLOUDFLARE_ACCOUNT_ID: A }`·false·null, (5) `{ CLOUDFLARE_API_TOKEN: T }`·false·null, (6) `{}`·true·`acct-from-config`.
- 관측 결과: (1)·(6) 은 `{ ok: true, missing: [] }` 이고 줄이 `['deploy_doctor ok']` 다. (2)·(3) 은 `ok` false, `missing` `['wrangler 인증', '계정 id']` 이고 줄이 `['deploy_doctor missing=wrangler 인증', 'deploy_doctor missing=계정 id']` 다(빈 값은 없는 것이다). (4) 는 `missing` `['wrangler 인증']`, (5) 는 `['계정 id']` 다. 어느 줄에도 `T` 가 없다.

### TC-auto-deploy-s6-012 기록의 on_time 과 sequence 가 정한 경계와 순서로 서고 리포트 줄이 정한 표지 순서로 나온다
verifies: AC-auto-deploy-s6-001, AC-auto-deploy-s6-002; oracle: integration; observes: EVT-auto-deploy-s6-01, EVT-auto-deploy-s6-02

- 전제: `ON_TIME_LIMIT_SECONDS` 가 600 인지 먼저 본다. `M0` = `2026-11-19T00:00:00.000Z`. 기록 대상은 6절 `ReleaseDeployedRecord`·`ReleaseMigrationRecord` 의 칸을 모두 채워 테스트 파일에 글자로 적은 것 셋이다: 끝까지 간 차례(`live`, 이관 `[M_DROP, M_ADD]` `clean`), 이관에서 멈춘 차례(`halted`, `failedStep` `이관 적용`, `failed` `M_ADD`), 스스로 되돌린 차례(`self_rollback`, `rolledBackAt` 있음).
- 동작: (1) `onTime` 을 `mergeCommitAt` `M0` 에 대해 `live`·승인 0·`prodLiveAt` `M0` + 600초 / `live`·0·`M0` + 601초 / `live`·승인 1·`M0` + 60초 / `halted`·0·`M0` + 60초 / `self_rollback`·0·`M0` + 60초 / `rollback_failed`·0·`M0` + 60초 / `live`·0·`prodLiveAt` null 로 부른다. (2) `migrationSequence` 를 `{ rewindPoint, pending, applied, codeAlreadyLive }` 일곱으로 부른다: `bm`·`[M_DROP, M_ADD]`·`[M_DROP, M_ADD]`·false / `bm`·둘·`[M_DROP]`·false / null·둘·`[]`·false / null·둘·`[M_DROP]`·false / `bm`·둘·둘·true / null·둘·`[M_DROP]`·true / `bm`·둘·`[M_DROP]`·true. (3) 세 차례마다 `formatRecordLine` 과 `renderReleaseReport(deployed, migration)` 을 부르고 끝까지 간 차례는 `renderReleaseReport(deployed, null)` 도 부른다.
- 관측 결과: (1) 차례로 `yes`·`no`·`no`·`no`·`no`·`no`·`no`. (2) 차례로 `clean`·`halted`·`halted`·`unbookmarked`·`violation`·`unbookmarked`·`violation`. (3) `formatRecordLine` 은 줄바꿈 없는 한 줄이고 JSON 으로 읽으면 넣은 기록과 깊게 같다. 리포트는 모든 줄이 `- <표지>: <값>` 꼴이고 첫 아홉 줄의 표지가 「병합 커밋 시각」·「미리보기 스모크 통과 시각」·「되감기 지점 기록 시각」·「북마크 값」·「적용한 이관」·「이관 적용 시각」·「운영 반영 끝 시각」·「사람 승인 기록 수」·「끝난 꼴」 순서다. 이관 기록이 null 이면 「북마크 값」·「적용한 이관」·「이관 적용 시각」 값이 `없음` 이다. 멈춘 차례는 `- 실패 단계: 이관 적용` 줄과 「실패한 이관」 값 `M_ADD` 가 더 있고, 되돌린 차례는 「돌린 시각」 줄과 `- 스스로 되돌림: 예` 줄이 더 있다.
