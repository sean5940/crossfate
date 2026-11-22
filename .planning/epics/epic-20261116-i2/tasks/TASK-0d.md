<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261116-i2-001, TC-epic-20261116-i2-002, TC-epic-20261116-i2-003, TC-epic-20261116-i2-004, TC-epic-20261116-i2-005, TC-epic-20261116-i2-006, TC-epic-20261116-i2-007, TC-epic-20261116-i2-008, TC-epic-20261116-i2-009]
decided-by: [ADR-0045]
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
  - .planning/epics/epic-20261116-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 TC 아홉을 인수 테스트로 쓰고, 기존 인수 시험의 반응 항목·`variant`·유형 페이지 문장 단언을 새 규칙을 받는 꼴로 미리 고친다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라서 이 QA task 가 쓴다. 테스트 계획이 integration 층을 TC 넷(001·002·004·005)에 배정해 테스트 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`). 자동 TC 가 아홉이고 모두 이 task 의 `authors` 다. 스무 개를 넘지 않아 TASK-0p 로 나누지 않는다.

- 연결되는 brief 능력 (Capability): AC-epic-20261116-i2-001~008 의 인수 테스트(테스트 계획 2절, 사본 `context/TASK-0d.md` 3절), 테스트 계획 5절 회귀 보존 가운데 기존 인수 시험 고치기(ADR-0045 2.6).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 아홉이 시험 파일로 있고 TC-001·002·003·004·005 는 assertion 으로 red, `baseline: green` 인 TC-006·007·008·009 는 green 이다. 기존 인수 시험은 TASK-0a 의 스텁에서도 TASK-1~3 뒤에도 통과하는 꼴이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): TC 원문·공통 규칙·파일 배치 원칙은 `context/TASK-0d.md` 2·3·4절이다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 인수 테스트(새 파일):
    - `test/acceptance/epic-20261116-i2/regression.test.ts`(TC-006, node)
    - `test/acceptance/epic-20261116-i2/node-pin-and-share-hash.test.ts`(TC-007, node)
    - `integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts`(TC-008, node)
    - `test/acceptance/epic-20261116-i2/result-checkout-events.test.tsx`(TC-009, jsdom)
    - `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts`(TC-001, node)
    - `integration_test/acceptance/epic-20261116-i2/reaction-save.test.ts`(TC-002, node)
    - `test/acceptance/epic-20261116-i2/reaction-view-events.test.tsx`(TC-003, jsdom)
    - `integration_test/acceptance/epic-20261116-i2/tally-by-subtype.test.ts`(TC-004, node)
    - `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts`(TC-005, node)
  - 공통 도움(새 파일): 두 루트의 `epic-20261116-i2/support/` 에 둔다. 픽스처 결과 F(`subtypeKindFixtures()` 를 `createResult` 로 `sqliteD1()` 에 넣고 F 머리 단언을 하는 도움)·표본 유형별 인원 셈·GA4 대역 머리 단언·`overlapGroups`. 변경 목록 파일 `test/acceptance/epic-20261116-i2/support/changed-expectations.json`(처음엔 빈 배열, 고친 시험마다 한 줄. 계획 시점 경로 사유는 `context/TASK-0d.md` 1절). 기준 파일·시험 도움 모듈(`apps/web/test-support/subtype-*.ts`)은 TASK-0a 가 둔 것을 읽기만 한다.
  - env 시험: `integration_test/acceptance/epic-20261116-i2/env.test.ts`(node), `test/acceptance/epic-20261116-i2/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `resultPageElement` 를 `sqliteD1()` 과 픽스처 결과 F 로 렌더할 수 있다, `installGtagProbe`·`checkoutPageElement`·`observeSubtypeScreen`·`typePageUxKey` 를 import 할 수 있다.
  - 기존 인수 시험 미리 고치기(ADR-0045 2.6 의 1~4, `context/TASK-0d.md` 4절 규칙): 고친 시험은 스텁일 때와 실제 규칙일 때 모두 통과해야 한다.
    1. 반응 항목: `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` 101행(`selectReactionItemsFor` 로 고른 항목의 출처로 찾기), 그리고 `selectReactionItems`·`pickReactionItems` 로 화면·API 의 반응 항목을 만들어 견주는 시험(`integration_test/acceptance/epic-20261116/reaction-items.test.ts`, `epic-20261115-i2/structure.test.ts`, `result-expectation-gap/head-checks.ts`·`page-content.test.ts`·`page-order.test.ts`, `test/acceptance/e2-e3-54-23/support/task7-support.ts`, `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`, `test/acceptance/result-expectation-gap/reaction-*.test.tsx`)을 훑어 `axis-only` 결과의 마지막 반응 항목 글·키나 「특징 문장 앞 n 개」 를 그대로 단언한 곳만 고친다. 앞 증분의 `axis-only` 단언(`axis-only` 는 세부형 항목 0개이고 `variant` 없음)도 이 목록에 든다. 항목 수(3~4)·묶음 모양·문구 단언은 바꾸지 않는다.
    2. `trait_feedback` `variant` 단언: `variant` 는 그 항목 출처에 `variantOfSource` 가 값을 내면 그 결과의 세부형 코드, 아니면 없음으로 견준다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES` 를 통째로 견주는 시험은 `variant` 허용 값을 `SUBTYPE_CODES`(TASK-0a 가 넓혔다)로 견주고 `reaction_view` 를 더해 견준다.
    3. 유형 페이지 문장: `impl/type-page-fix-targets.json` 의 위치 문장을 리터럴로 단언한 시험을 `typePageSentences` 에서 읽는 꼴로 고친다. 위치 밖 문장 단언은 건드리지 않는다.
    4. 공유 그림 해시 단언: 기준 파일을 읽는 앞 증분 시험은 새 기준(TASK-0a 가 뽑은 것)과 견주는 꼴이라 기대값을 바꿀 것이 없다. 바뀌었으면 고치지 않고 멈춘다.
    - 고친 시험 파일마다 `changed-expectations.json` 에 `{ path, acs, reason }` 한 줄을 더한다(`acs` 는 `AC-epic-20261116-i2-001` 또는 `AC-epic-20261116-i2-005`). 고친 시험이 이 두 AC 밖이면 TC-008 이 실패하므로 멈추고 `discoveries` 에 적는다.
  - 공통 규칙에 맞추기: 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). `typePageUxKey` 단언은 TC-005 파일에만 둔다. `baseline: green` 파일(TC-006·007·008·009)에는 F 머리 단언과 세부형 항목·`variant`·`reaction_view` 를 요구하는 머리 단언을 두지 않는다. 「없으면 실패」 전제는 `throw` 가 아니라 `expect` 단언으로 쓴다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유), 기준 파일·덤프 스크립트(TASK-0a), 이 task 시점에 아직 글이 바뀌지 않는 유형 페이지·세부형 문장 시험의 기대값(TASK-2·3 이 문장을 쓰기 전에는 바뀌지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, e2-e3-54-23 배포 전제 TC, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(`selectReactionItemsFor` 스텁·`typePageFixTargets`·`typePageSentences`·`typePageOverlaps`·`tallyReactionsBySubtype` 스텁·시험 도움·새 기준 파일이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`). TASK-0a 확인 기록(`impl/TASK-0a.md`)의 지금 이름과 값, `impl/type-page-fix-targets.json`.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261116-i2 integration_test/acceptance/epic-20261116-i2` 에서 TC-epic-20261116-i2-001·002·003·004·005 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. TC-006·007·008·009 는 승인된 테스트 계획의 `baseline: green` 이라 통과한다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). F 머리 단언(`subtypeKindFixtures()` 의 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 같음·갈래 대조·`subtype-trait` 1개 이상·`axis-only` 2개 이상), TC-001 머리 단언(`ITEM_KEY_PATTERN`·거짓 통과 방지 `others` 에서 세부형을 뺀 사본), TC-004 머리 단언(기대 표 항목 키 5개 이상), TC-005 머리 단언(Key 상수 일치·겹침 묶음 1 이상·`overlapGroups` 거짓 통과 방지)은 통과한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: baseline TC 가 거짓 통과하지 않는다. TC-006 머리 단언 (라)(기준 사본 여덟에서 한 칸씩 바꾸면 해당 diff 가 빈 목록이 아님)·TC-008 머리 단언(`changedAcceptanceTests` 거짓 통과 사본 셋)·TC-009 의 GA4 대역 머리 단언(`trackEvent('result_section_view', …)` 1건)이 그 파일에서 돈다. TC-001·002·005 의 `axis-only`·`undivided` 갈래 대조가 그 갈래 픽스처가 있을 때 실제로 견준다(갈래별로 견준 픽스처 수를 PR 본문에 적는다). TC-003 은 (가)~(바) 여섯 경우를 모두 담는다.
- [ ] V4: 기존 인수 시험 미리 고치기가 동작을 바꾸지 않는다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i2/**'` 에서 고친 시험이 고치기 전과 같은 통과·실패 결과다(TASK-0a 가 머지된 epic root 에서 통과하던 시험은 통과). PR 본문에 고친 파일·줄과 고치기 전후 단언을 적고 `changed-expectations.json` 의 `path` 집합이 `git diff --name-only epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리(`epic-20261116-i2`)를 뺀 목록과 같음을 적는다. 고칠 곳이 없는 항목은 「해당 없음」 으로 적는다.
- [ ] V5: `git diff --stat epic/epic-20261116-i2 -- apps packages .github` 출력이 비어 있다. 바뀐 파일이 `test/acceptance/` 와 `integration_test/acceptance/` 아래뿐이다(`git diff --stat epic/epic-20261116-i2`). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 테스트 계획 4절은 작성 task 를 TC-006~009 먼저, TC-001~005 나중으로 순서를 정했다. 이 계획은 lite 상한(게이트 밖 task 다섯)과 진입 웨이브 번호 규칙 때문에 한 task 로 묶었다. 한 PR 안에서 baseline 파일을 먼저 쓰고 red TC 를 이어 쓴다.
- TC-001·002·003 이 이 task 시점에 green 이면 TASK-0a 가 `selectReactionItemsFor` 를 스텁으로 두지 않고 실제 규칙을 구현한 것이다. 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다. TC-005 가 green 이면 겹침이 이미 없거나 TASK-0a 가 `TYPE_PAGE_FIXES` 를 채운 것이니 같은 방식으로 멈춘다. TC-004 가 green 이면 TASK-0a 의 집계 스텁이 실제가 된 것이다.
- 후보 고르기 규칙은 ADR-0045 2.1 이고 TASK-0a 가 `impl/TASK-0a.md` 에 둘째 규칙을 적었으면 TC-001·002·003 이 그 규칙을 따른다(시험은 `others` 를 직접 훑어 낸다).
- 변경 목록 파일을 `test/acceptance/epic-20261116-i2/support/` 에 둔 것은 테스트 계획과 다르게 정한 것이다(`context/TASK-0d.md` 1절). 사람은 S4a 승인 때 이 경로가 받아들여지는지 본다.
- 남은 위험: TC-001·006 은 604명 표본을 여러 번 계산하고 TC-002·003·005·006 은 픽스처·유형 페이지를 로캘·문맥마다 렌더해 길 수 있다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정한다. `currentSubtypeRegression()` 은 파일마다 한 번만 부른다. 이 계획 시점에 알 수 없는 앞 에픽 시험(문장 글을 글자로 단언한 곳)이 TASK-2·3 에서 새로 깨지면 그 task 가 `needs_test_fix` 로 멈춘다. 고칠 위치를 `type-page-fix-targets.json` 으로 미리 알아 이 task 에서 먼저 고치는 것이 그 위험을 줄인다.
