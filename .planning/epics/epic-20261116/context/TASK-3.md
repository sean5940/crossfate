# context/TASK-3 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3 이 따르는 TC 원문과 화면 결정을 옮긴 사본이다. ADR-0039 2.4~2.9·6절 사본은 `context/TASK-0a.md` 2·3·6·7절이다. TASK-0d 도 이 파일 2절의 TC 원문으로 인수 테스트를 쓴다.

| 원본(Product) | git blob |
|---|---|
| epics/epic-20261116/test-plan.md | 6a67a95fba4d2c3d2cd4d869382afe228b8392d1 |
| decisions/adr/0039-subtype-sentences.md | 10e4f0b4caa5d8b856c2ebb159991db4c8990d47 |
| decisions/uxdr/0031-subtype-copy-in-place.md | fe6f0c50a9e033905c6e4b82055a4af553ac60dc |
| decisions/uxdr/0035-subtype-reaction-last-slot.md | 01ad1fc133441365c040b154e85261f6b61a4a3f |
| epics/epic-20261116/ux/keys.md | 34496f906c7663d45cd4267d1527881eaa31b925 |
| epics/epic-20261116/ux/screens/UX-epic-20261116-01.md | dfd97511f9721f2f044cc06ab655efe235f9e264 |
| epics/epic-20261116/ux/screens/UX-epic-20261116-02.md | e4128311f3146a5e190e6b50174f5de4a9791cba |
| epics/epic-20261116/analytics-spec.md | 3d4e0eb0f5e2f4de7c1e333e87001262c85f97a6 |

## 1. UXDR-0031·0035 결정과 화면 명세 (사본)

UXDR-0031 결정: 세부형 문장은 결과 화면의 성격 설명·재물 구획에서 지금 대유형 판정이 고르던 자리에 글만 바꿔 넣고, 세부형 이름·코드·안내를 화면에 두지 않으며, 시험이 찾을 손잡이로 모양 없는 묶음 요소 둘만 더한다.

- 화면 꼴·순서·구획 이름·버튼 문구는 그대로다. 결제 화면은 바꾸지 않는다.
- 새 Key 는 묶음 요소 둘(`ux.epic_20261116.01.subtype_personality`·`subtype_wealth`)이다. 안의 문장 요소는 기존 Key(`ux.result_expectation_gap.02.section_sentence`)를 그대로 단다(요소 하나에 Key 하나). 묶음은 테두리·바탕·여백을 더하지 않는다. 판정 문장 묶음이 먼저 있으면 그 안에서 세부형 문장만 한 겹 더 감싼다.
- 반응 항목은 모양·문구·개수(3~4개)가 지금 그대로이고 세부형 문장 항목과 그 밖의 항목을 화면에서 가르지 않는다. 가름은 항목 키(판정 자리의 세부형 코드)와 `trait_feedback` 의 `variant` 가 맡는다.
- 나눌 수 없는 대유형의 결과에는 묶음 요소도 두지 않는다. 화면이 바꾸기 전과 같다.

UXDR-0035 결정: 반응 항목 고르기만 바꾼다. 들어온 세부형 문장은 빠진 항목이 있던 마지막 성격 특징 자리에 놓고, 성격 특징 문장의 순서와 성격 설명 구획의 문장 순서는 바꾸지 않는다.

- 반응 항목 묶음 안 순서: 지금 규칙이 고른 앞 항목들은 그대로이고 마지막 성격 특징 자리만 세부형 문장이다. 시기 특징 항목과 luck-deep 진입은 그 뒤에 지금처럼 온다.
- 성격 설명 구획 본문(결과를 만든 브라우저): 「성격 특징 문장 전체에서 반응 항목에 든 문장을 뺀 나머지를 지금 순서대로」 다. 자리를 내준 항목은 구획 본문에 남고 반응 항목으로 간 세부형 문장은 구획 본문에서 빠진다. 같은 문장이 두 곳에 함께 보이지 않는다.
- 다른 브라우저: 반응 항목이 없어 이 결정으로 화면이 달라지지 않는다.
- 지금 규칙이 고른 항목에 세부형 문장이 이미 있는 결과는 아무것도 바꾸지 않는다.
- 세부형 문장 항목에 「새 문장」 표시·배지·안내를 붙이지 않는다.

keys.md 레지스트리(사본):

