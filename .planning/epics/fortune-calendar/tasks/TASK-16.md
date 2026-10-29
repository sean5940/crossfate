<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-24
status: todo
epic-key: fortune-calendar
task-id: TASK-16
deps: [TASK-0m, TASK-7, TASK-8, TASK-15]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-027, REQ-fortune-calendar-042, REQ-fortune-calendar-046, REQ-fortune-calendar-047, REQ-fortune-calendar-048, REQ-fortune-calendar-051, REQ-fortune-calendar-058, REQ-fortune-calendar-059, UX-fortune-calendar-07, UX-fortune-calendar-08]
tested-by: [TC-fortune-calendar-006, TC-fortune-calendar-033, TC-fortune-calendar-034, TC-fortune-calendar-055, TC-fortune-calendar-060, TC-fortune-calendar-061, TC-fortune-calendar-064, TC-fortune-calendar-072]
decided-by: [ADR-0006, ADR-0007, UXDR-0006, UXDR-0007, UXDR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# TASK-16: 그룹 페이지의 내 기준 그룹 상세 자리를 축 부분과 요령 부분으로 판정해 붙이고 지난해 요령·그룹 상세 결제 화면·결제 복귀의 그룹 갈래를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-027(산 멤버 기준만 열림), 042(경계를 넘긴 그룹 상세 결제는 시작한 해), 046(사지 않은 기준의 축·풀이와 사지 않은 해의 요령은 어느 응답에도 없음), 047(산 해의 판을 해가 바뀐 뒤에도 다시 봄, 새해 구매 권유는 멤버 2명 이상 그룹 페이지에만), 048(산 뒤 들어온 동료가 더해짐), 051(열기 전 상태와 환불 판정), 058(동료가 0명이면 모두 떠났다는 문구), 059(혼자인 그룹에는 구매 버튼 없음). UX-fortune-calendar-07(상세 자리)·08. ADR-0007 2절 그룹 상세 자리 판정·결제 복귀의 갈 곳, ADR-0006 결제 화면·결제 복귀.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 멤버가 그룹 페이지에서 자기 기준 그룹 상세를 사고(혼자가 아닐 때), 결제 확인 뒤 열어보기로 열며, 한 해라도 연 뒤에는 해가 바뀌어도 축별 점수·풀이를 보고 같이 일하는 요령은 산 해만 본다. 새해에는 그 해 요령 구매 버튼을 보고 지난해 요령은 목록에서 고른다. 결제가 확인되면 그룹 페이지(지금 멤버) 또는 자기 결과 페이지(아님)로 돌아온다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/groups/group-deep-view.ts`: `getGroupDeepView`(`all_left`·null·`pre_open`·`not_bought`·`axes_open` 과 `current` 의 세 갈래, 요령은 그 해가 연 뒤일 때만 `loadGroupDeepBody`)·`getGroupTipsView`.
  - `apps/web/server/groups/group-view.ts` 의 `deep`·`pastYears`(`listBoughtPastPeriods` 이 멤버 기준)·`selected`·`paid` 칸, 그룹 페이지에 `GroupDeepArea`·`PastPeriodList screen="07"`·`GroupTipsArea` 를 붙인다.
  - 그룹 상세 결제 화면(UX-fortune-calendar-08): TASK-7 의 `PeriodCheckoutBlock` 으로 group-deep 을 그리고 대상 줄 `대상: 이 그룹의 내 기준 · <YYYY>년`, 고지 `open_notice`, noindex. noindex 를 내는 자리는 테스트 계획 N절 6 의 두 선택지 가운데 결제 화면 route 의 `generateMetadata` 로 두고 PR 본문에 적는다.
  - 결제 복귀 route 의 group-deep 갈래: `isCurrentMember(groupId, viewerResultId)` 로 `groupStillMember` 를 정해 `periodReturnPath` 에 넘긴다. 이 판정은 TASK-7 이 둔 `periodConfirmRedirect` 의 group-deep 갈래(deps `{ groups }`)에 두어 결제 복귀 route 의 303 과 `confirmPayment` 의 `redirectTo` 가 같은 값을 쓴다(Q-fortune-calendar-58 답, ADR-0006 2절 결제 확인 서버 액션의 복귀 주소).
- 명시적 제외 (non-goals): 결과 페이지 남은 판 자리(TASK-17), 굳히기(TASK-13), 다른 멤버 기준의 그룹 상세(어느 갈래에도 담지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): week-deep·year-deep 결제 화면과 복귀(TASK-7), 간단판 카드와 그룹 동작(TASK-15).

## 3. 의존성

- 선행 task: TASK-0m, TASK-7(결제 화면 블록·결제 복귀·서버 액션), TASK-8(TC-fortune-calendar-055 의 결과 페이지 쪽), TASK-15(그룹 페이지·`group-view.ts`)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-033·034·061·064 가 통과한다. 산 멤버 기준만 열림과 다른 멤버의 열어보기 404·403, 나간 동료가 산 상세에서 빠짐, 들어온 동료가 추가 결제 없이 더해짐, 그룹 상세 열기 전 자리 순서·`open_notice`·환불 판정.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-060·072 가 통과한다. 2028년에 축 부분과 2027년 요령이 기록과 같고 2028년 요령 문자열·`loadGroupDeepBody(year 2028)` 호출 0, 2028년 구매 버튼, 혼자인 그룹의 구매 버튼 없음과 `solo_group`.
- [ ] V3 [widget]: 같은 명령에서 TC-fortune-calendar-006 이 통과한다. 세 상품 결제 화면의 문서 순서·금액 줄·대상 줄·고지 Key·숨은 값 없음.
- [ ] V4 [integration]: 같은 명령에서 TC-fortune-calendar-055 가 통과한다. 세 상품의 경계를 넘긴 결제가 시작한 기간으로 기록되고 복귀 주소(`/ko/group/G?paid=group:2026&year=2026` 포함)와 결제 확인 문구가 맞으며 폼의 기간 값을 무시한다. (마) 세 상품을 기존 `confirmPayment` 로 확인한 반환값이 키 `redirectTo` 하나이고 값이 (가)·(나)·(다)의 복귀 주소·`periodConfirmRedirect` 값과 글자 그대로 같으며, 그 주소의 렌더가 같은 `paid_notice` 를 하나 보인다.
- [ ] V5 [static]: 새 비인수 단위 테스트가 `getGroupDeepView` 의 UXDR-0008 2절 표 여섯 경우(동료 0명·산 구매 있음, 동료 0명·없음, 연 구매 없음·지금 해 열기 전, 연 구매 없음·지금 해 없음, 연 구매 있음 × `current` 세 갈래)를 메모리 저장소로 확인하고, 연 구매가 있고 지금 해를 사지 않은 자리에서 `loadGroupDeepBody` 호출이 0회임을 확인하고 통과한다. 환불된 구매는 연 적이 있어도 산 구매로 세지 않는다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 고른 지난해 자리에서 축 부분까지 처음 연 경우 `router.refresh()` 로 위쪽 축 부분까지 다시 그린다(ADR-0007 2절 화면 상태). TASK-14 의 `GroupTipsArea` 가 하고 이 task 는 `axesOpen` 값을 넘긴다.
- TC-fortune-calendar-079 (1)·(2)는 이 task 의 자리를 보지만 (3)·(4)가 결과 페이지 남은 판이라 TASK-17 의 V 다.
- 2026-10-24 S4a 넷째 다시 돌기: Q-fortune-calendar-58 답으로 TC-fortune-calendar-055 에 (마)(서버 액션 확인의 `redirectTo`)가 더해졌다. 인수 테스트 고침은 TASK-20 이 맡고 이 task 는 TASK-7 을 거쳐 그 뒤에 선다. 범위에 `periodConfirmRedirect` 의 group-deep 갈래, V4 에 (마) 단언을 더했다.
