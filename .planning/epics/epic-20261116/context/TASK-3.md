# context/TASK-3 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-3 이 따르는 TC 원문과 화면 결정을 옮긴 사본이다. ADR-0039 2.4~2.9·6절 사본은 `context/TASK-0a.md` 2·3·6·7절이다. TASK-0d 도 이 파일 2절의 TC 원문으로 인수 테스트를 쓴다.

| 원본(Product) | git blob |
|---|---|
| epics/epic-20261116/test-plan.md | 38eea3a66c817c16618f5b7ea928cde2a241072a |
| decisions/adr/0039-subtype-sentences.md | 89b1831ed8428c14685b567b975085d9b12d5647 |
| decisions/uxdr/0031-subtype-copy-in-place.md | 5b94a85f97327374804d7d4fc7dcc4b9b51c47ba |
| epics/epic-20261116/ux/keys.md | 28563474945feb107b85a184834df37faf2f7bca |
| epics/epic-20261116/ux/screens/UX-epic-20261116-01.md | 5e41f5a3c1360a7234914748fd004e29db319222 |
| epics/epic-20261116/ux/screens/UX-epic-20261116-02.md | 364a441335de47a40403a923c4609a323a46401a |
| epics/epic-20261116/analytics-spec.md | d37c4bc841ccf5253209f4080a0d2a7c946740df |

## 1. UXDR-0031 결정과 화면 명세 (사본)

UXDR-0031 결정: 세부형 문장은 결과 화면의 성격 설명·재물 구획에서 지금 대유형 판정이 고르던 자리에 글만 바꿔 넣고, 세부형 이름·코드·안내를 화면에 두지 않으며, 시험이 찾을 손잡이로 모양 없는 묶음 요소 둘만 더한다.

- 화면 꼴·순서·구획 이름·버튼 문구는 그대로다. 결제 화면은 바꾸지 않는다.
- 새 Key 는 묶음 요소 둘(`ux.epic_20261116.01.subtype_personality`·`subtype_wealth`)이다. 안의 문장 요소는 기존 Key(`ux.result_expectation_gap.02.section_sentence`)를 그대로 단다(요소 하나에 Key 하나). 묶음은 테두리·바탕·여백을 더하지 않는다. 판정 문장 묶음이 먼저 있으면 그 안에서 세부형 문장만 한 겹 더 감싼다.
- 반응 항목은 모양·문구가 지금 그대로이고 세부형 문장 항목과 대유형 항목을 화면에서 가르지 않는다. 가름은 항목 키와 `trait_feedback` 의 `variant` 가 맡는다.

keys.md 레지스트리(사본):

| UXKEY | 화면 UX ID | 설명 |
|---|---|---|
| uxkey:ux.epic_20261116.01.subtype_personality | UX-epic-20261116-01 | 성격 설명 구획 본문 안에서 그 결과 세부형의 문장 묶음에서 고른 성격 문장(지금 대유형 판정이 고르던 자리)을 감싸는 묶음. 모양이 없다. 결과를 만든 브라우저는 반응 항목으로 옮긴 앞 3~4개를 뺀 나머지 세부형 문장, 다른 브라우저는 세부형 문장 전부를 담는다. 담을 문장이 0개면 없다 |
| uxkey:ux.epic_20261116.01.subtype_wealth | UX-epic-20261116-01 | 재물 구획 본문 안에서 그 결과 세부형의 문장 묶음에서 고른 재물운 문장(지금 대유형 판정이 고르던 자리)을 감싸는 묶음. 모양이 없다 |

UX-epic-20261116-01(개인 결과 화면) 요지:

- 묶음은 세부형 문장을 지금 자리에서 감쌀 뿐이고 문장을 옮기지 않는다. 세부형 문장과 그 밖의 문장이 한 구획 안에서 섞여 놓여 한 묶음으로 감쌀 수 없으면 세부형 문장이 이어진 덩어리마다 같은 Key 의 묶음을 하나씩 둔다.
- 구획 본문이 처음 렌더에 담기고 접힌 동안 `hidden` 인 지금 규칙을 묶음도 따른다.
- default(결과를 만든 브라우저): `subtype_personality` 는 반응 항목으로 옮긴 앞 3~4개를 뺀 나머지 가운데 세부형 문장을 담는다. 0개면 묶음도 없다. 반응 항목 꼴·선택지·저장·오류 표시는 그대로다.
- shared(다른 브라우저): 반응 항목 묶음이 없고 `subtype_personality` 는 세부형 성격 문장 전부를 담는다.
- 보이지 않는 이벤트: 페이지가 열리면 `result_view` 한 번. 반응 항목에서 맞다·아니다 저장 응답을 받으면 `trait_feedback`(`axis`, `value`) 한 번이고 그 항목이 세부형 문장이면 `variant` 에 세부형 코드를 더한다. 저장이 실패하거나 같은 쪽을 다시 눌러 지우면 보내지 않는다.

UX-epic-20261116-02(luck-deep 결제 화면): 이 증분은 이 화면을 바꾸지 않는다. `checkout_view`·`purchase_button_click` 은 지금 정의 그대로이고 `variant` 를 붙이지 않는다.

analytics-spec EVT-epic-20261116-01(`trait_feedback`): 매개변수 `axis`(세부형 문장 항목은 `type`), `value`(`yes`·`no`), `variant`(그 결과의 세부형 코드, `SUBTYPE_CODES` 가운데 하나. 항목 출처가 세부형 문장일 때만). EVT-02 `result_view`(`type_key`·`type_changed`), EVT-03 `checkout_view`(`product`), EVT-04 `purchase_button_click`(`product`)는 앞 에픽 정의 그대로다.

## 2. TC 원문 (테스트 계획 2절 사본)

공통 규칙(R0·픽스처 결과 F·L·N·문맥 C·S·GA4 대역)은 `context/TASK-0d.md` 2절이다.

### TC-epic-20261116-001 604명 표본의 결과마다 세부형 코드가 정확히 하나이고 대유형마다 2~4 개이며 세부형마다 한 명 이상이다
verifies: AC-epic-20261116-001; oracle: integration

- 전제: `sample = syntheticSample604()`. 머리 단언: 길이가 604 이고 id 가 서로 다르다. `SUBTYPE_CODES` 가 중복 없고 길이가 `TYPE_KEYS.length × SUBTYPES_PER_TYPE` 이며 `SUBTYPES_PER_TYPE` 가 2 이상 4 이하다.
- 동작: 표본마다 `buildResultReading(input, 'ko', R0)` 를 불러 `reading.subtype` 과 `reading` 의 유형 키를 읽는다. `subtypeCoverage(sample)` 를 부른다.
- 관측 결과: 모든 결과에 `reading.subtype` 이 있고 `code` 가 문자열 하나이며 `typeCodeOf(typeKey) + '-' + n` 과 같고 `n` 이 1 이상 `SUBTYPES_PER_TYPE` 이하이며 `reading.subtype.typeKey` 가 그 결과의 유형 키와 같다. 유형 키마다 표본에 나온 서로 다른 `code` 수가 2 이상 4 이하다. `SUBTYPE_CODES` 의 코드마다 그 코드를 받은 결과가 1명 이상이고 `subtypeCoverage(sample).missing` 이 빈 목록이며 `byType` 의 코드별 인원이 위에서 센 값과 같다. 실패 메시지에 빠진 코드와 유형별 인원을 싣는다.

### TC-epic-20261116-002 바꾸기 전에 만든 결과를 포함해 ko·en 결과 화면의 성격·재물 구획 문장이 세부형 문장이고 공용에만 있는 문장이 0개다
verifies: AC-epic-20261116-002; oracle: integration

