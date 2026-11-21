<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i2-001, REQ-epic-20261116-i2-002, REQ-epic-20261116-i2-003, UX-epic-20261116-i2-01]
tested-by: [TC-epic-20261116-i2-001, TC-epic-20261116-i2-002, TC-epic-20261116-i2-003, TC-epic-20261116-i2-004]
decided-by: [ADR-0045, UXDR-0037, UXDR-0035]
input-docs:
  - .planning/epics/epic-20261116-i2/brief.md
  - .planning/epics/epic-20261116-i2/context/TASK-1.md
  - .planning/epics/epic-20261116-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 반응 항목 마지막 자리를 성격 설명의 세부형 문장으로 바꾸고(`selectReactionItemsFor`), `reaction_view` 를 보내며, 세부형별 반응 집계(`--by-subtype`)를 만든다

## 1. 목적

성격 특징이 모두 소축 문장인 결과(앞 증분 표본 311명 꼴)의 반응 항목에도 세부형 문장 항목을 넣어 맞다 비율을 잴 수 있게 하고, 반응 항목이 그려진 것을 세는 이벤트와 운영 집계를 더한다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i2-001·002·003, ADR-0045 2.1~2.3, UXDR-0037, UX-epic-20261116-i2-01.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 만든 브라우저에서 나눌 수 있는 대유형의 결과마다 반응 항목에 세부형 문장 항목이 있고 새 항목에 맞다·아니다를 저장할 수 있다. 분석 쿠키를 허용한 방문자에게 반응 항목이 그려지면 `reaction_view` 가 한 번 나가고 세부형 문장 반응에는 `variant` 가 붙는다. 운영자는 `reaction-tally --by-subtype` 로 세부형 코드·항목 키별 맞다·아니다 건수를 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 지금 이름과 자리는 `context/TASK-1.md` 와 `impl/TASK-0a.md` 확인 항목 4 가 정한다.
  - `apps/web/server/result-view/reaction-items.ts`(`selectReactionItemsFor` 실제 규칙. TASK-0a 가 호출처를 이미 바꿔 두었다). `personalityBodySentences`·`reactionItemKeysOf` 는 시그니처·동작 그대로 새 항목을 받는다.
  - `apps/web/lib/analytics/events.ts`(`reaction_view` 이벤트와 `ANALYTICS_EVENT_PARAMS`), `apps/web/components/reactions/ReactionViewTracker.tsx`(새 파일)와 결과 본문이 `ReactionList` 를 그리는 자리(반응 항목이 1개 이상일 때만 같이 그린다. `ReactionList` props 는 바꾸지 않는다).
  - `apps/web/server/metrics/subtype-tally.ts`(스텁을 실제로)와 `apps/web/scripts/ops/reaction-tally.ts`(`--by-subtype`. 없으면 출력은 지금 그대로).
  - 앞 증분이 후보 글이 서술문이 아니라고 `impl/TASK-0a.md` 에 적었으면 둘째로 작은 `slot` 으로 넘기는 규칙을 `selectReactionItemsFor` 에 더한다.
  - 비인수 단위 시험(CIC-0001): `select reaction items for stub equals select reaction items`(TASK-0a 의 스텁 동치 시험)를 새 규칙을 받는 시험으로 바꾼다. 그리고 ADR-0045 6절의 필수 게이트 시험 다섯: `reaction candidate for every divided result`(604명 표본, 후보 없는 결과 수를 센다)·`reaction keys match selected items`(ko·en)·`reaction_view params are subtype codes`·`trait_feedback variant is subtype sentence code`(604명 표본 전수)·`tally by subtype matches hand count`. 이 시험들은 `apps/web/` 의 비인수 경로에 둔다.
