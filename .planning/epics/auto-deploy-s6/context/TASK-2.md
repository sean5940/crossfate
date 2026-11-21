# TASK-2 설계 사본

워커가 읽는 ADR-0043 사본과 TC 원문이다. 시그니처 전문은 `context/TASK-0a.md` 3절, 순수 함수(`evaluateSmoke`·`watchProduction`·`checkDeployCredentials`·`onTime`·`migrationSequence`·`renderReleaseReport`·`redactSecrets`)의 규칙은 `context/TASK-1.md` 이다. TASK-1 이 머지된 뒤 이 task 가 서므로 그 함수들은 실제로 동작한다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0043-source-release-runner.md | d18d40c1d3f1a3fc9a134338c7ac3b249a002d37 |
| epics/auto-deploy-s6/test-plan.md | 3950a7b6b911235633ea15d55e287fc483b6a254 |

## 1. ADR-0043 2.2 차례(원문)

> `runRelease` 는 아래 단계를 이 순서로 한 번씩 돈다. 단계마다 끝난 시각을 `Clock` 으로 적는다. 어느 단계든 실패하면 뒤 단계를 하지 않고 실패 단계 표지와 사유를 기록한 뒤 끝낸다.
>
> | 순서 | 단계(`ReleaseStep`) | 배포 리포트 표지 | 하는 일 |
> |---|---|---|---|
> | 1 | `doctor` | 사전 점검 | 2.3 |
> | 2 | `build` | 빌드 | 2.9. 한 번만 빌드하고 미리보기와 운영이 같은 산출물을 쓴다 |
> | 3 | `preview_deploy` | 미리보기 배포 | 2.4. 미리보기 D1 에 미적용 이관을 적용하고 미리보기 Worker 에 올린다 |
> | 4 | `preview_smoke` | 미리보기 스모크 | 2.4 |
> | 5 | `rewind_point` | 되감기 지점 기록 | 2.5. 운영 D1 미적용 이관이 0건이면 5·6을 건너뛴다 |
> | 6 | `migrate` | 이관 적용 | 2.5 |
> | 7 | `promote` | 운영 반영 | 2.6. 끝난 시각이 「운영 반영 끝 시각」 이다 |
> | 8 | `watch` | 운영 감시 | 2.6 |
> | (9) | `rollback` | 코드 되돌림 | 감시가 상한을 넘었을 때만(2.6) |
>
> - 시각 조건으로 기다리는 단계가 없다. 방침·운영자 표기 페이지를 만들거나 바꾸는 단계가 없다.
> - 같은 병합 커밋으로 다시 돌 때: 시작할 때 `activeDeployment()` 의 커밋이 그 병합 커밋이면 2~4·7 을 건너뛰고 5·6(미적용 이관이 남았을 때)과 8 만 돈다. 운영 반영을 되풀이하지 않는다.
> - 사전 점검 실패는 종료 코드 2, 이름 줄 `deploy_doctor missing=<이름>` 은 `formatDoctor` 줄을 `log` 로 낸다(2.3).

## 2. ADR-0043 2.4 미리보기 배포(원문 발췌)

> - 미리보기 판은 따로 둔 미리보기 Worker 다. 3단계가 미리보기 D1 에 미적용 이관을 먼저 적용하고(`applyMigrations('preview')`) 미리보기 Worker 에 올린다(`deployPreview`). 미리보기 D1 이관이 실패하면 실패 단계는 「미리보기 배포」 다.
> - 미리보기 스모크(4단계)는 `deps.smoke.observe(deps.config.previewOrigin 이나 deployPreview 가 준 url)` 의 관측값을 `evaluateSmoke` 로 판정한다. 하나라도 실패하면 실패 단계 「미리보기 스모크」 와 처음 실패한 확인의 표지를 「실패한 확인」 으로 기록하고 끝낸다. 운영 D1 이관과 운영 반영을 하지 않는다.

## 3. ADR-0043 2.5 되감기 지점과 이관(원문)

