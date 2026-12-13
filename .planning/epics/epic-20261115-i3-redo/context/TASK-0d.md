# context TASK-0d — 인수 시험이 따르는 TC 원문 사본

워커는 Product 저장소를 읽지 못한다. 아래 사본은 S4a 입력 매니페스트의 승인본에서 글자 그대로 옮겼다. 시험 도움 시그니처는 `context/TASK-0a.md` 2절(ADR-0063 6절 사본)과 5절(지금 Source 이름)을 본다.

| 원본 | git_blob |
|---|---|
| Product `epics/epic-20261115-i3-redo/test-plan.md` | 668902c064297b868a9c7d8d361f65859e5270a4 |
| Product `decisions/adr/0063-saju-judgment-value.md` | 0b4bbd4b1d3b537c08d2b5573d9d306d6d6643b5 |
| Product `epics/epic-20261115-i3-redo/analytics-spec.md` | 9d8da938b0b280eec2839a57fcd8b324e116b511 |
| Product `epics/epic-20261115-i3-redo/ux/keys.md` | 581fbdcd669ec2fbea0e29575247ac0175b81ab5 |

## 1. 테스트 계획 1절 사본(공통 규칙)

원본: Product `epics/epic-20261115-i3-redo/test-plan.md` (git_blob 668902c064297b868a9c7d8d361f65859e5270a4)

코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261115-i3-redo-001 출처를 정한 성격 소축의 사주 판정 값이 문헌 골든과 같다', ...)`. 테스트 태그에는 두지 않는다.

| oracle | 이 계획에서의 뜻 |
|---|---|
| golden | 커밋한 JSON(대조 task 가 문헌 출처 규칙으로 손으로 센 `judgment-golden.json`, 기준 task 가 `JUDGMENT_BASE_COMMIT` 판정 코드로 뽑은 `judgment-regression-base.json`·`sentence-table-base.json`·`judgment-rule-source-base.json`)과 지금 판의 값·글을 그대로 견준다. 픽셀 비교는 하지 않는다 |
| integration | Node 환경에서 엔진 함수·시험 도움 모듈·결과 페이지 시험 진입점을 부르고 반환값과 서버 렌더 HTML(`jsdom` 으로 읽어 `[data-ux-key="..."]` 로 찾음), 임시 디렉터리 사본을 본다 |
| widget | jsdom 에서 결과 화면·결제 화면을 `@testing-library/react` 로 렌더하고 누른 뒤 `[data-ux-key="..."]` 와 GA4 대역 호출 목록을 본다 |

공통 규칙:

- 파일: TC 하나에 시험 파일 하나다. 파일 머리 단언이 다른 TC 를 소유한 task 의 값을 끌어들이지 않게 하려는 것이다(체크리스트 plan-qa-07, ADR-0063 N절 「S4a 계획에 남기는 것」).
- Key: 이 증분은 새 Key 가 없고 2증분 Key `ux.epic_20261115_i2.01.` 아래 여덟을 글자 그대로 쓴다(keys.md 2절, UXDR-0058). 테스트는 레지스트리 값(`uxkey:` 를 뗀 값)을 상수로 둔다. 출처 줄 Key 를 찾는 파일(TC-003)의 머리에서만 `sourceNoteUxKey('source_note')` 등 다섯이 같은 문자열을 내고 `AUDIT_SYSTEM_ATTR` 가 `'data-audit-system'` 인지 단언한다. 이 두 심볼은 2증분 코드에 이미 있다(ADR-0063 6절 머리 목록). 기존 요소는 원래 Key 를 쓴다: 반응 항목 글 `ux.result_expectation_gap.03.reaction_text`, 맞다 `…03.reaction_yes`, 저장됨 `…03.reaction_saved`, 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 화면 상품 이름 `ux.epic_20261104.04.product_name`, 결제 버튼 `ux.open_to_unlock.04.pay_button`(keys.md N절).
- 대조표와 목록: 「범위 안 행」 은 `IN_SCOPE_SYSTEMS`(`area` 가 `personality`·`wealth`·`business`), 「성격 행」 은 그 가운데 `area === 'personality'`, 「재물·사업 행」 은 `area` 가 `wealth`·`business` 인 행이다. 「대상 판정」 은 `TARGET_SYSTEMS`(`source.kind === 'literature'`), 「출처 없음 행」 은 범위 안 행 가운데 `source.kind === 'none'`, 「고친 판정」 은 `FIXED_SYSTEMS`(ADR-0063 2.2 의 넓힌 정의: `mismatch` 이거나 `opposite` 문장이 있는 대상 판정), 「그 값을 입력으로 쓰는 판정」 은 `DEPENDENT_SYSTEMS`, 「대상 판정 축」 은 `TARGET_TRAIT_AXES` 다(ADR-0063 2.2·2.4·6절, ADR-0040 2.3). 테스트는 목록을 손으로 적지 않고 이 상수에서 읽고, 쓰는 파일 머리에서 그 상수가 끌어내는 함수(`inScopeSystems`·`targetSystems`·`fixedSystems`·`dependentSystems`)를 `JUDGMENT_AUDIT` 에 적용한 값과 같은지 먼저 단언한다.
- 두 판정 값: 「사주 판정 값」 은 `sajuJudgmentValueOf(system, input)`, 「화면 판정 값」 은 `judgmentValueOf(system, input, locale, R0)` 다(ADR-0063 2.1·6절, ADR-0040 6절). 골든 `expected` 와 견주는 것은 늘 사주 판정 값이다. 화면 판정 값은 결과 화면 문장과 회귀 비교에만 쓴다.
- 지원 언어 판: `ko`·`en`. `en` 결과 화면이 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다(2증분 테스트 계획 1절과 같다).
- 기준 시각: `R0 = new Date('2026-12-13T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 기준 task 는 회귀 기준을 `referenceTime` R0 로 뽑는다. 사주 판정 값은 시계를 읽지 않으므로(ADR-0063 2.1) 골든 셈은 기준 시각에 기대지 않는다. 테스트는 `TZ` 를 정하지 않는다(ADR-0063 7절).
- 결과 화면 문맥: 결과 페이지는 ADR-0012 시험 진입점 `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })` 로 렌더한다. 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 한 문맥, 「다른 브라우저」 는 null 을 내게 한 문맥이다. 저장소는 기존 대역 `sqliteD1()` 이다. `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다. 픽스처 입력으로 새 결과를 만들 때는 지금 결과 저장 경로(ADR-0016 의 결과 만들기 서버 함수, 이름은 시험 작성 task 가 지금 이름으로 쓴다)를 `sqliteD1()` 에 부른다.
- 바꾸기 전 결과 픽스처 L: `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)` 가 넣은 결과들이다. 기준 task 가 `JUDGMENT_BASE_COMMIT`(이 증분 epic root) 판정 코드로 `judgment-golden.json` 케이스 가운데 골라 결과를 만들고 행을 덤프한다(ADR-0063 2.5). 덤프 행마다 `goldenCaseId`·`system`·`beforeValue`(그 커밋의 화면 판정 값)를 함께 적는다. 고르는 조건: (가) 고친 판정이 있으면 `FIXED_SYSTEMS` 의 행마다 바꾼 판에서 화면 판정 값이 바뀔 것으로 대조표·골든이 가리키는 케이스 하나 이상(AC-epic-20261115-i3-redo-003 「화면 판정 값이 바뀌는 픽스처 하나 이상」), (나) 결과를 만든 브라우저의 반응 항목에 `TARGET_TRAIT_AXES` 축 항목이 드는 케이스가 골든에 있으면 그 가운데 하나 이상, (다) 재물·사업 대상 판정이 있으면 그 케이스 하나 이상.
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 「사용자 정의 매개변수」 다(ADR-0024).
- 반응 요청: 반응을 누르는 TC 는 전역 `fetch` 를 `POST /api/result-reactions` 를 ADR-0017 `handleReactionRequest` 로 넘기는 대역으로 바꾼다(저장소 `sqliteD1()`, 결과를 만든 브라우저 쿠키).
- 실패 메시지: 목록이 비어 TC 를 세울 수 없을 때(예: 그 영역 대상 판정 0개, 대상 판정 축 반응 항목이 든 픽스처 0개)는 건너뛰지 않고 실패하며 메시지에 그 사실을 싣는다. PRD N절 「대상 판정이 0개일 때」 와 hypothesis 3절이 그 경우 그 AC 가 설 수 없다고 정했고 이 실패가 허브에 알리는 신호다.

## 2. 테스트 계획 2절 사본(TC 아홉)

원본: 같은 파일.

### TC-epic-20261115-i3-redo-001 출처를 정한 성격 소축의 사주 판정 값이 문헌 골든과 같고 출처 없음 성격 소축은 바꾸기 전 사주 판정 값 그대로다
verifies: AC-epic-20261115-i3-redo-001; oracle: golden

