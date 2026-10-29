<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-4
deps: [TASK-0m, TASK-1, TASK-2, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-008, REQ-fortune-calendar-009, REQ-fortune-calendar-014, REQ-fortune-calendar-019, REQ-fortune-calendar-021]
tested-by: [TC-fortune-calendar-015, TC-fortune-calendar-020]
decided-by: [ADR-0006]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-4-bd43234ef399
---

# TASK-4: 이번 주·올해 상세 자리를 기간까지 맞는 구매로 판정하고 열어보기가 열람 시각과 스냅숏을 남긴 뒤에만 본문을 돌려준다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-008·019(산 기간의 판을 지난 뒤에도 같은 문자열로 다시 봄, 환불되면 안 보임), 009(구매는 산 기간의 상세만 연다), 014·021(open-to-unlock 의 열기 전 상태·열어보기를 같은 규칙으로). ADR-0006 2절 상세 자리 판정·열람 스냅숏·열어보기·지난 기간 목록, `getMatchWeekView`·`getResultYearView`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 상품·대상·기간이 모두 같은 구매만으로 `not_bought`·`pre_open`·`opened` 를 판정하고, 본문은 `opened` 와 열어보기 성공 응답에만 담는다. 연 판은 스냅숏으로 고정돼 사전이 바뀌어도 같은 문자열이다. 페이지는 뷰 함수 하나로 이번 주(올해) 영역에 필요한 값을 받는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/fortune-calendar/deep-content.ts`: `loadPeriodDeepBody`(본문을 만드는 유일한 길)·`deepOutline`. `loadGroupDeepBody` 는 TASK-12 다.
  - `apps/web/server/fortune-calendar/period-deep-view.ts`: `getPeriodDeepView`(스냅숏 우선, 없으면 만들어 넣기)·`listBoughtPastPeriods`.
  - `apps/web/server/fortune-calendar/match-week-view.ts`·`result-year-view.ts`: 이번 주·올해 영역 값, 고른 지난 기간(`?week`·`?year` 가 꼴에 맞고 목록에 있을 때만), 결제 확인 표지가 `pre_open`·`opened` 자리를 가리킬 때만 `paid`(표지 해석 `parsePaidMarker` 는 TASK-7 이 채우고 이 task 는 스텁 반환 null 로 연결해 둔다).
  - `apps/web/server/fortune-calendar/open-period-deep.ts`·`apps/web/app/api/fortune-calendar/open/route.ts`: week·year 갈래(`findPeriodPurchase` → ADR-0001 `markOpened` → `putDeepSnapshot` → 본문), `httpStatusOfPeriodOpen`(200·400·403·404·409·500, 오류 응답에 본문 없음). group-deep 갈래는 TASK-13 이다.
- 명시적 제외 (non-goals): 화면 컴포넌트(TASK-5), 페이지 조립(TASK-6·8), 그룹 상세 판정(TASK-12·16), ADR-0001 `/api/open-step/open`·`getReportView`(바꾸지 않는다, ADR-0006 4절 B).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 의 열어보기·리포트 판정 테스트, ADR-0001 `markOpened` 조건부 갱신의 의미.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(기간 함수), TASK-2(`weeklyDeepSections`·`yearDeepSections`·`weeklyLine`·`yearFortune`·`yearMatchLine`), TASK-3(구매 저장소·`periodKeyOf`)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-015·020 이 통과한다. 세 기준 시각 × 두 번의 `getMatchWeekView` 와 `weeklyDeepSections` 결과가 같고, 2026-12-31T14:59:59Z·15:00:00Z 의 `getResultYearView().year` 가 2026·2027 이다.
- [ ] V2 [static]: 새 비인수 단위 테스트가 메모리 저장소로 `getPeriodDeepView` 세 갈래(구매 없음·결제 확인 전·환불됨(열람 시각 있음 포함) → `not_bought`, 열기 전·환불 처리 중 → `pre_open`, 연 구매 → `opened`)를 확인하고, `not_bought`·`pre_open` 결과를 `JSON.stringify` 한 문자열에 본문 조각이 0건이다. 스냅숏이 있으면 사전 대신 스냅숏을 돌려주고(사전을 바꾼 대역으로 확인) 없으면 넣은 뒤 돌려준다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 `openPeriodDeep` 의 성공·`already_opened`·잘못된 입력·구매 없음·열 수 없음(환불 처리 중)·저장 실패를 200·200·400·404·409·500 으로, 오류 응답에 `body` 칸이 없음을 확인하고 통과한다. 두 번째 열어보기가 열람 시각을 바꾸지 않는다.
- [ ] V4 [static]: `rg -n "loadPeriodDeepBody" apps/web --glob '!**/*.test.*'` 의 호출 위치가 `deep-content.ts`(정의)·`period-deep-view.ts`·`open-period-deep.ts` 뿐이고, `rg -n "weeklyDeepSections|yearDeepSections" apps/web --glob '!**/*.test.*'` 의 import 가 `deep-content.ts` 하나뿐이다(ADR-0006 3절 리스크 첫 행). 두 출력을 PR 본문에 싣는다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 이관 0006 의 유일 색인 `purchases_period_uq` 아래에서 같은 상품·대상·기간(·멤버)에 환불 안 된 행은 많아야 하나라 `findPeriodPurchase` 의 고르기 규칙은 그 행을 고르는 것과 같다(ADR-0006 2절, Q-fortune-calendar-55 답). 같은 주를 거의 같이 시작한 두 결제가 한 행·한 자리로 보이는 것은 TC-fortune-calendar-017 이 결제 확인 서버 액션까지 보므로 TASK-7 의 V 다.
- 열어보기 route handler 는 단계 표지를 보지 않는다(ADR-0008 2절, 이미 산 구매는 단계와 상관없이 연다).
