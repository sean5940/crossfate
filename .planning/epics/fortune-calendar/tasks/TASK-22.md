<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: todo
epic-key: fortune-calendar
task-id: TASK-22
deps: [TASK-0m, TASK-1, TASK-11, TASK-15, TASK-21]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-026, REQ-fortune-calendar-045]
tested-by: [TC-fortune-calendar-088]
decided-by: [ADR-0005, ADR-0007]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related:
  - .planning/epics/fortune-calendar/tasks/TASK-11.md
  - .planning/epics/fortune-calendar/tasks/TASK-21.md
supersedes: null
superseded-by: null
---

# TASK-22: `PersonSource.subAxes` 몸체를 기존 결과 계산의 개인 소축 원값에 붙여 운영 경로에서 그룹 점수가 나오게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-026(개인 소축을 다시 묶은 일하는 방식 축), 045(동료마다 종합 점수). ADR-0007 2절 「소축 값 옮기기」·3절 리스크(`PersonSource.subAxes` 어댑터 몸체가 비었거나 시험 대체로만 채워짐)·N절(어댑터 task), ADR-0005 6절 `SubAxisValues`·`PersonSource.subAxes` 주석. `[S3]` 표지 질문 Q-fortune-calendar-59 답이 "`PersonSource.subAxes` 를 채우는 task 를 더한다" 를 골랐다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영에서 그룹 멤버가 그룹 페이지를 열면 동료 카드마다 종합 점수가 보인다. 지금 `getPersonSource().subAxes` 는 늘 null 을 돌려주어 시험(모듈 대체)만 green 이고 운영에서는 점수가 나오지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/fortune-calendar/person-source.ts`: `getPersonSource().subAxes(resultId)` 몸체를 채운다. 저장된 결과(`getReading`)를 읽어 기존 결과 계산이 내는 개인 소축 값(`context/TASK-0a.md` 5절 행 27, 지금 머리 주석의 `AxisVerdict.average`)을 소축 id 마다 원값(-2~+2) 그대로 낸다. 결과가 없거나 지워졌으면 null 이다. 옮기기(0~100)는 하지 않는다(`work-axes.ts` 의 `subAxisPercent` 한 곳, ADR-0007 N절). 기존 결과 계산에 기준 시각이 들면 `toPerson` 과 같이 고정 기준 시각(`COMPUTE_ALL_REFERENCE_NOW_ISO`)을 넘겨 현재 시각을 읽지 않는다. 머리 주석의 "아직 채우지 않고 null" 문장과 `SubAxisValues` 주석(지금 "0~100")을 ADR-0005 6절대로 원값으로 고친다.
  - 새 비인수 단위 테스트 `apps/web/server/fortune-calendar/person-source.subaxes.test.ts`(이름은 추정): 모듈 대체 없이 ADR-0007 3절 리스크의 어댑터 시험을 둔다.
- 명시적 제외 (non-goals): `work-axes.ts` 의 옮기기·축 계산(TASK-11), 인수 테스트와 그 지원 모듈(TASK-21), `person`·`pair` 의 동작, 기존 결과 계산 패키지(`packages/**`)의 계산식.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `person`·`pair` 의 일간·생년월일 값과 그것을 쓰는 이번 주·올해 TC, `person-source` 를 `vi.mock` 하는 기존 시험(`deep-content.test.ts`·`match-week-view.test.ts`·`result-year-view.test.ts` 와 인수 테스트), 짝 픽스처의 `subAxes` null 단언(`support-dates-pairs.test.ts`, 모듈 대체 값이라 영향이 없다), 기존 결과·궁합 페이지 렌더(이 함수는 그룹 화면만 부른다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`person-source.ts`), TASK-11(`WORK_AXES`·`subAxisPercent`·축 점수, 단위 테스트가 범위 상수를 읽는다), TASK-15(그룹 페이지 카드. TC-fortune-calendar-088 이 그 렌더를 본다), TASK-21(TC-fortune-calendar-088 인수 테스트와 행 27 의 함수 기록)
- 외부 자원·결정: Q-fortune-calendar-59 답. 행 27 의 함수가 TASK-21 PR 본문에 적힌 것과 다르면 이 task 를 blocked 로 두고 두 PR 을 맞춘다. 기존 결과 계산이 소축 값을 결과 하나에 대해 낼 수 없으면(예: 결과 저장에 입력만 있고 소축 계산 함수가 공개되지 않음) blocked 로 두고 상류로 돌린다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-088 이 통과한다. 모듈 대체 없는 `subAxes` 가 세 결과 모두 null 이 아니고 `WORK_AXES` 의 묶인 id 를 모두 키로 가지며 값이 유한하고 −2~2 이고 기존 결과 계산의 원값과 같다, 점수 호출이 오류 없이 0~100 정수, 두 기준 시각 렌더의 카드 종합 점수가 `overallWorkScore` 와 같고 두 시각에서 같다, 없는 결과·지운 결과는 null.
- [ ] V2 [static]: 새 비인수 단위 테스트가 `vi.mock` 없이 기존 결과 계산으로 만든 결과(그룹 픽스처 A·B·C 생년월일, 2월 29일생 하나)마다 `subAxes` 가 `WORK_AXES.flatMap(a => a.subAxes)` 의 id 를 모두 담고 값이 `SUB_AXIS_RAW_MIN` 이상 `SUB_AXIS_RAW_MAX` 이하의 유한한 수이며 `subAxisPercent` 가 던지지 않는다는 것, 같은 결과를 두 번 부르면 같은 값이라는 것, 없는 결과 id 는 null 이라는 것을 확인하고 통과한다(ADR-0007 3절 리스크 두 줄).
- [ ] V3 [static]: `rg -n "subAxes: async \(_resultId\) => null|0~100" apps/web/server/fortune-calendar/person-source.ts` 출력이 0줄이다. `rg -n "Date\.now|new Date\(\)" apps/web/server/fortune-calendar/person-source.ts` 출력이 0줄이다(현재 시각을 읽지 않는다). 머리 주석에 소축 값의 출처 함수·모듈과 원값 범위가 적혀 있다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- ADR-0007 3절은 이 어댑터 task 의 시험을 "모듈 대체 없이 기존 결과 계산으로 만든 결과 하나의 `subAxes` 가 `WORK_AXES` 의 묶인 id 를 모두 -2~+2 값으로 내는지" 로 정했다. V2 가 그 시험이고, 같은 것을 인수 시험에서 AC-fortune-calendar-026·050 아래로 보는 것이 TC-fortune-calendar-088(V1)이다.
- TC-fortune-calendar-088 은 그룹 페이지 렌더까지 보아 TASK-15 뒤에야 green 이 된다. 그래서 이 task 를 TASK-15 뒤에 두고 TC 는 이 task 의 `tested-by` 에만 둔다(TC 는 green 이 되는 마지막 task 의 V 라는 규칙). 몸체 자체는 TASK-11 직후에도 쓸 수 있지만, 이 task 를 앞에 두면 V1 이 선행 없이 green 이 될 수 없다.
- 운영 공개 순서: 그룹 단계는 단계 표지로 연다(ADR-0008). 이 task 가 머지되기 전에 그룹 단계를 운영에 열면 카드 점수가 나오지 않는다. 그룹 단계 운영 배포는 이 task 머지 뒤다(TASK-10 의 배포 체크리스트 그룹 단계 항목 앞에 확인한다).
