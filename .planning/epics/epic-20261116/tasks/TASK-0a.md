<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
decided-by: [ADR-0039, UXDR-0031, UXDR-0035]
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 세부형 자르기 표 `SUBTYPE_SPEC`(나눌 수 없는 대유형은 `null`)을 604명 표본으로 박고(자르기 task), ADR-0039 6절 심볼·시험 도움·반응 항목 고르기 함수를 두며, 바꾸기 전 기준 파일과 옛 결과 덤프를 뽑는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. ADR-0039 N절 「S4a 계획에 남기는 것」 의 자르기 task 와, 시험 작성 task 가 읽을 기준 파일 뽑기를 이 task 하나에 둔다. 사용자에게 보이는 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0039 2.1(세부형 수와 코드)·2.2(자르는 값 정하기)·2.6(반응 항목 고르기 함수)·2.7·2.8(기준 파일·갈래·픽스처)·6절 시그니처. REQ-epic-20261116-001~007 의 인터페이스와 데이터.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(결과 문장·화면·반응 항목·이벤트 그대로). 개발자와 TASK-0d 는 6절 심볼을 import 해 컴파일할 수 있다. `subtypeOf(computeAxes(input))` 가 실제 세부형을 내고 `SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES`·`subtypeKindFixtures()` 가 실제 값이다. 결과 읽기의 `reading.subtype` 은 `typeKey`·`n`·`axis` 가 실제이고 `code` 만 빈 문자열이다. 바꾸기 전 기준 파일과 옛 결과 덤프가 커밋돼 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 지금 이름과 자리는 `context/TASK-0a.md` 5절(S4a 가 본 Source 값), S4a 가 6절에 맞춰 정한 것은 같은 파일 7절이다.
  - 먼저 세는 것(batch 1, 새 파일만): `packages/axes/src/subtypes.ts`(6절 전부, 실제. `SUBTYPE_SPEC` 은 `SubtypeRule | null`, `isDividedType`·`subtypeCountOf`, `Subtype.axis` 는 `SubAxisId | null`), `apps/web/server/result-view/subtypes.ts`(6절 전부, 실제. `typeCodeOf` 는 `t01`~`t32`, `SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES`, `typeSentenceIndexOf`, `TYPE_SENTENCE_JUDGMENTS`·`WEALTH_SECTION_ID` 값은 Source 를 읽어 박는다), `apps/web/server/result-view/subtype-reading.ts` 의 `SubtypeResultKind`·`subtypeKindOfFeatures`(7절 10), `apps/web/scripts/calibrate-subtypes.ts`(ADR-0039 2.2 절차. 표본 1명 유형은 `spec` `null`·`undivided` 로 내고 종료 0. `reach` 칸은 7절 3). 스크립트를 돌려 `SUBTYPE_SPEC` 을 박고 출력 JSON 을 `.planning/epics/epic-20261116/impl/calibrate-subtypes.json` 에 둔다. V5 의 멈춤 조건을 여기서 본다.
  - 시험 도움(실제, 새 파일): `apps/web/test-support/subtype-sample.ts`(`SubtypeCoverage.singletonTypes`, `subtypeFixtureInputs`, `SubtypeKindFixture`·`subtypeKindFixtures`·`subtypeKindCounts`, `SUBTYPE_REGRESSION_PAIRS`, `subtypeSnapshot`·`countSubtypeChanges`)·`subtype-regression.ts`(`PersonalRegression.subtypeSections`·`reactionItems`, `diffOutsideSubtype`(`subAxisIds`·`typeKeys` 는 순서까지), `diffUndivided`, `diffUnchangedReactions`)·`subtype-screen.ts`(6절 전부. `kind` 칸 포함). `packages/narrate/src/subtypes/subtype-sentences.ts` 의 `sharedTypeSentences`·`normalizeSentenceForOverlap`·`subtypeSentences`·`subtypeSentenceOverlaps`(세부형 쌍과 `against: 'shared'` 대조 둘 다)는 실제 함수이고 자료 `SUBTYPE_SENTENCES` 만 비어 있다(`data/types-01-16.ts`·`data/types-17-32.ts` 빈 기록. 7절 7).
  - 바꾸기 전 기준(batch 2, 기존 파일을 고치기 전): `apps/web/scripts/dump-subtype-regression.ts` 와 그것이 쓰는 `apps/web/test-support/__fixtures__/subtype-regression-base.json`·`legacy-subtype-results.json`. 스크립트 안 가드와 덤프 꼴은 `context/TASK-0a.md` 7절 4·5 다. `referenceTime` 은 `2026-11-17T00:00:00+09:00` 이다. 기준의 `personal` 은 `subtypeKindFixtures()` 의 id 전부를 담고 칸마다 `subtypeSections`(성격 설명 `features`·`others` 와 재물 구획 문장 전부)와 `reactionItems`(`pickReactionItems` 항목 + 시기 항목)를 담는다. `subAxisIds`·`typeKeys` 는 지금 순서 그대로 담는다.
  - 스텁과 칸 더하기(batch 3, 기존 파일): `packages/axes/src/index.ts`·`packages/narrate/src/index.ts` 의 export, `ResultReading.subtype` 필수 칸(값은 `{ code: "", typeKey, n, axis }`. `typeKey`·`n`·`axis` 는 `subtypeOf(computeAxes(input))` 의 실제 값이고 `code` 만 빈 문자열 스텁이다. 7절 9), `buildResultReading` 넷째 인자(7절 2. 받기만 하고 문장은 바꾸지 않는다), `apps/web/server/result-view/subtype-reading.ts` 의 `applySubtypeSentences`(받은 읽기를 그대로 돌려준다)와 `subtypeResultKindOf`(실제), `assemble.ts` 의 `SubtypeGroup`·`SubtypeRun`·`subtypeRunsOf`(빈 배열)·`FoldedSectionModel.subtypeRuns` 선택 칸, `apps/web/components/result-layout/ux-key.ts` 의 `subtypeUxKey`(실제), `SectionSentences.tsx` 의 `subtypeRuns` 선택 prop(받기만 한다). `apps/web/server/results/korean-sentences.ts` 의 `listKoreanResultSentences()` 가 한국어 `SUBTYPE_SENTENCES` 문장을 함께 내게 잇는다(지금은 0개).
  - 반응 항목 고르기(batch 3, 실제. 7절 8): `apps/web/server/result-view/reaction-items.ts` 에 `selectReactionItems`·`personalityBodySentences` 를 더한다(`pickReactionItems`·`itemKeyOf`·`ITEM_KEY_PATTERN` 은 그대로). 운영 호출처를 바꾼다: `assemble.ts` 의 창작자 반응 항목(`selectReactionItems`)과 성격 설명 본문(`personalityBodySentences(reading.personality, 창작자면 items, 아니면 null)`), `timing-item.ts` 의 `reactionItemKeysOf`. 시험 도움 `apps/web/test-support/fixed-judgment-screen.ts` 의 `pickReactionItems` 호출도 `selectReactionItems` 로 바꾼다. 세부형 출처 문장이 아직 결과 읽기에 없어 출력은 바꾸기 전과 같다.
  - 기존 비인수 시험: 결과 읽기를 통째로 견주는 시험과 시험용 결과 읽기 생성 함수는 같은 커밋에서 기존 칸만 견주는 꼴(`toMatchObject`)로 고치고 생성 함수가 `subtype` 칸을 채우게 한다. 기대값은 바꾸지 않는다(ADR-0039 2.9).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `subtype spec covers sample`, `subtype codes fit item key and ga4 value`(`typeCodeOf` 가 `TYPE_KEYS` 순서대로 `t01`~`t32`), `subtype source maps to type axis`, `type sentence index matches shared list`(표본 앞 몇 명의 `{ subtypeSentences: false }` 읽기 ko·en 에서 `features`·`others`·재물 구획), `select reaction items swaps last slot only`, `reaction keys match selected items`, `chooseSubtypeRule` 절차 시험(동점 규칙·후보 없음 null), `isTypeSentenceSource` 가 `<영역>_nuance` 에 거짓인 시험, `subtypeSentenceOverlaps` 가 손으로 만든 자료에서 세부형 쌍 겹침과 `against: 'shared'` 겹침을 각각 내는 시험, 갈래 시험(`subtypeKindOfFeatures` 세 갈래, 표본 전체에서 `subtypeKindCounts` 가 `subtypeResultKindOf(buildResultReading(…))` 로 센 수와 같고 `{ subtypeSentences: false }` 읽기에서도 같다), `diffUndivided` 가 나눌 수 없는 대유형 픽스처의 `subtypeSections`·`reactionItems` 한 칸을 바꾼 사본에서 빈 목록이 아닌 시험, `diffUnchangedReactions` 가 `axis-only` 픽스처의 `reactionItems` 한 칸을 바꾼 사본에서 빈 목록이 아니고 `subtype-trait` 픽스처의 같은 칸을 바꾼 사본에서는 빈 목록인 시험, 6절 심볼 export 표 시험 `apps/web/test-support/__tests__/adr-0039-exports.test.ts`(선례 `adr-0040-exports.test.ts`), 픽스처 꼴 시험(`subtypeFixtureInputs()` 길이·코드 집합이 `SUBTYPE_CODES`, `subtypeKindFixtures()` 의 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 같고 `subtype-trait`·`axis-only` 갈래가 각각 하나 이상이며 기준 파일 `personal` 의 id 집합과 같다, 덤프 `TYPE_KEYS.length` 행·`inputId` 서로 다름·유형 키 집합이 `TYPE_KEYS`, `SUBTYPE_REGRESSION_PAIRS` 에 다른 대유형 짝·같은 대유형 두 세부형 짝·나눌 수 없는 대유형이 든 짝이 각각 하나 이상).
  - 확인 기록: `.planning/epics/epic-20261116/impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 4절 확인 항목의 답을 한 줄씩 적는다.
- 명시적 제외 (non-goals): 세부형 문장 자료(TASK-1·2), `reading.subtype.code` 를 실제 세부형 코드로 채우기·문장 바꾸기·묶음 렌더·`variant` 이벤트·`events.ts`·`ReactionList.tsx`(TASK-3), 인수 테스트와 앞 에픽 인수 시험(TASK-0d, QA 소유 경로 `test/acceptance/`·`integration_test/acceptance/`). `ultra.config.json`·CI workflow 는 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 모든 결과 문장과 결과 화면 HTML, 반응 항목과 항목 키, `computeAxes` 반환 꼴, `SUB_AXIS_IDS`·`TYPE_KEYS`(순서 포함), `pickReactionItems` 의 시그니처와 동작, `getResultReadingSource` 가 넷째 인자로 넘기는 해(`kstYear(now)`), `seedLegacyResults(db)` 를 인자 하나로 부르는 기존 시험, `apps/web/server/results/__fixtures__/selection-base.json`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0039 2.1·2.2·2.4·2.6·2.7·2.8·2.9·6절·N절(사본 `context/TASK-0a.md`). 새 외부 도구가 없다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116 -- test/acceptance integration_test/acceptance` 출력이 비어 있다.
- [ ] V2: `node apps/web/scripts/calibrate-subtypes.ts --check` 가 종료 0 이다. `corepack pnpm test packages/axes packages/narrate/src/subtypes apps/web/server/result-view apps/web/test-support/__tests__` 가 통과하고 건너뜀이 0 이며 그 안에 2절 「비인수 단위 시험」 이 모두 돈다(`subtype spec covers sample` 은 604명 표본에서 `SUBTYPE_SPEC` 의 `null` 유형이 표본 1명 유형과 같은 집합, 나눌 수 있는 유형마다 코드 둘, 나눌 수 없는 유형마다 하나, `missing` 빈 목록). PR 본문에 유형마다 유형 코드·가르는 소축·자르는 값·세부형 인원을 한 줄씩, 나눌 수 없는 대유형 목록과 갈래별 표본 수(`subtype-trait`·`axis-only`·`undivided`)를 한 줄씩 적는다.
- [ ] V3: 바꾸기 전 기준이 기존 파일을 고치기 전 코드에서 나왔다. 기준을 뽑은 커밋에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <e5642f19 의 40자 sha> --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 기존 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다). 두 파일의 `baseCommit` 이 그 sha(`git log --oneline -1 e5642f19` 로 확인)이고 `referenceTime` 이 `2026-11-17T00:00:00+09:00` 이다. 기준은 `personal` 에 `subtypeKindFixtures()` 전부 × ko·en(칸마다 `subtypeSections`·`reactionItems` 포함), `compat` 에 `SUBTYPE_REGRESSION_PAIRS` 전부 × ko·en, `typePages` 에 32 유형 키의 ko, `subAxisIds` 19개와 `typeKeys` 32개(지금 순서)를 담는다. `nonTypeSentencesInSubtypeSections` 가 비어 있지 않은 개인 칸이 하나 이상이다. 덤프는 `TYPE_KEYS.length` 행이고 행마다 `inputId` 가 있다. PR 본문에 기준을 뽑은 커밋 sha 를 적는다.
- [ ] V4: 스텁과 반응 항목 고르기 함수를 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(`diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions` 차이 경로 0개에 더해 세 갈래 모든 픽스처의 `subtypeSections`·`reactionItems` 가 기준과 같다. 이 task 는 어느 결과의 문장·반응 항목도 바꾸지 않는다. `context/TASK-0a.md` 7절 4). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116 -- packages/narrate/src/locales packages/engines packages/match apps/web/lib/analytics apps/web/components/reactions` 출력이 비어 있다. 6절 심볼이 모두 그 경로에서 export 되고(`adr-0039-exports.test.ts`) PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. `buildResultReading(input, 'ko', R0)` 의 `subtype.code` 는 빈 문자열이고 `subtype.n`·`subtype.axis` 는 `subtypeOf(computeAxes(input))` 와 같다(단위 시험으로 본다).
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목의 답과 `calibrate-subtypes.json` 의 `reach` 값(`kinds`·`axisOnlyTypes`·`swapped.count`·`undividedSharedOverlap` 포함), 유형 키 → 유형 코드 대응표, `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 의 겹침(열쇠 목록이나 「없음」)이 한 줄씩 있다. batch 1 에서 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) `calibrate-subtypes` 가 종료 1(표본 2명 이상인데 나뉘지 않는 대유형이나 표본 0명 유형. 그 유형 키와 표본 수) → 상류 확인 요청 「2명 이상인데 나뉘지 않는 대유형」(`[S2]`), (2) `TYPE_SENTENCE_JUDGMENTS.wealth` 가 비거나 `reach.wealth.withTypeSentence` 가 0 → 「유형 단위 출처가 없을 때」(`[S0]`. 재물 구획 문장의 판정 열쇠 목록을 함께 적는다), (3) `reach.kinds["subtype-trait"]` 가 0 → 「성격 특징에 세부형 문장이 있는 표본 결과가 0」(`[S0]`. 갈래별 수를 함께 적는다), (4) `reach.dividedWithoutOthersTypeSentence.count` 가 0 보다 큼(성격 제목줄·설명의 출처가 유형 단위 판정이 아니다) → 「성격 제목줄·설명이 대유형 판정 자리가 아닐 때」(`[S0]`. 그 수와 앞 다섯 id, 제목줄·설명 문장의 판정 열쇠를 함께 적는다). `reach.kinds["axis-only"]` 가 0 보다 큰 것은 멈출 까닭이 아니다(Q-epic-20261116-03 가정. 앞 판 워커 셈 311).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- 재계획(2026-11-19): 앞 두 판 계획으로 이 task 가 두 번 돌다 멈췄다(아래 blocked 사유 둘). 멈춘 조건은 모두 PRD 가 답했다(Q-epic-20261116-01·02·03, 권고안 (a) 셋). 표본 1명 유형은 `SUBTYPE_SPEC` `null` 이고(종료 0), 반응 항목 앞 3~4개에 유형 단위 문장이 없는 결과(463)는 `selectReactionItems` 의 마지막 자리 규칙이 받으며, 성격 특징이 모두 소축 문장인 결과(311)는 반응 항목을 그대로 두고 성격 제목줄·설명과 재물운 절만 세부형 문장으로 바뀐다. 그래서 앞 판의 V5 (3)(`dividedWithoutFeatureTypeSentence` 가 0 보다 크면 멈춤)은 없어졌다.
- 앞 판 워커가 남긴 브랜치나 커밋(batch 1)이 있으면 이어 쓰되 이 판과 다른 곳을 고친다: `typeCodeOf` 대응(`TYPE_PART_CODE` 꼴 → `t01`~`t32`)과 그에 따라 달라지는 `SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES`, `typeSentenceIndexOf`, `SubtypeResultKind`·`subtypeKindOfFeatures`, `reach` 의 `kinds`·`axisOnlyTypes`·`dividedWithoutOthersTypeSentence` 칸(앞 판의 `dividedWithoutFeatureTypeSentence`·`undividedWithoutFeatureTypeSentence` 는 뺀다), `calibrate-subtypes.json` 다시 뽑기. `SUBTYPE_SPEC` 값 자체(소축·자르는 값·`null` 칸)는 절차가 같아 달라지지 않아야 한다(`--check` 로 확인).
- batch 순서를 지킨다: (1) 새 파일만 더해 자르기 표와 `reach` 를 세고 V5 멈춤 조건을 본다 → (2) 새 파일만 있는 상태에서 기준 파일·옛 결과 덤프를 뽑아 커밋한다 → (3) 기존 파일에 export·칸·스텁·반응 항목 고르기 함수를 더한다. (2) 의 스크립트 가드가 (3) 뒤에는 종료 1 이라 순서를 바꾸면 기준을 뽑을 수 없다. batch 1·2 의 스크립트와 시험 도움은 패키지 `index.ts` 를 고치기 전이라 새 파일을 상대 경로로 import 한다. batch 2 의 `reactionItems` 는 기존 `pickReactionItems` 와 시기 항목 키로 만든다(`selectReactionItems` 는 batch 3 에 생긴다). batch 2 의 픽스처 갈래는 `reading.subtype` 칸 없이 `subtypeKindOfFeatures(isDividedType(…), features)` 로 낸다(`context/TASK-0a.md` 7절 10).
- `reading.subtype.code` 만 스텁으로 두는 까닭: TC-epic-20261116-001·005 는 red-first 여야 하고(`baseline: green` 이 아니다) 이 에픽은 자르기 task 앞에 작성 task 를 따로 둘 수 없다(INDEX N절 「테스트 계획과 다르게 정한 것」). `axis` 는 갈래(`subtypeResultKindOf`)가 읽으므로 실제 값이어야 한다. 이 task 가 `code` 까지 채우면 TASK-0d 시점에 두 TC 가 green 이라 red-first 가 실패한다.
- 반응 항목 고르기 함수를 이 task 에서 실제로 두는 까닭: 화면·반응 API 의 반응 항목을 `pickReactionItems` 로 만들어 견주는 앞 에픽 인수 시험(QA 소유)을 진입 웨이브의 TASK-0d 가 `selectReactionItems` 로 미리 고쳐야 TASK-3 뒤에도 그 시험이 선다. 세부형 출처 문장이 없는 동안에는 두 함수가 같은 값을 내 동작이 바뀌지 않는다(V4).
- 남은 위험: 자르기·시험 도움 셋·기준 덤프(공유 그림 sha256 포함)·스텁·반응 항목 고르기를 한 워커 세션(3600초)에 다 못 끝낼 수 있다. 못 끝내면 batch 단위로 끊어 `needs_human` 으로 보고한다. 공유 그림 sha256 은 글꼴·렌더러 판이 같은 환경에서만 같다(ADR-0039 2.7). 기준을 뽑은 환경(로컬 워커 머신)을 확인 기록에 적는다.

### blocked 사유 (2026-11-18)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: V5 멈춤 조건 (1) 나눌 수 없는 대유형 3개(각 표본 1명)와 (3) reactionWithoutTypeSentence.count=463(앞 다섯 s000~s004)이 성립해 batch 6 이후를 시작하지 않았다 · 세션 438c4b9c-fcf2-4ca8-a656-fbb62a9a82ee · 기록: ultra_run_one (2026-11-18)

### blocked 사유 (2026-11-19)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: V5 멈춤 조건 (3) 성립: reach.dividedWithoutFeatureTypeSentence.count=311(앞 다섯 s000,s002,s003,s004,s009, 나눌 수 있는 대유형 29개 가운데 23개) → 상류 확인 요청 「성격 특징에 세부형 문장이 없는 결과」([S2]). batch 1 커밋(브랜치 feat/epic-20261116-TA · 세션 e33b559c-86e0-48de-9e19-cba444d8f527 · 기록: ultra_run_one (2026-11-19)