> - 미적용 이관: `listPendingMigrations('production')` 이 병합 커밋의 `apps/web/migrations/` 가운데 운영 D1 에 적용되지 않은 파일 이름을 번호 순으로 준다. release.json `db_migrations` 에 적혔는지와 상관없이 전부가 대상이다.
> - 0건이면 5·6단계를 건너뛰고 `release_migration_applied` 기록도 쓰지 않는다.
> - 1건 이상이면 먼저 `recordRewindPoint()` 로 운영 D1 의 Time Travel 북마크를 읽어 기록한다. 호출이 실패하거나 빈 값이면 실패 단계 「되감기 지점 기록」 으로 끝낸다. 이관을 하나도 적용하지 않는다. 북마크 없이 `applyMigrations` 를 부르는 길은 코드에 없다.
> - 그다음 `applyMigrations('production')` 을 한 번 부른다. 이관 종류(더하기·지우기·고치기)를 보지 않는다. 끝난 뒤 `listPendingMigrations` 를 다시 읽어 적용된 이관(앞 목록 − 뒤 목록)과 실패한 이관(호출이 실패했으면 남은 것의 첫째)을 정한다. wrangler 출력 글을 읽어 가르지 않는다.
> - 적용이 실패했거나 뒤 목록이 비지 않았으면 실패 단계 「이관 적용」 으로 끝낸다. 남은 이관 적용과 운영 반영을 하지 않는다. 기록에는 북마크 값, 적용된 이관 이름, 실패한 이관 이름이 남는다.
> - 되감기: `ReleaseTarget` 에 되감기 메서드가 없다. 실행기는 실패·스스로 되돌림 어느 때도 운영 D1 을 되감지 않는다. 배포 리포트에 북마크 값과 사람이 쓸 되감기 명령 한 줄을 남기고 되감을지는 사람이 정한다.
> - 운영 반영은 6단계가 성공하고 미적용 이관이 0건일 때만 한다.

S4a 주: `runMigrateStep` 은 5·6단계만 하는 같은 함수이고 `runRelease` 가 그것을 부른다. `release_migration_applied` 기록 줄은 이관 단계가 끝날 때 `log` 로 낸다(적용 끝·되감기 지점 기록 실패·적용 실패 어느 쪽이든).

## 4. ADR-0043 2.6 운영 반영·감시·스스로 되돌림(원문 발췌)

> - 운영 반영: `activeDeployment()` 로 배포 전 판의 버전 id 를 적어 둔 뒤 `promote(commit)` 이 2단계 산출물을 운영 Worker 에 올리고 버전에 병합 커밋 sha 를 꼬리표로 단다. 다시 빌드하지 않는다. `promote` 가 끝난 시각이 운영 반영 끝 시각이다.
> - 스스로 되돌림: `activate(배포 전 버전 id)` 로 코드만 돌린다. 운영 D1 은 그대로다(적용된 이관이 남는다). 돌린 시각, 북마크 값, 스스로 되돌림 표시를 기록한다. 끝난 꼴은 `self_rollback`, 종료 코드 3 이다. `activate` 가 실패하면 끝난 꼴 `rollback_failed`, 종료 코드 4 다.
> - 끝난 꼴 `live` 는 종료 코드 0, `halted` 는 1(사전 점검 실패는 2)이다. 감시가 상한을 넘지 않고 끝나면 `live`.

## 5. 2.7 기록(발췌)과 2.9 빌드 단계

- 어느 꼴로 끝나도 `release_deployed` 기록 줄을 `log` 로 맨 끝에 한 번 낸다. `res.report` 는 `renderReleaseReport(deployed, migration)` 의 줄이다. 모든 `log`·기록·리포트 글은 `redactSecrets(text, deps.env)` 를 거친다. 칸 의미와 `on_time`·`sequence` 규칙은 `context/TASK-1.md` 4절이다.
- 2단계 `build` 는 `deps.build()` 를 한 번 부른다. 부르기 전에 `REQUIRED_BUILD_ENV` 에 든 이름이 `deps.env` 에 비어 있으면 실패 단계 「빌드」 로 끝낸다. 실패하면 `halted`(종료 코드 1).

## 6. TC 원문(테스트 계획 2절)

### TC-auto-deploy-s6-001 이관 없는 병합이 사람 대기 없이 운영 반영까지 가고 시각 셋과 승인 0 이 리포트에 남는다
verifies: AC-auto-deploy-s6-001; oracle: integration; observes: EVT-auto-deploy-s6-01

