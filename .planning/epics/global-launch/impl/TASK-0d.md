<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-0d
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-0d.md
  - .planning/epics/global-launch/context/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d global-launch TC 가 함께 쓸 독립 나라 표·셈 도우미 머리 단언·픽스처·환경 값 도우미를 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 판정 요약

BLOCKER 없음. 테스트 계획 4절 실행 환경이 이 저장소에서 서는 것을 `env:` 테스트 27건으로 확인했다.

- 만드는 것: `integration_test/acceptance/global-launch/support/` 에 지원 모듈 여덟(countries·preflight·switch·fixtures·unconfirmed·migration·report-source·dom), `test/acceptance/global-launch/support/shared.ts` 에 다시 내보내기 하나, 환경 확인 테스트 두 파일(node 21건·jsdom 6건).
- 지금 판정할 것:
  1. task V1(a) 와 테스트 계획 1절은 `vi.mock('server-only', () => ({}))` 한 줄을 적었다. 이 저장소는 루트 `node_modules` 에 `server-only` 가 없고 `apps/web` 에만 있어 그 줄 하나로는 apps/web 모듈의 `import "server-only"` 가 대체되지 않는다(open-to-unlock `report-source-mock.ts` 머리 주석의 기록). 그래서 원문 줄과 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 를 함께 건다. `switch.ts` 머리 주석이 TC 파일에 복사할 세 줄을 적는다.
  2. 스위치 켬은 `@/i18n/config` 의 `isGlobalLaunchEnabled` export 대체와 `vi.stubEnv('GLOBAL_LAUNCH', 'on')` 을 함께 쓴다. 같은 모듈 안의 `isLocaleEnabled` 가 export 대체를 거치지 않고 안쪽 함수를 부를 수 있어서다. 환경 값 이름 `GLOBAL_LAUNCH`·값 `on` 은 task V1(b) 를 따랐다.
  3. 이관 도우미는 "더 적용" 을 두 단계로 나눴다. `sqliteD1()` 은 migrations 폴더의 파일을 모두 적용하므로 이관 파일이 생기면 이미 들어 있다. TC-global-launch-018 의 "이관 전 스키마로 넣은 국내 행" 을 위해 `preGlobalLaunchD1()`(이관 바로 앞 번호까지)·`applyGlobalLaunchMigration(db)`(문장마다 `prepare().run()`)·`numberedD1(db)`(D1 저장소의 `?NNN` 자리표시 풀기)를 둔다. 이관 파일 이름은 `^\d+_purchase_currency_channel\.sql$` 로 찾는다.
- 남은 위험:
  - `applyGlobalLaunchMigration` 은 `;` 로 문장을 나눈다. 이관 SQL 의 문자열 리터럴 안에 `;` 가 들면 잘못 나뉜다. `add column` 이관이면 문제없다.
  - CIC-0002 명령 전체를 돌리면 open-to-unlock `support-ux-copy.test.ts`·`support-ux-registry.test.ts` 두 건이 실패한다. 둘 다 `.planning/epics/open-to-unlock/brief.md` 원문과 상수를 견주는 테스트이고 이 task 는 그 파일들을 건드리지 않았다(cut base 에서 이미 실패하는 것). 이 task 의 `env:` 테스트 27건은 모두 통과한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | — | — |

## 1. 가정·전제

- A1: QA 역할이라 `apps/web/**` 를 쓰지 않는다. apps/web 에서 읽은 것은 TASK-0a 스텁의 시그니처(타입·export 이름)와 기존 시험 대역(`sqliteD1`·`eximbayPendingRecord`·`createFakePaymentLookup`·`createMemoryPurchaseStore`)뿐이다.
- A2: 셈 도우미 머리 단언 `assertCounterHeads` 는 도우미를 인자로 받는다. `payButtonCount`·`hangulCount` 가 든 시험 진입점 모듈은 페이지 트리를 통째로 불러와 `next/headers` 대체가 먼저 서야 한다. 지원 모듈이 그것을 값으로 불러오면 이 모듈을 쓰는 모든 파일이 그 대체를 떠안는다. 단언은 스텁에서 실패하므로 `env:` 테스트에서는 손으로 만든 맞는 도우미·틀린 도우미로 단언 자체가 걸리는지만 본다(task N절).
- A3: 영어 원천 픽스처는 open-to-unlock 한국어 픽스처와 subjectId·섹션 수·카드 수를 같게 만든다. 섹션 수로 섞임을 가르는 open-to-unlock 방식이 그대로 선다.
- A4: 한글 판정은 구현 `hangulCount` 와 따로 둔 정규식(한글 음절·자모 범위)으로 한다.
- A5: open-to-unlock 지원 모듈은 고치지 않고 다시 내보내기·import 로만 쓴다(`countingCanceller`·`fixtureReport`·`fixtureMatchPaidItems`·`dom-reading`·`web-modules`).