| UXKEY | 화면 UX ID | 설명 |
|---|---|---|
| uxkey:ux.epic_20261116.01.subtype_personality | UX-epic-20261116-01 | 나눌 수 있는 대유형의 결과에서 성격 설명 구획 본문 안의 그 결과 세부형 성격 문장(지금 대유형 판정이 고르던 자리)을 감싸는 묶음. 모양이 없다. 결과를 만든 브라우저는 반응 항목에 들지 않은 세부형 문장, 다른 브라우저는 세부형 문장 전부를 담는다. 담을 문장이 0개면 없다. 나눌 수 없는 대유형의 결과에는 없다 |
| uxkey:ux.epic_20261116.01.subtype_wealth | UX-epic-20261116-01 | 나눌 수 있는 대유형의 결과에서 재물 구획 본문 안의 그 결과 세부형 재물운 문장(지금 대유형 판정이 고르던 자리)을 감싸는 묶음. 모양이 없다. 나눌 수 없는 대유형의 결과에는 없다 |

UX-epic-20261116-01(개인 결과 화면) 요지:

- 묶음은 세부형 문장을 지금 자리에서 감쌀 뿐이고 문장을 옮기지 않는다. 세부형 문장과 그 밖의 문장이 한 구획 안에서 섞여 놓여 한 묶음으로 감쌀 수 없으면 세부형 문장이 이어진 덩어리마다 같은 Key 의 묶음을 하나씩 둔다.
- 구획 본문이 처음 렌더에 담기고 접힌 동안 `hidden` 인 지금 규칙을 묶음도 따른다.
- default(나눌 수 있는 대유형, 결과를 만든 브라우저): `subtype_personality` 는 그 결과 세부형의 성격 문장 가운데 반응 항목에 들지 않은 것을 담는다. 0개면 묶음도 없다. 자리를 내준 성격 특징 문장은 구획 본문에 지금 순서대로 남고 소축 출처 문장이라 묶음 밖이다. `subtype_wealth` 는 세부형 재물운 문장을 담는다.
- reactions(같은 페이지의 반응 항목 묶음): 성격 특징 항목 3~4개. 지금 규칙이 고른 항목에 세부형 문장이 하나라도 있으면 그대로, 하나도 없고 성격 특징에 세부형 문장이 있으면 마지막 항목을 빼고 성격 특징 순서에서 가장 앞선 세부형 문장 하나를 그 마지막 자리에 넣는다. 저장 응답을 받으면 `trait_feedback`(`axis`, `value`) 한 번이고 그 항목이 세부형 문장이면 `variant` 에 세부형 코드를 더한다. 저장이 실패하거나 같은 쪽을 다시 눌러 지우면 보내지 않는다.
- shared(나눌 수 있는 대유형, 다른 브라우저): 반응 항목 묶음이 없고 `subtype_personality` 는 세부형 성격 문장 전부를 담는다.
- undivided(나눌 수 없는 대유형): 문장·반응 항목·항목 키가 바꾸기 전과 같다. 묶음 둘이 없고 `variant` 를 보내지 않는다. 안내를 두지 않는다.
- 페이지가 열리면 `result_view` 한 번(지금 그대로).

UX-epic-20261116-02(luck-deep 결제 화면): 이 증분은 이 화면을 바꾸지 않는다. `checkout_view`·`purchase_button_click` 은 지금 정의 그대로이고 `variant` 를 붙이지 않는다.

analytics-spec EVT-epic-20261116-01(`trait_feedback`): 매개변수 `axis`(세부형 문장 항목은 `type`), `value`(`yes`·`no`), `variant`(그 결과의 세부형 코드, `SUBTYPE_SENTENCE_CODES` 가운데 하나. 항목 출처가 세부형 문장일 때만. 소축 출처 특징 문장, 시기 항목, 나눌 수 없는 대유형 결과의 모든 항목에는 싣지 않는다). EVT-02 `result_view`(`type_key`·`type_changed`), EVT-03 `checkout_view`(`product`), EVT-04 `purchase_button_click`(`product`)는 앞 에픽 정의 그대로다.

## 2. TC 원문 (테스트 계획 2절 사본)

공통 규칙(R0·나눌 수 있는 대유형·세부형 목록·픽스처 결과 F·L·N·문맥 C·S·GA4 대역)은 `context/TASK-0d.md` 2절이다.

### TC-epic-20261116-001 604명 표본의 결과마다 세부형 코드가 정확히 하나이고 나눌 수 있는 대유형마다 2~4 개, 나눌 수 없는 대유형마다 1개이며 세부형마다 한 명 이상이다
verifies: AC-epic-20261116-001; oracle: integration

