# context TASK-0d — 테스트 계획 1절 공통 규칙·4절 실행 환경 원문과 화면 명세 3절 문구

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. TASK-0b·0p·0q 도 공통 규칙은 이 파일을 본다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 2절(1절 머리말·표·공통 규칙·골든 파일), 3절(4절) |
| epics/epic-20261104/ux/screens/UX-epic-20261104-03.md | f94ec23a74793bf9ec0256a03c860e6b4d110d46 | 4절 |
| epics/epic-20261104/ux/screens/UX-epic-20261104-04.md | 2a492215e09cdabef8dc7542c257af1592c43e71 | 4절 |
| epics/epic-20261104/ux/screens/UX-epic-20261104-05.md | cf93b0ec4b2215835f5a7058553e08a0354e3bc3 | 4절 |
| epics/epic-20261104/ux/screens/UX-epic-20261104-06.md | 44a097518b2cdd2f133e87facef5b17a957d8790 | 4절 |
| epics/epic-20261104/ux/screens/UX-epic-20261104-07.md | c881d0301f4a7c0f387fd002a7d898ee679d344d | 4절 |
| epics/epic-20261104/ux/screens/UX-epic-20261104-02.md | 8210fb735637ddd975b8c40d6cd439400974128b | 4절 |

## 2. 테스트 계획 1절 (원문 발췌)

TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다. 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261104-001 사지 않은 결과 화면의 덩어리가 새 순서다', ...)`. 테스트 태그에는 두지 않는다. oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.

