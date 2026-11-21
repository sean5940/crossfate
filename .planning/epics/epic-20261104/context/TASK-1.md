# context TASK-1 — 결제 진입 부품·결제 화면·법 고지 판·영수증의 ADR 절과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 시험 규칙은 `context/TASK-0d.md` 2절, 화면 문구는 `context/TASK-0d.md` 4절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(2.3), 3절(2.4), 4절(2.5), 5절(2.6) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 6절(TC 원문), 7절(5절 회귀 보존 발췌) |
| decisions/adr/0030-deployment.md | b86b43e33b64b9013115ae9d4d6d4a44ae14bb65 | 8절(7절 「문장 고침 PR 묶음」 의 띠 줄) |

## 2. ADR-0029 2.3 결제 안내 카드·고정 구매 막대와 결제 화면 주소 (원문)

- 결제 화면 주소는 `premiumCheckoutPath(product, locale, subjectId)` 하나가 만든다. `luck-deep` 은 `publicPath(locale, '/result/' + id + '/checkout')`(two-pager 가 확인한 지금 결제 전용 화면), `match-deep` 은 `publicPath(locale, '/match/' + id + '/checkout')` 다. match-deep 전용 화면이 지금 없으면 이 주소에 luck-deep 결제 화면과 같은 컴포넌트(2.4)로 새로 둔다. 지금 다른 주소에 있으면 TASK-0a 가 N절에 적고 이 함수가 그 주소를 낸다(UX-epic-20261104-04 1절, PRD N절). 결제 호출은 두 상품 모두 지금 `unlockReport` 그대로다(REQ-epic-20261104-019).
- ADR-0027 의 `luckDeepCheckoutTarget(locale, resultId)` 는 이제 늘 `{ kind: 'link', href: premiumCheckoutPath('luck-deep', locale, resultId) }` 다. 그래서 시기 특징 뒤 `LuckDeepEntry`·안내 카드 버튼·고정 구매 막대가 같은 결제 화면을 연다.
- `PurchaseGuideCard`(서버 컴포넌트)는 카드(`guide_card`) 안에 상품 이름 → 한 줄 소개 → 받는 것 → 가격(`guide_price`) → 테두리 버튼 `a`(`guide_button`, 「미리보기 보고 열기」)를 그린다. 상품 문장은 지금 `products.json` 문장(해요체 판), 가격은 결제 화면과 같은 기존 가격 표기 함수 값이다. 폼·서버 액션·`checkout_view` 를 두지 않는다. Key 는 화면 번호 인자(`'03'`·`'07'`)로 `ux.epic_20261104.<NN>.<element>` 를 만든다.
- `StickyBuyBar`('use client')는 안내 카드가 화면 위로 다 지나간 뒤 보이고 다음 행동 덩어리(궁합 화면은 보내기 상자 뒤 끝 요소)가 화면에 들어오면 숨는다. 두 요소를 `IntersectionObserver` 로 본다. `IntersectionObserver` 가 없는 브라우저에서는 그리지 않는다(카드가 같은 일을 한다). 버튼은 카드와 같은 주소의 `a`(`sticky_buy_button`)다. 동작 줄이기면 나타남 움직임을 끈다. 지금 막대가 결제 구획으로 스크롤하던 동작은 걷는다(UXDR-0022 대안 C).
- 결제창을 열지 않음(REQ-epic-20261104-011). 카드와 막대는 `a href` 뿐이라 결제 대행 요청이나 `unlockReport` 호출 길이 없다. 시험은 `observeGuideEntryForTest` 로 이동 주소와 결제 대행 대역 요청 수를 본다.
- 보이는 조건. `guideCardShown = !purchased && saleOpen`, `stickyBuyBarShown = guideCardShown`. 판매가 꺼진 판(언어·접속 나라)에서는 카드·막대·결제 화면으로 가는 링크가 렌더 트리에 없고 지금 판매 안내 문장 갈래 그대로다(REQ-epic-20261104-013). 판매 판정은 지금 결과 페이지가 쓰는 판정 하나를 그대로 넘긴다.
- 산 결과(REQ-epic-20261104-012). `paid_slot` 안은 지금 `ReportArea` 다. 열기 전 목차 → 열기 전 안내 → 누구나 열기 고지 → 열어보기 버튼 순서에서 누구나 열기 고지의 `nextElementSibling` 이 열어보기 버튼이 되게 둘 사이 요소를 걷는다. 리포트 자리 안의 열기 전 안내·누구나 열기 고지는 지금 띠 칸 꼴(본문 크기 16px 굵게, 고지 띠 면 gold 10% + card, 반경 12)을 그대로 두고 왼쪽 4px 색 줄만 없앤다(UX-epic-20261104-03 purchased, UXDR-0023 부연). 줄은 공용 띠 모양(`notice-style.ts`, 2.4)에서 한 번 걷으므로 결과 화면 쪽 코드를 따로 고치지 않는다. 글자 크기를 본문 크기 아래로 줄이지 않는다(UXDR-0002·0003). 문장은 2.5 의 해요체 판이다.

