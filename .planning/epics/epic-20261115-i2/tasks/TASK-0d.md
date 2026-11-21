<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: epic-20261115-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261115-i2-001, TC-epic-20261115-i2-002, TC-epic-20261115-i2-003, TC-epic-20261115-i2-004, TC-epic-20261115-i2-005, TC-epic-20261115-i2-006, TC-epic-20261115-i2-007, TC-epic-20261115-i2-008, TC-epic-20261115-i2-009]
decided-by: [ADR-0040]
input-docs:
  - .planning/epics/epic-20261115-i2/brief.md
  - .planning/epics/epic-20261115-i2/context/TASK-0d.md
  - .planning/epics/epic-20261115-i2/context/TASK-0a.md
  - .planning/epics/epic-20261115-i2/context/TASK-1.md
  - .planning/epics/epic-20261115-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 TC 아홉을 인수 테스트로 쓰고, env 시험과 `axes-keys.json` 을 두며, 1증분 인수 시험 TC-epic-20261115-002~009 를 이 증분 TC 로 옮긴 뒤 옛 시험을 지운다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 셋(001·004·005)에 배정해(`plan-qa-05`) 환경 확인 시험도 이 task 가 둔다.

- 연결되는 brief 능력 (Capability): AC-epic-20261115-i2-001~008 의 인수 테스트(테스트 계획 2절), 테스트 계획 4절 실행 환경과 5절 회귀 보존의 1증분 인수 시험 정리(ADR-0040 2.8 마지막 불릿).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 아홉이 시험 파일로 있고 TC-001·004 는 assertion 으로 red, `baseline: green` 인 TC-005~009 는 green 이다. CIC-0002 에 1증분의 실패 시험이 남지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트(TC 원문은 `context/TASK-1.md` 3절(TC-001·007·008·009)과 `context/TASK-2.md` 3절(TC-002~006), 공통 규칙과 실행 환경은 `context/TASK-0d.md`). TC 하나에 파일 하나(테스트 계획 1절 「파일」). 테스트 이름 앞머리에 TC-ID 를 둔다. 파일 이름은 INDEX 「TC 와 파일 배치」 표다.
    - `integration_test/acceptance/epic-20261115-i2/source-notes.test.ts`(TC-001, node)
    - `test/acceptance/epic-20261115-i2/personality-judgments.test.ts`(TC-002, node)
    - `test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts`(TC-003, node)
    - `integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts`(TC-004, node)
    - `integration_test/acceptance/epic-20261115-i2/structure.test.ts`(TC-005, node)
    - `test/acceptance/epic-20261115-i2/regression.test.ts`(TC-006, node)
    - `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`(TC-007, jsdom)
    - `test/acceptance/epic-20261115-i2/checkout-view.test.tsx`(TC-008, jsdom)
    - `test/acceptance/epic-20261115-i2/purchase-click.test.tsx`(TC-009, jsdom)
  - 시험 골든: `test/acceptance/epic-20261115-i2/__golden__/axes-keys.json`(`JUDGMENT_BASE_COMMIT` 판의 `SUB_AXIS_IDS`·`TYPE_KEYS`, 머리 칸 `source_commit`·`extracted_by`). 뽑는 스크립트와 판정 코드 경로 가드는 같은 디렉터리에 둔다(1증분 `test/acceptance/epic-20261115/__golden__/golden-write.ts`·`axes-keys.qextract.ts` 를 이어 쓰고 기준 커밋을 `JUDGMENT_BASE_COMMIT` 으로 바꾼다). 판정 골든·바꾸기 전 기준 넷과 L 은 TASK-0a 가 `apps/web/test-support/__fixtures__/` 에 둔 것을 읽기만 한다.
  - env 시험: `integration_test/acceptance/epic-20261115-i2/env.test.ts`(node), `test/acceptance/epic-20261115-i2/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `resultPageElement` 를 `sqliteD1()` 과 `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)` 로 렌더할 수 있다, `installGtagProbe`·`checkoutPageElement`·`observeSourceNotes` 를 import 할 수 있다.
  - 1증분 인수 시험 정리(ADR-0040 2.8): TC-epic-20261115-002~009 를 담은 파일(`test/acceptance/epic-20261115/judgments.test.ts`·`regression.test.ts`·`events.test.tsx`, `integration_test/acceptance/epic-20261115/result-screen.test.ts`·`structure.test.ts`)과 그것만 쓰던 도움·골든(`support/heads.ts`·`support/jsdom-legacy-results.ts`·`__golden__/legacy-judgment-results.json`·`legacy-judgment-results.qextract.ts` 등)을 지운다. 1증분 env 시험이 옛 L 경로를 단언하면 지우거나 새 상수로 고친다. TC-epic-20261115-001(`test/acceptance/epic-20261115/pillars.test.ts`)과 그것이 쓰는 파일은 그대로 둔다.
  - 공통 규칙에 맞추기: 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). 출처 줄 Key 다섯·`AUDIT_SYSTEM_ATTR` 단언은 TC-001·004 파일에만, 묶음 Key 셋 단언은 TC-004 파일에만 둔다(테스트 계획 1절 「Key」).
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유), 판정 골든·바꾸기 전 기준·L(TASK-0a 가 뽑았다), 판정이 바뀌어 달라질 앞 에픽 인수 시험 기대값(판정을 고치는 TASK-2 뒤 처리, INDEX N절 「앞 에픽 시험」).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, TC-epic-20261115-001, e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼·대조표·끌어낸 목록·판정 골든·바꾸기 전 기준·L·시험 도움 모듈이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`, `context/TASK-1.md` 3절, `context/TASK-2.md` 3절). TASK-0a 확인 기록(`impl/TASK-0a.md`)의 대조표 요약·근거 보기 단위·지금 이름.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261115-i2 integration_test/acceptance/epic-20261115-i2` 에서 TC-epic-20261115-i2-001·004 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. TC-epic-20261115-i2-005~009 는 승인된 테스트 계획의 `baseline: green` 이라 통과한다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: TC-epic-20261115-i2-002·003 은 TASK-0a 대조표에서 그 영역(성격, 재물·사업)에 `mismatch` 행이 있으면 assertion 으로 실패한다. 그 영역에 `mismatch` 가 없어 작성 시점에 green 이면 task 글로 green 을 허용하지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 사유에 「테스트 계획 TC-epic-20261115-i2-00x 에 `baseline: green` 이 필요하다(S3 테스트 계획 상류 결함, 테스트 계획 N절 `baseline: green` 판단 셋째)」 와 TASK-0a 대조표 요약을 적는다.
- [ ] V3: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). TC-001·004 의 머리 단언(대조표 상수 일치, 범위 안 행·픽스처 존재, L 꼴, Key 함수)은 통과하고 본문 단언(출처 줄 관측)에서 실패한다. PR 본문에 TC 별 첫 실패 단언 한 줄씩을 적는다.
- [ ] V4: `axes-keys.json` 이 `SUB_AXIS_IDS` 19개·`TYPE_KEYS` 32개를 담고 `source_commit` 이 `JUDGMENT_BASE_COMMIT` 과 같다. 뽑은 명령을 PR 본문에 적는다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-epic-20261115-002~009 를 이름 앞머리로 가진 시험이 0개이고 TC-epic-20261115-001 은 통과한다. 이 에픽 TC 001~004 밖의 실패가 epic root 에서도 실패하던 것인지 PR 본문에 파일별로 적는다.
- [ ] V5: `git diff --stat epic/epic-20261115-i2 -- apps packages` 출력이 비어 있다. 바뀐 파일이 `test/acceptance/` 와 `integration_test/acceptance/` 아래뿐이다(`git diff --stat epic/epic-20261115-i2`). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유라 엔지니어 PR 이 쓰면 `foreign_owned` 다(1증분 S4a 와 같은 사정). 진입 웨이브의 QA task 를 TASK-0a 뒤에 하나 두어 여기로 모았다. 자동 TC 가 아홉이라 TASK-0p 로 나누지 않는다.
- TC-007 머리 단언은 L 결과 가운데 반응 항목에 `TARGET_TRAIT_AXES` 축이 든 결과를 요구한다. 없으면 TC 를 건너뛰게 바꾸지 않고 테스트 계획대로 메시지를 싣고 실패하게 둔 채 `BLOCK_REASON=needs_human` 으로 멈춘다(ADR-0040 N절 「대상 판정 0개」). TASK-0a V5 (3) 이 먼저 잡는다.
- 1증분 시험 정리를 이 task 에 둔 까닭: ADR-0040 2.8 은 시험 작성 task 가 옮겨 쓰고 지우라고 했다. 옛 시험이 남으면 CIC-0002 에 1증분 기준(bf5ee444)·옛 Key·옛 L 경로를 단언하는 실패가 남는다.
- 남은 위험: TC-004·006 은 회귀 픽스처마다 결과 화면을 렌더해 길 수 있다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다(테스트 계획 4절).