- 전제: `runWorld()`(미적용 이관 없음, 스모크 관측 기본값, 자격 있는 환경). `before.commit` 이 `before` 다.
- 동작: 도우미가 `runRelease` 를 한 번 부른다. 대조로 새 world 에서 `runWorld({}, { humanApprovals: 2 })` 를 부른다.
- 관측 결과: `res.exitCode` 0. `res.deployed` 가 `record` `release_deployed`, `outcome` `live`, `mergeCommit` `merge`, `humanApprovals` 0, `failedStep`·`failedCheck` null 이고 `mergeCommitAt`(= `mergedAt`) < `previewSmokePassedAt` < `prodLiveAt` 다. `steps` 의 `step` 이 정확히 `doctor`·`build`·`preview_deploy`·`preview_smoke`·`promote`·`watch` 순서이고 `endedAt` 이 줄지 않는다(방침 페이지를 만들거나 사람을 기다리는 단계가 없다). `on_time` 이 `onTime(res.deployed)` 와 같다. `res.migration` 이 null 이다. 리포트에 「병합 커밋 시각」·「미리보기 스모크 통과 시각」·「운영 반영 끝 시각」 줄이 이 순서로 있고 값이 기록의 세 시각과 같으며 `- 사람 승인 기록 수: 0` 줄이 있다. 실행 뒤 `activeDeployment()` 의 `commit` 이 `merge` 이고 `versionId` 가 `res.deployed.versionId` 와 같고 `before.versionId` 와 다르다. 호출은 `promote` 1, `deployPreview` 1(`previewDeploys()` 1), `recordRewindPoint` 0, `stage` 가 `production` 인 `applyMigrations` 0, `activate` 0 이고 `build` 는 1번 불렸다. 기록 줄은 `release_deployed` 정확히 하나(EVT-auto-deploy-s6-01)이고 `log` 마지막 줄이며 `formatRecordLine(res.deployed)` 와 글자 그대로 같다. `release_migration_applied` 줄은 없다. 대조는 `humanApprovals` 2, `on_time` `no`, 리포트 `- 사람 승인 기록 수: 2` 다.

### TC-auto-deploy-s6-002 미적용 이관 둘이 적힌 것과 상관없이 북마크 뒤, 운영 반영 앞에 모두 적용된다
verifies: AC-auto-deploy-s6-002; oracle: integration; observes: EVT-auto-deploy-s6-02

- 전제: `runWorld({ pending: [M_DROP, M_ADD] }, { declaredMigrations: [M_ADD] })`. `M_DROP` 은 release.json `db_migrations` 에 적히지 않은 앞 병합의 이관이다.
- 동작: 도우미가 `runRelease` 를 한 번 부른 뒤 `world.target.listPendingMigrations('production')` 을 읽는다. 대조로 새 world 에서 같은 `pending` 에 `declaredMigrations: []` 로 부른다.
- 관측 결과: `exitCode` 0, `deployed.outcome` `live`. `res.migration` 이 `record` `release_migration_applied`, `rewindPoint` 가 빈 글이 아닌 문자열, `pending` 과 `applied` 가 `[M_DROP, M_ADD]`, `failed` null, `declaredCount` 1, `declared` `yes`, `sequence` `clean` 이다. `rewindPointAt` < `appliedAt` < `deployed.prodLiveAt` 다. 호출에서 `recordRewindPoint`(1번)가 `production` 의 `applyMigrations`(1번)보다 앞이고 그것이 `promote`(1번)보다 앞이다. `steps` 가 `doctor`·`build`·`preview_deploy`·`preview_smoke`·`rewind_point`·`migrate`·`promote`·`watch` 순서다. 리포트의 「북마크 값」 값이 `migration.rewindPoint` 와 같고 「적용한 이관」 값에 두 이름이 모두 있으며 「이관 적용 시각」 값이 `appliedAt` 과 같다. 실행 뒤 운영 미적용 이관이 `[]` 이고 `rewinds()` 0, 활성 배포 `commit` 이 `merge` 다. 기록 줄은 `release_migration_applied` 정확히 하나(EVT-auto-deploy-s6-02)가 `release_deployed` 줄보다 앞에 있고 `formatRecordLine(res.migration)` 과 같다. 대조는 `applied` 가 같은 둘이고 `declaredCount` 0, `declared` `no`, `sequence` `clean` 이다.

### TC-auto-deploy-s6-003 되감기 지점을 기록하지 못하면 이관을 하나도 적용하지 않고 운영 코드가 그대로다
verifies: AC-auto-deploy-s6-003; oracle: integration; observes: EVT-auto-deploy-s6-02

