# context/TASK-0d — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 따르는 테스트 계획 머리말·1·4·5절과 ADR 해당 절을 옮긴 사본이다. TC 원문은 `context/TASK-1.md` 3절(TC-001·007·008·009)과 `context/TASK-2.md` 3절(TC-002~006)에 있다. 6절 시그니처는 `context/TASK-0a.md` 6절이다.

| 원본(Product) | git blob |
|---|---|
| epics/epic-20261115-i2/test-plan.md | 759ea19966f0968b159eaadfd594a08985ee88e3 |
| decisions/adr/0040-literature-source-audit.md | 7365fecac4ff221cfe2e8c607ad6843b67383ed2 |
| epics/epic-20261115-i2/ux/keys.md | 78dac8c5726cc06bdbcf1ba6ae1f72f94e67cebb |
| epics/epic-20261115-i2/analytics-spec.md | 96e478d318a2fbb79f3ccc5e37bbc0f1187b5350 |

## 1. 테스트 계획 머리말 (사본)

- 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261115-i2-001 범위 안 판정마다 근거 보기에 문헌 이름이나 자체 해석 문장이 보인다', ...)`. 테스트 태그에는 두지 않는다.
- 이 계획에는 device_manual TC 가 없다.
- 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 이 계획에서 `baseline: green` 은 TC-005·006·007·008·009 다.

## 2. 테스트 계획 1절 범위와 전략 (사본)

| oracle | 이 계획에서의 뜻 |
|---|---|
| golden | 커밋한 JSON(대조 task 가 출처 규칙으로 손으로 셈한 `judgment-golden.json`, 기준 task 가 `JUDGMENT_BASE_COMMIT` 판정 코드로 뽑은 `judgment-regression-base.json`·`sentence-table-base.json`·`judgment-rule-source-base.json`)과 지금 판의 값·글을 그대로 견준다. 픽셀 비교는 하지 않는다 |
| integration | Node 환경에서 엔진 함수·시험 도움 모듈·결과 페이지 시험 진입점을 부르고 반환값과 서버 렌더 HTML(`jsdom` 으로 읽어 `[data-ux-key="..."]` 로 찾음)을 본다 |
| widget | jsdom 에서 결과 화면·결제 화면을 `@testing-library/react` 로 렌더하고 누른 뒤 `[data-ux-key="..."]` 와 GA4 대역 호출 목록을 본다 |

공통 규칙:

- 파일: TC 하나에 시험 파일 하나다. 파일 머리 단언이 다른 TC 의 소유 task 값을 끌어들이지 않게 하려는 것이다(체크리스트 plan-qa-07, ADR-0040 N절 「S4a 계획에 남기는 것」).
- Key: 이 에픽 Key 는 `ux.epic_20261115_i2.01.` 아래 여덟이다(keys.md 2절). 테스트는 레지스트리 값(`uxkey:` 를 뗀 값)을 상수로 둔다. 출처 줄 Key 다섯을 찾는 파일(TC-001·004)의 머리에서만 `sourceNoteUxKey('source_note')` 등 다섯이 같은 문자열을 내고 `AUDIT_SYSTEM_ATTR` 가 `'data-audit-system'` 인지 단언한다. 묶음 Key 셋을 찾는 파일(TC-004)의 머리에서만 `fixedJudgmentUxKey('personality_traits')` 등 셋이 같은 문자열을 내는지 단언한다. 두 함수는 묶음·출처 줄 task 가 채우므로 `baseline: green` TC(005~009) 파일에는 이 단언을 두지 않는다(그 TC 들은 이 Key 를 찾지 않는다). 기존 요소는 원래 Key 를 쓴다: 반응 항목 글 `ux.result_expectation_gap.03.reaction_text`, 맞다 `…03.reaction_yes`, 저장됨 `…03.reaction_saved`, 결제 진입 `ux.epic_20261104.03.guide_button`, 결제 화면 상품 이름 `ux.epic_20261104.04.product_name`, 결제 버튼 `ux.open_to_unlock.04.pay_button`(keys.md N절, UX-epic-20261115-i2-02 4절). `observeFixedJudgmentScreen`(ADR-0033 6절)은 묶음을 `fixedJudgmentUxKey` 가 낸 이 에픽 Key 로 찾는다(ADR-0040 2.7).
  - 이 에픽 Key 여덟: `ux.epic_20261115_i2.01.personality_traits`·`wealth_text`·`business_text`·`source_note`·`source_judgment`·`source_title`·`source_gist`·`self_interpretation`.
  - S4a 주: 이 계획에서 `fixedJudgmentUxKey`·`sourceNoteUxKey`·`AUDIT_SYSTEM_ATTR` 는 TASK-0a 가 실제 값으로 둔다. 그래서 TC-001·004 머리 단언은 작성 시점에 통과한다.
