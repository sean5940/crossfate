# context TASK-20 — 진입·판매 자리 TC 고쳐 쓰기와 TC-010·030, 그 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-20 이 따르는 테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 다른 공통 규칙(픽스처 P1~P6, 「바로 다음 요소」, 시기 특징 문장 요소, GA4 대역, 관찰자 대역, 반응 요청, 결제 흐름, 문구)은 `context/TASK-0d.md` 2절과 `context/TASK-15.md` 2절이다. TC-018·028·029·030 의 새 원문은 `context/TASK-7.md` 3절이다. 새 심볼 꼴은 `context/TASK-19.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| epics/e2-e3-54-23/test-plan.md | d6d46f6aa020ca1752ec3d3b5d10866fe6b0700b | 2절(1절 공통 규칙 발췌), 3절(골든·실행 환경), 4절(TC 원문), 5절(N절 2 발췌) |

새 판에서 바뀐 TC: 017·018·019·028·029(판매 자리 기준 관측, Q-e2-e3-54-23-04·05·06 답), 010(device_manual → integration, `baseline: green`), 030(device_manual → widget, `baseline: green`, Q-e2-e3-54-23-07 답). 이 파일 밖 TC 는 바뀌지 않았다.

## 2. 테스트 계획 1절 공통 규칙 발췌 (원문)

- Key 표기(뒷부분): 유료 안내 자리 기존 구매 버튼은 ADR-0012 `OfferArea` 의 `buy_button`(`a`, `href=checkoutHref`)이고 이 문서는 `BUY_BUTTON` 으로 적는다: 그 렌더에서 `[data-ux-key$=".buy_button"]` 가운데 Key 화면 번호가 `offerScreenOf('luck-deep')` 인 요소다(ADR-0012 `payButtonCount` 와 같은 고르기, N절 2). `BUY_BUTTON` 은 국내 밖 판매 결과에만 그려진다. 국내 판매 결과는 결제 구획이나 성별 고르기가 판매 자리라 `BUY_BUTTON` 이 없고 그것은 실패가 아니다(Q-e2-e3-54-23-06 답 「실제 판매 자리 기준」, ADR-0027 2.3).
- 판매 자리와 판매 갈래: 「판매 자리」 는 그 렌더가 실제로 그린 luck-deep 판매 자리(ADR-0027 `LuckDeepSaleSpot`: `checkout_section`·`gender_select`·`offer_buy_button`)이고 「판매 자리 앵커 주소」 는 그 렌더의 `luckDeepCheckoutHref` 값이다. 둘은 `followLuckDeepEntryForTest` 의 `saleSpot`·`saleSpotHref` 로 읽는다(ADR-0027 6절). 진입 목적지를 보는 TC 는 갈래마다 나라를 명시해 넘긴다(ADR-0028 7절 「접속 나라와 구매 상태」): 국내 판매 갈래는 `country: 'KR'`(판매 자리가 결제 구획이나 성별 고르기), 국내 밖 판매 갈래는 `country: FOREIGN_SALE_COUNTRY`(= `'US'`, 판매 자리가 유료 안내 자리 구매 버튼)다. `FOREIGN_SALE_COUNTRY` 를 쓰는 TC 는 파일 머리에서 그 나라·`ko`·판매 열림·구매 없음 렌더의 `saleSpot` 이 `offer_buy_button` 이고 `BUY_BUTTON` 이 1개인지 먼저 단언한다(아니면 나라 고르기가 틀렸다는 뜻이라 실패, N절 2).
  - S4a 메모: 「파일 머리에서」 는 그 머리 단언을 그 TC 들보다 먼저 둔다는 뜻으로 읽는다. 같은 파일의 다른 TC 가 함께 red 가 되지 않게 017·018·019 테스트 몸체 첫머리에서 부른다(TASK-20 2절, `plan-qa-07`).
