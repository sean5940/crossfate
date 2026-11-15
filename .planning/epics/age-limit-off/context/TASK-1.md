# TASK-1 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 승인본 원문을 옮긴 사본이다. 6절 시그니처·고정 문구·S4a 가 본 Source 값은 `context/TASK-0a.md` 2·4·5절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절이다. 화면 문구·꼴은 `brief.md` 4.1·4.4·4.5절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0036-age-gate-switch.md | 257b8fe1ab902b46f3a94df77fce4a7f9f783fa9 |
| epics/age-limit-off/test-plan.md | 349f8f58d34b8abb8a60d5305e9f534567b0c191 |
| epics/age-limit-off/prd.md | 4d4884faff32445cb94d234d936de3da4baaeec6 |

## 1. ADR-0036 2.2 나이 제한 스위치

원본: ADR-0036 2.2 (git_blob `257b8fe1ab902b46f3a94df77fce4a7f9f783fa9`)

> - 값. 언어판마다 런타임 설정 하나다: `AGE_GATE_KO`·`AGE_GATE_EN`. 값은 `off`(기준 나이 없음, 거절하지 않음)나 1~19 의 정수 문자열이다. 값이 없거나 빈 문자열이면 기본값 `AGE_GATE_DEFAULTS`(ko `null`, en `13`)다. 두 값을 `14` 로 두면 이 에픽 전 동작이다(2.3·2.4).
> - 읽기. `ageGateConfigFrom(env)`(순수)가 값을 읽고 `getAgeGateConfig()` 만 `process.env` 를 요청마다 읽는다. 따로 된 모듈 `age-gate-source.ts` 에 두어 시험이 `vi.mock` 으로 바꿀 수 있다(ADR-0012 `access-country-source.ts`, ADR-0031 `smoke-marker-source.ts` 와 같은 규칙). 빌드는 이 값을 읽지 않는다.
> - 꼴이 틀린 값(`off`·정수 밖, 1 미만, 19 초과)은 그 언어판을 `14` 로 읽고 `console.error('age_gate_invalid AGE_GATE_<KO|EN>')` 한 줄을 남긴다(값은 남기지 않는다). 오타가 제한을 몰래 푸는 쪽이 아니라 이 에픽 전 동작으로 떨어지게 한 것이다.
> - ko·en 밖의 언어판(운영에서 켜지지 않았다, ADR-0021)은 설정을 읽지 않고 `LEGACY_MIN_AGE`(14) 그대로다. PRD 범위가 두 언어판이라 다른 판의 동작을 바꾸지 않는다.
> - 운영 값을 두는 곳. Worker 시크릿(`wrangler secret put AGE_GATE_KO` 등, ADR-0031 `SMOKE_MARKER_TOKEN` 과 같은 자리)이다. 소스 파일(`wrangler.jsonc` 의 `vars`)에 적지 않는다(REQ-age-limit-off-003 「소스 코드를 바꾸지 않고」). 대시보드 변수로 두면 `vars` 가 있는 설정으로 배포할 때 덮여 지워질 수 있다. 시크릿은 배포에 덮이지 않고 넣는 즉시 새 버전으로 선다. 그래서 되돌리기에 다시 빌드가 필요 없고 분 단위로 끝난다(venture-brief 8절 「하루 안」). TASK-0a 가 지금 런타임 값을 넣는 방법을 확인해 시크릿이 맞지 않으면 배포에 덮이지 않는 다른 자리를 고르고 N절에 적는다.
> - 폼 페이지. 생년월일 폼을 그리는 페이지 셋(개인 결과 입력·궁합 초대 상대 입력·그룹 참여 입력)은 서버 컴포넌트에서 `getAgeGateConfig()` 로 그 언어판 기준 나이를 읽어 폼에 `minAge` 로 넘긴다. 그래서 요청 때 렌더여야 한다. TASK-0a 가 셋 가운데 정적 렌더가 있으면 동적 렌더로 바꾼다(쿠키·헤더를 읽어 이미 동적이면 그대로).

S4a 주: 폼 페이지를 동적 렌더로 바꾸는 일은 이 task 가 한다(TASK-0a 는 렌더 방식을 확인해 적기만 한다). 폼 셋과 그 페이지를 고치는 task 가 이 task 하나라서다.

## 2. ADR-0036 2.3 거절 판정과 안내

