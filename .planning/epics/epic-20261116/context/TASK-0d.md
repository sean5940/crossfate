# context/TASK-0d — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 테스트 계획 절을 옮긴 사본이다. TC 원문(테스트 계획 2절, 여덟 개)은 `context/TASK-3.md` 2절에 있다. ADR-0039 6절 시그니처는 `context/TASK-0a.md` 6·7절이다. 원본이 바뀌었는지는 아래 git blob 해시(S4a 입력 매니페스트, 2026-11-19 재계획)로 대조한다.

| 원본(Product) | git blob |
|---|---|
| epics/epic-20261116/test-plan.md | 77d38e9c67819627d1de680c9d684fa04fa77817 |
| decisions/adr/0039-subtype-sentences.md | 32fc59f8afa0af46d709dbc99330e1ad1658cc24 |

## 1. 테스트 계획 머리말 (사본)

- TC 항목은 `verifies` 로 AC 만 가리킨다. `oracle` 값은 widget·integration·golden·device_manual 가운데 하나다.
- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261116-001 604명 표본의 결과마다 세부형 코드가 하나이고 세부형마다 한 명 이상이다', ...)`. 테스트 태그에는 두지 않는다.
- 이 계획에는 device_manual TC 가 없다.
- 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 `baseline: green` 이 붙었다(TC-epic-20261116-004·008).

## 2. 테스트 계획 1절 범위와 전략 (사본)

lite 경로라 AC 마다 TC 하나를 둔다. AC-epic-20261116-005 만 둘이 나눠 본다. 결정성·32 유형·키 개수는 TC-epic-20261116-005 가, 바꾸기 전 커밋의 소축 ID·유형 키 목록과의 대조는 기준 파일을 읽는 TC-epic-20261116-004 가 본다. 지표 이벤트 넷(analytics-spec EVT-epic-20261116-01~04)은 TC-epic-20261116-007(EVT-01)과 TC-epic-20261116-008(EVT-02·03·04)이 `observes` 로 잇는다.

결과는 세 갈래다(PRD 2절 머리말, UX-epic-20261116-01 1절 표, ADR-0039 2.8 `subtypeResultKindOf`).

| 갈래 | 뜻 | 성격 절 | 재물 구획 | 반응 항목 |
|---|---|---|---|---|
| `subtype-trait` | 나눌 수 있는 대유형이고 성격 특징에 세부형 문장이 있다 | 제목줄·설명과 대유형 판정 자리 특징이 세부형 문장 | 세부형 문장 | 세부형 항목 1개 이상 |
| `axis-only` | 나눌 수 있는 대유형이고 성격 특징이 모두 소축 문장이다 | 제목줄·설명만 세부형 문장 | 세부형 문장 | 바꾸기 전과 같다 |
| `undivided` | 나눌 수 없는 대유형(604명 표본에서 1명) | 바꾸기 전과 같다 | 바꾸기 전과 같다 | 바꾸기 전과 같다 |

| oracle | 이 계획에서의 뜻 |
|---|---|
| golden | 바꾸기 전 코드에서 뽑아 커밋한 JSON(`subtype-regression-base.json`)과 지금 판의 값을 그대로 견준다. 공유 그림은 응답 바이트 sha256 을 견주고 픽셀 비교는 하지 않는다 |
| integration | Node 환경에서 엔진 함수·시험 도움 모듈·반응 API 처리 함수·결과 페이지 시험 진입점을 부르고 반환값과 서버 렌더 HTML(`jsdom` 으로 읽어 `[data-ux-key="..."]` 로 찾음)을 본다 |
| widget | jsdom 에서 결과 화면·결제 화면을 `@testing-library/react` 로 렌더하고 누른 뒤 `[data-ux-key="..."]` 와 GA4 대역 호출 목록을 본다 |

공통 규칙:

- Key: 이 에픽 Key 는 `ux.epic_20261116.01.subtype_personality`·`ux.epic_20261116.01.subtype_wealth` 둘이다. 테스트는 레지스트리 값(`uxkey:` 를 뗀 값)을 상수로 두고, 이 Key 로 묶음을 찾는 TC(TC-epic-20261116-002)의 파일 머리에서만 `subtypeUxKey('subtype_personality')`·`subtypeUxKey('subtype_wealth')` 가 같은 문자열을 내는지 먼저 단언한다. 성격 묶음은 한 화면에 둘 이상일 수 있어 같은 Key 의 요소 전부를 모아 본다(keys.md N절). 바깥 판정 문장 묶음(ADR-0033 `groupRuns` 장치)의 Key 는 어느 에픽이 넣었든 보지 않는다(ADR-0039 2.5). 기존 요소는 원래 Key 를 쓴다: 구획 문장 `ux.result_expectation_gap.02.section_sentence`, 반응 항목 글 `ux.result_expectation_gap.03.reaction_text`, 맞다 `…03.reaction_yes`, 저장됨 `…03.reaction_saved`, 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 화면 상품 이름 `ux.epic_20261104.04.product_name`, 결제 버튼 `ux.open_to_unlock.04.pay_button`(keys.md N절).
- 나눌 수 있는 대유형: 표본을 쓰는 TC(TC-001·006)는 `syntheticSample604()` 에서 `computeAxes(input).typeKey` 로 유형별 인원을 직접 세어 2명 이상이면 「나눌 수 있는 대유형」, 1명이면 「나눌 수 없는 대유형」 으로 가른다(PRD 2절 정의). `isDividedType(typeKey)` 가 그 셈과 같은지는 TC-001 이 본다. 픽스처만 쓰는 TC(TC-002·004·007)는 `isDividedType` 으로 가른다. 유형 목록을 손으로 적지 않는다. 지금 표본에서는 나눌 수 없는 대유형이 셋이지만 그 수를 기대값으로 박지 않는다.
- 갈래: 표본을 쓰는 TC(TC-006)는 결과 읽기의 `personality.features` 를 시험이 직접 훑어 가른다. 출처 `system` 이 `SUBTYPE_SYSTEM` 인 문장이 하나 이상이면 「성격 특징에 세부형 문장이 있는 결과」(`subtype-trait`), 없고 나눌 수 있는 대유형이면 `axis-only`, 나눌 수 없는 대유형이면 `undivided` 다. 픽스처만 쓰는 TC 는 픽스처의 `kind` 칸을 쓴다. 지금 표본에서는 290·311·3 명이지만 그 수를 기대값으로 박지 않는다.
- 세부형 목록: 「세부형 목록」 은 `SUBTYPE_CODES`(나눌 수 있는 대유형마다 `-1`·`-2`, 나눌 수 없는 대유형마다 `-1`. 지금 표본이면 61개), 「세부형 문장 묶음이 있는 코드」 는 `SUBTYPE_SENTENCE_CODES`(지금 표본이면 58개)다(ADR-0039 2.1·6절). 「그 결과의 세부형 문장」 은 `subtypeSentences(typeKey, n, section, locale)`, 「대유형 공용 문장」 은 `sharedTypeSentences(typeKey, section, locale)` 이고 「공용에만 있는 문장」 은 공용 목록에서 그 결과의 세부형 문장 목록에 든 글을 뺀 것이다. 성격 쪽 두 목록은 제목줄·설명·특징 자리를 모두 담는다(ADR-0039 2.3). 「세부형 항목」 은 항목 키가 `${SUBTYPE_SYSTEM}:` 로 시작하는(출처 `system` 이 `SUBTYPE_SYSTEM` 인) 반응 항목이다. 테스트는 코드·문장 값을 손으로 적지 않고 이 상수·함수에서 읽는다.
- 지원 언어 판: `ko`·`en`. `en` 결과 화면이 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다(epic-20261115 테스트 계획 1절과 같다).
- 기준 시각: `R0 = new Date('2026-11-17T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 테스트는 `TZ` 를 정하지 않는다.
- 결과 화면 문맥: 결과 페이지는 ADR-0012 시험 진입점 `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })` 로 렌더한다. 「결과를 만든 브라우저(C)」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 한 문맥, 「다른 브라우저(S)」 는 null 을 내게 한 문맥이다. 저장소는 기존 대역 `sqliteD1()` 이다. `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다.
- 픽스처 결과 F: 바탕은 `fixtures = await subtypeKindFixtures()` 다(ADR-0039 2.8). `subtypeFixtureInputs()` 의 입력(세부형 코드마다 표본 id 순 첫 사람)에 갈래를 붙인 것이고, 그 안에 `subtype-trait` 나 `axis-only` 가 없으면 표본에서 그 갈래의 첫 사람이 끝에 덧붙는다. 두 갈래로 나눠 같은 `sqliteD1()` 에 넣는다.
  - 바꾸기 전 결과 L: `seedLegacyResults(db, LEGACY_SUBTYPE_RESULTS_PATH)`(ADR-0039 2.8). `fixtures` 가운데 대유형마다 하나(`subtypeFixtureInputs()` 순서에서 그 유형의 첫 입력, `TYPE_KEYS.length` 개)로 결과를 만들어 덤프한 것이다. 덤프 행마다 그 입력의 id 를 `inputId` 칸으로 함께 적는다(테스트 계획이 더하는 칸). 나눌 수 없는 대유형은 픽스처가 하나뿐이라 그 결과는 모두 L 에 든다.
  - 바꾼 판 결과 N: `fixtures` 가운데 L 의 `inputId` 에 없는 입력(`fixtures.length − TYPE_KEYS.length` 개)을 기존 결과 저장 메서드(ADR-0031 6절 `createResult`, 실제 이름은 기존 저장소 메서드)로 넣는다. 결과 아이디는 `fx-<inputId>` 다.
  - F 머리 단언(TC-002·006·007 파일):
    - `fixtures` 의 id 가 서로 다르고 길이가 `SUBTYPE_CODES` 길이 이상이다. 앞 `SUBTYPE_CODES.length` 개가 `subtypeFixtureInputs()` 와 id·입력·`subtypeCode` 가 순서까지 같다. `subtypeCode` 집합이 `SUBTYPE_CODES` 와 같고 입력마다 `subtypeCodeOf(subtypeOf(computeAxes(input)))` 가 그 `subtypeCode` 다.
    - 갈래: 입력마다 `plain = buildResultReading(input, 'ko', R0, { subtypeSentences: false })` 를 만들어 시험이 직접 갈래를 낸다. `isDividedType` 이 거짓이면 `undivided`, 참이고 `plain.personality.features` 에 `isTypeSentenceSource(source, 'personality')` 가 참인 문장이 하나 이상이면 `subtype-trait`, 없으면 `axis-only` 다. 그 값이 픽스처의 `kind` 와 같다.
    - `fixtures` 에 `subtype-trait` 갈래와 `axis-only` 갈래가 각각 하나 이상이다(AC-epic-20261116-002 의 픽스처 조건).
    - L 이 `TYPE_KEYS.length` 행이고 `inputId` 가 서로 다르며 행의 출생 입력이 그 `inputId` 입력과 깊은 비교로 같고 행들의 유형 키 집합이 `TYPE_KEYS` 와 같다. L ∪ N 의 `inputId` 가 `fixtures` 의 id 전부다.
  - `baseline: green` TC 파일(TC-004·008)에는 F 머리 단언을 두지 않는다. TC-008 은 L 의 첫 행 하나만 쓴다. TC-001·003·005 는 F 를 쓰지 않는다.
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 「사용자 정의 매개변수」 다(ADR-0024).
- 반응 요청: 반응을 누르거나 보내는 TC 는 `POST /api/result-reactions` 를 ADR-0017 `handleReactionRequest` 로 넘긴다(저장소 `sqliteD1()`, 결과를 만든 브라우저 쿠키 `creatorCookieHeader([id])`). widget TC 는 전역 `fetch` 를 그 대역으로 바꾼다. 요청 꼴은 ADR-0017 그대로다.
- 개인 정보 대조: 「출생 입력 값」 은 그 결과의 생년월일(`YYYY-MM-DD`·`YYYYMMDD` 꼴)·성별 값·출생 시각(`HH:mm`)·출생지와 결과 아이디다.
- 실패 메시지: 목록이 비어 TC 를 세울 수 없을 때(예: `subtype-trait` 갈래 결과인데 세부형 항목이 없음, 세부형이 아닌 반응 항목이 하나도 없음, 픽스처에 한 갈래가 없음)는 건너뛰지 않고 실패하며 메시지에 그 사실과 입력 id 를 싣는다. 그 실패는 ADR-0039 N절 상류 확인 요청의 신호다. 하나만 예외다: 표본에 나눌 수 없는 대유형이 하나도 없으면(엔진이 바뀌어 모든 유형이 2명 이상이 된 경우) `undivided` 갈래는 견줄 것이 없어 지나간다. 그 갈래가 비었는지는 TC-001 이 표본 셈과 `isDividedType` 의 일치로 확인한다.

