<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-13
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-9
deps: [TASK-0m, TASK-0b, TASK-3]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-024, REQ-open-to-unlock-025, REQ-open-to-unlock-026, REQ-open-to-unlock-028, UX-open-to-unlock-04, UX-open-to-unlock-05]
tested-by: [TC-open-to-unlock-050, TC-open-to-unlock-051, TC-open-to-unlock-052, TC-open-to-unlock-053, TC-open-to-unlock-058, TC-open-to-unlock-059]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/INDEX.md
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-9-52df80a9a9bb
---

# TASK-9: 결제 화면의 다섯 요소와 계약 내용 화면의 제공 방법 칸을 열어보기 흐름 문구로 바꾸고 동의 기록 경로는 그대로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-024(결제 화면 문구), 025(계약 내용 화면 제공 방법 칸), 026(결제 화면 누구나 열기 고지), 028(동의 문구 판을 기록에 싣지 않음). UX-open-to-unlock-04·05(brief.md 5.4·5.5), UXDR-0003(brief.md 5.8), ADR-0004 2절·6절의 `CheckoutOpenStepBlock`·`ContractDeliveryMethod`·`checkout-messages.ts`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep·match-deep 구매자는 결제 화면에서 결제 버튼보다 앞에 "결제가 확인되면 이 화면에 목차와 열어보기 버튼이 보이고 열어보기를 눌러야 열린다", 열기 전 환불 기간과 연 뒤 단순 변심 환불 불가, 링크를 가진 누구나 어느 브라우저에서나 열 수 있다는 고지를 읽고 그 뜻에 동의하는 결제 확인 칸을 체크한 뒤 `결제하기` 를 누른다. 계약 내용 화면의 제공 방법 칸은 같은 흐름을 적는다. 결제 대기·실패 표시 어디에도 "결제하면 바로 이 화면에서 볼 수 있습니다"·"결제하고 열어보기"·"결제해 리포트가 열린 뒤에는" 이 없다. 결제 확인 칸 체크 시각은 지금과 같은 표·칸·꼴로 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/checkout-messages.ts`: `OPEN_STEP_CHECKOUT_MESSAGES_KO` 다섯 칸과 `OPEN_STEP_CONTRACT_MESSAGES_KO` 두 칸을 UXDR-0003 2절 표(brief.md 5.8)와 글자 그대로 채우고 `getOpenStepCheckoutMessages`·`getOpenStepContractMessages` 가 사전 `openStepCheckout.*`·`openStepContract.*` 를 읽어 없는 로캘은 ko 로 낸다. 계약 내용 칸 이름은 기존 `receipt.delivery`("제공 방법")와 같은 값이다(`context/TASK-0a.md` 4.2). 다른 로캘은 기존 결제 화면이 그 로캘로 나가면 같은 뜻으로 옮긴다.
  - `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`: 문서 순서 `delivery_method`(`p`) → `withdrawal_notice`(안내 띠 `div`) → `anyone_opens_notice`(안내 띠 `div`) → `consent_label`(`label`, 안에 `consent_checkbox`) → `pay_button`(`button`, 기본 `type="submit"`, 글 `결제하기`). `consentInputProps` 를 바꾸거나 더하지 않고 그대로 체크 칸에 넘기고, `input type="hidden"` 과 `data-ux-key` 밖의 `data-*` 를 내지 않는다(ADR-0004 2절, AC-open-to-unlock-040). 두 안내 띠는 리포트 자리 열기 전 안내 문구와 같은 클래스·토큰(본문 크기 이상, 굵게, 대비 4.5:1 이상)을 쓴다.
  - `apps/web/components/open-step/ContractDeliveryMethod.tsx`: Fragment 두 요소(`labelAs` 기본 `dt`, `valueAs` 기본 `dd`)에 Key 05.
  - 기존 결제 화면 `apps/web/components/premium/CheckoutForm.tsx`(결과·궁합 페이지의 `apps/web/components/Paywall.tsx` 안): 상품 제공 방법(`{product.delivery} {t.withdrawalNote}` 문단)·결제 확인 칸·결제 버튼 자리를 `<CheckoutOpenStepBlock messages={getOpenStepCheckoutMessages(locale)} consentInputProps={기존 체크 칸 속성} payButtonProps={기존 결제 버튼 속성} />` 하나로 바꾼다. 위쪽 상품 정보·가격과 대기·실패 표시는 그대로 둔다.
  - 기존 계약 내용 화면 `apps/web/components/premium/PurchaseReceipt.tsx`(칸 줄 `apps/web/lib/receipt.ts`): 제공 방법 칸을 `<ContractDeliveryMethod labelAs="dt" valueAs="dd" />` 로 바꾸고 다른 칸은 그대로 둔다.
  - 다섯 요소 자리에서 더는 쓰지 않는 기존 사전 값(`paywall.withdrawalNote`·`paywall.payAndOpen`·`receipt.deliveryValue`, `packages/narrate/src/locales/*/products.json` 의 `delivery`)은 TASK-0a 대응표가 다른 화면이 쓰지 않는다고 확인한 것만 지운다. 다른 화면이 쓰면 남기고 PR 본문에 그 화면을 적는다.
