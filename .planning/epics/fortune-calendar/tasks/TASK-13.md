<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-13
deps: [TASK-0m, TASK-3, TASK-4, TASK-11, TASK-12]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-022, REQ-fortune-calendar-023, REQ-fortune-calendar-024, REQ-fortune-calendar-028, REQ-fortune-calendar-029, REQ-fortune-calendar-032, REQ-fortune-calendar-050, REQ-fortune-calendar-055, REQ-fortune-calendar-062, REQ-fortune-calendar-063, REQ-fortune-calendar-065]
tested-by: [TC-fortune-calendar-038, TC-fortune-calendar-068]
decided-by: [ADR-0006, ADR-0007, ADR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-13: 그룹 만들기·들어오기·나가기·지우기 route handler 넷과 굳히기, 그룹 상세의 결제 시작·확인·열어보기 접근을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-022(소유 브라우저만 그룹을 만든다), 023(초대 링크에서 한 사람 분 입력이 새 결과와 멤버가 된다), 024(열 명), 028(누구나 나간다), 029(멤버로 남은 만든 사람만 지운다), 032(실패하면 상태를 바꾸지 않는다), 050(만든 사람이 나가면 지우기는 누구에게도 없다), 055(결제 확인 전에 그룹이 지워지거나 산 멤버가 나가도 결제를 받는다), 062·063(그때의 동료로 굳힌 판), 065(마지막 멤버가 나가면 그룹을 지운다). ADR-0007 2절 만들기·들어오기 1~5·굳히기·나가기·지우기·그룹 상세 열어보기의 접근, ADR-0006 결제 시작 거절의 그룹 갈래.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 경로가 고정된 네 route handler 가 그룹 동작을 한 번씩만 처리하고(요청 id 로 다시 온 만들기·들어오기는 하나만 만든다), 실패하면 아무것도 바꾸지 않으며, 나가기·지우기는 그 멤버의 환불되지 않은 그룹 상세 구매마다 그때의 동료로 판을 굳혀 남긴다. 그룹 상세 결제는 지금 멤버의 소유 쿠키로만 시작하고 혼자인 그룹·없는 그룹은 거절하며, 확인은 그룹·멤버가 남았는지 보지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/groups/group-actions.ts`: `createGroup`·`joinGroup`(1~5, 보상 `ResultCreator.remove`, 소유 쿠키는 자리 잡기 성공 때만)·`leaveGroup`·`deleteGroup`·`freezeGroupDeepPanels`(환불되지 않은 구매마다, 결제 확인 전 포함, 이미 판이 있으면 건너뜀)·`groupHttpStatus`.
  - `apps/web/app/api/groups/route.ts`·`[id]/join/route.ts`·`[id]/leave/route.ts`·`[id]/delete/route.ts`: `group` 단계가 닫혀 있으면 404, 한국어가 아니면 400, 들어오기 `setCookie` 는 `Set-Cookie` 헤더로 옮기고 본문에서 뺀다.
  - `apps/web/server/groups/group-deep-open.ts`: `resolveGroupDeepOpen`(`group`·`kept`·`denied`, 동료 0명 409).
  - `apps/web/server/fortune-calendar/start-purchase.ts` 의 group-deep 갈래(`viewerResultId` = `resolveViewer`, `forbidden`·`solo_group`·그룹 없음 `not_found`)와 `open-period-deep.ts` 의 group-deep 갈래(`viewerResultId` 가 소유 쿠키에 없으면 403).
- 명시적 제외 (non-goals): 그룹 화면 판정과 페이지(TASK-15·16·17), 화면 컴포넌트(TASK-14), 결제 복귀의 그룹 갈래(TASK-16).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): week-deep·year-deep 결제 시작·열어보기(TASK-3·4), 기존 1:1 초대 결과 만들기.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(`start-purchase.ts`·구매 저장소), TASK-4(`open-period-deep.ts`), TASK-11(그룹 저장소·보는 사람·결과 만들기), TASK-12(`loadGroupDeepBody`)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-038 이 통과한다. 네 동작의 저장 실패 첫 응답이 500·`store_failed` 이고 그룹·멤버 행·남은 판이 요청 전과 같으며 들어오기 보상 `remove` 1회·`Set-Cookie` 없음, 같은 본문으로 다시 보내면 200 이다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-068 이 통과한다. 결제 확인 전에 그룹이 지워지거나 산 멤버가 나가도 `confirmPeriodPayment` 가 `settled` 이고 취소 요청 0회, `subjectId` 가 그룹 id 그대로, 환불 스크립트가 구매마다 1,000원 전액 1회다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 메모리 저장소로 `joinGroup` 의 `full`·`no_group`·저장 실패에서 만든 결과를 지우고 `setCookie` 를 싣지 않음, 같은 `requestId` 둘째 요청이 `ResultCreator.create` 를 다시 부르지 않음, `deleteGroup` 이 만든 사람이 아니거나 나간 만든 사람이면 `forbidden`, `leaveGroup` 이 마지막 멤버면 `groupDeleted: true`, `freezeGroupDeepPanels` 가 환불된 구매를 건너뛰고 결제 확인 전 구매를 굳히며 같은 `purchase_id` 를 두 번 굳히지 않음, `groupHttpStatus` 의 `full` 409·`no_group` 404·`not_korean`·`invalid_input` 400 을 확인하고 통과한다.
- [ ] V4 [static]: 새 비인수 단위 테스트가 `group` 단계가 닫히면 네 route handler 가 404 이고 저장소를 읽지 않음, `startPeriodPurchase(group-deep)` 가 혼자인 그룹 `solo_group`·없는 그룹 `not_found`·멤버 아님 `forbidden` 이고 세 경우 결제 요청 0 임을 확인하고 통과한다. 멤버 열 명에 그룹 상세 구매가 있는 지우기 batch 를 `sqliteD1()` 에서 한 번 돌려 성공하는지 잰 결과를 PR 본문에 싣는다(ADR-0007 3절 리스크).
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 그룹 동작 TC 의 대부분(TC-fortune-calendar-029·030·034·035·036·041·063·085 등)은 그룹 페이지·들어오기 페이지 렌더까지 봐야 끝나므로 TASK-15·16 의 V 다.
- 나가기 응답을 잃고 다시 누르면 403(마지막 멤버였으면 404 `no_group`)이 보인다(ADR-0007 3절 Negative). 다시 그리면 상태는 맞다.
