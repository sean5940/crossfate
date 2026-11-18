# context/TASK-0a — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 이 에픽 task 들이 따르는 ADR-0039 절을 옮긴 사본이고 다른 `context/TASK-<n>.md` 가 이 파일의 절을 가리킨다. 원본이 바뀌었는지는 아래 git blob 해시(S4a 입력 매니페스트, 2026-11-18 재계획)로 대조한다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0039-subtype-sentences.md | 10e4f0b4caa5d8b856c2ebb159991db4c8990d47 |
| decisions/uxdr/0031-subtype-copy-in-place.md | fe6f0c50a9e033905c6e4b82055a4af553ac60dc |
| decisions/uxdr/0035-subtype-reaction-last-slot.md | 01ad1fc133441365c040b154e85261f6b61a4a3f |
| epics/epic-20261116/prd.md | 1e288e2c2966b663450be9a0b377a49afc077085 |
| epics/epic-20261116/test-plan.md | 6a67a95fba4d2c3d2cd4d869382afe228b8392d1 |
| epics/epic-20261116/ux/keys.md | 34496f906c7663d45cd4267d1527881eaa31b925 |

용어(PRD 2절·N절):

- 「대유형」 은 지금의 결과 유형 32개(`TYPE_KEYS`). 「세부형」 은 대유형 하나 안을 소축 값으로 나눈 갈래. 「세부형 코드」 는 `<유형 코드>-<n>`.
- 「나눌 수 있는 대유형」 은 604명 표본(`syntheticSample604()`)을 바꾼 판에서 계산했을 때 그 대유형을 받은 사람이 2명 이상인 대유형이다. 1명뿐이면 「나눌 수 없는 대유형」 이고 세부형이 하나(`<유형 코드>-1`)이며 세부형 문장 묶음이 없다.
- 「대유형 공용 문장」 은 이 증분 전에 대유형 판정이 성격·재물운 절에서 고르던 문장. 「세부형 문장」 은 세부형 문장 묶음에 든 성격·재물운 절 문장.
- 「바꾸기 전 커밋」 은 이 에픽 epic root 가 갈라진 main 커밋(`e5642f19`)이다.

## 1. ADR-0039 결정 문장과 2.1·2.2 (사본)

결정: 세부형은 나눌 수 있는 대유형마다 둘, 나눌 수 없는 대유형(604명 표본에서 1명)은 하나이고 `packages/axes` 의 표 `SUBTYPE_SPEC`(유형마다 가르는 소축 하나와 자르는 값 하나, 나눌 수 없는 대유형은 `null`)으로 `subtypeOf(axes)` 가 정하며, 표 값은 604명 표본에 2.2 의 고정 절차를 돌려 한 번 박고, 세부형 문장은 `packages/narrate` 의 `SUBTYPE_SENTENCES`(나눌 수 있는 유형·세부형·절·로캘마다 대유형 공용 목록과 같은 길이)에 두며, 개인 결과 읽기 `buildResultReading` 만 나눌 수 있는 대유형의 성격·재물운 절에서 출처가 대유형 판정인 문장을 같은 `slot` 의 세부형 문장(출처 `{ system: 'subtype32', verdict: <세부형 코드>, slot }`)으로 바꾸고, 반응 항목은 지금 규칙 `pickReactionItems` 를 그대로 둔 채 그 위에 얹은 `selectReactionItems` 가 지금 규칙이 고른 항목에 세부형 문장이 없을 때만 마지막 항목을 성격 특징 순서에서 가장 앞선 세부형 문장으로 바꾸며, 반응 API 의 요청·응답과 저장소·유형 페이지·궁합·공유 그림 경로는 고치지 않고, `trait_feedback` 은 항목 출처가 세부형일 때만 선택 매개변수 `variant` 를 더해 보낸다.

2.1 세부형 수와 코드:

- 나눌 수 있는 대유형은 세부형이 둘이다(`SUBTYPES_PER_TYPE = 2`).
- 나눌 수 없는 대유형(표본에서 1명)은 세부형이 하나다(코드 `<유형 코드>-1`). `SUBTYPE_SPEC` 의 그 유형 칸이 `null` 이고 세부형 문장 묶음이 없으며 성격·재물운 절·반응 항목·항목 키·이벤트가 바꾸기 전과 같다. 유형 목록을 코드에 따로 적지 않는다. 「표본에서 1명」 규칙이 정본이고 `SUBTYPE_SPEC` 의 `null` 칸은 2.2 절차의 출력이다. 필수 게이트 시험이 `null` 칸과 표본 1명 유형이 정확히 같은지 본다. 지금 표본에서는 셋이다(발산-축적-속전-심화-만기, 축적-순환-만전-심화-조기, 축적-축적-속전-심화-조기).
- 세부형 번호 `n` 은 나눌 수 있는 대유형이면 가르는 소축 값이 자르는 값보다 작을 때 1, 같거나 클 때 2 이고 나눌 수 없는 대유형이면 늘 1 이다. 입력은 `computeAxes(input)` 의 `subAxes`·`typeKey` 뿐이라 기준 시각을 읽지 않는다. 성별·출생 시각이 빠진 입력도 세부형이 늘 하나 정해진다.
- 세부형 코드는 `<유형 코드>-<n>` 이다(`typeCodeOf(typeKey)`). 코드는 `ITEM_KEY_PATTERN` 의 판정 자리 꼴 `[A-Za-z0-9_-]+` 에 맞고 GA4 매개변수 값 길이(100자)를 넘지 않는다. 자르기 task 가 32 코드가 그 꼴에 맞는지 단위 시험으로 본다.
- 세부형 코드 목록 `SUBTYPE_CODES` 는 `TYPE_KEYS` 순서로 나눌 수 있는 대유형마다 `-1`·`-2`, 나눌 수 없는 대유형마다 `-1` 을 붙인 것이다(지금 표본이면 29×2 + 3 = 61개). 그 가운데 세부형 문장 묶음이 있는 코드(나눌 수 있는 대유형의 코드)만 모은 것이 `SUBTYPE_SENTENCE_CODES` 다(지금 표본이면 58개). 반응 항목 키의 판정 자리와 `trait_feedback` 의 `variant` 에 나올 수 있는 값은 이 목록뿐이다.
- 소축 ID 19 와 유형 키 32 는 바꾸지 않는다. 세부형은 `AxesResult` 칸이 아니라 따로 부르는 함수의 결과라 `computeAxes` 의 반환 꼴도 그대로다.

2.2 가르는 소축과 자르는 값 정하기. 자르기 task 가 `apps/web/scripts/calibrate-subtypes.ts` 로 아래 절차를 한 번 돌려 `SUBTYPE_SPEC` 을 코드에 박는다.

1. 표본은 `syntheticSample604()` 604명(성별을 넣은 집단)이다.
2. 대유형 T 마다 그 유형 키를 받은 표본 M_T 를 모은다.
3. 후보 소축은 `SUB_AXIS_IDS` 에서 `E2`·`E3` 를 뺀 17 이다.
4. 후보 소축 a 마다 M_T 의 a 값에서 서로 다른 값을 오름차순으로 늘어놓고, 가장 작은 값을 뺀 각 값 v 에서 `below = |{x < v}|`, `above = |{x ≥ v}|` 를 센다. `|below − above|` 가 가장 작은 v 를 자르는 값으로 고르고 같으면 작은 v 다. 그 소축의 점수는 `min(below, above)` 다. 서로 다른 값이 하나뿐인 소축은 후보에서 빠진다.
5. 점수가 가장 큰 소축을 고르고 같으면 `SUB_AXIS_IDS` 순서에서 앞의 것이다.
6. M_T 가 정확히 1명이면 그 대유형은 나눌 수 없는 대유형이다. 3~5 를 돌지 않고 `spec` 의 그 칸을 `null` 로 낸다.
7. M_T 가 2명 이상인데 후보가 하나도 없으면(그 사람들의 17 소축 값이 모두 같으면) 그 대유형은 둘로 나뉘지 않는다. 이것은 나눌 수 없는 대유형이 아니라 가정이 틀린 경우다. 스크립트는 그 유형 키를 표준 오류에 적고 종료 1 이며 S4 를 멈추고 상류 확인 요청 「2명 이상인데 나뉘지 않는 대유형」 을 연다. M_T 가 0명인 유형도 종료 1 이다.
8. 출력은 `{ spec: { [typeKey]: { axis, cut } | null }, coverage: { [typeKey]: { "1": n, "2"?: n } }, scores: { [typeKey]: { [axis]: score } }, undivided: [typeKey, …] }` JSON 이고 `--check` 는 다시 셈해 코드의 `SUBTYPE_SPEC` 과 다르면 종료 1 이다.

