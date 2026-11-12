# context TASK-6 — luck-deep 진입, 그 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-6 이 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 3절, 공통 규칙은 `context/TASK-0d.md` 2절, 화면 명세·UXDR·DESIGN.md 인용은 `brief.md` 5.1·5.3·5.4절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | be85e9dd68ffbe19f589a28653721db88b7913a7 | 2절(2.3 첫 줄·2.4) |
| epics/e2-e3-54-23/test-plan.md | fd4f7fa030a0b01b8fa106c9b3802a929986fbe2 | 3절(TC 원문) |
| epics/e2-e3-54-23/ux/screens/UX-e2-e3-54-23-01.md | d75df85053a27faa4feaec38cfcbbda2cd836e01 | 4절(진입 글자 크기) |

2026-11-06 두 번째 재계획(Q-e2-e3-54-23-02 답 「조건 낮추기」)에서 테스트 계획·화면 명세 해시를 새 판으로 고쳤다. 화면 명세의 변경은 N절과 캔버스 판 번호뿐이고 진입 글자 14px 줄은 그대로다. 테스트 계획의 변경은 이 파일의 TC 발췌에 닿지 않는다.

2026-11-06 S4a 재계획에서 새 판으로 고쳤다. 2·3절 발췌는 새 판과 글자가 같다. 새 판 ADR-0027 2.7(`luckDeepEntryShown` 두 자리를 필수 칸으로)은 `context/TASK-5.md` 5절에 있다. 화면 명세의 진입 글자 크기가 바뀐 것을 4절에 적었다.

## 2. ADR-0027 2.3 첫 줄과 2.4 (원문)

2.3 첫 줄:

- `ResultBodyModel` 에 `timing: { band, text, itemKey, axis: 'E2' }` 와 `luckDeepEntryShown: boolean` 을 더한다. `luckDeepEntryShown = !purchased && isPaidSaleOpen(locale)` 이다. global-launch 가 판매 판정을 바꾸면(ADR-0016 2절 끝) 그 판정이 `isPaidSaleOpen` 자리를 대신한다.

### 2.4 luck-deep 진입(REQ-e2-e3-54-23-013, AC-e2-e3-54-23-016·017)

- `LuckDeepEntry` 는 유료 안내 자리의 기존 결제 진입(`ux.result_expectation_gap.01.paid_checkout_entry`)과 같은 목적지(운영 결제 화면 route, 상품 `luck-deep`, 대상 그 결과)로 가는 요소다. 목적지를 만드는 코드는 두 진입이 함께 쓰는 `luckDeepCheckoutTarget(locale, resultId)` 하나로 뽑는다. 기존 진입이 링크면 `a href`, 폼이면 같은 폼 동작과 같은 숨은 칸이다(TASK-0a 가 N절에 적는다). 결제 화면 꼴은 바꾸지 않는다.
- 모양은 UXDR-0021 대로 주 행동 색 굵은 밑줄 글자, 누르는 자리 높이 44px, 끝 화살표 없음이다. 문구는 `timingMessages.entryLabel` 틀이고 ko 는 `10년 단위 인생 흐름 상세 보기 ({price})`, en 은 `See your life flow in 10-year steps`(UX-e2-e3-54-23-01 3절). `{price}` 는 결제 화면이 쓰는 기존 luck-deep 가격 표기 함수의 값이다. 가격 상수를 새로 두지 않는다.
- `luckDeepEntryShown` 이 거짓이면 요소를 렌더 트리에 넣지 않는다. 빈 자리를 두지 않는다(UX-e2-e3-54-23-01 purchased).
- `checkout_view` 는 결제 화면이 그려질 때 ADR-0024 가 이미 보낸다. 그래서 어느 진입으로 열어도 같은 이벤트가 한 번이다(AC-e2-e3-54-23-022). 이 에픽은 진입을 누를 때 따로 이벤트를 보내지 않는다.

## 3. TC 원문 (테스트 계획 2절)

### TC-e2-e3-54-23-017 사지 않은 결과에는 시기 특징 바로 다음이 진입이고 문구가 명세와 같다
verifies: AC-e2-e3-54-23-016; oracle: integration