- 전제: `runWorld({ pending: [M_ADD], failRewindPoint: true }, { declaredMigrations: [M_ADD] })`.
- 동작: 도우미가 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: `exitCode` 1, `deployed.outcome` `halted`, `failedStep` `되감기 지점 기록`, `prodLiveAt` null, `on_time` `no`. 리포트에 `- 실패 단계: 되감기 지점 기록` 줄이 정확히 하나 있다. 운영 미적용 이관이 `[M_ADD]` 그대로이고 활성 배포가 `before` 와 깊게 같다. 호출은 `production` 의 `applyMigrations` 0, `promote` 0, `activate` 0 이고 `rewinds()` 0 이다. `res.migration` 은 `rewindPoint` null, `applied` `[]`, `declared` `yes`, `sequence` `halted` 이고 그 기록 줄이 정확히 하나 있다.

### TC-auto-deploy-s6-004 둘째 이관이 실패하면 운영 코드가 그대로이고 되감기 없이 북마크와 실패한 이관이 남는다
verifies: AC-auto-deploy-s6-004; oracle: integration; observes: EVT-auto-deploy-s6-02

- 전제: `runWorld({ pending: [M_DROP, M_ADD], failMigration: M_ADD }, { declaredMigrations: [M_DROP, M_ADD] })`.
- 동작: 도우미가 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: `exitCode` 1, `deployed.outcome` `halted`, `failedStep` `이관 적용`. 활성 배포가 `before` 와 깊게 같고 `promote` 호출 0, `rewinds()` 0 이다. `production` 의 `applyMigrations` 호출이 정확히 1 이다(남은 이관을 다시 적용하지 않는다). `res.migration` 이 `rewindPoint` 빈 글이 아닌 문자열, `applied` `[M_DROP]`, `failed` `M_ADD`, `declaredCount` 2, `sequence` `halted` 다. 운영 미적용 이관이 `[M_ADD]` 다. 리포트의 「북마크 값」 값이 `migration.rewindPoint` 와 같고 「적용한 이관」 값에 `M_DROP` 이 있고 `M_ADD` 가 없으며 `- 실패 단계: 이관 적용` 줄과 「실패한 이관」 값 `M_ADD` 가 있다.

### TC-auto-deploy-s6-005 구매 버튼이 없는 판은 미리보기 스모크에서 멈추고 운영 D1 과 운영 코드를 건드리지 않는다
verifies: AC-auto-deploy-s6-005; oracle: integration

- 전제: `runWorld({ pending: [M_ADD], smoke: { purchaseButtonVisible: false } }, { declaredMigrations: [M_ADD] })`. 대조 셋은 같은 `pending` 에 `smoke` 만 `{ home: 500 }`, `{ result: 503 }`, `{ checkout: 500 }` 으로 바꾼 새 world 다.
- 동작: 경우마다 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: `exitCode` 1, `deployed.outcome` `halted`, `failedStep` `미리보기 스모크`, `failedCheck` `결제 화면 구매 버튼`, `previewSmokePassedAt` null 이다. 리포트에 `- 실패 단계: 미리보기 스모크` 와 `- 실패한 확인: 결제 화면 구매 버튼` 줄이 있다. 운영 미적용 이관이 `[M_ADD]` 그대로이고 활성 배포가 `before` 와 깊게 같다. 호출은 `recordRewindPoint` 0, `production` 의 `applyMigrations` 0, `promote` 0 이고 `previewDeploys()` 는 1 이다. `res.migration` 이 null 이고 `release_migration_applied` 기록 줄이 없다(이관 단계가 시작되지 않았다). 대조 셋은 `failedCheck` 가 차례로 `홈`·`결과 화면`·`결제 화면` 이고 나머지 단언이 같다.

### TC-auto-deploy-s6-006 감시가 상한을 넘으면 코드만 배포 전 판으로 돌아가고 적용된 이관은 그대로다
verifies: AC-auto-deploy-s6-006; oracle: integration; observes: EVT-auto-deploy-s6-01

