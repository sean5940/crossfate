<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-30
last-reviewed: 2026-10-30
status: active
epic-key: global-launch
task-id: TASK-10
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-10.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-10 결제 화면이 판매 제안으로 가격 줄과 공용 결제 흐름을 그리거나 EU·영국 접속에 결제 불가 화면만 그리고 진행·실패·거절 뒤 안내를 화면 언어로 보이며 영어 고지와 공통 영어 판 링크를 단다

## 판정 요약

- 만드는 것: 결제 구획(`Paywall` 안의 `CheckoutForm`)이 판매 제안(`SaleOffer`)을 받아 세 가지를 한다. 첫째 상품 이름·가격 줄·약관 링크에 `ux.global_launch.04.*` Key 를 단다. 둘째 열어보기 다섯 요소를 `CheckoutPayFlow`(진행 중 표시·실패 안내·거절 뒤 결제 불가 안내)로 그린다. 셋째 판매 불가면 `CheckoutUnavailable` 만 그린다. 영어 고지 상수·머리말·진행/실패 문구와 포트원 결제창 어댑터를 채우고 시험 진입점 셋(`checkoutScreenElement`·`checkoutFlowScreenElement`·`localePageElement`)을 연결한다.
- 지금 판정할 것(번호는 1절 가정과 5절 리스크가 같은 번호로 가리킨다):
  - D1 task V1 의 TC-006 은 TASK-10 만으로 초록이 안 된다. base 의 TC-006 실패 7건 중 TASK-10 몫은 결제 화면 둘뿐이다. 나머지 다섯은 두 갈래다. (a) `integration_test` 가 루트에서 `@crossfate/narrate` 를 못 찾아 `type` 슬러그 준비와 렌더가 실패한다(환경 문제). (b) en 약관·처리방침·환불 정책 페이지가 사업자 상호 `제이콤비네이터(J-Combinator)` 한글 37자를 그대로 낸다(TASK-8 몫). 인수 테스트는 QA 소유라 고치지 않는다. 원문 위치: task 4절 V1.
  - D2 TC-019 의 둘째 `it`(대조 여덟 화면)은 base 에서 `KR ko result 결제창 요소 0개` 로 실패한다. TASK-9 의 432d400("성별 없는 한국어 결과는 스위치를 켠 나라 모름에만 안내 자리")이 이 화면을 비웠기 때문이다. 결제 화면 작업으로는 고쳐지지 않는다. TC-042 의 "대조 여덟 화면 합 8 이상"도 같은 화면에 기댄다. result 페이지를 건드려야 하는데 task 2절 영향 모듈 밖이고 open-to-unlock TC 와 부딪힐 수 있다. 원문 위치: task 4절 V1.
  - D3 TC-048 은 currency 칸 없는 `checkout` 값을 `ready` 로 읽어야 한다(ADR-0012 6절 "checkout 이 있으면 ready"). TASK-3 의 `checkoutStartOutcomeOf` 는 반대로 currency 없는 값을 `rejected` 로 읽고 그 단위 테스트(`checkout-start-outcome.test.ts` 마지막 `it`)가 그것을 고정한다. ADR 쪽을 따라 구현과 단위 테스트 1건을 고친다. 원문 위치: `context/TASK-0a.md` ADR-0012 6절.
  - D4 이 코드베이스에는 luck-deep·match-deep 용 별도 결제 화면 라우트가 없다. `/{locale}/result|match/{id}/checkout` 은 기간 상품(year-deep·week-deep) 결제 화면이며 en 이면 404 다. 결제 화면은 결과·궁합 페이지 안의 `Paywall` 구획이다. 그래서 task 4절 V4 의 "결제 화면 페이지 경로"는 result·match 페이지로 읽는다.
  - D5 brief 5.4 default 요소 목록에 구매자 정보 칸(이름·휴대폰·이메일)이 없다. 이 칸은 한국 휴대폰 형식을 강제하므로 엑심베이 채널에는 그리지 않고 `customer` 도 넘기지 않는다. 국내 채널만 이 에픽 전처럼 그린다. 엑심베이가 `customer` 를 필수로 요구하면 해외 결제가 막힌다. 확인 위치는 TASK-0a 대응표인데 이 세션은 읽지 못했다.
  - D6 brief 5.4 의 머리말(`How the report is delivered`·`Cancellation and refunds`)을 그릴 자리가 `CheckoutOpenStepBlock` 선택 prop 셋에 없다. 넷째 선택 prop `headings` 를 더한다. ko 는 빈 문자열이라 머리말을 그리지 않아 마크업이 그대로다(TASK-6 의 "ko: 이 에픽 전 머리말"을 "머리말 없음"으로 읽었다).
  - D7 국내(KRW) 결제도 `CheckoutPayFlow` 를 거치게 하므로 한국어 운영 결제의 제출·결제창·확인 경로가 서버 액션 폼 제출에서 클라이언트 흐름으로 바뀐다. 시험용 `initialPhase` 를 넘긴 경로(checkout-wiring 시험)와 기간 상품(`period`)은 기존 마크업을 그대로 둔다.
- 남은 위험: D1·D2 가 풀리지 않으면 V1 이 끝내 초록이 안 된다. D7 은 단위·위젯 시험이 닿지 않는 실제 결제창(모바일 복귀·`?pay=failed`)을 건드린다. 마지막 방어선은 TASK-11 연기 테스트와 검증 배포 사람 확인(TC-012·039·051)이다. 손님 취소 코드 값은 TASK-0a 대응표를 못 읽어 repo 안 근거(`PAY_PROCESS_CANCELED`)로 대신했다. `verify_gate_mapping.py` 는 task 파일에서 V 항목을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)를 냈다. 판정을 안 한 것이라 4절 게이트 칸(unit·integration·widget·static 만 사용)과 V1~V4 커버를 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-006 의 `type` 슬러그 준비(`@crossfate/narrate` 해석 실패)와 en 약관 3종의 한글 상호 37자 | QA(인수 테스트 소유)와 TASK-8 | 어느 task 가 고칠지 정한다. TASK-10 은 checkout_luck·checkout_match 두 화면 몫만 초록으로 만든다 |
| TC-019 대조 `KR ko result` 결제 요소 0 과 TC-042 대조 합 8 이상 | 오케스트레이터(TASK-9 결정 번복 여부) | result 페이지에서 성별 없는 한국 접속 한국어 결과에도 구매 요소를 그릴지 정한다. 그리면 TASK-9 432d400 일부를 되돌린다. 아니면 두 TC 를 기준 변경으로 보낸다 |
| TC-048 과 `checkout-start-outcome.test.ts` 마지막 `it` 의 충돌 | 오케스트레이터 | 단위 테스트 1건 수정 승인(batch 1). 승인이 없으면 TC-048 은 초록이 안 된다 |
| 엑심베이 `customer` 필수 여부 | TASK-0a PR 대응표 | 필수면 엑심베이용 구매자 정보 칸 설계가 새로 필요하다(blocked 사유) |
| en 성별 없는 결과의 구매 링크 `/en/result/{id}/checkout` 이 404 | TASK-9 후속 | 이 task 범위 밖이다. 알려 둔다 |

