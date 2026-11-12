# context TASK-5 — 결과 화면 새 순서·묶음·진입 배치와 잠긴 궁합 화면의 ADR 절과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 시험 규칙은 `context/TASK-0d.md` 2절, 화면 문구는 `context/TASK-0d.md` 4절, 진입 부품(2.3)은 `context/TASK-1.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(2.1), 3절(2.2), 4절(2.8), 5절(2.12 결과·궁합 줄) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 6절(TC 원문), 7절(5절 회귀 보존 발췌), 8절(N절 3) |

## 2. ADR-0029 2.1 결과 본문 조립 (원문)

- 결과 본문 직계 자식 순서(ADR-0016 2절 「페이지 조립」 의 새 판, UXDR-0022). `result_body` 의 직계 자식은 아래 다섯 가지 밖에 없고 이 순서다. 상수 `RESULT_BODY_CHILD_ORDER` 가 이 순서의 정본이다.
  1. `type_block`: 유형 그림(`type_image`) · 유형 이름(`type_name`) · 「유형 풀이 보기」 링크(`ux.epic_20261104.03.type_link`). 링크 주소는 `typePagePath(locale, typeSlug)` = `publicPath(locale, '/type/' + slug)` 다. slug 는 그 결과 유형 키의 유형 해설 페이지 slug 이고 대응은 유형 해설 페이지가 쓰는 기존 대응을 그대로 쓴다(TASK-0a).
  2. `fortune_summary`: ADR-0016 그대로.
  3. `paid_slot`: 안은 `paidSlotContent` 하나로 정한다. `guide_card`(판매가 켜졌고 사지 않음) · `report_area`(산 결과, ADR-0001 `ReportArea` 그대로) · `sales_off`(판매가 꺼졌고 사지 않았는데 지금 그 판이 판매 안내 문장을 보이는 경우, 지금 마크업 그대로) · null(지금 그 판이 자리째 빼는 경우, ADR-0016·UXDR-0020 그대로 `paid_slot` 이 렌더 트리에 없다). 기존 `paid_checkout_entry` 와 결제 구획(그라데이션 상자, 「상세 리포트」 눈썹, 「무료로 이미 본 것」 접힘, 미리보기, 구매자 칸, 동의 칸, 결제 버튼)은 결과 화면에서 걷는다.
  4. `section_list`: 2.2.
  5. `reaction_list`(창작자) 또는 `ux.e2_e3_54_23.01.timing_block`(다른 브라우저): ADR-0027 2.3 의 안 모양·`LuckDeepEntry` 그대로이고 자리만 `section_list` 뒤로 옮긴다. ADR-0027 의 「다른 브라우저는 `type_block` 바로 다음 형제가 `timing_block`」 은 이 판으로 바뀐다.
- 접힘 밖 덩어리(NFR-result-expectation-gap-04)는 `RESULT_BODY_CHUNK_ELEMENTS`(ADR-0016·0027 의 다섯 이름 그대로)로 센다. 한 결과에 나타나는 것은 최대 넷이다(유형·요약·유료 안내 자리·반응 묶음 또는 시기 특징).
- 머리. 결과 본문 앞 머리줄의 주인공 제목 하나를 `h1`(`ux.epic_20261104.03.result_title`)로 그린다. 글은 닉네임이 있으면 `resultTitle(nickname)` 틀(ko `{nickname}님의 운세`, en `Your fortune, {nickname}`), 없으면 지금 제목 문장(해요체 판)이다. 결과 페이지 안의 다른 제목은 `h2` 이하로 내린다. 지금 머리의 영문 눈썹은 그리지 않는다. `h1` 이 하나뿐인지는 결과 페이지 전체 렌더에서 센다(AC-epic-20261104-002).
- 결과 본문 밖 뒤쪽. `result_body` 다음에 다음 행동 덩어리 `ux.epic_20261104.03.next_actions`(첫 자식 「궁합 보러 가기」 `match_button` → 지금 결과 공유 상자 → 지금 그룹 자리), 그 다음 지금 「이 결과 지우기」 다. `match_button` 만 주 버튼 꼴(주 행동 색 바탕 클래스)이고 공유·그룹은 보조·테두리 버튼 꼴이다(AC-epic-20261104-008). 지금 그룹 만들기 자리와 궁합 초대 자리가 다른 곳에 있으면 이 덩어리로 옮기고 마크업·Key·동작은 그대로 둔다. ADR-0023 의 `StartSlot` 은 이 덩어리 안의 그 자리를 감싼다. 그룹 자리가 접힌 구획 안이 아니므로 ADR-0023 의 `initiallyOpenId` 갈래는 쓰지 않는다.
- 다른 브라우저 문맥. 같은 함수에 `isCreator: false` 를 넣어 같은 순서로 낸다(AC-epic-20261104-001 의 「보이는 덩어리끼리의 순서가 같다」).

