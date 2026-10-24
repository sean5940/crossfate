<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-18
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-fortune-calendar-005]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-0b.md
  - .planning/epics/fortune-calendar/tasks/TASK-0d.md
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-18-6b507cb6be97
---

# TASK-18: Q-fortune-calendar-56 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-005 와 기간 행 seed 도우미, 결제 시작을 바로 부르는 TC 의 전제를 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획의 바뀐 곳(`context/TASK-0b.md` 1절 결제 시작 전제·구매 픽스처의 저장소 도우미 규칙, TC-fortune-calendar-005, N절 4·14). S4b TASK-3 PR #129 가 `needs_human` 으로 멈춘 결제 시작 전제에 `[S3]` 표지 질문 Q-fortune-calendar-56 답(테스트 계획을 고치고 설계는 그대로)이 나왔다. TASK-0b·0d 가 이미 머지한 인수 테스트와 지원 모듈을 그 답에 맞추는 QA task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-3 이 ADR-0006 2절 판정 차례(`not_released` 가 저장소 쓰기보다 앞)와 고르기 규칙(결제 확인 전 행에 `findPeriodPurchase` null)을 그대로 구현했을 때 TC-fortune-calendar-005 와 세 구매 저장소 도우미를 쓰는 TC(008·017)가 그 구현으로 green 이 될 수 있다. 결제 시작을 바로 부르는 다른 TC 도 단계를 연 채 있는 대상으로 부른다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts`(TC-fortune-calendar-005): 테스트 계획 TC-fortune-calendar-005 원문대로 다시 쓴다. `week` 단계를 연다(`release` 모듈 대체, 지원 모듈 `useReleased`). 궁합 `m-fc-x` 를 `person-source` 대체와 기존 `unlockReport` 가 대상 확인에 읽는 궁합 저장 둘 다에 넣는다(테스트 계획 1절 결제 시작 전제). 결제 확인 전 행은 `listPeriodPurchases`·`findById(purchaseId)` 로 읽고 `findPeriodPurchase` 는 null 을 단언한다. 새 저장소에서 `isPhaseReleased('week')` 만 거짓으로 둔 같은 요청이 `{ status: 'error', code: 'not_released' }`·`requestSinglePayment` 0회·행 0 인지 단언한다.
  - `integration_test/acceptance/fortune-calendar/support/purchase-stores.ts` 의 `seedPeriodRowsThroughStore`: 결제 확인 전 행을 `findPeriodPurchase` 로 다시 읽지 않는다. 만들었는지는 `createPendingPeriodPurchase` 결과(`created` 와 `purchase`)나 기존 `findById` 로 보고, `findPeriodPurchase` 로 읽는 것은 `settlePeriodPurchase` 뒤뿐이다(테스트 계획 1절 구매 픽스처). 머리 주석을 그 규칙으로 고친다.
  - `integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts` 의 `env:` 도우미 시험: 가짜 저장소의 `findPeriodPurchase` 가 결제 확인 전 행에 null 을 내게 바꾸고(ADR-0006 6절 주석과 같은 판정), 결제 확인 전 행 seed 가 던지지 않는다는 것과 결제 확인 전 행에 `findPeriodPurchase` 호출이 0회라는 것을 단언한다.
  - 결제 시작을 바로 부르는 TC 파일의 전제 대조(테스트 계획 N절 14 (2)): TC-fortune-calendar-008·017·022·055·061·068·072·075·085·086. 파일마다 그 상품 단계를 연 채(`useReleased` 나 `release` 대체) 부르는지와 대상이 있는 것(이번 주 `m-fc-x`, 올해 `r-x` 를 `unlockReport` 대상 확인 저장에도 seed, 그룹은 그룹 저장소 seed)인지 보고, 빠진 곳만 전제 줄을 더한다. 관측 결과(단언)는 바꾸지 않는다. TC-fortune-calendar-085 (마)처럼 그룹이 없어 `not_found` 를 보는 경우와 TC-fortune-calendar-051 의 `not_korean` 은 판정 차례상 그대로다.
  - `context/TASK-0a.md` 5절 행 26(기존 `unlockReport` 가 대상 확인에 읽는 궁합·결과 저장과 seed 자리)을 Source 에서 찾아 PR 본문에 적는다. 찾지 못하면 테스트 계획 N절 4 대로 open-to-unlock 인수 시험이 match-deep·luck-deep 대상을 넣는 길을 쓴다.
