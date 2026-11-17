<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: age-limit-off
task-id: TASK-3
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-age-limit-off-001, REQ-age-limit-off-006]
tested-by: [TC-age-limit-off-001, TC-age-limit-off-003, TC-age-limit-off-006]
decided-by: [ADR-0036]
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/context/TASK-3.md
related:
  - .planning/epics/age-limit-off/impl/TASK-1.md
  - .planning/epics/age-limit-off/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# TASK-3: 미래 생년월일 거절을 `checkBirthAge` 의 `future_date` 갈래로 옮기고, 판정 집계가 생성 시각보다 뒤의 생년월일을 만 14세 미만으로 세지 않게 하며, 단위 시험 둘을 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-age-limit-off-001(한국어판은 만 14세 이상과 같은 검증 경로. 미래 날짜는 꼴이 틀린 입력으로 그대로 거절), REQ-age-limit-off-006(판정 집계의 만 14세 미만 결과 수). 2026-11-17 S3 재승인본 ADR-0036 2.1·2.3·2.8·6절이 더한 결정이다(`context/TASK-3.md` 1~4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 화면 동작은 바뀌지 않는다. 한국어판(기준 나이 없음)에서 미래 생년월일을 넣으면 지금처럼 잘못된 날짜 오류를 보고 결과가 생기지 않는다. 그 판정이 거절 지점마다 따로 있지 않고 `checkBirthAge` 하나에 있다. 운영자가 판정 집계를 돌리면 운영에 이미 생긴 미래 생년월일 결과가 개인 결과 수에는 들고 만 14세 미만 결과 수에는 들지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/age-gate/check.ts`: `BirthAgeCheck` 에 `{ ok: false; reason: "future_date" }` 변형을 더한다. `checkBirthAge` 는 기준 나이가 `null` 이면 `at` 의 KST 날짜보다 뒤인 생년월일만 `future_date`, 나머지는 `ok` 다. 기준 나이가 숫자 N 이면 지금 그대로 `ageOnKst < N` 일 때 `under_age` 다(미래 날짜도 음수 나이라 `under_age`). 판정에 `age.ts` 의 `isFutureBirthDate` 를 써도 된다.
  - 거절 지점 둘(`AGE_GATE_CHECKPOINTS`): `apps/web/lib/birth-submit.ts` 의 `readForm` 은 `checkBirthAge` 결과만으로 가른다. `under_age` 면 지금처럼 `{ ok: false, error: "underAge", minAge }`, `future_date` 면 지금 미래 날짜에 돌려주는 `{ ok: false, error: "badDate" }` 다. 따로 부르던 `isFutureBirthDate` 호출과 import 를 지운다. `apps/web/server/groups/result-creator.ts` 의 `parseJoinInput` 도 `checkBirthAge` 가 `ok` 가 아니면 `null` 이고 따로 부르던 `isFutureBirthDate` 호출과 import 를 지운다. `new Date()` 는 한 번만 만든다.
  - `apps/web/server/metrics/judgment-tally.ts` 의 `computeJudgmentTally`: `childResults` 를 `0 <= ageOnKst(birthDate, createdAt) < CHILD_AGE_LIMIT` 로 센다. 그 행은 `personalResults` 에 남는다.
  - `apps/web/server/metrics/judgment-tally-source.ts` 의 `JUDGMENT_TALLY_READ_COLUMNS`: 결과 표 키 이름 `results` 를 6절 타입대로 표 이름 `readings` 로 바꾼다. 다섯 키의 칸 목록 값은 그대로다. 6절 타입(`Readonly<Record<'readings' | 'purchases' | 'smoke_markers' | 'matches' | 'work_group_members', readonly string[]>>`)에 맞는지 typecheck 가 보게 `satisfies` 나 타입 주석을 단다. 이 상수를 읽는 곳이 있으면 함께 고친다.
  - 단위 시험 둘(ADR-0036 6절 이름): `apps/web/server/age-gate/__tests__/age-gate.test.ts` 에 `it("future birth date rejected when gate off", …)` — 설정 `{ ko: null, en: null }` 과 T0 에서 `2026-11-21` 은 `{ ok: false, reason: "future_date" }`, `2026-11-20`(T0 의 KST 날짜)은 `{ ok: true }`, KST 새벽(`2026-11-21T00:30:00+09:00`, UTC 날짜 11-20)에 `2026-11-21` 은 `{ ok: true }` 이고 `2026-11-22` 는 `future_date`, 같은 미래 날짜가 설정 `{ ko: 14, en: 13 }` 에서는 `{ ok: false, reason: "under_age", minAge: 14 }`(ko)·`minAge: 13`(en) 이다. `apps/web/server/metrics/__tests__/judgment-tally.test.ts` 에 `it("judgment tally does not count future birth dates as child", …)` — 기간 안 결과에 생성 시각의 KST 날짜보다 하루 뒤 생년월일 행 하나를 더해 `personalResults` 는 1 늘고 `childResults` 는 그대로이며, `paymentStartMeasurable: true` 에서 그 행을 대상으로 한 결제 시작 행이 있어도 `childResultsWithPaymentStart` 가 늘지 않는다.