- 필수 게이트 단위 시험 `subtype spec covers sample` 이 604명 표본에서 `SUBTYPE_SPEC` 칸이 `null` 인 유형과 표본 1명인 유형이 정확히 같은 집합인지, 나눌 수 있는 대유형마다 서로 다른 세부형 코드가 정확히 `SUBTYPES_PER_TYPE` 개이고 나눌 수 없는 대유형마다 1개인지, `SUBTYPE_CODES` 의 코드마다 1명 이상인지 본다.
- 나눌 수 없는 대유형 목록이 달라지면 `calibrate-subtypes` 를 다시 돌려 표를 바꾸고, 새로 나눌 수 있게 된 유형은 같은 PR 이 세부형 문장 묶음을 쓰며 새로 나눌 수 없게 된 유형은 문장 묶음을 지운다.
- epic-20261115·epic-20261115-i2 와의 순서: 그 에픽이 뒤에 main 에 들면 main 으로 맞추는 task 가 `calibrate-subtypes --check` 를 돌리고 다르면 표를 다시 뽑는다. epic-20261115-i2 의 `FIXED_SYSTEMS` 에 `TYPE_SENTENCE_JUDGMENTS` 의 판정 열쇠가 들면 둘째로 드는 task 가 그 판정의 세부형 문장을 그 증분 대조표의 출처 규칙 뜻과 반대가 없게 다시 쓰고(그 증분 `findOppositeSentences` 가 세부형 문장 파일도 훑게 한다) 그 열쇠를 배포 체크리스트에 적는다. 그 증분 인수 시험이 개인 결과 화면에서 고친 공용 문장 글 자체를 기대해 두 에픽의 AC 가 함께 설 수 없으면 멈추고 상류 확인 요청 「epic-20261115-i2 와 같은 판정 자리」 를 연다.

## 2. ADR-0039 2.3·2.4 (사본)

2.3 세부형 문장 묶음:

- 정본은 `packages/narrate/src/subtypes/subtype-sentences.ts` 의 `SUBTYPE_SENTENCES` 다. 로캘(`ko`·`en`)마다, 나눌 수 있는 대유형마다, 세부형 번호(1·2)마다 `{ personality: string[]; wealth: string[] }` 를 둔다. 나눌 수 없는 대유형의 칸은 `null` 이다. 필수 게이트 시험이 `SUBTYPE_SENTENCES` 의 `null` 칸과 `SUBTYPE_SPEC` 의 `null` 칸이 같은 유형인지 본다.
- 목록 길이는 그 대유형 공용 목록(`sharedTypeSentences(typeKey, section, locale)`)과 같다. 같은 `slot` 이 같은 자리를 가리키게 해서 바꾼 뒤에도 특징 문장 수·반응 항목 수·구획 문장 수가 그대로다. 한국어·영어 목록 길이도 같다. 그래야 반응 항목 키가 언어 판과 상관없이 같다.
- 세부형 문장은 그 세부형을 가르는 소축 쪽을 담는다. 세부형 1 은 그 소축 값이 낮은 쪽, 2 는 높은 쪽의 성격·재물 성향을 말하고 같은 대유형의 공용 문장이 말하던 큰 성향은 이어 간다. 말투·길이는 지금 문장 판(해요체)을 따른다.
- 겹치지 않음: `subtypeSentenceOverlaps()` 가 모든 세부형 쌍(같은 대유형 안과 다른 대유형 사이 모두)에서 로캘마다·절마다 문장을 정규화(`normalizeSentenceForOverlap`: 앞뒤 공백을 걷고 유니코드 구두점·기호 범주 문자와 공백을 모두 지운 뒤 영어는 소문자로)해 같은 것을 낸다. 같은 함수가 세부형 문장 묶음마다 나눌 수 없는 대유형의 공용 문장(`sharedTypeSentences(<나눌 수 없는 유형 키>, section, locale)`)과도 같은 정규화로 견줘 같은 것을 낸다(`against: 'shared'`). 필수 게이트 단위 시험 `subtype sentences do not overlap` 이 빈 목록을 요구한다. 같은 세부형 안의 성격·재물 사이 겹침, 나눌 수 없는 대유형끼리의 공용 문장 겹침, 나눌 수 있는 대유형 자기 공용 문장과의 겹침은 보지 않는다. 자르기 task 가 나눌 수 없는 대유형끼리 성격·재물 공용 문장이 겹치는 유형 쌍을 보면 확인 기록에 적는다.
- 문체: 한국어 세부형 문장은 ADR-0019 `listKoreanResultSentences()` 에 들어가 `findStyleViolations` 검사와 ADR-0029 해요체 검사를 받는다.
- 대유형 공용 문장은 지우지 않는다. 유형 페이지와 다른 경로가 계속 쓴다.

2.4 개인 결과 읽기에서 바꾸기:

- `buildResultReading(input, locale, referenceTime, options?)` 이 지금 고르기를 그대로 돈 뒤 `options.subtypeSentences` 가 거짓이 아니면(기본 참) `applySubtypeSentences(reading, subtype)` 을 부른다. 순수 함수다.
  - 성격 설명(`personality.features`·`personality.others`)에서 `isTypeSentenceSource(source, 'personality')` 가 참인 문장을 `{ text: SUBTYPE_SENTENCES[locale][typeKey][n].personality[slot], source: { system: 'subtype32', verdict: <세부형 코드>, slot } }` 로 바꾼다. 자리와 순서는 그대로다.
  - 재물 구획(`sections` 가운데 id 가 `WEALTH_SECTION_ID` 인 문장 구획)에서 `isTypeSentenceSource(source, 'wealth')` 가 참인 문장을 같은 꼴의 `wealth[slot]` 으로 바꾼다.
  - 그 밖 출처(소축 판정, E2·E3, 다른 체계)와 다른 구획 문장은 건드리지 않는다.
  - 나눌 수 없는 대유형(`SUBTYPE_SPEC[typeKey] === null`)이면 문장을 하나도 바꾸지 않는다. 출처도 그대로라 그 결과에는 `subtype32` 출처 문장이 없다. 그래서 화면 묶음(2.5)·세부형 항목 키·`variant`(2.6)가 저절로 없다.
  - `ResultReading.subtype` 에 세부형(코드·유형 키·번호·가르는 소축)을 싣는다. 나눌 수 없는 대유형이면 코드가 `<유형 코드>-1`, 번호 1, 가르는 소축 `null` 이다.
- `isTypeSentenceSource(source, section)` 은 그 문장을 낸 판정이 유형 단위(대유형 키 하나가 그 문장을 정하고 소축 값 하나나 영역 판정 하나가 정하지 않는다)일 때 참이다. `system` 값 하나로 가르지 않는다. 절마다 유형 단위 판정 열쇠 목록 `TYPE_SENTENCE_JUDGMENTS` 에 `sentenceJudgmentKeyOf(source)` 가 드는지로 정한다. `sentenceJudgmentKeyOf` 는 `auditSystemOf` 가 base 코드에 있으면 그것을 부른다. 후보는 `JUDGMENT_AUDIT` 의 `area` 가 `personality`·`wealth` 이고 `subAxis` 가 없는 행이다. 자르기 task 가 그 행의 판정 함수가 대유형 키 하나만 읽는지 확인한 행만 넣는다.
- 유형 단위 판정이 그 절에 하나도 없으면(`TYPE_SENTENCE_JUDGMENTS[section]` 가 비면) 자르기 task 는 그 사실과 604명 표본에서 성격·재물 구획마다 유형 단위 출처 문장 수를 세어 적고 다른 task 를 시작하기 전에 멈춘다. 답 전에는 소축·영역 판정 문장을 세부형 문장으로 바꾸지 않는다.
- 고치지 않는 경로: 유형 페이지, 궁합 결과, 개인·궁합 공유 그림, 유료 리포트·열람 스냅숏은 `buildResultReading` 을 부르지 않거나 `{ subtypeSentences: false }` 로 부른다. TASK-0a 가 `buildResultReading`·대유형 문장 고르기 함수를 부르는 곳을 모두 찾아 적고, 개인 결과 페이지·반응 API·결과 읽기 원천(`getResultReadingSource`)·ADR-0019 골든 뽑기 밖에서 부르는 곳이 있으면 같은 커밋에서 `{ subtypeSentences: false }` 를 넘긴다.
- 결과 읽기 원천 `getResultReadingSource().reading` 은 기본값으로 부른다.

## 3. ADR-0039 2.5~2.9 (사본)

2.5 화면 묶음:

- 결과 화면 순서·꼴·문구 틀과 결제 화면은 바꾸지 않는다.
- `assembleResultBody` 가 문장 구획 모델에 선택 칸 `subtypeRuns` 를 더한다. 구획 본문에 실제로 그리는 문장(성격 설명은 창작자면 성격 특징 문장 전체에서 `selectReactionItems` 가 고른 항목을 항목 키로 뺀 나머지를 지금 순서대로, 다른 브라우저면 전부) 가운데 출처 `system` 이 `subtype32` 인 문장의 연속 구간마다 하나다. 성격 설명 구획은 `subtype_personality`, 재물 구획은 `subtype_wealth` 다. 그런 문장이 없는 구획은 칸을 넣지 않는다. 나눌 수 없는 대유형의 결과는 `subtype32` 출처 문장이 없어 두 묶음 모두 없다.
- 창작자 문맥의 성격 설명 구획 본문은 지금 「앞 n 개를 뺀 나머지」 로 만든다. 이것을 「반응 항목의 항목 키에 든 문장을 뺀 나머지」 로 바꾼다(`personalityBodySentences`). 반응 항목이 지금 규칙 그대로인 결과에서는 두 꼴이 같은 목록을 낸다. 마지막 자리가 세부형 문장으로 바뀐 결과에서는 자리를 내준 특징 문장이 본문에 지금 순서대로 남고 반응 항목으로 간 세부형 문장이 본문에서 빠진다. 같은 문장이 두 곳에 함께 보이지 않는다(UXDR-0035).
- 구획 본문 서버 컴포넌트가 구간을 `<div data-ux-key="ux.epic_20261116.01.<group>" class="contents">` 로 감싼다. 안의 `section_sentence` 요소·순서·글은 그대로다. 접힌 동안 본문이 `hidden` 인 지금 규칙을 따른다.
- 판정 문장 묶음(`groupRuns`·`sentenceGroupRuns` 장치)이 코드에 있으면 세부형 구간을 그 구간의 경계에서 잘라 묶음이 겹치지 않고 그 안에 든다(바깥 판정 묶음, 안쪽 `subtype_*`). 이 에픽 시험은 바깥 Key 를 보지 않고 `subtype_*` 만 본다.

2.6 반응 항목과 `trait_feedback`:

- 지금 규칙 `pickReactionItems`(성격 특징 문장 앞 `min(4, 길이)` 개, 길이 3 미만이면 빈 배열)는 고치지 않는다.
- 반응 항목은 새 순수 함수 `selectReactionItems(features)` 가 고른다.
  1. `base = pickReactionItems(features)`. 비어 있으면 빈 배열이다.
  2. `base` 에 출처 `system` 이 `subtype32` 인 항목이 하나라도 있으면 `base` 그대로다.
  3. 없으면 `features` 에서 `base` 뒤(자리 번호 `base.length` 이상)의 문장 가운데 출처 `system` 이 `subtype32` 인 첫 문장 `s` 를 찾는다. 없으면 `base` 그대로다.
  4. 있으면 `base` 의 마지막 항목을 빼고 그 자리에 `s` 의 항목을 넣는다. 항목 수는 `base` 와 같다(3~4개).
- 성격 특징 문장의 순서(`personality.features`)는 바꾸지 않는다(UXDR-0035). 다른 브라우저의 화면은 이 규칙으로 달라지지 않는다.
- 운영 코드에서 `pickReactionItems` 를 부르던 곳(결과 페이지의 반응 항목, `reactionItemKeysOf`, 창작자 문맥 성격 설명 본문)을 모두 `selectReactionItems` 로 바꾼다. `reactionItemKeysOf(reading)` 는 `selectReactionItems` 의 키에 시기 항목 키를 더한 것이 된다. 반응 API 의 요청·응답 꼴과 저장소는 고치지 않는다.
- 나눌 수 없는 대유형의 결과와 `{ subtypeSentences: false }` 로 만든 결과 읽기는 `subtype32` 출처 문장이 없어 `selectReactionItems` 가 `pickReactionItems` 와 같은 값을 낸다.
- `itemKeyOf` 는 고치지 않는다. 세부형 문장 항목의 키는 저절로 `subtype32:<세부형 코드>:<slot>` 이다.
- 자리를 내준 항목에 이미 저장된 반응: D1 `result_reactions` 의 그 행은 지우지도 옮기지도 않는다. 그 키는 그 결과의 지금 항목 키에서 빠지므로 화면의 `saved` 에 실리지 않고 그 키로 오는 새 저장 요청은 `unknown_item` 이다.
- `traitAxisOfSource` 는 `subtype32` 를 소축이 아닌 판정으로 보아 `type` 을 낸다(지금 규칙).
- `variantOfSource(source)` 는 출처 `system` 이 `subtype32` 면 `verdict`(세부형 코드), 아니면 `undefined` 다. 결과 페이지가 반응 항목마다 이 값을 `ReactionListItem.variant` 로 넘긴다. 시기 항목과 소축 출처 항목은 `undefined` 다.
- `ReactionList` 는 저장·값 바꾸기 응답 `saved` 를 받은 뒤 `trackEvent('trait_feedback', variant ? { axis, value, variant } : { axis, value })` 를 한 번 보낸다. 지우기·실패에는 보내지 않는다.
- `trait_feedback` 의 허용 키에 `variant` 를 더하고 선택 키 목록 `ANALYTICS_OPTIONAL_PARAMS` 에 둔다. `sanitizeEventParams` 는 선택 키가 없으면 그대로 보내고, 있으면 값이 `ANALYTICS_PARAM_VALUES.variant`(`SUBTYPE_SENTENCE_CODES`) 안일 때만 보낸다.
- 동의 전에는 GA4 를 부르지 않는다. `trait_feedback` 은 지금처럼 `trackEvent` 한 길로만 나간다. 반응 묶음의 모양·문구는 그대로다.

2.7 결정성·구조·바뀌지 않음:

- 결정성: `countSubtypeChanges(syntheticSample604(), BOUNDARY_REFERENCE_TIMES)` 가 운영 결과 읽기 경로를 기준 시각 셋으로 돌려 유형 키나 세부형 코드가 다른 id 를 낸다. 빈 목록이어야 한다.
- 바뀌지 않음: 기준 파일 `subtype-regression-base.json` 은 바꾸기 전 코드에서 뽑는다. 스크립트는 그 커밋에 이미 있는 함수(결과·궁합·유형 페이지 렌더 요소, 공유 그림 route handler, `buildResultReading`)만 부른다. 담는 것:
  - 개인 결과(픽스처마다·로캘마다): 화면 유형 이름 글, 성격·재물 구획 밖 구획마다 문장 출처와 글, 성격·재물 구획 안에서 출처가 대유형 판정이 아닌 문장의 출처와 글, 개인 공유 그림 응답 바이트의 sha256. 더해 성격 설명(`features`·`others`)과 재물 구획의 문장 전부(출처와 글, 문서 순서)와 지금 규칙이 고른 반응 항목(항목 키와 글, 시기 항목 포함)을 담는다. 이 두 칸은 나눌 수 없는 대유형의 픽스처에서만 통째로 견준다. 어느 유형이 나눌 수 없는지는 바꾼 판의 `SUBTYPE_SPEC` 이 정하므로 기준 파일은 모든 픽스처에 두 칸을 담는다.
  - 궁합(픽스처 둘씩 짝마다·로캘마다): 궁합 결과 화면 본문 글, 궁합 공유 그림 응답 바이트의 sha256.
  - 유형 페이지(32 유형마다, 그 페이지가 있는 로캘마다): 본문 글.
  - `SUB_AXIS_IDS`·`TYPE_KEYS` 목록.
- 시험은 바꾼 판에서 같은 값을 만들어 `diffOutsideSubtype(before, after)` 가 빈 목록인지 본다. 나눌 수 없는 대유형의 픽스처는 `diffUndivided(before, after)` 가 성격·재물 구획 문장 전부와 반응 항목·항목 키까지 견줘 빈 목록인지 본다. 공유 그림은 바이트 sha256 을 견주므로 같은 시험 환경에서 뽑고 돈다.
- ADR-0019 문장 고르기 골든(`selection-base.json`)은 달라지면 문장 task 가 다시 뽑는다(S4a 가 본 바로는 그 골든은 `buildReadingBundle` 을 바로 불러 달라지지 않는다. 7절 6).

2.8 바꾸기 전에 만든 결과와 픽스처:

- 픽스처는 `subtypeFixtureInputs()` 다. `SUBTYPE_CODES` 마다 604명 표본에서 그 코드를 받은 id 순 첫 사람이다. `SUBTYPE_CODES` 길이만큼이고(지금 표본이면 61) 나눌 수 없는 대유형의 픽스처는 그 유형을 받은 한 사람이다. 궁합 짝은 그 가운데 정해진 짝 목록(`SUBTYPE_REGRESSION_PAIRS`, 서로 다른 대유형 짝과 같은 대유형 두 세부형 짝을 섞고 나눌 수 없는 대유형이 든 짝을 하나 이상 넣는다)이다.
- 「바꾸기 전 커밋에서 만들어 저장한 결과」 는 픽스처 일부(대유형마다 하나, 32개)로 결과 행을 만들어 덤프한 `LEGACY_SUBTYPE_RESULTS_PATH` 다. 시험은 `seedLegacyResults(db, path)` 로 `sqliteD1()` 에 넣는다.
- 관측은 `observeSubtypeScreen` 이다. 결과 페이지를 렌더해 접힌 구획 본문(처음 HTML 에 담긴 `hidden` 본문)까지 읽고 성격·재물 구획의 모든 `section_sentence` 글, 세부형 묶음 둘 안의 글, 반응 항목(키·글·축·variant)을 낸다.
- 반응 항목 관측(AC-epic-20261116-006): 「지금 규칙이 고른 항목」 은 같은 결과 읽기의 `pickReactionItems(reading.personality.features)`, 「반응 항목」 은 `selectReactionItems(reading.personality.features)` 다. 604명 표본에서 견주는 것은 (가) 항목 수 3~4, (나) 나눌 수 있는 대유형의 결과에 `subtype32` 항목 1개 이상, (다) 지금 규칙이 고른 항목에 `subtype32` 항목이 있으면 두 목록이 같고 없으면 마지막 하나만 다르며 그 자리가 `features` 에서 가장 앞선 `subtype32` 문장, (라) `subtype32` 항목의 키가 `ITEM_KEY_PATTERN` 에 맞고 판정 자리가 `reading.subtype.code` 이며 `{ subtypeSentences: false }` 결과 읽기에서 같은 `features` 자리 문장의 항목 키와 다름, (마) 나눌 수 없는 대유형의 결과는 반응 항목과 항목 키가 `{ subtypeSentences: false }` 결과 읽기의 `pickReactionItems` 와 같고 기준 파일과도 같음이다.

