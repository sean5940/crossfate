<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-001, REQ-fortune-calendar-002, REQ-fortune-calendar-016]
tested-by: [TC-fortune-calendar-002]
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-1-9f288caff466
---

# TASK-1: KST 주·해 판정과 일진·십신·개인 주 수 계산, 기준 시각과 사람 입력 포트를 순수 함수로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-001(이번 주는 KST 월요일 0시에 바뀐다), 002(이번 주 근거는 그 주 7일 일진과 두 사람 개인 주 수), 016(올해는 KST 1월 1일 0시에 바뀐다). ADR-0005 2절 기간 키·기준 시각·사람 입력·그 주의 날 기운·개인 주 수.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버 코드가 기준 시각 하나로 그 주·그 해를 실행 환경 시간대와 상관없이 같게 정하고, 두 사람 입력과 주로 그 주의 근거 값(일진 일곱·관계·주된 관계·좋은 날·개인 주 수)을 얻는다. 페이지·route handler 는 `getNow()` 한 곳에서 기준 시각을 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/fortune-calendar/kst-period.ts`: 고정 +09:00 산술로 `kstWeekKey`·`kstYear`·`kstDateKey`·`weekStartsAt`·`weekEndsAt`·`weekDays`·`nextWeekKey`·`previousWeekKey`·`weekOrdinal`·`nextChangeMonday`·`nextNewYear`·`isWeekKey`·`isYearKey` 와 한국어 날짜 틀 다섯.
  - `apps/web/server/fortune-calendar/calendar-math.ts`: `dayPillar`·`yearPillar`·`stemElement`·`tenGodGroup`·`tenGod`·`groupIndex`·`reduceDigits`·`personalYearNumber`·`personalWeekNumber`·`personalMonthNumber`.
  - `apps/web/server/fortune-calendar/weekly-basis.ts`: `computeWeeklyBasis`(주된 관계 동점 순서, 좋은 날 점수 resource 2·peer 1·output 1·wealth 0·officer -1, 같으면 이른 날).
  - `apps/web/server/fortune-calendar/now-source.ts`: `getNow()` = ADR-0001 `systemClock.now()`.
  - `apps/web/server/fortune-calendar/person-source.ts`: `getPersonSource()` 를 기존 결과·궁합 계산(TASK-0a 대응표의 일간·생년월일·개인 소축 출처)에 붙인다. 결과가 없거나 지워졌으면 null.
- 명시적 제외 (non-goals): 문장 사전과 콘텐츠 함수(TASK-2), 페이지 연결(TASK-6·8), 기존 사주 계산의 변경(일간·자시 처리는 기존 그대로, ADR-0005 2절 사람 입력).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기준 시각을 2026-09-06 으로 고정한 기존 결과·궁합 테스트(이 task 는 기존 렌더 경로를 바꾸지 않는다), 기존 사주 모듈의 출력.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: TASK-0a 대응표의 일진 대조(열네 날)가 다르면 ADR-0005 를 기존 모듈 기준으로 고친 판을 기다린다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-002 가 통과한다. `PAIR_X` 의 2026-10-12 주·2026-10-19 주 근거 값, 해 경계 주(2026-12-28·2027-01-04)의 개인 주 수, `dayPillar('2000-01-01')` 54, `yearPillar(2026~2028)` 42·43·44 가 테스트 계획 1절 표와 같다.
- [ ] V2 [static]: 새 비인수 단위 테스트 `apps/web/server/fortune-calendar/kst-period.test.ts` 가 `kstWeekKey` 를 `2026-10-18T14:59:59Z`·`2026-10-18T15:00:00Z` 에 `2026-10-12`·`2026-10-19`, `kstYear` 를 `2026-12-31T14:59:59Z`·`2026-12-31T15:00:00Z` 에 2026·2027, `weekStartsAt('2026-10-19')` 를 `2026-10-18T15:00:00Z`, `weekOrdinal('1970-01-05')` 를 0, `isWeekKey('2026-10-13')` 를 거짓으로 단언하고 통과한다. 같은 테스트를 `TZ=UTC` 와 `TZ=Asia/Seoul` 로 각각 돌린 두 요약 줄이 PR 본문에 있다(테스트 파일은 `TZ` 를 정하지 않는다).
- [ ] V3 [static]: `rg -n "getHours|getDate\(|getDay\(|getFullYear|getMonth|toLocale|Intl\.|Asia/Seoul" apps/web/server/fortune-calendar/{kst-period,calendar-math,weekly-basis}.ts` 출력이 0줄이고, `rg -n "Date\.now|new Date\(\)" apps/web/server/fortune-calendar --glob '!**/*.test.*'` 의 위치가 `now-source.ts` 하나뿐이다.
- [ ] V4 [static]: 새 비인수 단위 테스트가 `dayPillar` 를 기존 사주 모듈의 일주 함수와 2026-10-12~2026-10-25 열네 날, 그리고 2000-01-01·2026-12-31·2027-01-01 에서 견주어 모두 같음을 확인하고 통과한다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-fortune-calendar-001·020 도 이 task 의 함수를 단언하지만 페이지 렌더와 `getResultYearView` 까지 봐야 끝나므로 TASK-6·TASK-4 의 V 로 둔다.
- 마스터 수(11·22)를 두지 않는다(ADR-0005 2절 개인 주 수).
