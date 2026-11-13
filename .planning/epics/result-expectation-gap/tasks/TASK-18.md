<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-18
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
tested-by: [TC-result-expectation-gap-006]
derived: true
derived-reason: ADR-0016 6절 시험 도우미(Q-result-expectation-gap-38). 운영 코드가 아니라 TC-result-expectation-gap-006 「진입을 누른 결과」 의 관측 진입점이라 이어질 REQ 가 없다
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-17.md
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-18-854cd7c8ca2f
---

# TASK-18: 결제 진입 제출 관측 도우미 `submitPaidCheckoutEntryForTest` 를 지어 결과 페이지가 넘기는 값으로 운영 `unlockReport` 를 한 번 부르고 결제창 요청 값의 상품 id·대상 id 를 돌려준다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 「기존 인수 시험 맞추기」 결제 진입 줄과 6절 `apps/web/test-support/paid-entry-flow.ts`(Q-result-expectation-gap-38 「결제창 요청만 확인」 [log:39], `context/TASK-0a.md` 2.1). AC-result-expectation-gap-006 의 「그 진입을 누르면 그 결과의 결제 화면이 열린다」 를 TC-result-expectation-gap-006 이 이 도우미 하나로 관측한다(`context/TASK-0b.md` 2절 TC-006).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 인수 시험이 결과 id 를 손으로 넣지 않고 결과 페이지가 실제로 넘기는 값으로 결제 시작을 돌려, 결제창을 여는 요청에 그 결과와 luck-deep 이 실렸는지 본다. TASK-17(QA)이 TC-006 을 이 도우미로 다시 쓰고 TASK-5 가 그 TC 로 판정된다. 도우미 자리 `apps/web/**` 는 엔지니어 소유라 QA task 에서 뗐다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/test-support/paid-entry-flow.ts`(첫 줄 주석: 시험 진입점이라 운영 코드가 import 하지 않는다. 같은 디렉터리 `locale-flows.ts` 와 같은 꼴). ADR-0016 6절 꼴 그대로:
    - `export interface PaidEntryCheckoutObservation { checkoutOpened: boolean; productId: string | null; targetId: string | null; error: string | null }`
    - `export function submitPaidCheckoutEntryForTest(input: { locale: AppLocale; resultId: string }): Promise<PaidEntryCheckoutObservation>`. 지금 epic root 의 로캘 타입 이름이 `AppLocale` 이 아니면(예: `SupportedLocale`) 그 타입을 쓰고 PR 본문에 적는다.
  - 결과 id 를 얻는 길: `resultPageElement(input.locale, input.resultId)` 의 렌더에서 사지 않은 결과의 결제 진입이 제출하는 값을 모은다. 시험 입력 `resultId` 를 FormData 에 바로 넣지 않는다. 지금 길은 `context/TASK-0a.md` 3절 「사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길」 행이다: 페이지가 `Paywall` 에 `targetId={id}`·`action={unlockReport}` 를 넘기고 `SaleCheckoutForm.baseStart()`(76~96행)가 그 prop 으로 `locale`·`productId`·`targetId`·`consent`·`offerCurrency`·`offerAmount` 칸의 `FormData` 를 만든다(`LegacyCheckoutForm` 갈래는 숨은 칸 `targetId`). 둘 가운데 하나로 한다. (가) 렌더 트리에서 결제 진입 컴포넌트 요소를 찾아 그 prop 으로 `baseStart()` 와 같은 칸 이름의 `FormData` 를 만든다. (나) jsdom 에서 진입을 실제로 눌러 `action`(서버 액션)에 간 `FormData` 를 가로챈다. 진입 요소는 `paid_checkout_entry` Key 가 아니라 결제 진입 컴포넌트로 찾는다. 지금 epic root 에는 그 Key 가 없고(TASK-5 가 더한다) TASK-5 뒤에도 같은 컴포넌트가 `paid_slot` 안에 있다. 쓴 길과 칸 이름을 파일 머리 주석과 PR 본문에 적는다. 진입을 찾지 못하면(산 결과, 판매가 닫힌 로캘 등) 결과 id 가 든 오류로 throw 하고 빈 관측을 돌려주지 않는다.
  - 운영 `unlockReport` 부르기: ADR-0016 6절대로 `apps/web/test-support/locale-flows.ts` 의 `runUnlockReportForTest` 를 거친다. 지금 그 대역 결제 어댑터는 `prepare` 가 `{ ok: true, mode: "instant" }` 라 결제창 요청 값(`FormState.checkout`)이 생기지 않는다. 결제창 갈래가 필요하면 `runUnlockReportForTest` 에 기본값이 지금 동작인 선택 인자 하나(예: `prepare: "window"`)를 더하고, 결제창 갈래의 대역 `prepare` 는 운영 어댑터(`apps/web/lib/purchase.ts` 172행)와 같이 `encodeCustomData(productId, targetId)` 를 받은 인자로 만든다. 결제 대행사에는 닿지 않는다. 결제 확인(`confirm`·`confirmPayment`)까지 흉내 내지 않는다.
  - 관측: `checkoutOpened` 는 반환 `FormState` 에 `checkout` 이 있는가. `productId`·`targetId` 는 그 `checkout` 값에서 읽는다. 지금 `PaymentCheckout`(`lib/purchase.ts` 58행)·`PortOneCheckoutParams`(`server/payment/checkout-params.ts` 12행)에는 상품·대상 칸이 따로 없고 `customData`(`encodeCustomData` 의 `{ p, t }`, `lib/payment/verify.ts` 63행)와 `PortOneCheckoutParams.redirectUrl`(`/api/payment/return/<locale>/<productId>/<targetId>`)에 실린다. `decodeCustomData` 로 읽고, `customData` 가 빈 문자열(엑심베이)이면 `redirectUrl` 경로에서 읽는다. 둘 다 없으면 null 이다. `error` 는 반환의 `error` 값(없으면 null)이다.
  - 자가 시험(비인수): `apps/web/test-support/__tests__/paid-entry-flow.test.ts` 처럼 경로에 `acceptance` 가 없는 곳. CIC-0001 2번 명령에서 돈다.