- 전제: 픽스처 P1. luck-deep 구매 기록 없음. 로캘 `ko`(판매 열림)와 `en`(영어 문맥, 판매 열림으로 모듈 대체). 덧붙여 판매 닫힘으로 모듈 대체한 `en`.
- 동작: 결과를 만들고 두 문맥으로 `resultPageElement` 를 렌더한다. `luckDeepCheckoutTarget(locale, resultId)` 를 부른다.
- 관측 결과: 판매 열림 렌더마다 `01.luck_deep_entry` 가 정확히 1개이고 시기 특징 문장 요소 S(1절 「바로 다음 요소」)의 바로 다음 요소다. 결과를 만든 브라우저에서는 그 진입이 `reaction_list` 의 마지막 자식이고, 다른 브라우저에서는 `01.timing_block` 안에 `01.timing_text` 다음으로 있으며 `01.timing_block` 이 유형 이름 요소를 담은 덩어리의 다음 형제다. 진입 텍스트(공백을 접은 값)가 `luckDeepEntryLabel(locale, 기존 가격 표기)` 와 같고 ko 는 `10년 단위 인생 흐름 상세 보기 (1,000원)`, en 은 `See your life flow in 10-year steps` 다. 진입 텍스트가 `→`·`·` 를 담지 않는다. 진입의 목적지(`a` 면 `href`, 폼이면 `action` 과 숨은 칸)가 `luckDeepCheckoutTarget(locale, resultId)` 와 같고, 같은 렌더의 `ux.result_expectation_gap.01.paid_checkout_entry` 목적지와도 같다. 판매 닫힘 `en` 렌더에는 `01.luck_deep_entry` 가 0개다(UXDR-0021, N절 6).

### TC-e2-e3-54-23-019 luck-deep 결제가 확인된 결과에는 시기 특징 뒤 진입이 없다
verifies: AC-e2-e3-54-23-017; oracle: integration

- 전제: 픽스처 P1 결과 셋: (가) luck-deep 결제 확인·열기 전, (나) luck-deep 결제 확인·연 뒤, (다) match-deep 만 결제 확인. 구매 행은 `sqliteD1()` 에 기존 결제 확인 기록 경로로 넣는다(ADR-0016 `getReportView` 가 (가)·(나)를 `pre_open`·`opened` 로 읽는지 먼저 단언한다, N절 2). 로캘 `ko`.
- 동작: 셋마다 두 문맥으로 `resultPageElement` 를 렌더한다. `luckDeepEntryShownFor` 를 (`ko`, true)·(`ko`, false)·(판매 닫힘 로캘, false)로 부른다.
- 관측 결과: (가)·(나) 렌더마다 `01.luck_deep_entry` 가 0개이고 시기 특징 문장 요소 S 의 바로 다음 요소가 진입이 아니다. 결과를 만든 브라우저에서 `02.timing_item` 이 `reaction_list` 의 마지막 자식이다. 시기 특징 문장은 그대로 1개 있다. (다) 렌더에는 진입이 1개 있다(상품을 가린다). `luckDeepEntryShownFor` 가 차례로 false·true·false 다.

## 4. 화면 명세 UX-e2-e3-54-23-01 default 의 진입 줄 (원문)

- 시기 특징 항목 바로 다음 형제가 luck-deep 진입 링크다. 항목과 12px 떨어지고 반응 버튼과 8px 넘게 떨어진다. 글자 링크 꼴(DESIGN.md `entry-link`: 장밋빛 `gold` 글자 14px 700, 밑줄 4px 띄움, 채움·테두리 없음, 누르는 자리 높이 44px)이고 끝에 화살표를 두지 않는다. 진입은 ink 바탕 위에 놓여 gold / ink 4.91:1 로 본문 합격이다. 라일락·살구 면 위에는 두지 않는다(gold 4.24·4.37 미달). 유료 안내 자리가 이미 주 행동이라 진입은 보조 단계로 둔다(DESIGN.md 화면 규칙 2).
- 진입 글자는 반응 선택지 글자(14px 600)와 같은 14px 이고 시기 특징 문장(16px)보다 작다. must 흐름인 시기 문장 읽기와 맞다·아니다 고르기가 먼저 읽히고 should 인 진입은 그 뒤에만 눈에 들어오게 한다(analysis.md 1절 우선순위 반영).

화면 명세 N절: 2026-11-05 S3 재실행에서 진입 글자를 16px 에서 14px 로 낮췄다. 배치·문구·Key·상태는 그대로다. DESIGN.md `entry-link` 도 14px(small) 700 이다(`brief.md` 5.4절).
