<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-0a.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 세부형 자르기 표와 ADR-0039 6절 심볼·반응 항목 고르기 함수, 바꾸기 전 기준 덤프 (재계획 r3)

## 판정 요약

- 만드는 것: (1) 새 파일만으로 자르기 표 `SUBTYPE_SPEC`·세부형 코드(`t01`~`t32`)·문장 틀·`calibrate-subtypes`·시험 도움을 두고 `reach` 로 V5 멈춤 조건을 판정한다. (2) 새 파일만 있는 상태에서 `dump-subtype-regression` 으로 기준 파일과 옛 결과 덤프를 뽑는다. (3) 그 뒤에 기존 파일에 export·`ResultReading.subtype` 스텁·`selectReactionItems`·묶음 자리 스텁을 더하고 `--check-all` 로 바뀐 것이 없음을 본다. 사용자에게 보이는 동작은 그대로다.
- 지금 판정할 것: 없음. task V·brief·청사진과 다르게 가는 결정이 없다. 앞 판이 멈춘 세 조건은 PRD 가 답했다(Q-epic-20261116-01·02·03).
- 남은 위험: (가) batch 2 덤프가 평 Node 에서 결과·궁합·유형 페이지와 공유 그림을 그려야 하는데 이 저장소에 그 선례가 없다(5절). (나) 한 워커 세션(3600초)에 다 못 끝낼 수 있어 commit 단위로 끊어 `needs_human` 으로 보고한다. (다) 공유 그림 sha256 은 글꼴·렌더러 판이 같은 환경에서만 같아 뽑은 환경을 확인 기록에 적는다. (라) 이번 판의 `reach` 값이 V5 멈춤 조건 (1)~(4) 에 걸리면 batch 1 에서 멈춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 브랜치의 `apps`·`packages` 는 바꾸기 전 커밋 `e5642f19`(40자 `e5642f19b8542d51782f4f6e2f53b55c8b6a25f1`)와 같다(`git diff --stat e5642f19 069a4a00 -- apps packages` 출력이 비어 있음을 이 세션에서 확인). 앞 판 r2 가 자른 `7fe9219c` 와도 코드가 같아 r2 의 새 파일은 그대로 옮겨도 컴파일된다.
- A2: r2 파일 이식은 `git show feat/epic-20261116-TASK-0a-r2:<경로>` 로 읽어 Write 로 옮긴 뒤 아래만 고친다. 그 밖은 건드리지 않는다.
  - `typeCodeOf` 는 `"t" + String(TYPE_KEYS.indexOf(typeKey) + 1).padStart(2, "0")`. `TYPE_PART_CODE` 표를 지우고 r2 시험의 `type32` 대조는 「32 코드가 `t01`~`t32` 이며 서로 다르다」 로 바꾼다. 이에 따라 `SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES` 값이 달라진다.
  - `typeSentenceIndexOf` 는 r2 에 없다(읽어서 확인). `isTypeSentenceSource` 가 참이면 `source.slot`, 아니면 `null`(context 7절 11).
  - `subtype-reading.ts` 를 새로 두고 `SubtypeResultKind`·`subtypeKindOfFeatures(divided, features)` 만 넣는다(context 7절 10).
  - `subtype-reach.ts` 는 `dividedWithoutFeatureTypeSentence`·`undividedWithoutFeatureTypeSentence` 를 빼고 `kinds`·`axisOnlyTypes`·`dividedWithoutOthersTypeSentence` 를 더한다(context 7절 3). `calibrate-subtypes.ts` 의 `reportLines` 와 시험도 이에 맞춘다. `calibrate-subtypes.json` 은 다시 뽑는다.
  - `SUBTYPE_SPEC` 값은 절차가 같아 달라지지 않아야 한다. 1d 의 `--check` 가 종료 1 이면 r2 값을 그대로 믿지 말고 `--out` 출력으로 다시 박는다.
- A3: `reading.subtype` 은 batch 3 에서야 생긴다. 그래서 `reading.subtype.code` 를 읽는 `subtypeSnapshot`·`countSubtypeChanges`(`subtype-sample.ts`)와 `observeSubtypeScreen`(`subtype-screen.ts`)은 batch 3 에 둔다. 나머지 시험 도움 둘(`subtype-sample.ts`·`subtype-regression.ts`)은 batch 1 이다. 갈래는 `subtypeKindOfFeatures(isDividedType(computeAxes(input).typeKey), (await buildResultReading(input, "ko", R0)).personality.features)` 로 낸다(Notes 4번째 글머리). task V 는 바뀌지 않는다.
- A4: batch 1·2 의 새 파일은 패키지 `index.ts` 를 고치기 전이라 `packages/*/src/subtypes*` 를 상대 경로로 import 한다(r2 와 같다). 3a 가 `index.ts` export 를 더한 뒤에도 그 상대 import 는 그대로 둔다.
- A5: 이 task 는 어느 결과의 문장·반응 항목·이벤트도 바꾸지 않는다. `applySubtypeSentences` 는 받은 읽기를 그대로 돌려주고 `subtypeRunsOf` 는 빈 배열을 낸다. `ResultReading.subtype.code` 는 빈 문자열이다(채우기는 TASK-3).
- A6: V5 멈춤 조건은 1e 에서 판정한다. 하나라도 맞으면 1e 까지 커밋하고 확인 기록만 남긴 채 `BLOCK_REASON=spec_gap` 으로 멈춘다(1f 이후는 시작하지 않는다).
- A7: 새 화면·뷰가 없다. 결함 수정 task 도 아니다.

## 2. 영향 파일

출처 칸: `read` 는 직접 읽어 찾은 것, `qmd` 는 qmd 검색이다. r2 이식 파일은 `git show` 로 읽었다. 신규 파일은 같은 폴더의 선례 파일로 위치를 확인했고 수정 파일은 모두 이 세션에서 열어 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/axes/src/subtypes.ts` | 신규(r2 이식) | `SUBTYPE_SPEC`·`isDividedType`·`subtypeCountOf`·`subtypeOf`·`chooseSubtypeRule` | read |
| `packages/axes/src/__tests__/subtypes.test.ts` | 신규(r2 이식) | `chooseSubtypeRule` 절차(동점·후보 없음 null)·32 키·`subtypeOf` | read |
| `packages/narrate/src/subtypes/subtype-sentences.ts` | 신규(r2 이식) | `SUBTYPE_SENTENCES`·`sharedTypeSentences`·`normalizeSentenceForOverlap`·`subtypeSentenceOverlaps` | read |
| `packages/narrate/src/subtypes/data/types-01-16.ts` | 신규(r2 이식) | 빈 기록 자료 파일 | read |
| `packages/narrate/src/subtypes/data/types-17-32.ts` | 신규(r2 이식) | 빈 기록 자료 파일 | read |
| `packages/narrate/src/__tests__/subtype-sentences.test.ts` | 신규(r2 이식) | 겹침 시험(세부형 쌍과 `against: 'shared'`) | read |
| `apps/web/server/result-view/subtypes.ts` | 신규(r2 이식 후 수정) | 코드·판정 열쇠·`isTypeSentenceSource`·`typeSentenceIndexOf`(신규 함수)·`WEALTH_SECTION_ID` | read |
| `apps/web/server/result-view/__tests__/subtypes.test.ts` | 신규(r2 이식 후 수정) | 코드 꼴·유일성, 출처 왕복, `<영역>_nuance` 거짓 | read |
| `apps/web/server/result-view/subtype-reading.ts` | 신규 | batch 1: `SubtypeResultKind`·`subtypeKindOfFeatures`. 3b: `applySubtypeSentences`·`subtypeResultKindOf` 추가 | read |
| `apps/web/server/result-view/__tests__/subtype-reading.test.ts` | 신규 | 갈래 세 가지 시험(batch 1), `subtypeResultKindOf`·`applySubtypeSentences` 시험(3d) | read |
| `apps/web/scripts/ops/subtype-table.ts` | 신규(r2 이식) | 자르기 표 셈 | read |
| `apps/web/scripts/ops/subtype-reach.ts` | 신규(r2 이식 후 수정) | `reach` 칸(kinds 등) | read |
| `apps/web/scripts/calibrate-subtypes.ts` | 신규(r2 이식 후 수정) | CLI `--out`·`--check` | read |
| `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` | 신규(r2 이식 후 수정) | 표본 1명 null·종료 0, 종료 1 조건, `countReach` 칸 | read |
| `.planning/epics/epic-20261116/impl/calibrate-subtypes.json` | 신규(다시 뽑기) | 출력 JSON(`reach` 포함) | read |
| `apps/web/test-support/subtype-sample.ts` | 신규 | `subtypeCoverage`·`subtypeFixtureInputs`·`subtypeKindFixtures`·`subtypeKindCounts`·`SUBTYPE_REGRESSION_PAIRS`(batch 1), `subtypeSnapshot`·`countSubtypeChanges`(3d) | read |
| `apps/web/test-support/__tests__/subtype-sample.test.ts` | 신규 | `subtype spec covers sample`·픽스처 꼴(batch 1), 갈래 수 일치(3d) | read |
| `apps/web/test-support/subtype-regression.ts` | 신규 | `SubtypeRegressionBase`·`readSubtypeRegressionBase`·`currentSubtypeRegression`·`diff*` 셋 | read |
| `apps/web/scripts/dump-subtype-regression.ts` | 신규 | 바꾸기 전 기준·옛 결과 덤프, `--check`·`--check-all` | read |
| `apps/web/scripts/ops/subtype-render-hook.mjs` | 신규(필요할 때만) | 평 Node 렌더에 필요한 모듈 대역 hook(5절). 필요 없으면 만들지 않는다 | read |
| `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | 신규 | 인자·가드(기존 파일 변경 시 종료 1) 단위 시험 | read |
| `apps/web/test-support/__fixtures__/subtype-regression-base.json` | 신규(덤프 출력) | 바꾸기 전 기준 | read |
| `apps/web/test-support/__fixtures__/legacy-subtype-results.json` | 신규(덤프 출력) | 바꾸기 전 결과 행 덤프 32행 | read |
| `packages/axes/src/index.ts` | 수정 | `export * from "./subtypes"` 한 줄 | read |
| `packages/narrate/src/index.ts` | 수정 | `export * from "./subtypes/subtype-sentences"` 한 줄 | read |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `ResultReading.subtype` 필수 칸(타입 정의가 이 파일에 있다) | read, qmd |
| `apps/web/server/result-view/result-reading.ts` | 수정 | `buildResultReading` 넷째 인자를 숫자 또는 `ResultReadingOptions` 로, `subtype` 채움 | read, qmd |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | 칸 이름 목록 시험에 `subtype` 제외 추가, `subtype` 값 단위 시험 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 시험용 결과 읽기 생성 함수 `readingWith` 가 `subtype` 칸을 채우게 | read |
| `apps/web/test-support/judgment-golden.ts` | 수정 | `buildResultReading` 에 `{ subtypeSentences: false }` | read |
| `apps/web/test-support/timing-sample.ts` | 수정 | `typeSnapshot` 의 `buildResultReading` 에 `{ subtypeSentences: false }` | read |
| `apps/web/test-support/__tests__/judgment-fixtures.test.ts` | 수정 | 두 호출에 `{ subtypeSentences: false }` | read |
| `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` | 신규 | `type sentence index matches shared list`·`apply subtype sentences keeps slots` | read |
| `apps/web/server/result-view/reaction-items.ts` | 수정 | `selectReactionItems`·`personalityBodySentences` 추가(`pickReactionItems`·`itemKeyOf` 그대로) | read, qmd |
| `apps/web/server/result-view/__tests__/reaction-items.test.ts` | 수정 | `select reaction items swaps last slot only`, 본문 시험 | read |
| `apps/web/server/result-view/timing-item.ts` | 수정 | `reactionItemKeysOf` 가 `selectReactionItems` 를 부른다 | read, qmd |
| `apps/web/server/result-view/assemble.ts` | 수정 | 창작자 반응 항목·성격 본문·`personalityFeatureCount` 교체(3f), `SubtypeGroup`·`SubtypeRun`·`subtypeRunsOf`·`subtypeRuns` 칸(3g) | read |
| `apps/web/test-support/fixed-judgment-screen.ts` | 수정 | `pickReactionItems` 호출을 `selectReactionItems` 로 | read |
| `apps/web/server/result-view/__tests__/reaction-keys.test.ts` | 신규 | `reaction keys match selected items` | read |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | `subtypeUxKey` 추가 | read |
| `apps/web/components/result-layout/SectionSentences.tsx` | 수정 | `subtypeRuns` 선택 prop(받기만 함) | read |
| `apps/web/server/results/korean-sentences.ts` | 수정 | `listKoreanResultSentences()` 가 한국어 `SUBTYPE_SENTENCES` 도 낸다(지금 0개) | read, qmd |
| `apps/web/test-support/subtype-screen.ts` | 신규 | `observeSubtypeScreen`(`kind` 칸 포함) | read |
| `apps/web/test-support/__tests__/adr-0039-exports.test.ts` | 신규 | 6절 심볼 export 표(선례 `adr-0040-exports.test.ts`) | read |
| `apps/web/test-support/__tests__/subtype-fixtures.test.ts` | 신규 | 기준 파일·덤프 꼴 시험 | read |
| `apps/web/test-support/__tests__/subtype-regression.test.ts` | 신규 | `diffUndivided`·`diffUnchangedReactions` 시험 | read |
| `.planning/epics/epic-20261116/impl/TASK-0a.md` | 수정 | 「6. 자가검증 기록」 행과 확인 기록 칸만 | read |

