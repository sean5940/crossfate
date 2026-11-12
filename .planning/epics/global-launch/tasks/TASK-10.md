<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-10
deps: [TASK-0m, TASK-3, TASK-8, TASK-9]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-005, REQ-global-launch-006, REQ-global-launch-010, REQ-global-launch-016, REQ-global-launch-019, REQ-global-launch-022, REQ-global-launch-023, REQ-global-launch-026, NFR-global-launch-01, UX-global-launch-04]
tested-by: [TC-global-launch-006, TC-global-launch-009, TC-global-launch-010, TC-global-launch-033, TC-global-launch-019, TC-global-launch-028, TC-global-launch-032, TC-global-launch-037, TC-global-launch-038, TC-global-launch-040, TC-global-launch-042, TC-global-launch-047, TC-global-launch-048, TC-global-launch-049, TC-global-launch-050]
decided-by: [ADR-0012, ADR-0013, ADR-0014, UXDR-0012, UXDR-0013, UXDR-0014]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-10-232398675505
---

# TASK-10: 결제 화면이 판매 제안으로 가격 줄과 공용 결제 흐름을 그리거나 EU·영국 접속에 결제 불가 화면만 그리고 진행·실패·거절 뒤 안내를 화면 언어로 보이며 영어 고지와 공통 영어 판 링크를 단다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0012 2절 「결제 화면」·「결제 진행·실패·거절」·「결제 화면 블록 자리」와 6절 `CheckoutUnavailable.tsx`·`checkout-payment-messages.ts`·`checkout-pay-state.ts`·`payment-window.ts`·`CheckoutOpenStepBlock` 선택 prop 셋·`CheckoutPayFlow.tsx`·`checkoutFlowScreenElement`·`checkoutScreenElement` 의 `country`·`globalLaunch` 칸(원문 `context/TASK-0a.md` 2절), ADR-0014 2절 「리포트 자리와 결제 화면 문구」(결제 화면 쪽)·「결제 화면 약관 링크」와 6절 `checkout-messages.ts`(원문 `context/TASK-6.md`), UXDR-0012·0014 2절, UX-global-launch-04 전 상태(brief.md 5.4). REQ-global-launch-005·006(결제창 열기)·010·016·019·022·023·026, NFR-global-launch-01.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 해외 판매 접속·나라 모름 en 은 `US$1.99` 결제 화면에서 엑심베이 결제창을 열고, 열리기 전 진행 중 표시, 실패·취소 뒤 실패 안내와 다시 결제를 본다. 한국 접속은 이 에픽 전 결제 화면 그대로(en 은 `₩` 가격과 영어 고지)다. EU·영국 접속은 상품 이름·결제 불가 안내·약관 링크만 보고, 결제 화면을 연 뒤 EU·영국 접속으로 거절된 결제 시작은 결제 확인 칸·결제 버튼 자리가 결제 불가 안내로 바뀐다. en 결제 화면의 약관 링크는 `/en/legal/...` 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/global-launch/{CheckoutUnavailable.tsx,checkout-payment-messages.ts,checkout-pay-state.ts,payment-window.ts,CheckoutPayFlow.tsx}`. `getPaymentWindowOpener` 는 포트원 브라우저 SDK `requestPayment` 에 붙이고 손님 취소 코드는 TASK-0a 대응표 값으로 가른다. ko 진행·실패 문구는 이 에픽 전 결제 화면 문구 그대로다.
  - `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`: 선택 prop 셋. 셋 다 없으면 ADR-0004 마크업 그대로.
  - `apps/web/components/open-step/checkout-messages.ts`: `OPEN_STEP_CHECKOUT_MESSAGES_EN`·`getCheckoutSectionHeadings`·`getOpenStepCheckoutMessages('en')`(UX-global-launch-04 3절 값).
  - 기존 결제 화면 컴포넌트(`apps/web/components/premium/CheckoutForm.tsx` 와 그 페이지, open-to-unlock TASK-9 가 고친 자리): 판매 제안이면 `CheckoutOpenStepBlock` 을 직접 그리던 자리를 `CheckoutPayFlow` 로 바꾸고 상품 칸(`04.product_name`·`04.price`)·약관 링크(`04.terms_link`·`04.refund_link`, `legalHref`)는 밖에 둔다. 국내 채널 진행·실패 표시도 같은 컴포넌트를 거친다. 판매 불가면 `CheckoutUnavailable` 만. 요청마다 `getSaleContext`, 정적 캐시 없음. `CheckoutPayFlow` 의 운영 `start` 는 `unlockReport` 를 부르고 `checkoutStartOutcomeOf` 로 바꾸는 래퍼, `onPaid` 는 기존 `confirmPayment` 와 결제 복귀 이동.
  - 시험 진입점 `checkoutScreenElement` 의 `country`·`globalLaunch` 칸, `checkoutFlowScreenElement`, `localePageElement` 의 `checkout_luck`·`checkout_match` 갈래.
