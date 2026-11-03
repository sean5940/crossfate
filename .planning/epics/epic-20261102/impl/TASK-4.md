<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-4
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 결제 화면이 청약철회 안내를 두 문장으로 나눠 제한 사실 문장과 동의 칸을 결제 버튼 바로 앞 접힘 밖에 두고 나머지 안내를 접힌 결제 전 안내와 환불 정책 링크로 보낸다

## 판정 요약

- 만드는 것: 결제 화면의 문서 순서를 `notice_fold`(접힌 결제 전 안내) → `refund_link` → `restriction_sentence` → `consent_label` → `pay_button` 로 바꾼다. `checkout-messages.ts` 의 빈 스텁(접힘 문구·`splitWithdrawalNotice`·제한 사실 문장·접힌 문장 목록)을 채운다. `CheckoutNoticeFold` 스텁에는 접고 펴는 동작을 넣는다. 청약철회 안내는 마지막 `'. '` 에서 둘로 나눈다. 앞 문장은 접힘 안에 두고 둘째 문장은 접힘 밖 띠 칸에 둔다. 문구 값은 새로 쓰지 않는다.
- 지금 판정할 것:
  1. 결제 진행·실패 표시를 이 에픽 전 결제 화면(`LegacyCheckoutForm`)에서 옮긴다. TC-013 은 `phase: pending|failed` 로 `checkoutScreenElement` 를 그린다. 이 진입점은 `LegacyCheckoutForm` 으로 간다. 거기에는 `ux.global_launch.04.pay_progress`·`pay_error` Key 가 없다. 진행 줄은 버튼 아래에 있고 실패 안내는 동의 칸과 버튼 사이에 있다. 시험은 진행 표시가 버튼 안이고 실패 표시가 버튼 뒤이기를 기대한다(`integration_test/acceptance/epic-20261102/checkout-layout.test.ts` 129~137행). 그래서 진행 줄을 `payButtonAddon` 으로 실패 안내를 `afterPayButton` 으로 옮기고 두 Key 를 단다. 글과 나타나는 때는 그대로다. 이 방향은 ADR-0023 2.4 의 「결제 버튼 뒤로 옮긴다」 와 같다. 다만 기존 단위 시험 `checkout-wiring.test.tsx` 의 세 단언("버튼 글은 그대로" 근처 진행 줄 위치·구매자 칸 위치·실패 안내 위치)과 어긋난다. task 는 이 시험의 고침을 말하지 않았다(미결 사안 1).
  2. 구매자 정보 칸(`betweenConsentAndPay`)의 자리를 옮긴다. 지금 `CheckoutOpenStepBlock` 은 `children` 을 동의 칸과 결제 버튼 사이에 그린다. TC-013 은 `label.previousElementSibling === sentence` 와 `pay.previousElementSibling === label` 을 요구한다. 그래서 `children` 을 `refund_link` 뒤 `restriction_sentence` 앞으로 옮긴다. task 범위의 「셋 사이에 다른 요소가 없다」 를 따른 결과다. 구매자 입력이 법정 문장보다 위에 온다.
  3. 영어 결제 화면의 접힘 문구가 없다. `CHECKOUT_FOLD_MESSAGES_KO` 값만 정해져 있다(TASK-1 5절). 영어 값은 어느 문서에도 없다. task 와 ADR 은 「없는 로캘은 ko」 로 정했다. 영어 결제 화면의 접힘 단추와 환불 링크 글이 한국어로 나간다. 기본은 task 대로 두고 영어 값은 쓰지 않는다. 새 사용자 노출 문구는 기획 결정이기 때문이다(미결 사안 2).
  4. `apps/web/messages/<locale>.json` 이 이 저장소에 없다. 열어보기 결제 문구 사전은 `apps/web/i18n/open-step-checkout.json`(`ko.openStepCheckout`)이다. `checkoutFold` 를 이 파일의 `ko` 아래 형제 키로 더한다. task 의 경로와 다르다.
  5. `paySlot`(판매 불가 안내) 상태에서도 접힘·환불 링크·제한 사실 문장은 그린다. 청약철회 안내 둘째 문장이 화면에서 빠지지 않게 하려는 가정이다. 이 상태에서 `children` 은 그리지 않는다.
  6. (batch 3 가정) 열어보기 블록 두 호출(`CheckoutForm`·`SaleCheckoutForm`)의 `refundPolicyHref` 는 `publicPath(toAppLocale(locale), "/legal/refund")` 로 넘긴다. TC-014 가 `publicPath` 형태를 기대한다. 클라이언트 컴포넌트가 서버 쪽 `REFUND_POLICY_SLUG` 를 가져오지 않도록 slug 는 리터럴이다. en 은 `/en/legal/refund` 로 `app/[locale]/legal/[slug]` 에 실재한다(`legalHref("en", "refund")` 와 같은 주소).
