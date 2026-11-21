<!-- template: task-context/v1.0 -->
# TASK-0d 설계 사본 (테스트 계획 TC 아홉)

S4b 워커는 Product 를 읽지 못한다. 이 파일은 Product 원문의 사본이다. 정본은 Product 이고 아래 해시와 다르면 낡은 것이다.

- 원본: `epics/epic-20261116-i2/test-plan.md` / git_blob `f66606a6d3f0827b27cb25890ffc883e6accd176`
- 원본: `decisions/adr/0045-reaction-slot-and-type-page-overlap.md` / git_blob `d17943f419d65fec8c0f3e1deceaf4671d8e1c09`
- 원본: `epics/epic-20261116-i2/prd.md` / git_blob `2272cae30bf1543624c04b42e7f449094dabe6b7`
- 원본: `epics/epic-20261116-i2/analytics-spec.md` / git_blob `3a1dcd79120c552629fd1e38de7cc1ac45229544`

이 사본은 TC 원문 전체(3절)를 싣는다. 구현 task(TASK-1·2·3)의 context 는 자기 TC 를 이 파일 3절에서 가리킨다.

## 1. 이 계획이 테스트 계획과 다르게 정한 것

- TC-008 의 변경 목록 파일 경로: 테스트 계획은 `apps/web/test-support/__fixtures__/epic-20261116-i2-changed-expectations.json` 이라 적었다. 이 저장소에서 `apps/web/test-support/` 는 엔지니어 소유라 QA 작성 task 가 쓰면 `foreign_owned` 다. 그래서 QA 소유 경로 `test/acceptance/epic-20261116-i2/support/changed-expectations.json` 에 둔다. 칸 꼴은 같다(`[{ "path", "acs", "reason" }]`). 이 경로는 `epic-20261116-i2` 디렉터리 아래라 기준 해시 칸에서 빠진다.
- 시험 수정 요청 task((바))를 따로 두지 않았다. lite 상한(게이트 밖 task 다섯) 때문이다. TASK-0a 가 `selectReactionItemsFor`(지금 규칙 그대로인 스텁)와 `typePageFixTargets`(실제)를 먼저 두고, TASK-0d 가 그것으로 기존 인수 시험을 미리 고친다(이 파일 4절). 고친 시험은 스텁일 때와 실제 규칙일 때 모두 통과해야 한다.
- 기준 파일(`subtype-regression-base.json`)은 TASK-0a 가 뽑는다. 덤프 스크립트와 기준 파일 경로(`apps/web/`)가 엔지니어 소유다. TASK-0d 는 읽기만 한다.

## 2. 공통 규칙 (테스트 계획 1절 원문)

결과는 세 갈래다(ADR-0039 2.8 `subtypeResultKindOf`).

| 갈래 | 뜻 | 반응 항목(이 증분) |
|---|---|---|
| `subtype-trait` | 나눌 수 있는 대유형이고 성격 특징에 세부형 문장이 있다 | 앞 증분 규칙 그대로(`selectReactionItems`) |
| `axis-only` | 나눌 수 있는 대유형이고 성격 특징이 모두 소축 문장이다 | 바꾸기 전 규칙(`pickReactionItems`)이 고른 항목에서 마지막 하나를 빼고 성격 설명(`others`)의 세부형 문장 하나를 넣는다 |
| `undivided` | 나눌 수 없는 대유형 | 항목 키·개수·순서가 바꾸기 전과 같다(글은 고친 유형 페이지 문장 위치만 다를 수 있다) |

| oracle | 이 계획에서의 뜻 |
|---|---|
| golden | B(이 증분 변경이 들어가기 직전 Source 기본 가지 커밋) 기준으로 TASK-0a 가 고정 Node 판에서 뽑아 커밋한 JSON(`subtype-regression-base.json`)과 지금 판의 값을 그대로 견준다. 공유 그림은 응답 바이트 sha256 이다. 픽셀 비교는 하지 않는다 |
| integration | Node 환경에서 엔진 함수·시험 도움 모듈·반응 API 처리 함수·집계 함수·결과 페이지와 유형 페이지 서버 렌더 HTML(`jsdom` 으로 읽어 `[data-ux-key="..."]` 로 찾음)을 본다 |
| widget | jsdom 에서 결과 화면·결제 화면을 `@testing-library/react` 로 렌더하고 누른 뒤 `[data-ux-key="..."]` 와 GA4 대역 호출 목록을 본다 |

공통 규칙:

- Key: 이 에픽 Key 는 `ux.epic_20261116_i2.02.personality_section`·`ux.epic_20261116_i2.02.wealth_section` 둘이고 TC-005 만 쓴다. 레지스트리 값(`uxkey:` 를 뗀 값)을 상수로 두고 파일 머리에서 `typePageUxKey('personality_section')`·`typePageUxKey('wealth_section')` 가 같은 문자열을 내는지 먼저 단언한다. 결과 화면에는 이 에픽 Key 가 없다. 기존 Key: 반응 항목 묶음 `ux.result_expectation_gap.03.reaction_list`, 항목 `…03.reaction_item`, 글 `…03.reaction_text`, 맞다 `…03.reaction_yes`, 아니다 `…03.reaction_no`, 저장됨 `…03.reaction_saved`, 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 화면 상품 이름 `ux.epic_20261104.04.product_name`, 결제 버튼 `ux.open_to_unlock.04.pay_button`. 세부형 문장 항목인지는 화면 Key 가 아니라 엔진이 낸 반응 항목 목록(항목 키의 판정 자리가 세부형 코드)으로 가르고 화면에서는 `reaction_text` 글이 그 항목의 글과 같은 항목으로 찾는다.
- 나눌 수 있는 대유형: 표본을 쓰는 TC(TC-001)는 `syntheticSample604()` 에서 `computeAxes(input).typeKey` 로 유형별 인원을 직접 세어 2명 이상이면 「나눌 수 있는 대유형」, 1명이면 「나눌 수 없는 대유형」 으로 가른다. 픽스처만 쓰는 TC 는 `isDividedType` 으로 가른다. 유형·인원 수를 기대값으로 박지 않는다.
- 갈래: 표본을 쓰는 TC 는 결과 읽기의 `personality.features` 를 시험이 직접 훑어 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이 있으면 `subtype-trait`, 없고 나눌 수 있는 대유형이면 `axis-only`, 나눌 수 없는 대유형이면 `undivided` 로 가른다. 지금 표본에서는 290·311·3명이지만 그 수를 기대값으로 박지 않고 각 갈래가 1명 이상인지만 본다(`undivided` 만 없을 수 있다).
- 세부형 목록: 「세부형 목록」 은 `SUBTYPE_CODES`(나눌 수 없는 대유형의 `<유형 코드>-1` 까지), 「세부형 문장 묶음이 있는 코드」 는 `SUBTYPE_SENTENCE_CODES` 다. 「세부형 문장」 은 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이고 「세부형 항목」 은 항목 키가 `${SUBTYPE_SYSTEM}:` 로 시작하는 반응 항목이다. 코드·문장 값을 손으로 적지 않고 상수·함수에서 읽는다.
- 지원 언어 판: `ko`·`en`. `en` 화면이 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다.
- 기준 시각: `R0 = new Date('2026-11-17T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 테스트는 `TZ` 를 정하지 않는다.
- 결과 화면 문맥: `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })` 로 렌더한다. 「결과를 만든 브라우저(C)」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 한 문맥, 「다른 브라우저(S)」 는 null 을 내게 한 문맥이다. 저장소는 기존 대역 `sqliteD1()` 이다. `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다.
- 픽스처 결과 F: `fixtures = await subtypeKindFixtures()`(ADR-0039 2.8)의 입력마다 기존 결과 저장 메서드(`createResult`)로 `sqliteD1()` 에 넣는다. 결과 아이디는 `fx-<inputId>` 다. 옛 결과 덤프는 쓰지 않는다.
  - F 머리 단언(F 를 쓰는 TC 의 파일 머리): `fixtures` 의 id 가 서로 다르고 길이가 `SUBTYPE_CODES` 길이 이상이다. 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 id·입력·`subtypeCode` 가 순서까지 같다. 입력마다 `plain = buildResultReading(input, 'ko', R0, { subtypeSentences: false })` 로 시험이 직접 낸 갈래가 픽스처 `kind` 와 같다. `fixtures` 에 `subtype-trait` 갈래가 1개 이상, `axis-only` 갈래가 2개 이상이다.
  - `baseline: green` TC(TC-006·007·008·009)에는 F 머리 단언을 두지 않는다. TC-009 는 `fixtures` 의 첫 입력 하나만 쓴다.
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 「사용자 정의 매개변수」 다.
- 반응 요청: `POST /api/result-reactions` 를 ADR-0017 `handleReactionRequest` 로 넘긴다(저장소 `sqliteD1()`, 쿠키 `creatorCookieHeader([id])`). widget TC 는 전역 `fetch` 를 그 대역으로 바꾼다.
- 개인 정보 대조: 「출생 입력 값」 은 그 결과의 생년월일(`YYYY-MM-DD`·`YYYYMMDD` 꼴)·성별 값·출생 시각(`HH:mm`)·출생지와 결과 아이디다.
- 실패 메시지: 목록이 비어 TC 를 세울 수 없을 때는 건너뛰지 않고 실패하며 메시지에 그 사실과 입력 id 를 싣는다. 하나만 예외다: 표본에 나눌 수 없는 대유형이 하나도 없으면 `undivided` 갈래는 지나간다. 후보 고르기 규칙은 ADR-0045 2.1(`others` 의 세부형 문장 가운데 `source.slot` 이 가장 작은 것)이고 TASK-0a 가 `impl/TASK-0a.md` 에 「둘째로 작은 slot 으로 넘기는 규칙」 을 적었으면 그것을 따른다. 시험은 규칙을 `selectReactionItemsFor` 로 다시 만들지 않고 `others` 를 직접 훑어 낸다.

## 3. TC 원문 (테스트 계획 2절)

### TC-epic-20261116-i2-001 604명 표본에서 나눌 수 있는 대유형 결과마다 반응 항목이 3~4개이고 세부형 문장 항목이 1개 이상이며 axis-only 는 마지막 자리만 성격 설명의 세부형 문장이고 나머지는 바꾸기 전과 같다
verifies: AC-epic-20261116-i2-001; oracle: integration