## 3. 테스트 계획 4절 실행 환경 (사본)

- 테스트 루트: golden·widget TC 는 `test/acceptance/epic-20261116/`, integration TC 는 `integration_test/acceptance/epic-20261116/` 에 둔다. CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 기준 파일과 옛 결과 덤프는 ADR-0039 6절 경로(`apps/web/test-support/__fixtures__/subtype-regression-base.json`·`legacy-subtype-results.json`)를 읽는다.
- 순서(테스트 계획 원문 요지): 첫 작성 task 가 스텁 바로 뒤·자르기 task 앞에서 TC-001·005 를 쓰고, 자르기 task 가 표와 `reading.subtype` 을 싣고, 둘째 작성 task 가 기준 파일·옛 결과 덤프를 뽑은 뒤 나머지 여섯 TC 를 쓴다. 이 에픽의 S4a 계획은 이 순서를 그대로 따르지 않았다(lite 상한과 진입 웨이브 규칙. INDEX N절 「테스트 계획과 다르게 정한 것」). TASK-0a 가 자르기 표·시험 도움·기준 파일·옛 결과 덤프를 모두 두고 `reading.subtype.code` 만 스텁으로 남긴다. TASK-0d 는 그 뒤에 TC 여덟을 한 번에 쓰고 기준 파일과 덤프는 읽기만 한다. 기준 파일은 바꾼 판의 코드를 돌려 만들지 않는다.
- 실행기: vitest. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다. 서버 렌더는 `react-dom/server` 다.
- 시험 시간: TC-epic-20261116-001·005·006 은 604명 표본을 여러 번 계산하고(TC-006 은 표본마다 결과 읽기 둘과 `subtypeKindCounts`) TC-002·004·006 은 `currentSubtypeRegression()` 을 부른다(파일마다 한 번만 부른다). vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
- 공유 그림: TC-epic-20261116-004 의 sha256 비교는 기준을 뽑은 것과 같은 시험 환경에서만 의미가 있다.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다. 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
- 외부 호출: GA4·결제 대행사·운영 D1 에 닿지 않는다. 시험 DB 는 `sqliteD1()`, 결제창은 대역이다.
- 도구 판: Node·vitest·React Testing Library·`@testing-library/user-event`·jsdom 은 Source lockfile 의 기존 고정 판을 따른다.