2.9 반환 타입과 기존 시험:

- HTTP 응답은 바뀌지 않는다.
- 필수로 더하는 칸: `ResultReading.subtype` 하나다. 그 안의 `axis` 는 나눌 수 없는 대유형에서 `null` 이다. 결과 읽기를 통째로 견주는 기존 시험(`toEqual`·`toStrictEqual`·스냅숏)과 시험용 결과 읽기 픽스처 생성 함수는 칸을 넣는 task(TASK-0a 스텁)가 같은 커밋에서 기존 칸만 견주는 꼴(`toMatchObject`)로 고치고 생성 함수가 칸을 채우게 한다. 기존 기대값은 바꾸지 않는다.
- 선택으로 더하는 칸: `buildResultReading` 의 `options`, `FoldedSectionModel` 문장 갈래의 `subtypeRuns`, `ReactionListItem.variant`, `AnalyticsEventParamMap['trait_feedback'].variant`. 없으면 바꾸기 전과 같은 마크업·이벤트다.
- `ANALYTICS_EVENT_PARAMS.trait_feedback` 이 `['axis', 'value', 'variant']` 가 되고 `ANALYTICS_PARAM_VALUES` 에 `variant` 가 는다. 이 상수를 통째로 견주는 기존 시험은 같은 task 가 기존 키만 견주는 꼴로 고친다.
- 동작이 바뀌어 기대값이 달라지는 기존 시험: 결과 문장 단언, ADR-0019 골든, 반응 항목 글, 앞 에픽 인수 시험 가운데 `trait_feedback` 매개변수를 통째로 견주는 단언. 그 단언은 `axis`·`value` 는 그대로 견주고 `variant` 는 그 항목이 세부형 항목일 때 그 결과의 세부형 코드, 아니면 없음으로 견주게 고친다. 세부형 문장·골든 밖 차이가 나면 멈춘다.
- 반응 항목 고르기가 바뀌어 기대값이 달라지는 기존 시험: 지금 규칙이 고른 항목에 대유형 판정 자리 문장이 없던 결과는 마지막 반응 항목의 문장과 항목 키가 바뀌고 창작자 문맥 성격 설명 본문에 자리를 내준 문장이 하나 는다. 그 결과를 픽스처로 써서 마지막 반응 항목의 글·키나 「반응 항목은 특징 문장 앞 n 개」 를 그대로 단언한 앞 에픽 시험은 「항목 수는 그대로이고 앞 항목들은 지금 규칙 그대로이며 마지막 자리만 REQ-epic-20261116-006 규칙」 으로 견주게 고친다. 개수(3~4)와 묶음 모양·문구 단언은 바꾸지 않는다.
- `pickReactionItems` 의 시그니처와 동작은 그대로라 그 함수를 직접 부르는 단위 시험은 고치지 않는다.

## 4. ADR-0039 N절 확인 항목과 상류 확인 요청 (사본, 요지)

자르기 task 가 확인해 적을 것: 지금 대유형 판정의 판정 열쇠(성격·재물), 재물 문장 구획 id, 유형 키 → 유형 코드 대응표, 대유형별 공용 성격·재물 목록 길이(ko·en), 소축 값의 범위와 자료형, `calibrate-subtypes` 출력(유형마다 소축·자르는 값·세부형 인원, 나눌 수 없는 대유형 목록), 604명 표본에서 지금 규칙이 고른 반응 항목에 대유형 판정 출처 특징 문장이 없는 결과 수(questions.md 는 463)와 그 가운데 `features` 뒤쪽에도 없는 결과 수(나눌 수 있는 대유형과 나눌 수 없는 대유형을 갈라), 나눌 수 없는 대유형끼리 성격·재물 공용 문장이 겹치는 유형 쌍, `buildResultReading`·대유형 문장 고르기 함수의 호출처 전부와 `{ subtypeSentences: false }` 를 넘긴 곳, `pickReactionItems` 를 부르는 운영 코드 전부와 `selectReactionItems` 로 바꾼 곳, 창작자 문맥 성격 설명 본문을 만드는 지금 코드 자리, 구획 본문 컴포넌트 이름, 결과 읽기·`ANALYTICS_EVENT_PARAMS`·`trait_feedback` 매개변수를 통째로 견주는 기존 시험 파일, 마지막 반응 항목의 글·키나 「특징 문장 앞 n 개」 를 그대로 단언한 기존 시험 파일, `groupRuns` 가 main 에 있는지, 배포 체크리스트 경로.

상류 확인 요청(모두 조건부. 사실을 확인했을 때만 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 그 항목과 셈 값을 적는다). 앞 판의 요청 둘(「나눌 수 없는 대유형」·「반응 항목에 세부형 문장이 없는 결과」)은 PRD 가 답해 빠졌다.

- 2명 이상인데 나뉘지 않는 대유형(`[S2]`): `calibrate-subtypes` 가 표본에서 2명 이상이 받은 대유형을 둘로 나누지 못함(후보 소축 17 값이 모두 같음). 선택지 (a) 「나눌 수 없는 대유형」 정의를 그 유형까지 넓힘 / (b) 그 유형만 E2·E3 를 후보에 넣어 나눔. 제안 (a).
- 유형 단위 출처가 없을 때(`[S0]`): 재물 구획에 유형 단위 판정이 고른 문장이 0개. 묻기 전에 재물 구획 문장의 판정 열쇠 목록을 세어 붙인다. 선택지 (a) 재물운 절의 자리를 재물 판정이 고르는 문장 자리로 넓힘 / (b) 이번 증분은 성격 절만 바꿈. 성격 쪽은 확인돼 묻지 않는다.
- 성격 특징에 세부형 문장이 없는 결과(`[S2]`): 나눌 수 있는 대유형의 표본 결과 가운데 `personality.features` 어디에도 대유형 판정 자리 문장이 없는 결과가 있음. AC-epic-20261116-006 의 「나눌 수 있는 대유형의 결과는 세부형 문장 항목이 1개 이상」 이 서지 않는다. 그 결과 수와 대유형을 세어 붙인다. 선택지 (a) REQ·AC-006 의 그 조건을 「성격 특징에 세부형 문장이 있는 결과」 로 좁힘 / (b) 그런 결과가 나오는 대유형은 나눌 수 없는 대유형처럼 다룸. 제안 (a).
- epic-20261115-i2 와 같은 판정 자리(`[S2]`): `FIXED_SYSTEMS` 와 `TYPE_SENTENCE_JUDGMENTS` 가 겹치고 그 증분 인수 시험이 고친 공용 문장 글 자체를 기대함.

## 5. S4a 가 Source 에서 본 값 (2026-11-18, epic root `e5642f19`)

워커는 아래를 그대로 믿지 말고 같은 파일을 열어 확인한 뒤 확인 기록에 적는다. 이 세션은 코드를 돌리지 못했다. 셈 값 둘(나눌 수 없는 대유형 셋, 463)은 앞 판 TASK-0a 워커가 2026-11-18 에 낸 값이다.