- 명시적 제외 (non-goals): 결제 진입 폼·`Paywall`·`SaleCheckoutForm`·`CheckoutForm`·`unlockReport`·결제 어댑터·`checkout-params` 등 운영 코드 바꾸기(Q-result-expectation-gap-36 「폼을 바꾸지 않는다」, AC-result-expectation-gap-007), 결과 페이지 배치(TASK-5), `paid_checkout_entry` Key 달기(TASK-5), 인수 시험 파일(`test/acceptance/**`·`integration_test/acceptance/**`, TASK-17), 구매 기록 수·`target_id` 행 관측(Q-38 이 뺐다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `runUnlockReportForTest` 를 쓰는 seo-geo-aeo 인수 시험(`integration_test/acceptance/seo-geo-aeo/paid-block.test.ts`·`english-public.test.ts`)의 결과, 결제 시작·확인 흐름, 결과 페이지 렌더.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 판매가 열린 `ko` 사지 않은 결과에서 결제창 요청 값의 대상 id 가 그 결과 id 가 아니거나 비면 운영 코드를 고치지 않고 멈춘다(`needs_human`, ADR-0016 N절 상류 확인 요청 「AC-result-expectation-gap-006 관측」, 선택지 (a) `[S2]`·(b) `[S3]`). PR 본문에 모은 `FormData` 칸과 돌려받은 `checkout` 값을 적는다. `ko` 결제 시작이 시험 문맥에서 접속 나라 읽기(`getSaleContext`) 때문에 거절되면 기존 결제 시험(open-to-unlock·global-launch·seo-geo-aeo 인수 시험)이 쓰는 대역 방식을 따르고, 그 방식이 없으면 멈춘다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/test-support/**` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-18.md` 밖의 경로를 담지 않는다. `rg -n "test-support" apps/web --glob '!apps/web/test-support/**'` 가 0줄이다(운영 코드가 도우미를 import 하지 않는다). `locale-flows.ts` 를 고쳤으면 `runUnlockReportForTest` 의 기존 인자만 넘긴 호출의 동작이 같다는 근거(고친 줄 diff)를 PR 본문에 적는다.
- [ ] V2 [integration]: 자가 시험이 지금 epic root(TASK-5 전 결과 페이지) 위에서 `createFreeResultForTest` 로 만든 `ko` 결과 둘 A·B 와 메모리 구매 저장소(사지 않음)로 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: A })` 가 `{ checkoutOpened: true, productId: 'luck-deep', targetId: A, error: null }`, B 로 부르면 `targetId` 가 B 다. luck-deep 결제 확인 구매를 seed 한 결과로 부르면 결과 id 가 든 오류로 throw 한다(결제 진입 없음). `corepack pnpm test --exclude '**/acceptance/**'` 출력에서 이 시험이 실행·통과한 줄을 PR 본문에 싣는다.
- [ ] V3 [integration]: TC-result-expectation-gap-006 이 import 할 `@/test-support/paid-entry-flow` 의 export 이름과 반환 칸 이름(`checkoutOpened`·`productId`·`targetId`·`error`)이 ADR-0016 6절과 글자 그대로 같다(`rg -n "export" apps/web/test-support/paid-entry-flow.ts` 출력). 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 의 seo-geo-aeo 인수 시험 결과(통과·실패 수)가 base 와 같다. PR 본문에 결과 id 를 얻은 길((가)·(나))과 칸 이름, `checkout` 값에서 상품 id·대상 id 를 읽은 칸(`customData` 또는 `redirectUrl`)을 표로 적는다(ADR-0016 N절이 TASK-0a 에 맡긴 Q-38 확인).
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 2026-11-02 S4a 재진입(Q-result-expectation-gap-38 답 뒤)에서 더했다. ADR-0016 6절이 이 도우미를 `apps/web/test-support/` 에 두어 QA 쓰기 범위(`test/acceptance/**`·`integration_test/acceptance/**`) 밖이다. `apps/web/test-support/` 의 소유는 Product `pipeline.yaml` 을 이 계획 세션이 읽지 못해 `apps/web/**` 엔지니어 소유로 가정했다. 그 경로가 QA 소유면 이 task 의 `owner_function` 을 사람이 고친다.
- 이 도우미는 TASK-5 전 결과 페이지에서도 green 이다. TC-006 은 같은 `it` 안의 `01.paid_slot` 단언(스텁 조립)에서 먼저 assertion 으로 실패해 TASK-17 의 red-first 가 그대로 선다(TASK-17 N절 Q-36·37 재계획 소절 V2 줄).
- TASK-5 가 리포트 자리를 `paid_slot` 안으로 옮긴 뒤 진입 컴포넌트를 찾는 길이 깨지면 TASK-5 가 같은 PR 에서 찾는 길만 고친다(반환 칸 그대로).
