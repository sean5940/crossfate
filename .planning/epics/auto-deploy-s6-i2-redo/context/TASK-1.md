# TASK-1 설계 사본

시그니처 원문은 `context/TASK-0a.md` 2절이다. 시험 공통 규칙(이관 이름·`runWorld` 도우미·리포트 줄 읽기)은 `context/TASK-0d.md` 2절이다.
인용 안의 「발견 TASK-n」 과 「TASK-2 가 정한 대로」 는 앞 증분 auto-deploy-s6 의 task 번호다. 이 에픽 task 가 아니다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0058-release-records-and-carried-merges.md | caddc5e02164b7e5b8e5703ce45970eacbc7b1ee |
| epics/auto-deploy-s6-i2-redo/test-plan.md | 6cf577a6010b1fdbcc18c87ffa34e0ee6457c872 |
| epics/auto-deploy-s6-i2-redo/analytics-spec.md | 79ee0a52eefdb57ed48aef39bfcb22cff39f94be |

## 1. ADR-0058 2.2 끝맺음과 함께 실린 병합(원문)

> - 실행기는 차례를 끝낼 때(운영 반영 끝·중간 멈춤·스스로 되돌림·되돌림 실패 어느 꼴이든) `finishRelease` 를 한 번 부른다. `runRelease` 와 관문 길의 운영 반영 진입점이 같은 함수를 쓴다.
> - 실린 병합 찾기: `GitLog.listEpicMerges(from, to)` 가 `from`(배포 전 운영 활성 배포의 커밋 꼬리표, `DeploymentInfo.commit`) 다음부터 `to`(이번 병합 커밋)까지 main 첫 부모 줄의 병합 커밋 가운데 제목이 epic root 브랜치(`epic/<key>`)를 가리키는 것을 오래된 것부터 준다. 병합 커밋 시각은 git 기록 시각이다(용어집 merge_commit_time). `from` 이 null(꼬리표 없음)이면 `to` 하나만 본다. 찾은 목록에 `--epic` 의 에픽이 없으면 `to` 를 그 에픽의 병합으로 덧붙인다.
> - 에픽 병합마다 기록 `release_deployed` 하나를 낸다. 운영 반영 끝 시각·결과·실패 단계는 이 실행 하나의 값이라 모든 에픽이 같다. 에픽마다 다른 것은 `epic`·`merge_commit`·`merge_commit_at`·`elapsed_seconds`·`on_time`·`date_conditioned`·`not_before`·`carried` 다. `carried` 는 그 병합 커밋이 `to` 가 아니면 `yes` 다.
> - 리포트 줄은 에픽마다 따로 만든다(`renderEpicReport`). ADR-0043 2.7 의 줄 순서에 「함께 실림」(예·아니오와 실어 낸 병합 커밋)·「날짜 조건 병합」(예·아니오와 날짜)·「측정 기록 보냄」 을 더한다. AC-001 이 보는 순서는 「병합 커밋 시각」 → 「미리보기 스모크 통과 시각」 → 「운영 반영 끝 시각」 이고 시각 값도 이 순서로 커진다.
> - 운영 활성 배포는 `to` 로 만든 판이다(ADR-0043 2.6, 다시 빌드하지 않음). 그래서 한 번의 운영 반영에 실린 두 병합은 모두 뒤 병합 커밋의 판으로 선다.
> - 다시 돌 때: 같은 병합 커밋으로 다시 돌면(ADR-0043 2.2) `from` 이 `to` 와 같아 실린 병합이 없다. 이때는 `--epic` 의 에픽 하나만 기록을 낸다. 앞 실행이 중간에 멈춰 운영에 서지 않았던 병합은 다시 돈 실행에서 한 번 더 기록된다. 두 번째 기록은 병합 커밋 시각부터 600초가 지난 뒤라 `on_time=no` 다.
> - 에픽이 아닌 병합(손 수정 커밋 등)은 기록하지 않는다. 그 판에 에픽 병합이 하나도 없으면 기록 없이 리포트 줄만 `epics` 의 `(none)` 칸에 둔다.

`createGitLog` 는 git 에서 찾은 것만 돌려준다. `--epic` 덧붙이기는 `finishRelease` 가 한다.

## 2. ADR-0058 2.3 날짜 조건(원문)

> - 날짜 조건은 Source `.planning/epics/<key>/release-condition.json` 의 `{"not_before": "YYYY-MM-DD", "why": "<한 줄>"}` 에 둔다. 에픽 문서에 「이 날짜 뒤에 운영에 서야 한다」 가 있으면 그 에픽의 S4a·S4b 가 이 파일을 쓴다. 실행기는 Product 를 읽지 못하고 git 만 읽으므로 Source 안에 둔다.
> - `listEpicMerges` 가 병합 커밋 시점의 이 파일을 읽어(`git show <merge>:<경로>`) `notBefore` 를 채운다. 파일이 없거나 `not_before` 가 날짜 꼴이 아니면 null 이다.
> - 표시만 하고 배포를 미루지 않는다(Q-auto-deploy-s6-02 답 (나)). 날짜가 지났는지와 상관없이 조건이 있으면 `date_conditioned=yes` 다. 기다리는 단계가 없다.

## 3. ADR-0058 2.4 이관(원문)

> ADR-0043 2.5 그대로다. 미적용 이관은 `db_migrations` 와 상관없이 전부, 종류(더하기·지우기·고치기)를 가리지 않고 적용하고, 북마크 없이 `applyMigrations` 를 부르는 길이 없으며, 실패하면 운영 반영을 하지 않고, 실행기는 운영 D1 을 되감지 않는다. 더하는 것 둘:
> - 지우거나 고치는 이관 표시: `isDestructiveMigration(sql)` 가 이관 파일 SQL 에서 `DROP TABLE`·`DROP COLUMN`·`ALTER TABLE … RENAME`·`DROP INDEX` 와 표를 새로 만들어 옮기는 꼴(`CREATE TABLE … _new` 뒤 `DROP TABLE`)을 찾는다. 주석과 문자열 안은 보지 않는다. 미적용 이관 가운데 하나라도 참이면 리포트에 「지우거나 고치는 이관: 있음(<이름>)」 을 쓴다. 판별은 표시용이고 적용 여부를 바꾸지 않는다. 확신이 없는 꼴(예: `UPDATE` 만 있는 이관)은 「고치기」 로 센다.
> - 리포트 줄 「이관 적용 시각」 은 `applyMigrations` 가 돌아온 시각이다. AC-002 의 순서(북마크 기록 시각 < 이관 적용 시각 < 운영 반영 끝 시각)는 2.2 차례가 보장한다.