- 전제: `readJudgmentGolden()` 의 케이스. 머리 단언(AC-epic-20261115-i3-redo-001, ADR-0063 2.2·2.5·6절): (가) `IN_SCOPE_SYSTEMS`·`TARGET_SYSTEMS` 가 각각 `inScopeSystems(JUDGMENT_AUDIT)`·`targetSystems(JUDGMENT_AUDIT)` 와 같다. (나) 모든 케이스의 `basis` 가 `'saju'` 다. (다) 성격 행 가운데 대상 판정이 하나 이상이다. 0개면 메시지 「성격 대상 판정 0개(PRD N절, AC-epic-20261115-i3-redo-001 이 설 수 없음)」 로 실패한다. (라) 대상 성격 행마다 그 행 `values` 의 값마다 `expected` 가 그 값인 케이스가 하나 이상이고, `boundary` 가 `below`·`above` 인 케이스가 각각 하나 이상이며, 모든 케이스의 `handComputation` 이 비어 있지 않다. (마) `REGRESSION_FIXTURE_INPUTS` 가 `judgment-golden.json` 의 입력을 모두 담는다(같은 입력을 깊은 비교로 찾고 그 id 를 쓴다).
- 동작: 대상 성격 행의 골든 케이스마다 `sajuJudgmentValueOf(system, input)` 를 두 번 부른다. 출처 없음 성격 행마다 `REGRESSION_FIXTURE_INPUTS` 입력마다 `sajuJudgmentValueOf` 와 `baseSajuJudgmentValue(system, inputId)` 를 부른다. 사주 판정 값의 정의와 바꾸기 전 기준 읽기는 ADR-0063 2.1·2.5·6절이다.
- 관측 결과: 모든 대상 성격 케이스에서 사주 판정 값이 `expected` 와 같다(다른 픽스처 0개). 같은 입력의 두 호출 값이 같다. 출처 없음 성격 행은 `baseSajuJudgmentValue` 가 null 인 입력이 없고(null 이면 기준 덤프에 그 입력이 없어 실패) 모든 입력에서 사주 판정 값이 `baseSajuJudgmentValue` 와 같다(REQ-epic-20261115-i3-redo-001 「출처를 정하지 못한 소축은 바꾸기 전 사주 규칙」). 실패 메시지에 행 열쇠·케이스 id·기대·실제를 싣는다.

### TC-epic-20261115-i3-redo-002 출처를 정한 재물·사업 소축의 사주 판정 값이 문헌 골든과 같고 출처 없음 재물·사업 소축은 바꾸기 전 사주 판정 값 그대로다
verifies: AC-epic-20261115-i3-redo-002; oracle: golden

- 전제: TC-epic-20261115-i3-redo-001 과 같은 머리 단언 (가)·(나)·(마)를 걸고 (다)·(라)를 재물·사업 행에 건다(AC-epic-20261115-i3-redo-002, ADR-0063 2.1·2.5). 재물·사업 행이 영역 행이면 그 행 하나를 한 판정으로 본다(ADR-0063 2.1 둘째 줄). 재물·사업 대상 판정이 0개면 메시지 「재물·사업 대상 판정 0개(PRD N절, AC-epic-20261115-i3-redo-002 가 설 수 없음)」 로 실패한다.
- 동작: TC-epic-20261115-i3-redo-001 의 동작을 재물·사업 행과 그 케이스로 한다(ADR-0063 6절 `sajuJudgmentValueOf`·`baseSajuJudgmentValue`).
- 관측 결과: 모든 대상 재물·사업 케이스에서 사주 판정 값이 `expected` 와 같고 두 호출 값이 같다. 출처 없음 재물·사업 행은 모든 입력에서 사주 판정 값이 `baseSajuJudgmentValue` 와 같다(REQ-epic-20261115-i3-redo-002). 실패 메시지에 행 열쇠·케이스 id·기대·실제를 싣는다.

### TC-epic-20261115-i3-redo-003 바꾸기 전에 만든 결과를 열면 새로 만든 결과와 같은 문장과 반응 항목을 보이고 대상 판정 근거 보기에 문헌 이름이 보인다
verifies: AC-epic-20261115-i3-redo-003; oracle: integration