| oracle | 이 계획에서의 뜻 |
|---|---|
| integration | Node 환경 프로세스 안에서 순수 함수·서버 모듈·페이지 시험 진입점을 부르고 반환값·저장소 상태·HTML 을 본다. HTML 은 `react-dom/server` 로 만든 문자열을 jsdom 의 `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 |
| widget | jsdom 에서 컴포넌트와 시험 진입점 결과를 `@testing-library/react` 로 렌더하고 누르거나 관찰자 대역을 움직인 뒤 `[data-ux-key="..."]`·`aria-*`·GA4 대역 호출 목록을 본다 |
| golden | 이 에픽 epic root 가 갈라진 main 커밋에서 작성 task(TASK-0b)가 뽑아 커밋한 JSON 파일과 지금 판을 값으로 견준다. 픽셀 비교는 하지 않는다 |
| device_manual | 사람이 S5 시험 대상 커밋을 개발 서버로 띄우고 ADR-0029 2.10 의 검사 스크립트나 실제 브라우저로 보거나, 그 커밋의 CI 리포트·로컬 실행 결과를 보고 `sdlc sign` 으로 서명한다. AC-epic-20261104-045 만 운영 기록을 본다 |

공통 규칙:

- Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.epic_20261104.` 를 붙인 문자열이다(예: `03.guide_button` = `ux.epic_20261104.03.guide_button`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 상수로 두고 쓴다. 기존 요소는 원래 에픽 Key 를 그대로 쓴다(keys.md N절): 결과 본문 `ux.result_expectation_gap.01.result_body`·`type_block`·`type_image`·`type_name`·`fortune_summary`·`paid_slot`·`loading_indicator`, 구획 `ux.result_expectation_gap.02.section_list`·`section_toggle`·`section_body`, 반응 묶음 `ux.result_expectation_gap.03.reaction_list`, 시기 특징 덩어리 `ux.e2_e3_54_23.01.timing_block`, 결제 화면 `ux.epic_20261102.04.notice_fold`·`notice_toggle`·`refund_link`·`restriction_sentence`, `ux.open_to_unlock.04.delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_checkbox`·`consent_label`·`pay_button`. 산 결과 리포트 자리의 목차·누구나 열기 고지·열어보기 버튼과 「이 결과 지우기」 의 Key 는 원래 레지스트리(open-to-unlock 01, result-expectation-gap)에서 TASK-0b 가 읽어 상수 `TOC_KEY`·`ANYONE_OPENS_KEY`·`OPEN_BUTTON_KEY`·`DELETE_KEY` 로 둔다(N절 2).
- 출생 입력 픽스처: P1 `1990-05-17`, 남, `08:30`, 서울, 닉네임 `별빛테스트` (모든 칸 있음) / P2 `1985-11-03`, 여, 시각 없음, 서울, 닉네임 없음 / P3 `2001-02-03`, 성별 없음, `23:40`, 부산, 닉네임 `QA두번째`. 결과는 시험 저장소 `sqliteD1()` 에 ADR-0023 `submitBirthForm({ locale, birth })` 로 만든다.
- 브라우저 문맥: 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([그 결과 id])` 를 내게 한 문맥, 「다른 브라우저」 는 null 을 내게 한 문맥이다(e2-e3-54-23 테스트 계획 1절과 같다). 초대의 owner·guest 문맥은 `invitePageElement(locale, inviteId, { creatorResultIds })` 에 초대를 만든 결과 id 를 넣거나 빼서 만든다.
- 초대·궁합·구매 픽스처(ADR-0029 6절 test-support): 초대는 `seedInviteForTest(locale, P1 결과 id)` 로, 잠긴 궁합은 그 초대에 `submitInviteFormForTest({ locale, inviteId, values: P2 값, store: 'ok' })` 를 불러 `outcome.path` 의 궁합 id 로, 연 궁합은 그 궁합에 `seedPurchaseForTest('match-deep', 궁합 id, { confirmed: true, openedAt: 시각 })` 로, 산 결과는 `seedPurchaseForTest('luck-deep', P1 결과 id, { confirmed: true, openedAt: null(열기 전) | 시각(연 뒤) })` 로 만든다. 픽스처를 만든 뒤 `outcome.ok` 가 true 이고 `created` 가 1 인지 먼저 단언한다.
- 언어·판매 문맥: 판매가 열린 판은 `ko`(접속 나라 `KR`)이고 `isPaidSaleOpen` 이 true 를 내게 모듈 대체한다. 판매가 꺼진 판은 `enabledLocales()` 가 `['ko', 'en']` 을 내게 한 `en` 판과, `ko` 판에서 접속 나라를 판매가 꺼진 나라로 흉내 낸 요청이다. TC 머리에서 `en` 이 켜졌는지와 두 판에서 `isPaidSaleOpen` 이 false 인지 먼저 단언한다. 끝에서 되돌린다(ADR-0030 7절 전제).
- 시각: 법 고지 판을 고르는 렌더는 늘 `now` 를 넘긴다. `T_OLD` = `checkoutLegalEditionAt` 의 첫 판 `liveAt` 과 `HAEYO_EDITION_LIVE_AT` 사이 시각(두 값의 중간), `T_NEW` = `Date.parse(HAEYO_EDITION_LIVE_AT) + 60_000`. 시험 시계를 옮기는 TC 는 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 만 쓴다. `TZ` 를 정하지 않는다.
- 「바로 다음 요소」: 요소 S 의 자손을 건너뛴 문서 순서상 첫 요소다(`TreeWalker` 로 S 의 마지막 자손 다음 요소). AC 가 「X 다음 요소가 Y」 라고 쓴 곳은 이 정의로 보고, ADR 이 형제로 정한 곳은 `nextElementSibling` 도 함께 단언한다.
- 「접힌 영역」: 조상 가운데 `hidden` 속성, `aria-hidden="true"`, 닫힌 `details`(`open` 없음)의 `summary` 밖 자손, 닫힌 `notice_fold` 본문이 있는 요소다.
- 「바꾸기 전 판과 같은 표시」(AC-epic-20261104-019·020·025): 같은 자리(같은 Key 나 같은 칸 옆)에 같은 종류의 표시가 나오고 그 글이 바꾸기 전 판과 같은 문구 사전 키의 지금 값이다. 화면 문장은 해요체로 고치므로(REQ-epic-20261104-027) 글자 대조는 하지 않는다(N절 4).
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. `calls` 가운데 `command === 'event'` 인 것을 이벤트로 센다. 대역이 늘 0건을 내 거짓 통과하는 일을 막으려고 파일 머리에서 `trackEvent('result_section_open', { section: 'love' })` 를 한 번 불러 1건인지 먼저 단언하고 대역을 다시 놓는다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키를 「사용자 정의 매개변수」 로 본다(ADR-0024).
- 관찰자 대역: `IntersectionObserver` 를 인스턴스·`observe` 대상·`threshold` 옵션을 기록하고 `fire(target, { isIntersecting, intersectionRatio })` 로 콜백을 부르는 대역으로 바꾼다. 끝에서 되돌린다.
- 공유 대역: `navigator.clipboard.writeText` 는 받은 글을 기록하고 TC 가 정하면 reject 하는 대역, 카카오톡 공유는 지금 `ShareBar` 가 부르는 카카오 SDK 함수 자리를 받은 인자를 기록하는 대역, `navigator.share` 는 TC 가 있게 하거나 지운다. 끝에서 되돌린다.
- 결제 대행: 결제 대행 요청은 `submitCheckoutForTest`·`observeGuideEntryForTest` 가 내는 대역 요청 목록으로 센다. 실제 결제 대행에 닿지 않는다.
- 문구: 판정의 정본은 화면 명세 3절 표와 UXDR-0023 2절 새 글이다. TASK-0b 가 UX-epic-20261104-03·04·05·06·07 3절에서 이 계획이 쓰는 문구(「나는 어떤 사람」·「시기」·「더 보기」·「미리보기 보고 열기」·「내 생년월일」·「상대 생년월일」·「궁합 보러 가기」·로딩 문구 넷·법 고지 새 글 다섯·영수증 청약철회 글)를 테스트 안 상수로 옮기고, 운영 상수(`getResultSectionGroupMessages`·`getGuideCardMessages`·`getInviteFormMessages`·`CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`·`RECEIPT_WITHDRAWAL_KO`)가 그 값과 글자 그대로 같은지 파일 머리에서 먼저 단언한다.
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.

골든 파일: TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `test/acceptance/epic-20261104/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다. 그 동작을 바꾸는 PR 보다 앞선 PR 에 담는다(ADR-0030 7절 전제). CI 는 git 을 부르지 않고 커밋된 파일만 읽는다.

- `CHECKOUT_REQUEST_BASELINE_PATH`(ADR-0029 6절): 상품별(`luck-deep`·`match-deep`) 동의 칸을 채운 결제 제출의 결제 대행 요청 매개변수(상품, 금액, 대상 아이디 자리, 동의 시각 기록 여부). 대상 아이디는 픽스처 id 를 `<subject>` 로 바꿔 적는다.
- `checkout-status.json`: 상품별로 동의 칸을 비운 누름과 결제 대행 실패 뒤 보인 표시의 자리(Key 나 옆 Key), 종류(`role`·`aria-live` 값), 문구 사전 키. 문구 사전 키는 그 커밋의 사전에서 보인 글과 같은 값을 가진 키를 찾아 적는다.
- `FORM_FIELD_BASELINE_PATH`(ADR-0029 6절): 생년월일 폼과 초대 폼이 제출하는 칸 `name` 목록(순서 없는 집합으로 비교한다).
- `form-errors.json`: 생년월일·초대 화면에서 잘못된 날짜 제출과 저장소 오류 주입 제출 뒤 보인 오류 표시의 자리·종류·문구 사전 키.
- `sales-off.json`: 판매가 꺼진 두 판(`en`, `ko`+꺼진 나라)의 결과 화면과 잠긴 궁합 화면에서 `paid_slot`(궁합은 결제 구획 자리)이 있는지와 그 안 판매 안내 문장의 문구 사전 키.
- `selection-base.before.json`: 그 커밋의 결과 문장 골든 `selection-base.json`(ADR-0019) 사본. 이 에픽이 고치는 `selection-base.json` 과 따로 둔다.

S4a 배정: 골든 넷(`checkout-request.json`·`checkout-status.json`·`form-fields.json`·`form-errors.json`)은 TASK-0b, `sales-off.json`·`selection-base.before.json` 은 TASK-0q 가 뽑는다. 파일 이름의 경로 상수는 TASK-0a 가 정한다.

## 3. 테스트 계획 4절 실행 환경 (원문)

- 테스트 루트: widget·golden TC 는 `test/acceptance/epic-20261104/`, integration TC 는 `integration_test/acceptance/epic-20261104/` 에 둔다. 골든 파일은 `test/acceptance/epic-20261104/__golden__/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0030 7절의 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance …`)이 돌리며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다. device_manual TC(003·034·038·039·047·048)는 테스트 파일이 없다.
- 실행기: vitest. widget·golden TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다(integration 이 HTML 을 읽을 때는 `JSDOM` 을 직접 만든다). 공유 설정 파일 없이 테스트 파일 안에서 정한다. 페이지 진입점 HTML 은 `react-dom/server` 로 만든다(안에 async 서버 컴포넌트가 있으면 스트리밍 렌더).
- 시간대·시각: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. 법 고지 판을 고르는 렌더는 `now` 를 늘 넘긴다(ADR-0030 7절 전제 「시각」). `HAEYO_EDITION_LIVE_AT` 이 지나도 결과가 바뀌지 않아야 한다.
- 시험 시간: TC-epic-20261104-031(83회 렌더)·046(지연 2초 × 다섯)은 vitest 기본 제한을 넘을 수 있어 파일 안에서 시간 제한을 정한다. job 명령에 인자를 더하지 않는다.
- 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 job 환경에 넣지 않는다(ADR-0030 7절 전제). 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘기고, 로캘·판매 여부는 모듈 대체로 정하고 되돌린다.
- 브라우저 기능: `IntersectionObserver`·클립보드·`navigator.share`·카카오 SDK 는 1절 대역으로 본다. 두 job 에 브라우저 설치 단계를 두지 않는다. 실제 브라우저가 필요한 측정(TC-epic-20261104-003·047)은 device_manual 이다.
- 시험 DB: 결과·초대·궁합·구매·동의 기록 TC 는 기존 대역 `sqliteD1()` 을 쓴다. 이관이 없다.
- 결과 소유 쿠키의 HMAC 키는 기존 시험이 쓰는 시험 값 방식을 따른다. 운영 키나 새 CI 환경 값을 쓰지 않는다.
- 도구 판: Node, vitest, React Testing Library, `@testing-library/user-event`, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. device_manual TC 의 Playwright(Chromium)·`@axe-core/playwright` 판은 ADR-0029 2.10 대로 개발 의존성 lockfile 판이고 서명에 Chromium 판을 적는다.
- 외부 호출: GA4·결제 대행·카카오·운영 저장소에 닿지 않는다. 자동 TC 는 실제 gtag.js 를 불러오지 않는다. 그 밖의 네트워크 호출은 막는다.
- 83건 목록은 Source `apps/web/test-support/copy-review-83.json` 이다(ADR-0029 2.9). Product `venture/inputs/copy.md` 는 CI checkout 에 없다.