- 명시적 제외 (non-goals): `apps/web/**`(TASK-3·7 의 구현), 테스트 계획에 없는 TC 를 더하거나 TC 의 관측 결과를 약하게 바꾸기, `vitest.config.ts`·공유 설정 파일, `scripts/**`·CI·`ultra.config.json`, open-to-unlock 인수 테스트와 지원 모듈.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0d 의 `env:` 시험(도우미 시험 밖), TC-open-to-unlock-058 의 `sqliteD1UpTo(5)` 묶기, CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 이미 green 인 TC(TASK-1·2·10 의 V 와 baseline TC-fortune-calendar-025·050).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0b·0d 가 둔 인수 테스트와 지원 모듈이 epic root 에 있다)
- 외부 자원·결정: Q-fortune-calendar-56 답(테스트 계획을 고침, 설계 그대로). 테스트 계획 원문과 `context/TASK-0b.md` 사본이 다르면 원문이 이긴다.

## 4. 검증 기준

- [ ] V1 [integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-3 머지 전 epic root) 위에서 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-005 가 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 TC-fortune-calendar-005 에 `baseline: green` 을 달지 않았으므로 이 TC 의 green 은 받지 않는다. vitest 요약과 TC-fortune-calendar-005 의 실패 줄을 PR 본문에 싣는다.
- [ ] V2 [static]: TC-fortune-calendar-005 파일에 `week` 단계를 여는 줄, 단계를 닫은 두 번째 호출과 `not_released` 단언, `findById` 로 읽은 행의 다섯 칸(`product`·`subjectId`·`periodKey`·`viewerResultId`·`amount`) 단언, 같은 행에 `findPeriodPurchase` null 단언, `m-fc-x` 를 `unlockReport` 대상 확인 저장에 넣는 seed 줄이 있다(`rg -n "useReleased|not_released|findById|findPeriodPurchase|m-fc-x" integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts` 결과를 PR 본문에 싣는다). 테스트 이름 앞머리 TC-ID 는 그대로다.
- [ ] V3 [integration]: 같은 명령에서 `support-purchase-stores.test.ts` 의 `env:` 시험이 모두 통과한다. 결제 확인 전 행에 `findPeriodPurchase` 가 null 을 내는 가짜 저장소로 결제 확인 전·열기 전·연 구매·환불됨 행을 seed 하면 던지지 않고, 결제 확인 전 행에 대한 `findPeriodPurchase` 호출이 0회이며, 저장소가 행을 만들지 않으면(`createPendingPeriodPurchase` 가 `created` 가 아님) 지금처럼 행과 사유를 밝히고 던진다. `rg -n "findPeriodPurchase" integration_test/acceptance/fortune-calendar/support/purchase-stores.ts` 의 줄이 모두 `settlePeriodPurchase` 뒤에 있다.
- [ ] V4 [static]: 2절의 열 TC(008·017·022·055·061·068·072·075·085·086)마다 단계 표지를 여는 줄과 대상 seed 줄의 파일·줄 번호를 적은 대조표가 PR 본문에 있고, 고친 TC 는 diff 가 전제 줄뿐이다(관측 단언 줄 변경 0). 같은 CIC-0002 실행에서 그 TC 들이 TASK-3 머지 전이라 실패하면 사유가 assertion 실패이고 import·수집 오류가 0건이다. 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다).
- [ ] V5 [static]: `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다.

## N. Notes

- 이 task 는 TASK-0b 를 다시 열지 않고 따로 둔다. TASK-0b·0d 는 머지되어 done 이고 TASK-0m 게이트도 지났으므로, 바뀐 테스트 계획을 따르는 고침을 게이트 뒤 QA task 로 받는다. `authors` 는 다시 쓰는 TC-fortune-calendar-005 하나다. 008·017 은 도우미만 바뀌고 TC 본문은 그대로라 TASK-0b 의 `authors` 에 남는다.
- TASK-3 은 이 task 에 의존한다. TASK-3 V1 이 고친 TC-fortune-calendar-005 로 돌고, V2·V3 의 세 저장소 단언과 TC-fortune-calendar-008·017 이 고친 도우미에 기댄다.
- 판정 차례상 단계가 닫혀 있으면 대상이 있어도 `not_released` 이고 저장소에 쓰지 않는다(ADR-0006 2절). 없는 대상 id 로 받은 `started` 는 판정 근거로 쓰지 않는다(테스트 계획 1절).
