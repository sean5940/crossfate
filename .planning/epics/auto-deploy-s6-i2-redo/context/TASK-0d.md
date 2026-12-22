# TASK-0d 설계 사본

워커가 읽는 테스트 계획 사본이다. TC 원문은 그 TC 를 `tested-by` 로 가진 구현 task 사본에 있다. 자동 TC(001~007·009~015)는 `context/TASK-1.md` 10절, 사람이 서명하는 TC-008·016 은 `context/TASK-2.md` 7절이다. 시그니처 원문은 `context/TASK-0a.md` 2절이다.

| 원본(Product) | git_blob |
|---|---|
| epics/auto-deploy-s6-i2-redo/test-plan.md | 6cf577a6010b1fdbcc18c87ffa34e0ee6457c872 |

## 1. 머리말과 oracle(테스트 계획 머리·1절 원문)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-auto-deploy-s6-i2-redo-001 한 번의 운영 반영에 실린 두 병합이 각자 리포트를 남긴다', ...)`. 테스트 태그에는 두지 않는다.
> 지금 동작이 그대로인지 보는 새 TC 는 `baseline: green` 을 붙인다(TC-015 하나).

| oracle | 이 계획에서의 뜻 |
|---|---|
| integration | Node 환경 프로세스 안에서 배포 실행기와 그 함수를 대역 위에서 부르고 반환값·리포트 줄·종료 코드·대역 상태·수집기 이벤트를 본다 |
| widget | jsdom 에서 기존 결제 화면을 렌더해 GA4 대역에 난 이벤트와 구매 버튼 요소를 본다 |
| device_manual | 배포 뒤 사람이 배포 리포트·Product 파일·S7 스냅샷·운영 주소를 보고 서명한다(TC-008·016, 코드로 쓰지 않는다) |

## 2. 공통 규칙(테스트 계획 1절 원문)

> - 이관 이름과 SQL: `M_DROP` = `0041_drop_legacy_column.sql`(SQL `ALTER TABLE results DROP COLUMN legacy_note;`), `M_ADD` = `0042_add_release_notes_table.sql`(SQL `CREATE TABLE release_notes (id INTEGER PRIMARY KEY, body TEXT);`). 이관을 쓰는 TC 는 `migrationSql: { [M_DROP]: …, [M_ADD]: … }` 를 world 옵션으로 넘긴다.
> - 차례 돌리기 도우미(`runWorld(options, inputOverrides)`, 테스트 파일 안): `world = createReleaseTestWorld(options)` 를 만들고 `before = await world.target.activeDeployment()` 와 그때의 `world.target.calls().length` 를 적는다. `log` 는 줄을 모으는 함수로, `build` 는 부른 횟수를 세는 함수로 바꿔 `res = await runRelease(world.input({ mergeCommitAt: mergedAt, ...inputOverrides }), { ...world.deps, log, build })` 를 부른다. `mergedAt` 은 `new Date(world.clock.now().getTime() - 60_000)` 이다. 「호출」 은 적어 둔 길이 뒤의 `calls()` 만 가리킨다. `input()` 기본값은 `epic` `auto-deploy-s6-i2-redo`, `env` `test` 다(ADR-0058 6절).
> - 에픽 리포트 줄: `res.epics[i].report` 에서 `- <표지>: ` 로 시작하는 줄을 표지로 찾고 그 뒤 글을 값으로 읽는다. 시각 값은 `Date.parse` 의 수로 견준다. 테스트는 `TZ` 를 정하지 않고 실제로 기다리지 않는다(대역 시계와 주입한 `sleep`).
> - 측정 이벤트: `res.epics[i].deployed`(`release_deployed`), `res.migrationEvent`(`release_migration_applied`), `world.collector.events()`(받은 전부)로 읽는다. 「빈칸 없음」 은 값이 `undefined`·`null`·빈 글이 아니라는 뜻이다.
> - 자격 값: 시험 안 고정 값 `CLOUDFLARE_API_TOKEN` = `token-test-0123456789`, `CLOUDFLARE_ACCOUNT_ID` = `acct-test`, `GA4_MEASUREMENT_ID` = `G-TEST000001`, `GA4_MP_API_SECRET` = `mp-secret-test-0123456789` 만 `env` 로 넘긴다. CI 환경 값을 읽지 않는다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다. 테스트 파일의 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(plan-qa-07).

