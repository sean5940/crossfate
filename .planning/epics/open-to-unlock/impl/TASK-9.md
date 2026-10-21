<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
status: active
epic-key: open-to-unlock
task-id: TASK-9
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 결제 화면의 다섯 요소와 계약 내용 화면의 제공 방법 칸을 열어보기 흐름 문구로 바꾸고 동의 기록 경로는 그대로 둔다

## 판정 요약

- 만드는 것: luck-deep·match-deep 결제 화면(`CheckoutForm`)의 제공 방법·청약철회 안내·누구나 열기 고지·결제 확인 칸·결제 버튼 자리를 `CheckoutOpenStepBlock` 하나로 바꾼다. 계약 내용 화면(`PurchaseReceipt`)의 제공 방법 칸은 `ContractDeliveryMethod` 로 바꾼다. 문구는 UXDR-0003 표(brief.md 5.8)와 글자 그대로 같은 새 사전(`apps/web/i18n/open-step-checkout.json`)에서 읽는다. 결제 확인 칸 체크 시각 기록 경로(`lib/payment`·`lib/unlock.ts`·`lib/db`·`app/actions.ts`)는 손대지 않는다. 바꾼 뒤 쓰는 곳이 없어지는 옛 사전 값은 지운다.
- 지금 판정할 것: 아래 여섯 가지는 task 파일·ADR 시그니처·S4a 대응표와 다르거나 문서에 없던 결정이다. 미결 사안 표에도 올렸다.
  1. V4 의 `git diff main -- …` 는 글자 그대로는 이미 비어 있지 않다. 선행 task 가 만든 `apps/web/migrations/0005_open_step_columns.sql`·`apps/web/lib/db/file.ts`·`apps/web/lib/db/index.ts` 세 파일의 차이가 나온다(`origin/main` 대비로 확인했고 이 worktree 에는 로컬 `main` 이 없다). 이 task 가 그 경로를 바꾸지 않았는지는 `git diff origin/epic/open-to-unlock -- <같은 경로>` 가 비어 있는지로 판정한다. 두 기준을 모두 적어 둔다(task 원문 위치: tasks/TASK-9.md 4절 V4).
  2. 계약 내용 화면의 청약철회 줄(`receipt.withdrawal`)은 `lib/receipt.ts:74` 가 `ui.paywall.withdrawalNote` 를 값으로 쓴다. 이 값에 옛 문구 "결제해 리포트가 열린 뒤에는" 이 들어 있다. `context/TASK-0a.md` 4.2 대응표(587행)는 다섯 요소 밖에서 나오지 않는다고 적었지만 이 사용처를 놓쳤다. 그래서 `paywall.withdrawalNote` 는 지울 수 없다. 이 task 가 끝나도 계약 내용 화면 청약철회 줄에 옛 문구가 남는다. PRD 5절의 "다섯 요소 밖은 바꾸지 않는다"와 REQ-open-to-unlock-025 가 제공 방법 칸만 말하는 점을 따랐다. TC-052 는 옛 문구 셋 가운데 첫째만 계약 내용 화면에서 찾으므로 통과한다. ADR-0004 2절은 다섯 요소 밖에서 나오면 PO 질문으로 돌리라고 했다. 기본값은 "그대로 둔다"이고 PO 답을 기다린다.
  3. `CheckoutOpenStepBlock` 에 `children?: ReactNode` 를 더한다. ADR-0004 6절 시그니처에 없는 선택 prop 이다. 기존 화면은 체크 칸과 결제 버튼 사이에 구매자 정보 칸(이름·휴대폰·이메일)과 결제 실패 알림을 둔다. 알림을 버튼 바로 위에 두는 이유가 코드 주석에 있다(`CheckoutForm.tsx:264`). 블록이 다섯 요소만 연속으로 그리면 이 둘을 블록 앞으로 옮겨야 하고 다섯 요소 밖 화면이 바뀐다. 선택 prop 하나로 기존 위치를 지킨다. 안 넘기면 시그니처 원문과 똑같이 동작한다.
  4. 결제 버튼 글이 `결제하기` 로 고정되므로 버튼 글로 보이던 진행 표시(`paywall.pending` "여는 중", `paywall.paying` "결제를 확인하고 있어요")를 버튼 아래 `role="status"` 한 줄로 옮긴다(V5 가 정하라는 자리). 사라지는 표시는 없다. 다만 "여는 중" 이 결제 준비 중인 상태를 가리키는 말이라 열어보기와 헷갈릴 수 있다. 문구는 다섯 요소 밖이라 그대로 두고 디자이너 확인 사항으로 올린다.
  5. 기존 제공 방법 문단에 함께 있던 `t.minorsNote`(만 19세 미만 안내)는 다섯 요소 밖이라 지우지 않는다. 별도 문단으로 가격 줄 아래·블록 위에 둔다.
  6. task 범위에 없는 파일 둘을 고친다. (a) `scripts/smoke.mjs` 는 결제 버튼을 이름 "결제하고 열어보기"·"리포트 열어보기"·"궁합 열어보기"·"여는 중" 으로 찾고 옛 청약철회 문구 "단순 변심으로 취소·환불할 수 없어요" 를 확인한다(60·268·471·476·491행). 안 고치면 이 task 뒤 연기 테스트가 깨진다. (b) 쓰는 곳이 없어지는 `paywall.consent` 와 `products.json` 의 `unlockLabel` 도 `payAndOpen`·`delivery` 와 함께 지운다. task 목록 괄호 밖이지만 이 변경이 만드는 고아 값이다.
- 남은 위험: (1) TC-050·053 은 결제 화면 전체 DOM 에서 옛 문구를 찾는다. 다섯 요소 밖에 남은 곳이 있으면 batch 2 에서 처음 드러난다(S4a 검색은 `products.json`·`ui.json` 만 봤다). (2) 결제 화면 시험은 `idle` 에 "여는 중" 이 없어야 하고 `pending` 에는 있어야 한다. 상태 줄 조건을 잘못 쓰면 payment-launch 시험 둘(`checkout-initial-phase.test.ts`·`premium-screens.test.ts`)이 깨진다. (3) V6 의 `--font-size-body` 토큰은 코드에 없다(`globals.css` 에 정의가 없다). TASK-3 이 쓴 `text-base`(16px)를 본문 크기로 읽는다. (4) 동형 삭제 batch 5 는 파일이 19개라 "파일 5개 초과 분할" 규칙의 예외다. 변경은 줄 단위 삭제 30줄 안팎이다. (5) `verify_gate_mapping.py open-to-unlock TASK-9` 가 `GATE_MAPPING=skipped` 를 냈다(사유: task 파일의 V 줄이 `- [ ] V1 [widget]: …` 꼴이라 스크립트의 V 항목 정규식이 읽지 못함). 판정을 하지 않은 것이므로 통과로 세지 않고 손으로 확인했다. 「4. 검증 매핑」에 V1~V7 이 모두 있고 게이트 칸 값이 unit·widget·integration·static 넷뿐이다. `out-of-scope`·`device` 행은 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 계약 내용 화면 청약철회 줄이 옛 문구("결제해 리포트가 열린 뒤에는")를 계속 보임 | PO(ADR-0004 2절의 PO 질문 경로)와 디자이너 | 그 줄의 새 문구를 UXDR 로 정하거나 "그대로 둔다"를 확정. 정하면 별도 task. 이 task 는 그대로 둠 |
| V4 `git diff main` 이 선행 task 차이로 이미 비어 있지 않음 | 오케스트레이터(승인자) | `origin/epic/open-to-unlock` 기준 빈 출력을 V4 충족으로 인정 |
| 진행 표시가 버튼 글에서 버튼 아래 한 줄로 이동 ("여는 중" 문구는 그대로) | 디자이너 | 위치와 문구 확인. 바꾸려면 다섯 요소 밖 문구 변경이라 별도 결정 |
| `CheckoutOpenStepBlock` 의 `children` 선택 prop 추가(ADR-0004 6절 밖) | 승인자 | 승인하면 진행. 반려하면 구매자 정보 칸·실패 알림을 블록 위로 옮기는 안으로 batch 2 를 다시 계획 |