## 4. TC 와 파일 배치 (S4a)

TC 하나에 파일 하나다. 테스트 이름 앞머리에 TC-ID 를 둔다. 「TASK-0d 시점」 은 TASK-0a 가 머지된 epic root 에서의 기대다(`reading.subtype` 은 `typeKey`·`n`·`axis` 가 실제이고 `code` 만 빈 문자열 스텁, 세부형 문장 자료 없음, `selectReactionItems` 는 실제지만 세부형 출처 문장이 없어 지금 규칙과 같은 값, 묶음 없음, `variant` 없음).

| TC | oracle | 파일 | 환경 | TASK-0d 시점 |
|---|---|---|---|---|
| 001 | integration | `integration_test/acceptance/epic-20261116/subtype-coverage.test.ts` | node | red(`reading.subtype.code` 가 빈 문자열이라 `typeCodeOf(t) + '-' + n` 과 다름. 머리 단언은 통과) |
| 002 | integration | `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` | node | red(`subtypeCode` 가 `c` 와 다름, 묶음 없음. 머리 단언은 통과) |
| 003 | integration | `integration_test/acceptance/epic-20261116/subtype-overlap.test.ts` | node | red(머리 단언 (나): 세부형 문장 목록이 비어 있음. (가)·(다)는 통과) |
| 004 | golden | `test/acceptance/epic-20261116/regression.test.ts` | node | green(`baseline: green`) |
| 005 | integration | `integration_test/acceptance/epic-20261116/determinism.test.ts` | node | red(머리 단언: `subtypeSnapshot` 의 코드가 빈 문자열. 「서로 다른 세부형 코드 수 > 유형 수」 머리 단언은 통과) |
| 006 | integration | `integration_test/acceptance/epic-20261116/reaction-items.test.ts` | node | red(나눌 수 있는 대유형 표본의 `subIdx` 가 `typeIdx` 와 다름, `subtype-trait` 결과에 세부형 항목 0개. 머리 단언은 통과) |
| 007 | widget | `test/acceptance/epic-20261116/trait-feedback-variant.test.tsx` | jsdom | red(`variant` 가 있는 반응 항목이 있는 결과 r 이 없음. `expect` 로 실패하게 쓴다) |
| 008 | widget | `test/acceptance/epic-20261116/result-checkout-events.test.tsx` | jsdom | green(`baseline: green`) |
| (env) | - | `integration_test/acceptance/epic-20261116/env.test.ts`·`test/acceptance/epic-20261116/env.test.tsx` | node·jsdom | green |

