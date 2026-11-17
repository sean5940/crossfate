<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: age-limit-off
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-age-limit-off-001, TC-age-limit-off-002, TC-age-limit-off-003, TC-age-limit-off-004, TC-age-limit-off-005, TC-age-limit-off-006, TC-age-limit-off-007]
decided-by: [ADR-0036]
input-docs:
  - .planning/epics/age-limit-off/brief.md
  - .planning/epics/age-limit-off/context/TASK-0d.md
  - .planning/epics/age-limit-off/context/TASK-0a.md
  - .planning/epics/age-limit-off/context/TASK-1.md
  - .planning/epics/age-limit-off/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-age-limit-off-TASK-0d-088f1e6c0444
---

# TASK-0d: 테스트 계획의 TC 일곱을 인수 테스트로 쓰고 이 에픽 전 판에서 골든 셋을 뽑으며, 시험 환경을 확인하는 env 시험을 두고, 나이 문장 변경으로 빨개질 epic-20261102 약관·처리방침 골든 TC 둘에 준비 줄을 더한다

## 1. 목적

인수 시험 경로는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 다섯(001·003·004·006·007)에 배정했고(`plan-qa-05`) 공유 설정 파일을 두지 않는 저장소라(테스트 계획 4절) 환경 확인 시험도 이 task 가 둔다. 테스트 계획 5절의 앞 에픽 골든 TC 처리도 QA 소유 시험이라 엔지니어 task 보다 앞인 이 task 가 한다.

- 연결되는 brief 능력 (Capability): AC-age-limit-off-001~007 의 인수 테스트, REQ-age-limit-off-004 의 회귀 보존(테스트 계획 5절, epic-20261102 TC-018·040).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 테스트 계획의 자동 TC 일곱이 시험 파일로 있고 모두 assertion 으로 red 다. TASK-2 가 약관 나이 문장을 지울 때 epic-20261102 골든 TC 둘이 그 변화를 결함으로 읽지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md` 4절과 `context/TASK-2.md` 4절, 공통 규칙은 `context/TASK-0d.md` 1절). 파일 배치는 `context/TASK-0d.md` 4절 표 그대로다: `integration_test/acceptance/age-limit-off/task1-gate.test.ts`(001)·`task1-revert.test.tsx`(003, jsdom)·`task2-legal.test.ts`(004)·`task2-tally.test.ts`(006)·`task2-checkout.test.ts`(007), `test/acceptance/age-limit-off/task1-en-form.test.tsx`(002)·`task1-ga4.test.tsx`(005). 테스트 이름 앞머리에 TC-ID 를 둔다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 구현 task 와 TASK-0a 가 채운 값만 견준다.
  - 골든 셋: `integration_test/acceptance/age-limit-off/__golden__/under-age-before.json`·`legal-before.json`·`luck-deep-checkout-before.ko.json` 과 그것을 뽑는 추출 스크립트(같은 디렉토리). 원천 커밋과 뽑는 방법은 `context/TASK-0d.md` 1절 「S4a 주(골든)」 다.
  - 시험 상수: TC-003 `LEGACY_UNDER_AGE_TEST_FILES` 는 `impl/TASK-0a.md` 의 (바) 목록에서, 그룹 참여 Key 상수 `GROUP_JOIN_BIRTH_FIELD`·`GROUP_JOIN_SUBMIT` 과 세 제출 진입점 이름은 `impl/TASK-0a.md` 의 (가)와 `context/TASK-0d.md` 2절 「S4a 가 본 진입점」 에서 옮긴다.
  - env 시험: `integration_test/acceptance/age-limit-off/env.test.ts`(node), `test/acceptance/age-limit-off/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다(TC-ID 를 쓰지 않는다). 보는 것은 `context/TASK-0d.md` 4절 끝 문단이다.
  - epic-20261102 골든 TC 둘의 준비 줄: `test/acceptance/epic-20261102/golden-unchanged.test.tsx`(TC-epic-20261102-018)·`golden-changed.test.tsx`(TC-epic-20261102-040). 규칙은 `context/TASK-0d.md` 3절 「S4a 주」 다. 단언과 `__golden__/` 파일은 바꾸지 않는다.