## 1. 가정·전제

- A1 (컨테이너): 새 화면·라우트·모달을 만들지 않는다. 기존 결과·궁합 페이지의 `Paywall` 구획 안 `CheckoutForm` 요소를 바꾸고 계약 내용은 기존 `PurchaseReceipt` 안 한 줄을 바꾼다. 컨테이너 대안은 해당 없음(brief.md 5.4·5.5 가 새 라우트를 두지 않는다).
- A2 (사전 위치): TASK-3 선례(`apps/web/i18n/open-step.json` 을 `components/open-step/messages.ts` 가 `Object.hasOwn` 으로 읽고 없는 로캘은 ko)를 따른다. 새 파일 `apps/web/i18n/open-step-checkout.json` 에 `{ "ko": { "openStepCheckout": {다섯 칸}, "openStepContract": {두 칸} } }` 꼴로 둔다. `ko/ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 9개 로캘 파일이 모두 따라가야 한다. `apps/web/i18n/legal/` 아래에는 두지 않는다(약관 배포 가지 파일 목록과 겹치지 않게 한다. 이 task 의 문구는 배포 순서 5 와 함께 나간다, task N절).
- A3 (로캘): 켜진 로캘은 ko 뿐이다(`LOCALE_SETTINGS`, 나머지 8개는 `enabled: false`). 사전에는 ko 만 두고 다른 로캘은 ko 문구로 돌린다(TASK-3 의 `getOpenStepMessages` 와 같다). task 2절의 "다른 로캘은 같은 뜻으로 옮긴다"는 로캘을 켜는 시점의 일로 본다. `NEXT_PUBLIC_PREVIEW_LOCALES` 미리보기에서는 블록이 한국어로 보인다는 점을 Notes 에 남긴다.
- A4 (계약 내용 칸 이름): `receipt.delivery`("제공 방법")와 `openStepContract.deliveryMethodLabel` 값이 같다(`context/TASK-0a.md` 4.2). `receipt.delivery` 키는 지우지 않는다(`premium-screens.test.ts:73` 이 읽는다).
- A5 (계약 내용 문구의 출처): `PurchaseReceipt` 는 `useI18n()` 의 `locale` 로 `getOpenStepContractMessages(locale)` 를 불러 제공 방법 칸을 `ContractDeliveryMethod` 로 그린다. `ReceiptField` 의 `delivery` 줄은 줄 순서를 지키려고 남기고 값만 `getOpenStepContractMessages(locale).deliveryMethod` 로 바꾼다. `receipt.test.ts` 기대값은 이 값으로 바뀐다.
- A6 (스타일 위치): 체크 칸 `className` 은 `consentInputProps` 로 넘기지 않는다. TC-059 가 체크 칸 속성 이름 집합을 `type`·`data-ux-key`·넘긴 속성으로 못 박아서 블록이 체크 칸에 `class` 를 달 수 없다. 체크 칸 모양(`mt-1 accent-[var(--color-gold)]`)은 `label` 의 자손 선택자(`[&>input]:mt-1 [&>input]:accent-[var(--color-gold)]`)로 블록이 준다. 결제 버튼 `className` 도 블록 안으로 옮긴다(동작 속성이 아니다).
- A7 (결제 버튼 글): `payButtonProps` 는 `children` 을 받지 않는다. 글은 늘 `결제하기` 다. 개발용 결제(`live` 가 거짓)에서도 같다. 개발용 화면은 기존 `notice` 줄이 "돈을 받지 않았다"고 밝히므로 그대로 둔다.
- A8 (크기): 안내 띠는 TASK-3 의 `NOTICE_BOX_CLASS`(`text-base font-bold`, 16px·700)를 쓴다. 결제 확인 칸 문구는 `text-base`. 제공 방법 문단은 기존 `text-[12px] text-muted` 를 유지한다(UX 요지가 크기를 요구하지 않는다).
- A9 (UX 요지 대조): 아래 표. "충족"은 이 계획대로 구현했을 때를 기준으로 한다.

| UX 요지 (brief.md 5.4·5.5·5.8) | 이 계획 | 판정 |
|---|---|---|
| 읽기 순서: 가격 → 제공 방법 → 청약철회 안내 → 누구나 열기 고지 → 결제 확인 칸 → 결제 버튼 | 블록 문서 순서 `delivery_method`(p) → `withdrawal_notice` → `anyone_opens_notice` → `consent_label` → (children) → `pay_button` | 충족. 단 `minorsNote` 문단이 가격 줄과 블록 사이에 끼고 구매자 정보 칸·실패 알림이 `consent_label` 과 `pay_button` 사이에 낀다(기존 위치 유지) |
| 제공 방법은 결제 확인 뒤 목차와 열어보기 버튼이 보이고 눌러야 열린다고 적는다. "결제하면 바로" 는 없다 | UXDR-0003 04 제공 방법 문구 그대로 | 충족 |
| 청약철회 안내: 열기 전 환불 기간 안 문의로 전액 환불. 연 뒤 단순 변심 환불 불가. 날 단위 표현 | UXDR-0003 04 청약철회 안내 문구 그대로 | 충족 |
| 누구나 열기 고지는 체크 칸이 아니라 문구다. 결제한 브라우저만 열 수 있다는 문구는 없다 | `div` 안내 띠에 문구 그대로 | 충족 |
| 결제 확인 칸은 기존 체크 칸 하나. 새 동의 칸은 없다 | 체크 칸 1개. `consentInputProps` 그대로 | 충족 |
| 체크 동작과 체크 시각 기록은 기존 그대로. 숨은 값과 문구 판 표시는 없다 | 기록 경로 무변경(V4). 블록은 `input[type=hidden]` 과 `data-ux-key` 밖 `data-*` 를 내지 않음(V2) | 충족 |
| 결제 버튼 이름은 `결제하기`. "열어보기"·"열기" 가 없다 | `messages.payButton` 고정 | 충족. 진행 표시가 버튼 글에서 버튼 아래 줄로 이동(판정 4) |
| 청약철회·고지·결제 확인 칸 문구는 본문 크기 이상. 두 띠는 리포트 자리와 같은 색 띠 | `NOTICE_BOX_CLASS` 재사용. 확인 칸 `text-base` | 충족. `--font-size-body` 는 코드에 없어 `text-base` 로 읽음 |
| 05: 제공 방법 칸이 결제 뒤 목차·열어보기 버튼, 눌러야 열림, 그때 제공 시작 세 가지를 담는다 | UXDR-0003 05 문구 그대로 | 충족 |
| 05: 결제하면 바로 볼 수 있다는 뜻의 문구가 없다. 누구나 열기 고지를 더하지 않는다 | 제공 방법 칸만 교체. 고지 없음 | 부분 충족. 같은 화면 청약철회 줄에 옛 문구가 남음(판정 2) |

## 2. 영향 파일

`Grep` 으로 좌표를 좁힌 뒤 `Read` 로 확인한 경로다. worktree 에 `graph.json` 이 없어 graphify 는 쓰지 못했다. "신규" 파일은 아직 없어서 읽은 것이 아니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/open-step-checkout.json` | 신규 | 결제 화면 다섯 칸·계약 내용 두 칸 문구 사전(ko) | read |
| `apps/web/components/open-step/checkout-messages.ts` | 수정 | 스텁의 빈 상수를 사전에서 읽게 하고 `eslint-disable` 머리줄을 지운다. `OPEN_STEP_RETIRED_PHRASES_KO` 는 그대로 | read |
| `apps/web/components/open-step/__tests__/checkout-messages.test.ts` | 신규 | 빈 칸·폴백·옛 문구 부재 단위 검사 | read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | 스텁(빈 Fragment)을 다섯 요소로 채운다. `children` 선택 prop | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | 189~206·275~281행 자리를 블록으로 교체. 진행 표시 줄 추가 | read |
| `apps/web/components/premium/checkout-busy.ts` | 신규 | 진행 표시 문구 판정(`pending` 우선 다음 `windowOpen`)을 순수 함수로 뽑는다 | read |
| `apps/web/components/premium/__tests__/checkout-busy.test.ts` | 신규 | 위 함수의 네 조합 | read |
| `apps/web/components/premium/__tests__/checkout-wiring.test.tsx` | 신규 | 체크해야 결제 버튼이 켜지는 규칙, 진행 표시 자리, 구매자 정보 칸·알림 위치, 안내 띠 클래스·글자 크기 | read |
| `apps/web/components/open-step/ContractDeliveryMethod.tsx` | 수정 | 스텁을 `dt`·`dd`(기본)나 `th`·`td` 등을 prop 으로 고르는 두 요소 Fragment 로 채운다 | read |
| `apps/web/components/premium/PurchaseReceipt.tsx` | 수정 | `f.key === "delivery"` 줄만 `ContractDeliveryMethod` 로 바꾼다. 다른 줄·`dl`·`div` 껍데기·인쇄 구획은 그대로 | read |
| `apps/web/lib/receipt.ts` | 수정 | `delivery` 값을 `getOpenStepContractMessages(locale).deliveryMethod` 로. `withdrawal` 줄은 그대로 | read |
| `apps/web/lib/__tests__/receipt.test.ts` | 수정 | 40행 기대값만 새 문구로(UXDR-0003 05 근거) | read |
| `apps/web/components/premium/__tests__/purchase-receipt.test.tsx` | 신규 | 계약 내용 줄 순서와 다른 칸 불변 | read |
| `scripts/smoke.mjs` | 수정 | 60·268·471·476·491행의 결제 버튼 이름과 옛 청약철회 문구 | read |
| `apps/web/i18n/{ko,en,ja,zh-hant,zh-hans,th,vi,id,ar}/ui.json` | 수정 | `paywall.payAndOpen`·`paywall.consent`·`receipt.deliveryValue` 삭제(9개) | read |
| `packages/narrate/src/locales/{ko,en,ja,zh-hant,zh-hans,th,vi,id,ar}/products.json` | 수정 | 두 상품의 `delivery`·`unlockLabel` 삭제(9개). 앞 줄 쉼표 정리가 필요하다 | read |
| `packages/narrate/src/products.ts` | 수정 | `Product` 인터페이스에서 `delivery`·`unlockLabel` 삭제 | read |