## 2. 영향 파일

| 파일 | 내용 |
|---|---|
| `integration_test/acceptance/global-launch/support/countries.ts` | 독립 나라 표 27·1·10, 합 38 |
| `integration_test/acceptance/global-launch/support/preflight.ts` | `assertCounterHeads`·`PAY_BUTTON_FRAGMENT` |
| `integration_test/acceptance/global-launch/support/switch.ts` | `globalLaunchOnConfig`·`stubGlobalLaunchEnv`·`restoreEnv`, TC 머리에 복사할 vi.mock 줄 |
| `integration_test/acceptance/global-launch/support/fixtures.ts` | 기준 시각 C·`fixedClock`·생년월일·`pendingOpener`·`scriptedOpener`·`createStartCalls`·`countingCanceller` |
| `integration_test/acceptance/global-launch/support/unconfirmed.ts` | 결제 미확인 구매 시나리오 `unconfirmedPurchase` |
| `integration_test/acceptance/global-launch/support/migration.ts` | `preGlobalLaunchD1`·`applyGlobalLaunchMigration`·`numberedD1`·`purchaseColumns` |
| `integration_test/acceptance/global-launch/support/report-source.ts` | locale 별 리포트·궁합 유료 항목 원천 대체, `sourceCalls` |
| `integration_test/acceptance/global-launch/support/dom.ts` | `uxKeySet`·`withHtml`, open-to-unlock DOM 도우미 다시 내보내기 |
| `test/acceptance/global-launch/support/shared.ts` | 위젯 시험용 다시 내보내기(migration·unconfirmed 제외) |
| `integration_test/acceptance/global-launch/env.test.ts` | node `env:` 21건 |
| `test/acceptance/global-launch/env.test.tsx` | jsdom `env:` 6건 |

## 3. commit 로드맵

| batch | 내용 |
|---|---|
| 1 | 지원 모듈 아홉과 env 테스트 둘, 이 구현 문서 |

## 4. 검증 매핑

| V | 게이트 | 확인 방법 |
|---|---|---|
| V1 | integration·widget | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 global-launch `env:` 27건 통과. (a) server-only 대체 뒤 `access-country-source` import, (b) `vi.stubEnv`·`vi.unstubAllEnvs`, (c) node 파일 JSDOM, (d) TZ=UTC 아래 `getUTCHours()===5`, (e) jsdom 버튼 렌더·누름 |
| V2 | integration | node `env:` 의 독립 나라 표·이관 도우미·영어 원천 픽스처 describe |
| V3 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 에 이 task 파일 0개, 종료 0(게이트 래퍼의 test 게이트) |
| V4 | static | `git diff --name-only origin/epic/global-launch...HEAD` 에서 TASK-0a 파일을 뺀 나머지가 두 acceptance 경로와 이 문서뿐 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration·widget `corepack pnpm test test/acceptance/global-launch integration_test/acceptance/global-launch` 27/27 통과(전체 CIC-0002 명령은 open-to-unlock brief 대조 2건이 base 에서 이미 실패). V2 충족 · 같은 실행의 node env 파일. V3·V4 는 게이트 래퍼와 diff 로 확인 | skip: worktree 에서 MCP 차단. 새 파일만이고 apps/web 쪽 caller 변화 없음 | 해당 없음(지원 모듈과 env 확인 테스트. 스텁에서 green 이어야 하는 테스트다) | 테스트: `integration_test/acceptance/global-launch/env.test.ts`(21건), `test/acceptance/global-launch/env.test.tsx`(6건)<br>테스트 이름: 모두 `env:` 접두, TC-ID 없음<br>케이스 판단: 머리 단언은 맞는 도우미·늘 0 을 내는 도우미 두 쪽을 다 본다. 이관 도우미는 파일이 있든 없든 예외 없이 끝나는지 본다<br>주석 문체: 직역·의인화 0건 |
