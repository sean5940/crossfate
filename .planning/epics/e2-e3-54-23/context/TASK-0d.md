# context TASK-0d — 테스트 계획 1절(범위·공통 규칙·골든 파일)과 4절(실행 환경) 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 테스트 계획의 해당 절 사본이다. 원문과 다르면 원문이 이긴다. TASK-0b 와 이벤트·화면 task 도 공통 규칙은 이 파일을 본다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/e2-e3-54-23/test-plan.md | 66ebdf2e754dd7841a4f5cb7e627923a9154e9fc | 2절(테스트 계획 머리말·1절), 3절(테스트 계획 4절) |

2026-11-06 S4a 재계획에서 새 판 해시로 고쳤다. 테스트 계획의 이번 변경(TC-e2-e3-54-23-002 관측 결과와 N절)은 머리말·1절·4절에 닿지 않아 2·3절은 새 판과 글자가 같다. TASK-0d 는 done 이다.

## 2. 테스트 계획 머리말과 1절 범위와 전략 (원문)

코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-e2-e3-54-23-001 세 기준 시각에서 유형 이름과 유형 키가 같다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
지금 동작이 그대로인지 보는 새 TC(예: 이관 전후 같은 값)는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 작성 task 검증의 red-first 가 S3 승인본의 이 칸을 보고 green 을 받아 준다. 동작을 바꾸는 TC 에는 붙이지 않는다.

이 에픽의 위험은 일곱이다.

1. 유형 계산 경로 어딘가에 기준 시각·세운·개인년·지금 대운이 남아 같은 출생 입력의 유형 이름·유형 키·E2·E3 판정이 기준 시각에 따라 바뀌는 일(REQ-e2-e3-54-23-001·002, NFR-e2-e3-54-23-01).
2. 새 시기 지표가 PRD 가 정한 입력(성별 있음: 대운 시작 나이 구간·순역행·좋은 대운 자리·생애 주기 수, 성별 없음: 생애 주기 수)을 쓰지 않거나, 출생 시각 없는 입력의 기본 처리가 바뀌거나, 소축 19·유형 키 32 가 바뀌거나 한 집단에서 32 유형이 다 나오지 않는 일(REQ-e2-e3-54-23-003~005, NFR-e2-e3-54-23-02).
3. 패키지에 고정 기준 시각이나 인자 없는 현재 시각 읽기가 남거나, 연도가 실행 환경 시간대를 따르거나, 올해 운세 문장·운세 달력이 같은 기준 시각에서 바꾸기 전과 달라지는 일(REQ-e2-e3-54-23-006~008).
4. 설계 스펙 문서와 코드의 E2·E3 정의가 어긋나는 일(REQ-e2-e3-54-23-009).
5. 시기 특징 문장이 구간과 맞지 않거나 나이 숫자를 담거나, E2·E3 문장·유형 이름에 현재 국면 낱말이 남는 일, 반응 항목에서 시기 특징이 0개·2개가 되거나 항목 키가 E2 를 가리키지 않는 일, 바꾸기 전 결과가 옛 유형으로 보이는 일(REQ-e2-e3-54-23-010~012·014).
6. 진입이 시기 특징 바로 뒤에 없거나 산 결과에도 남거나 다른 결과·다른 상품의 결제 화면을 여는 일(REQ-e2-e3-54-23-013).
7. 이벤트 다섯이 빠지거나 두 번 나가거나 화면 밖인데 나가거나 저장 실패에도 나가는 일, 매개변수에 출생 입력이나 결과 아이디가 실리는 일, GA4 장애가 결과·반응·진입을 막는 일, 태그가 두 개가 되는 일(REQ-e2-e3-54-23-015~022). `type_changed` 가 해 경계 앞뒤 유형 바뀜을 잘못 재는 일(MET-e2-e3-54-23-03, ADR-0027 2.5).

