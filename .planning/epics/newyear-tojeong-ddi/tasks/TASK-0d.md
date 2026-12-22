<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-tojeong-ddi
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
implements: []
tested-by: []
authors: [TC-newyear-tojeong-ddi-001, TC-newyear-tojeong-ddi-002, TC-newyear-tojeong-ddi-003, TC-newyear-tojeong-ddi-004, TC-newyear-tojeong-ddi-005, TC-newyear-tojeong-ddi-006, TC-newyear-tojeong-ddi-007, TC-newyear-tojeong-ddi-008, TC-newyear-tojeong-ddi-009, TC-newyear-tojeong-ddi-010, TC-newyear-tojeong-ddi-011, TC-newyear-tojeong-ddi-012, TC-newyear-tojeong-ddi-013, TC-newyear-tojeong-ddi-014, TC-newyear-tojeong-ddi-015, TC-newyear-tojeong-ddi-016]
decided-by: [ADR-0072]
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001~016 과 기준 표본 고정값

## 1. 목적

테스트 계획의 자동 TC 열여섯을 인수 시험으로 옮기고 기준 표본 고정값 파일을 커밋한다. 시험은 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패한다(red-first).

- 연결되는 brief 능력: AC-newyear-tojeong-ddi-001~008 의 자동 판정.
- 끝나면: CIC-0002 인수 명령이 이 에픽 TC 열여섯을 돌리고 모두 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 테스트 계획 4절 그대로다.
  - `test/acceptance/newyear-tojeong-ddi/tojeong.test.ts`(TC-001~003), `ddi.test.ts`(TC-005·006), `readings.test.ts`(TC-004·007·008), `readings-upper.test.ts`(TC-009~016).
  - 고정값 `test/acceptance/newyear-tojeong-ddi/fixtures/newyear-reference.ts`: `TOJEONG_REFERENCE_SAMPLES`(30개 이상, TC-001 전제의 경우를 모두 담는다), TC-003 의 윤달·없는 30일 표본, `IPCHUN_SEOL_REFERENCE`(1950~2027 해마다 입춘 날짜·절입 시각 KST 분 단위·설의 양력 날짜). 파일 머리에 옮긴 날짜와 출처 URL 을 적는다.
  - 세 수는 TASK-0a 가 `impl/TASK-0a.md` 에 적은 출처와 고른 쪽을 따라 리터럴로 옮긴다. 엔진 상수(`TAESE_NUMBER` 등)를 import 해 기대값을 만들지 않는다(테스트 계획 1절).
  - 시험 파일 안 상수: TC-008 금지 낱말 목록, TC-006 삼합 규칙 표, TC-005 기대 띠 셈 규칙.
- 명시적 제외: 제품 코드(`packages/*/src/`, `apps/web/`). device_manual TC-017(배포 뒤 서명 몫).
- 건드리면 회귀 나는 것: 앞 에픽 인수 시험 디렉토리, CIC-0001 의 인수 제외 꼴(`--exclude '**/acceptance/**'`).

## 3. 의존성

- 선행 task: TASK-0a(스텁 심볼과 `impl/TASK-0a.md` 의 세 수 표 출처·값).
- 외부 자원·결정: 한국천문연구원 음양력 공개 자료(https://astro.kasi.re.kr/life/post/calendarData), 세계일보 공개 예시. 네트워크로 읽고 시험은 네트워크를 부르지 않는다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/newyear-tojeong-ddi --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 에서 TC-newyear-tojeong-ddi-001~016 이 모두 실행된다(건너뜀 0). 리포트에 TC 이름 열여섯이 있다.
- [ ] V2: red-first. 테스트 계획에 `baseline: green` 이 없으므로 열여섯 모두 컴파일·모듈 해석 오류 없이 assertion 실패로만 red 다. 어느 TC 도 green 허용으로 풀지 않는다.
- [ ] V3: 공통 머리 단언(`beforeAll`·`beforeEach`)이 다른 task 몫 값(글 상수, 셈 결과)을 견주지 않는다. TC-009~016 은 저마다 자기 상괘 18괘만 본다. TC-001 은 시험 안에서 PRD 2절 식으로 괘를 다시 셈해 고정값 손셈과 견준다(plan-qa-07, 테스트 계획 TC-001·009).
- [ ] V4: 고정값 파일이 `TOJEONG_REFERENCE_SAMPLES` 30개 이상과 `IPCHUN_SEOL_REFERENCE` 1950~2027 의 78해를 담는다. 파일 머리에 출처 URL 과 옮긴 날짜가 있다. `git grep -n "@crossfate/engines" -- test/acceptance/newyear-tojeong-ddi/fixtures` 가 0줄이다.
- [ ] V5: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다.
- [ ] V6: `git diff --stat epic/newyear-tojeong-ddi...HEAD` 에 `packages/` 와 `apps/web/` 아래 경로가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: `listYearFortuneTexts('ko')` 는 `apps/web/server/results/korean-sentences.ts` 에 있고 `{ key, text }` 목록을 돌려준다. TC-008 은 `text` 를 견준다(ADR-0072 N절 (3), context 3절).
- 기본 갈래: 입춘 절입 시각은 `packages/engines/src/solar-term-table.generated.ts` 의 한국천문연구원 값(1920~2027, `kst` 문자열)과 같은 시간대 규칙으로 옮긴다. 그 표의 값을 리터럴로 옮겨도 되고 import 하지 않는다(테스트 계획 TC-005 전제, ADR-0033).
- 기본 갈래: TC-001 기준 표본의 일진·음력 날짜·달 크기는 한국천문연구원 음양력 자료에서 옮긴다. 기존 `packages/engines/src/lunar/` 계산으로 만들지 않는다(테스트 계획 1절 「기대값을 시험 대상 함수로 만들지 않는다」).
- 공개 자료에 닿지 못하면 값을 지어내지 않고 `spec_gap` 으로 멈춘다(sdlc-plan 처리 절차 6).
- 남은 위험: 세 수 표가 출처마다 달라 고정값과 엔진이 다른 쪽을 고르면 TC-001 이 엔진 쪽에서 red 로 남는다. 둘 다 `impl/TASK-0a.md` 의 고른 쪽을 따라 줄인다.