- epic root 가 갈라진 main 커밋은 `e5642f19`(Merge pull request #682)다. 40자 sha 는 `git log --oneline -1 e5642f19` 로 확인한다. epic-20261115-i2 는 이미 이 커밋에 들어 있다(`source-notes.ts`·`SectionSentences.tsx`·`groupRuns` 가 있다).
- 엔진: `packages/axes/src/index.ts` 의 `computeAxes(input): AxesResult` 가 `{ subAxes, e2, e3, typeKey }` 를 낸다. `packages/axes/src/keys.ts` 의 `typeKeyOf` 는 다섯 영역(A-B-C-D-E) 평균의 부호로 유형 키를 만든다(평균 0 은 양수 쪽). `TypeKey` 는 한국어 다섯 방향을 `-` 로 이은 문자열이다(예 `발산-순환-속전-확장-만기`). 영역 A 의 소축은 A1~A4 넷이다(`packages/axes/src/definitions.ts`).
- 문장 출처(`apps/web/server/result-view/result-reading.ts`·`sentence-sources.ts`, `packages/narrate/src/profile.ts`): `system` 은 `axis`(판정 `<소축>_<positive|negative>` slot 0·1, 주의 구획은 `<소축>_split`·`<소축>_about`), `domain`(판정 `<영역>_<positive|negative>`: slot 0 제목줄, slot 1 설명, slot 2+i 짚을 점 i. 판정 `<영역>_nuance` slot 0 은 체계가 갈릴 때만 붙는 한 줄), `stage`, `repeat`, 시기 항목 `axis_e2` 다. 유형 이름을 딴 체계(`type32`)는 없다.
- 유형 단위 판정 후보: `domain:<영역>_<positive|negative>` 의 쪽은 그 영역 평균의 부호라 유형 키의 그 영역 칸과 같은 값이다. 그래서 성격은 `auditSystemOf` 열쇠 `domain:A`, 재물은 `domain:B` 가 후보다. `domain:<영역>_nuance` 는 같은 열쇠로 떨어지지만 체계 갈림(`hasSplit`)으로 정해져 유형 단위가 아니고 slot 0 이 제목줄과 겹친다(7절 1).
- 대유형 공용 목록: `packages/narrate/src/locales/<로캘>/domains.json` 의 `copy.A`·`copy.B` 의 `positive`·`negative` 마다 `headline`, `copy`, `points`(5개)다. slot 순으로 늘어놓으면 길이 7 이다. `sharedTypeSentences(typeKey, section, locale)` 는 유형 키의 A 칸(성격)·B 칸(재물) 쪽의 이 목록이다. 그래서 나눌 수 없는 대유형 셋 가운데 A 칸이 같은 둘(`축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기`)은 성격 공용 문장이 같다(확인 기록에 적을 「나눌 수 없는 대유형끼리 겹침」).
- 성격 특징(`profile.ts` 257~295행): 영역 A 평균과 같은 방향인 소축(`kind !== "none"`, 방향 0 아님)마다 문장 둘(`axis:<소축>_<쪽>` slot 0·1)을 세기 순으로 앞에 두고 모자랄 때만 영역 짚을 점(`domain:A_<쪽>` slot 2+)으로 채워 앞 5개다. 그래서 같은 방향 소축 수 k 에 따라 `personality.features` 가 갈린다.
  - k ≤ 1: 앞 4개 안에 영역 문장이 든다(앞 판 셈: 141명). `selectReactionItems` 는 지금 규칙 그대로다.
  - k = 2: 앞 4개가 소축 문장, 다섯째가 영역 문장이다. 마지막 자리가 그 영역 문장(세부형 문장)으로 바뀐다.
  - k ≥ 3: 특징 5개가 모두 소축 문장이라 `features` 에 영역 문장이 없다. 이런 결과가 나눌 수 있는 대유형에 하나라도 있으면 4절 「성격 특징에 세부형 문장이 없는 결과」 다(TASK-0a V5 (3)). A 소축이 넷이라 있을 가능성이 높다.
- `personality.others` 는 제목줄(slot 0)·설명(slot 1)과 있으면 덧붙임(`A_nuance`)이다(`result-reading.ts` `distributePersonality`).
- 반응 항목: `apps/web/server/result-view/reaction-items.ts` 의 `pickReactionItems(features)`(앞 4개, 3개 미만이면 0개). 운영 코드 호출처는 `assemble.ts` 141행(창작자 반응 항목)과 153~156행(성격 설명 본문 `features.slice(items.length)` 와 `personalityFeatureCount: features.length - items.length`), `timing-item.ts` 19행(`reactionItemKeysOf`)이다. 시험 도움 `apps/web/test-support/fixed-judgment-screen.ts` 89행도 부른다.
- 재물 구획: `reading.sections` 의 id `domain_b`(문장 순서: 제목줄, 설명, 짚을 점, 덧붙임). 성격 설명 접힌 구획 id 는 `personality_features`(`assemble.ts` `PERSONALITY_SECTION_ID`)다.
- 유형 코드: `buildProfile` 이 내는 `Profile.typeKey`(`profile.ts` `TYPE_PART_CODE` 로 다섯 방향을 영문으로 옮겨 `-` 로 이은 값, 예 `out-cir-fast-exp-late`)이고 `buildReadingBundle` 이 `type32` 로 싣는다. `typeCodeOf(typeKey)` 는 이 대응을 쓴다.
- `buildResultReading(input, locale, referenceTime, summaryYear?: number)`: 넷째 인자가 이미 올해 운세 요약의 해(숫자)다. `getResultReadingSource` 가 `kstYear(now)` 를 넘긴다(7절 2).
- 호출처: `buildResultReading` 은 `result-reading-source.ts`, `apps/web/test-support/judgment-golden.ts`·`timing-sample.ts` 와 시험들. `buildReadingBundle` 을 바로 부르는 곳은 `apps/web/lib/copy/investment-advice.ts`, `apps/web/server/results/korean-sentences.ts`·`selection-snapshot.ts`, `apps/web/test-support/judgment-regression.ts` 다(이 경로는 `buildResultReading` 을 거치지 않는다).
- 묶음 장치: `assemble.ts` 의 `sentenceGroupRuns`·`SentenceGroupRun`·`FoldedSectionModel.groupRuns`, `apps/web/components/result-layout/SectionSentences.tsx`(`groupRuns` 구간을 `fixedJudgmentUxKey(group)` `div.contents` 로 감싼다), `ResultBody.tsx` 67행이 부른다.
- `apps/web/server/result-view/fixed-judgments.ts` 주석: `TARGET_SYSTEMS` 는 지금 빈 목록이다. 그러면 `FIXED_SYSTEMS` 도 비어 `TYPE_SENTENCE_JUDGMENTS` 와 겹치지 않는다.
- 이벤트: `apps/web/lib/analytics/events.ts` 의 `trait_feedback: ["axis", "value"]`, 선택 키 표 `OPTIONAL_EVENT_PARAMS`(export 없음, `reward_ad_granted: ["surface"]`). `apps/web/components/reactions/ReactionItem.tsx` 169행이 `trackEvent("trait_feedback", { axis, value })` 를 부르고 `ResultBody.tsx` 101행이 항목마다 `axis: traitAxisOfSource(item.source)` 를 넘긴다.
- 시험 도움: `apps/web/test-support/timing-sample.ts`(`syntheticSample604`·`BOUNDARY_REFERENCE_TIMES`·`countTypeChanges`·`typeKeyCoverage`·`typeCoveragePasses`·`withoutGender`), `legacy-results.ts`(`seedLegacyResults(db, path?)` 가 덤프 `rows` 의 `id`·`input`·`createdAt` 만 읽는다), 선례 스크립트 `apps/web/scripts/dump-judgment-base.ts`·`apps/web/scripts/ops/dump-selection.ts`, export 표 시험 선례 `apps/web/test-support/__tests__/adr-0040-exports.test.ts`.
- CI: `.github/workflows/ci.yml` 에 CIC-0001(`corepack pnpm test --exclude '**/acceptance/**'` 포함 다섯 명령)과 CIC-0002(인수 테스트, 리포트 업로드 단계 있음)가 이미 있다. workflow 를 바꾸지 않는다.

## 6. ADR-0039 6절 공개 API 시그니처 (사본)

```text
packages/axes/src/subtypes.ts   // 시각을 읽지 않는 순수 함수
  export const SUBTYPES_PER_TYPE = 2
  export type SubtypeNumber = 1 | 2
  export const SUBTYPE_AXIS_EXCLUDED: readonly SubAxisId[]   // ['E2', 'E3']
  export interface SubtypeRule { axis: SubAxisId; cut: number }   // subAxes[axis] < cut 이면 1, 아니면 2
  export const SUBTYPE_SPEC: Readonly<Record<TypeKey, SubtypeRule | null>>
    // 2.2 절차의 값. 자르기 task 가 박는다. 32 키 전부. null 은 나눌 수 없는 대유형(604명 표본에서 1명)
  export function isDividedType(typeKey: TypeKey): boolean   // SUBTYPE_SPEC[typeKey] !== null
  export function subtypeCountOf(typeKey: TypeKey): 1 | 2    // 나눌 수 있으면 SUBTYPES_PER_TYPE, 아니면 1
  export interface Subtype { typeKey: TypeKey; n: SubtypeNumber; axis: SubAxisId | null }   // 나눌 수 없는 대유형은 n 1, axis null
  export function subtypeOf(axes: Pick<AxesResult, 'subAxes' | 'typeKey'>): Subtype
  export function chooseSubtypeRule(values: readonly Readonly<Record<SubAxisId, number>>[]): { rule: SubtypeRule; score: number } | null
    // 2.2 절차 3~5. 한 대유형 표본의 subAxes 목록을 받는다. 점수 0·후보 없음이면 null
    // 호출자(calibrate-subtypes)가 표본 1명이면 부르지 않고 SUBTYPE_SPEC 칸을 null 로 두며, 2명 이상인데 null 이면 종료 1 이다

packages/narrate/src/subtypes/subtype-sentences.ts
  export type SubtypeSection = 'personality' | 'wealth'
  export interface SubtypeSentenceSet { personality: readonly string[]; wealth: readonly string[] }   // slot 순. 길이는 그 유형 공용 목록과 같다
  export const SUBTYPE_SENTENCES: Readonly<Record<NarrateLocale, Readonly<Record<TypeKey, readonly [SubtypeSentenceSet, SubtypeSentenceSet] | null>>>>
    // [0] 이 n=1, [1] 이 n=2. 나눌 수 없는 대유형(SUBTYPE_SPEC 칸이 null)은 null
  export function subtypeSentences(typeKey: TypeKey, n: SubtypeNumber, section: SubtypeSection, locale: NarrateLocale): readonly string[]
    // 나눌 수 없는 대유형이면 빈 배열(세부형 문장 묶음이 없다)
  export function sharedTypeSentences(typeKey: TypeKey, section: SubtypeSection, locale: NarrateLocale): readonly string[]
    // 지금 대유형 판정이 그 절에서 고를 수 있는 공용 문장 목록(slot 순). 기존 문장 데이터를 읽기만 한다
  export function normalizeSentenceForOverlap(text: string, locale: NarrateLocale): string
    // trim, 유니코드 범주 P*·S* 문자와 공백 제거, en 은 소문자
  export interface SubtypeOverlap {
    locale: NarrateLocale; section: SubtypeSection; text: string
    a: { typeKey: TypeKey; n: SubtypeNumber }
    against: 'subtype' | 'shared'             // 'subtype' 은 다른 세부형 문장 묶음, 'shared' 는 나눌 수 없는 대유형의 공용 문장
    b: { typeKey: TypeKey; n: SubtypeNumber | null }   // against 가 'shared' 면 n 은 null 이고 typeKey 는 나눌 수 없는 대유형
  }
  export function subtypeSentenceOverlaps(): readonly SubtypeOverlap[]
    // 로캘 × 절마다 정규화 뒤 같은 문장. (가) 모든 세부형 문장 묶음 쌍 (나) 세부형 문장 묶음마다 나눌 수 없는 대유형의 sharedTypeSentences. AC-epic-20261116-003

apps/web/server/result-view/subtypes.ts   // import 'server-only' 없음(클라이언트 이벤트 허용 셋이 SUBTYPE_CODES 를 읽는다)
  export const SUBTYPE_SYSTEM = 'subtype32'
  export type SubtypeCode = string   // `${typeCodeOf(typeKey)}-${n}`
  export function typeCodeOf(typeKey: TypeKey): string   // 대유형 판정 항목 키의 판정 자리 값 그대로(ADR-0016 대응)
  export function subtypeCodeOf(subtype: Pick<Subtype, 'typeKey' | 'n'>): SubtypeCode
  export const SUBTYPE_CODES: readonly SubtypeCode[]
    // TYPE_KEYS 순서. 나눌 수 있는 대유형은 n=1,2, 나눌 수 없는 대유형은 n=1. AC-epic-20261116-001 의 세부형 목록
  export const SUBTYPE_SENTENCE_CODES: readonly SubtypeCode[]
    // SUBTYPE_CODES 가운데 나눌 수 있는 대유형의 코드(세부형 문장 묶음이 있는 코드). 항목 키 판정 자리와 trait_feedback variant 의 허용 값
  export function variantOfSource(source: SentenceSource): SubtypeCode | undefined   // system === SUBTYPE_SYSTEM 이면 verdict
  export function sentenceJudgmentKeyOf(source: SentenceSource): string
    // '<system>:<판정 id>'(예 'axis:A1'·'domain:D'). ADR-0033 auditSystemOf 가 base 코드에 있으면 그것을 부르고 없으면 같은 규칙으로 낸다
  export const TYPE_SENTENCE_JUDGMENTS: Readonly<{ personality: readonly string[]; wealth: readonly string[] }>
    // 절마다 유형 단위 판정 열쇠(sentenceJudgmentKeyOf 꼴). 자르기 task 가 Source 의 문장 고르기를 읽어 박는다. 빈 목록이면 그 절은 바꿀 자리가 없다(2.4)
  export function isTypeSentenceSource(source: SentenceSource, section: SubtypeSection): boolean
    // TYPE_SENTENCE_JUDGMENTS[section] 에 sentenceJudgmentKeyOf(source) 가 들면 참. system 값 하나로 가르지 않는다
  export function isTypeSentenceItemKey(itemKey: string, section: SubtypeSection): boolean
    // 항목 키 '<system>:<verdict>:<slot>' 를 출처로 되돌려 isTypeSentenceSource. 배포 전 기준선(2.10 의 5, criteria.json pre_deploy)이 쓴다
  export const WEALTH_SECTION_ID: string   // 재물 문장이 든 구획 id(ADR-0029 예 'money'). 자르기 task 가 박는다

apps/web/server/result-view/subtype-reading.ts
  export function applySubtypeSentences(reading: ResultReading, subtype: Subtype): ResultReading
    // 순수 함수. 2.4. personality.features·others 의 isTypeSentenceSource(source, 'personality') 문장과
    //   WEALTH_SECTION_ID 구획의 isTypeSentenceSource(source, 'wealth') 문장을
    //   { text: subtypeSentences(typeKey, n, section, locale)[slot], source: { system: SUBTYPE_SYSTEM, verdict: subtypeCodeOf(subtype), slot } } 로 바꾼다. 자리·순서 그대로
    //   reading.subtype 을 채운다
    //   나눌 수 없는 대유형(subtype.axis === null)이면 문장·출처를 하나도 바꾸지 않고 reading.subtype 만 채운다

apps/web/server/result-view/reaction-items.ts   // ADR-0016. 바뀌는 것만. pickReactionItems·itemKeyOf·ITEM_KEY_PATTERN 은 그대로
  export function selectReactionItems(features: readonly ReadingSentence[]): readonly ReactionItem[]
    // 순수 함수. 2.6. base = pickReactionItems(features)
    //   base 가 비었거나 base 에 source.system === SUBTYPE_SYSTEM 항목이 있으면 base
    //   없으면 features[base.length..] 의 첫 SUBTYPE_SYSTEM 문장 s 를 찾아, 있으면 [...base.slice(0, -1), { itemKey: itemKeyOf(s.source), text: s.text, source: s.source }], 없으면 base
  export function personalityBodySentences(personality: ResultReading['personality'], reactionItems: readonly ReactionItem[] | null): readonly ReadingSentence[]
    // 순수 함수. 2.5. 지금 본문이 features·others 를 잇는 순서 그대로 두고 reactionItems 의 itemKey 에 든 문장만 뺀다. null(다른 브라우저)이면 전부
    // 지금 코드의 「앞 n 개를 뺀 나머지」 자리를 이 함수로 바꾼다. 함수 자리와 이름은 TASK-0a 가 지금 코드에 맞춘다

apps/web/server/result-view/timing-item.ts   // ADR-0027. 바뀌는 것만
  export function reactionItemKeysOf(reading: ResultReading): readonly string[]
    // selectReactionItems(reading.personality.features) 의 키들 + 시기 항목 키. 시그니처는 그대로이고 고르는 함수만 바뀐다

apps/web/server/result-view/result-reading-source.ts   // ADR-0016. 바뀌는 것만
  export interface ResultReading { /* 기존 칸 */ subtype: { code: SubtypeCode; typeKey: TypeKey; n: SubtypeNumber; axis: SubAxisId | null } }
    // 필수 칸(2.9). 나눌 수 없는 대유형은 code '<유형 코드>-1', n 1, axis null

apps/web/server/result-view/result-reading.ts   // ADR-0016. 바뀌는 것만
  export interface ResultReadingOptions { subtypeSentences?: boolean }   // 기본 true
  export function buildResultReading(input: BirthFixtureInput, locale: AppLocale, referenceTime: Date, options?: ResultReadingOptions): Promise<ResultReading>
    // 지금 고르기 뒤 options.subtypeSentences !== false 면 applySubtypeSentences(reading, subtypeOf(computeAxes(input)))
    // false 면 reading.subtype 은 채우되 문장은 바꾸기 전과 같다

apps/web/server/result-view/assemble.ts   // ADR-0016·0027·0033. 바뀌는 것만
  export type SubtypeGroup = 'subtype_personality' | 'subtype_wealth'
  export interface SubtypeRun { group: SubtypeGroup; start: number; end: number }   // sentences[start, end) 연속 구간
  // FoldedSectionModel 의 kind 'sentences' 갈래에 subtypeRuns?: readonly SubtypeRun[] 를 더한다(선택 칸)
  export function subtypeRunsOf(sentences: readonly ReadingSentence[], group: SubtypeGroup, splitAt?: readonly number[]): readonly SubtypeRun[]
    // 순수 함수. source.system === SUBTYPE_SYSTEM 인 연속 구간. splitAt(ADR-0033 groupRuns 의 경계)에서 자른다. 없으면 []
  // assembleResultBody: reactions.items 는 창작자면 selectReactionItems(reading.personality.features)(+ ADR-0027 시기 항목 규칙 그대로),
  //   성격 설명 구획의 sentences 는 personalityBodySentences(reading.personality, 창작자면 그 items, 아니면 null) 의 글이다. 시그니처는 그대로

apps/web/components/result-layout/ux-key.ts   // ADR-0016. 바뀌는 것만
  export function subtypeUxKey(element: SubtypeGroup): string   // 'ux.epic_20261116.01.<element>'

apps/web/components/result-layout/SectionSentences.tsx   // 서버 컴포넌트. 이름은 TASK-0a 가 지금 구획 본문 컴포넌트에 맞춘다
  export interface SectionSentencesProps { sentences: readonly string[]; groupRuns?: readonly SentenceGroupRun[]; subtypeRuns?: readonly SubtypeRun[] }
  export function SectionSentences(props: SectionSentencesProps): JSX.Element
    // subtypeRuns 구간을 <div data-ux-key={subtypeUxKey(group)} className="contents"> 로 감싼다. groupRuns 가 있으면 그 div 안쪽에 든다
    // 안의 p(section_sentence)·순서·글 그대로. 두 칸이 모두 없으면 바꾸기 전 마크업 그대로

apps/web/components/reactions/ReactionList.tsx   // ADR-0017·0027. 바뀌는 것만
  export interface ReactionListItem { itemKey: string; text: string; axis: TraitAxis; variant?: SubtypeCode }   // variant 는 variantOfSource(source)
    // 응답 status 'saved' 를 받아 상태를 바꾼 뒤 trackEvent('trait_feedback', item.variant ? { axis, value, variant } : { axis, value }) 한 번

apps/web/lib/analytics/events.ts   // ADR-0024·0027. 바뀌는 것만
  export interface AnalyticsEventParamMap { /* 기존 칸 */ trait_feedback: { axis: TraitAxis; value: 'yes' | 'no'; variant?: SubtypeCode } }
  export const ANALYTICS_EVENT_PARAMS: Readonly<Record<AnalyticsEventName, readonly string[]>>   // trait_feedback: ['axis', 'value', 'variant']
  export const ANALYTICS_OPTIONAL_PARAMS: Readonly<Partial<Record<AnalyticsEventName, readonly string[]>>>   // { trait_feedback: ['variant'] }
  export const ANALYTICS_PARAM_VALUES: Readonly<{ /* 기존 칸 */ variant: readonly SubtypeCode[] }>   // SUBTYPE_SENTENCE_CODES
  // sanitizeEventParams: 선택 키가 없으면 그대로 통과, 있으면 허용 값 셋 안일 때만. 그 밖 규칙 그대로

apps/web/scripts/calibrate-subtypes.ts   // 2.2 절차. 사람·task 가 돌린다. CI 는 부르지 않는다
  CLI 인자: --out <json 경로> | --check
    // 출력 { spec: { [typeKey]: { axis, cut } | null }, coverage: { [typeKey]: { "1": n, "2"?: n } }, scores: { [typeKey]: { [axis]: score } }, undivided: typeKey[] }
    // 종료 코드 0 성공(표본 1명 유형은 spec null 로 내고 성공이다), 1 표본 2명 이상인데 나뉘지 않는 대유형이나 표본 0명 유형이 있음(그 유형 키를 표준 오류에)이거나 --check 에서 SUBTYPE_SPEC 과 다름

apps/web/scripts/dump-subtype-regression.ts   // 바꾸기 전 코드에서 돌린다(7절 4)
  CLI 인자: --out <apps/web/test-support/__fixtures__/subtype-regression-base.json> [--legacy-out <LEGACY_SUBTYPE_RESULTS_PATH>]
    // 그 커밋에 있는 함수만 부른다. 꼴은 SubtypeRegressionBase

apps/web/test-support/subtype-sample.ts   // 시험 도움 모듈. 운영 코드가 import 하지 않는다
  export interface SubtypeCoverage { byType: Readonly<Record<TypeKey, Readonly<Record<SubtypeCode, number>>>>; missing: readonly SubtypeCode[]; singletonTypes: readonly TypeKey[] }
    // missing 은 SUBTYPE_CODES 가운데 표본 0명, SUBTYPE_CODES 순서. singletonTypes 는 표본에서 받은 사람이 정확히 1명인 유형 키(TYPE_KEYS 순서)
  export function subtypeCoverage(sample: readonly { id: string; input: BirthInput }[]): SubtypeCoverage   // AC-epic-20261116-001
  export function subtypeFixtureInputs(): readonly { id: string; input: BirthInput; subtypeCode: SubtypeCode }[]   // 2.8. 코드마다 표본 id 순 첫 사람
  export const SUBTYPE_REGRESSION_PAIRS: readonly { id: string; a: string; b: string }[]   // subtypeFixtureInputs 의 id 짝
  export function subtypeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<{ typeKey: TypeKey; subtypeCode: SubtypeCode }>
    // 운영 결과 읽기 경로(buildResultReading)를 그 기준 시각으로 돌린 값
  export function countSubtypeChanges(sample: readonly { id: string; input: BirthInput }[], times: readonly Date[]): Promise<{ changed: readonly string[] }>
    // AC-epic-20261116-005. 기준 시각 사이에 typeKey 나 subtypeCode 가 다른 id

apps/web/test-support/subtype-regression.ts
  export const SUBTYPE_REGRESSION_BASE_PATH: string   // 'apps/web/test-support/__fixtures__/subtype-regression-base.json'
  export const LEGACY_SUBTYPE_RESULTS_PATH: string    // 'apps/web/test-support/__fixtures__/legacy-subtype-results.json'. 바꾸기 전 코드에서 만든 결과 행 덤프(대유형마다 하나)
  export interface PersonalRegression {
    typeName: string
    otherSections: Readonly<Record<string, readonly { source: SentenceSource; text: string }[]>>
    nonTypeSentencesInSubtypeSections: readonly { section: string; source: SentenceSource; text: string }[]
    shareImageSha256: string
    subtypeSections: { personality: readonly { source: SentenceSource; text: string }[]; wealth: readonly { source: SentenceSource; text: string }[] }
      // 성격 설명(features·others, 문서 순서)과 재물 구획의 문장 전부. 나눌 수 없는 대유형의 픽스처에서만 통째로 견준다(2.7)
    reactionItems: readonly { itemKey: string; text: string }[]
      // 바꾸기 전 코드의 반응 항목(pickReactionItems + 시기 항목). 나눌 수 없는 대유형의 픽스처에서만 통째로 견준다
  }
  export interface CompatRegression { bodyText: string; shareImageSha256: string }
  export interface SubtypeRegressionBase {
    baseCommit: string; referenceTime: string
    personal: { [inputId: string]: { [locale: string]: PersonalRegression } }
    compat: { [pairId: string]: { [locale: string]: CompatRegression } }
    typePages: { [typeKey: string]: { [locale: string]: string } }   // 본문 글. 그 로캘 페이지가 없으면 칸이 없다
    subAxisIds: readonly string[]; typeKeys: readonly string[]
  }
  export function readSubtypeRegressionBase(): Promise<SubtypeRegressionBase>
  export function currentSubtypeRegression(): Promise<SubtypeRegressionBase>   // 바꾼 판에서 같은 꼴(baseCommit 은 HEAD)
  export function diffOutsideSubtype(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[]
    // baseCommit·subtypeSections·reactionItems 밖 칸에서 다른 자리의 경로 목록. AC-epic-20261116-004·005
  export function diffUndivided(before: SubtypeRegressionBase, after: SubtypeRegressionBase): readonly string[]
    // 나눌 수 없는 대유형(isDividedType 이 거짓)의 픽스처에서 subtypeSections·reactionItems 가 다른 자리의 경로 목록. AC-epic-20261116-002·006
    // 나눌 수 없는 대유형의 픽스처가 하나도 없으면 빈 목록이다(그때는 견줄 것이 없다)

apps/web/test-support/subtype-screen.ts
  export interface SubtypeScreenObservation {
    subtypeCode: SubtypeCode                      // 그 결과 읽기의 subtype.code
    personalityTexts: readonly string[]          // 성격 설명 구획의 모든 section_sentence 글(문서 순서, 접힌 본문 포함)
    wealthTexts: readonly string[]               // WEALTH_SECTION_ID 구획의 모든 section_sentence 글
    subtypePersonality: readonly string[]        // [data-ux-key="ux.epic_20261116.01.subtype_personality"] 묶음 전부 안의 글
    subtypeWealth: readonly string[]             // [data-ux-key="ux.epic_20261116.01.subtype_wealth"] 묶음 전부 안의 글
    reactionItems: readonly { itemKey: string; text: string; axis: TraitAxis; variant: SubtypeCode | null }[]   // 다른 브라우저면 []
  }
  export function observeSubtypeScreen(input: { resultId: string; locale: AppLocale; creator: boolean }): Promise<SubtypeScreenObservation>
    // resultPageElement 를 렌더해 읽는다. AC-epic-20261116-002·006·007

시험(비인수, 필수 게이트 CIC-0001 에서 돈다)
  it: 'subtype spec covers sample'                    // subtypeCoverage(syntheticSample604()): SUBTYPE_SPEC 의 null 유형 = singletonTypes, 나눌 수 있는 유형마다 코드 SUBTYPES_PER_TYPE 개, 나눌 수 없는 유형마다 1개, missing 없음
  it: 'subtype sentences do not overlap'              // subtypeSentenceOverlaps() 가 [](세부형 쌍과 나눌 수 없는 대유형 공용 문장 대조 모두)
  it: 'subtype sentence lists match shared lengths'   // 나눌 수 있는 유형·세부형·절마다 ko·en 길이가 sharedTypeSentences 와 같고 빈 문장 없음. SUBTYPE_SENTENCES 의 null 유형 = SUBTYPE_SPEC 의 null 유형
  it: 'subtype codes fit item key and ga4 value'      // SUBTYPE_CODES 마다 itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: code, slot: 0 }) 가 ITEM_KEY_PATTERN 에 맞고 길이 100 이하. SUBTYPE_SENTENCE_CODES 는 SUBTYPE_CODES 의 부분집합이고 나눌 수 없는 유형의 코드가 없다
  it: 'subtype source maps to type axis'              // traitAxisOfSource({ system: SUBTYPE_SYSTEM, … }) === 'type', variantOfSource 왕복
  it: 'apply subtype sentences keeps slots'           // applySubtypeSentences 가 대유형 출처 자리만 바꾸고 다른 문장·순서·길이를 그대로 둔다. 나눌 수 없는 유형은 문장·출처가 그대로다
  it: 'select reaction items swaps last slot only'    // 손으로 만든 features 로: base 에 세부형 항목이 있으면 base, 없고 뒤에 세부형 문장이 있으면 마지막 하나만 가장 앞선 세부형 문장, 뒤에도 없으면 base, 길이 3 미만이면 []
  it: 'reaction keys match selected items'            // 표본 앞 몇 명에서 reactionItemKeysOf(reading) 에서 시기 항목 키를 뺀 것이 selectReactionItems 의 키와 같고 personalityBodySentences 와 반응 항목에 같은 문장이 없다
```

## 7. S4a 가 6절에 맞춰 정한 것 (INDEX N절 「ADR 와 다르게 정한 것」 과 같다)

1. `isTypeSentenceSource(source, section)`: `TYPE_SENTENCE_JUDGMENTS[section]` 에 `sentenceJudgmentKeyOf(source)` 가 들고 `source.verdict` 가 그 영역의 `<영역>_positive`·`<영역>_negative` 일 때만 참이다. `<영역>_nuance` 는 거짓이다. `isTypeSentenceItemKey` 도 같다.
2. `buildResultReading(input, locale, referenceTime, yearOrOptions?: number | ResultReadingOptions)`: 넷째 인자가 숫자면 지금처럼 `summaryYear` 다. 객체면 `ResultReadingOptions { subtypeSentences?: boolean; summaryYear?: number }` 다. 기존 호출(`getResultReadingSource` 의 `kstYear(now)`)은 고치지 않아도 된다.
3. `calibrate-subtypes` 출력 JSON 에 `reach` 칸을 더한다. 604명 표본의 `ko` 결과 읽기(문장을 바꾸기 전 읽기)에서 센다. 「유형 단위 문장」 은 `isTypeSentenceSource` 가 참인 문장이다.
   - `personality.withTypeSentence`·`wealth.withTypeSentence`: 그 절(성격은 `features`·`others`, 재물은 `WEALTH_SECTION_ID` 구획)에 유형 단위 문장이 하나 이상인 표본 수.
   - `reactionWithoutTypeSentence: { count, firstIds }`: `pickReactionItems(features)` 항목에 유형 단위 문장이 하나도 없는 표본(앞 판 셈 463).
   - `swapped: { count }`: 그 가운데 `features` 뒤쪽(`base.length` 이상)에 유형 단위 문장이 있고 나눌 수 있는 대유형인 표본 수(마지막 자리가 바뀔 결과. 배포 체크리스트 2).
   - `dividedWithoutFeatureTypeSentence: { count, firstIds, types }`: 나눌 수 있는 대유형의 표본 가운데 `features` 어디에도 유형 단위 문장이 없는 표본 수, 앞 다섯 id, 그 대유형 목록. 0 보다 크면 TASK-0a V5 (3) 이다.
   - `undividedWithoutFeatureTypeSentence: { count }`: 나눌 수 없는 대유형 쪽의 같은 수(기록만).
   - `undividedSharedOverlap`: 나눌 수 없는 대유형 쌍 가운데 성격이나 재물 공용 목록이 같은 쌍(`[유형 키, 유형 키, 절]`). 기록만 한다.
4. `dump-subtype-regression` 은 base 커밋 worktree 가 아니라 TASK-0a 브랜치에서 돈다. 무인 워커는 다른 worktree 로 옮겨 명령을 돌릴 수 없다. 대신 스크립트가 `--base-commit <40자 sha>` 를 받아 `git diff --name-only --diff-filter=MDR <sha> -- apps packages` 가 비어 있지 않으면(기존 파일을 고치거나 지운 뒤면) 종료 1 로 멈춘다. 그래서 TASK-0a 는 새 파일만 더한 커밋에서 기준을 뽑고 그 뒤에 기존 파일을 고친다. `--check` 는 가드 없이 지금 판 값을 만들어 커밋된 기준과 `diffOutsideSubtype`·`diffUndivided` 로 견주고 차이가 있으면 그 경로를 내고 종료 1 이다. `--check-all` 은 거기에 더해 모든 픽스처(나눌 수 있는 대유형 포함)의 `subtypeSections`·`reactionItems` 까지 기준과 견준다. 문장 바꾸기가 들어오기 전인 TASK-0a 에서만 종료 0 이고 TASK-3 뒤에는 나눌 수 있는 대유형 픽스처에서 달라지는 것이 정상이라 쓰지 않는다. 그래서 이 대조는 상시 단위 시험으로 두지 않는다.
5. `legacy-subtype-results.json`: 머리 `baseCommit`·`referenceTime` 뒤 `rows`. 행은 `id`·`input`·`createdAt`·`inputId`(테스트 계획 1절이 더한 칸. 그 입력의 `subtypeFixtureInputs` id)다. `TYPE_KEYS.length`(32)행이고 대유형마다 세부형 번호 1 의 픽스처 입력이다(나눌 수 없는 대유형은 하나뿐인 픽스처). 그러면 나머지(나눌 수 있는 대유형의 번호 2)가 시험이 새로 넣는 N 이다.
6. `selection-base.json`: ADR 2.7 은 달라진다고 적었지만 그 골든은 `buildReadingBundle` 을 바로 불러 `buildResultReading` 을 거치지 않는다. 바꾸기를 `buildResultReading` 에만 두면 달라지지 않는다. 달라졌을 때만 다시 뽑는다.
7. 세부형 문장 자료 파일: `packages/narrate/src/subtypes/data/types-01-16.ts`(`TYPE_KEYS` 앞 16개 가운데 나눌 수 있는 대유형)·`types-17-32.ts`(뒤 16개 가운데 나눌 수 있는 대유형)가 로캘마다 유형 키 → `[SubtypeSentenceSet, SubtypeSentenceSet]` 를 내고 `subtype-sentences.ts` 가 둘을 합쳐 `SUBTYPE_SENTENCES` 를 만든다(자료에 없는 유형 키는 `null`). TASK-0a 는 두 파일을 빈 기록으로 둔다. `subtypeSentences` 는 자료가 없는 유형에 빈 목록을 낸다.
8. `selectReactionItems`·`personalityBodySentences` 와 운영 호출처 바꾸기(`assemble.ts`·`timing-item.ts`)는 TASK-0a 가 실제로 한다. 세부형 출처(`subtype32`) 문장이 결과 읽기에 실리기 전에는 `selectReactionItems` 가 `pickReactionItems` 와 같은 값을 내고 본문도 같아 동작이 바뀌지 않는다(`dump-subtype-regression --check` 로 확인). 그래야 진입 웨이브의 QA task 가 앞 에픽 인수 시험을 `selectReactionItems` 로 미리 고칠 수 있다. `assemble.ts` 의 `personalityFeatureCount` 는 본문에 남은 특징 문장 수(`features` 길이 − 반응 항목 수)로 둔다. 자리를 맞바꿔도 수는 같다.
9. `reading.subtype` 은 TASK-0a 에서 스텁(`{ code: "", typeKey, n: 1, axis: null }`)이다. 실제 세부형으로 채우는 것은 TASK-3 이다(TC-001·005 의 red-first).
