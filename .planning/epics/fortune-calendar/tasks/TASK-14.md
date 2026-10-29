<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-14
deps: [TASK-0m, TASK-5, TASK-13]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-032, REQ-fortune-calendar-033, REQ-fortune-calendar-060, UX-fortune-calendar-05, UX-fortune-calendar-06, UX-fortune-calendar-07, UX-fortune-calendar-09]
tested-by: [TC-fortune-calendar-028, TC-fortune-calendar-039, TC-fortune-calendar-040, TC-fortune-calendar-073, TC-fortune-calendar-087]
decided-by: [ADR-0007, UXDR-0007, UXDR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# TASK-14: 그룹 자리·들어오기·그룹 페이지·남은 판의 화면 컴포넌트와 그룹 문구를 처리 중·실패·확인 창 규칙대로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-032(실패하면 오류 문구와 누를 수 있는 버튼, 입력 값 유지), 033(처리 중 표시와 요청 한 번), 060(나가기·지우기는 확인 창을 거친다). UX-fortune-calendar-05·06·07·09 의 조각. ADR-0007 2절 화면 상태, UXDR-0007(처리 중·실패 꼴, 확인 창과 마지막 멤버 문장), UXDR-0008(축 부분과 요령 부분, 남은 판).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 그룹 만들기·들어오기·나가기·지우기 버튼이 누르는 순간 진행 중이 되어 요청을 한 번만 보내고, 실패·오프라인이면 문구와 함께 다시 누를 수 있으며 들어오기 입력이 지워지지 않는다. 나가기·지우기는 확인 창에서 확인을 눌렀을 때만 요청이 나가고 창 문장이 그 결과(마지막 멤버면 그룹이 지워짐, 산 상세가 남음)를 사실대로 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/fortune-calendar/group-messages.ts`(`GROUP_AREA_MESSAGES_KO`·`JOIN_MESSAGES_KO`·`GROUP_PAGE_MESSAGES_KO`·`KEPT_PANEL_MESSAGES_KO`, `context/TASK-5.md` 05~09 3절 표 글자 그대로), `group-action-state.ts`(`groupActionReducer`).
  - 컴포넌트: `GroupArea`·`JoinForm`·`NoGroupNotice`·`GroupPeerList`·`GroupInviteLink`·`GroupDeepArea`·`GroupTipsArea`·`GroupActions`·`KeptDeepPanel`. Key·문서 순서·`role`·`aria-*`·초점·`router.refresh()`/`router.replace` 는 ADR-0007 6절 주석과 `context/TASK-5.md` 05~09 4절 Key 표를 따른다. 만들기·들어오기 요청 id 는 화면이 처음 그려질 때 `crypto.randomUUID()` 로 하나 만들고 다시 보낼 때 그대로 쓴다.
- 명시적 제외 (non-goals): 페이지 조립과 서버 판정(TASK-15·16·17), 그룹 상세 결제 화면(TASK-16), route handler(TASK-13).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-5 의 `PreOpenBlock`·`NotBoughtBlock`·`PaidNotice` 동작과 Key, 기존 1:1 초대 입력 칸 컴포넌트(들어오기 폼이 그것을 품는다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-5(공용 상세 자리 조각), TASK-13(route handler 응답 꼴, TC-fortune-calendar-073 의 `fetch` 가 실제 handler 로 간다)
- 외부 자원·결정: ADR-0007 N절 디자이너 확인 요청(동료 0명이고 지금 해 구매가 열기 전이면 `all_left`)은 ADR 판정대로 그린다. 화면 명세 empty 절과 다른 자리를 PR 본문에 적는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-028·039·040 이 통과한다. 만들기 성공이 같은 자리에 그룹 주소·초대 링크를 보이고, 500·reject 의 오류 문구가 다르며 버튼이 다시 눌리고 입력 값이 남고 다시 보낸 `requestId` 가 같으며, 응답 전 세 번 더 눌러도 동작마다 `fetch` 1회이고 진행 문구가 `만드는 중…`·`들어가는 중…`·`나가는 중…`·`지우는 중…` 이다.
- [ ] V2 [widget]: 같은 명령에서 TC-fortune-calendar-073·087 이 통과한다. 확인 창 `role="dialog"`·`aria-modal="true"`, 초점 이동과 되돌림, 취소·Esc 요청 0, 확인 요청 1, 창 문장(만든 사람 문장·남는 상세 문장·마지막 멤버 문장)이 경우마다 맞다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 `group-messages.ts` 의 칸마다 `context/TASK-5.md` 05~09 3절 표 문구(틀 자리는 예시 값으로 채워)와 글자 그대로 같음과, 이 task 컴포넌트가 내는 `data-ux-key` 값 전부가 05~09 Key 표 안에 있음을 확인하고 통과한다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 들어오기 409 `full` 은 가득 참 표시, 404 `no_group` 은 그룹 없음 표시이고 오류 문구가 아니다(ADR-0007 2절 화면 상태). 가득 참 표시에는 다시 시도 버튼이 없다(TC-fortune-calendar-030 이 TASK-15 에서 본다).