## 3. ADR-0029 2.2 접힌 구획 묶음 (원문)

- 구획 키. 접힌 구획마다 `ResultSectionKey` 하나가 있다. 값과 묶음은 UX-epic-20261104-03 1-1절 표 그대로다: 나는 어떤 사람(`self`) = `personality`·`love`·`work`·`money`, 시기(`timing`) = `this_year`·`life_flow`·`decade`·`luck_flow`·`caution`, 더 보기(`more`) = `luck_items`·`method`. ADR-0016 `ReadingSection.id` 에서 키로 옮기는 대응은 `resultSectionKeyOf(sectionId)` 하나다. 표에 없는 기존 구획은 TASK-0a 가 같은 꼴(소문자·밑줄)의 키를 `RESULT_SECTION_KEYS` 끝에 더하고 묶음 `more` 에 넣는다. 키는 구획마다 하나, 키마다 구획 하나다. 이 키 목록이 `result_section_open` 의 `section` 허용 값이다(2.10).
- 묶음. `buildSectionGroups` 가 묶음 순서 `self` → `timing` → `more` 로 구획을 나누고 구획이 0개인 묶음은 소제목째 뺀다(ADR-0016 의 빈 구획 빼기 뒤에 센다). 묶음 안 구획 순서는 ADR-0016 의 지금 구획 순서 그대로다. 마크업은 `section_list` > `section_group`(`ux.epic_20261104.03.section_group`) > 첫 자식 `h2` 소제목(`section_group_heading`) + 구획들(`section_toggle`·`section_body` 는 ADR-0016 그대로). 소제목 글은 `resultSectionGroups.*` 문구다.
- 처음 펼침. `initiallyOpenSectionKeys(total)` 가 전체 구획 수 3 이상이면 `['personality']`, 2 이하이면 `[]` 를 낸다. 그래서 처음 펼친 수 / 전체 수는 늘 0.5 미만이다(AC-epic-20261104-006). 성격 설명 구획이 결과에 없으면(문장 0개로 빠짐) 아무것도 펼치지 않는다. 처음 펼친 구획도 본문은 처음 HTML 에 있고 `hidden` 만 없다. 나머지는 ADR-0016 그대로 본문을 처음 HTML 에 담고 `hidden` 으로 숨기며 펼침은 `useState` 만 바꾼다. 그래서 오프라인에서도 펼친다(AC-epic-20261104-007).
- `result_section_open`. `FoldedSectionList` 가 구획을 펼칠 때 그 구획이 처음에 접혀 있었고 그 컴포넌트 인스턴스(페이지 보기)에서 그 키로 아직 보내지 않았으면 `trackEvent('result_section_open', { section: key })` 를 한 번 부른다. 처음 펼친 구획은 접었다 펼쳐도 보내지 않는다. 표시를 먼저 바꾼 뒤 부른다. `trackEvent` 는 throw 하지 않으므로 GA4 가 없거나 막혀도 펼침은 같다(REQ-epic-20261104-041). 매개변수는 `section` 하나다. 결과를 만든 브라우저인지 링크로 연 브라우저인지를 싣는 값을 더하지 않는다(Q-epic-20261104-05 답 「합친 값만」 [log:5]). `FoldedSectionList` 는 `isCreator` 를 받지 않는다.

## 4. ADR-0029 2.8 궁합 화면 (원문)