- 전제: `sample = syntheticSample604()`. 표본마다 `t = computeAxes(input).typeKey` 로 유형별 인원 `count[t]` 를 센다. 머리 단언: 표본 길이가 604 이고 id 가 서로 다르다. `TYPE_KEYS` 의 모든 유형이 `count[t] ≥ 1` 이다. `SUBTYPES_PER_TYPE` 가 2 이상 4 이하다.
- 동작: 표본마다 `buildResultReading(input, 'ko', R0)` 를 불러 `reading.subtype` 을 읽는다. `subtypeCoverage(sample)` 를 부른다.
- 관측 결과:
  - 모든 결과에 `reading.subtype` 이 있고 `code` 가 문자열 하나이며 `typeCodeOf(t) + '-' + n` 과 같고 `n` 이 1 이상 `subtypeCountOf(t)` 이하이며 `reading.subtype.typeKey` 가 `t` 이고 `code` 가 `SUBTYPE_CODES` 에 든다.
  - `count[t] ≥ 2` 인 유형마다 `isDividedType(t)` 가 true 이고 표본에 나온 서로 다른 `code` 수가 2 이상 4 이하다.
  - `count[t] === 1` 인 유형마다 `isDividedType(t)` 가 false 이고 표본에 나온 `code` 가 `typeCodeOf(t) + '-1'` 하나다.
  - `SUBTYPE_CODES` 가 중복 없고 위 두 줄에서 나온 코드 집합과 같으며(나눌 수 있는 대유형마다 `subtypeCountOf(t)` 개, 나눌 수 없는 대유형마다 1개) 코드마다 그 코드를 받은 결과가 1명 이상이다. `subtypeCoverage(sample).missing` 이 빈 목록이고 `singletonTypes` 가 `count[t] === 1` 인 유형 집합과 같으며 `byType` 의 코드별 인원이 위에서 센 값과 같다.
  - 실패 메시지에 빠진 코드, 유형별 인원, 표본 셈과 `isDividedType` 이 어긋난 유형 키를 싣는다.

### TC-epic-20261116-002 바꾸기 전에 만든 결과를 포함해 ko·en 결과 화면에서 나눌 수 있는 대유형은 성격·재물 구획 문장이 세부형 문장이고 공용에만 있는 문장이 0개이며 나눌 수 없는 대유형은 두 구획 문장이 바꾸기 전 커밋과 같다
verifies: AC-epic-20261116-002; oracle: integration

- 전제: 픽스처 결과 F. 기준 `before = readSubtypeRegressionBase()`. 머리 단언: Key 상수와 `subtypeUxKey` 가 같은 문자열이다. F 머리 단언. `SUBTYPE_SENTENCE_CODES` 의 코드마다 로캘마다 공용에만 있는 성격 문장과 재물 문장이 각각 하나 이상이다(없으면 이 TC 가 옛 문장을 잡을 수 없어 실패). 나눌 수 없는 대유형의 픽스처마다 로캘마다 `before.personal[inputId][locale].subtypeSections.personality` 가 비어 있지 않다.
- 동작: F 의 결과마다 로캘(`ko`·`en`)마다 `observeSubtypeScreen({ resultId, locale, creator: false })`(S)와 `creator: true`(C)를 부른다. 그 결과 입력의 `subtypeFixtureInputs` 항목에서 유형 키 `t`·코드 `c` 를 읽고 번호 `n` 은 `subtypeOf(computeAxes(input)).n` 이다. 나눌 수 있는 대유형이면 `ownP = subtypeSentences(t, n, 'personality', locale)`, `ownW = subtypeSentences(t, n, 'wealth', locale)`, `oldP`·`oldW` 를 공용에만 있는 성격·재물 문장으로 만든다. 나눌 수 없는 대유형이면 `baseP`·`baseW` 를 `before.personal[inputId][locale].subtypeSections` 의 성격·재물 글 목록으로 만든다. `after = currentSubtypeRegression()` 으로 `diffUndivided(before, after)` 를 부른다.
- 관측 결과(나눌 수 있는 대유형의 결과, S·C, 두 로캘 모두):
  - `subtypeCode` 가 `c` 다.
  - `personalityTexts` 와 C 의 `reactionItems` 글을 합친 것에 `oldP` 의 글이 0개이고 `wealthTexts` 에 `oldW` 의 글이 0개다(접힌 구획 본문까지 읽는다).
  - `subtypePersonality` 의 글이 모두 `ownP` 에 있고 `subtypeWealth` 의 글이 모두 `ownW` 에 있다. `subtypeWealth` 가 1개 이상이다.
  - S 의 `subtypePersonality` 가 1개 이상이다. C 는 세부형 항목의 글이 모두 `ownP` 에 있고, 그 글과 C 의 `subtypePersonality` 를 합친 집합이 S 의 `subtypePersonality` 집합과 같다(반응 항목으로 간 세부형 문장 말고는 같은 문장이 본문에 남는다, UXDR-0035).
  - L 결과와 N 결과 모두에서 위가 성립한다.
