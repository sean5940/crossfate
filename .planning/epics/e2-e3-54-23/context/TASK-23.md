# context TASK-23 — 새 판 TC-017·019·028·029 와 진입 쪽 공통 규칙, 그 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-23 이 따르는 테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 바뀌지 않은 공통 규칙(Key 표기·`BUY_BUTTON`, 「판매 자리와 판매 갈래」, 「결과 만들기와 문맥」, 「영어 문맥」, 「구매 상태」, 「바로 다음 요소」, 시기 특징 문장 요소)은 `context/TASK-20.md` 2절이다. 그 파일 4절의 TC-017·019 는 앞 판이라 따르지 않는다. 관측 칸 꼴은 `context/TASK-22.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/e2-e3-54-23/test-plan.md | bbb47d0e45bc7446051ce56c30ad11b9bd556756 | 2절(1절 공통 규칙 가운데 새 판에서 더해지거나 바뀐 것), 3절(TC-017), 4절(TC-019), 5절(TC-028·029), 6절(N절 2 발췌) |

## 2. 테스트 계획 1절 공통 규칙 가운데 새 판에서 더해지거나 바뀐 것 (원문)

- 판매 자리가 없는 렌더: 사지 않은 판매 열린 결과여도 그 렌더가 판매 자리를 하나도 그리지 않으면 `saleSpot` 이 null 이고 진입이 0개다(ADR-0027 2.3, Q-e2-e3-54-23-08 답 「시험 기대를 링크 0개로 고침」). ADR 이 든 그 렌더는 국내 접속(`KR`)의 다른 브라우저가 연 성별 없는 결과다. 그래서 진입 수를 보는 TC 는 「`saleSpot` 이 null 이면 진입 0개, 아니면 1개」 를 기준으로 삼고 사지 않은 결과라는 것만으로 1개를 기대하지 않는다. `followLuckDeepEntryForTest` 는 문맥 인자가 없으므로 `resultPageElement` 와 같은 `request-cookie` 모듈 대체(아래 「결과 만들기와 문맥」)로 문맥을 정한 뒤 부른다. 그 함수가 그 모듈 대체대로 렌더하는지는 TC-e2-e3-54-23-017 이 같은 문맥의 `resultPageElement` 렌더와 진입 수·`href` 를 견줘 먼저 단언한다(N절 2).
- 진입 글의 금액: ko 진입 글의 `{price}` 자리는 그 접속에 실제로 파는 값이다(ADR-0027 2.4, Q-e2-e3-54-23-09 답 「링크를 판매가 2,900원에 맞춤」). 기대값은 언어 판 하나의 고정 금액이 아니라 같은 접속 문맥(로캘·나라·판매 스위치)의 결제 화면 가격 칸이 보이는 금액 글 `obs.salePriceLabel` 이고, 진입 글 안의 금액 글은 `obs.entryPriceLabel` 로 읽는다(ADR-0027 6절 `followLuckDeepEntryForTest`). 금액을 보는 TC 는 국내 접속 ko(`KR`)와 국내 밖 접속 ko(`FOREIGN_SALE_COUNTRY`)를 따로 렌더하고(ADR-0028 7절 「접속 나라, 판매 자리와 구매 상태」), 파일 머리에서 성별 있는 결과(P1)의 두 접속 `salePriceLabel` 이 둘 다 null 이 아니고 서로 다른지 먼저 단언한다. 두 값이 같으면 언어 판 가격을 읽는 진입도 그대로 통과하므로 판매가가 국내와 다른 나라로 `FOREIGN_SALE_COUNTRY` 상수를 바꾼다(N절 2). 금액 숫자(질문이 든 1,000원·2,900원)는 화면 기대값으로 박지 않는다. en 틀은 `{price}` 가 없어 `entryPriceLabel` 이 null 이다.
- 문구: 판정의 정본은 화면 명세 3절 표다. TASK-0b 가 UX-e2-e3-54-23-01·02 3절의 시기 특징 문장 여섯과 진입 문구 둘, 반응 항목 문구를 테스트 안 상수로 옮기고, ADR 상수(`TIMING_SENTENCES`·`getTimingMessages`)가 그 값과 글자 그대로 같은지 먼저 단언한다. 진입 문구는 틀로 옮긴다: ko `10년 단위 인생 흐름 상세 보기 ({price})`, en `See your life flow in 10-year steps`(`getTimingMessages(locale).entryLabel`). 화면 명세 3절의 ko 줄 `10년 단위 인생 흐름 상세 보기 (1,000원)` 은 ko 판 가격 예시다. 그래서 틀에 `1,000원` 을 채운 글(`luckDeepEntryLabel('ko', '1,000원')`)이 그 줄과 글자 그대로 같은지만 보고, 화면에 보이는 금액은 위 「진입 글의 금액」 대로 그 접속의 `salePriceLabel` 과 견준다(Q-e2-e3-54-23-09 답). 「진입 틀 머리 글」 은 틀에서 `{price}` 와 그것을 감싼 괄호를 빼고 양끝 공백을 다듬은 글이다: ko `10년 단위 인생 흐름 상세 보기`, en 은 틀 전체. 진입이 없어야 하는 렌더의 HTML 에 이 글이 0번 나오는지 본다(금액이 무엇이든 숨겨 남긴 진입을 잡는다).

