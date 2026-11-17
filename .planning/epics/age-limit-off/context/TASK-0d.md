# TASK-0d 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 인수 테스트를 쓸 때 따르는 테스트 계획 원문이다. TC 일곱의 원문은 `context/TASK-1.md` 4절(TC-001·002·003·005)과 `context/TASK-2.md` 4절(TC-004·006·007)에 있다. 6절 시그니처·고정 문구·S4a 가 본 Source 값은 `context/TASK-0a.md` 2·4·5절이다.

| 원본(Product) | git_blob |
|---|---|
| epics/age-limit-off/test-plan.md | 349f8f58d34b8abb8a60d5305e9f534567b0c191 |
| decisions/adr/0036-age-gate-switch.md | 257b8fe1ab902b46f3a94df77fce4a7f9f783fa9 |

## 1. 테스트 계획 1절 범위와 전략

원본: test-plan.md 1절 (git_blob `349f8f58d34b8abb8a60d5305e9f534567b0c191`)

> lite 경로라 AC 마다 TC 하나를 둔다(AC 일곱, TC 일곱). 이 에픽의 위험은 다섯이다.
>
> - 거절 지점 하나가 옛 14 비교를 남기는 일. 그러면 그 폼만 한국어판 아이 입력을 거절하거나, 스위치를 14 로 되돌려도 그 폼만 풀린 채 남는다(ADR-0036 3절 Risks 첫 줄). 그래서 TC-001·003 이 개인 결과·궁합 초대 상대·그룹 참여 세 경로를 따로 제출한다.
> - 나이를 UTC 날짜나 실행기 시간대로 세는 일. KST 날짜가 UTC 날짜와 다른 시각(00:00~08:59 KST)을 TC-002·006 에 하나씩 넣는다.
> - 되돌리기가 이 에픽 전 동작과 글자까지 같지 않은 일. TC-003 은 이 에픽 epic root 가 갈라진 main 커밋에서 뽑은 골든과 글자 그대로 견준다.
> - 나이 신호가 GA4 매개변수·페이지 주소로 새는 일. TC-005 는 아이 흐름과 어른 흐름을 같은 GA4 대역으로 돌려 이벤트 꼴이 같고 생년월일·연도·나이 값이 없는지 본다.
> - 판정 집계가 숫자 밖 값을 내거나 표를 바꾸거나 궁합 상대·기간 밖·생일 당일 행을 잘못 세는 일(TC-006).
>
> AC 일곱이 모두 자동으로 관측할 수 있어 device_manual TC 를 두지 않는다. 배포 뒤 운영 측정(판정 날 집계 명령 실행, GA4 비교 값)은 ADR-0036 2.9 체크리스트의 운영자 몫이고 AC 가 아니다. 그래서 `phase: post_deploy` TC 도 없다.
>
> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0036 6절과 앞 ADR) |
> |---|---|---|
> | integration | Node 환경 프로세스 안에서 제출 처리기·저장소·페이지 시험 진입점·순수 함수를 부르고 반환값·저장소 표 상태·`react-dom/server` HTML·출력 줄을 본다. HTML 은 `jsdom` 의 `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `ageOnKst`·`birthDateInputBounds`·`AGE_GATE_CHECKPOINTS`·`AGE_LIMIT_OFF_UX_KEYS`·`LEGAL_AGE_CLAUSE_EN`·`LEGAL_AGE_PHRASES`·`MINOR_CANCEL_NOTICE_KO`·`createD1JudgmentTallySource`·`computeJudgmentTally`·`formatJudgmentTally`·`CHILD_AGE_LIMIT`·`PAYMENT_START_ROW_PRODUCTS`, ADR-0023 `submitBirthForm`·`birthPageElement`, ADR-0014 `createMatchForTest`·`invitePageElement`, ADR-0003 `termsPageElement`, ADR-0020 `privacyPageElement`, ADR-0004·0029 `checkoutScreenElement`, ADR-0006 `periodCheckoutScreenElement`·`startPeriodPurchase`, ADR-0016 `resultPageElement`, ADR-0018 `parsePeriod`, ADR-0001 `formatKst`·`sqliteD1()` |
> | widget | jsdom 에서 생년월일 폼과 결과·결제 흐름 컴포넌트를 `@testing-library/react` 로 렌더해 입력·누름 뒤의 `[data-ux-key]`·`role`·`aria-*` 와 GA4 대역 호출 목록을 본다 | ADR-0036 6절 「생년월일 폼 세 개」 의 `minAge` prop, `underAgeNoticeText`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`trackEvent`, ADR-0012 `checkoutFlowScreenElement`·`MemoryPurchaseStore`, e2-e3-54-23 `ResultViewTracker` |
> | golden | 이 에픽 epic root 가 갈라진 main 커밋에서 작성 task 가 뽑아 커밋한 JSON 과 지금 판을 글자 그대로 견준다 | 아래 「골든 파일」 |
>
> 공통 규칙:
>
> - Key 표기: 이 에픽 Key 는 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.age_limit_off.` 를 붙인 문자열이다(예: `01.under_age_notice` = `ux.age_limit_off.01.under_age_notice`). 테스트는 `AGE_LIMIT_OFF_UX_KEYS` 를 쓰고, 그 Key 를 쓰는 TC 는 상수 값이 레지스트리 문자열과 같은지 그 TC 안에서 먼저 단언한다. 기존 요소는 원래 에픽 Key 를 쓴다(keys.md N절): 개인 결과 입력 `ux.epic_20261104.02.birth_form`·`.birth_field`·`.submit_button`, 궁합 초대 상대 입력 `ux.epic_20261104.06.invite_form`·`.birth_field`·`.submit_button`, 영어 약관 본문 `ux.global_launch.05.legal_body`, luck-deep 결제 버튼 `ux.open_to_unlock.04.pay_button`, year-deep 결제 버튼 `ux.fortune_calendar.04.pay_button`. 그룹 참여 폼의 Key 는 N절 상류 확인 2 뒤 상수(`GROUP_JOIN_BIRTH_FIELD`·`GROUP_JOIN_SUBMIT`)로 둔다.
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
> - 시각: 시험일 T0 = `2026-11-20T12:00:00+09:00`(KST 날짜 2026-11-20). 서버 `Clock`(ADR-0001)이 읽는 시각은 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 으로 옮긴다. 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다.
> - 생년월일 픽스처(T0 기준): `B0` = `2026-10-21`(30일 전, 만 0세), `B13k` = `2012-11-21`(14번째 생일 하루 전, 만 13세), `B14` = `2012-11-20`(14번째 생일 당일, 만 14세), `B12e` = `2013-11-21`(13번째 생일 하루 전, 만 12세), `B13e` = `2013-11-20`(13번째 생일 당일, 만 13세), `B10` = `2016-05-17`(만 10세), `B30` = `1996-05-17`(만 30세), `BT` = `2026-11-20`(시험일 당일). 2월 29일은 쓰지 않는다(그 규칙은 ADR-0036 단위 시험 `age on kst feb29` 몫). 나머지 칸은 성별 남, 출생 시각 `08:30`, 출생지 서울, 닉네임 `나이시험`(제출 경로의 입력 꼴은 ADR-0019 `BirthFixtureInput`). TC 는 쓰는 픽스처마다 `ageOnKst(픽스처, T0)` 가 위 나이인지 먼저 단언한다.
> - 스위치 값: 「스위치 값을 두지 않음」 은 테스트 파일 머리에서 `vi.unstubAllEnvs()` 뒤 `process.env.AGE_GATE_KO`·`AGE_GATE_EN` 이 `undefined` 인지 단언한 상태다(CI job 환경에 두지 않는다, ADR-0036 7절 전제). 값을 둘 때는 `vi.stubEnv('AGE_GATE_KO', '14')` 처럼 환경 값만 바꾸고 끝에서 `vi.unstubAllEnvs()` 한다. 스위치를 보는 TC 는 `age-gate-source`·`age-gate-config`·`check` 모듈을 모듈 대체하지 않는다(「소스 파일은 그대로 두고 운영 설정 값으로」 를 실제 읽기 경로로 본다).
> - 영어 문맥: `en` 이 필요한 TC 는 ADR-0015 `isGlobalLaunchEnabled`·ADR-0011 `enabledLocales()` 가운데 그 판의 코드가 읽는 쪽을 모듈 대체해 `en` 이 켜지게 하고 파일 머리에서 `en` 이 켜졌는지 먼저 단언한다. 끝에서 되돌린다(ADR-0036 7절 전제).
> - 시험 저장소: 기존 대역 `sqliteD1()` 을 TC 마다 새로 만든다. 결과 수는 개인 결과 표 행 수로 센다(표 이름은 ADR-0036 N절에 TASK-0a 가 적는 이름).
> - 세 제출 경로: (개인) ADR-0023 `submitBirthForm({ locale, birth })`. (궁합 초대 상대) 어른 픽스처 `B30` 으로 초대자 결과를 만든 뒤 초대 상대 제출 서버 경로에 상대 생년월일을 넣는다. ADR-0014 `createMatchForTest` 가 운영 폼과 같은 서버 경로(`AGE_GATE_CHECKPOINTS` 의 그 항목)를 지나면 그것을 쓰고, 아니면 그 서버 액션을 직접 부른다. (그룹 참여) fortune-calendar 그룹을 `B30` 결과로 만든 뒤 `JoinForm` 이 부르는 참여 서버 경로에 참여자 생년월일을 넣는다. 둘째·셋째 진입점 이름은 N절 상류 확인 2 다. 세 경로를 쓰는 TC 는 `AGE_GATE_CHECKPOINTS` 가 셋 이상 항목을 담는지 먼저 단언한다.
> - 「결과 주소가 상태 200 으로 열린다」: 제출이 돌려준 결과 아이디로 ADR-0016 `resultPageElement(locale, rid)` 를 `react-dom/server` 로 렌더해 Next `notFound()`·`redirect()` 가 throw 되지 않고 본문(`main`)이 비지 않은 것이다. 결과 표에 그 아이디 행이 있는지 함께 본다.
> - 문서 순서: 「A 가 B 보다 앞」 은 `A.compareDocumentPosition(B) & Node.DOCUMENT_POSITION_FOLLOWING` 이 참이라는 뜻이다(epic-20261102 테스트 계획 1절과 같다).
> - 본문 텍스트: 페이지 `main` 의 텍스트에서 공백을 하나로 접은 값이다. 「문장」 은 그 텍스트를 `.`·`?`·`!` 뒤 공백에서 나눈 조각이다.
> - GA4 대역: epic-20261102 테스트 계획 1절 「GA4 대역」 그대로다(`resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })`, 머리에서 `trackEvent('home_view', { layout: 'dashboard' })` 1건으로 대역이 동작하는지 먼저 단언하고 다시 놓는다, 기본 칸을 뺀 키가 사용자 정의 매개변수). 결제 버튼을 누르는 흐름은 같은 문서 1절 「결제 흐름」 의 `checkoutFlowScreenElement` 와 `opener` 대역(`{ kind: 'paid', paymentId }`)이다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다. 공통 머리에서 다른 task 가 채울 상수를 견주지 않는다.
>
> 골든 파일: 작성 task 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `integration_test/acceptance/age-limit-off/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓰고 시각은 T0 로 고정한다.
>
> - `under-age-before.json`: (가) 로케일 `ko`·`en` 의 `ui.json` `underAge` 값. (나) T0 에 `B13k` 로 세 제출 경로를 `ko` 로, 개인 경로를 `en` 으로 부른 반환값 전체(JSON 직렬화)와 그 호출 전후 결과·궁합·그룹 참여 행 수. (다) 그 커밋의 만 14세 미만 거절 시험이 안내 요소를 찾던 선택자와, 개인 경로 `ko`·`en` 거절 뒤 렌더한 그 요소의 텍스트. 이 셋을 뽑을 수 없는 경로가 있으면 TC-003 을 통과로 돌리지 않고 N절에 적는다.
> - `legal-before.json`: 로케일 `ko`·`en` 마다 `termsPageElement`·`privacyPageElement` 렌더의 본문 텍스트.
> - `luck-deep-checkout-before.ko.json`: `checkoutScreenElement({ product: 'luck-deep', subjectId, locale: 'ko', phase: 'idle' })` 렌더의 본문 텍스트.

S4a 주(골든):

- 원천 커밋은 `git merge-base origin/main origin/epic/age-limit-off` 다(S4a 가 본 epic root HEAD 는 `bf5ee444`). 뽑는 방법은 `test/acceptance/epic-20261104/__golden__/form-errors.json` 의 `extracted_by` 와 같은 꼴(원천 커밋을 따로 작업트리로 꺼내 그 안에서 추출 스크립트를 돈다)이다. 에픽 작업트리의 `apps`·`packages` 는 바꾸지 않는다.
- (다) 「거절 시험이 안내 요소를 찾던 선택자」: 원천 커밋에는 안내 요소를 찾는 인수 시험이 없다(`context/TASK-0a.md` 5절 (바)). 개인 결과 폼의 오류 요소는 `p#birth-error` 이고(5절 (라)) 원천 커밋의 연기 시험은 글로 찾는다(`text=<underAge>`). 그래서 선택자 칸에는 `#birth-error` 를 적고 근거를 `extracted_by` 옆 칸에 남긴다. 이 해석이 테스트 계획 문장과 맞지 않는다고 보면 그 사실을 PR 본문과 `impl/TASK-0d.md` 에 적는다(테스트 계획 「이 셋을 뽑을 수 없는 경로가 있으면 TC-003 을 통과로 돌리지 않는다」 는 그대로 지킨다).
- (나) 그룹 참여 경로의 반환값은 `group-actions.ts` 참여 함수의 반환(`{ status: 'error', code: 'invalid_input' }`)이다.
- 골든 재현성(`plan-qa-09`): 같은 원천 커밋에서 두 번 뽑아 두 파일이 바이트까지 같은지 확인하고 PR 본문에 적는다.

