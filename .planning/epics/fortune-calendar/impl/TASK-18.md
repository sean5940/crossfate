<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: draft
epic-key: fortune-calendar
task-id: TASK-18
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-18.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-18 Q-fortune-calendar-56 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-005 와 기간 행 seed 도우미 그리고 결제 시작을 바로 부르는 TC 의 전제를 고친다

## 판정 요약

- 만드는 것: 다섯 batch 로 나눕니다. (1) `seedPeriodRowsThroughStore` 가 결제 확인 전 행을 `findPeriodPurchase` 로 다시 읽지 않게 고치고 그 도우미 시험을 맞춥니다. (2) `unlockReport` 가 대상 확인에 읽는 저장에 `m-fc-x`·`r-x` 를 넣는 작은 지원 모듈과 그 시험을 새로 둡니다. (3) TC-fortune-calendar-005 를 테스트 계획 원문대로 다시 씁니다. (4) 열 TC(008·017·022·055·061·068·072·075·085·086)의 전제를 대조해 빠진 한 곳(TC-022)에 전제 줄을 더합니다. (5) 파일은 바꾸지 않고 전체 확인(V1·V4·V5)만 합니다. 쓰기 범위는 `integration_test/acceptance/fortune-calendar/**`·`test/acceptance/fortune-calendar/**` 와 이 문서뿐입니다.
- 지금 판정할 것:
  - (a) V5 와 이 문서. task V5 는 `git diff --name-only epic/fortune-calendar` 가 인수 테스트 경로 밖을 담지 않는다고 적었습니다. 그런데 이 impl 문서(`.planning/epics/fortune-calendar/impl/TASK-18.md`)도 같은 PR 에 오릅니다. impl/TASK-0b 의 A13 과 같은 판단으로 이 문서 하나를 예외로 두고 V5 를 "이 문서를 뺀 diff" 로 읽습니다. 착수 기준 임시 파일 `.TASK-18-baseline.json`·`.xml` 은 커밋하지 않습니다.
  - (b) 대상 seed 자리(task 2절 마지막 항목 · 대응표 행 26). TASK-0a 는 이 행을 보지 않았습니다. Source 에서 찾은 자리는 `integration_test/acceptance/open-to-unlock/support/page-env.ts` 의 `libDbModule`(113~146줄)입니다. open-to-unlock 인수 시험이 `vi.mock("@/lib/db", ...)` 로 걸어 `store()` 의 `getReading`·`getMatch` 를 대체합니다. 서버 액션 `unlockReport` 가 그 저장으로 match-deep·luck-deep 대상을 확인하는 길입니다(page-env.ts 머리 주석). 다만 `libDbModule` 은 어떤 id 로 물어도 있다고 답해서 `m-fc-x` 를 따로 넣는 모양이 아닙니다. 그래서 id 를 골라 넣는 얇은 감싸개(`support/target-seed.ts`)를 새로 둡니다. 구현 코드를 읽지 않아 `unlockReport` 가 정말 이 두 메서드만 읽는지는 확인하지 못했습니다. open-to-unlock 시험이 같은 길로 대상을 만든다는 근거로만 판단했습니다.
  - (c) 감싸개 모듈 신설. 테스트 계획 1절은 "person-source 대체가 내는 것에 더해 `unlockReport` 대상 확인 저장에도 seed" 라고만 적었고 모듈 이름은 정하지 않았습니다. 기존 `libDbModule`(전부 있다고 답함)을 그대로 써도 TC 단언은 같습니다. 다만 그러면 V2 가 말하는 "`m-fc-x` 를 대상 확인 저장에 넣는 seed 줄" 이 TC-005 에 글자로 남지 않습니다. 테스트 계획 원문과 다르게 가는 곳은 아닙니다. 새 지원 모듈이라 쓰기 범위 안이지만 task 2절이 이름을 들지 않은 파일이라 적어 둡니다.
  - (d) 대조 결과 TC-008·017·055·061·068·072·075·085·086 은 단계 표지와 대상이 이미 서 있어 손대지 않습니다(아래 대조표). 빠진 곳은 TC-022 뿐입니다. 단계 표지는 있고 `r-x` 를 대상 확인 저장에 넣는 줄이 없습니다. TC-008·017·055 는 `libDbModule`(모든 id 가 있음)이 대상 seed 를 맡고 있어 "이미 있음" 으로 판정했습니다. 이 셋을 `m-fc-x` 만 있는 감싸개로 바꾸는 것은 전제 줄 변경이라 이번 task 에서 하지 않습니다.