S4a 메모: 2026-11-12 로컬 epic root 의 루트 `package.json` 에 `@testing-library/user-event` 가 없다(`@testing-library/react`·`@testing-library/dom`·`jsdom` 은 있다). 새 의존을 더하지 않고 `@testing-library/dom` 의 `fireEvent` 로 누름·Enter·Tab 포커스를 흉내 내는 도우미를 지원 모듈에 둔다(TASK-0d 2절).

## 4. 화면 명세 3절 문구 (원문 발췌, 테스트 안 문구 상수의 정본)

UX-epic-20261104-03 결과 화면: 주인공 제목 꼴 `{닉네임}님의 운세`(예: 지민님의 운세) / 유형 풀이 링크 `유형 풀이 보기` / 결제 안내 카드 가격(ko 판) `1,000원 (부가세 포함)` / 결제 안내 카드 버튼 `미리보기 보고 열기` / 고정 구매 막대 버튼 `미리보기 보고 열기` / 고정 구매 막대 상품 줄(ko 판) `인생 흐름 상세 리포트 1,000원` / 묶음 소제목 `나는 어떤 사람`·`시기`·`더 보기` / 다음 행동 주 버튼 `궁합 보러 가기` / 불러오는 중 `결과를 불러오고 있어요`. 영어 판: Your fortune, {nickname} / See your type / Preview and unlock / About you / Timing / More / Check our match.