- 남은 위험: (a) 결제 화면 법정 문구 배치를 바꾸는 high risk task 다. (b) 미결 사안 1 이 풀리지 않으면 단위 시험 두 파일을 고쳐야 한다. non-goal 의 「테스트 파일」 에 걸린다. (c) V4 의 서명(`sdlc sign`)은 S5 에서 한다. 이 task 는 실행 결과 요약 준비까지다. V4 의 device 표기는 기계 게이트가 아니어서 이 문서에서는 integration·widget 으로 나눠 배정했다. (d) 영어 화면에 한국어 접힘 단추가 나간다. (e) 문서 작성 중 `verify_gate_mapping.py` 를 돌리지 못했다(Bash 거부). graphify 도 worktree 에 graph.json 이 없어 못 썼다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. 결제 진행·실패 표시와 구매자 정보 칸을 옮기면 기존 단위 시험 `checkout-wiring.test.tsx`(3건)와 `checkout-block-slots.test.tsx`(순서 목록 1건)가 어긋난다. 인수 시험은 아니고 같은 폴더의 단위 시험이다 | 오케스트레이터(무인 모드면 기본 채택) | 기본은 두 단위 시험을 새 배치에 맞게 고친다(batch 2·3 포함 파일). 거부하면 TC-013 의 pending·failed 단언을 만족할 수 없다 |
| 2. 영어 결제 화면의 접힘 단추·소제목·환불 링크 글 | 기획(TASK-1 5절은 ko 정본만 정의) | 기본은 `getCheckoutFoldMessages` 가 영어에도 ko 값을 돌려준다. 영어 값이 정해지면 `i18n/open-step-checkout.json` 에 `en.checkoutFold` 만 더하면 된다 |

## 1. 가정·전제