이 task 몫: 위 가운데 `premiumCheckoutPath`·`luckDeepCheckoutTarget`·`PurchaseGuideCard`·`getGuideCardMessages`·`StickyBuyBar` 와 `notice-style.ts` 줄 걷기다. 결과·궁합 화면에 카드·막대를 놓는 일과 `ReportArea` 사이 요소 걷기, `LuckDeepEntry` 를 `luckDeepCheckoutTarget` 으로 잇는 일은 TASK-5 다.

## 3. ADR-0029 2.4 결제 화면 (원문)

- 결제 화면 route 의 페이지 컴포넌트가 `CheckoutScreen`(서버 컴포넌트) 하나를 그린다. luck-deep·match-deep 이 같은 컴포넌트다. 문서 순서와 Key: `checkout_block`(테두리·바탕 없는 `section`) 안에 `product_info`(`product_name` `h1` · `price` · 미성년자 안내) → `preview_card`(제목 · `preview_desc` · 리포트 첫 장 일부) → `CheckoutOpenStepBlock`. 상수 `CHECKOUT_BLOCK_ORDER` 가 Key 문서 순서의 정본이다.
- `CheckoutOpenStepBlock`(ADR-0023 판을 바꾼다)은 Fragment 로 `notice_fold` → `refund_link` → 구매자 칸 자리(`buyerFields`, 지금 이름·휴대폰·이메일 칸과 도움말 그대로) → `restriction_sentence` → `consent_label`(안에 `consent_checkbox`) → `pay_button` → 상태 자리(`statusSlot`, 지금 결제 진행·동의 미체크·실패 표시 그대로) 를 낸다. 결제 폼 요소가 필요하면 폼은 구매자 칸 자리부터 상태 자리까지를 감싸고, `restriction_sentence`·`consent_label`·`pay_button` 은 그 폼 안에서 서로 이웃한 형제다(AC-epic-20261104-014). 지금 진행·실패 표시가 동의 칸과 결제 버튼 사이에 있으면 상태 자리로 옮기고 글과 나타나는 때는 바꾸지 않는다.
- `price`·`restriction_sentence`·`consent_label` 은 `notice_fold` 본문 밖이며 `hidden`·`aria-hidden`·닫힌 `details` 안에 두지 않는다.
- 접힘 본문 안은 소제목 셋(제공 방법·청약철회 안내·누가 열 수 있나요, 14px 600)과 본문 크기(16px 400 text) 문단(`delivery_method`·`withdrawal_notice`·`anyone_opens_notice`, Key 는 open-to-unlock 그대로)이다. 접힘 안 문단에서 띠 칸 클래스를 걷되 글자 크기는 본문 크기 아래로 줄이지 않는다(UX-epic-20261104-04 2절, UXDR-0023 부연, DESIGN.md 서체 절·U-11). 띠 칸 클래스는 `restriction_sentence` 하나에만 남긴다. 상품 정보의 미성년자 안내도 고지 문장이라 본문 크기 muted 다.
- 고지 띠 모양. 띠 칸 클래스는 지금 공용 띠 모양 모듈(`notice-style.ts`, 경로는 TASK-0a 가 N절에 적는다) 하나에서 온다. 그 모듈에서 왼쪽 4px 장밋빛 줄 클래스를 뺀다(DESIGN.md U-13). 면(gold 10% + card)·반경·본문 크기 굵은 글은 그대로라 대비(text 12.88:1)가 바뀌지 않는다. 같은 모듈을 쓰는 결과 화면 산 결과 리포트 자리 띠도 함께 줄이 빠진다(2.3). export 이름은 바꾸지 않는다. 결제 화면 띠 칸 대비를 보는 기존 시험(`notice-contrast.test.ts` 류)은 접힘 밖 띠 칸(`restriction_sentence`) 하나만 보게 고친다(UXDR-0023 Negative). 접힘 안 세 문장은 띠가 아니라 본문 글이고 그 대비는 대비 검사 도구(2.10)가 아홉 화면 검사에서 본다.
- 환불 정책 링크는 `refund_link` 하나다(REQ-epic-20261104-015). 결제 버튼 아래 줄의 「취소·환불 정책」 링크를 지우고 「이용약관」 링크만 남긴다. 쿠키 설정 링크는 ADR-0024 대로 레이아웃 바닥 자리다.
- 상자 안 상자 없음. 테두리나 바탕이 있는 요소(미리보기 카드, 구매자 입력 칸, 고지 띠, 결제 버튼)는 서로를 담지 않는다. 판정은 `isBoxedElement`(Tailwind 클래스 꼴: 0 이 아닌 `border`·`border-<쪽>`·`ring`, `bg-*` 가운데 `bg-transparent` 밖)와 `boxedNesting(root)` 로 한다. jsdom 은 CSS 를 계산하지 않으므로 클래스로 판정한다. 인라인 `style` 로 테두리·바탕을 주지 않는다(AC-epic-20261104-015).
- 「무료로 이미 본 것」 접힘과 「상세 리포트」 눈썹은 결제 화면에도 두지 않는다(UXDR-0023 부연).
- `checkout_view` 는 이 컴포넌트 안 `TrackOnMount`(ADR-0024) 하나에서만 난다. 결과 화면·잠긴 궁합 화면에는 결제 화면 컴포넌트가 없으므로 그 화면에서는 나지 않는다(REQ-epic-20261104-039). `purchase_button_click` 은 ADR-0024 `openCheckoutWithTracking` 그대로다.
- 결제 진행(REQ-epic-20261104-019). `consentInputProps`·`payButtonProps` 를 그대로 넘기는 규칙(ADR-0004)과 동의 칸 확인·결제 대행 요청 매개변수·실패 표시·다시 시도는 지금 그대로다. 결과 화면 안에 있던 결제 폼을 결제 화면으로 옮기는 것이라 폼이 보내는 값(상품·대상 아이디)은 지금 폼 값 그대로다. 시험은 바꾸기 전 커밋에서 뽑은 결제 요청 기준 파일(`CHECKOUT_REQUEST_BASELINE_PATH`)과 견준다(AC-epic-20261104-019·020).
- 판매가 꺼진 판에서 주소를 직접 열면 지금 결제 불가 동작 그대로다.