- `run.ts` 는 `deps.readMigrationSql(name)` 으로 미적용 이관 SQL 을 읽어 `isDestructiveMigration` 에 넘기고 참인 이름 목록을 `FinishInput.destructive` 로 넘긴다.
- 기본 갈래: 읽기가 실패한 이관은 「고치기」 로 센다(2.4 「확신이 없는 꼴」).
- 기본 갈래: SQL 키워드 대소문자는 가리지 않고 본다(2.4 의 「확신 없는 꼴은 고치기로 센다」 가 더 엄격한 쪽을 고른다).
- 두 갈래를 구현 문서 「판정 요약」 에 적는다.

## 4. ADR-0058 2.5 측정 기록(원문)

> - 기록 둘을 GA4 Measurement Protocol 로 같은 이름의 GA4 이벤트로 보낸다.
> - 보내는 곳: `https://www.google-analytics.com/mp/collect?measurement_id=<GA4_MEASUREMENT_ID>&api_secret=<GA4_MP_API_SECRET>`. 측정 ID 는 release.json `analytics.measurement_env` 이름 그대로 받고 API secret 은 새 환경 변수 `GA4_MP_API_SECRET` 로 받는다(Keychain `ai-config/GA4_MP_API_SECRET`). 값을 코드·문서·기록에 적지 않는다.
> - 몸통: `client_id` 는 고정 값 `release-runner.crossfate`, 이벤트마다 `timestamp_micros` 는 그 기록의 끝난 시각, 매개변수에 `session_id`(기록마다 다른 정수, 끝난 시각의 초)와 `engagement_time_msec: 1` 을 넣어 기록 한 건이 세션 한 개로 잡히게 한다. criteria.json `unit` 이 `session` 이라서다.
> - 매개변수 이름은 hypothesis 2절 그대로다. `release_deployed`: `epic`·`merge_commit_at`·`live_at`·`elapsed_seconds`·`on_time`·`approvals`·`outcome` 에 `merge_commit`·`carried`·`date_conditioned`·`not_before`·`failed_step` 을 더한다. `release_migration_applied`: `epic`·`bookmark`·`bookmark_at`·`applied_at`·`live_at`·`declared`·`applied`·`rewound` 에 `pending`·`sequence`·`failed_migration`·`destructive` 를 더한다. 값이 없으면 빈 문자열 대신 `none` 을 넣는다(AC-007 「빈칸 없이」). 실행기 안의 JSON 줄(ADR-0043 `ReleaseDeployedRecord`, camelCase)은 그대로 두고 측정의 근거로 쓰지 않는다.
> - `outcome` 값은 hypothesis 의 셋으로 옮긴다: `live`→`live`, `self_rollback`→`self_rollback`, `halted`·`rollback_failed`→`failed`. 자세한 꼴은 `failed_step` 에 남는다. `on_time` 은 ADR-0043 `onTime` 그대로다(끝난 꼴 live, 사람 승인 기록 수 0, 600초 이하). `approvals` 는 `--approvals` 값이다. `rewound` 는 실행기가 되감지 않으므로 늘 `no` 다. `declared` 는 이번 판의 release.json `db_migrations` 에 적힌 이관 수(`--declared` 개수), `applied` 는 적용한 이관 수다.
> - `sequence` 는 ADR-0043 `migrationSequence` 그대로(`unbookmarked`→`violation`→`halted`→`clean`)다. … `clean` 은 북마크가 있고 미적용 이관을 모두 적용했고 그 차례의 운영 반영이 끝났을 때만이다. 이관은 끝났지만 운영 반영이 실패했으면 `halted` 다(앞 증분 N절 (2-나)의 구멍을 닫는다).
> - 시험 표지: 기록마다 `env` 매개변수(`production`·`test`)를 싣는다. 보내기는 `env=production` 인 기록만 한다. 시험 세계와 `--env test` 는 보내지 않고 대역 수집기에 담기만 한다.
> - 실패: 보내기가 실패해도(비밀 없음·네트워크·응답 2xx 아님) 배포 결과와 종료 코드를 바꾸지 않는다. 리포트에 「측정 기록 보냄: 아니오(<사유>)」 를 쓰고 `--record` 파일의 `measurement.sent` 가 false 다. 사전 점검은 비밀이 없으면 `deploy_doctor warn=측정 기록 비밀` 한 줄만 내고 멈추지 않는다.
> - 동의: 이용자 브라우저가 아니라 배포 실행기가 보내는 서버 기록이고 이용자에게서 모으는 값이 없다. 동의 배너·`trackEvent`(ADR-0024)는 바뀌지 않는다.
> - 비밀: 요청 주소에 API secret 이 들어가므로 실행기의 로그·기록·리포트 줄과 오류 사유는 모두 `redactSecrets` 를 거친다. `SECRET_ENV_NAMES` 에 `GA4_MP_API_SECRET` 를 더한다.

analytics-spec EVT-02 「세는 시점」: 운영 D1 에 미적용 이관이 하나 이상 있던 배포 차례에서 이관 단계가 끝날 때 한 번 보낸다(적용 끝·되감기 지점 기록 실패·적용 실패 어느 쪽이든). 운영 반영 뒤에 `live_at` 을 채워 차례 끝에 보낸다. 미적용 이관이 없던 차례에는 보내지 않는다. 이관 단계 앞(사전 점검·빌드·미리보기)에서 멈추면 `migrationEvent` 는 null 이다(TC-004).

기본 갈래: `session_id` 는 끝난 시각의 초에 기록 순번을 더한다(ADR-0058 2.5 「기록마다 다른 정수」). 고른 꼴을 「판정 요약」 에 적는다.

## 5. ADR-0058 2.6 사전 점검(원문)

> - `checkDeployCredentials` 가 보는 것을 넷(앞 둘은 ADR-0043 2.3 그대로)과 미리보기 설정 하나로 늘린다. 빠진 항목마다 `deploy_doctor missing=<이름>` 줄을 내고 종료 코드 2 로 끝난다. 빌드와 미리보기 배포를 시작하지 않는다.

| 순서 | 이름 | 보는 법 |
|---|---|---|
| 1 | `wrangler 인증` | `CLOUDFLARE_API_TOKEN` 이 비어 있지 않거나 `whoami()` 가 참 |
| 2 | `계정 id` | `CLOUDFLARE_ACCOUNT_ID` 나 `wrangler.jsonc` `account_id` |
| 3 | `Workers 쓰기 권한` | `ReleaseTarget.checkPermissions()` 의 `workersWrite` 가 참 |
| 4 | `D1 쓰기 권한` | 같은 결과의 `d1Write` 가 참 |
| 5 | `미리보기 설정` | `release.config.json` 의 `previewOrigin`·`d1.preview` 와 `wrangler.jsonc` `env.preview` 의 `database_id` 가 자리 표시 값이 아니다 |