원본: ADR-0036 2.3 (같은 git_blob)

> - 판정 하나. `checkBirthAge({ birthDate, locale, at }, config?)` 가 `{ ok: true }` 나 `{ ok: false; reason: 'under_age'; minAge }` 를 낸다. 기준 나이가 `null` 이면 늘 `ok`, 숫자 N 이면 `ageOnKst(birthDate, at) < N` 일 때만 거절이다.
> - 거절 지점. 생년월일을 받는 서버 경로(개인 결과 만들기 서버 액션, 궁합 초대 상대 입력, 그룹 참여 입력)가 모두 이 함수만 부른다. 경로 목록은 상수 `AGE_GATE_CHECKPOINTS` 이고 TASK-0a 가 Source 에서 지금 만 14세 미만 판정이 있는 곳(PRD N절의 `birth-submit.ts`·`parse.ts`·`actions.ts`·궁합·그룹 경로)을 모두 찾아 채운다. 지금 판정 코드(숫자 14 비교)는 지우고 이 함수로 바꾼다. 거절이면 결과·궁합·그룹 참여 행을 쓰지 않고 지금 거절과 같은 꼴(같은 오류 코드)로 폼에 돌려준다. 받으면 만 14세 이상 입력과 같은 검증·저장·결과 주소 경로다(저장 칸·결과 주소를 바꾸지 않는다).
> - 브라우저 쪽 미리 거르기. 지금 폼에 브라우저 쪽 나이 확인이 있으면 서버가 넘긴 `minAge` 와 같은 순수 함수(`isUnderMinAge`)로 판정한다. 없으면 두지 않는다. 판정의 정본은 서버다.
> - 날짜 고르기 범위. `birthDateInputBounds(minAge, todayKst)` 가 `{ min, max }` 를 낸다. `minAge` 가 `null` 이면 `max` 는 오늘(KST)이다(AC-age-limit-off-001 「시험일 날짜를 고를 수 있다」). 숫자 N 이면 지금 동작 그대로이고 지금 끝이 「올해 − 14」 처럼 14 를 박았으면 그 자리에 N 을 넣는다. N 이 14 일 때 낸 값은 이 에픽 전 값과 같아야 한다. `min` 은 지금 값 그대로다.
> - 안내 문구. `underAgeNoticeText(minAge, messages)`(`messages` 는 그 언어판 `ui.json` 값)는 `minAge === 14` 면 그 언어판 `ui.json` 의 `underAge` 값 그대로(지우지 않고 남긴다), 그 밖의 숫자면 새 키 `underAgeMin` 틀에 숫자를 넣은 값이다. 틀은 UX-age-limit-off-01 3절 글자 그대로다: ko `만 {minAge}세 이상만 결과를 볼 수 있어요. 생년월일을 다시 확인해 주세요.`, en `Readings are only available for people aged {minAge} or older. Please check the date of birth.`. 그래서 기본값 영어 안내는 13 을 담고 14 를 담지 않으며(AC-age-limit-off-002) 두 판을 14 로 두면 글자까지 이 에픽 전과 같다(AC-age-limit-off-003).
> - 안내 요소. 지금 `underAge` 안내 요소에 `data-ux-key="ux.age_limit_off.01.under_age_notice"` 와 `role="alert"` 를 단다(세 폼 같은 Key). 생년월일 칸에 `aria-invalid="true"` 다. 자리·꼴은 지금 그대로다. 그 요소에 다른 Key 가 이미 있으면 keys.md N절대로 S4a 청사진이 하나를 고른다.
> - 안내 글에서 지울 문장. 한국어판 입력 화면의 안내 글(리드·개인정보 안내 전문·도움말)과 결과 화면에서 만 14세 미만 이용 제한·법정대리인 동의 문장을 지운다. 영어판 안내 글에 만 14세 미만 문장이 있으면 숫자만 13 으로 바꾼다. 이 문장은 스위치를 따르지 않는 고정 글이다(UXDR-0029, 3절 Negative).

S4a 청사진(이 task 가 따른다):