## 2. 테스트 계획 4절 실행 환경

원본: test-plan.md 4절 (git_blob `349f8f58d34b8abb8a60d5305e9f534567b0c191`)

> - 테스트 루트: integration·golden TC(001·003·004·006·007)는 `integration_test/acceptance/age-limit-off/`, widget TC(002·005)는 `test/acceptance/age-limit-off/` 에 둔다. TC-003 은 폼을 렌더하므로 그 파일만 jsdom 환경이다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0036 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 실행기: vitest. integration 파일은 머리에 `// @vitest-environment node`, widget 파일과 TC-003 파일은 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. 한쪽만 red 면 시간대 의존 결함이다.
> - 환경 값: `AGE_GATE_KO`·`AGE_GATE_EN`·`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0036 7절 전제). 스위치 값은 TC 안에서 `vi.stubEnv` 로만 두고 되돌린다. TC-003 의 자식 프로세스에만 `AGE_GATE_KO=14`·`AGE_GATE_EN=14` 를 준다.
> - 시험 DB: `sqliteD1()`. TC 마다 새로 만든다.
> - 외부 호출: 운영 D1·운영 Worker·GA4·결제 대행에 닿지 않는다. GA4 는 `installGtagProbe` 대역, 결제는 `opener` 대역과 결제 대행 대역이다.
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

S4a 가 본 진입점(TC 원문의 이름과 Source 위치): `submitBirthForm`·`birthPageElement` 는 `apps/web/components/start-intent/birth-flow.ts`, `createMatchForTest` 는 `apps/web/components/global-launch/__tests__/locale-screens.tsx:130`(그리고 `apps/web/test-support/locale-flows.ts:34`), `invitePageElement` 는 `apps/web/test-support/epic-20261104/forms.ts:48`, `termsPageElement` 는 `apps/web/components/open-step/refund-policy-page.tsx:45`, `privacyPageElement` 는 `apps/web/components/legal/privacy-page-element.ts:15`, `checkoutScreenElement` 는 `apps/web/components/open-step/__tests__/premium-screens.tsx:68`, `periodCheckoutScreenElement` 는 `apps/web/components/fortune-calendar/__tests__/period-screens.tsx:25`, `checkoutFlowScreenElement` 는 `apps/web/components/global-launch/__tests__/sale-screens.tsx:157`, `resultPageElement(locale, id)` 는 `apps/web/components/result-layout/result-page-element.ts:14`, `startPeriodPurchase` 는 `apps/web/server/fortune-calendar/start-purchase.ts:89`, `parsePeriod` 는 `apps/web/server/metrics/period.ts:16`, `installGtagProbe` 는 `apps/web/lib/analytics/__tests__/gtag-probe.ts:43`, `sqliteD1` 은 `apps/web/lib/__tests__/sqliteD1.ts:66`. 그룹 참여 서버 진입점은 `apps/web/server/groups/group-actions.ts` 의 참여 함수(147행이 `parseJoinInput` 을 부른다)이고 그룹 참여 폼은 `apps/web/components/fortune-calendar/JoinForm.tsx` 다. 이름이 다르면 그 Source 이름을 쓰고 PR 본문에 적는다.

## 3. 테스트 계획 5절 회귀 보존

원본: test-plan.md 5절 (git_blob `349f8f58d34b8abb8a60d5305e9f534567b0c191`)

> - 이 에픽 전 main 의 만 14세 미만 거절 시험(단위·인수): ADR-0036 2.4 대로 단언을 고치지 않고 전제에 스위치 14 준비 줄만 더한다. 그 diff 가 준비 줄뿐인지는 그 task PR 검토가 본다. TC-003 (2) 가 같은 파일을 스위치 14 로 다시 돌린다.
> - `scripts/smoke.mjs` 와 `scripts/smoke-lib.test.mjs`: 한국어 거절 단계를 영어판 단계로 바꾸는 것(ADR-0036 2.4) 말고 인자 해석·단계 판정 단언은 그대로다. 새 인자 `--age-gate-en` 은 기존 인자 단언을 바꾸지 않는다.
> - 결제 안내 문장 목록 시험(`test/acceptance/open-to-unlock/support/legal-sentences.ts` 를 쓰는 시험): 목록이 이 에픽이 지우거나 바꾸는 나이 문장을 담을 때만 그 항목을 같은 커밋에서 고친다(ADR-0036 2.5). 다른 항목과 단언은 그대로다.
> - epic-20261102 골든 TC(TC-epic-20261102-018 약관 본문, TC-epic-20261102-040 처리방침 본문): 옛 본문과 글자 그대로 견주므로 이 에픽의 나이 문장 변경으로 빨개질 수 있다. 처리는 N절 상류 확인 3 이다. 답이 오기 전에는 기대값을 고치지 않는다.
> - year-deep 결제 화면의 문장 목록·Key 요소 순서를 통째로 견주는 fortune-calendar 시험: 새 안내 요소로 빨개지면 기대값을 고치지 않고 S4 를 멈춰 CR 로 올린다(ADR-0036 2.6). luck-deep 결제 화면은 속성만 더해 닿지 않는다.
> - epic-20261104 결제 화면 시험(미성년자 안내 문장 글자): 글자를 바꾸지 않으므로 그대로다. TC-007 머리 단언이 골든과 같은 글자를 확인한다.
> - epic-20261102·e2-e3-54-23 GA4 TC(`result_view`·`checkout_view`·`purchase_button_click`·`ANALYTICS_EVENT_PARAMS` 키 단언): 이 에픽은 GA4 를 바꾸지 않으므로 그대로다. TC-005 가 같은 진입점을 쓴다.
> - ADR-0036 6절 「시험(비인수, 필수 게이트)」 단위 시험(나이 경계·2월 29일·설정 읽기·틀린 값·14 일 때 옛 문구·날짜 범위·판정 집계·GA4 나이 키): CIC-0001 이 돌린다. 이 계획의 TC 와 같은 값을 다시 견주지 않는다.

원본: test-plan.md N절 상류 확인 요청 3 (같은 git_blob)

> 3. epic-20261102 골든 TC-018(약관 본문)·TC-040(처리방침 본문)이 옛 본문과 글자 그대로 견준다. 이 에픽이 나이 문장을 지우면 두 TC 가 빨개질 수 있는데 ADR-0036 2.5 는 `legal-sentences.ts` 만 다룬다. 선택지: 나이 문장을 바꾸는 task 가 같은 커밋에서 그 두 골든 파일에서 PRD 가 바꾸라고 정한 나이 문장만 지우거나 바꿔 다시 적는다(다른 글자는 그대로) / 그 두 TC 의 견줌에서 `LEGAL_AGE_PHRASES` 로 찾은 문장을 빼는 준비 줄을 더한다 / S4 를 멈추고 CR. 어느 답이든 이 에픽 AC 와 PRD 문장은 그대로라 표지는 `[S3]` 다.

S4a 주(이 task 의 처리): S4a 는 둘째 선택지(견줌에서 나이 문장을 빼는 준비 줄)를 이 task 에 둔다. 첫째 선택지는 엔지니어 task(TASK-2)가 QA 소유 골든을 고쳐야 해서 `scope_violation` 이고, 둘째는 기대값(골든 파일)을 그대로 두므로 「답이 오기 전에는 기대값을 고치지 않는다」 를 지킨다.

- 대상: `test/acceptance/epic-20261102/golden-unchanged.test.tsx`(TC-epic-20261102-018 의 이용약관 본문 견줌, 105행 근처)와 `test/acceptance/epic-20261102/golden-changed.test.tsx`(TC-epic-20261102-040 처리방침 본문 견줌, 134행 근처).
- 준비 줄: 두 쪽(골든 본문·지금 렌더 본문)을 견주기 전에 1절 「문장」 규칙으로 나눈 조각 가운데 (ㄱ) `LEGAL_AGE_PHRASES.<locale>.forbidden` 낱말을 담은 문장, (ㄴ) `en` 이면 `LEGAL_AGE_CLAUSE_EN` 과 같은 문장, (ㄷ) 나이 문장만 담은 소제목 줄(「만 14세 미만 아동」·`Children under 14`)을 같은 함수로 빼고 남은 글을 견준다. 단언(`toBe`·`toEqual`)과 골든 파일은 바꾸지 않는다.
- 사람이 상류 확인 3 에 다른 답을 주면 이 준비 줄을 그 답대로 바꾸는 QA task 를 다시 계획한다(INDEX N절 열린 점).

## 4. 이 task 가 쓰는 인수 시험 파일 배치

S4a 가 정한 배치다(INDEX 「TC 와 파일 배치」). 파일 하나는 그 TC 를 `tested-by` 로 가진 구현 task 하나에만 속한다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채운 값만 견준다.

| 파일 | TC | 환경 | 구현 task |
|---|---|---|---|
| `integration_test/acceptance/age-limit-off/task1-gate.test.ts` | 001 | node | TASK-1 |
| `integration_test/acceptance/age-limit-off/task1-revert.test.tsx` | 003 | jsdom | TASK-1 |
| `test/acceptance/age-limit-off/task1-en-form.test.tsx` | 002 | jsdom | TASK-1 |
| `test/acceptance/age-limit-off/task1-ga4.test.tsx` | 005 | jsdom | TASK-1 |
| `integration_test/acceptance/age-limit-off/task2-legal.test.ts` | 004 | node | TASK-2 |
| `integration_test/acceptance/age-limit-off/task2-tally.test.ts` | 006 | node | TASK-2 |
| `integration_test/acceptance/age-limit-off/task2-checkout.test.ts` | 007 | node | TASK-2 |
| `integration_test/acceptance/age-limit-off/env.test.ts` | 없음(`env:` 앞머리) | node | - |
| `test/acceptance/age-limit-off/env.test.tsx` | 없음(`env:` 앞머리) | jsdom | - |
| `integration_test/acceptance/age-limit-off/__golden__/*.json` | 003·004·007 이 읽는다 | - | - |

env 시험이 보는 것: vitest 가 두 루트를 CIC-0002 명령으로 줍는다, `vi.mock('server-only', () => ({}))` 가 선다, `vi.stubEnv('AGE_GATE_KO', …)` 뒤 `process.env` 에 값이 보이고 `vi.unstubAllEnvs()` 뒤 `undefined` 다, `sqliteD1()` 을 만들 수 있다, `renderToStaticMarkup` + jsdom `JSDOM` 으로 한국어 약관 페이지를 렌더할 수 있다, `installGtagProbe` 를 import 할 수 있다, 저장소 루트에서 `process.execPath` 로 vitest CLI 를 자식 프로세스로 띄워 JSON 리포트를 받을 수 있다(TC-003 (2) 가 쓴다).