- A1: `CheckoutForm.tsx`(337~345행)와 `SaleCheckoutForm.tsx`(170~175행)는 이미 `foldMessages={getCheckoutFoldMessages(locale)}` 와 `refundPolicyHref={saleLegalHref(…, "refund")}` 를 넘긴다. TASK-0a 가 붙였다. `CheckoutPayFlow.tsx` 도 두 props 를 받아 블록에 넘긴다. 이 task 는 배선을 새로 만들지 않고 값과 렌더만 채운다. `saleLegalHref("ko", "refund")` 는 `localePath("ko", "/legal/refund")` 라서 `publicPath("ko", "/legal/refund")` 와 같은 `/legal/refund` 가 된다(`public-path.ts`: 기본 로캘은 접두어가 없다). 환불 정책 slug 상수는 `REFUND_POLICY_SLUG = "refund"`(`refund-policy-page.tsx` 18행)다. 워커는 batch 3 에서 두 주소가 같은지 TC-014 로 확인한다.
- A2: 컨테이너 대안은 해당 없음. 새 화면이나 모달이 아니라 결제 화면 안의 요소 순서와 접힘이다. 결제 화면은 이미 별도 주소(`result/[id]/checkout` 등)다. 접힘은 `details` 가 아니라 `button + div[hidden]` 로 한다. 시험이 `aria-controls` 와 `body.hidden` 을 요구한다.
- A3: 접힘 본문은 처음 서버 HTML 에 들어 있고 `hidden` 속성만 바꾼다. `useState` 만 쓰며 `fetch`·라우터·서버 액션은 부르지 않는다(TC-016).
- A4: 접기 단추의 꺾쇠는 글자가 아니라 SVG 나 CSS 모양으로 그리고 `aria-hidden` 을 단다. 시험이 `toggle.textContent` 를 문구와 글자 그대로 견주기 때문이다(`notice-fold.test.tsx` 108·114행).
- A5: `splitWithdrawalNotice` 는 블록 안에서 현재 로캘의 `messages.withdrawalNotice` 에 불러 `beforeOpen` 과 `restriction` 을 얻는다. 한 문장짜리 로캘은 던진다. 지금 결제 로캘 ko·en 은 둘 다 두 문장이다(`checkout-messages.ts` 31~44행과 `i18n/open-step-checkout.json`).
- A6: 접힘 소제목은 `headings`(영어 머리말) 값이 비어 있지 않으면 그 값을 쓴다. 비어 있으면 `foldMessages` 값을 쓴다. ko 는 `headings` 가 빈 문자열이라 `foldMessages` 값이 나온다. 영어는 앞 두 소제목이 영어이고 셋째만 ko 로 돌아간다.
- A7: `restriction_sentence` 는 `p` 이고 `NOTICE_BOX_CLASS`(16px 굵기 700 띠 칸, `notice-style.ts`)를 쓴다. 「본문 크기 굵게」 와 같다. 대비 시험 `notice-contrast.test.ts` 가 이 상수를 이미 본다.
- A8: Key 접두어는 `ux.epic_20261102.04.<요소>` 다. 기존 `ux.open_to_unlock.04.*` 는 그대로 쓴다. 에픽 Key 를 만드는 함수를 `ux-key.ts` 에 더한다. 현재 `OpenStepElement` 타입은 open_to_unlock 전용이라 따로 둔다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/open-step/checkout-messages.ts` | 수정 | `CHECKOUT_FOLD_MESSAGES_KO`(사전 값)·`getCheckoutFoldMessages`·`splitWithdrawalNotice`·`CHECKOUT_RESTRICTION_SENTENCE_KO`·`CHECKOUT_FOLDED_SENTENCES_KO` 채움. 스텁의 빈 값 제거. `OPEN_STEP_CHECKOUT_MESSAGES_KO` 와 EN 상수는 건드리지 않음 | qmd, read |
| `apps/web/i18n/open-step-checkout.json` | 수정 | `ko.checkoutFold` 여섯 칸 추가. `openStepCheckout`·`openStepContract` 줄은 바꾸지 않음(앞 객체 닫는 `}` 뒤 쉼표 한 글자만 바뀜) | read |
| `apps/web/components/open-step/CheckoutNoticeFold.tsx` | 수정 | `"use client"` 스텁을 접고 펴는 컴포넌트로 채움 | qmd, read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | 문서 순서 변경. 접힘 안 소제목 셋. `refund_link`. `restriction_sentence`. `children` 위치 이동. `payButtonAddon`·`afterPayButton`·`paySlot`·`consentInputProps` 규칙은 그대로 | qmd, read |
| `apps/web/components/open-step/ux-key.ts` | 수정 | 에픽 Key(`ux.epic_20261102.04.*`)를 만드는 함수 추가 | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | `LegacyCheckoutForm` 의 열어보기 블록 경로에서 진행 표시를 `payButtonAddon`(Key 달고)으로 실패 안내를 `afterPayButton`(Key 달고)으로 넘김. 구매자 정보 칸만 `children` 으로 넘김. 기간 상품(`PeriodCheckoutBlock`) 경로는 그대로 | qmd, read |
| `apps/web/components/global-launch/CheckoutPayFlow.tsx` | 수정(주석만) | 「넘기지 않으면 한국어 스텁 값」 주석을 실제 동작으로 고침. 로직 변경 없음 | read |
| `apps/web/components/open-step/__tests__/checkout-fold-messages.test.ts` | 신규 | 나누기 경계(던지기·합치면 원문)·사전 폴백·접힌 문장 목록 단위 시험 | read |
| `apps/web/components/open-step/__tests__/checkout-notice-fold.test.tsx` | 신규 | 접힘 토글 단위 시험(처음 접힘·클릭·`aria-expanded`·`hidden`) | read |
| `apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx` | 수정 | 순서 목록과 `<h3` 개수 단언을 새 배치에 맞춤(미결 사안 1) | qmd, read |
| `apps/web/components/premium/__tests__/checkout-wiring.test.tsx` | 수정 | 구매자 칸 위치·진행 표시·실패 안내 위치 단언 세 곳을 새 배치에 맞춤(미결 사안 1) | qmd, read |

실재 확인: 위 경로는 신규 두 시험 파일을 뺀 전부를 Read 로 열었다.

시험이 기대하는 계약(인수 시험 원문에서 옮김. 구현의 목표는 이 시험을 green 으로 만드는 것이다):

- 모듈 경로와 export: `@/components/open-step/checkout-messages` 의 `CHECKOUT_FOLD_MESSAGES_KO`·`CHECKOUT_RESTRICTION_SENTENCE_KO`·`CHECKOUT_FOLDED_SENTENCES_KO`·`splitWithdrawalNotice`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`. `@/components/open-step/CheckoutOpenStepBlock` 의 `CheckoutOpenStepBlock`: props 는 `messages`·`foldMessages`·`refundPolicyHref` 이고 나머지는 선택이다. `checkoutScreenElement` 는 `@/components/open-step/__tests__/premium-screens` 에서 그대로 쓴다.
- 문구(`support/copy.ts` 의 `FOLD_COPY`·`RESTRICTION_SENTENCE`): `foldOpen`=「결제 전 안내 더 보기」 `foldClose`=「결제 전 안내 접기」 `deliveryMethodHeading`=「상품 제공 방법」 `withdrawalHeading`=「청약철회 안내」 `anyoneOpensHeading`=「누가 열 수 있나요」 `refundLink`=「환불 정책 보기」. 제한 사실 문장은 「열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.」 다. 글자 그대로 같아야 한다. `assertCopyEqualsAdrConstants(["fold"])` 가 머리 단언이다.
- Key(`data-ux-key`): `ux.epic_20261102.04.notice_fold`(래퍼 `div`) / `…04.notice_toggle`(`button[type=button][aria-expanded][aria-controls]` 이고 글은 foldOpen 또는 foldClose 뿐) / `…04.refund_link`(`a` 이고 `target` 없음 `href` 는 `/legal/refund`) / `…04.restriction_sentence`(`p`). 기존 `ux.open_to_unlock.04.delivery_method`·`withdrawal_notice`·`anyone_opens_notice` 는 접힘 본문 안에 두고 처음 `hidden` 이다. `consent_label`·`consent_checkbox`·`pay_button` 은 접힘 밖이다.
- DOM 관계: `restriction_sentence.nextElementSibling === consent_label` 이고 `consent_label.nextElementSibling === pay_button` 이다(TC-015). TC-013 은 같은 관계를 `previousElementSibling` 으로 본다. 세 요소와 `refund_link` 는 `[hidden]`·`aria-hidden="true"`·닫힌 `details` 안이 아니다. `notice_fold` 의 자손도 아니다. 문서 순서로 `notice_fold` 와 `refund_link` 가 `restriction_sentence` 보다 앞이다. 접힘 본문 id 는 `aria-controls` 값과 같고 `document.getElementById` 로 찾는다.
- 텍스트: ko 에서 `textOfKey(restriction_sentence)` 는 제한 사실 문장이고 `textOfKey(withdrawal_notice)` 는 `beforeOpen` 이다. 소제목은 Key 요소 밖 형제 `h3` 다. `${beforeOpen} ${restriction}` 은 골든 `withdrawal_notice` 와 같다. `splitWithdrawalNotice("마침표가 없는 한 문장")` 은 던진다.
- 진행·실패: `pending` 이면 `ux.global_launch.04.pay_progress` 가 `pay_button` 안에 있다. `failed` 이면 `ux.global_launch.04.pay_error` 가 `pay_button` 밖 뒤에 있다.
- 접힌 문장 목록(TC-014): `CHECKOUT_FOLDED_SENTENCES_KO` 는 골든 `guidance_sentences` 에서 제한 사실 문장을 뺀 목록과 같다. 골든 `checkout-text.<상품>.ko.json` 기준으로 제공 방법 문장 둘 → 청약철회 앞 문장 → 누구나 열기 고지 한 문장 순서다. 나누는 규칙은 「마침표 뒤 공백」 이고 마침표는 남긴다.
- 접힘 밖 글에 접힌 문장이 없어야 한다(`visibleText` 가 `[hidden]`·`aria-hidden`·닫힌 `details` 를 걷어낸다). 동의 칸 문구는 골든 `consent_label` 과 같다.
- 네트워크: 펼침 전후로 `fetch`·XHR `open`·`sendBeacon`·`useRouter` 호출 합이 0이다.