- 명시적 제외 (non-goals): 구현 코드(`apps/`·`scripts/`, 엔지니어 소유). epic-20261102 골든 JSON 파일과 그 두 TC 의 단언. 그 밖의 앞 에픽 인수 시험(테스트 계획 5절의 나머지 줄은 「그대로」 다). `legal-sentences.ts`(S4a 가 본 범위에서 나이 문장이 없다. 있으면 같은 PR 에서 그 항목만 고치고 PR 본문에 적는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): epic-20261102 골든 TC 둘의 지금 통과(준비 줄을 더한 뒤에도 이 에픽 전 판에서 green 이어야 한다), 앞 에픽 GA4·결제 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼이 있어야 시험이 컴파일되고, 공용 값과 `LEGAL_AGE_PHRASES` 와 확인 기록이 있어야 머리 단언과 준비 줄을 쓸 수 있다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절과 N절 상류 확인 2·3. 원문은 `context/TASK-0d.md`·`context/TASK-1.md` 4절·`context/TASK-2.md` 4절.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/age-limit-off integration_test/acceptance/age-limit-off` 에서 TC-age-limit-off-001~007 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError` 로 실패하는 TC 가 0개다(승인된 테스트 계획에 `baseline: green` TC 는 없다). env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 일곱이 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(`ageOnKst` 픽스처 나이, `AGE_LIMIT_OFF_UX_KEYS`, `AGE_GATE_CHECKPOINTS` 셋 이상, `LEGAL_AGE_CLAUSE_EN`·`LEGAL_AGE_PHRASES` 원천 확인, `MINOR_CANCEL_NOTICE_KO` 가 골든에 한 번, `CHILD_AGE_LIMIT`·`PAYMENT_START_ROW_PRODUCTS`·`PAYMENT_START_MEASURABLE`, 골든 `source_commit`)은 통과하고 본문 단언에서 실패한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: 골든 셋의 `source_commit` 이 `git merge-base origin/main origin/epic/age-limit-off` 출력과 같고, 같은 원천 커밋에서 두 번 뽑은 결과가 바이트까지 같다(`plan-qa-09`). PR 본문에 두 번 뽑은 명령과 비교 결과를 적는다. `under-age-before.json` (나)의 반환값 넷에 결과 아이디가 없다.
- [ ] V4: `corepack pnpm test test/acceptance/epic-20261102` 의 실패가 0 이다(이 PR 판, 즉 나이 문장을 지우기 전에도 준비 줄을 단 TC-018·040 이 green). `git diff epic/age-limit-off -- test/acceptance/epic-20261102` 가 두 시험 파일의 준비 줄(나이 문장을 빼는 함수와 그 호출)만 보이고 `expect` 줄과 `__golden__/` 의 변경이 0 이다. `git diff --stat epic/age-limit-off -- apps scripts` 출력이 비어 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유다(type-intro-pages-32 S4a 반복 1 findings `task_path_foreign`). TC 가 일곱이라 TASK-0p 로 나누지 않는다.
- TC-018·040 준비 줄을 이 task 에 둔 까닭: 테스트 계획 N절 상류 확인 3 의 세 선택지 가운데 첫째(나이 문장을 바꾸는 task 가 골든을 다시 쓴다)는 엔지니어 TASK-2 가 QA 소유 골든을 고쳐야 해 `scope_violation` 이다. 둘째(견줌에서 나이 문장을 빼는 준비 줄)는 기대값을 고치지 않아 「답이 오기 전에는 기대값을 고치지 않는다」 를 지킨다. 사람이 다른 답을 주면 INDEX N절 열린 점대로 다시 계획한다.
- TC-003 골든 (다) 「선택자」 해석은 `context/TASK-0d.md` 1절 「S4a 주(골든)」 다. 원천 커밋에 안내 요소를 찾는 인수 시험이 없어 `#birth-error` 를 적는다.
- TC-003 (2) 는 `LEGACY_UNDER_AGE_TEST_FILES` 를 자식 vitest 로 돌린다. S4a 가 본 목록은 `apps/web/lib/__tests__/parse.test.ts` 하나다. `impl/TASK-0a.md` 가 다르면 그 기록을 따르고, 기록이 없으면 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 남은 위험: TC-002·003 의 폼 렌더는 `BirthForm` 이 `minAge` prop 을 받기 전(TASK-1 전)에도 컴파일되어야 한다. prop 을 넘기는 쪽은 TASK-0a 스텁이 정한 시그니처가 아니라 페이지 진입점(`birthPageElement` 류)을 쓰면 타입 오류를 피한다. 진입점이 없어 폼을 직접 렌더해야 하면 `minAge` 를 넘기는 줄 때문에 TASK-1 전에는 타입 오류가 날 수 있다. 그때는 V1 의 「타입 오류 0」 을 지키도록 진입점을 고르고 PR 본문에 적는다.