- 대조표와 목록: 「범위 안 행」 은 `IN_SCOPE_SYSTEMS`(`area` 가 `personality`·`wealth`·`business`), 「성격 행」 은 그 가운데 `area === 'personality'`, 「재물·사업 행」 은 `area` 가 `wealth`·`business` 인 행이다. 「대상 판정」 은 `TARGET_SYSTEMS`(`source.kind === 'literature'`), 「출처 없음 행」 은 범위 안 행 가운데 `source.kind === 'none'`, 「고친 판정」 은 `FIXED_SYSTEMS`, 「그 값을 입력으로 쓰는 판정」 은 `DEPENDENT_SYSTEMS`, 「대상 판정 축」 은 `TARGET_TRAIT_AXES` 다(ADR-0040 2.3·6절). 「기둥 행」 은 `area === 'pillars'` 인 행이다. 테스트는 목록을 손으로 적지 않고 이 상수에서 읽고, 쓰는 파일 머리에서 그 상수가 끌어내는 함수(`inScopeSystems`·`targetSystems`·`fixedSystems`·`dependentSystems`)를 `JUDGMENT_AUDIT` 에 적용한 값과 같은지 먼저 단언한다.
- 지원 언어 판: `ko`·`en`. `en` 결과 화면이 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 끝에서 되돌린다.
- 기준 시각: `R0 = new Date('2026-11-17T00:00:00+09:00')`. 기준 시각을 받는 함수에는 늘 인자로 넘긴다. 테스트는 `TZ` 를 정하지 않는다(ADR-0040 2.5·7절).
- 결과 화면 문맥: 결과 페이지는 ADR-0012 시험 진입점 `resultPageElement({ locale, country: 'KR', salesOpen: true, store: createMemoryPurchaseStore([]), id })` 로 렌더한다. 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([id])` 를 내게 한 문맥, 「다른 브라우저」 는 null 을 내게 한 문맥이다. 저장소는 기존 대역 `sqliteD1()` 이다. `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다. 픽스처 입력으로 새 결과를 만들 때는 지금 결과 저장 경로(ADR-0016 의 결과 만들기 서버 함수, 이름은 시험 작성 task 가 지금 이름으로 쓴다)를 `sqliteD1()` 에 부른다.
  - S4a 주: 1증분 확인 기록은 `resultPageElement` 의 실제 꼴이 `resultPageElement(locale, resultId)` 이고 창작자 문맥이 `setFixtureCookieHeader(await creatorCookieHeader([resultId]))`(선례 `apps/web/test-support/epic-20261104.ts`)라고 적었다. 지금 꼴로 쓰고 단언 뜻은 그대로 둔다.