- 전제: `sample = syntheticSample604()` 와 유형별 인원 셈. 기준 `before = readSubtypeRegressionBase()`(픽스처마다 `reactionItems` 의 항목 키·글·순서·`variant` 를 담는다). 머리 단언: 표본 길이 604·id 서로 다름. `itemKeyOf({ system: SUBTYPE_SYSTEM, verdict: SUBTYPE_SENTENCE_CODES[0], slot: 0 })` 가 `ITEM_KEY_PATTERN` 에 맞는다. `before.personal` 이 `subtypeKindFixtures()` 의 id 전부를 `ko`·`en` 로 담는다. 거짓 통과 방지: 표본의 `axis-only` 결과 하나의 `others` 에서 세부형 문장을 모두 뺀 사본을 `selectReactionItemsFor` 에 넣으면 결과가 `pickReactionItems(features)` 와 같다.
- 동작: 표본마다 `reading = buildResultReading(input, 'ko', R0)` 를 만들고 `features`, `others`, `base = pickReactionItems(features)`, `sel = selectReactionItemsFor(reading.personality)` 를 낸다. 시험이 `features` 를 직접 훑어 갈래를 가르고 `others` 에서 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장 가운데 `source.slot` 이 가장 작은 `c` 를 직접 찾는다. `subtypeKindCounts(sample)` 를 부른다. F 의 결과마다 `ko`·`en` 로 같은 일을 하고 `after = currentSubtypeRegression()` 의 `personal[inputId][locale].reactionItems` 를 읽는다.
- 관측 결과:
  - 나눌 수 있는 대유형의 모든 결과에서 `sel` 의 항목 수가 3 이상 4 이하이고 `base` 의 항목 수와 같으며 `sel` 에 세부형 항목이 1개 이상이다. `axis-only` 결과가 표본에 1명 이상이다. 실패 메시지에 후보 `c` 가 없거나 `base` 가 빈 결과 수와 앞 다섯 id 를 싣는다.
  - `axis-only` 결과마다 `sel` 이 `[...base.slice(0, -1), 항목(c)]` 과 키·글·순서까지 같다. 새 항목의 키가 `itemKeyOf(c.source)`, 글이 `c.text` 이며 `base` 의 마지막 항목 키가 `sel` 에 없다. 새 항목의 키가 `ITEM_KEY_PATTERN` 에 맞고 판정 자리가 `reading.subtype.code` 이며 `base` 의 어느 키와도 다르다. 세부형 항목이 정확히 1개이고 `variantOfSource(c.source)` 가 `reading.subtype.code` 다.
  - `subtype-trait` 결과마다 `sel` 이 `selectReactionItems(features)` 와 키·글·순서까지 같다. `undivided` 결과마다 `sel` 이 `base` 와 키·개수·순서가 같고 세부형 항목이 0개이며 글은 TC-005 가 정한 고친 위치(`TYPE_PAGE_FIXES`) 밖에서 같다.
  - 표본의 세 갈래 수가 `subtypeKindCounts(sample)` 와 시험이 직접 센 수가 같다.
  - F 의 `axis-only`·`undivided` 결과(ko·en)의 `after` 반응 항목은 `before` 와 비교해 `axis-only` 는 마지막 자리만 다르고 앞 항목·시기 항목은 같다. `undivided` 는 키·개수·순서가 같다. `subtype-trait` 는 `before` 와 키·글·순서가 같다.
  - F 의 `axis-only` 결과에서 `ko`·`en` 의 새 항목 키가 같다.
  - 실패 메시지에 어긋난 표본 id·갈래·`sel` 과 기대 키 목록을 싣는다.

### TC-epic-20261116-i2-002 axis-only 결과의 새 세부형 문장 항목에 맞다·아니다를 보내면 한국어·영어 모두 unknown_item 없이 저장되고 다른 브라우저에는 반응 항목이 보이지 않는다
verifies: AC-epic-20261116-i2-002; oracle: integration

- 전제: 픽스처 결과 F 와 F 머리 단언. `observeSubtypeScreen({ resultId, locale, creator })`(ADR-0039 6절 시험 도움)가 화면의 `reactionItems`(키·글·`variant`)와 `subtypeCode` 를 낸다. 머리 단언: `fixtures` 에서 `axis-only` 갈래의 첫째·둘째 결과 `a1`·`a2` 가 서로 다른 결과다(둘 미만이면 실패). 두 결과에서 `selectReactionItemsFor` 가 세부형 항목 1개를 낸다(TC-001 과 같은 규칙으로 시험이 직접 고른 `c` 와 키가 같다).
- 동작: 로캘(`ko`·`en`)마다: (가) `a1` 의 새 세부형 항목 키 `k1` 에 결과를 만든 브라우저 쿠키로 `value: 'yes'` 저장 요청을 `handleReactionRequest` 로 보낸다. (나) `a2` 의 새 항목 키 `k2` 에 `value: 'no'`. 항목 키는 그 로캘 화면(C)의 `reactionItems` 에서 `variant` 가 null 이 아닌 항목의 키로 얻고 `selectReactionItemsFor(buildResultReading(input, locale, R0).personality)` 가 낸 키와 같은지도 본다. (다) 두 결과를 `observeSubtypeScreen({ …, creator: false })`(S)로 열어 반응 항목을 읽는다. (라) 같은 결과를 C 로 다시 열어 `k1`·`k2` 의 저장된 값이 화면에 반영되는지 본다. 저장된 행은 `ReactionStore.listReactionRows()` 로 읽는다.
- 관측 결과:
  - (가)(나) 응답이 저장 성공(`saved`)이고 `unknown_item` 이 아니다. 두 로캘 모두.
  - 저장된 행의 결과 아이디가 보낸 결과, 항목 키가 `k1`·`k2` 와 정확히 같고 값이 `yes`·`no` 다. 행이 결과마다 각 1개이고 같은 결과에 다른 행이 없다. `ko` 와 `en` 의 키가 같다.
  - (다) S 의 `reactionItems` 가 빈 목록이다. 시기 특징 덩어리는 지금처럼 있다.
  - (라) C 화면에서 `k1`·`k2` 항목의 반응 상태가 각각 저장된 `yes`·`no` 로 보인다(`ux.result_expectation_gap.03.reaction_saved` 가 그 항목에 있다).
  - 자리를 내준 바꾸기 전 마지막 항목 키(`base` 의 마지막 키)로 저장 요청을 보내면 `unknown_item` 이다(화면과 API 가 같은 항목 목록을 쓰는지 보는 거짓 통과 방지).
  - 실패 메시지에 결과 아이디·로캘·보낸 키·응답을 싣는다.