- 잠긴 궁합(`getReportView('match-deep', matchId, …)` 가 `unchanged`)의 본문 순서는 `type_cards`(소제목 `type_cards_heading`) → `locked_score`(`locked_score_note`) → 유료 안내 자리(판매 판이면 `PurchaseGuideCard` 화면 `'07'`, 꺼진 판이면 지금 판매 안내 문장) → `share_box` → 각자 결과 링크·지우기다. 지금 「그해 궁합 문장 다음 형제가 결제 구획」 단언이 있으면 그 문장은 `locked_score` 와 유료 안내 자리 사이에 둔다.
- 고정 구매 막대는 2.3 `StickyBuyBar` 를 화면 `'07'` Key 로 쓴다.
- 보내기 상자 `MatchShareBox` 는 연 궁합의 지금 공유 상자(`ShareBar`)와 같은 부품이다. 지금 `ShareBar` 에 `state` 와 Key 를 받는 인자를 더해 잠긴 궁합·연 궁합 두 자리에서 같은 Key(`share_box`·`share_title`·`share_kakao`·`share_copy`·`share_native`)를 단다. 보내는 주소는 지금 궁합 화면 주소(쿼리·해시 없이 `publicPath(locale, '/match/' + id)` 의 절대 주소)이고 UTM 이나 다른 추적 값을 덧붙이지 않는다(Q-epic-20261104-04 답 「보내기 버튼으로 잼」 [log:4]). 공유 수단·실패 처리는 지금 `ShareBar` 그대로다. 「다른 앱으로 보내기」 는 `navigator.share` 가 있을 때만 그린다. 그 주소로 연 화면은 지금 잠긴 화면과 같은 응답이다(새 정보를 더하지 않는다).
- `match_share_box_view` 는 상자를 ADR-0027 `TrackOnFirstView`(`threshold: 0.5`)로 감싸 처음 절반 이상 보일 때 그 페이지 보기에서 한 번이다. `match_share_click` 은 버튼을 누를 때 공유 동작을 부르기 전에 `trackEvent` 한 번이다(공유는 페이지를 떠나지 않으므로 기다리지 않는다). 둘 다 `state` 는 `locked`·`unlocked`, 누름은 `method` 가 `kakao`·`copy`·`native` 다.
- 머리 영문 눈썹은 그리지 않는다. 연 궁합의 배치는 그대로이고 문장만 해요체 판이다.

## 5. ADR-0029 2.12 이벤트 가운데 결과·궁합 줄 (원문)

- 보내는 자리: `result_section_open` 은 2.2, … `match_share_box_view`·`match_share_click` 은 2.8, `checkout_view` 는 2.4 다. `result_view`·`checkout_view`·`purchase_button_click` 의 이름·매개변수·세는 시점은 앞 에픽 정의 그대로다(REQ-epic-20261104-039).
- 나눈 값. `result_section_open`·`result_view` 에 결과를 만든 브라우저와 링크로 연 브라우저를 가르는 매개변수를 두지 않는다. MET-epic-20261104-01 은 합친 값만 적는다(Q-epic-20261104-05 답 [log:5]).
- 이벤트 허용 값 표와 `sanitizeEventParams` 의 이벤트별 값 우선은 TASK-0a 가 이미 넣었다(S4a 배정).

## 6. 테스트 계획 TC 원문 (이 task 가 tested-by 로 받는 열여섯)

### TC-epic-20261104-001 사지 않은 결과 화면의 덩어리가 새 순서이고 다른 브라우저에서도 순서가 같다
verifies: AC-epic-20261104-001; oracle: integration

- 전제: 판매가 열린 `ko`. P1·P2·P3 결과(사지 않음). 각 결과를 결과를 만든 브라우저와 다른 브라우저 문맥으로 `resultPageElement('ko', id)` 렌더.
- 동작: 페이지 HTML 에서 `03.result_title`, `ux.result_expectation_gap.01.type_block`, `ux.result_expectation_gap.01.fortune_summary`, `03.guide_card`, 첫 `03.section_group_heading`, `ux.result_expectation_gap.03.reaction_list`(만든 브라우저) 또는 `ux.e2_e3_54_23.01.timing_block`(다른 브라우저), `03.next_actions`, `DELETE_KEY` 요소를 찾아 문서 순서(`compareDocumentPosition`)를 읽는다. `result_body` 의 직계 자식 Key 목록을 읽는다. `assembleResultBody` 를 같은 입력의 `isCreator` 참·거짓으로 불러 본문 순서 칸을 읽는다.
- 관측 결과: 만든 브라우저에서 여덟 요소가 모두 1개씩 있고 문서 순서가 머리 → 유형 덩어리 → 운세 요약 → 결제 안내 카드 → 첫 묶음 소제목 → 반응 묶음 → 다음 행동 → 지우기다. `03.guide_card` 는 `paid_slot` 안에 있다. `result_body` 직계 자식 Key 목록이 `RESULT_BODY_CHILD_ORDER` 의 순서를 따른다(`paid_slot` 다음이 `section_list`). 다른 브라우저 렌더에서 보이는 요소끼리(반응 묶음 자리는 시기 특징 덩어리)의 순서가 만든 브라우저 순서에서 빠진 것만 뺀 순서와 같다. 거짓 통과를 막으려고 `03.next_actions` 가 `result_body` 밖에 있는지 먼저 단언한다.