- TC-002·006 의 `axis-only`·`undivided` 갈래 대조(`diffUndivided`·`diffUnchangedReactions`·기준 파일과 화면 대조)는 TASK-0d 시점에도 통과하는 쪽이다. 같은 TC 의 `subtype-trait` 갈래가 red 라 TC 전체는 red 다.
- 「없으면 실패」 로 적힌 전제(TC-007 의 r·q, TC-006 의 성격 특징에 세부형 문장이 있는 결과 1명 이상)는 `throw` 가 아니라 `expect` 단언으로 쓴다. red-first 판정은 assertion 실패만 인정한다.

## 5. 테스트 계획 5절 회귀 보존 (사본)

- e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035)와 결정성·32 유형 TC 는 단언을 바꾸지 않고 green 이어야 한다(AC-epic-20261116-005).
- 반응 항목 시험(result-expectation-gap·e2-e3-54-23·epic-20261104·epic-20261115): 항목 수(3~4)와 묶음 모양·문구 단언은 바꾸지 않고 green 이어야 한다. 지금 규칙이 고른 항목에 대유형 판정 자리 문장이 없고 성격 특징 뒤쪽에 그 자리가 있는 결과를 픽스처로 써서 마지막 반응 항목의 글·키나 「반응 항목은 특징 문장 앞 n 개」 를 그대로 단언한 시험만 「항목 수는 그대로이고 앞 항목들은 지금 규칙 그대로이며 마지막 자리만 REQ-epic-20261116-006 규칙」 으로 견주게 고친다. 창작자 문맥 성격 설명 본문에 자리를 내준 문장이 하나 느는 것도 함께 맞춘다(ADR-0039 2.9, UXDR-0035). 성격 특징이 모두 소축 문장인 결과와 나눌 수 없는 대유형의 결과를 픽스처로 쓴 시험은 반응 항목이 그대로라 기대값을 고치지 않는다. 대유형 판정 자리 문장이 세부형 문장으로 바뀌어 고른 글이 달라진 단언(성격 제목줄·설명 글 포함)은 기준 차이로 다시 뽑는다. `pickReactionItems` 를 직접 부르는 단위 시험은 고치지 않는다.
- 앞 에픽(e2-e3-54-23·epic-20261115) 인수 시험 가운데 `trait_feedback` 매개변수를 통째로 견주는 단언은 `axis`·`value` 를 그대로 견주고 `variant` 는 그 항목이 세부형 항목이면 그 결과 세부형 코드, 아니면 없음으로 견주게 고친다. 그 단언이 보던 AC 의 뜻은 바꾸지 않는다(ADR-0039 2.9).
- 결과 읽기를 통째로 견주는 기존 시험(`toEqual`·`toStrictEqual`·스냅숏)과 `ANALYTICS_EVENT_PARAMS` 를 통째로 견주는 시험은 칸을 넣는 task 가 기존 칸·키만 견주는 꼴로 바꾸고 기대값은 바꾸지 않는다(ADR-0039 2.9).
- ADR-0019 문장 고르기 골든(`selection-base.json`)과 문체 시험: 다시 뽑으면 차이가 성격·재물 구획의 대유형 판정 자리 밖에 없어야 한다. 한국어 세부형 문장도 문체·해요체 위반 0 이다.
- 결과 화면 HTML 시험(유료 안내 자리 골든 등)은 묶음 `div`(`contents`) 밖이 그대로라 기대값을 고치지 않고 green 이어야 한다. 판정 문장 묶음 시험은 세부형 묶음이 그 안쪽에 들 뿐이라 묶음 단언을 바꾸지 않는다. 그 묶음은 epic-20261115-i2 가 Key `ux.epic_20261115_i2.01.personality_traits`·`wealth_text`·`business_text` 로 넣는다. 그 안 글을 견주는 단언이 대유형 판정 자리 문장이면 위 반응 항목 시험 줄의 규칙과 같이 다룬다.
- epic-20261115-i2 인수 시험: 그 증분의 `FIXED_SYSTEMS` 가 `TYPE_SENTENCE_JUDGMENTS` 와 겹치지 않으면 기대값을 고치지 않고 green 이어야 한다. 겹치고 그 증분 시험이 개인 결과 화면에서 고친 공용 문장 글 자체를 기대하면 그 단언을 고치지 않고 멈추며 ADR-0039 N절 상류 확인 요청 「epic-20261115-i2 와 같은 판정 자리」 를 연다.
- 유형 페이지(type-intro-pages-32)·궁합·그룹·올해·이번 주 운세·공유 그림 시험: 기대값을 고치지 않고 green 이어야 한다(REQ-epic-20261116-004). 고쳐야 하면 TC-epic-20261116-004 와 같은 멈춤 신호다.
- epic-20261102·e2-e3-54-23 GA4·동의 시험: 이벤트 이름·세는 시점은 그대로이고 `trait_feedback` 의 선택 매개변수 `variant` 만 는다(TC-epic-20261116-007·008).

