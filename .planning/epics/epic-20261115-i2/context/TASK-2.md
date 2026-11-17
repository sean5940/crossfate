# context/TASK-2 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2(판정 고치기)가 따르는 ADR·UXDR·TC 를 옮긴 사본이다. 대조표 칸·판정 규칙·끌어내는 목록·기준은 `context/TASK-0a.md` 2·3절, 6절 시그니처는 같은 파일 6절, 공통 시험 규칙은 `context/TASK-0d.md` 2절이다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0040-literature-source-audit.md | 7365fecac4ff221cfe2e8c607ad6843b67383ed2 |
| decisions/uxdr/0026-fixed-judgment-copy-in-place.md | 7b238bca3de846efbd5d55ddf276e4d406afdf9d |
| epics/epic-20261115-i2/test-plan.md | 759ea19966f0968b159eaadfd594a08985ee88e3 |
| epics/epic-20261115-i2/prd.md | 6c4bc19410773a2bae71dc6f036a6128835abb1c |

## 1. ADR-0040 2.4·2.6·2.8 (사본)

2.4 고치기와 문장

- `mismatch` 행의 판정 함수만 출처 규칙으로 고친다. `match`·`unverifiable` 행과 범위 밖 판정의 코드는 고치지 않는다.
- 대상 판정의 `opposite` 문장만 `after` 로 바꿔 쓰고 빼지 않는다(UXDR-0026). 한국어·영어를 함께 고치고 말투·길이 다듬기는 하지 않는다. 고친 한국어 문장과 한국어 `gist`·자체 해석 문장은 ADR-0019 문장 규칙(해요체·금지 표현 검사)을 받는다.
- 판정 값 집합이 바뀌어 새 값이 생기면 `values` 에 그 값과 문장을 새로 적는다. 판정 값 이름은 `ITEM_KEY_PATTERN` 꼴을 지킨다(REQ-epic-20261115-i2-005).
- 유형 특징 문장의 뜻을 고쳤고 유형 페이지(ADR-0032 문구 파일)가 같은 글을 쓰면 그 글도 `after` 로 따라 바꾸고 주소·제목·설명 메타는 그대로 둔다(PRD 5절). 「반대 문장이 어디에도 없다」 는 1증분 `findOppositeSentences` 가 저장소 문구 파일 전체를 훑어 본다.
- ADR-0019 문장 고르기 골든(`selection-base.json`)은 판정을 고친 커밋에서 다시 뽑고 그 차이가 고친 판정과 그 값을 입력으로 쓰는 판정 밖에 없는지는 2.6 회귀 시험이 본다.
- 판정 규칙을 고쳐 어떤 유형이 표본에서 나오지 않게 되면 S4 를 멈추고 CR 로 돌린다(PRD N절).

2.6 결정성·구조·고치지 않은 판정

- 결정성과 32 유형: ADR-0026 의 `countTypeChanges(syntheticSample604(), BOUNDARY_REFERENCE_TIMES)` 와 `typeKeyCoverage`·`typeCoveragePasses` 를 바꾼 판에서 그대로 돌린다. 소축 ID 목록과 유형 키 집합은 회귀 기준을 뽑은 커밋의 `SUB_AXIS_IDS`·`TYPE_KEYS` 와 견주고, 반응 항목 키는 `ITEM_KEY_PATTERN` 에 맞는다.
- 고치지 않은 판정: `diffOutsideFixed(before, after, excluded)` 의 `excluded` 는 `FIXED_SYSTEMS ∪ DEPENDENT_SYSTEMS` 다. 이 증분은 바꾸기 전 커밋에 기둥 수정이 이미 들어 있어 모든 픽스처를 견준다. 근거 보기 출처 줄은 회귀 스냅숏에 들지 않는다. 견주는 범위 밖 판정은 올해·이번 주 운세, 재물·사업 밖 분야 항목, E2·E3, 픽스처 둘을 짝지은 궁합 6축이다.
- 궁합·올해·이번 주·다른 분야·E2·E3 판정이 고친 판정 값을 `inputsFrom` 에 두면 REQ-epic-20261115-i2-002·003 과 006 이 함께 설 수 없다. 그것을 찾으면 S4 를 멈추고 CR 로 돌린다.