### TC-epic-20261104-002 결과 화면에 h1 이 하나다
verifies: AC-epic-20261104-002; oracle: integration

- 전제: P1 결과의 사지 않은 판과 산 판(열기 전·연 뒤), 결과를 만든 브라우저와 다른 브라우저, `ko`·`en`.
- 동작: 각 문맥으로 `resultPageElement` 를 렌더해 페이지 전체(레이아웃 머리·바닥 포함)의 `h1` 을 센다.
- 관측 결과: 렌더마다 `h1` 이 1개이고 그 요소가 `03.result_title` 이다. P1 렌더의 그 글이 `resultTitle('별빛테스트', locale, …)`(ko `별빛테스트님의 운세`)와 같다. 결과 안의 묶음 소제목·카드 상품 이름은 `h2` 이하다.

### TC-epic-20261104-004 「유형 풀이 보기」 가 같은 로케일의 그 유형 해설 페이지를 연다
verifies: AC-epic-20261104-004; oracle: integration

- 전제: P1·P3 결과. 로캘 `ko`·`en`(영어 문맥).
- 동작: 결과 화면을 렌더해 `03.type_link` 의 `href` 와 글, `ux.result_expectation_gap.01.type_name` 글을 읽는다. 그 `href` 를 `screenTextForTest('type', { locale, route: href })` 로 렌더한다.
- 관측 결과: `type_link` 가 `type_block` 안의 `a` 이고 글이 그 로캘 「유형 풀이 보기」 문구다. `href` 가 `typePagePath(locale, slug)` 와 같고 `publicPath(locale, '/type/' + slug)` 꼴이며 `ko` 는 `/type/…`, `en` 은 `/en/type/…` 로 시작한다. slug 는 그 결과 유형 키의 유형 해설 slug 다. 렌더한 유형 해설 글에 결과 화면 `type_name` 글이 들어 있다. P1 과 P3 의 유형이 다르면 두 `href` 도 다르다(같으면 다른 유형의 픽스처를 하나 더 찾는다).

### TC-epic-20261104-005 접힌 구획이 세 묶음 소제목 아래 있고 누름과 키보드로 펼치고 접힌다
verifies: AC-epic-20261104-005; oracle: widget

- 전제: 판매가 열린 `ko`. 묶음 셋에 구획이 모두 하나 이상 있는 결과(P1, 없으면 픽스처를 더 찾는다. 찾았는지 먼저 단언한다). `resultPageElement` 결과를 jsdom 에 렌더한다. `@testing-library/user-event`.
- 동작: `03.section_group_heading` 목록의 글과 순서를 읽고, 모든 `section_toggle` 이 어느 소제목 뒤·다음 소제목 앞에 있는지 문서 순서로 본다. 처음에 접힌 구획 A 의 제목을 누르고, 다시 누른다. Tab 으로 A 의 제목에 포커스를 옮겨 Enter, 다시 Enter 를 누른다.
- 관측 결과: 소제목이 「나는 어떤 사람」·「시기」·「더 보기」 이 순서로 3개이고 각 `section_group` 의 첫 자식이 `h2` 소제목이다. 모든 구획 제목이 정확히 한 묶음 소제목 구간 안에 있고 그 구획 키의 묶음이 `RESULT_SECTION_GROUP_OF` 와 같다. 누를 때마다 A 의 `section_body` 가 보임 ↔ 숨김으로 바뀌고 제목의 `aria-expanded` 가 `true` ↔ `false` 로 같이 바뀐다. 키보드로도 같다. 다른 구획 본문의 보임 상태는 바뀌지 않는다.

### TC-epic-20261104-006 처음 펼친 구획 수가 전체의 절반 미만이다
verifies: AC-epic-20261104-006; oracle: integration

- 전제: P1·P2·P3 결과와 다른 브라우저 문맥. 구획 수 0~12 의 정수.
- 동작: 결과 화면을 처음 렌더해 `section_body` 가운데 접힌 영역이 아닌 것의 수와 전체 `section_body` 수를 센다. `initiallyOpenSectionKeys(n)` 를 n = 0~12 로 부른다.
- 관측 결과: 렌더마다 펼친 수 / 전체 수가 0.5 미만이고 전체 수가 1 이상이다. 전체가 3 이상이면 처음 펼친 구획이 성격 설명(`personality`) 하나다. `initiallyOpenSectionKeys(n)` 은 n ≤ 2 에서 빈 목록, n ≥ 3 에서 `['personality']` 이고 모든 n 에서 길이 / n 이 0.5 미만이다(n = 0 은 빈 목록).

