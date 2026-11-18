<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-19
status: todo
epic-key: epic-20261116
task-id: TASK-3
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-001, REQ-epic-20261116-002, REQ-epic-20261116-004, REQ-epic-20261116-005, REQ-epic-20261116-006, REQ-epic-20261116-007, REQ-epic-20261116-008, UX-epic-20261116-01, UX-epic-20261116-02]
tested-by: [TC-epic-20261116-001, TC-epic-20261116-002, TC-epic-20261116-003, TC-epic-20261116-004, TC-epic-20261116-005, TC-epic-20261116-006, TC-epic-20261116-007, TC-epic-20261116-008]
decided-by: [ADR-0039, UXDR-0031, UXDR-0035]
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/context/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 개인 결과 읽기에 세부형을 싣고 나눌 수 있는 대유형의 성격·재물 구획 대유형 판정 자리 문장을 세부형 문장으로 바꾸며, 모양 없는 묶음 둘과 `trait_feedback` 의 `variant` 를 붙인다

## 1. 목적

통합 흐름 task 다. TASK-0a 가 스텁으로 둔 자리를 실제로 채워 REQ-epic-20261116-001·002·004~008 을 화면까지 잇는다(ADR-0039 2.4~2.6·2.9, UXDR-0031·0035).

- 연결되는 brief 능력 (Capability): 개인 결과마다 세부형 코드 하나가 결과 읽기에 실리고, 나눌 수 있는 대유형의 결과는 성격 절(제목줄·설명·대유형 판정 자리 특징)과 재물운 절이 세부형 문장을 보이며, 성격 특징에 세부형 문장이 있는 결과(`subtype-trait`)는 반응 항목 3~4개 가운데 하나 이상이 세부형 문장이고 세부형 코드 키로 저장되며, 세부형 문장 반응의 `trait_feedback` 에 `variant` 가 붙는다. 성격 특징이 모두 소축 문장인 결과(`axis-only`)는 반응 항목과 항목 키가 그대로다. 나눌 수 없는 대유형의 결과와 대유형에 묶인 화면·다른 절은 그대로다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 나눌 수 있는 대유형의 개인 결과 화면(이 증분 전에 만든 결과 링크 포함, 한국어·영어)에서 성격 설명·재물 구획의 제목줄·설명·영역 짚을 점 자리 글이 자기 세부형의 문장이다. 성격 특징에 세부형 문장이 있는 결과는 결과를 만든 브라우저의 반응 항목에 세부형 문장이 하나 이상 있다(지금 규칙이 고른 것에 없던 결과는 마지막 자리). 화면 꼴과 버튼은 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 지금 자리는 `context/TASK-3.md` 4절, 시그니처는 `context/TASK-0a.md` 6·7절이다.
  - 결과 읽기: `apps/web/server/result-view/subtype-reading.ts` 의 `applySubtypeSentences` 를 채운다(순수 함수. `personality.features`·`others` 와 `WEALTH_SECTION_ID` 구획에서 `isTypeSentenceSource` 가 참인 문장만 공용 목록 순번 `i = typeSentenceIndexOf(source, section)` 의 세부형 문장과 출처 `{ system: SUBTYPE_SYSTEM, verdict: 세부형 코드, slot: i }` 로 바꾼다. 자리·순서·개수 그대로. `features` 는 성격 특징, `others` 는 성격 제목줄·설명을 담는다. 성격 특징이 모두 소축 문장인 결과는 `features` 가 출처까지 그대로이고 `others` 의 자리만 바뀐다. 갈래를 따로 가르는 분기를 두지 않는다. 나눌 수 없는 대유형(`subtype.axis === null`)이면 문장·출처를 하나도 바꾸지 않는다). `apps/web/server/result-view/result-reading.ts` 의 `buildResultReading` 이 TASK-0a 가 빈 문자열로 둔 `reading.subtype.code` 를 `subtypeCodeOf` 로 채우고(`typeKey`·`n`·`axis` 는 TASK-0a 가 이미 실제 값으로 실었다. 나눌 수 없는 대유형은 코드 `<유형 코드>-1`, 번호 1, 소축 `null`. `{ subtypeSentences: false }` 여도 채운다) `subtypeSentences !== false` 면 바꾸기를 건다. `buildReadingBundle` 은 바꾸지 않는다.
  - 화면 묶음: `apps/web/server/result-view/assemble.ts` 의 `subtypeRunsOf` 를 채우고 성격 설명 구획(`subtype_personality`. 본문은 TASK-0a 가 둔 `personalityBodySentences` 의 문장)과 `WEALTH_SECTION_ID` 구획(`subtype_wealth`) 모델에 `subtypeRuns` 를 넣는다(구간이 없으면 칸을 넣지 않는다. `groupRuns` 경계에서 자른다). 성격 묶음은 세부형 문장이 이어진 덩어리마다 하나라 둘 이상일 수 있고(세부형 특징 문장과 제목줄·설명 사이에 소축 문장이 끼는 경우) `axis-only` 결과에서는 제목줄·설명만 담는다. `apps/web/components/result-layout/SectionSentences.tsx` 가 구간을 `<div data-ux-key={subtypeUxKey(group)} className="contents">` 로 감싼다(`groupRuns` 묶음이 있으면 그 안쪽). `ResultBody.tsx` 가 `subtypeRuns` 를 넘긴다.
  - 반응 항목: `selectReactionItems`·`personalityBodySentences`·`reactionItemKeysOf` 는 TASK-0a 가 실제로 두었고 호출처도 바꿨다. 이 task 는 고치지 않는다. 세부형 출처 문장이 결과 읽기에 실리면 그 함수들이 마지막 자리 규칙대로 움직이는지 인수 시험(TC-006)으로 확인한다.
  - 이벤트: `apps/web/components/reactions/ReactionList.tsx`·`ReactionItem.tsx` 에 `variant` 선택 칸을 더해 저장 응답 뒤 `trackEvent('trait_feedback', variant ? { axis, value, variant } : { axis, value })` 를 한 번 보낸다. `ResultBody.tsx` 가 항목마다 `variant: variantOfSource(item.source)` 를 넘긴다(시기 항목은 넘기지 않는다). `apps/web/lib/analytics/events.ts` 의 `AnalyticsEventParamMap.trait_feedback.variant`, `ANALYTICS_EVENT_PARAMS.trait_feedback`(`['axis', 'value', 'variant']`), `ANALYTICS_OPTIONAL_PARAMS`(지금 `OPTIONAL_EVENT_PARAMS` 를 이 이름으로 export 하고 `trait_feedback: ['variant']` 를 더한다), `ANALYTICS_PARAM_VALUES.variant`(`SUBTYPE_SENTENCE_CODES`).
  - 비인수 단위 시험(CIC-0001 에서 돈다): `subtype sentences do not overlap`·`subtype sentence lists match shared lengths`(나눌 수 있는 유형 전부, `SUBTYPE_SENTENCES` 의 `null` 유형 = `SUBTYPE_SPEC` 의 `null` 유형), `apply subtype sentences keeps slots`(성격 제목줄·설명·특징과 재물의 대유형 출처 자리만 바뀜, 특징이 모두 소축 문장인 결과는 `features` 가 출처까지 그대로, 나눌 수 없는 유형은 문장·출처 그대로, `{ subtypeSentences: false }` 읽기는 문장이 그대로이고 `subtype.code` 는 채워짐), `subtypeRunsOf`(연속 구간·떨어진 구간 둘·`groupRuns` 경계에서 자름·없으면 빈 배열), `sanitizeEventParams('trait_feedback', …)`(`variant` 없으면 그대로, `SUBTYPE_SENTENCE_CODES` 안이면 실림, 밖이거나 나눌 수 없는 유형의 코드면 null), `SectionSentences` 가 두 칸이 없으면 바꾸기 전 마크업을 내는 시험.
  - 기존 비인수 시험(엔지니어 소유): `ANALYTICS_EVENT_PARAMS`·`trait_feedback` 매개변수·구획 모델을 통째로 견주는 시험은 같은 커밋에서 기존 키·칸만 견주는 꼴로 고치고 기대값은 바꾸지 않는다. 세부형 문장으로 글이 달라지거나 마지막 반응 항목이 달라지는 결과 문장 단언만 새 값으로 고치고 고친 파일 목록을 PR 본문에 적는다(ADR-0039 2.9).
  - `apps/web/server/results/__fixtures__/selection-base.json`: `buildReadingBundle` 을 바꾸지 않으면 달라지지 않는다. 달라졌으면 `node apps/web/scripts/ops/dump-selection.ts` 로 다시 뽑고 차이가 성격·재물 구획의 대유형 판정 자리 밖에 없는지 PR 본문에 적는다(ADR-0039 2.7).
