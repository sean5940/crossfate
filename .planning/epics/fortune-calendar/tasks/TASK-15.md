<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-15
deps: [TASK-0m, TASK-9, TASK-13, TASK-14]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-023, REQ-fortune-calendar-024, REQ-fortune-calendar-025, REQ-fortune-calendar-031, REQ-fortune-calendar-035, REQ-fortune-calendar-036, REQ-fortune-calendar-045, REQ-fortune-calendar-049, REQ-fortune-calendar-057, REQ-fortune-calendar-059, REQ-fortune-calendar-061, REQ-fortune-calendar-065, NFR-fortune-calendar-05, UX-fortune-calendar-06, UX-fortune-calendar-07]
tested-by: [TC-fortune-calendar-029, TC-fortune-calendar-030, TC-fortune-calendar-031, TC-fortune-calendar-035, TC-fortune-calendar-036, TC-fortune-calendar-037, TC-fortune-calendar-041, TC-fortune-calendar-043, TC-fortune-calendar-044, TC-fortune-calendar-058, TC-fortune-calendar-062, TC-fortune-calendar-063, TC-fortune-calendar-070, TC-fortune-calendar-074, TC-fortune-calendar-084, TC-fortune-calendar-085]
decided-by: [ADR-0007, ADR-0008, UXDR-0007]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# TASK-15: 그룹 페이지·들어오기 페이지를 그룹 없음·들어오기·멤버 세 갈래로 조립하고 간단판 카드와 그룹 동작, 주간 열람 기록을 붙인다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-023(초대 링크에서 한 사람 분 입력), 024(가득 참 문구), 025(자기 기준 궁합을 나머지 멤버 수만큼), 031·059(혼자인 그룹은 초대 권유), 035(주소에 생년월일 없음, 검색 비노출), 036(그룹 주소의 주간 첫 열람), 045(동료마다 종합 점수와 그해 한 줄), 049(멤버로 알아볼 수 없는 브라우저는 들어오기만), 057(한국어가 아니면 한국어 주소로), 061(처음 들어온 기기 안내), 065(멤버 0명이면 그룹 없음), NFR-fortune-calendar-05(세 종류 기록에 생년월일 0건). UX-fortune-calendar-06·07. ADR-0007 2절 한국어가 아닌 언어 경로·그룹 화면·검색 비노출·opengraph·첫 로딩·단계 표지, ADR-0008 2절 그룹 페이지 기록.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 멤버가 그룹 주소를 열면 자기 번호와 동료마다 종합 점수·그해 한 줄 카드(혼자면 초대 권유), 나가기와(멤버로 남은 만든 사람이면) 지우기를 본다. 멤버가 아닌 브라우저는 그룹이 있다는 것과 들어오기 화면만, 지워졌거나 멤버가 0명인 그룹은 그룹 없음 문구만 본다. 한국어가 아닌 경로는 한국어 주소로 옮긴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/groups/group-view.ts`: `getGroupView` 의 `no_group`(그룹 행 없음 또는 결과 있는 멤버 0명)·`join`(멤버 정보·멤버 수 칸 없음)·`member`(`peers`·`isCreatorMember`·`isLastMember`·`viewerHasKeepablePurchase`·`invitePath`). 그룹 상세 칸(`deep`·`pastYears`·`selected`·`paid`)은 null·빈 배열로 두고 TASK-16 이 채운다.
  - `apps/web/app/[locale]/group/[id]/page.tsx`·`join/page.tsx`: 단계 닫힘 `notFound()`, 한국어 아님 307 `redirect`(쿼리 유지, 저장소 읽기 전), `generateMetadata` `robots: { index: false, follow: false }`, 멤버 브라우저의 들어오기 주소는 그룹 주소로 307, 그룹 페이지 `recordWeeklyView({ kind: 'group', … })`(그룹 없음이면 남기지 않음).
  - `apps/web/app/[locale]/group/[id]/opengraph-image.tsx`(저장소를 읽지 않는 고정 그림), 두 `loading.tsx`(기존 결과·궁합 페이지 꼴).
- 명시적 제외 (non-goals): 그룹 상세 자리·지난해 요령·그룹 상세 결제(TASK-16), 결과 페이지 그룹 자리·남은 판(TASK-17), 들어오기 주소·opengraph·route handler 의 열람 기록(남기지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 1:1 초대 페이지(`/[locale]/invite/[id]`), 궁합·결과 페이지의 열람 기록(TASK-9).

## 3. 의존성

- 선행 task: TASK-0m, TASK-9(`recordWeeklyView`, 세 종류 기록을 함께 보는 TC), TASK-13(route handler·굳히기), TASK-14(화면 컴포넌트)
- 외부 자원·결정: ADR-0007 N절 상류 확인 요청(새 페이지 둘의 첫 로딩 표시)은 지금 설계대로 기존 `loading.tsx` 꼴을 따른다. 답이 다르면 두 `loading.tsx` 만 바뀐다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-029·030·041·062·074 가 통과한다. 들어오기 화면의 한 사람 분 입력·안내 문장 순서, 새 결과·멤버·`Set-Cookie`, 세 저장소에서 열한 번째 거절과 동시 들어오기, 같은 요청 id 의 한 번 처리, 네 종류 비멤버 브라우저의 `join` 뷰와 점수·풀이 0건.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-031·037·058·063 이 통과한다. 자기 기준 카드 수와 점수(78·71·82, 74), 혼자인 그룹 초대 안내, 두 해의 같은 종합 점수와 그해 한 줄, 만든 사람이 나간 그룹의 지우기 없음과 403.
- [ ] V3 [integration]: 같은 명령에서 TC-fortune-calendar-035·036·085 가 통과한다. 지운 그룹·멤버 0명 그룹의 주소와 초대 링크가 그룹 없음 문구만이고 저장소 행 0(메모리·`sqliteD1()`·파일), 들어오기·결제 시작이 그룹 없음, 마지막 나가기와 들어오기가 겹쳐도 둘 가운데 하나로 끝남, 결과 지우기 정리가 빠져도 볼 때 거른다.
- [ ] V4 [integration]: 같은 명령에서 TC-fortune-calendar-043·070 이 통과한다. 주소와 `href` 에 생년월일·출생 시각 꼴 0건, 두 페이지 `generateMetadata` 의 robots, 한국어가 아닌 로캘의 307 이동과 그 동안 그룹 저장소 읽기 0회.
- [ ] V5 [integration]: 같은 명령에서 TC-fortune-calendar-044·084 가 통과한다. 궁합·결과·그룹 주소마다 주마다 한 행, 들어오기 주소·opengraph·route handler·지운 그룹 주소는 행 0, `weekly_views` 칸 넷과 생년월일 값 0건.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `group_page`·`group_title`·`self_label` Key 는 `member` 갈래에만 있다(ADR-0007 N절).
- TC-fortune-calendar-034·072 는 그룹 상세 자리(연 상세의 동료, 들어온 뒤 구매 버튼)까지 보므로 TASK-16 의 V 다.
