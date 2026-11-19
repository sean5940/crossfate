<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-0d.md
  - .planning/epics/epic-20261116/context/TASK-0d.md
  - .planning/epics/epic-20261116/context/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 계획의 TC 여덟과 env 시험을 인수 테스트로 쓰고 앞 에픽 인수 시험의 `trait_feedback` 통째 단언과 반응 항목 고르기 단언을 고친다

## 판정 요약

- 만드는 것: (1) 두 루트 `epic-20261116/` 아래에 시험 파일 열 개(TC 여덟·env 둘)와 공통 도움 파일을 새로 쓴다. (2) 앞 에픽 인수 시험 열두 파일에서 `pickReactionItems` 로 화면 항목을 만들던 자리와 `trait_feedback` 매개변수를 통째로 견주던 자리를 새 규칙을 받는 꼴로 고친다. 앱과 패키지 코드는 건드리지 않는다.
- 지금 판정할 것: 없음. 원문과 이름이 다른 심볼 셋은 공통 규칙(`context/TASK-0d.md` 6절 N)대로 지금 이름을 쓴다(1절 A2). 구현 문서와 6절 기록이 `.planning/` 아래에 있는 것은 이 task 의 쓰기 범위로 읽는다(Notes 1번).
- 남은 위험: (가) `currentSubtypeRegression` 이 원문과 달리 `RegressionRenderer` 를 받는다. TC-002·004·006 의 `after` 를 vitest 안에서 만드는 렌더러를 QA 가 직접 짜야 한다(리스크 1). (나) jsdom 이 `judgment-regression`·`import.meta.url` 을 못 푼 선례가 있어 TC-007·008 도움이 jsdom 에서 안 읽힐 수 있다(리스크 2). (다) TC-004 의 공유 그림 sha256 은 기준을 뽑은 환경(Node v22.19.0 macOS)에서만 같다(리스크 3). (라) TC-001·005 가 이 시점에 green 이면 TASK-0a 가 `code` 를 채운 것이다. 시험을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 브랜치의 `apps` 와 `packages` 는 TASK-0a r3 가 머지된 epic root(`f025ff3b`)와 같다. TASK-0a 확인 기록(`impl/TASK-0a.md` 6절)이 이 task 의 입력이다. 표본 갈래는 `subtype-trait` 290·`axis-only` 311·`undivided` 3이고 `SUBTYPE_CODES` 는 61개 `SUBTYPE_SENTENCE_CODES` 는 58개다. 이 수는 시험에 기대값으로 박지 않는다(`context/TASK-0d.md` 2절).
- A2: 원문과 지금 이름이 다른 곳은 이름만 바꾸고 단언 뜻은 그대로 둔다. 아래 셋은 이 세션에서 실재를 확인했다.
  - `currentSubtypeRegression()` 은 지금 `currentSubtypeRegression(renderer: RegressionRenderer)` 다(`apps/web/test-support/subtype-regression.ts` 274행). `RegressionRenderer` 는 `personalShareImageSha256`·`compat`·`typePageText` 셋을 가진다. 평 Node 용 구현 `plainNodeRenderer`(`apps/web/scripts/ops/subtype-plain-renderer.ts`)는 hook 이 읽는 `globalThis.__subtypeRenderStubs` 에 기대어 vitest 에서 그대로 못 쓴다.
  - `resultPageElement` 는 `resultPageElement(locale, resultId)` 꼴이다(앞 에픽 시험 전부와 `subtype-screen.ts` 가 이 꼴). 결과를 만든 브라우저는 `useCreatorBrowser(resultId)` 로 다른 브라우저는 `useOtherBrowser(resultId)` 로 놓는다(`integration_test/acceptance/epic-20261104/support/context.ts`).
  - `checkoutFlowScreenElement` 는 `apps/web/components/global-launch/__tests__/sale-screens.tsx` 157행에 있고 `createMemoryPurchaseStore` 는 `@/server/purchases/memory-purchase-store` 에 있다. 호출 선례는 `test/acceptance/epic-20261102/golden-unchanged.test.tsx` 와 `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` 다.
- A3: 앞 에픽 support 는 복사하지 않고 읽어 쓴다. `test/acceptance/epic-20261115-i2/support/widget-context.ts`(GA4 대역·`KEY`·`installOpenerDouble`)와 `integration_test/acceptance/epic-20261104/support/context.ts` 와 `test/acceptance/result-expectation-gap/support/reaction-bridge.ts` 가 그것이다. 복사는 jsdom 이 못 읽는 모듈의 대체뿐이다(A4).
- A4: jsdom 은 `new URL(…, import.meta.url)` 를 http 주소로 바꿔 `fileURLToPath` 가 던진다(`epic-20261115-i2/support/jsdom-legacy-results.ts` 머리 주석). 그래서 jsdom 용으로 `@/test-support/legacy-results` 를 `vi.mock` 으로 대체하는 `jsdom-legacy-results.ts` 를 이 에픽 몫으로 둔다(경로 상수는 `LEGACY_SUBTYPE_RESULTS_PATH`). `observeSubtypeScreen` 과 `subtypeKindFixtures` 가 jsdom 에서 읽히는지는 1b 의 env 시험이 처음 본다. 안 읽히면 jsdom 용 대체 `jsdom-subtype-support.ts` 를 같은 batch 에 더한다(영향 파일 표의 조건부 행). 대체가 원본과 같은 값을 내는지는 node env 시험이 지킨다.
- A5: 「없으면 실패」 전제는 `throw` 가 아니라 `expect(값 메시지)` 로 쓴다. 머리 단언은 시험 몸체 첫머리에서 부른다. 파일 머리나 `beforeAll` 에 두지 않는다(epic-20261104 `context.ts` 규칙). 한 문맥이 어긋나도 다른 TC 가 함께 빨개지지 않게 하려는 것이다.
- A6: 이 task 는 앱·패키지·`apps/web/test-support/` 를 고치지 않는다. 시험이 막히면 건너뛰거나 조건을 좁히지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- A7: 새 화면이나 뷰가 없다. 결함 수정 task 도 아니다.

## 2. 영향 파일

출처 칸 `read` 는 직접 열어 확인한 것이다. 신규 파일의 위치는 선례 폴더(`epic-20261115-i2/`)와 `context/TASK-0d.md` 3절 배치로 정했다. 수정 파일은 줄 번호까지 이 세션에서 열어 확인했다.

### 2-1. 새로 쓰는 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261116/support/heads.ts` | 신규 | `REPO_ROOT`·`R0`·`LOCALES`·Key 상수 둘·유형별 인원 셈(나눌 수 있는 대유형과 없는 대유형 가르기)·L 덤프 읽기. 모듈 안에서는 단언하지 않는다 | read |
| `integration_test/acceptance/epic-20261116/support/fixture-results.ts` | 신규 | 픽스처 결과 F. L 은 `seedLegacyResults(db LEGACY_SUBTYPE_RESULTS_PATH)` 로 넣고 N 은 `readings` 표(`id`·`nickname`·`input`·`created_at`)에 `fx-<inputId>` 로 넣는다. F 머리 단언 함수 `expectFixtureHead` 를 둔다 | read |
| `integration_test/acceptance/epic-20261116/support/regression-after.ts` | 신규 | `RegressionRenderer` 를 vitest 의 `vi.mock` 환경에서 만든다. `afterRegression()` 이 파일마다 한 번만 `currentSubtypeRegression` 을 부른다 | read |
| `integration_test/acceptance/epic-20261116/env.test.ts` | 신규 | `env:` 앞머리(node). 두 루트 파일 수·`server-only` 대체·`resultPageElement` 를 `sqliteD1()` 과 F 로 렌더·`observeSubtypeScreen` import·렌더러 | read |
| `test/acceptance/epic-20261116/env.test.tsx` | 신규 | `env:` 앞머리(jsdom). `installGtagProbe` 1건·`checkoutFlowScreenElement` import·`observeSubtypeScreen` import·L 넣기 | read |
| `test/acceptance/epic-20261116/support/jsdom-legacy-results.ts` | 신규 | jsdom 용 `@/test-support/legacy-results` 대체(`LEGACY_SUBTYPE_RESULTS_PATH`·`seedLegacyResults`). 원본과 같은 경로 상수인지 node env 시험이 지킨다 | read |
| `test/acceptance/epic-20261116/support/jsdom-subtype-support.ts` | 신규(조건부) | 1b 의 env 시험에서 `subtype-sample`·`subtype-screen` 이 jsdom 에서 던질 때만 둔다. `REGRESSION_REFERENCE_TIME` 대체와 DOM 을 직접 읽는 관측 사본이다. 안 던지면 만들지 않는다 | read |
| `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts` | 신규 | TC-001(node) | read |
| `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` | 신규 | TC-002(node) | read |
| `integration_test/acceptance/epic-20261116/subtype-overlap.test.ts` | 신규 | TC-003(node) | read |
| `test/acceptance/epic-20261116/regression.test.ts` | 신규 | TC-004(node golden `baseline: green`) | read |
| `integration_test/acceptance/epic-20261116/determinism.test.ts` | 신규 | TC-005(node) | read |
| `integration_test/acceptance/epic-20261116/reaction-items.test.ts` | 신규 | TC-006(node) | read |
| `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` | 신규 | TC-007(jsdom) | read |
| `test/acceptance/epic-20261116/result-checkout-events.test.tsx` | 신규 | TC-008(jsdom `baseline: green`) | read |