> - 1·2 가 빠지면 3·4 는 보지 않는다(인증 없이는 권한을 물을 수 없다). 그때 빠진 이름은 1·2 가운데 빠진 것만이다.
> - `formatDoctor` 는 ok 면 `deploy_doctor ok`, 아니면 빠진 이름마다 한 줄이다. 토큰 값은 어느 줄에도 없다.

이 task 는 `doctor.ts` 의 판정을 채운다. `checkPermissions()` 의 실제 Cloudflare 구현은 TASK-2 몫이다. 호출 자리(run·dev·promote)는 TASK-0a 가 새 deps 를 넘기게 해 두었다.

## 6. ADR-0058 2.7 운영 반영·감시(원문 일부)

> - 감시 상한: 바퀴 끝마다 요청 수가 `WATCH_MIN_REQUESTS`(6) 이상이고 5xx 비율이 `WATCH_MAX_5XX_RATIO`(0.05)를 넘고 **5xx 가 `WATCH_MIN_ERRORS`(2) 건 이상**일 때 상한을 넘었다고 본다.
> - 감시 요청 시간 제한 `WATCH_REQUEST_TIMEOUT_MS`(10초). 넘으면 응답 없음(null)으로 센다(발견 TASK-1).
> - 감시 경로: `WATCH_PATHS` 는 `/`, 공개 유형 해설 경로 하나, D1 을 읽는 결과 경로 하나다. 결과 경로는 아이디 꼴 검사를 통과하는 없는 아이디를 써서 D1 조회까지 가고 404 로 끝나야 한다. 아이디 꼴 검사가 먼저 걸러 D1 에 닿지 않으면 TASK-0a 가 D1 을 읽는 다른 공개 경로로 바꾼다(발견 TASK-0a).
> - 감시 주소: `productionOrigin` 을 S7 운영 확인과 같은 `https://crossfate.app` 로 둔다. … 감시는 5xx 만 상한에 센다(REQ-005). 덧붙여 `/` 의 최종 상태와 「교차운세」 문구가 있는지를 리포트 줄 「운영 / 확인」 에 적는다. 이 줄은 되돌림 조건이 아니다.
> - 다시 돌다 상한을 넘을 때: `ReleaseTarget.deploymentHistory()` 에서 커밋 꼬리표가 이번 병합 커밋이 아닌 가장 최근 배포를 되돌릴 판으로 쓴다. 그런 판이 없을 때만 `rollback_failed`(종료 코드 4)다(발견 TASK-2).
> - 꼬리표 확인: `promote` 뒤 `activeDeployment()` 의 버전 id 가 배포 전과 다르면 운영 반영 끝으로 본다. 꼬리표(`commit`)가 null 이면 리포트에 「버전 꼬리표: 없음」 을 쓰고 멈추지 않는다. 다음 실행의 실린 병합 찾기가 `from` null 로 돌아 `to` 하나만 기록하게 된다(발견 TASK-3 의 `--tag` 미확인).
> - 결제 화면 시험이 `preview-smoke` 를 import 해도 브라우저 도구를 부르지 않게 `createBrowserSmokeDriver` 를 `browser-smoke-driver.ts` 로 옮기고 그 안에서 Playwright 를 동적 import 한다(발견 TASK-0d).

- Source 에는 `WATCH_MIN_ERRORS` 판정과 동적 import 가 이미 있다(`context/TASK-0a.md` 5절). 파일 옮기기는 TASK-0a 가 한다.
- 이 task 는 시간 제한 동작과 `WATCH_REQUEST_TIMEOUT_MS = 10_000` 을 채운다. 기본 갈래는 `watchProduction` 이 요청마다 `WATCH_REQUEST_TIMEOUT_MS` 와 경주시키는 꼴이다(ADR-0058 2.7). 대역 시계로 일으킬 수 없으면 실제 `setTimeout` 대신 주입한 타이머를 받는다. 고른 꼴을 「판정 요약」 에 적는다.
- TASK-0a 확인 (마)가 감시 결과 경로를 바꾸라고 하면 `WATCH_PATHS` 를 이 task 가 고친다.
- 「운영 / 확인」 의 값은 감시가 쓴 probe(시험은 대역)로 `/` 를 한 번 더 읽어 채운다. 기본 갈래: 본문 글자를 읽을 수 없는 probe 면 `rootCheck` 를 null 로 넘기고 줄 값을 `확인 안 함` 으로 쓴다(2.7 「되돌림 조건이 아니다」).
- 되돌릴 판 고르기(`run.ts`)는 이 task 몫이다. `deploymentHistory()` 의 실제 Cloudflare 구현은 TASK-2 몫이고 시험은 세계 대역을 쓴다.

## 7. ADR-0058 2.8 빌드 값(원문)

> - 빌드 필수 값 `REQUIRED_BUILD_ENV` 는 TASK-2 가 정한 대로 `apps/web/.env.production` 을 읽어 환경과 합쳐 검사한다(발견 TASK-0a·0d·TASK-2). 시험 세계는 `readEnvFile` 대역으로 `NEXT_PUBLIC_SITE_URL` 이 든 파일을 준다. 실제 실행에서 파일이 없거나 값이 비면 실패 단계 「빌드」 다.

지금 `run.ts` 는 `readEnvProduction()` 을 직접 부른다(`context/TASK-0a.md` 5절). 이 task 가 그것을 `deps.readEnvFile()` 로 바꾼다. 실제 구현(`cli.ts` 가 넘기는 것, TASK-2)은 지금 `readEnvProduction` 을 감싼다. `REQUIRED_BUILD_ENV` 의 `GA4_MEASUREMENT_ID` 는 그대로 둔다(ADR-0055 2.3). 시험 세계 기본 env 에 그 값이 없으면 TASK-0a 의 세계가 넣어 둔다(`context/TASK-0a.md` 3절).

## 8. 관문 길(ADR-0058 2.1·2.2, ADR-0043 N절)

- `release:promote` 가 부르는 `runPromoteStage(input: PromoteStageInput, deps: StageDeps)`(`apps/web/scripts/release/promote-stage.ts`)의 끝에도 `finishRelease` 를 한 번 잇는다.
- 두 진입점이 공유하는 `migrateCore` 의 이관 결과가 `FinishInput` 으로 넘어가게 한다.
- 기본 갈래: `release:dev`(`runDevStage`)는 운영 반영을 하지 않으므로 기록을 내지 않는다. dev 단계가 사전 점검·빌드·미리보기에서 멈춰도 기록을 내지 않고, 운영 반영 단계(promote)만 기록을 낸다(ADR-0058 2.2 「`runRelease` 와 관문 길의 운영 반영 진입점이 같은 함수를 쓴다」). 이 판단을 「판정 요약」 에 적는다.

