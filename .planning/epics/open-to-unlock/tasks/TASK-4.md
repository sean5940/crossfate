<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-4
deps: [TASK-0m, TASK-0b, TASK-2, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-001, REQ-open-to-unlock-006, REQ-open-to-unlock-009, REQ-open-to-unlock-021, REQ-open-to-unlock-022, REQ-open-to-unlock-023, NFR-open-to-unlock-02, NFR-open-to-unlock-04, UX-open-to-unlock-01, UX-open-to-unlock-02]
tested-by: [TC-open-to-unlock-001, TC-open-to-unlock-002, TC-open-to-unlock-011, TC-open-to-unlock-016, TC-open-to-unlock-040, TC-open-to-unlock-041, TC-open-to-unlock-046, TC-open-to-unlock-048]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-4-f7e5bd895f7b
---

# TASK-4: 궁합 페이지가 기존 궁합 유료 항목을 unchanged 갈래에서만 그리고 두 페이지가 고지·궁합 라벨을 넘기며 두 세션 보호 경로 렌더가 누출 0 을 보고한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-023(궁합 페이지 응답에 열기 전 점수·카드·조언 없음, 연 뒤 보임), 022(두 페이지의 고지), 021(결제 기록 없는 세션의 같은 표시), REQ-open-to-unlock-009·NFR-open-to-unlock-02·04(어느 응답 경로로도 본문 비노출, 두 세션). 이 에픽 열어보기 흐름의 통합 task 다. 첫 판 범위(두 페이지·opengraph·서버 액션의 `getReportView` 교체, 보호 경로 렌더)는 main 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결제한 브라우저든 결제 기록이 없는 브라우저든 열기 전 결과·궁합 페이지에서 같은 목차·안내 문구·누구나 열기 고지·버튼을 보고, match-deep 은 궁합 점수·카드·조언 없이 기존 궁합 영역만 본다. 연 뒤에는 기존 궁합 영역 아래·리포트 자리 바로 앞에 궁합 유료 항목이 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/[locale]/match/[id]/page.tsx`: 기존 궁합 유료 항목(점수·강점과 부딪힘 카드·조언) 렌더를 `unchanged` 갈래에만 남기고, 아니면 그 자리를 빼고 `<ReportArea view messages={getOpenStepMessages(locale)} paidItemsLabels={getMatchPaidItemsLabels(locale)} />` 를 둔다. 열기 전 응답에 그 항목의 자리표시·잠금 표시를 두지 않는다(UX-open-to-unlock-02 default).
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 고지가 든 새 `messages` 를 넘긴다(첫 판 연결 그대로).
  - `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`: `pre_open` 에서 점수·카드·조언을 그리지 않음을 지킨다(지금은 연 뒤에만 `profile.score`, 아니면 `"??"`, `context/TASK-0a.md` 4.1).
  - 결제 기록 없는 세션: 두 페이지·opengraph 가 소유 쿠키로 리포트 자리 표시를 가르지 않음을 지킨다(`isOwner` 는 지우기 버튼·결제자 이름만).
- 명시적 제외 (non-goals): 결제하지 않은 궁합 페이지의 궁합 유료 항목 표시(PRD 5절, `unchanged` 그대로), 결제 확인 전·환불됨 표시, 접근 규칙 변경, 기존 궁합 영역 가운데 궁합 유료 항목 밖의 부분, 결제·계약 내용 화면(TASK-9).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과·궁합 페이지의 기존 테스트, 서버 액션·결제 복귀 경로의 기존 테스트(반환값 꼴·리다이렉트 목적지), 무료 기간 기록(`settled = 0`)의 표시, 공유 이미지의 비유료 부분, 첫 판 TC-open-to-unlock-041 의 `본문 노출 건수: 0 / 렌더 6`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브, INDEX N절), TASK-2(`getReportView` 의 `paidItems`), TASK-3(`ReportArea`·`MatchPaidItemsView`·`getMatchPaidItemsLabels`·고지)
- 외부 자원·결정: 운영 배포는 사람이 ADR-0003 2절 배포 순서 5 로 한다(TASK-8 체크리스트).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-001·002 가 통과한다. 세션 P·O 두 HTML 모두 화면 01·02 의 `anyone_opens_notice` 를 포함한 열기 전 Key 가 있고 본문 문장 0건이며 두 세션의 `report_area` HTML 이 같다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-011·046 이 통과한다. 연 구매의 네 HTML 에 본문이 있고 고지·버튼이 없으며, 열기 전 네 문서의 `anyone_opens_notice.nextElementSibling` 이 `open_button` 이고 `PAYER_ONLY_PATTERNS` 가 맞지 않는다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-048 이 통과한다. 열기 전 궁합 페이지 두 HTML 과 궁합 opengraph 요청에 `match_*` Key·궁합 유료 항목 금지 목록·기존 라벨 문자열이 0건이고 `loadMatchPaidItems` 0회이며, 연 뒤 `match_paid_items` 가 `report_area` 바로 앞 형제다.
- [ ] V4 [integration]: 같은 명령에서 TC-open-to-unlock-016·040·041 이 통과하고, TC-open-to-unlock-040 출력에 `새는 경로 수: 0 / 전체 <m>` 이 있으며 m 이 `OPEN_STEP_GUARDED_ROUTES.length × 2 × 2` 와 같고, TC-open-to-unlock-041 출력에 `본문 노출 건수: 0 / 렌더 6` 이 있다.
- [ ] V5 [static]: `rg -n "findUnlockedPurchase|isUnlocked\(|isOwner" apps/web/app` 출력의 각 줄이 `unchanged` 갈래의 기존 렌더나 결제창 준비, 지우기 버튼·결제자 이름에만 쓰이고 열기 전 구매의 본문·궁합 유료 항목을 만들지 않으며 리포트 자리 표시를 세션으로 가르지 않는다는 설명이 PR 본문에 줄마다 있다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 페이지·서버 액션·결제 복귀 테스트가 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 에 그 테스트의 기대값 변경이 없다).

## N. Notes

- 하나라도 본문이나 궁합 유료 항목 직접 렌더가 `unchanged` 밖에 남으면 누출이다(ADR-0001 3절). V3·V4 의 렌더 테스트와 V5 의 검색 두 겹으로 본다.
- 궁합 유료 항목의 기존 자리가 리포트 자리 바로 위가 아니면 연 뒤 배치가 지금과 달라진다(ADR-0001 3절 Negative 마지막 줄). PR 본문에 전후 배치를 적는다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-4-19542e6979a6`, PR #66). PRD 의 REQ-open-to-unlock-021·022·023 과 테스트 계획의 두 세션 관측으로 다시 열었다.