- 관측 결과(나눌 수 없는 대유형의 결과, S·C, 두 로캘 모두):
  - `subtypeCode` 가 `c` 이고 `typeCodeOf(t) + '-1'` 이다. `subtypePersonality`·`subtypeWealth` 가 모두 빈 목록이다.
  - S 의 `personalityTexts` 가 `baseP` 와, S·C 의 `wealthTexts` 가 `baseW` 와 중복까지 같은 모음이다(순서는 보지 않는다). C 의 `personalityTexts` 는 모두 `baseP` 에 있고 `baseP` 의 글은 모두 C 의 `personalityTexts` 나 `reactionItems` 글에 있다.
  - `diffUndivided(before, after)` 가 빈 목록이다(결과 읽기의 성격·재물 구획 문장과 출처가 기준과 같다).
- 실패 메시지에 결과 아이디·로캘·문맥·남은 옛 문장이나 달라진 글을 싣는다.

### TC-epic-20261116-003 어떤 두 세부형도, 세부형과 나눌 수 없는 대유형의 공용 문장도 성격·재물 문장을 정규화 뒤 나눠 갖지 않는다
verifies: AC-epic-20261116-003; oracle: integration

- 전제: 머리 단언: (가) `normalizeSentenceForOverlap(' 돈이, 모여요. ', 'ko') === normalizeSentenceForOverlap('돈이 모여요', 'ko')`, `normalizeSentenceForOverlap(' Money comes. ', 'en') === normalizeSentenceForOverlap('money comes', 'en')`, `normalizeSentenceForOverlap('돈이 모여요', 'ko') !== normalizeSentenceForOverlap('돈이 흩어져요', 'ko')` 다. (나) `SUBTYPE_SENTENCE_CODES` 가 비어 있지 않고, 나눌 수 있는 대유형(`isDividedType`)마다 로캘·번호(1~`SUBTYPES_PER_TYPE`)·절(`personality`·`wealth`)마다 `subtypeSentences` 목록이 비어 있지 않고 빈 문자열이 없다. (다) 나눌 수 없는 대유형이 있으면 그 유형마다 로캘마다 `sharedTypeSentences(u, 'personality', locale)` 가 비어 있지 않다.
- 동작: 로캘마다 절마다 모든 세부형 문장 묶음의 문장을 `normalizeSentenceForOverlap` 으로 정규화해 정규화 값 → 세부형 집합 표를 만든다. 나눌 수 없는 대유형 `u` 마다 `sharedTypeSentences(u, section, locale)` 를 같은 함수로 정규화한 집합을 만든다. `subtypeSentenceOverlaps()` 를 부른다.
- 관측 결과: 표에서 세부형이 둘 이상인 정규화 값이 0개다(같은 대유형 안의 두 세부형 쌍과 다른 대유형 사이 쌍 모두). 표의 정규화 값 가운데 같은 로캘·같은 절의 나눌 수 없는 대유형 공용 문장 정규화 집합에 든 것이 0개다. `subtypeSentenceOverlaps()` 가 빈 목록이다(`against` 가 `subtype` 인 것도 `shared` 인 것도 없다). 같은 세부형 안의 성격·재물 사이, 나눌 수 없는 대유형끼리, 나눌 수 있는 대유형 자기 공용 문장과는 보지 않는다(ADR-0039 2.3, PRD N절 배포 전제 대응 1). 실패 메시지에 로캘·절·겹친 글·두 쪽(세부형 코드나 나눌 수 없는 유형 키)을 싣는다.

### TC-epic-20261116-004 유형 페이지·유형 이름·궁합 본문·공유 그림·성격·재물 밖 절이 바꾸기 전 커밋과 같다
verifies: AC-epic-20261116-004; oracle: golden; baseline: green