## 9. 이 task 가 고칠 수 없는 앞 증분 시험

- TASK-0d 가 TC-auto-deploy-s6-001 의 「마지막 줄」 단언과 TC-auto-deploy-s6-011 의 통째 비교를 이미 풀어 둔다(`context/TASK-0d.md` 4절).
- 그 밖에 이 task 의 변경으로 `test/acceptance/auto-deploy-s6/` 의 다른 TC 가 red 가 되면 멈추지 말고 원인을 구현 쪽에서 찾는다.
- 시험 쪽 기대값을 고쳐야만 풀리는 경우도 있다. `test/acceptance/` 는 QA 소유라 이 task 가 고치지 않는다. 그때는 진행하고 그 TC 와 단언 줄을 구현 문서 「판정 요약」 과 PR 본문 「QA 후속」 에 적는다(ADR-0058 7절의 「같은 PR 에서 기대값을 고친다」 는 QA 소유 경로라 후속 QA task 로 넘긴다).
- 앞 증분 인수 시험은 CIC-0002(비필수)에서만 돌아 이 task 의 머지를 막지 않는다.

## 10. TC 원문(테스트 계획 2절)

### TC-auto-deploy-s6-i2-redo-001 한 번의 운영 반영에 실린 두 병합이 각자 시각 셋과 승인 0 을 리포트에 남기고 날짜 조건 표시는 뒤 에픽에만 있다
verifies: AC-auto-deploy-s6-i2-redo-001; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01

- 전제: 버리는 world 하나의 `clock.now()` 를 `T0` 으로 적는다. `merges` = `[{ epic: 'carried-a', mergeCommit: 'merge-a', mergeCommitAt: T0 − 120초 }, { epic: 'dated-b', mergeCommit: 'merge', mergeCommitAt: T0 − 60초, notBefore: '2026-12-10' }]`(ISO 문자열). `runWorld({ merges }, { epic: 'dated-b', mergeCommit: 'merge', mergeCommitAt: new Date(merges[1].mergeCommitAt) })`. 미적용 이관 없음, 스모크·감시 기본값. 새 world 의 `clock.now()` 가 `T0` 이상인지 먼저 본다(전제 확인).
- 동작: 도우미가 `runRelease` 를 한 번 부른 뒤 `activeDeployment()` 를 읽는다. 대조로 같은 전제의 새 world 에서 `humanApprovals: 1` 을 더해 부른다.
- 관측 결과: `exitCode` 0. `res.epics` 가 길이 2 이고 `epic` 이 `carried-a`·`dated-b` 순서다. 두 에픽 리포트 각각에 「병합 커밋 시각」·「미리보기 스모크 통과 시각」·「운영 반영 끝 시각」 줄이 이 순서로 있고 시각 값도 이 순서로 커지며 「병합 커밋 시각」 값이 그 에픽 `merges` 의 `mergeCommitAt` 과 같다. 두 리포트에 `- 사람 승인 기록 수: 0` 줄이 있다. 「날짜 조건 병합」 값은 `carried-a` 가 `아니오`, `dated-b` 가 `예(2026-12-10)` 다. 「함께 실림」 값은 `carried-a` 가 `예` 로 시작하고 `merge` 를 담으며 `dated-b` 가 `아니오` 로 시작한다. `epics[].deployed.params` 는 `carried-a` 가 `carried` `yes`·`date_conditioned` `no`·`merge_commit` `merge-a`, `dated-b` 가 `carried` `no`·`date_conditioned` `yes`·`not_before` `2026-12-10` 이고 둘 다 `approvals` 0·`outcome` `live`·`env` `test` 이며 `live_at` 이 같다. 실행 뒤 `activeDeployment().commit` 이 `merge` 다(뒤 병합 커밋의 판). 호출에 `promote` 가 정확히 1번이고 `build` 가 1번 불렸다(두 에픽에 한 번의 운영 반영). `collector.events()` 의 `release_deployed` 가 정확히 2건이다. 대조는 두 리포트 모두 `- 사람 승인 기록 수: 1` 이고 두 이벤트 `on_time` 이 `no` 다.

### TC-auto-deploy-s6-i2-redo-002 미적용 이관 둘이 적힌 것과 상관없이 북마크 뒤, 운영 반영 앞에 모두 적용되고 지우는 이관이 표시된다
verifies: AC-auto-deploy-s6-i2-redo-002; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-02

- 전제: `runWorld({ pending: [M_DROP, M_ADD], migrationSql }, { declaredMigrations: [M_ADD] })`. `M_DROP` 은 release.json `db_migrations` 에 적히지 않은 앞 병합의 이관이다. 대조는 `pending: [M_ADD]`, `declaredMigrations: [M_ADD]` 인 새 world 다.
- 동작: 도우미가 `runRelease` 를 한 번 부른 뒤 `world.target.listPendingMigrations('production')` 을 읽는다.
- 관측 결과: `exitCode` 0. `res.migration` 의 `rewindPointAt` < `appliedAt` < `res.deployed.prodLiveAt` 다. 호출에서 `recordRewindPoint`(1번)가 `stage` `production` 인 `applyMigrations`(1번)보다 앞이고 그것이 `promote`(1번)보다 앞이다. 에픽 리포트(`res.epics[0].report`)의 「북마크 값」 값이 `res.migration.rewindPoint` 와 같은 빈 글이 아닌 문자열이고, 「적용한 이관」 값에 `M_DROP`·`M_ADD` 가 모두 있으며, 「이관 적용 시각」 값이 `appliedAt` 과 같고, 「지우거나 고치는 이관」 값이 `있음` 으로 시작하며 `M_DROP` 을 담고 `M_ADD` 를 담지 않는다. 실행 뒤 운영 미적용 이관이 `[]` 이고 `rewinds()` 0 이다. `res.migrationEvent.params` 가 `bookmark` = `rewindPoint`, `declared` 1, `applied` 2, `pending` 2, `rewound` `no`, `sequence` `clean`, `destructive` `yes`, `failed_migration` `none` 이다. 대조는 「지우거나 고치는 이관」 값이 `없음`, `destructive` `no`, `applied` 1 이다.

### TC-auto-deploy-s6-i2-redo-003 되감기 지점 기록이나 이관 적용이 실패하면 운영 코드가 그대로이고 되감기가 없으며 실패 단계가 남는다
verifies: AC-auto-deploy-s6-i2-redo-003; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-02