- 명시적 제외 (non-goals): 유형 페이지·`TYPE_PAGE_FIXES`·`applyTypePageSentences`(TASK-2·3), 인수 테스트와 앞 에픽 인수 시험(TASK-0d, QA 소유 경로), 반응 API 요청·응답 꼴·저장소, 동의 장치(`trackEvent` 의 동의 로직), 결제 화면, 결과 읽기의 문장·출처·순서, GA4 속성 설정(운영자 배포 체크리스트).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 성격 특징에 세부형 문장이 있는 결과(`subtype-trait`)와 나눌 수 없는 대유형 결과의 반응 항목, `trait_feedback` 의 이름·세는 시점, `result_view`·`checkout_view`·`purchase_button_click` 이벤트, 반응 API `handleReactionRequest` 의 처리 순서, `reaction-tally` 의 기존 출력(`formatReactionTally`), 기존 인수 시험(TASK-0d 가 새 규칙에 맞게 미리 고쳤다).

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 스텁·시험 도움과 TASK-0d 의 인수 테스트가 머지돼 있어야 한다).
- 외부 자원·결정: ADR-0045 2.1~2.3, UXDR-0037, analytics-spec EVT-01·02(사본 `context/TASK-1.md`). TC 원문은 `context/TASK-0d.md` 3절. 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `git diff --stat epic/epic-20261116-i2 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: 2절 필수 게이트 시험 다섯과 바뀐 스텁 동치 시험이 `corepack pnpm test apps/web/server/result-view apps/web/server/metrics apps/web/lib/analytics apps/web/scripts apps/web/components/reactions` 에서 통과하고 건너뜀이 0 이다. 후보 없는 나눌 수 있는 대유형 결과 수가 0 이고 PR 본문에 604명 표본의 갈래별 결과 수와 `axis-only` 중 마지막 자리가 바뀐 결과 수를 적는다. `git grep -n "selectReactionItems(" -- apps/web/server apps/web/components apps/web/app` 결과가 `reaction-items.ts` 안과 `__tests__` 뿐이다.
- [ ] V3: TC-epic-20261116-i2-001·002·003·004 가 통과한다: `corepack pnpm test integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts integration_test/acceptance/epic-20261116-i2/reaction-save.test.ts test/acceptance/epic-20261116-i2/reaction-view-events.test.tsx integration_test/acceptance/epic-20261116-i2/tally-by-subtype.test.ts` (이 TC 들의 파일은 TASK-0d 가 쓴 것이다).
- [ ] V4: `baseline: green` TC 와 앞 에픽 시험이 그대로 통과한다: `corepack pnpm test test/acceptance/epic-20261116-i2/regression.test.ts test/acceptance/epic-20261116-i2/result-checkout-events.test.tsx integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts test/acceptance/epic-20261115-i2 test/acceptance/e2-e3-54-23 test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap integration_test/acceptance/epic-20261116 integration_test/acceptance/epic-20261115-i2`. 인수 시험이 못 고칠 시험(QA 소유)이 새로 red 면 시험을 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 멈춘다.
- [ ] V5: `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 `axis-only` 픽스처의 반응 항목 마지막 자리 차이만 보이고 `diffOutsideSubtype`·`diffDividedSections`·`diffUndivided`·`diffUnchangedReactions` 는 차이 0 이다(결과 읽기의 문장·출처·순서·유형 키·세부형 코드가 그대로다). `reaction-tally` 가 `--by-subtype` 없이 기존 출력과 같음을 `corepack pnpm test apps/web/scripts/ops` 로 확인한다. `ui_lint`: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0 건이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- ADR-0045 가 TASK-0a 몫으로 적은 확인(후보 글이 서술문인지)은 `impl/TASK-0a.md` 에 있다. 그 답이 「서술문 아님」 이면 둘째로 작은 `slot` 규칙을 더하고 `impl/TASK-1.md` 에 적는다. TASK-0d 의 시험이 그 규칙을 이미 따른다.
- `reaction_view` 의 `variant` 허용 셋은 TASK-0a 가 `SUBTYPE_CODES` 로 넓혀 두었다. 이 task 는 이벤트와 그리는 자리만 더한다.
- 남은 위험:
  - 반응 항목이 마지막 자리를 세부형 문장에 내준 결과에서 그 항목에 이미 저장된 반응은 화면에서 빠진다(운영에 쌓인 반응이 없다는 가정. A-epic-20261116-i2-03). 시험으로 두지 않았고 배포 체크리스트가 맡는다.
  - 다른 브라우저 세션이 MET-epic-20261116-i2-02 분모에 든다. 판정 해석 문제이고 ADR-0045 N절 상류 확인 요청이 올렸다. 시험이 볼 수 없다.
  - 이 task 의 시험이 `ReactionViewTracker` 를 그리는 자리(결과 본문이 `ReactionList` 를 그리는 컴포넌트)를 못 찾으면 `impl/TASK-0a.md` 확인 항목 4 를 다시 보고 그래도 안 되면 `spec_gap` 으로 멈춘다.