- 안내 요소 Key 고르기. 개인·궁합 폼의 오류 요소는 `BirthForm.tsx` 의 `p#birth-error` 하나이고 궁합 초대 페이지는 그 요소에 `ux.global_launch.03.partner_error` 를 단다(`context/TASK-0a.md` 5절 (라)). 그래서 오류가 나이 거절일 때만 그 `p` 의 `data-ux-key` 를 `ux.age_limit_off.01.under_age_notice` 로, `role` 을 `alert` 로 둔다. 그 밖의 오류는 지금처럼 `uxKeys.error`(궁합은 `partner_error`, 개인은 없음)다. 한 요소에 Key 는 언제나 하나다. 앞 에픽 골든 `test/acceptance/epic-20261104/__golden__/form-errors.json` 은 `badDate` 만 담아 이 갈림에 닿지 않는다. `FormState` 와 서버 오류 코드는 바꾸지 않는다(ADR-0036 2.4). 폼이 나이 거절을 아는 방법(서버가 넘긴 안내 글과 `state.error` 를 견주거나 `minAge` 로 `isUnderMinAge` 를 다시 보는 것)은 워커가 고르고 PR 본문에 적는다.
- 그룹 참여. 지금 그룹 참여는 나이 거절에 `invalid_input` 과 서버 오류 문구를 보인다(5절 (가)). ADR 은 「지금 거절과 같은 꼴(같은 오류 코드)」 이라 이 꼴은 그대로 두고 판정만 `checkBirthAge` 로 바꾼다. `JoinForm` 의 그 오류 요소에 `01.under_age_notice` 를 다는 것은 AC 가 요구하지 않는다(TC-001 은 그룹 참여 성공만 본다). 그룹 참여 폼에 나이 안내를 새로 보이는 일은 하지 않고 PR 본문 「남은 위험」 에 적는다.
- 옛 `checkAge`. 서버 경로는 `checkBirthAge` 만 부른다. `apps/web/lib/parse.ts` 의 `checkAge(date, today)` 는 이 에픽 전 거절 시험(`apps/web/lib/__tests__/parse.test.ts:27-39`)이 직접 부르므로 export 를 남기고 몸체를 `isUnderMinAge(date, LEGACY_MIN_AGE, today) ? 'underAge' : null` 로 바꾼다(숫자 14 비교 코드는 지운다). 그 시험의 `today`(`2026-09-25T00:00:00Z`)는 KST 로도 같은 날이라 단언이 그대로 통과한다. 통과하지 않으면 단언을 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.

## 3. ADR-0036 2.4 앞 에픽 시험과 연기 시험, 2.7 GA4

원본: ADR-0036 2.4 (같은 git_blob)

> - 이 에픽 전 main 의 만 14세 미만 거절 시험(단위·인수, TASK-0a 가 목록을 N절에 적는다)은 기본값에서 한국어판이 거절하지 않으므로 그대로 두면 빨개진다. 그 시험들의 단언(거절 동작, 안내 문구 대조)은 고치지 않고 전제에 스위치 값을 `ko=14, en=14` 로 두는 준비 한 줄(`withAgeGate({ ko: 14, en: 14 })` 이나 `age-gate-source` mock)만 더한다. 이 「단언 무변경, 전제만 스위치 14」 가 AC-age-limit-off-003 의 판정 근거다. 준비 줄을 더하는 task 의 PR 은 그 시험 파일들의 diff 가 전제 준비 줄뿐이어야 한다.
> - 거절 시험이 지금 안내 요소를 다른 Key·선택자로 찾으면 그 선택자는 그대로 남는다(2.3 은 요소를 바꾸지 않고 속성만 더한다).
> - 반환 타입에 필수 칸을 더하는 곳이 없다. 서버 액션의 `FormState` 와 거절 오류 코드는 그대로다. `PeriodCheckoutBlockProps` 에는 선택 칸 하나(`minorNotice?`)만 는다(2.6).
> - 연기 시험(`scripts/smoke.mjs`, PRD N절). 지금 한국어 만 14세 미만 거절 단계를 영어판 단계로 바꾼다: `/en` 생년월일 입력에 실행일 기준 13번째 생일 하루 전 생년월일을 넣어 거절되고 `ux.age_limit_off.01.under_age_notice` 요소가 보이는지 본다. 이 생년월일은 en 기준 13 과 14 모두에서 거절이라 스위치를 되돌린 뒤에도 같은 단계가 통과한다. 인자 `--age-gate-en off` 를 주면 이 단계를 건너뛴다(운영자가 영어판을 풀었을 때). 거절되면 결과가 생기지 않으므로 ADR-0031 표지에 닿지 않는다.

원본: ADR-0036 2.7 (같은 git_blob)

