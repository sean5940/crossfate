# TASK-0d 설계 사본 (테스트 계획 TC 원문)

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 쓰는 TC 원문과 공통 규칙의 사본이다. 인용 줄(`> `)은 원문 그대로다. TASK-2·TASK-1 도 이 파일의 TC 원문을 읽는다.

| 원본(Product) | git_blob |
|---|---|
| epics/result-expectation-gap-2/test-plan.md | 022665cb17063ea8f8393480c5e6fe7b128140ce |
| decisions/adr/0054-fortune-first-order-two-column.md | 8bb53b1fafcaea8aa0849dce6200638466105bd7 |

## 1. 머리말과 공통 규칙 (테스트 계획 머리말·1절, 원문)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-result-expectation-gap-2-001 결과 본문 첫 요소가 운세 요약이다', ...)`. 테스트 태그에는 두지 않는다.
> 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 동작을 바꾸는 TC 에는 붙이지 않는다.

> | AC | TC | 작성 때 상태 |
> |---|---|---|
> | AC-result-expectation-gap-2-001 | TC-001(결과 본문 직계 자식 문서 순서), TC-009(폭 375·1280 위쪽 끝) | 둘 다 red(지금 순서가 유형 먼저) |
> | AC-result-expectation-gap-2-002 | TC-002(운세 요약 다음 형제가 유료 안내 자리·접힘 밖·결제 화면 진입) | green(지금도 유료 안내 자리가 운세 요약 바로 뒤다, ADR-0029 2.1) |
> | AC-result-expectation-gap-2-003 | TC-003(유료 안내 자리 안쪽 마크업 골든 세 상태·열기 전 본문 없음) | green(골든을 B 에서 뽑는다) |
> | AC-result-expectation-gap-2-004 | TC-004(네 폭의 두 단·한 단·가로 넘침) | red(폭 1024 미만 순서가 유형 먼저) |
> | AC-result-expectation-gap-2-005 | TC-005(서비스 이름 줄 하나·자리·요소 종류, 불러오는 중에 유형 없음), TC-008(배포 뒤) | TC-005 red(옛 TASK-33 todo), TC-008 서명 대기 |
> | AC-result-expectation-gap-2-006 | TC-006(접힘 밖 덩어리 5개 이하) | green(결과 본문 안 덩어리는 이 증분이 늘리지 않는다, ADR-0054 2.4) |
> | AC-result-expectation-gap-2-007 | TC-007(이벤트 넷·동의 두 문맥) | green(이벤트 코드를 바꾸지 않는다, ADR-0054 2.7) |

> | oracle | 이 계획에서의 뜻 |
> |---|---|
> | integration | Node 환경 프로세스 안에서 시험 진입점(`resultPageElement`·불러오는 중 페이지)을 `react-dom/server` 로 렌더해 jsdom `JSDOM` 으로 읽고 `[data-ux-key="..."]` 로 찾는다. TC-004·009 는 ADR-0054 6절 `measureResultLayoutForTest` 로 실제 브라우저(Playwright Chromium)에서 시험용 앱 서버의 결과 페이지를 열어 `getBoundingClientRect` 를 잰다 |
> | widget | jsdom 에서 결과 페이지와 결제 화면을 `@testing-library/react` 로 렌더하고 누른 뒤 `[data-ux-key="..."]`·`aria-expanded`·GA4 대역 호출 목록을 본다 |
> | golden | 작성 task 가 B(ADR-0054 2.5 의 기준 커밋)의 worktree 에서 `paid-slot:golden` 으로 뽑아 커밋한 `apps/web/test-support/__fixtures__/paid-slot-golden/<state>.<locale>.html` 과 지금 판의 값을 견준다. 픽셀 비교는 하지 않는다 |
> | device_manual | 운영 배포가 끝난 뒤 사람이 운영 주소를 열어 보고 서명한다(TC-008 만) |

