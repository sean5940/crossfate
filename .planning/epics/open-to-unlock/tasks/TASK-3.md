<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-3
deps: [TASK-0m, TASK-0b, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-open-to-unlock-001, REQ-open-to-unlock-003, REQ-open-to-unlock-004, REQ-open-to-unlock-006, REQ-open-to-unlock-007, REQ-open-to-unlock-008, REQ-open-to-unlock-022, REQ-open-to-unlock-023, UX-open-to-unlock-01, UX-open-to-unlock-02]
tested-by: [TC-open-to-unlock-005, TC-open-to-unlock-006, TC-open-to-unlock-008, TC-open-to-unlock-013, TC-open-to-unlock-014, TC-open-to-unlock-015, TC-open-to-unlock-047, TC-open-to-unlock-049]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-3-c9c92784cd42
---

# TASK-3: 리포트 자리 컴포넌트에 누구나 열기 고지와 새 안내 문구를 넣고 방금 연 match-deep 은 궁합 유료 항목을 본문과 같은 갱신에 그린다

## 1. 목적

- 연결되는 brief 능력 (Capability): UX-open-to-unlock-01·02 의 상태별 명세와 Key(brief.md 5.1·5.2), UXDR-0001·0002·0003(brief.md 5.6~5.8). REQ-open-to-unlock-003(단순 변심 한정 안내 문구), 022(누구나 열기 고지), 023(궁합 유료 항목)의 화면 쪽. 첫 판 범위(상태 전환·요청 한 번·초점·오류·오프라인)는 main 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 어느 브라우저에서나 열기 전 리포트 자리에서 "단순 변심으로는" 이 든 안내 문구와 그 바로 뒤·버튼 바로 앞의 누구나 열기 고지를 읽는다. match-deep 을 방금 열면 궁합 점수·강점과 부딪힘 카드·조언이 리포트 자리 바로 앞에 본문과 함께 한 번에 나타난다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/messages.ts`·메시지 사전(첫 판 `apps/web/i18n/open-step.json` 등): `notice` 를 UXDR-0002 2절 새 문구로, `anyoneOpensNotice` 를 UXDR-0003 2절 리포트 자리 고지로 둔다. ko 값은 표와 글자 그대로 같다. 다른 로캘은 기존 유료 리포트가 그 로캘로 나가면 같은 뜻으로 옮기고 아니면 ko 로 물러선다.
  - `getMatchPaidItemsLabels(locale)`: 기존 궁합 화면 사전 키(TASK-0a PR 대응표, `ui.json` `match.*`)를 읽는다.
  - `OpenStepReport.tsx`: `pre_open_notice` 뒤·`open_button` 바로 앞 형제로 `anyone_opens_notice`(안내 문구와 같은 안내 띠 칸, 따로 된 요소), 성공 응답의 `paidItems` 를 `openStepReducer` 의 `succeeded` 한 번으로 받아 `MatchPaidItemsView` 를 `report_area` 바로 앞에, `OpenedReport` 를 같은 갱신에 그린다. `open_error` 는 버튼 뒤 그대로.
  - `MatchPaidItemsView.tsx`(Key 02 `match_*`), `ReportArea.tsx`(opened 에서 `paidItems` 가 있으면 `MatchPaidItemsView` + `OpenedReport`), `open-step-state.ts`(`paidItems`).
  - 고지 표시: 본문 크기(`--font-size-body`) 이상 굵은 글씨, 안내 문구와 같은 색 띠 칸, 대비 4.5:1 이상(UXDR-0002·0003).
- 명시적 제외 (non-goals): 페이지·opengraph 연결과 기존 궁합 유료 항목 렌더 빼기(TASK-4), 결제 화면 고지(TASK-9), 확인 창·동의 칸(PRD 5절), 낙관적 표시, 자동 재전송, 결제한 사람만 열 수 있다는 문구.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 첫 판 TC-open-to-unlock-014·015 의 동작, 기존 i18n 로캘 검사(`scripts/i18n/check-locale.test.mjs`)가 키 누락을 막는다면 그 규칙, 기존 궁합 화면 사전 키의 값(라벨을 읽기만 한다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브, INDEX N절), TASK-2(`ReportView.opened.paidItems`·`OpenReportResult.paidItems`·`MatchPaidItems` 를 import 하고 widget TC 의 `fetch` 대체가 실제 `openReport` 응답을 쓴다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-005·006 이 통과한다. 안내 문구가 UXDR-0002 새 문구와 글자 그대로 같고 "단순 변심" 을 담으며 리포트 자리 안 순서가 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` 이다.
- [ ] V2 [widget]: 같은 명령에서 TC-open-to-unlock-008·013·014·015 가 통과한다. 성공 뒤 `anyone_opens_notice` 가 없고 화면 01 에 `match_paid_items` 가 없으며, error 뒤 `pre_open_notice`·`anyone_opens_notice` 가 그대로이고 `open_error` 가 버튼 뒤다.
- [ ] V3 [widget]: 같은 명령에서 TC-open-to-unlock-047·049 가 통과한다. 고지가 안내 문구와 따로 된 요소이고 `nextElementSibling` 이 `open_button` 이며 `PAYER_ONLY_PATTERNS` 가 맞지 않고, 방금 연 match-deep 의 문서 변화 기록에 `section_body` 만 있고 `match_paid_items` 가 없는 중간 문서가 없다.
- [ ] V4 [static]: 고지 칸의 글자색·배경색 쌍과 대비값(WCAG 상대 휘도 공식)이 PR 본문에 있고 4.5 이상이다. 고지 칸이 안내 문구 칸과 같은 클래스·토큰을 쓰고 글자 크기가 `--font-size-body` 이상, 굵기 700 이상임을 그 스타일 선언 줄로 보인다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 오류 문구는 버튼 바로 아래에 두고 두 문구와 버튼 사이에 끼우지 않는다(AC-open-to-unlock-004·032 의 순서).
- 연 뒤 다시 방문한 표시(`ReportArea` 의 opened)는 초점을 옮기지 않는다. 초점 이동은 방금 연 경우에만 한다(TC-open-to-unlock-005 와 008 의 차이).
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-3-1669def199d4`). UXDR-0002 새 안내 문구, UXDR-0003 누구나 열기 고지, ADR-0001 의 `MatchPaidItemsView`·`paidItems` 로 다시 열었다. 첫 판 blocked 기록(2026-10-12 `regression`)은 그 판 PR 에서 풀렸다.