**손대지 말 것**: `packages/narrate/src/locales`·`packages/engines`·`packages/match`·`apps/web/lib/analytics`·`apps/web/components/reactions`, `pickReactionItems` 의 시그니처와 동작·`itemKeyOf`·`ITEM_KEY_PATTERN`, `computeAxes` 반환 꼴, `SUB_AXIS_IDS`·`TYPE_KEYS` 순서, `getResultReadingSource` 가 넘기는 `kstYear(now)`, `seedLegacyResults(db)` 인자 하나 호출, `apps/web/server/results/__fixtures__/selection-base.json`(`buildReadingBundle` 을 바로 불러 달라지지 않는다), `ultra.config.json`·CI workflow. QA 소유 경로(`test/acceptance`·`integration_test/acceptance`)는 영향 파일에 넣지 않는다.

**batch 3 를 위해 이 base 에서 확인한 사실**(파일·심볼 이름으로 적는다):

- `buildResultReading` 지금 시그니처: `(input: BirthFixtureInput, locale: AppLocale, referenceTime: Date, summaryYear?: number): Promise<ResultReading>`(`result-reading.ts`). 안에서 `buildReadingBundle(...).reading` 을 낸다.
- `buildResultReading` 호출처 전부. 운영은 `result-reading-source.ts` 의 `getResultReadingSource().reading`(넷째 인자 `kstYear(now)`) 하나뿐이다. 시험 도움은 `test-support/judgment-golden.ts`(셋째 인자까지)와 `test-support/timing-sample.ts` 의 `typeSnapshot` 이다. 시험은 `server/result-view/__tests__/result-reading.test.ts`, `result-reading-source.test.ts`(넷째 인자 2027 포함), `test-support/__tests__/judgment-fixtures.test.ts` 다. `packages/` 에는 호출이 없다. `getResultReadingSource` 를 쓰는 곳은 `app/[locale]/result/[id]/page.tsx`·`server/reactions/handle-reaction.ts`·`test-support/fixed-judgment-screen.ts` 다.
- `buildReadingBundle` 을 바로 부르는 곳(이 경로는 `buildResultReading` 을 거치지 않아 문장이 안 바뀐다): `lib/copy/investment-advice.ts`, `server/results/korean-sentences.ts`·`selection-snapshot.ts`, `test-support/judgment-regression.ts`, 시험 `year-fortune-texts.test.ts`·`result-reading.test.ts`.
- `{ subtypeSentences: false }` 를 넘길 곳: 개인 결과 페이지·반응 API·결과 읽기 원천 밖에서 `buildResultReading` 을 부르는 곳은 `judgment-golden.ts`·`timing-sample.ts`·`judgment-fixtures.test.ts` 다(3c). 이 셋이 대유형 문장·유형 이름을 읽기 때문이다. 이 task 에서는 문장이 안 바뀌어 값은 같다.
- `pickReactionItems` 운영 호출처: `assemble.ts`(창작자 반응 항목 한 곳과 성격 설명 본문 `features.slice(items.length)`·`personalityFeatureCount: features.length - items.length`)와 `timing-item.ts` 의 `reactionItemKeysOf`. 시험 도움 호출처는 `test-support/fixed-judgment-screen.ts` 다. 직접 부르는 시험은 `reaction-items.test.ts` 뿐이라 고치지 않는다. `handle-reaction.ts` 는 `reactionItemKeysOf` 로 항목 키를 검증하므로 `timing-item.ts` 만 바꾸면 따라간다.
- `ResultReading` 타입 정의 파일: `apps/web/server/result-view/result-reading-source.ts`(`import "server-only"` 가 있다). 이 타입을 쓰는 파일은 열 곳이다(fan-in 은 5절).
- 결과 읽기를 통째로 견주는 기존 비인수 시험: `result-reading-source.test.ts` 가 `toEqual` 로 읽기 둘을 견주지만 양쪽이 같은 `buildResultReading` 에서 나와 `subtype` 칸이 늘어도 값이 같아 고치지 않는다. 칸 이름 목록을 견주는 `result-reading.test.ts`(`Object.keys(reading)` 를 `toEqual` 로 견줌)는 `timing`·`typeKey` 처럼 `subtype` 도 제외 목록에 넣는다. 스냅숏(`toMatchSnapshot`)을 쓰는 시험은 이 범위에서 못 찾음.
- 시험용 결과 읽기 생성 함수 후보: `assemble.test.ts` 의 `readingWith`(타입이 `ResultReading` 인 객체 리터럴이라 `subtype` 이 없으면 typecheck 가 깨진다. 그 픽스처의 `typeKey` `발산-순환-속전-확장-만기` 가 나눌 수 없는 대유형이라 값은 `{ code: "", typeKey, n: 1, axis: null }`). `readingWithEvidence` 는 `readingWith` 를 거친다. `handle-reaction.test.ts`·`timing-item.test.ts` 는 `as unknown as ResultReading` 이라 고치지 않는다.
- `SectionSentences.tsx` 지금 props: `{ sentences: readonly string[]; groupRuns?: readonly SentenceGroupRun[] }`. 부르는 곳은 `ResultBody.tsx` 한 곳이다(`groupRuns={section.groupRuns}`). 구간은 `fixedJudgmentUxKey(run.group)` `div.contents` 로 감싼다.
- `listKoreanResultSentences` 자리: `apps/web/server/results/korean-sentences.ts`. 부르는 곳은 `korean-style.test.ts`·`lib/copy/haeyo.ts` 다. 안에서 `buildReadingBundle` 을 쓰므로 문장 바꾸기가 걸리지 않는다. 세부형 한국어 문장은 `SUBTYPE_SENTENCES.ko` 를 따로 훑어 더해야 한다.
- 선례 파일: `apps/web/scripts/dump-judgment-base.ts`(`--base-commit` 가드·`runAsEntry`·`register(alias-hook)`), `test-support/__tests__/adr-0040-exports.test.ts`(`EXPORT_TABLE`·`hasExportLine`), `test-support/legacy-results.ts`(`seedLegacyResults(db, path?)` 가 `id`·`input`·`createdAt` 만 읽음), `test-support/timing-sample.ts`(`syntheticSample604`·`REFERENCE_TIME_2026_09_06`), `test-support/judgment-regression.ts`(`REGRESSION_REFERENCE_TEXT` 가 `2026-11-17T00:00:00+09:00`).
- 렌더 요소: 결과는 `components/result-layout/result-page-element.ts` 의 `resultPageElement(locale, resultId)`. 궁합은 이름 있는 요소가 `components/global-launch/__tests__/sale-screens.tsx`(`matchPageElement`)와 `test-support/epic-20261104/match.ts`(`lockedMatchPageElement`)에만 있고 운영 쪽은 `app/[locale]/match/[id]/page.tsx` 의 기본 export 다. 유형 페이지는 이름 있는 요소를 못 찾음(`app/[locale]/type/[slug]/page.tsx` 기본 export 뿐). 공유 그림은 `app/[locale]/result/[id]/opengraph-image.tsx`·`match/[id]/opengraph-image.tsx` 의 기본 export(`ImageResponse`)다.
- `groupRuns` 는 base 에 있다(`assemble.ts` 의 `sentenceGroupRuns`·`FoldedSectionModel.groupRuns`). 배포 체크리스트 경로는 못 찾음(`docs/` 에는 `legal-launch-checklist.md` 만 있고 이 에픽의 것이 아니다).

## 3. Commit 로드맵