### TC-epic-20261104-007 다 불러온 결과 화면에서 오프라인으로 구획을 펼쳐도 요청이 없다
verifies: AC-epic-20261104-007; oracle: widget

- 전제: P1 결과 화면을 jsdom 에 렌더해 모두 그린 뒤, `navigator.onLine` 을 false 로 두고 전역 `fetch`·`XMLHttpRequest.prototype.open`·`navigator.sendBeacon`·`EventSource` 를 호출을 기록하고 실패하는 대역으로 바꾼다. GA4 대역을 동의 `granted` 로 놓는다.
- 동작: 접힌 구획 둘의 제목을 차례로 누른다.
- 관측 결과: 두 구획 본문이 보인다. 기록한 네트워크 호출이 0건이다(GA4 대역의 `gtag` 호출은 수집 요청으로 세지 않는다). 거짓 통과를 막으려고 같은 대역이 `fetch('/x')` 직접 호출을 1건으로 기록하는지 먼저 단언한다.

### TC-epic-20261104-008 다음 행동에서 주 버튼 꼴은 「궁합 보러 가기」 하나다
verifies: AC-epic-20261104-008; oracle: integration

- 전제: P1 결과, 만든 브라우저·다른 브라우저, 사지 않음·산 결과.
- 동작: `03.next_actions` 안의 모든 `a`·`button` 의 class 토큰을 읽는다. `PRIMARY_BUTTON_CLASS` 를 공백으로 나눈 토큰 집합을 만든다.
- 관측 결과: `PRIMARY_BUTTON_CLASS` 가 비지 않았다. 토큰 집합을 모두 가진 요소가 정확히 1개이고 그것이 `03.match_button` 이며 그 글이 「궁합 보러 가기」 이고 `next_actions` 의 첫 자식이다. 결과 공유·그룹 자리 요소는 그 토큰 집합을 모두 갖지 않는다.

### TC-epic-20261104-009 결과 화면과 잠긴 궁합 화면의 결제 안내 카드에 결제 칸이 없다
verifies: AC-epic-20261104-009; oracle: integration

- 전제: 판매가 열린 `ko`. P1 결과(사지 않음)와 잠긴 궁합. 비교용으로 같은 결과·궁합의 결제 화면을 `checkoutPageElement({ product, subjectId, locale: 'ko', now: T_NEW })` 로 렌더.
- 동작: 결과 화면의 `03.guide_card` 와 궁합 화면의 `07.guide_card` 안 요소를 읽는다. 두 화면 전체에서 `04.preview_card`, `ux.open_to_unlock.04.consent_checkbox`·`consent_label`·`pay_button`·`withdrawal_notice`, `ux.epic_20261102.04.notice_fold`, `ux.result_expectation_gap.01.paid_checkout_entry` 를 센다. 카드 안 `form`·`input`·`button[type=submit]` 을 센다.
- 관측 결과: 카드마다 상품 이름 제목(`h2`·`h3`), 한 줄 소개 `p`, 받는 것 `ul`(`li` 1개 이상), `guide_price`, `guide_button`(`a`, 글 「미리보기 보고 열기」)이 이 순서로 있다. 상품 이름 글과 `guide_price` 글이 같은 상품 결제 화면의 `04.product_name`·`04.price` 글과 같다(결과는 luck-deep, 궁합은 match-deep). 위 Key 들의 수가 두 화면 모두 0 이고 카드 안 `form`·`input`·`button[type=submit]` 이 0 이다.

### TC-epic-20261104-010 안내 카드 버튼이 그 결과·궁합의 그 상품 결제 화면을 연다
verifies: AC-epic-20261104-010; oracle: integration

- 전제: 판매가 열린 `ko` 와 영어 문맥의 판매가 열린 판이 있으면 그 판도. P1 결과(사지 않음)와 잠긴 궁합.
- 동작: `observeGuideEntryForTest({ screen: 'result', entry: 'guide', locale, subjectId: 결과 id })` 와 `({ screen: 'match', entry: 'guide', locale, subjectId: 궁합 id })` 를 부른다.
- 관측 결과: 결과 쪽 `href` 가 `premiumCheckoutPath('luck-deep', locale, 결과 id)` 이고 `opensScreen` 이 `{ product: 'luck-deep', subjectId: 결과 id }` 다. 궁합 쪽 `href` 가 `premiumCheckoutPath('match-deep', locale, 궁합 id)` 이고 `opensScreen` 이 `{ product: 'match-deep', subjectId: 궁합 id }` 다. `luckDeepCheckoutTarget(locale, 결과 id).href` 가 결과 쪽 `href` 와 같다.