> 공통 규칙:
>
> - Key: 이 에픽 Key 는 셋이다. `ux.result_expectation_gap_2.01.result_layout`·`ux.result_expectation_gap_2.01.service_name_line`·`ux.result_expectation_gap_2.02.service_name_line`(레지스트리 값에서 `uxkey:` 를 뗀 값). 시험은 이 셋을 시험 안 상수로 두고 ADR-0054 6절 `RESULT_LAYOUT_UX_KEY`·`RESULT_SERVICE_NAME_LINE_UX_KEY`·`LOADING_SERVICE_NAME_LINE_UX_KEY` 와 같은지 파일 머리에서 단언한다. 기존 요소는 keys.md N절 표의 Key 를 그대로 쓴다: 결과 본문 `ux.result_expectation_gap.01.result_body`, 운세 요약 `.01.fortune_summary`, 유료 안내 자리 `.01.paid_slot`, 유형 `.01.type_block`·`.01.type_name`·`.01.type_image`, 불러오는 중 `.01.loading_indicator`, 구획 `ux.result_expectation_gap.02.section_list`·`.02.section_toggle`·`.02.section_body`, 반응 묶음 `ux.result_expectation_gap.03.reaction_list`, 시기 특징 `ux.e2_e3_54_23.01.timing_block`, 안내 카드 `ux.epic_20261104.03.guide_card`·`ux.epic_20261104.03.guide_button`, 주인공 제목 `ux.epic_20261104.03.result_title`, 산 결과 리포트 자리 `ux.open_to_unlock.01.report_area`, 결제 화면 `ux.open_to_unlock.04.consent_checkbox`·`ux.open_to_unlock.04.pay_button`. 이 아래에서는 앞머리를 줄여 `fortune_summary` 처럼 적는다.
> - 출생 입력 픽스처: epic-20261104 테스트 계획 1절과 같은 P1(`1990-05-17`, 남, `08:30`, 서울, 닉네임 `별빛테스트`)·P2(`1985-11-03`, 여, 시각 없음, 서울, 닉네임 없음). 결과는 시험 저장소 `sqliteD1()` 에 ADR-0023 `submitBirthForm({ locale, birth })` 로 만든다.
> - 구매 상태: 「사지 않음」 은 구매 기록 없음. 「산 뒤 열기 전」 은 `seedPurchaseForTest('luck-deep', 결과 id, { confirmed: true, openedAt: null })`, 「연 뒤」 는 같은 함수에 `openedAt` 시각을 준 것이다(ADR-0029 6절 도움). 만든 뒤 `paidSlotStateOf` 가 각각 `'offer'`·`'pre_open'`·`'opened'` 를 내는지 먼저 단언한다.
> - 브라우저 문맥: 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([그 결과 id])` 를 내게 한 문맥, 「다른 브라우저」 는 null 을 내게 한 문맥이다.
> - 언어·판매 문맥: 지원하는 언어 판은 `enabledLocales()` 가 내는 값이고 시험은 그것이 `['ko', 'en']` 을 내게 모듈 대체한다(환경 값을 바꾸지 않는다, ADR-0054 7절). 판매가 켜진 판은 `ko`(접속 나라 `KR`)이고 `isPaidSaleOpen` 이 true 다. `en` 판은 지금 동작대로 두고 그 판의 `isPaidSaleOpen` 값을 머리에서 읽어 기록한다. 끝에서 되돌린다.
> - 결과 렌더: `resultPageElement({ locale, country, salesOpen, store, id })`(ADR-0016·0012). `server-only` 는 `vi.mock('server-only', () => ({}))` 로 비운다.
> - 「유료 안내 자리가 있는 결과」: 렌더한 결과 본문에 `paid_slot` 요소가 있는 결과다. 판매가 꺼진 판의 사지 않은 결과는 지금 동작대로 자리가 있을 수도 없을 수도 있다(UX-result-expectation-gap-2-01 sales-off). 시험은 기대값을 박지 않고 렌더에서 읽은 있음·없음에 따라 갈래를 고른다.
> - 「접힌 영역」: 조상 가운데 `hidden` 속성, `aria-hidden="true"`, 닫힌 `details` 의 `summary` 밖 자손이 있는 요소다(epic-20261104 테스트 계획 1절과 같다).
> - GA4 대역: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent, measurementId: 'G-TEST1234', callbackDelayMs: 0 })`, 끝에서 `restore()`(ADR-0024·0053). 대역이 늘 0건을 내 거짓 통과하지 않게 파일 머리에서 `trackEvent('result_section_open', { section: 'love' })` 1건을 먼저 확인하고 대역을 다시 놓는다. `calls` 가운데 `command === 'event'` 를 이벤트로 센다. GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키가 사용자 정의 매개변수다.
> - 문구: 판정의 정본은 화면 명세 3절이다. 시험은 「교차운세」 를 상수로 두고 `getResultServiceName('ko')` 가 그 값과 같은지 머리에서 단언한다. `en` 의 서비스 이름은 화면 명세가 정하지 않아(「그 판이 지금 쓰는 서비스 이름 그대로」) `getResultServiceName('en')` 이 낸 값을 그대로 쓰되 빈 문자열이 아닌지 단언한다.
> - 실패 메시지: 위치(로캘·구매 상태·문맥·폭·Key)·기대 값·실제 값을 싣는다. 렌더할 대상이 비어 TC 를 세울 수 없으면 건너뛰지 않고 실패한다.