게이트 G = `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116`. 모든 commit 이 G 를 돌려 green 이어야 한다. 편집은 각 commit 의 포함 파일로만 연다. 새로 쓴 판정 시험(경계값·판정 순서·null 빈값)은 같은 commit 포함 파일에 있다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1a | 세부형 자르기 표(r2 이식) | `packages/axes/src/subtypes.ts`, `packages/axes/src/__tests__/subtypes.test.ts` | G. `chooseSubtypeRule` 동점·후보 없음 null·E2/E3 제외 시험 |
| 1b | 세부형 문장 틀·자료 빈 기록(r2 이식) | `packages/narrate/src/subtypes/subtype-sentences.ts`, `packages/narrate/src/subtypes/data/types-01-16.ts`, `packages/narrate/src/subtypes/data/types-17-32.ts`, `packages/narrate/src/__tests__/subtype-sentences.test.ts` | G. 손으로 만든 자료로 세부형 쌍·`against: 'shared'` 겹침 시험 |
| 1c | 세부형 코드·판정 열쇠·갈래 낮은 층 | `apps/web/server/result-view/subtypes.ts`, `apps/web/server/result-view/__tests__/subtypes.test.ts`, `apps/web/server/result-view/subtype-reading.ts`, `apps/web/server/result-view/__tests__/subtype-reading.test.ts` | G. `typeCodeOf` t01~t32·유일·`[a-z0-9]+` 12자 이하, `subtype codes fit item key and ga4 value`, `subtype source maps to type axis`, `<영역>_nuance` 거짓, `subtypeKindOfFeatures` 세 갈래 |
| 1d | 자르기 CLI와 reach | `apps/web/scripts/ops/subtype-table.ts`, `apps/web/scripts/ops/subtype-reach.ts`, `apps/web/scripts/calibrate-subtypes.ts`, `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` | G 와 `node apps/web/scripts/calibrate-subtypes.ts --check` 종료 0 |
| 1e | 표본 셈 출력과 V5 판정 | `.planning/epics/epic-20261116/impl/calibrate-subtypes.json`, `.planning/epics/epic-20261116/impl/TASK-0a.md` | `node apps/web/scripts/calibrate-subtypes.ts --out .planning/epics/epic-20261116/impl/calibrate-subtypes.json` 종료 0 뒤 `reach` 로 V5 (1)~(4) 판정. 걸리면 여기서 멈춤 |
| 1f | 시험 도움 둘(표본 덮기·기준 꼴) | `apps/web/test-support/subtype-sample.ts`, `apps/web/test-support/subtype-regression.ts`, `apps/web/test-support/__tests__/subtype-sample.test.ts` | G. `subtype spec covers sample`, `subtypeFixtureInputs()` 길이·코드 집합이 `SUBTYPE_CODES`, `subtypeKindFixtures()` 앞 `SUBTYPE_CODES.length` 개가 같고 `subtype-trait`·`axis-only` 각 1 이상, `SUBTYPE_REGRESSION_PAIRS` 짝 조건 |
| 2a | 기준 덤프 스크립트 | `apps/web/scripts/dump-subtype-regression.ts`, `apps/web/scripts/ops/subtype-render-hook.mjs`(필요할 때만), `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` | G. 가드 시험: 주입한 변경 파일 목록이 비어 있지 않으면 종료 1. 인자 오류도 종료 1 |
| 2b | 바꾸기 전 기준·옛 결과 덤프 | `apps/web/test-support/__fixtures__/subtype-regression-base.json`, `apps/web/test-support/__fixtures__/legacy-subtype-results.json` | G 와 `node apps/web/scripts/dump-subtype-regression.ts --base-commit e5642f19b8542d51782f4f6e2f53b55c8b6a25f1 --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 를 두 번(둘째는 임시 디렉터리) 돌려 출력이 같음 |
| 3a | 패키지 export | `packages/axes/src/index.ts`, `packages/narrate/src/index.ts` | G(이름 충돌은 typecheck 가 잡는다). 이 commit 부터 2b 가드는 종료 1 이다 |
| 3b | `ResultReading.subtype` 스텁과 `buildResultReading` 넷째 인자 | `apps/web/server/result-view/result-reading-source.ts`, `apps/web/server/result-view/result-reading.ts`, `apps/web/server/result-view/subtype-reading.ts`, `apps/web/server/result-view/__tests__/result-reading.test.ts`, `apps/web/server/result-view/__tests__/assemble.test.ts` | G. `buildResultReading(input,'ko',R0)` 의 `subtype.code` 가 빈 문자열이고 `n`·`axis` 가 `subtypeOf(computeAxes(input))` 와 같음(표본 일부). 숫자 넷째 인자는 지금처럼 `summaryYear` |
| 3c | 대유형 문장을 읽는 시험 도움에 `{ subtypeSentences: false }` | `apps/web/test-support/judgment-golden.ts`, `apps/web/test-support/timing-sample.ts`, `apps/web/test-support/__tests__/judgment-fixtures.test.ts` | G. 기대값은 그대로 |
| 3d | 갈래·스냅숏 도움과 순번 시험 | `apps/web/test-support/subtype-sample.ts`, `apps/web/test-support/__tests__/subtype-sample.test.ts`, `apps/web/server/result-view/__tests__/subtype-reading.test.ts`, `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` | G. 표본 전체에서 `subtypeKindCounts` 와 `subtypeResultKindOf(buildResultReading(…))` 로 센 수 일치(`{ subtypeSentences: false }` 읽기도 같음), `type sentence index matches shared list`(ko·en, 한 절 안 순번 겹침 없음), `apply subtype sentences keeps slots` |
| 3e | `selectReactionItems`·`personalityBodySentences` | `apps/web/server/result-view/reaction-items.ts`, `apps/web/server/result-view/__tests__/reaction-items.test.ts` | G. `select reaction items swaps last slot only`(base 에 세부형이 있으면 base. 없고 뒤에 있으면 마지막 하나만. 뒤에도 없으면 base. 길이 3 미만이면 `[]`), 본문 시험 |
| 3f | 운영 호출처 바꾸기 | `apps/web/server/result-view/timing-item.ts`, `apps/web/server/result-view/assemble.ts`, `apps/web/test-support/fixed-judgment-screen.ts`, `apps/web/server/result-view/__tests__/reaction-keys.test.ts` | G. `reaction keys match selected items`. 출력은 바꾸기 전과 같음 |
| 3g | 묶음 자리 스텁 | `apps/web/server/result-view/assemble.ts`, `apps/web/components/result-layout/ux-key.ts`, `apps/web/components/result-layout/SectionSentences.tsx` | G. 두 칸이 없으면 바꾸기 전 마크업 그대로 |
| 3h | 한국어 문장 잇기와 화면 관측 도움 | `apps/web/server/results/korean-sentences.ts`, `apps/web/test-support/subtype-screen.ts` | G. 자료가 비어 `listKoreanResultSentences()` 출력이 같음(`korean-style.test.ts`) |
| 3i | export 표·기준 파일 꼴·diff 시험, 최종 대조 | `apps/web/test-support/__tests__/adr-0039-exports.test.ts`, `apps/web/test-support/__tests__/subtype-fixtures.test.ts`, `apps/web/test-support/__tests__/subtype-regression.test.ts` | G 와 `node apps/web/scripts/dump-subtype-regression.ts --check-all` 종료 0 |

batch 2 의 가드(`git diff --name-only --diff-filter=MDR <sha> -- apps packages` 가 비어 있지 않으면 종료 1)가 3a 부터 걸리므로 순서를 바꾸지 않는다. 1·2 단계에서 기존 파일 한 줄이라도 고치면 안 된다.

## 4. 검증 매핑

V 원문은 각 V 의 첫 행에 그대로 옮겼다. 같은 V 의 다음 행은 「위 행과 같다」 로 적는다. G 는 3절의 게이트 한 줄이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3i | static | G 가 `typecheck`·`lint`·`build` 를 돌려 green. V 원문의 `git diff --stat epic/epic-20261116 -- test/acceptance integration_test/acceptance` 출력이 비어 있음(영향 파일에 QA 경로 없음) | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/epic-20261116 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. |
| V1 | 1a~3i | unit | commit 마다 G 가 `corepack pnpm test --exclude '**/acceptance/**'` 를 돌려 새 시험과 기존 시험이 모두 통과 | 위 행과 같다 |
| V2 | 1d | static | `node apps/web/scripts/calibrate-subtypes.ts --check` 종료 0(셈한 표가 코드 `SUBTYPE_SPEC` 과 같다). 1e 의 `--out` JSON 과 출력 표가 PR 본문 유형별 한 줄·나눌 수 없는 대유형 목록·갈래별 수의 원천이다 | V2: `node apps/web/scripts/calibrate-subtypes.ts --check` 가 종료 0 이다. `corepack pnpm test packages/axes packages/narrate/src/subtypes apps/web/server/result-view apps/web/test-support/__tests__` 가 통과하고 건너뜀이 0 이며 그 안에 2절 「비인수 단위 시험」 이 모두 돈다(`subtype spec covers sample` 은 604명 표본에서 `SUBTYPE_SPEC` 의 `null` 유형이 표본 1명 유형과 같은 집합, 나눌 수 있는 유형마다 코드 둘, 나눌 수 없는 유형마다 하나, `missing` 빈 목록). PR 본문에 유형마다 유형 코드·가르는 소축·자르는 값·세부형 인원을 한 줄씩, 나눌 수 없는 대유형 목록과 갈래별 표본 수(`subtype-trait`·`axis-only`·`undivided`)를 한 줄씩 적는다. |
| V2 | 1a~1f | unit | 1a `chooseSubtypeRule`·`SUBTYPE_SPEC`. 1b 겹침. 1c 코드·출처·`isTypeSentenceSource`·`subtypeKindOfFeatures`. 1d 절차·`countReach`. 1f `subtype spec covers sample`(`null` 유형이 `singletonTypes` 와 같음, 유형마다 코드 개수, `missing` 빈 목록)·픽스처 꼴 | 위 행과 같다 |
| V2 | 3d·3e·3f·3i | unit | 3d `type sentence index matches shared list`·갈래 수 일치. 3e `select reaction items swaps last slot only`. 3f `reaction keys match selected items`. 3i `adr-0039-exports.test.ts`·기준 파일 `personal` id 집합이 `subtypeKindFixtures()` 와 같음·`diffUndivided`/`diffUnchangedReactions` 한 칸 바꾼 사본 시험(`axis-only` 는 비지 않고 `subtype-trait` 는 빈 목록) | 위 행과 같다 |
| V3 | 2b | integration | `dump-subtype-regression` 을 V 원문 인자로 두 번 돌려(둘째는 임시 디렉터리) 두 출력의 바이트가 같음. 두 파일의 `baseCommit` 이 `e5642f19b8542d51782f4f6e2f53b55c8b6a25f1` 이고 `referenceTime` 이 `2026-11-17T00:00:00+09:00`. 기존 파일 한 줄을 바꾼 사본에서 같은 명령이 종료 1 로 멈춤(확인 뒤 되돌림) | V3: 바꾸기 전 기준이 기존 파일을 고치기 전 코드에서 나왔다. 기준을 뽑은 커밋에서 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <e5642f19 의 40자 sha> --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 를 두 번 돌려(두 번째는 임시 디렉터리) 출력이 같다. 기존 파일 한 줄을 바꾼 작업 사본에서 같은 명령이 종료 1 로 멈춘다(확인 뒤 되돌린다). 두 파일의 `baseCommit` 이 그 sha(`git log --oneline -1 e5642f19` 로 확인)이고 `referenceTime` 이 `2026-11-17T00:00:00+09:00` 이다. 기준은 `personal` 에 `subtypeKindFixtures()` 전부 × ko·en(칸마다 `subtypeSections`·`reactionItems` 포함), `compat` 에 `SUBTYPE_REGRESSION_PAIRS` 전부 × ko·en, `typePages` 에 32 유형 키의 ko, `subAxisIds` 19개와 `typeKeys` 32개(지금 순서)를 담는다. `nonTypeSentencesInSubtypeSections` 가 비어 있지 않은 개인 칸이 하나 이상이다. 덤프는 `TYPE_KEYS.length` 행이고 행마다 `inputId` 가 있다. PR 본문에 기준을 뽑은 커밋 sha 를 적는다. |
| V3 | 2a | unit | `dump-subtype-regression.test.ts`: 변경 파일 목록을 주입해 비어 있지 않으면 종료 1. 비면 통과. 40자 sha 가 아니면 종료 1 | 위 행과 같다 |
| V3 | 3i | unit | `subtype-fixtures.test.ts`: 기준 파일 `personal` 의 id 집합이 `subtypeKindFixtures()` id 집합과 같음(ko·en 칸 모두). `compat` 키가 `SUBTYPE_REGRESSION_PAIRS` 와 같음. `typePages` 32 유형 키. `subAxisIds` 19개와 `typeKeys` 가 `TYPE_KEYS` 와 같음. `nonTypeSentencesInSubtypeSections` 가 비지 않은 개인 칸 1 이상. 덤프가 `TYPE_KEYS.length` 행이고 `inputId` 가 서로 다르며 유형 키 집합이 `TYPE_KEYS` | 위 행과 같다 |
| V4 | 3i | integration | 3a~3h 를 모두 더한 뒤 `node apps/web/scripts/dump-subtype-regression.ts --check-all` 종료 0(`diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions` 차이 경로 0. 세 갈래 모든 픽스처의 `subtypeSections`·`reactionItems` 가 기준과 같음) | V4: 스텁과 반응 항목 고르기 함수를 더한 뒤에도 바뀐 것이 없다. `node apps/web/scripts/dump-subtype-regression.ts --check-all` 이 종료 0 이다(`diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions` 차이 경로 0개에 더해 세 갈래 모든 픽스처의 `subtypeSections`·`reactionItems` 가 기준과 같다. 이 task 는 어느 결과의 문장·반응 항목도 바꾸지 않는다. `context/TASK-0a.md` 7절 4). `corepack pnpm test apps/web/server/results` 가 `selection-base.json` 을 고치지 않고 통과한다. `git diff --stat epic/epic-20261116 -- packages/narrate/src/locales packages/engines packages/match apps/web/lib/analytics apps/web/components/reactions` 출력이 비어 있다. 6절 심볼이 모두 그 경로에서 export 되고(`adr-0039-exports.test.ts`) PR 본문에 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. `buildResultReading(input, 'ko', R0)` 의 `subtype.code` 는 빈 문자열이고 `subtype.n`·`subtype.axis` 는 `subtypeOf(computeAxes(input))` 와 같다(단위 시험으로 본다). |
| V4 | 3i | static | V 원문의 `git diff --stat epic/epic-20261116 -- packages/narrate/src/locales packages/engines packages/match apps/web/lib/analytics apps/web/components/reactions` 출력이 비어 있음. `selection-base.json` 이 diff 에 없음(영향 파일에 없다) | 위 행과 같다 |
| V4 | 3a·3b·3f·3i | unit | `apps/web/server/results` 시험이 `selection-base.json` 그대로 통과(G). `adr-0039-exports.test.ts` 가 6절 심볼의 파일별 export 줄과 상태(실제·스텁·타입)를 표로 견줌. 3b 의 `subtype.code` 빈 문자열·`n`·`axis` 단위 시험 | 위 행과 같다 |
| V5 | 1e | static | `calibrate-subtypes.json` 의 `reach`(`kinds`·`axisOnlyTypes`·`swapped.count`·`undividedSharedOverlap`·`dividedWithoutOthersTypeSentence`)와 `node apps/web/scripts/calibrate-subtypes.ts --check` 출력(`FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 겹침)을 읽어 멈춤 조건 (1)~(4) 를 판정하고 6절 확인 기록 칸에 한 줄씩 옮김 | V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 `context/TASK-0a.md` 4절 확인 항목의 답과 `calibrate-subtypes.json` 의 `reach` 값(`kinds`·`axisOnlyTypes`·`swapped.count`·`undividedSharedOverlap` 포함), 유형 키 → 유형 코드 대응표, `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 의 겹침(열쇠 목록이나 「없음」)이 한 줄씩 있다. batch 1 에서 아래 가운데 하나라도 맞으면 batch 1 커밋과 확인 기록만 남기고 그 뒤 batch 를 시작하지 않은 채 `BLOCK_REASON=spec_gap` 으로 멈추며 사유에 그 항목과 셈 값을 적는다: (1) `calibrate-subtypes` 가 종료 1(표본 2명 이상인데 나뉘지 않는 대유형이나 표본 0명 유형. 그 유형 키와 표본 수) → 상류 확인 요청 「2명 이상인데 나뉘지 않는 대유형」(`[S2]`), (2) `TYPE_SENTENCE_JUDGMENTS.wealth` 가 비거나 `reach.wealth.withTypeSentence` 가 0 → 「유형 단위 출처가 없을 때」(`[S0]`. 재물 구획 문장의 판정 열쇠 목록을 함께 적는다), (3) `reach.kinds["subtype-trait"]` 가 0 → 「성격 특징에 세부형 문장이 있는 표본 결과가 0」(`[S0]`. 갈래별 수를 함께 적는다), (4) `reach.dividedWithoutOthersTypeSentence.count` 가 0 보다 큼(성격 제목줄·설명의 출처가 유형 단위 판정이 아니다) → 「성격 제목줄·설명이 대유형 판정 자리가 아닐 때」(`[S0]`. 그 수와 앞 다섯 id, 제목줄·설명 문장의 판정 열쇠를 함께 적는다). `reach.kinds["axis-only"]` 가 0 보다 큰 것은 멈출 까닭이 아니다(Q-epic-20261116-03 가정. 앞 판 워커 셈 311). |
| V5 | 1d | unit | `calibrate-subtypes.test.ts`: `countReach` 가 `kinds`·`axisOnlyTypes`·`dividedWithoutOthersTypeSentence` 칸을 손으로 만든 읽기 목록에서 정확히 셈(칸 이름·수). 종료 1 조건(2명 이상인데 후보 없음·표본 0명)도 본다 | 위 행과 같다 |

## 5. 리스크·트레이드오프

- 리스크 1(batch 2 렌더): `dump-subtype-regression` 이 궁합 본문·유형 페이지 본문·공유 그림 바이트를 평 Node 로 만들어야 한다. 기존 선례는 렌더를 vitest 의 `vi.mock`(`server-only`·`next/headers`·`@/lib/db`, `test-support/epic-20261104/fixtures.ts` 의 대역 값)에 맡긴다. `ops/alias-hook.mjs` 는 `@/` 별칭·확장자 없는 import·JSON 만 푼다. 대응 순서는 두 가지다. (가) 개인 칸의 유형 이름·구획 문장은 `buildResultReading` 에서 얻고 궁합·유형·공유 그림은 기존 렌더 요소·route handler 를 `subtype-render-hook.mjs`(`server-only`·`next/headers`·`@/lib/db` 대역)로 불러 만든다. (나) 평 Node 로 안 되면 같은 CLI 가 시험 러너를 자식 프로세스로 띄워 덤프를 쓰게 한다. 어느 쪽이든 호출 형태 `node apps/web/scripts/dump-subtype-regression.ts …` 와 가드는 지킨다. 둘 다 안 되면 2a 에서 멈추고 `needs_human` 으로 보고한다(기준 파일 없이는 V3·V4 가 서지 않는다).
- 리스크 2(순서): 1·2 단계에서 기존 파일을 고치면 2b 가드가 종료 1 이라 기준을 못 뽑는다. 대응: 1·2 의 포함 파일은 신규뿐이고 3a 전에는 기존 파일을 열지 않는다. batch 1 에서 만든 새 파일(`subtype-sample.test.ts`·`subtype-reading.test.ts` 등)을 batch 3 에서 다시 고치는 것은 가드에 걸리지 않는다(가드는 기준 sha 에 있던 파일의 수정·삭제·이름 바꿈만 본다).
- 리스크 3(타입 필수 칸): `ResultReading.subtype` 을 필수로 더하면 타입 리터럴로 만드는 곳이 깨진다. 이 base 에서는 `assemble.test.ts` 의 `readingWith` 하나뿐이고 나머지는 `as unknown as ResultReading` 이라 3b 에서 함께 고친다.
- 리스크 4(공용 심볼 fan-in): graphify skip 사유: worktree 에서 graphify MCP 가 막혀 Grep 으로 셌다. `ResultReading` 을 쓰는 파일은 열 곳(운영 `assemble.ts`·`result-reading.ts`·`result-reading-source.ts`·`sentence-sources.ts`·`timing-item.ts` 와 시험 다섯)이라 5 를 넘는다. 그래도 칸 하나를 더하는 호환 변경이라 3b 한 commit 에 타입·생성처·시험을 함께 둔다. `pickReactionItems` 운영 호출처 셋(`assemble.ts` 한 곳·`timing-item.ts`·시험 도움 `fixed-judgment-screen.ts`)은 3f 에서 한 commit 으로 바꾼다. `buildResultReading` 운영 호출처와 `SectionSentences` 호출처(`ResultBody.tsx`)는 각각 하나다. caller 0 판정은 쓰지 않았다.
- 리스크 5(`reach` 값): 이번 판은 갈래 정의가 달라져(`kinds`·`dividedWithoutOthersTypeSentence`) V5 (3)(4) 를 처음 돌린다. 앞 판 워커 셈(290·311·3)과 달라 조건에 걸리면 멈춘다.
- 리스크 6(환경): 공유 그림 sha256 은 글꼴·렌더러 판이 같은 환경에서만 같다. 기준을 뽑은 환경(머신·Node 판)을 확인 기록에 적는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호이므로 `_N/A_` 로 채우지 않는다.
`V 대조`: V별 충족 여부와 실제로 돌린 게이트. `테스트`: test-conventions.md 「보고」 줄과 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1a | V1 충족 · G green(2026-11-19 `GATE_VERIFY_RESULT=green`). V2 충족 · unit `packages/axes/src/__tests__/subtypes.test.ts`(`chooseSubtypeRule` 동점·후보 없음 null·E2/E3 제외, 23개 통과). `SUBTYPE_SPEC` 은 r2 와 같은 값이고 `calibrate-subtypes --check` 종료 0 | skip: 새 파일만 더했고 기존 export 의 시그니처·이름·상수를 바꾸지 않아 공용 심볼 변경이 아니다 | 미실행 — r2 에서 그대로 옮긴 파일이라 이번 판에서 새로 쓴 판정이 없다 | - 테스트: `packages/axes/src/__tests__/subtypes.test.ts` ← V2 — 케이스 23개 / 경계값 5·단위 변환 0·판정 순서 4·null 빈값 8 (나머지 6개는 표 모양 고정 점검이라 결함 종류 밖이고 V2 가 요구)<br>- 테스트 이름: 제목 23개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V 대응(r2 이식이라 케이스를 줄이거나 늘리지 않음)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 1b | V1 충족 · G green. V2 충족 · unit `packages/narrate/src/__tests__/subtype-sentences.test.ts`(세부형 쌍·`against: 'shared'` 겹침을 손으로 만든 자료로 각각 확인, 17개 통과) | skip: 새 파일만 더했고 기존 export 변경 없음 | 미실행 — r2 이식이라 새로 쓴 판정이 없다 | - 테스트: `packages/narrate/src/__tests__/subtype-sentences.test.ts` ← V2 — 케이스 17개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 6 (나머지 9개는 공용 목록 길이·겹침 판정 고정이라 결함 종류 밖이고 V2 가 요구)<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V 대응(r2 이식)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 1c | V1 충족 · G green. V2 충족 · unit `apps/web/server/result-view/__tests__/subtypes.test.ts`(`typeCodeOf` t01~t32·유일·`[a-z0-9]+` 12자 이하, `subtype codes fit item key and ga4 value`, `subtype source maps to type axis`, `<영역>_nuance` 거짓, `typeSentenceIndexOf`, 24개 통과)·`subtype-reading.test.ts`(`subtypeKindOfFeatures` 세 갈래, 6개 통과) | skip: 새 파일만 더했고 기존 export 변경 없음. `subtypes.ts` 는 `reaction-items.ts` 의 `itemKeyOf`·`ITEM_KEY_PATTERN` 을 시험에서 읽기만 한다 | `typeCodeOf` 의 `index + 1` 을 `index + 2` 로 바꾸면 `subtypes.test.ts` 4건 실패(t01~t32 시험 포함) 뒤 되돌려 green. `subtypeKindOfFeatures` 의 `if (!divided) return "undivided"` 를 지우면 `subtype-reading.test.ts` 1건 실패 뒤 되돌려 green | - 테스트: `apps/web/server/result-view/__tests__/subtypes.test.ts` ← V2 — 케이스 24개 / 경계값 3·단위 변환 3·판정 순서 0·null 빈값 4 (나머지 14개는 코드 꼴·출처 판정·604명 표본 대조라 결함 종류 밖이고 task 2절이 필수로 정한 시험)<br>- 테스트: `apps/web/server/result-view/__tests__/subtype-reading.test.ts` ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·그 외 2<br>- 테스트 이름: 제목 30개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 30개 = 케이스 30개, 모두 V 대응. r2 의 「604명 읽기의 type32 와 같은 유형 코드」 케이스는 이 판의 코드가 `type32` 와 무관해져 「t01~t32」 케이스로 바꿈<br>- 주석 문체: 직역·의인화·자리 0건 |
| 1d | V1 충족 · G green. V2 충족 · static `node apps/web/scripts/calibrate-subtypes.ts --check` 종료 0(출력 「셈한 표가 코드의 SUBTYPE_SPEC 과 같다.」). V5 충족(1d 몫) · unit `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts`(`countReach` 의 `kinds`·`axisOnlyTypes`·`dividedWithoutOthersTypeSentence` 칸을 손으로 만든 읽기에서 센 수와 이름, 종료 1 조건 둘, 39개 통과) | skip: 새 파일만 더했고 기존 export 변경 없음 | `subtype-reach.ts` 의 `kinds[kind] += 1` 을 `kinds["subtype-trait"] += 1` 로 바꾸면 `calibrate-subtypes.test.ts` 2건 실패 뒤 되돌려 green. `dividedWithoutOthersTypeSentence` 의 `divided &&` 를 지우면 같은 파일 시험이 실패(이 실행은 `subtype-reading.test.ts` 와 함께 5건 실패) 뒤 되돌려 green | - 테스트: `apps/web/scripts/ops/__tests__/calibrate-subtypes.test.ts` ← V2·V5 — 케이스 39개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 8 (나머지 29개는 인자 오류·종료 코드·출력 꼴·표 셈·`reach` 칸 이름과 수 점검으로 V2·V5 가 요구)<br>- 테스트 이름: 제목 39개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 39개 = 케이스 39개, 모두 V 대응. r2 의 `dividedWithoutFeatureTypeSentence`·`undividedWithoutFeatureTypeSentence` 케이스 셋은 지우고 `kinds`·`axisOnlyTypes`·`dividedWithoutOthersTypeSentence` 케이스로 바꿈<br>- 주석 문체: 직역·의인화·자리 0건 |
| 1e | V5 충족(조건 판정 완료) · static `node apps/web/scripts/calibrate-subtypes.ts --out .planning/epics/epic-20261116/impl/calibrate-subtypes.json` 종료 0 과 `--check` 종료 0. 멈춤 조건 (1)~(4) 모두 해당 없음(아래 확인 기록). 확인 기록 칸은 batch 1 에서 답이 나오는 것만 채웠고 나머지는 3i 몫이다 | skip: 문서·산출 JSON 만 쓴다 | 미실행 — 코드를 바꾸지 않는 단계라 판별할 변경이 없다 | - 테스트: 미작성 — 코드 변경 없음. `reach` 셈 판정은 1d 시험이 맡는다 |
| 1f | V1 충족 · G green. V2 충족 · unit `apps/web/test-support/__tests__/subtype-sample.test.ts`(`subtype spec covers sample`, `subtypeFixtureInputs()` 길이·코드 순서, `subtypeKindFixtures()` 앞 `SUBTYPE_CODES.length` 개 일치와 `subtype-trait`·`axis-only` 각 1 이상, `SUBTYPE_REGRESSION_PAIRS` 짝 조건 셋, 12개 통과). `subtype-regression.ts` 의 `diffUndivided`·`diffUnchangedReactions` 시험은 구현 문서 3i 가 `subtype-regression.test.ts` 에 배정해 이 batch 는 미작성 | skip: 새 파일만 더했고 기존 export 변경 없음 | 미실행 — 짝 조건·픽스처 시험은 표본 값에 닿는 시험이라 구현을 틀리게 바꿀 판별 자리가 따로 없다. `diff*` 세 함수는 시험이 3i 에 있어 거기서 돌린다 | - 테스트: `apps/web/test-support/__tests__/subtype-sample.test.ts` ← V2 — 케이스 12개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 2 (나머지 8개는 표본 덮기·픽스처 꼴·짝 조건 점검으로 V2 가 요구)<br>- 테스트: 미작성(`apps/web/test-support/subtype-regression.ts` 의 `diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions`) — 구현 문서 3i 가 `subtype-regression.test.ts` 를 배정했고 그 파일은 이 batch 포함 파일에 없다. `currentSubtypeRegression` 은 batch 2 렌더 방식이 정해져야 쓸 수 있어 이 batch 에서 뺐다<br>- 테스트 이름: 제목 12개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2a | V1 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green`(2026-11-19). V3 충족(2a 몫) · unit `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts`(변경 파일 목록이 비어 있지 않으면 종료 1이고 기준을 만들지도 쓰지도 않음, 비면 종료 0이고 머리에 40자 sha, 39자 sha 는 종료 1, 11개 통과). 5절 리스크 1 은 (가) 길로 풀렸다: `ops/subtype-render-hook.mjs` 가 `.tsx` 를 typescript 로 풀고 `server-only`·`next/*`·`@opennextjs/cloudflare` 와 저장소·구매·열기 상태·서버 액션 모듈을 대역으로 바꾼다. (나) 길은 쓰지 않았다 | skip: 새 파일만 더했고 기존 export 의 시그니처·이름·상수를 바꾸지 않았다. 1f 에서 만든 `subtype-regression.ts` 에 `RegressionRenderer`·`buildSubtypeRegression`·`currentSubtypeRegression` 을 더했을 뿐이고 이 export 를 쓰는 곳은 이 batch 의 스크립트뿐이다 | 가드 `changed.length > 0` 을 `> 99` 로 바꾸면 가드 시험 1건 실패 뒤 되돌려 green | - 테스트: `apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts` ← V3 — 케이스 11개 / 경계값 1·단위 변환 0·판정 순서 1·null 빈값 1 (나머지 8개는 인자 오류·종료 코드·쓰는 파일 꼴·`--check` 종료 코드 점검이라 결함 종류 밖이고 V3 가 요구)<br>- 테스트 이름: 제목 11개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2b | V1 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green`(마지막 줄 `checks=5 sha=a97eb081 tree=997bda5e5d9dfad4aa1bf11c2b60f9ce022d8b05`). V3 충족 · integration(스크립트 직접 실행). (가) V 원문 인자로 두 번 돌렸다(둘째는 저장소 밖 임시 디렉터리 `.worktrees/wt-epic-20261116-TASK-0a-r3-tmp/`). 두 쌍을 `cmp` 로 견줘 바이트가 같다(둘 다 출력 없음). 기준 파일 80197줄·옛 결과 덤프 386줄이고 `baseCommit` 은 `e5642f19b8542d51782f4f6e2f53b55c8b6a25f1`·`referenceTime` 은 `2026-11-17T00:00:00+09:00` 이다. `personal` 61개 id × ko·en(122칸)·`compat` 4짝 × ko·en(8칸)·공유 그림 sha256 은 그 130칸에 모두 있다·`typePages` 32 유형 키의 ko·`subAxisIds` 19개·`typeKeys` 32개. 덤프 32행. (나) 기존 파일 `apps/web/lib/typeSlug.ts` 한 줄을 Edit 로 바꾼 사본에서 같은 명령이 종료 1(출력 「에 있던 파일을 고쳐서 기준 파일을 쓰지 않는다. 다른 파일: apps/web/lib/typeSlug.ts」)이고 기준 파일은 그대로였다. Edit 로 되돌린 뒤 `git status --short` 에 그 파일이 없다. (다) `nonTypeSentencesInSubtypeSections` 가 빈 배열이 아닌 개인 칸이 122개 중 122개다. (라) `node apps/web/scripts/dump-subtype-regression.ts --check-all` 종료 0(출력 「기준과 다른 경로가 없다.」)이고 `--check` 도 종료 0 이다. 기준을 뽑은 환경: 로컬 워커 머신(macOS Darwin 27.2.0)·Node v22.19.0(`node --version`. 저장소 `.nvmrc` 의 22.23.4 와 판이 다르다. 워커 PATH 의 node 로 돌렸다). 공유 그림 sha256 은 `next/og` 가 싣고 있는 렌더러와 기본 글꼴 판에 묶인다. 이 환경이 아닌 곳에서 `--check`·`--check-all` 이 `shareImageSha256` 경로만 내면 환경 차이를 먼저 의심한다 | skip: 이 batch 의 산출은 JSON 둘이고 코드 export 를 바꾸지 않는다 | 미실행 — 산출물이 스크립트가 뽑은 값이라 판별할 구현 변경이 없다. 가드가 걸리는지는 (나)로 확인했다 | - 테스트: 미작성 — 이 batch 포함 파일은 JSON 둘뿐이다. 기준 파일 꼴(`personal` id 집합·`compat` 키·`typePages`·`nonTypeSentencesInSubtypeSections`·덤프 행 수)을 견주는 시험은 구현 문서 3i 가 `subtype-fixtures.test.ts` 에 배정했다. 가드·인자 시험은 2a 의 `dump-subtype-regression.test.ts` 에 있다<br>- 테스트 이름: 해당 없음(작성한 테스트 없음)<br>- 케이스 판단: 해당 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3a | V1 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green`(2026-11-19, 3a~3i 를 함께 돌림). V4 충족(3a 몫) · unit `apps/web/test-support/__tests__/adr-0039-exports.test.ts` 의 「패키지 진입점이 세부형 모듈의 값을 같은 것으로 내보낸다」(`@crossfate/axes`·`@crossfate/narrate` 에서 꺼낸 값이 세부형 모듈의 값과 같은 객체). 이름 충돌은 typecheck green 으로 없음 | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 셌다. 두 index 에 `export *` 한 줄씩 더했을 뿐 기존 export 를 바꾸지 않았다 | 미실행 — export 한 줄은 구현을 틀리게 바꿀 판정이 없다. 줄을 빼면 typecheck 와 진입점 시험이 실패한다 | - 테스트: 3i 행의 `adr-0039-exports.test.ts` 가 맡는다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3b | V4 충족(3b 몫) · unit `apps/web/server/result-view/__tests__/result-reading.test.ts` 「세부형 픽스처를 읽으면 세부형 코드는 빈 문자열이고 유형 키·번호·가르는 소축은 출생 입력의 세부형과 같다」(61 픽스처, 세부형 2 와 나눌 수 없는 대유형 포함)·「넷째 인자로 해를 숫자로 주든 summaryYear 칸으로 주든 …」. V1 충족 · G green. `getResultReadingSource` 의 `kstYear(now)` 호출은 그대로다 | skip: graphify MCP 막힘. Grep 셈: `ResultReading` 을 쓰는 파일 열 곳(5 초과). 칸 하나를 더하는 호환 변경이고 타입 리터럴로 만드는 곳은 `assemble.test.ts` 의 `readingWith` 하나라 같은 batch 에서 고쳤다. `buildResultReading` 넷째 인자는 숫자를 그대로 받아 호출처(운영 1·시험 도움 5·시험 6) 전수 수정이 필요 없다 | `subtype: { code: "" …}` 를 `"t00-1"` 로 바꾸면 `result-reading.test.ts` 1건 실패(`s008: expected 't00-1' to be ''`) 뒤 되돌려 green | - 테스트: `apps/web/server/result-view/__tests__/result-reading.test.ts` ← V4 — 새 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(빈 세부형 코드와 빈 가르는 소축, 넷째 인자 없음과 객체 갈래). 칸 이름 목록 시험은 `subtype` 을 제외 목록에 더했고 기대값은 그대로<br>- 테스트: `assemble.test.ts` 는 `readingWith` 가 `subtype` 칸을 채우게만 고쳤다(새 케이스 없음)<br>- `apps/web/server/result-view/__tests__/subtype-reading.test.ts` 의 `subtypeResultKindOf` 시험은 3d 행에 적었다<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V4 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3c | V1 충족 · G green. `judgment-golden.ts`·`timing-sample.ts` `typeSnapshot`·`judgment-fixtures.test.ts` 두 호출에 `{ subtypeSentences: false }` 를 넘겼고 기대값은 바꾸지 않았다(그 시험들이 G 에서 그대로 통과) | skip: 호출 인자만 바꿨다 | 미실행 — 지금은 문장 바꾸기가 스텁이라 넘긴 값이 출력을 바꾸지 않는다 | - 테스트: 미작성 — 호출 인자만 바꿨고 판정을 새로 쓰지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3d | V2 충족(3d 몫) · unit `apps/web/test-support/__tests__/subtype-sample.test.ts` 「604명 표본의 갈래별 수는 결과 읽기의 갈래로 센 수와 같고 세부형 문장을 끈 읽기로 세도 같다」, `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` 의 `type sentence index matches shared list`(표본 앞 30명 ko·en)·`apply subtype sentences keeps slots`(61 픽스처, 세 갈래 모두), `apps/web/server/result-view/__tests__/subtype-reading.test.ts` 의 `subtypeResultKindOf` 두 시험 | skip: graphify MCP 막힘. `subtype-sample.ts` 에 `subtypeSnapshot`·`countSubtypeChanges` 를 새로 더했을 뿐 기존 export 를 바꾸지 않았다 | 미실행 — `applySubtypeSentences` 는 스텁이라 틀리게 바꿀 판정이 없다. 갈래 수 시험은 표본 값에 닿는 대조라 판별할 구현 변경이 따로 없다 | - 테스트: `apps/web/test-support/__tests__/subtype-sample.test.ts` ← V2 — 새 케이스 1개 / 결함 종류 밖 1(V2 가 요구한 갈래 수 일치)<br>- 테스트: `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` ← V2 — 케이스 2개 / 단위 변환 1(출처 slot → 공용 목록 순번)·결함 종류 밖 1(V2 가 요구한 자리 보존)<br>- 테스트: `apps/web/server/result-view/__tests__/subtype-reading.test.ts` ← V2 — 새 케이스 2개 / null 빈값 2(가르는 소축 null 과 값 있음)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3e | V2 충족(3e 몫) · unit `apps/web/server/result-view/__tests__/reaction-items.test.ts` 의 `select reaction items swaps last slot only` 와 갈래 셋(앞 항목에 세부형 문장 있음·모두 소축 문장·특징 2개), 본문 시험 둘 | skip: graphify MCP 막힘. `selectReactionItems`·`personalityBodySentences` 를 새로 더했고 `pickReactionItems`·`itemKeyOf`·`ITEM_KEY_PATTERN` 은 바꾸지 않았다 | `base.slice(0, -1)` 을 `base.slice(1)` 로 바꾸면 `reaction-items.test.ts` 2건 실패(마지막 자리 시험과 본문 시험) 뒤 되돌려 green | - 테스트: `apps/web/server/result-view/__tests__/reaction-items.test.ts` ← V2 — 새 케이스 6개 / 경계값 1(특징 2개)·판정 순서 4(앞 항목 세부형 → 뒤 세부형 → 없음, 본문에서 자리를 내준 특징이 남음)·null 빈값 1(다른 브라우저 null)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음(첫 제목은 task 가 정한 영문 이름)<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V2 대응. 「앞 항목에 세부형 문장」 케이스는 뒤에도 세부형 문장을 두어 앞 가드를 지우면 실패하게 만들었다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3f | V2 충족(3f 몫) · unit `apps/web/server/result-view/__tests__/reaction-keys.test.ts` 의 `reaction keys match selected items`(표본 앞 30명). V4 충족(3f 몫) · `--check-all` 종료 0 이 반응 항목과 성격·재물 문장이 바꾸기 전과 같음을 본다. 기존 `assemble.test.ts` 의 「앞 4개가 반응 항목」 기대값이 그대로 통과 | skip: graphify MCP 막힘. Grep 셈: `pickReactionItems` 운영 호출처 셋(`assemble.ts` 한 곳·`timing-item.ts`·시험 도움 `fixed-judgment-screen.ts`)을 모두 `selectReactionItems` 로 바꿨다. `reactionItemKeysOf` 시그니처는 그대로라 `handle-reaction.ts` 는 고치지 않았다 | 미실행 — 이 batch 는 호출처만 바꿨다. 고르기 판정의 red 는 3e 에서 확인했다 | - 테스트: `apps/web/server/result-view/__tests__/reaction-keys.test.ts` ← V2 — 케이스 1개 / 결함 종류 밖 1(V2 가 요구한 키 일치)<br>- 테스트 이름: 제목 1개 대조, 걸린 것 없음(task 가 정한 영문 이름)<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, V2 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3g | V1 충족 · G green(typecheck·lint·build). `subtypeRunsOf` 는 빈 목록이고 `assembleResultBody` 는 `subtypeRuns` 칸을 넣지 않는다. `SectionSentences` 는 `subtypeRuns` 를 받기만 해 마크업이 그대로다(`ResultBody` 시험이 G 에서 그대로 통과) | skip: graphify MCP 막힘. `SectionSentences` props 에 선택 칸 하나를 더했고 호출처는 `ResultBody.tsx` 하나다 | 미실행 — 스텁이라 틀리게 바꿀 판정이 없다 | - 테스트: 미작성 — 스텁과 선택 칸만 더했다. `subtypeUxKey` 값은 3i 의 `adr-0039-exports.test.ts` 가 본다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3h | V1 충족 · G green. `korean-style.test.ts` 가 `--only` 단독 실행과 전체 게이트에서 통과(세부형 자료가 비어 `listKoreanResultSentences()` 출력이 같다) | skip: 함수 안쪽만 바꿨고 export 를 바꾸지 않았다. `subtype-screen.ts` 는 새 파일이다 | 미실행 — 자료가 0개라 더한 순회가 내는 문장이 없다 | - 테스트: 미작성(`apps/web/test-support/subtype-screen.ts`) — 결과 페이지 렌더에 `server-only`·`next/headers`·`next/navigation`·`@/lib/db` 대역이 필요해 협력자가 셋을 넘는다. 이 도움을 쓰는 인수 시험은 TASK-0d(QA) 몫이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3i | V1 충족 · `--only` 없이 래퍼를 돌려 `GATE_VERIFY_RESULT=green checks=5 sha=34ffc570 tree=e082fd24b2efc481638b5aa9c43481a10c0cdd81 tests=unset`. `git diff --stat origin/epic/epic-20261116 -- test/acceptance integration_test/acceptance` 출력 없음. V2 충족 · static `node apps/web/scripts/calibrate-subtypes.ts --check` 종료 0(「셈한 표가 코드의 SUBTYPE_SPEC 과 같다.」). V3 충족(3i 몫) · unit `apps/web/test-support/__tests__/subtype-fixtures.test.ts`. V4 충족 · integration `node apps/web/scripts/dump-subtype-regression.ts --check-all` 종료 0(「기준과 다른 경로가 없다.」), static `git diff --stat origin/epic/epic-20261116 -- packages/narrate/src/locales packages/engines packages/match apps/web/lib/analytics apps/web/components/reactions apps/web/server/results/__fixtures__/selection-base.json` 출력 없음, unit `adr-0039-exports.test.ts`·`subtype-regression.test.ts` | skip: 시험 파일만 더했다 | `diffUndivided`·`diffUnchangedReactions` 는 1f·2a 에서 만든 함수라 이번에 구현을 바꾸지 않았다. 대신 시험이 바꾼 사본에서 정확한 경로를 내고 반대 갈래 사본에서 빈 목록인 쌍으로 둬 필터를 지우거나 뒤집으면 실패하게 했다(돌려 보지는 않았다) | - 테스트: `apps/web/test-support/__tests__/adr-0039-exports.test.ts` ← V4 — 케이스 21개(파일별 export 줄 14·이름 겹침 1·패키지 진입점 1·상수 값 5) / 결함 종류 밖 21(V4 가 요구한 export 표)<br>- 테스트: `apps/web/test-support/__tests__/subtype-fixtures.test.ts` ← V3 — 케이스 8개 / 결함 종류 밖 8(V3 가 요구한 기준 파일·덤프 꼴)<br>- 테스트: `apps/web/test-support/__tests__/subtype-regression.test.ts` ← V2·V4 — 케이스 6개 / 판정 순서 0·null 빈값 0·결함 종류 밖 6(V2 가 요구한 diff 함수의 갈래 필터. 같은 사본 빈 목록·나눌 수 없는 대유형 두 칸·나눌 수 있는 대유형 무시·axis-only 경로·subtype-trait 무시)<br>- 테스트 이름: 제목 35개 대조(`it.each` 14 포함), 걸린 것 없음<br>- 케이스 판단: 시나리오 35개 = 케이스 35개, 모두 V 대응. `SUBTYPE_REGRESSION_PAIRS` 세 종류 짝 시험은 1f 의 `subtype-sample.test.ts` 에 이미 있어 다시 쓰지 않았다<br>- 주석 문체: 직역·의인화·자리 0건(`adr-0039-exports.test.ts` 머리 주석의 「채울 자리」 를 「몸체를 채울 심볼」 로 고침) |