- 전제: 기준 `before = readSubtypeRegressionBase()`(바꾸기 전 코드에서 `dump-subtype-regression` 으로 뽑아 커밋, `SUBTYPE_REGRESSION_BASE_PATH`). 머리 단언: (가) `before.personal` 이 `subtypeFixtureInputs()` 의 id 전부를 `ko`·`en` 로 담고 칸마다 `typeName` 이 비어 있지 않으며 `otherSections` 에 구획이 하나 이상이고 `shareImageSha256` 이 64자 소문자 16진수다. (나) `before.compat` 이 `SUBTYPE_REGRESSION_PAIRS` 의 id 전부를 `ko`·`en` 로 담고, 짝 가운데 두 입력의 대유형이 다른 짝과 대유형이 같고 세부형이 다른 짝이 각각 하나 이상이며, 나눌 수 없는 대유형의 픽스처가 있으면 그 픽스처가 든 짝이 하나 이상이다(`subtypeFixtureInputs` 의 `subtypeCode` 와 `isDividedType` 으로 가른다). (다) `before.typePages` 가 `TYPE_KEYS` 32 키 전부를 `ko` 로 담는다. (라) `diffOutsideSubtype` 가 거짓 통과하지 않는다: `before` 사본에서 개인 한 칸의 `otherSections` 글 하나, `typeName` 하나, `shareImageSha256` 하나, 궁합 `bodyText` 하나, 유형 페이지 본문 하나, `nonTypeSentencesInSubtypeSections` 글 하나(그 목록이 비어 있지 않은 칸이 하나 이상이어야 한다)를 각각 하나씩만 바꾼 사본 여섯과 `before` 를 견주면 각각 빈 목록이 아니다. (마) `before.baseCommit` 이 비어 있지 않다.
- 동작: `after = currentSubtypeRegression()` 을 부른다(`before.referenceTime` 으로 같은 값을 만든다). `diffOutsideSubtype(before, after)` 를 부른다.
- 관측 결과: 차이 목록이 빈 목록이다. 곧 32 유형 페이지 본문(ko·en), 결과의 유형 이름, 개인·궁합 공유 그림 응답 바이트, 궁합 결과 화면 본문, 개인 결과의 성격·재물 밖 구획 문장과 성격·재물 구획 안 대유형 판정 밖 문장(출처와 글)이 기준과 같다. 성격·재물 구획 문장 전부(`subtypeSections`)와 반응 항목(`reactionItems`)은 이 TC 가 보지 않는다(TC-002·006 몫). 실패 메시지에 다른 자리의 경로를 싣는다.

### TC-epic-20261116-005 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이고 32 유형 시험이 통과하며 소축 ID·유형 키 집합이 바꾸기 전과 같다
verifies: AC-epic-20261116-005; oracle: integration