### 2-2. 고치는 앞 에픽 인수 시험(4 단계 대상)

`context/TASK-0d.md` 7절 목록을 실제 파일에서 열어 확인했다. 줄 번호는 이 worktree 기준이다.

| 파일 | 줄 | 지금 단언 | 고칠 모양 | 출처 |
|---|---|---|---|---|
| `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` | 87·91 | `pickReactionItems(features)` 로 반응 항목을 만들어 대상 판정 축 항목을 고른다 | `selectReactionItems` 로 바꾸고 고른 항목에 `source` 를 함께 담는다 | read |
| 같은 파일 | 133 | `expect(Object.keys(params).sort()).toEqual(["axis", "value"])` 통째 키 단언 | 기대 키를 `["axis" "value" 와 variant 가 있을 때만 "variant"]` 로 만든다. `variant` 는 그 항목 `source` 에 `variantOfSource` 가 값을 내면 그 값이고 아니면 없음이다. `params.variant` 도 같은 값으로 견준다. `axis`(134행)와 `value`(136행) 단언은 그대로 둔다 | read |
| `test/acceptance/e2-e3-54-23/support/task7-support.ts` | 116·123·133 | `pickReactionItems(...).map(({ itemKey text source }) => ({ itemKey text axis }))` | `selectReactionItems` 로 바꾸고 항목에 `variant` 를 더한다(`variantOfSource(source)` 가 값을 낼 때만 칸을 둔다). `ReactionFixture.items` 타입(116행)에 선택 칸 `variant?: string` 을 더한다 | read |
| `test/acceptance/e2-e3-54-23/task7-events.test.tsx` | 327·336·345 | `JSON.stringify(step.params) !== JSON.stringify({ axis value })` 통째 견줌(시기 항목 둘과 소축 항목 하나) | 기대를 `{ axis value 와 variant 가 있을 때만 variant }` 로 만든다. 소축 항목(336행)은 `fixture.chosen.item.variant` 로 시기 항목(327·345행)은 변종 없음으로 견준다. 378~383행 허용 값 루프(`axis`·`value` 만 봄)와 이벤트 수(384행)는 그대로 둔다 | read |
| `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx` | 324~333 | 이벤트 이름 존재와 허용 키·값 포함 여부만 본다. 통째 단언이 아니다 | 고치지 않는다(해당 없음). `variant` 가 늘어도 허용 키 단언이 선다 | read |
| `test/acceptance/result-expectation-gap/reaction-save.test.tsx` | 8(주석)·54·56 | `pickReactionItems(features)` 로 R_MAIN 의 반응 항목을 만든다 | 54·56행을 `selectReactionItems` 로 바꾸고 8행 주석도 같은 이름으로 쓴다 | read |
| `test/acceptance/result-expectation-gap/reaction-reopen.test.tsx` | 93·95 | 같음 | 같음 | read |
| `test/acceptance/result-expectation-gap/reaction-pending-error.test.tsx` | 55·57 | 같음 | 같음 | read |
| `test/acceptance/result-expectation-gap/reaction-offline-clear.test.tsx` | 55·57 | 같음 | 같음 | read |
| `integration_test/acceptance/result-expectation-gap/head-checks.ts` | 156·160 | `loadRepresentatives` 가 `pickRepresentatives(… pickReactionItems)` 로 대표 결과를 고른다 | `selectReactionItems` 를 넘긴다. 반환 꼴과 시그니처는 그대로 둔다 | read |
| `integration_test/acceptance/result-expectation-gap/page-content.test.ts` | 180 | import 에 `pickReactionItems` | `selectReactionItems` 를 더한다. `pickReactionItems` 는 216행 함수 규칙 단언 때문에 남긴다 | read |
| 같은 파일 | 199 | 화면 항목 글이 `reading.personality.features.slice(0 items.length)` 의 글과 같다 | 앞 `items.length - 1` 개는 `features` 앞 글 그대로 견주고 마지막 자리는 `selectReactionItems(features)` 의 마지막 글로 견준다(항목 수 3~4와 앞 항목은 지금 규칙 그대로이고 마지막만 REQ-006 규칙) | read |
| 같은 파일 | 208 | `itemKeysByLocale[locale] = pickReactionItems(...)` | `selectReactionItems` | read |
| 같은 파일 | 216~222 | `pickReactionItems` 길이별 직접 호출 | 고치지 않는다(함수 자체 규칙) | read |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 206·310~312 | `reactionCount = pickReactionItems(...).length` 로 `features.slice(reactionCount)` 를 만들어 창작자 본문 문장을 견준다 | `items = selectReactionItems(features)` 로 바꾸고 기대 본문을 `personalityBodySentences(reading.personality isCreator ? items : null)` 의 글로 만든다. 문구와 순서 단언은 그대로 둔다 | read |
| `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` | 54·74 | 저장 요청을 보낼 항목을 `pickReactionItems` 로 만든다 | `selectReactionItems`. 101행 `personalitySources` 대조는 이 task 에서 고치지 않는다(리스크 5) | read |
| `integration_test/acceptance/epic-20261115-i2/structure.test.ts` | 55·105 | 항목 키 꼴 검사에 `pickReactionItems` | `selectReactionItems`. `ITEM_KEY_PATTERN`·`itemKeyOf` 단언은 그대로 둔다 | read |

고치지 않는 파일(열어 확인함): `integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts`(`reactionItemKeysOf` 호출) `test/acceptance/epic-20261102/ga4-privacy.test.tsx`(허용 키 표에 `trait_feedback` 없음 223·224행) `test/acceptance/epic-20261104/task6-events.test.tsx`(`ANALYTICS_PARAM_VALUES.product` 만 봄) `test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx`(`buildReactionFixture` 를 부르나 `variant` 단언 없음).

**손대지 말 것**: `apps/` 와 `packages/` 전부, `apps/web/test-support/`(엔지니어 소유), 기준 파일과 옛 결과 덤프 JSON, `ultra.config.json` 과 CI workflow, 앞 에픽 골든과 e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035), 세부형 문장으로 글이 달라질 앞 에픽 기대값(TASK-3 뒤 몫 INDEX N절), `pickReactionItems` 함수 규칙을 직접 보는 단언(`page-content.test.ts` 216행 근처).

## 3. Commit 로드맵