읽기만 하는 파일: `apps/web/components/open-step/notice-style.ts`(`NOTICE_BOX_CLASS`), `ux-key.ts`(`UX_KEY_ATTR`), `__tests__/premium-screens.tsx`(시험 진입점), `__tests__/notice-contrast.test.ts`, `apps/web/components/Paywall.tsx`(props 를 `CheckoutForm` 에 넘기기만 한다), `test/acceptance/open-to-unlock/{checkout-screen,checkout-block,contract-screen}.test.tsx`(TC-050~053·059), `integration_test/acceptance/open-to-unlock/consent-record.test.ts`(TC-058), `integration_test/acceptance/open-to-unlock/support/ux-copy.ts`·`ux-registry.ts`.

**손대지 말 것**: `apps/web/lib/payment/**`, `apps/web/lib/unlock.ts`, `apps/web/lib/db/**`, `apps/web/migrations/**`, `apps/web/app/actions.ts`(체크 시각 기록과 `unlockReport` 의 `FormData` `consent` 필드), `<form action={formAction} onSubmit noValidate>` 껍데기와 숨은 input 셋(`locale`·`productId`·`targetId`), `confirmPayment`와 결제창 호출 effect, 약관 파일 일체(TASK-7), `Paywall.tsx` 의 상품 정보·미리보기·`StickyBuyBar`, `apps/web/i18n/legal/**`, 시험 진입점 `premium-screens.tsx` 몸체, `paywall.withdrawalNote`·`receipt.delivery` 키, 리포트 자리(TASK-3)와 페이지 연결(TASK-4).

### 지울 사전 키별 다른 화면 사용 여부

| 키 | 사용처(Grep 확인) | 처리 |
|---|---|---|
| `paywall.payAndOpen` | `CheckoutForm.tsx:280` 뿐 | 삭제(batch 5) |
| `paywall.withdrawalNote` | `CheckoutForm.tsx:192`, `lib/receipt.ts:74`, `lib/__tests__/receipt.test.ts:41` | 남김. 계약 내용 화면 청약철회 줄이 쓴다(판정 2) |
| `paywall.consent` | `CheckoutForm.tsx:205` 뿐 | 삭제(batch 5). 문구는 `openStepCheckout.consentLabel` 로 대체 |
| `receipt.deliveryValue` | `lib/receipt.ts:73`, `receipt.test.ts:40`(둘 다 batch 3 에서 대체) | 삭제(batch 5, batch 3 뒤) |
| `receipt.delivery` | `PurchaseReceipt` 의 `t[f.key]`, `premium-screens.test.ts:73` | 남김 |
| `products.json` `delivery` / `Product.delivery` | `CheckoutForm.tsx:192` 뿐. `packages/` 안 소비처 없음 | 삭제(batch 5) |
| `products.json` `unlockLabel` / `Product.unlockLabel` | `CheckoutForm.tsx:280` 뿐 | 삭제(batch 5). 바뀐 뒤 쓰는 곳이 없다 |
| `paywall.pending`·`paywall.paying` | 새 진행 표시 줄(batch 2), `checkout-initial-phase.test.ts:54`, `premium-screens.test.ts:57`, `checkout-screen.test.tsx` 의 `expectPhaseShown` | 남김 |

## 3. Commit 로드맵

