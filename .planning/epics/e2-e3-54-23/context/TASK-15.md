# context TASK-15 — 새 판 TC 일곱 원문과 1절 공통 규칙

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-15·16·17 이 따르는 테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 나머지 공통 규칙(픽스처·기준 시각·결과 만들기와 문맥·`server-only`·시계)과 지원 모듈은 `context/TASK-0d.md` 2·3절, 새 심볼 시그니처는 `context/TASK-14.md` 5절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/e2-e3-54-23/test-plan.md | b9e9a7678203faa91558f184a1b60d7ff615e970 | 2절(1절 공통 규칙 일부와 골든 줄), 3절(TC 원문), 4절(5절 회귀 보존 한 줄), 5절(N절 13) |

2026-11-07 S4a 재계획에서 새로 썼다. 이 판은 Q-e2-e3-54-23-03 답 「시험 고치기」 를 받아 TC-001·020·021(화면 유형 이름을 `shownTypeName` 과 견줌), TC-015(앞말 글 검사), TC-033(`shownTypeName` 한 줄), TC-009·012(`yearCalendarSnapshot`)를 고친 판이다. 다른 TC 의 글자는 앞 판과 같아 `context/TASK-0b.md`·`TASK-5.md`·`TASK-10.md` 등의 발췌가 그대로 맞다. 그 파일들에 든 위 일곱 TC 의 앞 판 글은 이 파일의 것을 따른다.

## 2. 테스트 계획 1절 (이 task 에 닿는 공통 규칙과 골든 줄, 원문)

- 화면 유형 이름: 결과 화면 `TYPE_NAME_KEY` 요소 글과 견주는 기대값은 늘 `shownTypeName(typeKey, splitCountOf(input), locale)`(앞말 포함)이고 `typeName(typeKey, locale)`(앞말 없음)이 아니다(Q-e2-e3-54-23-03 답 「시험 고치기」, ADR-0026 2.11). 앞말과 이름을 잇는 꼴은 지금 화면 그대로라 이 계획은 꼴을 박지 않는다. 대신 그 심볼을 쓰는 TC 는 파일 머리에서 키 K = `TYPE_KEYS[0]`·로캘마다 `typeNamePrefix(TYPE_NAME_PREFIX_MIN_SPLITS − 1, locale)` 이 null, `typeNamePrefix(TYPE_NAME_PREFIX_MIN_SPLITS, locale)` 이 빈 글이 아닌 글이고 `TYPE_NAME_PREFIXES[locale]` 안에 있으며, `shownTypeName(K, 0, locale)` 이 `typeName(K, locale)` 과 같고, `shownTypeName(K, TYPE_NAME_PREFIX_MIN_SPLITS, locale)` 이 `typeName(K, locale)` 과 그 앞말을 둘 다 담으며 `typeName(K, locale)` 과 다른지 먼저 단언한다. `TYPE_NAME_PREFIX_MIN_SPLITS` 가 5 이고 `splitCountOf.length` 가 1 이다(기준 시각 인자가 없다).
- 운세 달력 묶음: 올해 운세 문장과 운세 달력은 ADR-0026 6절 `yearCalendarSnapshot({ person, pair }, locale, referenceTime)` 하나로 부른다. `pair` 는 ADR-0005 `FortunePair` 꼴로 그 입력과 짝 입력(입력이 P3 이면 P1, 아니면 P3)을 묶은 것이다(`FortunePair` 를 만드는 기존 함수는 ADR-0026 N절 TASK-0a 확인). 「달력 칸」 은 그 반환의 `week`·`weeklyLine`·`days` 다.
- 기준 시각: `R0 = REFERENCE_TIME_2026_09_06`(2026-09-06T00:00:00+09:00). 세 기준 시각 `BOUNDARY_REFERENCE_TIMES` 는 2026-09-06·2027-01-01·2031-01-01 각 00:00 KST 이고 TC 머리에서 그 세 값의 `toISOString()` 이 `2026-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`·`2030-12-31T15:00:00.000Z` 인지 먼저 단언한다.