## 4. ADR-0029 2.5 법 고지 문구 판과 동의 기록 (원문)

- 문구 판 표. `CHECKOUT_LEGAL_EDITIONS` 는 판마다 `{ id, liveAt, messages }` 다. 지금 판은 `open-to-unlock`(ADR-0004·0023 의 `OPEN_STEP_CHECKOUT_MESSAGES_KO` 그대로, `liveAt` 은 ADR-0003 배포 체크리스트의 「새 코드가 선 시각」), 새 판은 `haeyo-2026`(UX-epic-20261104-04 3절 문장, 상품별)이다. `liveAt` 은 오프셋이 붙은 ISO 8601 이다. 새 판의 `liveAt` 은 11/10 결제 판정 뒤 배포 PR 이 정하는 미래 시각이고 그 PR 이 배포 체크리스트에 같은 값을 적는다. 판의 시행 시각이 코드와 체크리스트에 남는다(AC-epic-20261104-018 「시행 시각이 기록에 있다」).
- 판 고르기. 결제 화면은 서버가 그리는 그 요청의 시각으로 `checkoutLegalEditionAt(now)` 를 불러 `liveAt <= now` 인 가장 늦은 판의 문구를 그린다. 배포가 `liveAt` 보다 먼저 서면 그 사이는 옛 판이 보이고 `liveAt` 에 새 판으로 넘어간다. 그래서 「새 문구가 운영에 선 시각」 이 배포 시각 추정이 아니라 코드에 박힌 값과 같다. 배포가 `liveAt` 보다 늦으면 배포 시각부터 새 판이 보이므로 배포 PR 은 `liveAt` 을 배포 예정 시각 뒤로 잡고 체크리스트가 배포 완료 시각이 `liveAt` 앞인지 본다(인프라 트랙).
- 동의 기록. 동의 체크 시각을 쓰는 기존 경로·표·칸·꼴은 바꾸지 않는다(ADR-0004 2절, payment-launch TASK-11). 새 칸도 숨은 값도 `data-*` 도 더하지 않는다(AC-open-to-unlock-040 그대로). 어느 판에 동의했는지는 `consentEditionAt(checkedAt)` 가 체크 시각을 판 표의 `liveAt` 과 견줘 읽는다. 그래서 바꾸기 전 판 픽스처의 체크 시각은 `open-to-unlock` 으로, 새 판 화면에서 한 체크는 `haeyo-2026` 으로 읽힌다(AC-epic-20261104-018). 저장 형식을 바꾸지 않으므로 A-epic-20261104-28 의 신호는 켜지지 않는다.
- 판 경계 틈. 결제 화면을 `liveAt` 앞에 띄워 두고 `liveAt` 뒤에 체크한 사람은 옛 문구를 보고 새 판으로 읽힌다. ADR-0004 3절 리스크와 같은 틈이고, 배포 체크리스트가 `liveAt` 뒤 30분 안의 체크 건수를 적는다. 두 판의 뜻이 같으므로(아래) 이 틈은 동의한 내용을 바꾸지 않는다.
- 새 판 문장. 제한 사실·동의 칸·청약철회 안내·제공 방법·누구나 열기는 UX-epic-20261104-04 3절 글자 그대로다. 제공 방법은 상품마다 다르다(luck-deep 「결과 화면에」, match-deep 「궁합 화면에」). 그래서 새 판의 `messages` 는 상품별이고 `getCheckoutLegalMessages(locale, product, now)` 로 고른다. 지금 판은 두 상품이 같은 메시지다. 청약철회 안내의 마지막 문장과 제한 사실 문장은 같은 글이고 ADR-0023 `splitWithdrawalNotice` 가 그대로 나눈다.
- 뜻이 같다는 대조(AC-epic-20261104-016). `LEGAL_NOTICE_PAIRS_KO` 는 문장 자리마다 `{ slot, product, before, after, keep }` 이고 `keep` 은 제한 대상·조건·기한을 담은 구절 목록(예: 「단순 변심」, 「열어보기를 누른 뒤에는」, 「결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지」, 「결제 금액 전액」)이다. 시험은 짝마다 `keep` 구절이 두 글에 모두 글자 그대로 있는지, `after` 의 각 문장이 「요.」 로 끝나는지 본다. `keep` 목록은 TASK-0a 가 지금 판 문장에서 뽑아 이 상수에 적고 QA 가 테스트 계획에서 확인한다. 제공 방법의 「이 화면에」 → 「결과 화면에」(luck-deep)·「궁합 화면에」(match-deep)는 Q-epic-20261104-03 답대로다 [log:3]. 이 낱말 바꿈은 `keep` 에 들지 않으므로 deliveryMethod 짝의 `keep` 에는 제공 시작 조건 구절(예: 「열어보기를 눌러야 리포트 본문이」, 「리포트 제공이 시작」)만 넣고 「이 화면에」·「결과 화면에」·「궁합 화면에」 는 넣지 않는다. 짝마다 두 글에 글자 그대로 있는 구절만 `keep` 이 될 수 있다(끝맺음이 바뀐 어절은 뺀다). 법정 문장 목록 시험의 기대 문장은 새 판 상수를 import 해 고친다(2.9).
- 영어 등 다른 결제 로케일은 말투 기준이 없다. 지금 판 메시지 그대로 두고 새 판에서도 같은 값을 쓴다.

