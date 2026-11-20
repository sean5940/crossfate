# TASK-0d 설계 사본

워커가 읽는 테스트 계획 사본이다. TC 원문은 그 TC 를 `tested-by` 로 가진 구현 task 사본에 있다: TC-008~012 는 `context/TASK-1.md`, TC-001~007 은 `context/TASK-2.md`, TC-013·014 는 `context/TASK-3.md`. 시그니처 원문은 `context/TASK-0a.md` 3절이다.

| 원본(Product) | git_blob |
|---|---|
| epics/auto-deploy-s6/test-plan.md | 3950a7b6b911235633ea15d55e287fc483b6a254 |

## 1. 공통 규칙(테스트 계획 1절 원문)

- 이관 이름: `M_DROP` = `0041_drop_legacy_column.sql`(열을 지우는 이관), `M_ADD` = `0042_add_release_notes_table.sql`(새 표를 더하는 이관). 대역은 이름만 보고 종류를 가리지 않는다. 실행기도 종류를 보지 않는다(ADR-0043 2.5).
- 차례 돌리기 도우미(`runWorld(options, inputOverrides)`, 테스트 파일 안): `world = createReleaseTestWorld(options)` 를 만들고 `before = await world.target.activeDeployment()` 와 그때의 `world.target.calls().length` 를 적는다. `log` 는 줄을 모으는 함수로, `build` 는 부른 횟수를 세는 함수로 바꿔 `res = await runRelease(world.input({ mergeCommitAt: mergedAt, ...inputOverrides }), { ...world.deps, log, build })` 를 부른다. `mergedAt` 은 `new Date(world.clock.now().getTime() - 60_000)` 이다. 「호출」 은 적어 둔 길이 뒤의 `calls()` 만 가리킨다.
- 기록 줄: `log` 줄 가운데 `{` 로 시작하고 JSON 으로 읽히며 `record` 칸이 있는 줄이다.
- 리포트 줄: `res.report` 에서 `- <표지>: ` 로 시작하는 줄을 표지로 찾고 그 뒤 글을 값으로 읽는다. 시각 값은 `Date.parse` 로 읽어 기록의 시각과 견준다.
- 시각 견줌은 `Date.parse(...)` 의 수로 한다. 테스트는 `TZ` 를 정하지 않고 실제로 기다리지 않는다(대역 시계와 주입한 `sleep`).
- 자격 값: 시험 안 고정 값 `CLOUDFLARE_API_TOKEN` = `token-test-0123456789`, `CLOUDFLARE_ACCOUNT_ID` = `acct-test` 만 `env` 로 넘긴다. CI 환경 값을 읽지 않는다.
- 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다. 공통 머리에서 다른 task 의 값을 견주지 않는다.

oracle 표(테스트 계획 1절): integration 은 Node 환경에서 배포 실행기와 그 함수를 대역 위에서 부르고 반환 기록·리포트 줄·종료 코드·대역 상태를 본다. widget 은 jsdom 에서 기존 결제 화면을 렌더해 GA4 대역에 난 이벤트와 구매 버튼 요소를 본다. device_manual(TC-014)은 코드로 쓰지 않는다.

## 2. 실행 환경(테스트 계획 4절 원문)

- 테스트 루트: 자동 TC(001~013)는 `test/acceptance/auto-deploy-s6/` 에 둔다. 경로에 `acceptance` 가 들어 CIC-0002 에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
- 실행기: vitest. integration TC 파일은 머리에 `// @vitest-environment node`, widget TC(013) 파일은 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
- 시험 진입점: `apps/web/test-support/release.ts` 의 `createReleaseTestWorld`(TASK-0a 가 실제로 둔다). `createCloudflareReleaseTarget`·`createBrowserSmokeDriver`·CLI 는 인수 시험에서 부르지 않는다.
- 시각: 대역 `Clock` 과 주입한 `sleep` 만 쓴다. 10분 감시 창을 실제로 기다리는 시험이 없다.
- 시크릿·환경 값: `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`·`GA4_MEASUREMENT_ID` 를 CI job 환경에 넣지 않는다.
- 외부 호출: Cloudflare·운영 Worker·운영 D1·미리보기 D1·GA4 에 닿지 않는다.

## 3. 회귀 보존(테스트 계획 5절)

- epic-20261102·e2-e3-54-23 의 GA4·결제 흐름 TC 는 그대로다. TC-013 이 같은 진입점을 쓴다.
- 연기 테스트 시험(`scripts/smoke-lib.test.mjs` 등)의 인자·출력·표지 동작은 그대로여야 한다.
- 앞 에픽 인수 시험 전체: 이 증분은 새 이관이 없고 공개 응답 타입을 바꾸지 않는다.

## 4. 파일 배치(S4a 결정)

모두 `test/acceptance/auto-deploy-s6/` 아래. TC 를 `tested-by` 로 가진 task 별로 나눈다. 테스트 이름 앞머리에 TC-ID 를 둔다. 예: `it('TC-auto-deploy-s6-001 이관 없는 병합이 사람 대기 없이 운영 반영까지 간다', ...)`.

| 파일 | TC | 환경 | 이 TC 를 green 으로 만드는 task |
|---|---|---|---|
| `task1-pure.test.ts` | 009·010·011·012 | node | TASK-1 |
| `task1-agents.test.ts` | 008 | node | TASK-1 |
| `task2-run.test.ts` | 001~007 | node | TASK-2(TASK-1 심볼에 기댄다) |
| `task3-checkout.test.tsx` | 013 | jsdom | (baseline green) |
| `support/` | 도우미(`runWorld`·`reportValue`·`records`) | - | 시험 대상 심볼만 부른다. 상수를 견주지 않는다 |
| `env.test.ts`·`env.test.tsx` | 없음(이름 앞머리 `env:`) | node·jsdom | 환경 확인 |

TC-013 은 앞 증분 시험(`rg "checkoutFlowScreenElement" test/acceptance`)이 쓰는 결제 화면 진입점과 GA4 대역을 옮겨 쓴다. `CHECKOUT_PURCHASE_BUTTON_KEY` 는 TASK-0a 가 채운 값이다. 이 TC 는 `baseline: green` 이라 쓰자마자 green 이다.

## 5. 테스트 계획 N절 확인 사항 요지

- ADR 이 못 정한 것을 시험이 이렇게 읽는다: `checkAgentsRules` 의 `missingRules` 는 `AGENTS_RELEASE_RULES` 의 0부터 센 색인이다. `ReleaseTestWorld.input()` 의 `mergeCommitAt` 기본값이 없어 시험이 대역 시계보다 60초 앞 시각을 넘긴다. 미리보기 스모크에서 멈춘 차례는 이관 단계가 시작되지 않아 `release_migration_applied` 기록이 없다.
- 2.6 은 「요청 하나의 일시 오류는 상한을 넘지 않는다」 고 적었지만 `WATCH_MIN_REQUESTS` 6 과 바퀴마다 보는 규칙으로는 첫 몇 바퀴 안의 오류 한 건이 1/6 이라 상한을 넘는다. TC-010 은 두 읽기가 갈리지 않는 경우(늦은 오류 한 건, 경로 하나가 계속 5xx)만 단언하고 이른 오류 한 건은 단언하지 않는다.
- 받아들인 빈틈: 실제 wrangler(`createCloudflareReleaseTarget`)·브라우저(`createBrowserSmokeDriver`)·CLI 는 인수 시험에서 돌리지 않는다. `activate`·`promote` 실패는 TC 를 두지 않았다.