- 전제: `sample = syntheticSample604()`(길이 604, id 서로 다름), `sampleNoGender` 는 같은 표본에서 성별을 지운 것이다(e2-e3-54-23 TC-e2-e3-54-23-033 과 같은 셈). 기준 `before = readSubtypeRegressionBase()` 의 `subAxisIds`·`typeKeys`. 머리 단언: `BOUNDARY_REFERENCE_TIMES` 에 서로 다른 시각이 셋 이상이다. 표본 앞 20명마다 `subtypeSnapshot(input, 'ko', R0)` 의 `subtypeCode` 가 `subtypeCodeOf(subtypeOf(computeAxes(input)))` 와 같다(셈 경로가 결과 읽기의 세부형을 실제로 읽는다).
- 동작: `countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 `countSubtypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES)`, 같은 둘로 `countTypeChanges` 를 부른다. `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)` 를 부른다. 표본 앞 20명마다 `computeAxes(input)` 와 `subtypeSnapshot(input, 'ko', R0)` 를 두 번씩 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다.
- 관측 결과: 네 호출의 `changed` 가 모두 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 각각 `TYPE_KEYS` 와 같은 크기 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes`·두 `subtypeSnapshot` 결과가 깊은 비교로 같다. `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)가 중복 없이 `before.subAxisIds`·`before.typeKeys` 와 같은 집합이다(더한 것·빠진 것 0). 실패 메시지에 바뀐 id·빠진 유형 키·더하거나 빠진 ID 를 싣는다.

### TC-epic-20261116-006 반응 항목이 3~4개이고 지금 규칙이 고른 것에 세부형 문장이 없을 때만 마지막 자리가 가장 앞선 세부형 문장으로 바뀌며 세부형 항목은 세부형 코드 키로 저장되고 나눌 수 없는 대유형은 바꾸기 전과 같다
verifies: AC-epic-20261116-006; oracle: integration

- 전제: `sample = syntheticSample604()` 와 유형별 인원 셈(공통 규칙). 픽스처 결과 F. 기준 `before = readSubtypeRegressionBase()`. 머리 단언: F 머리 단언. `SUBTYPE_SENTENCE_CODES` 가 비어 있지 않고 `itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: SUBTYPE_SENTENCE_CODES[0], slot: 0 })` 가 `ITEM_KEY_PATTERN` 에 맞는다.
- 동작:
  1. 표본마다 `reading = buildResultReading(input, 'ko', R0)` 와 `plain = buildResultReading(input, 'ko', R0, { subtypeSentences: false })` 를 부른다. `features = reading.personality.features`, 「지금 규칙이 고른 항목」 `base = pickReactionItems(features)`, 「반응 항목」 `sel = selectReactionItems(features)`, 「바꾸기 전 항목」 `plainBase = pickReactionItems(plain.personality.features)` 를 낸다. 시험이 `features` 에서 출처 `system` 이 `SUBTYPE_SYSTEM` 인 첫 문장 `first` 를 직접 찾는다.
  2. F 의 결과마다 `ko`·`en` 결과 읽기로 `reactionItemKeysOf(reading)` 를 읽고 `observeSubtypeScreen({ resultId, locale, creator: true })` 의 `reactionItems` 를 읽는다.
  3. F 의 나눌 수 있는 대유형 결과마다 화면 반응 항목 가운데 첫 세부형 항목의 키에 결과를 만든 브라우저 쿠키로 맞다(`yes`) 저장 요청을 `handleReactionRequest` 로 보낸다.
- 관측 결과:
  - 표본마다 `sel` 의 항목 수가 3 이상 4 이하이고 `base`·`plainBase` 의 항목 수와 같다.
  - 나눌 수 있는 대유형의 표본 결과마다 `sel` 에 세부형 항목이 1개 이상이다.
  - `base` 에 세부형 항목이 있는 결과는 `sel` 이 `base` 와 키·글·순서까지 같다. 없고 `first` 가 있는 결과는 `sel` 의 마지막 앞까지가 `base` 의 마지막 앞까지와 키·글·순서까지 같고, `sel` 의 마지막 항목이 키 `itemKeyOf(first.source)`·글 `first.text` 이며, `base` 의 마지막 항목 키가 `sel` 에 없다. `first` 도 없는 결과는 `sel` 이 `base` 와 같다.
  - `sel` 의 세부형 항목마다 키가 `ITEM_KEY_PATTERN` 에 맞고 `<SUBTYPE_SYSTEM>:<reading.subtype.code>:<slot>` 꼴이다. 그 문장의 `features` 자리 번호 `i` 에서 `plain.personality.features[i]` 의 `itemKeyOf` 키(그 문장 자리에 바꾸기 전 규칙이 주던 항목 키)와 다르고 그 바꾸기 전 키에 `isTypeSentenceItemKey(key, 'personality')` 가 참이다(대유형 판정 자리였다, ADR-0039 6절).
  - 나눌 수 없는 대유형의 표본 결과마다 `sel` 이 `plainBase` 와 키·글·순서까지 같고 세부형 항목이 0개다. 그 유형의 픽스처는 `ko`·`en` 화면 반응 항목의 키·글 목록이 `before.personal[inputId][locale].reactionItems` 와 순서까지 같다(시기 항목 포함).
  - F 의 결과마다 `ko` 화면 반응 항목의 키 목록이 `reactionItemKeysOf(reading)` 와 같고 그 앞머리가 같은 결과 읽기의 `selectReactionItems(reading.personality.features)` 키·글과 같다. `ko`·`en` 의 `reactionItemKeysOf` 목록이 같다.
  - 저장 요청 응답이 저장 성공(`saved`)이고 `unknown_item` 이 아니다.
  - 실패 메시지에 세부형 항목이 없는 나눌 수 있는 대유형의 표본 id 수와 앞 다섯 id, 마지막 자리 밖이 달라진 표본 id 를 싣는다.

### TC-epic-20261116-007 세부형 문장 반응을 저장하면 trait_feedback 이 variant 와 함께 1건 나가고 다른 항목에는 variant 가 없으며 출생 입력 값이 없다
verifies: AC-epic-20261116-007; oracle: widget; observes: EVT-epic-20261116-01

- 전제: GA4 대역(동의 허용). 픽스처 결과 F 와 F 머리 단언. L 의 행을 차례로 보아 나눌 수 있는 대유형의 첫 결과 r 을 고르고 `observeSubtypeScreen({ resultId: r, locale: 'ko', creator: true })` 의 `reactionItems` 가운데 `variant` 가 null 이 아닌 첫 항목 i 를 고른다(없으면 실패). F 의 결과를 차례로 보아 `variant` 가 null 인 반응 항목이 있는 첫 결과 q 와 그 항목 j 를 고른다(없으면 실패). 나눌 수 없는 대유형의 픽스처가 있으면 그 첫 결과 u 의 반응 항목 가운데 `isTypeSentenceItemKey(itemKey, 'personality')` 가 참인 첫 항목, 없으면 첫 항목 k 를 고른다. r·q·u 의 출생 입력은 F 를 넣을 때 쓴 입력에서 읽는다.
- 동작: (가) 결과를 만든 브라우저 문맥에서 `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더하고, `ux.result_expectation_gap.03.reaction_text` 글이 i 의 글인 항목의 `reaction_yes` 를 누른 뒤 그 항목의 `reaction_saved` 가 보일 때까지 기다린다. (나) 대역을 다시 놓고 q 의 `ko` 결과 화면에서 j 에 같은 일을 한다. (다) u 가 있으면 대역을 다시 놓고 u 의 `ko` 결과 화면에서 k 에 같은 일을 한다.
- 관측 결과: (가) `trait_feedback` 이 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `axis`·`value`·`variant` 이며 `value` 가 `yes`, `variant` 가 r 의 세부형 코드(`observeSubtypeScreen` 의 `subtypeCode`)이고 `SUBTYPE_SENTENCE_CODES` 에 들며, `axis` 가 i 의 `axis` 이자 `type` 이다. (나) `trait_feedback` 이 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `axis`·`value` 이며 `variant` 키가 없고 `value` 가 `yes`, `axis` 가 j 의 `axis` 다. (다) u 의 반응 항목 전부가 `variant` null 이고 `trait_feedback` 이 정확히 1건이며 `variant` 키가 없고 `value` 가 `yes` 다. 모든 경우에 모든 이벤트의 매개변수 값 가운데 그 결과의 출생 입력 값과 같은 것이 0개다.