S4a 배정: `keep` 후보는 TASK-0a 가 대응표에 적고 상수 `LEGAL_NOTICE_PAIRS_KO` 를 채우는 일은 이 task 다.

## 5. ADR-0029 2.6 영수증 (원문)

- 지금 영수증(`PurchaseReceipt`, `lib/receipt.ts`)의 칸 순서·자리는 그대로다. 청약철회 칸 이름에 `ux.epic_20261104.05.withdrawal_label`, 문장에 `withdrawal_text` Key 를 단다.
- 문장은 `RECEIPT_WITHDRAWAL_KO` 상수이고 값은 새 판 청약철회 안내(UX-epic-20261104-05 3절)와 글자가 같다. 상수는 `haeyo-2026` 판 메시지의 `withdrawalNotice` 를 그대로 가리켜 두 글이 따로 바뀔 수 없다. 영수증은 문구 판 시각으로 고르지 않는다. 옛 문구 결함 고침이고 7일 기한 문장은 두 판 모두에 참이라서다. 열기 전·연 뒤 구매 모두 같은 문장이다.
- 다른 언어 판의 같은 칸(`ui.paywall.withdrawalNote`)은 같은 뜻의 새 문장으로 옮긴다(UXDR-0013 규칙). 값은 S4a 가 화면 명세 디자이너 확인을 받아 정한다.
- 제공 방법 칸(`ux.open_to_unlock.05.delivery_method`, Key 그대로)의 문장은 `RECEIPT_DELIVERY_METHOD_KO` 상수이고 값은 UX-epic-20261104-05 3절 글자 그대로다(「리포트 화면에」 를 두고 끝맺음만 해요체). 이 칸은 처음부터 「리포트 화면에」 라 Q-epic-20261104-03 답이 닿지 않고 결제 화면 `deliveryMethod` 와 다른 글이다. 그래서 판 표를 가리키지 않고 따로 둔 상수다. 영수증의 나머지 칸 문장은 지금 키 그대로 값만 해요체 판이고(UXDR-0023 부연) 해요체 검사 범위에 든다(2.9).
- `OPEN_STEP_RETIRED_PHRASES_KO`(ADR-0004)의 검사 대상에 영수증 렌더를 더한다.

