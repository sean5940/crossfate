<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: todo
epic-key: fortune-calendar
task-id: TASK-9
deps: [TASK-0m, TASK-1, TASK-6, TASK-8]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-036, REQ-fortune-calendar-037, REQ-fortune-calendar-038, NFR-fortune-calendar-04, NFR-fortune-calendar-05]
tested-by: [TC-fortune-calendar-045, TC-fortune-calendar-046, TC-fortune-calendar-047, TC-fortune-calendar-054]
decided-by: [ADR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-9: 궁합·결과 페이지가 주간 첫 열람을 주소·주마다 한 행으로 남기고 운영 스크립트가 주간·해 단위 재열람 비율과 빠진 월요일을 낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-036(주소마다 그 주 첫 열람을 생년월일 없이 남김), 037(주소 종류별 주간 재열람 비율), 038(2026년 결과의 2027년 첫 4주 재열람 비율), NFR-fortune-calendar-04(빠진 월요일 0건을 잴 도구), 05(열람 기록에 생년월일 0건). ADR-0008 2절 열람 기록·재열람 집계·매주 월요일.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 궁합·결과 페이지를 사람이 열면 `(kind, target_id, week_start)` 한 행이 생기고 같은 주에는 더 생기지 않으며, 링크 미리보기 봇·prefetch 는 남지 않고 쓰기가 실패해도 페이지는 보인다. 운영자는 터미널에서 주간·해 단위 집계를 돌려 기록하고 빠진 월요일을 센다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/metrics/weekly-views.ts`: `WeeklyViewStore`(D1·메모리, 파일 구현은 `store()` 가 고른 구현 위), `LINK_PREVIEW_BOT_PATTERNS`·`isLinkPreviewBot`·`isPrefetchRequest`·`recordWeeklyView`(throw 하지 않음).
  - `apps/web/server/metrics/revisit.ts`·`revisit-store.ts`·`result-created-source.ts`: 순수 계산 `computeWeeklyRevisit`·`computeYearlyRevisit`·`toReportRows`·`missingRevisitMondays`·출력 틀, `revisit_reports` 저장, 기존 결과 표의 만든 시각.
  - `apps/web/scripts/ops/{weekly-revisit,yearly-revisit,revisit-mondays}.ts`: 인자·출력·종료 코드(0·1, `revisit-mondays` 는 빠진 날 있으면 2). 시각 인자는 ADR-0001 `parseIsoWithOffset`, 출력은 `formatKst`.
  - 궁합·결과 페이지 서버 렌더가 로캘과 상관없이 `week` 단계가 열렸을 때 `recordWeeklyView({ kind, targetId: id, now, headers: await headers() })` 를 한 번 부른다. 그룹 페이지 기록은 TASK-15 다.
- 명시적 제외 (non-goals): 크론 자동 실행(ADR-0008 4절 E), 성공 기준값(PRD 5절), opengraph·route handler·들어오기 주소의 기록(남기지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 궁합·결과 페이지 렌더 결과(기록 호출은 HTML 을 바꾸지 않는다, TC-fortune-calendar-025·050 골든), 기존 운영 스크립트(`scripts/ops/*`)의 인자·종료 코드.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`kstWeekKey`·`previousWeekKey`·`kstYear`), TASK-6·TASK-8(같은 두 페이지 파일을 고친다)
- 외부 자원·결정: TASK-0a 대응표의 결과 표 만든 시각 칸 이름과 꼴. 칸이 없으면 ADR-0008 3절 리스크대로 바로 PO 에게 알리고 이 task 를 blocked 로 둔다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-045 가 통과한다. 봇 User-Agent 셋과 prefetch 헤더 둘의 렌더 뒤 행 0개, 쓰기 실패 렌더도 HTML 이 정상이고 `failed`, 이어 `recorded`·`already` 다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-046·047·054 가 통과한다. 주간 `match` 10·4·40, `result` 5·1·20, `group` 2·2·100, 해 단위 10·3·30, 빠진 월요일 `['2026-11-09', '2026-11-16', '2026-11-30']` 과 종료 코드 2, 월요일이 아닌 주의 종료 코드 1 이다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 `sqliteD1()` 위 `createD1WeeklyViewStore` 로 같은 `(kind, targetId, week)` 를 세 번 기록하면 `inserted` 가 참·거짓·거짓이고 행이 하나이며, `pragma table_info(weekly_views)` 칸이 `WEEKLY_VIEW_COLUMNS` 넷과 같음을 확인하고 통과한다.
- [ ] V4 [static]: `rg -n "recordWeeklyView" apps/web --glob '!**/*.test.*'` 의 호출 위치가 궁합·결과 페이지(이 task)와 `weekly-views.ts`(정의)뿐이다. opengraph 이미지와 route handler 에 호출이 없다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-fortune-calendar-044·084 는 그룹 주소의 기록까지 보므로 그룹 페이지를 조립하는 TASK-15 의 V 다.
- 지워진 결과는 해 단위 분모에 들지 않는다(ADR-0008 N절). 출력 머리말에 그 읽기를 적는다.