2.8 (해당 부분)

- 이벤트 코드는 바꾸지 않는다.
- 판정이 바뀌어 기대 문장·유형이 달라지는 기존 시험(결과 문장 단언, ADR-0019 골든, 반응 항목 글)은 칸 추가가 아니라 이 에픽의 동작 변경이다. 판정을 고치는 task 가 대조표의 고친 판정·고친 문장에서 나온 차이만 다시 뽑고 그 밖 차이가 있으면 멈춘다.

UXDR-0026 결정: 고친 판정의 문장은 결과 화면에서 지금 그 문장이 있는 자리에 글만 바꿔 넣고, 판정이 바뀌었다는 안내를 두지 않는다. 뜻이 반대인 문장은 같은 판정 값의 맞는 문장으로 바꿔 쓰고 빼기만 하지 않는다(성격 특징 문장이 3개 아래로 줄면 반응 항목 3~4개 규칙을 어긴다). 고친 문장은 지금 문장 판의 해요체와 길이를 따른다. 한국어·영어 판을 함께 고친다. 재물 문장은 특정 자산을 사거나 팔라고 권하지 않는다.

6절 시험(이 task 몫): `it('sentence data equals audit after')` — 대조표 `values` 의 문장 `after` 가 문장 데이터(`sentencesForValue`)와 같다(1증분 꼴 그대로).

## 2. PRD 요구 (사본, 요지)

- REQ-epic-20261115-i2-002·003: 대조표가 정한 문헌 출처 규칙이 그 출생 입력에 주는 판정 값을 낸다. 그 값에 매인 문장 가운데 출처 뜻과 반대인 문장은 지원 언어 판 어디에도 보이지 않는다. 출처를 정하지 못한 판정은 바꾸기 전 규칙과 문장을 그대로 쓰고, 그 판정 값은 고친 판정 값을 입력으로 쓸 때만 바꾸기 전 커밋과 달라질 수 있다.
- REQ-epic-20261115-i2-004: 이 증분 전에 만든 결과도 그 출생 입력으로 바뀐 규칙에 따라 다시 계산한 문장과 출처 표기를 보인다. 반응 항목은 특징 문장 앞에서부터 3~4개다.
- REQ-epic-20261115-i2-005: 같은 출생 입력에 기준 시각과 상관없이 같은 판정 값. 소축 ID 19개·유형 키 32개 집합·반응 항목 키 꼴은 바꾸기 전 커밋과 같다.
- REQ-epic-20261115-i2-006: 범위 안 판정 밖의 판정, 그리고 범위 안 판정 가운데 고친 판정이 아니고 고친 판정 값을 입력으로 쓰지도 않는 판정의 값과 문장은 바꾸기 전 커밋과 같다. 출처 표기는 뺀다.

## 3. TC 원문 (테스트 계획 2절 사본)

### TC-epic-20261115-i2-002 출처를 정한 성격 판정 값이 출처 골든과 같고 뜻이 반대인 특징 문장이 0개이며 출처 없음 성격 판정은 바꾸기 전 규칙대로다
verifies: AC-epic-20261115-i2-002; oracle: golden