### TC-epic-20261116-i2-003 axis-only 결과를 열면 reaction_view 가 variant 와 함께 1건 나가고 새 세부형 항목 저장은 variant 가 붙은 trait_feedback 1건이며 동의하지 않으면 두 이벤트 모두 0건이다
verifies: AC-epic-20261116-i2-003; oracle: widget; observes: EVT-epic-20261116-i2-01, EVT-epic-20261116-i2-02

- 전제: GA4 대역(동의 허용). 픽스처 결과 F 와 F 머리 단언. 결과마다 `observeSubtypeScreen({ resultId, locale: 'ko', creator: true })` 의 `reactionItems` 를 읽는다. 고르는 결과:
  - `a`: `axis-only` 갈래의 첫 결과. 그 결과의 새 세부형 항목 `i`(`variant` 가 null 이 아닌 항목)와 세부형이 아닌 항목 `j`(`variant` 가 null 인 첫 항목, 없으면 실패)를 고른다.
  - `r`: `subtype-trait` 갈래의 첫 결과와 그 첫 세부형 항목.
  - `u`: 나눌 수 없는 대유형 픽스처가 있으면 그 첫 결과(없으면 (라)만 지나간다).
  - 결과마다 출생 입력은 F 를 넣을 때 쓴 입력에서 읽는다.
- 동작: (가) C 문맥에서 `resultPageElement` 로 `a` 의 `ko` 결과 화면을 렌더한다. 렌더 직후 `reaction_view` 호출을 센다. `reaction_text` 글이 `i` 의 글인 항목의 `reaction_yes` 를 누르고 그 항목의 `reaction_saved` 가 보일 때까지 기다린 뒤 호출을 센다. (나) 대역을 다시 놓고 `a` 의 같은 화면에서 `j` 의 `reaction_yes` 를 누르고 저장됨을 기다린다. (다) 대역을 다시 놓고 `r` 의 `ko` 화면을 렌더하고 첫 세부형 항목의 맞다를 누른다. (라) 대역을 다시 놓고 `u` 의 `ko` 화면을 렌더한다. (마) 대역을 다시 놓고 `a` 의 화면을 S 문맥에서 렌더한다. (바) `consent: 'denied'` 와 고르지 않은 상태(`consent: 'unset'`) 대역으로 `a` 의 C 화면을 렌더하고 `i` 의 맞다를 눌러 저장됨을 기다린다.
- 관측 결과:
  - (가) 렌더 직후 `reaction_view` 가 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `variant` 이며 값이 `a` 의 세부형 코드(`observeSubtypeScreen` 의 `subtypeCode`)이고 `SUBTYPE_CODES` 에 든다. 맞다를 누른 뒤 `trait_feedback` 이 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `axis`·`value`·`variant` 이며 `value` 가 `yes`, `variant` 가 같은 세부형 코드이고 `SUBTYPE_SENTENCE_CODES` 에 들며 `axis` 가 `i` 의 `axis` 다. `reaction_view` 는 그대로 1건이다.
  - (나) `trait_feedback` 이 정확히 1건이고 사용자 정의 매개변수 키가 정확히 `axis`·`value` 이며 `variant` 키가 없고 `value` 가 `yes`, `axis` 가 `j` 의 `axis` 다.
  - (다) `reaction_view` 1건에 `variant` 가 `r` 의 세부형 코드, `trait_feedback` 1건에 `variant` 가 같은 코드다.
  - (라) `reaction_view` 가 1건이고 `variant` 가 `u` 의 세부형 코드(`typeCodeOf(t) + '-1'`)이며 `SUBTYPE_CODES` 에 든다. `trait_feedback` 은 아직 0건이다. 그 화면의 반응 항목을 하나 누르면 `trait_feedback` 1건에 `variant` 키가 없다.
  - (마) S 문맥에서는 반응 항목이 없어 `reaction_view` 가 0건이다.
  - (바) `denied`·`unset` 에서 `reaction_view` 와 `trait_feedback` 이 모두 0건이다. 눌러서 저장돼도 이벤트는 나가지 않는다.
  - 모든 경우에 모든 이벤트의 매개변수 값 가운데 그 결과의 출생 입력 값과 같은 것이 0개이고 결과 아이디가 든 값이 0개다.
  - 실패 메시지에 이벤트별 호출 수·매개변수와 어느 결과·문맥인지 싣는다.

### TC-epic-20261116-i2-004 운영 반응 집계가 세부형 코드·항목 키별 맞다·아니다 건수와 비율을 손으로 센 값과 같게 내고 읽는 칸이 셋이며 아무것도 쓰지 않는다
verifies: AC-epic-20261116-i2-004; oracle: integration

- 전제: 반응 행 픽스처 `rows` 를 시험 안에 손으로 적는다(코드·항목 키는 `SUBTYPE_SENTENCE_CODES` 앞 둘 `c1`·`c2` 와 `itemKeyOf` 로 만든다). 기간 `[from, to)` 는 `Period`(ADR-0018)다. 행은 `{ resultId, itemKey, value, reactedAt }` 이다.
  - `c1` 의 항목 `s0`: yes 3, no 1. `c1` 의 항목 `s1`: yes 1, no 2. `c2` 의 항목 `s0`: yes 2, no 0.
  - 바꾸기 전 꼴 키 `itemKeyOf({ system: 'domain', verdict: 'A_<쪽>', slot })` 행: yes 2, no 1. 소축 출처 키 행: yes 1, no 1. 시기 항목 키 행: yes 1. 꼴이 `subtype32:<세부형 목록 밖 코드>:0` 인 행 yes 1(`unclassified`).
  - 경계: `reactedAt === from` 인 행은 센다. `reactedAt === to` 인 행과 `from` 이전 행은 세지 않는다. 이 경계 행 셋은 `c1·s0` 와 다른 `c2·s1` 에만 달아 건수로 드러난다.
  - 기대값은 손으로 센 숫자 표(변수 없이 리터럴)로 적는다: `subtypes` 의 코드·항목별 yes·no, 코드별 합, `yesRatePercent`(`Math.round(yes / (yes + no) * 10000) / 100` 을 시험이 다시 계산하지 말고 리터럴로 적는다. 예: yes 1·no 2 → 33.33), `unclassified` 의 합과 항목별 줄. 머리 단언: 기대 표에 서로 다른 항목 키가 5개 이상이고 `c1` 안 항목이 둘 이상이며 yes·no 가 모두 0 이 아닌 줄이 있다.