S4a 메모: 원문은 금액 머리 단언을 「파일 머리」 에 두라고 하지만 TASK-23 2절은 그 TC(017) 테스트 몸체 첫머리에 두게 했다. 같은 파일의 TC-019 가 그 단언 때문에 함께 red 가 되지 않게 하려는 것이고(`plan-qa-07`), 단언의 뜻과 실패 조건은 같다. TASK-15·20 이 「화면 유형 이름」·`FOREIGN_SALE_COUNTRY` 머리 단언에 쓴 것과 같은 자리다.

## 3. TC-e2-e3-54-23-017 (원문)

### TC-e2-e3-54-23-017 사지 않은 결과는 판매 자리를 그린 렌더마다 시기 특징 바로 다음이 진입이고 문구와 금액이 맞다
verifies: AC-e2-e3-54-23-016; oracle: integration

- 전제: 픽스처 P1(성별 있음)·P2(성별 없음)로 결과 rA·rB 를 만든다. luck-deep 구매 기록 없음, 판매 열림. 로캘 `ko` 와 `en`(영어 문맥). 판매 갈래 둘(1절 「판매 자리와 판매 갈래」): 국내 판매 `KR` 과 국내 밖 판매 `FOREIGN_SALE_COUNTRY`. 문맥 둘: 결과를 만든 브라우저와 다른 브라우저. 1절 「판매 자리와 판매 갈래」·「진입 글의 금액」 의 머리 단언. 틀 채우기 머리 단언: `luckDeepEntryLabel('ko', '1,000원')` 이 `10년 단위 인생 흐름 상세 보기 (1,000원)`(화면 명세 3절 예시 줄), `luckDeepEntryLabel('ko', '2,900원')` 이 `10년 단위 인생 흐름 상세 보기 (2,900원)`, `luckDeepEntryLabel('en', '2,900원')` 과 `luckDeepEntryLabel('en', null)` 이 `See your life flow in 10-year steps` 다(틀에 금액 글을 채우는 꼴만 본다. 두 금액은 채울 글의 예이고 판매가 기대값이 아니다).
- 동작: (결과, 로캘, 나라, 문맥) 열여섯 조합마다 그 문맥의 `request-cookie` 모듈 대체를 놓고 `resultPageElement({ locale, country, salesOpen: true, store, id })` 를 렌더한 뒤, 같은 모듈 대체를 둔 채 `obs = followLuckDeepEntryForTest({ locale, resultId, country, salesOpen: true })` 를 부른다.
- 관측 결과:
  - 같은 렌더를 봤는지(먼저 단언): 조합마다 `obs.entryCount` 가 그 렌더의 `01.luck_deep_entry` 수와 같고 `obs.entryHref` 가 그 렌더 진입의 `href`(진입이 없으면 null)와 같다(`followLuckDeepEntryForTest` 가 같은 문맥으로 렌더했다).
  - 진입 수(ADR-0027 2.3): 조합마다 `01.luck_deep_entry` 수가 `obs.saleSpot` 이 null 이면 0, 아니면 정확히 1 이다. 사지 않은 판매 열린 결과라는 것만으로 1개를 기대하지 않는다.
  - 판매 자리가 없는 렌더(Q-e2-e3-54-23-08 답 「시험 기대를 링크 0개로 고침」): (rB, `ko`, `KR`, 다른 브라우저) 조합은 `obs.saleSpot`·`obs.saleSpotHref`·`obs.buyButtonHref` 가 null 이고(결제 구획·성별 고르기·구매 버튼을 모두 그리지 않았다. 이 값이 null 이 아니면 픽스처가 그 렌더를 만들지 못한 것이라 실패, N절 2) `obs.entryCount` 0, `obs.entryHref`·`obs.entryPriceLabel`·`obs.anchor`·`obs.checkout` 이 null 이다. 그 렌더에 `01.luck_deep_entry` 가 0개이고 HTML 에 ko 진입 틀 머리 글(1절 「문구」)이 0번 나온다(`hidden`·CSS 숨김·Key 없는 링크로 남기지 않는다). `01.timing_block` 안에 `01.timing_text` 가 정확히 1개 있고 `a` 요소가 0개이며 시기 특징 문장 요소 S 의 바로 다음 요소가 `01.timing_block` 밖에 있다(시기 특징 문단은 그대로 보이고 진입 자리에 빈 링크를 두지 않는다).
  - 판매 자리가 있는 렌더(먼저 단언, 거짓 통과 막기): rA 의 `ko` 네 조합(두 갈래 × 두 문맥)은 모두 `obs.saleSpot` 이 null 이 아니다. `en` 여덟 조합 가운데 진입이 있는 것이 하나 이상 있고(en 문구를 실제로 본다), rB 여덟 조합 가운데 진입이 있는 것이 하나 이상 있다(성별 없는 결과도 판매 자리를 그린 렌더에서는 진입이 선다). 셋 가운데 하나라도 아니면 아래 단언이 아무것도 보지 않고 통과하므로 실패다(N절 2).
  - 자리: 진입이 있는 조합마다 `01.luck_deep_entry` 가 시기 특징 문장 요소 S(1절 「바로 다음 요소」)의 바로 다음 요소다. 결과를 만든 브라우저에서는 그 진입이 `reaction_list` 의 마지막 자식이고, 다른 브라우저에서는 `01.timing_block` 안에 `01.timing_text` 다음으로 있다. 다른 브라우저 조합은 진입이 있든 없든 `01.timing_block` 이 유형 이름 요소를 담은 덩어리의 다음 형제다.
  - 문구와 금액(Q-e2-e3-54-23-09 답 「링크를 판매가 2,900원에 맞춤」): 진입이 있는 조합마다 진입 텍스트(공백을 접은 값)가 `luckDeepEntryLabel(locale, obs.salePriceLabel)` 과 같다. en 은 `See your life flow in 10-year steps` 이고 `obs.entryPriceLabel` 이 null 이다. ko 는 `obs.entryPriceLabel` 이 null 이 아니고 `obs.salePriceLabel`(같은 접속 문맥의 결제 화면 가격 칸이 보이는 금액 글)과 글자 그대로 같으며, 진입 텍스트가 `10년 단위 인생 흐름 상세 보기 (` + 그 금액 글 + `)` 다. 진입 텍스트에 여는 괄호와 닫는 괄호가 하나씩만 있다(금액 글에 괄호나 가격 줄 꼬리를 넣지 않는다). 같은 결과·문맥에서 ko `KR` 조합과 ko `FOREIGN_SALE_COUNTRY` 조합이 둘 다 진입이 있으면 두 `obs.entryPriceLabel` 이 서로 다르다(국내 밖에서 한국어로 보는 결과의 진입이 국내 가격을 적지 않는다). rA 는 `ko` 네 조합에 모두 진입이 있어 이 견줌이 두 문맥에서 선다. 언어 판 하나의 고정 금액을 기대하지 않는다. 진입 텍스트가 `→`·`·` 를 담지 않는다.
  - 목적지(Q-e2-e3-54-23-04 답 「기존 구매 버튼과 같은 자리」, Q-e2-e3-54-23-06 답 「실제 판매 자리 기준」): 진입이 있는 조합마다 진입 요소가 `a` 이고 그 `href` 가 `obs.saleSpotHref`(그 렌더가 그린 판매 자리의 앵커 주소) 와 글자 그대로 같다. 진입 안과 진입의 조상에 `form`·`input[type=hidden]`·`button[type=submit]` 이 없다. 같은 (로캘, 나라, 문맥)에서 rA 와 rB 가 둘 다 진입이 있으면 두 진입 `href` 가 다르다(결과마다 그 결과의 자리로 간다).
  - 국내 판매 갈래(`KR`): 조합마다 `obs.buyButtonHref` 가 null 이고 그 렌더의 `BUY_BUTTON` 이 0개다(국내 결과에 구매 버튼을 더 그리지 않는다. 구매 버튼이 없는 것은 실패가 아니다, ADR-0027 4절 대안 H). `obs.saleSpot` 이 null 이 아니면 `checkout_section`·`gender_select` 가운데 하나다.
  - 국내 밖 판매 갈래(`FOREIGN_SALE_COUNTRY`): `obs.saleSpot` 이 null 이 아닌 조합마다 `obs.saleSpot` 이 `offer_buy_button` 이고 진입 `href` 가 같은 렌더 `BUY_BUTTON` 의 `href`·`obs.buyButtonHref` 와 글자 그대로 같다.
  - 따라가기: 진입이 있는 조합마다 `obs.entryCount` 1, `obs.entryHref === obs.saleSpotHref`, `obs.entryHasForm` false, `obs.anchor` 가 `checkout_section`·`gender_select`·`birth_input` 가운데 하나다. `obs.targetFound` 가 null 이 아니면 true 다(같은 페이지 앵커면 그 id 가 같은 렌더 안에 있다. 다른 페이지 주소면 null). `obs.anchor` 가 `checkout_section` 이면 `obs.checkout` 이 null 이 아니고 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` 가 그 결과 아이디, `error` null 이다. 아니면 `obs.checkout` 이 null 이다. 국내 판매 갈래의 조합 가운데 `obs.anchor` 가 `checkout_section` 인 것이 하나 이상 있다(먼저 단언. 없으면 결제 구획까지 가는 길을 보지 않은 채 통과하므로 실패. N절 2).
  - 진입이 없어야 하는 나머지 결과(판매가 꺼진 언어 판·EU·영국 접속·결제 확인 대기·산 결과)는 TC-e2-e3-54-23-019 가 본다.

## 4. TC-e2-e3-54-23-019 (원문)

### TC-e2-e3-54-23-019 결제가 확인된 결과와 결제할 수 없는 결과에는 시기 특징 뒤 진입이 없다
verifies: AC-e2-e3-54-23-017; oracle: integration

- 전제: 픽스처 P1 결과 하나 rid. 1절 「구매 상태」·「영어 문맥」·「판매 자리와 판매 갈래」 로 아래 렌더 입력을 만든다. 구매 상태 다섯(없음·(가) luck-deep 결제 확인·열기 전·(나) luck-deep 결제 확인·연 뒤·(다) luck-deep 결제 확인 대기·(아) match-deep 만 결제 확인·(자) luck-deep 환불됨)은 판매 갈래 둘(`KR`·`FOREIGN_SALE_COUNTRY`, 로캘 `ko`, 판매 열림)마다 하나씩 렌더한다.
  - 진입이 없어야 하는 것: (가)·(나)·(다) 의 두 갈래, (라) 구매 없음·`ko`·접속 `DE`, (마) 구매 없음·`ko`·접속 `GB`, (바) 구매 없음·`en`·판매 꺼짐(`salesOpen: false`).
  - 진입이 있어야 하는 것: (사) 구매 없음의 두 갈래, (아)·(자) 의 두 갈래.
- 동작: 입력마다 두 문맥으로 `resultPageElement({ locale, country, salesOpen, store, id: rid })` 를 렌더한다. 구매 없음의 두 갈래와 (라)·(마)·(바)는 렌더와 같은 문맥마다 `followLuckDeepEntryForTest({ locale, resultId: rid, country, salesOpen })` 도 부른다.
- 관측 결과:
  - 상태 확인(먼저 단언): `FOREIGN_SALE_COUNTRY` 렌더에서 (가)·(나)·(다) 는 `BUY_BUTTON` 이 0개이고 구매 없음·(아)·(자) 는 1개다(그 구매 기록이 그 상태로 읽혔다. 구매 상태 판정 `getReportView` 는 접속 나라를 읽지 않으므로 같은 기록의 `KR` 렌더도 같은 상태다). 구매 없음 `KR` 의 `followLuckDeepEntryForTest` 가 `saleSpot` 이 `checkout_section`·`gender_select` 가운데 하나이고 `buyButtonHref` 가 null 이다. (라)·(마)·(바)의 `followLuckDeepEntryForTest` 가 `saleSpot` null 이다(판매 자리를 그리지 않았다).
  - 진입이 없어야 하는 렌더마다 `01.luck_deep_entry` 가 0개이고, 렌더 HTML 에 그 로캘의 진입 틀 머리 글(1절 「문구」. 금액이 무엇이든 걸린다)이 0번 나온다(`hidden`·CSS 숨김·Key 없는 링크로 남기지 않는다, Q-e2-e3-54-23-05 답 「둘 다 숨기기」). 시기 특징 문장 요소 S 의 바로 다음 요소가 진입이 아니고, 결과를 만든 브라우저에서 `02.timing_item` 이 `reaction_list` 의 마지막 자식이다. 시기 특징 문장은 그대로 1개 있다. (라)·(마)·(바)의 `followLuckDeepEntryForTest` 가 `entryCount` 0 이다.
  - 진입이 있어야 하는 렌더마다 진입이 1개다((아)는 상품을 가린다, (자)는 환불된 결과가 사지 않은 결과로 읽힌다). `FOREIGN_SALE_COUNTRY` 렌더는 그 `href` 가 `BUY_BUTTON` 의 `href` 와 같다. `KR` 렌더는 `BUY_BUTTON` 이 0개이고(실패가 아니다, Q-e2-e3-54-23-06), 진입 `href` 가 `#` 로 시작하면 그 id 를 가진 요소가 같은 렌더 안에 있고 그 요소가 진입 자신이나 진입의 조상·자손이 아니다(진입이 같은 페이지의 판매 자리를 가리킨다). 구매 없음 `KR` 렌더의 진입 `href` 는 `followLuckDeepEntryForTest` 의 `saleSpotHref` 와 같다.
  - `FOREIGN_SALE_COUNTRY` 렌더마다 `01.luck_deep_entry` 수가 `BUY_BUTTON` 수와 같고, `followLuckDeepEntryForTest` 를 부른 입력마다 `entryCount` 가 `saleSpot` 이 null 이면 0, 아니면 1 이다(진입은 그 페이지가 luck-deep 판매 자리를 그린 결과에만 있다, ADR-0027 2.3). 사지 않았는데 판매 자리가 없어 진입이 0개인 렌더(국내 접속의 다른 브라우저가 연 성별 없는 결과, Q-e2-e3-54-23-08)는 TC-e2-e3-54-23-017 이 본다. 이 TC 의 픽스처 P1 은 성별이 있어 구매 없음 두 갈래의 두 문맥 모두 판매 자리가 있다.