## 6. 테스트 계획 N절 판단 (사본, 요지)

- TC-005 와 기준 파일: TC-005 는 기준 파일을 읽지 않는다. 바꾸기 전 커밋의 `SUB_AXIS_IDS`·`TYPE_KEYS` 목록 대조는 기준 파일을 이미 읽는 TC-004 가 본다(`diffOutsideSubtype` 가 `subAxisIds`·`typeKeys` 칸도 견준다). TC-004 가 AC-005 에서 보는 것은 「목록이 바꾸기 전과 같다」 는 보존 쪽뿐이라 `baseline: green` 과 맞는다.
- TC-epic-20261116-004 는 바뀌지 않아야 할 자리만 본다. 시험 작성 시점에는 문장 바꾸기가 아직 없어 지금 판이 base 커밋과 같은 값을 내므로 green 이다. TC-epic-20261116-008 은 이벤트 코드를 바꾸지 않는다는 REQ-epic-20261116-008 을 본다.
- 동작을 바꾸는 TC-epic-20261116-001~003·005~007 에는 `baseline: green` 을 달지 않았다. TC-002·006 의 `axis-only`·`undivided` 갈래 대조는 지금 동작을 지키는 쪽이지만 같은 TC 의 `subtype-trait` 갈래가 동작을 바꾸므로 TC 전체는 red 로 시작한다.
- 픽스처 결과 F 와 덤프 칸: 옛 결과 덤프는 대유형마다 하나이고 나머지는 바꾼 판에서 기존 결과 저장 메서드로 넣는다(N). 덤프 행의 `inputId` 칸은 테스트 계획이 더한 꼴이다. AC 는 바꾸기 전 결과를 「몇 개」 로만 요구해 L 이 두 갈래를 모두 담는지는 보지 않는다.
- TC-002 의 「대유형 판정이 고르던 자리」 판정: 화면에서 출처를 볼 수 없어서 「공용에만 있는 문장이 0개」(옛 문장이 남지 않음), 「세부형 묶음 안 글이 모두 그 결과 세부형 목록에 있음」(새 문장이 그 결과의 것), 「묶음 안 문장 수가 기준 파일의 대유형 판정 출처 문장 수와 같음」(자리가 빠지지 않음) 세 쪽으로 본다. 기준 파일의 `subtypeSections` 는 모든 픽스처에 담기고 나눌 수 있는 대유형에서는 문장 수와 출처만 읽는다. 나눌 수 없는 대유형의 화면 대조는 중복까지 같은 모음으로 견주고 순서와 출처는 결과 읽기 대조 `diffUndivided` 가 본다. 세부형 항목은 `variant` 가 아니라 항목 키 머리(`SUBTYPE_SYSTEM`)로 가른다(이 TC 가 이벤트 배선에 기대지 않는다).
- TC-006 의 「그 문장 자리에 바꾸기 전 규칙이 주던 항목 키」 는 `buildResultReading(…, { subtypeSentences: false })` 의 같은 `features` 자리 문장의 항목 키다. AC 가 적은 `domain:A_<쪽>:<slot>` 꼴은 지금 코드의 꼴이라 꼴을 박지 않고 `isTypeSentenceItemKey` 로 대유형 판정 자리였는지 본다. 표본 결과의 「바꾸기 전 커밋과 같다」 는 같은 옵션의 결과 읽기와 견주고, 실제 base 커밋 값과는 픽스처에서 기준 파일로 견준다. 「가장 앞선 세부형 문장」 과 갈래는 시험이 `features` 를 직접 훑어 찾는다. `selectReactionItems`·`subtypeResultKindOf` 의 결과를 같은 함수로 다시 만들어 견주지 않는다.
- TC-007 (나)의 세부형이 아닌 반응 항목은 소축 출처 특징 문장이나 시기 항목이다. 픽스처 F 어디에도 없으면 실패하고 메시지에 그 사실을 싣는다.
- ADR-0039 6절 머리 목록에 이름이 없는 기존 심볼(ADR-0012 `checkoutFlowScreenElement`·`MemoryPurchaseStore`·`createMemoryPurchaseStore`, ADR-0016 `creatorCookieHeader`·`readRequestCookieHeader`, ADR-0017 `handleReactionRequest`, ADR-0021 `enabledLocales`, ADR-0024 `resetAnalyticsForTest`, ADR-0026 `typeCoveragePasses`, ADR-0031 `createResult`)은 앞 에픽 테스트 계획이 같은 꼴로 쓴 것이다. 이름이 바뀌었으면 지금 이름으로 바꾸고 단언 뜻은 그대로 둔다.
- 상류 확인 요청이 드러나는 자리: 「2명 이상인데 나뉘지 않는 대유형」 은 TC-001, 「유형 단위 출처가 없을 때」(재물 쪽)는 TC-002(머리 단언 「공용에만 있는 재물 문장」 과 `subtypeWealth` 1개 이상), 「성격 특징에 세부형 문장이 있는 표본 결과가 0」 은 TC-006(그런 결과 1명 이상)과 F 머리 단언(`subtype-trait` 갈래 하나 이상), 「성격 제목줄·설명이 대유형 판정 자리가 아닐 때」 는 TC-002(`axis-only` 갈래의 다른 브라우저 성격 묶음 1개 이상)다. 답이 PRD 를 고치면 해당 TC 도 함께 다시 쓴다.

