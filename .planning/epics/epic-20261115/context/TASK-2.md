# TASK-2 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-2 가 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처와 테스트 계획 공통 규칙은 `context/TASK-0a.md` 2·4절, 대조표 규칙은 같은 파일 1절이다. 화면 명세·UXDR 사본은 `brief.md` 4.1~4.3절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0033-judgment-audit-and-solar-terms.md | c52af5fa6089dfda7a3feb1dc91cf3774764df41 |
| decisions/uxdr/0026-fixed-judgment-copy-in-place.md | 7b238bca3de846efbd5d55ddf276e4d406afdf9d |
| epics/epic-20261115/test-plan.md | 1818edaa9cbb5cf6df2c1a66df14fec23f050c39 |
| epics/epic-20261115/ux/screens/UX-epic-20261115-01.md | daa161805cebcaacfafd8635776d18e365082d1b |

## 1. ADR-0033 2.5·2.6·2.8·2.9

원본: ADR-0033 2.5 고치기와 문장 (git_blob `c52af5fa6089dfda7a3feb1dc91cf3774764df41`)

> - `mismatch` 행의 판정 함수만 출처 규칙으로 고친다. `match`·`unverifiable` 행과 범위 밖 판정은 고치지 않는다.
> - 문장 데이터는 지금 자리(`packages/narrate` 의 문장 표, 앱 `i18n`)에서 고친다. `opposite` 문장만 `after` 로 바꿔 쓰고 빼지 않는다(UXDR-0026). 한국어·영어를 함께 고친다. 말투·길이 다듬기는 하지 않는다. 고친 한국어 문장은 ADR-0019 의 문장 규칙(해요체·금지 표현 검사)을 받는다.
> - 판정 값 집합이 바뀌어 새 판정 값이 생기면 그 값에 매인 문장을 대조표 `values` 에 새로 적는다. 판정 값 이름은 `ITEM_KEY_PATTERN` 꼴을 지킨다(REQ-epic-20261115-005).
> - 근거 보기 문장이 고친 규칙과 다르게 말하면 같은 자리의 글만 고친다(행의 `evidence`). 근거 보기 접힘의 꼴은 바꾸지 않는다.
> - 유형 특징 문장의 뜻을 고쳤고 유형 페이지(ADR-0032 문구 파일 `type-pages.ko.ts` 등)가 같은 글을 쓰면 그 글도 `after` 로 따라 바꾸고 주소·제목·설명 메타는 그대로 둔다(PRD 5절). 「뜻이 반대인 문장이 어디에도 없다」 는 6절 `findOppositeSentences` 가 저장소 문구 파일 전체를 훑어 본다.
> - ADR-0019 의 문장 고르기 골든(`selection-base.json`)은 판정이 바뀌어 달라진다. ADR-0026 2.7 과 같이 이 에픽 변경 뒤 커밋에서 다시 뽑고 그 커밋을 `baseCommit` 으로 적는다. 다시 뽑은 차이가 대조표의 고친 판정·고친 문장과 그 값을 입력으로 쓰는 판정 밖에 없는지는 2.7 의 회귀 시험이 본다.

S4a 주: 「새 판정 값이 생기면 대조표 `values` 에 새로 적는다」 는 대조표를 고치는 일이다. 이 task 는 대조표를 고치지 않으므로(task 2절) 새 판정 값이 필요하면 멈추고(`BLOCK_REASON=spec_gap`) 사유에 그 행을 적는다. TASK-0a 가 출처 규칙의 값 집합으로 `values` 를 이미 채웠으면 해당 없다.

원본: ADR-0033 2.6 결과 화면 묶음 (같은 git_blob)