S4a 보충(심볼 자리, main 판에서 본 것): `resultPageElement` 는 `apps/web/components/result-layout/result-page-element.ts`(인자 `(locale, resultId)`)와 `apps/web/components/global-launch/__tests__/sale-screens.tsx`(객체 인자) 두 곳에 있다. `installGtagProbe` 는 `apps/web/lib/analytics/__tests__/gtag-probe.ts`, `checkoutPageElement`·`seedPurchaseForTest`·`streamRouteForTest` 는 `apps/web/test-support/epic-20261104/` 아래, `creatorCookieHeader` 는 `apps/web/server/result-view/creator-check.ts`, `enabledLocales` 는 `apps/web/i18n/config.ts` 다. 옛 브랜치를 들인 뒤의 자리와 인자 꼴은 TASK-0a 확인 9 가 `impl/TASK-0a.md` 에 적는다. 그 기록을 먼저 읽는다.

## 2. TC 원문 (테스트 계획 2절, TASK-0d 몫)

> ### TC-result-expectation-gap-2-001 결과 본문의 첫 요소가 운세 요약이고 유료 안내 자리가 있으면 그다음이 유료 안내 자리이며 유형 덩어리는 둘 뒤에 온다
> verifies: AC-result-expectation-gap-2-001; oracle: integration
>
> - 전제: P1·P2 사지 않은 결과. 언어 판 `ko`·`en` × 문맥 둘(결과를 만든 브라우저, 다른 브라우저) = 결과마다 렌더 넷. 머리 단언: `RESULT_BODY_CHILD_ORDER` 를 import 해 읽되 기대 순서는 시험이 AC 문장으로 따로 적는다(`fortune_summary` → `paid_slot` → `type_block`). 거짓 통과 방지: 손으로 만든 HTML 조각(`type_block` 이 첫 자식)을 아래 판정 함수에 넣으면 실패를 낸다.
> - 동작: 렌더마다 `result_body` 요소 하나를 찾고 직계 자식 요소의 `data-ux-key` 목록을 문서 순서로 읽는다. 같은 렌더에서 `type_name`·`type_image` 의 문서 순서 위치를 `compareDocumentPosition` 으로 `fortune_summary`·`paid_slot` 과 견준다.
> - 관측 결과:
>   - `result_body` 가 렌더마다 정확히 1개다.
>   - 직계 자식 첫째가 `fortune_summary` 다.
>   - `paid_slot` 이 있는 렌더는 둘째가 `paid_slot` 이고 셋째가 `type_block` 이다. 없는 렌더는 둘째가 `type_block` 이다.
>   - `type_name`·`type_image` 가 `fortune_summary` 와 `paid_slot`(있으면)보다 문서 순서에서 뒤다.
>   - 직계 자식 목록이 `RESULT_BODY_CHILD_ORDER` 에서 그 렌더에 없는 요소를 뺀 순서와 같다(상수와 조립이 같은 순서를 낸다).
>   - 실패 메시지에 렌더별 직계 자식 Key 목록을 싣는다.
>
> ### TC-result-expectation-gap-2-002 판매가 켜진 판의 사지 않은 결과에서 운세 요약 바로 다음 요소가 접힘 밖 안내 카드이고 그 버튼이 그 결과의 luck-deep 결제 화면을 연다
> verifies: AC-result-expectation-gap-2-002; oracle: integration; baseline: green
>
> - 전제: 판매가 켜진 `ko`(`KR`, `isPaidSaleOpen` true). P1·P2 사지 않은 결과를 두 문맥으로 렌더한다. 머리 단언: 렌더마다 `paid_slot`·`guide_card`·`guide_button` 이 각각 정확히 1개다.
> - 동작: `fortune_summary.nextElementSibling` 을 읽는다. `paid_slot` 안에서 `guide_card` 앞에 글자를 가진 요소가 있는지 본다. `guide_card` 의 조상을 따라 「접힌 영역」 조건과 `section_list` 안인지를 본다. `guide_button` 의 `href` 를 읽고 그 경로로 ADR-0029 6절 결제 화면 시험 진입점(`checkoutPageElement`)을 렌더한다.
> - 관측 결과:
>   - `fortune_summary` 의 다음 형제 요소가 `paid_slot` 이고 `paid_slot` 안 첫 글자 요소가 `guide_card` 안에 있다(운세 요약과 안내 카드 사이에 다른 요소가 없다).
>   - `guide_card` 가 「접힌 영역」 이 아니고 `section_list` 안에 있지 않다.
>   - `href` 가 `premiumCheckoutPath('luck-deep', 'ko', 그 결과 id)` 와 같다.
>   - 그 경로로 렌더한 결제 화면이 상품 `luck-deep`·대상 그 결과 id 의 화면이고 `pay_button` 이 1개 있다.
>
> ### TC-result-expectation-gap-2-003 사지 않음·산 뒤 열기 전·연 뒤 결과의 유료 안내 자리 안쪽 마크업이 B 에서 뽑은 골든과 같고 열기 전 결과는 목차·안내 문구·열어보기 버튼을 보이며 리포트 본문 문장이 없다
> verifies: AC-result-expectation-gap-2-003; oracle: golden; baseline: green
>
> - 전제: 골든 셋 `readPaidSlotGolden(state, locale)`(`state` 는 `guide_card`·`pre_open`·`opened`, `locale` 은 B 에서 그 상태의 `paid_slot` 이 있던 판). 머리 단언:
>   - 골든마다 `sourceCommit` 이 40자 16진수이고 `git cat-file -e <sourceCommit>` 이 성공하며 셋 모두 같은 값이다. 그 값이 TASK-0a 가 ADR-0054 N절에 적은 B 와 같다(시험은 B 를 상수로 둔다).
>   - `ko` 의 세 골든이 모두 있고 `markup` 이 비어 있지 않다.
>   - `normalizePaidSlotMarkup` 이 속성 순서만 다른 두 조각을 같게, 글자 하나가 다른 두 조각을 다르게 낸다(거짓 통과 방지).
> - 동작: P1 결과를 결과를 만든 브라우저 문맥으로 상태마다(사지 않음 → 산 뒤 열기 전 → 연 뒤, 같은 결과 id 에 구매 기록을 차례로 바꿔) 렌더한다. 골든이 있는 언어 판마다 같은 일을 한다. 렌더마다 `paidSlotInnerMarkup(root)` 를 읽는다. 연 뒤 렌더의 `report_area` 안 리포트 섹션 본문 문장 목록을 모은다. 산 뒤 열기 전 렌더의 HTML 전체 문자열을 따로 둔다.
> - 관측 결과:
>   - 상태·언어 판마다 `normalizePaidSlotMarkup(지금 안쪽 마크업)` 이 `normalizePaidSlotMarkup(골든.markup)` 과 같다. 다르면 실패 메시지에 첫 차이 위치와 앞뒤 80자를 싣는다.
>   - B 에서 `paid_slot` 이 없던 (상태, 언어 판)은 지금 렌더에도 `paid_slot` 이 없다(골든 파일 없음이 곧 기대값이다).
>   - 산 뒤 열기 전 렌더의 `report_area` 안에 목차·열기 전 안내 문구·열어보기 버튼이 있다(Key 는 open-to-unlock 01 레지스트리 값, 작성 task 가 상수로 옮긴다).
>   - 연 뒤 렌더에서 모은 리포트 섹션 본문 문장이 1개 이상이고 그 가운데 산 뒤 열기 전 HTML 에 든 것이 0개다.
>
> ### TC-result-expectation-gap-2-004 사지 않은 결과를 폭 1024·1280 에서 열면 유료 안내 자리가 운세 요약 오른쪽에 세로로 겹쳐 놓이고 폭 1023·375 에서는 운세 요약·유료 안내 자리·유형 이름이 위에서 아래 순서이며 네 폭 모두 가로로 넘치지 않는다
> verifies: AC-result-expectation-gap-2-004; oracle: integration
>
> - 전제: `measureResultLayoutForTest` 의 시험용 앱 서버 저장소에 `first-view-check.ts` 와 같은 길로 만든 P1 사지 않은 결과(`ko`, 판매가 켜진 판). 문맥 둘. `keys` 는 `fortune_summary`·`paid_slot`·`type_name`·`result_layout`(이 에픽 Key). 머리 단언: 첫 측정에서 네 Key 의 rect 가 모두 null 이 아니다. 브라우저를 띄우지 못하면 도움이 throw 하고 TC 는 실패한다(건너뛰지 않는다). `afterAll` 에서 `closeResultLayoutBrowser()` 를 부른다.
> - 동작: 폭 1024·1280·1023·375(높이 800)마다 문맥 둘로 `measureResultLayoutForTest({ locale: 'ko', resultId, width, creator, keys })` 를 부른다.
> - 관측 결과:
>   - 네 폭 모두 `layout` 이 `'split'` 이다(판정은 폭을 읽지 않는다, ADR-0054 2.2).
>   - 폭 1024·1280: `paid_slot.left > fortune_summary.right` 이고 `paid_slot.top < fortune_summary.bottom` 이며 `fortune_summary.top < paid_slot.bottom` 이다(세로 범위가 겹친다).
>   - 폭 1023·375: `fortune_summary.top < paid_slot.top < type_name.top` 이다.
>   - 네 폭 모두 `scrollWidth <= innerWidth` 다.
>   - 실패 메시지에 폭·문맥·네 rect·`scrollWidth`·`innerWidth` 를 싣는다.
>
> ### TC-result-expectation-gap-2-005 결과 페이지와 응답을 늦춘 불러오는 중 표시에서 그 판의 서비스 이름 글자를 담은 요소가 정확히 1개이고 결과 본문 첫 요소보다 앞의 링크·버튼·제목이 아닌 Key 단 글이며 불러오는 중 표시에는 그 결과의 유형 이름·그림·성격 설명이 없다
> verifies: AC-result-expectation-gap-2-005; oracle: integration
>
> - 전제: 언어 판 `ko`·`en`. 결과 페이지는 P1 사지 않은 결과·산 뒤 열기 전·연 뒤 셋과 P2 사지 않은 결과를 두 문맥으로 렌더한다. 불러오는 중 표시는 ADR-0029 `streamRouteForTest` 로 결과 페이지 응답을 지연시킨 첫 흐름 조각(결과가 오기 전)을 읽는다. 대조할 이름 `name = getResultServiceName(locale)`. 머리 단언: `name` 이 두 판 모두 빈 문자열이 아니고 `ko` 는 「교차운세」 다. 첫 흐름 조각에 `loading_indicator` 가 있고 `result_body` 가 없다(지연이 실제로 걸렸다).
> - 동작:
>   - 화면마다 렌더한 본문(`head` 의 `title`·`meta` 는 뺀다)에서 직접 자식 글자 노드에 `name` 이 든 요소를 모은다(조상을 겹쳐 세지 않는다).
>   - 결과 페이지는 `01.service_name_line`, 불러오는 중 표시는 `02.service_name_line` 요소를 찾는다.
>   - 결과 페이지에서 그 요소와 `result_body` 첫 자식의 `compareDocumentPosition` 을 본다.
>   - 같은 결과의 결과 페이지 렌더에서 `type_name` 글, `type_image` 의 `src`, 성격 설명 구획 `section_body` 의 문장 목록을 읽어 불러오는 중 조각과 견준다.
> - 관측 결과:
>   - 화면마다 모은 요소가 정확히 1개이고 그것이 그 화면의 서비스 이름 줄 Key 요소다. 그 요소의 글이 `name` 과 같다(앞뒤 공백을 지우고).
>   - 그 요소의 태그가 `a`·`button`·`h1`~`h6` 가 아니고 그 조상에도 `a`·`button` 이 없으며 `tabindex` 속성이 없다.
>   - 결과 페이지에서 그 요소가 `result_body` 첫 자식보다 문서 순서에서 앞이고 `result_title` 보다 앞이며 `result_body` 안에 있지 않다.
>   - 불러오는 중 조각에 `type_block`·`type_name`·`type_image` Key 가 0개이고 그 결과의 유형 이름 글, 유형 그림 `src`, 성격 설명 문장이 하나도 들지 않는다.
>   - 결과를 만든 브라우저 문맥과 다른 브라우저 문맥의 서비스 이름 줄 요소 바깥 마크업이 같다.
>
> ### TC-result-expectation-gap-2-007 동의한 브라우저에서 결과 조회·처음 접힌 구획 펼침·안내 카드로 결제 화면 진입·구매 버튼 누름이 각각 정한 매개변수로 1번 나가고 동의하지 않은 브라우저에서는 넷 모두 0번이며 펼침과 이동은 같다
> verifies: AC-result-expectation-gap-2-007; oracle: widget; observes: EVT-result-expectation-gap-2-01, EVT-result-expectation-gap-2-02, EVT-result-expectation-gap-2-03, EVT-result-expectation-gap-2-04; baseline: green
>
> - 전제: 판매가 켜진 `ko`, P1 사지 않은 결과 `r`, 결과를 만든 브라우저 문맥. GA4 대역(`consent: 'granted'`). 결제 창은 호출만 기록하는 `opener` 대역이고 GA4 대역 기록과 같은 순서 기록에 이름을 남긴다. 처음 접힌 구획: 화면 순서상 `section_toggle` 가운데 처음에 `aria-expanded="false"` 인 첫째 것 `T` 와 그 구획 키 `k`(기대 키는 `buildSectionGroups`·`initiallyOpenSectionKeys` 로 계산한 화면 순서에서 처음 펼침 밖 첫 키). 처음 펼친 성격 설명 구획 토글 `P`(`aria-expanded="true"`). 머리 단언: `T`·`P` 가 모두 찾아진다.
> - 동작(한 대역을 이어 쓴다):
>   - (가) `r` 의 결과 페이지를 렌더한다.
>   - (나) `T` 를 누르고(펼침) 다시 누르고(접힘) 또 누른다(펼침). `P` 를 누르고(접힘) 다시 누른다(펼침).
>   - (다) `guide_button` 의 `href` 로 결제 화면을 렌더하고 `consent_checkbox` 를 확인한 뒤 `pay_button` 을 한 번 누른다.
>   - (라) 대역을 `consent: 'denied'` 로 다시 놓고 (가)~(다)를 되풀이한다.
> - 관측 결과:
>   - 동의 문맥에서 `result_view` 1건, `result_section_open` 1건(`section === k`), `checkout_view` 1건(`product === 'luck-deep'`), `purchase_button_click` 1건(`product === 'luck-deep'`)이고 순서 기록에서 `purchase_button_click` 이 `opener` 호출보다 앞이다. `P` 를 접었다 펼친 것으로 `result_section_open` 이 더 나지 않는다.
>   - 이벤트마다 사용자 정의 매개변수 키 집합이 앞 에픽 정의와 같다: `result_view` 는 `type_key`·`type_changed`, `result_section_open` 은 `section`, `checkout_view`·`purchase_button_click` 은 `product`(epic-20261104·e2-e3-54-23 정의, ADR-0024 `ANALYTICS_EVENT_PARAMS` 와 같은지도 본다).
>   - 이벤트 매개변수 값에 결과 아이디와 P1 의 생년월일·출생 시각·닉네임이 든 것이 0개다.
>   - 거부 문맥에서 네 이벤트가 모두 0건이다. 그래도 `T` 의 `aria-expanded` 가 펼침·접힘·펼침으로 바뀌고 결제 화면이 같은 경로로 렌더되며 `opener` 가 1번 불린다.
>   - 실패 메시지에 문맥·이벤트별 호출 수·순서·매개변수를 싣는다.
>
> ### TC-result-expectation-gap-2-009 결과 페이지를 폭 375 와 1280 에서 띄우면 언어 판과 문맥마다 운세 요약의 위쪽 끝이 유형 이름의 위쪽 끝보다 위다
> verifies: AC-result-expectation-gap-2-001; oracle: integration
>
> - 전제: TC-004 와 같은 시험용 앱 서버와 P1 사지 않은 결과를 `ko`·`en` 으로 만든다. 문맥 둘. `keys` 는 `fortune_summary`·`type_name`. 머리 단언: 두 rect 가 null 이 아니다. 브라우저를 띄우지 못하면 실패한다.
> - 동작: 폭 375·1280(높이 800) × 언어 판 둘 × 문맥 둘로 `measureResultLayoutForTest` 를 부른다.
> - 관측 결과: 측정마다 `fortune_summary.top < type_name.top` 이다. 실패 메시지에 폭·언어 판·문맥과 두 rect 를 싣는다. 폭 1280 에서 두 요소는 같은 왼쪽 단에 있어 이 단언이 CSS 로 보이는 순서만 바꾼 꼴도 잡는다(문서 순서는 TC-001 이 본다).

