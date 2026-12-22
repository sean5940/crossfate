<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-calendar
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
implements: []
tested-by: []
authors: [TC-reading-accuracy-calendar-001, TC-reading-accuracy-calendar-002, TC-reading-accuracy-calendar-003, TC-reading-accuracy-calendar-004, TC-reading-accuracy-calendar-005, TC-reading-accuracy-calendar-006, TC-reading-accuracy-calendar-007, TC-reading-accuracy-calendar-008, TC-reading-accuracy-calendar-009, TC-reading-accuracy-calendar-010, TC-reading-accuracy-calendar-011, TC-reading-accuracy-calendar-012, TC-reading-accuracy-calendar-013, TC-reading-accuracy-calendar-014, TC-reading-accuracy-calendar-015, TC-reading-accuracy-calendar-016, TC-reading-accuracy-calendar-017]
decided-by: [ADR-0080]
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 17개와 fixture 다섯(바꾸기 전 덤프 포함)

## 1. 목적

테스트 계획 TC-001~017 을 `test/acceptance/reading-accuracy-calendar/` 아래 Vitest 시험으로 옮긴다. 기준값 묶음 넷과 바꾸기 전 덤프를 fixture 로 커밋한다. 인수 시험 파일이 QA 소유(`owns.qa.source` 의 `test/acceptance/**`)라 TASK-0a 와 나눠 이 task 가 쓴다(앞 에픽 reading-accuracy-fix 와 같은 나눔).

- 연결되는 brief 능력: AC-reading-accuracy-calendar-001~006 의 오라클.
- 끝나면: TASK-1 이 green 으로 만들어야 할 red 시험과 처음부터 green 인 보존 시험이 에픽 브랜치에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/reading-accuracy-calendar/*.test.ts`(새). 파일 나눔은 `context/TASK-0d.md` 3절 표다.
  - `test/acceptance/reading-accuracy-calendar/fixtures/`(새): `base-dump.json`·`thai-source-table.json`·`kasi-lunar-months.json`·`korea-clock-boundaries.json`·`longitude-zi-boundaries.json`.
- 명시적 제외: 제품 코드와 `apps/web/test-support/`(엔지니어 소유). 앞 에픽 인수 시험 고치기(TASK-2). `.github/`.
- 건드리면 회귀 나는 것: 앞 에픽 인수 시험 디렉토리 전부(이 task 는 읽기만 한다).

## 3. 의존성

- 선행 task: TASK-0a(스텁·시험 도움·덤프 스크립트).
- 외부 자원·결정: 사람이 둔 음력 기준값 원본 `.planning/epics/reading-accuracy-calendar/context/reference/kasi-lunar-months.json`(INDEX N절 사람 대기 1). 워커는 Keychain 키로 KASI API 를 부르지 못한다.

## 4. 검증 기준

- [ ] V1: red-first. `corepack pnpm test test/acceptance/reading-accuracy-calendar --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 의 결과가 다음과 같다.
  - `it()` 이름 앞머리가 TC-reading-accuracy-calendar-001~017 인 시험이 저마다 하나 이상 있다.
  - 모든 파일이 컴파일되고 실행된다(skip·todo 0).
  - TC-001·003·004·006·009·011·012 는 assertion 실패로 red 다. import·타입·fixture 읽기 오류로 실패하는 것이 없다.
  - `baseline: green` 인 TC-002·005·007·008·010·013·014·015·016·017 은 green 이다.
- [ ] V2: 공통 머리 단언(`beforeAll`·`beforeEach`·`afterEach`)은 `blockNetwork()` 와 되돌리기, fixture 읽기만 한다. 다른 task 몫 값(새 상수·문구·표 값)을 견주지 않는다. `git grep -n -E "beforeAll|beforeEach|afterEach" -- test/acceptance/reading-accuracy-calendar` 로 찾은 블록 본문에 `expect` 가 없다.
- [ ] V3: fixture 넷이 `ReferenceSet` 꼴이고 `source`·`extractedAt` 이 비어 있지 않다. 값은 `context/TASK-0d.md` 2절 표를 그대로 옮긴 것이다. `longitude-zi-boundaries.json` 의 부산·제주 행은 그 절의 고친 기대 기둥 시계(초)를 쓴다. `kasi-lunar-months.json` 은 사람이 둔 원본을 그대로 옮기고 테스트 계획 1.3 의 자체 검사를 통과한다.
- [ ] V4: `base-dump.json` 은 TASK-0a 가 머지된 에픽 브랜치 머리에서 `node apps/web/scripts/dump-calendar-base.ts --out test/acceptance/reading-accuracy-calendar/fixtures/base-dump.json --base-commit <그 머리 sha> --extra-inputs <kcb·lzb 45행 입력 json>` 으로 만든다. `baseCommit` 이 그 sha 이고 `samples` 가 1,245건(점검 표본 1,200 + kcb 25 + lzb 20)이다. 같은 명령을 다시 돌린 파일과 `cmp` 로 같다. 입력 json 은 커밋하지 않는다.
- [ ] V5: `git diff --stat epic/reading-accuracy-calendar...HEAD` 의 경로가 모두 `test/acceptance/reading-accuracy-calendar/` 아래다.
- [ ] V6: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다(인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다).

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: 이 세션은 외부 웹을 열지 못하면 tzdb·Wongnai·DateDB 원문 대조를 하지 않는다. fixture `source` 에 테스트 계획 표의 이름·주소·확인 날짜를 적고 `extractedAt` 에 옮긴 날을 적는다. PR 본문에 「원문 미대조」 를 적는다(테스트 계획 N절 3번째 줄). 원문을 열었고 값이 표와 다르면 짓지 않고 `spec_gap` 으로 멈춘다(테스트 계획 1.2·1.4, 오라클이 틀린 경우라 S3 로 되돌린다).
- 멈춤: 사람이 둔 음력 기준값 원본이 없으면 `needs_human` 으로 멈춘다. 값을 지어내거나 엔진 계산으로 채우지 않는다. AC-002 의 오라클이 사라지기 때문이다(테스트 계획 1.3).
- 기본 갈래: 출생지 좌표. `KOREAN_BIRTHPLACES` 의 부산(`1838524`, 35.102·129.03)과 제주시(`1846261`, 33.456·126.539)가 테스트 계획의 가정 좌표와 다르다. 테스트 계획 1.5 머리 규칙대로 입력 분은 그대로 두고 기대 기둥 시계 초만 고친 `context/TASK-0d.md` 2.3 표를 쓴다. 판정 요약에 적는다.
- 기본 갈래: 간지 기대값을 시험 안에서 따로 셈한 값(`(JDN + 49) mod 60`, 오호둔)이 표와 다르면 그 행 표기를 한자·한글 대응으로 다시 확인하고, 그래도 다르면 `spec_gap` 으로 멈춘다(테스트 계획 1절). 엔진은 한글 간지(갑자)를 내므로 시험이 한자 표를 한글로 바꿔 견준다.
- 기본 갈래: TC-007 의 라우트 렌더와 TC-014~017 의 결과 화면 컴포넌트·`trackEvent` 가짜는 앞 에픽 시험(TC-reading-accuracy-fix-009·017~020)의 도움을 그대로 쓴다(테스트 계획 2a 머리).
- TC-011 은 깨끗한 작업 트리를 전제로 한다. 작업 트리가 더러우면 그 시험은 실패 메시지에 더러운 파일 목록을 적고 실패한다.