- 전제: (가) `runWorld({ pending: [M_ADD], failRewindPoint: true, migrationSql }, { declaredMigrations: [M_ADD] })`. (나) `runWorld({ pending: [M_DROP, M_ADD], failMigration: M_ADD, migrationSql }, { declaredMigrations: [M_DROP, M_ADD] })`.
- 동작: 경우마다 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: 두 경우 모두 `exitCode` 1, 활성 배포가 `before` 와 깊게 같고, 호출에 `promote`·`activate` 가 없으며, `rewinds()` 0 이고, `epics[0].deployed.params` 가 `outcome` `failed`·`on_time` `no` 다. (가) 는 리포트에 `- 실패 단계: 되감기 지점 기록` 줄이 정확히 하나 있고, `stage` `production` 인 `applyMigrations` 호출이 0 이며, 운영 미적용 이관이 `[M_ADD]` 그대로다. `migrationEvent.params` 는 `bookmark` `none`, `applied` 0, `sequence` `halted`, `failed_migration` `none` 이다. `epics[0].deployed.params.failed_step` 이 `되감기 지점 기록` 이다. (나) 는 리포트에 `- 실패 단계: 이관 적용` 줄이 있고, 「북마크 값」 값이 빈 글이 아니며, 「적용한 이관」 값에 `M_DROP` 이 있고 `M_ADD` 가 없고, 「실패한 이관」 값이 `M_ADD` 다. 운영 미적용 이관이 `[M_ADD]` 다. `migrationEvent.params` 는 `applied` 1, `failed_migration` `M_ADD`, `sequence` `halted` 이고 `epics[0].deployed.params.failed_step` 이 `이관 적용` 이다.

### TC-auto-deploy-s6-i2-redo-004 결제 화면에 구매 버튼이 없거나 세 화면 가운데 하나가 5xx 면 미리보기 스모크에서 멈추고 운영 D1 과 운영 코드를 건드리지 않는다
verifies: AC-auto-deploy-s6-i2-redo-004; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01

- 전제: `runWorld({ pending: [M_ADD], migrationSql, smoke: { purchaseButtonVisible: false } }, { declaredMigrations: [M_ADD] })`. 대조 셋은 같은 `pending` 에 `smoke` 만 `{ home: 500 }`, `{ result: 503 }`, `{ checkout: 500 }` 으로 바꾼 새 world 다.
- 동작: 경우마다 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: `exitCode` 1. 에픽 리포트에 `- 실패 단계: 미리보기 스모크` 와 `- 실패한 확인: 결제 화면 구매 버튼` 줄이 있다. 운영 미적용 이관이 `[M_ADD]` 그대로이고 활성 배포가 `before` 와 깊게 같다. 호출은 `recordRewindPoint` 0, `stage` `production` 인 `applyMigrations` 0, `promote` 0 이고 `previewDeploys()` 1 이다. `migrationEvent` 가 null 이다(이관 단계가 시작되지 않았다, analytics-spec EVT-02 「세는 시점」). `epics[0].deployed.params` 가 `outcome` `failed`, `failed_step` `미리보기 스모크` 다. 대조 셋은 「실패한 확인」 값이 차례로 `홈`·`결과 화면`·`결제 화면` 이고 나머지 단언이 같다.

### TC-auto-deploy-s6-i2-redo-005 감시가 상한을 넘으면 코드만 배포 전 판으로 돌아가고 적용된 이관은 그대로이며 일시 오류 한 건은 되돌리지 않는다
verifies: AC-auto-deploy-s6-i2-redo-005; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01

- 전제: `runWorld({ pending: [M_ADD], migrationSql, prodStatus: () => 500 }, { declaredMigrations: [M_ADD] })`. 대조 (가) 는 `prodStatus: (path) => (path === '/' ? 500 : 200)`(경로 하나만 계속 5xx), 대조 (나) 는 `prodStatus: (path, round) => (path === '/' && round === 0 ? 500 : 200)`(첫 바퀴 요청 하나만 5xx)인 새 world 다.
- 동작: 경우마다 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: `exitCode` 3. 실행 뒤 활성 배포가 `before` 와 깊게 같다. 호출에서 `promote`(1번) 뒤에 `activate`(1번)가 있다. 운영 미적용 이관이 `[]` 이고(그 이관은 적용된 채다) `rewinds()` 0 이다. 에픽 리포트의 「돌린 시각」 값이 `res.deployed.rolledBackAt` 과 같고 「운영 반영 끝 시각」 값보다 뒤이며, 「북마크 값」 값이 `res.migration.rewindPoint` 와 같은 빈 글이 아닌 문자열이고, `- 스스로 되돌림: 예` 줄이 있다. `epics[0].deployed.params.outcome` 이 `self_rollback` 이고 `on_time` 이 `no` 다. 대조 (가) 도 `exitCode` 3 이고 활성 배포가 `before` 와 같다. 대조 (나) 는 `exitCode` 0, 호출에 `activate` 가 없고 활성 배포 `commit` 이 `merge` 이며 `outcome` 이 `live` 다(요청 하나의 일시 오류는 상한을 넘지 않는다, ADR-0058 2.7).

### TC-auto-deploy-s6-i2-redo-006 배포 자격이나 권한이 모자라면 사전 점검이 빠진 항목 하나를 대고 2 로 끝나며 미리보기 배포를 만들지 않는다
verifies: AC-auto-deploy-s6-i2-redo-006; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01

- 전제: (가) wrangler 인증 없음: `runWorld({ env: { CLOUDFLARE_ACCOUNT_ID: 'acct-test' }, whoami: false })`. (나) 계정 id 없음: `runWorld({ env: { CLOUDFLARE_API_TOKEN: 'token-test-0123456789' }, configAccountId: null })`. (다) Workers 쓰기 권한 없음: `runWorld({ permissions: { workersWrite: false } })`. (라) D1 쓰기 권한 없음: `runWorld({ permissions: { d1Write: false } })`. (마) 대조: 기본 world.
- 동작: 경우마다 `runRelease` 를 한 번 부른다.
- 관측 결과: (가)~(라) 는 `exitCode` 2 이고 `log` 에 `deploy_doctor missing=` 로 시작하는 줄이 정확히 하나이며 차례로 `deploy_doctor missing=wrangler 인증`, `deploy_doctor missing=계정 id`, `deploy_doctor missing=Workers 쓰기 권한`, `deploy_doctor missing=D1 쓰기 권한` 이다. 네 경우 모두 `previewDeploys()` 0, `build` 0번, 호출에 `deployPreview`·`applyMigrations`·`promote` 가 없고 활성 배포가 `before` 와 깊게 같다. 에픽 리포트에 `- 실패 단계: 사전 점검` 줄이 있다. `log` 줄과 에픽 리포트 줄 어디에도 `token-test-0123456789` 가 없다. (마) 는 `exitCode` 0 이고 `deploy_doctor missing=` 줄이 없다.

S4a 메모: TC-006 은 `runRelease` 의 끝맺음과 `checkDeployCredentials` 판정이 함께 서야 green 이다. 둘 다 이 task 몫이다.