확인 기록(`context/TASK-0a.md` 4절·V5. 1e 와 3i 의 워커가 채운다. PR 본문에도 한 줄씩 옮긴다):

- 유형 키 → 유형 코드 대응표(`t01`~`t32`, `TYPE_KEYS` 순서. 2026-11-19 batch 1 에서 `typeCodeOf` 로 확인):
  - t01 발산-순환-속전-확장-만기
  - t02 발산-순환-속전-확장-조기
  - t03 발산-순환-속전-심화-만기
  - t04 발산-순환-속전-심화-조기
  - t05 발산-순환-만전-확장-만기
  - t06 발산-순환-만전-확장-조기
  - t07 발산-순환-만전-심화-만기
  - t08 발산-순환-만전-심화-조기
  - t09 발산-축적-속전-확장-만기
  - t10 발산-축적-속전-확장-조기
  - t11 발산-축적-속전-심화-만기
  - t12 발산-축적-속전-심화-조기
  - t13 발산-축적-만전-확장-만기
  - t14 발산-축적-만전-확장-조기
  - t15 발산-축적-만전-심화-만기
  - t16 발산-축적-만전-심화-조기
  - t17 축적-순환-속전-확장-만기
  - t18 축적-순환-속전-확장-조기
  - t19 축적-순환-속전-심화-만기
  - t20 축적-순환-속전-심화-조기
  - t21 축적-순환-만전-확장-만기
  - t22 축적-순환-만전-확장-조기
  - t23 축적-순환-만전-심화-만기
  - t24 축적-순환-만전-심화-조기
  - t25 축적-축적-속전-확장-만기
  - t26 축적-축적-속전-확장-조기
  - t27 축적-축적-속전-심화-만기
  - t28 축적-축적-속전-심화-조기
  - t29 축적-축적-만전-확장-만기
  - t30 축적-축적-만전-확장-조기
  - t31 축적-축적-만전-심화-만기
  - t32 축적-축적-만전-심화-조기