### TC-epic-20261104-011 안내 카드와 고정 구매 막대를 따라가도 결제 대행 요청이 없다
verifies: AC-epic-20261104-011; oracle: integration

- 전제: 판매가 열린 `ko`. P1 결과(사지 않음)와 잠긴 궁합. 결제 대행은 대역.
- 동작: `observeGuideEntryForTest` 를 `screen` `result`·`match` × `entry` `guide`·`sticky` 네 조합으로 부른다.
- 관측 결과: 네 조합 모두 `gatewayRequests` 가 0 이고 `opensScreen` 이 null 이 아니며 그 상품·대상이 TC-epic-20261104-010 과 같다(막대도 카드와 같은 결제 화면). 거짓 통과를 막으려고 같은 도움 모듈의 `submitCheckoutForTest({ …, consentChecked: true, gateway: 'ok' })` 가 `gatewayRequests` 1건을 내는지 먼저 단언한다.

### TC-epic-20261104-013 이미 산 결과는 안내 카드 없이 누구나 열기 고지 바로 다음이 열어보기 버튼이다
verifies: AC-epic-20261104-012; oracle: integration

- 전제: 판매가 열린 `ko`. P1 결과에 luck-deep 결제 확인·열람 시각 없음(열기 전). 만든 브라우저와 다른 브라우저.
- 동작: 결과 화면을 렌더해 `03.guide_card`·`03.sticky_buy_bar` 수, `paid_slot` 안 `TOC_KEY`·`ANYONE_OPENS_KEY`·`OPEN_BUTTON_KEY` 요소를 읽는다.
- 관측 결과: 안내 카드와 고정 구매 막대가 0개다. 세 요소가 1개씩 있고 `paid_slot` 안에 있다. `ANYONE_OPENS_KEY` 요소의 바로 다음 요소와 `nextElementSibling` 이 모두 `OPEN_BUTTON_KEY` 요소다. 목차가 고지보다 앞이다.

### TC-epic-20261104-014 판매가 꺼진 판에는 결제로 가는 링크와 막대가 없고 판매 안내 문장이 그대로다
verifies: AC-epic-20261104-013; oracle: integration

- 전제: 판매가 꺼진 두 판(`en`, `ko`+꺼진 나라). P1 결과(사지 않음)와 잠긴 궁합. 골든 `sales-off.json`.
- 동작: 두 판 × 두 화면을 렌더해 `a[href]` 가운데 경로가 `/checkout` 으로 끝나는 것, `03.guide_card`·`03.guide_button`·`03.sticky_buy_bar`·`07.guide_card`·`07.guide_button`·`07.sticky_buy_bar` 를 센다. `paid_slot`(궁합은 유료 안내 자리)의 있음과 판매 안내 문장 글을 읽는다.
- 관측 결과: 네 렌더 모두 결제 화면 링크와 위 Key 가 0개다. `paid_slot` 이 있는지가 골든과 같고, 있으면 그 판매 안내 문장이 골든의 문구 사전 키의 지금 값과 같다(`en` 은 글자가 그 커밋 값과도 같다). 거짓 통과를 막으려고 같은 픽스처를 판매가 열린 `ko` 로 렌더하면 결제 화면 링크가 1개 이상인지 먼저 단언한다.

### TC-epic-20261104-028 잠긴 궁합 화면의 덩어리가 유형 카드 → 잠긴 점수 → 결제 안내 카드 → 보내기 상자 순이다
verifies: AC-epic-20261104-026; oracle: integration

- 전제: 판매가 열린 `ko`. 잠긴 궁합을 `lockedMatchPageElement('ko', matchId)` 로, 궁합을 만든 두 결과의 소유 쿠키 문맥 각각과 쿠키 없는 문맥으로 렌더.
- 동작: `07.type_cards`·`07.type_cards_heading`·`07.locked_score`·`07.locked_score_note`·`07.guide_card`·`07.share_box` 의 수와 문서 순서를 읽는다.
- 관측 결과: 세 렌더 모두 네 덩어리가 1개씩이고 순서가 유형 카드 → 잠긴 점수 → 결제 안내 카드 → 보내기 상자다. `type_cards_heading` 이 `type_cards` 안, `locked_score_note` 가 `locked_score` 안이다. `share_box` 안 `share_title` 글이 「상대에게 이 궁합 보내기」 다.