UX-epic-20261104-04 결제 화면: 상품 이름(luck-deep) `인생 흐름 상세 리포트` / 가격(ko 판) `1,000원 (부가세 포함)` / 미리보기 설명 `리포트의 한 부분을 그대로 보여 드려요. 나머지도 같은 구성으로 이어져요.` / 미리보기 제목 `미리보기` / 불러오는 중 `결제 화면을 준비하고 있어요` / 미성년자 안내 `만 19세 미만이 법정대리인 동의 없이 결제하면 본인이나 법정대리인이 계약을 취소할 수 있어요.` / 제한 사실 문장 `열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.` / 동의 칸 문구 `열어보기를 누르면 리포트 제공이 시작되고, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의해요.` / 접힘 단추 `결제 전 안내 더 보기`·`접기` / 접힘 소제목 `제공 방법`·`청약철회 안내`·`누가 열 수 있나요` / 제공 방법(luck-deep) `결제가 확인되면 결과 화면에 리포트 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열리고, 그때 리포트 제공이 시작돼요.` / 제공 방법(match-deep) `결제가 확인되면 궁합 화면에 리포트 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열리고, 그때 리포트 제공이 시작돼요.` / 청약철회 안내 `열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드려요. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.` / 누구나 열기(luck-deep) `결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.` / 환불 정책 링크 `환불 정책 보기` / 결제 버튼 `결제하기` / 결제 버튼 뒤 약관 링크 `이용약관`. match-deep 누구나 열기 문장은 지금 match-deep 문장에서 문장 끝(「~며」·「~습니다」)만 같은 규칙으로 바꾼다(글은 TASK-1 이 지금 Source 문장에서 만든다. 테스트 안 상수는 운영 상수 `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['match-deep'].anyoneOpensNotice` 가 「요.」 로 끝나고 지금 match-deep 문장과 끝맺음 밖 글자가 같은지로 본다).

