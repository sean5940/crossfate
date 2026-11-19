<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: draft
epic-key: epic-20261116
task-id: TASK-3
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/tasks/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 개인 결과 읽기에 세부형을 싣고 성격·재물 구획의 대유형 판정 자리를 세부형 문장으로 바꾸며 묶음 둘과 trait_feedback 의 variant 를 붙인다

## 판정 요약

- 만드는 것: batch 8개를 결과 읽기 → 화면 묶음 → 이벤트 순으로 커밋한다. (1) `reading.subtype.code` 채우기, (2) 세부형 출처 문장이 들어와도 근거 보기 출처 줄과 판정 묶음이 그대로 읽히게 하는 입력 보존, (3) `applySubtypeSentences` 본체, (4) `subtypeRunsOf`와 구획 모델의 `subtypeRuns`, (5) `SectionSentences` 묶음 그리기, (6) `trait_feedback.variant` 허용 값, (7) 반응 항목이 `variant` 를 보내기, (8) 최종 점검과 기록.
- UI 판정: 화면 파일(`.tsx`)을 바꾼다. batch 5(`SectionSentences.tsx`·`ResultBody.tsx`)와 batch 7(`ReactionList.tsx`·`ReactionItem.tsx`·`ResultBody.tsx`)이다. implement 6a 규칙에 따라 opus·high 로 위임한다. 디자인 명세 표(Figma Contract)는 없다. 보이는 모양은 바뀌지 않는다. 더하는 것은 `<div data-ux-key=… className="contents">` 묶음 둘뿐이다. 묶음이 생기는 구획은 간격 컨테이너가 `space-y-2 pb-4` 에서 `flex flex-col gap-2 pb-4` 로 바뀐다. 8px 간격은 같고 판정 묶음(`groupRuns`)이 이미 쓰는 방식이다.
- brief 「UX 요지」 대조 결과 어긋난 곳은 없다.
  - 묶음 Key 둘(`subtype_personality`·`subtype_wealth`)은 모양이 없고 테두리·바탕·여백이 없다.
  - 성격 묶음은 이어진 덩어리마다 하나다. `axis-only` 는 제목줄·설명만 담고 나눌 수 없는 대유형에는 묶음이 없다.
  - 본문은 처음 렌더 HTML 의 `hidden` 구획 안에 있다. 반응 항목은 모양·문구·개수가 그대로이고 표시·배지를 더하지 않는다.
  - `result_view`·결제 화면·`purchase_button_click` 은 건드리지 않는다.
- 지금 판정할 것(task·ADR·brief 에 근거가 없어 이 계획이 기본값으로 정한 것. 사람 확인이 필요한 미결은 아니다).
  1. 근거 보기 출처 줄과 판정 묶음(`groupRuns`)은 세부형 출처를 바꾸기 전 판정(`domain:A`·`domain:B`)으로 되돌려 읽는다. 근거: task 2절 「건드리면 회귀 나는 것」 의 마지막 줄. `assemble.ts` 입력을 고치는 일이라 task 2절 영향 모듈에 없다. 하지 않으면 `sourceNotesFor` 가 `domain:A`·`domain:B` 줄을 잃고 `fieldItemOf` 가 재물 문장을 `wealth_text` 묶음에서 뺀다(5절 리스크 1).
  2. ko·en 밖 로캘은 문장·출처를 바꾸지 않고 `code` 만 채운다. `SUBTYPE_SENTENCES` 가 ko·en 뿐이고 task 에 그 밖 로캘 규칙이 없다. 그 로캘을 열면 반응 API 가 ko 읽기로 키를 검증하므로 후속 확인이 필요하다(5절 리스크 2).
  3. `ReactionItem` 의 새 칸 이름은 `subtypeCode` 다. ADR 6절은 `ReactionListItem.variant` 를 두라고 했고 그대로 따른다. `ReactionItem` 은 이미 `variant`(`"reaction" | "timing"`)를 쓰고 있어 같은 이름을 못 쓴다.
  4. 기존 시험을 고친다. 지금 아는 것은 `result-reading.test.ts` 두 곳이다(`code` 가 빈 문자열이라는 단언, 영역 문장 `system` 이 `domain` 이라는 단언). batch 3·8 이 더 찾으면 고친 파일을 PR 본문에 적는다(ADR-0039 2.9).