- `calibrate-subtypes` 출력(유형 코드 · 가르는 소축 · 자르는 값 · 세부형 1 인원 / 세부형 2 인원. `--out` 종료 0·`--check` 종료 0, 합성 604명):
  - t01 A2 0.75 89/89
  - t02 A4 0.75 46/46
  - t03 A4 0.25 7/7
  - t04 A1 1.25 2/1
  - t05 B3 0.5 21/20
  - t06 A1 0.5 2/3
  - t07 A3 0 4/5
  - t08 A1 0.5 1/2
  - t09 B2 0 17/17
  - t10 B1 -0.25 8/8
  - t11 나눌 수 없음(표본 1명)
  - t12 A2 0.5 2/2
  - t13 C4 0 12/12
  - t14 A1 0.5 6/7
  - t15 A1 0.25 2/1
  - t16 A1 0.5 3/3
  - t17 A1 -0.25 11/10
  - t18 A1 -0.5 3/4
  - t19 A1 -0.5 2/3
  - t20 A1 -0.25 1/2
  - t21 E1 1 14/14
  - t22 A1 0 2/2
  - t23 A1 -0.75 4/4
  - t24 나눌 수 없음(표본 1명)
  - t25 A2 0 2/2
  - t26 A1 -0.75 2/3
  - t27 A2 0 1/1
  - t28 나눌 수 없음(표본 1명)
  - t29 A1 -0.25 19/19
  - t30 A1 -0.5 4/5
  - t31 A3 -0.5 7/7
  - t32 A3 -0.5 4/4
  - 나눌 수 없는 대유형(3개): 발산-축적-속전-심화-만기(t11), 축적-순환-만전-심화-조기(t24), 축적-축적-속전-심화-조기(t28). `SUBTYPE_SPEC` 의 소축·자르는 값·`null` 칸은 r2(`feat/epic-20261116-TASK-0a-r2`)에서 옮긴 값이고 `--check` 가 종료 0 이라 이번 셈과 같다. 세부형 인원이 1명인 칸이 있다(t04 의 세부형 2, t08 의 세부형 1, t15 의 세부형 2, t20 의 세부형 1, t27 의 둘 다).
