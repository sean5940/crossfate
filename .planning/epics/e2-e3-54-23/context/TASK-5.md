# context TASK-5 — 결과 읽기·화면 조립·옛 결과, 그 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-5 가 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 3절, 공통 규칙은 `context/TASK-0d.md` 2절, 화면 명세·UXDR·DESIGN.md 인용은 `brief.md` 5.1~5.4절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | e90182be7f02a881733089f6b5f5561792c69a54 | 2절(2절 결정·2.1·2.2·2.3) |
| decisions/adr/0026-birth-only-timing-axes.md | 96a5adf37a2481369868d4bc2abb7d1681d0e09a | 3절(2.7) |
| epics/e2-e3-54-23/test-plan.md | 1eb0bddbdbb082b4b7bc7a0fd77a380360edbb65 | 4절(TC 원문) |

## 2. ADR-0027 2절 (원문 발췌)

**결정**: `ResultReading` 에 `timing`(구간·문장·E2 판정 출처)을 더하고 성격 특징 목록에서는 E2·E3 출처 문장을 빼며, `assembleResultBody` 가 창작자면 반응 묶음 끝에 시기 항목을, 아니면 `timing_block` 을 넣고 `!purchased && isPaidSaleOpen(locale)` 일 때만 그 바로 뒤에 기존 결제 진입과 같은 목적지의 글자 링크 `LuckDeepEntry` 를 두며, 이벤트 셋은 ADR-0024 의 `AnalyticsEventParamMap` 에 이름과 허용 값을 더해 `ResultViewTracker`(결과 보기, 같은 링크의 해 경계 앞뒤 유형 키 바뀜을 브라우저 안에서 견준 참·거짓 포함)·`TrackOnFirstView`(시기 문장이 처음 절반 이상 보일 때)·`ReactionList` 저장 성공 콜백(반응)에서 보낸다.

### 2.1 결과 읽기의 시기 특징(REQ-e2-e3-54-23-010·012·014)

- `ResultReading.timing = { band, text, source }` 이다. `band` 와 `text` 는 ADR-0026 `timingReadingOf` 가 낸 값이고 `source` 는 `{ system: 'axis_e2', verdict: band, slot: 0 }` 이다. 그래서 시기 항목의 항목 키는 `axis_e2:early:0`·`axis_e2:mid:0`·`axis_e2:late:0` 셋 가운데 하나이고 ADR-0016 `ITEM_KEY_PATTERN` 을 지킨다. 키의 체계 `axis_e2` 가 판정 소축 E2 를 가리킨다(AC-e2-e3-54-23-015).
- 결과 읽기는 열 때마다 저장된 출생 입력으로 다시 만든다(ADR-0016). 바꾸기 전 판에서 만든 결과도 새 정의의 유형·시기 문장으로 보인다(AC-e2-e3-54-23-018).

### 2.2 성격 특징 고르기에서 E2·E3 문장 빼기(UXDR-0021 부연 둘째)

- 결과 읽기 어댑터가 `personality.features` 를 만들 때 출처가 E2·E3 판정인 문장(`isTimingAxisSource(source)` 가 참)을 넣지 않는다. E2 문장은 `timing` 으로만 나가고, E3 문장은 `personality.others`(접힌 성격 설명 본문)로 간다. 그래서 반응 항목 3~4개(`pickReactionItems`)는 E2·E3 를 뺀 특징 목록의 앞에서부터 이어진 문장이라 REQ-result-expectation-gap-007 의 꼴을 지키고, 시기 특징 문장은 화면 어느 문맥에서든 정확히 하나다(UX keys.md N절).
- E2·E3 를 다시 정의하면서 E2·E3 문장의 뜻이 「현재 국면」 에서 시기로 바뀌므로 지금 특징 목록에 E2·E3 문장이 있었다면 반응 항목이 그 결과에서 달라질 수 있다. 기존 이용자가 없어 저장된 반응 기록이 바뀌는 사람은 없다(PRD 5절). TASK-0a 가 2026-09-06 기준으로 604명 표본에서 바꾸기 전 반응 항목 앞 4개에 E2·E3 문장이 든 사람 수를 세어 N절에 적는다. 0 보다 크면 N절 상류 확인 요청을 연다.
- 특징 목록이 E2·E3 를 빼고 3개 미만이 되는 유형이 있으면 ADR-0016 규칙대로 성격 특징 항목을 그리지 않는다. 그때도 시기 항목은 그린다(2.3). TASK-0a 가 32 유형의 E2·E3 뺀 특징 수 최솟값을 적는다.

### 2.3 화면 조립(UX-e2-e3-54-23-01·02)