- 동작: `tallyReactionsBySubtype(rows, period)` 를 부른다. 행마다 읽은 속성 이름을 기록하는 `Proxy` 로 감싼 행을 넣어 읽은 칸을 모은다. 같은 행 배열의 깊은 사본을 앞뒤로 견주고 `ReactionStore` 대역(`listReactionRows` 외 모든 메서드가 호출되면 던진다)으로 `reaction-tally --from S --to E --by-subtype` 를 ADR-0018 스크립트 시험이 `reaction-tally` 를 부르는 방식 그대로 돌린다. `--by-subtype` 없이도 돌려 출력을 모은다.
- 관측 결과:
  - `subtypes` 가 기대 표와 코드·항목 키·yes·no·`yesRatePercent` 가 같고 코드 오름차순·항목 키 오름차순이다. 기간 안에 행이 없는 코드·항목 키는 줄이 없다. `unclassified` 가 손으로 센 합·항목별 줄과 같고 세부형 코드 판정 자리가 없는 키의 행이 모두 거기 든다. 행이 하나도 없는 기간으로 부르면 `subtypes` 가 빈 목록이고 `unclassified` 가 0·0·null·빈 목록이다.
  - 읽은 칸 집합이 `{ itemKey, value, reactedAt }` 안이다.
  - 호출 앞뒤 행 배열이 깊은 비교로 같고 대역 저장소의 쓰기 메서드 호출이 0건이다.
  - 스크립트 출력(문자열과 끝 JSON 한 줄)에서 `rows` 의 결과 아이디 문자열, 생년월일·성별 값·출생 시각 꼴과 같은 부분이 0개다. 첫 줄이 기간(`formatKst`)이다. 종료 코드가 0 이다.
  - `--by-subtype` 없이 돌린 출력이 `formatReactionTally` 의 기존 출력과 같다.
  - 실패 메시지에 어긋난 코드·항목 키와 기대·실제 건수를 싣는다.

### TC-epic-20261116-i2-005 유형 페이지 32장(ko·en)의 성격·재물운 문장에 겹침이 0이고 겹치지 않던 문장은 그대로이며 나눌 수 없는 대유형 결과가 그 문장을 따르고 세부형 문장과 같은 문장이 없다
verifies: AC-epic-20261116-i2-005; oracle: integration

- 전제: 기준 `before = readSubtypeRegressionBase()`(유형 페이지 성격·재물운 절 문장 목록 `typePageSentences[locale][typeKey]` 를 담는다). 머리 단언:
  - Key 상수와 `typePageUxKey` 가 같은 문자열이다. `before.typePageSentences` 가 로캘 둘·`TYPE_KEYS` 32 키 전부를 담고 칸마다 성격·재물 문장 목록이 비어 있지 않다.
  - `normalizeSentenceForOverlap(' 돈이, 모여요. ', 'ko') === normalizeSentenceForOverlap('돈이 모여요', 'ko')` 이고 영어도 같은 꼴이다.
  - 겹침 정리가 실제로 있었다: 시험이 `before.typePageSentences` 를 직접 훑어 로캘마다 정규화 문장이 같은 위치 묶음을 센 수가 1 이상이거나, 모든 로캘에서 0 이면 REQ-004 가 서지 않으므로 실패하고 메시지에 「겹침 0 — REQ-epic-20261116-i2-004 deprecated CR 대상」 을 싣는다.
  - 거짓 통과 방지: 겹침을 세는 시험 자체 함수(`overlapGroups(lists)`)에 `before` 의 한 유형 문장 하나를 다른 유형 문장 하나로 바꾼 사본을 넣으면 묶음이 1 늘어난다.
