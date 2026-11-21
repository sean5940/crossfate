<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261116-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261116-i3-001, TC-epic-20261116-i3-002, TC-epic-20261116-i3-003, TC-epic-20261116-i3-004, TC-epic-20261116-i3-005, TC-epic-20261116-i3-006, TC-epic-20261116-i3-007, TC-epic-20261116-i3-008, TC-epic-20261116-i3-009, TC-epic-20261116-i3-010]
decided-by: [ADR-0049]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-0d.md
  - .planning/epics/epic-20261116-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 TC 열을 인수 테스트로 쓰고, 기존 인수 시험 가운데 기준 파일 칸·고칠 문장 위치를 단언하는 곳을 미리 고쳐 acceptance-diff.md 에 올린다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라서 이 QA task 가 쓴다. 테스트 계획이 integration 층을 TC 넷(001·004·006·007)에 배정해 테스트 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`). 자동 TC 가 열이고 모두 이 task 의 `authors` 다. 스무 개를 넘지 않아 TASK-0p 로 나누지 않는다.

- 연결되는 brief 능력 (Capability): AC-epic-20261116-i3-001~006 의 인수 테스트(테스트 계획 2절, 사본 `context/TASK-0d.md` 3절), 테스트 계획 5절 회귀 보존 가운데 기존 인수 시험 고치기(ADR-0049 2.6).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 열이 시험 파일로 있고 TC-001·004·007·008 은 assertion 으로 red, `baseline: green` 인 TC-002·003·005·006·009·010 은 green 이다. 기존 인수 시험은 TASK-0a 의 새 기준 파일에서 통과하고 고친 시험은 `acceptance-diff.md` 에 올라 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): TC 원문·공통 규칙은 `context/TASK-0d.md` 2·3절이다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 인수 테스트(새 파일, 이 에픽 디렉터리 `epic-20261116-i3`):
    - `test/acceptance/epic-20261116-i3/regression.test.ts`(TC-002·003, node, 파일마다 `currentSubtypeRegression()` 한 번)
    - `test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`(TC-005, node)
    - `integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts`(TC-006, node)
    - `test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx`(TC-009, jsdom)
    - `test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx`(TC-010, jsdom)
    - `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`(TC-001, node)
    - `integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`(TC-004, node)
    - `integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`(TC-007, node)
    - `test/acceptance/epic-20261116-i3/calc-start.test.tsx`(TC-008, jsdom)
  - 공통 도움(새 파일): 두 루트의 `epic-20261116-i3/support/`. 픽스처 결과 F 도움·표본 유형별 인원 셈·GA4 대역 머리 단언·`overlapGroups`. 앞 증분 `epic-20261116-i2/support/` 의 같은 이름 도움이 있으면 읽고 새로 둔다(i2 디렉터리 파일을 고치지 않는다).
  - env 시험: `integration_test/acceptance/epic-20261116-i3/env.test.ts`(node), `test/acceptance/epic-20261116-i3/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `resultPageElement` 를 `sqliteD1()` 과 픽스처 결과 F 로 렌더할 수 있다, `installGtagProbe`·`checkoutPageElement`·`observeSubtypeScreen`·`birthPageElement`·`typePageUxKey`·`reactionKeysOfResult` 를 import 할 수 있다.
  - 기존 인수 시험 미리 고치기(ADR-0049 2.6, `context/TASK-0d.md` 4절 규칙): TASK-0a 가 새 기준 파일을 뽑아 기존 시험의 기준이 바뀌는 곳을 먼저 찾는다. 고칠 곳은 (1) 기준 파일 칸(`subtype-regression-base.json`, `acceptanceTestSha256`·`sourceCommit`·`typePageMeta`)을 읽고 앞 증분 TC 를 단언하던 시험(i2 의 `regression.test.ts`·`node-pin-and-share-hash.test.ts` 등)과 (2) `ANALYTICS_EVENT_PARAMS`·`AnalyticsEventParamMap` 을 통째로 견주는 시험(`calc_start` 한 칸을 더해 견주게, 기존 칸 기대값은 그대로)이다. 항목 수·묶음 모양·문구 단언은 바꾸지 않는다. 고친 시험이 없으면 「해당 없음」 이다.
  - 변경 목록: 고친 시험마다 `.planning/epics/epic-20261116-i3/acceptance-diff.md`(TASK-0a 가 머리 줄만 있게 만든 표)에 `시험 파일 | 시험 이름 | B 와 달라진 기대값 | 갈래(i3-002) | 증거(비움)` 한 줄을 더한다. B 에서 이미 red 인 시험(TASK-0a 확인 6)은 고치지 않고 `pre-red` 행과 증거 경로로 올린다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유), 기준 파일·덤프 스크립트(TASK-0a), 이 task 시점에 아직 글이 바뀌지 않는 유형 페이지·세부형 문장 시험의 기대값(TASK-2·3 이 문장을 쓰기 전에는 바뀌지 않는다. 그 시험이 TASK-2·3 에서 새로 깨지면 그 task 가 `needs_test_fix` 로 멈춘다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, e2-e3-54-23 배포 전제 TC, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(스텁·시험 도움·새 기준 파일이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`). TASK-0a 확인 기록(`impl/TASK-0a.md`)의 지금 이름과 값(`birthPageElement` 인자 꼴, 동의 허용 저장 함수 이름, 유형 페이지 메타 생성 함수, 영어 유형 페이지에 없는 요소 목록, `buildResultReading` 이 `zz` 를 받는지), `impl/type-page-fix-targets.json`.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i3` 에서 TC-epic-20261116-i3-001·004·007·008 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. TC-002·003·005·006·009·010 은 승인된 테스트 계획의 `baseline: green` 이라 통과한다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 파일 머리 단언(TC-001 의 `overlapGroups` 거짓 통과 방지, TC-004 의 `REG`·21개 요소, TC-007 의 표본 604·`reactionKeysOfResult.length`, TC-008 의 `sanitizeEventParams`·GA4 대역 1건)은 통과한다. 다른 task 몫 값(`typePageUxKey` 출력, 새 문장)을 머리 단언이 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: baseline TC 가 거짓 통과하지 않는다. TC-003 머리 단언 (마)(기준 사본에서 한 칸씩 바꾸면 해당 diff 가 빈 목록이 아님, 열 가지)·TC-006 머리 단언(`changedAcceptanceTests` 거짓 통과 사본 셋)·TC-009·010 의 GA4 대역 머리 단언(`trackEvent('result_section_view', …)` 1건)이 그 파일에서 돈다. TC-001·003 의 `undivided`·`axis-only` 갈래 대조가 그 갈래 픽스처가 있을 때 실제로 견준다(갈래별로 견준 픽스처 수를 PR 본문에 적는다). TC-008 은 (가)~(바) 여섯 경우를 모두 담는다. TC-005 는 `process.platform` 이 `linux` 이면 해시 견줌을 건너뛰지 않고 늘 견준다.
- [ ] V4: 기존 인수 시험 미리 고치기가 동작을 바꾸지 않는다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 에서 고친 시험이 고치기 전과 같은 통과·실패 결과다(TASK-0a 가 머지된 epic root 에서 통과하던 시험은 통과). PR 본문에 고친 파일·줄과 고치기 전후 단언을 적고 `acceptance-diff.md` 의 `시험 파일` 집합이 `git diff --name-only epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리(`epic-20261116-i3`)를 뺀 목록과 같음을 적는다. 고칠 곳이 없으면 「해당 없음」 이다.
- [ ] V5: `git diff --stat epic/epic-20261116-i3 -- apps packages .github` 출력이 비어 있다. 바뀐 파일이 `test/acceptance/`·`integration_test/acceptance/` 아래와 `.planning/epics/epic-20261116-i3/acceptance-diff.md` 뿐이다(`git diff --stat epic/epic-20261116-i3`). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 테스트 계획 4절은 작성 순서를 baseline TC(002·003·005·006·009·010) 먼저, red TC(001·004·007·008) 나중으로 정했다. 한 PR 안에서 그 순서로 쓴다.
- TC-004·007·008 이 이 task 시점에 green 이면 TASK-0a 가 스텁이 아니라 실제를 구현한 것이다. TC-001 이 green 이면 겹침이 이미 없거나 `TYPE_PAGE_FIXES` 가 채워진 것이다(앞 증분이 값을 비워 두고 병합했는지 TASK-0a 확인 2). 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 겹침 수 0 이면 CR 로 TC-001 에 `baseline: green` 을 달게 한다(테스트 계획 N절).
- `acceptance-diff.md` 와 `apps/web/test-support/` 는 엔지니어 소유 경로일 수 있다. 이 task 가 쓰지 못하면(`foreign_owned`) 고친 시험 목록을 PR 본문에 적고 `BLOCK_REASON=needs_human` 으로 멈춘다. 계획 시점에 Product `pipeline.yaml` 을 읽지 못해 소유를 확인하지 못했다.
- 남은 위험: TC-001·003 은 604명 표본을 여러 번 계산하고 TC-001·004 는 유형 페이지 64장을 렌더하고 TC-007 은 604 결과를 저장소에 넣어 세 문맥으로 반응 요청을 보낸다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다. 앞 증분 시험(i2 TC-005·007)과 이 증분 TC-001·005 가 같은 것을 두 번 본다. 이 계획은 앞 증분 시험을 고치지 않고 두며 새 시험이 이 증분 기준을 본다.