- 결과 만들기와 문맥: 결과 화면 TC 는 시험 저장소 `sqliteD1()` 에 ADR-0023 `submitBirthForm({ locale, birth })` 로 결과를 만들고 돌아온 `resultId` 로 결과 페이지를 렌더한다. 이 문서의 `resultPageElement(locale, resultId)` 는 ADR-0012 시험 진입점 `resultPageElement({ locale, country, salesOpen, store, id: resultId })` 의 줄임이고 따로 적지 않으면 `country: 'KR'`, `salesOpen: true`, `store` 는 luck-deep 구매 기록이 없는 `createMemoryPurchaseStore([])` 다(ADR-0012 6절, 진입 노출이 `getReportView` 와 접속 나라를 읽는다. ADR-0027 2.3). 「결과를 만든 브라우저」 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([그 결과 id])` 를 내게 한 문맥이고, 「다른 브라우저」 는 null 을 내게 한 문맥이다(epic-20261102 테스트 계획 1절과 같다). 결과 페이지가 읽는 지금 시각(ADR-0005 `getNow()`)은 `R0` 를 내게 모듈 대체한다.
- 영어 문맥: `en` 렌더가 필요한 TC 는 `enabledLocales()`(ADR-0021)가 `['ko', 'en']` 을 내게 모듈 대체하고 파일 머리에서 `en` 이 켜졌는지 먼저 단언한다. 끝에서 되돌린다(ADR-0028 7절 전제). 판매 여부는 모듈 대체하지 않고 시험 진입점 입력으로 정한다: 판매가 열린 판은 `salesOpen: true`, 「판매가 꺼진 언어 판」 은 `salesOpen: false` 의 `en`(ADR-0012 `locale_closed`, 유료 안내 자리가 없다)이다. 「판매를 막은 EU·영국 접속」 은 `salesOpen: true` 에 `country: 'DE'`·`'GB'` 다(ADR-0012 `eu_uk`). job 환경에 나라 값을 넣지 않는다(ADR-0028 7절 「접속 나라와 구매 상태」).
- 구매 상태: luck-deep 구매 기록은 `createMemoryPurchaseStore(seed)`(ADR-0001)의 `PurchaseRecord` 로 만들어 렌더 입력 `store` 로 넘긴다. 「결제 확인·열기 전」 은 `paymentConfirmedAt` 이 있고 `openedAt`·`refundedAt` 이 null(`pre_open`), 「결제 확인·연 뒤」 는 `openedAt` 도 있는 것(`opened`), 「환불됨」 은 `paymentConfirmedAt`·`refundedAt` 이 있는 것(`unchanged`), 「결제 확인 대기」 는 ADR-0013 `eximbayPendingRecord` 를 넣고 실패하는 조회 대역으로 `settleEximbayPayment` 를 먼저 돌린 것(`unconfirmed`, ADR-0013 6절의 시험 꼴)이다. 결제 대행을 부르지 않는다.
  - S4a 메모: Source 의 시험 진입점(`apps/web/components/global-launch/__tests__/sale-screens.tsx`)은 `store` 를 읽지 않는다. 구매 기록은 지금 지원 모듈처럼 저장소 대체(`support/purchase-doubles.ts` 의 `seedPurchases`, open-to-unlock `store-holder` 의 `useStore`)로 넣는다. `eximbayPendingRecord` 는 `apps/web/server/purchases/__tests__/eximbay-fixtures.ts`, `settleEximbayPayment` 는 `apps/web/server/payment/settle-eximbay.ts`, `offerScreenOf` 는 `apps/web/components/global-launch/ux-key.ts`, `renderWithConsent` 는 `test/acceptance/epic-20261102/support/consent-render.ts` 에 있다.

## 3. 골든과 실행 환경 (원문 발췌)

골든 파일(1절): TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `test/acceptance/e2-e3-54-23/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다.

- `fixed-reference-tests.json`: 그 커밋의 엔진 고정 기준 시각 상수 이름(`constant`, ADR-0026 N절 TASK-0a 확인)과, 그 커밋의 `test/`·`integration_test/`·`packages/`·`apps/` 아래 시험 파일(`*.test.*`·`*.spec.*`·`__tests__/` 아래) 가운데 `2026-09-06` 이나 그 상수 이름을 담은 파일의 저장소 상대 경로 목록(`files`). 이 에픽 인수 루트(`test/acceptance/e2-e3-54-23/`·`integration_test/acceptance/e2-e3-54-23/`)는 뺀다. TC-e2-e3-54-23-010 이 읽는다.

S4a 메모: 이 골든은 앞 판에 없어 TASK-0b 가 뽑지 않았다. TASK-20 이 같은 `source_commit` 에서 뽑는다. 상수 이름은 `context/TASK-0a.md` 의 TASK-0a 대응표와 TASK-4 구현 문서(`.planning/epics/e2-e3-54-23/impl/TASK-4.md`)에 있다.

4절 실행 환경:

- 기존 시험 다시 돌리기: TC-e2-e3-54-23-010 은 lockfile 에 있는 vitest 실행 파일을 `node` 자식 프로세스로 띄워 골든의 시험 파일만 돌린다. 새 의존을 더하지 않고 job 명령을 바꾸지 않는다. 자식 vitest 가 이 에픽 인수 루트를 다시 돌지 않게 파일 경로를 하나씩 넘긴다.
- 시험 시간: TC-e2-e3-54-23-001·004·010·033·034·035 는 표본·후보를 여러 번 계산한다. vitest 기본 제한(5초)을 넘으면 그 파일 안에서 시간 제한을 정한다(ADR-0028 7절 전제). job 명령에 인자를 더하지 않는다. 실행기 속도로 흔들리면 기준을 늘리지 않고 S5 가 flaky 로 판정한다.

## 4. TC 원문 (테스트 계획 2절)

### TC-e2-e3-54-23-010 2026-09-06 고정에 기대던 기존 시험이 기준 시각 인자를 넘겨 통과한다
verifies: AC-e2-e3-54-23-009; oracle: integration; baseline: green

- 전제: 골든 `fixed-reference-tests.json`(1절 「골든 파일」). 머리의 `source_commit` 이 epic root 가 갈라진 main 커밋이고 `constant` 가 빈 글이 아니며 `files` 가 비어 있지 않은지 먼저 단언한다. 시험 실행은 lockfile 에 있는 vitest 실행 파일을 `node` 자식 프로세스로 띄운다(4절, 새 의존 없음).
- 동작: 지금 작업 트리에서 `files` 의 경로마다 파일이 있는지 보고 소스를 읽는다. 있는 파일 모두를 한 자식 프로세스 `vitest run --reporter=json --outputFile=<임시 경로> <파일들>` 로 돌리고 JSON 리포트를 읽는다. 자식 프로세스 환경에 `TZ` 를 주지 않는다.
- 관측 결과: `files` 의 파일이 모두 있다(기존 시험을 지워 통과시키지 않았다). 어느 파일도 `constant` 이름을 import 하거나 쓰지 않는다. 그 가운데 `REFERENCE_TIME_2026_09_06` 을 쓰는 파일이 하나 이상 있다(기준 시각을 인자로 넘긴다). 자식 프로세스 리포트의 실패 시험 수가 0 이고, `files` 의 파일마다 통과한 시험이 하나 이상 있다. 실패하면 실패 메시지에 파일·시험 이름·실패 사유를 싣는다. 이 파일의 시간 제한은 파일 안에서 정한다(4절).

### TC-e2-e3-54-23-017 사지 않은 결과에는 시기 특징 바로 다음이 진입이고 문구가 명세와 같다
verifies: AC-e2-e3-54-23-016; oracle: integration