### TC-auto-deploy-s6-i2-redo-007 배포 차례 둘을 끝내면 측정 스냅샷에 release_deployed 2건과 release_migration_applied 1건이 hypothesis 매개변수를 빈칸 없이 채워 잡힌다
verifies: AC-auto-deploy-s6-i2-redo-007; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01, EVT-auto-deploy-s6-i2-redo-02

- 전제: `HYPOTHESIS_PARAMS.release_deployed` 가 `['epic', 'merge_commit_at', 'live_at', 'elapsed_seconds', 'on_time', 'approvals', 'outcome']`, `HYPOTHESIS_PARAMS.release_migration_applied` 가 `['epic', 'bookmark', 'bookmark_at', 'applied_at', 'live_at', 'declared', 'applied', 'rewound']` 인지 먼저 본다(테스트 파일에 글자로 적어 견준다. hypothesis 2절). 버리는 world 로 `T0` 을 적고 `merges` = `[{ epic: 'first-run', mergeCommit: 'merge-1', mergeCommitAt: T0 − 120초 }, { epic: 'second-run', mergeCommit: 'merge-2', mergeCommitAt: T0 − 60초 }]`. world 하나 = `createReleaseTestWorld({ pending: [M_ADD], migrationSql, merges })`. 창 시작 `start` 는 첫 실행 전 `clock.now()` 다.
- 동작: 같은 world 에서 `runRelease` 를 두 번 부른다. 첫째는 `{ mergeCommit: 'merge-1', epic: 'first-run', declaredMigrations: [M_ADD] }`(미적용 이관 1건), 둘째는 `{ mergeCommit: 'merge-2', epic: 'second-run', declaredMigrations: [] }`(앞 실행이 적용해 미적용 이관 0건). 둘 다 `mergeCommitAt` 은 그 병합의 값이다. 끝난 뒤 `end` = `clock.now()` 로 `collector.snapshot({ start, end })` 를 부른다.
- 관측 결과: 두 실행 모두 `exitCode` 0 이다. 스냅샷 `events` 의 `release_deployed` 가 2, `release_migration_applied` 가 1 이다. `collector.events()` 의 `release_deployed` 두 건은 `epic` 이 `first-run`·`second-run` 이고 각 건에 `HYPOTHESIS_PARAMS.release_deployed` 의 일곱 칸이 모두 있고 빈칸이 없으며 `none` 도 아니다(`elapsed_seconds` 는 0 이상의 수, `on_time` 은 `yes`·`no` 가운데 하나, `approvals` 0, `outcome` `live`). `release_migration_applied` 한 건은 `epic` `first-run` 이고 여덟 칸이 모두 있고 빈칸과 `none` 이 없다(`declared` 1, `applied` 1, `rewound` `no`). 모든 이벤트의 `env` 가 `test` 다. 둘째 실행의 `res.migrationEvent` 는 null 이다.

S4a 메모: TC-007 둘째 실행은 world 의 `merges` 가 앞 실행의 운영 반영(`merge-1`) 뒤 병합만 돌려주어야 `second-run` 한 건이 된다. 그 대역 동작은 TASK-0a 의 world 가 맡는다(`context/TASK-0a.md` 3절). 이 task 는 `finishRelease` 가 `previousCommit` 을 `from` 으로 넘기는지만 지킨다.

### TC-auto-deploy-s6-i2-redo-009 측정 이벤트가 hypothesis 이름으로 빈칸 없이 실리고 보내는 쪽은 시험 기록을 거르며 비밀을 남기지 않는다
verifies: AC-auto-deploy-s6-i2-redo-007; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01, EVT-auto-deploy-s6-i2-redo-02

- 전제: `MEASUREMENT_CLIENT_ID` 가 `release-runner.crossfate`, `MEASUREMENT_SECRET_ENV` 가 `GA4_MP_API_SECRET`, `SECRET_ENV_NAMES` 가 `CLOUDFLARE_API_TOKEN`·`GA4_MP_API_SECRET` 를 담는지 먼저 본다. 이벤트 셋을 테스트 파일에 글자로 적는다: `prodDeployed`(`release_deployed`, `env` `production`, `failed_step` `none`, `not_before` `none`), `testDeployed`(같은 꼴에 `env` `test`), `prodMigration`(`release_migration_applied`, `env` `production`, `failed_migration` `none`). `fetch` 대역은 받은 주소와 몸통을 모으고 정한 상태로 답한다.
- 동작: (1) `toOutcome` 을 `live`·`self_rollback`·`halted`·`rollback_failed` 로 부른다. (2) `buildMeasurementPayload([prodDeployed, prodMigration])` 를 부른다. (3) `createGa4MeasurementSender({ env: { GA4_MEASUREMENT_ID: 'G-TEST000001', GA4_MP_API_SECRET: 'mp-secret-test-0123456789' }, measurementEnvName: 'GA4_MEASUREMENT_ID', fetch })` 로 `send([prodDeployed, testDeployed, prodMigration])` 를 부른다(대역 응답 204). (4) 같은 sender 로 `send([testDeployed])` 를 부른다. (5) 비밀이 빠진 env 로 만든 sender 로 `send([prodDeployed])`. (6) 대역이 500 으로 답할 때와 (7) 대역이 throw 할 때 `send([prodDeployed])`.
- 관측 결과: (1) 차례로 `live`·`self_rollback`·`failed`·`failed`. (2) `client_id` 가 `MEASUREMENT_CLIENT_ID` 이고 `events` 길이 2, 이름이 넣은 순서이며 각 `params` 에 `HYPOTHESIS_PARAMS` 의 그 이벤트 칸이 모두 있고 어떤 값도 빈칸이 아니고 `timestamp_micros` 가 정수다. (3) 결과가 `{ sent: true, reason: null }` 이고 대역이 받은 요청의 주소가 `https://www.google-analytics.com/mp/collect` 로 시작하며 `measurement_id=G-TEST000001` 을 담는다. 몸통의 이벤트가 모두 `env` `production` 이고 `testDeployed` 가 어느 요청 몸통에도 없다. (4) 어느 요청 몸통에도 `env` `test` 이벤트가 없다. (5) `sent` false, `reason` 이 빈 글이 아니며 대역이 요청을 받지 않았다. (6)·(7) `sent` false, `reason` 이 빈 글이 아니고 throw 하지 않으며 `reason` 에 `mp-secret-test-0123456789` 가 없다. `redactSecrets('… mp-secret-test-0123456789 …', env)` 결과에 그 값이 없다.