- 동작: 로캘마다 유형 32개의 `/type/<slug>` 페이지를 ADR-0032 유형 페이지 시험 진입점으로 서버 렌더하고 `personality_section`·`wealth_section` Key 요소를 읽는다(페이지마다 정확히 1개씩). `typePageSentences(typeKey, section, locale)` 와 `sharedTypeSentences(typeKey, section, locale)` 를 읽는다. 시험이 직접 (가) 로캘마다 두 절 문장 64위치를 정규화해 같은 값의 위치쌍을 센다. (나) `typePageOverlaps()` 를 부른다. (다) 위치마다 `before` 문장과 지금 문장을 견주고 `before` 에서 겹쳤는지(`overlapGroups(before)`)를 같이 본다. (라) F 의 `undivided` 결과(ko·en)의 성격(`features`·`others`)·재물 구획 문장 가운데 `isTypeSentenceSource` 가 참인 문장을 `typeSentenceIndexOf` 로 같은 순번 `typePageSentences` 문장과 견준다. (마) `typePageSentences` 가 `sharedTypeSentences` 와 다른 위치(고친 위치)의 문장과 나눌 수 없는 대유형의 `typePageSentences` 전부를 정규화해 모든 세부형 문장 묶음(`SUBTYPE_SENTENCES`)의 정규화 문장 집합과 견준다.
- 관측 결과:
  - 페이지마다 두 Key 요소가 1개씩이고 그 안 글을 정규화해 이은 값이 그 유형의 `typePageSentences` 의 해당 절 문장을 정규화해 이은 값과 같다. 요소가 절 제목을 포함하지 않는다.
  - (가) 로캘 둘 모두 같은 정규화 문장 위치쌍이 0이다. (나) `typePageOverlaps()` 가 빈 목록이다.
  - (다) `before` 에서 어떤 다른 위치와도 겹치지 않던 위치의 지금 문장은 `before` 와 글까지 같다. `before` 에서 겹쳤던 묶음마다 정확히 한 위치(TYPE_KEYS 순 → 절 순(성격, 재물운) → 목록 자리 순 첫 위치)가 그대로이고 나머지는 모두 달라졌다. 문장 목록의 길이가 두 함수에서 같다.
  - (라) 문장이 같다. 나눌 수 없는 대유형 결과의 `isTypeSentenceSource` 문장이 아닌 문장은 `before.personal[inputId][locale]` 의 같은 자리 글과 같다. 나눌 수 있는 대유형 결과는 이 TC 가 보지 않는다.
  - (마) 교집합이 0 이다.
  - 새로 쓴 문장은 해요체이고 한국어 문장이 `listKoreanResultSentences()` 의 문체 검사(`findStyleViolations`)와 해요체 검사에 위반 0 이다. 「반드시」·「틀림없이」·「확실히」 가 새 한국어 문장에 0개다.
  - 실패 메시지에 로캘·겹친 정규화 문장·두 위치(유형 키·절·자리)와 달라진 위치 경로를 싣는다.

### TC-epic-20261116-i2-006 나눌 수 있는 대유형 결과의 문장·유형 이름·유형 페이지 두 절 밖·궁합·공유 그림이 바꾸기 전과 같고 기준 시각을 바꿔도 유형 키·세부형 코드 변화가 0이며 소축 ID 19개·유형 키 32개가 그대로다
verifies: AC-epic-20261116-i2-006; oracle: golden; baseline: green

- 전제: 기준 `before = readSubtypeRegressionBase()`. `sample = syntheticSample604()`, `sampleNoGender` 는 같은 표본에서 성별을 지운 것이다. 머리 단언:
  - (가) `before.personal` 이 `subtypeKindFixtures()` 의 id 전부를 `ko`·`en` 로 담고 칸마다 `typeName` 이 비어 있지 않으며 `otherSections` 에 구획이 하나 이상, `subtypeSections` 에 성격·재물 문장이 비어 있지 않고 `shareImageSha256` 이 64자 소문자 16진수다.
  - (나) `before.compat` 이 `SUBTYPE_REGRESSION_PAIRS` 의 id 전부를 `ko`·`en` 로 담고 짝 가운데 대유형이 다른 짝과 대유형이 같고 세부형이 다른 짝이 각각 하나 이상이다.
  - (다) `before.typePages` 가 `TYPE_KEYS` 32 키 전부를 `ko` 로 담는다. `before.subAxisIds` 가 중복 없이 19개, `before.typeKeys` 가 중복 없이 32개다. `before.baseCommit` 이 비어 있지 않다.
  - (라) 거짓 통과 방지: `before` 사본에서 한 칸씩만 바꾼 사본(개인 `otherSections` 글 하나, `typeName` 하나, `shareImageSha256` 하나, 궁합 `bodyText` 하나, 나눌 수 있는 대유형 픽스처의 `subtypeSections` 문장 글 하나, 같은 칸의 문장 출처 하나, `subAxisIds` 에서 하나 뺀 것, `typeKeys` 의 두 자리를 맞바꾼 것)과 `before` 를 견주면 각각 빈 목록이 아니다. 견주는 함수는 `diffOutsideSubtype` 와 시험 도움 함수 `diffDividedSections(before, after, fixtures)`(나눌 수 있는 대유형 픽스처의 `subtypeSections` 전부, 곧 성격·재물 문장의 글과 출처)다.
  - (마) 유형 페이지 본문 대조는 성격·재물운 두 절 문장을 뺀 나머지다. `typePageBodyOutsideSections(locale, typeKey)`(페이지를 렌더한 글에서 `before` 와 지금의 두 절 문장 글을 지운 값, 시험 도움 모듈)가 `before.typePages` 와 같은 쪽에서 만들 수 있는 칸을 낸다.