게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 래퍼로만 돈다. 워커는 `pnpm` 명령을 직접 감싸 쓰지 않는다. 인수 테스트(TC)는 `corepack pnpm test test/acceptance integration_test/acceptance` 로 확인한다. 위젯 신설과 그 화면 배치(batch 2)는 나누지 않았다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결제·계약 내용 문구 사전과 메시지 모듈을 UXDR-0003 글자 그대로 채운다 | `apps/web/i18n/open-step-checkout.json`, `apps/web/components/open-step/checkout-messages.ts`, `apps/web/components/open-step/__tests__/checkout-messages.test.ts` | 새 단위 검사 `checkout-messages.test.ts`(일곱 칸이 비어 있지 않음, 'xx' 로캘이 ko 와 같음, 일곱 칸 어디에도 옛 문구 셋이 없음). `support-ux-copy.test.ts`(상수 대 brief 원문)와 TC-050·052 의 문구 전제(`expectCheckoutMessagesMatchUxdr`·`expectContractMessagesMatchUxdr`)가 통과하는지 게이트 래퍼로 확인 |
| 2 | 결제 화면의 다섯 요소를 `CheckoutOpenStepBlock` 으로 바꾸고 진행 표시를 버튼 아래로 옮긴다 | `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`, `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/components/premium/checkout-busy.ts`, `apps/web/components/premium/__tests__/checkout-busy.test.ts`, `apps/web/components/premium/__tests__/checkout-wiring.test.tsx` | 새 단위 검사 `checkout-busy.test.ts`(조건부 렌더 판정)와 새 위젯 검사 `checkout-wiring.test.tsx`. TC-050·051·053·059 가 green. payment-launch 시험 `checkout-initial-phase.test.ts`·`premium-screens.test.ts` 는 기대값 변경 없이 green. TC-058 green 유지 |
| 3 | 계약 내용 화면의 제공 방법 칸을 `ContractDeliveryMethod` 로 바꾼다 | `apps/web/components/open-step/ContractDeliveryMethod.tsx`, `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/lib/receipt.ts`, `apps/web/lib/__tests__/receipt.test.ts`, `apps/web/components/premium/__tests__/purchase-receipt.test.tsx` | TC-052 green. 새 위젯 검사 `purchase-receipt.test.tsx`(줄 순서와 다른 칸 불변). `receipt.test.ts` 기대값 변경은 40행 하나뿐 |
| 4 | 연기 테스트가 새 결제 버튼 이름과 새 청약철회 문구를 찾게 고친다 | `scripts/smoke.mjs` | `node --check scripts/smoke.mjs`. dev 서버가 있으면 `node scripts/smoke.mjs http://localhost:3000` 도 돌린다. 서버가 없는 워커 환경이면 돌리지 않고 자가검증 기록에 그렇게 적는다 |
| 5 | 바뀐 뒤 쓰는 곳이 없는 옛 사전 값을 9개 로캘에서 지운다 | 9개 `apps/web/i18n/<로캘>/ui.json`, 9개 `packages/narrate/src/locales/<로캘>/products.json`, `packages/narrate/src/products.ts` | `typecheck`(남은 접근이 있으면 `UiMessages`·`Product` 접근에서 걸린다), 전체 단위 테스트, 사용처 재확인(`paywall.withdrawalNote`·`receipt.delivery` 가 남아 있어야 한다). 동형 삭제 예외(판정 요약 남은 위험 4) |

### 배치별 구현 메모

**batch 1.** `open-step-checkout.json` 은 `{ "ko": { "openStepCheckout": { "deliveryMethod", "withdrawalNotice", "anyoneOpensNotice", "consentLabel", "payButton" }, "openStepContract": { "deliveryMethodLabel": "제공 방법", "deliveryMethod" } } }` 꼴이다. 값은 brief.md 5.8 표의 04 다섯 행과 05 한 행을 복사한다(`integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 의 `UXDR_0003` 과 같다). `checkout-messages.ts` 는 `messages.ts` 와 같은 모양으로 `Object.hasOwn` 으로 읽고 없는 로캘은 ko 를 돌려준다. `OPEN_STEP_CHECKOUT_MESSAGES_KO` 는 사전의 `ko.openStepCheckout` 이다.

**batch 2.** 블록은 훅이 없는 표시 컴포넌트다. 화면 04 키 문자열은 이 파일 안 상수로 두고 `UX_KEY_ATTR` 만 `./ux-key` 에서 가져온다. 호출처가 많은 공용 `ux-key.ts` 의 타입은 건드리지 않는다. 그리는 순서는 다음과 같다.

```
<p data-ux-key="ux.open_to_unlock.04.delivery_method" className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]">…</p>
<div data-ux-key="…withdrawal_notice" className={`mt-3 ${NOTICE_BOX_CLASS}`}>…</div>
<div data-ux-key="…anyone_opens_notice" className={`mt-3 ${NOTICE_BOX_CLASS}`}>…</div>
<label data-ux-key="…consent_label" className="mt-3 flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3 text-base leading-relaxed [&>input]:mt-1 [&>input]:accent-[var(--color-gold)]">
  <input type="checkbox" {...consentInputProps} data-ux-key="…consent_checkbox" />
  <span>…</span>
</label>
{children}
<button type="submit" {...payButtonProps} data-ux-key="…pay_button" className="mt-4 flex h-16 w-full … (기존 클래스)">결제하기</button>
```

체크 칸에는 `class`·`id`·`required` 를 더하지 않는다(TC-059 속성 집합). `data-*` 는 `data-ux-key` 하나만 쓴다.

`CheckoutForm` 쪽 변경은 다음과 같다.

- `useI18n()` 의 `locale` 로 `getOpenStepCheckoutMessages(locale)` 를 불러 블록의 `messages` 로 넘긴다.
- 체크 칸 속성은 `consentInputProps={{ name: "consent", checked: agreed, onChange: (e) => setAgreed(e.target.checked) }}` 로 넘긴다.
- 결제 버튼 속성은 `payButtonProps={{ disabled: busy || !agreed }}` 로 넘긴다.
- 블록의 자식으로 기존 구매자 정보 칸 `div`(`live` 일 때)와 결제 실패 알림 `p`(`alertRef` 그대로)를 이 순서로 넘긴다.
- 가격 줄 아래에 `<p className="mt-4 text-[12px] leading-relaxed text-[var(--color-muted)]">{t.minorsNote}</p>` 를 둔다.
- 블록 뒤에 `checkoutBusyMessage({ pending, windowOpen }, t)` 결과가 있으면 `<p role="status" className="mt-3 text-center text-[14px] text-[var(--color-muted)]">` 한 줄을 둔다. `aria-busy` 는 달지 않는다. `LoadingScreen` 의 `[role="status"][aria-busy="true"]` 를 쓰는 연기 테스트 선택자와 겹치지 않게 하려는 것이다.
- 약관 링크 줄은 그대로 둔다.

`checkoutBusyMessage(state: { pending: boolean; windowOpen: boolean }, t: { pending: string; paying: string }): string | null` 은 `pending` 이면 `t.pending`, 아니면 `windowOpen` 일 때 `t.paying`, 아니면 null 을 돌려준다. 기존 버튼 글 식 `pending ? t.pending : windowOpen ? t.paying : …` 의 앞 두 가지를 그대로 옮긴 것이다.

**batch 3.** `ContractDeliveryMethod` 는 Fragment 안에 `<Label data-ux-key="ux.open_to_unlock.05.delivery_method_label" className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">` 와 `<Value data-ux-key="…delivery_method" className="min-w-0 break-keep [overflow-wrap:anywhere] text-[14px] leading-relaxed">` 를 그린다. 클래스는 `PurchaseReceipt` 의 지금 `dt`·`dd` 와 같다. `PurchaseReceipt` 는 `fields.map` 안에서 `f.key === "delivery"` 일 때만 같은 `div className="flex gap-3"` 껍데기 안에 `<ContractDeliveryMethod messages={getOpenStepContractMessages(locale)} labelAs="dt" valueAs="dd" />` 를 그린다. `locale` 은 `useI18n()` 에서 얻는다. `PurchaseReceipt` 는 `"use client"` 이고 호출처 셋과 시험 진입점이 모두 i18n 제공자 아래에 있다.

**batch 4.** `smoke.mjs` 60행은 `name: "결제하기"` 로 바꾼다. 268·476·491행의 정규식은 `/결제하기/` 로 바꾼다. 471행의 확인 문구는 `열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다` 로 바꾼다. 476행 `openButton` 선택이 `StickyBuyBar` 버튼과 겹치는지는 워커가 마크업으로 확인한다.