- 전제: 픽스처 결과 F(L 32 + N 32). 머리 단언: Key 상수와 `subtypeUxKey` 가 같은 문자열이다. 대유형마다 공용에만 있는 성격 문장과 재물 문장이 로캘마다 각각 하나 이상이다(없으면 이 TC 가 옛 문장을 잡을 수 없어 실패).
- 동작: F 의 결과마다 로캘(`ko`·`en`)마다 `observeSubtypeScreen({ resultId, locale, creator: false })`(S)와 `creator: true`(C)를 부른다. 그 결과 입력의 `subtypeFixtureInputs` 항목에서 유형 키 `t`·번호 `n`·코드 `c` 를 읽고 `ownP = subtypeSentences(t, n, 'personality', locale)`, `ownW = subtypeSentences(t, n, 'wealth', locale)`, `oldP`·`oldW` 를 공용에만 있는 성격·재물 문장으로 만든다.
- 관측 결과(S·C, 두 로캘 모두):
  - `subtypeCode` 가 `c` 다.
  - `personalityTexts` 와 C 의 `reactionItems` 글을 합친 것에 `oldP` 의 글이 0개이고 `wealthTexts` 에 `oldW` 의 글이 0개다(접힌 구획 본문까지 읽는다).
  - `subtypePersonality` 의 글이 모두 `ownP` 에 있고 `subtypeWealth` 의 글이 모두 `ownW` 에 있다. `subtypeWealth` 가 1개 이상이다.
  - S 의 `subtypePersonality` 가 1개 이상이다. C 는 `reactionItems` 가운데 `variant` 가 `c` 인 항목의 글이 모두 `ownP` 에 있고, 그 글과 C 의 `subtypePersonality` 를 합친 집합이 S 의 `subtypePersonality` 집합과 같다(반응 항목으로 옮긴 세부형 문장 말고는 같은 문장이 본문에 남는다).
  - L 결과와 N 결과 모두에서 위가 성립한다. 실패 메시지에 결과 아이디·로캘·문맥·남은 옛 문장을 싣는다.

### TC-epic-20261116-003 어떤 두 세부형도 성격·재물 문장을 정규화 뒤 나눠 갖지 않는다
verifies: AC-epic-20261116-003; oracle: integration

- 전제: 머리 단언: (가) `normalizeSentenceForOverlap(' 돈이, 모여요. ', 'ko') === normalizeSentenceForOverlap('돈이 모여요', 'ko')`, `normalizeSentenceForOverlap(' Money comes. ', 'en') === normalizeSentenceForOverlap('money comes', 'en')`, `normalizeSentenceForOverlap('돈이 모여요', 'ko') !== normalizeSentenceForOverlap('돈이 흩어져요', 'ko')` 다. (나) 로캘·유형 키·번호(1~`SUBTYPES_PER_TYPE`)·절(`personality`·`wealth`)마다 `subtypeSentences` 목록이 비어 있지 않고 빈 문자열이 없다.
- 동작: 로캘마다 절마다 모든 세부형의 문장을 `normalizeSentenceForOverlap` 으로 정규화해 정규화 값 → 세부형 집합 표를 만든다. `subtypeSentenceOverlaps()` 를 부른다.
- 관측 결과: 표에서 세부형이 둘 이상인 정규화 값이 0개다(같은 대유형 안의 두 세부형 쌍과 다른 대유형 사이 쌍 모두). `subtypeSentenceOverlaps()` 가 빈 목록이다. 같은 세부형 안의 성격·재물 사이는 보지 않는다(ADR-0039 2.3). 실패 메시지에 로캘·절·겹친 글·두 세부형 코드를 싣는다.

### TC-epic-20261116-004 유형 페이지·유형 이름·궁합 본문·공유 그림·성격·재물 밖 절이 바꾸기 전 커밋과 같다
verifies: AC-epic-20261116-004; oracle: golden; baseline: green

