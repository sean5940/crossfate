<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-tojeong-ddi
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-newyear-tojeong-ddi-001, REQ-newyear-tojeong-ddi-003]
tested-by: [TC-newyear-tojeong-ddi-001, TC-newyear-tojeong-ddi-002, TC-newyear-tojeong-ddi-003, TC-newyear-tojeong-ddi-005, TC-newyear-tojeong-ddi-006]
authors: []
decided-by: [ADR-0072]
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 음력 표·간지·토정비결 괘 셈과 띠·삼재 셈

## 1. 목적

`packages/engines` 의 새 순수 함수로 토정 입력에서 144괘 가운데 하나와 셈 근거를 내고, 띠 입력에서 입춘·설 두 기준의 띠와 삼재 단계를 낸다(ADR-0072 2절 1~6).

- 연결되는 brief 능력: REQ-newyear-tojeong-ddi-001, REQ-newyear-tojeong-ddi-003.
- 끝나면: 화면 에픽이 `computeTojeongGua`·`computeDdi` 를 불러 괘·셈 근거·대신 쓴 값과 두 기준 띠·삼재를 받는다. 어떤 입력에도 던지지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - `packages/engines/src/calendar/lunar.ts`: `LUNAR_YEAR_TABLE`(1940~2030, 음력 달 머리 양력 날짜·달 크기·윤달), null 을 돌려주는 `solarToLunar`·`lunarToSolar`·`lunarMonthDays`. 표의 출처는 기존 `packages/engines/src/lunar/` 계산이다(ADR-0072 2절 1 「있으면 그것을 출처로」). 새 표를 손으로 옮기지 않는다. 기존 계산으로 만든 생성 파일(`*.generated.ts`)을 커밋하는 꼴을 기본으로 하고, 만든 방법과 날짜를 파일 머리에 적는다.
  - `packages/engines/src/calendar/ganji.ts`: 해 간지 (해 − 4) mod 60, 월건 오호둔(갑·기년 병인월 시작), 일진 기준일 1900-01-31 갑진일(ADR-0072 2절 2). 기존 `saju/ganzhi` 에 같은 셈이 있으면 그것을 불러 쓴다.
  - `packages/engines/src/newyear/tojeong.ts`: `computeTojeongGua` 의 괘 셈·셈 근거·`substitutions`·입력 오류(ADR-0072 2절 4·5). 세 수 표는 TASK-0a 가 채운 값 그대로 쓴다.
  - `packages/engines/src/newyear/ddi.ts`: `computeDdi`·`samjaeStage`·`SAMJAE_TABLE`(ADR-0072 2절 6). 입춘 시각은 `jieEntry(year, 'ipchun')` 로 읽는다.
  - 비인수 단위 시험: `packages/engines/src/calendar/__tests__/lunar.test.ts`(「달 머리 날 수 합이 다음 해 설까지의 날 수와 같다」), `packages/engines/src/newyear/__tests__/no-clock.test.ts`(「newyear 와 calendar 모듈은 시계를 읽지 않는다」, `apps/web/test-support/clock-scan.ts` 의 `findClockReads`). ADR 6절의 `packages/engines/test/` 대신 저장소 관례 `src/**/__tests__/` 에 둔다(TASK-0a N절).
  - 구현 문서 `.planning/epics/newyear-tojeong-ddi/impl/TASK-1.md`.
- 명시적 제외: 신년 글(`packages/narrate`, TASK-2·3). 화면·이벤트(PRD 6절). 세 수 표의 값 바꾸기(TASK-0a 가 정했다. 틀린 값을 찾으면 N절 기본 갈래).
- 건드리면 회귀 나는 것: 기존 `packages/engines/src/lunar/` 의 시험과 그것을 쓰는 사주·음력 입력, `SOLAR_TERM_TABLE` 의 기존 칸 값과 `solar-term-table.test.ts`.

## 3. 의존성

- 선행 task: TASK-0m(스텁 심볼·세 수 표·인수 시험이 머지된 뒤).
- 외부 자원·결정: 없음. 실행 중 네트워크를 부르지 않는다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/newyear-tojeong-ddi/tojeong.test.ts test/acceptance/newyear-tojeong-ddi/ddi.test.ts` 에서 TC-newyear-tojeong-ddi-001·002·003·005·006 이 모두 green 이다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V3: 두 단위 시험(`calendar/__tests__/lunar.test.ts`·`newyear/__tests__/no-clock.test.ts`)이 green 이다. `lunar.test.ts` 는 `LUNAR_YEAR_TABLE` 이 1940~2030 의 91해를 모두 담는지도 본다.
- [ ] V4: `git diff epic/newyear-tojeong-ddi...HEAD -- packages/engines/src/solar-term-table.generated.ts` 가 비어 있다. 기존 `packages/engines/src/lunar/__tests__/` 시험은 고치지 않고 green 이다(V2 에 포함).
- [ ] V5: `impl/TASK-1.md` 「판정 요약」 에 두 가지를 적는다. 하나는 2028~2030 입춘 시각의 근거(`jieEntry` 의 `basis`)다. 다른 하나는 인수 시험 고정값(한국천문연구원 값)과 기존 음력 계산이 어긋난 날짜와 처리다. 어긋남이 없으면 「없음」 이라 적는다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래(입춘 2028~2030): `SOLAR_TERM_TABLE` 은 1920~2027 만 담는다(2028~2030 은 `missingYears`). 표를 넓히지 않고 `jieEntry` 의 계산 대체 값을 쓴다. 기존 칸 값은 바꾸지 않는다(테스트 계획 5절, ADR-0072 N절 (2)).
- 기본 갈래(계산과 공개 기준값이 어긋남): 고정값(한국천문연구원 값)이 맞다고 보고 기존 `lunar/` 계산을 고친다. 기존 `lunar/__tests__/` 가 그대로 green 일 때만 고친다. 그렇지 않으면 `calendar/lunar.ts` 생성 표에 날짜별 고침 표를 두고 「판정 요약」 에 적는다(ADR-0072 2절 1 「음력 변환 한 벌」, 3절 Risks 둘째 줄).
- 기본 갈래(세 수 표 오류): TC-001 이 세 수 표 때문에 red 이고 고정값 쪽이 출처와 맞으면 표를 고정값에 맞춘다. 고친 간지와 근거를 `tojeong.ts` 머리 주석과 「판정 요약」 에 적는다(테스트 계획 1절 규칙 1).
- 기본 갈래(양력 입력의 음력 해가 1939 이하): `year_out_of_range` 를 낸다(ADR-0072 2절 5 「지원하는 해 밖의 해」).
- 기본 갈래(검사 순서): 날짜 자체가 없으면 `invalid_date`, 지원하는 해 밖이면 `year_out_of_range`, 그다음 늦은 출생이면 `birth_after_target` 다. 테스트 계획 TC-003 의 묶음은 서로 겹치지 않아 순서가 판정을 바꾸지 않는다.
- 남은 위험: 기존 음력 계산이 1940~1960 이나 2028~2030 에서 한국천문연구원 값과 하루 어긋날 수 있다. TC-001·002 가 그 해를 담는 정도까지만 잡는다.