UX-epic-20261104-05 영수증: 제공 방법 칸 문장 `결제가 확인되면 리포트 화면에 목차와 열어보기 버튼이 보이고, 열어보기를 눌러야 리포트 본문이 열려요. 열어보기를 누르는 때 리포트 제공이 시작돼요.` / 청약철회 칸 이름 `청약철회` / 청약철회 칸 문장 = 결제 화면 청약철회 안내와 같은 글.

UX-epic-20261104-06 초대: 폼 제목(받은 사람) `내 생년월일` / 폼 제목(초대를 만든 사람) `상대 생년월일` / 개인정보 한 줄 요약 `넣은 정보는 결과를 보여 주는 데 쓰고 해외 서버에 3년 보관해요.` / 처리방침 링크 `개인정보처리방침` / 제출 버튼 `궁합 보기` / 링크 상자 이름 `상대에게 보낼 링크` / 공유 버튼 `공유` / 복사 버튼 `링크 복사` / 불러오는 중 `초대를 불러오고 있어요`.

UX-epic-20261104-07 궁합: 유형 카드 소제목 `두 사람의 유형` / 잠긴 점수 안내 `궁합을 열면 점수와 총평이 나와요.` / 결제 안내 카드 버튼·고정 구매 막대 버튼 `미리보기 보고 열기` / 보내기 상자 이름 `상대에게 이 궁합 보내기` / 카카오톡 버튼 `카카오톡으로 보내기` / 복사 버튼 `링크 복사` / 기기 공유 버튼 `다른 앱으로 보내기` / 불러오는 중 `궁합을 불러오고 있어요`. 영어 판: Your two types / Unlock to see your score and summary. / Send this match / Share on KakaoTalk / Copy link / Share via another app.

UX-epic-20261104-02 생년월일: 개인정보 한 줄 요약·처리방침 링크는 06 과 같은 글 / 제출 버튼 `내 운세 보기`.
