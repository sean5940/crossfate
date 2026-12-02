# TASK-2 설계 사본

시그니처 원문: `context/TASK-0a.md` 2절. TASK-0a 확인 항목의 답: TASK-0a 의 구현 문서와 PR 본문(`context/TASK-0a.md` 6절 (가)~(바)).
인용 안의 「발견 TASK-n」 은 앞 증분 auto-deploy-s6 의 task 번호다. 이 에픽 task 가 아니다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0058-release-records-and-carried-merges.md | caddc5e02164b7e5b8e5703ce45970eacbc7b1ee |
| epics/auto-deploy-s6-i2-redo/test-plan.md | 6cf577a6010b1fdbcc18c87ffa34e0ee6457c872 |
| epics/auto-deploy-s6-i2-redo/release.json | fda076ed62867139a606a0034c6dcb38ba82f02b |

## 1. ADR-0058 2.1 이음매(원문 일부)

> - 이음매는 ADR-0043 2.1 의 명령 줄 그대로이고 인자 둘이 는다: `--epic <key>`(이 실행을 부른 에픽. 없으면 git 에서 찾은 것만 쓴다), `--env production|test`(기본 production). 관문 길의 `release:promote` 도 같은 두 인자를 받는다.
> - `--record` 파일에 `epics` 칸이 는다(6절). 앞 칸(`deployed`·`migration`·`report`)은 그대로라 하네스가 지금 읽는 꼴이 깨지지 않는다.

6절 원문:

```text
apps/web/scripts/release/cli.ts   // 바뀜
  CLI: run     ... [--epic <key>] [--env production|test]
  CLI: promote ... [--epic <key>] [--env production|test]   // 관문 길의 운영 반영 진입점(ADR-0043 N절)도 같은 두 인자
  // --record 파일: { "deployed", "migration", "report"(그대로), "epics": [{ "epic", "carried", "report": string[], "event": ReleaseDeployedEvent }], "migrationEvent": ReleaseMigrationEvent | null, "measurement": { "sent", "reason" } }
```

`cli.ts` 는 실제 의존을 만든다.

- `createGitLog({ runner, cwd })`, `createGa4MeasurementSender({ env: process.env, measurementEnvName: 'GA4_MEASUREMENT_ID', fetch })`. 둘의 동작은 TASK-1 몫이고 심볼은 TASK-0a 가 export 해 둔다.
- `readMigrationSql`(이관 디렉토리의 파일 읽기), `readEnvFile`(지금 `readEnvProduction` 을 감쌈), `previewDatabaseId`(`wrangler.jsonc` `env.preview` 의 `database_id`), `createCloudflareReleaseTarget({ runner, fetch, config, env, cwd })`.
- `--env` 값이 `production`·`test` 밖이면 사용법 오류로 끝난다(기존 인자 오류와 같은 종료 코드).
- `measurementEnvName` 은 release.json `analytics.measurement_env` 값(`GA4_MEASUREMENT_ID`) 그대로다.

## 2. ADR-0058 2.6 checkPermissions(원문)

> - `checkPermissions()`(Cloudflare 어댑터): 먼저 `GET /user/tokens/verify` 로 토큰 id 를 얻고 `GET /user/tokens/{id}` 의 정책에서 권한 그룹 이름을 읽는다. Workers 쓰기는 「Workers Scripts Write」, D1 쓰기는 「D1 Write」 가 이 계정 자원에 붙어 있으면 참이다. 계정 소유 토큰이면 같은 두 호출의 `/accounts/{account_id}/tokens/…` 판을 쓴다. 토큰 정보를 읽을 권한이 없어 403 이면 행동으로 본다: D1 쓰기는 미리보기 D1 에 `_release_doctor` 표 한 줄을 쓰고 지우는 요청, Workers 쓰기는 미리보기 Worker 의 설정을 읽은 값 그대로 다시 쓰는 요청이다. 둘 다 운영 자원에 닿지 않고 미리보기 배포를 만들지 않는다. 그래도 판정이 서지 않으면 거짓으로 본다(모자라면 시작하지 않는 쪽).
> - 권한 그룹 이름과 두 API 경로는 확인하지 못했다(venture-brief 3절 구현 난이도). TASK-0a 가 Cloudflare 문서와 지금 토큰으로 확인해 이 절과 어댑터를 맞춘다(N절).