- 명시적 제외 (non-goals): 화면·문구·`ui.json`·폼 컴포넌트(오류 코드와 문구는 지금 그대로다). `age.ts` 의 `ageOnKst`·`isUnderMinAge`·`isFutureBirthDate`·`birthDateInputBounds` 본문. 판정 집계 SQL·CLI·출력 꼴(`formatJudgmentTally`). `apps/web/lib/parse.ts`. 인수 시험 경로와 골든(QA 소유). 앞 에픽 거절 시험(`apps/web/lib/__tests__/birth-submit.test.ts`·`parse.test.ts`, `apps/web/server/groups/__tests__/`). 약관·결제 화면(TASK-2, done). 운영에 이미 생긴 미래 생년월일 결과를 찾거나 지우는 일(ADR-0036 2.1 끝 줄, 운영자 확인 항목).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기준 나이가 숫자일 때의 거절 꼴과 안내 문구(TC-003 골든과 글자까지 같다), 미래 날짜의 `badDate` 오류(기준 나이 없음), 그룹 참여의 `invalid_input` 응답, `age-gate.test.ts` 의 기존 시험(「미래 생년월일 판정」 두 `it` 포함), 판정 집계의 다른 시험(`judgment tally counts` 기대값 5·3·1 포함), 판정 집계가 읽는 칸 목록.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: ADR-0036 2026-11-17 재승인본(`context/TASK-3.md` 원본 해시). `impl/TASK-1.md` A3·A6(지금 미래 날짜 거절이 왜 거절 지점에 따로 있는지).
- TASK-1·TASK-2 는 done 이다. 이 task 가 고치는 `check.ts`·`birth-submit.ts`·`result-creator.ts` 는 TASK-1 이, `judgment-tally.ts`·`judgment-tally-source.ts` 는 TASK-2 가 만든 epic root 판을 고친다. 지금 열린 다른 task 와 파일이 겹치지 않는다.
- 멈춤 조건: 앞 에픽 거절 시험이나 이 에픽 인수 시험(TC-001~007)이 이 변경으로 빨개지면 기대값을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(동작을 바꾸지 않는 task 라 빨개지면 구현이 틀린 것이다. 먼저 구현을 다시 본다).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test apps/web/server/age-gate apps/web/server/metrics` 에서 `future birth date rejected when gate off`·`judgment tally does not count future birth dates as child` 가 통과하고 같은 두 파일의 다른 시험(`age on kst birthday boundary`·`age on kst feb29`·`age gate config parse`·`age gate invalid falls back to 14`·`under age notice keeps legacy text at 14`·`birth date bounds max today when off`·`judgment tally counts`·`judgment tally output has period and three numbers only`·`judgment tally source is read only`)도 통과하며 실패와 건너뜀이 0 이다(unit).
- [ ] V2: `corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off -t "TC-age-limit-off-00[136]"` 에서 TC-age-limit-off-001·003·006 이 통과하고 건너뜀이 0 이다(integration 001·006, golden 003). 같은 두 디렉토리 전체(`corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off`)의 실패가 0 이다.
- [ ] V3: `corepack pnpm test apps/web/lib apps/web/server/groups` 의 실패가 0 이다(앞 에픽 거절 시험). `git grep -n "isFutureBirthDate" -- apps/web/lib apps/web/server/groups` 출력이 비어 있다(거절 지점이 `checkBirthAge` 만으로 판정한다). `git grep -n "readings:" -- apps/web/server/metrics/judgment-tally-source.ts` 가 한 줄 이상이다. PR 본문에 `AGE_GATE_CHECKPOINTS` 의 경로마다 `checkBirthAge` 를 부르는 줄과 `future_date` 를 받는 줄을 적는다.
- [ ] V4: diff 범위(기준은 epic root `epic/age-limit-off`). `git diff --stat epic/age-limit-off -- test integration_test apps/web/lib/__tests__ apps/web/server/groups/__tests__ apps/web/i18n apps/web/components apps/web/app apps/web/lib/parse.ts apps/web/scripts` 출력이 비어 있다. `git diff epic/age-limit-off -- apps/web/server/age-gate/__tests__/age-gate.test.ts apps/web/server/metrics/__tests__/judgment-tally.test.ts` 에서 `-` 로 시작하는 줄이 0 이다(파일 머리 `---` 줄은 빼고 센다. 기존 시험을 지우거나 고치지 않고 더하기만 한다).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 왜 따로 task 인가: TASK-1(거절 지점)과 TASK-2(판정 집계)는 done 이고 본문을 고치지 않는다. 2026-11-17 S3 재승인(ADR-0036 blob c973c05)이 두 task 범위에 걸친 결정 넷을 더했고 그 가운데 코드가 바뀌는 것은 이 task 의 셋(`future_date` 갈래, 집계의 미래 생년월일 제외, 6절 키 이름)이다. 나머지(`server-only` 표지 없음, 폼 props `underAgeNotice`, 글자 입력이라 쓰지 않는 `birthDateInputBounds`)는 이미 구현된 그대로를 ADR 이 받아들였다.
- 동작은 거절 지점 쪽에서 바뀌지 않는다. TASK-1 이 `isFutureBirthDate` 로 같은 거절을 이미 했다. 바뀌는 것은 판정 자리와 판정 집계의 child 수(미래 생년월일 행이 있을 때만)다.
- 배포 전 확인 3(`cf:preview` 에서 `.dev.vars` 의 `AGE_GATE_EN` 을 바꿔 가며 보기, ADR-0036 2.9)은 운영자 몫이고 이 task 범위가 아니다(INDEX N절 「사람 대기」).
- 남은 위험: 운영 저장소에 이미 미래 생년월일 결과가 있는지는 이 task 가 보지 않는다. 판정 집계가 child 로 세지 않으므로 지표는 영향이 없다(ADR-0036 2.8).