## 5. TC-e2-e3-54-23-028·029 가운데 바뀐 줄 (원문)

전체 원문은 `context/TASK-7.md` 3절(새 판으로 고쳐 둠)이다. 바뀐 것은 두 TC 의 동작 줄에서 진입 따라가기를 부르는 문맥이다.

- TC-e2-e3-54-23-028 동작: 차례로 (1) `ResultViewTracker`(`reading.typeKey`) 렌더 (2) 시기 특징 문장을 감싼 `TrackOnFirstView` 에 `fire(true, 1)` (3) `ReactionList` 에서 `02.timing_yes` 저장 (4) `followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' })`(결과를 만든 브라우저 문맥. 성별 있는 P1 이라 판매 자리가 있다) (5) 결제 흐름 진입점을 렌더하고 결제 버튼을 누른다. 가로챈 이벤트 모두의 매개변수(기본 칸 포함)와 `window.dataLayer` 항목을 모은다.
- TC-e2-e3-54-23-029 동작: 같은 jsdom 에서 `resultPageElement('ko', rid)` 를 `react-dom/server` 로 렌더해 텍스트를 읽는다. `ResultViewTracker`, 시기 특징을 감싼 `TrackOnFirstView`(`fire(true, 1)`), `ReactionList` 를 렌더하고 `02.timing_yes` 를 누른다. 결과를 만든 브라우저 문맥에서 `obs = followLuckDeepEntryForTest({ locale: 'ko', resultId: rid, country: 'KR' })` 를 부른다(성별 있는 P1 이라 판매 자리가 있다).

