<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-24
status: todo
epic-key: fortune-calendar
task-id: TASK-17
deps: [TASK-0m, TASK-8, TASK-9, TASK-16]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-022, REQ-fortune-calendar-041, REQ-fortune-calendar-052, REQ-fortune-calendar-053, REQ-fortune-calendar-054, REQ-fortune-calendar-056, REQ-fortune-calendar-058, REQ-fortune-calendar-062, REQ-fortune-calendar-063, REQ-fortune-calendar-065, UX-fortune-calendar-05, UX-fortune-calendar-09]
tested-by: [TC-fortune-calendar-027, TC-fortune-calendar-051, TC-fortune-calendar-059, TC-fortune-calendar-065, TC-fortune-calendar-066, TC-fortune-calendar-067, TC-fortune-calendar-069, TC-fortune-calendar-071, TC-fortune-calendar-075, TC-fortune-calendar-076, TC-fortune-calendar-077, TC-fortune-calendar-078, TC-fortune-calendar-079, TC-fortune-calendar-080, TC-fortune-calendar-086]
decided-by: [ADR-0006, ADR-0007, ADR-0008, UXDR-0007, UXDR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# TASK-17: 한국어 결과 페이지에 그룹 자리(만들기·지금 든 그룹 링크)와 남은 그룹 상세 자리를 붙이고 세 상품의 한국어가 아닌 화면·환불 흐름을 끝까지 맞춘다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-022(결과 페이지에서 그룹 만들기), 041(한국어가 아닌 결과 페이지에 그룹 링크·남은 판 없음), 052(지운 그룹의 상세를 산 멤버는 지운 때의 내용을 본다), 053(남은 상세의 동료가 나가거나 결과를 지우면 빠진다), 054(열지 않은 채 지워진 상세는 열기 전 상태), 056(지금 든 그룹 링크는 소유 브라우저에만), 058(동료가 0명인 남은 판의 문구), 062·063(결제 확인 전·뒤에 나간 멤버의 판), 065(멤버 0명으로 지워진 그룹에서 나간 멤버의 판이 남음). UX-fortune-calendar-05·09. ADR-0007 2절 남은 판 자리·결과 페이지 그룹 자리.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과의 주인 브라우저가 자기 한국어 결과 페이지에서 그룹을 만들고 지금 든 그룹으로 가는 링크를 보며, 그룹이 지워졌거나 자기가 나간 뒤에도 산 그룹 상세를 그때의 동료로 계속 본다(열지 않았으면 열기 전 상태와 열어보기, 환불되면 사라짐, 동료가 모두 빠지면 문구). 결과 링크를 받은 다른 사람과 한국어가 아닌 결과 페이지에는 둘 다 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/groups/kept-view.ts`: `getKeptDeepPanels`(소유 쿠키에 그 결과가 있을 때만, 결제 확인·환불 안 됨 판만, 결과 없는 동료 행 빼기, `all_left`·`pre_open`·`opened`, 해 최근·같은 해 그룹 만든 날짜 최근 순).
  - `apps/web/server/groups/result-group-area.ts`: `getResultGroupArea`(지금 멤버인 그룹만, `creator`·`invited`, 최근 만든 것부터).
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 한국어이고 `isPhaseReleased('group')` 이면 기존 luck-deep 자리 뒤에 `GroupArea`(null 이 아닐 때)와 판마다 `KeptDeepPanel`(`paid` 표지가 `kept:<groupId>:<year>` 인 판에 결제 확인 문구). 결과 opengraph 이미지는 이 두 함수를 부르지 않는다.
- 명시적 제외 (non-goals): 굳히기와 판 저장(TASK-13), 그룹 페이지(TASK-15·16), 남은 판의 새해 구매 버튼과 그룹 주소 링크(두지 않는다, REQ-fortune-calendar-047).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 페이지의 올해 영역(TASK-8)과 열람 기록(TASK-9), luck-deep 자리, TC-fortune-calendar-025·050 골든.

## 3. 의존성

- 선행 task: TASK-0m, TASK-8·TASK-9(같은 결과 페이지 파일), TASK-16(그룹 상세 결제·복귀의 그룹 갈래, 세 상품을 함께 보는 TC)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-027·069 가 통과한다. 소유 브라우저만 만들기와 그룹 자리, 지금 든 그룹 G1 링크 하나와 역할 문구, 쿠키 없는 브라우저의 `getResultGroupArea` null.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-065·066·067·071 이 통과한다. 지운 그룹의 판이 지운 때의 문자열, 쿠키 없음·사지 않은 멤버·환불 뒤 0건, 동료 결과를 지우면 그 동료만 빠짐, 열지 않은 판의 열기 전 표시와 열어보기 뒤 굳힌 내용, 동료 0명 판의 문구.
- [ ] V3 [integration]: 같은 명령에서 TC-fortune-calendar-075·076·077·078·086 이 통과한다. 결제 확인 전에 지워지거나 나간 뒤 확인된 판의 복귀 주소 `/ko/result/r-b?paid=kept:G1:2027` 와 결제 확인 문구, 같은 행의 `periodConfirmRedirect` 값과 기존 `confirmPayment` 반환값의 `redirectTo` 가 그 주소이고 반환값에 다른 키가 없음(Q-fortune-calendar-58 답), 나간 뒤 들어온 동료가 빠짐, 그 뒤 나가거나 결과를 지운 동료가 빠짐, 멤버 0명으로 지워진 그룹의 두 판이 `all_left` 이고 그룹 링크 없음·취소 0회.
- [ ] V4 [integration]: 같은 명령에서 TC-fortune-calendar-059·079·080 이 통과한다. 그룹 쪽 보호 경로와 지우기·나가기 뒤 결과 페이지에 사지 않은 기준의 금지 목록 0건, 해가 바뀐 뒤 남은 판에 새해 구매 버튼 없음, 세 상품의 환불된 구매가 연 적이 있어도 보이지 않음.
- [ ] V5 [integration]: 같은 명령에서 TC-fortune-calendar-051 이 통과한다. 한국어가 아닌 궁합·결과 페이지가 산 상세·그룹 링크·남은 판·열기 전 표시를 그리지 않고 그 동안 `getKeptDeepPanels`·`getResultGroupArea`·`loadPeriodDeepBody` 0회, 세션 O 렌더가 골든과 같으며, 세 상품 결제 시작이 `not_korean` 이다.
- [ ] V6 [static]: `rg -n "getKeptDeepPanels|getResultGroupArea" apps/web --glob '!**/*.test.*'` 의 호출이 결과 페이지와 정의 파일뿐이고 결과 opengraph 이미지에 없다(PR 본문에 출력). `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 이 task 가 epic root 에 머지되면 테스트 계획의 자동 TC 83개가 모두 green 이어야 한다. 그날 CIC-0002 요약 줄을 PR 본문에 싣는다.
- 산 멤버 자신이 결과를 지우면 그 판은 결과와 함께 사라진다(PRD N절 Q-fortune-calendar-37·50). 굳히지 않는다.
- 2026-10-24 S4a 넷째 다시 돌기: Q-fortune-calendar-58 답으로 TC-fortune-calendar-075 (가)에 그룹 밖 결제 확인의 `redirectTo` 단언이 더해졌다. 인수 테스트 고침은 TASK-20 이 맡고 이 task 는 TASK-16·7 을 거쳐 그 뒤에 선다. V3 에 그 단언을 더했다. `periodConfirmRedirect` 의 group-deep 갈래는 TASK-16 이 둔다.