- 명시적 제외 (non-goals): 판매 제안·결제 시작 서버 판정(TASK-3), 결제 확인(TASK-4), 결제창 안의 표시(포트원·엑심베이 몫), 한국 접속 en 국내 채널 결제창 언어(INDEX N절 상류 확인 요청 4, 이 에픽 전 그대로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): payment-launch 결제 화면 테스트, open-to-unlock 결제 화면 TC(050~053·058·059 등, 다섯 요소 문구와 동의 기록 경로), 결제 확인 칸을 체크하지 않은 제출의 기존 동작, 국내 채널 결제 요청 값.

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(`startCheckout`·`checkoutStartOutcomeOf`·`unlockReport` 의 `rejectCode`), TASK-8(`legalHref`·`TERMS_SLUG`·`REFUND_POLICY_SLUG`), TASK-9(`SaleUnavailableNotice`·`sale-messages`·`OfferArea` 의 구매 버튼 경로와 `payButtonCount` 를 함께 쓴다)
- 외부 자원·결정: 포트원 손님 취소 코드 값(TASK-0a 대응표).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(006|009|010|019|028|032|040|042|048)"` 이 통과한다(열네 en 화면 한글 0, US·SG 여덟 화면 `US$1.99`·원화 없음, 안내 자리 가격 = 결제 화면 가격, EU·영국 쉰여섯 화면 결제 요소 0·대조 1 이상, en 고지 다섯과 `/en/legal/` 링크, KR en·ko 가격과 국내 KRW, 나라 모름 en·ko 갈림, 304 화면과 152건 합 0·대조 8 이상과 출력 줄 `eu_uk_payment_window_opened=0`, 거절 코드 매핑과 리듀서).
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/global-launch -t "TC-global-launch-(037|038|047|049|050)"` 이 통과한다(진행 중 표시·`disabled`·`aria-busy`·결제 시작 1번, 실패·취소 뒤 `pay_error` 와 다시 열기, `sale_unavailable` 밖 거절은 실패 안내, DE·GB 거절 뒤 결제 불가 안내만·기록과 결제창 0·남는 요소, 나라 모름 셋의 진행·실패).
- [ ] V3 [static]: open-to-unlock 결제 화면 TC 와 payment-launch 결제 화면 테스트가 고침 없이 통과한다(diff 에 그 테스트 파일이 없다). 선택자가 Key 가 아닌 구조에 기대어 깨지는 테스트가 있으면 그 이름과 사유를 PR 본문에 적고 이 V 는 실패로 둔다(테스트 계획 5절).
- [ ] V4 [static]: `rg -n "force-static|revalidate" <결제 화면 페이지 경로>` 출력이 없거나 정적 캐시를 두지 않는 값뿐이다. CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- 이 task 는 이 에픽 화면 흐름의 마지막 통합 task 라 여러 task 에 걸친 TC(006 의 열네 화면, 042 의 304 화면과 152건)를 V 로 둔다(sdlc-plan 처리 절차 4).
- `unavailable` 은 끝 상태다. 버튼이 없어 다시 결제를 시작할 수 없고 같은 주소를 다시 열면 그때의 나라로 그려진다(UX-global-launch-04 eu-rejected).
- 검증 배포의 사람 확인(TC-global-launch-012·039·051)과 연기 테스트(043)는 TASK-11 이 체크리스트와 `smoke.mjs` 로 준비한다.

### blocked 사유 (2026-10-30)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC 4건이 이 PR 밖 원인으로 빨강이라 사람 판단이 필요합니다. draft PR https://github.com/sean5940/crossfate/pull/239 은 만들었습니다. · 세션 27ec28b4-ab4e-4d8f-a392-43fc6aa0cbc8 · 기록: ultra_run_one (2026-10-30)

### blocked 사유 (2026-10-30)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #239 · head b325fa3 · scope: {"git_only": [], "own": [".planning/epics/global-launch/impl/TASK-10.md"], "partial": true, "paths": 33, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": "integration_test/acceptance/global-launch/checkout-price.test.ts", "repo": "source"}, {"kind": "foreign_owned", "path": "integration_test/acceptance/global-launch/english-pages.test.ts", "repo": "source"}, {"kind": "foreign_o… · 검증: sdlc_task_verify (2026-10-30)