**손대지 말 것**: `OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CHECKOUT_MESSAGES_EN`·`ko.openStepCheckout.*`·`openStepContract.*`·약관·환불 정책 본문. `CheckoutPayFlow` 의 결제 상태 기계(`checkoutPayReducer`·`run`·`payButtonProps`). `consentInputProps` 전달 방식(ADR-0004). `payButtonAddon`·`afterPayButton`·`paySlot` 의 자리. `PeriodCheckoutBlock`(기간 상품). 상품 이름·가격 영역. `checkout_view`·`purchase_button_click`(TASK-5). 쿠키 설정 링크(TASK-6). `apps/web/components/open-step/__tests__/premium-screens.tsx` 와 `integration_test/acceptance/**`·`test/acceptance/**` 전부(인수 시험과 골든).

## 3. Commit 로드맵

검증 명령은 모든 batch 에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 한 줄이다. 테스트 러너를 batch 검증 명령으로 직접 적지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 접힘 문구와 청약철회 나누기 상수 채움 | `apps/web/components/open-step/checkout-messages.ts`, `apps/web/i18n/open-step-checkout.json`, `apps/web/components/open-step/__tests__/checkout-fold-messages.test.ts`(신규) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 경계값 판정(나눌 곳 없으면 던짐)을 새로 쓰므로 새 시험 파일이 있다. TC-017 첫 시험과 머리 단언 `fold` 묶음이 이 batch 로 green |
| 2 | 접힘 컴포넌트와 결제 블록 새 순서 | `apps/web/components/open-step/CheckoutNoticeFold.tsx`, `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`, `apps/web/components/open-step/ux-key.ts`, `apps/web/components/open-step/__tests__/checkout-notice-fold.test.tsx`(신규), `apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 접힘 동작(화면 동작 판정)이라 새 시험 파일을 둔다. TC-015·016·014 green |
| 3 | 진행·실패 표시를 버튼 안·뒤에 Key 와 함께 두고 구매자 칸을 블록 순서에 맞춤 | `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/components/premium/__tests__/checkout-wiring.test.tsx`, `apps/web/components/global-launch/CheckoutPayFlow.tsx`(주석만) | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 화면 동작 판정(진행·실패 위치)이라 기존 시험 `checkout-wiring.test.tsx` 의 단언을 같은 batch 에서 고친다. TC-013·017 green 이고 TC-018·019·020 은 유지 |

각 batch 는 파일 5개 이하이고 시험을 포함해 200줄 안팎이다. batch 2 가 200줄을 넘기면 시험 줄수를 줄인다. 위젯 신설과 그 배치는 같은 batch 에 둔다.

### 구현 요점(워커용)

**batch 1**
- `i18n/open-step-checkout.json` 의 `ko` 아래에 `"checkoutFold": { foldOpen / foldClose / deliveryMethodHeading / withdrawalHeading / anyoneOpensHeading / refundLink }` 를 `openStepContract` 뒤에 더한다. `openStepCheckout` 줄은 건드리지 않는다. 값은 위 계약의 문구 그대로다.
- `OpenStepCheckoutDictionaryEntry` 에 `checkoutFold?: CheckoutFoldMessages` 를 더한다. `CHECKOUT_FOLD_MESSAGES_KO = openStepCheckoutDictionary.ko.checkoutFold`. `getCheckoutFoldMessages(locale)` 는 `Object.hasOwn(DICTIONARY, locale)` 로 확인한 뒤 `entry?.checkoutFold ?? CHECKOUT_FOLD_MESSAGES_KO` 를 돌려준다. `toString` 같은 이름도 안전해야 한다.
- `splitWithdrawalNotice`: `lastIndexOf(". ")` 가 0 이상이면 `beforeOpen = text.slice(0, i + 1)`(마침표 포함)이고 `restriction = text.slice(i + 2)` 다. 못 찾으면 `throw new Error(...)` 한다. 불변식은 `beforeOpen + " " + restriction === text` 다.
- `CHECKOUT_RESTRICTION_SENTENCE_KO = splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice).restriction`.
- `CHECKOUT_FOLDED_SENTENCES_KO = [...sentences(deliveryMethod) 와 beforeOpen 과 ...sentences(anyoneOpensNotice)]` 순서로 만든다. `sentences(text) = text.split(/(?<=\.) /)` 다. 골든 `guidance_sentences`(제한 문장 제외 4건)와 같아야 하므로 새 시험에서 골든 JSON 과 한 번 대조한다.
- 새 시험(`checkout-fold-messages.test.ts`)은 나누기 불변식·던지기·로캘 폴백(`"xx"`·`"toString"`)·접힌 문장 4건·사전과 상수 일치를 본다.

**batch 2**
- `ux-key.ts` 에 `CheckoutFoldElement`(`"notice_fold" | "notice_toggle" | "refund_link" | "restriction_sentence"`)와 `uxKeyCheckoutFold(element)`(`ux.epic_20261102.04.${element}`)를 더한다. 클라이언트 번들에 실리는 모듈이라 서버 전용 import 는 금지다.
- `CheckoutNoticeFold`: `const [open, setOpen] = useState(false)` 와 `const bodyId = useId()` 를 쓴다. 래퍼 `div[data-ux-key=notice_fold]` 안에 `button type="button" aria-expanded={open} aria-controls={bodyId} data-ux-key=notice_toggle` 을 둔다. 글은 `open ? messages.foldClose : messages.foldOpen` 이고 꺾쇠는 `aria-hidden` SVG 다. 눌림 높이는 44px 이상(`min-h-11`)으로 한다. 이어서 `div id={bodyId} hidden={!open}` 안에 `children` 을 둔다. 폼 안에 있으므로 `type="button"` 이 필수다(제출 방지). 핸들러는 `setOpen` 뿐이다.
- `CheckoutOpenStepBlock`: `const { beforeOpen, restriction } = splitWithdrawalNotice(messages.withdrawalNotice)` 를 쓴다. 렌더 순서는 다음과 같다. `<CheckoutNoticeFold messages={foldMessages}>`(본문: h3 + delivery_method `p` → h3 + withdrawal_notice `div`(beforeOpen 과 `NOTICE_BOX_CLASS`) → h3 + anyone_opens_notice `div`) → `<a data-ux-key=refund_link href={refundPolicyHref}>` → `{children}` → `<p data-ux-key=restriction_sentence className={NOTICE_BOX_CLASS …}>` → `label.consent_label` → `button.pay_button` → `afterPayButton`. `paySlot` 이 있으면 `label` 과 `button` 자리를 `paySlot` 이 대신한다. 이때 `children`·`payButtonAddon`·`afterPayButton` 은 그리지 않는다. 소제목은 `headings?.xxx || foldMessages.xxx`(A6)다. 접힘 밖 요소에는 `hidden`·`aria-hidden`·`details` 를 쓰지 않는다. `data-ux-key` 말고 `data-*` 는 달지 않는다(ADR-0004). `refund_link` 에는 `target`·`rel` 을 달지 않는다.
- `checkout-block-slots.test.tsx` 는 키 순서 목록을 새 순서(`notice_fold` / `notice_toggle` / `delivery_method` / `withdrawal_notice` / `anyone_opens_notice` / `refund_link` / `restriction_sentence` / `consent_label` / `consent_checkbox` / `pay_button`)로 고친다. `<h3` 개수 단언도 접힘 소제목 셋에 맞춘다. 정확한 값은 코드를 보고 맞춘다.

**batch 3**
- `LegacyCheckoutForm` 의 `betweenConsentAndPay` 를 둘로 나눈다. 구매자 정보 칸(`live` 블록)만 열어보기 블록의 `children` 으로 넘긴다. 실패 안내 `<p role="alert">` 는 `afterPayButton` 으로 넘기고 `data-ux-key={uxKeyGL("04","pay_error")}` 를 단다(`ref={alertRef}`·클래스·글은 그대로). `busyMessage` 는 `payButtonAddon` 으로 `<span role="status" data-ux-key={uxKeyGL("04","pay_progress")} className="ml-2 …">` 를 넘긴다. 폼 끝의 `{busyMessage && <p role="status" …>}` 줄은 열어보기 경로에서만 뺀다. `period` 경로는 지금 그대로 둔다(`betweenConsentAndPay` 전체를 `children` 으로 넘기고 아래 `busyMessage` 줄도 유지). `uxKeyGL` 은 `../global-launch/ux-key` 에서 가져온다.
- `checkout-wiring.test.tsx`: 구매자 칸 단언(134~145행)은 「동의 칸 앞 접힘 뒤」 로 고친다. 실패 안내(147~154행)는 「결제 버튼 뒤」 로 고친다. 진행 표시(117~124행)는 「결제 버튼 안」 으로 고친다. 새 단언은 Key 와 문구 상수에서 나온 값만 쓴다.
- `CheckoutPayFlow.tsx` 의 36~39행 주석 두 줄만 바꾼다. `foldMessages` 를 넘기지 않으면 `CHECKOUT_FOLD_MESSAGES_KO` 를 쓰고 `refundPolicyHref` 는 빈 문자열이라고 사실대로 적는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | integration | `integration_test/acceptance/epic-20261102/checkout-layout.test.ts` 의 TC-013(로케일 × 상품 × idle·pending·failed 마다 `restriction_sentence`→`consent_label`→`pay_button` 이웃·접힘 밖·진행은 버튼 안·실패는 버튼 뒤)과 TC-017 둘(나눈 둘째 문장이 `CHECKOUT_RESTRICTION_SENTENCE_KO` 와 같음·화면에서 두 요소를 이으면 골든) | `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-013(로케일·상품·세 단계마다 `restriction_sentence`→`consent_label`→`pay_button` 이웃, 접힘 밖, 진행 표시는 버튼 안·실패 표시는 버튼 뒤)과 TC-epic-20261102-017(나눈 둘째 문장 = 제한 사실 문장 = `CHECKOUT_RESTRICTION_SENTENCE_KO`, 두 요소를 이으면 골든 W)의 테스트가 모두 통과한다. |
| V2 | 2 | widget | `test/acceptance/epic-20261102/notice-fold.test.tsx` TC-015(클릭·Tab 도달 후 Enter·Space 로 펼침과 접힘·`aria-expanded`·단추 글 변화·세 요소 위치 불변)와 TC-016(오프라인 대역에서 펼침·`fetch`·XHR·`sendBeacon`·라우터 호출 0) | `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-015(마우스·Tab+Enter·Space 로 펼침·접힘과 `aria-expanded`·글 바뀜, 세 요소 위치 그대로)와 TC-epic-20261102-016(오프라인에서 펼침, `fetch`·XHR·`sendBeacon`·라우터 호출 0)의 테스트가 모두 통과한다. |
| V3 | 2, 3 | widget | `golden-changed.test.tsx` TC-014(`CHECKOUT_FOLDED_SENTENCES_KO` 와 G 일치·접힘 본문 또는 환불 정책 페이지에 G 존재·접힘 밖 글에는 없음·`refund_link` 의 `href` 와 `target` 없음)와 `golden-unchanged.test.tsx` TC-018·019·020(동의 칸 문구·약관·환불 정책 본문이 골든과 같음·빈 동의 칸 0건·실패 표시와 다시 결제가 골든과 같음). 골든 대조는 jsdom 안의 글 비교라 게이트는 widget 으로 적는다. `golden` 은 게이트 값이 아니다 | 같은 실행에서 TC-epic-20261102-014(골든 안내 문장 G 가 접힘 본문이나 환불 정책 페이지에만 있음, `CHECKOUT_FOLDED_SENTENCES_KO` = G, `refund_link` `href`)와 baseline green TC-epic-20261102-018(동의 칸 문구·약관·환불 정책 본문 = 골든)·019(빈 동의 칸 0건, 채우면 골든과 같은 결제 요청 1건)·020(실패 표시·다시 결제 = 골든)의 테스트가 모두 통과한다. |
| V4 | 2, 3 | widget | `corepack pnpm test test/acceptance/open-to-unlock`(`checkout-screen.test.tsx`·`checkout-block.test.tsx` 포함)의 실패 0. 건너뜀이 base 보다 늘지 않음. TASK-0b 가 더한 제한 사실 문장 접힘 밖 시험이 통과. 통과·실패·건너뜀 수와 그 시험 이름을 PR 본문에 적는다 | TC-epic-20261102-021 서명 준비. `corepack pnpm test test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock --reporter=default` 의 실패가 0건이고 건너뜀이 base 보다 늘지 않았으며 TASK-0b 가 더한 제한 사실 문장 접힘 밖 시험이 통과한다. 이 결과 요약(통과·실패·건너뜀 수, 그 시험 이름)을 PR 본문에 적는다. 서명(`sdlc sign`)은 S5 시험 대상 커밋에서 같은 명령과 Product `epics/open-to-unlock/prd.md` diff 로 한다. |
| V4 | 2, 3 | integration | 같은 명령 중 `integration_test/acceptance/open-to-unlock` 쪽의 실패 0 과 건너뜀 증가 없음 | 위 V4 문구와 같다. |
| V5 | 1, 2, 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`(CIC-0001 다섯 명령). 이어서 `git diff origin/epic/epic-20261102...HEAD -- apps/web/messages apps/web/i18n` 에서 `openStepCheckout.*`·약관·환불 정책 본문 줄의 변경 0을 확인한다(`open-step-checkout.json` 은 `}` 뒤 쉼표 한 글자와 `checkoutFold` 추가만). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 바꾼 파일의 위반 줄 0. 전체 인수 시험에서 base 통과 시험의 새 실패 0 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `git diff origin/epic/epic-20261102...HEAD -- apps/web/messages apps/web/i18n` 에서 `openStepCheckout.*`·약관·환불 정책 본문 줄의 변경이 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1: 법정 문구 배치 변경(high). 제한 사실 문장과 동의 칸이 접힘 밖 결제 버튼 바로 앞에 있다는 보장은 `isInFoldedArea` 와 이웃 관계 시험이 지킨다. 구현 중 `children`(구매자 칸 등)이 이 세 요소 사이에 다시 끼면 TC-013 이 깨진다. 대응은 `children` 을 `restriction_sentence` 앞에만 그리는 것이다.
- 리스크 2: 영어 결제 화면에서 접힘 단추·셋째 소제목·환불 링크 글이 한국어로 나간다. 대응은 미결 사안 2다. 기본은 task 문구대로 ko 로 돌린다.
- 리스크 3: `splitWithdrawalNotice` 가 던지면 결제 화면 전체가 던진다. 한 문장짜리 로캘이 새로 열리면 렌더 시험에서 드러나지만 운영에서는 500 이다. 대응은 batch 1 시험이 ko·en 두 로캘로 확인하는 것이다.
- 리스크 4: 되돌림 단위다. 이 PR 의 머지 커밋과 TASK-0b 의 open-to-unlock 고침 커밋을 함께 revert 해야 한다(INDEX N절 상류 확인 요청 2와 TASK-8 체크리스트). 이 PR 은 접힘 구현만 담고 메인·시작 표시·GA4 변경은 섞지 않는다.
- 리스크 5: 기존 단위 시험 둘의 수정(미결 사안 1). 인수 시험과 골든은 한 글자도 고치지 않는다.
- 공용 심볼 fan-in: `CheckoutOpenStepBlock` 의 운영 호출 지점은 Grep 으로 `CheckoutForm.tsx` 337행과 `CheckoutPayFlow.tsx` 75·114행(같은 파일의 두 분기) 셋이다. `CheckoutPayFlow` 는 `SaleCheckoutForm` 한 곳이 부른다. 호출 지점이 5 이하이고 새 필수 props 는 더하지 않는다(`foldMessages`·`refundPolicyHref` 는 TASK-0a 에서 이미 들어와 있다). graphify skip 사유: worktree 에 `.planning/graphify-out/graph.json` 이 없다(`get_neighbors` 가 `graph.json not found` 로 실패). 위 숫자는 Grep 근거다.
- 도구 제한: 작성 중 Bash 가 거부돼 `verify_gate_mapping.py` 를 돌리지 못했다. 워커가 시작 전에 `python3 ~/.ai-config/scripts/verify_gate_mapping.py epic-20261102 TASK-4` 를 돌려 `GATE_MAPPING=green` 을 확인한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 일부(TC-017 상수 단언의 값) 반영 · unit apps/web/components/open-step/__tests__/checkout-fold-messages.test.ts 통과. TC-013·017 인수 시험은 래퍼가 `--exclude '**/acceptance/**'` 로 돌려 이 batch 에서 미실행(satisfied: not-yet, batch 2·3 이후 확인). V5 래퍼 `gate_verify.sh --base origin/epic/epic-20261102` 결과 `GATE_VERIFY_RESULT=green checks=5 sha=5fa74355` | skip: 공용 심볼의 시그니처·이름 변경 없음. 스텁 값만 채움(`OpenStepCheckoutDictionaryEntry` 에 선택 필드 추가). 호출 지점 3(Grep 근거), graph.json 없음 | 안 돌림: 래퍼 외 직접 실행 금지 | 테스트: apps/web/components/open-step/__tests__/checkout-fold-messages.test.ts ← V1 — 케이스 7개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 2개는 접힌 문장 목록 값 고정)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응(문장 목록 2개는 경계값 분할 결과의 값 고정)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2·V3 일부 반영(접힘 동작, 새 순서, refund_link, 제한 사실 문장 이웃). 배정 게이트 widget(`checkout-notice-fold.test.tsx`, `checkout-block-slots.test.tsx`) 통과. 래퍼 `gate_verify.sh --base origin/epic/epic-20261102` 결과 `GATE_VERIFY_RESULT=red checks=5`: typecheck·lint·build 통과, test 만 `checkout-wiring.test.tsx` 2건 실패(구매자 칸 위치·실패 안내 위치). 이 파일은 batch 3 포함 파일이라 batch 2 에서 못 고침(children 이동의 예정된 결과). 인수 시험은 래퍼가 제외해 미실행(satisfied: not-yet) | `CheckoutOpenStepBlock` props 무변경(내부 렌더만 바뀜), 호출 지점 3(Grep 근거). skip: worktree 에 graph.json 없음 | 안 돌림: 래퍼 외 직접 실행 금지 | 테스트: apps/web/components/open-step/__tests__/checkout-notice-fold.test.tsx ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4<br>테스트: apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx ← V3 — 케이스 7개(새 순서 1·소제목 대체 2·children 위치 1 포함, 나머지 기존) / 판정 순서 2·화면 동작 5<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 반영(진행 표시를 payButtonAddon 의 pay_progress 로, 실패 표시를 afterPayButton 의 pay_error 로, 구매자 칸은 children). integration `integration_test/acceptance/epic-20261102/checkout-layout.test.ts` TC-013 통과. V3 반영(`refund_link` href 를 publicPath 로) · widget `test/acceptance/epic-20261102/golden-changed.test.tsx` TC-014 통과, `golden-unchanged.test.tsx` TC-018~020 통과(6건), `notice-fold.test.tsx` TC-015·016 통과(3건). 같은 실행 16건 중 통과 14, 실패 2(TC-040 ko·en, 처리방침 GA4 문구라 다른 task 몫), 건너뜀 0. 래퍼 `gate_verify.sh --base origin/epic/epic-20261102` 결과 `GATE_VERIFY_RESULT=green checks=5 sha=185a5c99`(작업트리 변경 포함 실행). V4 미충족 · `corepack pnpm test test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock` 202건 중 통과 200, 실패 2: `checkout-block.test.tsx` TC-open-to-unlock-051·059. 이 시험이 `foldMessages`·`refundPolicyHref` 없이 `CheckoutOpenStepBlock` 을 그려, batch 2 가 `foldMessages.deliveryMethodHeading` 을 읽는 순간 TypeError(batch 2 의 블록 파일 몫이라 이 batch 에서 못 고침) | `CheckoutForm` 의 열어보기 블록 호출(prop 값만 바뀜), `SaleCheckoutForm` 한 줄. 공용 심볼 시그니처 변경 없음. skip: worktree 에 graph.json 없음 | 안 돌림: 래퍼 외 직접 실행 금지 | 테스트: apps/web/components/premium/__tests__/checkout-wiring.test.tsx ← V1 — 케이스 11개 중 이 batch 가 고친 것 3개(진행 표시 위치·구매자 칸 위치·실패 안내 위치) / 화면 동작 3<br>테스트 이름: 「처리 중 화면은 결제 버튼 안에 처리 중 문구 한 줄을 보인다」「구매자 정보 칸 셋은 접힌 안내 뒤 제한 사실 문장 앞에 온다」「결제 실패 안내는 결제 버튼 밖 바로 뒤에 온다」 대조, 걸린 것 없음<br>케이스 판단: 고친 3개 = 옮긴 요소 3개, Key·문구 상수에서 나온 값만 단언<br>주석 문체: 직역·의인화·자리 0건 |
| 3 보강(메인) | V4 충족 · 블록의 `foldMessages`·`refundPolicyHref` 를 선택값(한국어 기본값)으로 바꾼 뒤 `corepack pnpm test test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock --reporter=default` 44파일 202건 통과·실패 0·건너뜀 0, TASK-0b 가 더한 「TC-open-to-unlock-050 제한 사실 문장 요소가 있고 접힌 영역 밖에 보인다」 통과. 전체 인수 시험(`test/acceptance integration_test/acceptance`)에서 TC-global-launch-003·006·028 이 영어 결제 화면의 한국어 접힘 문구·나뉜 청약철회 칸으로 실패해 영어 접힘 문구(`CHECKOUT_FOLD_MESSAGES_EN`)와 `keepFullWithdrawalNotice` 를 더함 → 세 시험 통과. 재실행 759건 중 통과 707, 실패 52, 건너뜀 0. 실패 51건은 메인 카드·결과 수·시작 표시·쿠키 배너·GA4·처리방침 GA4 문구(다른 task 의 빈 스텁) 몫이고 나머지 1건 TC-seo-geo-aeo-010(`test/acceptance/seo-geo-aeo/golden-private.test.ts`)은 결과·궁합 페이지 골든 HTML 에 이 task 이전 결제 블록 배치가 박혀 있어 이 task 의 의도된 배치 변경으로 어긋남(V5 미충족, 골든 갱신은 사람 판단). 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=185a5c99 tree=0b557a93`(커밋 59ebe54e 의 작업트리). ui_lint: 이 task 가 바꾼 줄의 위반 0(`CheckoutForm.tsx:179` 는 바꾸지 않은 줄) | `CheckoutOpenStepBlockProps` 두 prop 을 필수에서 선택으로 낮춤(호환 변경), `CheckoutFoldMessages` 선택 필드 추가. 호출 지점 3(Grep 근거). skip: worktree 에 graph.json 없음 | 안 돌림: 래퍼 외 직접 실행 금지 | 테스트: apps/web/components/open-step/__tests__/checkout-fold-messages.test.ts ← V1 — 이 보강이 더한 케이스 1개(영어 접힘 문구 여섯 칸에 한글 없음·빈 칸 없음, 청약철회 원문 유지 표시) / 화면 동작 1 |
| 결정 기록 (2026-11-03) | V5 충족 · 워커가 넘긴 세 질문에 결정이 났다. (1) 비공개 결과·궁합 골든은 이 task 의 새 배치로 갱신한다. 시험 골든은 엔지니어 쓰기 범위 밖이라 에픽 브랜치에 별도 PR #341 로 머지했다(차이는 결제 블록 조각뿐, 태그 단위 비교로 확인). 이 브랜치에 에픽 브랜치를 합친 뒤 `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts` 1건 통과. (2) 영어 접힘 문구 여섯 칸(`CHECKOUT_FOLD_MESSAGES_EN`)은 제목·버튼 이름뿐이고 청약철회 본문은 기존 승인 원문 그대로라 이대로 받아들인다. (3) 영어 화면에서 펼쳤을 때 제한 사실 문장이 두 번 보이는 것은 승인된 청약철회 원문을 자르지 않으려는 선택이라 이대로 둔다 | 해당 없음 | 해당 없음 | 테스트: 이 브랜치에서 바뀐 시험 없음 |

## N. Notes

- 이 문서는 `epic/epic-20261102` 에서 갈라진 `feat/epic-20261102-TASK-4` worktree 기준이다. 코드 파일은 고치지 않았다.
- 문구 사전 위치 차이: task 는 `apps/web/messages/<locale>.json` 의 `checkoutFold.*` 라고 했으나 그 폴더가 없다. 열어보기 결제 문구는 `apps/web/i18n/open-step-checkout.json` 이다(`checkout-messages.ts` 가 import). V5 의 diff 명령이 이 파일을 포함하므로 `openStepCheckout.*` 줄이 바뀌면 안 된다.
- 인수 시험 위치: `integration_test/acceptance/epic-20261102/checkout-layout.test.ts` 와 `test/acceptance/epic-20261102/{notice-fold,golden-changed,golden-unchanged}.test.tsx`. open-to-unlock 쪽은 `test/acceptance/open-to-unlock/{checkout-screen,checkout-block}.test.tsx` 와 `integration_test/acceptance/open-to-unlock/`.