> - 결과 화면의 순서·꼴·문구 틀은 바꾸지 않는다. 결과 읽기는 지금처럼 저장된 출생 입력으로 다시 만든다. 그래서 바꾸기 전에 만든 결과도 바뀐 판정의 문장을 보이고 반응 항목은 지금 규칙(`pickReactionItems`, 앞 3~4개) 그대로 고른다.
> - `assembleResultBody` 가 문장 구획 모델에 묶음 구간(`groupRuns`)을 더한다.
>   - 성격 설명 구획: 본문에 남은 특징 문장(창작자면 반응 항목이 된 앞 n 개를 뺀 나머지, 아니면 전부)의 연속 구간 하나를 `personality_traits` 로 묶는다. 남은 특징 문장이 0개면 묶음이 없다.
>   - 그 밖 문장 구획: `fieldItemOf(source)` 가 `wealth` 인 문장의 연속 구간마다 `wealth_text`, `business` 인 것마다 `business_text` 로 묶는다. 한 판정이 재물과 사업을 함께 말하면 그 판정의 `area` 를 `wealth` 로 적어 `wealth_text` 하나에만 든다(UX-epic-20261115-01 1절). 사업만 말하는 문장이 없는 결과에는 `business_text` 가 없다.
> - 구획 본문을 만드는 서버 컴포넌트가 구간을 `<div data-ux-key="ux.epic_20261115.01.<group>" class="contents">` 로 감싼다. `contents` 라 상자·여백·간격이 바뀌지 않는다. 안의 문장 요소(`section_sentence`)·순서·글은 그대로다. 접힌 동안 본문이 `hidden` 인 지금 규칙(ADR-0016)을 묶음도 따른다.
> - 같은 구획 안에서 같은 묶음의 문장이 떨어져 있으면 구간마다 묶음 하나다. 시험은 같은 Key 의 묶음 전부를 모아 본다.

원본: ADR-0033 2.8 첫 줄 (같은 git_blob)

> - 이벤트 코드는 바꾸지 않는다. `trait_feedback` 은 ADR-0027 대로 반응 저장·값 바꾸기 응답(`saved`)을 받은 뒤 `{ axis: traitAxisOfSource(source), value }` 로 한 번 나가고, `result_view`·`checkout_view`·`purchase_button_click` 도 ADR-0024·0027 그대로다.

원본: ADR-0033 2.9 반환 타입과 기존 시험 (같은 git_blob)

> - HTTP 응답은 바뀌지 않는다. 반응 API·결제 화면·동의 API 그대로다.
> - 반환 타입에 더하는 필수 칸은 없다. `FoldedSectionModel` 문장 갈래의 `groupRuns` 는 선택 칸이고 묶음이 없는 구획에는 넣지 않는다. 성격 설명 구획은 거의 늘 칸이 생기므로 성격 설명 구획 모델을 통째로 견주는 기존 시험(`toEqual`·`toStrictEqual`·스냅숏)은 칸을 넣는 task 가 같은 커밋에서 기존 칸만 견주는 꼴(`toMatchObject`)로 고치고 기대값은 바꾸지 않는다(ADR-0026·0027 2.7 선례).
> - 결과 화면 HTML 을 통째로 견주는 기존 시험(유료 안내 자리 골든 등)은 묶음 `div` 가 성격 설명·재물·직업 구획 본문 안에만 들어 그 밖 자리는 그대로다. 구획 본문 HTML 을 통째로 견주는 시험이 있으면 같은 task 가 묶음을 뺀 비교로 고친다.
> - 판정이 바뀌어 기대 문장·유형이 달라지는 기존 시험(결과 문장 단언, ADR-0019 골든, 반응 항목 글)은 칸 추가가 아니라 이 에픽의 동작 변경이다. 판정을 고치는 task 가 대조표의 고친 판정·고친 문장에서 나온 차이만 다시 뽑고, 그 밖 차이가 있으면 멈춘다(2.7).