### TC-auto-deploy-s6-i2-redo-010 끝맺음이 끝난 꼴을 hypothesis 셋으로 옮기고 운영에 서지 못한 이관 차례를 clean 으로 세지 않으며 에픽 리포트에 표시 줄을 더한다
verifies: AC-auto-deploy-s6-i2-redo-001, AC-auto-deploy-s6-i2-redo-007; oracle: integration; observes: EVT-auto-deploy-s6-i2-redo-01, EVT-auto-deploy-s6-i2-redo-02

- 전제: world 하나의 `collector`·`clock` 을 쓴다. `git` 은 정한 `EpicMerge` 목록을 돌려주는 대역이다. 기록은 ADR-0043 6절 `ReleaseDeployedRecord`·`ReleaseMigrationRecord` 칸을 모두 채워 테스트 파일에 글자로 적는다. `FinishInput` 의 `previousCommit` 은 `before`, `destructive` `[]`, `rootCheck` `{ status: 200, textFound: true }`, `tagMissing` false, `input.env` `test` 다.
- 동작: `finishRelease` 를 다섯 경우로 부른다. (가) `outcome` `halted`·`failedStep` `운영 반영`·`prodLiveAt` null 이고 이관 기록이 북마크 있음·`applied` = `pending` = `[M_ADD]`·`sequence` `clean`. (나) `outcome` `rollback_failed`, 이관 기록 null. (다) `outcome` `self_rollback`·`prodLiveAt` 있음, 이관 기록 `sequence` `clean`. (라) 이관 기록 `sequence` `violation`, (마) `sequence` `unbookmarked`(`rewindPoint` null). (가)~(다) 의 `git` 은 `[{ epic: 'carried-a', mergeCommit: 'merge-a', … }, { epic: 'dated-b', mergeCommit: 'merge', …, notBefore: '2026-12-10' }]`, (라)·(마) 는 에픽 하나다. 따로 `migrationSequence` 를 `{ rewindPoint: 'bm', pending: [M_ADD], applied: [M_ADD], codeAlreadyLive: true }` 와 `{ rewindPoint: null, pending: [M_ADD], applied: [M_ADD], codeAlreadyLive: false }` 로 부른다.
- 관측 결과: (가) 돌려받은 `migration.params.sequence` 가 `halted`, `live_at` 이 `none` 이고 두 에픽 `deployed.params` 가 `outcome` `failed`·`failed_step` `운영 반영` 이다. (나) `outcome` `failed` 이고 `migration` 이 null 이며 수집기에 `release_migration_applied` 가 늘지 않았다. (다) `outcome` `self_rollback`, `sequence` `clean`. (라) `sequence` `violation`, (마) `sequence` `unbookmarked`·`bookmark` `none`. 모든 경우 `rewound` 가 `no` 이고 수집기가 받은 `release_deployed` 수가 그 경우 에픽 수만큼 는다. (가) 의 에픽 리포트는 `carried-a` 가 `- 함께 실림: 예` 로 시작하고 `merge` 를 담은 줄, `dated-b` 가 `- 함께 실림: 아니오` 로 시작하는 줄과 `- 날짜 조건 병합: 예(2026-12-10)` 줄을 가진다. 모든 에픽 리포트에 「지우거나 고치는 이관」·「운영 / 확인」·「버전 꼬리표」·「측정 기록 보냄」 줄이 있고 「병합 커밋 시각」 줄이 「운영 반영 끝 시각」 줄보다 앞이다. `migrationSequence` 둘은 차례로 `violation`·`unbookmarked` 다.

S4a 메모: TC-010 은 `FinishInput.input.mergeCommit` 이 `merge` 라고 가정한다(`git` 대역의 둘째 병합이 `to`). `finishRelease` 는 `git` 이 돌려준 목록에 `input.epic` 이 이미 있으면 덧붙이지 않는다(ADR-0058 2.2).

### TC-auto-deploy-s6-i2-redo-011 병합 커밋 제목에서 에픽 key 를, 날짜 조건 파일에서 날짜를 정한 꼴로만 읽는다
verifies: AC-auto-deploy-s6-i2-redo-001; oracle: integration

- 전제: `RELEASE_CONDITION_PATH` 가 `.planning/epics/<key>/release-condition.json` 인지 먼저 본다.
- 동작: `parseEpicFromMergeSubject` 를 `Merge pull request #41 from owner/epic/auto-deploy-s6-i2-redo`, `Merge branch 'epic/svg-css-8-280ms'`, `fix: typo in release report`, `Merge pull request #42 from owner/task/TASK-3` 으로 부른다. `parseReleaseCondition` 을 `{"not_before": "2026-12-10", "why": "처리방침 새 판 시행일"}`, `{"not_before": "12/10/2026"}`, `{}`, `not json` 으로 부른다.
- 관측 결과: 제목은 차례로 `auto-deploy-s6-i2-redo`·`svg-css-8-280ms`·null·null 이다. 날짜는 차례로 `2026-12-10`·null·null·null 이고 throw 하지 않는다.

### TC-auto-deploy-s6-i2-redo-012 지우거나 고치는 이관 판별은 주석과 문자열 밖만 보고 확신 없는 고치기를 참으로 센다
verifies: AC-auto-deploy-s6-i2-redo-002; oracle: integration

- 전제: 없음.
- 동작: `isDestructiveMigration` 을 참 기대 일곱과 거짓 기대 다섯으로 부른다. 참: `ALTER TABLE results DROP COLUMN legacy_note;` / `DROP TABLE old_results;` / `ALTER TABLE results RENAME TO results_v1;` / `ALTER TABLE results RENAME COLUMN a TO b;` / `DROP INDEX idx_results_created;` / `CREATE TABLE results_new (id TEXT PRIMARY KEY); INSERT INTO results_new SELECT id FROM results; DROP TABLE results; ALTER TABLE results_new RENAME TO results;` / `UPDATE results SET locale = 'ko';`. 거짓: `CREATE TABLE release_notes (id INTEGER PRIMARY KEY);` / `CREATE INDEX idx_notes ON release_notes(id);` / `ALTER TABLE release_notes ADD COLUMN body TEXT;` / `-- DROP TABLE results` 줄 뒤 `CREATE TABLE a (id INTEGER);` / `CREATE TABLE notes (body TEXT DEFAULT 'DROP TABLE results'); /* DROP COLUMN x */`.
- 관측 결과: 참 일곱은 모두 true, 거짓 다섯은 모두 false 다.

### TC-auto-deploy-s6-i2-redo-013 사전 점검은 다섯 항목을 정한 순서로 보고 인증이 없으면 권한을 묻지 않으며 측정 비밀이 없으면 경고만 낸다
verifies: AC-auto-deploy-s6-i2-redo-006; oracle: integration