- 전제: 바꾸기 전 결과 픽스처 L. 머리 단언(AC-epic-20261115-i3-redo-003, ADR-0063 2.5·2.7): (가) L 이 비어 있지 않고 행마다 `goldenCaseId` 가 `judgment-golden.json` 에 있고 `system` 이 `IN_SCOPE_SYSTEMS` 안이다. (나) `FIXED_SYSTEMS` 가 `fixedSystems(JUDGMENT_AUDIT)` 와 같고, 비어 있지 않으면 L 에 `system` 이 `FIXED_SYSTEMS` 안이고 바꾼 판의 화면 판정 값 `judgmentValueOf(system, input, 'ko', R0)` 가 `beforeValue` 와 다른 행이 하나 이상이다(비어 있으면 이 단언은 없고 출력에 `no fixed judgment` 한 줄을 남긴다). (다) `TARGET_SYSTEMS` 가 비어 있지 않으면 L 에 `system` 이 대상 판정인 행이 하나 이상이다. (라) 1절 공통 규칙의 출처 줄 Key 단언. 로캘 `ko`·`en`.
- 동작: L 의 결과 r 마다 같은 출생 입력으로 새 결과 r' 를 만든다. 로캘마다 r 과 r' 에 `observeFixedJudgmentScreen({ resultId, locale, creator: false })`(다른 브라우저 S·S')와 `observeSourceNotes({ resultId, locale, creator: false })` 를 부르고, r 과 r' 에 `observeFixedJudgmentScreen({ resultId, locale, creator: true })`(결과를 만든 브라우저 C·C')를 부른다. r 의 서버 렌더 HTML 에서 `[data-ux-key="ux.epic_20261115_i2.01.source_note"][data-audit-system="<행 열쇠>"]` 의 글을 읽는다. 고친 판정 행(화면 판정 값이 `beforeValue` 와 다름)이면 `want = sentencesForValue(system, <바꾼 판 화면 판정 값>, locale)` 와 `old = sentencesForValue(system, beforeValue, locale)` 에서 `want` 에 든 글을 뺀 것을 만든다. 볼 묶음 `G` 는 성격 행이면 S 의 `personalityTraits`, 재물·사업 행이면 S 의 `wealthTexts ∪ businessTexts` 다. 결과를 열 때마다 저장된 출생 입력으로 다시 계산한다는 전제는 ADR-0063 2.7(ADR-0016)이고 출처 줄 꼴은 UXDR-0058·UX-epic-20261115-i3-redo-01 2절이다.
- 관측 결과: S 의 `personalityTraits`·`wealthTexts`·`businessTexts` 가 S' 의 것과 각각 차례까지 같다(접힌 구획 본문까지 읽는다). C 의 `reactionItems` 글이 C' 의 것과 차례까지 같고 길이가 3 이상 4 이하이며, C 의 `reactionItems` 글을 차례로 이은 뒤 C 의 `personalityTraits` 를 이은 목록이 S 의 `personalityTraits` 와 같다(특징 문장 앞에서부터 3~4개). r 의 출처 줄 목록이 r' 의 것과 같다. L 행의 `system` 이 대상 판정이면 r 의 출처 줄 가운데 그 행 열쇠인 줄의 `title` 이 그 로캘 `source.title` 글을 담고 `gist` 가 그 로캘 `source.gist` 글을 담으며 `selfInterpretation` 이 null 이고, 그 줄 글이 이름표(`ko` 「따른 문헌」, `en` 「Source」)를 담는다. 고친 판정 행이면 `G` 에 `want` 글이 하나 이상이고 `G` 와 C 의 `reactionItems` 글에 `old` 글이 0개다. 실패 메시지에 결과 아이디·로캘·행 열쇠·다른 글을 싣는다.

### TC-epic-20261115-i3-redo-004 결정성 시험과 32 유형 시험이 통과하고 소축 ID·유형 키 집합이 바꾸기 전과 같으며 반응 항목 키가 기존 꼴이다
verifies: AC-epic-20261115-i3-redo-004; oracle: integration; baseline: green

- 전제: 골든 `axes-keys.json`(시험 작성 task 가 `JUDGMENT_BASE_COMMIT` 의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 뽑아 커밋, 머리 칸 `source_commit`). 머리 단언: `axes-keys.json` 의 `source_commit` 이 `JUDGMENT_BASE_COMMIT` 과 같다. `sample = syntheticSample604()` 의 길이가 604 이고 id 가 서로 다르다. 시험 도움은 ADR-0026 6절, 견줄 기준 커밋은 ADR-0063 2.5·2.6 이다(AC-epic-20261115-i3-redo-004).
- 동작: `countTypeChanges(sample, BOUNDARY_REFERENCE_TIMES)` 와 성별을 지운 표본으로 같은 호출을 한다. `coverage = typeKeyCoverage(sample)` 와 `typeCoveragePasses(coverage)` 를 부른다. 표본 앞 20명과 `judgment-golden.json` 입력마다 `computeAxes(input)` 와 범위 안 행마다 `sajuJudgmentValueOf(system, input)` 를 두 번 부른다. 지금 판의 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 읽는다. `judgment-golden.json` 입력과 L 입력마다 `buildResultReading(input, 'ko', R0)` 에 `pickReactionItems` 를 적용하고 `itemKeyOf` 로 항목 키를 낸다(ADR-0063 2.6).
- 관측 결과: 두 `countTypeChanges` 의 `changed` 가 빈 목록이다. `coverage.withGender`·`coverage.combined` 가 각각 `TYPE_KEYS` 와 같은 크기 32 집합이고 `typeCoveragePasses(coverage)` 가 true 다. 같은 입력의 두 `computeAxes` 결과와 두 사주 판정 값이 깊은 비교로 같다. `SUB_AXIS_IDS`(19)·`TYPE_KEYS`(32)가 중복 없이 골든 목록과 같은 집합이다(더한 것·빠진 것 0). 모든 항목 키가 ADR-0016 `ITEM_KEY_PATTERN` 에 맞는다. 실패 메시지에 바뀐 id·빠진 유형 키·꼴이 틀린 항목 키를 싣는다.

### TC-epic-20261115-i3-redo-005 기준 덤프에 궁합 6축이 들어 있고 고친 판정과 그 값을 입력으로 쓰는 판정 밖 결과가 바꾸기 전 커밋과 같다
verifies: AC-epic-20261115-i3-redo-005; oracle: golden; baseline: green

- 전제: 회귀 기준 `readRegressionBase()`(기준 task 가 `dump-judgment-base` 로 `JUDGMENT_BASE_COMMIT` 판정 코드에서 뽑아 커밋, `RegressionBase` 꼴, ADR-0063 2.5·6절). 머리 단언(AC-epic-20261115-i3-redo-005): (가) 기준의 `baseCommit` 이 `JUDGMENT_BASE_COMMIT` 과 같고 `referenceTime` 이 R0 와 같다. `JUDGMENT_CODE_PATHS` 가 `packages/match` 를 담는다. (나) `REGRESSION_FIXTURE_INPUTS` 가 성별 있음·없음과 출생 시각 있음·없음의 네 조합을 각각 하나 이상 담는다. `REGRESSION_PAIRS` 가 셋 이상이고 출생 시각 있음·없음이 섞인 짝이 하나 이상이다. (다) 기준 `compat` 의 열쇠 집합이 `REGRESSION_PAIRS` id 집합과 같고 짝마다 축이 정확히 6개다. (라) `FIXED_SYSTEMS`·`DEPENDENT_SYSTEMS` 가 `fixedSystems(JUDGMENT_AUDIT)`·`dependentSystems(JUDGMENT_AUDIT)` 와 같고 모두 `IN_SCOPE_SYSTEMS` 안이다(궁합·올해·이번 주·다른 분야 판정이 고친 값을 읽으면 PRD N절의 CR 신호라 실패). (마) 거짓 통과 막기: 기준 스냅숏 하나의 `yearFortune` 글만 바꾼 사본과 견준 `diffOutsideFixed` 가 빈 목록이 아니고, 기준 짝 하나의 첫 축 값만 바꾼 사본과 견준 `diffCompat` 가 빈 목록이 아니며, 축 하나를 뺀 사본과 견주면 `['axes.length']` 를 담는다.
- 동작: `EXCLUDED = [...FIXED_SYSTEMS, ...DEPENDENT_SYSTEMS]` 로 둔다. 입력·로캘(`ko`·`en`)마다 `regressionSnapshot(input, locale, R0)` 를 불러 기준 스냅숏과 견주고, 짝·로캘마다 `compatSnapshot(a, b, locale, R0)` 를 불러 기준 `compat` 과 `diffCompat` 로 견준다. 입력마다 범위 안 행의 `sajuJudgmentValueOf` 를 기준 `sajuJudgments` 와 견준다. 함수와 제외 범위는 ADR-0063 2.6·6절이다.
- 관측 결과: 모든 입력·로캘에서 `diffOutsideFixed(before, after, EXCLUDED)` 가 빈 목록이다. `judgments`·`sajuJudgments` 가운데 열쇠가 `EXCLUDED` 밖인 것은 모두 기준과 같다. `timing`(시기 특징)·`yearFortune`·`weekly` 는 따로도 깊은 비교로 같다. 모든 짝·로캘에서 `diffCompat` 가 빈 목록이다(궁합은 제외 집합이 없다). 근거 보기 출처 줄은 스냅숏에 들지 않아 견주지 않는다(REQ-epic-20261115-i3-redo-005). 실패 메시지에 입력·짝 id·로캘·다른 경로를 싣는다.

### TC-epic-20261115-i3-redo-006 범위 안 소축 행이 모두 사주 규칙을 가리키고 출처 없음 행의 그 규칙 글을 한 글자 바꾸면 규칙 원문 기준 비교가 그 행을 짚는다
verifies: AC-epic-20261115-i3-redo-006; oracle: integration; baseline: green

- 전제: 머리 단언(AC-epic-20261115-i3-redo-006, ADR-0063 2.2·2.5): `IN_SCOPE_SYSTEMS` 가 `inScopeSystems(JUDGMENT_AUDIT)` 와 같고 비어 있지 않다. `FIXED_SYSTEMS` 가 `fixedSystems(JUDGMENT_AUDIT)` 와 같다. 대상으로 고를 행 `u`: 범위 안 출처 없음 행 가운데 `FIXED_SYSTEMS` 밖인 첫 행이다. 없으면 범위 안 행 가운데 `FIXED_SYSTEMS` 밖인 첫 행이고, 그것도 없으면 메시지 「규칙 글을 바꿔 볼 고치지 않은 범위 안 행이 없다」 로 실패한다. 임시 디렉터리 `tmp` 를 만들고 `ruleSourceDiff` 가 읽는 파일(`packages/axes/src/rules/saju.ts`, 대조표 `packages/narrate/src/audit/` 의 `JUDGMENT_AUDIT` 정의 파일, `judgment-rule-source-base.json`)을 같은 상대 경로로 복사한다.
- 동작: 원본 `packages/axes/src/rules/saju.ts` 의 sha256 을 잰다. `ruleSourceDiff(tmp)` 를 한 번 부른다(바꾸기 전, 결과를 `before` 로 둔다). `tmp` 의 `saju.ts` 에서 TypeScript 구문 트리로 `u.codeRule.symbols[0]` 선언을 찾아 본문 안 첫 숫자 리터럴의 마지막 자리를 다른 숫자로 한 글자 바꾼다(숫자 리터럴이 없으면 본문 여는 `{` 바로 뒤 첫 글자 앞에 공백 한 글자를 넣는다). `ruleSourceDiff(tmp)` 를 다시 부른다(결과를 `after` 로 둔다). 원본 `saju.ts` 의 sha256 을 다시 잰다. 도움 함수 꼴은 ADR-0063 6절 `ruleSourceDiff(rootDir)` 이다.
- 관측 결과: 범위 안 행마다 `codeRule.file` 이 `'packages/axes/src/rules/saju.ts'` 이고 `symbols` 가 비어 있지 않으며 `scoresFor`·`crossRead` 를 담지 않는다(`rules/saju.ts` 밖을 가리키는 행 0개). `before` 가운데 `FIXED_SYSTEMS` 밖 행 열쇠가 0개다(고친 판정 행은 판정을 고치는 task 가 그 사주 규칙을 바꾸고 규칙 원문 기준은 그 뒤 다시 뽑지 않으므로 `before` 에 들 수 있다. ADR-0063 2.5 와 6절 필수 게이트 시험 `'rule source of unverifiable rows equals base'` 와 같은 범위다). `u` 의 행 열쇠는 `before` 에 없고 `after` 에 있다. 원본 `saju.ts` 의 두 sha256 이 같다(작업 트리를 바꾸지 않음, ADR-0063 7절). 실패 메시지에 `codeRule` 이 틀린 행 열쇠와 `ruleSourceDiff` 결과를 싣는다.

### TC-epic-20261115-i3-redo-007 대상 판정 반응 항목의 맞다를 저장하면 trait_feedback 이 대상 판정 축 값으로 1건 나가고 출생 입력 값이 없다
verifies: AC-epic-20261115-i3-redo-007; oracle: widget; observes: EVT-epic-20261115-i3-redo-01; baseline: green

- 전제: GA4 대역(동의 허용). 머리 단언(AC-epic-20261115-i3-redo-007, ADR-0063 2.4·2.7, ADR-0040 2.3): `TARGET_TRAIT_AXES` 가 비어 있지 않고 `TRAIT_AXES` 의 부분집합이며 `E2`·`E3` 를 담지 않고, `TARGET_SYSTEMS` 가운데 성격 행의 축(`subAxis` 가 있으면 그 ID, 없으면 `'type'`)을 `TRAIT_AXES` 순서로 늘어놓은 목록과 같다. `f = fixtureWithTargetReaction()` 가 null 이 아니다. null 이거나 목록이 비면 메시지 「대상 판정 축의 반응 항목이 든 픽스처가 없다(PRD N절, hypothesis 3절: 판정 기간을 시작하지 않는다)」 로 실패한다. `f.input` 으로 결과 r 을 만들고 `pickReactionItems(buildResultReading(f.input, 'ko', R0))` 가운데 `traitAxisOfSource(source)` 가 `f.axis` 인 첫 항목 i(글과 축)를 고른다.
- 동작: 결과를 만든 브라우저 문맥에서 `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더하고, `ux.result_expectation_gap.03.reaction_text` 글이 i 의 글인 항목의 `reaction_yes` 를 누른 뒤 그 항목의 `reaction_saved` 가 보일 때까지 기다린다. 저장 응답 뒤 한 번 보내는 것은 ADR-0063 2.7(ADR-0027)이다.
- 관측 결과: `trait_feedback` 이벤트가 정확히 1건이고 `axis` 가 `f.axis` 이며 `TARGET_TRAIT_AXES` 안이고 `value` 가 `yes` 다. 사용자 정의 매개변수 키가 정확히 `axis`·`value` 다. 모든 이벤트의 매개변수 값 가운데 `f.input` 의 생년월일(`YYYY-MM-DD`·`YYYYMMDD` 꼴)·성별 값·출생 시각(`HH:mm`)·출생지·결과 아이디와 같은 값이 0개다(analytics-spec EVT-epic-20261115-i3-redo-01).

### TC-epic-20261115-i3-redo-008 바꾸기 전 결과의 한국어 결과 화면과 luck-deep 결제 화면을 열면 result_view 와 checkout_view 가 각 1건 나간다
verifies: AC-epic-20261115-i3-redo-008; oracle: widget; observes: EVT-epic-20261115-i3-redo-02, EVT-epic-20261115-i3-redo-03; baseline: green

- 전제: GA4 대역(동의 허용). L 의 첫 결과 r(AC-epic-20261115-i3-redo-008 이 말하는 AC-epic-20261115-i3-redo-003 픽스처). 결과를 만든 브라우저 문맥.
- 동작: `resultPageElement` 로 r 의 `ko` 결과 화면을 렌더한다. `ux.epic_20261104.03.guide_button` 의 `href` 를 읽는다. 같은 결과 아이디로 결제 화면을 `checkoutPageElement`(ADR-0063 2.7, ADR-0040 2.8)로 `product` luck-deep·로캘 `ko`·국가 `KR`·메모리 구매 저장소·결제창 여는 호출을 기록하는 대역을 넘겨 렌더한다.
- 관측 결과: `guide_button` 이 1개이고 `href` 의 경로가 `/result/<r>/checkout` 으로 끝난다. 결제 화면의 `ux.epic_20261104.04.product_name` 이 보인다. 이벤트가 `result_view` 1건과 `checkout_view` 1건이고 그 순서다. `result_view` 의 사용자 정의 매개변수 키가 `type_key`·`type_changed` 이고 `checkout_view` 는 `product` 하나이며 값이 `luck-deep` 이다(analytics-spec EVT-epic-20261115-i3-redo-02·03, 앞 에픽 정의 그대로).

### TC-epic-20261115-i3-redo-009 luck-deep 결제 화면에서 구매 버튼을 누르면 purchase_button_click 이 1건 나간다
verifies: AC-epic-20261115-i3-redo-008; oracle: widget; observes: EVT-epic-20261115-i3-redo-04; baseline: green

- 전제: TC-epic-20261115-i3-redo-008 과 같은 문맥과 결제 화면 렌더. GA4 대역(동의 허용).
- 동작: 결제 화면의 동의 칸을 확인하고 `ux.open_to_unlock.04.pay_button` 을 한 번 누른다(ADR-0063 2.7).
- 관측 결과: `purchase_button_click` 이 1건이고 사용자 정의 매개변수가 `product` 하나이며 값이 `luck-deep` 이다. 결제창 대역이 1번 불렸다. 이 TC 는 AC-epic-20261115-i3-redo-008 의 결제 화면 문맥에서 MET-epic-20261115-i3-redo-02 해석용 이벤트(analytics-spec EVT-epic-20261115-i3-redo-04)가 지금 정의 그대로인지 본다. 결제 완료는 보지 않는다.

## 3. 테스트 계획 4절 사본(실행 환경)

- 테스트 루트: 모든 TC 를 `apps/web` 기준 `test/acceptance/epic-20261115-i3-redo/` 에 둔다(ADR-0063 7절 CIC-0002 「이 에픽에서 덮는 것」). Product `pipeline.yaml` `trace.test_roots`(`test/`·`integration_test/`) 아래이고 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 이 계획이 만드는 골든 `axes-keys.json` 은 `test/acceptance/epic-20261115-i3-redo/__golden__/` 에 두고 머리 칸 `source_commit`·`extracted_by` 를 둔다. 대조 task 의 판정 골든과 기준 task 의 바꾸기 전 기준 넷은 ADR-0063 6절 경로(`apps/web/test-support/__fixtures__/`)를 읽는다.
- 순서: 대조 task 가 `saju-judgment.ts`·대조표의 새 `codeRule`·출처·`verdict`·사주 기준 골든·`JUDGMENT_CODE_PATHS`·`ruleSourceDiff`·`fixtureWithTargetReaction` 을 커밋하고, 기준 task 가 `dump-judgment-base` 로 회귀 기준(`compat` 포함)·문장표 기준·규칙 원문 기준·L 덤프를 뽑은 뒤, 시험 작성 task 가 `axes-keys.json` 을 뽑고 인수 시험을 쓴다. 사주 규칙·문장을 고치는 task 는 그 뒤다(ADR-0063 N절 「S4a 계획에 남기는 것」). 골든은 코드를 돌려 만들지 않는다.
- 실행기: vitest. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다. 서버 렌더는 `react-dom/server` 다.
- 시험 시간: TC-epic-20261115-i3-redo-004 는 604명 표본을 여러 번 계산한다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다(ADR-0063 7절). 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
- 외부 호출: GA4·결제 대행사·운영 D1·문헌 웹 판본에 닿지 않는다. 시험 DB 는 `sqliteD1()`, 결제창은 대역이다. TC-epic-20261115-i3-redo-006 은 OS 임시 디렉터리에만 쓰고 끝에서 지운다.
- 도구 판: Node·vitest·React Testing Library·`@testing-library/user-event`·jsdom·TypeScript(규칙 원문 기준의 구문 트리)는 Source lockfile 의 기존 고정 판을 따른다.

S4a 더함: 이 저장소의 인수 시험 루트는 `apps/web` 아래가 아니라 저장소 루트의 `test/acceptance/`·`integration_test/acceptance/` 다(2증분 `test/acceptance/epic-20261115-i2/`·`integration_test/acceptance/epic-20261115-i2/` 와 같다). golden·integration TC(001~006)는 `integration_test/acceptance/epic-20261115-i3-redo/`, widget TC(007~009)는 `test/acceptance/epic-20261115-i3-redo/` 에 둔다. `axes-keys.json` 은 위 문장대로 `test/acceptance/epic-20261115-i3-redo/__golden__/` 다.

## 4. 테스트 계획 5절 사본(회귀 보존)

- 2증분 인수 시험: TC-epic-20261115-i2-002~008 은 같은 뜻의 이 증분 AC 로 이어지므로 시험 작성 task 가 이 증분 TC 로 옮겨 쓰고 옛 시험 파일을 지운다(ADR-0063 2.7). TC-epic-20261115-i2-009 도 TC-epic-20261115-i3-redo-009 와 같은 단언이라 함께 지운다. TC-epic-20261115-i2-001(출처 줄 꼴)은 단언을 바꾸지 않고 green 이어야 한다. 대상 판정이 생겨도 그 시험은 문헌 이름이나 자체 해석 문장 둘 가운데 하나를 본다.
- 1증분 TC-epic-20261115-001(기둥)과 e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035)·결정성 TC 는 단언을 바꾸지 않고 green 이어야 한다(AC-epic-20261115-i3-redo-004).
- 2증분 발견 「구획 본문 클래스 차이」(묶음을 품은 구획 본문 div 클래스가 `space-y-2 pb-4` 에서 `flex flex-col gap-2 pb-4` 로 바뀐 것): 의도한 변경으로 받는다. 묶음 div 가 `contents` 라 생긴 교체이고 화면 간격이 같다. 결과 화면 렌더 골든과 비교할 때 이 클래스 차이·묶음 div·근거 보기 출처 줄은 2증분 변경이다.
- 2증분 발견 「앞 에픽 렌더 골든 4건」: 시험 작성 task 가 `JUDGMENT_BASE_COMMIT` 에서 그 넷을 돌려 아직 red 면 그 커밋의 렌더로 다시 뽑고 PR 본문에 차이가 위 세 가지(묶음 div, 출처 줄, 구획 본문 클래스)뿐임을 적는다. 그 밖 차이가 있으면 다시 뽑지 않고 멈춘다. 이미 green 이면 건드리지 않는다.
- 판정을 고친 뒤의 기존 시험(결과 문장 단언, ADR-0019 문장 고르기 골든 `selection-base.json`, 렌더 골든, 유형 페이지 글자 단언, result-expectation-gap 반응 항목 글 단언): 판정을 고치는 task 가 대조표의 고친 판정·고친 문장(그리고 평균을 거쳐 바뀐 화면 판정 값)에서 나온 차이만 다시 뽑는다. 차이가 TC-epic-20261115-i3-redo-005 의 `EXCLUDED` 밖에 있으면 다시 뽑지 않고 멈춘다(ADR-0063 2.7). 반응 항목 개수·고르기 순서 단언과 유형 페이지 주소·제목·설명 메타·사이트맵 단언은 바꾸지 않는다(PRD 5절). 고친 한국어 문장·한국어 규칙 요지는 ADR-0019 문체 위반 0 이다.
- 대조표 꼴 시험(ADR-0063 6절 비인수 시험): 「`match` 행에 `opposite` 문장이 있으면 실패」 를 빼는 것은 ADR-0063 2.2 의 결정이다. 그 밖 대조표 꼴 단언은 그대로다.
- 궁합·그룹·올해·이번 주 운세 시험: 기대값을 고치지 않고 green 이어야 한다. 고쳐야 하면 TC-epic-20261115-i3-redo-005 와 같은 CR 신호다(PRD N절).
- epic-20261102·e2-e3-54-23·result-expectation-gap GA4·동의 시험: 이벤트 이름·매개변수·세는 시점이 바뀌지 않는다(TC-epic-20261115-i3-redo-007~009).

## 5. 2증분 인수 시험 위치(S4a 가 본 Source 값, 2026-12-13)

- `test/acceptance/epic-20261115-i2/`: personality-judgments, wealth-business-judgments, regression, trait-feedback, checkout-view, purchase-click 시험과 `env`·`support/*`, `__golden__/axes-keys.json` 과 추출 도구(`qextract`·`golden-write`·`vitest.extract.config`).
- `integration_test/acceptance/epic-20261115-i2/`: source-notes(TC-epic-20261115-i2-001, 남긴다), legacy-result-screen, structure, `env`, `support/heads.ts`.
- 지울 때 TC-epic-20261115-i2-001 이 쓰는 `support`·`env` 는 남긴다. 실제 파일 이름은 `git ls-files test/acceptance/epic-20261115-i2 integration_test/acceptance/epic-20261115-i2` 로 확인한다.
- 시험 도움의 지금 이름과 6절 이름의 차이는 `context/TASK-0a.md` 5절과 TASK-0a 확인 기록(`impl/TASK-0a.md`)을 본다(골든 `id`·`expectedValue`, 기준 파일 로캘 층, `SAJU_RULES.<id>` 꼴 심볼).
