<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: done
epic-key: age-limit-off
task-id: TASK-3
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/tasks/TASK-3.md
  - .planning/epics/age-limit-off/context/TASK-3.md
related:
  - .planning/epics/age-limit-off/impl/TASK-1.md
  - .planning/epics/age-limit-off/impl/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-3 미래 생년월일 판정을 `checkBirthAge` 로 옮기고 판정 집계에서 child 로 세지 않기

## 판정 요약

- 화면·문구는 바뀌지 않는다. 미래 생년월일 거절이 거절 지점 두 곳의 `isFutureBirthDate` 호출에서 `checkBirthAge` 의 `future_date` 갈래로 옮겨 갔다(ADR-0036 2.1·2.3).
- 기준 나이가 숫자면 미래 날짜는 지금처럼 `under_age` 다. `future_date` 는 기준 나이가 `null` 일 때만 나온다. `readForm` 의 옛 순서(나이 판정 먼저, 미래 판정 다음)와 같은 결과다.
- 판정 집계는 `0 <= ageOnKst(birthDate, createdAt) < 14` 만 child 로 센다. 미래 생년월일 행은 `personalResults` 에 남는다(ADR-0036 2.8).
- `JUDGMENT_TALLY_READ_COLUMNS` 의 결과 표 키를 `results` 에서 `readings` 로 바꾸고 6절 타입을 `satisfies` 로 붙였다. 저장소에서 이 상수를 읽는 곳은 없다(`git grep` 결과 정의 한 줄뿐).
- 작은 변경 예외: 코드 파일 다섯(시험 둘 별도)이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다. 바꾼 파일이 셋을 넘지만 각 파일의 변경이 몇 줄이고 task 2절이 줄 단위로 적어 두어 그렇게 판단했다.
- 미결 사안 없음. task V·brief 와 다르게 간 결정 없음.

## 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/server/age-gate/check.ts` | `BirthAgeCheck` 에 `{ ok: false; reason: "future_date" }`. 기준 나이 `null` 이면 `isFutureBirthDate` 로 가른다 |
| `apps/web/lib/birth-submit.ts` | `readForm` 이 `checkBirthAge` 결과만으로 가른다(`future_date` → `badDate`, `under_age` → `underAge`). `isFutureBirthDate` import 삭제 |
| `apps/web/server/groups/result-creator.ts` | `parseJoinInput` 이 `checkBirthAge` 가 `ok` 가 아니면 `null`. `isFutureBirthDate` import 삭제 |
| `apps/web/server/metrics/judgment-tally.ts` | child 조건에 `age >= 0` |
| `apps/web/server/metrics/judgment-tally-source.ts` | 키 `readings`, `satisfies` 6절 타입 |
| `apps/web/server/age-gate/__tests__/age-gate.test.ts` | `future birth date rejected when gate off` 추가 |
| `apps/web/server/metrics/__tests__/judgment-tally.test.ts` | `judgment tally does not count future birth dates as child` 추가 |

## `AGE_GATE_CHECKPOINTS` 경로별 판정 줄

- `apps/web/lib/birth-submit.ts#submitReading`·`#submitMatch`: 둘 다 `readForm` 을 거친다. `readForm` 이 `checkBirthAge({ birthDate: parsed.input.date, locale, at: new Date() })` 를 부르고 `age.reason === "future_date"` 면 `{ ok: false, error: "badDate" }` 를 돌려준다.
- `apps/web/server/groups/result-creator.ts#parseJoinInput`: `if (!checkBirthAge({ birthDate: parsed.input.date, locale, at: new Date() }).ok) return null;` 한 줄이 `under_age`·`future_date` 를 함께 받는다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 future_date·집계 | `apps/web/server/age-gate/__tests__/age-gate.test.ts` (future birth date rejected when gate off), `apps/web/server/metrics/__tests__/judgment-tally.test.ts` (judgment tally does not count future birth dates as child) | 구현 전 두 건 red(`ok: true` 를 받음, child 2 대 1), 구현 뒤 두 파일 23/23 통과 |

- V1·V2·V3 시험: `corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off apps/web/lib apps/web/server/groups apps/web/server/age-gate apps/web/server/metrics` 119파일 1203건 통과, 실패·건너뜀 0. TC-age-limit-off-001·003·006 포함.
- V3 grep: `git grep -n "isFutureBirthDate" -- apps/web/lib apps/web/server/groups` 빈 출력. `git grep -n "readings:" -- apps/web/server/metrics/judgment-tally-source.ts` 한 줄(18행).
- V4: 금지 경로 `git diff --stat` 빈 출력. 두 시험 파일 diff 에 `-` 로 시작하는 줄 0(더하기만).
- V5: 게이트 래퍼 첫 회차에 `apps/web/server/type-pages/__tests__/type-profiles.test.ts` 가 `beforeAll` 10초 시간 초과로 red 였다. 그 파일은 이번에 바꾼 파일을 import 하지 않고 단독 실행은 green 이라 부하 간헐 실패로 판정했다. 다시 돌린 결과는 PR 본문 확인 기록에 적는다.