S4a 결정(다른 언어 판 `ui.paywall.withdrawalNote`): en 판 값은 「Before you tap Open, you can ask for a full refund until the end of the 7th day (23:59:59 KST), counting the day after payment is confirmed as day 1. After you tap Open, you can't get a refund just because you changed your mind.」 로 둔다(ko 새 판과 같은 뜻, UXDR-0013 규칙). 이 값을 단언하는 TC 는 없고 디자이너 확인은 INDEX N절 상류 확인 요청 3 이다. 다른 로캘은 지금 값이 이 뜻과 다를 때만 같은 뜻으로 고친다.

## 6. 테스트 계획 TC 원문 (이 task 가 tested-by 로 받는 여덟)

### TC-epic-20261104-012 고정 구매 막대는 카드가 지나간 뒤 보이고 눌러도 결제를 시작하지 않는다
verifies: AC-epic-20261104-011; oracle: widget

- 전제: 관찰자 대역. `StickyBuyBar({ screen: '03', href: premiumCheckoutPath('luck-deep', 'ko', id), … })` 와 `screen: '07'`(match-deep) 를 카드·다음 행동 자리 요소와 함께 jsdom 에 렌더한다. 전역 `fetch` 와 `HTMLFormElement.prototype.requestSubmit`·`submit` 을 기록 대역으로 바꾼다.
- 동작: 처음 상태를 본다. 카드 요소를 화면 위로 지나간 상태(`isIntersecting: false`, 위쪽)로 `fire` 한다. `03.sticky_buy_button` 을 누른다(기본 이동은 막고 `click` 이벤트의 `defaultPrevented` 와 대상 `href` 를 기록). 다음 행동 요소를 화면 안으로 `fire` 한다. `IntersectionObserver` 를 지운 환경에서 다시 렌더한다.
- 관측 결과: 처음에는 `03.sticky_buy_bar` 가 보이지 않는다. 카드가 지나간 뒤 보이고 `sticky_buy_button` 이 `a` 이며 `href` 가 카드 `guide_button` 과 같다. 누름에서 `fetch`·폼 제출 기록이 0건이고 `defaultPrevented` 가 false 다(링크 이동 그대로). 다음 행동이 들어오면 다시 숨는다. `IntersectionObserver` 가 없으면 막대가 렌더되지 않는다. `07` 판도 같다.

### TC-epic-20261104-015 결제 화면이 한 덩어리 순서로 이웃해 있고 가격·제한 사실·동의 칸이 접힘 밖이다
verifies: AC-epic-20261104-014; oracle: integration

- 전제: `ko` 와 영어 문맥의 결제 화면이 있는 판. `checkoutPageElement({ product, subjectId, locale, now })` 를 luck-deep(P1 결과)·match-deep(잠긴 궁합) × `now` `T_OLD`·`T_NEW` 로 렌더.
- 동작: `CHECKOUT_BLOCK_ORDER` 의 Key 요소 문서 순서, `04.checkout_block` 안 여부, `restriction_sentence`·`consent_label`·`pay_button` 의 바로 다음 요소와 `nextElementSibling`, `04.price`·`restriction_sentence`·`consent_label` 의 접힌 영역 여부를 본다.
- 관측 결과: 렌더마다 Key 가 모두 1개씩 있고 `checkout_block` 안이며 문서 순서가 `CHECKOUT_BLOCK_ORDER` 와 같다(상품 정보·미리보기 카드 → 접힘 → 환불 정책 링크 → 제한 사실 → 동의 칸 → 결제 버튼). `CHECKOUT_BLOCK_ORDER` 가 AC 순서와 같은지(앞 두 Key 가 `product_info`·`preview_card` 이고 뒤 다섯이 접힘·환불 링크·제한 사실·동의 칸·결제 버튼 순)를 먼저 단언한다. 제한 사실의 다음 요소가 동의 칸이고 동의 칸(자손 `consent_checkbox` 를 건너뛴) 다음 요소가 결제 버튼이며 세 요소는 같은 부모의 이웃 형제다. 가격·제한 사실·동의 칸은 접힌 영역에 들지 않는다. `notice_fold` 를 펼치기 전 `withdrawal_notice` 는 접힌 영역에 든다.