- 갈래별 표본 수(`subtype-trait`·`axis-only`·`undivided`)와 `axis-only` 가 나오는 대유형 수·목록: `subtype-trait` 290 · `axis-only` 311 · `undivided` 3(합 604, 앞 판 워커 셈 290·311·3 과 같음). `axis-only` 가 나오는 대유형은 23개: t01 t02 t03 t04 t05 t06 t07 t08 t09 t10 t12 t13 t14 t15 t17 t18 t21 t23 t25 t29 t30 t31 t32. 나머지 대유형(나눌 수 있는 6개 t16 t19 t20 t22 t26 t27 과 나눌 수 없는 3개)은 `axis-only` 결과가 없다.
- `reach`(`.planning/epics/epic-20261116/impl/calibrate-subtypes.json`, 604명 `ko` 읽기): `personality.withTypeSentence` 604 · `wealth.withTypeSentence` 604 · `kinds` {`subtype-trait` 290, `axis-only` 311, `undivided` 3} · `axisOnlyTypes` {count 23, 위 목록} · `swapped.count` 149 · `reactionWithoutTypeSentence` {count 463, firstIds s000 s001 s002 s003 s004} · `dividedWithoutOthersTypeSentence` {count 0, firstIds 없음} · `undividedSharedOverlap` 2쌍(발산-축적-속전-심화-만기 / 축적-축적-속전-심화-조기 의 재물, 축적-순환-만전-심화-조기 / 축적-축적-속전-심화-조기 의 성격). 463 = 149 + 311 + 3 이라 반응 항목에 유형 단위 문장이 없는 결과는 마지막 자리를 바꿀 149명, 성격 특징이 모두 소축 문장인 311명, 나눌 수 없는 3명으로 갈린다.
- V5 멈춤 조건 (1)~(4) 판정: (1) `calibrate-subtypes` 종료 0 — 표본 2명 이상인데 나뉘지 않는 대유형도 표본 0명 유형도 없어 해당 없음. (2) `TYPE_SENTENCE_JUDGMENTS.wealth` 는 `["domain:B"]` 로 비지 않고 `reach.wealth.withTypeSentence` 604 라 해당 없음. (3) `reach.kinds["subtype-trait"]` 290 이라 해당 없음. (4) `reach.dividedWithoutOthersTypeSentence.count` 0 이라 해당 없음. `kinds["axis-only"]` 311 은 멈출 까닭이 아니다. 네 조건 모두 걸리지 않아 멈추지 않았다.
- 판정 열쇠(성격·재물, 제목줄·설명 포함)·`TYPE_SENTENCE_JUDGMENTS`·`FIXED_SYSTEMS` 와의 겹침: 성격 `domain:A`(제목줄 slot 0·설명 slot 1·짚을 점 slot 2~6, 판정 값 `A_positive`·`A_negative`), 재물 `domain:B`(같은 꼴). `<영역>_nuance` 는 거짓이다. `JUDGMENT_AUDIT` 의 `area` 가 `personality`·`wealth` 이고 `subAxis` 가 null 인 행과 일치함을 `subtypes.test.ts` 가 본다. `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 의 겹침: 없음(`calibrate-subtypes --check` 출력).
- 성격 제목줄·설명의 결과 읽기 칸(`others`)과 화면 요소, `typeSentenceIndexOf` 와 `slot` 대응, 재물 구획 id: 제목줄·설명은 `reading.personality.others` 에 들고 나눌 수 있는 대유형 결과 601명 가운데 `others` 에 유형 단위 문장이 없는 결과가 0개다(`dividedWithoutOthersTypeSentence.count` 0). 화면 요소는 `assemble.ts` 153행 `[...features.slice(items.length), ...others]` 가 구획 `personality_features` 본문의 문장 요소로 그린다고 코드로만 확인했고 화면 확인은 3i 몫이다. `typeSentenceIndexOf` 는 유형 단위 문장이면 `slot` 그대로이고 아니면 null 이다. 604명 읽기에서 성격 절·재물 구획 모두 그 순번의 글이 `sharedTypeSentences` 의 같은 순번 글과 같고 한 결과 안에서 순번이 겹치지 않음을 `subtypes.test.ts` 가 본다. 재물 구획 id 는 `domain_b`(`WEALTH_SECTION_ID`)이고 604명 읽기 모두에 문장 구획으로 있다.
- 공용 성격·재물 목록 길이(유형마다 ko·en)와 소축 값의 범위·자료형: 유형 32개 모두 성격·재물 공용 목록이 ko·en 모두 7개다(제목줄 1 + 설명 1 + 짚을 점 5. `subtype-sentences.test.ts` 가 본다). 소축 값은 `number`(`crossRead` 의 `byAxis[id].average`)이고 자르는 값으로 쓰인 범위는 -0.75~1.25(0.25 단위)다. 604명 전체의 최소·최대는 세지 않았다.
- 나눌 수 없는 대유형끼리 공용 문장이 겹치는 쌍: 발산-축적-속전-심화-만기 · 축적-축적-속전-심화-조기(재물 절. 둘 다 둘째 칸이 축적), 축적-순환-만전-심화-조기 · 축적-축적-속전-심화-조기(성격 절. 둘 다 첫째 칸이 축적).
- `buildResultReading`·`buildReadingBundle` 호출처 전부와 `{ subtypeSentences: false }` 를 넘긴 곳, `pickReactionItems` 운영 호출처와 `selectReactionItems` 로 바꾼 곳, 창작자 성격 설명 본문을 만드는 자리, 구획 본문 컴포넌트 이름(2026-11-19 batch 3, Grep 으로 확인):
  - 성격 제목줄·설명이 든 칸: 결과 읽기 `reading.personality.others`(제목줄 `domain:A_<쪽>` slot 0, 설명 slot 1). 화면에서는 성격 설명 구획(`personality_features`) 본문의 `section_sentence`(`SectionSentences` 의 `p`)로 그린다. 다른 요소로 그리지 않아 감쌀 요소를 따로 두지 않았다.
  - `buildResultReading` 운영 호출처: `result-reading-source.ts` 의 `getResultReadingSource().reading` 하나(넷째 인자 `kstYear(now)` 그대로, 기본값).
  - `buildResultReading` 시험 도움 호출처: `judgment-golden.ts`(false)·`timing-sample.ts` `typeSnapshot`(false)·`subtype-sample.ts` `kindOf`·`subtypeSnapshot`(기본값)·`subtype-regression.ts` `personalRegression`(기본값).
  - `buildResultReading` 시험 호출처: `result-reading.test.ts`·`result-reading-source.test.ts`(기본값)·`judgment-fixtures.test.ts`(false 두 곳)·`subtype-sample.test.ts`(기본값과 false)·`type-sentence-index.test.ts`(false)·`reaction-keys.test.ts`(기본값).
  - `buildReadingBundle` 을 바로 부르는 곳(문장 바꾸기를 거치지 않는다): `lib/copy/investment-advice.ts`·`server/results/korean-sentences.ts`·`server/results/selection-snapshot.ts`·`test-support/judgment-regression.ts`·`scripts/calibrate-subtypes.ts`, 시험 `year-fortune-texts.test.ts`·`result-reading.test.ts`·`subtypes.test.ts`.
  - 대유형 문장을 고르는 `buildProfile` 의 `apps/web` 호출처: `buildReadingBundle` 말고는 궁합 페이지·궁합과 개인 공유 그림·결제 화면·`open-step` 리포트 원천 둘이다. 모두 `buildResultReading` 을 거치지 않아 문장이 바뀌지 않으므로 false 를 넘길 곳이 아니다.
  - `pickReactionItems` 운영 호출처와 바꾼 곳: `assemble.ts` 창작자 반응 항목 → `selectReactionItems`, `timing-item.ts` `reactionItemKeysOf` → `selectReactionItems`, 시험 도움 `fixed-judgment-screen.ts` → `selectReactionItems`. 남은 호출은 `subtype-regression.ts`(바꾸기 전 반응 항목을 뽑는 기준 덤프. 일부러 그대로 둠)와 직접 시험 `reaction-items.test.ts` 다.
  - 창작자 성격 설명 본문을 만드는 자리: `assemble.ts` `assembleResultBody` 의 `personalitySentences`. 「앞 n 개를 뺀 나머지」 를 `personalityBodySentences(reading.personality, 창작자면 items, 아니면 null)` 로 바꿨고 `personalityFeatureCount` 는 `features.length - items.length` 그대로다.
  - 구획 본문 컴포넌트: `apps/web/components/result-layout/SectionSentences.tsx` 의 `SectionSentences`(부르는 곳 `ResultBody.tsx` 한 곳).
- 결과 읽기·`ANALYTICS_EVENT_PARAMS`·`trait_feedback` 를 통째로 견주는 기존 시험 파일, 마지막 반응 항목 글·키나 「특징 문장 앞 n 개」 를 단언한 기존 시험 파일, `groupRuns` 의 main 존재 여부, 배포 체크리스트 경로:
  - 결과 읽기를 통째로 견주는 기존 비인수 시험: `result-reading-source.test.ts`(같은 `buildResultReading` 에서 나온 읽기끼리 `toEqual`. 양쪽에 `subtype` 칸이 같이 늘어 고치지 않음)·`result-reading.test.ts`(칸 이름 목록. `subtype` 을 제외 목록에 더함)·`result-reading.test.ts` 의 `JSON.stringify` 결정성 시험(같은 입력 두 번이라 고치지 않음). 스냅숏 시험은 못 찾음.
  - `ANALYTICS_EVENT_PARAMS` 를 통째로 견주는 기존 시험: 못 찾음. `trait_feedback` 매개변수를 견주는 비인수 시험은 `lib/analytics/__tests__/events.test.ts`(`sanitizeEventParams` 출력 `toEqual`, TASK-3 몫).
  - 마지막 반응 항목 글·키나 「앞 n 개」 를 단언한 기존 비인수 시험: `assemble.test.ts`(특징 6개면 앞 4개가 반응 항목)·`reaction-items.test.ts`(`pickReactionItems` 직접). 손으로 만든 소축 문장뿐이라 이 batch 에서 값이 그대로다. 인수 시험(QA 소유) 가운데 반응 항목을 읽는 파일은 `test/acceptance/result-expectation-gap/reaction-*.test.tsx` 넷·`integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` 등이고 고치지 않았다.
  - `groupRuns` 는 base 에 있다(`assemble.ts` `sentenceGroupRuns`·`FoldedSectionModel.groupRuns`). 배포 체크리스트 경로는 못 찾음.
- 6절 심볼별 상태(실제·스텁)와 기준을 뽑은 환경(머신·Node 판·바꾸기 전 커밋 sha):
  - 실제: `SUBTYPES_PER_TYPE`·`SUBTYPE_AXIS_EXCLUDED`·`SUBTYPE_SPEC`·`isDividedType`·`subtypeCountOf`·`subtypeOf`·`chooseSubtypeRule`(axes), `subtypeSentences`·`sharedTypeSentences`·`normalizeSentenceForOverlap`·`subtypeSentenceOverlaps`(narrate), `SUBTYPE_SYSTEM`·`typeCodeOf`·`subtypeCodeOf`·`SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES`·`variantOfSource`·`sentenceJudgmentKeyOf`·`TYPE_SENTENCE_JUDGMENTS`·`isTypeSentenceSource`·`typeSentenceIndexOf`·`isTypeSentenceItemKey`·`WEALTH_SECTION_ID`.
  - 실제(이어서): `subtypeKindOfFeatures`·`subtypeResultKindOf`·`selectReactionItems`·`personalityBodySentences`·`reactionItemKeysOf`·`buildResultReading`(넷째 인자)·`subtypeUxKey`, 시험 도움 `subtype-sample.ts`·`subtype-regression.ts`·`subtype-screen.ts` 의 함수 전부.
  - 스텁: `ResultReading.subtype.code`(빈 문자열. `typeKey`·`n`·`axis` 는 실제), `applySubtypeSentences`(받은 읽기를 그대로 돌려줌), `subtypeRunsOf`(빈 목록), `SectionSentences` 의 `subtypeRuns`(받기만 함), `SUBTYPE_SENTENCES` 자료(빈 기록).
  - 이 task 밖: `ReactionListItem.variant`(`ReactionList.tsx`)·`events.ts` 의 `variant` 칸은 TASK-3 몫이라 두지 않았다.
  - 기준을 뽑은 환경: 2b 행과 같다(로컬 워커 머신 macOS Darwin 27.2.0·Node v22.19.0·바꾸기 전 커밋 `e5642f19b8542d51782f4f6e2f53b55c8b6a25f1`). batch 3 의 `--check-all` 도 같은 머신에서 종료 0 이다.

## N. Notes

- 앞 판 r2(`feat/epic-20261116-TASK-0a-r2`, 끝 `098d80ab`, 원격·PR 없음)의 batch 1 새 파일을 이식한다(A2). r2 에 없는 것은 시험 도움 셋 가운데 `subtype-sample`·`subtype-regression`·`subtype-screen`, `subtype-reading.ts`, dump 스크립트와 그 시험, batch 2·3 전부다.
- 6절 심볼 상태. 실제: `SUBTYPE_SPEC`·`isDividedType`·`subtypeCountOf`·`subtypeOf`·`chooseSubtypeRule`, `typeCodeOf`·`SUBTYPE_CODES`·`SUBTYPE_SENTENCE_CODES`·`isTypeSentenceSource`·`typeSentenceIndexOf`, `selectReactionItems`·`personalityBodySentences`·`subtypeUxKey`·`subtypeResultKindOf`. 스텁: `ResultReading.subtype.code`(빈 문자열), `applySubtypeSentences`(그대로 돌려줌), `subtypeRunsOf`(빈 배열), `SectionSentences` 의 `subtypeRuns`(받기만 함), `SUBTYPE_SENTENCES` 자료(빈 기록).
