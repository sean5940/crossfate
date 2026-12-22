<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-screens
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
implements: []
tested-by: []
authors: [TC-newyear-screens-001, TC-newyear-screens-002, TC-newyear-screens-003, TC-newyear-screens-004, TC-newyear-screens-005, TC-newyear-screens-006, TC-newyear-screens-007, TC-newyear-screens-008, TC-newyear-screens-009, TC-newyear-screens-010, TC-newyear-screens-011, TC-newyear-screens-012, TC-newyear-screens-013, TC-newyear-screens-014, TC-newyear-screens-015, TC-newyear-screens-016, TC-newyear-screens-018, TC-newyear-screens-019, TC-newyear-screens-020, TC-newyear-screens-021, TC-newyear-screens-022, TC-newyear-screens-023, TC-newyear-screens-024, TC-newyear-screens-025, TC-newyear-screens-026]
decided-by: [ADR-0077]
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 이 에픽 인수 시험(TC-001~026, 017 제외)과 integration 실행 환경

## 1. 목적

테스트 계획의 자동 TC 스물다섯을 TC 문장 그대로 인수 시험으로 옮긴다. 시험은 TASK-0a 스텁 위에서 컴파일되고 assertion 으로만 red 다. 테스트 계획이 integration 층(TC-001·004·006·007·012·018·023·026)을 배정해서, 그 층이 도는 실행 환경도 이 task 가 맞춘다(plan-qa-05).

- 연결되는 brief 능력: AC-newyear-screens-001~008 의 자동 판정.
- 끝나면: CIC-0002 가 이 에픽 시험을 돌려 TC 마다 red 를 내고, 구현 task 가 자기 `tested-by` TC 를 green 으로 바꾼다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 시험 파일은 구현 task 경계대로 나눠 한 파일이 두 task 몫을 함께 단언하지 않게 한다.
  - `test/acceptance/newyear-screens/fixtures/samples.ts`: 1절 기준 표본, 띠와 키트 그림 짝 표, 띠 이름 글자 표. 머리에 한국천문연구원 음양력 2027 쪽 주소와 옮긴 설 날짜를 적는다(test-plan N절 설 날짜).
  - `test/acceptance/newyear-screens/` 아래 widget(jsdom) 파일 셋:
    - `core.test.ts`: TC-003·021, TASK-1 몫
    - `result.test.tsx`: TC-002·005·008·009·010·011·013·014·016·019·020·022·025, TASK-2 몫
    - `ddi.test.tsx`: TC-015·024, TASK-3 몫
  - `integration_test/acceptance/newyear-screens/` 아래 integration(node) 파일 둘:
    - `share.test.ts`: TC-004·012, TASK-2 몫
    - `public.test.ts`: TC-001·006·007·018·023·026, TASK-3 몫
  - 실행 환경(QA 소유 시험 설정):
    - 루트 `vitest.config.ts` 의 인수 프로젝트가 두 루트의 `newyear-screens` 파일을 잡는지 확인한다.
    - jsdom·node 환경 머리 주석이 먹는지 확인한다.
    - `NEXT_PUBLIC_SITE_URL=https://crossfate.test` 를 시험 설정(setup 파일)에서 주는지 확인한다.
    - 모자라면 고친다(test-plan 4절).
- 명시적 제외: 제품 코드와 `apps/web/test-support/`(엔지니어 소유, TASK-0a). TC-017(device_manual, post_deploy)은 자동 시험으로 쓰지 않는다. `.github/`, `ultra.config.json`.
- 건드리면 회귀 나는 것: 형제 에픽 `test/acceptance/newyear-tojeong-ddi/` 시험, 앞 에픽 인수 시험, 시험 설정을 바꿀 때 기존 프로젝트의 포함·제외 범위.

## 3. 의존성

- 선행 task: TASK-0a(6절 진입점·스텁·`impl/TASK-0a.md` 확인표).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/newyear-screens integration_test/acceptance/newyear-screens --reporter=default` 의 결과가 다음과 같다.
  - 스물다섯 TC 시험이 모두 돌고 모두 실패한다.
  - 실패 까닭이 assertion 실패(`AssertionError`·`expect(...)`)뿐이다. import 실패·`TypeError`·`is not a function`·수집 실패는 0건이다.
  - 실패 목록과 까닭 분류를 PR 본문에 붙인다.
- [ ] V2: `git grep -c "TC-newyear-screens-0" -- test/acceptance/newyear-screens integration_test/acceptance/newyear-screens` 로 TC 이름을 센다. `it('TC-newyear-screens-NNN …')` 머리가 authors 스물다섯마다 정확히 하나씩 있고 TC-017 은 0개다. 센 표를 PR 본문에 적는다.
- [ ] V3: 2절 파일 나눔대로 각 시험 파일이 자기 task 몫 TC 만 담는다. `ddi.test.tsx`·`public.test.ts` 밖에서는 `fetchNewyearPageForTest('/newyear/ddi/` 호출이 0줄이다(`git grep -n "newyear/ddi/" -- test/acceptance/newyear-screens/core.test.ts test/acceptance/newyear-screens/result.test.tsx integration_test/acceptance/newyear-screens/share.test.ts`).
- [ ] V4: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 인수 시험은 `corepack pnpm test --exclude '**/acceptance/**'` 로 빠져 필수 체크를 막지 않는다(plan-infra-07).
- [ ] V5: `git diff --name-only epic/newyear-screens...HEAD` 가 `test/acceptance/newyear-screens/`·`integration_test/acceptance/newyear-screens/`·시험 실행 설정 파일 밖을 건드리지 않는다.
- [ ] V6: 고정 표본의 손셈 기대값(띠 `(y - 4) mod 12`, 2027 날삼재 토끼·양·돼지, 1950~2027 출생 해)이 `kitAssetOfBranch`·`ddiBirthYears` 결과를 기대값으로 쓰지 않는다. `git grep -n "kitAssetOfBranch\|ddiBirthYears" -- test/acceptance/newyear-screens/fixtures` 가 0줄이다.

층: widget·integration(인수, CIC-0002).

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 기본 갈래: 6절 진입점으로 그릴 수 없는 화면이 있다. 그러면 TASK-0a 가 더한 `renderNewyearDdiPageForTest`·`renderNewyearSharedPageForTest` 를 쓴다(test-plan N절 맞출 곳 4). 그것도 없으면 그 TC 를 기본 내보내기 호출로 쓰고 PR 본문에 적는다.
- 기본 갈래: 영어 기대 글은 `newyearTexts('en')` 에서 만들고 상수로 적지 않는다. 다만 UX 명세 3절 문구(세 설명·오류·복사 알림)는 TC 문장 그대로 글자로 적는다(test-plan 1절 공통 규칙).
- 기본 갈래: 지원 밖 오류 문구는 「1940년부터 2027년 사이의 해만 볼 수 있어요.」 다. UX-01 3절의 「1900」 은 따르지 않는다(ADR-0077 2.2, test-plan N절 맞출 곳 1).
- 기본 갈래: 한국천문연구원 쪽을 열지 못할 수 있다. 그러면 test-plan N절의 합삭 셈(한국 2027-02-07, 중국 2027-02-06)을 고정 파일 머리에 근거로 적고 진행한다.
- `baseline: green` TC 는 없다. 모든 TC 가 처음에 red 다.