## 6. 테스트 계획 N절 2 가운데 이 task 에 닿는 줄 (원문)

- `salePriceLabel` 이 읽는 결제 화면 가격 칸(ADR-0027 6절이 적은 ADR-0012 `ux.global_launch.04.price` 자리)이 국내·국내 밖 판매 문맥 모두에서 금액 글을 내는지와, `FOREIGN_SALE_COUNTRY` 의 ko 판매가가 국내 ko 판매가와 다른지(1절 「진입 글의 금액」 머리 단언). 같으면 판매가가 다른 나라로 상수만 바꾼다. 그런 나라가 없으면 그 머리 단언과 TC-e2-e3-54-23-017 의 「두 `entryPriceLabel` 이 서로 다르다」 는 설 수 없어 TASK-0a 가 ADR-0027 N절에 적고 사람 대기로 올린다(Q-e2-e3-54-23-09 가 든 어긋남을 시험이 가를 수 없게 된다).
- `followLuckDeepEntryForTest` 가 `request-cookie` 모듈 대체가 정한 문맥(결과를 만든 브라우저·다른 브라우저)대로 렌더하는지. 그 함수 입력에 문맥 칸이 없어 이 계획은 `resultPageElement` 와 같은 모듈 대체를 따른다고 본다(ADR-0028 7절 「기존 시험 진입점이 다른 브라우저 문맥을 만드는 방식 그대로」). TC-e2-e3-54-23-017 의 첫 단언이 어긋남을 잡는다.
- 판매 자리 갈래의 픽스처(TC-e2-e3-54-23-017): 성별 없는 P2 결과를 `ko`·`KR`·다른 브라우저로 열면 판매 자리가 없고(Q-e2-e3-54-23-08 질문 본문, ADR-0027 2.3), 성별 있는 P1 결과는 `ko` 두 갈래·두 문맥 모두 판매 자리가 있으며, P2 결과도 어느 조합에서는 판매 자리가 있다고 본다. TASK-0a 가 확인한 `showOffer`·`paywallRendered` 갈래가 이와 다르면 같은 뜻의 렌더가 나오는 픽스처(성별·출생 시각·문맥)로 바꾼다. 관측 뜻(판매 자리가 없으면 진입 0개, 있으면 그 자리로 가는 진입 1개)은 그대로다.

S4a 가 본 Source(epic root `1b43c5d6`): `integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts:313` 이 진입 글 기대값을 `luckDeepEntryLabel(item.locale, products(item.locale)["luck-deep"].priceLabel)`(언어 판 가격)로 만든다. `support/copy.ts:31` 에 ko 진입 문구 상수 `10년 단위 인생 흐름 상세 보기 (1,000원)` 이 있다. `support/render-in-context.ts:68` 의 `followInContext(kind, input)` 가 문맥을 고른 뒤 `followLuckDeepEntryForTest` 를 부른다. `support/sale-spot.ts` 에 `FOREIGN_SALE_COUNTRY = "US"`·`assertForeignSaleHead`·`buyButtonsOf` 가 있다. `test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx:307`(TC-028)·`392`(TC-029)는 `followLuckDeepEntryForTest` 를 문맥을 놓지 않고 바로 부른다. 해외 원화 판매가는 `apps/web/server/global-launch/sale-offer.ts:190` `withOfferProduct` 주석이 「국내 가격표와 다른 원화 가격(해외 2,900원)」 이라고 적는다.