- 전제: 기준 `before = readSubtypeRegressionBase()`(시험 작성 task 가 epic root 가 갈라진 main 커밋 worktree 에서 `dump-subtype-regression` 으로 뽑아 커밋, `SUBTYPE_REGRESSION_BASE_PATH`). 머리 단언: (가) `before.personal` 이 `subtypeFixtureInputs()` 의 id 전부를 `ko`·`en` 로 담고 칸마다 `typeName` 이 비어 있지 않으며 `otherSections` 에 구획이 하나 이상이고 `shareImageSha256` 이 64자 소문자 16진수다. (나) `before.compat` 이 `SUBTYPE_REGRESSION_PAIRS` 의 id 전부를 `ko`·`en` 로 담고, 짝 가운데 두 입력의 대유형이 다른 짝과 대유형이 같고 세부형이 다른 짝이 각각 하나 이상이다(`subtypeFixtureInputs` 의 `subtypeCode` 로 가른다). (다) `before.typePages` 가 `TYPE_KEYS` 32 키 전부를 `ko` 로 담는다. (라) `diffOutsideSubtype` 가 거짓 통과하지 않는다: `before` 사본에서 개인 한 칸의 `otherSections` 글 하나, `typeName` 하나, `shareImageSha256` 하나, 궁합 `bodyText` 하나, 유형 페이지 본문 하나를 각각 하나씩만 바꾼 사본 다섯과 `before` 를 견주면 각각 빈 목록이 아니다. (마) `before.baseCommit` 이 비어 있지 않다.
- 동작: `after = currentSubtypeRegression()` 을 부른다(`before.referenceTime` 으로 같은 값을 만든다). `diffOutsideSubtype(before, after)` 를 부른다.
- 관측 결과: 차이 목록이 빈 목록이다. 곧 32 유형 페이지 본문(ko·en), 결과의 유형 이름, 개인·궁합 공유 그림 응답 바이트, 궁합 결과 화면 본문, 개인 결과의 성격·재물 밖 구획 문장과 성격·재물 구획 안 대유형 판정 밖 문장(출처와 글)이 기준과 같다. 실패 메시지에 다른 자리의 경로를 싣는다.

### TC-epic-20261116-005 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이고 32 유형 시험이 통과하며 소축 ID·유형 키 집합이 바꾸기 전과 같다
verifies: AC-epic-20261116-005; oracle: integration

