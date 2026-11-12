<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: todo
epic-key: epic-20261104
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261104-010, REQ-epic-20261104-011, REQ-epic-20261104-014, REQ-epic-20261104-015, REQ-epic-20261104-016, REQ-epic-20261104-017, REQ-epic-20261104-018, REQ-epic-20261104-019, REQ-epic-20261104-039, UX-epic-20261104-04, UX-epic-20261104-05]
tested-by: [TC-epic-20261104-012, TC-epic-20261104-015, TC-epic-20261104-016, TC-epic-20261104-017, TC-epic-20261104-018, TC-epic-20261104-019, TC-epic-20261104-020, TC-epic-20261104-021]
decided-by: [ADR-0029, ADR-0030, UXDR-0023]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 결제 진입 부품(주소·안내 카드·고정 구매 막대)과 상품별 결제 화면 한 덩어리, 법 고지 해요체 문구 판 표와 동의 판 읽기, 영수증 청약철회 칸을 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.3(진입 부품)·2.4·2.5·2.6, UXDR-0023, 화면 명세 UX-epic-20261104-04·05(원문 사본 `context/TASK-1.md` 2~5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep·match-deep 결제 화면이 상품 정보 → 미리보기 → 접힘 → 환불 링크 → 구매자 칸 → 제한 사실 → 동의 칸 → 결제 버튼 한 덩어리로 열린다. 법 고지 문장은 `liveAt` 시각에 해요체 새 판으로 넘어가고 동의 기록은 칸을 더하지 않고 체크 시각으로 판을 가른다. 영수증 청약철회 칸에 옛 문구가 없다. 결과·궁합 화면이 쓸 결제 주소 함수·안내 카드·고정 구매 막대 부품이 서 있다(배치는 TASK-5).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/premium/{checkout-path.ts,PurchaseGuideCard.tsx,StickyBuyBar.tsx}`, `apps/web/components/result-layout/luck-deep-checkout-target.ts`, `apps/web/i18n/epic-20261104-checkout.json`(guideCard·checkout.loading 값, ko·en).
  - `apps/web/components/checkout/CheckoutScreen.tsx`, `apps/web/components/open-step/{CheckoutOpenStepBlock.tsx,legal-editions.ts,notice-style.ts}`, `apps/web/app/[locale]/result/[id]/checkout/page.tsx`·`apps/web/app/[locale]/match/[id]/checkout/page.tsx`(두 route 가 `CheckoutScreen` 을 그린다. 지금 결제 화면이 쓰는 폼·구매자 칸·상태 표시를 `buyerFields`·`statusSlot` 으로 넘긴다).
  - `apps/web/lib/receipt.ts`, `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/components/receipt/receipt-element.ts`, 영수증 다른 언어 판 `ui.paywall.withdrawalNote`(값은 `context/TASK-1.md` 5절 S4a 결정).
  - 시험 도움 `apps/web/test-support/epic-20261104/checkout.ts`(`checkoutPageElement`). `submitCheckoutForTest`·`seedPurchaseForTest`·`readConsentCheckedAtForTest` 는 TASK-0a 가 둔 것을 쓰고, 결제 폼 자리를 옮기며 경로가 바뀌면 같은 PR 에서 맞춘다.
  - `LEGAL_NOTICE_PAIRS_KO` 의 `keep`(TASK-0a 대응표 후보에서 두 글에 글자 그대로 있는 것만), `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`(화면 명세 3절 글자 그대로. match-deep 누구나 열기 문장은 지금 match-deep 문장의 끝맺음만 바꾼다), `RECEIPT_WITHDRAWAL_KO`·`RECEIPT_DELIVERY_METHOD_KO`, `getCheckoutLegalMessages`·`checkoutLegalEditionAt`·`consentEditionAt`·`endsWithHaeyo`.
  - 같은 PR 에서 고칠 비인수 시험: 띠 줄 클래스 단언과 띠 대비 시험(`notice-contrast.test.ts` 류, 접힘 밖 `restriction_sentence` 하나로 좁힘), 결제 화면 마크업·문장을 글자로 단언하는 `apps/web/**/__tests__` 의 시험(운영 상수 import·`now` 인자 꼴로).
- 명시적 제외 (non-goals): QA 소유 인수 시험 디렉터리의 파일 고치기(TASK-0b·0p·0q 몫), 결과·궁합 화면에서 지금 결제 구획을 걷고 카드·막대를 놓는 일, `ReportArea` 사이 요소 걷기, `LuckDeepEntry` 연결(TASK-5), 불러오는 중 `loading.tsx`(TASK-6), 기존 문구 키 값의 해요체 고침(TASK-4), 지금 판 법 고지 문장(`open-step-checkout.json` 의 지금 값은 `open-to-unlock` 판이라 바꾸지 않는다), 결제 대행 호출 매개변수·가격·동의 기록 저장 형식, `HAEYO_EDITION_LIVE_AT` 값(배포 PR 이 정한다), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `unlockReport`·`payWithConsentChecked`·`openCheckoutWithTracking` 동작(TC-020·021 이 `baseline: green`), 동의 체크 시각 기록 경로, 판매가 꺼진 판에서 결제 주소를 직접 열 때의 결제 불가 동작, 그룹 결제 화면(`group/[id]/checkout`, 이 에픽 밖).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 없음. `HAEYO_EDITION_LIVE_AT` 은 TASK-0a 자리값을 그대로 두고 시험은 `now` 인자로 판을 고른다.

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task1-checkout` 에서 TC-epic-20261104-015·016·017·018·019 가 통과한다(결제 화면 한 덩어리 순서와 접힘 밖 표시, 환불 링크 하나·상자 안 상자 없음, 법 고지 뜻 대조와 해요체, 영수증 청약철회 칸, 동의 판 읽기).
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/epic-20261104/task1-sticky-buy-bar` 에서 TC-epic-20261104-012 가 통과한다(고정 구매 막대 노출·숨김·링크 이동만).
- [ ] V4 [golden]: `corepack pnpm test test/acceptance/epic-20261104/task1-checkout-golden` 에서 TC-epic-20261104-020·021 이 통과한다(결제 대행 요청 매개변수와 동의 미체크·실패 표시가 골든과 같다, `baseline: green` 보존).
- [ ] V5 [static]: `rg -n "취소·환불 정책" apps/web/components/checkout apps/web/components/open-step apps/web/app/\[locale\]/result/\[id\]/checkout apps/web/app/\[locale\]/match/\[id\]/checkout` 가 0줄이고, `rg -n "border-l-4|border-l-\[4px\]" apps/web/components/open-step/notice-style.ts` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시험 파일 이름(`task1-…`)은 TASK-0b 가 이 task 의 TC 만 담아 만든다. 파일 머리 문구 단언은 `assertGuideCardCopy`·`assertLegalCopy`(이 task 가 채우는 상수)만 부른다(INDEX 3절).
- `notice-style.ts` 의 줄 클래스 이름은 위 V5 의 정규식이 가정이다. 실제 클래스가 다르면 그 클래스 이름으로 같은 확인을 하고 PR 본문에 적는다.
- 남은 위험: 결과 화면의 지금 결제 구획이 이 task 가 만든 결제 화면과 함께 남아 있는 사이(TASK-5 머지 전)에는 결제 진입이 둘이다. epic root 안의 중간 상태이고 운영 배포는 이 에픽 전체 한 번이다(ADR-0030).
- device_manual TC-epic-20261104-047(대비)은 결제 화면 두 판을 포함해 S5 에서 사람이 잰다. 이 task V 가 아니다.