- 바꾸기 전 결과 픽스처 L: `seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH)` 가 넣은 결과들이다. 기준 task 가 `JUDGMENT_BASE_COMMIT` 판정 코드로 `judgment-golden.json` 케이스 가운데 골라 결과를 만들고 행을 덤프한다(ADR-0040 2.5). 덤프 행마다 `goldenCaseId`·`system`·`beforeValue`(그 커밋 판정 값)를 함께 적는다. 고르는 조건: (가) `FIXED_SYSTEMS` 의 범위 안 행마다 `beforeValue` 가 `expectedValue` 와 다른 케이스 하나 이상(고친 판정이 0이면 이 조건은 없다), (나) 결과를 만든 브라우저의 반응 항목에 `TARGET_TRAIT_AXES` 축의 항목이 드는 케이스가 골든에 있으면 그 가운데 하나 이상, (다) 재물·사업 대상 판정이 있으면 그 케이스 하나 이상.
  - S4a 주: 이 계획에서 L 은 TASK-0a 가 `apps/web/test-support/__fixtures__/legacy-judgment-results.json` 에 쓰고 `LEGACY_JUDGMENT_RESULTS_PATH` 가 그 경로를 가리킨다.
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_view', { section: 'timing' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 「사용자 정의 매개변수」 다(ADR-0024).
- 반응 요청: 반응을 누르는 TC 는 전역 `fetch` 를 `POST /api/result-reactions` 를 ADR-0017 `handleReactionRequest` 로 넘기는 대역으로 바꾼다(저장소 `sqliteD1()`, 결과를 만든 브라우저 쿠키).
- 실패 메시지: 목록이 비어 TC 를 세울 수 없을 때(예: 픽스처를 찾지 못한 범위 안 판정, 대상 판정 축 반응 항목 0개)는 건너뛰지 않고 실패하며 메시지에 그 사실을 싣는다. 대상 판정 0개로 TC-007 이 서지 못하는 것은 ADR-0040 N절과 hypothesis 3절의 신호다.

## 3. 테스트 계획 4절 실행 환경 (사본)

- 테스트 루트: golden·widget TC 는 `test/acceptance/epic-20261115-i2/`, integration TC 는 `integration_test/acceptance/epic-20261115-i2/` 에 둔다. Product `pipeline.yaml` `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0040 7절대로 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. 이 계획이 만드는 골든 `axes-keys.json` 은 `test/acceptance/epic-20261115-i2/__golden__/` 에 두고 머리 칸 `source_commit`·`extracted_by` 를 둔다. 대조 task 의 판정 골든과 기준 task 의 바꾸기 전 기준 넷은 ADR-0040 6절 경로(`apps/web/test-support/__fixtures__/`)를 읽는다.
- 순서: 대조 task 가 `JUDGMENT_AUDIT` 새 칸(`nameEn`·`source`·`codeRule`)·`judgment-golden.json` 을 커밋하고, 기준 task 가 `dump-judgment-base` 로 회귀 기준·문장표 기준·규칙 원문 기준·L 덤프를 뽑은 뒤 시험 작성 task 가 `axes-keys.json` 을 뽑고 인수 시험을 쓴다. 골든은 코드를 돌려 만들지 않는다.
- 실행기: vitest. golden·integration 파일은 `// @vitest-environment node`, widget 파일은 `// @vitest-environment jsdom` 을 머리에 둔다. 서버 렌더는 `react-dom/server` 다. 실행은 CIC-0002 job 이다.
- 시험 시간: TC-epic-20261115-i2-005 는 604명 표본을 여러 번 계산한다. vitest 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다. 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
- 외부 호출: GA4·결제 대행사·운영 D1·문헌 웹 판본에 닿지 않는다. 시험 DB 는 `sqliteD1()`, 결제창은 대역이다. 대조표·골든·기준은 커밋한 파일만 읽는다.
- 도구 판: Node·vitest·React Testing Library·`@testing-library/user-event`·jsdom·TypeScript 는 Source lockfile 의 기존 고정 판을 따른다.

## 4. TC 와 파일 배치 (S4a)