- 남은 위험: (가) 결과 읽기·화면·이벤트를 함께 고쳐 한 세션에 길 수 있어 batch 8개로 끊었다. (나) 앞 에픽 렌더 골든(`__golden__/*.html`)이 묶음 `div` 때문에 깨질 수 있다. 소유 판정은 Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 달려 있고 이 세션에서 그 파일을 보지 못했다(5절 리스크 4). (다) V6 전체 인수 시험은 `--only` 로 파일 목록을 줘야 해서 목록을 만들어야 한다. (라) `ui_lint.py` 와 게이트 래퍼는 이 세션에서 돌리지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 브랜치에는 TASK-0a·1·2 가 들어 있다(`git log` 에 #714·#715). `packages/narrate/src/subtypes/data/types-01-16.ts`·`types-17-32.ts` 는 각각 90KB 라 ko·en 자료가 차 있다. `buildResultReading` 은 이미 `applySubtypeSentences` 를 부르고 `reading.subtype` 은 `{ code: "", typeKey, n, axis }` 다(`result-reading.ts` 214행).
- A2: 바꾸기는 `buildResultReading` 한 곳에만 둔다. `buildReadingBundle` 의 동작·값은 그대로라 `selection-base.json` 은 달라지지 않는다. 214행 주석 한 줄만 고친다.
- A3: 자리 번호는 `typeSentenceIndexOf(source, section)` 이고 지금은 `source.slot` 그대로다. 성격 제목줄 0·설명 1·특징 짚을 점 2~6, 재물도 같다. 공용 목록은 ko·en 모두 길이 7이다.
- A4: `code` 는 `buildResultReading` 이 `subtypeCodeOf(bundle.subtype)` 로 채운다. `{ subtypeSentences: false }` 일 때도 채운다. `applySubtypeSentences` 도 같은 값을 다시 채워 ADR 6절 주석(「reading.subtype 을 채운다」)이 거짓이 되지 않게 한다.
- A5: 세부형 문장 자리를 바꾸면 그 문장의 출처가 `{ system: "subtype32", verdict: 세부형 코드, slot: i }` 가 된다. 그러면 `auditSystemOf` 는 `subtype32:t01-1` 꼴을 내고 `JUDGMENT_AUDIT` 에 그 행이 없다. 그래서 이 값을 읽는 두 곳(근거 보기 출처 줄, 재물 `fieldItemOf`)은 되돌린 출처를 읽는다. 되돌리는 값은 영역 쪽과 상관없이 `<영역>_positive` 로 둔다. `auditSystemOf` 는 첫 토큰만 쓰고 `fieldItemOf` 의 행 값 목록에도 둘 다 든다고 본다. batch 2 의 시험이 `fieldItemOf` 로 이를 확인한다.
- A6: 묶음 중첩은 바깥 판정 묶음, 안쪽 `subtype_*` 다(UXDR-0031 부연, ADR 2.5). 세부형 구간은 판정 묶음 경계(`groupRuns` 의 start·end)에서 자른다. 그러면 구간은 한 판정 묶음 안이나 밖에 통째로 든다.
- A7: 새 화면·뷰가 없다. 결함 수정 task 도 아니다. 컨테이너 대안 검토는 해당 없다.
- A8: 시험 도움 `apps/web/test-support/subtype-screen.ts` 는 이미 `variantOfSource(item.source)` 로 `variant` 를 낸다. 고칠 것이 없다. 인수 시험(`integration_test/acceptance/epic-20261116/**`, `test/acceptance/epic-20261116/**`)이 import 하는 이름은 모두 이미 있다(`subtypeUxKey`·`subtypeCodeOf`·`SUBTYPE_SENTENCE_CODES`·`isTypeSentenceItemKey`·`readSubtypeRegressionBase`·`diffUndivided`·`diffUnchangedReactions`·`subtypeKindCounts` 등을 확인했다).
- A9: 이 세션에서 코드를 돌리지 못했다. 아래 시그니처와 줄 번호는 파일을 열어 읽은 값이다.

## 2. 영향 파일

출처 칸: `read` 는 직접 열어 확인한 것, `qmd` 는 qmd 검색으로 찾은 것이다. graphify 그래프가 없어 `trace`·`seed` 는 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/result-reading.ts` | 수정 | `buildResultReading`(233~243행)이 `code` 를 `subtypeCodeOf` 로 채운다. 213행 주석 | read, qmd |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `ResultReading.subtype` 주석(56~59행)이 「code 만 빈 문자열」 이라 거짓이 된다. 주석만 고침 | read |
| `apps/web/server/result-view/subtype-reading.ts` | 수정 | `applySubtypeSentences` 본체(16~18행 스텁), `typeJudgmentSentencesOf` 신설 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | 근거 보기·재물 판정 묶음 입력 보존(batch 2), `subtypeRunsOf` 본체(111~117행 스텁)와 `subtypeRuns` 칸(batch 4) | read |
| `apps/web/components/result-layout/SectionSentences.tsx` | 수정 | `subtypeRuns` 를 받아 `div.contents` 로 감싼다(27~46행). 지금은 prop 을 받아도 쓰지 않는다 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | 67행 `subtypeRuns` 넘김(batch 5), 98~102행 항목마다 `variant: variantOfSource(item.source)` 넘김(batch 7) | read |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | `ReactionListItem.variant?`(19~23행), `ReactionItem` 에 `subtypeCode` 로 넘김(44~53행) | read |
| `apps/web/components/reactions/ReactionItem.tsx` | 수정 | `subtypeCode?` 칸(36~47행), 저장 뒤 효과(165~170행)가 `variant` 를 더해 `trackEvent` | read |
| `apps/web/lib/analytics/events.ts` | 수정 | `AnalyticsEventParamMap.trait_feedback.variant?`(39행), `ANALYTICS_EVENT_PARAMS.trait_feedback`(72행), `ANALYTICS_PARAM_VALUES.variant`(93~105행), `OPTIONAL_EVENT_PARAMS` 를 `ANALYTICS_OPTIONAL_PARAMS` 로 export(136~138행)하고 `trait_feedback: ['variant']`, 148행 사용처 | read, qmd |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | 135~146행 `code` 빈 문자열 단언을 `subtypeCodeOf` 로, 42~53행 영역 문장 `system` 단언을 `domain` 또는 `subtype32` 로 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | `readingWith` 의 `code`(61행), 입력 보존·`subtypeRunsOf`·`subtypeRuns` 칸 시험 | read |
| `apps/web/server/result-view/__tests__/subtype-reading.test.ts` | 수정 | `typeJudgmentSentencesOf` 시험 | read |
| `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` | 수정 | 세부형으로 바뀐 글·출처·로캘·갈래 시험 | read |
| `apps/web/components/result-layout/__tests__/SectionSentences.test.tsx` | 신규 | 두 칸이 없으면 바꾸기 전 마크업, 묶음 중첩 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | `subtypeRuns` 를 `ResultBody` 가 넘기는지(272~318행 describe 옆) | read |
| `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` | 수정 | `subtypeCode` 유무에 따른 `trait_feedback` 매개변수, `ReactionList` 경유 | read |
| `apps/web/lib/analytics/__tests__/events.test.ts` | 수정 | `sanitizeEventParams('trait_feedback', …)` 의 `variant` 갈래(43행 옆) | read |
| `apps/web/test-support/__tests__/adr-0039-exports.test.ts` | 수정 | `EXPORT_TABLE` 에 `events.ts`·`ReactionList.tsx` 의 새 이름 두 줄(머리 주석 4행이 TASK-3 몫이라 적음) | read |
| `.planning/epics/epic-20261116/impl/TASK-3.md` | 수정 | 6절 자가검증 기록과 batch 8 의 확인 기록만 | read |

**손대지 말 것**(task 2절 「건드리면 회귀 나는 것」과 V5 의 빈 diff 목록).

- `apps/web/server/result-view/reaction-items.ts`(`selectReactionItems`·`personalityBodySentences`·`pickReactionItems`·`itemKeyOf`), `subtypes.ts`(이미 모든 심볼이 있다), `timing-item.ts`, `apps/web/server/reactions/**`(반응 API·저장소).
- `buildReadingBundle` 의 동작, `apps/web/server/results/__fixtures__/selection-base.json`, `packages/axes/**`, `packages/narrate/src/locales/**`, `packages/narrate/src/subtypes/data/**`, `apps/web/test-support/__fixtures__/**`(기준 파일·옛 결과 덤프), `SUBTYPE_SPEC`.
- `<영역>_nuance` 문장(`isTypeSentenceSource` 가 거짓이라 바뀌지 않는다), 성격 특징 순서(`personality.features`), 결과 화면 순서·구획 목록·반응 항목 수(3~4), `result_view`·`checkout_view`·`purchase_button_click`, `getResultReadingSource` 의 `kstYear(now)`.
- 인수 시험 경로(`test/acceptance/**`, `integration_test/acceptance/**`)는 QA 소유라 영향 파일에 넣지 않는다. 스냅숏이 아닌 인수 시험이 옛 글을 단언해 깨지면 고치지 않는다(V6).

## 3. Commit 로드맵

G = `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116` 한 줄이다. 모든 commit 은 G 를 `--only` 없이 돌려 green 이어야 한다. 편집은 각 batch 의 포함 파일로만 연다. 포함 파일 밖을 고쳐야 하면 멈추고 보고한다. 파일 5개·200줄 안에 맞췄다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `reading.subtype.code` 채우기 | `result-reading.ts`, `result-reading-source.ts`, `__tests__/result-reading.test.ts`, `__tests__/assemble.test.ts` | G, O1. 새 시험: `code` 가 61 픽스처에서 `subtypeCodeOf` 와 같음(null 빈값). TC-001·005 green |
| 2 | 세부형 출처를 되돌려 읽는 입력 보존 | `subtype-reading.ts`, `assemble.ts`, `__tests__/subtype-reading.test.ts`, `__tests__/assemble.test.ts` | G, O2. 새 시험: 판정 순서·출처 보존(`typeJudgmentSentencesOf`, `wealth_text` 구간, 출처 줄). 이 commit 은 동작이 바뀌지 않는다 |
| 3 | `applySubtypeSentences` 본체 | `subtype-reading.ts`, `__tests__/type-sentence-index.test.ts`, `__tests__/result-reading.test.ts` | G, O3, `dump-subtype-regression --check`·`calibrate-subtypes --check` 종료 0. 새 시험: 바뀐 글·출처·로캘·갈래. TC-006 green. 기존 시험이 더 깨지면 고친 파일을 이 batch 포함 파일에 더하고 보고 |
| 4 | 화면 묶음 모델 | `assemble.ts`, `__tests__/assemble.test.ts` | G, O4. 새 시험: `subtypeRunsOf` 경계값(연속·떨어진 둘·판정 묶음 경계에서 자름·없으면 빈 배열), 구획 모델 칸. 화면은 아직 바뀌지 않는다 |
| 5 | 화면 묶음 그리기(화면 파일) | `SectionSentences.tsx`, `ResultBody.tsx`, `__tests__/SectionSentences.test.tsx`, `__tests__/ResultBody.test.tsx` | G, O5, ui_lint. 새 시험: 두 칸이 없으면 바꾸기 전 마크업, 중첩. TC-002·003 green |
| 6 | `trait_feedback` 의 `variant` 허용 값 | `events.ts`, `__tests__/events.test.ts`, `__tests__/adr-0039-exports.test.ts` | G, O6. 새 시험: `variant` 없으면 그대로·코드 안이면 실림·밖이거나 나눌 수 없는 유형 코드면 null(null 빈값·경계값) |
| 7 | 반응 항목이 `variant` 를 보냄(화면 파일) | `ReactionList.tsx`, `ReactionItem.tsx`, `ResultBody.tsx`, `__tests__/reaction-item-trait-feedback.test.tsx` | G, O7, ui_lint. 새 시험: 저장 뒤 한 번·`variant` 유무·지우기에 안 보냄. TC-007 green |
| 8 | 최종 점검과 기록 | `.planning/epics/epic-20261116/impl/TASK-3.md`(6절만) | G, V5 명령 전부, V6 목록 |

batch 2 가 batch 3 앞에 오는 까닭: 세부형 출처가 읽기에 실리는 순간(batch 3)부터 근거 보기 출처 줄과 `wealth_text` 묶음이 깨진다. 입력 보존을 먼저 넣으면 어느 commit 에서도 그 둘이 바뀌지 않는다. batch 4 와 5 를 나눈 까닭: 4 는 모델만이라 새 위젯이 없고 보이는 묶음 요소는 5 에서 처음 생긴다.

### batch 1 상세

- `result-reading.ts` `buildResultReading`:
  `const bundle = buildReadingBundle(input, locale, referenceTime, options.summaryYear).reading;`
  `const reading: ResultReading = { ...bundle, subtype: { ...bundle.subtype, code: subtypeCodeOf(bundle.subtype) } };`
  `options.subtypeSentences === false` 면 `reading` 을, 아니면 `applySubtypeSentences(reading, reading.subtype)` 를 돌려준다. `subtypeCodeOf` 는 `./subtypes` 에서 import 한다.
- 고칠 기존 시험: `result-reading.test.ts` 135~146행의 `expect(subtype.code, id).toBe("")` 를 `toBe(subtypeCodeOf(subtypeOf(computeAxes(input))))` 로 바꾸고 시험 제목의 「빈 문자열」 을 고친다. 새 케이스: `{ subtypeSentences: false }` 읽기도 같은 `code`, 나눌 수 없는 대유형 픽스처의 `code` 가 `typeCodeOf(typeKey) + "-1"`.
- `assemble.test.ts` 61행 `code: ""` 를 `"t01-1"` 로, 60행 주석을 맞춘다(이 픽스처 유형 `발산-순환-속전-확장-만기` 는 `TYPE_KEYS` 첫째라 `t01`, `n` 1).

### batch 2 상세

- `subtype-reading.ts` 신설: `export function typeJudgmentSentencesOf(sentences: readonly ReadingSentence[], area: "A" | "B"): readonly ReadingSentence[]`. `source.system === SUBTYPE_SYSTEM` 인 문장만 `{ ...sentence, source: { system: "domain", verdict: \`${area}_positive\`, slot: sentence.source.slot } }` 로 바꾼다. 글·순서·길이는 그대로다.
- `assemble.ts`: 성격 쪽 두 입력(`features`·`others`)은 `area "A"`, 재물 구획(`section.id === WEALTH_SECTION_ID`)은 `"B"` 로 부른다.
  - `sourceNotesFor([...])` 입력 197~208행의 성격·재물 문장을 되돌린 사본으로 바꾼다. 사업(`domain_d`) 문장은 그대로다.
  - `rest` 안 재물 구획의 `sentenceGroupRuns(section.sentences, …)`(216행) 입력을 되돌린 사본으로 바꾼다. 성격 설명 구획의 `sentenceGroupRuns` 는 위치로 정해져(`personalityFeatureCount`) 고칠 것이 없다.
- 새 시험: (가) `typeJudgmentSentencesOf` 는 `subtype32` 문장만 바꾸고 글·순서가 같다. (나) 재물 구획 문장에 `subtype32` 출처가 섞여도 `groupRuns` 가 `domain:B_positive` 출처였을 때와 같다. 이때 `fieldItemOf` 가 `wealth` 를 내는지를 함께 본다. (다) 성격·재물에 `subtype32` 출처가 있어도 `cross_compare` 구획의 `sourceNotes` 가 `domain:A`·`domain:B` 줄을 그대로 낸다. 셋 모두 `subtype32` 출처 없이 만든 같은 읽기와 `toEqual` 로 견준다.

### batch 3 상세

- `subtype-reading.ts` `applySubtypeSentences(reading, subtype)`:
  - `code = subtypeCodeOf(subtype)`, `filled = { ...reading, subtype: { ...reading.subtype, code } }`.
  - `subtype.axis === null`(나눌 수 없는 대유형)이거나 `reading.locale` 이 `ko`·`en` 이 아니면 `filled` 를 돌려준다(문장·출처 불변). 로캘 좁히기는 `NarrateLocale`(`@crossfate/narrate`)이다.
  - 문장 하나마다 `i = typeSentenceIndexOf(source, section)`. `i === null` 이거나 `subtypeSentences(subtype.typeKey, subtype.n, section, locale)[i]` 가 없으면 그대로 둔다. 있으면 `{ text, source: { system: SUBTYPE_SYSTEM, verdict: code, slot: i } }` 로 바꾼다. `noUncheckedIndexedAccess` 때문에 `undefined` 검사가 필요하다.
  - 대상: `personality.features`·`personality.others`(절 `personality`), `sections` 중 `kind === "sentences" && id === WEALTH_SECTION_ID`(절 `wealth`). 분기를 갈래별로 두지 않는다. `axis-only` 는 `features` 에 대유형 판정 자리가 없어 `others` 만 바뀐다.
- 고칠 기존 시험: `result-reading.test.ts` 42~53행(`영역 문장은 2번 칸부터`)은 `expect(source.system).toBe("domain")` 을 `expect(["domain", SUBTYPE_SYSTEM]).toContain(source.system)` 으로 바꾸고 `slot >= 2` 는 그대로 둔다. 같은 파일 29~40행(`ITEM_KEY_PATTERN`·128자)은 `subtype32:t01-1:4` 꼴로도 통과해야 한다.
- 새 시험(`type-sentence-index.test.ts`): 61 픽스처 ko·en 에서 (가) 바뀐 자리의 글이 `subtypeSentences(…)[slot]` 이고 출처가 `{ subtype32, code, slot }` 이다. (나) 바뀌지 않은 자리·`A_nuance`·나눌 수 없는 대유형은 `toEqual`. (다) `{ ...reading, locale: "ja" }` 는 문장이 같고 `code` 만 채워진다. (라) `subtype-trait`·`axis-only`·`undivided` 세 갈래가 모두 돈다(기존 시험이 갈래 집합을 본다).
- 이 batch 에서 `selectReactionItems` 가 처음 마지막 자리를 바꾼다. 인수 TC-006 이 검증한다.

### batch 4 상세

- `assemble.ts` `subtypeRunsOf(sentences, group, splitAt = [])`: `source.system === SUBTYPE_SYSTEM` 인 연속 구간을 `{ group, start, end }` 로 낸다. `splitAt` 에 든 인덱스에서 구간을 자른다. 없으면 `[]`.
- 호출 쪽: `splitAt` 은 그 구획 `groupRuns` 의 `start`·`end` 를 모은 값이다. 성격 설명은 `subtypeRunsOf(personalitySentences, "subtype_personality", …)`, 재물은 `subtypeRunsOf(section.sentences, "subtype_wealth", …)` 이다. 구간이 있을 때만 `...(runs.length > 0 ? { subtypeRuns: runs } : {})` 로 칸을 넣는다.
- 새 시험: 연속 구간 하나, 소축 문장이 끼어 떨어진 구간 둘, `groupRuns` 경계에서 자름, 세부형 문장 0개면 빈 배열(그리고 구획 모델에 칸이 없음). 구획 모델은 창작자·다른 브라우저 둘 다 본다.

### batch 5 상세(화면 파일)

- `SectionSentences.tsx`: props 에서 `subtypeRuns = []` 도 받는다. 두 칸이 모두 비면 지금의 `<div className="space-y-2 pb-4">` 를 그대로 낸다. 하나라도 있으면 `<div className="flex flex-col gap-2 pb-4">` 를 쓴다. 판정 묶음 구간은 지금처럼 `div.contents` 로 감싸고 그 안쪽 문장 목록을 `[from, to)` 안의 세부형 구간마다 `<div key data-ux-key={subtypeUxKey(run.group)} className="contents">` 로 한 번 더 감싼다. 판정 묶음 밖 구간도 같다. 안의 `p`(`section_sentence`)·순서·글은 그대로다.
- `ResultBody.tsx` 67행: `<SectionSentences sentences={section.sentences} groupRuns={section.groupRuns} subtypeRuns={section.subtypeRuns} />`.
- 새 시험: `SectionSentences.test.tsx`(`renderToStaticMarkup`)는 (가) 두 칸이 없으면 바꾸기 전 마크업(`space-y-2 pb-4`, 묶음 요소 0개), (나) `subtypeRuns` 만 있으면 `contents` 묶음이 구간 수만큼 생기고 글 순서가 모델 그대로, (다) `groupRuns` 안에 든 `subtypeRuns` 는 바깥 판정 묶음 안에 들어간다. `ResultBody.test.tsx` 는 모델의 `subtypeRuns` 가 처음 렌더 HTML 의 `hidden` 본문 안 묶음으로 나오는지 본다.
- 같은 batch 에서 `ui_lint.py` 출력에 이 batch 가 바꾼 `.tsx` 줄이 없는지 본다.

### batch 6 상세

- `events.ts`: `import type { SubtypeCode }`·`import { SUBTYPE_SENTENCE_CODES } from "@/server/result-view/subtypes"`. `trait_feedback: { axis: TraitAxis; value: "yes" | "no"; variant?: SubtypeCode }`. `ANALYTICS_EVENT_PARAMS.trait_feedback` 는 `["axis", "value", "variant"]`. `ANALYTICS_PARAM_VALUES` 에 `variant: SUBTYPE_SENTENCE_CODES`. `export const ANALYTICS_OPTIONAL_PARAMS`(지금 `OPTIONAL_EVENT_PARAMS`)에 `trait_feedback: ["variant"]` 를 더하고 `sanitizeEventParams` 148행이 새 이름을 읽게 한다. 허용 값 검사 로직은 그대로다(`variant` 가 있으면 허용 값 안일 때만 실린다).
- `adr-0039-exports.test.ts` `EXPORT_TABLE` 에 `apps/web/lib/analytics/events.ts`(`ANALYTICS_OPTIONAL_PARAMS` 실제, `ANALYTICS_PARAM_VALUES` 실제)와 `apps/web/components/reactions/ReactionList.tsx`(`ReactionListItem` 타입)를 더하고 머리 주석 4행을 고친다.
- 새 시험(`events.test.ts`): `variant` 없으면 `{ axis, value }` 그대로, `SUBTYPE_SENTENCE_CODES[0]` 이면 셋이 실림, 목록 밖 문자열이면 `null`, 나눌 수 없는 대유형 코드(`SUBTYPE_CODES` 에는 있고 `SUBTYPE_SENTENCE_CODES` 에는 없는 값)면 `null`. 밖 값 시험은 `console.warn` 을 막는다(기존 시험 12행 방식).

### batch 7 상세(화면 파일)

- `ReactionList.tsx`: `ReactionListItem` 에 `variant?: SubtypeCode`. 항목을 그릴 때 `subtypeCode={item.variant}` 를 `ReactionItem` 에 넘긴다. 시기 항목(`timingItem`)에는 넘기지 않는다.
- `ReactionItem.tsx`: `ReactionItemProps` 에 `subtypeCode?: SubtypeCode`. 효과(165~170행)에서 `trackEvent("trait_feedback", subtypeCode === undefined ? { axis, value } : { axis, value, variant: subtypeCode })`. 효과 deps 에 `subtypeCode` 를 더한다. 저장 응답 뒤 한 번만, 지우기·실패에는 보내지 않는 지금 규칙은 그대로다.
- `ResultBody.tsx` 98~102행 항목 매핑에 `variant: variantOfSource(item.source)` 를 더한다(`@/server/result-view/subtypes`).
- 새 시험: 직접 `ReactionItem` 과 `ReactionList` 를 그려 `subtypeCode` 가 있으면 `variant` 가 실리고 없으면 키가 없다. StrictMode 에서도 한 번만 나간다(기존 59~68행 방식).

### batch 8 상세

- 코드를 바꾸지 않는다. G 를 `--only` 없이 돌리고 V5·V6 결과를 6절과 PR 본문에 적는다. PR 본문에는 바뀐 기존 시험 파일, V6 에픽 밖 실패(파일·시험 이름별), 렌더 스냅숏 깨짐 목록, `selection-base.json` 변화 여부를 옮긴다.

### verification_commands

게이트·테스트는 아래 래퍼로만 돌린다. `~` 는 글자 그대로 두고 절대 경로로 풀지 않는다. 테스트 러너·analyze 를 직접 부르거나 서브셸·파이프·리다이렉트로 감싸지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮겨 끝낸다.

- G(commit 전 마지막 한 번, `--only` 없이): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116`
- batch 중간 확인은 같은 래퍼에 `--only <시험 파일>` 을 파일마다 붙인다. 아래 O1~O8 의 파일을 쓴다. 경로는 `apps/web/server/result-view/__tests__/` 를 `RV/`, `apps/web/components/result-layout/__tests__/` 를 `RL/`, `apps/web/components/reactions/__tests__/` 를 `RX/`, `apps/web/lib/analytics/__tests__/` 를 `AN/`, `apps/web/test-support/__tests__/` 를 `TS/`, `integration_test/acceptance/epic-20261116/` 를 `IA/`, `test/acceptance/epic-20261116/` 를 `TA/` 로 줄여 적었다. 실행할 때는 전체 경로를 쓴다.
  - O1: `RV/result-reading.test.ts`, `RV/result-reading-source.test.ts`, `RV/assemble.test.ts`, `IA/subtype-coverage.test.ts`, `IA/determinism.test.ts`
  - O2: `RV/assemble.test.ts`, `RV/subtype-reading.test.ts`, `RV/source-notes.test.ts`, `RV/sentence-group-runs.test.ts`
  - O3: `RV/type-sentence-index.test.ts`, `RV/result-reading.test.ts`, `RV/result-reading-source.test.ts`, `RV/reaction-items.test.ts`, `RV/reaction-keys.test.ts`, `TS/subtype-sample.test.ts`, `IA/reaction-items.test.ts`, `IA/subtype-coverage.test.ts`, `IA/determinism.test.ts`, `IA/subtype-overlap.test.ts`
  - O4: `RV/assemble.test.ts`, `RV/sentence-group-runs.test.ts`
  - O5: `RL/SectionSentences.test.tsx`, `RL/ResultBody.test.tsx`, `IA/subtype-screen.test.ts`, `IA/subtype-overlap.test.ts`, `TA/regression.test.ts`
  - O6: `AN/events.test.ts`, `AN/events-epic-20261104.test.ts`, `AN/age-signal.test.ts`, `TS/adr-0039-exports.test.ts`
  - O7: `RX/reaction-item-trait-feedback.test.tsx`, `RX/reaction-item-timing.test.tsx`, `RL/ResultBody.test.tsx`, `TA/trait-feedback-variant.test.tsx`
  - O8: `TA/` 아래 `*.test.ts`·`*.test.tsx` 전부와 `IA/` 아래 `*.test.ts` 전부(Glob 으로 목록을 뽑는다)
- batch 3·8 에서 따로 돌린다: `node apps/web/scripts/dump-subtype-regression.ts --check`, `node apps/web/scripts/calibrate-subtypes.ts --check`. 둘 다 종료 0 이어야 한다. `--check-all` 은 쓰지 않는다(이 task 뒤에는 나눌 수 있는 대유형 픽스처가 달라지는 것이 정상이다).
- batch 5·7·8 에서: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 `.tsx` 파일의 줄이 없어야 한다.

## 4. 검증 매핑

V 원문은 각 V 의 첫 행 마지막 칸에 그대로 옮겼다. 같은 V 의 나머지 행은 「위 행과 같다」 로 적었다. 인수 시험(TC)은 QA 소유 파일이라 읽기만 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | O1 의 `IA/subtype-coverage.test.ts`·`IA/determinism.test.ts`: TC-001(표본마다 코드 하나, 나눌 수 있는 대유형 둘·없는 대유형 하나, 세부형마다 1명 이상)과 TC-005(기준 시각 셋에서 변화 0, 소축 ID 19·유형 키 32)가 green | V1: `corepack pnpm test integration_test/acceptance/epic-20261116/subtype-coverage.test.ts integration_test/acceptance/epic-20261116/determinism.test.ts integration_test/acceptance/epic-20261116/reaction-items.test.ts` 에서 TC-epic-20261116-001·005·006 이 통과한다(표본마다 세부형 코드 하나·나눌 수 있는 대유형마다 둘·나눌 수 없는 대유형마다 하나·세부형마다 1명 이상, 기준 시각 셋에서 유형 키·세부형 코드 변화 0·소축 ID 19개·유형 키 32개, 반응 항목 3~4개·성격 특징의 대유형 판정 자리가 빠짐없이 세부형 문장·`subtype-trait` 결과가 1명 이상이고 그 결과마다 세부형 항목 1개 이상·마지막 자리 규칙·세부형 코드 키로 저장 성공·`axis-only` 와 `undivided` 결과는 반응 항목과 항목 키가 바꾸기 전과 같음·`diffUnchangedReactions` 빈 목록). |
| V1 | 1 | unit | `RV/result-reading.test.ts`: 61 픽스처(`subtypeFixtureInputs`)의 `buildResultReading` 이 `code` 를 `subtypeCodeOf` 로 채움, `{ subtypeSentences: false }` 도 같음, 나눌 수 없는 대유형은 `<유형 코드>-1` | 위 행과 같다 |
| V1 | 3 | integration | O3 의 `IA/reaction-items.test.ts`: TC-006(마지막 자리 규칙, 세부형 코드 키로 저장 성공, `axis-only`·`undivided` 불변, `diffUnchangedReactions` 빈 목록) green | 위 행과 같다 |
| V1 | 3 | unit | `RV/type-sentence-index.test.ts`: 61 픽스처 ko·en 에서 바뀐 자리의 글·출처 `{ subtype32, code, slot }`, 불변 자리, `axis-only` 의 `features` 불변 | 위 행과 같다 |
| V2 | 3, 5 | integration | `IA/subtype-screen.test.ts`·`IA/subtype-overlap.test.ts`: TC-002(옛 결과 L·새 결과 N, ko·en, 두 브라우저 문맥, 두 갈래 모두 공용에만 있는 문장 0개, 묶음 안 글이 그 세부형 목록에 있음, 나눌 수 없는 대유형은 묶음 0개와 `diffUndivided` 빈 목록)와 TC-003(겹침 0)이 green. 묶음은 batch 5 이후에 뜬다 | V2: `corepack pnpm test integration_test/acceptance/epic-20261116/subtype-screen.test.ts integration_test/acceptance/epic-20261116/subtype-overlap.test.ts` 에서 TC-epic-20261116-002·003 이 통과한다(옛 결과 L 과 새 결과 N, ko·en, 두 브라우저 문맥에서 나눌 수 있는 대유형은 `subtype-trait`·`axis-only` 두 갈래 모두 공용에만 있는 문장 0개·묶음 안 글이 그 결과 세부형 목록에 있음·다른 브라우저 문맥의 성격·재물 묶음 문장 수가 기준 파일의 대유형 판정 출처 문장 수와 같음, 나눌 수 없는 대유형은 묶음 0개·두 구획 글이 기준과 같음·`diffUndivided` 빈 목록, 세부형 쌍 겹침 0·나눌 수 없는 대유형 공용 문장과 겹침 0). |
| V2 | 2 | unit | `RV/subtype-reading.test.ts`·`RV/assemble.test.ts`: `typeJudgmentSentencesOf`, 재물 `groupRuns` 와 근거 보기 출처 줄이 세부형 출처가 있어도 같음 | 위 행과 같다 |
| V2 | 4 | unit | `RV/assemble.test.ts`: `subtypeRunsOf` 연속 구간·떨어진 구간 둘·`groupRuns` 경계에서 자름·없으면 빈 배열, 구획 모델 칸(창작자·다른 브라우저) | 위 행과 같다 |
| V2 | 5 | widget | `RL/SectionSentences.test.tsx`·`RL/ResultBody.test.tsx`: 두 칸이 없으면 바꾸기 전 마크업, 묶음 `div.contents` 생성과 중첩, 모델의 `subtypeRuns` 가 처음 렌더 `hidden` 본문 안 묶음이 됨 | 위 행과 같다 |
| V3 | 7 | widget | `TA/trait-feedback-variant.test.tsx`: TC-007(세부형 항목은 `variant` 가 그 결과 세부형 코드이고 `SUBTYPE_SENTENCE_CODES` 안, 다른 항목·`axis-only`·나눌 수 없는 대유형 항목은 `variant` 키 없음, 출생 입력 값 0개) green | V3: `corepack pnpm test test/acceptance/epic-20261116` 에서 TC-epic-20261116-007 이 통과하고((가) 세부형 항목은 `variant` 가 그 결과 세부형 코드이자 `SUBTYPE_SENTENCE_CODES` 안, (나) 세부형이 아닌 항목·(다) `axis-only` 결과의 항목·(라) 나눌 수 없는 대유형 결과의 항목은 `variant` 없음, 출생 입력 값 0개) `baseline: green` 인 TC-epic-20261116-004·008 이 그대로 통과한다(TC-004 는 소축 ID·유형 키 목록 순서 대조 포함). |
| V3 | 6, 7 | unit | `AN/events.test.ts`: `sanitizeEventParams('trait_feedback', …)` 의 `variant` 없음·코드 안·밖·나눌 수 없는 유형 코드. `RX/reaction-item-trait-feedback.test.tsx`: `subtypeCode` 유무별 매개변수 키 | 위 행과 같다 |
| V3 | 8 | integration | `TA/regression.test.ts`: TC-004(`baseline: green`) 통과 | 위 행과 같다 |
| V3 | 8 | widget | `TA/result-checkout-events.test.tsx`: TC-008(`baseline: green`) 통과 | 위 행과 같다 |
| V4 | 3~8 | unit | G 가 `corepack pnpm test --exclude '**/acceptance/**'` 로 `packages/narrate`·`result-view`·`result-layout`·`reactions`·`lib/analytics` 를 모두 돌려 green. 2절 비인수 단위 시험이 모두 든다: 겹침·길이(TASK-1·2 가 둠), `apply subtype sentences keeps slots`(batch 3), `subtypeRunsOf`(batch 4), `sanitizeEventParams`(batch 6), `SectionSentences` 마크업(batch 5). 대상 디렉터리에 `.skip`·`.todo` 가 0개인지 Grep 으로 확인해 6절에 적는다 | V4: `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/components/result-layout apps/web/components/reactions apps/web/lib/analytics` 가 통과하고 건너뜀이 0 이다. 그 안에 2절 「비인수 단위 시험」 이 모두 돈다. |
| V5 | 8 | static | G 다섯 명령 green(`GATE_VERIFY_RESULT=green`), `node apps/web/scripts/dump-subtype-regression.ts --check` 와 `node apps/web/scripts/calibrate-subtypes.ts --check` 종료 0, `git diff --stat epic/epic-20261116 -- packages/axes packages/narrate/src/locales packages/narrate/src/subtypes/data apps/web/test-support/__fixtures__ apps/web/server/reactions apps/web/server/result-view/reaction-items.ts` 출력이 비어 있음, `ui_lint.py apps/web` 출력에 바뀐 `.tsx` 줄 없음 | V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `node apps/web/scripts/dump-subtype-regression.ts --check` 와 `node apps/web/scripts/calibrate-subtypes.ts --check` 가 각각 종료 0 이다. `git diff --stat epic/epic-20261116 -- packages/axes packages/narrate/src/locales packages/narrate/src/subtypes/data apps/web/test-support/__fixtures__ apps/web/server/reactions apps/web/server/result-view/reaction-items.ts` 출력이 비어 있다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 `.tsx` 파일의 줄이 없다. |
| V6 | 8 | integration | O8 과 `test/acceptance`·`integration_test/acceptance` 의 앞 에픽 시험을 `--only` 목록(Glob 으로 만든 파일)으로 돌려 에픽 밖 실패를 파일·시험 이름별로 적는다. 스냅숏이면 task N절 「렌더 스냅숏」 대로 처리. 시험 본문이 옛 공용 문장·옛 마지막 반응 항목을 단언해 실패하면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix`, epic-20261115-i2 시험이 고친 공용 문장 글 자체를 기대해 실패하면 `BLOCK_REASON=spec_gap` | V6: 앞 에픽 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)을 돌려 이 에픽 밖 실패를 PR 본문에 파일·시험 이름별로 적는다. 렌더 스냅숏(`__golden__/*.html`·`*.txt`)이면 N절 「렌더 스냅숏」 대로 한다. 스냅숏이 아닌 시험 본문이 옛 공용 문장 글이나 옛 마지막 반응 항목을 단언해 실패하면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다. epic-20261115-i2 인수 시험이 개인 결과 화면에서 고친 공용 문장 글 자체를 기대해 실패하면 `BLOCK_REASON=spec_gap`(ADR-0039 N절 「epic-20261115-i2 와 같은 판정 자리」, `[S2]`)으로 끝낸다. |

## 5. 리스크·트레이드오프

- 리스크 1(근거 보기·판정 묶음이 세부형 출처에서 깨짐): `sourceNotesFor` 는 `auditSystemOf(source)` 로 줄을 만든다. 세부형 출처는 `subtype32:<코드>` 라 `domain:A`·`domain:B` 줄이 사라진다(`WEALTH_ROWS`·`PERSONALITY_ROWS` 모두 출처 객체가 있어 줄이 나온다). `fieldItemOf` 도 재물 구획의 `domain:B` 문장을 `wealth_text` 로 묶는데 세부형 출처는 null 이라 구간이 줄어든다. 대응: batch 2 가 되돌린 출처로 읽게 하고 batch 3 앞에 둔다. 남은 불확실: 되돌린 `B_positive` 가 행 값 목록에 든다는 가정(A5)은 batch 2 시험이 확인한다.
- 리스크 2(ko·en 밖 로캘): `handle-reaction.ts` 는 항목 키를 늘 `ko` 읽기로 검증한다(84행). ko·en 밖 로캘 화면은 문장을 안 바꾸므로 나눌 수 있는 대유형의 반응 항목 키가 옛 꼴(`domain:A_<쪽>:<slot>`)이고 `unknown_item` 이 날 수 있다. `ENABLED_LOCALES` 에 그 로캘이 들 때만 열리는 화면이다(`pageLocale` 이 아니면 404). 이 task 는 ko·en 만 범위로 보고 그 로캘을 열 때 따로 확인하게 둔다. 이 세션은 그 로캘이 운영에서 열려 있는지 확인하지 못했다.
- 리스크 3(공용 심볼 fan-in): graphify skip 사유: `graphify-out/graph.json` 이 없다(`get_neighbors` 가 「graph.json not found」 로 응답). Grep 으로 운영 호출처를 셌다. `SectionSentences`·`ReactionList`·`assembleResultBody` 는 운영 호출이 각각 한 곳이고 `ReactionItem` 은 `ReactionList.tsx` 한 곳이다. `sanitizeEventParams`·`ANALYTICS_EVENT_PARAMS` 는 `events.ts` 와 `client.ts` 뿐이다. 새 칸은 모두 선택이라 호환된다. `buildResultReading` 운영 호출은 `result-reading-source.ts` 한 곳이다. `subtypeRunsOf` 호출처는 지금 0 이지만 이 task 가 연결하는 스텁이라 안전 근거로 쓰지 않았다. 대조군은 호출처가 셋인 `selectReactionItems` 다.
- 리스크 4(렌더 스냅숏): 묶음 `div`·바뀐 문장·바뀐 마지막 반응 항목 때문에 `test/acceptance/fortune-calendar/__golden__/*.result.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 등이 깨질 수 있다. 소유 판정은 `owns.qa.snapshots` glob(ADR-0054)이고 이 세션은 그 파일을 읽지 못했다. 워커가 task N절 「렌더 스냅숏」 순서로 처리한다.
- 리스크 5(번들): `events.ts` 가 `subtypes.ts` 를 값으로 import 한다. `timing-item.ts` → `reaction-items.ts` → `subtypes.ts` 경로로 이미 클라이언트 번들에 있어 늘어나는 것은 `SUBTYPE_SENTENCE_CODES` 참조뿐이다. batch 6 의 `corepack pnpm build`(G)가 통과해야 한다.
- 리스크 6(환경): 로컬 Node 판이 `.nvmrc`(22.23.4)와 다르면 TC-004 의 공유 그림 해시가 달라질 수 있다(TASK-0a 6절 2b 기록). `shareImageSha256` 경로만 나오면 환경 차이를 먼저 의심한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호이므로 `_N/A_` 로 채우지 않는다.
`V 대조`: V별 충족 여부와 실제로 돌린 게이트. `테스트`: test-conventions.md 「보고」 줄과 `주석 문체:` 줄을 `<br>` 로 잇는다.
batch 8 은 V5·V6 결과와 PR 본문에 옮길 목록(바뀐 기존 시험 파일, 에픽 밖 실패, 스냅숏 깨짐)도 여기에 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts`·`determinism.test.ts` (TC-001·005 green, `--only` 래퍼 green) · unit `apps/web/server/result-view/__tests__/result-reading.test.ts` green. 전체 게이트 `GATE_VERIFY_RESULT=green` | skip: export 심볼의 시그니처·이름이 바뀌지 않았다(`buildResultReading` 은 본문만 바뀌고 호출처 한 곳). 주석 두 줄만 고쳤다 | `buildResultReading` 의 `code: subtypeCodeOf(bundle.subtype)` 를 `code: ""` 로 임시로 되돌려 `result-reading.test.ts` 가 시험 3건 red(`code` 가 빈 문자열로 새로 쓴 둘과 고친 하나), 복원 뒤 green | 테스트: `apps/web/server/result-view/__tests__/result-reading.test.ts` ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(기존 1개는 단언만 고침, 새 2개는 문장을 바꾸지 않는 읽기와 나눌 수 없는 대유형)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit `apps/web/server/result-view/__tests__/subtype-reading.test.ts`·`assemble.test.ts` (`typeJudgmentSentencesOf`, 재물 `groupRuns`, 근거 보기 출처 줄). `--only` 래퍼 green, 전체 게이트 `GATE_VERIFY_RESULT=green`. V2 의 integration·widget 행은 batch 3·5 몫이라 이 batch 에서 돌리지 않았다 | skip: 이 batch 는 새 export `typeJudgmentSentencesOf` 만 더했고 기존 export 의 시그니처·이름은 바뀌지 않았다(`assembleResultBody` 입력·출력 같음). 새 심볼 호출처는 `assemble.ts` 한 곳이다 | `assemble.ts` 의 재물 `sentenceGroupRuns` 입력과 `sourceNotesFor` 입력에서 `typeJudgmentSentencesOf` 를 임시로 빼 `assemble.test.ts` 가 시험 2건 red(재물 묶음 구간이 0..1, 출처 줄에서 `domain:A`·`domain:B` 사라짐), 복원 뒤 green | 테스트: `apps/web/server/result-view/__tests__/subtype-reading.test.ts`, `apps/web/server/result-view/__tests__/assemble.test.ts` ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · unit `apps/web/server/result-view/__tests__/type-sentence-index.test.ts` green, V1 integration TC-006 `integration_test/acceptance/epic-20261116/reaction-items.test.ts` green, TC-001·005·003 green, 전체 게이트 `GATE_VERIFY_RESULT=green`. 처음에는 `node apps/web/scripts/dump-subtype-regression.ts --check` 가 종료 1 이었다(경로 `personal.<id>.<ko·en>.nonTypeSentencesInSubtypeSections` 122개). 원인은 `apps/web/test-support/subtype-regression.ts` 의 「대유형 판정 아닌 문장」 거르기가 `!isTypeSentenceSource` 뿐이라 바뀐 문장의 출처 `subtype32` 가 목록에 들어온 것이다. 구현 문서 계획에는 이 파일을 고칠 것이 없다고 적었으나 틀렸다. 두 `.filter` 에 `source.system !== SUBTYPE_SYSTEM` 을 더해 이 batch 에 포함했고 `--check` 가 「기준과 다른 경로가 없다」 로 종료 0 이다. `calibrate-subtypes.ts --check` 종료 0 | skip: `applySubtypeSentences` 는 시그니처가 같고(스텁 → 본체) 호출처는 `result-reading.ts` 한 곳이다. 새 export 는 없다 | `applySubtypeSentences` 에서 문장을 바꾸지 않도록(`return filled`) 임시로 막아 `type-sentence-index.test.ts` 의 바뀐 문장 시험이 red(slot 2 문장이 `domain:A_positive` 그대로), 복원 뒤 green | 테스트: `apps/web/server/result-view/__tests__/type-sentence-index.test.ts`, `apps/web/server/result-view/__tests__/result-reading.test.ts` ← V1 — 케이스 2개 추가·1개 고침 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(바뀐 자리와 바뀌지 않는 자리는 한 시나리오로 묶었다. 같은 문장 목록을 한 번 돌아 바뀐 문장과 그대로인 문장을 함께 견주는 한 결과다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(이 batch 몫인 unit 행) · unit `apps/web/server/result-view/__tests__/assemble.test.ts` (`subtypeRunsOf` 이웃·떨어진 구간, 판정 묶음 끝에서 자름, 창작자·다른 브라우저 구획 모델 칸, 세부형 문장 없는 구획은 칸 없음). `--only` 래퍼(`assemble.test.ts`·`sentence-group-runs.test.ts`) `GATE_PARTIAL_RESULT=green`, 전체 게이트 `GATE_VERIFY_RESULT=green`. V2 의 integration·widget 행은 batch 5 몫이라 이 batch 에서 돌리지 않았다. batch 2 가 쓴 시험(재물 묶음 구간 보존)이 구획 전체를 `toEqual` 로 견줘 새 `subtypeRuns` 칸 때문에 red 가 됐다. 그 시험 제목대로 `groupRuns` 만 견주게 고쳤다 | skip: `get_neighbors(subtypeRunsOf)` 가 「graph.json not found」. `subtypeRunsOf` 는 시그니처 타입이 같다(스텁의 `_` 인자 이름을 풀고 선택 인자를 기본값 `[]` 로). 운영 호출처는 이 batch 가 더한 `assemble.ts` 두 곳뿐이다. `FoldedSectionModel.subtypeRuns?` 는 batch 1 이전부터 있던 선택 칸이다 | `subtypeRunsOf` 의 `!splitAt.includes(index)` 를 임시로 빼 `assemble.test.ts` 시험 2건 red(성격 설명 구획 세부형 구간이 특징 묶음 끝에서 갈리지 않음), 복원 뒤 green | 테스트: `apps/web/server/result-view/__tests__/assemble.test.ts` ← V2 — 케이스 4개 추가(it.each 2건 포함)·1개 고침 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응. 계획의 「판정 묶음 경계에서 자름」 직접 호출 케이스는 썼다가 지웠다. 구획 모델 케이스 둘이 같은 변이를 잡는다(역변이)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · widget `apps/web/components/result-layout/__tests__/SectionSentences.test.tsx`·`ResultBody.test.tsx` (두 칸이 빈 목록이면 예전 마크업, 세부형 묶음 `div.contents` 생성, 판정 묶음 안 중첩, 모델의 `subtypeRuns` 가 처음 렌더 `hidden` 본문 안 묶음이 됨) · integration `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`·`subtype-overlap.test.ts` (TC-002·003 green), `test/acceptance/epic-20261116/regression.test.ts`(TC-004) green. O5 `--only` 래퍼 `GATE_PARTIAL_RESULT=green`, 전체 게이트 `GATE_VERIFY_RESULT=green`. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력이 비어 있어 바꾼 `.tsx` 줄 없음. 새 토큰·스타일 없음(더한 것은 `div.contents` 묶음과 묶음 있는 구획의 기존 `flex flex-col gap-2 pb-4` 컨테이너뿐). 저장소 DESIGN.md 와 brief 의 `design_md` 는 없었고 오케스트레이터 지시(모양 없는 묶음만 더함)로 진행했다. `web_shot.py` 화면 확인은 오케스트레이터 몫이라 하지 않았다 | skip: `SectionSentences` props 는 바뀌지 않았다(`subtypeRuns?` 는 batch 1 이전부터 있던 선택 칸이고 이제 그 값을 그린다). `ResultBody` 는 그 칸을 넘기기만 한다. graph.json 없음(batch 4 에서 확인) | `SectionSentences` 의 세부형 구간 거르기를 `|| true` 로 임시로 막아 시험 4건 red(`SectionSentences.test.tsx` 2건, `ResultBody.test.tsx` 1건, 인수 `subtype-screen.test.ts` 1건), 복원 뒤 green | 테스트: `apps/web/components/result-layout/__tests__/SectionSentences.test.tsx`(신규), `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족(이 batch 몫인 unit 행) · unit `apps/web/lib/analytics/__tests__/events.test.ts` (`sanitizeEventParams('trait_feedback', …)` 의 `variant` 없음·세부형 문장 코드·목록 밖 문자열·나눌 수 없는 대유형 코드) · `apps/web/test-support/__tests__/adr-0039-exports.test.ts` (`events.ts` 의 `ANALYTICS_OPTIONAL_PARAMS`·`ANALYTICS_PARAM_VALUES`, `ReactionList.tsx` 의 `ReactionListItem` export 줄). O6 `--only` 래퍼(`events.test.ts`·`events-epic-20261104.test.ts`·`age-signal.test.ts`·`adr-0039-exports.test.ts`) `GATE_PARTIAL_RESULT=green`, 전체 게이트 `GATE_VERIFY_RESULT=green`(build 포함, 리스크 5 번들 통과). V3 의 widget 행(TC-007)은 batch 7 몫이라 돌리지 않았다. `ANALYTICS_EVENT_PARAMS`·`trait_feedback` 매개변수를 통째로 견주는 엔지니어 시험은 `apps/web/` 안에 없어 고친 기존 시험 파일이 없다. 인수 시험 가운데 `ANALYTICS_EVENT_PARAMS` 를 견주는 것(`test/acceptance/epic-20261102/ga4-privacy.test.tsx`·`epic-20261104/task6-events.test.tsx` 등)은 `trait_feedback` 칸을 보지 않는다 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없다(`get_neighbors` 가 「graph.json not found」, 메인 그래프 호출은 worktree 훅이 막음). 대신 Grep 으로 셌다: `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES`·`sanitizeEventParams` 운영 호출처는 `events.ts`·`client.ts` 두 파일, `trackEvent("trait_feedback", …)` 호출처는 `ReactionItem.tsx` 한 곳이다. `variant` 는 선택 칸이라 호출처를 고칠 필요가 없다. `OPTIONAL_EVENT_PARAMS` 는 export 가 없던 이름이라 바깥 호출처가 없다 | (가) `ANALYTICS_PARAM_VALUES.variant` 를 `SUBTYPE_CODES` 로 임시로 넓혀 `events.test.ts` 의 나눌 수 없는 대유형 코드 케이스 1건 red(`t11-1` 이 실림). (나) `ANALYTICS_OPTIONAL_PARAMS` 에서 `trait_feedback` 을 임시로 빼 기존 「소축 E2 와 yes 를 그대로 통과」 시험 1건 red(null). 둘 다 복원 뒤 green | 테스트: `apps/web/lib/analytics/__tests__/events.test.ts` ← V3 — 케이스 2개(it.each 1건이 입력 둘) / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응. 계획의 「variant 없으면 그대로」 케이스는 새로 쓰지 않았다. 기존 「소축 E2 와 yes 를 그대로 통과」 시험이 같은 입력이고 변이 (나)를 잡는다. 「목록 밖 문자열」 과 「나눌 수 없는 대유형 코드」 는 결과(null)가 같아 it.each 한 시나리오로 묶었다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 충족 · widget `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` (TC-007 green: 세부형 항목은 `variant` 가 그 결과 세부형 코드이자 `SUBTYPE_SENTENCE_CODES` 안, 세부형이 아닌 항목·`axis-only`·나눌 수 없는 대유형 항목은 `variant` 키 없음, 출생 입력 값 0개) · unit/widget `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` (반응 목록 항목의 세부형 코드가 `variant` 로 한 번 나감). O7 `--only` 래퍼(`reaction-item-trait-feedback.test.tsx`·`reaction-item-timing.test.tsx`·`ResultBody.test.tsx`·`trait-feedback-variant.test.tsx`) `GATE_PARTIAL_RESULT=green`. `test/acceptance/epic-20261116` 네 파일(env·regression TC-004·result-checkout-events TC-008·trait-feedback-variant TC-007)과 `integration_test/acceptance/epic-20261116` 여섯 파일(determinism·env·reaction-items·subtype-coverage·subtype-overlap·subtype-screen)을 한 번에 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green`. 전체 게이트 `GATE_VERIFY_RESULT=green`. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력이 비어 있어 바꾼 `.tsx` 줄 없음. 마크업·스타일·문구는 바꾸지 않았다(`ReactionItem` 새 칸 `subtypeCode` 는 이벤트 매개변수에만 쓴다). `web_shot.py` 화면 확인은 오케스트레이터 몫이라 하지 않았다 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없다(batch 6 에서 확인, 메인 그래프 호출은 worktree 훅이 막음). Grep 으로 셌다: `ReactionItem` 운영 호출처는 `ReactionList.tsx` 두 곳(성격 특징 항목·시기 항목, `subtypeCode` 는 성격 특징 항목에만 넘김), `ReactionList` 는 `ResultBody.tsx` 한 곳이다. 새 칸 `ReactionItemProps.subtypeCode?`·`ReactionListItem.variant?` 는 모두 선택이라 다른 호출처를 고칠 필요가 없다 | `ReactionList.tsx` 의 `subtypeCode={item.variant}` 를 임시로 빼 시험 2건 red(`reaction-item-trait-feedback.test.tsx` 새 케이스는 `variant` 가 빠짐, TC-007 은 (가) 매개변수 키가 `axis`·`value` 뿐), 복원 뒤 green. `ResultBody.tsx` 의 `variant: variantOfSource(item.source)` 는 CIC-0001 안의 시험이 보지 않고 TC-007 이 지킨다 | 테스트: `apps/web/components/reactions/__tests__/reaction-item-trait-feedback.test.tsx` ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V·결함 종류 대응. 계획의 「`ReactionItem` 직접」 케이스는 쓰지 않았다. `ReactionList` 를 거치는 케이스가 `ReactionItem` 의 매개변수 조립 변이도 함께 잡는다(역변이). 「`subtypeCode` 없으면 키 없음」 은 `sanitizeEventParams` 가 `undefined` 선택 키를 빼서 이 batch 코드의 어떤 변이도 물지 않아 쓰지 않았고 TC-007 (나)~(라)가 화면 끝에서 확인한다. 「지우기에 안 보냄」 은 이 batch 가 바꾸지 않은 규칙이다. 파일 머리 주석의 「두 경우」 를 지금 케이스 수와 맞게 고쳤다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V5 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=4d776c0b`. `node apps/web/scripts/dump-subtype-regression.ts --check` 「기준과 다른 경로가 없다」 종료 0, `node apps/web/scripts/calibrate-subtypes.ts --check` 「셈한 표가 코드의 SUBTYPE_SPEC 과 같다」 종료 0. `git diff --stat origin/epic/epic-20261116 -- packages/axes packages/narrate/src/locales packages/narrate/src/subtypes/data apps/web/test-support/__fixtures__ apps/web/server/reactions apps/web/server/result-view/reaction-items.ts` 출력 비어 있음. `ui_lint.py apps/web` 출력 비어 있음(batch 5·7). V6 미충족 · 앞 에픽 인수 시험 `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root `a4adbe61`)와 이 가지에서 JSON 리포트로 따로 돌려 견줬다. base 는 실패 테스트 85건·실패 파일 36개, 이 가지는 86건·37개다. 이 에픽 시험(determinism·reaction-items·subtype-coverage·subtype-screen·trait-feedback-variant)은 base 에서 red 였고 이 가지에서 green 이다. 이 가지에서만 새로 실패한 파일 여섯은 아래 「V6 새 실패」 에 적는다. 나머지 실패(omikuji-draw-i2 6개 파일·epic-20261115-i2 4개 파일·epic-20261104/prior-acceptance·result-expectation-gap/page-chunks)는 base 에서도 같은 파일이 실패해 이 PR 밖이다 | skip: 이 batch 는 코드를 바꾸지 않았다 | 해당 없음(기록 batch) | 테스트: 새로 쓴 시험 없음. 이 batch 는 코드·시험을 바꾸지 않고 검증 결과만 적는다<br>주석 문체: 해당 없음 |

**V6 새 실패 (이 가지에서만 red, 원인 확인).** 아래 여섯은 base 에서 green 이었다. 원인이 모두 이 task 가 의도해 바꾼 동작(영어 결과의 세부형 문장·묶음 `div`·마지막 반응 항목 키)이고 QA 소유 시험이나 스냅숏이라 고치지 않았다.

| 파일 | 시험 | 종류 | 실패 내용 |
|---|---|---|---|
| `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` | TC-fortune-calendar-025 | 렌더 스냅숏 | `__golden__/*.closed.html` 불일치 |
| `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` | TC-fortune-calendar-050 | 렌더 스냅숏 | `__golden__/en.result.html` 계열 불일치(둘째 스냅숏). 한국어·영어 밖 로캘 스냅숏은 같다 |
| `test/acceptance/seo-geo-aeo/golden-private.test.ts` | TC-seo-geo-aeo-010 | 렌더 스냅숏 | 한국어 개인 결과 HTML 불일치 |
| `test/acceptance/result-expectation-gap/selection-golden.test.ts` | TC-result-expectation-gap-026 | 본문 단언 | 영어 읽기 문장 35개가 골든에 없음 |
| `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` | TC-result-expectation-gap-013 | 본문 단언 | 「항목 키 하나가 판정 하나에 대응한다」 에서 36개 어긋남. 세부형 항목 키는 `subtype32:<세부형 코드>:<자리>` 라 옛 판정 목록에 없다 |
| `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` | TC-fortune-calendar-051 | 본문 단언 | 한국어가 아닌 렌더의 어긋난 점 2개 |

- 스냅숏 셋은 `owns.qa.snapshots` glob 에 드는지 확인하지 못했다(Product `pipeline.yaml` 을 이 워커가 읽지 못한다). 들어 있다는 확인 없이 `-u` 로 다시 뽑으면 `scope_violation` 으로 막힐 수 있어 이 PR 에서 다시 뽑지 않았다. 다시 뽑는 일을 포함해 QA 시험 수정으로 넘긴다.
- 스냅숏 diff 는 한 줄 HTML 이라 줄 단위로 읽지 못했고 영어·한국어 결과만 달라졌다는 것(다른 로캘 스냅숏 일치)과 묶음 `div`·문장 바뀜이 원인이라는 것까지만 확인했다.
- `web_shot.py` 375·1280 화면 확인은 합성 결과를 `.data/store.json` 에 넣어야 해서 하지 않았다. 묶음이 화면에 그려지는 것은 TC-002(widget) green 으로 본다.

- 결정 기록 (2026-11-19, 하네스): `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `test/acceptance/seo-geo-aeo/golden-private.test.ts`, `test/acceptance/result-expectation-gap/selection-golden.test.ts`, `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-4(PR #732)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-4 -->

## N. Notes

- 코드와 문서가 어긋난 곳은 코드를 기준으로 적었다(판정 요약 「지금 판정할 것」 1~3).
- 인수 시험이 쓰는 지원 모듈(`subtype-screen.ts`·`subtype-sample.ts`·`subtype-regression.ts`)은 TASK-0a 가 이미 실제 몸체로 두었다. 이 task 가 고치지 않는다.
- 기존 시험은 세부형 문장으로 글이 달라지거나 마지막 반응 항목이 달라지는 결과 문장 단언만 새 값으로 고친다(ADR-0039 2.9). 고친 파일 목록은 PR 본문에 적는다.
- `selection-base.json` 은 달라지지 않아야 한다. 달라졌으면 `node apps/web/scripts/ops/dump-selection.ts` 로 다시 뽑고 차이가 성격·재물 구획의 대유형 판정 자리 밖에 없는지 PR 본문에 적는다.
- 배포 체크리스트(ADR-0039 2.10)는 이 task 범위가 아니다.