- 동작: `after = currentSubtypeRegression()` 을 부른다(`before.referenceTime` 으로 같은 값을 만든다). `diffOutsideSubtype(before, after)` 와 `diffDividedSections(before, after, fixtures)` 를 부른다. `typePageBodyOutsideSections` 를 로캘·유형마다 `before` 의 같은 칸과 견준다. 유형 페이지의 주소·제목·설명 메타를 로캘·유형마다 `before` 와 견준다. `countSubtypeChanges(sample, BOUNDARY_REFERENCE_TIMES)`·`countSubtypeChanges(sampleNoGender, …)` 와 같은 둘로 `countTypeChanges` 를 부른다. `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)` 를 부른다. 표본 앞 20명마다 `computeAxes(input)` 와 `subtypeSnapshot(input, 'ko', R0)` 를 두 번씩 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다.
- 관측 결과:
  - 두 diff 가 빈 목록이다. 곧 32 유형 페이지(ko·en)의 주소·제목·설명 메타·성격·재물운 두 절 밖 본문, 결과의 유형 이름, 개인·궁합 공유 그림 응답 바이트, 궁합 결과 화면 본문, 나눌 수 있는 대유형 개인 결과의 성격·재물운 절 문장(글·출처)과 성격·재물운 밖 절 문장이 기준과 같다. 나눌 수 있는 대유형 결과는 반응 항목에 어느 문장이 드는지가 바뀌어도 결과 읽기의 문장·출처·순서가 그대로다.
  - 네 호출(`countSubtypeChanges` 둘, `countTypeChanges` 둘)의 `changed` 가 모두 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 각각 `TYPE_KEYS` 와 같은 크기 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes`·두 `subtypeSnapshot` 결과가 깊은 비교로 같다.
  - 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 가 `before.subAxisIds`·`before.typeKeys` 와 더한 것·빠진 것 없이 같고 순서도 같다. `SUB_AXIS_IDS` 가 19개, `TYPE_KEYS` 가 32개다.
  - 실패 메시지에 다른 자리의 경로와 바뀐 id·빠진 유형 키를 싣는다.

### TC-epic-20261116-i2-007 기준 파일이 고정 Node 판 22.23.4 에서 뽑혔고 CI 인수 job 이 같은 판을 쓰며 공유 그림 응답 해시가 이 실행기에서 기준과 같다
verifies: AC-epic-20261116-i2-007; oracle: golden; baseline: green

- 전제: `before = readSubtypeRegressionBase()`. `PINNED_NODE_VERSION`(test-support, 저장소 고정 판 파일 `.nvmrc` 에서 읽은 값). 머리 단언: 고정 판 파일이 존재하고 줄바꿈·앞 `v` 를 정리한 내용이 `PINNED_NODE_VERSION` 과 같다. `before.shareImageSha256` 칸을 담는 픽스처가 1개 이상이고 `before.compat` 의 짝도 공유 그림 해시를 담는다.
- 동작: (가) `PINNED_NODE_VERSION`·`before.nodeVersion`·`process.versions.node` 를 읽는다. (나) `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 단계에서 `actions/setup-node` 단계를 찾아 `node-version-file` 또는 `node-version` 을 읽는다(YAML 을 파싱하지 않고 그 job 블록의 글을 훑는다). (다) F 의 결과 공유 그림과 `SUBTYPE_REGRESSION_PAIRS` 의 궁합 공유 그림 응답 바이트의 sha256 을 지금 판에서 다시 만든다(`currentSubtypeRegression()` 의 해시 칸).
- 관측 결과:
  - `PINNED_NODE_VERSION === '22.23.4'` 이고 `before.nodeVersion === PINNED_NODE_VERSION` 이며 `before.platform`·`before.arch` 가 비어 있지 않은 문자열이다. `process.versions.node === PINNED_NODE_VERSION` 이다. 아니면 해시를 견주지 않고 「판 차이: 실행기 x 대 고정 22.23.4」 를 이유로 실패한다.
  - 그 job 이 `setup-node` 를 쓰고 `node-version-file` 이 가리키는 파일의 값이 `PINNED_NODE_VERSION` 이거나 `node-version` 이 그 값이다. 같은 workflow 의 CIC-0001 job 도 같은 판을 쓴다.
  - (다) 지금 판의 공유 그림 해시가 `before` 의 값과 픽스처·짝마다 같다.
  - 실패 메시지에 기준 파일 `nodeVersion`·실행기 판·`platform`·`arch` 와 어긋난 id 를 싣는다. 같은 판인데 플랫폼만 달라 해시가 갈리면 그 사실을 적어 task 가 멈추고 `discoveries` 에 쓰게 한다.

### TC-epic-20261116-i2-008 기존 인수 시험의 기대값이 바뀐 곳이 이 증분이 바꾸는 반응 항목·유형 페이지·나눌 수 없는 대유형 결과 시험뿐이다
verifies: AC-epic-20261116-i2-008; oracle: integration; baseline: green

- 전제: `before.acceptanceTestSha256`(기준 파일의 칸. `test/acceptance/**`·`integration_test/acceptance/**` 의 `*.test.ts`·`*.test.tsx` 파일 경로 → 원본 바이트 sha256, 이 에픽 디렉터리 `epic-20261116-i2` 아래 파일은 뺀다). 변경 목록 파일(이 계획은 `test/acceptance/epic-20261116-i2/support/changed-expectations.json` 에 둔다, 1절): `[{ "path": "<시험 경로>", "acs": ["AC-epic-20261116-i2-001" | "AC-epic-20261116-i2-005", …], "reason": "<무엇의 기대값을 어떻게 바꿨나>" }]`. 머리 단언: `changedAcceptanceTests(baseHashes, currentHashes)`(시험 도움 함수, 경로 집합을 비교해 달라지거나 지워지거나 새로 생긴 파일을 낸다)가 거짓 통과하지 않는다: `before.acceptanceTestSha256` 의 한 경로를 다른 해시로 바꾼 사본과 한 경로를 지운 사본과 새 경로를 더한 사본을 각각 견주면 그 경로 하나가 나온다.
- 동작: 지금 저장소의 같은 범위 파일 해시를 읽는다. `changedAcceptanceTests(before.acceptanceTestSha256, current)` 를 부르고 목록 파일을 읽는다.
- 관측 결과:
  - 바뀐 경로 집합이 목록 파일의 `path` 집합과 정확히 같다. 목록의 줄마다 `acs` 가 비어 있지 않고 `AC-epic-20261116-i2-001`(반응 항목)·`AC-epic-20261116-i2-005`(유형 페이지·나눌 수 없는 대유형 결과 문장) 가운데서만 고르며 `reason` 이 비어 있지 않다. 그 밖 AC 로 기대값을 바꾼 시험이 0개다. `reason` 이 ADR-0045 2.6 의 1~4(반응 항목·유형 페이지 문장·앞 증분 기준 파일 견줌·공유 그림 해시 단언)임을 말한다.
  - 기존 인수 시험 전체의 실패 0건은 CIC-0002 의 JSON 리포트로 S4b task 검증과 S5 가 같은 커밋에서 본다. 이 TC 의 시험이 그 리포트를 읽지는 않는다.
  - 실패 메시지에 목록 밖에서 바뀐 경로와 목록에만 있는 경로를 싣는다.