### TC-epic-20261116-008 결과 화면·luck-deep 결제 화면·구매 버튼 이벤트가 지금 정의대로 각 1건 나간다
verifies: AC-epic-20261116-008; oracle: widget; observes: EVT-epic-20261116-02, EVT-epic-20261116-03, EVT-epic-20261116-04; baseline: green

- 전제: GA4 대역(동의 허용). `seedLegacyResults(db, LEGACY_SUBTYPE_RESULTS_PATH)` 로 넣은 L 의 첫 행 결과 r(머리 단언: L 이 1행 이상이다). 결과를 만든 브라우저 문맥.
- 동작: `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더한다. `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. 그 주소의 결제 화면을 ADR-0012 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId: r, locale: 'ko', renderCountry: 'KR', store: new MemoryPurchaseStore(), opener, startCalls })` 로 렌더한다(`opener` 는 호출만 기록하고 결제창을 열지 않는 대역, epic-20261102 테스트 계획 1절 「결제 흐름」 과 같다). 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다.
- 관측 결과: `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다. 이벤트가 `result_view` 1건, `checkout_view` 1건, `purchase_button_click` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `variant` 가 없다. `checkout_view`·`purchase_button_click` 은 사용자 정의 매개변수가 `product` 하나이고 값이 `luck-deep` 이다(analytics-spec EVT-epic-20261116-02~04, epic-20261102·e2-e3-54-23 정의 그대로). `opener` 대역이 1번 불렸다. 결제 완료는 보지 않는다.

## 3. 회귀 보존 (테스트 계획 5절 가운데 이 task 몫)

테스트 계획 5절 사본 전체는 `context/TASK-0d.md` 5절이다. 이 task 에 닿는 줄:

- 반응 항목 시험: 항목 수(3~4)와 묶음 모양·문구 단언은 바꾸지 않고 green 이어야 한다. 화면·반응 API 의 반응 항목을 `pickReactionItems` 로 만들어 견주던 앞 에픽 인수 시험은 TASK-0d 가 `selectReactionItems` 로 미리 고쳤다. 그래도 깨지는 앞 에픽 인수 시험은 이 task 가 고치지 않는다(TASK-3 V6).
- ADR-0019 문장 고르기 골든(`selection-base.json`)과 문체 시험: 다시 뽑으면 차이가 성격·재물 구획의 대유형 판정 자리 밖에 없어야 한다. 한국어 세부형 문장도 문체·해요체 위반 0 이다.
- 결과 화면 HTML 시험(유료 안내 자리 골든 등)은 묶음 `div`(`contents`) 밖이 그대로라 기대값을 고치지 않고 green 이어야 한다. 판정 문장 묶음 시험은 세부형 묶음이 그 안쪽에 들 뿐이라 묶음 단언을 바꾸지 않는다.
- epic-20261115-i2 인수 시험: 그 증분의 `FIXED_SYSTEMS` 가 `TYPE_SENTENCE_JUDGMENTS` 와 겹치지 않으면 기대값을 고치지 않고 green 이어야 한다. 겹치고 그 증분 시험이 개인 결과 화면에서 고친 공용 문장 글 자체를 기대하면 그 단언을 고치지 않고 멈추며 상류 확인 요청 「epic-20261115-i2 와 같은 판정 자리」 를 연다.
- 유형 페이지(type-intro-pages-32)·궁합·그룹·올해·이번 주 운세·공유 그림 시험: 기대값을 고치지 않고 green 이어야 한다. 고쳐야 하면 TC-epic-20261116-004 와 같은 멈춤 신호다.
- e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035)와 결정성·32 유형 TC 는 단언을 바꾸지 않고 green 이어야 한다.

## 4. S4a 가 Source 에서 본 화면·이벤트 자리 (2026-11-18)

- 문장 바꾸기 자리: `apps/web/server/result-view/result-reading.ts` 의 `buildResultReading` 이 `buildReadingBundle(...).reading` 을 낸다. `buildReadingBundle` 은 골든·문장 목록(`selection-snapshot.ts`·`korean-sentences.ts`·`investment-advice.ts`·`judgment-regression.ts`)이 바로 부르므로 바꾸기는 `buildResultReading` 안에 둔다.
- 구획 모델: `apps/web/server/result-view/assemble.ts` 의 `assembleResultBody` 가 성격 설명 구획(`personality_features`)과 나머지 구획(`reading.sections`)에 `groupRuns` 를 넣는다. TASK-0a 뒤에는 성격 설명 본문이 `personalityBodySentences(reading.personality, 창작자면 items, 아니면 null)` 이고 반응 항목이 `selectReactionItems` 다. `subtypeRuns` 는 같은 자리에서 `subtypeRunsOf(문장, group, groupRuns 경계)` 로 넣는다. 재물 구획 id 는 `domain_b` 다.
- 렌더: `apps/web/components/result-layout/SectionSentences.tsx`(`groupRuns` 구간을 `div.contents` 로 감싼다), `ResultBody.tsx` 67행이 `<SectionSentences sentences groupRuns />` 를 부른다.
- 이벤트: `ResultBody.tsx` 101행이 반응 항목마다 `axis: traitAxisOfSource(item.source)` 를 `ReactionList` 에 넘긴다. `apps/web/components/reactions/ReactionList.tsx` 가 `ReactionItem` 에 `axis` 를 넘기고 `ReactionItem.tsx` 169행이 `trackEvent("trait_feedback", { axis, value })` 를 부른다. `apps/web/lib/analytics/events.ts` 의 선택 키 표는 `OPTIONAL_EVENT_PARAMS`(export 없음)다. ADR 6절 이름 `ANALYTICS_OPTIONAL_PARAMS` 로 export 한다.
- `trait_feedback` 허용 키를 통째로 견주는 엔지니어 시험은 `apps/web/lib/analytics/__tests__/` 아래에서 찾는다(`events-epic-20261104.test.ts` 등).
- `apps/web/test-support/subtype-screen.ts` 의 `observeSubtypeScreen` 이 내는 `reactionItems[].variant` 는 화면에 넘긴 `ReactionListItem.variant` 와 같은 값(`variantOfSource`)이어야 한다. TASK-0a 가 `variantOfSource` 로 이미 내게 두었으면 고칠 것이 없다.