- `ResultBodyModel` 에 `timing: { band, text, itemKey, axis: 'E2' }` 와 `luckDeepEntryShown: boolean` 을 더한다. `luckDeepEntryShown = !purchased && isPaidSaleOpen(locale)` 이다. global-launch 가 판매 판정을 바꾸면(ADR-0016 2절 끝) 그 판정이 `isPaidSaleOpen` 자리를 대신한다.
- 창작자 문맥: `reactions` 는 창작자면 늘 있다. 성격 특징 항목(0개 또는 3~4개) 다음에 시기 항목, 그 다음 `luckDeepEntryShown` 이면 진입이 `reaction_list` 의 마지막 자식이다. 시기 항목은 ADR-0017 `ReactionList` 의 항목과 같은 마크업·상태(`reactionItemReducer`)를 쓰고 Key 만 `ux.e2_e3_54_23.02.*` 다(UX-e2-e3-54-23-02 4절). 저장·지우기 요청도 같은 `POST /api/result-reactions` 다.
- 다른 브라우저 문맥: `reaction_list` 가 없다. `type_block` 바로 다음 형제로 `timing_block`(`section`)이 오고 안에 `timing_text`(`p`)와 진입이 차례로 있다. `RESULT_BODY_CHUNK_ELEMENTS` 에 `ux.e2_e3_54_23.01.timing_block` 을 더한다. 덩어리 수는 창작자 넷, 아닌 곳 넷(사지 않은 판매 꺼짐 결과는 셋)이라 NFR-result-expectation-gap-04 의 5개 이하를 지킨다.
- 반응 API 의 항목 확인(ADR-0017 2절 처리 순서 3)은 `pickReactionItems` 의 키에 시기 항목 키를 더한 `reactionItemKeysOf(reading)` 로 본다. 시기 항목 키가 아니면 지금처럼 `unknown_item` 이다.
- 성격 설명 접힌 본문에 시기 특징 문장을 다시 넣지 않는다.

## 3. ADR-0026 2.7 저장된 옛 결과 (원문)

결과 페이지는 저장된 출생 입력으로 결과 읽기를 다시 만든다(ADR-0016). 그래서 바꾸기 전 판에서 만든 결과도 열면 새 정의로 계산된다. 결과 행이나 다른 표(그룹 멤버, 궁합, OG 이미지 캐시)가 유형 키·유형 이름·E2·E3 값을 저장해 화면이 그 저장 값을 읽는 곳이 있으면 그 읽기를 다시 계산으로 바꾸고 저장 칸은 쓰지 않는다. 이관은 두지 않는다(기존 이용자 없음). 열람한 유료 본문 스냅숏(ADR-0006)과 굳힌 그룹 판(ADR-0007)은 그때 산 본문이라 바꾸지 않는다. TASK-0a 가 저장 칸과 읽는 곳을 N절에 적는다.

## 4. TC 원문 (테스트 계획 2절)

### TC-e2-e3-54-23-014 결과 페이지의 시기 특징 문장이 그 결과 구간의 문장 하나이고 나이 숫자가 없다
verifies: AC-e2-e3-54-23-013; oracle: integration

- 전제: 구간 픽스처 B 여섯. 지원하는 언어 판마다(영어 문맥, 판매 여부는 열림). 결과를 만든 브라우저와 다른 브라우저 두 문맥.
- 동작: 언어 판·픽스처마다 결과를 만들고 두 문맥으로 `resultPageElement` 를 렌더한다. 기대 구간 = `judgeE2(computeTimingIndicators(input)).band`.
- 관측 결과: 렌더마다 시기 특징 문장 수가 정확히 1이다. 그 텍스트(공백을 접은 값)가 `timingSentence(기대 구간, locale)` 과 같고, `TIMING_SENTENCES` 가 화면 명세 3절 상수와 같다(1절 「문구」). 여섯 픽스처로 세 구간이 모두 나왔다. 문장에 숫자(`[0-9０-９]`)가 0개이고, ko 판은 `/(스무|서른|마흔|쉰|예순|일흔|여든|아흔)\s*(살|세)?|[0-9]+\s*(세|살)/` 이, en 판은 `/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|\w+teen)\b|\byears? old\b|\bage[sd]?\s+\d/i` 가 맞지 않는다. 결과를 만든 브라우저에서는 `02.timing_item_text` 가, 다른 브라우저에서는 `01.timing_text` 가 그 문장이다.

### TC-e2-e3-54-23-016 반응 항목 가운데 시기 특징 항목이 정확히 하나이고 항목 키가 E2 판정을 가리킨다
verifies: AC-e2-e3-54-23-015; oracle: integration