### TC-epic-20261104-016 결제 화면의 환불 정책 링크가 하나이고 상자 안 상자가 없다
verifies: AC-epic-20261104-015; oracle: integration

- 전제: TC-epic-20261104-015 의 네 렌더(레이아웃 머리·바닥 포함 결제 route 전체). `notice_fold` 를 펼친 판도 렌더한다.
- 동작: `ux.epic_20261102.04.refund_link` 의 `href` 를 읽고 페이지 전체에서 같은 경로(쿼리·해시 뗀)로 가는 `a` 와 글에 「환불」 이 든 `a` 를 센다. `boxedNesting(document.body)` 를 부른다. 모든 요소의 `style` 속성에서 `border`·`background` 를 찾는다. 판정 함수를 견본으로 먼저 본다: `class="border rounded"`·`class="bg-card"`·`style="border:1px solid"` 는 상자, `class="border-0"`·`class="bg-transparent"`·class 없음은 상자가 아니다(`isBoxedElement`).
- 관측 결과: 환불 정책 페이지로 가는 링크가 1개이고 그것이 `refund_link` 다. 「취소·환불 정책」 글의 링크가 0개다. `boxedNesting` 이 빈 목록이다. 인라인 `style` 의 테두리·바탕이 0건이다. 견본 판정이 위와 같다. 거짓 통과를 막으려고 렌더한 `restriction_sentence`(고지 띠)와 `04.preview_card` 가 `isBoxedElement` 로 참인지 먼저 단언한다(클래스 판정이 실제 렌더의 상자를 본다는 확인). 펼친 판에서 접힘 안 `delivery_method`·`withdrawal_notice`·`anyone_opens_notice` 는 `isBoxedElement` 가 거짓이다(띠 칸 클래스는 `restriction_sentence` 하나에만 남는다, ADR-0029 2.4).

### TC-epic-20261104-017 법 고지 문장이 해요체이고 제한 대상·조건·기한 구절이 바꾸기 전과 같다
verifies: AC-epic-20261104-016; oracle: integration

- 전제: `LEGAL_NOTICE_PAIRS_KO`, `CHECKOUT_LEGAL_EDITIONS`, `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`. 결제 화면 `ko` 를 두 상품 × `T_OLD`·`T_NEW` 로 렌더하고 접힘을 펼친다.
- 동작: 짝 목록이 두 상품 × 다섯 자리(`restriction`·`consentLabel`·`withdrawalNotice`·`deliveryMethod`·`anyoneOpensNotice`) 10개인지, 짝마다 `before` 가 첫 판(`open-to-unlock`) 메시지의 그 자리 글과, `after` 가 `haeyo-2026` 판의 그 상품·자리 글과 같은지 본다. 짝마다 `keep` 을 읽는다. 렌더한 `restriction_sentence`·`consent_label`·`withdrawal_notice`·`delivery_method`·`anyone_opens_notice` 글을 그 시각 판의 짝 글과 견준다.
- 관측 결과: 짝이 10개이고 `before`·`after` 가 판 표 글과 같다. 짝마다 `keep` 이 비지 않았고 `keep` 의 모든 구절이 `before` 와 `after` 에 글자 그대로 있다. 모든 짝의 `keep` 합집합에 「단순 변심」, 「열어보기를 누른 뒤에는」, 「결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지」, 「결제 금액 전액」 이 든다. 그 넷 가운데 `before` 에 있는 구절은 같은 짝 `after` 에도 있다. 모든 `after` 의 각 문장(ADR-0016 문장 경계)이 `endsWithHaeyo` 로 참이고 `findFormalEndings(after)` 가 빈 목록이다. `T_OLD` 렌더 글이 `before`, `T_NEW` 렌더 글이 `after` 다. 제공 방법 짝(`deliveryMethod`)은 Q-epic-20261104-03 답 「결과 화면에로 고침」 [log:3] 대로 luck-deep `after` 에 「결과 화면에」, match-deep `after` 에 「궁합 화면에」 가 있고 두 `after` 에 「이 화면에」 가 0번이며, 그 짝의 `keep` 에는 「이 화면에」·「결과 화면에」·「궁합 화면에」 가 들지 않고 「열어보기를 눌러야 리포트 본문이」 와 「리포트 제공이 시작」 이 든다(ADR-0029 2.5). 법정 문장 목록 시험(open-to-unlock)이 새 판에서 통과하는 것은 TC-epic-20261104-034 가 본다.