### TC-epic-20261104-029 잠긴 궁합 보내기 상자가 지금 궁합 주소를 연 궁합 상자와 같은 수단으로 보낸다
verifies: AC-epic-20261104-027; oracle: widget

- 전제: 공유 대역. 잠긴 궁합과 연 궁합의 궁합 화면을 jsdom 에 렌더(`location.origin` 은 jsdom 기본값).
- 동작: 잠긴 궁합에서 `07.share_copy`, `07.share_kakao` 를 누른다. 클립보드 대역을 reject 로 바꾸고 `share_copy` 를 다시 누른 뒤 보인 실패 표시를 읽는다. 연 궁합 화면에서 같은 reject 문맥으로 `share_copy` 를 눌러 보인 실패 표시를 읽는다. `navigator.share` 를 지운 렌더와 둔 렌더에서 `07.share_native` 를 센다. 잠긴 궁합을 만든 브라우저 문맥과 쿠키 없는 문맥(다른 브라우저)으로 `lockedMatchPageElement` 를 렌더해 본문 글을 견준다.
- 관측 결과: 클립보드에 쓴 글이 `matchShareUrl(location.origin, 'ko', matchId)` 와 같고 쿼리·해시가 없다(`utm_` 이 0번. Q-epic-20261104-04 답 「보내기 버튼으로 잼」 [log:4] 대로 덧붙임 없는 주소다). 카카오 대역이 받은 주소가 같은 값이다. 두 화면의 실패 표시가 같은 자리·종류·글이다. `share_native` 는 `navigator.share` 가 있을 때만 1개다. 두 브라우저 문맥 렌더의 본문 글(`main` 의 `textContent`, 공백 접음)이 같다. 연 궁합 화면의 상자도 같은 Key 를 단다.

### TC-epic-20261104-040 처음 접혀 있던 구획을 처음 펼칠 때만 result_section_open 이 구획마다 한 번 나간다
verifies: AC-epic-20261104-037; oracle: widget; observes: EVT-epic-20261104-01

- 전제: GA4 대역(동의 `granted`). 구획이 3개 이상인 P1 결과 화면을 결과를 만든 브라우저와 다른 브라우저 문맥으로 각각 jsdom 에 렌더(처음 펼친 구획은 `personality`). 아래 동작을 문맥마다 대역을 다시 놓고 돈다.
- 동작: 처음 접힌 구획 A·B 를 펼친다. A 를 접고 다시 펼친다. 처음 펼쳐 둔 `personality` 를 접고 다시 펼친다.
- 관측 결과: `result_section_open` 이 정확히 2건이고 `section` 값이 A·B 의 구획 키(`resultSectionKeyOf` 로 얻은 값)다. 두 값 모두 `RESULT_SECTION_KEYS` 안이고 `ANALYTICS_EVENT_PARAM_VALUES.result_section_open.section` 과 `RESULT_SECTION_KEYS` 가 같은 목록이다. `personality` 로 나간 건이 0이다. 사용자 정의 매개변수 키가 `section` 하나다(결과를 만든 브라우저와 다른 브라우저 문맥 모두. 두 문맥을 가르는 값을 싣지 않는다, Q-epic-20261104-05 답 「합친 값만」 [log:5]). 같은 대역에서 `result_section_view` 의 허용 값이 여전히 `['timing']` 인지 함께 본다(`sanitizeEventParams('result_section_view', { section: 'love' })` 가 null).

### TC-epic-20261104-042 궁합 보내기 상자 보기와 누름에 상태와 수단 값이 실린다
verifies: AC-epic-20261104-039; oracle: widget; observes: EVT-epic-20261104-07, EVT-epic-20261104-08