**batch 5.** 9개 `ui.json` 에서 `payAndOpen`·`consent`·`deliveryValue` 줄을 지운다. 9개 `products.json` 에서는 두 상품의 `unlockLabel`·`delivery` 줄을 지운다. `delivery` 가 객체 마지막 키라 앞 줄 끝 쉼표도 함께 지운다. `products.ts` 의 `unlockLabel`·`delivery` 필드와 그 주석도 지운다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `checkout-messages.test.ts`: 한국어 일곱 칸이 모두 비어 있지 않음. `getOpenStepCheckoutMessages('xx')`·`getOpenStepContractMessages('xx')` 가 ko 와 같음. 일곱 칸 어디에도 `OPEN_STEP_RETIRED_PHRASES_KO` 셋이 없음 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-050·053 이 통과한다. 두 상품 × `idle`·`pending`·`failed` 여섯 렌더 모두 문서 전체 `textContent` 와 `title`·`aria-label`·`placeholder` 에 `OPEN_STEP_RETIRED_PHRASES_KO` 셋과 `PAYER_ONLY_PATTERNS` 가 0건이고, `idle` 렌더의 `delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_label` 텍스트가 UXDR-0003 문구와 같으며 고지가 `withdrawal_notice` 뒤·`consent_label` 앞·`pay_button` 앞이다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 2 | widget | `test/acceptance/open-to-unlock/checkout-screen.test.tsx` TC-050·053: `checkoutScreenElement` 를 두 상품 × 세 phase 로 렌더해 옛 문구와 `PAYER_ONLY_PATTERNS` 0건 확인. `idle` 의 네 문구 일치. 고지 순서 | (V1 원문 동일) `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-050·053 이 통과한다. 두 상품 × `idle`·`pending`·`failed` 여섯 렌더 모두 문서 전체 `textContent` 와 `title`·`aria-label`·`placeholder` 에 `OPEN_STEP_RETIRED_PHRASES_KO` 셋과 `PAYER_ONLY_PATTERNS` 가 0건이고, `idle` 렌더의 `delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_label` 텍스트가 UXDR-0003 문구와 같으며 고지가 `withdrawal_notice` 뒤·`consent_label` 앞·`pay_button` 앞이다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 2 | widget | `checkout-block.test.tsx` TC-051·059: 블록 단독 렌더에서 `name`·`required`·`onChange`·`disabled`·`onClick`·`type`·글 확인. 화면 렌더의 `04` Key 안 숨은 input·`data-*` 0건. 체크 칸 속성 이름 집합 | 같은 명령에서 TC-open-to-unlock-051·059 가 통과한다. 다섯 요소 순서·태그, 체크 칸 `name`·`required`·`onChange`, 결제 버튼 `disabled`·`type="submit"`·`onClick`·글 `결제하기` 가 넘긴 대로이고, 블록과 두 화면의 `04` Key 요소 안에 `input[type=hidden]` 과 `data-ux-key` 밖의 `data-*` 가 없으며 체크 칸 속성 이름 집합이 `type`·`data-ux-key`·넘긴 다섯 속성뿐이다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3 | widget | `contract-screen.test.tsx` TC-052: 두 상품 `contractScreenElement` 렌더에서 `delivery_method_label`·`delivery_method` 가 하나씩. `dt`·`dd`. 문구 일치. `/결제하면 바로/`·`/바로 (이 화면에서 )?(보실\|볼) 수 있/` 불일치. 따로 `th`·`td` 렌더 | 같은 명령에서 TC-open-to-unlock-052 가 통과한다. 두 상품 계약 내용 화면에 `delivery_method_label`·`delivery_method` 가 하나씩 있고 `dt`·`dd` 이며 문구가 UXDR-0003 과 같고 `/결제하면 바로/`·`/바로 (이 화면에서 )?(보실\|볼) 수 있/` 가 맞지 않는다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3 | widget | `purchase-receipt.test.tsx`(새): 줄 레이블이 상호·상품·결제 금액·결제 시각·거래번호·제공 방법·청약철회·문의 순서. 각 줄이 `dt` 하나와 `dd` 하나(제공 방법 줄 포함) | (V3 원문 동일) 두 상품 계약 내용 화면에 `delivery_method_label`·`delivery_method` 가 하나씩 있고 `dt`·`dd` 이며 문구가 UXDR-0003 과 같고 `/결제하면 바로/`·`/바로 (이 화면에서 )?(보실\|볼) 수 있/` 가 맞지 않는다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 2 | integration | `integration_test/acceptance/open-to-unlock/consent-record.test.ts` TC-058(baseline green). 모든 batch 의 게이트 래퍼 실행에서 계속 green 이어야 함. 두 상품. `sqliteD1()`·`sqliteD1UpTo(4)` 체크 시각 표·칸·값 같음. 칸 차이는 `OPEN_STEP_PURCHASE_COLUMNS` 셋뿐 | 같은 명령에서 TC-open-to-unlock-058 이 통과한다(두 상품, `sqliteD1()`·`sqliteD1UpTo(4)` 의 체크 시각 `table`·`column`·`value` 같음, 칸 차이가 `purchases` 의 `OPEN_STEP_PURCHASE_COLUMNS` 셋뿐). `git diff main -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력이 비어 있다(ADR-0004 3절 리스크 셋째 행). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | static | 마지막 batch 뒤 `git diff origin/epic/open-to-unlock -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력이 비어 있음(이 task 몫). 참고로 `git diff origin/main -- <같은 경로>` 는 선행 task 의 세 파일(0005 이관, `lib/db/file.ts`, `lib/db/index.ts`)만 나옴을 기록한다 | (V4 원문 동일) `git diff main -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력이 비어 있다(ADR-0004 3절 리스크 셋째 행). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 2 | widget | `checkout-wiring.test.tsx`: `checkoutScreenElement`(live)로 체크 칸 `name="consent"`·`type=checkbox`·처음 해제. 결제 버튼은 처음 `disabled`이고 글이 `결제하기`. 체크 칸을 누르면 버튼 `enabled` 다시 누르면 `disabled`. `pending` phase 는 체크해도 `disabled` 이고 버튼 뒤 `role=status` 줄이 "여는 중" 을 보임. `idle` 에는 그 줄이 없음. 구매자 정보 칸 셋이 `consent_label` 뒤·`pay_button` 앞. `failed` phase 의 `role=alert` 도 같은 위치 | 기존 `CheckoutForm` 의 체크 칸·결제 버튼 속성 목록(이 PR 전 main)과 `consentInputProps`·`payButtonProps` 로 넘긴 목록을 나란히 견준 표가 PR 본문에 있고 빠진 속성이 0개다(ADR-0004 3절 리스크 첫째 행). 기존 결제 버튼이 이름을 바꿔 보이던 대기 상태(`paywall.pending`·`paywall.paying`)가 이 PR 뒤 어디에 보이는지 적는다. 다섯 요소 밖으로 보이는 표시가 사라지면 그 줄을 적고 디자이너 질문으로 돌린다. payment-launch 결제 화면·계약 내용 화면 테스트는 다섯 요소 문구 기대값 밖의 변경 없이 통과한다(`git diff main -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0003 근거). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 2 | unit | `checkout-busy.test.ts`: `checkoutBusyMessage` 네 조합(둘 다 거짓이면 null. `pending` 만 참이면 `t.pending`. `windowOpen` 만 참이면 `t.paying`. 둘 다 참이면 `t.pending`). 결제창이 열린 상태(`windowOpen`)는 `initialPhase` 로 만들 수 없어 함수로 뽑았음 | (V5 원문 동일) 기존 결제 버튼이 이름을 바꿔 보이던 대기 상태(`paywall.pending`·`paywall.paying`)가 이 PR 뒤 어디에 보이는지 적는다. 다섯 요소 밖으로 보이는 표시가 사라지면 그 줄을 적고 디자이너 질문으로 돌린다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | static | 비교표는 이 문서 「V5 대조표 초안」을 PR 본문에 옮겨 쓴다. 명령 `git diff origin/epic/open-to-unlock -- '*.test.*'` 의 기대값 변경 줄이 `receipt.test.ts` 40행 하나와 새 테스트 파일뿐임을 확인한다(UXDR-0003 05 근거). 표 자체는 사람이 만드는 PR 본문 항목이라 기계 검사는 위 widget·unit 과 `typecheck` 가 받친다 | (V5 원문 동일) 기존 `CheckoutForm` 의 체크 칸·결제 버튼 속성 목록과 `consentInputProps`·`payButtonProps` 로 넘긴 목록을 나란히 견준 표가 PR 본문에 있고 빠진 속성이 0개다. payment-launch 결제 화면·계약 내용 화면 테스트는 다섯 요소 문구 기대값 밖의 변경 없이 통과한다(`git diff main -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0003 근거). <!-- style-exempt: task V 원문 인용 --> |
| V6 | 2 | widget | `checkout-wiring.test.tsx`: `withdrawal_notice`·`anyone_opens_notice` 의 `classList` 가 `NOTICE_BOX_CLASS` 토큰을 모두 담는다. `NOTICE_BOX_CLASS` 에 `text-base`·`font-bold` 가 있다. `consent_label` 의 `classList` 에 `text-base` 가 있다 | 두 안내 띠 칸의 글자색·배경색 쌍과 대비값(WCAG 상대 휘도 공식)이 PR 본문에 있고 4.5 이상이며, 리포트 자리 안내 문구와 같은 클래스·토큰과 `--font-size-body` 이상·굵기 700 이상임을 스타일 선언 줄로 보인다. 결제 확인 칸 문구도 `--font-size-body` 이상이다. <!-- style-exempt: task V 원문 인용 --> |
| V6 | 2 | static | 기존 `apps/web/components/open-step/__tests__/notice-contrast.test.ts` 가 `NOTICE_BOX_CLASS` 의 글자색(`--color-text`)과 배경(금색 10% + 카드색 90%) 대비 4.5 이상을 검사한다(전체 단위 테스트에 포함). 두 띠가 같은 상수를 쓰므로 한 검사가 둘을 덮는다. PR 본문 값은 이 문서 「V6 색 쌍」 | (V6 원문 동일) 두 안내 띠 칸의 글자색·배경색 쌍과 대비값(WCAG 상대 휘도 공식)이 PR 본문에 있고 4.5 이상이며, 리포트 자리 안내 문구와 같은 클래스·토큰과 `--font-size-body` 이상·굵기 700 이상임을 스타일 선언 줄로 보인다. <!-- style-exempt: task V 원문 인용 --> |
| V7 | 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 이 CIC-0001 다섯 명령(install·test(`--exclude '**/acceptance/**'`)·typecheck·lint·build)을 이 순서로 돌려 모두 종료 코드 0. 인수 테스트는 별도로 `corepack pnpm test test/acceptance integration_test/acceptance` 로 확인 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