### TC-epic-20261104-018 영수증 청약철회 칸에 옛 문구가 없고 7일 기한 해요체 문장이 있다
verifies: AC-epic-20261104-017; oracle: integration

- 전제: `receiptElement({ product, subjectId, locale: 'ko', opened })` 를 luck-deep(P1 결과)·match-deep(궁합) × `opened` false·true 로 렌더.
- 동작: `05.withdrawal_label`·`05.withdrawal_text` 를 찾고 영수증 전체 글을 읽는다.
- 관측 결과: 네 렌더 모두 두 Key 가 1개씩이다. 영수증 전체 글에 「결제해 리포트가 열린 뒤에는」 이 0번이고 `OPEN_STEP_RETIRED_PHRASES_KO` 의 구절이 0번이다. `withdrawal_text` 글이 `RECEIPT_WITHDRAWAL_KO` 와 같고, 그 값이 `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['luck-deep'].withdrawalNotice` 와 같으며, 「7일」·「결제 금액 전액」·「열어보기를 누르기 전에는」 을 담고, 문장마다 `endsWithHaeyo` 가 참이다.

### TC-epic-20261104-019 새 문구로 한 동의는 새 판으로, 바꾸기 전 동의는 옛 판으로 읽히고 시행 시각이 기록에 있다
verifies: AC-epic-20261104-018; oracle: integration

- 전제: 결제 대행 대역. 시험 시계를 `T_NEW` 로 둔다. 바꾸기 전 판 픽스처: P2 결과에 `seedPurchaseForTest('luck-deep', P2 결과 id, { confirmed: true, openedAt: null, consentCheckedAt: new Date(T_OLD) })` 로 넣은 구매 기록 하나. 새 판 대상은 사지 않은 P1 결과다.
- 동작: `checkoutPageElement({ product: 'luck-deep', subjectId: P1 결과 id, locale: 'ko', now: T_NEW })` 의 `consent_label` 글을 읽고, `submitCheckoutForTest({ product: 'luck-deep', subjectId: P1 결과 id, locale: 'ko', consentChecked: true, gateway: 'ok' })` 로 결제를 마친다. 두 구매의 동의 체크 시각과 칸 이름 목록을 `readConsentCheckedAtForTest('luck-deep', id)` 로 읽는다. 두 체크 시각으로 `consentEditionAt` 을 부른다. `CHECKOUT_LEGAL_EDITIONS` 와 `HAEYO_EDITION_LIVE_AT` 을 읽는다.
- 관측 결과: 화면 동의 칸 글이 `haeyo-2026` 판 글이다. 새 구매의 체크 시각이 있고 `consentEditionAt(그 시각)` 이 `haeyo-2026` 이다. 바꾸기 전 픽스처는 `open-to-unlock` 이다. 판 표가 `liveAt` 오름차순이고 판 id 가 `open-to-unlock`·`haeyo-2026` 이며, `haeyo-2026` 의 `liveAt` 이 `HAEYO_EDITION_LIVE_AT` 과 같고 오프셋이 붙은 ISO 8601(`/[+-]\d{2}:\d{2}$|Z$/`)로 `Date.parse` 가 NaN 이 아니다. 바꾸기 전 픽스처의 `readConsentCheckedAtForTest` 체크 시각이 넣은 `T_OLD` 와 같다(픽스처 경로가 시각을 그대로 남긴다는 거짓 통과 방지). 두 행의 `columns` 목록이 같다(새 칸 없음, AC-open-to-unlock-040).

### TC-epic-20261104-020 동의 칸을 비우면 결제 대행 요청이 없고 채우면 바꾸기 전과 같은 요청이 한 건 나간다
verifies: AC-epic-20261104-019; oracle: golden; baseline: green