- 남은 위험:
  - 착수 커밋에서 열 TC 열한 개(005 포함)가 모두 실패합니다. TC-008·017·055·061·068·072·075·085·086 은 구현 전에는 Key 상수가 빈 문자열입니다. 그래서 `expectKeysEqualRegistry` 에서 먼저 `AssertionError` 로 떨어지고 `startPeriodPurchase` 에 닿기 전에 끝납니다(baseline.xml 148·575·1515·1567·1751·1816·2297·2723·2983줄). 이 task 가 단계 표지와 대상 전제를 대조해도 TASK-3 구현 뒤에 그 전제가 맞는지는 이 task 안에서 확인되지 않습니다. 그 몫은 TASK-3 PR 의 V 가 봅니다.
  - 파일 구현의 기간 행 seed 는 TASK-3 머지 전에는 서지 않습니다(`createPendingPeriodPurchase` 가 기간 행을 만들지 못함). 이 task 는 그 실패를 사유가 담긴 오류로 유지하는 데까지만 합니다.
  - V1 의 TC-005 는 구현 전이라 실패해야 합니다. 실패 사유가 `AssertionError` 인지는 새로 쓴 코드가 `startPeriodPurchase` 의 던짐을 `settle` 로 받는 것에 달렸습니다. 쓰자마자 돌려 `TypeError`·수집 오류가 없는지 batch 3 에서 확인합니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `unlockReport` 가 대상 확인에 읽는 저장이 `@/lib/db` 의 `store().getMatch`·`getReading` 인지(구현 코드는 읽지 않음) | TASK-7 구현 PR | TASK-7 이 `unlockReport` 의 대상 확인을 세 상품에 더할 때 읽는 저장이 다르면 `support/target-seed.ts` 한 곳을 고친다. 맞으면 이 task 의 행 26 근거로 그대로 쓴다 |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0b.md` 1절(공통 규칙의 단계 표지 · 결제 시작 전제 · 구매 픽스처 마지막 줄)·TC-fortune-calendar-005(140~145줄)·N절 4·14 입니다. 판정 차례(`invalid_input` → `not_korean` → `not_released` → 그룹 `not_found`·`forbidden`·`solo_group` → `createPendingPeriodPurchase` → 결제 요청)와 대상 존재 규칙은 `context/TASK-0a.md` 80~81줄입니다. 테스트 계획 원문과 사본이 다르면 원문이 이깁니다. 사본만 읽었으므로 원문과 어긋나면 그 차이를 판정 요약에 올립니다.
- A2: 구현 코드(`apps/web/**` 로직)는 읽지 않았습니다. 읽은 것은 지원 모듈·인수 테스트·open-to-unlock 지원 모듈과 task·테스트 계획뿐입니다. 시그니처가 필요한 곳은 이미 있는 지원 모듈이 쓰는 호출 모양을 따릅니다.
- A3: `findPeriodPurchase` 는 세 구현 모두 결제 확인 전 행에 null 을 냅니다(ADR-0006 2절 고르기 규칙 · 6절 주석). 도우미 시험의 가짜 저장소는 이 판정을 그대로 흉내 냅니다. 결제 확인 전 행은 `createPendingPeriodPurchase` 결과(`status`·`purchase`)로 읽고 필요하면 기존 `findById` 로 읽습니다. `findPeriodPurchase` 는 `settlePeriodPurchase` 뒤에만 부릅니다.
- A4: 관측 단언은 약하게 바꾸지 않습니다. TC-005 는 테스트 계획 원문 단언을 전부 넣습니다. 1,000원 단건 하나 · `orderId` = `purchaseId` · 요청기 메서드 하나 · 전역 `fetch` 0 · 목록 한 행 · `findById` 다섯 칸 · `findPeriodPurchase` null · `PERIOD_PRODUCT_PRICE` · `periodKeyOf` · 단계를 닫은 두 번째 호출의 `not_released`·결제 요청 0·행 0 입니다. 지금 파일에 없던 `findById`·`findPeriodPurchase`·`not_released` 단언이 늘어나는 것이 변경입니다. 테스트 이름 앞머리 TC-ID 와 제목은 그대로 둡니다.
- A5: "단계를 닫은 두 번째 호출" 은 테스트 계획 원문대로 새 저장소에서 `isPhaseReleased('week')` 만 거짓으로 둔 같은 요청입니다. 첫 호출의 저장소와 요청기를 재사용하지 않습니다. 결제 요청 호출 수와 행 수가 0 으로 읽혀야 하기 때문입니다. 단계 집합을 `useReleased(["year", "group"])` 처럼 week 만 뺀 값으로 바꿔 만듭니다.
- A6: 단계 표지 대체와 요청 범위 대체의 머리 `vi.mock` 줄은 TC-022 파일(23~25줄)과 같은 복사용 줄을 씁니다. 경로는 `@/node_modules/...` 입니다(module-mocks.ts 머리 주석). 대상 확인 저장 대체 줄만 `@/lib/db` 에 새로 겁니다.
- A7: 새 화면 컨테이너는 만들지 않습니다(테스트 파일뿐). 해당 없음.
- A8: 도우미 시험 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않습니다(TASK-0d 와 같은 규칙). 새 `env:` 시험은 거절 경계를 새로 판정합니다. 결제 확인 전 행에 `findPeriodPurchase` 호출 0 · 만들기 실패면 던짐 · 대상 id 가 없으면 null 입니다. 그래서 같은 batch 에 둡니다.
- A9: PR 본문 자료는 batch 5 뒤에 워커가 만듭니다. V1 의 vitest 요약과 TC-005 실패 줄 · V2 와 V3 의 `rg` 출력 · V4 의 대조표와 통과 TC 목록 두 개 · 행 26 Source 위치입니다. 커밋 대상 파일이 아닙니다.
- A10: 착수 커밋 기준값은 `.planning/epics/fortune-calendar/impl/.TASK-18-baseline.xml`(tests 197 · failures 78 · errors 0)입니다. TC-fortune-calendar-005 는 `AssertionError: expected 'error' to be 'started'` 로 실패합니다. 이 task 가 끝난 뒤 통과하는 TC 수가 119(197 − 78) 아래로 내려가면 안 됩니다(V4).

## 2. 영향 파일

`I/` 는 `integration_test/acceptance/fortune-calendar/` 를 줄인 것입니다. 모든 경로는 Read 또는 Grep 으로 실재를 확인했습니다. 신규 두 파일은 이 문서가 이름을 정합니다. 출처 `read` 는 qmd 가 worktree 경로를 내지 않아 직접 읽은 것입니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `I/week-start-purchase.test.ts` | 수정 | TC-fortune-calendar-005 를 테스트 계획 원문대로 다시 씀(현재 67줄) | read |
| `I/support/purchase-stores.ts` | 수정 | `seedPeriodRowsThroughStore` 의 `findPeriodPurchase` 호출을 `settlePeriodPurchase` 뒤로 옮기고 머리 주석을 규칙대로 고침(104~150줄 · 머리 주석 1~22줄) | read |
| `I/support-purchase-stores.test.ts` | 수정 | `fakePeriodStore` 의 `findPeriodPurchase` 가 결제 확인 전 행에 null 을 내고 호출을 세게 함. 결제 확인 전·열기 전·연·환불됨 seed 가 안 던지는 시험과 만들기 거절 시험을 더함(118~189줄) | read |
| `I/support/target-seed.ts` | 신규 | `@/lib/db` 대체에 쓰는 `unlockTargetsModule`. 고른 id 만 있다고 답하는 감싸개(`libDbModule` 위에 얹음) | read |
| `I/support-target-seed.test.ts` | 신규 | 감싸개의 `env:` 시험(든 id 는 있고 안 든 id 는 null) | read |
| `I/year-start-purchase.test.ts` | 수정 | TC-fortune-calendar-022 에 `r-x` 를 대상 확인 저장에 넣는 `vi.mock("@/lib/db", ...)` 한 줄만 더함. 단언은 바꾸지 않음 | read |

가져다 쓰고 고치지 않는 파일입니다.

- `I/support/` 의 `module-mocks.ts`·`holders.ts`(`useReleased`·`usePersons`·`resetFortuneCalendar`)·`pairs.ts`(`PAIR_X`·`fixturePairSource`)·`stubs.ts`(`countingRequester`·`blockFetch`)·`observe.ts`(`settle`)·`dates.ts`(`kstAt`)·`purchases.ts`(`purchaseSeed`·`assertNoLiveDuplicate`)·`b11-deep-reading.ts`(`startDeps`).
- `integration_test/acceptance/open-to-unlock/support/page-env.ts`(`libDbModule`·`nextHeadersModule`). 읽기만 합니다.
- 대조만 하는 TC 파일: `I/week-restart-stores.test.ts`·`I/week-duplicate-start.test.ts`·`I/period-return-notice.test.ts`·`I/group-late-join-share.test.ts`·`I/group-confirm-before-removal.test.ts`·`I/group-solo-no-buy.test.ts`·`I/kept-after-leave-unconfirmed.test.ts`·`I/group-zero-members.test.ts`·`I/kept-all-left.test.ts`. 단계 표지를 여는 지원 모듈은 `I/support/b07-page.ts`·`b17-group-env.ts`·`b21-kept.ts`·`b22-group-flow.ts`·`b23-kept.ts` 입니다.

### 열 TC 전제 대조표 초안 (착수 커밋 기준 · 파일:줄)

"단계 표지" 는 그 상품 단계를 연 줄이고 "대상 seed" 는 `startPeriodPurchase` 가 부르는 대상이 있다는 줄입니다. 그룹 상세의 대상은 그룹 저장소 seed 입니다. batch 4 에서 워커가 실제 파일을 한 번 더 열어 확인하고 PR 본문 표에 옮깁니다.

| TC | 파일 | 단계 표지를 여는 줄 | 대상 seed 줄 | 판정 |
|---|---|---|---|---|
| 008 | `I/week-restart-stores.test.ts` | 78 `useReleased(["week","year","group"])` | 43 `person-source` 대체 · 56~58 `@/lib/db` `libDbModule`(모든 id 있음). 시작 요청 64 `m-fc-x` | 전제 있음. 변경 없음 |
| 017 | `I/week-duplicate-start.test.ts` | 118 `useReleased(...)` | 60 `person-source` 대체 · 73~75 `libDbModule`. 시작 요청 103 `m-fc-x` | 전제 있음. 변경 없음 |
| 022 | `I/year-start-purchase.test.ts` | 33 `useReleased(...)`(beforeEach) | 없음. `@/lib/db` 대체 줄과 `person-source` 대체가 파일에 없고 시작 요청 37 이 `r-x` 를 바로 부름 | 대상 seed 빠짐. batch 4 에서 24~25줄 근처에 `vi.mock("@/lib/db", ...)` 한 줄을 더함 |
| 055 | `I/period-return-notice.test.ts` | `prepareStores` 를 부르는 170·219·253·278줄(`support/b07-page.ts` 43줄 `useReleased`) | 67~69 `libDbModule`(`unlockReport` 호출 288줄이 쓰는 저장) · 그룹은 246~252 `createMemoryGroupStore` seed | 전제 있음. 변경 없음 |
| 061 | `I/group-late-join-share.test.ts` | 87 `setupGroupsWorld`(`support/b22-group-flow.ts` 59줄 `useReleased`) | 87 그룹 G 와 멤버 A·B·C seed | 전제 있음. 변경 없음 |
| 068 | `I/group-confirm-before-removal.test.ts` | 75 `setupGroupsWorld`(같은 b22 59줄) | 75 `setupGroupsWorld` 의 그룹 seed | 전제 있음. 변경 없음 |
| 072 | `I/group-solo-no-buy.test.ts` | 77·105 `setupGroupWorld`(`support/b17-group-env.ts` 131줄 `useReleased`) | 77 멤버 A 한 명 그룹 · 105 A·B 그룹 seed. 시작 요청 87 | 전제 있음. 변경 없음 |
| 075 | `I/kept-after-leave-unconfirmed.test.ts` | 147·220 `setupKeptWorld`(`support/b21-kept.ts` 108줄 `useReleased`) | 147·220 그룹 seed | 전제 있음. 변경 없음 |
| 085 | `I/group-zero-members.test.ts` | 131·191·211·239 `openZeroWorld`(`support/b19-zero-world.ts` 64줄이 `setupGroupWorld` 를 부름) | 131·191·211·239 그룹 저장소 seed. (마) 그룹이 없어 `not_found` 를 보는 경우는 판정 차례상 단계가 열린 뒤라 그대로 | 전제 있음. 변경 없음 |
| 086 | `I/kept-all-left.test.ts` | 103 `setupAllLeftWorld`(`support/b23-kept.ts` 44줄 `useReleased`) | 103 그룹 G 멤버 A·B·C seed | 전제 있음. 변경 없음 |

TC-fortune-calendar-051 의 `not_korean` 은 판정 차례상 단계 표지보다 앞이라 대조 대상이 아닙니다. 지원 모듈 안 `useReleased` 호출이 각 `setupXxxWorld` 함수 본문 안에 있다는 것은 Grep 줄 번호와 함수 시작 줄로 판단했습니다. batch 4 에서 워커가 한 번 더 읽어 확인합니다.

**손대지 말 것**: `apps/web/**`·`packages/**`·`vitest.config.ts`·공유 설정·`scripts/**`·`.github/workflows/ci.yml`·`ultra.config.json`. `integration_test/acceptance/open-to-unlock/**`·`test/acceptance/open-to-unlock/**`(`libDbModule` 은 가져다 쓰기만 함). TASK-0d 의 `env:` 시험(이 task 가 고치는 `fakePeriodStore` 와 기간 행 도우미 시험 밖). TC-open-to-unlock-058 의 `sqliteD1UpTo(5)` 묶기. 이미 green 인 TC(TASK-1·2·10 의 V 와 baseline TC-fortune-calendar-025·050). TC 의 관측 단언 줄 전부.

## 3. Commit 로드맵

모든 batch 의 자가검증은 래퍼 한 줄입니다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`. 래퍼의 test 는 `--exclude '**/acceptance/**'` 로 돌아 새 파일이 실행 목록에 들지 않습니다(V5). 인수 테스트 확인은 래퍼와 별도로 batch 마다 아래 명령을 감싸지 않고 부릅니다.

`corepack pnpm test integration_test/acceptance/fortune-calendar test/acceptance/fortune-calendar --reporter=junit --outputFile=.planning/epics/fortune-calendar/impl/.TASK-18-after.xml`

읽는 법은 셋입니다. (1) `tests` 총수가 197 에서 신규 `env:` 시험 수만큼만 늘어납니다. (2) 실패 블록의 첫 오류 이름이 모두 `AssertionError` 입니다. `TypeError`·`ReferenceError`·`Failed to resolve import`·`Transform failed` 가 하나도 없어야 합니다. (3) 착수 때 통과하던 TC 가 실패로 바뀌지 않았습니다. `.TASK-18-baseline.xml` 과 `.TASK-18-after.xml` 의 `testcase` 별 `failure` 유무를 Grep 으로 견줍니다. junit 결과 파일은 커밋하지 않습니다.

| Batch | 제목 | 포함 파일 | 검증 | 덮는 V |
|---|---|---|---|---|
| 1 | 기간 행 seed 도우미: 결제 확인 전 행을 `findPeriodPurchase` 로 다시 읽지 않는다 | `I/support/purchase-stores.ts` · `I/support-purchase-stores.test.ts` | 래퍼 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts`. 새 시험은 null 빈값과 거절 경계를 새로 쓰므로 이 batch 포함 파일에 있습니다. 가짜 저장소의 `findPeriodPurchase` 를 `settlePeriodPurchase` 가 불린 행에만 값을 내게 바꿉니다(결제 확인 전 행은 null · ADR-0006 6절 주석). 결제 확인 전·열기 전·연·환불됨 행 seed 가 던지지 않고 결제 확인 전 행에 `findPeriodPurchase` 호출이 0회입니다. `createPendingPeriodPurchase` 가 `created` 가 아니면 행과 사유를 밝히고 던집니다. 기존 `env:` 시험의 호출 순서 단언(`create` → `settle` → `claim` → `complete` 등)은 그대로입니다. `rg -n "findPeriodPurchase" integration_test/acceptance/fortune-calendar/support/purchase-stores.ts` 의 줄이 모두 `settlePeriodPurchase` 뒤인지 줄 번호로 대조합니다 | V3 |
| 2 | `unlockReport` 대상 확인 저장에 `m-fc-x`·`r-x` 를 넣는 지원 모듈 | `I/support/target-seed.ts` · `I/support-target-seed.test.ts` | 래퍼 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-target-seed.test.ts`. `env:` 시험은 `unlockTargetsModule({ matches: ["m-fc-x"], results: ["r-x"] }).store()` 가 든 id 에는 `getMatch`·`getReading` 이 값을 내고 안 든 id(`m-fc-y`·`r-b`)에는 null 을 내는지 봅니다. 나머지 `store()` 메서드는 `libDbModule.store()` 의 것과 같습니다. apps/web 런타임 import 는 쓰지 않습니다(`import type` 만) | V2 |
| 3 | TC-fortune-calendar-005 를 테스트 계획 원문대로 다시 씀 | `I/week-start-purchase.test.ts` | 래퍼 + `corepack pnpm test integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts`. 구현 전이라 이 TC 가 실패하고 첫 오류가 `AssertionError` 여야 합니다(V1). 다시 쓰는 내용은 아래와 같습니다. 머리에 server-only · release · next/headers 대체 세 줄과 `@/lib/db` 대체(`unlockTargetsModule({ matches: ["m-fc-x"], results: [] })`)와 `person-source` 대체를 둡니다. `beforeEach` 에서 `usePersons(fixturePairSource())` 와 `useReleased(["week","year","group"])` 를 부르고 `afterEach` 에서 `resetFortuneCalendar` 를 부릅니다. 본문은 원문 단언을 `settle` 로 받은 값에 `expect` 로 겁니다. 결제 확인 전 행은 `listPeriodPurchases`·`findById(purchaseId)` 로 읽고 `findPeriodPurchase({ product: "week-deep", subjectId: "m-fc-x", periodKey: "2026-10-12" })` 는 null 로 단언합니다. 같은 `it` 안에서 새 저장소와 `useReleased(["year","group"])` 로 week 단계를 닫고 같은 요청을 한 번 더 불러 `{ status: "error", code: "not_released" }`·`requestSinglePayment` 0회·`listPeriodPurchases` 0행을 단언합니다. 이 batch 가 `not_released` 가 저장소 쓰기보다 앞선다는 판정 차례를 단언하므로 시험이 곧 본체입니다. `rg -n "useReleased\|not_released\|findById\|findPeriodPurchase\|m-fc-x" integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts` 출력을 모읍니다 | V1 V2 |
| 4 | 열 TC 전제 대조와 빠진 전제 줄 | `I/year-start-purchase.test.ts` (그 밖의 아홉 TC 파일은 대조만 합니다. 대조 결과가 위 표와 다르면 그 파일을 이 batch 포함 파일에 더하고 전제 줄만 더합니다) | 래퍼 + 위 인수 명령. TC-022 파일에 `vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/target-seed")).unlockTargetsModule({ matches: [], results: ["r-x"] }) }))` 한 줄만 더합니다. 관측 단언(`expect`) 줄 변경 0 을 `git diff` 로 확인합니다. 열 TC 열 개의 단계 표지 줄과 대상 seed 줄의 파일:줄 대조표를 PR 본문용으로 모읍니다 | V4 |
| 5 | 전체 확인(파일 변경 없음) | 없음 | 인수 명령 한 번과 래퍼입니다. (1) after.xml 의 실패 TC 가 모두 `AssertionError` 이고 import·수집 오류가 0 입니다. (2) 착수 때 통과하던 119개 TC 가 줄지 않았는지 baseline·after 의 `testcase` 별 `failure` 유무로 견주고 두 목록을 PR 본문용으로 모읍니다. (3) `git diff --name-only origin/epic/fortune-calendar` 가 `integration_test/acceptance/fortune-calendar/**`·`test/acceptance/fortune-calendar/**` 와 이 문서뿐입니다. (4) `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일에 `acceptance` 경로가 0개이고 종료 코드가 0 입니다. (5) `corepack pnpm typecheck` 종료 코드가 0 입니다 | V1 V4 V5 |

batch 순서는 의존 순입니다. 3 과 4 는 2 의 `unlockTargetsModule` 을 씁니다. 1 은 독립이라 2·3 과 순서를 바꿔도 됩니다. batch 5 는 파일을 바꾸지 않으므로 커밋이 없습니다.

## 4. 검증 매핑

task 의 V 문구를 그대로 옮겼습니다. 한 V 에 게이트가 여럿이면 행을 나눴습니다. 게이트 값은 `integration`·`static` 만 씁니다. 마지막 열은 task 원문 인용이라 쉼표와 표기를 고치지 않았고 줄 끝에 문체 예외 표시를 달았습니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | 착수 커밋 위에서 TC-005 의 실패 사유가 `AssertionError` 인지 batch 3 에서 인수 명령으로 먼저 확인합니다. 수집·변환 오류 0 | red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-3 머지 전 epic root) 위에서 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-005 가 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 TC-fortune-calendar-005 에 `baseline: green` 을 달지 않았으므로 이 TC 의 green 은 받지 않는다. vitest 요약과 TC-fortune-calendar-005 의 실패 줄을 PR 본문에 싣는다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 5 | integration | batch 5 에서 CIC-0002 명령 전체를 한 번 돌려 vitest 요약과 TC-005 의 실패 줄을 PR 본문용으로 모읍니다. import·수집·변환 오류 0 | 위 V1 행과 같은 문구 <!-- style-exempt: task V 원문 인용 --> |
| V2 | 3 | static | `rg -n "useReleased\|not_released\|findById\|findPeriodPurchase\|m-fc-x" integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts` 출력에 week 단계를 여는 줄 · 닫은 두 번째 호출의 `not_released` 단언 · `findById` 다섯 칸 단언 · `findPeriodPurchase` null 단언 · `m-fc-x` seed 줄이 모두 있고 테스트 이름 앞머리 TC-ID 가 그대로입니다 | TC-fortune-calendar-005 파일에 `week` 단계를 여는 줄, 단계를 닫은 두 번째 호출과 `not_released` 단언, `findById` 로 읽은 행의 다섯 칸(`product`·`subjectId`·`periodKey`·`viewerResultId`·`amount`) 단언, 같은 행에 `findPeriodPurchase` null 단언, `m-fc-x` 를 `unlockReport` 대상 확인 저장에 넣는 seed 줄이 있다(`rg -n "useReleased|not_released|findById|findPeriodPurchase|m-fc-x" integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts` 결과를 PR 본문에 싣는다). 테스트 이름 앞머리 TC-ID 는 그대로다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | integration | `support-purchase-stores.test.ts` 의 `env:` 시험이 전부 통과합니다. 결제 확인 전·열기 전·연 구매·환불됨 행 seed 가 던지지 않고 결제 확인 전 행에 `findPeriodPurchase` 호출이 0회입니다. `createPendingPeriodPurchase` 가 `created` 가 아니면 행과 사유를 밝히고 던집니다 | 같은 명령에서 `support-purchase-stores.test.ts` 의 `env:` 시험이 모두 통과한다. 결제 확인 전 행에 `findPeriodPurchase` 가 null 을 내는 가짜 저장소로 결제 확인 전·열기 전·연 구매·환불됨 행을 seed 하면 던지지 않고, 결제 확인 전 행에 대한 `findPeriodPurchase` 호출이 0회이며, 저장소가 행을 만들지 않으면(`createPendingPeriodPurchase` 가 `created` 가 아님) 지금처럼 행과 사유를 밝히고 던진다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | static | `rg -n "findPeriodPurchase" integration_test/acceptance/fortune-calendar/support/purchase-stores.ts` 의 줄 번호를 `settlePeriodPurchase` 호출 줄 번호와 대조합니다 | `rg -n "findPeriodPurchase" integration_test/acceptance/fortune-calendar/support/purchase-stores.ts` 의 줄이 모두 `settlePeriodPurchase` 뒤에 있다. |
| V4 | 4 | static | 열 TC 열 개의 단계 표지 줄과 대상 seed 줄의 파일:줄 대조표를 위 표로 확정해 PR 본문에 싣습니다. 고친 파일(022)의 `git diff` 가 전제 줄뿐이고 `expect` 줄 변경 0 입니다 | 2절의 열 TC(008·017·022·055·061·068·072·075·085·086)마다 단계 표지를 여는 줄과 대상 seed 줄의 파일·줄 번호를 적은 대조표가 PR 본문에 있고, 고친 TC 는 diff 가 전제 줄뿐이다(관측 단언 줄 변경 0). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | integration | 인수 명령 한 번. 열 TC 가 TASK-3 머지 전이라 실패하면 사유가 `AssertionError` 이고 import·수집 오류가 0 입니다. baseline 의 119개 통과 TC 가 after 에서 줄지 않았는지 두 목록을 PR 본문에 나란히 싣습니다 | 같은 CIC-0002 실행에서 그 TC 들이 TASK-3 머지 전이라 실패하면 사유가 assertion 실패이고 import·수집 오류가 0건이다. 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | static | `git diff --name-only origin/epic/fortune-calendar` 경로를 점검합니다(이 문서는 판정 요약 (a) 대로 예외). `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 의 실행 파일에 `acceptance` 경로 0개와 종료 코드 0. `corepack pnpm typecheck` 종료 코드 0 | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다. <!-- style-exempt: task V 원문 인용 --> |

task 의 V 머리 게이트는 V1 `[integration]` · V2 `[static]` · V3 `[integration]` · V4 `[static]` · V5 `[static]` 입니다. 위 배정은 이를 따르고 V3 의 줄 순서 대조와 V4 의 실행 확인을 각각 `static`·`integration` 행으로 나눴습니다. `verify_gate_mapping.py fortune-calendar TASK-18` 결과는 「N. Notes」 에 적습니다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 수정이 아닙니다. 고치는 export 는 지원 모듈의 `seedPeriodRowsThroughStore`(`support/purchase-stores.ts`) 하나입니다. 호출자는 같은 파일의 `fileWorld`(172줄)와 `support-purchase-stores.test.ts` 뿐입니다. 시그니처와 반환형은 바꾸지 않습니다. graphify skip 사유: worktree 라 graphify MCP 가 막혀 있고 변경이 인수 테스트 지원 모듈 내부에 한정됩니다. 호출자는 Grep 으로 직접 확인했습니다.
- 리스크: `seedPeriodRowsThroughStore` 는 TASK-0b 의 008·017·030·085 파일 구현 경우(`eachStore` → `fileWorld`)가 씁니다. 결제 확인 전 행을 더는 `findPeriodPurchase` 로 확인하지 않으므로 저장소가 `created` 로 답하고 실제로는 저장하지 않는 경우를 결제 확인 전 행에서는 못 잡습니다. 대응은 이렇습니다. 결제 확인 전 행은 `created.status === "created"` 와 `created.purchase.id` 로 판정하고 한 단계 더 확인이 필요하면 기존 `findById(created.purchase.id)` 를 씁니다. 결제 확인 뒤 행은 지금 검사(`findPeriodPurchase` 로 같은 id 를 다시 읽음)를 `settlePeriodPurchase` 뒤로 옮겨 유지합니다.
- 리스크: 감싸개 `unlockTargetsModule` 이 `libDbModule.store()` 의 반환 모양을 펼쳐 쓰므로 `libDbModule` 이 바뀌면 같이 깨집니다. open-to-unlock 지원 모듈은 이 task 가 고치지 않으므로(non-goal) 타입 오류가 나면 `typecheck` 가 batch 2 에서 바로 드러냅니다.
- 리스크: TC-005 의 "새 저장소에서 `isPhaseReleased('week')` 만 거짓" 을 `useReleased(["year","group"])` 로 나타냅니다. `useReleased` 가 전체 교체인지 누적인지 읽지 않았습니다(holders.ts 59줄 주석은 "이후 참을 낼 단계" 라 교체로 읽음). 누적이면 week 가 안 닫혀 `not_released` 단언이 실패하고 batch 3 에서 곧 드러납니다. 그때는 `resetFortuneCalendar()` 를 먼저 부르고 `useReleased` 를 다시 부릅니다.
- 트레이드오프: 열 TC 중 008·017·055 의 대상 seed 는 모든 id 가 있는 `libDbModule` 이라 `m-fc-x` 하나만 있는 것보다 느슨합니다. 더 엄격하게 하려면 세 파일의 `vi.mock("@/lib/db")` 줄을 감싸개로 바꾸는 전제 줄 변경이 필요합니다. 판정 요약 (d) 대로 이번에는 하지 않고 필요하면 후속 task 로 받습니다.
- 대응: 구현 코드를 읽지 않으므로 지원 모듈의 시그니처가 틀리면 `typecheck`·수집 오류로 곧바로 드러납니다. batch 마다 래퍼와 인수 명령을 돌려 batch 안에서 잡습니다.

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
| 1 | V3 충족 · integration `support-purchase-stores.test.ts` 12개 통과(신규 3) · static `purchase-stores.ts` 의 `findPeriodPurchase` 호출은 138줄 하나이고 `settlePeriodPurchase`(136줄) 뒤다. 래퍼 green | skip: worktree 라 graphify MCP 가 막힘. 고친 export `seedPeriodRowsThroughStore` 는 시그니처 불변이고 호출자는 같은 파일 `fileWorld` 와 도우미 시험뿐(Grep) | `seedPeriodRowsThroughStore` 가 만든 직후 `findPeriodPurchase(query)` 로 읽는 옛 꼴로 되돌리자 4개 실패: `저장소가 기간 행을 저장하지 않았다: year-deep r-x 2026 - (purchase-year-deep-r-x-2026---pending) ... (만들기 결과 created, 다시 읽기 없음)` 등. 복구 뒤 12개 통과 | 테스트: `integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts` ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 0 (나머지 1개는 만들기 거절 경계, 경계값에 넣지 않고 판정 순서 계열 거절로 분류)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응<br>(신규 이름: `env: 결제 확인 전 기간 행을 seed 하면 던지지 않고 그 행에 findPeriodPurchase 를 부르지 않는다` / `env: 열기 전·연·환불됨 기간 행은 결제 확인 뒤에만 findPeriodPurchase 로 읽고 던지지 않는다` / `env: 저장소가 새 행을 만들지 않으면 행과 만들기 결과를 밝히고 던진다`)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 의 seed 줄 지원 모듈 충족 · integration `support-target-seed.test.ts` 4개 통과 · 래퍼 green. TC-005 의 `m-fc-x` seed 줄 자체는 batch 3 몫이라 V2 는 아직 satisfied: not-yet | skip: 신규 파일이고 export 변경 없음. `libDbModule` 은 읽기만 함 | 해당 없음: 신규 지원 모듈이라 되돌릴 이전 꼴이 없음. 든 id 판정을 지우면 첫 두 시험의 null 단언이 실패하는 구조 | 테스트: `integration_test/acceptance/fortune-calendar/support-target-seed.test.ts` ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (4번째는 위임한 메서드가 libDbModule 과 같은 값을 내는지 보는 위임 확인)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V2 대응(4번째는 결함 종류 없음이라 약함)<br>(이름: `env: 든 궁합 id 는 궁합을 내고 안 든 궁합 id 는 null 을 낸다` / `env: 든 결과 id 는 결과를 내고 안 든 결과 id 는 null 을 낸다` / `env: 궁합 목록과 결과 목록을 서로 섞어 읽지 않는다` / `env: 대상 확인 밖의 메서드는 libDbModule 의 것과 같은 값을 낸다`)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration 인수 명령 한 번(tests 204 · failures 78 · errors 0). TC-005 가 `AssertionError: 시작 결과: expected { status: 'error', …(1) } to match object { status: 'started', …(1) }` 로 실패하고 import·수집·변환 오류 0. V2 충족 · static `week-start-purchase.test.ts` 의 `useReleased` 35·93줄 / `not_released` 97줄 / `findById` 77·79줄(다섯 칸 중 `viewerResultId` 포함 칸 단언 79~85줄) / `findPeriodPurchase` 86~87줄 null / `m-fc-x` 30줄 seed. 이름 앞머리 TC-ID 그대로. 래퍼 green | skip: 신규 export 없음. 시험 파일만 고침 | 단계를 닫은 두 번째 호출 단언은 구현 전 트리에서 첫 호출 단언(`started`)이 먼저 실패해 닿지 못한다. 그래서 되돌려 붉게 만드는 확인은 못 했고 TASK-3 머지 뒤 몫이다. `useReleased` 는 `holders.ts` 59~61줄이 `new Set(phases)` 로 바꾸는 교체라 `useReleased(["year","group"])` 가 week 만 닫는다(Read 로 확인) | 테스트: `integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts` ← V1·V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (판정 순서는 단계를 닫은 호출이 저장소 쓰기보다 앞서는 것. 나머지 단언은 테스트 계획 원문 TC-005 한 시나리오의 관측 결과)<br>테스트 이름: 제목 2개 대조(describe 1·TC-005 1), 걸린 것 없음(TC-ID 와 제목은 테스트 계획 원문 그대로)<br>케이스 판단: 시나리오 1개 = 케이스 1개, V1·V2 대응(테스트 계획이 TC-005 를 한 케이스로 정함)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 충족 · static `year-start-purchase.test.ts` 의 `git diff` 가 `vi.mock("@/lib/db", ...)` 한 덩어리와 주석 한 줄(26~30줄)뿐이고 `expect` 줄 변경 0. 열 TC 대조표는 아래 N절 아님, 이 칸 끝에 적음. 래퍼 green | skip: 신규 export 없음. 시험 파일만 고침 | 해당 없음: 전제 줄만 더했고 판정 단언을 바꾸지 않음 | 테스트: 미작성 — TC-022 에 대상 확인 저장 전제 줄(`vi.mock`)만 더했고 새 판정이 없다. 관측 단언은 그대로<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 변경 없음<br>주석 문체: 직역·의인화·자리 0건<br>열 TC 대조표(파일:줄, 착수 커밋 기준 Grep 으로 다시 확인): 008 `week-restart-stores.test.ts` 단계 78 / 대상 43·56~58 / 변경 없음 · 017 `week-duplicate-start.test.ts` 단계 118 / 대상 60·73~75 / 변경 없음 · 022 `year-start-purchase.test.ts` 단계 39(고친 뒤 줄, 원래 33) / 대상 26~30 새 `unlockTargetsModule({ matches: [], results: ["r-x"] })` / 전제 줄 추가 · 055 `period-return-notice.test.ts` 단계 `prepareStores` 170·219·253·278(`b07-page.ts` 43) / 대상 67~69·246 / 변경 없음 · 061 `group-late-join-share.test.ts` 단계 87(`b22-group-flow.ts` 59) / 그룹 seed 87 / 변경 없음 · 068 `group-confirm-before-removal.test.ts` 단계 75(`b22` 59) / 그룹 seed 75 / 변경 없음 · 072 `group-solo-no-buy.test.ts` 단계 77·105(`b17-group-env.ts` 131) / 그룹 seed 77·105 / 변경 없음 · 075 `kept-after-leave-unconfirmed.test.ts` 단계 147·220(`b21-kept.ts` 108) / 그룹 seed 147·220 / 변경 없음 · 085 `group-zero-members.test.ts` 단계 131·191·211·239(`b19-zero-world.ts` 64 → `b17` 131) / 그룹 저장소 seed 같은 줄 / 변경 없음 · 086 `kept-all-left.test.ts` 단계 103(`b23-kept.ts` 44) / 그룹 seed 103 / 변경 없음 |
| 5 | V1 충족 · integration 인수 명령 tests 204 · failures 78 · errors 0, `type="AssertionError"` 78건 = failures 78건(그 밖의 오류 종류 0). V4 충족 · integration 열한 TC(005·008·017·022·055·061·068·072·075·085·086)가 모두 `AssertionError` 로 실패, 사유 줄은 아래. 통과 목록: baseline 통과 119개(197-78)가 after 에서 모두 통과, after 통과 126개 = 119 + 신규 `env:` 7개(batch1 3·batch2 4). baseline 통과 이름 목록을 after 목록과 줄 대조했고 빠진 이름 0. V5 충족 · static `git diff --name-only origin/epic/fortune-calendar` 가 인수 경로 여섯 파일뿐(impl 문서는 untracked 이라 diff 에 안 뜨며 예외 (a)). 래퍼(test --exclude acceptance · typecheck · lint · build) `GATE_VERIFY_RESULT=green` | skip: 파일 변경 없음 | 해당 없음: 파일 변경이 없는 확인 batch | 테스트: 미작성 — batch 5 는 파일 변경 없는 전체 확인<br>실패 사유 줄: 005 `시작 결과: expected { status: 'error', …(1) } to match object { status: 'started', …(1) }` · 022 `시작 결과: expected { status: 'error', …(1) } to match object { Object (status, periodKey) }` · 008·017·055·061·072 `fcKey 결과가 레지스트리 Key 와 다른 쌍: ...` · 068 `메시지 상수가 정본 문구와 다름: ...` · 075·085·086 도 같은 Key 대조 `AssertionError`(긴 줄이라 xml 에서 type 만 확인) |

## N. Notes

- 행 26 Source 기록(PR 본문에 적을 것): `context/TASK-0a.md` 920줄 행 26 의 자리는 `integration_test/acceptance/open-to-unlock/support/page-env.ts` 의 `libDbModule` 입니다. `@/lib/db` `store()` 를 대체하고 `getReading`·`getMatch` 가 어떤 id 로도 값을 냅니다. 사용처는 `I/week-restart-stores.test.ts` 56~58 · `I/week-duplicate-start.test.ts` 73~75 · `I/period-return-notice.test.ts` 67~69 입니다. 이 task 가 새로 두는 `I/support/target-seed.ts` 는 그 위에서 id 를 고르는 감싸개입니다.
- 이 문서는 구현 코드를 읽지 않고 썼습니다. 오라클이 구현과 함께 틀리지 않게 하려는 제약입니다.
- `verify_gate_mapping.py fortune-calendar TASK-18` 는 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」의 V 줄을 못 읽음 · scope=assignment-only)를 냈습니다. 통과로 세지 않습니다. impl/TASK-0b 와 같은 현상이며 task V 줄이 `V1 [integration] ...` 꼴이라 생긴 것으로 보입니다. V1~V5 다섯이 「4. 검증 매핑」에 모두 있고 게이트 칸이 `integration`·`static` 뿐인지 손으로 확인했습니다.