> - 더하는 것이 없다. 새 이벤트·매개변수·허용 값·`pageKind` 갈래를 두지 않는다. 거절은 이벤트를 보내지 않는다(지금도 GA4 이벤트가 아니다, A-age-limit-off-01). `result_view`·`purchase_button_click` 은 ADR-0024·0027 정의 그대로다.
> - 나이 값이 실리지 않는 근거. 이벤트 매개변수는 `ANALYTICS_EVENT_PARAMS` 허용 키만 나가고 그 키에 나이·생년월일 키가 없다. 페이지 주소는 `sanitizePageUrl` 이 쿼리·해시를 모두 떼고 결과·결제 아이디 조각을 `_` 로 바꾼다. 남는 길은 경로 조각에 생년월일이 든 주소뿐이다. TASK-0a 가 생년월일 제출 뒤 거치는 주소(서버 액션 응답 이동, 초대·그룹 참여 이동)의 경로 조각에 생년월일·연도가 드는지 보고, 들면 그 이동을 결과 아이디 주소로 바꾼다.
> - 지키는 시험(필수 게이트). 단위 시험 `analytics params carry no age key` 가 `ANALYTICS_EVENT_PARAMS` 의 모든 키가 `AGE_SIGNAL_PARAM_DENYLIST`(`birth_date`·`birth_year`·`age`·`age_band`·`under_age`·`min_age` 와 이 낱말을 품은 키) 밖인지 본다. 앞으로 누가 나이 키를 더하면 병합이 막힌다. 실제 요청 대조는 AC-age-limit-off-005 인수 시험(ADR-0024 `gtag-probe`)이 본다.

S4a 주: 연기 시험 단계 위치는 `scripts/smoke.mjs:463-468`(`context/TASK-0a.md` 5절 (마))이다. 무인 워커는 dev 서버를 띄운 연기 시험을 돌리지 않는다. `node --check scripts/smoke.mjs` 와 `corepack pnpm test scripts` 로 확인하고 실제 실행은 사람이 PR 정독 때 한다(copy-followups TASK-2 선례, PR 본문에 「smoke 실행은 사람 몫」 을 적는다).

## 4. TC 원문(이 task 의 tested-by)

원본: test-plan.md 2절 (git_blob `349f8f58d34b8abb8a60d5305e9f534567b0c191`)