TC-006 원문은 `context/TASK-3.md` 1절에 있다(TASK-2 뒤 QA task TASK-3 몫, 까닭은 그 파일 2절). TC-008 은 device_manual(`phase: post_deploy`)이라 시험 코드가 없다.

## 3. 실행 환경 (테스트 계획 4절, 원문)

> - 테스트 루트: integration·golden TC 는 `test/acceptance/result-expectation-gap-2/`, 실제 브라우저를 띄우는 TC-004·009 는 `integration_test/acceptance/result-expectation-gap-2/`, widget TC-007 은 `test/acceptance/result-expectation-gap-2/` 에 둔다. Product `pipeline.yaml` `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0054 7절대로 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
> - 브라우저: TC-004·009 는 Playwright Chromium 을 쓴다. CIC-0002 는 명령 2(`playwright install --with-deps chromium`)로 받는다. 하네스 로컬 실행도 같은 단계를 돈다(ADR-0054 N절 확인 항목 8). 브라우저를 띄우지 못하면 실패로 끝나고 건너뛰지 않는다.
> - 골든: `apps/web/test-support/__fixtures__/paid-slot-golden/<state>.<locale>.html` 을 B 의 worktree 에서 `corepack pnpm --filter @crossfate/web paid-slot:golden --source-commit <B>` 로 뽑는다. CI 는 git 으로 뽑지 않고 커밋된 파일만 읽는다(머리 단언의 `git cat-file -e` 만 git 을 부른다. CIC-0002 의 `fetch-depth` 가 B 를 담는지는 TASK-0a 가 본다).
> - 순서:
>   1. TASK-0a 가 ADR-0054 N절 확인 항목 1~8 을 하고 N절에 적는다(기존 Key, 영어 판 서비스 이름, B, 결과 본문 안 덩어리 최댓값, 브라우저 단계). 멈출 사유가 있으면 시험 작성에 들어가지 않는다.
>   2. 첫 작성 task 가 골든 셋을 B 에서 뽑아 커밋하고 시험 도움 `countFoldedOutChunks`·`readPaidSlotGolden`·`paidSlotInnerMarkup`·`normalizePaidSlotMarkup` 을 동작하는 꼴로 쓴 뒤 TC-002·003·006·007(`baseline: green`)을 쓴다. 이 도움은 시험 쪽 코드라 던지기만 하는 스텁으로 두지 않는다(그러면 green 이어야 할 TC 가 red 로 선다).
>   3. 이어서 TC-001·004·005·009 를 쓴다(red 로 시작해야 한다). TC-008 은 시험 코드가 없고 S6 뒤 서명이다.
> - 실행기: vitest. integration·golden 파일은 `// @vitest-environment node`(서버 렌더 결과는 `JSDOM` 으로 읽는다), widget 파일은 `// @vitest-environment jsdom`.
> - 시험 시간: TC-004·009 는 시험용 앱 서버를 한 번 띄우고 측정 열여섯·여덟 번을 돈다. 기본 제한을 넘으면 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 job 환경에 넣지 않는다(ADR-0054 7절). 측정 ID 는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
> - 외부 호출: GA4·결제 대행·운영 D1 에 닿지 않는다. 브라우저 받기만 예외다. TC-008 만 운영 주소를 사람이 연다.
> - 도구 판: Node 22.23.4(저장소 고정)·vitest·React Testing Library·jsdom·Playwright 는 Source lockfile 의 기존 판을 따른다.

