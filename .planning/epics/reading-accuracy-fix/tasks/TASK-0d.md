<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: reading-accuracy-fix
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
implements: []
tested-by: []
authors: [TC-reading-accuracy-fix-001, TC-reading-accuracy-fix-002, TC-reading-accuracy-fix-003, TC-reading-accuracy-fix-004, TC-reading-accuracy-fix-005, TC-reading-accuracy-fix-006, TC-reading-accuracy-fix-007, TC-reading-accuracy-fix-008, TC-reading-accuracy-fix-009, TC-reading-accuracy-fix-010, TC-reading-accuracy-fix-011, TC-reading-accuracy-fix-012, TC-reading-accuracy-fix-013, TC-reading-accuracy-fix-014, TC-reading-accuracy-fix-015, TC-reading-accuracy-fix-016, TC-reading-accuracy-fix-017, TC-reading-accuracy-fix-018, TC-reading-accuracy-fix-019, TC-reading-accuracy-fix-020]
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0d.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-reading-accuracy-fix-TASK-0d-950e52854975
---

# TASK-0d: 인수 시험 TC-001~020 과 fixture 다섯(바꾸기 전 덤프·기준값 셋·시기 문장 분류표)

## 1. 목적

테스트 계획의 자동 TC 스물을 인수 시험으로 옮기고 fixture 다섯을 만든다. 시험은 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패한다(red-first). 바꾸기 전 덤프는 결과 값이 아직 그대로인 이 트리에서 뽑는다.

- 연결되는 brief 능력: AC-reading-accuracy-fix-001~008 의 자동 판정.
- 끝나면: CIC-0002 인수 명령이 이 에픽 TC 스물을 돌린다. `baseline: green` 열을 뺀 열 TC 는 구현 전이라 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `test/acceptance/reading-accuracy-fix/` 아래 Vitest 시험 파일. TC-ID 를 `it()` 이름 앞머리에 둔다. widget TC(017~020)는 `*.test.tsx`(jsdom)로 둔다.
  - `test/acceptance/reading-accuracy-fix/fixtures/`: `base-dump.json`, `saju-branch-ten-gods.json`, `thai-day-boundaries.json`, `moon-longitudes.json`, `timing-sentence-classes.json`.
  - `base-dump.json` 은 TASK-0a 가 머지된 `epic/reading-accuracy-fix` 머리 커밋에서 `node apps/web/scripts/dump-reading-base.ts --out test/acceptance/reading-accuracy-fix/fixtures/base-dump.json --base-commit <그 커밋> --moon-times <moon-longitudes.json 의 시각 목록>` 로 뽑는다. 달 시각 목록은 기준값 묶음과 같은 시각이다(고른 시각 240개 + 경계 근처 12개 이상).
  - 시험 파일 안 리터럴 표: 부호 곱하는 수(E1 +1, E2 −1, E3 +1), 정기 음양 열둘, 120칸 십신, 태국 경계 표 20행(실제 키 `wedNight` 등). 구현 상수를 기대값 자리에 두지 않는다.
- 명시적 제외: 제품 코드(`packages/`·`apps/web/` 의 `server/`·`app/`·`scripts/`·`test-support/`). 앞 에픽 인수 시험(TASK-2). 기준값을 뽑는 외부 도구를 저장소에 넣는 일.
- 건드리면 회귀 나는 것: 앞 에픽 인수 시험 디렉토리, CIC-0001 의 인수 제외 꼴, 루트 `vitest.config.ts` 의 deferred 제외 목록.

## 3. 의존성

- 선행 task: TASK-0a(시험 도움 `apps/web/test-support/reading-accuracy.ts`, `timingSentenceCatalog`, 덤프 스크립트, 확인 기록 `impl/TASK-0a.md` 의 문장 코드 체계).
- 외부 자원·결정: 사람이 미리 놓는 기준값(INDEX N절 사람 대기 1). 없으면 N절 기본 갈래.

## 4. 검증 기준