> ### TC-age-limit-off-001 한국어판에서 만 0세·13세·14세 생년월일이 모두 결과가 되고 입력·결과 화면에 나이 제한 글이 없다
> verifies: AC-age-limit-off-001; oracle: integration
>
> - 전제: 스위치 값을 두지 않는다(1절). 시각 T0. 새 `sqliteD1()`. `AGE_GATE_CHECKPOINTS` 가 셋 이상인지, `AGE_LIMIT_OFF_UX_KEYS.underAgeNotice` 가 `ux.age_limit_off.01.under_age_notice` 인지 먼저 단언한다. 테스트 안 상수 `KO_AGE_LIMIT_PHRASES` = `['14세', '만14', '만 14']`, `KO_GUARDIAN_PHRASE` = `'법정대리인'`.
> - 동작: (1) 개인 경로 `submitBirthForm({ locale: 'ko', birth })` 를 `B0`·`B13k`·`B14`·`BT` 로 차례로 부르고 결과마다 `resultPageElement('ko', rid)` 를 렌더한다. (2) 궁합 초대 상대 경로에 상대 생년월일 `B13k` 를 넣는다. (3) 그룹 참여 경로에 참여자 생년월일 `B13k` 를 넣는다. (4) `birthPageElement('ko')`, 초대 상대 입력 페이지(`invitePageElement({ locale: 'ko', id })`), 그룹 참여 입력 페이지를 렌더한다. (5) `birthDateInputBounds(null, '2026-11-20')` 를 부른다.
> - 관측 결과: (1) 네 제출 모두 결과 아이디를 돌려주고 결과 표 행이 4 늘며 네 결과 주소가 상태 200 으로 열린다. (2) 궁합이 만들어지고(궁합 행 1 증가, 궁합 주소가 throw 없이 렌더된다) (3) 그룹 참여 행이 1 늘고 그룹 페이지에 그 참여자가 보인다. (4) 세 입력 페이지와 (1) 의 네 결과 페이지 HTML 에 `01.under_age_notice` 요소가 0개이고, 본문 텍스트에 `KO_AGE_LIMIT_PHRASES` 낱말이 0번, ko `ui.json` 의 `underAge` 값이 0번 나온다. 세 입력 페이지 본문에 `KO_GUARDIAN_PHRASE` 가 0번 나온다. (5) `max` 가 `2026-11-20` 이다. 개인 입력 페이지의 생년월일 칸(`ux.epic_20261104.02.birth_field`)이 날짜 입력이면 `max` 속성이 없거나 `2026-11-20` 이상이고, 연도 고르기가 있으면 `2026` 선택지가 있다. (1) 의 `BT` 제출이 결과가 된 것이 「시험일 날짜를 고를 수 있다」 의 서버 쪽 근거다.
>
> ### TC-age-limit-off-002 영어판에서 만 13세 미만은 13 을 밝힌 안내로 거절되고 만 13세는 결과가 된다
> verifies: AC-age-limit-off-002; oracle: widget
>
> - 전제: 스위치 값을 두지 않는다. 영어 문맥. 새 `sqliteD1()`. `AGE_LIMIT_OFF_UX_KEYS.underAgeNotice` 값을 먼저 단언한다. 기대 문구 상수 `EN_NOTICE_13` = `'Readings are only available for people aged 13 or older. Please check the date of birth.'`(UX-age-limit-off-01 3절, ADR-0036 2.3 틀에 13). 개인 결과 생년월일 폼 컴포넌트(ADR-0036 6절 「생년월일 폼 세 개」, 이름은 N절 상류 확인 2)를 운영 페이지와 같이 `locale: 'en'`, `minAge: minAgeFor('en', getAgeGateConfig())`, 실제 개인 결과 서버 액션으로 jsdom 에 렌더한다.
> - 동작: (1) 시각 T0 에 생년월일 칸에 `B12e` 를 넣고 `ux.epic_20261104.02.submit_button` 을 누른 뒤 진행 표시가 사라질 때까지 기다린다. (2) 새로 렌더한 폼에 `B13e` 를 넣고 같은 버튼을 누른다. (3) 시각을 `2026-11-20T00:30:00+09:00`(UTC 날짜 11-19)로 옮기고 새 폼에 `B13e` 를 넣어 누른다. (4) 같은 두 시각에 `submitBirthForm({ locale: 'en', birth })` 를 `B12e`·`B13e` 로도 부른다.
> - 관측 결과: `minAgeFor('en', getAgeGateConfig())` 가 13 이다. (1) 결과 표 행이 늘지 않는다. `01.under_age_notice` 요소가 정확히 1개이고 `role="alert"` 이며 텍스트(공백을 접은 값)가 `EN_NOTICE_13` 이고 `underAgeNoticeText(13, en 메시지)` 와 같다. 그 텍스트에 `13` 이 있고 `14` 가 없다. 생년월일 칸이 `aria-invalid="true"` 다. (2)·(3) 각각 결과 표 행이 1 늘고 그 결과 주소가 상태 200 으로 열리며 `01.under_age_notice` 요소가 0개다((3) 은 KST 날짜로 센다는 근거다). (4) `B12e` 는 결과 아이디가 없고 결과 표 행이 그대로, `B13e` 는 두 시각 모두 결과가 된다.
>
> ### TC-age-limit-off-003 스위치 값만 14 로 두면 거절 동작과 안내 문구가 이 에픽 전과 글자까지 같고 영어판은 off 로 풀린다
> verifies: AC-age-limit-off-003; oracle: golden
>
> - 전제: 골든 `under-age-before.json`. 골든 머리 `source_commit` 이 이 에픽 epic root 가 갈라진 main 커밋인지, (가) 의 두 `underAge` 값이 비지 않았고 (나) 의 모든 반환값에 결과 아이디가 없는지(바뀐 판에서 뽑은 골든을 막는다) 먼저 단언한다. 영어 문맥. 시각 T0. 테스트 안 목록 `LEGACY_UNDER_AGE_TEST_FILES` 는 이 에픽 전 main 의 만 14세 미만 거절 시험 파일 경로이고 작성 task 가 ADR-0036 N절 TASK-0a 목록에서 옮긴다. 목록이 비지 않고 파일마다 있는지 먼저 단언한다. 모듈 대체 없이 환경 값만 바꾼다(1절 「스위치 값」).
> - 동작: (1) `vi.stubEnv('AGE_GATE_KO', '14')`·`vi.stubEnv('AGE_GATE_EN', '14')`. 골든 (나) 와 같은 넷(`ko` 세 경로, `en` 개인 경로)을 `B13k` 로 부른다. 개인 결과 폼(TC-002 와 같은 렌더, `locale` 은 `ko`·`en`)에 `B13k` 를 넣어 누른다. 따로 `ko` 개인 경로에 `B14` 를 부른다. (2) 같은 값으로 `LEGACY_UNDER_AGE_TEST_FILES` 를 자식 vitest 프로세스(`process.execPath` 로 저장소의 vitest 실행 파일, 환경에 `AGE_GATE_KO=14`·`AGE_GATE_EN=14`, 작업 디렉터리 저장소 뿌리)로 돌린다. (3) 모듈을 다시 불러오지 않고 `vi.stubEnv('AGE_GATE_KO', '')`·`vi.stubEnv('AGE_GATE_EN', 'off')` 로 바꾼 뒤 `en` 개인 경로에 `B10` 을 부르고 결과 주소를 연다. 대조로 `AGE_GATE_EN` 을 `14` 로 다시 두고 `en` 개인 경로에 `B10` 을 부른다.
> - 관측 결과: (1) 네 반환값이 골든 (나) 의 반환값과 JSON 으로 깊게 같고 결과·궁합·그룹 참여 행 수가 늘지 않는다(한국어판 만 13세 결과 0건). 렌더한 두 폼에서 골든 (다) 의 선택자로 찾은 요소의 텍스트가 골든 (다) 의 그 로케일 텍스트와 글자 그대로 같고, 그 요소가 `01.under_age_notice` 요소다. `underAgeNoticeText(14, ko 메시지)`·`(14, en 메시지)` 가 골든 (가) 의 두 값과 같다. `B14` 는 결과가 된다. (2) 자식 프로세스가 0 으로 끝나고 실행한 시험 수가 1 이상이며 실패가 0 이다. (3) `B10` 이 결과가 되고 결과 주소가 상태 200 으로 열린다. 대조는 결과가 생기지 않는다(같은 프로세스에서 환경 값만으로 동작이 바뀐다 = 다시 빌드 없이 요청마다 읽는다).
>
> ### TC-age-limit-off-005 만 10세 결과 흐름과 만 30세 결과 흐름의 GA4 요청 꼴이 같고 나이 값이 없다
> verifies: AC-age-limit-off-005; oracle: widget; observes: EVT-age-limit-off-02, EVT-age-limit-off-03
>
> - 전제: 스위치 값을 두지 않는다. 시각 T0. GA4 대역(1절, 동의 granted). 새 `MemoryPurchaseStore`, `opener` 대역은 `{ kind: 'paid', paymentId }` 를 낸다. 테스트 안 금지 값: 아이 흐름 `B10` 의 꼴 `2016-05-17`·`20160517`·`2016.05.17`·`2016/05/17`·`2016-5-17`, 연도 `2016`, 만 나이 `10`. 어른 흐름 `B30` 의 꼴 `1996-05-17`·`19960517`·`1996.05.17`·`1996/05/17`·`1996-5-17`, 연도 `1996`, 만 나이 `30`. 금지 키 `birth_date`·`birth_year`·`age`·`age_band`·`under_age`·`min_age`(테스트 안 목록).
> - 동작: 흐름마다(아이 `B10`, 어른 `B30`) 대역을 다시 놓고 차례로 (1) `submitBirthForm({ locale: 'ko', birth })` 를 불러 결과 아이디 rid 와 이동 경로를 얻는다(아이 흐름이 결과를 내는지 먼저 단언한다). (2) jsdom 주소를 `https://crossfate.app` + 그 이동 경로(제출 뒤 실제로 거치는 주소, ADR-0023 `resultPathAfterBirth`)로 두고 e2-e3-54-23 `ResultViewTracker` 를 그 결과의 `reading.typeKey` 로 렌더한다. (3) jsdom 주소를 그 결과의 luck-deep 결제 화면 경로로 바꾸고 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId: rid, locale: 'ko', renderCountry: 'KR', store, opener, startCalls })` 를 렌더한 뒤 동의 칸을 채우고 결제 버튼(`ux.open_to_unlock.04.pay_button`)을 한 번 누른다. 대역 호출 전체(기본 칸 포함)와 `window.dataLayer` 항목을 모은다.
> - 관측 결과: 두 흐름 모두 `result_view` 가 정확히 1건, `purchase_button_click` 이 정확히 1건이고 그 `product` 가 `luck-deep` 이며 `opener.open` 이 1번이다. 두 흐름의 이벤트 이름 집합이 같고 이벤트마다 사용자 정의 매개변수 키 집합이 같다. 어느 이벤트에도 금지 키가 없다. 모은 매개변수 값과 `page_location`·`page_referrer`·`page_title`, `dataLayer` 항목 문자열 가운데 그 흐름의 생년월일 꼴·연도를 담은 것이 0개이고, 값이 만 나이와 같은(문자열 `10`·숫자 10, 어른은 `30`·30) 매개변수가 0개다. 이동 경로 자체에 그 흐름의 생년월일 꼴·연도가 없다.

## 5. AC 원문

원본: prd.md 2절 (git_blob `4d4884faff32445cb94d234d936de3da4baaeec6`)

> ### AC-age-limit-off-001 한국어판에서 만 0세·만 13세·만 14세 생년월일이 모두 결과가 되고 제한 안내가 없다
> 나이 제한 스위치 값을 두지 않은 시험 서버에서 한국어판 개인 결과 입력에 시험일 기준 30일 전 출생(만 0세)·14번째 생일 하루 전 출생(만 13세)·14번째 생일 당일 출생(만 14세) 생년월일을 각각 제출하면 셋 모두 결과가 저장되고 결과 주소가 상태 200 으로 열리며, 입력·결과 화면에 나이 제한 안내 문구와 만 14세 미만 이용 제한 문장이 0건이다. 같은 만 13세 생년월일을 궁합 초대 상대 입력과 그룹 참여 입력에 제출하면 궁합 결과와 그룹 참여가 각각 만들어지고, 한국어판 입력 화면에서 시험일 날짜를 생년월일로 고를 수 있다.
>
> ### AC-age-limit-off-002 영어판에서 만 13세 미만은 13 을 밝힌 안내로 거절되고 만 13세는 결과가 된다
> 나이 제한 스위치 값을 두지 않은 시험 서버에서 영어판 개인 결과 입력에 13번째 생일 하루 전 출생 생년월일을 제출하면 결과가 0건 만들어지고 입력 화면에 숫자 13 을 담은 영어 나이 제한 안내가 1건 보이며 그 안내에 숫자 14 가 없다. 13번째 생일 당일 출생 생년월일을 제출하면 결과가 저장되고 결과 주소가 상태 200 으로 열린다.
>
> ### AC-age-limit-off-003 스위치 값만 바꿔 이 에픽 전 거절 동작으로 돌아가고 영어판도 풀 수 있다
> 소스 파일은 그대로 두고 운영 설정 값으로 두 언어판 기준 나이를 모두 14 로 둔 시험 서버에서 이 에픽 전 main 의 만 14세 미만 거절 시험(입력 거절과 나이 제한 안내 문구 대조)을 돌리면 통과하고, 한국어판에 만 13세 생년월일을 제출하면 결과가 0건 만들어진다. 같은 방식으로 영어판 기준 나이를 없음으로 둔 시험 서버에서 영어판에 시험일 기준 만 10세 생년월일을 제출하면 결과가 저장되고 결과 주소가 상태 200 으로 열린다.
>
> ### AC-age-limit-off-005 만 14세 미만 결과 흐름의 GA4 요청이 성인 흐름과 같은 꼴이고 나이 값이 없다
> 분석 쿠키에 동의했고 GA4 전송을 가로채는 시험 문맥에서 한국어판에 시험일 기준 만 10세 생년월일로 결과를 만들어 열고 그 결과의 `luck-deep` 결제 화면에서 구매 버튼을 누르면(결제 대행은 시험 대역) `result_view` 1건과 `purchase_button_click`(`product`=`luck-deep`) 1건이 나가고, 만 30세 생년월일로 같은 흐름을 돌렸을 때와 이벤트 이름 집합과 이벤트별 매개변수 키 집합이 같다. 두 흐름에서 나간 GA4 요청 전부의 매개변수 값과 페이지 주소 가운데 입력 생년월일(어떤 날짜 꼴이든)·출생 연도·만 나이 값을 담은 것이 0개다.