S4a 보충(실행 환경): 「TASK-0a 가 ADR-0054 N절에 적은 B」 는 워커가 Product 를 쓰지 못해 `.planning/epics/result-expectation-gap-2/impl/TASK-0a.md` 「확인 기록」 의 B 와 골든 파일 첫 줄의 `sourceCommit` 이다. TC-003 의 B 상수는 그 값을 옮긴다. 4절 순서 2 의 「첫 작성 task」 가 하는 일 가운데 시험 도움과 골든은 엔지니어 경로라 TASK-0a 가 이미 했다. TASK-0d 는 시험 파일만 쓴다.

## 4. 기존 시험 맞추기 (ADR-0054 2.6, 원문)

2026-11-29 재계획 덧붙임: 이 절은 ADR 8bb53b1 판이다. 아래 「고치지 않고 … 상류 확인 요청으로 올린다」 규칙은 Q-result-expectation-gap-2-01 답으로 바뀌었다. 새 판(ADR 04a2780e, 테스트 계획 f7835ab8)은 `context/TASK-4.md` 3·4절이고 남은 시험은 TASK-4·TASK-3 이 고친다.

TASK-2 가 결과 본문 순서·두 단 판정을 바꿔도 뜻이 같은 기존 인수 시험이 green 으로 남게 이 task 가 미리 고친다(sdlc-plan 처리 절차 4: 인터페이스를 바꿔 기존 인수 시험의 글을 고쳐야 하는 엔지니어 task 는 그 시험을 고치는 QA task 를 앞에 둔다).