게이트 G 는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116` 이다. 인수 시험은 CIC-0001 에서 빠지므로(`--exclude '**/acceptance/**'`) G 는 그 시험을 돌리지 않는다. 그래서 batch 마다 「검증」 칸의 `--only` 명령을 먼저 돌리고 4c 뒤에 G 를 한 번 돈다. `--only` 는 `*.test.ts` 와 `*.test.tsx` 만 받는다(`ultra.config.json` `partial_gate`). support 파일은 그 파일을 import 하는 시험으로 본다. 요청받은 4 batch(B1~B4)를 5 파일과 200 줄 상한에 맞춰 안쪽에서 나눴다.

실패해야 하는 TC 의 `--only` 결과는 `GATE_PARTIAL_RESULT=red` 가 정상이다. 이때 실패 사유는 `corepack pnpm test <파일>` 출력으로 확인한다. 실패 줄이 `AssertionError` 이고 `TypeError`·`ENOENT`·`Cannot find module`·`SyntaxError` 가 0건이어야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1a | 공통 도움과 node env 시험 | `integration_test/acceptance/epic-20261116/support/heads.ts` `integration_test/acceptance/epic-20261116/support/fixture-results.ts` `integration_test/acceptance/epic-20261116/env.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --only integration_test/acceptance/epic-20261116/env.test.ts` green 건너뜀 0 |
| 1b | jsdom env 시험과 jsdom 용 대체 | `test/acceptance/epic-20261116/support/jsdom-legacy-results.ts` `test/acceptance/epic-20261116/support/jsdom-subtype-support.ts`(조건부) `test/acceptance/epic-20261116/env.test.tsx` | `… gate_verify.sh --only test/acceptance/epic-20261116/env.test.tsx` green. 조건부 파일을 만들었으면 `integration_test/acceptance/epic-20261116/env.test.ts` 에 대체가 원본과 같은 값을 내는지 보는 `env:` 시험 하나를 더하고 이 batch 포함 파일에 그 `env.test.ts` 를 넣는다. 두 env 시험이 green |
| 1c | TC-001·003·005 | `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts` `integration_test/acceptance/epic-20261116/subtype-overlap.test.ts` `integration_test/acceptance/epic-20261116/determinism.test.ts` | `--only` 세 파일 각각 red. 사유가 모두 assertion. 파일마다 첫 실패 단언이 달라야 한다(6절 표). 604명 계산이 길면 파일 안에서 `vi.setConfig({ testTimeout })` |
| 2a | 렌더러와 TC-004 | `integration_test/acceptance/epic-20261116/support/regression-after.ts` `integration_test/acceptance/epic-20261116/env.test.ts`(수정: 렌더러 `env:` 시험 하나 더) `test/acceptance/epic-20261116/regression.test.ts` | `--only` 두 파일 green. 머리 단언 (라)의 사본 여덟이 모두 빈 목록이 아님. 공유 그림 경로만 다르면 리스크 3 절차 |
| 2b | TC-002 | `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` | `--only` red 사유 assertion. `subtype-trait` 갈래가 red 이고 `axis-only`·`undivided` 갈래 대조는 통과(갈래별 견준 픽스처 수를 6절에 적음) |
| 2c | TC-006 | `integration_test/acceptance/epic-20261116/reaction-items.test.ts` | `--only` red 사유 assertion(나눌 수 있는 대유형의 `subIdx` ≠ `typeIdx` 와 `subtype-trait` 결과의 세부형 항목 0개). 머리 단언과 `diffUnchangedReactions` 거짓 통과 단언은 통과 |
| 3a | TC-007 | `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` | `--only` red 사유 assertion(`variant` 가 있는 반응 항목이 든 결과 r 이 없음). GA4 대역 1건 머리 단언 통과 |
| 3b | TC-008 | `test/acceptance/epic-20261116/result-checkout-events.test.tsx` | `--only` green. GA4 대역 1건 머리 단언과 L 1행 이상 머리 단언 통과. `result_view`·`checkout_view`·`purchase_button_click` 이 이 순서로 각 1건이고 `opener` 가 1번 불림 |
| 4a | `trait_feedback` 통째 단언 고치기 | `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` `test/acceptance/e2-e3-54-23/support/task7-support.ts` `test/acceptance/e2-e3-54-23/task7-events.test.tsx` | 고치기 전후로 `--only test/acceptance/epic-20261115-i2/trait-feedback.test.tsx test/acceptance/e2-e3-54-23/task7-events.test.tsx test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx` 의 통과·실패가 같다(`task7-support.ts` 를 쓰는 둘 포함) |
| 4b | 반응 항목 고르기 고치기(위젯 넷) | `test/acceptance/result-expectation-gap/reaction-save.test.tsx` `test/acceptance/result-expectation-gap/reaction-reopen.test.tsx` `test/acceptance/result-expectation-gap/reaction-pending-error.test.tsx` `test/acceptance/result-expectation-gap/reaction-offline-clear.test.tsx` | 고치기 전후로 `--only` 네 파일의 통과·실패가 같다 |
| 4c | 반응 항목 고르기와 본문 단언 고치기(node 다섯) | `integration_test/acceptance/result-expectation-gap/head-checks.ts` `integration_test/acceptance/result-expectation-gap/page-content.test.ts` `integration_test/acceptance/result-expectation-gap/page-order.test.ts` `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` `integration_test/acceptance/epic-20261115-i2/structure.test.ts` | 고치기 전후로 `--only` 위 시험 파일과 `head-checks.ts` 를 쓰는 `integration_test/acceptance/result-expectation-gap/*.test.ts` 전부의 통과·실패가 같다. 끝으로 G 를 `--only` 없이 한 번 돌려 green |

4a~4c 는 1a~3b 와 파일이 겹치지 않아 순서를 바꿔도 된다. 다만 각 batch 의 첫 일은 「고치기 전 `--only` 결과 저장」 이다(6절 확인 기록).

## 4. 검증 매핑

V 원문은 각 V 의 첫 행에 그대로 옮겼다. 같은 V 의 다음 행은 「위 행과 같다」 로 적는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1a·2a | integration | env.test.ts. 두 루트 시험 파일 수가 1 이상이고 `server-only` 대체가 서며 `resultPageElement` 를 `sqliteD1()` 과 F 로 렌더한 HTML 에 구획 문장 Key 가 있고 `observeSubtypeScreen` 과 렌더러를 import 할 수 있다. 실패 0 건너뜀 0 통과 1 이상 | V1: `corepack pnpm test test/acceptance/epic-20261116 integration_test/acceptance/epic-20261116` 에서 TC-epic-20261116-001·002·003·005·006·007 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. TC-epic-20261116-004·008 은 승인된 테스트 계획의 `baseline: green` 이라 통과한다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다. |
| V1 | 1b | widget | env.test.tsx. `installGtagProbe` 가 `result_section_view` 1건을 잡고 `checkoutFlowScreenElement` 와 `observeSubtypeScreen`(또는 jsdom 대체)을 import 할 수 있고 jsdom 에서 L 을 시험 D1 에 넣을 수 있다 | 위 행과 같다 |
| V1 | 1c·2b·2c | integration | TC-001·003·005·002·006 이 red 이고 첫 실패가 assertion. TC-001 은 `code` ≠ `typeCodeOf(t)-n`. TC-003 은 머리 (나) 세부형 문장 목록이 빔. TC-005 는 `subtypeSnapshot` 코드가 빈 문자열. TC-002 는 `subtypeCode` ≠ `c` 와 묶음 없음. TC-006 은 `subIdx` ≠ `typeIdx` 와 세부형 항목 0개 | 위 행과 같다 |
| V1 | 2a | integration | TC-004(golden). `diffOutsideSubtype(before after)` 가 빈 목록이라 통과 | 위 행과 같다 |
| V1 | 3a | widget | TC-007 이 `variant` 가 있는 반응 항목이 든 결과 r 이 없다는 `expect` 로 red | 위 행과 같다 |
| V1 | 3b | widget | TC-008 이 `result_view`·`checkout_view`·`purchase_button_click` 각 1건으로 통과 | 위 행과 같다 |
| V2 | 1a·1c·2b·2c | integration | 머리 단언이 서고 TC 마다 첫 실패 단언이 서로 다르다. F 머리 단언(`expectFixtureHead`)은 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 같음·코드 집합 일치·갈래 대조·`subtype-trait`·`axis-only` 각 1 이상·L 행 수와 `inputId`·L ∪ N 을 본다. TC-001 머리(`typeCodeOf` 서로 다름 포함) TC-002 의 Key 단언과 공용에만 있는 문장 머리 TC-003 머리 (가)·(다) TC-005 의 「서로 다른 세부형 코드 수 > `TYPE_KEYS.length`」 TC-006 의 `ITEM_KEY_PATTERN`·`diffUnchangedReactions` 거짓 통과 단언이 통과한다. 6절 표에 TC 별 첫 실패 단언을 한 줄씩 적고 `context/TASK-0d.md` 4절 「TASK-0d 시점」 칸과 다르면 까닭을 적는다 | V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). F 머리 단언(`subtypeKindFixtures()` 의 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 같음·코드 집합이 `SUBTYPE_CODES`, 갈래 대조, `subtype-trait`·`axis-only` 각각 하나 이상, L `TYPE_KEYS.length` 행·`inputId`, L ∪ N)과 TC-001 머리 단언(`typeCodeOf` 서로 다름 포함), TC-002 의 Key 단언·공용에만 있는 문장 머리 단언, TC-003 머리 단언 (가)·(다), TC-005 의 「서로 다른 세부형 코드 수가 `TYPE_KEYS.length` 보다 크다」 머리 단언, TC-006 의 `ITEM_KEY_PATTERN`·`diffUnchangedReactions` 거짓 통과 머리 단언은 통과한다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다. `context/TASK-0d.md` 4절 「TASK-0d 시점」 칸과 다르면 그 까닭을 적는다. |
| V2 | 3a | widget | TC-007 의 F 머리 단언과 GA4 대역 1건 머리 단언이 통과한 뒤 r 고르기 `expect` 에서 멈춘다 | 위 행과 같다 |
| V3 | 2a | integration | TC-004 머리 단언 (라). `before` 사본에서 `otherSections` 글·`typeName`·`shareImageSha256`·궁합 `bodyText`·유형 페이지 본문·`nonTypeSentencesInSubtypeSections` 글을 각각 하나 바꾼 사본 여섯과 `subAxisIds` 하나 뺀 사본과 `typeKeys` 두 자리 맞바꾼 사본이 `diffOutsideSubtype(before 사본)` 에서 모두 빈 목록이 아니다. `nonTypeSentencesInSubtypeSections` 가 비지 않은 칸이 하나 이상이다 | V3: TC-epic-20261116-004 가 거짓 통과하지 않는다. 머리 단언 (라)(기준 사본 여덟에서 한 칸씩 바꾸면 `diffOutsideSubtype` 가 빈 목록이 아님. `subAxisIds` 하나 빼기와 `typeKeys` 두 자리 맞바꾸기 포함)가 그 파일에서 돈다. TC-epic-20261116-008 의 GA4 대역 머리 단언(`trackEvent('result_section_view', …)` 1건)이 돈다. TC-002·006 의 `axis-only`·`undivided` 갈래 대조(`diffUndivided`·`diffUnchangedReactions`·기준 파일과 화면 대조)가 그 갈래 픽스처가 있을 때 실제로 견준다(갈래별 견준 픽스처 수를 PR 본문에 적는다. 앞 판 셈으로 `undivided` 는 셋). TC-007 은 (가)~(라) 네 경우를 모두 담는다((다)는 `axis-only` 갈래 결과). |
| V3 | 2b·2c | integration | TC-002 는 `axis-only`·`undivided` 갈래 픽스처마다 화면 대조와 `diffUndivided` 를 실제로 돌린다. TC-006 은 `diffUnchangedReactions(before after fixtures)` 를 돌린다. 갈래별 견준 픽스처 수를 6절에 적는다. 갈래가 비면 건너뛰지 않고 실패한다. 예외는 나눌 수 없는 대유형이 표본에 없을 때의 `undivided` 뿐이다 | 위 행과 같다 |
| V3 | 3a | widget | TC-007 이 (가) `variant` 있는 항목 r·i (나) `variant` 없는 항목 q·j (다) `axis-only` 갈래 a·k (라) 나눌 수 없는 대유형 u·m 네 경우를 모두 쓴다. 각 경우에 `trait_feedback` 1건과 키 집합과 출생 입력 값 0개를 본다 | 위 행과 같다 |
| V3 | 3b | widget | TC-008 머리. `trackEvent('result_section_view' { section: 'timing' })` 한 번에 GA4 대역 1건이고 L 이 1행 이상이다 | 위 행과 같다 |
| V4 | 4a | widget | `trait-feedback.test.tsx` 와 `task7-events.test.tsx` 의 통째 키 단언을 `axis`·`value` 그대로 두고 `variant` 는 `variantOfSource` 가 값을 낼 때만 견주게 고친다. 고치기 전후 통과·실패가 같다. `task7-result-flow` 는 해당 없음 | V4: `corepack pnpm test test/acceptance/epic-20261115-i2 test/acceptance/e2-e3-54-23 test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap integration_test/acceptance/epic-20261115-i2 integration_test/acceptance/e2-e3-54-23` 에서 고친 시험이 고치기 전과 같은 통과·실패 결과다(TASK-0a 가 머지된 epic root 에서 통과하던 시험은 통과). PR 본문에 고친 파일·줄과 고치기 전후 단언을 적는다. 통째 단언이나 화면·API 대조가 없어 고칠 곳이 없는 파일은 「해당 없음」 으로 적는다. |
| V4 | 4b | widget | `reaction-*.test.tsx` 넷의 `pickReactionItems` 를 `selectReactionItems` 로 바꾼다. 항목 수·문구·묶음 모양 단언은 그대로 둔다 | 위 행과 같다 |
| V4 | 4c | integration | `head-checks.ts`·`page-content.test.ts`(199행은 마지막 자리만 새 규칙)·`page-order.test.ts`(`personalityBodySentences`)·`reaction-api.test.ts`·`structure.test.ts` 를 고친다. 고치기 전후 통과·실패가 같다 | 위 행과 같다 |
| V5 | 4c | static | `git diff --stat origin/epic/epic-20261116 -- apps packages` 출력이 비어 있다(로컬 `epic/epic-20261116` 이 있으면 그것도). `git diff --stat origin/epic/epic-20261116` 의 파일이 `test/acceptance/` 와 `integration_test/acceptance/` 아래와 이 구현 문서뿐이다 | V5: `git diff --stat epic/epic-20261116 -- apps packages` 출력이 비어 있다. 바뀐 파일이 `test/acceptance/` 와 `integration_test/acceptance/` 아래뿐이다(`git diff --stat epic/epic-20261116`). CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). |
| V5 | 4c | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116` 를 `--only` 없이 돌려 `GATE_VERIFY_RESULT=green`(설치·단위 테스트(`acceptance` 제외)·`typecheck`·`lint`·`build`) | 위 행과 같다 |

## 5. 리스크·트레이드오프

- 리스크 1(렌더러): TC-002·004·006 이 부르는 `currentSubtypeRegression` 은 `RegressionRenderer` 를 받는다(A2). `plainNodeRenderer` 는 평 Node hook 전용이다. 대응은 둘이다. (가) `regression-after.ts` 가 `vi.mock`(`@/lib/db` 를 `fixtureDbModule` 로·구매 저장소·`next/headers`·`navigation`·`cache`·`og`·`server-only`)을 쓰는 시험 파일 머리 줄과 함께 렌더러를 만든다. 궁합은 `matches` 표에 `SUBTYPE_REGRESSION_PAIRS` 를 넣고 `@/app/[locale]/match/[id]/page` 와 `opengraph-image` 를 부른다. 유형은 `@/app/[locale]/type/[slug]/page` 를 부른다(선례는 `plainNodeRenderer` 가 부르는 모듈 목록). (나) vitest 에서 안 되면 2a 에서 멈추고 `BLOCK_REASON=spec_gap` 으로 막힌 모듈을 적는다. 앱 코드를 고쳐 풀지 않는다.
- 리스크 2(jsdom): 선례 `epic-20261115-i2` 는 `judgment-regression` 이 jsdom 에서 던져 사본을 두었다. `subtype-screen.ts` 는 이 모듈을 import 하고 `createRequire(import.meta.url)` 도 쓴다. TC-007·008 의 F 고르기와 반응 항목 관측이 jsdom 에서 안 읽히면 1b 에서 `jsdom-subtype-support.ts` 를 만든다. 이 파일은 `REGRESSION_REFERENCE_TIME`(2026-11-17T00:00:00+09:00) 대체와 `window.document` 로 DOM 을 읽는 관측 사본을 담는다. 대체가 원본과 같은 값인지는 1a 의 node env 시험이 지킨다. 그래도 막히면 1b 에서 멈춘다.
- 리스크 3(공유 그림 sha256): 기준은 macOS Darwin 27.2.0 Node v22.19.0 에서 뽑았다(`impl/TASK-0a.md` 6절 2b). 저장소 `.nvmrc` 는 22.23.4 다. TC-004 는 `shareImageSha256` 경로만 달라질 수 있다. 그때 시험을 고치지 않는다. 다른 경로 수와 Node 판을 6절에 적고 `BLOCK_REASON=spec_gap` 으로 멈춘다. 다른 종류 경로가 섞여 있으면 환경 탓이 아니므로 먼저 그것을 본다.
- 리스크 4(시간): TC-001·005·006 은 604명 표본을 여러 번 계산하고 TC-002·004·006 은 픽스처 전부를 로캘과 문맥마다 렌더한다. 파일 안 `vi.setConfig({ testTimeout hookTimeout })` 으로만 올리고 job 명령은 바꾸지 않는다. `afterRegression()` 은 파일마다 한 번만 부른다(`context/TASK-0d.md` 3절).
- 리스크 5(앞 에픽 단언의 뒷날): `reaction-api.test.ts` 101행은 저장한 항목 출처가 `dumpSelection`(`buildReadingBundle` 경로)의 성격 구획 출처에 있는지 본다. TASK-3 뒤 세부형 항목은 그 목록에 없어 이 단언이 실패할 수 있다. 이 task 시점에는 값이 같아 고치지 않는다. 테스트 계획 5절 「기준 차이로 다시 뽑는다」와 INDEX N절 「앞 에픽 시험」 몫이다.
- 리스크 6(공용 도움 fan-in): graphify skip 사유는 `.planning/graphify-out/graph.json` 이 없어서다. Grep 으로 셌다. `head-checks.ts` 의 `loadRepresentatives`·`expectFixturesReady` 를 쓰는 파일이 열네 개(5 초과)다. 그래서 시그니처와 반환 꼴을 그대로 두고 `pickRepresentatives` 에 넘기는 함수 하나만 바꾼다. 4c 한 commit 에 `head-checks.ts` 와 그 호출 시험을 함께 두고 호출 시험 전부를 고치기 전후로 돌린다. `task7-support.ts` 의 `buildReactionFixture` 호출 파일은 셋(5 이하)이다. `variant` 는 선택 칸이라 `variant` 가 없는 호출 시험에 영향이 없다. caller 0 판정은 쓰지 않았다.
- 리스크 7(batch 수): 요청받은 4 batch 를 5 파일과 200 줄 상한에 맞춰 열한 commit 으로 나눴다(B1 은 1a~1c, B2 는 2a~2c, B3 은 3a·3b, B4 는 4a~4c). 순서와 묶음 이름은 요청대로다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호이므로 `_N/A_` 로 채우지 않는다.
`V 대조`: V별 충족 여부와 실제로 돌린 게이트. `테스트`: test-conventions.md 「보고」 줄과 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1a | V1(env 몫) 충족 · integration `integration_test/acceptance/epic-20261116/env.test.ts` green(`GATE_PARTIAL_RESULT=green`, 6건 통과·실패 0·건너뜀 0). V2 의 F 머리 단언(`expectFixtureHead`)이 env 시험 안에서 서는 것까지 확인(TC 별 첫 실패 단언은 1c 이후 몫) | skip: 새 시험 도움 파일만 더했고 운영 코드의 export 심볼 변경 없음 | n/a: 환경 확인 시험이라 판별할 변경 코드가 없다 | 테스트: `integration_test/acceptance/epic-20261116/env.test.ts` ← V1 — 케이스 6개 / 화면 동작 0·경계값 0·단위 변환 0·판정 순서 0·null 빈값 0(환경 확인이라 결함 종류 대응 없음)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V1 의 env 항목 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 1b | V1(env 몫) 충족 · widget `test/acceptance/epic-20261116/env.test.tsx` green(4건 통과·실패 0·건너뜀 0). jsdom 대체가 원본과 같은 값인지는 `integration_test/acceptance/epic-20261116/env.test.ts` 가 보고 green. 재조정 없음 | skip: 새 시험 도움 파일만 더했고 운영 코드의 export 심볼 변경 없음 | revert-to-red: 처음 돌린 `env.test.tsx` 가 `judgment-golden.ts:19 TypeError: The URL must be of scheme file` 로 red 였고 `@/test-support/judgment-regression` 대체를 더하자 green | 테스트: `test/acceptance/epic-20261116/env.test.tsx` ← V1 — 케이스 4개 / 화면 동작 0·경계값 0·단위 변환 0·판정 순서 0·null 빈값 0(환경 확인)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V1 의 env 항목 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 1c | V1 일부 충족 · integration `subtype-coverage`·`subtype-overlap`·`determinism` 세 파일 모두 `GATE_PARTIAL_RESULT=red`, 실패가 모두 AssertionError(`TypeError`·`ENOENT`·import 오류 0건). V2 일부 충족: 세 TC 의 첫 실패 단언이 서로 다름(아래 TC 표). 머리 단언 통과를 같은 출력에서 확인: TC-001 의 표본·유형 인원·`typeCodeOf` 유일성 머리, TC-003 의 (가)·(다), TC-005 의 시각 셋·서로 다른 코드 수 머리. TC-005 는 머리가 실패해 본문(`countSubtypeChanges` 이하)은 이 시점에 돌지 않았다 | skip: 새 시험 파일만 더했고 운영 코드의 export 심볼 변경 없음 | 이 batch 가 red-first 대상이다. 이 시점에 green 이면 TASK-0a 가 `code` 를 채운 것인데 세 파일 모두 red 였다. 머리 뒤 본문 단언은 red 머리 때문에 아직 한 번도 돌지 않았다(TASK-3 뒤 첫 실행 때 본문 오류가 드러날 수 있다) | 테스트: `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts`·`subtype-overlap.test.ts`·`determinism.test.ts` ← V1·V2 — 케이스 3개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(TC-001 의 세부형 2~4개 경계만 해당. TC-003 겹침과 TC-005 결정성은 다섯 종류 밖이지만 테스트 계획 TC 원문이 요구해 둔다)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음(`세부형 표본 덮음` 을 `범위` 로 고침)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. TC 하나가 한 시험이고 안의 단언은 같은 결과를 보는 묶음<br>주석 문체: 직역·의인화·자리 0건 |
| 2a | V1(env·TC-004 몫) 충족 · integration `integration_test/acceptance/epic-20261116/env.test.ts`(7건)와 golden `test/acceptance/epic-20261116/regression.test.ts`(1건)가 `GATE_PARTIAL_RESULT=green files=2`. V3(TC-004 머리 (라)) 충족: 기준 사본 여덟에서 한 칸씩 바꾼 사본이 모두 `diffOutsideSubtype` 에서 빈 목록이 아니고 `expect(caught.length).toBe(8)` 이 통과했다. 공유 그림 sha256 어긋남 0(리스크 3 절차를 밟지 않았다) | skip: 새 시험 도움·시험 파일만 더했고 운영 코드의 export 심볼 변경 없음 | revert-to-red: 판별자는 TC-004 끝 단언 `toEqual([])` 를 임시로 `toEqual(["probe"])` 로 바꾼 사본이다. 결과는 `expected [] to deeply equal ['probe']` 로 red. 시험이 끝 단언까지 가고 `diffOutsideSubtype` 가 실제로 빈 목록을 낸다는 뜻이다. 변조는 되돌렸고 되돌린 판이 green 이다 | 테스트: `test/acceptance/epic-20261116/regression.test.ts`·`integration_test/acceptance/epic-20261116/env.test.ts` ← V1·V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(TC-004 는 보존 대조라 다섯 종류 밖이지만 테스트 계획 TC 원문이 요구해 둔다. env 시험은 환경 확인)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응. TC 하나가 한 시험이고 안의 단언은 같은 결과를 보는 묶음<br>주석 문체: 직역·의인화·자리 0건 |
| 2b | V1(TC-002 몫) 충족 · integration `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` 가 `GATE_PARTIAL_RESULT=red` 이고 실패가 AssertionError 한 건(`TypeError`·`ENOENT`·import 오류 0건). V2 충족: 머리 단언(Key 둘과 `subtypeUxKey`·F 머리·공용에만 있는 성격·재물 문장·기준 파일 성격 구획)은 통과한 뒤 본문 묶음 단언에서 멈췄고 첫 어긋난 묶음이 `code`(`subtypeCode`)로 TC-001(`code` 가 `typeCodeOf(t)-n` 과 다름)·TC-003(머리 (나))·TC-005(머리 `subtypeSnapshot`)과 다르다. V3 충족: `axis-only`·`undivided` 갈래 화면 대조와 `diffUndivided` 를 실제로 돌렸다. 갈래별 견준 픽스처 수는 아래 TC 표다 | skip: 새 시험 파일만 더했고 운영 코드의 export 심볼 변경 없음 | 이 batch 는 red-first 대상이다. 이 시점에 green 이면 TASK-0a 가 `code` 와 묶음을 채운 것인데 red 였다. 묶음별 어긋난 곳 수(`observe 0 / code 244 / oldSentences 232 / bundleOwn 0 / bundleCount 348 / creatorBundle 0 / undividedTexts 0 / diffUndivided 0`)로 보아 나눌 수 없는 대유형 두 구획 글과 `diffUndivided` 는 기준과 같다. `bundleOwn`·`creatorBundle` 은 묶음이 비어 지금은 빈 대조로 통과하므로 TASK-3 뒤 첫 실행 때 본문 오류가 드러날 수 있다 | 테스트: `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` ← V1·V2·V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(결과 화면의 세부형 문장·묶음·공용에만 있는 문장 판정)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V·결함 종류 대응. 두 갈래·두 로캘·두 문맥의 대조는 같은 결과 화면을 보는 단언 묶음이라 한 시험이다<br>주석 문체: 직역·의인화·자리 0건 |
| 2c | V1(TC-006 몫) 충족 · integration `integration_test/acceptance/epic-20261116/reaction-items.test.ts` 가 `GATE_PARTIAL_RESULT=red` 이고 실패가 AssertionError 한 건(`TypeError`·`ENOENT`·import 오류 0건). V2 충족: 머리 단언(F 머리·`SUBTYPE_SENTENCE_CODES`·`ITEM_KEY_PATTERN` 에 맞는 세부형 항목 키·`diffUnchangedReactions` 거짓 통과 방지)은 통과하고 첫 어긋난 묶음이 `subIdx` 라 TC-001·002·003·005 와 다르다. V3 충족: `diffUnchangedReactions` 와 `axis-only`·`undivided` 픽스처의 화면 반응 항목 대 기준 파일 대조를 실제로 돌렸고 갈래별 견준 픽스처 수는 아래 TC 표다 | skip: 새 시험 파일만 더했고 운영 코드의 export 심볼 변경 없음 | 이 batch 는 red-first 대상이다. 이 시점에 green 이면 TASK-0a 가 세부형 항목을 채운 것인데 red 였다. 묶음별 어긋난 곳 수는 `count 0 / subIdx 290 / subtypeItem 1 / lastSlot 0 / itemKey 0 / unchanged 0 / kindCounts 1 / diffUnchanged 0 / screenKeys 0 / screenBase 0 / save 35 / observe 0` 다. `lastSlot`·`itemKey` 는 세부형 문장이 있는 표본 결과가 0명이라 지금은 견줄 결과가 없어 통과하며 TASK-3 뒤 첫 실행 때 본문 오류가 드러날 수 있다 | 테스트: `integration_test/acceptance/epic-20261116/reaction-items.test.ts` ← V1·V2·V3 — 케이스 1개 / 경계값 1(반응 항목 3~4개)·단위 변환 0·판정 순서 1(마지막 자리 바꾸기)·null 빈값 1(세부형 문장이 없는 결과는 그대로)·화면 동작 1(화면 반응 항목과 저장 요청) — 한 시험 안의 대조라 케이스 수와 합이 다르다<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, TC 원문이 한 시험이고 안의 단언은 같은 반응 항목 고르기를 보는 묶음이다. 결함 종류 합계가 케이스 수와 다른 것은 이 때문이다<br>주석 문체: 직역·의인화·자리 0건 |
| 3a | V1(TC-007 몫) 충족 · widget `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` 가 `GATE_PARTIAL_RESULT=red` 이고 실패가 AssertionError 한 건(`TypeError`·`ENOENT`·import 오류 0건). V2 충족: GA4 대역 1건 머리·F 머리 단언·화면 관측(F 61개를 모두 관측했고 던진 곳 0)이 통과한 뒤 r 고르기 expect 에서 멈췄다. V3 충족: (가)~(라) 네 경우를 모두 담았다. (가)는 r 이 없어 이 시점에 돌지 않으므로 (나)(다)(라)를 따로 확인했다(아래 revert-to-red 칸) | skip: 새 시험 파일만 더했고 운영 코드의 export 심볼 변경 없음 | 이 batch 는 red-first 대상이다. 이 시점에 green 이면 TASK-0a 가 `variant` 있는 항목을 채운 것인데 red 였다. (가)는 r 이 없어 한 번도 돌지 않았다. 그래서 임시로 r 을 variant 없는 결과로 바꾸고 (가) 블록을 뺀 판을 돌려 (나)(다)(라)가 green(저장 요청·이벤트 1건·키 집합·출생 입력 값 0개 단언까지 통과, (라)는 나눌 수 없는 대유형 픽스처가 있어 돌았다)인 것을 확인하고 되돌렸다. 되돌린 판은 다시 r 고르기에서 red 다. (가) 단언 자체는 TASK-3 뒤 첫 실행 때 오류가 드러날 수 있다 | 테스트: `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` ← V1·V2·V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(이벤트 매개변수 대조라 다섯 종류 밖이지만 테스트 계획 TC 원문이 요구해 둔다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응. 네 경우 (가)~(라)는 같은 저장 이벤트를 보는 단언 묶음이라 한 시험이다<br>주석 문체: 직역·의인화·자리 0건 |
| 3b | V1(TC-008 몫) 충족 · widget `test/acceptance/epic-20261116/result-checkout-events.test.tsx` 가 `GATE_PARTIAL_RESULT=green`(1건 통과·실패 0·건너뜀 0). V3 충족: GA4 대역 1건 머리 단언과 L 1행 이상 머리 단언이 통과했고 `result_view`·`checkout_view`·`purchase_button_click` 이 이 순서로 각 1건이며 결제창 대역이 1번 불렸다. 재조정은 TC 원문의 결제 화면 진입점 하나다. 원문의 `checkoutFlowScreenElement` 로 먼저 돌렸더니 그 화면에 `product_name` 요소가 없어 `결제 화면의 product_name: expected null not to be null` 로 red 였다. 그래서 epic-20261115-i2 TC-008 과 같이 결제 route 본문과 같은 `checkoutPageElement` 와 호출 수만 세는 `installOpenerDouble` 로 바꿨다(관측 결과의 `product_name` 과 이벤트 셋은 원문 그대로) | skip: 새 시험 파일만 더했고 운영 코드의 export 심볼 변경 없음 | revert-to-red: 판별자는 `purchase_button_click` 의 기대 `{ product: "luck-deep" }` 를 임시로 `{ product: "probe-product" }` 로 바꾼 사본이다. 결과는 `expected { product: 'luck-deep' } to deeply equal { product: 'probe-product' }` 로 red. 시험이 끝 단언 근처까지 가서 실제 이벤트를 견준다는 뜻이다. 변조는 되돌렸고 되돌린 판이 green 이다 | 테스트: `test/acceptance/epic-20261116/result-checkout-events.test.tsx` ← V1·V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(보존 대조라 다섯 종류 밖이지만 테스트 계획 TC 원문이 요구해 둔다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V 대응. 세 이벤트와 결제창 호출은 한 흐름을 보는 단언 묶음이라 한 시험이다<br>주석 문체: 직역·의인화·자리 0건 |
| 4a | | | | |
| 4b | | | | |
| 4c | | | | |

TC 별 기록. TC 를 쓴 batch 의 워커가 채운다. 테스트 이름 앞머리는 TC-ID 여야 한다. 「계획 시점」 칸은 `context/TASK-0d.md` 4절 값이고 다르면 「첫 실패 단언」 칸 끝에 까닭을 적는다.

| TC | 파일 | 환경 | 이름 앞머리 | 테스트 이름(전체) | 계획 시점 | 첫 실패 단언(또는 통과) | 갈래별 견준 픽스처 수(subtype-trait / axis-only / undivided) |
|---|---|---|---|---|---|---|---|
| env | `integration_test/acceptance/epic-20261116/env.test.ts` | node | `env:` | env: CIC-0002 명령의 두 테스트 루트에 이 에픽 시험 파일이 있다 / env: server-only 모듈 대체가 선다 / env: 시험 D1 에 픽스처 결과 F 를 넣으면 F 머리 단언이 서고 resultPageElement 를 서버 렌더할 수 있다 / env: 화면 관측기 observeSubtypeScreen 을 import 하고 F 결과 하나의 성격 구획 글을 읽는다 / env: jsdom 용 옛 결과 넣기 대체 모듈의 경로 상수가 원본과 같다 / env: jsdom 용 회귀 기준 시각 대체 값이 원본과 같다 / env: 회귀 렌더러가 vitest 안에서 개인·궁합 공유 그림 sha256 과 궁합 본문과 유형 페이지 본문을 낸다 | green | 통과 7건(실패 0·건너뜀 0). 1a 때 6건이고 2a 가 렌더러 시험 하나를 더했다. 래퍼가 green 일 때 건수를 안 내 파일의 시험 수로 적는다 | - |
| env | `test/acceptance/epic-20261116/env.test.tsx` | jsdom | `env:` | env: installGtagProbe 대역이 result_section_view 한 건을 잡는다 / env: 결제 화면 시험 진입점 checkoutFlowScreenElement 를 import 할 수 있다 / env: 화면 관측기 observeSubtypeScreen 과 픽스처 subtypeKindFixtures 를 import 할 수 있다 / env: jsdom 에서 시험 D1 에 seedLegacyResults(db, LEGACY_SUBTYPE_RESULTS_PATH) 로 L 을 넣을 수 있다 | green | 통과 4건(실패 0·건너뜀 0). 처음에는 `observeSubtypeScreen`·`subtypeKindFixtures` import 가 `judgment-golden.ts:19` 의 `TypeError: The URL must be of scheme file` 로 red 였고 `@/test-support/judgment-regression` 의 jsdom 대체(`jsdom-subtype-support.ts`)를 더해 green. 단 jsdom 에서 `observeSubtypeScreen` 을 호출하는 것은 보지 않았다(`createRequire(import.meta.url)` 가 호출 때 읽는다. TC-007 이 쓸 때 3a 가 확인) | - |
| 001 | `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts` | node | `TC-epic-20261116-001` | TC-epic-20261116-001 604명 표본의 결과마다 세부형 코드가 정확히 하나이고 나눌 수 있는 대유형마다 2~4 개, 나눌 수 없는 대유형마다 1개이며 세부형마다 한 명 이상이다 | red(`code` 가 빈 문자열이라 `typeCodeOf(t)-n` 과 다름) | `expect(wrongReadings, "결과 읽기의 subtype.code 가 typeCodeOf(t)-n 꼴이 아닌 표본 …명")` AssertionError — 표본 604명 모두 `code ""`. 머리 단언(표본 604·id 유일·유형마다 1명 이상·`SUBTYPES_PER_TYPE` 2~4·`typeCodeOf` 유일)은 통과. 계획 시점과 같다 | - |
| 002 | `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` | node | `TC-epic-20261116-002` | TC-epic-20261116-002 ko·en 결과 화면에서 나눌 수 있는 대유형은 두 갈래 모두 대유형 판정 자리가 세부형 문장이고 공용에만 있는 문장이 0개이며 나눌 수 없는 대유형은 바꾸기 전 커밋과 같다 | red(`subtypeCode` ≠ `c` 와 묶음 없음) | `expect(failed.length, "… 첫 어긋난 묶음 code …")` AssertionError — `legacy-subtype-t01(L subtype-trait) ko S: subtypeCode ''(기대 't01-1')`. 묶음별 어긋난 곳 수 observe 0 / code 244 / oldSentences 232 / bundleOwn 0 / bundleCount 348 / creatorBundle 0 / undividedTexts 0 / diffUndivided 0. 계획 시점과 같다(`subtypeCode` ≠ `c` 와 묶음 없음). 머리 단언은 통과. 결과 61개(L 32·N 29)를 ko·en·S·C 로 관측했다 | subtype-trait 35 / axis-only 23 / undivided 3 |
| 003 | `integration_test/acceptance/epic-20261116/subtype-overlap.test.ts` | node | `TC-epic-20261116-003` | TC-epic-20261116-003 어떤 두 세부형도, 세부형과 나눌 수 없는 대유형의 공용 문장도 성격·재물 문장을 정규화 뒤 나눠 갖지 않는다 | red(머리 (나) 세부형 문장 목록이 빔) | `expect(emptyLists, "머리 (나): 세부형 문장 목록이 비었거나 빈 문장이 든 칸 …개")` AssertionError — 나눌 수 있는 대유형 × 번호 × 로캘 × 절 전 칸이 `0문장`. 머리 (가)(정규화)·(다)(나눌 수 없는 대유형 공용 성격 문장)는 (나) 앞에서 통과. 계획 시점과 같다. 시험은 (가)·(다)·(나) 순서로 부른다(통과 증거를 같은 출력에 남기려는 순서) | - |
| 004 | `test/acceptance/epic-20261116/regression.test.ts` | node | `TC-epic-20261116-004` | TC-epic-20261116-004 유형 페이지·유형 이름·궁합 본문·공유 그림·성격·재물 밖 절과 소축 ID·유형 키 목록이 바꾸기 전 커밋과 같다 | green | 통과 1건(실패 0·건너뜀 0). 머리 (가)~(마)와 (라) 사본 여덟(`otherSections` 글·`typeName`·개인 `shareImageSha256`·궁합 `bodyText`·유형 페이지 본문·`nonTypeSentencesInSubtypeSections` 글·`subAxisIds` 하나 빼기·`typeKeys` 두 자리 맞바꾸기)이 모두 차이로 잡힌 뒤 `diffOutsideSubtype(before, after)` 가 빈 목록이고 `SUB_AXIS_IDS`·`TYPE_KEYS` 가 기준과 순서까지 같다. 끝 단언을 임시로 `["probe"]` 로 바꾸면 그 줄에서 red 가 되는 것을 확인하고 되돌렸다 | - |
| 005 | `integration_test/acceptance/epic-20261116/determinism.test.ts` | node | `TC-epic-20261116-005` | TC-epic-20261116-005 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이고 32 유형 시험이 통과하며 소축 ID 19개·유형 키 32개가 그대로다 | red(`subtypeSnapshot` 코드가 빈 문자열) | `expect(mismatched, "머리: 앞 20명 중 subtypeSnapshot 의 subtypeCode 가 셈 경로 값과 다른 표본 …명")` AssertionError — 앞 20명 모두 `snapshot ""`. 시각 셋 머리와 「서로 다른 세부형 코드 수 > TYPE_KEYS.length」 머리는 그 앞에서 통과(시험은 이 순서로 부른다). 계획 시점과 같다. 머리가 실패해 본문은 아직 돌지 않았다 | - |
| 006 | `integration_test/acceptance/epic-20261116/reaction-items.test.ts` | node | `TC-epic-20261116-006` | TC-epic-20261116-006 반응 항목이 3~4개이고 성격 특징에 세부형 문장이 있는 결과는 지금 규칙이 고른 것에 세부형 문장이 없을 때만 마지막 자리가 가장 앞선 세부형 문장으로 바뀌며 세부형 항목은 세부형 코드 키로 저장되고 성격 특징에 세부형 문장이 없는 결과는 바꾸기 전과 같다 | red(`subIdx` ≠ `typeIdx` 와 세부형 항목 0개) | `expect(failed.length, "… 첫 어긋난 묶음 subIdx …")` AssertionError — `s001(나눌 수 있음): 세부형 자리 [] 바꾸기 전 판정 자리 [4]`. 묶음별 어긋난 곳 수 count 0 / subIdx 290 / subtypeItem 1 / lastSlot 0 / itemKey 0 / unchanged 0 / kindCounts 1 / diffUnchanged 0 / screenKeys 0 / screenBase 0 / save 35 / observe 0. 계획 시점과 같다(`subIdx` ≠ `typeIdx`). 다른 점은 세부형 문장이 든 표본 결과가 0명이라 「세부형 항목 0개」 는 결과별로 쌓이지 않고 표본 전체 1건(`subtypeItem`)과 저장 35건(`save`)으로 나온다. 머리 단언은 통과 | subtype-trait 35(화면·저장 요청) / axis-only 23(기준 대조) / undivided 3(기준 대조). 표본 604명은 시험이 직접 센 갈래가 0 / 601 / 3(세부형 문장이 없어 `first` 가 없다)이고 `subtypeKindCounts` 는 290 / 311 / 3 이다 |
| 007 | `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` | jsdom | `TC-epic-20261116-007` | TC-epic-20261116-007 세부형 문장 항목에서 맞다를 저장하면 trait_feedback 이 variant 와 함께 1건 나가고 다른 항목에서는 variant 없이 1건 나가며 출생 입력 값이 없다 | red(`variant` 있는 항목의 결과 r 이 없음) | `expect(r, "r: variant 가 있는 반응 항목이 든 결과가 F 61개 가운데 있다(관측 61개, variant 있는 항목 0개)…").not.toBeNull()` AssertionError. GA4 대역 1건 머리·F 머리 단언·화면 관측(던진 곳 0)은 그 앞에서 통과했다. 계획 시점과 같다. (나)(다)(라)는 r 앞에서 멈춰 이 판에서는 돌지 않는다(임시 확인은 6절 3a 행) | subtype-trait 해당 없음(r 이 없어 돌지 않음) / axis-only 1(a) / undivided 1(u)(둘 다 r 앞에서 멈춰 이 판에서는 돌지 않음). 관측은 F 61개 전부 |
| 008 | `test/acceptance/epic-20261116/result-checkout-events.test.tsx` | jsdom | `TC-epic-20261116-008` | TC-epic-20261116-008 결과 화면을 열고 결제 화면에서 구매 버튼을 누르면 result_view·checkout_view·purchase_button_click 이 이 순서로 각 1건 나가고 결제창 대역이 1번 불린다 | green | 통과 1건(실패 0·건너뜀 0). GA4 대역 1건 머리와 L 1행 이상 머리 통과 뒤 `guide_button` 1개·`href` 끝 `/result/<r>/checkout`·`product_name` 글 있음·동의 칸 확인·`result_view` 키 `type_changed`·`type_key`(variant 없음)·`checkout_view`·`purchase_button_click` 이 `{ product: "luck-deep" }`·결제창 대역 1번. 끝 단언을 임시로 `probe-product` 로 바꾸면 그 줄에서 red 가 되는 것을 확인하고 되돌렸다 | - |

확인 기록. 4 단계와 환경 기록이다. PR 본문에도 한 줄씩 옮긴다.

- 앞 에픽 고치기 전후 `--only` 결과(파일별 통과·실패 수 전과 후) 고친 파일·줄과 고치기 전후 단언 해당 없음으로 적은 파일:
- `RegressionRenderer` 를 만든 방식(리스크 1 의 (가) 또는 (나))과 막힌 모듈이 있으면 그 이름: (가). `integration_test/acceptance/epic-20261116/support/regression-after.ts` 가 `regressionRenderer()` 를 만든다. 시험 파일 머리의 `vi.mock`(`server-only`·`@/lib/db`→`fixtureDbModule`·구매 저장소·`next/headers`·`navigation`·`cache`)이 환경을 대체하고 `next/og` 는 바꾸지 않아 공유 그림은 실제 `ImageResponse` 응답 바이트의 sha256 이다. 궁합은 `matches` 표에 `SUBTYPE_REGRESSION_PAIRS` 를 넣고 `@/app/[locale]/match/[id]/page` 와 `opengraph-image` 를 부른다. 유형은 `@/app/[locale]/type/[slug]/page` 를 부른다. 막힌 모듈은 없다. `@/lib/purchase`·`report-view`·`actions` 는 바꾸지 않아도 기준과 같은 값이 나왔다. `afterRegression()` 은 파일마다 한 번만 부르고 호출 동안 `OWNER_SECRET` 을 빼고 요청 쿠키를 비운다
- jsdom 대체(`jsdom-subtype-support.ts`)를 만들었는지와 까닭:
- TC-004 를 돌린 환경(머신·Node 판)과 기준을 뽑은 환경(macOS Darwin 27.2.0 Node v22.19.0)의 차이: 돌린 환경이 macOS Darwin 27.2.0 Node v22.19.0 로 기준을 뽑은 환경과 같다(저장소 `.nvmrc` 는 22.23.4). 공유 그림 sha256 어긋남 0이라 리스크 3 절차를 밟지 않았다
- `git diff --stat origin/epic/epic-20261116 -- apps packages` 출력:

## N. Notes

1. V5 의 「바뀐 파일이 `test/acceptance/` 와 `integration_test/acceptance/` 아래뿐」 은 코드 파일 기준으로 읽는다. 이 구현 문서(`.planning/epics/epic-20261116/impl/TASK-0d.md`)와 6절 기록은 뺀다. 이 task 의 쓰기 범위가 시험 경로와 구현 문서 둘이기 때문이다.
2. 시험 파일 하나는 TC 하나만 담고 이름 앞머리에 TC-ID 를 둔다. `baseline: green` 파일(TC-004·008)에는 F 머리 단언과 세부형 문장·묶음·`variant` 를 요구하는 머리 단언을 두지 않는다. `subtypeUxKey` 단언은 TC-002 파일에만 둔다. TC-001·003·005 는 F·기준 파일·옛 결과 덤프를 읽지 않는다. TC-008 은 L 의 첫 행 하나만 쓴다.
3. TC-006 은 「가장 앞선 세부형 문장」 과 갈래를 시험이 `features` 를 직접 훑어 찾는다. `selectReactionItems` 와 `subtypeResultKindOf` 로 같은 값을 다시 만들어 견주지 않는다(`context/TASK-3.md` 2절 N). TC-002 는 세부형 항목을 `variant` 가 아니라 항목 키 머리(`SUBTYPE_SYSTEM`)로 가른다.
4. TC-001·005 의 red-first 는 `reading.subtype.code` 가 빈 문자열인 것으로 선다. 이 시점에 green 이면 TASK-0a 가 `code` 를 채운 것이다. 시험을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
5. 환경 값(`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ`)은 job 환경에 넣지 않는다. 영어 판은 `englishConfigModule`(`@/i18n/config` 모듈 대체)로 켜고 끝에서 되돌린다. 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘기고 `TZ` 는 정하지 않는다. 결과를 만든 브라우저 쿠키 서명용 `OWNER_SECRET` 은 `vi.stubEnv` 로 시험 안에서만 둔다(`epic-20261115-i2/legacy-result-screen.test.ts` 선례).
6. 4 단계에서 `selectReactionItems` 와 `personalityBodySentences` 로 바꾼 기대값은 세부형 항목이 없는 지금 `pickReactionItems` 와 `features.slice(n)` 과 같은 값을 낸다. 그래서 고친 단언이 지금도 서고 TASK-3 뒤에도 선다. `epic-20261115-i2/trait-feedback.test.tsx` 는 대상 판정이 0개라 머리에서 이미 실패한다(그 파일 7~10행 주석). 그 파일 133행 고치기는 실행으로 확인되지 않는다. 고치기 전후 실패 수와 실패 지점이 같은지와 고친 줄이 문법·import 로 깨지지 않았는지를 `--only` 출력으로 본다.