- 전제: 성격 행이 하나 이상이다. `readJudgmentGolden()` 에서 `system` 이 대상 판정인 성격 행의 것인 케이스. 머리 단언: (가) `TARGET_SYSTEMS` 가 `targetSystems(JUDGMENT_AUDIT)` 와, `FIXED_SYSTEMS` 가 `fixedSystems(JUDGMENT_AUDIT)` 와, `DEPENDENT_SYSTEMS` 가 `dependentSystems(JUDGMENT_AUDIT)` 와 같다. (나) 대상 성격 행마다 그 행 `values` 의 값마다 `expectedValue` 가 그 값인 케이스가 하나 이상이고, `boundary` 가 `below`·`above` 인 케이스가 각각 하나 이상이며, 모든 케이스의 `handComputation` 이 비어 있지 않다. (다) `REGRESSION_FIXTURE_INPUTS` 가 `judgment-golden.json` 의 입력을 모두 담는다(같은 입력을 깊은 비교로 찾고 그 id 를 쓴다). 대상 성격 행이 0개면 골든 단언을 건너뛰지 않고 그 사실을 출력에 `no target personality judgment` 한 줄로 남기고 아래 출처 없음 단언만 본다.
- 동작: 골든 케이스마다 로캘 `ko`·`en` 으로 `judgmentValueOf(system, input, locale, R0)` 를 부른다. 대상 성격 행의 값마다 `sentencesForValue(system, value, locale)` 를 읽는다. `findOppositeSentences(<저장소 루트>)` 를 부른다. 스캐너가 실제로 찾는지 보려고 `oppositeSentences(JUDGMENT_AUDIT)` 가 비어 있지 않으면 그 첫 문장의 `before` 글을 담은 `.ts` 파일 하나만 둔 임시 디렉터리로 `findOppositeSentences` 를 한 번 더 부른다. 출처 없음 성격 행마다 `REGRESSION_FIXTURE_INPUTS` 입력·로캘마다 `judgmentValueOf` 와 `baseJudgmentValue(system, inputId, locale)` 를 부르고, 그 행 값마다 `sentencesForValue` 와 `baseSentencesForValue(system, value, locale)` 를 읽는다. 그 행이 `DEPENDENT_SYSTEMS` 안이면 `ruleSourceText(row.codeRule)` 와 `baseRuleSourceText(system)` 를 부르고, 입력마다 그 행 `inputsFrom` 의 판정마다 `judgmentValueOf` 와 `baseJudgmentValue` 를 견준다.
- 관측 결과: 모든 골든 케이스·로캘에서 판정 값이 `expectedValue` 와 같다. 대상 성격 행의 값마다 `sentencesForValue` 가 그 값의 `AuditSentence` 가운데 `opposite` 가 true 인 문장의 `before` 글을 하나도 담지 않는다. 실제 저장소 스캔 결과 가운데 `system` 이 성격 행의 것인 항목이 0개다. 임시 디렉터리 스캔은 1건이다(대조표에 반대 문장이 없으면 이 단언을 건너뛰고 출력에 `no opposite sentence` 한 줄을 남긴다). 출처 없음 성격 행은: `baseJudgmentValue` 가 null 인 입력이 없고, 값마다 `sentencesForValue` 가 `baseSentencesForValue` 와 차례까지 같다. `DEPENDENT_SYSTEMS` 밖이면 모든 입력·로캘의 판정 값이 `baseJudgmentValue` 와 같다. `DEPENDENT_SYSTEMS` 안이면 `ruleSourceText` 가 `baseRuleSourceText` 와 글자까지 같고, `inputsFrom` 판정 값이 모두 기준과 같은 입력에서 판정 값이 `baseJudgmentValue` 와 같다.

### TC-epic-20261115-i2-003 출처를 정한 재물·사업 판정 값이 출처 골든과 같고 뜻이 반대인 문장이 0개이며 출처 없음 재물·사업 판정은 바꾸기 전 규칙대로다
verifies: AC-epic-20261115-i2-003; oracle: golden

- 전제: 재물·사업 행이 하나 이상이다(재물과 사업을 함께 말하는 판정은 `wealth`). TC-epic-20261115-i2-002 와 같은 머리 단언을 재물·사업 행에 건다. 대상 재물·사업 행이 0개면 출력에 `no target wealth/business judgment` 한 줄을 남기고 출처 없음 단언만 본다.
- 동작: TC-epic-20261115-i2-002 의 동작을 재물·사업 행과 그 케이스로 한다.
- 관측 결과: TC-epic-20261115-i2-002 의 관측을 재물·사업 행으로 본다. 모든 골든 케이스·로캘에서 판정 값이 `expectedValue` 와 같고, 대상 행의 값마다 `sentencesForValue` 가 반대 문장의 `before` 글을 담지 않으며, 저장소 스캔에서 `system` 이 재물·사업 행의 것인 항목이 0개다. 출처 없음 재물·사업 행은 문장이 `baseSentencesForValue` 와 같고, `DEPENDENT_SYSTEMS` 밖이면 판정 값이 `baseJudgmentValue` 와 같으며, 안이면 규칙 원문이 기준과 같고 입력 판정 값이 그대로인 입력에서 값이 기준과 같다.