- 전제: 픽스처 P1(성별 있음)·P2(성별 없음)로 결과 rA·rB 를 만든다. luck-deep 구매 기록 없음, 판매 열림. 로캘 `ko` 와 `en`(영어 문맥). 판매 갈래 둘(1절 「판매 자리와 판매 갈래」): 국내 판매 `KR` 과 국내 밖 판매 `FOREIGN_SALE_COUNTRY`. 그 머리 단언.
- 동작: (결과, 로캘, 나라)마다 두 문맥으로 `resultPageElement({ locale, country, salesOpen: true, store, id })` 를 렌더하고 `obs = followLuckDeepEntryForTest({ locale, resultId, country, salesOpen: true })` 를 부른다.
- 관측 결과: 렌더마다 `01.luck_deep_entry` 가 정확히 1개이고 시기 특징 문장 요소 S(1절 「바로 다음 요소」)의 바로 다음 요소다. 결과를 만든 브라우저에서는 그 진입이 `reaction_list` 의 마지막 자식이고, 다른 브라우저에서는 `01.timing_block` 안에 `01.timing_text` 다음으로 있으며 `01.timing_block` 이 유형 이름 요소를 담은 덩어리의 다음 형제다. 진입 텍스트(공백을 접은 값)가 `luckDeepEntryLabel(locale, 기존 가격 표기)` 와 같고 ko 는 `10년 단위 인생 흐름 상세 보기 (1,000원)`, en 은 `See your life flow in 10-year steps` 다. 진입 텍스트가 `→`·`·` 를 담지 않는다.
  - 목적지(Q-e2-e3-54-23-04 답 「기존 구매 버튼과 같은 자리」, Q-e2-e3-54-23-06 답 「실제 판매 자리 기준」): 진입 요소가 `a` 이고 그 `href` 가 `obs.saleSpotHref`(그 렌더가 그린 판매 자리의 앵커 주소) 와 글자 그대로 같다. 진입 안과 진입의 조상에 `form`·`input[type=hidden]`·`button[type=submit]` 이 없다. 같은 (결과, 로캘, 나라)에서 rA 와 rB 의 진입 `href` 가 다르다(결과마다 그 결과의 자리로 간다).
  - 국내 판매 갈래(`KR`): `obs.saleSpot` 이 `checkout_section`·`gender_select` 가운데 하나다. `obs.buyButtonHref` 가 null 이고 그 렌더의 `BUY_BUTTON` 이 0개다(국내 결과에 구매 버튼을 더 그리지 않는다. 구매 버튼이 없는 것은 실패가 아니다, ADR-0027 4절 대안 H).
  - 국내 밖 판매 갈래(`FOREIGN_SALE_COUNTRY`): `obs.saleSpot` 이 `offer_buy_button` 이고 진입 `href` 가 같은 렌더 `BUY_BUTTON` 의 `href`·`obs.buyButtonHref` 와 글자 그대로 같다.
  - 따라가기: `obs.entryCount` 1, `obs.entryHref === obs.saleSpotHref`, `obs.entryHasForm` false, `obs.anchor` 가 `checkout_section`·`gender_select`·`birth_input` 가운데 하나다. `obs.targetFound` 가 null 이 아니면 true 다(같은 페이지 앵커면 그 id 가 같은 렌더 안에 있다. 다른 페이지 주소면 null). `obs.anchor` 가 `checkout_section` 이면 `obs.checkout` 이 null 이 아니고 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` 가 그 결과 아이디, `error` null 이다. 아니면 `obs.checkout` 이 null 이다. 국내 판매 갈래의 (결과, 로캘) 가운데 `obs.anchor` 가 `checkout_section` 인 것이 하나 이상 있다(먼저 단언. 없으면 결제 구획까지 가는 길을 보지 않은 채 통과하므로 실패. N절 2).
  - 진입이 없어야 하는 결과(판매가 꺼진 언어 판·EU·영국 접속·결제 확인 대기·산 결과)는 TC-e2-e3-54-23-019 가 본다.

### TC-e2-e3-54-23-019 결제가 확인된 결과와 결제할 수 없는 결과에는 시기 특징 뒤 진입이 없다
verifies: AC-e2-e3-54-23-017; oracle: integration

- 전제: 픽스처 P1 결과 하나 rid. 1절 「구매 상태」·「영어 문맥」·「판매 자리와 판매 갈래」 로 아래 렌더 입력을 만든다. 구매 상태 다섯(없음·(가) luck-deep 결제 확인·열기 전·(나) luck-deep 결제 확인·연 뒤·(다) luck-deep 결제 확인 대기·(아) match-deep 만 결제 확인·(자) luck-deep 환불됨)은 판매 갈래 둘(`KR`·`FOREIGN_SALE_COUNTRY`, 로캘 `ko`, 판매 열림)마다 하나씩 렌더한다.
  - 진입이 없어야 하는 것: (가)·(나)·(다) 의 두 갈래, (라) 구매 없음·`ko`·접속 `DE`, (마) 구매 없음·`ko`·접속 `GB`, (바) 구매 없음·`en`·판매 꺼짐(`salesOpen: false`).
  - 진입이 있어야 하는 것: (사) 구매 없음의 두 갈래, (아)·(자) 의 두 갈래.
- 동작: 입력마다 두 문맥으로 `resultPageElement({ locale, country, salesOpen, store, id: rid })` 를 렌더한다. 구매 없음의 두 갈래와 (라)·(마)·(바)는 `followLuckDeepEntryForTest({ locale, resultId: rid, country, salesOpen })` 도 부른다.
- 관측 결과:
  - 상태 확인(먼저 단언): `FOREIGN_SALE_COUNTRY` 렌더에서 (가)·(나)·(다) 는 `BUY_BUTTON` 이 0개이고 구매 없음·(아)·(자) 는 1개다(그 구매 기록이 그 상태로 읽혔다. 구매 상태 판정 `getReportView` 는 접속 나라를 읽지 않으므로 같은 기록의 `KR` 렌더도 같은 상태다). 구매 없음 `KR` 의 `followLuckDeepEntryForTest` 가 `saleSpot` 이 `checkout_section`·`gender_select` 가운데 하나이고 `buyButtonHref` 가 null 이다. (라)·(마)·(바)의 `followLuckDeepEntryForTest` 가 `saleSpot` null 이다(판매 자리를 그리지 않았다).
  - 진입이 없어야 하는 렌더마다 `01.luck_deep_entry` 가 0개이고, 렌더 HTML 에 진입 문구(`luckDeepEntryLabel(locale, 기존 가격 표기)`)와 같은 글이 0번 나온다(`hidden`·CSS 숨김·Key 없는 링크로 남기지 않는다, Q-e2-e3-54-23-05 답 「둘 다 숨기기」). 시기 특징 문장 요소 S 의 바로 다음 요소가 진입이 아니고, 결과를 만든 브라우저에서 `02.timing_item` 이 `reaction_list` 의 마지막 자식이다. 시기 특징 문장은 그대로 1개 있다. (라)·(마)·(바)의 `followLuckDeepEntryForTest` 가 `entryCount` 0 이다.
  - 진입이 있어야 하는 렌더마다 진입이 1개다((아)는 상품을 가린다, (자)는 환불된 결과가 사지 않은 결과로 읽힌다). `FOREIGN_SALE_COUNTRY` 렌더는 그 `href` 가 `BUY_BUTTON` 의 `href` 와 같다. `KR` 렌더는 `BUY_BUTTON` 이 0개이고(실패가 아니다, Q-e2-e3-54-23-06), 진입 `href` 가 `#` 로 시작하면 그 id 를 가진 요소가 같은 렌더 안에 있고 그 요소가 진입 자신이나 진입의 조상·자손이 아니다(진입이 같은 페이지의 판매 자리를 가리킨다). 구매 없음 `KR` 렌더의 진입 `href` 는 `followLuckDeepEntryForTest` 의 `saleSpotHref` 와 같다.
  - `FOREIGN_SALE_COUNTRY` 렌더마다 `01.luck_deep_entry` 수가 `BUY_BUTTON` 수와 같고, `followLuckDeepEntryForTest` 를 부른 입력마다 `entryCount` 가 `saleSpot` 이 null 이면 0, 아니면 1 이다(진입은 그 페이지가 luck-deep 판매 자리를 그린 결과에만 있다, ADR-0027 2.3).

