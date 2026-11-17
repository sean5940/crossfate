<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261115-001, TC-epic-20261115-002, TC-epic-20261115-003, TC-epic-20261115-004, TC-epic-20261115-005, TC-epic-20261115-006, TC-epic-20261115-007, TC-epic-20261115-008, TC-epic-20261115-009]
decided-by: [ADR-0033]
input-docs:
  - .planning/epics/epic-20261115/brief.md
  - .planning/epics/epic-20261115/context/TASK-0d.md
  - .planning/epics/epic-20261115/context/TASK-0a.md
  - .planning/epics/epic-20261115/context/TASK-1.md
  - .planning/epics/epic-20261115/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-TASK-0d-e6ae7bdd03ba
---

# TASK-0d: 테스트 계획의 TC 아홉을 인수 테스트로 쓰고, 시험 환경을 확인하는 env 시험과 base 커밋에서 뽑는 시험 골든 둘(`axes-keys.json`·바꾸기 전 결과 덤프)을 둔다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 둘(004·005)에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라 환경 확인 시험도 이 task 가 둔다.

- 연결되는 brief 능력 (Capability): AC-epic-20261115-001~008 의 인수 테스트(테스트 계획 2절), 테스트 계획 4절 실행 환경.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 아홉이 시험 파일로 있고 TC-001~004 는 assertion 으로 red, `baseline: green` 인 TC-005~009 는 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md` 3절과 `context/TASK-2.md` 3절, 공통 규칙은 `context/TASK-0a.md` 4절). 파일은 그 TC 를 `tested-by` 로 가진 task 와 oracle 별로 나눈다(INDEX 「TC 와 파일 배치」 표). 테스트 이름 앞머리에 TC-ID 를 둔다.
    - `test/acceptance/epic-20261115/pillars.test.ts`(TC-001, node)
    - `test/acceptance/epic-20261115/judgments.test.ts`(TC-002·003, node)
    - `integration_test/acceptance/epic-20261115/result-screen.test.ts`(TC-004, node)
    - `integration_test/acceptance/epic-20261115/structure.test.ts`(TC-005, node)
    - `test/acceptance/epic-20261115/regression.test.ts`(TC-006, node)
    - `test/acceptance/epic-20261115/events.test.tsx`(TC-007·008·009, jsdom)
  - 시험 골든(base 커밋 `bf5ee444` 판에서 뽑는다. 이 task 는 앱 코드를 바꾸지 않아 TASK-0a 머지 뒤 epic root 의 판정이 그 커밋과 같다. 뽑는 스크립트는 `test/acceptance/epic-20261115/__golden__/*.qextract.ts` 로 두고 머리에 쓰는 법을 적는다. 선례 `test/acceptance/epic-20261104/__golden__/selection-before.qextract.ts`):
    - `test/acceptance/epic-20261115/__golden__/axes-keys.json`(`SUB_AXIS_IDS`·`TYPE_KEYS`, 머리 칸 `source_commit`·`extracted_by`).
    - `test/acceptance/epic-20261115/__golden__/legacy-judgment-results.json`(= `LEGACY_JUDGMENT_RESULTS_PATH`. 픽스처 L. `judgment-golden.json` 케이스 가운데 고친 판정 행(`FIXED_JUDGMENT_SYSTEMS`) 것이고 이 판의 `judgmentValueOf` 가 `expectedValue` 와 다른 것을 고친 판정마다 하나 이상 골라 결과 행을 만든다. 행마다 `goldenCaseId`·`system`·`beforeValue`, `seedLegacyResults` 가 읽는 꼴은 `apps/web/test-support/legacy-results.ts` 와 같다).
  - env 시험: `integration_test/acceptance/epic-20261115/env.test.ts`(node), `test/acceptance/epic-20261115/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `resultPageElement` 를 `sqliteD1()` 과 `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)` 로 렌더할 수 있다, `installGtagProbe` 와 `checkoutFlowScreenElement` 를 import 할 수 있다.
  - 공통 규칙에 맞추기: 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). `fixedJudgmentUxKey` 단언은 TC-004 파일에만 둔다(테스트 계획 1절).
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유), 회귀 기준 `judgment-regression-base.json`(TASK-0a 가 뽑았다), 판정이 바뀌어 달라질 앞 에픽 인수 시험 기대값(판정을 고치는 TASK-2 뒤 처리, INDEX N절 「앞 에픽 시험」).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·대조표·고친 판정 목록·judgment-golden·회귀 기준·시험 도움 모듈이 있어야 시험이 컴파일되고 L 을 고를 수 있다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절. 원문은 `context/TASK-0a.md` 4절, `context/TASK-0d.md`, `context/TASK-1.md` 3절, `context/TASK-2.md` 3절. TASK-0a 확인 기록(`impl/TASK-0a.md`)의 구획 id·컴포넌트 이름.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261115 integration_test/acceptance/epic-20261115` 에서 TC-epic-20261115-001~004 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. TC-epic-20261115-005~009 는 승인된 테스트 계획의 `baseline: green` 이라 통과한다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 넷이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). TC-002·003·004 의 머리 단언(대조표 상수 일치, 행 존재, L 꼴, `fixedJudgmentUxKey` 셋)은 통과하고 본문 단언에서 실패한다. TC-001 은 머리 단언 (가)(절기 표·기둥 골든은 TASK-1 몫이라 비었다)에서 실패해도 된다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다.
- [ ] V3: `legacy-judgment-results.json` 이 비어 있지 않고 행마다 `system` 이 `FIXED_SYSTEMS.filter(s => s !== 'pillars')` 안이며 `beforeValue` 가 그 케이스의 `expectedValue` 와 다르고, 고친 판정 system 마다 행이 하나 이상이다. `axes-keys.json` 이 `SUB_AXIS_IDS` 19개·`TYPE_KEYS` 32개를 담고 `source_commit` 이 `bf5ee444` 로 시작한다. 두 파일의 뽑은 명령을 PR 본문에 적는다.
- [ ] V4: `git diff --stat epic/epic-20261115 -- apps packages` 출력이 비어 있다. 바뀐 파일이 `test/acceptance/epic-20261115/` 와 `integration_test/acceptance/epic-20261115/` 아래뿐이다(`git diff --stat epic/epic-20261115 -- test integration_test`).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(type-intro-pages-32 S4a 반복 1 findings `task_path_foreign` 과 같은 사정). 진입 웨이브의 QA task 를 TASK-0a 뒤에 하나 두어 여기로 모았다. TC 가 아홉이라 나누지 않는다.
- 테스트 계획은 회귀 기준·`axes-keys.json`·L 덤프를 시험 작성 task 가 뽑는다고 적었다. 회귀 기준은 ADR-0033 6절 경로가 엔지니어 소유라 TASK-0a 가 뽑았고, 나머지 둘은 QA 경로에 두어 이 task 가 뽑는다.
- 남은 위험: TC-007 머리 단언은 L 결과 가운데 반응 항목에 `FIXED_TRAIT_AXES` 축이 든 결과를 요구한다. 없으면 이 task 는 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 ADR-0033 N절 상류 확인 요청 첫째(반응 항목을 내는 성격 판정이 고쳐지지 않음)를 적는다. TC 를 건너뛰게 바꾸지 않는다.

### blocked 사유 (2026-11-15)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: FIXED_SYSTEMS·FIXED_TRAIT_AXES·judgment-golden 이 모두 비어(대조표 16행 전부 unverifiable) 옛 결과 픽스처를 만들 수 없고 TC-007 머리 단언이 설 수 없음 — task Notes 멈춤 조건, ADR-0033 N절 상류 확인 요청 첫째(반응 항목을 내는 성격 판정이 고쳐지지 않음) · 세션 701f8cbc-2d20-4b61-9efa-39ef05ace99c · 기록: ultra_run_one (2026-11-15)

### blocked 사유 (2026-11-16)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #626 (https://github.com/sean5940/crossfate/pull/626) · head e6ae7bd · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=e6ae7bdd tree=494b48ac299aa7103b29c0db67e97ffb7b03f6b3 tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-16)

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: 단위 시험 게이트의 `type-profiles.test.ts` beforeAll 이 10초 한도를 넘겨 실패함. 에픽 기준 커밋 0114bc05 에서도 같은 실패이고 부하 평균은 188~266이었음. 고칠 파일이 엔지니어 소유 앱 시험이라 QA task 범위 밖임 · 세션 a3bc68eb-b732-4fc5-b33b-a64c4df211bb · 기록: ultra_run_one (2026-11-16)