- 전제: `sample = syntheticSample604()`(길이 604, id 서로 다름), `sampleNoGender` 는 같은 표본에서 성별을 지운 것이다(e2-e3-54-23 TC-e2-e3-54-23-033 과 같은 셈). 기준 `before = readSubtypeRegressionBase()` 의 `subAxisIds`·`typeKeys`. 머리 단언: `BOUNDARY_REFERENCE_TIMES` 에 서로 다른 시각이 셋 이상이다. 표본 앞 20명마다 `subtypeSnapshot(input, 'ko', R0)` 의 `subtypeCode` 가 `subtypeCodeOf(subtypeOf(computeAxes(input)))` 와 같다(셈 경로가 결과 읽기의 세부형을 실제로 읽는다).
- 동작: `countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 `countSubtypeChanges(sampleNoGender, BOUNDARY_REFERENCE_TIMES)`, 같은 둘로 `countTypeChanges` 를 부른다. `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)` 를 부른다. 표본 앞 20명마다 `computeAxes(input)` 와 `subtypeSnapshot(input, 'ko', R0)` 를 두 번씩 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다.
- 관측 결과: 네 호출의 `changed` 가 모두 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 각각 `TYPE_KEYS` 와 같은 크기 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes`·두 `subtypeSnapshot` 결과가 깊은 비교로 같다. `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)가 중복 없이 `before.subAxisIds`·`before.typeKeys` 와 같은 집합이다(더한 것·빠진 것 0). 실패 메시지에 바뀐 id·빠진 유형 키·더하거나 빠진 ID 를 싣는다.

### TC-epic-20261116-006 반응 항목이 3~4개이고 세부형 항목은 세부형 코드 키로 저장된다
verifies: AC-epic-20261116-006; oracle: integration

- 전제: `sample = syntheticSample604()`. 픽스처 결과 F. 머리 단언: `ITEM_KEY_PATTERN` 이 `itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: SUBTYPE_CODES[0], slot: 0 })` 에 맞는다.
- 동작: 표본마다 `reading = buildResultReading(input, 'ko', R0)` 와 `before = buildResultReading(input, 'ko', R0, { subtypeSentences: false })` 를 부르고 각각 `pickReactionItems` 를 적용해 항목과 `itemKeyOf` 키를 낸다. F 의 결과마다 `reactionItemKeysOf` 로 `ko`·`en` 지금 항목 키를 읽는다. F 의 결과마다 세부형 항목 키 하나(`${SUBTYPE_SYSTEM}:` 로 시작하는 첫 키)에 결과를 만든 브라우저 쿠키로 맞다(`yes`) 저장 요청을 `handleReactionRequest` 로 보낸다.
- 관측 결과:
  - 표본마다 `reading` 항목 수가 3 이상 4 이하이고 `before` 항목 수와 같다. 출처 `system` 이 `SUBTYPE_SYSTEM` 인 항목이 1개 이상이다.
  - 세부형 항목마다 키가 `ITEM_KEY_PATTERN` 에 맞고 `<SUBTYPE_SYSTEM>:<reading.subtype.code>:<slot>` 꼴이며, 같은 자리의 `before` 항목 키와 다르고 그 `before` 키에 `isTypeSentenceItemKey(key, 'personality')` 가 참이다(대유형 판정 자리였던 항목이다. ADR-0039 6절, 판정 열쇠 목록 `TYPE_SENTENCE_JUDGMENTS.personality`).
  - F 의 결과마다 `ko`·`en` 지금 항목 키 목록이 같다.
  - 저장 요청 응답이 저장 성공(`saved`)이고 `unknown_item` 이 아니다. 같은 결과 다른 브라우저 결과 읽기의 지금 항목 키에도 그 키가 있다.
  - 실패 메시지에 세부형 항목이 없는 표본 id 수와 앞 다섯 id 를 싣는다.

### TC-epic-20261116-007 세부형 문장 반응을 저장하면 trait_feedback 이 variant 와 함께 1건 나가고 다른 항목에는 variant 가 없으며 출생 입력 값이 없다
verifies: AC-epic-20261116-007; oracle: widget; observes: EVT-epic-20261116-01

- 전제: GA4 대역(동의 허용). 픽스처 결과 F. L 의 첫 결과 r 에서 `observeSubtypeScreen({ resultId: r, locale: 'ko', creator: true })` 의 `reactionItems` 가운데 `variant` 가 null 이 아닌 첫 항목 i 를 고른다(없으면 실패). F 의 결과를 차례로 보아 `variant` 가 null 인 반응 항목이 있는 첫 결과 q 와 그 항목 j 를 고른다(없으면 실패). r·q 의 출생 입력은 F 를 넣을 때 쓴 입력에서 읽는다.
- 동작: (가) 결과를 만든 브라우저 문맥에서 `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더하고, `ux.result_expectation_gap.03.reaction_text` 글이 i 의 글인 항목의 `reaction_yes` 를 누른 뒤 그 항목의 `reaction_saved` 가 보일 때까지 기다린다. (나) 대역을 다시 놓고 q 의 `ko` 결과 화면에서 j 에 같은 일을 한다.
- 관측 결과: (가) `trait_feedback` 이 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `axis`·`value`·`variant` 이며 `value` 가 `yes`, `variant` 가 r 의 세부형 코드(`observeSubtypeScreen` 의 `subtypeCode`, `SUBTYPE_CODES` 안), `axis` 가 i 의 `axis` 이자 `type` 이다. (나) `trait_feedback` 이 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `axis`·`value` 이며 `variant` 키가 없고 `value` 가 `yes`, `axis` 가 j 의 `axis` 다. 두 경우 모두 모든 이벤트의 매개변수 값 가운데 그 결과의 출생 입력 값과 같은 것이 0개다.

### TC-epic-20261116-008 결과 화면·luck-deep 결제 화면·구매 버튼 이벤트가 지금 정의대로 각 1건 나간다
verifies: AC-epic-20261116-008; oracle: widget; observes: EVT-epic-20261116-02, EVT-epic-20261116-03, EVT-epic-20261116-04; baseline: green

- 전제: GA4 대역(동의 허용). 픽스처 결과 F 의 L 첫 결과 r. 결과를 만든 브라우저 문맥.
- 동작: `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더한다. `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. 그 주소의 결제 화면을 ADR-0012 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId: r, locale: 'ko', renderCountry: 'KR', store: new MemoryPurchaseStore(), opener, startCalls })` 로 렌더한다(`opener` 는 호출만 기록하고 결제창을 열지 않는 대역, epic-20261102 테스트 계획 1절 「결제 흐름」 과 같다). 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다.
- 관측 결과: `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다. 이벤트가 `result_view` 1건, `checkout_view` 1건, `purchase_button_click` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `variant` 가 없다. `checkout_view`·`purchase_button_click` 은 사용자 정의 매개변수가 `product` 하나이고 값이 `luck-deep` 이다(analytics-spec EVT-epic-20261116-02~04, epic-20261102·e2-e3-54-23 정의 그대로). `opener` 대역이 1번 불렸다. 결제 완료는 보지 않는다.

