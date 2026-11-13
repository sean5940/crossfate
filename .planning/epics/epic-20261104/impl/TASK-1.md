<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: active
epic-key: epic-20261104
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 결제 진입 부품(주소·안내 카드·고정 구매 막대)과 상품별 결제 화면 한 덩어리, 법 고지 해요체 문구 판 표와 동의 판 읽기, 영수증 청약철회 칸을 만든다

## 판정 요약

- 만드는 것: 결제 주소 함수·안내 카드·고정 구매 막대. luck-deep·match-deep 결제 화면 한 덩어리(상품 정보 → 미리보기 → 접힘 → 환불 링크 → 구매자 칸 → 제한 사실 → 동의 → 결제 버튼)와 두 route. 법 고지 해요체 판 표·시각 고르기·동의 판 읽기. 영수증 청약철회·제공 방법 칸. 총 10 batch이고 화면 batch 는 6개(B1·B3·B7·B8·B9·B10)다.
- 지금 판정할 것:
  1. 결제 route 는 지금 luck-deep 화면이 아니라 기간 상품 결제 화면이다. ADR-0029 2.3 은 「지금 결제 전용 화면」 이라 적었다. 실제로 `result/[id]/checkout/page.tsx`·`match/[id]/checkout/page.tsx` 는 `PeriodCheckoutSection`(year-deep·week-deep)을 그린다. 그 링크는 `periodCheckoutPath` 가 `?product=year-deep|week-deep` 를 붙여 만든다(`server/fortune-calendar/products.ts:83`). 이 plan 은 쿼리 `product` 가 기간 상품이면 지금 흐름 그대로 두고 아니면 luck-deep·match-deep 결제 화면을 그린다(원문: ADR-0029 2.3, context/TASK-1.md 2절).
  2. `CheckoutScreenProps` 를 ADR-0029 6절과 다르게 둔다. ADR 은 `buyerFields`·`statusSlot`·`consentInputProps`·`payButtonProps` 를 서버 컴포넌트가 JSX 로 받는다고 적었다. 그러나 동의 체크·진행·실패 표시는 폼 클라이언트 상태(`CheckoutForm`·`SaleCheckoutForm`)에서 나온다. 서버 컴포넌트가 미리 만들 수 없다. 그래서 `CheckoutScreen` 은 상품 정보·미리보기 카드·`checkout_view`·`children`(폼) 자리만 맡는다. 폼은 기존 폼에 `screen` 선택 prop 을 더해 재사용한다. Key 문서 순서·접힘 밖 규칙·형제 규칙은 ADR 그대로다(원문: ADR-0029 2.4·6절).
  3. task V4 는 `[golden]` 이다. 게이트 값 다섯에 golden 이 없어 `widget` 으로 배정했다(해당 시험은 jsdom 렌더와 골든 JSON 대조다).
  4. V5 첫 `rg` 는 0줄이 되지 않는다. `apps/web/components/open-step/__tests__/legalClauseFiles.test.ts:165` 가 약관 조항 본문 기대값으로 「취소·환불 정책」 을 담는다. 결제 화면 링크가 아니라 약관 시험이라 이 task 가 고치지 않는다. 결제 화면 링크 확인은 `--glob '!**/__tests__/**'` 를 붙여 돌리고 PR 본문에 적는다.
  5. TC-016 전제는 「레이아웃 머리·바닥 포함 결제 route 전체」 다. 레이아웃 바닥에 환불 링크가 있다(`app/[locale]/layout.tsx:109`). 레이아웃까지 감싸면 「환불 링크 1개」 단언이 실패한다. 시험 도움 `checkoutPageElement` 는 `birthPageElement` 처럼 route 페이지 본문만 `withI18nProvider` 로 감싼다. 운영 화면에는 푸터 환불 링크가 남는다. 「결제 덩어리 안 환불 링크가 하나」 라는 뜻으로 읽었다.
  6. 결제 전 안내 접힘의 ko 두 칸(열림 단추 「접기」와 소제목 「제공 방법」)은 UX-epic-20261104-04 3절 값이다. `open-step-checkout.json` 은 고치지 않고 새 사전 키로 둔다. 그 json 의 「상품 제공 방법」 은 QA 소유 `support-ux-copy.test.ts` 와 fortune-calendar 시험이 단언한다.
  7. 판매 불가·이미 산 결과·성별 없는 결과에서 결제 route 를 직접 열 때의 동작은 근거 문서가 없다. 가정으로 정했다. 판매 스위치가 꺼진 언어는 404. EU·영국 같은 판매 불가는 지금 결제 불가 안내(`CheckoutUnavailable`). 이미 산 대상과 성별 없는 결과는 그 결과·궁합 화면으로 `redirect`.
  8. 고정 구매 막대의 나타남 움직임은 두지 않는다. 동작 줄이기를 켠 상태와 같은 모양이다. 움직임을 넣으려면 `globals.css` 키프레임이 필요하고 이 task 범위에 없다(UX-epic-20261104-03 default).
  9. 영수증 다른 언어 판: en 값은 S4a 결정 문장 그대로다. 나머지 일곱 언어(ja·zh-hans·zh-hant·th·ar·vi·id)는 지금 값에 「열기 전 7일 환불」 이 없어 같은 뜻으로 옮긴다. 일곱 언어는 지금 꺼져 있고 번역 검수가 없다(디자이너 확인은 INDEX N절 상류 확인 요청 3).