| TC | oracle | 파일 | tested-by task |
|---|---|---|---|
| TC-epic-20261115-i2-001 | integration | `integration_test/acceptance/epic-20261115-i2/source-notes.test.ts` | TASK-1 |
| TC-epic-20261115-i2-002 | golden | `test/acceptance/epic-20261115-i2/personality-judgments.test.ts` | TASK-2 |
| TC-epic-20261115-i2-003 | golden | `test/acceptance/epic-20261115-i2/wealth-business-judgments.test.ts` | TASK-2 |
| TC-epic-20261115-i2-004 | integration | `integration_test/acceptance/epic-20261115-i2/legacy-result-screen.test.ts` | TASK-2 |
| TC-epic-20261115-i2-005(baseline green) | integration | `integration_test/acceptance/epic-20261115-i2/structure.test.ts` | TASK-2 |
| TC-epic-20261115-i2-006(baseline green) | golden | `test/acceptance/epic-20261115-i2/regression.test.ts` | TASK-2 |
| TC-epic-20261115-i2-007(baseline green) | widget | `test/acceptance/epic-20261115-i2/trait-feedback.test.tsx` | TASK-1·2 |
| TC-epic-20261115-i2-008(baseline green) | widget | `test/acceptance/epic-20261115-i2/checkout-view.test.tsx` | TASK-1·2 |
| TC-epic-20261115-i2-009(baseline green) | widget | `test/acceptance/epic-20261115-i2/purchase-click.test.tsx` | TASK-1·2 |

여러 파일이 함께 쓰는 도움(픽스처 읽기·문맥 만들기)은 `test/acceptance/epic-20261115-i2/support/`·`integration_test/acceptance/epic-20261115-i2/support/` 에 둔다. 도움 안에서 단언하지 않는다(머리 단언은 각 파일에 둔다).

## 5. 테스트 계획 5절 회귀 보존 (사본)

- 1증분 인수 시험: TC-epic-20261115-002~009 는 같은 번호의 이 증분 AC 로 이어져 시험 작성 task 가 이 증분 TC 로 옮겨 쓰고 옛 시험을 지운다(ADR-0040 2.8). TC-epic-20261115-001(기둥)은 단언을 바꾸지 않고 green 이어야 한다.
- e2-e3-54-23 배포 전제 TC(TC-e2-e3-54-23-033·034·035)와 결정성 TC 는 단언을 바꾸지 않고 green 이어야 한다(AC-epic-20261115-i2-005).
- result-expectation-gap 반응 항목 시험: 반응 항목은 성격 특징 문장 앞 3~4개 그대로다. 개수·고르기 순서 단언은 바꾸지 않는다. 고친 판정 때문에 고른 문장 글이 달라진 단언만 판정을 고치는 task 가 대조표 차이로 다시 뽑는다(ADR-0040 2.8).
- ADR-0019 문장 고르기 골든(`selection-base.json`)과 문체 시험: 판정을 고친 커밋에서 다시 뽑고 차이가 TC-epic-20261115-i2-006 의 `EXCLUDED` 밖에 없어야 한다(ADR-0040 2.4). 고친 한국어 문장·한국어 규칙 요지·자체 해석 문장도 문체 위반 0 이다.
- 근거 보기 본문 모델과 성격 설명 구획 모델을 통째로 견주는 기존 시험은 `sourceNotes`·`groupRuns` 칸을 넣는 task 가 `toMatchObject` 로 바꾸고 기대값은 바꾸지 않는다(ADR-0040 2.7·2.8). 유료 안내 자리 골든 등 결과 화면 HTML 시험은 묶음 `div` 와 근거 보기 출처 줄 밖이 그대로라 기대값을 고치지 않고 green 이어야 한다.
- epic-20261102·e2-e3-54-23 GA4·동의 시험: 이벤트 이름·매개변수·세는 시점이 바뀌지 않는다(TC-epic-20261115-i2-007~009).
- 유형 페이지(type-intro-pages-32) 시험: 유형 특징 문장 글이 대조표 `after` 로 따라 바뀔 수 있다. 글자를 박은 단언은 기대값만 바꾸고 주소·제목·설명 메타·사이트맵 단언은 그대로다.
- 궁합·그룹·올해·이번 주 운세 시험: 기대값을 고치지 않고 green 이어야 한다.