> - 순서를 단언하는 기존 시험(TC-result-expectation-gap-001·036 의 순서 단언, TC-epic-20261104-034 의 순서 몫, `page-order.test.ts`)은 새 `RESULT_BODY_CHILD_ORDER` 로 고친다. 기대 순서를 시험에 다시 적지 않고 상수를 import 해 쓴다. 고치면 단언의 뜻이 바뀌는 시험(앞 에픽 AC 가 「유형 먼저」 를 글로 정한 경우)은 고치지 않고 N절 상류 확인 요청 「앞 에픽 AC 의 유형 먼저 문장」 으로 올린다.
> - 결과 페이지 마크업을 통째로 견주는 단언(옛 TASK-26)은 그 시험이 단언하던 요소만 Key 로 찾아 견주는 꼴로 바꾼다. 단언의 뜻(무엇이 있는가·순서·개수)은 바꾸지 않는다.
> - TC-result-expectation-gap-035 의 (3)(옛 TASK-32)은 2.4 의 범위로 다시 쓴다. 테스트 계획 글은 QA 트랙이, 시험 코드는 이 에픽 task 가 고친다.
> - TC-result-expectation-gap-036 의 「열람 결과는 한 단」 기대값은 2.2 판정으로 `split` 이 된다. 그 시험이 보는 옛 AC 의 뜻이 「구매 상태가 같으면 배치가 같다」 면 기대값만 고치고, 「열람 결과는 한 단」 을 글로 정했으면 고치지 않고 위 상류 확인 요청에 함께 올린다.
> - TC-global-launch-023(나라 비교)은 옛 TASK-27 대로 배치 클래스·`data-result-layout` 을 떼고 견준다. 이 에픽이 더하는 `data-ux-key`(서비스 이름 줄·배치 틀)는 나라와 상관없이 같으므로 떼지 않는다.
> - 고친 파일과 단언 목록은 TASK-0a 가 N절에 적는다. 구현 task 가 바꾼 시험 파일의 기대값 차이는 PR 설명에 근거 AC 와 함께 적는다.