6절 원문:

```text
apps/web/scripts/release/cloudflare-target.ts   // 바뀜
  // checkPermissions·deploymentHistory 를 구현한다(2.6·2.7). CommandRunner 와 함께 fetch 를 받는다
  export function createCloudflareReleaseTarget(options: { runner: CommandRunner; fetch: typeof fetch; config: ReleaseConfig; env: Readonly<Record<string, string | undefined>>; cwd: string }): ReleaseTarget
  export function permissionsFromPolicies(policies: unknown, accountId: string): { workersWrite: boolean; d1Write: boolean }   // 권한 그룹 이름 표는 TASK-0a 가 맞춘다
```

- `checkPermissions()` 는 throw 하지 않는다. `method` 는 정책으로 판정했으면 `token_policy`, 행동 확인이면 `probe`, 판정이 서지 않으면 `unknown` 이다.
- 권한 그룹 이름은 TASK-0a 확인 (나)의 답을 쓴다. TASK-0a 가 확인하지 못했으면 ADR 가정 이름(「Workers Scripts Write」·「D1 Write」)을 쓰고 「판정 요약」 에 미확인이라고 적는다(ADR-0058 2.6). 멈추지 않는다.
- 행동 확인의 `_release_doctor` 표는 미리보기 D1 에만 쓴다. 운영 D1 id(`config.d1.production`)로 가는 요청이 코드에 없어야 한다(V1 의 대역 확인).
- API 응답 본문과 오류 사유는 `redactSecrets` 를 거친다. 토큰은 `Authorization: Bearer` 헤더로만 넘긴다.

## 3. ADR-0058 2.7·2.8 이 task 몫(원문 일부)

> - 다시 돌다 상한을 넘을 때: `ReleaseTarget.deploymentHistory()` 에서 커밋 꼬리표가 이번 병합 커밋이 아닌 가장 최근 배포를 되돌릴 판으로 쓴다. 그런 판이 없을 때만 `rollback_failed`(종료 코드 4)다(발견 TASK-2).
> - 꼬리표 확인: `promote` 뒤 `activeDeployment()` 의 버전 id 가 배포 전과 다르면 운영 반영 끝으로 본다. 꼬리표(`commit`)가 null 이면 리포트에 「버전 꼬리표: 없음」 을 쓰고 멈추지 않는다.
> - wrangler 출력 파서(발견 TASK-3)는 이 증분의 첫 실제 배포에서 확인된다. 출력이 다르면 미리보기·이관 단계에서 멈추는 쪽이라 운영은 그대로다. 확인한 출력 꼴은 그 날의 배포 리포트와 이 ADR N절에 적는다.

`deploymentHistory()` 는 운영 Worker 의 배포 목록을 최근 것부터 `DeploymentInfo[]`(`createdAt` 포함)로 준다. 명령과 출력 꼴은 TASK-0a 확인 (다)의 답을 쓴다. `wrangler deployments list --json` 같은 꼴이 기본 갈래다. 출력을 읽지 못하면 빈 목록을 돌려준다(되돌릴 판이 없음 → `rollback_failed`, ADR-0058 2.7). 그렇게 한 것을 「판정 요약」 에 적는다. 기존 `activeDeployment()` 가 `createdAt` 을 채우게 한다. 되돌릴 판을 고르는 쪽(`run.ts`)은 TASK-1 몫이다.

## 4. ADR-0058 2.9 배포(원문 일부)