### TC-epic-20261116-i2-009 결과 화면·luck-deep 결제 화면·구매 버튼 이벤트가 지금 정의대로 각 1건 나간다
verifies: AC-epic-20261116-i2-008; oracle: widget; observes: EVT-epic-20261116-i2-03, EVT-epic-20261116-i2-04, EVT-epic-20261116-i2-05; baseline: green

- 전제: GA4 대역(동의 허용). `fixtures` 의 첫 입력으로 만든 결과 `r`(`createResult` 로 `sqliteD1()` 에 넣는다). 결과를 만든 브라우저 문맥. 머리 단언: `fixtures` 가 1개 이상이다.
- 동작: `resultPageElement` 로 `r` 의 `ko` 결과 화면을 렌더한다. `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. 그 주소의 결제 화면을 ADR-0012 의 결제 route 본문 시험 진입점 `checkoutPageElement` 로 렌더한다(앞 증분 TASK-0d 의 시험이 쓴 인자 꼴 그대로. 앞 증분 TC-008 의 `checkoutFlowScreenElement` 에는 `product_name` 요소와 `checkout_view` 가 없어 이 계획은 `checkoutPageElement` 로 정한다). `opener` 는 호출만 기록하고 결제창을 열지 않는 대역이다. 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다.
- 관측 결과: `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다. 이벤트가 `result_view` 1건, `checkout_view` 1건, `purchase_button_click` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `variant` 가 없다. `checkout_view`·`purchase_button_click` 은 사용자 정의 매개변수가 `product` 하나이고 값이 `luck-deep` 이다. `reaction_view` 는 이 TC 가 세지 않는다. 이벤트 목록에서 `reaction_view` 를 뺀 나머지가 위 셋뿐이고 그 건수·순서를 본다. `opener` 대역이 1번 불렸다. 결제 완료는 보지 않는다.

## 4. 테스트 계획 4·5절과 N절 (작성·수정 규칙)

- 테스트 루트: golden·widget TC 는 `test/acceptance/epic-20261116-i2/`, integration TC 는 `integration_test/acceptance/epic-20261116-i2/` 에 둔다. CIC-0002 가 `corepack pnpm test test/acceptance integration_test/acceptance …` 로 돌리고 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 순서: TC-006·007·008·009(모두 `baseline: green`)를 먼저 쓰고 TC-001·002·003·004·005(red 로 시작해야 한다)를 쓴다. 한 task 안의 순서이지 따로 머지하지 않는다.
- 실행기: vitest. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다. 서버 렌더는 `react-dom/server` 다.
- 시험 시간: TC-001·006 은 604명 표본을 여러 번 계산하고 TC-005 는 유형 페이지 64장을 렌더하며 TC-001·006·007 은 `currentSubtypeRegression()` 을 부른다(파일마다 한 번만). vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
- 공유 그림 sha256 비교는 기준을 뽑은 것과 같은 Node 판(22.23.4)에서만 의미가 있다. 같은 판인데 플랫폼이 달라 갈리면 해시 칸을 플랫폼별로 두지 않고 task 가 멈춘다.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다. 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다. 외부 호출(GA4·결제 대행사·운영 D1)을 하지 않는다.
- 회귀 보존(5절): 반응 항목 시험(result-expectation-gap·e2-e3-54-23·epic-20261104·epic-20261115·epic-20261116)은 항목 수(3~4)·묶음 모양·문구 단언을 바꾸지 않고 green 이어야 한다. 성격 특징이 모두 소축 문장인 결과를 픽스처로 써서 마지막 반응 항목의 글·키나 「반응 항목은 특징 문장 앞 n 개」 를 그대로 단언한 시험만 「항목 수는 그대로이고 앞 항목들은 지금 규칙 그대로이며 마지막 자리만 REQ-001 규칙」 으로 견주게 고친다. `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` 101행(항목 출처를 `dumpSelection` 성격 구획 출처 목록에서 찾는 단언)은 「`selectReactionItemsFor` 로 고른 항목의 출처」 로 찾게 고친다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_PARAM_VALUES` 를 통째로 견주는 시험은 `reaction_view`·넓어진 `variant` 만 더해 견주게 고친다.
- 고친 시험은 `selectReactionItemsFor` 가 지금 규칙 그대로인 스텁일 때(이 task 시점)와 실제 규칙일 때(TASK-1 뒤) 모두 통과해야 한다. 그래서 `axis-only` 결과의 반응 항목은 「항목 수가 같고 앞 항목들이 `pickReactionItems` 와 같다」 까지만 견주고 마지막 자리 글은 견주지 않는다. `trait_feedback` 의 `variant` 는 그 항목 출처에 `variantOfSource` 가 값을 내면 그 코드, 아니면 없음으로 견준다(`axis-only` 새 항목은 `variantOfSource` 가 코드를 낸다).
- 유형 페이지 문장: 고친 위치의 문장 글을 리터럴로 단언한 시험은 `typePageSentences` 에서 읽는 꼴로 고친다. 고칠 위치는 TASK-0a 가 `typePageFixTargets('ko'|'en')` 로 뽑아 `impl/TASK-0a.md` 에 적은 목록이다. 위치 밖 문장 단언은 건드리지 않는다.
- 시험 수정은 이 task 가 끝낸다. 고친 시험 파일마다 변경 목록 파일에 한 줄을 더한다. 고친 시험이 AC-001·005 밖이면 TC-008 이 실패하므로 멈추고 `discoveries` 에 적는다.
- device_manual TC 는 없다.
