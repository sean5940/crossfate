<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-10
status: todo
epic-key: open-to-unlock
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-open-to-unlock-001, REQ-open-to-unlock-003, REQ-open-to-unlock-004, REQ-open-to-unlock-006, REQ-open-to-unlock-007, REQ-open-to-unlock-008, UX-open-to-unlock-01, UX-open-to-unlock-02]
tested-by: [TC-open-to-unlock-005, TC-open-to-unlock-006, TC-open-to-unlock-008, TC-open-to-unlock-013, TC-open-to-unlock-014, TC-open-to-unlock-015]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 리포트 자리 컴포넌트가 열기 전·여는 중·오류·오프라인·연 뒤를 화면 명세대로 바꾸고 요청을 한 번만 보낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): UX-open-to-unlock-01·02 의 상태별 명세와 Key(brief.md 5.1·5.2), UXDR-0001(리포트 자리 안 상태 전환)·UXDR-0002(문구와 안내 문구 표시)(brief.md 5.4·5.5). REQ-open-to-unlock-001·003·004·006·007·008 의 화면 쪽.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구매자는 목차와 버튼 바로 앞의 눈에 띄는 안내 문구를 읽고 열어보기를 누른다. 누르면 버튼이 진행 중으로 잠기고, 저장 성공 뒤에만 같은 자리가 본문으로 바뀌며 초점이 첫 섹션 제목으로 간다. 실패하면 오류·오프라인 문구 아래에서 다시 누를 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/ux-key.ts`·`open-step-state.ts`·`messages.ts`·`OpenStepReport.tsx`·`OpenedReport.tsx`·`ReportArea.tsx`(ADR-0001 6절, `context/TASK-0a.md` 3.1).
  - 메시지 사전: `openStep.*` 여섯 칸을 TASK-0a 가 정한 사전 위치(권고 `apps/web/i18n/<locale>/ui.json`)에 둔다. ko 값은 UXDR-0002 2절 표와 글자 그대로 같다. 다른 로캘은 기존 유료 리포트가 그 로캘로 나가면 같은 뜻으로 옮기고, 아니면 `getOpenStepMessages` 가 ko 로 물러선다(PRD N절, UXDR-0002).
  - 안내 문구 표시: 본문 크기(`--font-size-body`) 이상 굵은 글씨, 왼쪽 색 띠와 옅은 배경 칸, 글자·배경 대비 4.5:1 이상(UXDR-0002). 기존 디자인 토큰을 쓴다.
- 명시적 제외 (non-goals): 확인 창·동의 칸(PRD 5절), 낙관적 표시, 자동 재전송, 페이지 연결(TASK-4), 약관 절(TASK-7).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 i18n 로캘 검사(`scripts/i18n/check-locale.test.mjs`)가 키 누락을 막는다면 그 규칙, 결과·궁합 페이지의 다른 영역 스타일.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`ReportView`·`ReportSection` 타입을 import 하고, widget TC 의 `fetch` 대체가 실제 `openReport` 응답을 쓴다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-005·006 이 통과한다. 목차 항목과 섹션 제목 목록이 같고 `toc` 가 `ol`·`toc_item` 이 `li` 이며 그 안에 `a`·`button` 이 없고, 안내 문구가 `report_area` 안에서 버튼보다 앞이며 문구가 UXDR-0002 와 글자 그대로 같다.
- [ ] V2 [widget]: 같은 명령에서 TC-open-to-unlock-008·013·014 가 통과한다. 성공 뒤 같은 자리에 본문과 첫 `section_title` 초점(`tabindex="-1"`), 서버 실패 뒤 `role="alert"` 의 error 문구가 버튼 뒤에 있고 버튼이 다시 눌리며, `fetch` reject 뒤 offline 문구와 `markOpened` 0회·자동 재전송 없음이다.
- [ ] V3 [widget]: 같은 명령에서 TC-open-to-unlock-015 가 통과한다. 응답 전 `open_progress`(`role="status"`, "여는 중…")가 `open_button` 자손이고 버튼에 `disabled`·`aria-busy="true"` 가 있으며 네 번 눌러도 `fetch` 호출이 1회, `openStepReducer({ phase: 'loading' }, { type: 'press' })` 가 `{ phase: 'loading' }` 이다.
- [ ] V4 [static]: 안내 문구 칸의 글자색·배경색 쌍과 그 대비값(WCAG 상대 휘도 공식으로 계산)이 PR 본문에 있고 4.5 이상이다. 칸의 글자 크기가 `--font-size-body` 이상이고 굵기가 700 이상임을 그 스타일 선언 줄로 보인다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 오류 문구는 버튼 바로 아래에 두고 안내 문구와 버튼 사이에 끼우지 않는다(AC-open-to-unlock-004 의 순서).
- 연 뒤 다시 방문한 표시(`ReportArea` 의 opened)는 초점을 옮기지 않는다. 초점 이동은 방금 연 경우에만 한다(TC-open-to-unlock-005 와 008 의 차이).
