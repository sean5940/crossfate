<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-12
deps: [TASK-0m, TASK-2, TASK-4, TASK-11]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-048, REQ-fortune-calendar-064]
tested-by: [TC-fortune-calendar-081]
decided-by: [ADR-0005, ADR-0007]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-12: 그룹 상세 본문을 해와 상관없는 축 부분과 그 판의 해 요령 부분으로 나눠 만들고 본문 길을 하나로 모은다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-048(산 뒤 들어온 동료도 본문에 든다), 064(축별 점수·풀이는 해와 상관없이 같고 요령만 그해 값). ADR-0007 2절 그룹 상세 본문, ADR-0006 `loadGroupDeepBody`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 보는 멤버와 지금 동료(결과가 없는 멤버 제외)마다 축 넷의 이름·점수·풀이를 해 인자 없이 만들고, 같이 일하는 요령은 점수가 가장 낮은 축의 요령 문장 뒤에 그 판의 해 `workTipYearLine` 을 붙여 만든다. 앱 코드는 이 본문을 정한 길로만 부른다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/groups/group-deep-content.ts`: `GROUP_DEEP_SECTION_TITLES`·`GROUP_TIPS_ONLY_TOC`, 축별 풀이 사전(축마다 보는 사람·동료 값 세 칸 × 세 칸 아홉 문장, 해를 쓰지 않음), 축별 요령 사전, `groupAxisContent`(해 인자 없음)·`groupWorkTip`·`groupAxisMembers`·`groupDeepMembers`(동료 번호 순).
  - `apps/web/server/fortune-calendar/deep-content.ts`: `loadGroupDeepBody({ groupId, viewerResultId, year })` 가 `groupDeepMembers` 를 부른다. `deepOutline('group-deep')` 은 `GROUP_DEEP_SECTION_TITLES`.
- 명시적 제외 (non-goals): 그룹 상세 자리 판정(TASK-16), 굳히기(TASK-13), 남은 판 읽기(TASK-17), 간단판 카드(TASK-15).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `loadPeriodDeepBody` 의 호출 위치 규칙(TASK-4 V4).

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`workTipYearLine`), TASK-4(같은 `deep-content.ts` 를 고친다), TASK-11(`GroupStore`·`work-axes`)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-081 이 통과한다. 세 기준 시각의 `axes` 가 모두 같고 동료 1 점수가 75·45·100·91, 앞 둘의 `workTip` 이 2027년 값·셋째가 2028년 값이며 `workTipYearLine` 으로 끝나고 `WORK_YEAR_LINES` 에 없다.
- [ ] V2 [static]: 새 비인수 단위 테스트가 `groupDeepMembers` 가 보는 멤버와 `PersonSource.person` 이 null 인 멤버를 빼고 동료 번호 순으로 내며, 들어온 동료가 다음 호출에 더해지고 나간 동료가 빠짐을 메모리 그룹 저장소로 확인하고 통과한다. 축별 풀이 사전이 축마다 아홉 경우를 모두 가진다.
- [ ] V3 [static]: `rg -n "groupDeepMembers" apps/web --glob '!**/*.test.*'` 의 호출이 `deep-content.ts` 뿐이고, `rg -n "workTipYearLine" apps/web --glob '!**/*.test.*'` 의 호출이 `group-deep-content.ts` 뿐이며, `rg -n "loadGroupDeepBody" apps/web --glob '!**/*.test.*'` 의 호출이 ADR-0006 6절이 정한 파일(`group-deep-view.ts`·`group-actions.ts`·`open-period-deep.ts`, 아직 없는 쪽은 0)뿐이다. 세 출력을 PR 본문에 싣는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `groupAxisContent` 가 해를 인자로 받지 않는 것으로 "축별 점수·풀이는 해마다 같다" 가 시그니처로 성립한다(ADR-0005 3절 Positive). 해를 읽는 길을 더하지 않는다.