- 전제: GA4 대역(동의 `granted`), 관찰자 대역, 공유 대역(`navigator.share` 있음). 잠긴 궁합과 연 궁합 화면을 jsdom 에 렌더.
- 동작: 잠긴 궁합에서 `07.share_box` 를 감싼 관찰자의 `threshold` 를 읽고, 상자를 `intersectionRatio: 0.3` 으로, 이어서 `0.6` 으로 `fire` 한다. 화면 밖으로 냈다 다시 `0.6` 으로 들인다. `share_copy`, `share_kakao`, `share_native` 를 차례로 누른다. 대역을 다시 놓고 연 궁합에서 같은 일을 한다.
- 관측 결과: 관찰자 `threshold` 가 0.5 다. 잠긴 궁합에서 `match_share_box_view` 가 0.3 에서는 0건, 0.6 에서 `state`=`locked` 로 1건, 다시 들여도 더 나가지 않는다. `match_share_click` 이 `state`=`locked` 와 `method`=`copy`·`kakao`·`native` 로 각 1건이고 각 누름에서 이벤트 호출이 공유 대역 호출보다 먼저다. 연 궁합에서는 같은 수에 `state` 가 `unlocked` 다. 사용자 정의 매개변수 키가 보기는 `state`, 누름은 `state`·`method` 뿐이다.

## 7. 테스트 계획 5절 회귀 보존 (이 task 에 닿는 줄 원문)

- result-expectation-gap 결과 화면 시험: `paid_slot` 이 운세 요약 바로 다음이라는 단언(AC-result-expectation-gap-006)과 구획 펼침·오프라인 펼침(004·005)은 그대로 서야 한다. 유료 안내 자리의 결제 화면 진입 Key 를 찾던 줄만 `03.guide_button` 으로 옮긴다. 본문 첫 요소·처음 렌더 접힘·리포트 자리 요소를 단언하는 001·003·007 은 N절 3 의 CR 뒤에 고친다.
- 반응 항목(AC-result-expectation-gap-008~014)과 시기 특징(e2-e3-54-23): 반응 묶음·시기 특징 덩어리의 안 모양과 항목·진입은 그대로이고 자리만 접힌 구획 목록 뒤로 간다. e2-e3-54-23 의 「시기 특징 문장 바로 다음 요소가 진입」(AC-e2-e3-54-23-016)과 「유료 안내 자리의 진입으로 열어도 `checkout_view` 1건」(022)은 진입 Key 만 새 Key 로 옮기고 단언의 뜻은 그대로다.
- 접힘 밖 덩어리 수(NFR-result-expectation-gap-04, 5개 이하): 한 결과에 넷이다(ADR-0029 2.1). 상한 단언은 바꾸지 않는다.
- `assembleResultBody` 결과나 `FoldedSectionList` 입력을 통째로 견주던 기존 시험(ADR-0029 2.9 의 대상 목록, TASK-0a 가 N절에 적는다)은 새 필수 칸을 채우고 단언하던 칸만 `toMatchObject` 로 견주게 고친다. 단언하던 칸과 기대값은 그대로다(TC-epic-20261104-034 가 diff 로 본다).

## 8. 테스트 계획 N절 3 (원문, 앞 에픽 AC 의 CR 판단)

이 에픽 PRD 가 정한 동작(REQ-epic-20261104-001·006·012·016)이 아래 승인된 AC 의 문장을 거짓으로 만든다. 시험 기대값만 고치면 그 AC 를 보는 TC 의 뜻이 바뀌므로 ADR-0029 2.9 대로 고치지 않고 CR 이 필요하다고 판단했다. 상류 확인 요청(PO): 아래 넷에 CR 을 낸다(제안 표지 `[S3]`, 이 에픽 PRD 문장은 바뀌지 않는다). CR 이 승인되기 전에는 TC-epic-20261104-034 가 통과할 수 없다.
- AC-result-expectation-gap-001 「결과 본문 첫 요소가 운세 요약이고 유형 이름·그림은 유료 안내 뒤」: 새 순서는 유형 덩어리가 첫 요소다.
- AC-result-expectation-gap-003 「처음 렌더에서 나머지 구획은 제목만 보인다」: 새 판은 구획 3개 이상일 때 성격 설명 본문을 처음부터 보인다.
- AC-result-expectation-gap-007 「두 결과 모두 그 자리의 문구와 요소가 바뀌기 전 판의 렌더와 같다」: 리포트 자리의 고지 문장이 해요체로 바뀌고 고지와 열어보기 버튼 사이 요소가 빠진다.
- AC-epic-20261102-015 「제한 사실 문장이 open-to-unlock 법정 문장 목록과 글자 그대로 같고 동의 칸 문구가 바뀌기 전과 같다」: 사람 답 [log:1] 로 두 문장이 해요체로 바뀐다.
- 그 밖의 앞 에픽 AC(result-expectation-gap 004~006·008~014, e2-e3-54-23 016·022, epic-20261102 011~014·016·017·021~024, open-to-unlock 결제 화면 문구 AC)는 뜻이 그대로라 CR 없이 시험 기대값·Key 만 옮긴다(5절).