- 명시적 제외 (non-goals): 결제 확인·체크 시각 기록 경로(`apps/web/lib/payment/consent.ts`·`apps/web/lib/unlock.ts`·`apps/web/lib/payment/confirm.ts`·`settle.ts`·`apps/web/lib/db/**`)와 마이그레이션, 문구 판 표시·숨은 값·문구 판 고르는 요소(REQ-open-to-unlock-028, PRD 5절), 새 동의 칸, 다섯 요소 밖의 결제·계약 내용 화면 문구와 동작(PRD 5절), 리포트 자리(TASK-3)와 결과·궁합 페이지 연결(TASK-4), 약관(TASK-7), 배포 체크리스트의 새 코드가 선 시각(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 체크해야 결제할 수 있는 규칙, 결제 진행·대기·실패 동작과 결제 대행사 창 열기, 서버 액션 `unlockReport` 의 `FormData`(`consent` 필드 포함), payment-launch 결제 화면·계약 내용 화면 테스트의 동작 기대값, payment-launch TASK-11 체크 시각 테스트, i18n 로캘 검사.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브. 스텁과 TC-open-to-unlock-050~053·058·059 가 main 에 있어야 한다, INDEX N절), TASK-3(같은 `apps/web/components/open-step/` 모듈의 안내 띠 클래스와 메시지 사전 파일을 쓴다. TASK-3 이 누구나 열기 고지에 쓴 안내 띠 꼴을 그대로 가져온다)
- 외부 자원·결정: 지목된 문구가 다섯 요소 밖에서 나오면 PO 질문으로 돌린다(ADR-0004 2절). S4a 검색에서는 다섯 요소 안에서만 나왔다(`context/TASK-0a.md` 4.2). 운영 배포는 ADR-0003 2절 배포 순서 5 로 열어보기 코드와 함께 낸다(TASK-8).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-050·053 이 통과한다. 두 상품 × `idle`·`pending`·`failed` 여섯 렌더 모두 문서 전체 `textContent` 와 `title`·`aria-label`·`placeholder` 에 `OPEN_STEP_RETIRED_PHRASES_KO` 셋과 `PAYER_ONLY_PATTERNS` 가 0건이고, `idle` 렌더의 `delivery_method`·`withdrawal_notice`·`anyone_opens_notice`·`consent_label` 텍스트가 UXDR-0003 문구와 같으며 고지가 `withdrawal_notice` 뒤·`consent_label` 앞·`pay_button` 앞이다.
- [ ] V2 [widget]: 같은 명령에서 TC-open-to-unlock-051·059 가 통과한다. 다섯 요소 순서·태그, 체크 칸 `name`·`required`·`onChange`, 결제 버튼 `disabled`·`type="submit"`·`onClick`·글 `결제하기` 가 넘긴 대로이고, 블록과 두 화면의 `04` Key 요소 안에 `input[type=hidden]` 과 `data-ux-key` 밖의 `data-*` 가 없으며 체크 칸 속성 이름 집합이 `type`·`data-ux-key`·넘긴 다섯 속성뿐이다.
- [ ] V3 [widget]: 같은 명령에서 TC-open-to-unlock-052 가 통과한다. 두 상품 계약 내용 화면에 `delivery_method_label`·`delivery_method` 가 하나씩 있고 `dt`·`dd` 이며 문구가 UXDR-0003 과 같고 `/결제하면 바로/`·`/바로 (이 화면에서 )?(보실|볼) 수 있/` 가 맞지 않는다.
- [ ] V4 [integration]: 같은 명령에서 TC-open-to-unlock-058 이 통과한다(두 상품, `sqliteD1()`·`sqliteD1UpTo(4)` 의 체크 시각 `table`·`column`·`value` 같음, 칸 차이가 `purchases` 의 `OPEN_STEP_PURCHASE_COLUMNS` 셋뿐). `git diff main -- apps/web/lib/payment apps/web/lib/unlock.ts apps/web/lib/db apps/web/migrations apps/web/app/actions.ts` 출력이 비어 있다(ADR-0004 3절 리스크 셋째 행).
- [ ] V5 [static]: 기존 `CheckoutForm` 의 체크 칸·결제 버튼 속성 목록(이 PR 전 main)과 `consentInputProps`·`payButtonProps` 로 넘긴 목록을 나란히 견준 표가 PR 본문에 있고 빠진 속성이 0개다(ADR-0004 3절 리스크 첫째 행). 기존 결제 버튼이 이름을 바꿔 보이던 대기 상태(`paywall.pending`·`paywall.paying`)가 이 PR 뒤 어디에 보이는지 적는다. 다섯 요소 밖으로 보이는 표시가 사라지면 그 줄을 적고 디자이너 질문으로 돌린다. payment-launch 결제 화면·계약 내용 화면 테스트는 다섯 요소 문구 기대값 밖의 변경 없이 통과한다(`git diff main -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0003 근거).
- [ ] V6 [static]: 두 안내 띠 칸의 글자색·배경색 쌍과 대비값(WCAG 상대 휘도 공식)이 PR 본문에 있고 4.5 이상이며, 리포트 자리 안내 문구와 같은 클래스·토큰과 `--font-size-body` 이상·굵기 700 이상임을 스타일 선언 줄로 보인다. 결제 확인 칸 문구도 `--font-size-body` 이상이다.
- [ ] V7 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-open-to-unlock-058 은 지금 동작(체크 시각 기록 무변경)을 보는 TC 라 TASK-0a 뒤부터 green 일 수 있다(테스트 계획 링크 줄 `baseline: green`, TASK-0b V2). 이 task 는 그 경로를 바꾸지 않는 것으로 green 을 지킨다.
- 결제 화면 문구는 배포 순서 5 전에는 거짓이고 옛 문구가 참이다(ADR-0003 2절). 그래서 약관 배포 가지(TASK-7 V6)에 넣지 않는다.
- `payButtonProps` 는 `children` 을 받지 않아 결제 버튼 글은 늘 `결제하기` 다(UX-open-to-unlock-04). 결제 진행 표시를 버튼 글로 하던 기존 화면에서는 V5 가 그 표시의 새 자리를 확인한다.
- 2026-10-13 재계획에서 새로 만든 task 다. PRD 의 REQ-open-to-unlock-024~026·028(Q-open-to-unlock-24·26·27)과 새 ADR-0004·UXDR-0003·UX-open-to-unlock-04·05 를 맡는다.