테스트 계획 5절 회귀 보존 가운데 위에 없는 줄(원문):

> - 유료 안내 자리 안(안내 카드·리포트 자리·열어보기 단계), 결제 화면, 고정 구매 막대, 반응 항목, 시기 특징, 궁합·그룹·공유 시험은 기대값을 고치지 않고 green 이어야 한다(REQ-002, TC-003 이 안쪽 마크업을 B 와 견준다).
> - GA4·동의 시험: 이벤트 코드를 바꾸지 않으므로 고치지 않는다(TC-007).

ADR-0054 N절 상류 확인 요청(원문):

> - (PO, 앞 에픽 AC 의 유형 먼저 문장) TASK-0a 확인 항목 7 이 앞 에픽 AC(epic-20261104 등)가 「유형 먼저」 나 「열람 결과는 한 단」 을 글로 정했다고 할 때만 묻는다. 선택지: (a) 그 앞 에픽 AC 를 CR 로 고친다 / (b) 그 시험을 이 에픽 AC 로 대신하고 앞 에픽 TC 를 폐기 표시한다. 제안: (a). 제안 표지: `[S2]`. 두 선택지 모두 승인된 PRD(앞 에픽)의 AC 나 그 TC 를 바꾸고 S0·S1 산출물은 바꾸지 않는다.

