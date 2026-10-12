<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-2
deps: [TASK-0m, TASK-1, TASK-7]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-001, REQ-open-to-unlock-002, REQ-open-to-unlock-004, REQ-open-to-unlock-005, REQ-open-to-unlock-007, REQ-open-to-unlock-009]
tested-by: [TC-open-to-unlock-003, TC-open-to-unlock-004, TC-open-to-unlock-007, TC-open-to-unlock-009, TC-open-to-unlock-010, TC-open-to-unlock-012, TC-open-to-unlock-017]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 서버가 구매 기록으로 리포트 표시를 판정하고 열어보기 요청에 열람 시각을 저장한 뒤에만 본문을 돌려준다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-001·002(열기 전 표시와 목차), 004·005(열람 시각 저장 뒤 본문, 한 번만), 007(저장 실패면 본문 없음), 009(열람 시각 없는 본문 비노출)의 서버 쪽. ADR-0001 2절 `getReportView`·`openReport`·`POST /api/open-step/open`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 결제 확인·환불 안 됨·열람 시각 없음 구매에 본문을 읽지 않고 제목·목차만 내고, 열어보기 요청에는 열람 시각을 저장한 뒤에만 본문을 낸다. 실패 응답은 어느 코드든 본문을 담지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/open-step/report-content-source.ts`: 기존 리포트 생성(`@crossfate/narrate` 등 지금 결과·궁합 페이지가 본문을 만드는 길)에 붙인 `getReportContentSource`. 앱 코드에서 이 모듈을 import 하는 곳은 `report-content.ts` 하나다.
  - `apps/web/server/open-step/report-content.ts`: `loadReportOutline`·`loadReportSectionTitles`·`loadReportSections`(`server-only`).
  - `apps/web/server/open-step/report-access.ts`: `getReportAccess` 를 기존 결과·궁합 페이지의 본문 접근 규칙과 같게 둔다(TASK-0a 대응표).
  - `apps/web/server/open-step/report-view.ts`·`open-report.ts`·`apps/web/app/api/open-step/open/route.ts`: ADR-0001 2절의 세 갈래 판정, 오류 코드와 상태 코드(400·403·404·409·500).
- 명시적 제외 (non-goals): 클라이언트 컴포넌트(TASK-3), 페이지·opengraph·서버 액션 연결(TASK-4), 접근 규칙 자체의 변경(PRD 5절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 지금 결과·궁합 페이지가 본문을 만드는 함수의 출력(이 task 는 그 함수를 감싸기만 한다), 결제 확인 전·환불됨·구매 없음의 `unchanged`(PRD 5절).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`PurchaseStore`·메모리 저장소·`Clock` 을 import 한다), TASK-7(ADR-0003 2절 배포 순서 2: 약관 절만 담은 배포에 열어보기 route handler 가 들지 않아야 한다. TASK-7 이 먼저 머지돼야 main 에 "약관 절은 있고 route handler 는 스텁인" 배포할 커밋이 생긴다)
- 외부 자원·결정: 없음. 접근 규칙은 2026-10-11 사람이 지금처럼 두기로 정했다(ADR-0001 2절).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-007·009·010 이 통과한다. `openReport` 와 route handler 가 요청 전후 시각 사이의 `openedAt` 을 저장하고 200·`{ status: 'opened', sections }` 를 내며, 두 번째·동시 요청이 열람 시각을 바꾸지 않고 본문을 준다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 저장 실패가 `store_failed`·500·본문 0건·`openedAt` null 이고, 다섯 오류 코드가 차례로 400·403·404·409·500 이며 모두 `sections` 칸이 없다.
- [ ] V4 [static]: `rg -n "loadReportSections" apps/web --glob '!**/*.test.*'` 의 호출 위치가 `report-content.ts`(정의)·`report-view.ts`·`open-report.ts` 뿐이고, `rg -n "report-content-source" apps/web --glob '!**/*.test.*'` 의 import 가 `report-content.ts` 하나뿐이다(ADR-0001 리스크 표 첫째 행). 두 출력을 PR 본문에 싣는다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `loadReportOutline` 이 서버 안에서 본문까지 만든 리포트를 읽더라도 제목만 남겨 돌려준다. 본문 문장이 `pre_open` 뷰나 오류 응답 객체 어디에도 실리지 않게 한다.
- TC-open-to-unlock-001·002 의 `getReportView` 단언도 이 task 에서 통과하지만, 두 TC 는 페이지 렌더까지 봐야 끝나므로 TASK-4 의 V 로 둔다.
- 이 task 가 머지된 뒤의 main 은 ADR-0003 2절 배포 순서 2(약관 절만 담은 배포)에 쓰지 않는다. 배포 순서는 TASK-8 체크리스트가 적는다.
- 2026-10-12 재계획: ADR-0003 이 약관 절을 열어보기 코드보다 먼저 배포하도록 바꿔 TASK-7 을 선행에 더했다. 접근 규칙 상류 확인은 닫혀 외부 결정에서 뺐다.