> - 이 에픽 release.json: `target` 은 `cloudflare-workers`, `build` 는 프로젝트 release.json 과 같은 `release:build`, 이관이 없어 `db_migrations` 는 빈 목록이다.
> - 첫 실행 전 준비(한 번, 운영자나 대화 세션. 워커는 원격 자격이 없다):
>   1. 무인 세션 토큰에 Workers 쓰기·D1 쓰기 권한이 있다. 2.6 의 권한 확인이 쓰는 토큰 정보 읽기 권한도 주면 행동 확인으로 내려가지 않는다.
>   2. 미리보기 D1 을 만들고 `env.preview` `database_id`·`release.config.json` 을 채운 PR 을 머지한다.
>   3. GA4 속성에서 Measurement Protocol API secret 을 만들어 Keychain `ai-config/GA4_MP_API_SECRET` 에 넣는다.
>   4. GA4 속성에 이벤트 범위 맞춤 측정기준 `on_time`·`outcome`·`sequence`·`epic`·`carried` 를 등록한다(criteria.json 이 매개변수로 거른다).
> - 배포 차례: 관문을 켠 동안은 `release:dev` → 사람 승인(관문 규칙이 요구할 때) → `release:promote`, 끈 동안은 `release:run` 이다(ADR-0043 N절). 어느 쪽이든 실행기 안에 사람 입력을 기다리는 자리가 없다.
> - 롤백: 자동 배포를 끄려면 release.json `target` 을 `none` 으로 돌린다.

준비 1~4 는 워커 몫이 아니다. 이 task 는 준비 2 가 끝나기 전에 미리보기 자리 표시 값을 지어 넣지 않는다. 사전 점검 5번이 멈추는 것이 맞는 동작이다.

## 5. AC-008 과 Product release.json(ADR-0058 N절 원문 일부)

> 2. 질문: AC-008 의 release.json 27개는 Product 파일이라 S4b 워커가 바꾸지 못하고, 바꾸면 그 에픽들의 S3 승인 묶음이 바뀌어 이미 S6 를 지난 에픽의 S3 가 다시 열리고 옛 병합 커밋으로 S6 가 다시 돌 수 있습니다(운영이 되감긴다). 어떻게 할까요. … 제안: (가).
>
> 하네스 쪽 일 5. 상류 확인 요청 2 의 답이 (가)면 27개 release.json 을 바꾸는 쓰기와 그 에픽들의 S6 재실행 막기.

이 task 는 Product 파일을 쓰지 않는다. AC-008 의 Source 쪽 몫은 실행기가 target none 에픽의 병합도 찾아 기록하는 것이다. `--epic` 이 없거나 그 병합이 같은 판에 실렸을 때도 그렇다(ADR-0058 2.2, TASK-1 이 만드는 경로). 이 task 는 CLI 가 그 경로를 실제 git·Cloudflare 의존으로 잇는다. 27개를 바꾸는 쓰기는 하네스 쪽 일이라 PR 본문에 「Product 쪽 남은 일」 로 적는다.

## 6. ADR-0058 N절 하네스 쪽 일(원문)

> 1. S6·프로젝트 실행이 `--record` 파일의 `epics[].report` 를 그 에픽의 `epics/<key>/release-report.md` 에 옮기고, 함께 실린 에픽의 리포트가 「함께 올라갔다」 한 줄로 끝나지 않게 한다(REQ-001).
> 2. S6·프로젝트 실행이 `--epic` 과 `--approvals`(사람 승인 기록 수, 자동 운영 반영이면 0)를 넘기고 S6 환경 허용 목록에 `GA4_MP_API_SECRET` 를 더한다.
> 3. S7 스냅샷이 Measurement Protocol 이벤트를 세는지(세션 단위·스모크 제외 규칙), 매개변수 거르기에 맞춤 측정기준이 드는지 첫 실제 배포 다음 스냅샷으로 확인한다. 세지 않으면 4절 B 로 바꾸는 일을 연다.
> 4. `deploy_doctor` 가 `release:doctor` 와 같은 다섯 항목을 보게 한다.
> 5. 상류 확인 요청 2 의 답이 (가)면 27개 release.json 을 바꾸는 쓰기와 그 에픽들의 S6 재실행 막기.