- [ ] V1: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 에서 TC-reading-accuracy-fix-001~020 이 모두 실행된다(건너뜀 0). `acceptance-report.json` 에 TC 이름 스물이 있다. 이 에픽만 볼 때는 `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix` 다.
- [ ] V2: red-first. TC-002·005·007·009·010·016·017·018·019·020 은 테스트 계획의 `baseline: green` 이라 처음부터 통과한다. 나머지 열(001·003·004·006·008·011·012·013·014·015)은 컴파일·모듈 해석 오류 없이 assertion 실패로만 red 다. 다른 TC 를 green 허용으로 풀지 않는다.
- [ ] V3: red 인 TC 들이 모두 같은 첫 단언에서 멈추지 않는다. 공통 머리(`beforeAll`)는 `blockNetwork()` 와 fixture 읽기까지만 한다. 코드 쪽 `TIMING_SENTENCE_DIRECTION` 비교는 TC-003 본문에서만, `READING_REGEN_OUTPUTS` 비교는 TC-013 본문에서만 한다(plan-qa-07).
- [ ] V4: fixture 다섯이 있고 기준값 묶음 셋마다 `source` 가 비어 있지 않으며 `extractedAt` 이 `YYYY-MM-DD` 꼴이다. 값 개수는 120, 20, 252 이상이다. `base-dump.json` 의 `baseCommit` 이 `git cat-file -e <baseCommit>` 로 있는 커밋이다.
- [ ] V5: `git grep -n "wedNight" -- test/acceptance/reading-accuracy-fix` 와 `git grep -n "편인" -- test/acceptance/reading-accuracy-fix` 가 저마다 1줄 이상이다(리터럴 표가 시험 파일에 있다).
- [ ] V6: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다.
- [ ] V7: `git diff --stat epic/reading-accuracy-fix...HEAD -- packages apps/web/server apps/web/app apps/web/scripts apps/web/test-support .github` 가 비어 있다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기준값 자리: 사람이 `.planning/epics/reading-accuracy-fix/context/reference/` 에 아래를 두면 그 숫자를 그대로 옮긴다(INDEX N절 사람 대기 1).
  - `moon-longitudes.json`: 테스트 계획 2.2 의 시각마다 달 황경(Swiss Ephemeris, `source` 에 도구 이름과 판).
  - `saju-branch-ten-gods.md`: 공개 만세력 대조 결과(이름·주소·날짜, 다른 칸).
  - `thai-day-boundaries.md`: 태국 출처 확인 결과(이름·주소·날짜, 관례 (가)·(나)).
- 기본 갈래(달): `context/reference/moon-longitudes.json` 이 없으면 Meeus 「Astronomical Algorithms」 2판 47장(표 47.A·47.B 주기항 전부)을 `test/acceptance/reading-accuracy-fix/tools/meeus-moon.ts` 로 옮겨 `node test/acceptance/reading-accuracy-fix/tools/meeus-moon.ts --out <fixture 경로>` 로 한 번 뽑는다. 제품 코드를 import 하지 않는다. `source` 에 「Meeus Astronomical Algorithms 2nd ed. ch.47 full periodic terms」 를 적고 PR 본문에 사람 확인이 필요하다고 적는다(ADR-0073 2.10 의 「다른 공개 천체력」, PRD N절 기준값 도구 줄).
- 기본 갈래(지지): 만세력 대조 기록이 없으면 테스트 계획 2.1 표를 그대로 쓰고 `source` 에 「테스트 계획 2.1 표(정기 표·생극 규칙), 공개 만세력 미대조」 를 적는다. PR 본문에 남긴다(테스트 계획 N절 상류 확인 요청 1).
- 기본 갈래(태국): 출처 확인 기록이 없으면 관례 (가) 06:00 표로 쓰고 `source` 에 「ADR-0073 2.4 관례, 태국 출처 미확인」 을 적는다. PR 본문에 남긴다(테스트 계획 N절 상류 확인 요청 2).
- 기본 갈래: 시기 문장 분류표를 옮기다 문장 글이 줄의 뜻과 반대로 읽히면 테스트 계획 1.2 대로 멈춘다(부호 뜻이 틀린 상류 결함). 그 밖의 문장 코드 이름 차이는 `impl/TASK-0a.md` 확인 항목 2 를 따른다.
- CLI 는 `node apps/web/scripts/<이름>.ts` 로 부른다. 테스트 계획의 `tsx` 는 저장소에 없다. TC-012 의 `TZ` 는 자식 프로세스 `env` 옵션으로 준다.
- 남은 위험: TC-003·011·012 는 점검 표본 1,200건 × 두 로캘을 운영 경로로 돈다. 인수 job 시간이 늘어난다.

### blocked 사유 (2026-12-22)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 덤프 스크립트의 `node` 실행 권한이 없어 fixture를 만들 수 없습니다. · 세션 2142c134-b62b-4c69-a213-2f33420cd807 · 기록: ultra_run_one (2026-12-22)

### blocked 사유 (2026-12-22)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: - `fixtures/thai-day-boundaries.json`: 경계 표 20행입니다. 태국 출처는 확인하지 않았고 `source` 에 그렇게 적었습니다. · 세션 c0c9dfc6-4031-495f-a7c4-9e56e7691f91 · 기록: ultra_run_one (2026-12-22)