TC-018·028·029·030 의 새 원문은 `context/TASK-7.md` 3절이다(같은 판 해시).

## 5. 테스트 계획 N절 2 발췌 (원문)

- `PurchaseRecord` 칸 조합(1절 「구매 상태」)을 `getReportView` 가 `pre_open`·`opened`·`unchanged`(환불됨)로 읽는지와 결제 확인 대기를 만드는 `settleEximbayPayment` 대역 꼴(TC-e2-e3-54-23-019). TC 는 국내 밖 판매 갈래 렌더의 `BUY_BUTTON` 수로 상태가 그렇게 읽혔는지 먼저 단언한다(국내 판매 갈래에는 구매 버튼이 없다).
- 유료 안내 자리 구매 버튼의 실제 Key(이 문서의 `BUY_BUTTON`, ADR-0012 `OfferArea` 의 `buy_button` 이고 화면 번호는 `offerScreenOf('luck-deep')`)와 판매 자리 앵커 주소(`offerCheckoutHref`)가 결과 상태별로 가는 앵커(ADR-0027 N절 TASK-0a). TC-e2-e3-54-23-017·018 은 국내 판매 갈래에서 P1·P2(018 은 P1·P3) 가운데 하나 이상이 `checkout_section` 으로 간다고 본다. 사지 않은 국내 판매 결과의 판매 자리 앵커가 결제 구획으로 가지 않으면 그 단언이 실패하므로 TASK-0a 가 확인한 분기에 맞춰 성별·출생 시각을 고친 픽스처로 바꾼다(관측 뜻은 그대로).
- 국내 밖 판매 갈래의 나라(이 문서의 `FOREIGN_SALE_COUNTRY` = `'US'`). ADR-0012 `resolveSaleOffer` 가 `ko` 판 `US` 접속에 `sell` 을 내고 결과 페이지가 유료 안내 자리 구매 버튼을 판매 자리로 그리는지 TASK-0a 가 확인한다. 아니면 그렇게 되는 나라로 상수만 바꾼다(TC-e2-e3-54-23-017·018·019 의 머리 단언이 틀린 나라를 잡는다).
- `fixed-reference-tests.json` 의 `constant`(엔진 고정 기준 시각 상수 이름, ADR-0026 N절 TASK-0a)(TC-e2-e3-54-23-010).

S4a 메모(epic root `54dc6d89`): `offerCheckoutHref` 는 `paywallRendered` 면 `#paywall`, `genderPickRendered` 면 성별 고르기 앵커, 아니면 생년월일 입력 주소를 낸다. 결과 페이지는 결과를 만든 브라우저든 아니든 성별과 열 해 흐름이 있으면 결제 구획을 그린다(`genderPickView`). 그래서 P1 국내 판매 결과는 `#paywall` 로 가리라 본다.