- 전제: `T` = `token-test-0123456789`, `A` = `acct-test`. `config` = `{ productionOrigin: 'https://crossfate.app', previewOrigin: 'https://preview.crossfate.test', previewEnv: 'preview', d1: { production: 'd1-prod-0001', preview: 'd1-preview-0001' } }`. `deps` 는 `{ whoami, configAccountId, checkPermissions, config, previewDatabaseId: 'd1-preview-0001' }` 이고 `checkPermissions` 대역은 부른 횟수를 센다. 기본 env 는 `{ CLOUDFLARE_API_TOKEN: T, CLOUDFLARE_ACCOUNT_ID: A, GA4_MP_API_SECRET: 'mp-secret-test-0123456789' }`, 기본 권한은 둘 다 true 다.
- 동작: `checkDeployCredentials(env, deps)` 와 `formatDoctor(result)` 를 부른다. (1) 기본. (2) 기본에서 `GA4_MP_API_SECRET` 만 뺌. (3) env `{}`·whoami false·`configAccountId` null. (4) 권한 `workersWrite` false. (5) `d1Write` false. (6) 둘 다 false. (7) `previewDatabaseId` `TODO`. (8) `config.previewOrigin` `<preview-origin>`. (9) env `{ CLOUDFLARE_API_TOKEN: T }`·`configAccountId` null·권한 둘 다 false. 따로 `isPlaceholder` 를 `''`·null·undefined·`TODO`·`<preview-origin>`·`REPLACE_ME`·`https://preview.crossfate.test`·`d1-preview-0001` 로 부른다.
- 관측 결과: (1) `ok` true, `missing` `[]`, 줄 `['deploy_doctor ok']`. (2) `ok` true, `missing` `[]`, 줄 `['deploy_doctor ok', 'deploy_doctor warn=측정 기록 비밀']`. (3) `missing` `['wrangler 인증', '계정 id']` 이고 `checkPermissions` 0번. (4) `['Workers 쓰기 권한']`, (5) `['D1 쓰기 권한']`, (6) `['Workers 쓰기 권한', 'D1 쓰기 권한']`, (7)·(8) `['미리보기 설정']`. (9) `['계정 id']` 이고 `checkPermissions` 0번(1·2 가 빠지면 3·4 를 보지 않는다). 빠진 항목이 있으면 줄이 `deploy_doctor missing=<이름>` 을 `missing` 순서대로 낸다. 어느 줄에도 `T` 와 측정 비밀 값이 없다. `isPlaceholder` 는 앞 여섯이 true, 뒤 둘이 false 다.

S4a 메모: TC-013 의 `config` 에는 지금 `ReleaseConfig` 에 있는 `productionWorker` 칸이 없다. 시험은 JS 로 돌아 타입 검사를 받지 않는다. `checkDeployCredentials` 는 `productionWorker` 없이도 판정해야 한다.

### TC-auto-deploy-s6-i2-redo-014 운영 감시는 5xx 가 두 건 이상이고 비율이 상한을 넘을 때만 멈추고 경로 하나가 계속 5xx 면 둘째 바퀴 안에 멈춘다
verifies: AC-auto-deploy-s6-i2-redo-005; oracle: integration

- 전제: `WATCH_MIN_ERRORS` 2, `WATCH_REQUEST_TIMEOUT_MS` 10000, `WATCH_MIN_REQUESTS` 6, `WATCH_MAX_5XX_RATIO` 0.05, `WATCH_INTERVAL_MS` 30000, `WATCH_WINDOW_MS` 600000 이고 `WATCH_PATHS` 가 길이 3 이며 첫째가 `/` 인지 먼저 본다(N = 3). 대역: 시각 `t` 를 쥔 `clock`, `t` 를 받은 만큼 옮기는 `sleep`, 받은 주소와 바퀴 번호를 모으고 규칙대로 답하는 `probe`. `origin` 은 `https://crossfate.app` 다.
- 동작: `watchProduction` 을 규칙 넷으로 부른다. (가) 늘 200. (나) `/` 의 첫 요청만 500. (다) `/` 만 늘 500. (라) 첫 바퀴의 `/` 와 둘째 경로만 500, 그 뒤 200.
- 관측 결과: (가) `breached` false, `serverErrors` 0. (나) `breached` false, `serverErrors` 1(첫 바퀴의 일시 오류 한 건은 상한을 넘지 않는다). (다) `breached` true 이고 `breachedAt` 이 null 이 아니며 `requests` 가 `WATCH_MIN_REQUESTS` 이상 `2 × N` 이하다. (라) `breached` true 이고 `serverErrors` 2 이며 `requests` 가 `2 × N` 이하다. 받은 주소가 모두 `origin` 에 `WATCH_PATHS` 의 경로를 붙인 것이다. 어느 경우도 실제 시간을 기다리지 않는다.

### TC-auto-deploy-s6-i2-redo-015 결제 화면에 구매 버튼이 지금처럼 그려지고 참고 지표가 읽는 GA4 이벤트 둘이 앞 에픽 정의 그대로 나간다
verifies: AC-auto-deploy-s6-i2-redo-004; oracle: widget; observes: EVT-auto-deploy-s6-i2-redo-03, EVT-auto-deploy-s6-i2-redo-04; baseline: green

- 전제: criteria.json 의 MET-auto-deploy-s6-i2-redo-03 이 읽는 `checkout_view`·`purchase_button_click` 과 미리보기 스모크가 찾는 구매 버튼이 이 증분 뒤에도 그대로인지 보는 회귀다. 이 에픽은 결제 화면과 브라우저 GA4 이벤트를 바꾸지 않아 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 앞 증분 TC-auto-deploy-s6-013 과 같은 진입점(epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)을 쓴다.
- 동작: 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
- 관측 결과: 렌더 뒤 `data-ux-key` 가 `CHECKOUT_PURCHASE_BUTTON_KEY` 인 요소가 정확히 하나 보인다. `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다(EVT-03). 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다(EVT-04). 브라우저 GA4 대역에 `release_deployed`·`release_migration_applied` 이벤트가 없다(배포 기록은 배포 실행기가 서버에서 보낸다, ADR-0058 2.5).

## 11. 비인수 시험

- `apps/web/scripts/release/__tests__/release-i2.test.ts`: ADR-0058 6절의 `it` 다섯을 이름 그대로 둔다.
  - 다섯째(`watch does not breach on a single transient error`)는 `WATCH_MIN_ERRORS` 판정과 시간 제한(늦은 요청이 null 로 세지는 것)을 함께 본다.
  - `createGitLog` 는 `CommandRunner` 대역에 고정 `git log`·`git show` 출력을 넣어 명령 줄과 파싱을 본다. TASK-0a 확인 (라)의 제목 꼴 둘을 모두 넣는다.
- `apps/web/scripts/release/__tests__/finish-promote.test.ts`: 관문 길 끝맺음·빌드 값 읽기·꼬리표 없음·되돌릴 판 찾기를 본다(task V4).