S4a 가 정한 판정 방법:

- 「상수를 import 해 쓴다」 의 상수는 `RESULT_BODY_CHILD_ORDER`(main 판 `apps/web/server/result-view/assemble.ts`, 옛 브랜치를 들인 뒤 자리는 TASK-0a 확인 5)다. 두 단 판정 기대값은 `resultBodyLayout`(TASK-0a 확인 5 의 자리)을 import 해 계산한다. 그래서 고친 시험은 TASK-2 가 값을 바꾸기 전에도 뒤에도 같은 뜻으로 선다.
- 앞 에픽 AC 글을 이 워커는 읽지 못한다. 시험 이름·주석·`describe` 글이 「유형 먼저」·「유형이 첫째」·「열람 결과는 한 단」 을 문장으로 박았으면 「AC 가 글로 정한 경우」 로 본다. 그런 시험은 고치지 않는다. 멈추지도 않는다. 목록에 남기고 PR 본문 첫머리에 적는다(INDEX N절 사람 대기 3 이 받는다).
- 고친 목록은 `test/acceptance/result-expectation-gap-2/legacy-rewrites.md` 에 쓴다(표 머리 `| 시험 파일 | 시험 이름 | 바꾼 단언 | 근거 |`). 근거 칸은 ADR-0054 2.6 의 불릿 이름이나 이 에픽 AC ID 다. 고치지 않은 시험은 같은 표에 `바꾼 단언` 칸을 「고치지 않음(상류 확인)」 으로 적는다. TASK-2 가 그 행의 시험만 새 red 로 받아들인다.
- 고칠 대상의 출발점은 TASK-0a 확인 7 목록이다. 그 목록 밖에서 순서·두 단·통째 마크업을 단언하는 시험을 찾으면 같은 규칙으로 고치고 표에 더한다.