`release:doctor` 스크립트(`cli.ts doctor`)가 다섯 항목을 보게 하는 것은 이 task 몫이다. 판정 함수 `checkDeployCredentials` 는 TASK-1 몫이고 이 task 는 실제 의존을 넘긴다. 하네스 `deploy_doctor` 는 워커 몫이 아니다.

## 7. TC 원문(테스트 계획 2절)

### TC-auto-deploy-s6-i2-redo-008 이 증분이 main 에 병합된 뒤 진행 중 에픽의 release.json 가운데 target none 이 없다
verifies: AC-auto-deploy-s6-i2-redo-008; oracle: device_manual; phase: post_deploy; web-path: /

- 전제: 이 에픽 root 가 main 에 병합됐고 ADR-0058 N절 상류 확인 요청 2 의 답대로 Product release.json 을 바꾸는 쓰기가 끝났다. 진행 중 에픽은 PRD 용어집 정의대로 release.json 이 있고 `venture/viability.json` 의 `verdict` 가 kill 이 아니며(운영자 결정으로 go 가 된 에픽은 진행 중이다) `measure/verdict.md` 가 폐기로 끝나지 않은 에픽이다.
- 동작: Product 저장소 main 에서 `epics/*/release.json` 을 모두 열어 위 기준으로 진행 중 에픽을 고르고 그 `target` 값을 센다. 몇 개를 셌는지와 제외한 에픽(폐기 판정)의 이름을 서명 본문에 적는다.
- 관측 결과: 진행 중 에픽 release.json 가운데 `target` 이 `none` 인 것이 0개다. 바뀐 것은 모두 `cloudflare-workers` 다.

### TC-auto-deploy-s6-i2-redo-016 첫 실제 자동 배포 뒤 에픽 리포트에 시각·승인 0·측정 기록 보냄이 적히고 다음 S7 스냅샷이 배포 기록을 센다
verifies: AC-auto-deploy-s6-i2-redo-001, AC-auto-deploy-s6-i2-redo-007; oracle: device_manual; phase: post_deploy; web-path: /

- 전제: 이 에픽 root 가 main 에 병합돼 S6 의 자동 배포 차례가 운영 반영까지 끝났고(중간에 멈췄으면 그 뒤 운영 반영까지 끝난 첫 차례) 그 뒤 S7 측정 스냅샷이 한 번 이상 만들어졌다. ADR-0058 2.9 준비 1~4 가 끝났다.
- 동작: Product `epics/auto-deploy-s6-i2-redo/release-report.md` 를 읽는다. 같은 운영 반영에 다른 에픽 병합이 실렸으면 그 에픽의 `release-report.md` 도 읽는다. Cloudflare 배포 목록에서 운영 Worker 의 활성 배포를 본다. 다음 S7 스냅샷 `measure/metrics/<날짜>.json` 의 `ga4.events` 를 본다. 운영 주소 `/` 를 연다.
- 관측 결과: 리포트에 병합 커밋 시각·미리보기 스모크 통과 시각·운영 반영 끝 시각이 이 순서의 시각으로 적혀 있고 사람 승인 기록 수가 적혀 있으며(관문이 승인을 요구하지 않은 판이면 0), 「함께 실림」·「날짜 조건 병합」·「측정 기록 보냄: 예」 줄이 있다. 함께 실린 에픽의 리포트도 같은 줄을 가지고 「함께 올라갔다」 한 줄로 끝나지 않는다. 운영 활성 배포가 그 차례의 병합 커밋으로 만든 판이다. S7 스냅샷의 `ga4.events.release_deployed` 가 1 이상이다. `/` 가 5xx 없이 열리고 「교차운세」 가 보인다. 리포트와 S6 출력 어디에도 Cloudflare API 토큰과 Measurement Protocol API secret 값이 없다.

두 TC 는 배포 뒤 사람이 서명한다. 이 task 의 자동 확인은 4절 V 의 비인수 시험이다. 인수 시험은 `createCloudflareReleaseTarget`·CLI 를 부르지 않는다(테스트 계획 4절).