### V5 대조표 초안 (PR 본문에 옮길 표)

기준은 이 PR 전 `origin/epic/open-to-unlock` 의 `apps/web/components/premium/CheckoutForm.tsx` 이다.

| 요소 | 기존 속성(행) | 새 위치 | 결과 |
|---|---|---|---|
| 체크 칸 | `type="checkbox"`(199) | 블록 고정 | 유지 |
| 체크 칸 | `name="consent"`(200) | `consentInputProps.name` | 유지 |
| 체크 칸 | `checked={agreed}`(201) | `consentInputProps.checked` | 유지 |
| 체크 칸 | `onChange={(e) => setAgreed(e.target.checked)}`(202) | `consentInputProps.onChange` | 유지 |
| 체크 칸 | `className="mt-1 accent-[var(--color-gold)]"`(203) | 블록 `label` 의 자손 선택자 | 이동(표시 속성. TC-059 속성 집합 때문) |
| 체크 칸을 감싼 `label` | `className`(197, 글자 13px) | 블록 `label`. 글자 `text-base` | 변경(UX 요지 본문 크기) |
| 체크 칸 문구 | `{t.consent}`(205) | `messages.consentLabel` | 문구 교체 |
| 결제 버튼 | `type="submit"`(276) | 블록 기본값 | 유지 |
| 결제 버튼 | `disabled={busy \|\| !agreed}`(277) | `payButtonProps.disabled` | 유지 |
| 결제 버튼 | `className`(278) | 블록 안 | 이동(표시 속성) |
| 결제 버튼 글 | `pending ? t.pending : windowOpen ? t.paying : live ? t.payAndOpen : product.unlockLabel`(280) | `messages.payButton`(`결제하기` 고정) | 교체. 앞 두 가지는 버튼 아래 `role=status` 줄(`checkoutBusyMessage`)로 이동 |
| 결제 버튼 | `onClick`·`formAction`·`name`·`value` | 기존에도 없음 | 해당 없음 |
| 제공 방법 문단 | `{product.delivery} {t.withdrawalNote}<br />{t.minorsNote}`(191~195) | `messages.deliveryMethod`. 청약철회는 `messages.withdrawalNotice`. `minorsNote` 는 블록 앞 별도 문단 | 교체와 분리 |
| 폼 | `action`·`onSubmit`·`noValidate`·숨은 input 셋 | 그대로 | 무변경 |

### V6 색 쌍 (손 계산이며 워커가 `notice-contrast.test.ts` 로 재확인한다)

| 칸 | 글자색 | 배경색 | 대비 | 선언 |
|---|---|---|---|---|
| 청약철회 안내 띠 | `--color-text` `#e8e6e1` (상대 휘도 0.7917) | `color-mix(in srgb, var(--color-gold) 10%, var(--color-card))`. gold `#d8b26a` 10% 와 card `#1a1e2c` 90% 를 섞은 RGB(45.0, 44.8, 50.2) (상대 휘도 0.0265) | 약 11.0:1 | `NOTICE_BOX_CLASS`(`apps/web/components/open-step/notice-style.ts:10`): `text-base font-bold … text-[var(--color-text)]` |
| 누구나 열기 고지 띠 | 같음 | 같음 | 약 11.0:1 | 같은 상수 |
| 결제 확인 칸(참고) | `--color-text`(`globals.css:33` body 상속) | `--color-ink-soft` `#151824` (상대 휘도 0.0094) | 약 14.2:1 | label 클래스 `bg-[var(--color-ink-soft)] text-base` |

## 5. 리스크·트레이드오프