(TASK-15 의 적용: 「파일 머리에서 먼저 단언」 은 그 심볼을 쓰는 테스트 몸체 첫머리에서 부르는 도움 함수로 둔다. 같은 파일의 다른 TC 가 함께 red 가 되지 않게 하려는 것이다. task 2절.)

골든 파일(원문): TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `test/acceptance/e2-e3-54-23/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다. 정의를 바꾸는 PR 보다 앞선 PR 에 담는다(ADR-0028 7절 전제).

- `year-calendar.<locale>.json`: 로캘 `ko`·`en` 과 P1~P6 마다 그 커밋 엔진이 기준 시각 2026-09-06(그 커밋의 고정 기준 시각) 으로 낸 올해 운세 문장(`yearText`)과, 1절 「운세 달력 묶음」 의 같은 `pair` 로 ADR-0005 `computeWeeklyBasis`·`weeklyLine` 이 기간 `kstWeekKey(2026-09-06T00:00:00+09:00)` 에 낸 `week`·`weeklyLine`·`days` 전체. 칸 이름은 `YearCalendarSnapshot` 과 같다.
- 바꾸기 전 결과 덤프 `LEGACY_RESULT_FIXTURES_PATH`(ADR-0027 6절): 그 커밋으로 만든 개인 결과 20건의 결과 행(P1~P6 와 `syntheticSample604()` 의 앞 14명)과 행마다 그 커밋 결과 화면 `TYPE_NAME_KEY` 요소가 보인 글(앞말 포함)·유형 키(`before` 칸).

## 3. TC 원문 (테스트 계획 2·3절)

### TC-e2-e3-54-23-001 세 기준 시각에서 입력마다 유형 이름과 유형 키가 같다
verifies: AC-e2-e3-54-23-001; oracle: integration

- 전제: 픽스처 P1~P6. `syntheticSample604()` 를 차례로 훑어 `typeNamePrefix(splitCountOf(x), 'ko')` 가 null 이 아닌 첫 사람이 있으면 그 입력을 P7 로 더한다. 없으면 P7 없이 돌고 테스트 출력에 `no prefixed sample` 한 줄을 남긴다(앞말이 붙는 사람 전부는 TC-e2-e3-54-23-033 이 604명으로 본다). 로캘 `ko`·`en`(영어 문맥). 1절 「화면 유형 이름」 의 머리 단언.
- 동작: 입력·로캘마다 `BOUNDARY_REFERENCE_TIMES` 세 값으로 `typeSnapshot(input, locale, t)` 를 부른다. P1·P4(와 있으면 P7)는 결과를 만든 뒤 결과 페이지가 읽는 지금 시각을 세 값으로 바꿔 가며 `resultPageElement` 를 렌더한다.
- 관측 결과: 입력·로캘마다 세 스냅숏의 `typeKey`·`typeName`·`shownTypeName` 이 모두 같고 `typeKey` 가 `TYPE_KEYS` 안에 있으며 `typeName` 이 `typeName(typeKey, locale)` 과, `shownTypeName` 이 `shownTypeName(typeKey, splitCountOf(input), locale)` 과 같다. 세 렌더의 `TYPE_NAME_KEY` 요소 텍스트(공백을 접은 값)가 모두 같고 그 입력 스냅숏의 `shownTypeName` 과 같다(앞말 포함, Q-e2-e3-54-23-03 답). P7 이 있으면 그 `shownTypeName` 이 `typeName` 과 다르다(앞말이 실제로 붙은 이름을 견줬다). 거짓 통과를 막으려고 같은 입력의 `buildResultReading(input, 'ko', t)` 의 올해 운세 칸이 세 시각 가운데 둘 이상에서 서로 다른 입력이 P1~P6 에 하나 이상 있는지 먼저 단언한다(기준 시각이 실제로 경로에 흘러간다).

### TC-e2-e3-54-23-009 실행 시각을 바꿔도 같은 기준 시각 인자면 올해 운세 문장과 운세 달력이 같다
verifies: AC-e2-e3-54-23-009; oracle: integration

- 전제: 픽스처 P1~P6. 로캘 `ko`. 시험 시계 `vi.useFakeTimers({ toFake: ['Date'] })`.
- 동작: 기준 시각 `R0` 와 2027-06-15 00:00 KST 마다, 시험 시계를 `2026-09-06T12:00:00+09:00` 으로 두고 `yearCalendarSnapshot({ person: input, pair }, 'ko', ref)`(1절 「운세 달력 묶음」)를 부르고, 시계를 `2031-03-01T12:00:00+09:00` 으로 옮겨 다시 부른다.
- 관측 결과: 입력·기준 시각마다 두 시계의 스냅숏이 깊은 비교로 같다(`yearText` 글자 그대로, `week`·`weeklyLine`·`days` 같음). 스냅숏의 `yearText` 가 `yearFortuneText(input, 'ko', ref)` 와, `week` 가 `kstWeekKey(ref)` 와 같다. 거짓 통과를 막으려고 `R0` 와 2027-06-15 의 올해 운세 문장이 서로 다른 입력이 하나 이상 있는지 먼저 단언한다. `yearFortuneText.length` 가 3 이다(기준 시각 인자에 기본값이 없다).

### TC-e2-e3-54-23-012 같은 기준 시각이면 올해 운세 문장과 운세 달력이 바꾸기 전과 같고 해를 바꾸면 그해 값이 된다
verifies: AC-e2-e3-54-23-011; oracle: golden

- 전제: 골든 `year-calendar.ko.json`·`year-calendar.en.json`(영어 문맥). 골든의 입력이 P1~P6 인지 먼저 단언한다.
- 동작: 로캘·입력마다 `yearCalendarSnapshot({ person: input, pair }, locale, R0)`(1절 「운세 달력 묶음」, 골든과 같은 `pair`)를 부른다. 같은 입력으로 기준 시각 2027-09-06 00:00 KST 와 2027-01-01 00:00 KST 로 `yearFortuneText` 를 부른다.
- 관측 결과: 로캘·입력마다 `R0` 스냅숏의 `yearText` 가 골든 `yearText` 와 글자 그대로 같고 `week`·`weeklyLine`·`days`(칸 날짜·칸 값)가 골든과 같다(다른 문장·다른 칸 0개). 2027-09-06 문장이 같은 입력의 2027-01-01 문장과 같고, 골든(2026) 문장과 다른 입력이 하나 이상 있다.

### TC-e2-e3-54-23-015 E2·E3 특징 문장·시기 문장·시기 유형 이름에 현재 국면 낱말이 0번이다
verifies: AC-e2-e3-54-23-014; oracle: integration

- 전제: 지원하는 언어 판 목록.
- 동작: `CURRENT_PHASE_WORDS` 를 읽는다. `findCurrentPhaseWords` 를 거짓 통과 막기 입력으로 부른다: ko `'지금 국면이 열려요'`·`'요즘 들어'`, en `'Right now you are in a phase'`·`'This year matters'`·`'You know it'`·`'currently'`. 언어 판마다 `E2_E3_TRAIT_SENTENCES[locale]` 의 모든 문장, `TIMING_SENTENCES[locale]` 의 세 문장, `TIMING_TYPE_NAME_KEYS` 의 키마다 `typeName(key, locale)`, `TYPE_NAME_PREFIXES[locale]` 의 모든 앞말(앞말도 화면 유형 이름의 일부다, ADR-0026 2.11·UXDR-0021 N절)에 `findCurrentPhaseWords(text, locale)` 를 부른다. `TYPE_NAME_PREFIXES` 의 키 목록이 지원하는 언어 판 목록과 같고 언어 판마다 비어 있지 않은지 먼저 단언한다.
- 관측 결과: `CURRENT_PHASE_WORDS.ko` 가 `현재`·`지금`·`올해`·`요즘`·`국면` 다섯과 같은 집합이고 `.en` 이 `now`·`current`·`this year`·`these days`·`phase` 다섯과 같은 집합이다(UXDR-0021). 거짓 통과 막기 입력의 결과가 차례로 `['지금', '국면']`·`['요즘']`·`['now', 'phase']`·`['this year']`·`[]`·`[]` 와 같은 집합이다(`know`·`currently` 는 낱말 경계라 걸리지 않는다. `currently` 를 걸어야 한다고 보면 N절 3). `E2_E3_TRAIT_SENTENCES` 의 각 언어 판에서 `e2` 세 구간과 `e3` 양·음이 모두 비어 있지 않다. `TIMING_TYPE_NAME_KEYS` 가 `TYPE_KEYS` 의 부분집합이다. 모든 검사 대상의 결과가 빈 목록이다(걸린 문장과 이름 0개). 0개가 아니면 실패 메시지에 언어 판·문장·걸린 낱말을 싣는다.

### TC-e2-e3-54-23-020 바꾸기 전에 만든 결과를 열면 새 정의의 유형 이름·유형 키·시기 문장이 보인다
verifies: AC-e2-e3-54-23-018; oracle: integration

- 전제: 바꾸기 전 결과 덤프 `LEGACY_RESULT_FIXTURES_PATH`. 머리의 `source_commit` 이 epic root 가 갈라진 main 커밋이고 행이 20건이며 성별 있음·없음을 모두 담는지 먼저 단언한다. `ResultViewTracker` 를 모듈 대체해 `<i data-probe="result-view" data-type-key={typeKey} />` 를 그리게 한다.
- 동작: `seedLegacyResults(sqliteD1())` 로 행을 넣고 돌아온 `{ resultId, input }` 마다 결과를 만든 브라우저 문맥으로 `resultPageElement('ko', resultId)` 를 렌더한다. 같은 입력으로 `computeAxes(input)`·`splitCountOf(input)`·`timingReadingOf(input, 'ko')` 를 새로 계산한다. 1절 「화면 유형 이름」 의 머리 단언.
- 관측 결과: 행마다 `TYPE_NAME_KEY` 텍스트(공백을 접은 값)가 `shownTypeName(computeAxes(input).typeKey, splitCountOf(input), 'ko')`(앞말 포함, Q-e2-e3-54-23-03 답)와 같고, 프로브의 `data-type-key` 가 `computeAxes(input).typeKey` 와 같으며, `02.timing_item_text` 가 `timingReadingOf(input, 'ko').text` 와 같다. 덤프의 `before` 유형 키나 유형 이름이 새 값과 다른 행이 하나 이상 있다(저장된 옛 값이 아니라 새 계산이 보인다는 것을 거짓 통과 없이 본다).

### TC-e2-e3-54-23-021 결과 페이지는 화면 유형과 같은 유형 키로 결과 보기 추적을 하나 둔다
verifies: AC-e2-e3-54-23-019; oracle: integration

- 전제: 픽스처 P1·P4. 로캘 `ko`·`en`(영어 문맥). `ResultViewTracker` 를 TC-e2-e3-54-23-020 과 같이 프로브로 모듈 대체한다. 1절 「화면 유형 이름」 의 머리 단언.
- 동작: 결과를 만들고 두 문맥으로 `resultPageElement` 를 렌더한다. 같은 입력으로 `buildResultReading(input, locale, R0)` 와 `splitCountOf(input)` 를 부른다.
- 관측 결과: 렌더마다 `data-probe="result-view"` 가 정확히 1개이고 `data-type-key` 가 `reading.typeKey` 와 같으며 `TYPE_KEYS` 안에 있다. 같은 렌더의 `TYPE_NAME_KEY` 텍스트(공백을 접은 값)가 `shownTypeName(reading.typeKey, splitCountOf(input), locale)`(앞말 포함, Q-e2-e3-54-23-03 답)와 같다. 화면 유형 이름과 `result_view` 의 `type_key` 가 같은 유형을 가리킨다는 것은 이 두 단언이 함께 본다.

### TC-e2-e3-54-23-033 604명 표본을 세 기준 시각으로 돌리면 유형이 바뀐 사람이 0명이다
verifies: AC-e2-e3-54-23-027, NFR-e2-e3-54-23-01; oracle: integration

- 측정 방법: `sample = syntheticSample604()` 의 길이가 604 이고 id 가 서로 다른지 먼저 단언한다. `countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 `countTypeChanges(sample.map(s => ({ id: s.id, input: withoutGender(s.input) })), BOUNDARY_REFERENCE_TIMES)` 를 부른다. 거짓 통과를 막으려고 표본 앞 20명의 `buildResultReading(input, 'ko', t)` 올해 운세 칸이 세 시각 가운데 둘 이상에서 다른 사람이 하나 이상 있는지 먼저 단언한다. 따로 `typeSnapshot(sample[0].input, 'ko', t)` 의 `typeKey` 가 `TYPE_KEYS` 안에 있고 `shownTypeName` 이 `shownTypeName(typeKey, splitCountOf(sample[0].input), 'ko')` 와 같은지 본다(`countTypeChanges` 가 견주는 「유형 이름」 이 화면에 보이는 이름이다, ADR-0026 2.11). 표본에서 `typeNamePrefix(splitCountOf(x), 'ko')` 가 null 이 아닌 사람 수를 테스트 출력에 한 줄 남긴다(기준이 아니다). 이 파일은 `test/acceptance`·`integration_test/acceptance` 아래에 있어 CIC-0002 에서 돈다.
- 기준값: 두 호출 모두 `changed` 가 빈 목록(0명)이다. 0이 아니면 실패 메시지에 바뀐 id 와 세 시각의 유형 키를 싣는다. 시험 시간 제한은 파일 안에서 정한다(4절).