## 6. 테스트 계획 N절 `baseline: green` 판단 (사본)

- TC-epic-20261115-i2-005·006 은 바꾸기 전 동작이 그대로인지 본다. 작성 task 시점에는 판정 코드가 `JUDGMENT_BASE_COMMIT` 과 같아 green 이다.
- TC-epic-20261115-i2-007~009 는 이벤트 코드를 바꾸지 않는다는 REQ-epic-20261115-i2-007·008 을 본다. TC-007 은 반응 항목과 축을 기존 함수(`buildResultReading`·`pickReactionItems`·`traitAxisOfSource`)로 고르고 이 에픽 Key 를 찾지 않아 묶음 task 앞에서도 선다.
- 동작을 바꾸는 TC-epic-20261115-i2-001~004 에는 달지 않았다. TC-001·004 는 출처 줄이 새로 생겨야 green 이라 작성 task 시점에 늘 red 다. TC-002·003 은 성격(재물·사업) 대상 판정에 `mismatch` 가 없으면 작성 task 시점에 green 일 수 있다. 그때 작성 task 의 red-first 를 어떻게 다룰지는 대조 task 결과를 본 S4a 계획과 허브가 정한다.
  - S4a 결정: 그 경우 TASK-0d 는 task 글로 green 을 허용하지 않고 `spec_gap` 으로 멈춘다(task V2). 검증은 S3 승인본의 `baseline` 칸만 읽으므로 테스트 계획을 고치는 CR 이 필요하다.

## 7. ADR-0040 2.8 마지막 불릿과 7절 CIC-0002 (사본)

- 1증분 인수 시험의 TC-epic-20261115-002~009 는 같은 번호의 이 증분 AC 로 이어지므로 시험 작성 task 가 이 증분 TC 로 옮겨 쓰고 옛 시험은 지운다. 그러지 않으면 1증분의 실패 시험이 인수 job 에 남는다. 기둥 시험 TC-epic-20261115-001 은 그대로 둔다.
- CIC-0002 인수 테스트(비필수): `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` → 업로드. 테스트 계획의 자동 TC 는 모두 경로에 `test/acceptance` 나 `integration_test/acceptance` 가 드는 곳에 둔다. GA4 전송을 가로채는 TC 는 앞 에픽의 시험 문맥(`installGtagProbe`)을 그대로 쓴다.
- 시험은 네트워크·운영 GA4·운영 D1·문헌 웹 판본을 쓰지 않는다. 대조표·골든·바꾸기 전 기준은 커밋한 파일만 읽는다.

## 8. S4a 가 Source 에서 본 1증분 인수 시험 (2026-11-18)

- `test/acceptance/epic-20261115/`: `pillars.test.ts`(TC-001, 남긴다), `judgments.test.ts`(TC-002·003), `regression.test.ts`(TC-006), `events.test.tsx`(TC-007~009), `env.test.tsx`, `support/jsdom-legacy-results.ts`(옛 L 경로를 상수로 박음), `__golden__/`(`axes-keys.json`·`axes-keys.qextract.ts`·`golden-write.ts`·`legacy-judgment-results.json`·`legacy-judgment-results.qextract.ts`·`vitest.extract.config.ts`).
- `integration_test/acceptance/epic-20261115/`: `result-screen.test.ts`(TC-004), `structure.test.ts`(TC-005), `env.test.ts`(65행이 jsdom 도움의 옛 L 경로와 원래 상수를 견준다), `support/heads.ts`(L `source_commit` 이 bf5ee444 로 시작한다고 단언).
- `pillars.test.ts` 가 위 파일 가운데 무엇을 import 하는지 먼저 보고 그것은 남긴다.