- 전제: 결제 대행 대역. 골든 `CHECKOUT_REQUEST_BASELINE_PATH`·`checkout-status.json`. 두 상품.
- 동작: 상품마다 `submitCheckoutForTest({ …, consentChecked: false, gateway: 'ok' })` 와 `({ …, consentChecked: true, gateway: 'ok' })` 를 부른다. 앞쪽은 결제 화면에 보인 표시를 읽는다.
- 관측 결과: 동의 칸을 비우면 `gatewayRequests` 0건, `shown` 이 `consent_required` 이고 표시의 자리·종류·문구 사전 키가 골든과 같다. 채우면 `gatewayRequests` 1건이고 그 매개변수(상품, 금액, 대상 아이디를 `<subject>` 로 바꾼 값, 동의 시각 기록 여부)가 골든과 깊은 비교로 같다.

### TC-epic-20261104-021 결제가 실패하면 바꾸기 전과 같은 실패 표시가 보이고 다시 결제할 수 있다
verifies: AC-epic-20261104-020; oracle: golden; baseline: green

- 전제: 결제 대행 대역. 골든 `checkout-status.json`. 두 상품.
- 동작: 상품마다 `submitCheckoutForTest({ …, consentChecked: true, gateway: 'fail' })` 뒤 결제 화면을 `phase: 'failed'` 로 렌더하고, 이어서 `gateway: 'ok'` 로 다시 부른다.
- 관측 결과: 실패 뒤 `shown` 이 `failed` 이고 표시의 자리·종류·문구 사전 키가 골든과 같다. `pay_button` 이 `disabled` 가 아니다. 다시 부르면 `gatewayRequests` 가 1건 나간다.

## 7. 테스트 계획 5절 회귀 보존 (이 task 에 닿는 줄 원문)

- epic-20261102 결제 화면 시험: 제한 사실·동의 칸이 결제 버튼 바로 앞 접힘 밖(AC-epic-20261102-011), 처음 렌더에서 나머지 설명이 접힘·환불 링크(012), 접힘 키보드·오프라인(013·014), 결제 진행(016·017), 이벤트(021~024)는 결제 화면이 결과 화면에서 옮겨 와도 그대로 서야 한다. 문장을 글자 그대로 대조하는 015 는 N절 3 의 CR 뒤에 고친다. 결제 화면 시험은 운영 상수를 import 하고 `now` 를 넘기는 꼴로 고친다(ADR-0030 7절 전제).
- open-to-unlock 법정 문장 목록·결제 화면 시험: AC 가 뜻(열기 전 환불 기간 안 전액 환불, 연 뒤 단순 변심 환불 불가, 제공 방법)으로 적혀 있어 해요체 새 판에서도 뜻 대조는 그대로 서야 한다. 문장 기대값만 `getCheckoutLegalMessages` 에서 읽는다. 옛 문구 목록(`OPEN_STEP_RETIRED_PHRASES_KO`)은 영수증 렌더까지 넓혀 그대로 0건이다.
- `notice-contrast.test.ts` 처럼 띠 칸 대비를 보는 시험은 접힘 밖 띠 칸 하나(`restriction_sentence`)만 보게 고친다(UXDR-0023 Negative). 공용 띠 모양(`notice-style.ts`)에서 왼쪽 4px 색 줄 클래스를 빼므로 그 클래스를 단언하던 시험(결제 화면 띠와 결과 화면 산 결과 리포트 자리 띠)은 같은 PR 에서 줄 클래스 단언만 걷는다. 띠 면·반경·굵은 본문 크기 글의 단언과 대비 값(text 12.88:1)은 그대로 서야 한다(ADR-0029 2.3·2.4, ADR-0030 7절 「문장 고침 PR 묶음」).
- 결제 화면 접힘 안 세 문장(`delivery_method`·`withdrawal_notice`·`anyone_opens_notice`)에 띠 칸 클래스나 14px 글자 크기를 단언하던 앞 에픽 시험(epic-20261102·open-to-unlock)은 띠 칸 클래스가 없고 본문 크기 이상이라는 단언으로 옮긴다. 세 문장의 Key·접힘 안 자리·뜻 대조는 그대로다.

## 8. ADR-0030 7절 「문장 고침 PR 묶음」 가운데 이 task 몫 (원문 발췌)

「공용 고지 띠 모양(`notice-style.ts`)에서 왼쪽 색 줄 클래스를 빼는 PR 은 같은 PR 에서 그 클래스를 단언하던 시험과 띠 대비 시험의 대상 좁힘(ADR-0029 2.4, 접힘 밖 `restriction_sentence` 하나)을 함께 담는다. 하나라도 뒤 PR 로 미루면 CIC-0001 2(또는 3)가 red 가 되어 그 뒤 모든 task PR 이 막힌다.」
