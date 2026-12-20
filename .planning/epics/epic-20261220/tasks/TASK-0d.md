<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-20
last-reviewed: 2026-12-20
status: todo
epic-key: epic-20261220
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
implements: []
tested-by: []
authors: [TC-epic-20261220-001, TC-epic-20261220-002, TC-epic-20261220-003, TC-epic-20261220-004, TC-epic-20261220-005, TC-epic-20261220-006, TC-epic-20261220-007, TC-epic-20261220-008, TC-epic-20261220-009, TC-epic-20261220-010, TC-epic-20261220-011, TC-epic-20261220-012, TC-epic-20261220-013, TC-epic-20261220-014, TC-epic-20261220-015, TC-epic-20261220-016, TC-epic-20261220-017, TC-epic-20261220-018, TC-epic-20261220-019, TC-epic-20261220-020]
decided-by: [ADR-0069, UXDR-0064]
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001~020 과 시험 실행 환경

## 1. 목적

테스트 계획의 자동 TC 스물을 인수 시험으로 옮기고, 그 시험이 도는 실행 환경을 갖춘다. 시험은 TASK-0a 스텁 대상으로 컴파일되고 assertion 으로 실패한다(red-first).

- 연결되는 brief 능력: AC-epic-20261220-001~008 의 자동 판정.
- 끝나면: CIC-0002 인수 명령이 이 에픽 TC 를 돌린다. 보존 TC 셋을 뺀 TC 는 구현 전이라 red 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `test/acceptance/epic-20261220/` 아래 Vitest·Playwright 시험 파일. TC-ID 를 시험 이름 앞머리에 둔다(테스트 계획 머리말).
  - 시험 실행 환경(QA 소유): `apps/web/vitest.config.ts`·`playwright.config.ts` 가 이 디렉토리를 잡게 한다. webgl TC(001·004·005·008)용 chromium SwiftShader 실행 인자, `Asia/Seoul` 시간대, 폭 375·1280 문맥, 로컬 D1(이관 0013 까지 적용) 준비.
  - 시험 파일 안 값 표: 등급 이벤트 값·확률, 항목 순서, 흉·건강 기준표(UX-epic-20261220-02 N절), Key 상수, 유료 자리·결제 화면 경로 표(TASK-0a 의 `impl/TASK-0a.md` 확인 항목 1 값).
- 명시적 제외: 제품 코드. 앞 증분 시험의 기대값 고침(TASK-0e). device_manual TC-021(서명 몫).
- 건드리면 회귀 나는 것: 앞 에픽 인수 시험 디렉토리, CIC-0001 의 인수 제외 꼴.

## 3. 의존성

- 선행 task: TASK-0a(스텁 심볼, 시험 지원 `fakeBoxSceneModule`·`RAPIER_MARKERS`·`createSeededRandom`, 확인 항목 1 목록).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 과 같은 job 의 Playwright 단계에서 TC-epic-20261220-001~020 이 모두 실행된다(건너뜀 0). `acceptance-report.json` 과 Playwright 결과에 TC 이름 스물이 있다.
- [ ] V2: red-first. TC-002·003·018 은 테스트 계획의 `baseline: green` 이라 처음부터 통과한다. 나머지 열일곱은 컴파일·모듈 해석 오류 없이 assertion 실패로만 red 다. 다른 TC 를 green 허용으로 풀지 않는다.
- [ ] V3: red 인 TC 들이 모두 같은 첫 단언에서 멈추지 않는다. 공통 머리 단언은 그 TC 가 관측하는 Key 존재까지만 본다. `FREE_OPEN` 값은 TC-019·020 본문에서만 본다(plan-qa-07, 테스트 계획 1절).
- [ ] V4: 확률표(1000·1600·1400·1400·800·1000·800·1000·700·300)와 항목 순서, 흉·건강 기준표가 시험 파일 안 리터럴 표로 있다. `git grep -n "1600" -- test/acceptance/epic-20261220` 가 1줄 이상이다. 구현 상수는 실제값으로만 읽고 기대값 자리에 두지 않는다(테스트 계획 1절 값 표).
- [ ] V5: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다.
- [ ] V6: `git diff --stat epic/epic-20261220...HEAD` 에 `apps/web/` 아래 제품 코드(`components/`·`server/`·`lib/`·`content/`·`app/`)가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: TASK-0a 가 확인 항목 1 의 유료 자리 목록을 남기지 못했으면 ADR-0069 2.8 의 넷(결과 화면 유료 안내, 기간 상세 셋, 그룹 상세, 열어보기 단계)으로 표를 채우고 PR 본문에 적는다.
- 기본 갈래: TC-008 의 `AudioContext` 덮개가 SwiftShader chromium 에서 소리 출력이 없어 `start` 가 불리지 않으면, 사용자 몸짓 뒤 `resume()` 을 시험 쪽에서 부른다(테스트 계획 TC-008 전제).
- 남은 위험: TC-004 경우 ② 는 실제 시간으로 7초 기다린다. 인수 job 시간이 늘어난다.