그래서 엔진·축·문장 계산과 배포 전제(604명 표본)는 ADR-0026 6절의 순수 함수와 시험 도움 모듈을 부르는 integration TC 로, 결과 페이지 배치·Key·항목 키·진입 목적지는 ADR-0016 결과 페이지 시험 진입점을 서버 렌더한 HTML 로 보는 integration TC 로, 반응 누름·처음 보임·결과 보기·결제 화면과 GA4 이벤트는 jsdom 에서 컴포넌트를 렌더하는 widget TC 로, 바꾸기 전과 같아야 하는 값(소축 ID·유형 키 목록, 출생 시각 기본 처리, 올해 운세 문장·운세 달력)은 바꾸기 전 커밋에서 뽑아 커밋한 골든 파일과 견주는 golden TC 로 본다. 실제 브라우저에서 GA4 를 막았을 때의 동작과 다른 에픽 기존 시험의 결과는 device_manual TC 로 사람 서명을 받는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 순수 함수·서버 모듈·페이지 시험 진입점·API 처리기를 부르고 반환값·저장소 상태·HTML 을 본다. HTML 은 `react-dom/server` 로 만든 문자열을 `jsdom` 의 `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | ADR-0026 `kstYear`·`KST_OFFSET_MS`·`computeTimingIndicators`·`luckStartBandOf`·`lifeCyclesOf`·`LUCK_START_BAND_AGE`·`timingScore`·`judgeE2`·`judgeE3`·`TIMING_BAND_CUTS`·`E2_E3_SCALE`·`TIMING_AXIS_SPEC`·`SUB_AXIS_IDS`·`TYPE_KEYS`·`computeAxes`·`TIMING_SENTENCES`·`timingSentence`·`CURRENT_PHASE_WORDS`·`findCurrentPhaseWords`·`E2_E3_TRAIT_SENTENCES`·`TIMING_TYPE_NAME_KEYS`·`typeName`·`yearFortuneText`·`timingReadingOf`·`REFERENCE_TIME_2026_09_06`·`BOUNDARY_REFERENCE_TIMES`·`syntheticSample604`·`withoutGender`·`typeSnapshot`·`countTypeChanges`·`distinctTypeKeys`·`findClockReads`·`readTimingSpecBlock`·`TIMING_SPEC_DOC_PATH`, ADR-0027 `isTimingAxisSource`·`TIMING_ITEM_SYSTEM`·`timingItemKey`·`reactionItemKeysOf`·`traitAxisOfSource`·`TRAIT_AXES`·`assembleResultBody`·`luckDeepEntryShownFor`·`timingUxKey`·`RESULT_BODY_CHUNK_ELEMENTS`·`luckDeepCheckoutTarget`·`getTimingMessages`·`luckDeepEntryLabel`·`TIMING_VIEW_THRESHOLD`·`seedLegacyResults`·`LEGACY_RESULT_FIXTURES_PATH`, ADR-0016 `buildResultReading`·`resultPageElement`·`pickReactionItems`, ADR-0017 `handleReactionRequest`, ADR-0023 `submitBirthForm`, ADR-0021 `isPaidSaleOpen`, ADR-0005 운세 달력 계산 함수 |
| widget | jsdom 에서 컴포넌트와 시험 진입점 결과를 `@testing-library/react` 로 렌더하고 누르거나 관찰자 대역을 움직인 뒤 `[data-ux-key="..."]`·`aria-*` 와 GA4 대역의 호출 목록을 본다 | ADR-0027 `ResultViewTracker`·`typeChangeFlag`·`resultPathKey`·`TYPE_SEEN_STORAGE_KEY`·`TYPE_SEEN_MAX_ENTRIES`·`localStorageTypeSeenStore`·`TrackOnFirstView`·`ReactionList`·`ANALYTICS_PARAM_VALUES`·`ANALYTICS_EVENT_PARAMS`·`followLuckDeepEntryForTest`, ADR-0024 `installGtagProbe`·`trackEvent`·`resetAnalyticsForTest`·`ConsentProvider`·`AnalyticsLoader`, ADR-0012 `checkoutFlowScreenElement`·`MemoryPurchaseStore`·`PaymentWindowOpener`, ADR-0004 `checkoutScreenElement` |
| golden | 이 에픽 epic root 가 갈라진 main 커밋에서 작성 task(TASK-0b)가 뽑아 커밋한 JSON 파일과 지금 판을 값 그대로 견준다. 픽셀 비교는 하지 않는다 | 1절 「골든 파일」 |
| device_manual | 사람이 개발 서버의 실제 브라우저(Playwright 로 연 Chrome 포함)나 S5 시험 대상 커밋의 시험 실행 결과와 Source 저장소를 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.e2_e3_54_23.` 를 붙인 문자열이다(예: `02.timing_item` = `ux.e2_e3_54_23.02.timing_item`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 상수로 두고 `timingUxKey` 가 같은 문자열을 내는지 파일 머리에서 먼저 단언한다. 기존 요소는 원래 에픽 Key 를 쓴다: 반응 묶음 `ux.result_expectation_gap.03.reaction_list`, 성격 특징 항목 `ux.result_expectation_gap.03.reaction_item`, 유료 안내 자리 진입 `ux.result_expectation_gap.01.paid_checkout_entry`(ADR-0027 2.4). 유형 이름 요소는 result-expectation-gap 레지스트리의 유형 이름 Key 이고 이 문서는 `TYPE_NAME_KEY` 로 적는다(N절 2).
- 출생 입력 픽스처(`BirthInput`, ADR-0026 6절). 성별 값의 꼴은 `syntheticSample604()` 가 쓰는 꼴(`male`·`female`)을 따른다.
  - P1 `1990-05-17`, 남, `08:30`, 서울 (성별 있음·시각 있음)
  - P2 = `withoutGender(P1)` (성별 없음·시각 있음)
  - P3 `1985-11-03`, 여, 시각 없음, 서울 (성별 있음·시각 없음)
  - P4 = `withoutGender(P3)` (성별 없음·시각 없음)
  - P5 `2001-02-03`, 남, `23:40`, 서울 (입춘 앞 날)
  - P6 `1972-12-31`, 여, `00:10`, 서울 (해 마지막 날)
- 구간 픽스처 B: `syntheticSample604()` 를 차례로 훑어 성별 있는 집단에서 `judgeE2(computeTimingIndicators(x)).band` 가 `early`·`mid`·`late` 인 첫 사람 하나씩, 같은 방법으로 `withoutGender` 집단에서 하나씩, 모두 여섯을 고른다. 고른 뒤 여섯이 모두 찾아졌는지 먼저 단언한다(찾지 못하면 TC 실패).
- 기준 시각: `R0 = REFERENCE_TIME_2026_09_06`(2026-09-06T00:00:00+09:00). 세 기준 시각 `BOUNDARY_REFERENCE_TIMES` 는 2026-09-06·2027-01-01·2031-01-01 각 00:00 KST 이고 TC 머리에서 그 세 값의 `toISOString()` 이 `2026-09-05T15:00:00.000Z`·`2026-12-31T15:00:00.000Z`·`2030-12-31T15:00:00.000Z` 인지 먼저 단언한다.
- 결과 만들기와 문맥: 결과 화면 TC 는 시험 저장소 `sqliteD1()` 에 ADR-0023 `submitBirthForm({ locale, birth })` 로 결과를 만들고 돌아온 `resultId` 로 ADR-0016 `resultPageElement(locale, resultId)` 를 렌더한다. 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([그 결과 id])` 를 내게 한 문맥이고, 「다른 브라우저」 는 null 을 내게 한 문맥이다(epic-20261102 테스트 계획 1절과 같다). 결과 페이지가 읽는 지금 시각(ADR-0005 `getNow()`)은 `R0` 를 내게 모듈 대체한다.
- 영어 문맥: `en` 렌더가 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 파일 머리에서 `en` 이 켜졌는지 먼저 단언한다. 판매 여부는 TC 가 정한 값으로 `isPaidSaleOpen` 을 모듈 대체한다. 끝에서 되돌린다(ADR-0028 7절 전제).
- 「지원하는 언어 판」: `Object.keys(TIMING_SENTENCES)` 다. 파일 머리에서 그 목록이 `Object.keys(CURRENT_PHASE_WORDS)`·`Object.keys(E2_E3_TRAIT_SENTENCES)` 와 같고 `ko`·`en` 을 담는지 먼저 단언한다.
- 「바로 다음 요소」: 요소 S 의 자손을 건너뛴 문서 순서상 첫 요소다(`TreeWalker` 로 S 의 마지막 자손 다음 요소). 결과를 만든 브라우저에서 S 는 `02.timing_item`, 다른 브라우저에서 S 는 `01.timing_text` 다(keys.md 의 진입 설명, N절 4).
- 시기 특징 문장 요소: 결과를 만든 브라우저는 `02.timing_item_text`, 다른 브라우저는 `01.timing_text` 다. 「시기 특징 문장 수」 는 두 Key 요소 수의 합이다.
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. `calls` 가운데 `command === 'event'` 인 것을 이벤트로 센다. 대역이 늘 0건을 내 거짓 통과하는 일을 막으려고 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. 이벤트 매개변수 가운데 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키를 「사용자 정의 매개변수」 로 본다(ADR-0024).
- 관찰자 대역: `IntersectionObserver` 는 만들어진 인스턴스·`observe` 대상·`threshold` 옵션을 기록하고 테스트가 `fire(target, { isIntersecting, intersectionRatio })` 로 콜백을 부르는 대역으로 바꾼다. 끝에서 되돌린다.
- 반응 요청: 반응을 누르는 widget TC 는 전역 `fetch` 를 `POST /api/result-reactions` 요청을 ADR-0017 `handleReactionRequest` 로 넘기는 대역으로 바꾼다. 저장소는 `sqliteD1()`, 쿠키는 결과를 만든 브라우저 문맥이다. 「저장소 오류」 는 그 저장소의 쓰기 메서드가 throw 하게 바꾼 것이고, 「오프라인」 은 `fetch` 대역이 `TypeError('Failed to fetch')` 로 reject 하는 것이다.
- 결제 흐름: 결제 버튼을 누르는 TC 는 ADR-0012 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId, locale: 'ko', renderCountry: 'KR', store, opener, startCalls })` 를 렌더한다. `store` 는 새 `MemoryPurchaseStore`, `opener` 는 호출을 기록하고 `{ kind: 'paid', paymentId: 'pay-test' }` 를 내는 대역이다(epic-20261102 테스트 계획 1절 「결제 흐름」 과 같다).
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
- 시계: 테스트는 `TZ` 를 정하지 않는다. 시험 시계를 옮기는 TC 는 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 만 쓴다. 기준 시각은 늘 인자로 넘긴다.
- 문구: 판정의 정본은 화면 명세 3절 표다. TASK-0b 가 UX-e2-e3-54-23-01·02 3절의 시기 특징 문장 여섯과 진입 문구 둘, 반응 항목 문구를 테스트 안 상수로 옮기고, ADR 상수(`TIMING_SENTENCES`·`getTimingMessages`)가 그 값과 글자 그대로 같은지 먼저 단언한다. 진입 문구의 가격 자리는 결제 화면이 쓰는 기존 luck-deep 가격 표기 함수 값이다(ADR-0027 2.4). ko 판은 지금 `10년 단위 인생 흐름 상세 보기 (1,000원)` 이다.

골든 파일: TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `test/acceptance/e2-e3-54-23/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다. 정의를 바꾸는 PR 보다 앞선 PR 에 담는다(ADR-0028 7절 전제).

- `axes-keys.json`: 그 커밋의 소축 ID 목록과 유형 키 목록(`SUB_AXIS_IDS`·`TYPE_KEYS` 자리의 기존 상수, 이름은 ADR-0026 N절 TASK-0a 확인).
- `birth-time-default.json`: P3·P4 와 P1·P5·P6 에서 출생 시각을 지운 입력마다 그 커밋 엔진이 내는 대운수(대운 시작 나이)와 순역행(성별 있는 입력만). 성별 없는 입력은 대운 구획이 없다는 사실(`null`)을 적는다.
- `year-calendar.<locale>.json`: 로캘 `ko`·`en` 과 P1~P6 마다 그 커밋 엔진이 기준 시각 2026-09-06(그 커밋의 고정 기준 시각) 으로 낸 올해 운세 문장과, ADR-0005 운세 달력 계산 함수가 2026-09-06 KST 가 든 기간(달력 화면 기본 기간)에 낸 칸 전체(칸 날짜·칸 값).
- 바꾸기 전 결과 덤프 `LEGACY_RESULT_FIXTURES_PATH`(ADR-0027 6절): 그 커밋으로 만든 개인 결과 20건의 결과 행(P1~P6 와 `syntheticSample604()` 의 앞 14명)과 행마다 그 커밋 결과 화면이 보인 유형 이름·유형 키(`before` 칸).

## 3. 테스트 계획 4절 실행 환경 (원문)

- 테스트 루트: widget·golden TC 는 `test/acceptance/e2-e3-54-23/`, integration TC 는 `integration_test/acceptance/e2-e3-54-23/` 에 둔다. 골든 파일은 `test/acceptance/e2-e3-54-23/__golden__/`, `tz-probe` 는 `integration_test/acceptance/e2-e3-54-23/` 아래에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0028 7절이 가리키는 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance …`)이 돈다. CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 배포 전제 TC(TC-e2-e3-54-23-033·034)도 이 루트라 CIC-0002 의 `ultra-acceptance-report` 에 남는다(ADR-0028 2절 배포 전 확인 1).
- 실행기: vitest. widget·golden TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다. 페이지 진입점 HTML 은 `react-dom/server` 로 만든다(안에 async 서버 컴포넌트가 있으면 스트리밍 렌더). TC-e2-e3-54-23-002 의 `expectTypeOf` 는 CIC-0001 의 `typecheck` 가 테스트 파일을 담는지에 기대므로 TASK-0d 가 담기는지 본다. 담지 않으면 같은 단언을 `vitest --typecheck` 로 도는 인수 파일에 둔다.
- 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. TC-e2-e3-54-23-011 만 자식 프로세스 환경에 `TZ` 를 준다. `tz-probe` 실행 방법(lockfile 에 있는 TypeScript 실행 도구로 `node` 자식 프로세스를 띄운다)은 TASK-0d 가 정하고 새 의존을 더하지 않는다. 도구가 없으면 vitest 를 `TZ` 를 준 자식 프로세스로 그 파일 하나만 다시 돌린다.
- 시험 시간: TC-e2-e3-54-23-001·004·033·034 는 표본·후보를 여러 번 계산한다. vitest 기본 제한(5초)을 넘으면 그 파일 안에서 시간 제한을 정한다(ADR-0028 7절 전제). job 명령에 인자를 더하지 않는다. 실행기 속도로 흔들리면 기준을 늘리지 않고 S5 가 flaky 로 판정한다.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 job 환경에 넣지 않는다(ADR-0028 7절 전제). 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘기고, 로캘·판매 여부는 모듈 대체로 정하고 되돌린다.
- 시험 DB: 결과 화면·반응·구매 기록 TC 는 기존 대역 `sqliteD1()` 을 쓴다. 이관이 없다.
- 결과 소유 쿠키의 HMAC 키는 기존 시험이 쓰는 시험 값 방식을 따른다. 운영 키나 새 CI 환경 값을 쓰지 않는다.
- 도구 판: Node, vitest, React Testing Library, `@testing-library/user-event`, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. TC-e2-e3-54-23-030 은 개발 서버와 Chrome(Playwright 로 열어도 된다)으로, TC-e2-e3-54-23-010 은 S5 시험 대상 커밋의 로컬 실행과 Source git 으로 확인한다.
- 외부 호출: GA4·결제 대행사·운영 저장소에 닿지 않는다. 자동 TC 는 실제 gtag.js 를 불러오지 않고 결제창은 `PaymentWindowOpener` 대역이다. 그 밖의 네트워크 호출은 막는다.

## N. Notes

- 이 계획(INDEX N절 상류 확인 요청 4)은 「GA4 대역」 머리 단언의 예외를 하나 둔다: `baseline: green` 인 TC-027·031·032 파일은 `trackEvent('checkout_view', { product: 'luck-deep' })` 1건으로 같은 거짓 통과 막기를 한다(TASK-0b 2절).