## 4. 테스트 계획 5절 회귀 보존 (이 task 와 TASK-16 에 닿는 줄, 원문)

- 결과 화면 유형 이름(앞말 포함)과 갈림 수를 단언하던 기존 시험(result-expectation-gap 결과 읽기·결과 화면 렌더·스냅숏): 앞말을 정하는 갈림 수가 `splitCountOf`(기준 시각 인자 없음, 올해 값 판정을 세지 않음)로 바뀌면 같은 기준 시각에서도 앞말이 붙거나 떨어지는 결과가 생긴다(ADR-0026 3절 Risks). 그 시험은 갈림 수를 바꾸는 PR 안에서 기대값만 새 갈림 수로 다시 뽑고(ADR-0028 7절 「정의 변경 PR 묶음」 ⑤) 앞말 문장과 잇는 꼴은 바꾸지 않는다. TC-ID 앞머리와 단언이 보는 AC 의 뜻은 그대로다.

## 5. 테스트 계획 N절 13 (요약 아닌 원문 일부)

- TC-e2-e3-54-23-001·020·021: 결과 화면 `TYPE_NAME_KEY` 글을 `typeName` 이 아니라 `shownTypeName` 과 견주게 고쳤다(질문이 지목한 TC-020·021 과 ADR-0026 2.11 이 함께 지목한 TC-001). TC-001 은 스냅숏의 `shownTypeName` 도 세 기준 시각 사이에서 견주고, 표본에서 앞말이 붙는 첫 사람(P7)이 있으면 그 사람도 돌린다. 앞말이 붙는 사람이 표본에 없을 수 있어 P7 을 필수로 두지 않았다. 604명 전부의 `shownTypeName` 은 TC-e2-e3-54-23-033 이 `countTypeChanges` 로 본다.
- TC 를 새로 두거나 지우지 않았다. (…) 바꾼 TC 셋(001·020·021)은 모두 동작을 바꾸는 쪽을 보는 TC 라 `baseline: green` 을 달지 않는다.
