<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-4
deps: [TASK-0m, TASK-2, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-001, REQ-open-to-unlock-006, REQ-open-to-unlock-009, NFR-open-to-unlock-02, NFR-open-to-unlock-04, UX-open-to-unlock-01, UX-open-to-unlock-02]
tested-by: [TC-open-to-unlock-001, TC-open-to-unlock-002, TC-open-to-unlock-011, TC-open-to-unlock-016, TC-open-to-unlock-040, TC-open-to-unlock-041]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-4: 결과·궁합 페이지와 opengraph 이미지·서버 액션이 getReportView 로만 본문을 다루고 보호 경로 렌더 테스트가 누출 0 을 보고한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-001·006(페이지의 열기 전·연 뒤 표시), REQ-open-to-unlock-009·NFR-open-to-unlock-02·04(어느 응답 경로로도 본문 비노출). ADR-0001 2절의 기존 본문 호출 교체. 이 에픽 열어보기 흐름의 통합 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep·match-deep 결제 확인 구매자가 결과·궁합 페이지에서 열기 전 표시를 보고 열어본 뒤 다시 방문하면 바로 본문을 본다. 열람 시각이 없는 동안 페이지·opengraph 이미지·서버 액션·결제 복귀 경로 어디에도 본문이 나가지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/[locale]/result/[id]/page.tsx`·`match/[id]/page.tsx`: 리포트 자리를 `getReportView` 로 판정해 `unchanged` 면 기존 렌더, 아니면 `<ReportArea view messages={getOpenStepMessages(locale)} />`. 기존 `findUnlockedPurchase` 로 본문을 여는 길은 `unchanged` 갈래 밖에서 본문을 만들지 않게 한다.
  - `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`·`match/[id]/opengraph-image.tsx`: 섹션 본문은 `getReportView` 가 `opened` 일 때만 쓴다(`isUnlocked` 로 본문을 쓰던 길 교체).
  - `apps/web/app/actions.ts` 의 `unlockReport`·`confirmPayment` 와 TASK-0a 가 `OPEN_STEP_GUARDED_ROUTES` 에 더한 다른 서버 액션·route: 본문을 싣지 않음을 지키고 본문이 필요한 곳은 `getReportView` 를 거친다. 시그니처·반환 꼴·리다이렉트 목적지는 바꾸지 않는다.
  - 결제 복귀 경로 `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`: 리다이렉트만 하고 본문을 읽지 않음을 지킨다.
- 명시적 제외 (non-goals): 결제 확인 전·환불됨 표시(PRD 5절, 기존 렌더 그대로), 접근 규칙 변경, 페이지 첫 로딩 `loading.tsx`, 페이지 위쪽 기존 결과·궁합 영역.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과·궁합 페이지의 기존 테스트, 서버 액션·결제 복귀 경로의 기존 테스트(반환값 꼴·리다이렉트 목적지, 테스트 계획 5절), 무료 기간 기록(`settled = 0`)의 표시(TASK-0a 대응표대로 `unchanged`), 공유 이미지의 비유료 부분.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`getReportView`), TASK-3(`ReportArea`·`getOpenStepMessages`)
- 외부 자원·결정: 운영 배포는 사람이 ADR-0003 2절 배포 순서 5 로 한다(TASK-8 체크리스트). 이 task 가 머지된 main 을 배포 순서 4(채우기) 앞에 운영에 내면 배포 전 구매자가 열기 전 표시를 본다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-001·002 가 통과한다. 열기 전 구매의 결과·궁합 페이지 HTML 에 화면 01·02 의 `report_area`·`report_title`·`toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_button` Key 가 있고 `section_title`·`section_body` 가 없으며 본문 문장 0건, `loadReportSections` 0회다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-011 이 통과한다. 열람 시각 있는 구매의 두 페이지 HTML 에 섹션 수만큼 `section_title`·`section_body` 와 픽스처 본문 문장이 모두 있고 `toc`·`pre_open_notice`·`open_button` 과 안내 문구가 없다.
- [ ] V3 [integration]: 같은 명령에서 TC-open-to-unlock-016·040 이 통과하고 TC-open-to-unlock-040 출력에 `새는 경로 수: 0 / 전체 <m>` 이 있으며 m 이 `OPEN_STEP_GUARDED_ROUTES.length × 2` 와 같다. 결제 복귀 응답은 303 또는 404 이고 본문이 비어 있다.
- [ ] V4 [integration]: 같은 명령에서 TC-open-to-unlock-041 이 통과하고 출력에 `본문 노출 건수: 0 / 렌더 6` 이 있으며 연 상태 대조군에서 본문 문장이 모두 보인다.
- [ ] V5 [static]: `rg -n "findUnlockedPurchase|isUnlocked\(" apps/web/app` 출력의 각 줄이 `unchanged` 갈래(결제 확인 전·환불됨·구매 없음·무료 기간)의 기존 렌더나 결제창 준비에만 쓰이고 열람 시각 없는 결제 확인 구매의 본문을 만들지 않는다는 설명이 PR 본문에 줄마다 있다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 페이지·서버 액션·결제 복귀 테스트가 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 에 그 테스트의 기대값 변경이 없다).

## N. Notes

- 하나라도 본문 직접 호출이 남으면 누출이다(ADR-0001 3절 Negative). V3·V4 의 렌더 테스트와 V5 의 검색 두 겹으로 본다.
- 페이지에 다른 async 서버 컴포넌트가 있어 TC 가 스트리밍 렌더를 쓰는 경우에도 관측은 같다(테스트 계획 N절 5).
- 배포 전에 결제가 확인된 구매가 첫 방문부터 연 뒤 표시로 보이는 것(UX-open-to-unlock-01·02 1절)은 이 task 의 코드가 아니라 채우기(TASK-6)가 열람 시각을 먼저 채운 뒤 배포하는 순서(TASK-8)가 맡는다. 이 task 는 열람 시각이 있으면 `opened` 로 보이는 것(TC-open-to-unlock-011)만 지킨다.
- 2026-10-12 재계획: 접근 규칙 상류 확인이 닫혀 외부 결정을 배포 순서로 바꿨다. TASK-2 가 TASK-7 뒤로 가서 이 task 도 약관 절 뒤에 머지된다.