- 전제: 픽스처 P1~P4. 로캘 `ko`. 결과를 만든 브라우저와 다른 브라우저.
- 동작: 픽스처마다 결과를 만들고 두 문맥으로 `resultPageElement` 를 렌더한다. 같은 입력으로 `reading = buildResultReading(input, 'ko', R0)` 를 만든다. 결과를 만든 브라우저 쿠키로 `handleReactionRequest` 에 `{ resultId, itemKey: reading.timing 의 항목 키, value: 'yes' }` 저장 요청과, 구간만 다른 키(`axis_e2:<다른 구간>:0`)·순번이 다른 키(`axis_e2:<구간>:1`) 저장 요청을 보낸다.
- 관측 결과: 결과를 만든 브라우저 렌더마다 `ux.result_expectation_gap.03.reaction_list` 안에 `02.timing_item` 이 정확히 1개이고 그 묶음 안 모든 `03.reaction_item` 보다 뒤다. `03.reaction_item` 수가 0 이거나 3~4 다. `02.timing_item` 안에 `02.timing_item_text` 1개, `02.timing_yes`·`02.timing_no` 가 하나씩 있고 둘 다 `button`, 텍스트 `맞다`·`아니다`, `aria-pressed="false"` 다. 어느 `03.reaction_item` 텍스트도 `TIMING_SENTENCES.ko` 의 문장을 담지 않는다. 다른 브라우저 렌더에는 `ux.e2_e3_54_23.02.` 로 시작하는 Key 요소가 0개다. `reading.timing.source` 가 `{ system: 'axis_e2', verdict: 기대 구간, slot: 0 }` 이고 항목 키가 `timingItemKey(기대 구간)` = `axis_e2:<기대 구간>:0` 이며 `reactionItemKeysOf(reading)` 에 그 키가 정확히 한 번 있다. `traitAxisOfSource(reading.timing.source)` 가 `'E2'` 다. `reading` 의 성격 특징 목록 출처마다 `isTimingAxisSource` 가 false 다. 저장 요청은 상태 `saved` 이고, 다른 두 키는 `unknown_item` 이다.

### TC-e2-e3-54-23-020 바꾸기 전에 만든 결과를 열면 새 정의의 유형 이름·유형 키·시기 문장이 보인다
verifies: AC-e2-e3-54-23-018; oracle: integration

- 전제: 바꾸기 전 결과 덤프 `LEGACY_RESULT_FIXTURES_PATH`. 머리의 `source_commit` 이 epic root 가 갈라진 main 커밋이고 행이 20건이며 성별 있음·없음을 모두 담는지 먼저 단언한다. `ResultViewTracker` 를 모듈 대체해 `<i data-probe="result-view" data-type-key={typeKey} />` 를 그리게 한다.
- 동작: `seedLegacyResults(sqliteD1())` 로 행을 넣고 돌아온 `{ resultId, input }` 마다 결과를 만든 브라우저 문맥으로 `resultPageElement('ko', resultId)` 를 렌더한다. 같은 입력으로 `computeAxes(input)`·`timingReadingOf(input, 'ko')` 를 새로 계산한다.
- 관측 결과: 행마다 `TYPE_NAME_KEY` 텍스트가 `typeName(computeAxes(input).typeKey, 'ko')` 와 같고, 프로브의 `data-type-key` 가 `computeAxes(input).typeKey` 와 같으며, `02.timing_item_text` 가 `timingReadingOf(input, 'ko').text` 와 같다. 덤프의 `before` 유형 키나 유형 이름이 새 값과 다른 행이 하나 이상 있다(저장된 옛 값이 아니라 새 계산이 보인다는 것을 거짓 통과 없이 본다).

### TC-e2-e3-54-23-021 결과 페이지는 화면 유형과 같은 유형 키로 결과 보기 추적을 하나 둔다
verifies: AC-e2-e3-54-23-019; oracle: integration

- 전제: 픽스처 P1·P4. 로캘 `ko`·`en`(영어 문맥). `ResultViewTracker` 를 TC-e2-e3-54-23-020 과 같이 프로브로 모듈 대체한다.
- 동작: 결과를 만들고 두 문맥으로 `resultPageElement` 를 렌더한다. 같은 입력으로 `buildResultReading(input, locale, R0)` 를 부른다.
- 관측 결과: 렌더마다 `data-probe="result-view"` 가 정확히 1개이고 `data-type-key` 가 `reading.typeKey` 와 같으며 `TYPE_KEYS` 안에 있다. 같은 렌더의 `TYPE_NAME_KEY` 텍스트가 `typeName(reading.typeKey, locale)` 과 같다.

### TC-e2-e3-54-23-024 결과 페이지는 시기 특징 문장 요소 하나만 처음 보임 추적으로 감싼다
verifies: AC-e2-e3-54-23-020; oracle: integration

- 전제: 픽스처 P1. 로캘 `ko`. `TrackOnFirstView` 를 모듈 대체해 `<div data-probe="first-view" data-event={event} data-params={JSON.stringify(params)}>{children}</div>` 를 그리게 한다.
- 동작: 결과를 만들고 두 문맥으로 `resultPageElement` 를 렌더한다.
- 관측 결과: 렌더마다 `data-probe="first-view"` 가 정확히 1개이고 `data-event` 가 `result_section_view`, `data-params` 가 `{"section":"timing"}` 이다. 그 프로브 안 Key 요소가 결과를 만든 브라우저에서는 `02.timing_item_text` 하나, 다른 브라우저에서는 `01.timing_text` 하나다. `TIMING_VIEW_THRESHOLD` 가 0.5 다.