- 리스크: 기존 체크 칸·결제 버튼 속성이 `consentInputProps`·`payButtonProps` 로 넘어가지 않으면 체크 없이 결제되거나 버튼이 안 눌린다(ADR-0004 3절 첫째 행). 대응: `checkout-wiring.test.tsx` 가 "체크해야 결제 버튼이 켜진다"를 직접 단언한다. V5 대조표도 PR 본문에 둔다. 체크 칸에 `value` 를 주지 않으므로 서버가 읽는 `formData.get("consent") === "on"`(`app/actions.ts:151`)이 그대로 맞는다.
- 리스크: TC-059 의 속성 집합 때문에 블록이 체크 칸에 `class` 를 달 수 없다. 대응: `label` 자손 선택자로 모양을 준다. 워커는 Tailwind 4 가 `[&>input]:` 임의 변형을 빌드에서 내는지 `build` 로 확인한다.
- 리스크: 진행 표시를 버튼 글에서 빼면 `pending`(서버 액션 진행 중) 동안 `LoadingScreen` 덮개와 상태 줄이 함께 있다. 결제창이 열린 동안(`windowOpen`)에는 비활성 `결제하기` 버튼과 상태 줄만 보인다. 대응: 덮개는 기존 그대로 두고 상태 줄은 `aria-busy` 없이 `role=status` 로 알림만 한다. 디자이너 확인(판정 4).
- 리스크: TC-050·053 이 결제 화면 전체에서 옛 문구를 찾는다. 대응: batch 2 에서 가장 먼저 돌려 본다. 다섯 요소 밖에서 걸리면 ADR-0004 2절대로 멈추고 PO 질문으로 돌린다.
- 리스크: 계약 내용 화면 청약철회 줄의 옛 문구가 남는다(판정 2). 같은 화면에서 제공 방법 칸은 "눌러야 열린다"고 말하는데 청약철회 줄은 "결제해 열린 뒤에는" 이라고 말해 두 줄의 기준이 다르다. 구매자가 읽는 화면이므로 PO 답이 늦어지면 배포 순서 5 전에 별도 task 가 필요하다.
- 리스크: `lib/receipt.ts` 가 `components/open-step/checkout-messages` 를 불러와 `lib → components` 방향 의존이 생긴다. 이 파일은 JSON 만 읽는 순수 모듈이라 순환은 없다. 허용하고 Notes 에 남긴다.
- 리스크: `scripts/smoke.mjs` 를 고쳐도 서버 없는 워커 환경에서는 돌릴 수 없다. 대응: `node --check` 로 문법만 확인한다. 사람이 배포 전에 `smoke.mjs` 를 돌릴 때 결제 버튼 이름 `결제하기` 가 하나만 잡히는지 본다.
- 공용 심볼 fan-in: graphify skip 사유는 worktree 에 `graphify-out/graph.json` 이 없어서다(`graphify explain` 이 "graph file not found" 를 냈다). 대신 `Grep` 으로 호출처를 셌다. 대조군으로 이미 아는 `Paywall` 호출처(`result`·`match` 페이지 둘과 시험 진입점)가 모두 잡히는지 먼저 봤다.
  - `PurchaseReceipt`: 호출 파일 4개(`PremiumReports.tsx` 2곳, `result/[id]/page.tsx`, `match/[id]/page.tsx`)와 시험 진입점 1개. 5 이하이고 props(`fields`, `t`)는 바꾸지 않는다.
  - `receiptFields`·`ReceiptField`: `receiptForOwner` 를 거치는 페이지 둘과 시험. 시그니처 불변.
  - `Product.delivery`·`Product.unlockLabel`: 필드를 읽는 곳이 `CheckoutForm.tsx` 하나다. 타입을 가져오는 파일은 많지만 이 두 필드를 읽는 파일은 없다.
  - `CheckoutForm`: 호출처 `Paywall.tsx` 하나.
  - `CheckoutOpenStepBlock`·`ContractDeliveryMethod`: 스텁이라 지금 소비처가 없다.