- 남은 위험: (1) TASK-5 머지 전에는 결과·궁합 화면 안 결제 구획(`Paywall`)이 남아 결제 진입이 둘이다. `Paywall` 은 옛 문구 판(`getOpenStepCheckoutMessages`)을 쓴다. `HAEYO_EDITION_LIVE_AT` 이후 두 화면의 법 고지 글이 서로 다르다(ADR-0030 중간 상태). (2) `NOTICE_BOX_CLASS` 를 쓰는 아홉 모듈의 띠가 모두 왼쪽 줄을 잃는다(fortune-calendar 다섯 컴포넌트 포함). (3) `scripts/smoke.mjs` 가 결제 구획 문자열을 단언하면 apps/** 밖이라 이 task 가 못 고친다. (4) 결제 성공 뒤 결제 화면에서 결과 화면으로 돌아가는 길은 서버 액션 `revalidatePath` 와 route 의 「이미 샀으면 redirect」 에 기댄다. 개발 서버나 workerd 프리뷰 확인이 필요하다. (5) 이 세션에서는 인수 시험을 돌리지 못했다(plan 단계라 코드 변경이 없다). (6) `verify_gate_mapping.py epic-20261104 TASK-1` 가 `GATE_MAPPING=skipped`(task 「검증 기준」 에서 V 항목을 못 읽음, 형식 밖)를 냈다. 판정하지 않은 것이라 통과로 세지 않고 손으로 확인했다. V1~V5 가 모두 4절에 있고 게이트 칸은 static·integration·unit·widget 뿐이다. (7) 본문이 40KB 를 넘는다(결제·법 task 예외로 늘렸다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| route 한 주소에 기간 상품과 luck-deep 결제 화면이 함께 선다(쿼리 `product` 로 가름) | 승인자(감독) | 가름 규칙 승인. 다르게 하려면 ADR-0029 2.3 을 고치는 CR |
| `CheckoutScreenProps` 에서 서버 JSX 칸 넷을 빼고 `children` 을 둔다(ADR-0029 6절과 다름) | 승인자(감독) | 승인 또는 ADR 칸 유지 지시 |
| en 과 일곱 언어 영수증 `withdrawalNote` 번역 | 디자이너(INDEX N절 상류 확인 요청 3) | 문장 확인. en 만 켜져 있고 일곱 언어는 꺼져 있다 |
| V5 첫 `rg` 에 남는 `legalClauseFiles.test.ts:165` 한 줄 | 승인자(감독) | `__tests__` 를 뺀 명령으로 판정해도 되는지 확인 |

## 1. 가정·전제

- A1 (컨테이너 대안): 새 결제 화면은 별도 route 로 한다. 대안 둘을 배제한다. 모달·바텀시트는 안내 카드와 고정 막대가 「결제창을 열지 않는 `a href` 링크」 여야 하는 요건(REQ-epic-20261104-010·011)과 맞지 않는다. 결제 화면 자체가 새로고침·뒤로 가기·공유 주소를 가져야 한다. 결과·궁합 화면 안 요소는 이 에픽이 결제 구획을 결과 화면에서 걷어 내려는 방향과 반대다. 주소는 ADR-0029 2.3 `premiumCheckoutPath` 로 확정돼 있다. 시안 헤더의 X 닫기 모양은 근거로 쓰지 않았다.
- A2: 주소 가름. `result/[id]/checkout`·`match/[id]/checkout` 의 `searchParams.product` 가 `year-deep`·`week-deep`(기간 상품)이면 지금 `PeriodCheckoutSection` 흐름을 한 글자도 바꾸지 않는다. 그 밖이면 새 화면이다. 그룹 결제 화면(`group/[id]/checkout`)은 건드리지 않는다.
- A3 (폼 재사용): 결제 폼은 새로 만들지 않는다. `CheckoutForm` 에 선택 prop `screen`(`{ messages, foldMessages }`)을 더한다. `CheckoutForm` 은 `sale` 이 없거나 `initialPhase` 가 있으면 `LegacyCheckoutForm` 을 그린다. 판매 제안이 `sell` 이면 `SaleCheckoutForm` 에서 `CheckoutPayFlow` 로 간다. `screen` 이 있으면 폼은 금액 줄·미성년자 안내·`checkout_view`(`SaleCheckoutForm` 의 `TrackOnMount`)·「취소·환불 정책」 링크를 그리지 않는다. 법 고지 문구와 접힘 문구는 `screen` 값을 쓴다. `screen` 이 없으면 지금 마크업 그대로라 결과·궁합 안 `Paywall` 과 기간 상품 화면이 변하지 않는다. `CheckoutPayFlow` 는 이미 `checkoutMessages`·`foldMessages`·`headings` 를 받으므로 고치지 않는다.
- A4 (시험 진입 분기): `checkoutPageElement` 는 `phase` 가 있으면 판매 제안을 만들지 않는다(옛 `LegacyCheckoutForm`). 없으면 `resolveSaleOffer` 로 판매 제안을 만든다. `checkoutScreenElement`(`open-step/__tests__/premium-screens.tsx`)와 같은 기준이다. 골든(`checkout-status.json`)의 실패 표시 키 `ux.global_launch.04.pay_error` 와 문구 키 `ui.paywall.payFailedNote` 는 옛 폼에서 나온 값이다. phase 시험이 옛 폼을 타야 같다.
- A5 (판 시각): 판 고르기는 route 가 `getNow()`(운영) 또는 시험이 넘긴 `now` 로 `checkoutLegalEditionAt` 을 부른다. `HAEYO_EDITION_LIVE_AT`(`2026-12-31T23:00:00+09:00` 자리값)과 첫 판 `liveAt`(`1970-01-01T00:00:00+09:00` 임시값)은 TASK-0a 가 둔 값을 바꾸지 않는다(배포 PR 이 정한다).
- A6 (match-deep 누구나 열기): Source 의 첫 판은 두 상품이 같은 `OPEN_STEP_CHECKOUT_MESSAGES_KO` 를 쓴다. match-deep 누구나 열기도 「이 결과 링크」 낱말을 쓴다. 새 판은 그 문장의 끝맺음만 바꾼다(「~며」를 「~고」로 「~습니다」를 「~어요」로). 낱말을 「궁합」 으로 바꾸지 않는다(뜻 변경은 범위 밖). 시험 `assertLegalCopy` 가 이 모양(끝 「요.」 · `before` 가 지금 문장)을 본다.
- A7: `LEGAL_NOTICE_PAIRS_KO` 의 `keep` 은 TASK-0a 대응표 후보가 이 세션 입력에 없어 지금 판과 새 판 글을 직접 대조해 정했다(B2 표). 워커는 TASK-0a 대응표가 있으면 그 후보와 대조한다. 다르면 두 글에 글자 그대로 있는 쪽만 남긴다.
- A8: 영어 `checkout.loading`·`previewTitle`·`previewDesc` 값은 화면 명세에 en 값이 없다. B6 의 문장으로 가정한다(디자이너 확인 대상).
- 근거: DESIGN.md 사본은 brief 「5.13 프로젝트 DESIGN.md」 에 있다. brief 절이 정본 사본이라 Source 에 별도 DESIGN.md 를 두지 않았다. UX 배치 대조는 아래 표에 적었다.

### UI 배치 대조 (brief 5.4·5.5·5.10·5.11·5.13)

| 항목 | 명세 | 이 plan | 다른 점 |
|---|---|---|---|
| 04 문서 순서 | 상품 정보 → 미리보기 카드 → 접힘 → 환불 링크 → 구매자 칸 → 제한 사실 → 동의 → 결제 버튼. 상태 표시는 결제 버튼 바로 뒤 | 같음. 폼은 접힘부터 이용약관 링크까지 감싼다(ADR 문장은 구매자 칸부터) | 폼 범위가 ADR 문장보다 넓다. 지금 폼이 접힘까지 감싸고 있어 그대로 옮긴 것이다. 형제·순서 판정에 영향이 없다 |
| 접힘 안 | 소제목 셋 14px 600 + 본문 16px 400 text. 띠 칸 없음 | 같음(B1) | 없음 |
| 띠 칸 | `restriction_sentence` 하나. 왼쪽 4px 줄 없음. 면 gold 10% + card · 반경 12 | 같음(B1) | 없음 |
| 동의 칸 | 테두리·바탕 없는 체크 칸 + 문구 | 같음(B1. 지금 `border`·`bg` 를 뺀다) | 없음 |
| 미리보기 카드 | 흰 card 한 겹. 안에 상자 없음 | 같음(B8. 알맹이 카드에 `plain` 모양) | 없음 |
| 안내 카드(03·07) | 흰 card·line 테두리·반경 16·여백 20. 이름 20px gold-soft → 소개 → 받는 것 → 가격 16px 700 → 테두리 버튼 44px 알약. 그림자·그라데이션 없음 | 같음(B7) | 없음 |
| 고정 구매 막대 | ink-soft 면·위쪽 line·그림자 없음. 왼쪽 상품 줄 14px 600 · 오른쪽 테두리 버튼. 홈 막대 자리 띄움 | 같음 | 나타남 움직임 없음(판정 8) |
| 이용약관 링크 | 결제 버튼 뒤에 이용약관만. 환불 링크는 덩어리 안 하나 | 같음. 약관 링크는 상태 표시 뒤 | 없음 |
| 영수증 | 칸 순서·모양 그대로. 청약철회 칸 문장만 교체 | 같음(B3) | 없음 |

## 2. 영향 파일

경로는 worktree 루트 기준이다. 「신규」 는 상위 디렉터리가 실재함을 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/open-step/notice-style.ts` | 수정 | `NOTICE_BOX_CLASS` 에서 `border-l-4 border-[var(--color-gold)]` 를 빼고 `rounded-r-xl` 을 `rounded-xl` 로 바꾼다(반경 12 유지). export 이름과 나머지 토큰은 그대로 | read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | 접힘 안 세 문단의 띠 클래스·12px 를 걷어 16px 400 text 로 바꾼다. 동의 칸 `border`·`bg` 걷기. `buyerFields`·`statusSlot` 을 `children`·`afterPayButton` 자리에 그리기 | read |
| `apps/web/components/open-step/__tests__/notice-contrast.test.ts` | 수정 | 띠 대비 시험을 렌더한 `restriction_sentence` 클래스 하나로 좁힌다 | read |
| `apps/web/components/premium/__tests__/checkout-wiring.test.tsx` | 수정 | 접힘 안 두 문단이 띠 클래스를 가진다는 단언(167~178행)을 「띠 클래스 없음 + `text-base`」 로 옮긴다. `restriction_sentence` 가 띠 클래스를 가진다는 단언을 더한다 | read |
| `apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx` | 수정 | `buyerFields`·`statusSlot` 자리 단언 추가(기존 `children`·`afterPayButton` 단언은 그대로) | read |
| `apps/web/components/open-step/legal-editions.ts` | 수정 | 새 판 문구 상수·시각 고르기·동의 판 읽기·짝 목록·`endsWithHaeyo` 를 채운다(지금 스텁) | read, qmd |
| `apps/web/components/open-step/__tests__/legal-editions.test.ts` | 신규 | 경계값(판 시각 경계·끝 부호 처리) 단위 시험 | read |
| `apps/web/lib/receipt.ts` | 수정 | `RECEIPT_DELIVERY_METHOD_KO` 값을 채운다. ko 영수증 `withdrawal`·`delivery` 줄이 두 상수를 쓰게 한다 | read |
| `apps/web/components/premium/PurchaseReceipt.tsx` | 수정 | 청약철회 칸 이름·문장에 Key 를 달고 제공 방법 칸이 `fields` 값을 쓰게 한다 | read |
| `apps/web/components/receipt/receipt-element.ts` | 수정 | 스텁(빈 Fragment)을 운영 `PurchaseReceipt` 를 그리는 진입점으로 채운다 | read |
| `apps/web/lib/__tests__/receipt.test.ts` | 수정 | ko 기대값(36~43행)을 두 새 상수로 옮긴다 | read |
| `apps/web/components/premium/__tests__/purchase-receipt.test.tsx` | 수정 | 64행 `ui.paywall.withdrawalNote` 단언을 ko 는 `RECEIPT_WITHDRAWAL_KO` 로 옮긴다 | read |
| `apps/web/i18n/en/ui.json` | 수정 | 253행 `paywall.withdrawalNote` 를 S4a 결정 문장으로 | read |
| `apps/web/i18n/ja/ui.json` | 수정 | 253행 같은 뜻으로 | read |
| `apps/web/i18n/zh-hans/ui.json` | 수정 | 253행 같음 | read |
| `apps/web/i18n/zh-hant/ui.json` | 수정 | 253행 같음 | read |
| `apps/web/i18n/th/ui.json` | 수정 | 253행 같음 | read |
| `apps/web/i18n/ar/ui.json` | 수정 | 253행 같음 | read |
| `apps/web/i18n/vi/ui.json` | 수정 | 253행 같음 | read |
| `apps/web/i18n/id/ui.json` | 수정 | 253행 같음 | read |
| `apps/web/components/premium/checkout-path.ts` | 수정 | `premiumCheckoutPath` 몸체(스텁은 빈 문자열) | read |
| `apps/web/components/result-layout/luck-deep-checkout-target.ts` | 수정 | `{ kind: 'link', href: premiumCheckoutPath('luck-deep', locale, resultId) }` | read |
| `apps/web/components/premium/__tests__/checkout-path.test.ts` | 신규 | 주소와 진입 대상 단위 시험 | read |
| `apps/web/i18n/epic-20261104-checkout.json` | 수정 | `guideCard.buttonLabel`·`checkout.loading` 값(ko·en)과 결제 화면 새 키 넷(미리보기 제목·설명, 접힘 닫기·제공 방법 소제목) | read |
| `apps/web/components/checkout/screen-messages.ts` | 신규 | `getCheckoutScreenMessages(locale)`: 위 사전 키를 읽는 getter | read |
| `apps/web/components/checkout/ux-key.ts` | 신규 | `epicUxKey(screen, element)` = `ux.epic_20261104.<NN>.<element>` | read |
| `apps/web/components/premium/PurchaseGuideCard.tsx` | 수정 | 카드 마크업(스텁은 빈 Fragment). `getGuideCardMessages` 는 그대로 | read |
| `apps/web/components/premium/StickyBuyBar.tsx` | 수정 | 막대 몸체(스텁은 null) | read |
| `apps/web/components/premium/sticky-buy-bar-visibility.ts` | 신규 | 「카드가 위로 지나갔는가」 판정 순수 함수 | read |
| `apps/web/components/premium/__tests__/sticky-buy-bar-visibility.test.ts` | 신규 | 위 판정 경계값 시험 | read |
| `apps/web/components/premium/LuckChapterCard.tsx` | 수정 | 선택 prop `plain`: 바깥 테두리·바탕·안쪽 칸·현재 칩 바탕을 걷은 모양 | read |
| `apps/web/components/premium/MatchAxisCard.tsx` | 수정 | 선택 prop `plain`: 바깥 card·안쪽 칸·`words` 테두리를 걷은 모양 | read |
| `apps/web/components/checkout/CheckoutScreen.tsx` | 수정 | 상품 정보·미리보기 카드·`TrackOnMount`·`children` 자리(지금 스텁) | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | `screen` 선택 prop(A3). `LegacyCheckoutForm` 분기와 `SaleCheckoutForm` 로 넘기기 | read |
| `apps/web/components/premium/SaleCheckoutForm.tsx` | 수정 | `screen` 이 있으면 금액 줄·미성년자 안내·`checkout_view`·환불 링크를 빼고 문구를 `screen` 값으로 | read |
| `apps/web/components/checkout/checkout-page.tsx` | 신규 | 두 route 와 시험 진입점이 함께 부르는 서버 함수(데이터 읽기·분기·`CheckoutScreen` 조립) | read |
| `apps/web/app/[locale]/result/[id]/checkout/page.tsx` | 수정 | `?product` 가름(A2). 새 화면은 `checkout-page.tsx` 호출 | read, qmd |
| `apps/web/app/[locale]/match/[id]/checkout/page.tsx` | 수정 | 같음(match-deep) | read, qmd |
| `apps/web/test-support/epic-20261104/checkout.ts` | 수정 | `checkoutPageElement` 몸체(스텁은 빈 Fragment). `submitCheckoutForTest`·`seedPurchaseForTest`·`readConsentCheckedAtForTest` 는 그대로 | read |

**손대지 말 것**: `unlockReport`·`payWithConsentChecked`·`openCheckoutWithTracking`(TC-020·021 `baseline: green`). 동의 체크 시각을 쓰는 `lib/purchase` 경로와 `purchases` 표 칸. `app/[locale]/group/[id]/checkout/page.tsx`. `PeriodCheckoutSection`·`PeriodCheckoutBlock` 본문(NOTICE_BOX_CLASS 소비자라 줄만 같이 빠진다). `CheckoutPayFlow.tsx`. `i18n/open-step-checkout.json`(지금 판 법 고지와 「상품 제공 방법」). `i18n/ko/ui.json`(`paywall.withdrawalNote` 옛 값은 남는다. TASK-4 몫). 결과·궁합 페이지의 `Paywall` 배치(TASK-5). `ReportArea`·`LuckDeepEntry`·`loading.tsx`(TASK-6). QA 소유 `test/acceptance/**`·`integration_test/acceptance/**` 전부(고치면 scope_violation). `scripts/smoke.mjs`·`package.json`(apps/** 밖).

## 3. Commit 로드맵

한 batch 는 한 책임이고 한 commit 이다. 모든 batch 는 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 를 돌린다. 그 batch 시험만 볼 때는 같은 래퍼에 `--only <파일>` 을 붙인다(`~` 를 풀지 않는다). 화면 batch 는 제목에 [화면] 을 적었고 포함 파일에 `.tsx` 가 있다. 경로는 따로 적지 않으면 `apps/web/` 아래다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | [화면] 고지 띠 모양에서 왼쪽 줄 걷기와 결제 접힘 안 본문·동의 칸 모양 | `components/open-step/notice-style.ts` · `components/open-step/CheckoutOpenStepBlock.tsx` · `components/open-step/__tests__/notice-contrast.test.ts` · `components/premium/__tests__/checkout-wiring.test.tsx` · `components/open-step/__tests__/checkout-block-slots.test.tsx` | `--only` 위 세 시험. `rg -n "border-l-4\|border-l-\[4px\]" apps/web/components/open-step/notice-style.ts` 0줄 |
| 2 | 법 고지 판 표·시각 고르기·동의 판 읽기 | `components/open-step/legal-editions.ts` · `components/open-step/__tests__/legal-editions.test.ts` | `--only` 새 단위 시험과 `test-support/__tests__/adr-0029-exports.test.ts`. 인수 `task1-checkout` 의 TC-017 짝·해요체 `it` 과 TC-019 두 `it` |
| 3 | [화면] 영수증 청약철회·제공 방법 칸 | `lib/receipt.ts` · `components/premium/PurchaseReceipt.tsx` · `components/receipt/receipt-element.ts` · `lib/__tests__/receipt.test.ts` · `components/premium/__tests__/purchase-receipt.test.tsx` | `--only` 위 두 시험과 인수 TC-018 네 `it` |
| 4 | 영수증 다른 언어 판 문장(en·ja·zh-hans·zh-hant) | `i18n/en/ui.json` · `i18n/ja/ui.json` · `i18n/zh-hans/ui.json` · `i18n/zh-hant/ui.json` | `gate_verify` 안의 문구 키 짝 검사와 `receipt.test.ts` en 줄 |
| 5 | 영수증 다른 언어 판 문장(th·ar·vi·id) | `i18n/th/ui.json` · `i18n/ar/ui.json` · `i18n/vi/ui.json` · `i18n/id/ui.json` | 같음 |
| 6 | 결제 주소 함수·진입 대상·문구 사전 | `components/premium/checkout-path.ts` · `components/result-layout/luck-deep-checkout-target.ts` · `components/premium/__tests__/checkout-path.test.ts` · `i18n/epic-20261104-checkout.json` · `components/checkout/screen-messages.ts` | `--only` 새 단위 시험과 `adr-0029-exports.test.ts`(i18n 키 줄). 인수 `assertGuideCardCopy` 가 통과해야 한다 |
| 7 | [화면] 결제 안내 카드·고정 구매 막대 | `components/premium/PurchaseGuideCard.tsx` · `components/premium/StickyBuyBar.tsx` · `components/premium/sticky-buy-bar-visibility.ts` · `components/premium/__tests__/sticky-buy-bar-visibility.test.ts` · `components/checkout/ux-key.ts` | `--only` 새 단위 시험. 인수 `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx`(TC-012 두 `it`) |
| 8 | [화면] 미리보기 알맹이 카드의 평평한 모양 | `components/premium/LuckChapterCard.tsx` · `components/premium/MatchAxisCard.tsx` | `gate_verify` 전체(결과·궁합 기존 시험). 최종 확인은 B10 뒤 TC-016 |
| 9 | [화면] 결제 화면 한 덩어리와 폼 `screen` 갈래 | `components/checkout/CheckoutScreen.tsx` · `components/premium/CheckoutForm.tsx` · `components/premium/SaleCheckoutForm.tsx` | 기존 `CheckoutForm.redirect.test.tsx`·`checkout-pay-flow*.test.tsx`·`checkout-wiring.test.tsx` 가 그대로 통과한다(`screen` 없을 때 마크업 불변) |
| 10 | [화면] 두 route 와 결제 화면 시험 진입점 | `components/checkout/checkout-page.tsx` · `app/[locale]/result/[id]/checkout/page.tsx` · `app/[locale]/match/[id]/checkout/page.tsx` · `test-support/epic-20261104/checkout.ts` | 인수 `task1-checkout`(TC-015·016·017 화면 `it`·019) 전부와 `task1-checkout-golden`(TC-020·021) 전부 |

세부 지시를 batch 마다 적는다. 워커의 편집 범위는 위 포함 파일뿐이다.

**B1**
- `notice-style.ts`: `rounded-r-xl border-l-4 border-[var(--color-gold)]` 를 `rounded-xl` 하나로 바꾼다. 머리 주석의 「왼쪽 색 띠」 도 맞춘다. 다른 토큰(`bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))]`·`text-base font-bold`·`text-[var(--color-text)]`)은 그대로라 대비 12.88:1 이 안 변한다.
- `CheckoutOpenStepBlock.tsx`: (a) `delivery_method` `p` 를 `mt-2 text-base font-normal leading-relaxed text-[var(--color-text)]` 로 바꾼다. `withdrawal_notice`·`anyone_opens_notice` 도 `NOTICE_BOX_CLASS` 대신 같은 글자 클래스를 쓴다. 소제목 `h3 text-sm font-semibold`(14px 600)는 그대로다. 접힘 안 요소에 `bg-*`·`border*` 를 두지 않는다(TC-016 `isBoxedElement` 거짓). (b) `restriction_sentence` 는 `NOTICE_BOX_CLASS` 를 계속 쓴다. (c) 동의 `label` 에서 `rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3` 를 빼고 `min-h-11 py-2` 로 눌림 높이를 둔다(`text-base` 는 유지. 시험이 본다). (d) `buyerFields` 가 있으면 `children` 자리에 그리고 `statusSlot` 이 있으면 `afterPayButton` 자리에 그린다(둘 다 있으면 새 칸이 이긴다). 제한 사실·동의 칸·결제 버튼은 이웃 형제로 둔다.
- `notice-contrast.test.ts`: `CheckoutOpenStepBlock` 을 `renderToStaticMarkup` 으로 그려 `restriction_sentence` 요소의 `class` 속성에서 배경 혼합 토큰과 글자색 토큰을 읽는다. 대비 4.5:1 이상을 단언한다. 같은 렌더에서 접힘 안 세 문단에 `bg-` 로 시작하는 클래스가 없음을 단언한다. 「21 대비 계산 검증」 `it` 은 그대로 둔다.
- `checkout-wiring.test.tsx` 「결제 화면의 글자 모양」: 첫 `it` 을 「접힘 안 `withdrawal_notice`·`anyone_opens_notice` 는 `NOTICE_BOX_CLASS` 토큰을 모두 갖지 않고 `text-base` 를 가진다」 로 바꾼다. `restriction_sentence` 가 토큰을 모두 가진다는 단언을 더한다. 「동의 칸 문구 16px」 `it` 은 그대로다.
- `checkout-block-slots.test.tsx`: `buyerFields`·`statusSlot` 이 각각 `children`·`afterPayButton` 과 같은 자리에 그려지는 `it` 하나를 더한다(조건부 렌더 판정이라 이 파일이 시험한다).

**B2** `legal-editions.ts` 안에서 채운다.
- `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`: luck-deep·match-deep 각각 `{ deliveryMethod, withdrawalNotice, anyoneOpensNotice, consentLabel, payButton: '결제하기' }`. 글은 `context/TASK-0d.md` 4절 글자 그대로다. `deliveryMethod` 는 luck-deep 이 「결과 화면에」 이고 match-deep 이 「궁합 화면에」 다. match-deep `anyoneOpensNotice` 는 A6 대로 luck-deep 과 같은 글이다.
- `checkoutLegalEditionAt(at)`: `CHECKOUT_LEGAL_EDITIONS` 에서 `Date.parse(liveAt) <= at.getTime()` 인 마지막 판을 고른다. 없으면 첫 판이다. `consentEditionAt(checkedAt)` 은 `checkoutLegalEditionAt(checkedAt).id` 다. `getCheckoutLegalMessages(locale, product, at)` 는 `locale === 'ko'` 면 `checkoutLegalEditionAt(at).messages[product]` 를 내고 아니면 `getOpenStepCheckoutMessages(locale)` 를 낸다. `OPEN_TO_UNLOCK_EDITION`·`CHECKOUT_LEGAL_EDITIONS` 모양·`liveAt` 값은 바꾸지 않는다.
- `endsWithHaeyo(sentence)`: 끝의 공백·`.`·`!`·`?`·`…`·닫는 따옴표·괄호(`"'」』)]`)를 뗀 뒤 마지막 글자가 `요` 이면 참이다.
- `LEGAL_NOTICE_PAIRS_KO`: 두 상품 × 다섯 자리 열 개다. `before`·`after` 는 첫 판과 새 판 메시지에서 코드로 뽑는다(`restriction` 은 `splitWithdrawalNotice(withdrawalNotice).restriction`). `keep` 은 아래 표의 글자 그대로 구절이다(두 상품 같은 값).

| 자리 | keep |
|---|---|
| `restriction` | 「열어보기를 누른 뒤에는」 · 「단순 변심」 |
| `consentLabel` | 「열어보기를 누르면 리포트 제공이 시작」 · 「단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의」 |
| `withdrawalNotice` | 「열어보기를 누르기 전에는」 · 「결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지」 · 「결제 금액 전액」 · 「열어보기를 누른 뒤에는」 · 「단순 변심」 |
| `deliveryMethod` | 「열어보기를 눌러야 리포트 본문이」 · 「리포트 제공이 시작」(「이 화면에」·「결과 화면에」·「궁합 화면에」 는 넣지 않는다) |
| `anyoneOpensNotice` | 「이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수」 · 「누가 열든 그때부터 단순 변심으로는 환불할 수 없」 |

- `legal-editions.test.ts`(새): `checkoutLegalEditionAt` 경계(정확히 `liveAt` · 1ms 전 · 첫 판 `liveAt` 이전)를 본다. `consentEditionAt` 이 같은 경계에서 판 id 를 내는지 본다. `getCheckoutLegalMessages` 가 `en` 에서 첫 판 영어 문구를 내는지 본다. `endsWithHaeyo` 가 「요.」·「요」·「요?」·「요."」 에 참이고 「합니다.」·「요소.」 에 거짓인지 본다. 모킹은 없다.

**B3**
- `lib/receipt.ts`: `RECEIPT_DELIVERY_METHOD_KO` 값은 UX-epic-20261104-05 3절 제공 방법 칸 문장 글자 그대로다(brief 5.5 「보이는 문구」 절 첫 행. 판 표를 가리키지 않는 따로 둔 상수). `receiptFields` 의 `delivery` 값은 `locale === 'ko'` 면 `RECEIPT_DELIVERY_METHOD_KO` 이고 아니면 지금 `getOpenStepContractMessages(locale).deliveryMethod` 다. `withdrawal` 값은 `locale === 'ko'` 면 `RECEIPT_WITHDRAWAL_KO` 이고 아니면 `ui.paywall.withdrawalNote` 다. 영수증은 판 시각으로 고르지 않는다(ADR-0029 2.6).
- `PurchaseReceipt.tsx`('use client'. `lib/receipt` 는 타입만 import 하는 지금 구조를 지킨다): `withdrawal` 줄의 `dt` 에 `data-ux-key="ux.epic_20261104.05.withdrawal_label"` 을 `dd` 에 `...withdrawal_text` 를 단다. `delivery` 줄은 `ContractDeliveryMethod` 에 `{ ...getOpenStepContractMessages(locale), deliveryMethod: f.value }` 를 넘긴다. `fields` 값이 로캘별 정본이라 클라이언트 번들에 `lib/receipt` 런타임을 끌어오지 않는다. 칸 순서와 클래스는 그대로다.
- `receipt-element.ts`(`.ts` 유지. `createElement` 사용): `isEnabledLocale(locale)` 가 거짓이면 던진다. `findUnlockedPurchase(product, subjectId)` 가 null 이면 던진다. `receiptFields(purchase, products(locale)[product], receiptBusiness(locale), locale)` 가 null 이면 던진다. 결과를 `withI18nProvider(locale, createElement(PurchaseReceipt, { fields, t: getMessages(locale).ui.receipt }))` 로 낸다. `opened` 는 렌더에 쓰지 않는다(열기 전과 연 뒤가 같은 문장이다. ADR-0029 2.6). 소유자 확인(`receiptForOwner`)은 페이지 몫이라 거치지 않는다.
- `receipt.test.ts`·`purchase-receipt.test.tsx`: ko 기대값만 두 상수로 옮긴다. en 과 그 밖 로캘 기대(`ui.paywall.withdrawalNote`·`getOpenStepContractMessages(en)`)는 그대로다.

**B4·B5**: 각 `i18n/<locale>/ui.json` 253행 `paywall.withdrawalNote` 한 줄만 바꾼다(JSON 문법과 들여쓰기 유지). en 값은 S4a 결정 문장이다(context/TASK-1.md 5절). "Before you tap Open, you can ask for a full refund until the end of the 7th day (23:59:59 KST), counting the day after payment is confirmed as day 1. After you tap Open, you can't get a refund just because you changed your mind." 나머지 일곱 언어는 같은 뜻으로 옮긴다. 뜻은 두 가지다. 열기 전에는 결제 확인 다음 날을 1일로 세어 7일째 23:59:59(KST)까지 전액 환불을 요청할 수 있다. 연 뒤에는 단순 변심으로 환불할 수 없다. 기존 말투와 존댓말 수준을 따른다. 번역 문장은 PR 본문 표에 로캘별로 적어 디자이너 확인을 돕는다. 이 문장을 단언하는 TC 는 없다. `gate_verify` 안의 문구 키 짝·플레이스홀더 검사(`scripts/i18n/check-locale`)가 통과해야 한다.

**B6**
- `premiumCheckoutPath`: `luck-deep` 은 `publicPath(locale, '/result/' + subjectId + '/checkout')` 이고 `match-deep` 은 `publicPath(locale, '/match/' + subjectId + '/checkout')` 다. 쿼리와 해시는 없다. `luckDeepCheckoutTarget` 은 `{ kind: 'link', href: premiumCheckoutPath('luck-deep', locale, resultId) }` 를 낸다.
- `checkout-path.test.ts`(새): ko 는 `/result/<id>/checkout`·`/match/<id>/checkout` 이고 en 은 `/en/...` 이다. `luckDeepCheckoutTarget(locale, id).href` 가 같은 값이고 `kind` 가 `'link'` 다.
- `epic-20261104-checkout.json`: ko `guideCard.buttonLabel` 은 「미리보기 보고 열기」 이고 en 은 「Preview and unlock」 이다. ko `checkout.loading` 은 「결제 화면을 준비하고 있어요」 이고 en 은 「Getting your checkout ready」 다(가정 A8). 새 키는 ko `checkout.previewTitle`(「미리보기」)·`checkout.previewDesc`(UX-epic-20261104-04 3절 「미리보기 설명」 글자 그대로)·`checkout.foldClose`(「접기」)·`checkout.foldDeliveryHeading`(「제공 방법」)이다. en 값은 「Preview」·「A real part of the report shown as it is. The rest follows the same format.」·「Hide details before you pay」·「How the report is delivered」 다. 뒤 둘은 지금 영어 접힘 문구 `CHECKOUT_FOLD_MESSAGES_EN` 과 같아 영어 화면이 안 바뀐다. ko 와 en 의 키 모양을 같게 둔다(`CheckoutDictionaryLocale` 타입이 ko 모양을 요구한다).
- `screen-messages.ts`: `getCheckoutScreenMessages(locale: AppLocale)` 가 `{ loading, previewTitle, previewDesc, foldClose, foldDeliveryHeading }` 를 낸다. 사전에 없는 로캘은 ko 다. `PurchaseGuideCard.tsx` 의 getter 와 같은 `Object.hasOwn` 방식을 쓴다.

**B7**
- `ux-key.ts`: `epicUxKey(screen: '03' | '04' | '05' | '07', element: string)` 를 낸다.
- `PurchaseGuideCard`: `section[data-ux-key=guide_card]`(`rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5`) 안에 상품 이름(`h2`·제목 서체 20px·`text-[var(--color-gold-soft)]`)을 두고 소개 `p`(`intro` 14px)·받는 것 `ul`(14px text)·`p[data-ux-key=guide_price]`(16px 700)·`a[href][data-ux-key=guide_button]` 를 이 순서로 둔다. 버튼은 높이 44 · `rounded-full border` · 카드 폭 가득이다. 버튼 글자와 테두리 토큰은 DESIGN.md 사본 대비표(gold/card 5.24:1 · gold-soft/card 7.52:1) 안에서 고른다. `form`·`button[type=submit]`·서버 액션·`TrackOnMount` 를 두지 않는다. 그라데이션·그림자·장밋빛 번짐을 쓰지 않는다. 색 리터럴(hex)을 두지 않고 `var(--color-*)` 만 쓴다.
- `sticky-buy-bar-visibility.ts`: `isCardPassedAbove(entry: { isIntersecting: boolean; bottom: number }): boolean` 은 `!isIntersecting && bottom <= 0` 이다. 시험은 `bottom` 이 0·1·-1 일 때와 `isIntersecting` 이 참일 때를 단언한다.
- `StickyBuyBar`('use client'): 첫 렌더는 `null` 이다(서버와 브라우저 첫 화면이 같다). 효과에서 `typeof IntersectionObserver === 'undefined'` 면 계속 `null` 이다. 있으면 `document.getElementById(showAfterId)` 와 `hideWhenId` 를 각각 관찰한다. `cardPassed`(`isCardPassedAbove`)와 `hideTargetIntersecting` 을 상태로 두고 `cardPassed && !hideTargetIntersecting` 일 때만 `div[data-ux-key=sticky_buy_bar]` 를 그린다. 안에 상품 줄 `span`(14px 600 text)과 `a[href][data-ux-key=sticky_buy_button]`(테두리 버튼)를 둔다. 숨김은 요소를 그리지 않는 방식이다. `fixed inset-x-0 bottom-0 border-t border-[var(--color-line)] bg-[var(--color-ink-soft)] pb-[env(safe-area-inset-bottom)]` 를 쓰고 그림자는 없다. 나타남 움직임을 두지 않는다. `onClick`·폼 호출·`fetch` 를 두지 않는다(링크 이동 그대로이고 `defaultPrevented` 는 거짓이다). 옛 `components/StickyBuyBar.tsx` 는 건드리지 않는다.

**B8** `LuckChapterCard`·`MatchAxisCard` 에 선택 prop `plain?: boolean` 을 더한다(기본 거짓. 기존 호출 불변). 거짓이면 지금 클래스 그대로다. 참이면 바깥 요소에서 `border`·`rounded-2xl`·`bg-*`·`p-5` 를 뺀다. 안쪽 `bg-[var(--color-ink-soft)]` 칸·`border` 칸·현재 칩의 `bg-[var(--color-gold)]/20` 도 뺀다. 글자 위계(굵기·색·간격)만 남긴다. `plain` 모양에서 `bg-*`·`border*` 클래스가 하나도 없어야 한다(B10 TC-016 `boxedNesting` 이 본다). 글 내용과 순서는 안 바뀐다.

**B9**
- `CheckoutScreen.tsx`: props 는 `{ product, productName, priceLabel, minorNotice, intro: string | null, preview: { title, desc, excerpt: JSX.Element }, children: ReactNode }` 다. ADR 6절의 `subjectId`·`locale`·`now`·`buyerFields`·`statusSlot`·`consentInputProps`·`payButtonProps` 는 뺀다(판정 2). 구조는 다음과 같다. `section[data-ux-key=ux.epic_20261104.04.checkout_block]`(클래스에 `border*`·`bg-*` 없음) 안에 `<TrackOnMount event="checkout_view" params={{ product }} />` 를 두고 `div[...product_info]`(`h1[...product_name]` 제목 서체 → `intro` 가 있으면 `p` → `p[...price]` → 미성년자 안내 `p` 16px muted)를 둔다. 이어서 `div[...preview_card]`(흰 card 한 겹 `rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5` 안에 제목 `h2`·`p[...preview_desc]`·`excerpt`)를 두고 마지막에 `{children}` 을 둔다. 가격과 미성년자 안내는 `hidden`·`aria-hidden`·`details` 안에 두지 않는다. 가격 글자 색은 DESIGN.md 사본 대비표 안(gold-soft/ink 7.05:1)에서 고른다. `CHECKOUT_BLOCK_ORDER` 는 그대로 둔다. 「무료로 이미 본 것」 접힘과 「상세 리포트」 눈썹은 두지 않는다. 인라인 `style` 로 테두리·바탕을 주지 않는다.
- `CheckoutForm.tsx`: `Props` 에 `screen?: { messages: OpenStepCheckoutMessages; foldMessages: CheckoutFoldMessages }` 를 더한다. `sale`·`legacy` 분기에서 `SaleCheckoutForm` 으로도 넘긴다. `LegacyCheckoutForm` 은 `screen` 이 있으면 (a) `getOpenStepCheckoutMessages`·`getCheckoutFoldMessages` 대신 `screen.messages`·`screen.foldMessages` 를 쓴다. (b) 금액 줄과 `minorsNote` 를 그리지 않는다. (c) 맨 아래 줄에서 「취소·환불 정책」 `Link` 를 빼 「이용약관」 하나만 남긴다. 숨은 입력 셋·`LoadingScreen`·`alertNote`(결제 버튼 바로 뒤)·`payButtonAddon` 은 지금 그대로다. `period` 경로와 `screen` 없는 경로는 마크업이 한 글자도 안 바뀐다.
- `SaleCheckoutForm.tsx`: `screen` prop 을 받아 같은 규칙으로 그린다(문구 교체. 금액 줄·`minorsNote`·`TrackOnMount checkout_view`·환불 링크 제외). `CheckoutPayFlow` 에는 `checkoutMessages={screen?.messages ?? getOpenStepCheckoutMessages(locale)}` 와 `foldMessages={screen?.foldMessages ?? getCheckoutFoldMessages(locale)}` 를 넘긴다. `purchase_button_click`(`trackedProduct`)은 그대로 둔다.

**B10**
- `checkout-page.tsx`(서버. 부수 효과는 읽기뿐): `export async function checkoutPageContent(input: { product: PremiumProduct; id: string; locale: AppLocale; now: Date; phase?: 'idle' | 'pending' | 'failed' }): Promise<JSX.Element>`. 순서는 다음과 같다.
  1. 대상 읽기. luck-deep 은 `getReading(id)`(없으면 `notFound()`)·`computeAll(stored.input, FIXED_READING_REFERENCE_TIME)`·`buildLuckReport(readings, locale)` 를 쓴다(결과가 null 이면 그 결과 화면으로 `redirect`). match-deep 은 궁합 페이지가 쓰는 같은 계산(`getMatch`·두 결과·`buildMatchProfile`·`buildMatchReport`. `match/[id]/page.tsx` 98~249행)에서 `detail.axes[0]` 를 쓴다(없으면 `notFound()`).
  2. `reportLocale = locale === 'en' ? 'en' : 'ko'` · `saleContext = await getSaleContext(reportLocale)` · `offer = resolveSaleOffer(saleContext, product)`. `isLocaleClosedOffer(offer)` 면 `notFound()`. `offer.kind === 'unavailable'` 면 `Paywall` 이 그리는 `CheckoutUnavailable`(같은 props) 한 구획만 그린다.
  3. `getReportView(product, id, undefined, reportLocale)` 가 `pre_open`·`opened` 면 `redirect(publicPath(locale, '/result/' + id))`(match-deep 은 `'/match/' + id`)를 한다.
  4. `priceLabel = (offer.kind === 'sell' ? formatPriceLine(offer, appLocale) : null) ?? products(locale)[product].priceLabel`. 상품 이름은 `products(locale)[product].name`. `minorNotice = getMessages(locale).ui.paywall.minorsNote`. 미리보기 글은 `getCheckoutScreenMessages(locale)`. excerpt 는 `<LuckChapterCard chapter={luckReport.chapters[0]} t={ui} plain />` 또는 `<MatchAxisCard axis={...} t={ui} plain />` 다.
  5. `legal = getCheckoutLegalMessages(locale, product, now)`. `foldMessages` 는 ko 면 `{ ...CHECKOUT_FOLD_MESSAGES_KO, foldClose: screenMessages.foldClose, deliveryMethodHeading: screenMessages.foldDeliveryHeading }` 이고 아니면 `getCheckoutFoldMessages(locale)` 다.
  6. `<CheckoutScreen ...><CheckoutForm product={products(locale)[product]} targetId={id} action={unlockReport} live={adapter.live} payerName={defaultPayerName(nickname, owner)} sale={phase === undefined ? offer : undefined} initialPhase={phase} screen={{ messages: legal, foldMessages }} /></CheckoutScreen>` 를 낸다. 개발용 결제 안내(`adapter.notice`)는 `Paywall` 이 폼 위에 그리던 줄이다. 같은 문장·같은 조건(`!live && notice`)으로 폼 위에 그린다. `now` 는 호출자가 넘긴다(함수 안에서 시계를 읽지 않는다).
- 두 route `page.tsx`: `Params` 에 `searchParams` 를 더한다. `product` 쿼리가 `year-deep`·`week-deep` 이면 지금 본문(`canShowPeriodCheckout`·`PeriodCheckoutSection`)을 그대로 실행한다. 그 밖이면 `checkoutPageContent({ product: 'luck-deep' | 'match-deep', id, locale, now: getNow() })` 를 `<main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">` 안에 그린다. `generateMetadata` 의 `robots: { index: false, follow: false }` 를 유지한다(결과·궁합 주소 noindex 규칙).
- `checkout.ts`: `checkoutPageElement(input)` 는 `checkoutPageContent({ ..., now: input.now ?? new Date(), phase: input.phase })` 를 `withI18nProvider(locale, <main>…</main>)` 로 감싼다(레이아웃은 감싸지 않는다. 판정 5). 같은 파일의 나머지 export 와 `CHECKOUT_REQUEST_BASELINE_PATH` 는 그대로다.
- 인수 시험이 모듈 대체하는 것(`@/lib/db`·`next/headers`·`paid-sale-gate`·`i18n/config`)만으로 이 함수가 돌아야 한다. 새 외부 호출이나 환경 값을 더하지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1~10 | static | 각 batch 끝 `gate_verify.sh --base origin/epic/epic-20261104`(설치·`pnpm test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build`) 종료 코드 0. 마지막 batch 뒤 CIC-0001 명령을 순서대로 한 번 더 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V2 | 1, 2, 3, 8, 9, 10 | integration | `integration_test/acceptance/epic-20261104/task1-checkout.test.ts`: TC-015 네 `it`(luck·match × T_OLD·T_NEW) · TC-016 네 `it` · TC-017 일곱 `it` · TC-018 네 `it` · TC-019 두 `it`. 시험 도움 `checkoutPageElement`·`receiptElement` 경유 | `corepack pnpm test integration_test/acceptance/epic-20261104/task1-checkout` 에서 TC-epic-20261104-015·016·017·018·019 가 통과한다(결제 화면 한 덩어리 순서와 접힘 밖 표시, 환불 링크 하나·상자 안 상자 없음, 법 고지 뜻 대조와 해요체, 영수증 청약철회 칸, 동의 판 읽기). |
| V2 | 2 | unit | `legal-editions.test.ts`: `checkoutLegalEditionAt`·`consentEditionAt` 판 시각 경계, `getCheckoutLegalMessages` 로캘 분기, `endsWithHaeyo` 끝 부호 처리 | (같은 V2 문구) 법 고지 뜻 대조와 해요체, 동의 판 읽기 |
| V3 | 6, 7 | widget | `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx`: 관찰자 대역 `fire`(카드 아래 → 위로 지나감 → 다음 행동 진입). 막대 `a` 클릭의 `defaultPrevented` 거짓·네트워크·폼 제출 0건. `IntersectionObserver` 없으면 막대 없음. 03·07 | `corepack pnpm test test/acceptance/epic-20261104/task1-sticky-buy-bar` 에서 TC-epic-20261104-012 가 통과한다(고정 구매 막대 노출·숨김·링크 이동만). |
| V3 | 6 | unit | `checkout-path.test.ts`: 두 상품 × ko·en 주소. `luckDeepCheckoutTarget` 이 같은 주소의 `link` | (같은 V3 문구) 링크 이동만. 카드와 막대가 같은 결제 화면 주소를 연다 |
| V3 | 7 | unit | `sticky-buy-bar-visibility.test.ts`: `bottom` 0·1·-1 과 `isIntersecting` 참 | (같은 V3 문구) 노출·숨김 |
| V4 | 9, 10 | widget | `test/acceptance/epic-20261104/task1-checkout-golden.test.tsx`: 요청 쪽은 `submitCheckoutForTest`(코드 불변). 화면 쪽은 `checkoutPageElement({ phase })` 를 jsdom 에 그려 동의 칸을 비운 채 결제 버튼 비활성·표시 없음을 본다. 실패 phase 에서는 `role="alert"` 하나·`ux.global_launch.04.pay_error`·결제 버튼 비활성 아님을 본다. task V4 의 `[golden]` 은 게이트 값 다섯에 없어 widget 으로 배정했다(골든 JSON 대조 시험이 jsdom 렌더다) | `corepack pnpm test test/acceptance/epic-20261104/task1-checkout-golden` 에서 TC-epic-20261104-020·021 이 통과한다(결제 대행 요청 매개변수와 동의 미체크·실패 표시가 골든과 같다. `baseline: green` 보존). |
| V5 | 1, 9, 10 | static | (a) `rg -n "취소·환불 정책" apps/web/components/checkout apps/web/components/open-step "apps/web/app/[locale]/result/[id]/checkout" "apps/web/app/[locale]/match/[id]/checkout" --glob '!**/__tests__/**'` 0줄(판정 4. `legalClauseFiles.test.ts:165` 제외). (b) `rg -n "border-l-4\|border-l-\[4px\]" apps/web/components/open-step/notice-style.ts` 0줄. (c) `git diff --name-only origin/epic/epic-20261104...HEAD` 의 모든 줄이 `apps/` 로 시작하거나 이 문서 경로(`.planning/epics/epic-20261104/impl/TASK-1.md`)다 | `rg -n "취소·환불 정책" apps/web/components/checkout apps/web/components/open-step apps/web/app/\[locale\]/result/\[id\]/checkout apps/web/app/\[locale\]/match/\[id\]/checkout` 가 0줄이고 `rg -n "border-l-4\|border-l-\[4px\]" apps/web/components/open-step/notice-style.ts` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. |

배정 근거: V2 의 법 고지 뜻 대조와 해요체는 문장 계산(시각 경계·끝 부호)이 있어 `unit` 을 따로 붙였다. 화면에 닿았는지는 `integration` 이 본다. V3 은 막대 판정 계산(`bottom <= 0` 경계)이 있어 `unit` 을 붙이고 관찰자 대역 이벤트는 `widget` 으로 본다. 카드 마크업은 클래스 값을 단언하는 시험을 따로 두지 않는다(디자인 상수 단언 금지. `test-conventions.md` 「쓰지 않는 것」). 대비와 375·1280 첫 화면 확인은 TC-047(device_manual. S5)의 몫이고 이 task V 가 아니다.

## 5. 리스크·트레이드오프

- 리스크: **한 주소에 두 상품군**. 기간 상품 결제(`?product=year-deep|week-deep`)와 luck-deep 결제가 같은 `page.tsx` 에 선다. 쿼리를 못 읽은 호출(링크 오타 등)은 luck-deep 화면이 된다. 대응: 기간 상품 갈래 코드는 한 줄도 고치지 않는다. 기간 상품 계열 기존 시험(`period-checkout`)을 `gate_verify` 가 돌린다.
- 리스크: **상태가 있는 폼에 `screen` 갈래를 더한다**. `CheckoutForm` 호출은 `Paywall`·`PeriodCheckoutSection`·새 `checkout-page.tsx` 셋이고 시험은 `CheckoutForm.redirect.test.tsx` 가 있다. 선택 prop 이라 기존 호출이 안 깨진다. 대응: B9 검증이 `screen` 없는 마크업 불변을 기존 시험으로 확인한다. graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없고 이 세션에서 graphify CLI 와 rebuild 를 못 돌렸다. Grep 으로 caller 를 세었다(`CheckoutForm` 2곳 · `CheckoutPayFlow` 1곳과 시험 2 · `LuckChapterCard` 2곳 · `MatchAxisCard` 2곳 · `PurchaseReceipt` 4곳). 모두 5 이하다.
- 리스크: **`NOTICE_BOX_CLASS` 는 아홉 모듈이 쓴다**(`PeriodCheckoutBlock`·`GroupConfirmDialog`·`JoinForm`·`PreOpenBlock`·`UnconfirmedPaymentNotice`·`PaidNotice`·`NoGroupNotice`·`CheckoutOpenStepBlock`·`OpenStepReport`). caller 가 5 를 넘는다. 호환 전략: export 이름·나머지 토큰·글자 크기를 바꾸지 않고 줄 한 가지만 뺀다. ADR-0029 2.4 가 결과 화면 산 결과 리포트 자리 띠까지 공용으로 정했다. 기간 상품 화면 띠에서 줄이 빠지는 것은 의도된 부수 변화다(PR 본문에 적는다). `border-l` 을 단언하는 시험은 `apps/web`·`test`·`integration_test`·`scripts` 를 Grep 해 없음을 확인했다.
- 리스크: **`Paywall` 쪽 `CheckoutOpenStepBlock` 변화**. B1 의 접힘 안 모양과 동의 칸 모양 변경은 TASK-5 머지 전 결과·궁합 안 결제 구획에도 같이 적용된다. 문구는 옛 판 그대로다. 중간 상태이고 운영 배포는 에픽 전체 한 번이다(ADR-0030). `Paywall` 은 시각으로 판을 고르지 않아 `HAEYO_EDITION_LIVE_AT` 이후에도 옛 판 글을 보인다. 두 화면이 함께 운영에 나가면 안 된다. TASK-5 가 `Paywall` 사용을 걷는 것이 전제다.
- 리스크: **미성년자 안내와 상품 문장의 말투**. `ui.paywall.minorsNote` 와 `products` 문장은 TASK-4 가 해요체로 고친다. 이 task 는 키를 그대로 읽는다. TASK-4 머지 전에는 합니다체가 나온다. 이 task 시험은 법 고지 다섯 글만 본다.
- 리스크: **다른 언어 영수증 문장**. 일곱 언어는 꺼져 있어 노출은 없다. 검수 없는 번역이 사전에 남는다. 대응: 디자이너 확인 요청을 PR 본문에 옮긴다. 확인 뒤 문장만 고치는 후속 PR 이 가능하다.
- 리스크: **결제 성공 뒤 이동**. 결제 화면이 별도 주소가 되었다. 성공 뒤 서버 액션 `revalidatePath` 가 현재 route 를 다시 그리고 route 가 「산 대상이면 `redirect`」 로 결과 화면에 돌려보낸다고 가정했다. 모바일 복귀는 기존 `/api/payment/return/...` 가 결과·궁합 화면으로 보낸다. 대응: 개발 서버 연기 테스트(`node scripts/smoke.mjs`)와 workerd 프리뷰에서 한 번 확인한다. 안 되면 PR 본문에 적는다. 서버 액션 자체는 바꾸지 않는다.
- 리스크: **`now` 를 시험이 넘기는 경로와 운영 `getNow()` 경로**. 둘이 같은 함수(`checkoutPageContent`)를 쓴다. 갈라지는 것은 시계를 읽는 한 줄뿐이다.
- 트레이드오프: 새 결제 폼을 만들지 않고 기존 폼을 재사용해 결제 요청과 동의 기록 경로가 그대로 간다(TC-020·021 `baseline: green` 보존). 대신 폼에 선택 prop 이 하나 늘고 폼이 접힘부터 감싼다(ADR 문장보다 넓다).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit)`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree 75f66cc6)<br>V2 미충족(not-yet) · integration `task1-checkout.test.ts` 실행 22건 모두 red — 실패 원인은 B2(판 표 빈 값)·B3(영수증 상수)·B10(`checkoutPageElement` 스텁)이라 B10 뒤 판정. 이 batch 몫(접힘 안 상자 없음·제한 사실 띠)은 unit 시험으로 확인<br>V5 (b) 충족 · static `notice-style.ts` 에서 `border-l-4\|border-l-[4px]` 0줄. (a) `components/open-step`(`__tests__` 제외) 「취소·환불 정책」 0줄, 나머지 경로는 B9·B10 몫<br>배정 밖 회귀: 인수 골든 넷이 옛 띠·접힘 클래스(`rounded-r-xl border-l-4 …`, 접힘 안 띠 칸)를 글자 그대로 담아 이 batch 로 red — `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`(TC-result-expectation-gap-008 unpurchased·locked), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010 result·match). QA 소유라 고치지 않았고 골든 재추출이 필요하다(계획 5절은 `border-l` 단언 시험이 없다고 적었으나 골든 HTML 은 세지 않았다) | skip: worktree 에 `graphify-out/graph.json` 이 없고 MCP 는 worktree 훅이 막음. 대신 파일 단위로 셌다. `NOTICE_BOX_CLASS` 값만 바꿈(이름·export 그대로) caller 9개 모듈 + 시험 1(호환: 줄 한 가지만 빠짐, 수정 필요 caller 0). `CheckoutOpenStepBlock` 의 `buyerFields`·`statusSlot` 은 이미 있던 prop 이고 넘기는 caller 0(`CheckoutForm` 의 `buyerFields` 는 지역 변수를 `children` 으로 넘김) | 판별자: 접힘 본문 클래스를 `NOTICE_BOX_CLASS` 로, 두 슬롯 분기를 옛 코드로 임시 교체 → 4건 red(notice-contrast 접힘 1·checkout-wiring 접힘 1·checkout-block-slots 슬롯 2). 복구 뒤 3파일 green | 테스트: notice-contrast.test.ts·checkout-wiring.test.tsx·checkout-block-slots.test.tsx ← V2(TC-016 상자 판정·TC-015 형제 순서) — 케이스 6개(새로 쓰거나 고친 것) / 경계값 1(대비 4.5:1)·판정 순서 2(`buyerFields`·`statusSlot` 이 옛 칸보다 앞섬)·화면 동작 0·못 댄 것 3(접힘 안 면 없음 둘·제한 사실 띠 클래스 하나)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개. 계획은 슬롯 `it` 하나였으나 결과가 둘(구매자 칸 위치·상태 표시 위치)이라 둘로 나눴다. 클래스 단언 셋은 계획 B1 지시와 TC-016 상자 판정을 게이트 안에서 미리 보려는 것이라 남겼다. 다만 결함 종류를 못 대고, notice-contrast 접힘 시험과 checkout-wiring 접힘 시험은 같은 변이에 함께 red 라 역변이로는 겹친다 — 리뷰 판단 대상<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree f72b7173)<br>V2 충족(unit 몫) · unit `components/open-step/__tests__/legal-editions.test.ts` 8건 green, `test-support/__tests__/adr-0029-exports.test.ts` green<br>V2 미충족(not-yet, integration 몫) · integration `task1-checkout.test.ts` 에서 TC-017 판 표 넷(짝 열 개·keep·제공 방법 낱말·해요체)과 TC-019 둘째(옛 동의 픽스처 판·판 표 모양) 통과. TC-017 화면 넷과 TC-019 첫째는 `checkoutPageElement` 스텁(B10)에서 `notice_fold`·`consent_label` 을 못 찾아 red — B10 뒤 판정 | skip: worktree 에 `graphify-out/graph.json` 이 없고 MCP 는 worktree 훅이 막음. export 이름·시그니처는 그대로이고 스텁 몸체와 상수 값만 채움. 파일 단위 caller: 운영 `lib/receipt.ts` 1 + 단위 시험 2 + 인수 시험·도움 6 | 판별자: 판 고르기 `<=` 를 `<` 로, 로캘 갈래를 모든 로캘이 판 표를 타게, 끝 부호 떼기를 빼게 임시 교체 → 5건 red(시행 시각 같음·동의 경계·ko 해요체·en 첫 판·해요체 참). 복구 뒤 green | 테스트: legal-editions.test.ts ← V2 — 케이스 8개 / 경계값 5(시행 시각 같음·1ms 전·동의 경계 한 쌍·해요체 참·해요체 거짓)·null 빈값 1(고를 판 없는 이른 시각 → 첫 판)·판정 순서 2(로캘 갈래가 판 고르기보다 먼저: ko·en)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V2·결함 종류 대응. 계획 목록에 ko 해요체 한 건을 더했다 — en 시험만 있으면 시각을 무시하는 변이를 못 잡아 양성 대조로 뒀다. 동의 경계는 같은 함수의 양옆 한 쌍이라 한 시험에 뒀다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree 2e22dd75)<br>V2 충족(TC-018 몫) · integration `task1-checkout.test.ts -t TC-epic-20261104-018` 네 `it`(luck·match × 열기 전·연 뒤) green. 단위 `lib/__tests__/receipt.test.ts`·`components/premium/__tests__/purchase-receipt.test.tsx` 는 `--only` 래퍼로 green. TC-015·016·017 화면·019 는 B10 뒤 판정(not-yet)<br>배정 밖 회귀: `test/acceptance/open-to-unlock/contract-screen.test.tsx` TC-open-to-unlock-052 가 영수증 제공 방법 칸을 옛 합니다체 문장(`UXDR_0003.contract.deliveryMethod`, 「보이며 … 열립니다 … 시작됩니다」)과 글자 그대로 견줘 red. 계획 B3 대로 ko 영수증이 `RECEIPT_DELIVERY_METHOD_KO`(해요체)를 그려서 생긴 의도된 차이다. QA 소유라 고치지 않았고 기대값 갱신이 필요하다<br>화면 확인: 개발 서버로 띄우지 않았다. 영수증은 결제를 끝낸 결과의 소유자에게만 보여 합성 구매 기록이 필요하다. 이 batch 는 칸 순서·클래스를 바꾸지 않고 `data-ux-key` 두 개와 ko 문장 두 줄만 바꿨다. `ui_lint` 에서 이 batch 파일 위반 0(기존 파일 위반은 그대로) | skip: worktree 에 `graphify-out/graph.json` 이 없고 MCP 는 worktree 훅이 막음. export 이름·시그니처·props 는 그대로이고 `RECEIPT_DELIVERY_METHOD_KO` 값과 `receiptFields` 의 ko 갈래, `receiptElement` 스텁 몸체만 바꿨다. 파일 단위 caller: `receiptFields` 운영 2(`receiptForOwner`·결과·궁합 페이지 경유) + 시험 도움 1, `PurchaseReceipt` 4곳(계획 5절 셈), `receiptElement` 인수 시험 1 | 판별자 1: `receiptFields` 의 청약철회 갈래를 옛 `ui.paywall.withdrawalNote` 로 임시 교체 → 단위 2건 red(receipt.test ko 줄·purchase-receipt 일곱 줄 값)와 TC-018 네 건 red. 판별자 2: `PurchaseReceipt` 제공 방법 칸을 옛 `getOpenStepContractMessages(locale)` 로 임시 교체 → TC-018·단위 시험 모두 green(이 칸을 새 문장으로 보는 시험이 없다. 반대 방향으로 TC-052 가 옛 문장을 단언한다). 복구 뒤 green | 테스트: receipt.test.ts·purchase-receipt.test.tsx ← V2 — 케이스 2개(새로 쓴 것 0, ko 기대값만 옮김) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 · 못 댄 것 2(로캘 갈래의 ko 값)<br>테스트 이름: 제목을 새로 쓰거나 고치지 않음(대조 0개)<br>케이스 판단: 시나리오 2개 = 케이스 2개. 계획 B3 지시대로 기존 두 `it` 의 ko 기대값만 두 상수로 옮겼다. 새 판정은 ko·그 밖 로캘 두 갈래뿐이고 en 갈래는 기존 「영어 USD 영수증」 시험이 그대로 본다. 영수증 화면의 ko 제공 방법 문장은 단위·인수 어느 쪽도 새 문장으로 단언하지 않는다 — 리뷰 판단 대상<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree 331debc3). 문구 키 짝 검사 `scripts/i18n/check-locale.test.mjs` 와 `lib/__tests__/receipt.test.ts`(en 영수증 한글 없음 줄)를 `--only` 로 따로 한 번 더 돌려 green<br>이 batch 에 배정된 V2~V5 행 없음(매핑 표 V2 는 1·2·3·8·9·10)<br>문장: en 은 계획 B4·B5 의 S4a 결정 문장 글자 그대로. ja·zh-hans·zh-hant 는 같은 뜻(열기 전 결제 확인 다음 날을 1일로 세어 7일째 23:59:59 KST 까지 전액 환불 요청, 연 뒤 단순 변심 환불 불가)으로 옮겼다. 숫자 띄어쓰기는 각 파일의 이웃 줄(`minorsNote`)을 따랐다(zh-hant 띄움, ja·zh-hans 붙임) | skip: JSON 사전 값 한 줄씩만 바꿈. export 심볼 변경 없음 | 미실행: 사전 값만 바꿔 되돌릴 판정이 없다 | 테스트: 미작성 — 문구 값만 바꿨고 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다. 키 짝·자리 표시·한글 잔류는 기존 `check-locale.test.mjs` 가 본다<br>테스트 이름: 새로 쓰거나 고친 제목 없음(대조 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 는 주석·테스트 이름을 더하거나 고치지 않음 |
| 5 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree cafcc152). 문구 키 짝 검사 `scripts/i18n/check-locale.test.mjs` 는 그 안의 `test` 단계에서 돌았다<br>이 batch 에 배정된 V2~V5 행 없음(매핑 표 V2 는 1·2·3·8·9·10)<br>문장: th·ar·vi·id 를 batch 4 와 같은 뜻으로 옮겼다. 말투는 각 파일의 이웃 줄을 따랐다(id 는 `kamu`, vi 는 `bạn`, th 는 `คุณ`). 숫자와 시각(7·1·23:59:59)은 아라비아 숫자 그대로다 | skip: JSON 사전 값 한 줄씩만 바꿈. export 심볼 변경 없음 | 미실행: 사전 값만 바꿔 되돌릴 판정이 없다 | 테스트: 미작성 — 문구 값만 바꿨고 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않았다. 키 짝·자리 표시·한글 잔류는 기존 `check-locale.test.mjs` 가 본다<br>테스트 이름: 새로 쓰거나 고친 제목 없음(대조 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 이 batch 는 주석·테스트 이름을 더하거나 고치지 않음 |
| 6 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree cac4eb42)<br>V3 충족(unit 몫) · unit `components/premium/__tests__/checkout-path.test.ts` 4건 green, `test-support/__tests__/adr-0029-exports.test.ts`(i18n 키 줄) green — 두 파일 `--only` 래퍼<br>V3 미충족(not-yet, widget 몫) · widget `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx` 2건 red. 머리 단언 `assertGuideCardCopy`(ko 「미리보기 보고 열기」·en 「Preview and unlock」)는 통과하고 151행 `03·07.sticky_buy_bar` 를 못 찾아 실패한다 — 막대 몸체는 B7 몫<br>문구: ko `previewDesc` 는 인수 시험 문구 표(`integration_test/acceptance/epic-20261104/support/copy.ts` `CHECKOUT_COPY.previewDesc`)와 같은 글자다 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없다. 시그니처는 그대로이고 스텁 몸체만 채웠다. 파일 단위 caller: `premiumCheckoutPath` 운영 1(`luck-deep-checkout-target.ts`)·단위 1·인수 2, `luckDeepCheckoutTarget` 단위 1·인수 시험 쪽만, `getCheckoutScreenMessages` 새 export 라 caller 0 | 판별자: `premiumCheckoutPath` 의 match-deep 갈래를 `/result/` 로, 로캘을 `ko` 고정으로 임시 교체 → 3건 red(match-deep ko·영어 두 상품·luck-deep 진입 링크). 바르게 남은 luck-deep ko 1건은 green. 복구 뒤 green | 테스트: checkout-path.test.ts ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4(링크 목적지: 상품 갈래 둘·로캘 접두·진입 대상)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3·화면 동작 대응. 기대값은 구현 함수를 다시 부르지 않고 주소 글자로 적었다. `getCheckoutScreenMessages` 는 사전 값을 그대로 옮기는 getter 라 시험하지 않았다(값 대조는 B10 인수 시험 몫)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree edc76489). 첫 회차는 `lib/__tests__/uiTokens.test.ts`(화면 소스가 공용 카드 조합을 직접 적지 않는다)가 `PurchaseGuideCard.tsx` 의 카드 클래스 글자를 잡아 red — `components/ui.ts` 의 `card` 를 가져다 쓰게 고친 뒤 green<br>V3 충족(widget 몫) · widget `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx` 2건(03·07) green — 카드 아래·위로 지나감·다음 행동 진입, 막대 `a` 클릭 `defaultPrevented` 거짓·네트워크 0·폼 제출 0, 관찰자 없으면 막대 없음<br>V3 충족(unit 몫) · unit `components/premium/__tests__/sticky-buy-bar-visibility.test.ts` 4건 green(`--only` 래퍼)<br>화면 확인: 개발 서버로 띄우지 않았다. 안내 카드와 고정 막대는 아직 어느 화면에도 놓이지 않았다(결과·궁합 화면 배치는 TASK-5). `ui_lint` 에서 이 batch 파일 위반 0(기존 파일 위반은 그대로). 색은 `var(--color-*)` 만 쓰고 버튼 글자 gold-soft(card 위 7.52:1·ink-soft 위 6.54:1)·테두리 gold(card 위 5.24:1·ink-soft 위 4.56:1)로 DESIGN.md 사본 대비표 안에서 골랐다. 그림자·그라데이션·움직임 없음 | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없다. `PurchaseGuideCardProps`·`StickyBuyBarProps` 는 그대로이고 스텁 몸체만 채웠다. 새 export `epicUxKey`·`isCardPassedAbove` 는 caller 가 이 batch 파일뿐이다 | 판별자 1: `isCardPassedAbove` 를 `bottom < 0` 하나로 임시 교체 → 단위 2건 red(아래 끝이 딱 닿음·화면에 걸침). 판별자 2: `StickyBuyBar` 숨김 조건에서 다음 행동 진입을 임시로 뺌 → 인수 2건 red(「다음 행동이 들어오면 막대가 다시 숨는다」). 복구 뒤 둘 다 green | 테스트: sticky-buy-bar-visibility.test.ts ← V3 — 케이스 4개 / 경계값 3(아래 끝 0·1·-1)·판정 순서 1(화면에 걸침이 위치보다 먼저)·단위 변환 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3·결함 종류 대응. 0·-1 은 같은 방향 둘이지만 `bottom === 0` 변이는 -1 만 잡아 남겼다. 막대 보임·숨김·링크 이동은 QA 소유 인수 시험이 jsdom 에서 보므로 따로 위젯 시험을 두지 않았다<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족 · static `gate_verify.sh --base f95eac4d`(설치·test·typecheck·lint·build 5개 green, tree 9377ed91). 첫 회차에 `components/global-launch/__tests__/offer-area-pages.test.tsx` 한 건이 `Unexpected end of JSON input` 으로 red — 그 파일만 `--only` 로 단독 재실행해 green, 같은 tree 로 전체 게이트를 다시 돌려 5개 green(AGENTS.md 「검증」의 파일 저장소 간헐 실패 모양)<br>V2 미충족(not-yet, integration 몫) · TC-016 상자 판정은 `plain` 을 넘기는 첫 호출(B10 `checkout-page.tsx`)과 `checkoutPageElement`(B10) 뒤에 판정한다. 이 batch 에서는 두 파일의 `bg-`·`border` 클래스가 모두 `plain` 거짓 갈래에만 남았음을 파일 Grep 으로 확인했다(`boxed.ts` 의 `isBoxedElement` 가 세는 클래스 기준)<br>기존 호출 불변: `plain` 기본값 거짓에서 클래스 글자가 바뀌지 않는다. 운영 호출 넷(`result/[id]/page.tsx:444`·`match/[id]/page.tsx:274`·`PremiumReports.tsx:55·113`)은 `plain` 을 넘기지 않는다<br>화면 확인: 개발 서버로 띄우지 않았다. `plain` 모양은 아직 그리는 화면이 없다(B10 결제 화면이 첫 사용처) | skip: worktree 에 `.planning/graphify-out/graph.json` 이 없다. 두 export 컴포넌트에 선택 prop `plain` 을 더했다(기본 거짓, 호환). 파일 단위 caller: `LuckChapterCard` 2(`result/[id]/page.tsx`·`PremiumReports.tsx`), `MatchAxisCard` 2(`match/[id]/page.tsx`·`PremiumReports.tsx`). 수정이 필요한 caller 0 | 미실행: `plain` 을 넘기는 호출과 그것을 그리는 시험이 아직 없다. 판별은 B10 뒤 TC-016 `boxedNesting` 이 맡는다 | 테스트: 미작성 — 이 batch 는 선택 prop 에 따라 클래스 글자만 고르고 결함 종류 다섯 중 어느 판정도 새로 쓰지 않았다. 클래스 값 단언은 디자인 상수 단언이라 쓰지 않는다(계획 4절 배정 근거). 상자 안 상자가 없다는 동작은 QA 소유 TC-016 이 결제 화면 전체에서 본다<br>테스트 이름: 새로 쓰거나 고친 제목 없음(대조 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | | | | |
| 10 | | | | |

## N. Notes

- 착수 지점: f95eac4d
- 인수 시험이 단언하는 것(batch 설계에 반영한 근거): `task1-checkout.test.ts` 는 `checkoutPageElement` 를 `renderStreamDocument`(스트리밍 렌더)로 읽는다. Key 일곱 개가 한 개씩 있고 `04.checkout_block` 안이며 문서 순서가 맞는지 본다. `restriction_sentence`·`consent_label`·`pay_button` 이 같은 부모의 이웃 형제인지도 본다(TC-015). 상자 판정(`isBoxedElement`·`boxedNesting`)이 렌더한 `restriction_sentence` 와 `04.preview_card` 에서 참이어야 하고 `body` 전체에 상자 안 상자가 0이어야 한다. 그래서 B8 의 `plain` 이 필수다(TC-016). `assertLegalCopy`(`support/copy-heads.ts`)는 `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO` 두 상품과 `RECEIPT_WITHDRAWAL_KO` 를 글자 그대로 견준다. match-deep 누구나 열기는 끝 「요.」·`LEGAL_NOTICE_PAIRS_KO` 행·`keep` 포함을 본다(B2·B3). TC-019 는 `consentEditionAt` 과 판 표 모양(오름차순·오프셋 ISO)을 본다. 골든 시험은 phase 렌더에서 `pay_button` 키를 기다려 찾는다. 표시 요소는 `role="alert"`·`role="status"`·`aria-live` 가 붙은 것만 센다. 그래서 idle 렌더에는 그런 요소가 없어야 하고 실패 phase 에는 하나여야 한다(미리보기·접힘·`TrackOnMount` 에 그런 속성을 두지 않는다).
- 시험이 읽는 Key: `ux.epic_20261104.04.{checkout_block,product_info,preview_card,price}` · `ux.epic_20261104.05.{withdrawal_label,withdrawal_text}` · `ux.epic_20261104.03|07.{guide_card,guide_button,guide_price,sticky_buy_bar,sticky_buy_button}` · 기존 `ux.epic_20261102.04.*`·`ux.open_to_unlock.04.*`. 철자는 `integration_test/acceptance/epic-20261104/support/keys.ts` 와 시험 파일을 따른다.
- 워커 주의: (1) 인수 시험이 요구하는 시험 도움 심볼이 이 plan 의 시그니처와 다르면 시험을 고치지 말고 plan 을 따른 뒤 차이를 보고한다(QA 소유). (2) `apps/web/node_modules/next/dist/docs/` 의 `redirect`·`notFound`·`searchParams`(Promise) 안내를 먼저 읽는다. (3) `now` 는 서버에서 클라이언트 폼으로 넘기지 않는다(폼은 판이 정해진 문구만 받는다). (4) 렌더 중 `Date`·`crypto.randomUUID` 를 쓰지 않는다. (5) 결제 화면 route 의 `params` 는 Promise 라 `await` 한다. (6) 한자(CJK)를 한글과 섞지 않는다.
- 이 세션에서 하지 못한 것: graphify 호출은 5절 사유로 skip 했다. `verify_gate_mapping.py` 결과는 작성 직후 마지막 줄을 반환 보고에 적는다.