## 3. 실행 환경(테스트 계획 4절 원문)

> - 테스트 루트: 자동 TC(001~007, 009~015)는 `test/acceptance/auto-deploy-s6-i2-redo/` 에 둔다(ADR-0058 7절). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 실행기: vitest. integration TC 파일은 머리에 `// @vitest-environment node`, widget TC(015) 파일은 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - 시험 진입점: `apps/web/test-support/release.ts` 의 `createReleaseTestWorld` 다. `createCloudflareReleaseTarget`·`createGitLog`·`createBrowserSmokeDriver`·CLI(`release:run`·`release:promote`)는 인수 시험에서 부르지 않는다. `createGa4MeasurementSender` 는 `fetch` 대역으로만 부른다(TC-009).
> - 시각: 대역 `Clock` 과 주입한 `sleep` 만 쓴다. 10분 감시 창을 실제로 기다리는 시험이 없다. 테스트는 `TZ` 를 정하지 않는다.
> - 시크릿·환경 값: `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`·`GA4_MEASUREMENT_ID`·`GA4_MP_API_SECRET` 를 CI job 환경에 넣지 않는다. 자격이 필요한 TC 는 1절 고정 값을 `env` 로 넘긴다.
> - 외부 호출: Cloudflare·운영 Worker·운영 D1·미리보기 D1·GA4·git 원격에 닿지 않는다.

## 4. 회귀 보존(테스트 계획 5절 원문)

> - 앞 증분 인수 시험 `test/acceptance/auto-deploy-s6/`: ADR-0058 은 `ReleaseResult` 에 칸을 더하고 지우지 않는다. 다만 아래 셋은 바뀐 동작에 걸릴 수 있다. 그 동작을 바꾸는 task 가 같은 PR 에서 기대값을 고친다(ADR-0058 7절, design-engineer-03).
>   - TC-auto-deploy-s6-011 은 `checkDeployCredentials` 를 두 칸 `deps` 로 부르고 `{ ok: true, missing: [] }` 와 `['deploy_doctor ok']` 를 통째로 견준다. 이제 `deps` 에 `checkPermissions`·`config`·`previewDatabaseId` 가 들고 `DoctorResult` 에 `warnings` 가 생기며 측정 비밀이 없으면 `warn` 줄이 붙는다.
>   - TC-auto-deploy-s6-001 은 `release_deployed` 기록 줄이 `log` 의 마지막 줄이라고 단언한다. `finishRelease` 가 그 뒤에 줄을 내면 걸린다.
>   - TC-auto-deploy-s6-010 의 감시 규칙은 `WATCH_MIN_ERRORS` 를 더해도 (가)~(라) 기대값이 그대로다((라) 는 오류 한 건이라 더욱 멈추지 않는다).
> - epic-20261102·e2-e3-54-23 의 GA4·결제 흐름 TC(`checkout_view`·`purchase_button_click`·동의 처리): 이 증분은 결제 화면과 `trackEvent` 를 바꾸지 않아 기대값 그대로다. TC-015 가 같은 진입점을 쓴다.
> - 연기 테스트 시험(`scripts/smoke-lib.test.mjs`): `createBrowserSmokeDriver` 를 `browser-smoke-driver.ts` 로 옮겨도(ADR-0058 2.7) 기존 연기 테스트의 인자·출력·표지 동작은 그대로여야 한다.

S4a 결정: 인수 시험 경로는 QA 소유라 엔지니어 task 가 고치면 `scope_violation` 이다. 그래서 앞 증분 두 TC 를 바뀐 동작 전후 모두에서 서게 이 task 가 미리 고친다.