## 3. 회귀 보존 (테스트 계획 5절 가운데 이 task 몫, 사본)

- result-expectation-gap 반응 항목 시험: 반응 항목은 성격 특징 문장 앞 3~4개 그대로다. 개수·고르기 순서 단언은 바꾸지 않는다. 대유형 판정 자리 문장이 세부형 문장으로 바뀌어 고른 글이 달라진 단언만 문장 task 가 기준 차이로 다시 뽑는다.
- ADR-0019 문장 고르기 골든(`selection-base.json`)과 문체 시험: 다시 뽑으면 차이가 성격·재물 구획의 대유형 판정 자리 밖에 없어야 한다. 한국어 세부형 문장도 문체·해요체 위반 0 이다.
- 결과 화면 HTML 시험(유료 안내 자리 골든 등)은 묶음 `div`(`contents`) 밖이 그대로라 기대값을 고치지 않고 green 이어야 한다. 판정 문장 묶음 시험은 세부형 묶음이 그 안쪽에 들 뿐이라 묶음 단언을 바꾸지 않는다.
- epic-20261115-i2 인수 시험: 그 증분의 `FIXED_SYSTEMS` 가 `TYPE_SENTENCE_JUDGMENTS` 와 겹치지 않으면 기대값을 고치지 않고 green 이어야 한다. 겹치고 그 증분 시험이 개인 결과 화면에서 고친 공용 문장 글 자체를 기대하면 그 단언을 고치지 않고 멈추며 상류 확인 요청 「epic-20261115-i2 와 같은 판정 자리」 를 연다.
- 유형 페이지(type-intro-pages-32)·궁합·그룹·올해·이번 주 운세·공유 그림 시험: 기대값을 고치지 않고 green 이어야 한다. 고쳐야 하면 TC-epic-20261116-004 와 같은 멈춤 신호다.
- e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035)와 결정성·32 유형 TC 는 단언을 바꾸지 않고 green 이어야 한다.

## 4. S4a 가 Source 에서 본 화면·이벤트 자리 (2026-11-18)

- 문장 바꾸기 자리: `apps/web/server/result-view/result-reading.ts` 의 `buildResultReading`(223행)이 `buildReadingBundle(...).reading` 을 낸다. `buildReadingBundle` 은 골든·문장 목록(`selection-snapshot.ts`·`korean-sentences.ts`·`investment-advice.ts`·`judgment-regression.ts`)이 바로 부르므로 바꾸기는 `buildResultReading` 안에 둔다.
- 구획 모델: `apps/web/server/result-view/assemble.ts` 의 `assembleResultBody` 가 성격 설명 구획(`personality_features`. 문장은 `features.slice(items.length)` 뒤에 `others`)과 나머지 구획(`reading.sections`)에 `groupRuns` 를 넣는다. `subtypeRuns` 는 같은 자리에서 `subtypeRunsOf(문장, group, groupRuns 경계)` 로 넣는다. 재물 구획 id 는 `domain_b` 다.
- 렌더: `apps/web/components/result-layout/SectionSentences.tsx`(`groupRuns` 구간을 `div.contents` 로 감싼다), `ResultBody.tsx` 67행이 `<SectionSentences sentences groupRuns />` 를 부른다.
- 이벤트: `ResultBody.tsx` 101행이 반응 항목마다 `axis: traitAxisOfSource(item.source)` 를 `ReactionList` 에 넘긴다. `apps/web/components/reactions/ReactionList.tsx` 가 `ReactionItem` 에 `axis` 를 넘기고 `ReactionItem.tsx` 169행이 `trackEvent("trait_feedback", { axis, value })` 를 부른다. `apps/web/lib/analytics/events.ts` 의 선택 키 표는 `OPTIONAL_EVENT_PARAMS`(export 없음)다. ADR 6절 이름 `ANALYTICS_OPTIONAL_PARAMS` 로 export 한다.
- `trait_feedback` 허용 키를 통째로 견주는 엔지니어 시험은 `apps/web/lib/analytics/__tests__/` 아래에서 찾는다(`events-epic-20261104.test.ts` 등).