## 7. S4a 가 Source 에서 본 것 (2026-11-18, epic root `e5642f19`)

- 앞 에픽 인수 시험 가운데 `trait_feedback` 매개변수 키를 통째로 견주는 단언: `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` 133행(`toEqual(["axis", "value"])`). `test/acceptance/e2-e3-54-23/task7-events.test.tsx`·`task7-result-flow.test.tsx` 도 `trait_feedback` 을 본다. 통째 단언인지 열어 확인한다.
- 앞 에픽 인수 시험 가운데 `pickReactionItems` 로 화면·반응 API 의 반응 항목을 만들어 견주는 곳(QA 소유). 화면이나 반응 API 가 고르는 항목과 견주는 자리는 `selectReactionItems` 로 바꾼다. `pickReactionItems` 함수 자체의 규칙(앞 3~4개)을 보는 단언(`page-content.test.ts` 216행 근처)은 그대로 둔다.
  - `test/acceptance/result-expectation-gap/reaction-save.test.tsx`(56행)·`reaction-reopen.test.tsx`(95행)·`reaction-pending-error.test.tsx`(57행)·`reaction-offline-clear.test.tsx`(57행)
  - `test/acceptance/e2-e3-54-23/support/task7-support.ts`(133행)
  - `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx`(91행)
  - `integration_test/acceptance/result-expectation-gap/head-checks.ts`(156행)·`page-content.test.ts`(208행)·`page-order.test.ts`(310행)·`reaction-api.test.ts`(74행)
  - `integration_test/acceptance/epic-20261115-i2/structure.test.ts`(105행)
  - `integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts` 는 `reactionItemKeysOf` 를 불러 고칠 것이 없어 보인다.
- 선례: `test/acceptance/epic-20261115-i2/`·`integration_test/acceptance/epic-20261115-i2/` 의 `env.test.*`, `support/heads.ts`, `support/jsdom-legacy-results.ts`(jsdom 에서 옛 결과 덤프를 넣는 도움), `trait-feedback.test.tsx`·`checkout-view.test.tsx`(GA4 대역과 결제 화면 흐름).
- 옛 결과 덤프는 엔지니어 경로(`apps/web/test-support/__fixtures__/legacy-subtype-results.json`)에 TASK-0a 가 둔다. `seedLegacyResults(db, path)` 는 행의 `id`·`input`·`createdAt` 만 읽으므로 `inputId` 는 시험이 덤프 파일을 따로 읽어 얻는다.
- 결과를 새로 넣는 기존 저장 메서드는 `seedLegacyResults` 가 쓰는 것과 같은 `readings` 표(`id`·`nickname`·`input`·`created_at`)다. 앞 에픽 시험이 쓰는 저장 메서드 이름을 찾아 쓴다.
- 이 에픽의 인수 시험은 epic root 에 아직 없다(앞 판 계획의 TASK-0d 는 돌지 않았다). 새로 쓴다.