- 트레이드오프: `children` 선택 prop(판정 3)은 ADR 시그니처보다 넓다. 대신 다섯 요소 밖(구매자 정보 칸·실패 알림)의 위치가 안 바뀐다.
- 트레이드오프: 사전을 `ui.json` 이 아니라 별도 JSON 에 둔다(A2). 9개 로캘 파일을 함께 고치지 않아도 되는 대신 다른 로캘을 켜는 날 이 파일에 번역을 따로 더해야 한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족(batch 1 몫) · unit `apps/web/components/open-step/__tests__/checkout-messages.test.ts` 통과(일곱 칸 글자, 'xx' 폴백, 옛 문구 셋 부재). `support-ux-copy.test.ts`(3건)와 `consent-record.test.ts`(TC-058) green. 화면 렌더가 필요한 TC-050·051·052·053·059 는 요소가 아직 없어 red(batch 2·3 몫)이고 문구 불일치로 깨진 것은 없다. 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 공용 심볼의 시그니처·이름 변경 없음. 스텁이던 `getOpenStepCheckoutMessages`·`getOpenStepContractMessages` 와 상수 둘은 export 이름·타입이 그대로이고 값만 채웠다 | 안 돌림: 새 사전 값을 되돌리면 `support-ux-copy.test.ts` 의 상수 대조가 실패하는 구조라 따로 되돌려 보지 않았다. 대신 첫 래퍼 실행에서 내 테스트 오류(두 칸 이름이 겹쳐 6칸으로 셈)가 red 로 잡혔고 고친 뒤 green | 테스트: `apps/web/components/open-step/__tests__/checkout-messages.test.ts` ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응(일곱 칸 빈값, 없는 로캘 폴백, `Object.hasOwn` 으로 막은 기본 속성 이름 폴백, 옛 문구 부재와 그 짝인 목록 길이 확인)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · widget `test/acceptance/open-to-unlock/checkout-screen.test.tsx`(TC-050·053 통과)<br>V2 충족 · widget `test/acceptance/open-to-unlock/checkout-block.test.tsx`(TC-051·059 통과)<br>V4(batch 2 몫) 충족 · integration `integration_test/acceptance/open-to-unlock/consent-record.test.ts`(TC-058 통과). `git diff origin/epic/open-to-unlock -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력 없음<br>V5 충족 · widget `apps/web/components/premium/__tests__/checkout-wiring.test.tsx` + unit `apps/web/components/premium/__tests__/checkout-busy.test.ts`. payment-launch 시험 `checkout-initial-phase.test.ts`·`premium-screens.test.ts` 는 기대값 변경 없이 래퍼에서 통과<br>V6 충족 · widget `checkout-wiring.test.tsx`(안내 띠 두 칸이 `NOTICE_BOX_CLASS` 토큰 전부, `text-base`·`font-bold`, 결제 확인 칸 `text-base`) + static 기존 `notice-contrast.test.ts` 래퍼 통과<br>래퍼 `GATE_VERIFY_RESULT=green checks=5`. 같은 명령 전체 실행에서 TC-052(batch 3 몫)·027·060~063(TASK-7 몫)과 `support-ux-registry.test.ts` 의 UX Key 개수(brief.md 표 50줄 대 상수·기대값 48, 화면 04 여섯 Key 는 양쪽에 모두 있어 이 batch 와 무관)만 red | CheckoutOpenStepBlock: 호출 1곳(`CheckoutForm`, 새로 연결). graphify 그래프가 batch 전 시점이라 기존 호출처는 시험 1곳으로만 나옴. `children` 선택 prop 추가라 기존 호출에 호환<br>CheckoutForm: 호출처 `Paywall` 1곳, props 불변 | `payButtonProps` 를 `{ disabled: busy }` 로 되돌림 → `checkout-wiring.test.tsx` 11건 중 2건 red(처음 상태 버튼 `disabled`, 체크 해제 뒤 `disabled`) 확인 후 원복 | 테스트: `apps/web/components/premium/__tests__/checkout-busy.test.ts` ← V5 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 1<br>테스트: `apps/web/components/premium/__tests__/checkout-wiring.test.tsx` ← V5·V6 — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 9<br>테스트 이름: 제목 15개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V·결함 종류 대응(진행 표시 판정 네 조합, 체크 칸 처음 상태·켜짐·꺼짐·처리 중 유지, 진행 표시 줄 있음과 없음 짝, 구매자 정보 칸·실패 안내 위치, 안내 띠 클래스와 글자 크기). 대체 협력자는 환경 대역 넷(`next/navigation`·`@/app/actions`·`IntersectionObserver`·`scrollIntoView`)이고 판정 협력자가 아니라 `모킹:` 줄은 TC 시험 파일과 같은 근거로 생략<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족 · widget `test/acceptance/open-to-unlock/contract-screen.test.tsx`(TC-052 통과: 두 상품 `delivery_method_label`·`delivery_method` 하나씩, 기본 `dt`·`dd`, 따로 렌더한 `th`·`td`, UXDR-0003 문구 일치, 옛 문구 0건)<br>V3 충족 · widget `apps/web/components/premium/__tests__/purchase-receipt.test.tsx`(줄 이름 순서, 줄마다 `dt` 하나와 `dd` 하나, 제공 방법 밖 일곱 줄 값)<br>V4(이 batch 몫) 충족 · integration TC-058 green 유지, `git diff origin/epic/open-to-unlock -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력 없음<br>V5(이 batch 몫) · `receipt.test.ts` 기대값 변경은 40행(`delivery` 값을 새 계약 내용 문구로, UXDR-0003 05 근거). 다른 한 줄은 그 값을 부르려는 import 추가이고 기대값이 아니다<br>래퍼 `GATE_VERIFY_RESULT=green checks=5`. 인수 TC 명령에서 TC-050·051·052·053·058·059 green. red 6건은 TC-027·060~063(TASK-7 몫)과 `support-ux-registry.test.ts`(brief.md uxkey 50줄 대 기대 48, 이 task 이전부터) | skip: `graphify-out/graph.json` 이 worktree 에 없음(`graphify explain` 이 "graph file not found"). 대신 Grep 으로 `<PurchaseReceipt` 호출 5곳(`PremiumReports.tsx` 2, `match/[id]/page.tsx`, `result/[id]/page.tsx`, 시험 진입점)을 셌다. props(`fields`, `t`)·`ContractDeliveryMethod` props·`receiptFields` 시그니처는 그대로고, `PurchaseReceipt` 가 `useI18n()` 을 새로 부르므로 호출 5곳이 모두 i18n 제공자 아래에 있어야 한다(`Paywall`→`CheckoutForm` 이 같은 페이지에서 이미 `useI18n()` 을 쓴다. 빌드와 TC-052 통과) | `PurchaseReceipt` 의 `<ContractDeliveryMethod … labelAs="dt" valueAs="dd" />` 를 `labelAs="span" valueAs="p"` 로 바꿈 → 래퍼 `purchase-receipt.test.tsx` 3건 중 "모든 줄이 dt 하나와 dd 하나" 1건 red(`['SPAN','P']` 대 `['DT','DD']`) 확인 후 원복(원복 뒤 래퍼 green, 트리 해시 이전 green 과 같음) | 테스트: `apps/web/components/premium/__tests__/purchase-receipt.test.tsx` ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(줄 순서, 제공 방법 줄 분기가 만든 `dt`·`dd` 모양, 분기 밖 일곱 줄 값 불변). 대체 협력자 없음(`contractScreenElement` 를 모듈 대체 없이 렌더)이라 `모킹:` 줄 없음<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 이 batch 에 배정된 V 없음(매핑 표에 batch 4 행 없음. 연기 테스트가 새 화면과 어긋나지 않게 하는 보조 변경). static `node --check scripts/smoke.mjs` 통과. 연기 테스트 본 실행은 dev 서버가 없는 무인 환경이라 돌리지 않음<br>`StickyBuyBar` 버튼과 겹침 확인: 그 버튼의 접근 이름은 `{상품명} {가격}원`(예: "인생 흐름 상세 리포트 1,000원")이고 마크업에 "결제하기"가 없다. `apps/web` 안 "결제하기" 문자열은 `open-step-checkout.json` 의 `payButton` 뿐이라 `getByRole("button", { name: /결제하기/ })` 는 결제 버튼 하나만 잡는다. 진행 표시는 버튼 글이 아니라 아래 `role=status` 줄로 옮겨졌으므로 "여는 중" 대체 이름도 뺐다<br>래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 공용 심볼 변경 없음(스크립트 파일의 문자열·정규식 5곳만 바꿈) | 안 돌림: 판정 로직이 아니라 연기 테스트 선택자·문구 문자열 교체라 되돌려 확인할 단위 테스트가 없음 | 테스트: 미작성 — 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않음. 변경은 Playwright 연기 스크립트의 버튼 이름·확인 문구 문자열이고 그 스크립트 자체가 화면 동작 시험이다<br>주석 문체: 직역·의인화·자리 0건(주석은 추가·수정하지 않음) |
| 5 | V4 최종 충족 · static `git diff origin/epic/open-to-unlock -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력 비어 있음. TC-058 green 유지<br>V5 충족 · static `git diff origin/epic/open-to-unlock --stat` 의 테스트 파일 변경이 새 파일 넷(`checkout-messages.test.ts`·`checkout-busy.test.ts`·`checkout-wiring.test.tsx`·`purchase-receipt.test.tsx`)과 기존 `receipt.test.ts` 한 곳(40행 기대값 + 그 값을 부르는 import 한 줄)뿐. 이 batch 는 테스트 파일을 건드리지 않았다<br>V7 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build 모두 종료 코드 0). 인수 TC 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 TC-050·051·052·053·058·059 green. red 6건은 TC-027·060~063(TASK-7 몫)과 `support-ux-registry.test.ts` UX Key 개수(이 task 이전부터)뿐<br>삭제한 값의 사용처 재확인: `payAndOpen`(CheckoutForm 이 batch 2 에서 떼어 냄)·`paywall.consent`(CheckoutForm 이 `openStepCheckout.consentLabel` 로 대체)·`receipt.deliveryValue`(batch 3 에서 `receipt.ts` 가 새 문구로 대체)·`unlockLabel`·`delivery`(상품) 모두 apps/web·packages·scripts·test·integration_test 에서 읽는 곳 0건, 남은 것은 로캘 JSON 줄과 `Product` 필드뿐이어서 함께 삭제. 타입 접근이 남았으면 typecheck 에서 걸리는데 통과 | graphify: skip — `graphify-out/graph.json` 이 worktree 에 없음. 대신 Grep 으로 확인: `Product.delivery`·`Product.unlockLabel` 을 읽는 코드 0곳(타입 삭제 후 typecheck 통과로 재확인). `UiMessages` 는 `ko/ui.json` 에서 유도되는 타입이라 9개 로캘이 같은 키 셋으로 함께 줄었고 `paywall.withdrawalNote`·`receipt.delivery`·`paywall.pending`·`paywall.paying` 은 사용처가 남아 있어 두었다 | 안 돌림: 사전 값 삭제는 판정 로직이 아니고 되돌려 볼 테스트가 따로 없다. 삭제 값을 읽는 코드가 남으면 `typecheck` 가 `UiMessages`·`Product` 접근에서 red 가 되는 구조이고 래퍼 green 이 그 증거다 | 테스트: 미작성 — 결함 종류 다섯을 새로 쓰거나 고치지 않음(사전 값·타입 필드 삭제). 판정 변경이 없어 새 테스트 대상이 없다<br>주석 문체: 직역·의인화·자리 0건(`products.ts` 는 삭제한 필드의 주석 두 줄을 필드와 함께 지웠을 뿐 새 주석 없음) |

## N. Notes

- 게이트와 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 으로만 돈다. 인수 테스트(TC-050~053·058·059)는 `corepack pnpm test test/acceptance integration_test/acceptance` 로 확인한다.
- 이 worktree 에는 로컬 `main` 브랜치가 없다. task V4·V5 의 `git diff main` 은 `origin/main` 으로 읽고 이 task 몫은 `origin/epic/open-to-unlock` 기준으로 본다.
- TC-058 은 baseline green 이라 batch 1 부터 green 이어야 한다. 어느 batch 에서든 red 가 되면 체크 시각 경로를 건드린 것이다. 그 경로 파일은 이 task 의 어느 batch 에도 들어 있지 않다.
- 다른 로캘(`en` 등)을 켜는 날 `open-step-checkout.json` 에 그 로캘 항목을 더한다. 그 전까지 `NEXT_PUBLIC_PREVIEW_LOCALES` 미리보기에서는 결제 화면 다섯 요소가 한국어로 보인다.
- 후속 후보(이 task 밖): 계약 내용 화면 청약철회 줄의 새 문구(판정 2). `receipt.delivery` 키와 `ReceiptField` 의 `delivery` 값을 두 곳에서 관리하는 점 정리.
- 착수 지점: 902d84d