### TC-epic-20261115-i2-004 바꾸기 전에 만든 결과를 열면 새로 만든 결과와 같은 판정 문장과 출처 줄을 보이고 대상 판정 문장은 골든 값의 문장이며 반응 항목이 특징 문장 앞 3~4개다
verifies: AC-epic-20261115-i2-004; oracle: integration

- 전제: 바꾸기 전 결과 픽스처 L. 머리 단언: (가) L 이 비어 있지 않고 행마다 `goldenCaseId` 가 `judgment-golden.json` 에 있고 `system` 이 `IN_SCOPE_SYSTEMS` 안이다. (나) `FIXED_SYSTEMS` 에 범위 안 행이 있으면 L 에 `system` 이 그 행이고 `beforeValue` 가 그 케이스의 `expectedValue` 와 다른 행이 하나 이상이다(고친 판정이 0이면 이 단언은 없고 출력에 `no fixed judgment` 한 줄을 남긴다). (다) 공통 규칙의 Key 단언 둘(출처 줄 다섯, 묶음 셋). 로캘 `ko`·`en`.
- 동작: L 의 결과 r 마다 같은 출생 입력으로 새 결과 r' 를 만든다. 로캘마다 r 과 r' 에 `observeFixedJudgmentScreen({ resultId, locale, creator: false })`(다른 브라우저 S·S')와 `observeSourceNotes({ resultId, locale, creator: false })` 를 부르고, r 에 `observeFixedJudgmentScreen({ resultId: r, locale, creator: true })`(결과를 만든 브라우저 C)를 부른다. 행의 `system` 이 대상 판정이면 기대 글 집합 `want = sentencesForValue(system, expectedValue, locale)` 를, 그 가운데 고친 판정 행(`beforeValue` 가 `expectedValue` 와 다름)이면 옛 글 집합 `old = sentencesForValue(system, beforeValue, locale)` 에서 `want` 에 든 글을 뺀 것을 만든다. 볼 묶음 `G` 는 성격 행이면 S 의 `personalityTraits`, 재물·사업 행이면 S 의 `wealthTexts ∪ businessTexts` 다.
- 관측 결과: S 의 `personalityTraits`·`wealthTexts`·`businessTexts` 가 S' 의 것과 각각 차례까지 같다(접힌 구획 본문까지 읽는다). r 의 출처 줄 목록이 r' 의 것과 같고 하나 이상이며, 줄마다 `literature` 행이면 `title` 이 그 로캘 `source.title` 을 담고 `none` 행이면 `selfInterpretation` 이 TC-epic-20261115-i2-001 의 자체 해석 문장을 담는다. 대상 판정 행이면 `G` 의 글 가운데 `want` 에 든 것이 하나 이상이고, 고친 판정 행이면 `G` 와 C 의 `reactionItems` 글에 `old` 글이 0개다. C 의 `reactionItems` 길이가 3 이상 4 이하이고, C 의 `reactionItems` 글을 차례로 이은 뒤 C 의 `personalityTraits` 를 이은 목록이 S 의 `personalityTraits` 와 같다.

### TC-epic-20261115-i2-005 결정성 시험과 32 유형 시험이 통과하고 소축 ID·유형 키 집합이 바꾸기 전과 같으며 반응 항목 키가 기존 꼴이다
verifies: AC-epic-20261115-i2-005; oracle: integration; baseline: green

- 전제: 골든 `axes-keys.json`(시험 작성 task 가 `JUDGMENT_BASE_COMMIT` 의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 뽑아 커밋, 머리 칸 `source_commit`). 머리 단언: `axes-keys.json` 의 `source_commit` 이 `JUDGMENT_BASE_COMMIT` 과 같다. `sample = syntheticSample604()` 의 길이가 604 이고 id 가 서로 다르다.
- 동작: `countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 성별을 지운 표본으로 같은 호출을 한다. `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)` 를 부른다. 표본 앞 20명과 `judgment-golden.json` 입력마다 `computeAxes(input)` 를 두 번 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다. `judgment-golden.json` 입력과 L 입력마다 `buildResultReading(input, 'ko', R0)` 에 `pickReactionItems` 를 적용하고 `itemKeyOf` 로 항목 키를 낸다.
- 관측 결과: 두 `countTypeChanges` 의 `changed` 가 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 각각 `TYPE_KEYS` 와 같은 크기 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes` 결과가 깊은 비교로 같다. `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)가 중복 없이 골든 목록과 같은 집합이다. 모든 항목 키가 `ITEM_KEY_PATTERN` 에 맞는다.

### TC-epic-20261115-i2-006 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 바꾸기 전 커밋과 같다
verifies: AC-epic-20261115-i2-006; oracle: golden; baseline: green

- 전제: 회귀 기준 `REGRESSION_BASE_PATH`(기준 task 가 `dump-judgment-base` 로 `JUDGMENT_BASE_COMMIT` 판정 코드에서 뽑아 커밋, `baseCommit`·`referenceTime` 칸, 스냅숏마다 `judgments` 칸). 머리 단언: (가) `baseCommit` 이 `JUDGMENT_BASE_COMMIT` 과 같고 `referenceTime` 이 R0 와 같다. (나) `REGRESSION_FIXTURE_INPUTS` 가 성별 있음·없음과 출생 시각 있음·없음의 네 조합을 각각 하나 이상 담고 `judgment-golden.json` 의 입력을 모두 담는다. `REGRESSION_PAIRS` 가 셋 이상이다. (다) 기둥 행을 뺀 `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS` 가 모두 `IN_SCOPE_SYSTEMS` 안이다. (라) `oppositeSentences(JUDGMENT_AUDIT)` 의 system 이 모두 `FIXED_SYSTEMS` 안이다. (마) 제외 범위: `AUDIT_NO_PILLARS = JUDGMENT_AUDIT.filter(r => r.area !== 'pillars')`, `EXCLUDED = [...fixedSystems(AUDIT_NO_PILLARS), ...dependentSystems(AUDIT_NO_PILLARS)]` 다. `EXCLUDED` 가 `[...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]` 의 부분집합인지 단언한다. (바) `diffOutsideFixed` 가 거짓 통과하지 않는지: 기준 스냅숏 하나의 `yearFortune` 글만 바꾼 사본과 견주면 빈 목록이 아니다.
- 동작: 입력·로캘(`ko`·`en`)마다 `regressionSnapshot(input, locale, R0)` 를 불러 기준 스냅숏과 견준다. 짝마다 `compatSnapshot(a, b, locale, R0)` 를 불러 기준과 견준다.
- 관측 결과: 모든 입력·로캘에서 `diffOutsideFixed(before, after, EXCLUDED)` 가 빈 목록이다(기둥이 다르면 `['pillars']` 가 나와 실패한다). `judgments` 가운데 열쇠가 `EXCLUDED` 밖인 것은 모두 기준과 같다. `timing`(E2·E3)·`yearFortune`·`weekly` 는 따로도 깊은 비교로 같다. 짝마다 `compatSnapshot` 이 기준과 깊은 비교로 같다(궁합 6축). 출처 줄은 스냅숏에 들지 않아 견주지 않는다.

TC-epic-20261115-i2-007·008·009 원문은 `context/TASK-1.md` 3절이다(이 task 에서도 `baseline: green` 보존을 본다).

## 4. 테스트 계획 5절 회귀 보존 (이 task 몫)

- result-expectation-gap 반응 항목 시험: 개수·고르기 순서 단언은 바꾸지 않는다. 고친 판정 때문에 고른 문장 글이 달라진 단언만 이 task 가 대조표 차이로 다시 뽑는다.
- ADR-0019 `selection-base.json`: 판정을 고친 커밋에서 다시 뽑고 차이가 TC-epic-20261115-i2-006 의 `EXCLUDED` 밖에 없어야 한다. 고친 한국어 문장도 문체 위반 0 이다.
- 유형 페이지 시험: 글자를 박은 단언은 기대값만 바꾸고 주소·제목·설명 메타·사이트맵 단언은 그대로다.
- 궁합·그룹·올해·이번 주 운세 시험: 기대값을 고치지 않고 green 이어야 한다. 고쳐야 하면 CR 신호다.