- 전제: `runWorld({ pending: [M_ADD], prodStatus: () => 500 }, { declaredMigrations: [M_ADD] })`. 대조는 `prodStatus: (path) => (path === '/' ? 500 : 200)`(경로 하나만 계속 5xx)인 새 world 다.
- 동작: 경우마다 `runRelease` 를 한 번 부른 뒤 운영 미적용 이관과 `activeDeployment()` 를 읽는다.
- 관측 결과: `exitCode` 3, `deployed.outcome` `self_rollback`, `on_time` `no`. 실행 뒤 활성 배포가 `before` 와 깊게 같다(`versionId` 가 배포 전 판, `commit` `before`). 호출에서 `promote`(1번) 뒤에 `activate`(1번)가 있다. 운영 미적용 이관이 `[]` 이고(그 이관은 적용된 채다) `rewinds()` 0, `migration.applied` `[M_ADD]`, `migration.sequence` `clean` 이다. `deployed.prodLiveAt` < `deployed.rolledBackAt` 이고 `deployed.rewindPoint` 가 `migration.rewindPoint` 와 같은 빈 글이 아닌 문자열이다. `deployed.watch.requests` 가 `WATCH_MIN_REQUESTS` 이상이고 `watch.serverErrors` 가 1 이상이다. `steps` 의 마지막 `step` 이 `rollback` 이다. 리포트의 「돌린 시각」 값이 `rolledBackAt` 과 같고 「북마크 값」 값이 `rewindPoint` 와 같으며 `- 스스로 되돌림: 예` 줄이 있다. `release_deployed` 기록 줄이 정확히 하나이고 `outcome` 이 `self_rollback` 이다. 대조도 `exitCode` 3 이고 활성 배포가 `before` 와 같다.

### TC-auto-deploy-s6-007 wrangler 인증이나 계정 id 가 없으면 빠진 항목을 대고 2 로 끝나며 미리보기 배포를 만들지 않는다
verifies: AC-auto-deploy-s6-007; oracle: integration; observes: EVT-auto-deploy-s6-01

- 전제: (가) wrangler 인증 없음: `runWorld({ env: { CLOUDFLARE_ACCOUNT_ID: 'acct-test' }, whoami: false })`. (나) 계정 id 없음: `runWorld({ env: { CLOUDFLARE_API_TOKEN: 'token-test-0123456789' }, configAccountId: null })`. (다) 대조: `runWorld({ env: {}, whoami: true, configAccountId: 'acct-from-config' })`.
- 동작: 경우마다 `runRelease` 를 한 번 부른다.
- 관측 결과: (가)·(나) 는 `exitCode` 2, `deployed.outcome` `halted`, `failedStep` `사전 점검` 이다. `log` 에 `deploy_doctor missing=` 로 시작하는 줄이 정확히 하나이고 (가) 는 `deploy_doctor missing=wrangler 인증`, (나) 는 `deploy_doctor missing=계정 id` 다. `previewDeploys()` 0, `build` 0번, 호출에 `deployPreview`·`applyMigrations`·`promote` 가 없고 활성 배포가 `before` 와 깊게 같다. `release_deployed` 기록 줄이 정확히 하나 있다(사전 점검에서 멈춘 병합도 분모에 남는다). (나) 는 `log` 줄과 `res.report` 줄 어디에도 `token-test-0123456789` 가 없다. (다) 는 `exitCode` 0 이고 `deploy_doctor missing=` 줄이 없다.

## 7. 재계획 메모(2026-11-19, S4a 반복 2)

TASK-2 는 한때 dropped 였고 `run.ts` 의 `runRelease`·`runMigrateStep` 은 아직 TASK-0a 스텁이다. lite 게이트가 dropped 까지 세어 대체 task 를 따로 두면 여섯이 되므로 TASK-2 를 다시 todo 로 열었다. 워커는 아래 셋을 따른다.

- 인수 시험 파일은 이미 머지돼 있다(`test/acceptance/auto-deploy-s6/task2-run.test.ts`, TASK-0d). 시험은 고치지 않는다. 채운 뒤 TC-001~007 일곱이 처음 모두 green 이어야 한다.
- 확인 1(빌드 값 검사 위치): 시험 세계 기본 `env` 에 `NEXT_PUBLIC_SITE_URL` 이 없을 수 있다. `REQUIRED_BUILD_ENV` 를 `deps.env` 로만 검사하면 TC-001·002·006 이 빌드 단계에서 멈춘다. 먼저 `test-support/release.ts` 의 기본 `env` 를 읽고 값이 없으면 `runRelease` 가 `deps.env` 에 저장소 `.env.production` 에서 읽은 값을 합친 뒤 검사하게 둔다(`run.ts` 안에서만 푼다. 시험 세계와 시험은 고치지 않는다). 그래도 TC 와 맞지 않으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 확인 2(오래된 버전 꼬리표): `activeDeployment()` 가 `commit: null`(꼬리표 없는 옛 판)을 주면 같은 병합 커밋 재실행으로 보지 않고 처음부터 돈다(TASK-3 A8).
