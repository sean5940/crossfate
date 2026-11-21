<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261116-001, TC-epic-20261116-002, TC-epic-20261116-003, TC-epic-20261116-004, TC-epic-20261116-005, TC-epic-20261116-006, TC-epic-20261116-007, TC-epic-20261116-008]
decided-by: [ADR-0039]
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/context/TASK-0d.md
  - .planning/epics/epic-20261116/context/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 TC 여덟을 인수 테스트로 쓰고 env 시험을 두며, 앞 에픽 인수 시험의 `trait_feedback` 매개변수 통째 단언과 반응 항목 고르기 단언을 새 규칙을 받는 꼴로 고친다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다(Product `pipeline.yaml` `owns.qa.source`). 그래서 lite 에서 TASK-0a 가 맡던 인수 테스트 작성을 이 QA task 가 맡는다. 테스트 계획이 integration 층을 TC 다섯(001·002·003·005·006)에 배정해(`plan-qa-05`) 환경 확인 시험도 이 task 가 둔다.

- 연결되는 brief 능력 (Capability): AC-epic-20261116-001~008 의 인수 테스트(테스트 계획 2절), 테스트 계획 4절 실행 환경, 5절 회귀 보존 가운데 앞 에픽 `trait_feedback` 단언과 반응 항목 단언 고치기(ADR-0039 2.9).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 여덟이 시험 파일로 있고 TC-001·002·003·005·006·007 은 assertion 으로 red, `baseline: green` 인 TC-004·008 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 테스트: TC 원문은 `context/TASK-3.md` 2절, 공통 규칙·실행 환경·파일 배치는 `context/TASK-0d.md` 2·3·4절이다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다.
    - `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts`(TC-001, node)
    - `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`(TC-002, node)
    - `integration_test/acceptance/epic-20261116/subtype-overlap.test.ts`(TC-003, node)
    - `test/acceptance/epic-20261116/regression.test.ts`(TC-004, node)
    - `integration_test/acceptance/epic-20261116/determinism.test.ts`(TC-005, node)
    - `integration_test/acceptance/epic-20261116/reaction-items.test.ts`(TC-006, node)
    - `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx`(TC-007, jsdom)
    - `test/acceptance/epic-20261116/result-checkout-events.test.tsx`(TC-008, jsdom)
  - 공통 도움: 픽스처 결과 F(바탕 `subtypeKindFixtures()`. L 을 `seedLegacyResults(db, LEGACY_SUBTYPE_RESULTS_PATH)` 로, N 을 기존 저장 메서드로 넣고 F 머리 단언을 하는 도움. 머리 단언은 시험이 `{ subtypeSentences: false }` 읽기에서 직접 낸 갈래와 `kind` 칸의 대조, `subtype-trait`·`axis-only` 갈래 각각 하나 이상을 담는다)와 표본 유형별 인원 셈(나눌 수 있는·없는 대유형 가르기)은 두 루트의 `epic-20261116/support/` 에 둔다. 기준 파일·옛 결과 덤프·시험 도움 모듈(`apps/web/test-support/subtype-*.ts`)은 TASK-0a 가 둔 것을 읽기만 한다.
  - env 시험: `integration_test/acceptance/epic-20261116/env.test.ts`(node), `test/acceptance/epic-20261116/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `resultPageElement` 를 `sqliteD1()` 과 픽스처 결과 F 로 렌더할 수 있다, `installGtagProbe`·`checkoutFlowScreenElement`·`observeSubtypeScreen` 을 import 할 수 있다.
  - 앞 에픽 인수 시험 고치기 1(`trait_feedback`, ADR-0039 2.9, 테스트 계획 5절): `trait_feedback` 의 사용자 정의 매개변수 키나 값을 통째로 견주는 단언(`test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` 133행, `test/acceptance/e2-e3-54-23/` 의 `task7-events.test.tsx`·`task7-result-flow.test.tsx` 가운데 해당하는 것)을 `axis`·`value` 는 그대로 견주고 `variant` 는 그 항목 출처에 `variantOfSource` 가 값을 내면 그 결과의 세부형 코드, 아니면 없음으로 견주게 고친다. 그 단언이 보던 AC 의 뜻은 바꾸지 않는다.
  - 앞 에픽 인수 시험 고치기 2(반응 항목 고르기, ADR-0039 2.9, 테스트 계획 5절 둘째 줄): 화면이나 반응 API 가 고르는 반응 항목을 `pickReactionItems` 로 만들어 견주는 자리를 `selectReactionItems` 로 바꾼다. 파일 목록은 `context/TASK-0d.md` 7절이다. 창작자 문맥 성격 설명 본문을 「특징 문장에서 앞 n 개를 뺀 나머지」 로 단언한 곳이 있으면 「특징 문장에서 반응 항목에 든 문장을 뺀 나머지」(`personalityBodySentences`)로 바꾼다. 항목 수(3~4)·묶음 모양·문구 단언과 `pickReactionItems` 함수 자체의 규칙을 보는 단언은 바꾸지 않는다.
  - 공통 규칙에 맞추기: 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다(`plan-qa-07`). `subtypeUxKey` 단언은 TC-002 파일에만 둔다. `baseline: green` 파일(TC-004·008)에는 F 머리 단언과 세부형 문장·묶음·`variant` 를 요구하는 머리 단언을 두지 않는다. TC-001·003·005 파일은 F·기준 파일·옛 결과 덤프를 읽지 않는다. 「없으면 실패」 전제는 `throw` 가 아니라 `expect` 단언으로 쓴다(`context/TASK-0d.md` 4절).
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유), 기준 파일·옛 결과 덤프 뽑기(TASK-0a), 세부형 문장으로 글이 달라질 앞 에픽 인수 시험 기대값(TASK-3 뒤 처리, INDEX N절 「앞 에픽 시험」).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼·`SUBTYPE_SPEC`·`SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES`·`selectReactionItems`·`subtypeKindFixtures`·기준 파일·옛 결과 덤프·시험 도움 모듈이 있어야 시험이 컴파일되고 머리 단언이 선다).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`, `context/TASK-3.md` 2절). TASK-0a 확인 기록(`impl/TASK-0a.md`)의 지금 이름과 `reach` 값.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261116 integration_test/acceptance/epic-20261116` 에서 TC-epic-20261116-001·002·003·005·006·007 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. TC-epic-20261116-004·008 은 승인된 테스트 계획의 `baseline: green` 이라 통과한다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). F 머리 단언(`subtypeKindFixtures()` 의 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 같음·코드 집합이 `SUBTYPE_CODES`, 갈래 대조, `subtype-trait`·`axis-only` 각각 하나 이상, L `TYPE_KEYS.length` 행·`inputId`, L ∪ N)과 TC-001 머리 단언(`typeCodeOf` 서로 다름 포함), TC-002 의 Key 단언·공용에만 있는 문장 머리 단언, TC-003 머리 단언 (가)·(다), TC-005 의 「서로 다른 세부형 코드 수가 `TYPE_KEYS.length` 보다 크다」 머리 단언, TC-006 의 `ITEM_KEY_PATTERN`·`diffUnchangedReactions` 거짓 통과 머리 단언은 통과한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다. `context/TASK-0d.md` 4절 「TASK-0d 시점」 칸과 다르면 그 까닭을 적는다.
- [ ] V3: TC-epic-20261116-004 가 거짓 통과하지 않는다. 머리 단언 (라)(기준 사본 여덟에서 한 칸씩 바꾸면 `diffOutsideSubtype` 가 빈 목록이 아님. `subAxisIds` 하나 빼기와 `typeKeys` 두 자리 맞바꾸기 포함)가 그 파일에서 돈다. TC-epic-20261116-008 의 GA4 대역 머리 단언(`trackEvent('result_section_view', …)` 1건)이 돈다. TC-002·006 의 `axis-only`·`undivided` 갈래 대조(`diffUndivided`·`diffUnchangedReactions`·기준 파일과 화면 대조)가 그 갈래 픽스처가 있을 때 실제로 견준다(갈래별 견준 픽스처 수를 PR 본문에 적는다. 앞 판 셈으로 `undivided` 는 셋). TC-007 은 (가)~(라) 네 경우를 모두 담는다((다)는 `axis-only` 갈래 결과).
- [ ] V4: `corepack pnpm test test/acceptance/epic-20261115-i2 test/acceptance/e2-e3-54-23 test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap integration_test/acceptance/epic-20261115-i2 integration_test/acceptance/e2-e3-54-23` 에서 고친 시험이 고치기 전과 같은 통과·실패 결과다(TASK-0a 가 머지된 epic root 에서 통과하던 시험은 통과). PR 본문에 고친 파일·줄과 고치기 전후 단언을 적는다. 통째 단언이나 화면·API 대조가 없어 고칠 곳이 없는 파일은 「해당 없음」 으로 적는다.
- [ ] V5: `git diff --stat epic/epic-20261116 -- apps packages` 출력이 비어 있다. 바뀐 파일이 `test/acceptance/` 와 `integration_test/acceptance/` 아래뿐이다(`git diff --stat epic/epic-20261116`). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- 이 task 가 인수 테스트를 쓰는 까닭: lite 규칙은 TASK-0a(엔지니어)가 쓰게 하지만 이 저장소의 인수 시험 경로는 QA 소유라 엔지니어 PR 이 쓰면 `foreign_owned` 다(epic-20261115-i2 S4a 와 같은 사정). 자동 TC 가 여덟이라 TASK-0p 로 나누지 않는다.
- 앞 에픽 단언 둘을 진입 웨이브에서 먼저 고치는 까닭: 그 단언은 QA 소유 경로에 있고 `variant` 를 보내고 세부형 출처 문장을 싣는 TASK-3(엔지니어)이 고칠 수 없다. 이 task 시점에는 세부형 항목이 아직 없어 `variant` 가 붙지 않고 `selectReactionItems` 가 `pickReactionItems` 와 같은 값을 내므로 고친 단언은 지금도 통과하고 TASK-3 뒤에도 선다. 앞 에픽 TC 는 이 에픽 trace 에 없어 `authors` 에 적지 않았다(INDEX N절).
- 테스트 계획 4절은 작성 task 를 둘로 나누고(TC-001·005 먼저, 나머지는 자르기 task 뒤) 둘째 작성 task 가 기준 파일을 뽑게 했다. 이 에픽은 lite 상한과 진입 웨이브 규칙 때문에 이 task 하나가 TASK-0a 뒤에 여덟을 한 번에 쓰고 기준 파일은 TASK-0a 가 뽑는다(INDEX N절 「테스트 계획과 다르게 정한 것」). TC-001·005 의 red-first 는 TASK-0a 가 `reading.subtype.code` 를 빈 문자열 스텁으로 둔 것으로 선다. 두 TC 가 이 task 시점에 green 이면 TASK-0a 가 `code` 를 채운 것이니 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- TC-006 의 「성격 특징에 세부형 문장이 있는 결과가 표본에 1명 이상」 은 TASK-0a 가 `reach.kinds["subtype-trait"]` 로 확인했다(0 이면 이 task 는 시작되지 않는다. TASK-0a V5 (3)). `axis-only` 갈래(앞 판 워커 셈 311명)는 세부형 항목 0개가 기대값이다. 시험을 건너뛰게 바꾸거나 조건을 좁혀 쓰지 않는다(테스트 계획 TC 원문 그대로).
- TC-006 은 「가장 앞선 세부형 문장」 과 갈래를 시험이 `features` 를 직접 훑어 찾는다. `selectReactionItems`·`subtypeResultKindOf` 결과를 같은 함수로 다시 만들어 견주지 않는다(테스트 계획 N절).
- 남은 위험: TC-001·005·006 은 604명 표본을 여러 번 계산하고(TC-006 은 표본마다 결과 읽기 둘과 `subtypeKindCounts`) TC-002·004·006 은 픽스처 전부를 로캘·문맥마다 렌더해 길 수 있다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다(테스트 계획 4절). `currentSubtypeRegression()` 은 파일마다 한 번만 부른다.