S4a 주: 「같은 task 가 고친다」 는 엔지니어 소유 시험(`apps/web/**/__tests__/`·`packages/*/src/__tests__/`·`apps/web/server/results/__fixtures__/`)에만 적용한다. 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유라 스냅숏이면 `owns.qa.snapshots` 규칙(task N절)을, 스냅숏이 아니면 `needs_test_fix` 를 따른다. S4a 가 본 epic root 에서 구획 본문 HTML 을 통째로 견주는 골든은 `test/acceptance/fortune-calendar/__golden__/*.result.html`·`*.closed.html`(`toMatchFileSnapshot`)과 `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 이다.

## 2. UXDR-0026 결정과 화면 명세 Key

원본: UXDR-0026 2절 (git_blob `7b238bca3de846efbd5d55ddf276e4d406afdf9d`)

> **결정**: 고친 판정의 문장은 결과 화면에서 지금 그 문장이 있는 자리에 글만 바꿔 넣고, 판정이 바뀌었다는 안내를 두지 않으며, 시험이 찾을 손잡이로 모양 없는 묶음 요소 셋만 더한다.

원본: UX-epic-20261115-01 4절 (git_blob `daa161805cebcaacfafd8635776d18e365082d1b`)

> | 요소 | UXKEY | 동작 |
> |---|---|---|
> | 성격 특징 묶음 | uxkey:ux.epic_20261115.01.personality_traits | 정적. 성격 설명 구획 본문 안. 결과를 만든 브라우저는 반응 항목으로 옮긴 앞 3~4개를 뺀 나머지, 다른 브라우저는 전부를 담는다. 모양을 더하지 않는다 |
> | 재물 문장 묶음 | uxkey:ux.epic_20261115.01.wealth_text | 정적. 재물 판정 값에 매인 문장이 지금 있는 구획 본문 안에서 그 문장들을 감싼다 |
> | 사업 문장 묶음 | uxkey:ux.epic_20261115.01.business_text | 정적. 사업만 말하는 문장이 지금 있는 구획 본문 안에서 그 문장들을 감싼다. 그런 문장이 없는 결과에는 없다 |

## 3. TC 원문

원본: test-plan.md 2절 (git_blob `1818edaa9cbb5cf6df2c1a66df14fec23f050c39`)

> ### TC-epic-20261115-002 성격 판정 값이 출처 골든과 같고 뜻이 반대인 특징 문장이 0개이며 대조 불가 판정은 바꾸기 전과 같다
> verifies: AC-epic-20261115-002; oracle: golden
>
> - 전제: 성격 행이 하나 이상이다. `readJudgmentGolden()` 에서 `system` 이 성격 행의 것인 케이스. 머리 단언: `verdict` 가 `match`·`mismatch` 인 성격 행마다 그 행 `values` 의 값마다 `expectedValue` 가 그 값인 케이스가 하나 이상이고, 그 행에 `boundary` 가 `below`·`above` 인 케이스가 각각 하나 이상이며, 모든 케이스의 `handComputation` 이 비어 있지 않다.
> - 동작: 케이스마다 로캘 `ko`·`en` 으로 `judgmentValueOf(system, input, locale, R0)` 를 부른다. 성격 행의 값마다 `sentencesForValue(system, value, locale)` 를 읽는다. `findOppositeSentences(<저장소 루트>)` 를 부른다. `verdict` 가 `unverifiable` 인 성격 행마다 위 케이스 입력과 `REGRESSION_FIXTURE_INPUTS` 입력으로 `judgmentValueOf` 와 `unverifiableBaseline(system, input)` 을 부른다. 스캐너가 실제로 찾는지 보려고 `oppositeSentences(JUDGMENT_AUDIT)` 가 비어 있지 않으면 그 첫 문장의 `before` 글을 담은 `.ts` 파일 하나만 둔 임시 디렉터리로 `findOppositeSentences` 를 한 번 더 부른다.
> - 관측 결과: 모든 케이스·로캘에서 판정 값이 `expectedValue` 와 같다. 성격 행의 값마다 `sentencesForValue` 가 그 값의 `AuditSentence` 가운데 `opposite` 가 true 인 문장의 `before` 글을 하나도 담지 않는다. 실제 저장소 스캔의 결과 가운데 `system` 이 성격 행의 것인 항목이 0개다. 임시 디렉터리 스캔은 1건이다(대조표에 반대 문장이 없으면 이 단언을 건너뛰고 출력에 `no opposite sentence` 한 줄을 남긴다). 대조 불가 행은 `unverifiableBaseline` 이 null 이 아니고(null 이면 기준 덤프에 그 입력이 없다는 뜻이라 실패) 판정 값이 그 값과 같다.
>
> ### TC-epic-20261115-003 재물·사업 판정 값이 출처 골든과 같고 뜻이 반대인 문장이 0개다
> verifies: AC-epic-20261115-003; oracle: golden
>
> - 전제: `area` 가 `wealth` 인 행이 하나 이상이다(재물과 사업을 함께 말하는 판정은 `wealth`, ADR-0033 6절). TC-epic-20261115-002 와 같은 머리 단언을 재물·사업 행에 건다.
> - 동작: TC-epic-20261115-002 의 동작을 재물·사업 행과 그 케이스로 한다.
> - 관측 결과: TC-epic-20261115-002 의 관측을 재물·사업 행으로 본다. 모든 케이스·로캘에서 판정 값이 `expectedValue` 와 같고, 값마다 `sentencesForValue` 가 반대 문장의 `before` 글을 담지 않으며, 저장소 스캔에서 `system` 이 재물·사업 행의 것인 항목이 0개다. 대조 불가 재물·사업 행은 판정 값이 `unverifiableBaseline` 과 같다(REQ-epic-20261115-003 「대조할 수 없는 판정은 바꾸기 전 규칙」).
>
> ### TC-epic-20261115-004 바꾸기 전에 만든 결과를 열면 고친 판정의 문장이 골든 판정 값의 문장이고 반응 항목이 특징 문장 앞 3~4개다
> verifies: AC-epic-20261115-004; oracle: integration
>
> - 전제: 바꾸기 전 결과 픽스처 L. 머리 단언: L 이 비어 있지 않고 행마다 `system` 이 `FIXED_JUDGMENT_SYSTEMS` 안이며 `beforeValue` 가 그 `goldenCaseId` 케이스의 `expectedValue` 와 다르다. 로캘 `ko`·`en`.
> - 동작: L 의 결과마다 로캘마다 `observeFixedJudgmentScreen({ resultId, locale, creator: false })`(다른 브라우저 S)와 `creator: true`(결과를 만든 브라우저 C)를 부른다. 기대 글 집합 `want = sentencesForValue(system, expectedValue, locale)`, 옛 글 집합 `old = sentencesForValue(system, beforeValue, locale)` 에서 `want` 에 든 글을 뺀 것을 만든다. 볼 묶음 `G` 는 성격 행이면 S 의 `personalityTraits`, 재물·사업 행이면 S 의 `wealthTexts ∪ businessTexts` 다.
> - 관측 결과: `G` 의 글 가운데 `want` 에 든 것이 하나 이상이고 `old` 에 든 것이 0개다(접힌 구획 본문까지 읽는다, ADR-0033 6절). C 의 `reactionItems` 길이가 3 이상 4 이하이고, C 의 `reactionItems` 글을 차례로 이은 뒤 C 의 `personalityTraits` 를 이은 목록이 S 의 `personalityTraits` 와 같다(반응 항목이 특징 문장 앞에서부터 고른 것). 성격 행이면 C 의 `reactionItems` 글과 `personalityTraits` 에도 `old` 글이 0개다.
>
> ### TC-epic-20261115-005 결정성 시험과 32 유형 시험이 통과하고 소축 ID·유형 키 집합이 바꾸기 전과 같으며 반응 항목 키가 기존 꼴이다
> verifies: AC-epic-20261115-005; oracle: integration; baseline: green
>
> - 전제: 골든 `axes-keys.json`(시험 작성 task 가 epic root 가 갈라진 main 커밋의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 뽑아 커밋, 머리 칸 `source_commit`). `sample = syntheticSample604()` 의 길이가 604 이고 id 가 서로 다른지 먼저 단언한다.
> - 동작: `countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 성별을 지운 표본으로 같은 호출을 한다(e2-e3-54-23 TC-e2-e3-54-23-033 과 같은 셈). `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)` 를 부른다. 표본 앞 20명과 `judgment-golden.json` 입력마다 `computeAxes(input)` 를 두 번 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다. `judgment-golden.json` 입력과 L 입력마다 `buildResultReading(input, 'ko', R0)` 에 `pickReactionItems` 를 적용하고 `itemKeyOf` 로 항목 키를 낸다.
> - 관측 결과: 두 `countTypeChanges` 의 `changed` 가 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 각각 `TYPE_KEYS` 와 같은 크기 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes` 결과가 깊은 비교로 같다. `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)가 중복 없이 골든 목록과 같은 집합이다(더한 것·빠진 것 0). 모든 항목 키가 `ITEM_KEY_PATTERN` 에 맞는다. 실패 메시지에 바뀐 id·빠진 유형 키·꼴이 틀린 항목 키를 싣는다.
>
> ### TC-epic-20261115-006 기둥이 같은 픽스처에서 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 바꾸기 전과 같다
> verifies: AC-epic-20261115-006; oracle: golden; baseline: green
>
> - 전제: 회귀 기준 `REGRESSION_BASE_PATH`(시험 작성 task 가 epic root 가 갈라진 main 커밋에서 `dump-judgment-regression` 으로 뽑아 커밋, `baseCommit`·`referenceTime` 칸). 머리 단언: (가) `REGRESSION_FIXTURE_INPUTS` 가 성별 있음·없음과 출생 시각 있음·없음의 네 조합을 각각 하나 이상 담고 `judgment-golden.json` 의 입력을 모두 담는다. (나) `REGRESSION_PAIRS` 가 셋 이상이다. (다) `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS` 에서 `'pillars'`(기둥 행)를 뺀 system 이 모두 성격 행이나 재물·사업 행의 것이다(궁합·올해·이번 주·다른 분야·E2·E3 판정이 고친 값을 읽으면 ADR-0033 2.7 의 CR 신호라 실패). 기둥 행은 이 단언의 대상이 아니다. 기둥 수리(REQ-epic-20261115-001)로 `mismatch` 가 되는 것이 정상이고 기둥이 다른 입력은 아래 비교에서 빠진다. (라) `diffOutsideFixed` 가 거짓 통과하지 않는지: 기준 스냅숏 하나의 `yearFortune` 글만 바꾼 사본과 견주면 빈 목록이 아니다. (마) 제외 범위: `AUDIT_SAME_PILLARS = JUDGMENT_AUDIT.filter(r => r.area !== 'pillars')`, `EXCLUDED = [...fixedSystems(AUDIT_SAME_PILLARS), ...dependentSystems(AUDIT_SAME_PILLARS)]` 이다. `EXCLUDED` 가 `[...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]` 의 부분집합인지 먼저 단언한다(ADR-0033 2.7 이 허용한 제외 범위보다 넓지 않다). 까닭: 기둥 행이 `mismatch` 면 기둥을 읽는 성격·재물·사업 행이 거의 모두 `DEPENDENT_SYSTEMS` 에 들어 그대로 제외하면 `match`·`unverifiable` 행이 바뀐 것을 이 TC 가 보지 못한다. 기둥이 같은 입력에서는 기둥 수리가 어떤 값도 바꾸지 않으므로 기둥으로만 이어진 행은 제외하지 않고 견준다. (바) 문장만 고친 행: `REWRITTEN` 은 `oppositeSentences(JUDGMENT_AUDIT)` 의 system 가운데 `EXCLUDED` 밖이고 기둥 행이 아닌 것이다. `match`·`unverifiable` 행이라도 뜻이 반대인 문장은 REQ-epic-20261115-002·003 대로 `after` 로 바뀌므로 글만 따로 본다.
> - 동작: 입력·로캘(`ko`·`en`)마다 `regressionSnapshot(input, locale, referenceTime)` 를 불러 기준 스냅숏과 견준다. 짝마다 `compatSnapshot(a, b, locale, referenceTime)` 를 불러 기준과 견준다.
> - 관측 결과: 기준과 `pillars` 가 같은 입력마다 `diffOutsideFixed(before, after, [...EXCLUDED, ...REWRITTEN])` 가 빈 목록이다. 그런 입력에서 `REWRITTEN` 행은 따로 본다: `sections` 가운데 그 system 의 항목이 기준과 개수·차례·`system`·`verdict`·`slot` 이 같고 `text` 는 기준 글과 같거나, 대조표에서 같은 system·같은 로캘·`before` 가 기준 글인 `opposite` 문장의 `after` 다. 그 행의 `subAxis` 가 있으면 `subAxes[subAxis]` 가 기준과 같고, `subAxis` 가 null 인 성격 행(유형 판정)이 `REWRITTEN` 에 있으면 `typeKey` 가 기준과 같다. 그런 입력의 `timing`(E2·E3)·`yearFortune`·`weekly` 는 따로도 깊은 비교로 같다. 두 입력의 기둥이 모두 같은 짝마다 `compatSnapshot` 이 기준과 깊은 비교로 같다. 기둥이 같은 입력이 하나 이상이고 견준 짝이 하나 이상이다(없으면 실패). 기둥이 다른 입력 수를 출력에 한 줄 남긴다(기준이 아니다).
>
> ### TC-epic-20261115-007 고친 판정의 반응 항목에서 맞다를 저장하면 trait_feedback 이 고친 축 값으로 1건 나가고 출생 입력 값이 없다
> verifies: AC-epic-20261115-007; oracle: widget; observes: EVT-epic-20261115-01; baseline: green
>
> - 전제: GA4 대역(동의 허용). 머리 단언: `FIXED_TRAIT_AXES` 가 비어 있지 않고 `TRAIT_AXES` 의 부분집합이며 `E2`·`E3` 를 담지 않는다. L 의 결과마다 `observeFixedJudgmentScreen({ resultId, locale: 'ko', creator: true })` 를 불러 `reactionItems` 가운데 `axis` 가 `FIXED_TRAIT_AXES` 안인 항목이 있는 첫 결과 r 과 그 항목 i 를 고른다(없으면 실패, ADR-0033 2.8 상류 확인 요청 신호). r 의 출생 입력을 `seedLegacyResults` 반환값에서 읽는다.
> - 동작: 결과를 만든 브라우저 문맥에서 `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더하고, `ux.result_expectation_gap.03.reaction_text` 글이 i 의 글인 항목의 `reaction_yes` 를 누른 뒤 그 항목의 `reaction_saved` 가 보일 때까지 기다린다.
> - 관측 결과: `trait_feedback` 이벤트가 정확히 1건이고 `axis` 가 i 의 `axis` 이며 `FIXED_TRAIT_AXES` 안이고 `value` 가 `yes` 다. 사용자 정의 매개변수 키가 정확히 `axis`·`value` 다. 모든 이벤트의 매개변수 값 가운데 r 의 생년월일(`YYYY-MM-DD`·`YYYYMMDD` 꼴)·성별 값·출생 시각(`HH:mm`)·출생지·결과 아이디와 같은 값이 0개다.
>
> ### TC-epic-20261115-008 바꾸기 전 결과의 한국어 결과 화면과 luck-deep 결제 화면을 열면 result_view 와 checkout_view 가 각 1건 나간다
> verifies: AC-epic-20261115-008; oracle: widget; observes: EVT-epic-20261115-02, EVT-epic-20261115-03; baseline: green
>
> - 전제: GA4 대역(동의 허용). L 의 첫 결과 r. 결과를 만든 브라우저 문맥.
> - 동작: `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더한다. `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. 그 주소의 결제 화면을 ADR-0012 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId: r, locale: 'ko', renderCountry: 'KR', store: new MemoryPurchaseStore(), opener, startCalls })` 로 렌더한다(`opener` 는 호출을 기록하는 대역, epic-20261102 테스트 계획 1절 「결제 흐름」 과 같다).
> - 관측 결과: `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다. 이벤트가 `result_view` 1건과 `checkout_view` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `checkout_view` 는 `product` 하나이며 값이 `luck-deep` 이다(analytics-spec EVT-epic-20261115-02·03, 앞 에픽 정의 그대로).
>
> ### TC-epic-20261115-009 luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 1건 나간다
> verifies: AC-epic-20261115-008; oracle: widget; observes: EVT-epic-20261115-04; baseline: green
>
> - 전제: TC-epic-20261115-008 과 같은 문맥과 결제 화면 렌더. GA4 대역(동의 허용).
> - 동작: 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다.
> - 관측 결과: `purchase_button_click` 이 1건이고 사용자 정의 매개변수가 `product` 하나이며 값이 `luck-deep` 이다. `opener` 대역이 1번 불렸다. 이 TC 는 AC-epic-20261115-008 의 결제 화면 문맥에서 MET-epic-20261115-02 해석용 이벤트(analytics-spec EVT-epic-20261115-04)가 지금 정의 그대로인지 본다. 결제 완료는 보지 않는다.

S4a 주: 시험 파일은 TC-002·003 `test/acceptance/epic-20261115/judgments.test.ts`, TC-004 `integration_test/acceptance/epic-20261115/result-screen.test.ts`, TC-005 `integration_test/acceptance/epic-20261115/structure.test.ts`, TC-006 `test/acceptance/epic-20261115/regression.test.ts`, TC-007~009 `test/acceptance/epic-20261115/events.test.tsx` 다(모두 TASK-0d 작성). 「시험 작성 task」 는 TASK-0d 이고 회귀 기준만 TASK-0a 가 뽑았다.

## 4. 테스트 계획 5절 회귀 보존 (이 task 와 닿는 것)

원본: test-plan.md 5절 (같은 git_blob)

> - e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035)와 결정성 TC 는 단언을 바꾸지 않고 green 이어야 한다(AC-epic-20261115-005).
> - result-expectation-gap 반응 항목 시험: 반응 항목은 성격 특징 문장 앞 3~4개 그대로다. 개수·고르기 순서 단언은 바꾸지 않는다. 고친 판정 때문에 고른 문장 글이 달라진 단언만 판정을 고치는 task 가 대조표 차이로 다시 뽑는다(ADR-0033 2.9).
> - ADR-0019 문장 고르기 골든(`selection-base.json`)과 문체 시험: 판정을 고치는 PR 안에서 다시 뽑고, 기둥이 같은 입력에서 차이가 TC-epic-20261115-006 의 `EXCLUDED` 와 고친 문장(`before` → `after`) 밖에 없어야 한다(그 TC 와 같은 기준). 고친 한국어 문장도 문체 위반 0 이다.
> - 성격 설명 구획 모델을 통째로 견주는 기존 시험은 `groupRuns` 칸을 넣는 task 가 `toMatchObject` 로 바꾸고 기대값은 바꾸지 않는다(ADR-0033 2.9). 유료 안내 자리 골든 등 결과 화면 HTML 시험은 묶음 `div` 밖이 그대로라 기대값을 고치지 않고 green 이어야 한다.
> - epic-20261102·e2-e3-54-23 GA4·동의 시험: 이벤트 이름·매개변수·세는 시점이 바뀌지 않는다(TC-epic-20261115-007~009).
> - 유형 페이지(type-intro-pages-32) 시험: 유형 특징 문장 글이 대조표 `after` 로 따라 바뀔 수 있다. 글자를 박은 단언은 기대값만 바꾸고 주소·제목·설명 메타·사이트맵 단언은 그대로다(PRD 5절).
> - 궁합·그룹·올해·이번 주 운세 시험: 기대값을 고치지 않고 green 이어야 한다. 고쳐야 하면 TC-epic-20261115-006 과 같은 CR 신호다.

S4a 주: 위 「판정을 고치는 task 가 다시 뽑는다」 가 인수 시험 경로(QA 소유) 안이면 이 task 는 고치지 않는다. 스냅숏이면 task N절 「렌더 스냅숏」, 그 밖이면 `needs_test_fix` 로 목록을 넘긴다.