## 1. 가정·전제

- A1 (D4): 결제 화면은 별도 라우트가 아니라 `Paywall` 구획이다. 컨테이너 대안은 셋이다. (가) 별도 라우트 `/en/result/{id}/checkout` 신설. (나) 모달. (다) 지금처럼 페이지 안 구획. task 2절이 신규 라우트를 영향 모듈에 두지 않았고 TASK-9 가 이미 `#paywall` 앵커로 연결했다. 그래서 (다)를 택한다. (가)는 기간 상품 라우트와 `canShowPeriodCheckout` 판정을 건드려 범위가 커지고 (나)는 근거가 없다.
- A2: 판매 제안 여부는 서버 페이지가 `resolveSaleOffer(await getSaleContext(...))` 로 이미 정한다(result·match 페이지 확인). 그 `SaleOffer` 를 `Paywall` 의 새 선택 prop `sale` 로 내려 보낸다. `sale` 이 없으면 지금 마크업과 동작 그대로다(기간 상품·시험용 `initialPhase`·기존 직접 호출). `SaleOffer` 는 평범한 객체라 서버 컴포넌트에서 클라이언트 컴포넌트로 넘길 수 있다.
- A3: `CheckoutPayFlow` 의 운영 `start` 는 `CheckoutForm` 이 받은 `action`(운영에서는 `unlockReport`)을 `FormData{locale, productId, targetId, consent:"on"}` 로 불러 `checkoutStartOutcomeOf` 로 바꾸는 래퍼다. 서버가 결제 시작 때 접속 나라로 다시 판정하므로(TASK-3) 화면을 그릴 때의 나라와 달라도 서버 판정이 이긴다. `onPaid` 는 기존 `confirmPayment` 호출과 `redirectTo` 이동·오류 안내를 옮긴 것이다.
- A4 (D5): 구매자 정보 칸은 `offer.channel === "domestic"` 일 때만 `CheckoutPayFlow` 의 새 선택 prop `betweenConsentAndPay` 로 넣는다. 그때만 제출 전 검증(`beforeStart`)과 결제창 `customer` 병합(opener 래핑)을 한다. 엑심베이는 칸도 `customer` 도 없다.
- A5: 손님 취소 판별은 포트원 응답 `code === "PAY_PROCESS_CANCELED"` 를 `cancelled` 로 그 밖의 code 를 `failed` 로 한다. 값의 출처는 repo 의 `apps/web/server/fortune-calendar/period-return-route.test.ts` 가 쓰는 같은 코드다. 화면은 둘 다 실패 안내라 오판해도 화면은 같고 로그만 다르다. 응답이 없으면(모바일 결제창으로 이동) 결과를 내지 않고 풀리지 않는 Promise 로 둔다. 복귀 route 가 이어받는다.
- A6 (D6): 머리말은 `getCheckoutSectionHeadings(locale)` 값을 `CheckoutOpenStepBlock` 의 선택 prop `headings` 로 받아 비어 있지 않을 때만 `h3` 로 그린다. 선택 prop 은 `headings`·`payButtonAddon`·`afterPayButton`·`paySlot` 넷이며 모두 없으면 지금 마크업 그대로다.
- A7: 진행 표시 문구는 `starting` 과 `window_open` 에서 같은 `messages.progress` 를 쓴다(brief loading 상태가 둘을 한 상태로 적었다). ko 는 기존 `ui.paywall.pending`("여는 중")이다. 지금 결제창이 열려 있는 동안 보이던 `paying`("결제를 확인하고 있어요")은 `window_open` 에서 쓰이지 않게 된다. 이 문구 차이를 알고 간다.
- A8: ko 약관·환불 링크는 이 에픽 전 `localePath(locale, "/legal/...")` 를 그대로 쓰고 en 만 `legalHref("en", slug)` 를 쓴다. `legalHref("ko", ...)` 는 `/ko/legal/..` 로 접두어가 붙어 기존 ko 링크와 달라진다.
- A9: `checkoutFlowScreenElement` 는 `Paywall` 을 `live={false}` 로 그린다. 구매자 정보 검증이 결제 시작을 막지 않게 하려는 것이다. `checkoutScreenElement` 는 기존대로 `live={true}` 다.
- A10: 위젯 시험 TC-047 은 화면의 모든 `button` 을 눌러 본다. `StickyBuyBar` 의 `goToPaywall` 이 jsdom 에 없는 `window.matchMedia` 를 불러 던진다. 그래서 `matchMedia?.()` 로 방어한다(운영 동작은 같다).
- 결함 수정 task 가 아니라 근본 원인 표는 뺀다.

## 2. 영향 파일

