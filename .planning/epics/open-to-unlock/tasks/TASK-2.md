<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-2
deps: [TASK-0m, TASK-0b, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-001, REQ-open-to-unlock-002, REQ-open-to-unlock-004, REQ-open-to-unlock-005, REQ-open-to-unlock-007, REQ-open-to-unlock-009, REQ-open-to-unlock-021, REQ-open-to-unlock-023]
tested-by: [TC-open-to-unlock-003, TC-open-to-unlock-004, TC-open-to-unlock-007, TC-open-to-unlock-009, TC-open-to-unlock-010, TC-open-to-unlock-012, TC-open-to-unlock-017, TC-open-to-unlock-045]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-2-0dff0997d0ac
---

# TASK-2: 서버가 연 match-deep 에만 궁합 유료 항목을 읽어 돌려주고 결제 기록이 없는 브라우저의 열어보기도 같은 판정으로 받는다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-023(궁합 유료 항목은 열기 전에 응답에 담지 않고 연 뒤에만)과 REQ-open-to-unlock-021(결제한 브라우저가 아닌 곳의 열어보기)의 서버 쪽. ADR-0001 2절의 `MatchPaidItemsSource`·`loadMatchPaidItems`·`opened.paidItems`·성공 응답 `paidItems`. 첫 판 범위(REQ-open-to-unlock-001·002·004·005·007·009 서버 판정, `getReportView`·`openReport`·route handler)는 main 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 match-deep 구매가 열렸을 때만 궁합 점수·카드·조언을 읽어 뷰와 열어보기 성공 응답에 싣고, 열기 전 뷰·오류 응답 어디에도 싣지 않는다. 결제 기록이 없는 다른 브라우저의 열어보기 요청도 결제한 브라우저와 같게 열람 시각을 남기고 본문을 받으며, 그 뒤 환불은 열람함으로 거절된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/open-step/match-paid-items-source.ts`: `getMatchPaidItemsSource()` 를 기존 궁합 계산(궁합 페이지가 점수·카드·조언을 그리던 길)에 붙인 어댑터로 채운다. 기존 계산 결과를 `MatchPaidItems`(`score`·`cards[{ kind, text }]`·`advice`) 꼴로 옮기는 대응은 TASK-0a PR 대응표를 따른다. 앱 코드에서 이 모듈을 import 하는 곳은 `report-content.ts` 하나다.
  - `apps/web/server/open-step/report-content.ts` 의 `loadMatchPaidItems`, `report-view.ts`(`opened` 이고 match-deep 일 때만 `loadMatchPaidItems`, `pre_open`·`unchanged` 에는 칸 없음), `open-report.ts`(성공 결과 `paidItems`, 오류 결과에 칸 없음).
  - `apps/web/server/open-step/report-access.ts`: `getReportAccess` 가 결제한 브라우저(소유 쿠키 등)를 보지 않음을 지킨다. TASK-0a 검색이 결제한 브라우저를 알아보는 장치를 찾았으면 그 판정과 거기 기대는 거절 오류를 걷는다(칸이 있으면 지우지 않고 읽지 않는다, ADR-0001 2절).
- 명시적 제외 (non-goals): 클라이언트 컴포넌트와 `MatchPaidItemsView`(TASK-3), 페이지·opengraph 의 궁합 유료 항목 렌더 교체(TASK-4), 환불 판정 규칙(TASK-5), 접근 규칙의 변경(PRD 5절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결제 확인 전·환불됨·구매 없음의 `unchanged`(TC-open-to-unlock-003), luck-deep 의 `paidItems: null`, 첫 판 V4 의 호출 위치 제한(`loadReportSections` 를 부르는 곳은 `report-view.ts`·`open-report.ts` 뿐, `report-content-source` 를 import 하는 앱 파일은 `report-content.ts` 뿐), 기존 궁합 계산의 결과값.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브. 새 스텁과 새 TC 가 main 에 있어야 V 를 돌린다, INDEX N절), TASK-1(`PurchaseStore`·메모리 저장소. 첫 판에서 done)
- 외부 자원·결정: 없음. 접근 규칙은 REQ-open-to-unlock-021·PRD 5절대로 브라우저를 가르지 않는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004·009 가 통과한다. 세션 O 렌더의 `toc_item` 목록이 `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목과 같고 `pre_open` 직렬화에 본문 문장 0건이다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-007·010 이 통과한다. luck-deep 성공 결과가 `{ status: 'opened', sections, paidItems: null }` 이고, 세션 P·O 의 동시 route handler 요청 둘이 모두 200·`opened` 이며 열람 시각이 하나다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 다섯 오류 코드 결과에 `sections`·`paidItems` 칸이 없고 직렬화에 본문 문장과 궁합 유료 항목 금지 목록이 0건이다.
- [ ] V4 [integration]: 같은 명령에서 TC-open-to-unlock-045 가 통과한다. 세션 O 의 열어보기가 200·`opened` 이고 match-deep 은 `paidItems` 가 픽스처와 같으며, `getReportAccess().canView(..., requestO)` 가 true, 이어 부른 환불이 `rejected`·`opened` 이고 `cancel` 0회다.
- [ ] V5 [static]: `rg -n "loadMatchPaidItems|loadReportSections" apps/web --glob '!**/*.test.*' --glob '!**/__tests__/**'` 의 호출 위치가 `report-content.ts`(정의)·`report-view.ts`·`open-report.ts` 뿐이고, `rg -n "match-paid-items-source|report-content-source" apps/web --glob '!**/*.test.*' --glob '!**/__tests__/**'` 의 import 가 `report-content.ts` 뿐이다(ADR-0001 리스크 표 첫째·둘째 행). 두 출력을 PR 본문에 싣는다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `loadMatchPaidItems` 는 `opened` 일 때만 부른다. `pre_open` 뷰와 오류 응답 객체에 궁합 유료 항목이 실리지 않게 하는 것이 REQ-open-to-unlock-023 의 서버 쪽 전부다. 페이지가 기존 궁합 계산을 `unchanged` 밖에서 부르지 않게 하는 일은 TASK-4 다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-2-92b7b8e44fed`). PRD 의 REQ-open-to-unlock-021·023 과 ADR-0001 새 판으로 다시 열었다. 선행에서 TASK-7 을 뺐다. 첫 판의 까닭(약관 절만 담은 배포에 쓸 main 커밋)은 첫 판 TASK-7 머지 커밋과 TASK-2 머지 커밋 사이에 이미 생겼고, 이번 판 약관 배포는 TASK-8 체크리스트의 배포 가지로 낸다(INDEX 3절, TASK-7 V6). 첫 판 blocked 기록(2026-10-12 `scope_violation`)은 그 판 PR 에서 풀렸다.