- 명시적 제외 (non-goals): 세부형 문장 글(TASK-1·2), `SUBTYPE_SPEC`·기준 파일·옛 결과 덤프(TASK-0a 뒤에 고치지 않는다), `pickReactionItems`·`selectReactionItems`·`itemKeyOf`·반응 API·저장소(`result_reactions` 행을 옮기거나 지우지 않는다), 유형 페이지·궁합·공유 그림·유료 리포트·열람 스냅숏, 세부형 이름·코드·안내를 화면에 보이기, 결제 화면, 인수 시험 파일(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 화면 순서·구획 목록·반응 항목 수(3~4), 성격 특징 문장의 순서(`personality.features`), 나눌 수 없는 대유형 결과의 문장·반응 항목·항목 키, `result_view`·`checkout_view`·`purchase_button_click`, 판정 문장 묶음(`groupRuns`)과 근거 보기 출처 줄(epic-20261115-i2), `getResultReadingSource` 가 넘기는 해(`kstYear(now)`), 유형 키와 `computeAxes` 결과.

## 3. 의존성

- 선행 task: TASK-0m(스텁·반응 항목 고르기 함수·시험 도움·인수 테스트), TASK-1·TASK-2(세부형 문장 자료 두 반쪽. 없으면 바꾼 자리의 글이 비고 TC-002·003·006·007 이 green 이 될 수 없다).
- 외부 자원·결정: ADR-0039 2.4~2.9·6절(사본 `context/TASK-0a.md` 2·3·6·7절), UXDR-0031·0035·keys.md·UX-epic-20261116-01·02(사본 `context/TASK-3.md` 1절), TC 원문(`context/TASK-3.md` 2절).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/epic-20261116/subtype-coverage.test.ts integration_test/acceptance/epic-20261116/determinism.test.ts integration_test/acceptance/epic-20261116/reaction-items.test.ts` 에서 TC-epic-20261116-001·005·006 이 통과한다(표본마다 세부형 코드 하나·나눌 수 있는 대유형마다 둘·나눌 수 없는 대유형마다 하나·세부형마다 1명 이상, 기준 시각 셋에서 유형 키·세부형 코드 변화 0·소축 ID 19개·유형 키 32개, 반응 항목 3~4개·성격 특징의 대유형 판정 자리가 빠짐없이 세부형 문장·`subtype-trait` 결과가 1명 이상이고 그 결과마다 세부형 항목 1개 이상·마지막 자리 규칙·세부형 코드 키로 저장 성공·`axis-only` 와 `undivided` 결과는 반응 항목과 항목 키가 바꾸기 전과 같음·`diffUnchangedReactions` 빈 목록).
- [ ] V2: `corepack pnpm test integration_test/acceptance/epic-20261116/subtype-screen.test.ts integration_test/acceptance/epic-20261116/subtype-overlap.test.ts` 에서 TC-epic-20261116-002·003 이 통과한다(옛 결과 L 과 새 결과 N, ko·en, 두 브라우저 문맥에서 나눌 수 있는 대유형은 `subtype-trait`·`axis-only` 두 갈래 모두 공용에만 있는 문장 0개·묶음 안 글이 그 결과 세부형 목록에 있음·다른 브라우저 문맥의 성격·재물 묶음 문장 수가 기준 파일의 대유형 판정 출처 문장 수와 같음, 나눌 수 없는 대유형은 묶음 0개·두 구획 글이 기준과 같음·`diffUndivided` 빈 목록, 세부형 쌍 겹침 0·나눌 수 없는 대유형 공용 문장과 겹침 0).
- [ ] V3: `corepack pnpm test test/acceptance/epic-20261116` 에서 TC-epic-20261116-007 이 통과하고((가) 세부형 항목은 `variant` 가 그 결과 세부형 코드이자 `SUBTYPE_SENTENCE_CODES` 안, (나) 세부형이 아닌 항목·(다) `axis-only` 결과의 항목·(라) 나눌 수 없는 대유형 결과의 항목은 `variant` 없음, 출생 입력 값 0개) `baseline: green` 인 TC-epic-20261116-004·008 이 그대로 통과한다(TC-004 는 소축 ID·유형 키 목록 순서 대조 포함).
- [ ] V4: `corepack pnpm test packages/narrate apps/web/server/result-view apps/web/components/result-layout apps/web/components/reactions apps/web/lib/analytics` 가 통과하고 건너뜀이 0 이다. 그 안에 2절 「비인수 단위 시험」 이 모두 돈다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `node apps/web/scripts/dump-subtype-regression.ts --check` 와 `node apps/web/scripts/calibrate-subtypes.ts --check` 가 각각 종료 0 이다. `git diff --stat epic/epic-20261116 -- packages/axes packages/narrate/src/locales packages/narrate/src/subtypes/data apps/web/test-support/__fixtures__ apps/web/server/reactions apps/web/server/result-view/reaction-items.ts` 출력이 비어 있다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 `.tsx` 파일의 줄이 없다.
- [ ] V6: 앞 에픽 인수 시험(`corepack pnpm test test/acceptance integration_test/acceptance`)을 돌려 이 에픽 밖 실패를 PR 본문에 파일·시험 이름별로 적는다. 렌더 스냅숏(`__golden__/*.html`·`*.txt`)이면 N절 「렌더 스냅숏」 대로 한다. 스냅숏이 아닌 시험 본문이 옛 공용 문장 글이나 옛 마지막 반응 항목을 단언해 실패하면 고치지 않고 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다. epic-20261115-i2 인수 시험이 개인 결과 화면에서 고친 공용 문장 글 자체를 기대해 실패하면 `BLOCK_REASON=spec_gap`(ADR-0039 N절 「epic-20261115-i2 와 같은 판정 자리」, `[S2]`)으로 끝낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 가 TASK-1·2 에 기대는 까닭: TC-epic-20261116-002·003·006·007 은 세부형 문장 글과 바꾸기·묶음·이벤트가 모두 있어야 green 이다(`plan-qa-07`). 그래서 TC 를 뒤 task 인 이 task 의 `tested-by` 에 두고 문장 task 를 deps 에 넣었다.
- TC-epic-20261116-001·005 는 이 task 가 `reading.subtype.code` 를 채우면 green 이 된다(TASK-0a 는 `code` 만 빈 문자열로 두었다. `context/TASK-0a.md` 7절 9). 그 한 줄은 문장 자료에 기대지 않으니 첫 batch 에 둔다.
- `axis-only` 결과에서 지킬 것: `features` 와 반응 항목·항목 키를 건드리지 않는다. 제목줄·설명을 반응 항목으로 올리지 않는다(UXDR-0035 대안 D 거절). `selectReactionItems` 는 `features` 만 읽어 그 결과에서 지금 규칙 그대로다.
- 반응 항목이 바뀌는 순간: 이 task 가 `applySubtypeSentences` 를 걸면 TASK-0a 가 둔 `selectReactionItems` 가 그때부터 지금 규칙이 고른 것에 세부형 문장이 없는 결과의 마지막 자리를 바꾼다. 자리를 내준 특징 문장은 성격 설명 본문에 남는다(UXDR-0035). 그 항목에 저장돼 있던 반응 행은 손대지 않는다(ADR-0039 2.6).
- 렌더 스냅숏: 묶음 `div`(`contents`)와 바뀐 문장 글·바뀐 마지막 반응 항목 때문에 앞 에픽 결과 화면 렌더 골든(`test/acceptance/fortune-calendar/__golden__/*.result.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 등)이 깨질 수 있다. 그 파일이 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 에 들면 이 PR 에서 다시 뽑는다(ADR-0054). 들지 않으면 고치지 않고 깨진 파일 목록을 적어 `BLOCK_REASON=needs_test_fix` 로 끝낸다.
- 묶음은 처음 렌더 HTML 의 `hidden` 본문 안에 있어야 TC-002 가 찾는다(UXDR-0015). 클라이언트에서만 그리는 꼴로 만들지 않는다.
- `<영역>_nuance` 문장(체계가 갈릴 때 붙는 한 줄)은 바꾸지 않는다(`context/TASK-0a.md` 7절 1). 그 문장은 TC-004 기준의 `nonTypeSentencesInSubtypeSections` 에 들어 있어 바꾸면 TC-004 가 red 다.
- `dump-subtype-regression --check-all` 은 이 task 뒤에는 쓰지 않는다(나눌 수 있는 대유형 픽스처의 성격·재물 문장과 `subtype-trait` 픽스처의 반응 항목이 달라지는 것이 정상이다. `context/TASK-0a.md` 7절 4). `--check` 는 `diffOutsideSubtype`·`diffUndivided`·`diffUnchangedReactions` 만 견줘 이 task 뒤에도 종료 0 이어야 한다(V5).
- 배포 체크리스트(ADR-0039 2.10, `.planning/epics/epic-20261116/deploy-checklist.md`)는 이 task 범위가 아니다. 운영자가 배포 PR 에서 만든다(INDEX N절 「사람 대기」).
- 남은 위험: 결과 읽기·화면·이벤트 세 곳을 함께 고쳐 한 워커 세션에 길 수 있다. 결과 읽기 → 묶음 → 이벤트 순으로 batch 를 나눠 커밋한다.