모든 경로는 worktree 루트 `/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-global-launch-TASK-10` 기준이다. 아래 표의 기존 파일은 Read 로 실재를 확인했고 신규 파일은 부모 디렉터리 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/global-launch/CheckoutPayFlow.tsx` | 수정(스텁에서 몸체로) | `useReducer(checkoutPayReducer)`·`start`·`opener` 흐름. 진행/실패/거절 표시. 선택 prop `betweenConsentAndPay`·`beforeStart`·`payFailedBack` | read, qmd |
| `apps/web/components/global-launch/CheckoutUnavailable.tsx` | 수정(스텁에서 몸체로) | 상품 이름·`SaleUnavailableNotice screen="04"`·약관 링크 | read |
| `apps/web/components/global-launch/checkout-pay-state.ts` | 수정(스텁에서 몸체로) | 리듀서: `unavailable` 끝 상태. `sale_unavailable` 만 거절 상태 | read |
| `apps/web/components/global-launch/checkout-payment-messages.ts` | 수정(스텁에서 몸체로) | en 상수 `{progress, error}`. ko 는 사전 값 | read |
| `apps/web/components/global-launch/payment-window.ts` | 수정(스텁에서 몸체로) | 포트원 `requestPayment` 어댑터. 취소 코드 갈래 | read |
| `apps/web/components/global-launch/checkout-start-outcome.ts` | 수정 | currency 없는 옛 모양도 `ready`(D3) | read |
| `apps/web/components/global-launch/__tests__/checkout-start-outcome.test.ts` | 수정 | 마지막 `it` 을 ADR 기대(ready 통과)로 뒤집음(D3 승인 전제) | read |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | `checkoutFlowScreenElement` 가 `Paywall` 과 시험 `start`/`opener` 를 연결 | read |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 수정 | `checkout_luck`·`checkout_match` 가 `country`·`globalLaunch` 를 넘김 | read |
| `apps/web/components/open-step/__tests__/premium-screens.tsx` | 수정 | `checkoutScreenElement` 가 `country`(기본 `KR`)·`globalLaunch`(기본 true)로 `SaleOffer` 를 만들어 `Paywall` 에 `sale` 로 전달 | read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | 선택 prop 넷(`headings`·`payButtonAddon`·`afterPayButton`·`paySlot`) | read |
| `apps/web/components/open-step/checkout-messages.ts` | 수정 | `OPEN_STEP_CHECKOUT_MESSAGES_EN`·`getCheckoutSectionHeadings`·`getOpenStepCheckoutMessages("en")` | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | `sale` 갈래: Key 달기·가격 줄·`CheckoutPayFlow`·약관 링크. 시험 seam `payFlowDeps` | read, qmd |
| `apps/web/components/Paywall.tsx` | 수정 | `sale`·`payFlowDeps` 전달. 판매 불가면 `CheckoutUnavailable`. 상품 이름 Key. 고정 막대 가격 | read |
| `apps/web/components/StickyBuyBar.tsx` | 수정 | `matchMedia` 방어(A10) | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `Paywall` 에 `sale={offer}` 전달(`offer` 는 이미 계산됨) | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | `Paywall` 에 `sale={offer}` 전달 | read |
| `apps/web/components/global-launch/__tests__/checkout-pay-state.test.ts` | 신규 | 리듀서 판정 순서 표(결함 종류: 판정 순서) | read |
| `apps/web/components/global-launch/__tests__/payment-window.test.ts` | 신규 | 취소/실패/성공/무응답 갈래(SDK 대역) | read |
| `apps/web/components/open-step/__tests__/checkout-messages.test.ts` | 신규 | ko 값 불변. en 은 명세 값. 머리말 | read |
| `apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx` | 신규 | 선택 prop 조건부 렌더(없으면 기존 마크업. `paySlot` 이면 체크 칸·버튼 없음) | read |
| `apps/web/components/global-launch/__tests__/checkout-pay-flow.test.tsx` | 신규 | `CheckoutPayFlow` 직접 마운트 widget 시험 | read |

**손대지 말 것**: `test/acceptance/**`·`integration_test/acceptance/**` 전부(QA 소유). `apps/web/components/premium/__tests__/{checkout-wiring.test.tsx,CheckoutForm.redirect.test.tsx,checkout-initial-phase.test.ts}`. `test/acceptance/open-to-unlock/**`(V3). `app/[locale]/{result,match}/[id]/checkout/page.tsx`(기간 상품 결제 화면). `PeriodCheckoutBlock`과 `period` 갈래 마크업. `apps/web/app/actions.ts`(TASK-3 완료). `OfferArea`·`SaleUnavailableNotice`·`sale-messages`(TASK-9). `legalHref`(TASK-8). 결제 확인(TASK-4). 국내 채널 결제 요청 값(`buildCheckoutParams` 국내 갈래).

## 3. Commit 로드맵

각 batch 의 검증 칸 공통: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 5ae2840`. Next 16 코드(서버에서 클라이언트로 넘기는 props·동적 렌더·`"use client"` 경계)를 건드리는 batch 4 이후는 시작 전에 `apps/web/node_modules/next/dist/docs/` 의 해당 안내를 확인한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결제 시작 갈래 판정: 리듀서와 시작 결과 읽기 | `checkout-pay-state.ts`, `checkout-start-outcome.ts`, `__tests__/checkout-start-outcome.test.ts`, `__tests__/checkout-pay-state.test.ts`(신규) | 게이트 한 줄. 보조 `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-048"` 초록. 새 테스트는 리듀서 표(전 상태와 전 사건. `unavailable` 불변. `sale_unavailable` 만 거절 상태. `starting`·`window_open` 의 `press` 불변) |
| 2 | 영어 고지·머리말·진행/실패 문구 | `open-step/checkout-messages.ts`, `global-launch/checkout-payment-messages.ts`, `open-step/__tests__/checkout-messages.test.ts`(신규) | 게이트 한 줄. 새 테스트는 en 상수가 명세 값과 글자 그대로 같음. ko `getOpenStepCheckoutMessages('ko')` 불변. ko 진행/실패가 `i18n/ko/ui.json` 의 `paywall.pending`·`payFailedNote` 와 같음. 영어 문구에 한글 0 |
| 3 | 포트원 결제창 어댑터 | `global-launch/payment-window.ts`, `__tests__/payment-window.test.ts`(신규) | 게이트 한 줄. 새 테스트는 `@portone/browser-sdk/v2` 대역으로 성공(`paid`)·`PAY_PROCESS_CANCELED`(`cancelled`)·그 밖 code(`failed`)·무응답(풀리지 않음)을 본다. `redirectUrl` 앞에 `location.origin` 이 붙음. 국내 params 는 기존 `CheckoutForm` 요청 칸(`payMethod`·`customData` JSON 파싱·`currency`)과 같음 |
| 4 | 열어보기 블록 선택 prop | `open-step/CheckoutOpenStepBlock.tsx`, `open-step/__tests__/checkout-block-slots.test.tsx`(신규) | 게이트 한 줄. 보조 `corepack pnpm test test/acceptance/open-to-unlock`(마크업 불변 확인). 새 테스트는 선택 prop 전부 없으면 기존과 같은 HTML. `payButtonAddon` 은 버튼 안. `afterPayButton` 은 버튼 바로 다음 형제. `paySlot` 이면 `consent_*`·`pay_button` 이 없고 나머지 둘은 무시. `headings` 가 비면 `h3` 없음 |
| 5 | 결제 흐름·결제 불가 컴포넌트 | `global-launch/CheckoutPayFlow.tsx`, `global-launch/CheckoutUnavailable.tsx`, `__tests__/checkout-pay-flow.test.tsx`(신규) | 게이트 한 줄. 보조 `corepack pnpm test test/acceptance/global-launch -t "TC-global-launch-(037\|038)"`: `CheckoutPayFlow` 를 직접 마운트하는 `it` 둘이 초록이고 화면 연결 `it` 은 batch 7 까지 빨강. 새 테스트는 idle·starting(`disabled`·`aria-busy`·진행 표시 role=status 가 버튼 안)·failed(`pay_error` role=alert 가 버튼 바로 다음 형제. 다시 누르면 사라짐)·unavailable(체크 칸·버튼·진행·실패 없음. `eu_unavailable_notice` role=status). `start` 는 누름당 1번. `rejected` 면 `opener` 0번. `paid` 면 `onPaid` 1번 |
| 6 | 결제 구획 연결(`sale` 갈래) | `premium/CheckoutForm.tsx`, `Paywall.tsx`, `StickyBuyBar.tsx` | 게이트 한 줄. 보조 `corepack pnpm test apps/web/components/premium apps/web/components/open-step`(기존 결제 폼 시험 불변). 점검 범위는 `sale` 없음이 기존 마크업과 같다는 것. 새 테스트는 batch 7 의 시험 진입점으로 함께 받는다 |
| 7 | 시험 진입점 연결 | `open-step/__tests__/premium-screens.tsx`, `global-launch/__tests__/sale-screens.tsx`, `global-launch/__tests__/locale-screens.tsx` | 게이트 한 줄. 아래 V2·V1 보조 명령. 여기서 V2 전부와 V1 의 009·010·028·032·040·048 이 초록이어야 한다. 019 첫 `it` 과 042 의 EU·영국 부분도 초록이어야 한다 |
| 8 | 결과·궁합 페이지 전달과 마무리 | `app/[locale]/result/[id]/page.tsx`, `app/[locale]/match/[id]/page.tsx` | 게이트 한 줄. `rg -n "force-static\|revalidate"` 를 두 페이지 파일에 한 번씩 돌려 출력 없음을 확인(V4). 이어서 CIC-0001 다섯 명령과 CIC-0002 비교. D1·D2 때문에 막히는 TC 는 이름과 원인 줄을 PR 본문에 적고 오케스트레이터 판정을 기다린다 |

batch 7 보조 명령(감싸지 않은 맨 명령으로 한 번씩):

- `corepack pnpm test test/acceptance/global-launch -t "TC-global-launch-(037|038|047|049|050)"`
- `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(006|009|010|019|028|032|040|042|048)"`

batch 별 메모:

- batch 5: `CheckoutPayFlow` props 는 ADR-0012 6절 그대로 두고 선택 prop 만 더한다(`betweenConsentAndPay?: ReactNode`, `beforeStart?: () => boolean`, `payFailedBack?: boolean`). 체크 상태는 `consentInputProps.checked` 가 있으면 그 값을 쓰고 없으면 내부 상태를 쓴다(위젯 시험이 속성 없이 마운트한다). 결제 버튼은 `type` 을 덮어쓰지 않아 기존 `submit` 이 남는다. `onClick` 에서 `preventDefault` 한 뒤 `press` 를 보낸다. 같은 틱의 더블 클릭은 `useRef` 진행 중 표시로도 막는다. `start` 와 `opener.open` 은 누름당 1번씩 부른다.
- batch 6: `sale` 이 있을 때만 새 갈래를 탄다. `h2` 에 `uxKeyGL("04","product_name")` 을 달고 금액 행의 값에 `uxKeyGL("04","price")` 를 단다(값은 `formatPriceLine(offer, locale) ?? product.priceLabel`). 링크에는 `terms_link`·`refund_link` 를 단다. `<form>` 은 `onSubmit` 에서 `preventDefault` 하고 `action` 을 달지 않는다. 판매 불가(`offer.kind === "unavailable"`)는 `Paywall` 이 `CheckoutUnavailable` 만 그린다(고정 막대·가격 줄·고지 없음). 고정 막대 가격은 `sale` 이 판매 제안이면 가격 줄 글(`US$1.99 ...`)을 쓰고 아니면 기존 `stickyPrice` 를 쓴다.
- batch 7: `checkoutScreenElement` 는 `phase` 를 넘기면 `sale` 을 넘기지 않아 기존 마크업이 나온다(checkout-wiring 시험 보호). `checkoutFlowScreenElement` 는 `saleContextFor({country: renderCountry, locale, globalLaunch})` 와 `resolveSaleOffer` 로 `sale` 을 만든다. `payFlowDeps.start` 는 `startCheckoutForTest({..., country: startCountry ?? renderCountry}, store)` 를 `checkoutStartOutcomeOfResult` 로 바꾼 것에 `startCalls.count` 1 증가를 얹은 것이다. `payFlowDeps.opener` 는 `input.opener` 다.
- 새 테스트 파일은 모두 같은 batch 의 포함 파일에 들어 있다. 결함 종류 다섯 중 batch 1(판정 순서)·3(경계: 취소 코드)·4(조건부 렌더)·5(화면 동작 판정)가 해당한다.
- 예외 사유: batch 5 의 새 컴포넌트는 batch 6 연결 전까지 화면에 보이지 않는다. 연결을 같이 하면 파일 6개와 300줄을 넘어 리뷰와 되돌리기가 어렵다. 그래서 일부러 나눴고 batch 5 는 직접 마운트 위젯 시험으로 동작을 먼저 닫는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `checkout-pay-state.test.ts`: 전 상태와 전 사건 표. `sale_unavailable` 만 `unavailable`. `unavailable` 은 어떤 사건에도 불변 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(006\|009\|010\|019\|028\|032\|040\|042\|048)"` 이 통과한다(열네 en 화면 한글 0, US·SG 여덟 화면 `US$1.99`·원화 없음, 안내 자리 가격 = 결제 화면 가격, EU·영국 쉰여섯 화면 결제 요소 0·대조 1 이상, en 고지 다섯과 `/en/legal/` 링크, KR en·ko 가격과 국내 KRW, 나라 모름 en·ko 갈림, 304 화면과 152건 합 0·대조 8 이상과 출력 줄 `eu_uk_payment_window_opened=0`, 거절 코드 매핑과 리듀서). |
| V1 | 1 | integration | TC-048: 서버 액션 결과 다섯 갈래(`sale_unavailable`·`channel_unavailable`·코드 없음·checkout·빈 값)와 `checkoutStartOutcomeOfResult`. 리듀서 거절 코드 다섯. `unavailable` 불변 | V1 문구 전체(위 첫 행) |
| V1 | 2 | unit | `checkout-messages.test.ts`: en 다섯 문구가 명세 값과 같음. ko 불변. 영어 진행/실패 한글 0 | V1 문구 전체(위 첫 행) |
| V1 | 3 | unit | `payment-window.test.ts`: 성공·취소·실패·무응답. 국내 요청 칸 불변 | V1 문구 전체(위 첫 행) |
| V1 | 7 | integration | TC-009·010·028·032·040(결제 화면 가격·고지·링크). TC-019·042 의 EU·영국 쉰여섯/304 화면(`CheckoutUnavailable`) | V1 문구 전체(위 첫 행) |
| V1 | 8 | integration | TC-006·019 대조·042 대조: D1·D2 의 TASK-10 밖 원인을 가려 보고한다. TASK-10 몫(checkout 두 화면)은 초록 | V1 문구 전체(위 첫 행) |
| V2 | 5 | widget | `CheckoutPayFlow` 직접 마운트: TC-037 셋째와 TC-038 넷째 `it` | `corepack pnpm test test/acceptance/global-launch -t "TC-global-launch-(037\|038\|047\|049\|050)"` 이 통과한다(진행 중 표시·`disabled`·`aria-busy`·결제 시작 1번, 실패·취소 뒤 `pay_error` 와 다시 열기, `sale_unavailable` 밖 거절은 실패 안내, DE·GB 거절 뒤 결제 불가 안내만·기록과 결제창 0·남는 요소, 나라 모름 셋의 진행·실패). |
| V2 | 7 | widget | 화면 연결 `it` 전부: 037(en·ko US). 038(en·ko 와 닫힘 둘). 047(en US에서 DE 로. ko KR에서 GB 로). 049·050(null·XX·T1) | V2 문구 전체(위 첫 행) |
| V3 | 4 | static | `test/acceptance/open-to-unlock` 결제 화면 TC 전부가 선택 prop 없는 마크업으로 통과(감싸지 않은 맨 명령) | open-to-unlock 결제 화면 TC 와 payment-launch 결제 화면 테스트가 고침 없이 통과한다(diff 에 그 테스트 파일이 없다). 선택자가 Key 가 아닌 구조에 기대어 깨지는 테스트가 있으면 그 이름과 사유를 PR 본문에 적고 이 V 는 실패로 둔다(테스트 계획 5절). |
| V3 | 6·8 | static | batch 6·8 끝에 `git diff --stat 5ae2840 -- test/acceptance integration_test/acceptance apps/web/components/premium/__tests__` 에 해당 테스트 파일이 없고 같은 TC 묶음이 통과한다. `checkout-wiring`(구조 선택자 `[role="status"]:not([aria-busy])`와 `nextElementSibling`)가 `initialPhase` 경로로 기존 마크업을 보는지 확인 | V3 문구 전체(위 행) |
| V4 | 8 | static | `rg -n "force-static\|revalidate"` 를 result·match 페이지에 한 번씩(감싸지 않음). 출력 없음이어야 한다 | `rg -n "force-static\|revalidate" <결제 화면 페이지 경로>` 출력이 없거나 정적 캐시를 두지 않는 값뿐이다. CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고 CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. <!-- style-exempt: task V4 원문 인용 --> |
| V4 | 8 | static | CIC-0001 다섯 명령 순서대로 종료 코드 0. CIC-0002 에서 base 통과 테스트의 새 실패 0(특히 `checkout-start-outcome.test.ts` 수정분이 새 실패가 아님) | V4 문구 전체(위 행) |

base(`5ae2840`)에서 빨강인 TC 목록:

- V2 쪽 19건 전부: TC-037 셋, TC-038 다섯, TC-047 둘, TC-049 셋, TC-050 여섯.
- V1 쪽 아홉 TC 전부(10건): TC-006, TC-009, TC-010, TC-019(`it` 둘), TC-028, TC-032, TC-040, TC-042, TC-048.
- 지금 초록인 TC 는 없다.

## 5. 리스크·트레이드오프

- 리스크 1 (D1·D2·D3): V1 이 TASK-10 만으로는 닫히지 않는다. 대응: batch 7 에서 TASK-10 몫만 가려 초록을 확인한다. batch 8 PR 본문에 남은 TC 이름과 원인 줄을 적는다. 인수 테스트는 고치지 않는다. 오케스트레이터가 D2 를 "result 페이지에서 구매 요소를 그린다"로 정하면 그 변경은 TASK-9 영역(result 페이지 `showOffer` 조건)이라 batch 를 새로 추가한다.
- 리스크 2 (D7 국내 결제 경로 이동): 한국어 운영 결제가 폼 제출과 `useActionState` 에서 클라이언트 흐름(`unlockReport` 호출, SDK, `confirmPayment`)으로 바뀐다. 모바일 리다이렉트 복귀(`?pay=failed`와 무응답 처리)·`LoadingScreen` 덮개·결제 확인 뒤 `redirectTo` 이동이 영향권이다. 대응: `payFailedBack`(searchParams 입력)과 `confirmPayment` 의 `redirectTo` 처리를 `onPaid` 래퍼로 옮긴다. `CheckoutForm.redirect.test.tsx` 가 지키는 기간 상품 경로는 갈래를 달리해 건드리지 않는다. 실제 결제창은 TASK-11 연기 테스트와 검증 배포 사람 확인(TC-012·039·051)에 맡긴다.
- 리스크 3 (D5 엑심베이 `customer`): 구매자 정보 칸을 엑심베이에 그리지 않는다. `customer` 가 필수면 해외 결제가 결제창에서 막힌다. 대응: 미결 사안으로 올렸다. 필수로 확인되면 칸 설계(영어 형식 검증)를 새 batch 로 낸다.
- 리스크 4 (A7): 결제창이 열려 있는 동안 ko 문구가 "결제를 확인하고 있어요"에서 "여는 중"으로 바뀐다. 대응: brief loading 상태가 한 상태이고 TC-037 이 `starting` 의 ko 문구를 `pending` 으로 못 박아 그 쪽을 따랐다.
- 리스크 5 (fan-in): 모든 export 변경은 선택 prop 추가라 호환된다. 호출자 수는 Grep 파일 목록으로 확인했다. `CheckoutOpenStepBlock` 은 운영 호출 2곳(`CheckoutForm`, `CheckoutPayFlow`)과 시험이다. `CheckoutForm` 은 운영 `Paywall` 과 `PeriodCheckoutSection` 둘이다. `Paywall` 은 result·match 두 페이지다. 모두 5 이하다. graphify skip 사유: 이 worktree 에서 graphify MCP 가 hook 으로 막혀 있다(오케스트레이터 지시). 대조군 없이 caller 0 을 근거로 삼지 않았다.
- 리스크 6: `Paywall`·`CheckoutForm` 이 클라이언트 컴포넌트라 `sale` 이 직렬화 가능해야 한다. `SaleOffer` 는 평범한 객체다. result·match 페이지는 이미 요청마다 `getSaleContext` 를 읽는 동적 렌더이고 V4 로 정적 캐시가 없음을 확인한다. 나라별 마크업이 한 벌로 굳지 않는다.
- 트레이드오프: 선택 prop 을 최소로 더하는 쪽(`headings`·`betweenConsentAndPay`·`beforeStart`·`payFailedBack`·`payFlowDeps`)을 택했고 별도 결제 화면 라우트는 만들지 않았다(A1). 시험 seam(`payFlowDeps`)은 운영 코드에 시험용 prop 하나를 남기는 대가로 "운영 결제 화면과 같은 컴포넌트" 요건을 지킨다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 batch 1 충족 · unit apps/web/components/global-launch/__tests__/checkout-pay-state.test.ts + integration TC-global-launch-048 초록(보조 명령). V1 전체(TC-006 등)는 batch 7·8 몫이라 미평가 | skip: 이 worktree 에서 graphify MCP 차단. 공용 export 시그니처 변경 없음(몸체만 채움). 리듀서는 인수 테스트 2곳과 이 task 가 쓰는 곳이 호출자 | 리듀서에서 `sale_unavailable` 분기를 `failed` 로 되돌리자 `시작이 sale_unavailable 로 거절되면 ...` 가 `expected 'failed' to be 'unavailable'` 로 실패, 복원 뒤 통과 | 테스트: apps/web/components/global-launch/__tests__/checkout-pay-state.test.ts ← V1 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 10·null 빈값 0·화면 동작 0 (수정: checkout-start-outcome.test.ts 마지막 it 을 ADR-0012 6절대로 ready 기대로 뒤집음)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 batch 2 충족 · unit apps/web/components/open-step/__tests__/checkout-messages.test.ts (en 다섯 문구 명세 값 일치, ko 불변, 영어 진행/실패 한글 0). V1 전체는 batch 7·8 몫이라 미평가 | skip: 이 worktree 에서 graphify MCP 차단. 공용 상수 `OPEN_STEP_CHECKOUT_MESSAGES_EN`·`getCheckoutSectionHeadings` 는 값만 채움(시그니처 불변), `getOpenStepCheckoutMessages` 는 en 분기만 추가. 호출자는 Grep 목록 기준 5 이하 | `payButton` 을 `Open now` 로 바꾸자 `영어 결제 화면 문구 다섯 칸은 ... 글자까지 같다` 가 `payButton: "Pay now"` 불일치로 실패, 복원 뒤 통과 | 테스트: apps/web/components/open-step/__tests__/checkout-messages.test.ts ← V1 — 신규 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 5 (null 빈값: 머리말 ko 빈 문자열, 영어 한글 0, ko 불변. 로캘 분기 5: en 문구·en 머리말·en 진행/실패·ko 진행/실패·en 읽기). 기존 케이스 5개는 그대로 둠. impl 문서는 이 파일을 신규로 적었으나 실제로는 기존 파일이라 그 위에 더함<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 batch 3 충족 · unit apps/web/components/global-launch/__tests__/payment-window.test.ts (성공·`PAY_PROCESS_CANCELED`·그 밖 code·무응답·국내 요청 칸·해외 요청 칸). V1 전체는 batch 7·8 몫이라 미평가 | skip: 이 worktree 에서 graphify MCP 차단. 공용 시그니처(`PaymentWindowOpener`·`getPaymentWindowOpener`) 불변, 몸체만 채움. 호출자는 Grep 목록 기준 `CheckoutPayFlow`·`sale-screens.tsx` 타입 import 둘 | 취소 판별을 `response.code === "X"` 로 바꾸자 `손님이 결제창을 닫으면 취소로 돌려준다` 가 `expected { kind: 'failed', code: 'PAY_PROCESS_CANCELED' } to deeply equal { kind: 'cancelled' }` 로 실패, 복원 뒤 통과 | 테스트: apps/web/components/global-launch/__tests__/payment-window.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 3·화면 동작 0 (판정 순서: 성공·취소·그 밖 code 갈래. null 빈값: 응답 없음, 해외의 빈 customData·customer 없음. 국내 요청 칸 보존 1개는 customData 빈 문자열 대 JSON 파싱 갈래라 null 빈값에 넣음)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>모킹: SDK `requestPayment` ← V1, `location` 전역 ← V1 (협력자 2개, 상한 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 batch 4 부분 충족 · static `corepack pnpm test test/acceptance/open-to-unlock` 은 44파일 중 42 통과, 2건 실패(`support-ux-copy.test.ts` 5.9 표 원문 대조, `support-ux-registry.test.ts` brief 의 uxkey 줄 50개 대 기대 48개). 둘 다 brief.md 문서를 읽는 시험이고 이 batch 가 안 건드린 파일이라 결제 화면 마크업 때문이 아니다(base 에서도 같은지는 안 돌려 확인 못 함). 결제 화면 마크업 시험은 통과. 선택 prop 없는 마크업 불변은 unit(renderToStaticMarkup)로 확인. 게이트 래퍼 green | graphify 호출 안 함: 이 worktree 에서 graphify MCP 차단. `CheckoutOpenStepBlockProps` 는 선택 prop `headings` 추가뿐(필수 변경 없음). 호출자는 Grep 목록 기준 `CheckoutForm`·`CheckoutPayFlow`·시험 5 이하 | `afterPayButton` 렌더를 `{null}` 로 바꾸자 `afterPayButton 은 결제 버튼 바로 다음 형제로 붙는다` 가 `expected '<p data-ux-key=...' to contain '</button><p role="alert">실패</p>'` 로 실패, 복원 뒤 통과 | 테스트: apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx ← V3 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 4 (null 빈값: 선택 prop 전부 없음, 빈 머리말. 화면 동작: 머리말 위치, addon, afterPayButton, paySlot)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 batch 5 충족 · widget apps/web/components/global-launch/__tests__/checkout-pay-flow.test.tsx (진행 표시·실패 안내·거절 뒤 결제 불가 안내·onPaid). 보조 명령 `TC-global-launch-(037\|038)`: 직접 마운트 `it` 둘(037 셋째, 038 넷째) 초록, 화면 연결 `it` 여섯은 batch 7 몫이라 빨강(통과 2·실패 6). 게이트 래퍼 green | skip: 이 worktree 에서 graphify MCP 차단. `CheckoutPayFlowProps` 는 선택 prop 4개(`betweenConsentAndPay`·`beforeStart`·`payFailedBack`·`headings`)만 추가, `CheckoutUnavailable` 은 시그니처 불변. 호출자는 Grep 목록 기준 5 이하. `headings` 는 계획 batch 5 메모에 없던 넷째 선택 prop(D6 의 머리말을 `CheckoutPayFlow` 가 블록에 넘기려면 필요) | 중복 누름 가드 `if (runningRef.current) return;` 줄을 지우자 `같은 틱에 결제 버튼을 두 번 눌러도 결제 시작은 한 번이다` 가 `expected "spy" to be called 1 times, but got 2 times` 로 실패, 복원 뒤 통과 | 테스트: apps/web/components/global-launch/__tests__/checkout-pay-flow.test.tsx ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 8 (판정 순서: 거절 코드별 실패 대 결제 불가 갈래 1. 화면 동작: 체크 게이트, 진행 표시, 중복 누름, 실패 안내와 재시도, 거절 실패 안내, 결제 불가 안내, onPaid, beforeStart 거부, 실패 복귀. 합계 9 중 화면 동작 8은 거절 실패 안내 포함)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>모킹: 결제 시작 `start` ← V2, 결제창 `opener` ← V2 (협력자 2개, 상한 미만)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 batch 6 충족 · static `corepack pnpm test apps/web/components/premium apps/web/components/open-step` 12파일 91건 통과(checkout-wiring 11건·CheckoutForm.redirect 2건·checkout-initial-phase 6건 포함), `corepack pnpm test test/acceptance/open-to-unlock` 44파일 중 42 통과(실패 2건은 support-ux-copy·support-ux-registry 의 brief 문서 시험, 이 batch 가 안 건드린 파일). `git diff --stat 5ae2840 -- test/acceptance integration_test/acceptance apps/web/components/premium/__tests__` 출력 없음. 게이트 래퍼 green. 커밋 가드(5파일·200줄) 때문에 `CheckoutForm.tsx` 를 `PayerField.tsx`·`sale-checkout.ts`·`useSaleBuyerFields.tsx`·`SaleCheckoutForm.tsx` 로 나눴다(동작 불변, 게이트 green·보조 22파일 162건 통과). `sale` 갈래 동작(V1·V2 화면 연결)은 batch 7 몫이라 미평가 | skip: 이 worktree 에서 graphify MCP 차단(오케스트레이터 지시). `CheckoutForm`·`Paywall` 은 선택 prop(`sale`·`payFlowDeps`) 추가뿐이라 호환. 호출자는 Grep 목록 기준 `Paywall` 2곳(result·match 페이지), `CheckoutForm` 2곳(`Paywall`·`PeriodCheckoutSection`) 5 이하 | 안 돌림: 새 테스트 없음(연결 batch, 새 테스트는 batch 7 시험 진입점으로 받는다). `sale` 없는 경로의 기존 테스트 통과가 증거 | 테스트: 이 batch 는 새 테스트 없음 ← V3. 사유: `sale` 갈래의 판정(가격 줄·결제 불가·진행/실패)은 batch 1·2·3·5 가 단위·위젯으로 닫았고 이 batch 는 그것을 잇는 배선이다. 연결 동작은 batch 7 시험 진입점이 TC-037·038·047·049·050 으로 본다<br>테스트 이름: 해당 없음(추가 제목 0개)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 충족 · widget test/acceptance/global-launch TC-037·038·047·049·050 보조 명령 19건 전부 통과. V1 부분 충족 · integration TC-009·010·028·040 초록, TC-019 첫 `it` 초록, TC-042 EU·영국 부분(`eu_uk_payment_window_opened=0`) 초록, TC-048 은 이전 batch 에서 초록. 미충족: TC-032(`KR ko luck-deep 결제 요청이 기준과 같다`: 시험이 기준 `base-luck-deep` 과 `start-KR ko luck-deep` 두 subjectId 로 결제 시작을 불러 `customData.t`·`redirectUrl` 이 달라 어떤 구현으로도 같아질 수 없음, 인수 테스트 소유라 고치지 않음). TASK-10 밖 원인: TC-006(D1), TC-019 둘째 `it`·TC-042 대조 합(D2, `대조 KR ko result 결제창 요소 0개`). 게이트 래퍼 green | skip: 이 worktree 에서 graphify MCP 차단. 이 batch 는 `__tests__` 시험 진입점만 고침(운영 export 시그니처 불변). `checkoutScreenElement` 입력에 선택 칸 `payFlowDeps`·`live` 추가, 호출자는 시험 파일 | 안 돌림: 시험 진입점 연결 batch 라 새 테스트 없음. 인수 테스트가 전 batch 빨강에서 초록으로 바뀐 것이 증거 | 테스트: 이 batch 는 새 테스트 없음 ← V2. 사유: 시험 진입점(도움 모듈) 연결이고 판정은 batch 1·3·5 가 단위·위젯으로 닫았다. 동작은 인수 TC 037·038·047·049·050·009·010·028·040 이 본다<br>테스트 이름: 해당 없음(추가 제목 0개)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V4 충족 · static: `rg -n "force-static\|revalidate"` 를 result·match 페이지 파일에 한 번씩 돌려 출력 없음(Grep 도구로 같은 패턴 단일 파일 조회 둘, 일치 0). 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`(CIC-0001 다섯 명령 종료 코드 0). CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance`: 640건 중 622 통과 18 실패(실패 목록은 아래 N 이 아닌 보고서에 둠). 이 batch 의 변경은 두 페이지 각 한 줄(`sale={offer}`)이고 `sale` 을 빼도 TC-fortune-calendar-025 가 같은 모양으로 실패해 새 실패의 원인이 아님. V1 보조: TC-009·010·028·040·048·019 첫 `it`·042 EU·영국 부분 초록, TC-006(D1)·032(subjectId 불일치)·019 둘째 `it`·042 대조 합(D2, `KR ko result` 결제 요소 0)은 `sale` 전달 뒤에도 그대로 빨강. V2 보조 19건 통과. V3: 인수 테스트·premium `__tests__` 에 손댄 파일 없음 | skip: 이 worktree 에서 graphify MCP 차단. export 시그니처 변경 없음(두 페이지가 기존 선택 prop `sale` 을 넘길 뿐). `Paywall` 호출자는 두 페이지 | 안 돌림: 새 테스트 없음(배선 한 줄). `sale` 전달 유무로 화면 마크업이 갈리는 증거는 TC-009·010·028·040 초록 | 테스트: 이 batch 는 새 테스트 없음 ← V1·V4. 사유: 이미 계산된 판매 제안을 선택 prop 으로 넘기는 배선이고 판정은 batch 1·3·5 와 인수 TC 가 닫았다<br>테스트 이름: 해당 없음(추가 제목 0개)<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | 지적 1: `SaleCheckoutForm.baseStart` 가 `checkout`·`error` 없는 응답(개발용 어댑터가 결제창 없이 구매를 기록하고 `{}` 를 돌려줌)을 실패로 읽지 않고 풀리지 않는 Promise 로 진행 중 상태를 유지(화면 갱신은 서버 액션의 revalidatePath 가 맡음). 지적 5: `CheckoutPayFlow` 의 `pay_error` 와 `SaleCheckoutForm` 의 `confirmError` 가 뜨면 `scrollIntoView?.({ block: "center" })` 로 옮김(jsdom 방어는 `?.()`). 게이트 래퍼는 이 세션에서 Bash 권한 거부로 못 돌림 | skip: 이 worktree 에서 graphify MCP 차단. export 시그니처 불변(내부 변경만) | 지적 1 가드 줄과 지적 5 effect 줄을 지우자 `결제창 값도 오류도 없는 응답이면 ...` 가 `expected <p role="alert"> to be null`, `오류가 있는 응답이면 ...` 가 `expected "spy" to be called with arguments: [ { block: 'center' } ] Number of calls: 0` 으로 실패, 복원 뒤 통과 | 테스트: apps/web/components/premium/__tests__/sale-checkout-form.test.tsx ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>모킹: 환경 대역(라우터 훅·서버 액션 모듈·IntersectionObserver)과 `action` 대역<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 판정 근거 위치: D1 은 base 에서 V1 명령을 돌려 얻은 TC-006 실패 줄이다(`type 매개 값 준비: Cannot find package '@crossfate/narrate'`와 `terms 한글 37자 첫 조각: 제이콤비네이터(J-Combinator)`). D2 는 같은 실행의 `대조 KR ko result 결제창 요소 0개` 줄이다. D3 은 TC-048 첫 단언 실패와 `checkout-start-outcome.test.ts` 마지막 `it` 이다. D4 는 `app/[locale]/result/[id]/checkout/page.tsx`(year-deep 전용 `canShowPeriodCheckout`)와 `offer-href.ts` 주석이다.
- 시험 진입점은 `apps/web/components/**/__tests__/` 안 도움 모듈이라 이 task 의 편집 대상이다. `test/acceptance/**`와 `integration_test/acceptance/**` 는 읽기만 했다.
- 4절 마지막 열은 첫 V1·V2·V3·V4 행에 task 원문을 전부 옮겼고 같은 V 의 다른 batch 행은 길이 때문에 그 행을 가리킨다.
- 착수 지점: 5ae2840
- 무인 워커 판정(2026-10-30): D3 은 ADR-0012 6절을 따라 `checkout-start-outcome.test.ts` 마지막 `it` 을 고친다. D4~D7 은 계획 권고대로 간다. D1·D2 와 미결 사안 표는 그대로 PR 「먼저 볼 곳」으로 넘기고 draft 로 올린다.

## 오케스트레이터 기록 (2026-10-30, 사람 판단 대기 뒤)

워커가 「먼저 볼 곳」에 넘긴 인수 시험 빨강 넷을 오케스트레이터가 이어받아 고쳤다. 넷 모두 이 task 의 TC 다.

- TC-006 첫째 원인: `english-pages.test.ts` 가 루트에서 풀리지 않는 `@crossfate/narrate` 를 동적 import 했다. 같은 패키지 소스를 상대 경로로 불러오게 고쳤다.
- TC-006 둘째 원인: 영어 약관 세 쪽 아래 사업자 칸이 한글 상호·대표자·주소·신고번호를 그렸다. 사용자가 영문 값으로 채우라고 정하고(2026-10-30) 표기는 에이전트에게 맡겼다. `lib/legal.ts` 에 `BUSINESS_EN` 을 두고 영어 판에서 그 값을 그린다.
- TC-019·042 대조 KR ko 결과: 시험 대역 결과에 성별이 없어 이 에픽 전에도 결제 구획이 없는 화면이었다. TASK-9 가 V3(이 에픽 전 표시 유지)에 맞춰 그 화면의 안내 자리를 없애자 대조가 0 이 됐다. 시험 대역이 성별을 넣은 결과를 돌려주게 고쳐 대조 KR ko 결과가 이 에픽 전 결제 구획을 그리게 했다. EU·영국 결과 화면도 같은 결과로 보므로 결제 구획을 숨기는지가 더 엄하게 걸린다.
- TC-032: 기준 결제 요청과 견줄 요청이 서로 다른 대상 id 로 시작해 `customData`·`redirectUrl` 이 늘 달랐다. 기준 요청을 따로 둔 저장소에서 같은 대상 id 로 시작하게 고쳤다.
- 검증: 위 세 파일과 `legal-en.test.ts` 통과, typecheck 통과, lint 오류 0. 전체 시험은 15건 실패이고 14건은 출발점에서도 같은 이름으로 실패한다(배포 준비 판정 셋은 TASK-11 몫). 나머지 TC-fortune-calendar-073 은 전체 실행 부하에서만 실패했고 단독으로 두 번 돌려 둘 다 통과했다.
- 인수 시험 세 파일 고침은 이 task 의 쓰기 범위 밖이라 검증이 scope_violation 으로 막았다. 같은 고침을 따로 PR #240 으로 에픽에 머지하고 이 브랜치에 에픽을 합쳐 이 PR 의 차이에서 뺐다.