- TC-auto-deploy-s6-011(`task1-pure.test.ts` 237~247행): `deps` 에 `checkPermissions: async () => ({ workersWrite: true, d1Write: true, method: 'token_policy' })`, `config`(시험 세계 기본 설정과 같은 꼴, 자리 표시가 아닌 값), `previewDatabaseId: 'd1-preview-0001'` 을 더한다. 결과는 `toMatchObject({ ok, missing })` 로 견준다. 각 경우 `env` 에 `GA4_MP_API_SECRET` 고정 값을 더해 `warn` 줄이 붙지 않게 하고 `lines` 는 그대로 `toEqual` 로 견준다. 기대값(빠진 이름과 그 순서)은 바꾸지 않는다.
- TC-auto-deploy-s6-001(`task2-run.test.ts` 89행): 「마지막 log 줄」 단언을 「`release_deployed` 기록 줄이 정확히 하나이고 `formatRecordLine(d)` 와 같다」 로 좁힌다. 줄 위치 단언만 뺀다.
- 두 고침 모두 지금(TASK-0a 뒤) green 이고 구현 task 뒤에도 green 이어야 한다. 다른 앞 증분 TC 는 고치지 않는다.

## 5. 파일 배치(S4a 결정)

모두 `test/acceptance/auto-deploy-s6-i2-redo/` 아래다. 시험 대상 층(부품 모듈·실행 차례·끝맺음·결제 화면)별로 나눈다. 자동 TC 는 모두 TASK-1 이 green 으로 만든다. 파일 이름에 task 번호를 넣지 않는다.

| 파일 | TC | 환경 | 이 TC 를 green 으로 만드는 task | 파일 머리 공통 단언에서 견줄 수 있는 값 |
|---|---|---|---|---|
| `modules.test.ts` | 009·011·012·013·014 | node | TASK-1 | TASK-0a 가 실제로 채운 상수(`MEASUREMENT_*`·`HYPOTHESIS_PARAMS`·`SECRET_ENV_NAMES`·`RELEASE_CONDITION_PATH`·`WATCH_*` 가운데 `WATCH_REQUEST_TIMEOUT_MS` 밖) |
| `checkout.test.tsx` | 015(baseline green) | jsdom | (TASK-1 이 깨지 않는다) | `CHECKOUT_PURCHASE_BUTTON_KEY` |
| `run.test.ts` | 001~007 | node | TASK-1 | 시험 세계(`createReleaseTestWorld`)와 `HYPOTHESIS_PARAMS` |
| `finish.test.ts` | 010 | node | TASK-1 | 시험 세계 |
| `support/` | 도우미(`runWorld`·`reportValue`·`epicReport`) | - | - | 시험 대상 심볼만 부른다. 상수를 견주지 않는다 |
| `env.test.ts`·`env.test.tsx` | 없음(이름 앞머리 `env:`) | node·jsdom | 환경 확인 | 없음 |

- `WATCH_REQUEST_TIMEOUT_MS` 는 TASK-0a 가 0 으로 둔 스텁이다. TC-014 는 그 TC 안에서 10000 을 먼저 견준다(테스트 계획 TC-014 전제). 이 단언이 TC-014 의 첫 실패 자리가 된다. TASK-1 이 시간 제한 동작과 함께 채운다.
- TC-015 는 앞 증분 시험 `test/acceptance/auto-deploy-s6/task3-checkout.test.tsx` 가 쓰는 결제 화면 진입점과 GA4 대역을 옮겨 쓴다. 쓰자마자 green 이다.
- env 시험이 보는 것: vitest 가 이 디렉토리를 CIC-0002 명령으로 줍는다. `createReleaseTestWorld` 를 import 해 만들 수 있고 `world.collector` 가 있다. jsdom 환경에서 TC-015 가 쓰는 결제 화면 도우미를 import 할 수 있다.

## 6. 테스트 계획 N절 요지

- 대역 시계: TC-001·007 은 버리는 world 의 `clock.now()` 를 `T0` 으로 삼고 새 world 의 시계가 그 뒤인지 먼저 확인한다.
- TC-010 (가)는 `finishRelease` 가 운영 반영 실패를 보고 이벤트 `sequence` 를 `halted` 로 낸다고 읽는다. 스스로 되돌림은 운영 반영이 끝난 뒤라 `clean` 그대로다(TC-005·010 (다)).
- `FinishInput.result` 의 `migrationEvent` 칸에는 null 을 넣는다.
- `isDestructiveMigration` 시험은 대문자 꼴만 쓴다.
- 미리보기 스모크에서 멈춘 차례는 이관 단계가 시작되지 않아 `migrationEvent` 가 null 이다(TC-004).
