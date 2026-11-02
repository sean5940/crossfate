<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-02
last-reviewed: 2026-11-02
status: draft
epic-key: result-expectation-gap
task-id: TASK-18
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-18.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-18 결제 진입 제출 관측 도우미 `submitPaidCheckoutEntryForTest`

## 판정 요약

- 만드는 것: `apps/web/test-support/paid-entry-flow.ts` 의 `submitPaidCheckoutEntryForTest`. 결과 페이지 렌더 트리에서 결제 진입(`Paywall`)을 찾아 그 prop 으로 `SaleCheckoutForm.baseStart()` 와 같은 칸의 `FormData` 를 만든다. 그 값으로 운영 `unlockReport` 를 `runUnlockReportForTest`(결제창 갈래 대역)로 한 번 부른다. 돌려받은 `checkout` 에서 상품 id·대상 id 를 읽어 돌려준다. 곁가지로 `locale-flows.ts` 에 선택 인자 둘(`gender`·`prepare`)을 더하고 읽기 순수 함수 `checkout-target.ts` 를 새로 둔다.
- 지금 판정할 것: (1) 결과 id 를 얻는 길은 (가) 렌더 트리 탐색으로 한다(근거는 1절 A1). (2) `createFreeResultForTest` 로 만든 결과는 성별이 없다. 성별이 없으면 페이지가 결제 구획(`Paywall`)을 그리지 않으므로(`genderPickView`·`buildLuckReport` 가 `raw.luck` 없으면 null) `gender` 선택 인자를 더한다. 기본값이 지금 동작이라 기존 호출은 그대로다. (3) 상품·대상 읽기를 `checkout-target.ts` 로 뽑아 도우미 export 가 ADR-0016 6절의 두 이름만 남게 한다. 셋 모두 task 본문을 어기지 않는 구체화이고 `apps/web/test-support/**` 안이다.
- 남은 위험: 렌더 트리 탐색은 `Paywall` 이 페이지 JSX 에 직접 있을 때만 닿는다. TASK-5 가 `paid_slot` 안으로 옮겨도 직접 두면 유지되고 아니면 TASK-5 가 찾는 길만 고친다(task N절). `baseStart()` 칸 이름이 바뀌면 도우미가 조용히 어긋날 수 있어 자가 시험이 칸 이름을 고정한다. 판매가 열린 `ko` 에서 대상 id 가 그 결과 id 가 아니면 운영 코드를 고치지 않고 멈춘다(task 3절). `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」의 `V{n}` 형식을 못 읽음)를 냈다. 판정을 하지 않은 것이라 V1~V4 커버와 게이트 값 다섯을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 (길 선택): (가) 를 고른다. (나) jsdom 클릭은 `SaleCheckoutForm` 이 `useI18n`·`useSearchParams`·구매자 칸 훅·`CheckoutPayFlow`·결제창 opener 를 한꺼번에 요구한다. 서버 액션을 가로채려면 시험 파일이 `vi.mock("@/app/actions")` 로 운영 `unlockReport` 를 가려야 해서 ADR-0016 6절의 "운영 `unlockReport` 를 부른다" 와 맞선다. (가) 는 `Paywall` 요소의 prop(`product.id`·`targetId`·`action`·`sale`)이 곧 `baseStart()` 가 읽는 값이라 같은 칸을 그대로 만들 수 있다. 결과 id 는 `resultPageElement` 가 렌더한 `Paywall.props.targetId` 에서만 얻는다. 시험 입력 `resultId` 는 페이지를 그리는 데만 쓰고 FormData 에 넣지 않는다.
- A2 (칸 이름): `CheckoutForm` 분기와 같게 만든다. `props.sale?.kind === "sell"` 이고 `initialPhase === undefined` 이면 `SaleCheckoutForm` 갈래다. 칸은 `locale`·`productId`·`targetId`·`consent`(`"on"`)·`offerCurrency`(`sale.currency`)·`offerAmount`(`String(sale.amount)`)다. 그 밖에는 `LegacyCheckoutForm` 갈래다. 칸은 숨은 `locale`·`productId`·`targetId` 와 동의 `consent`(`"on"`)다. 모은 칸 이름과 갈래를 파일 머리 주석과 PR 본문에 적는다.
- A3 (진입 없음): `Paywall` 요소를 못 찾으면(산 결과·판매 닫힌 로캘·성별 없는 결과) `resultId` 를 담은 오류로 throw 한다. 빈 관측을 돌려주지 않는다. `Paywall.props.action` 이 운영 `unlockReport` 와 다르면 같은 방식으로 throw 한다. `@/app/actions` 는 `locale-flows.ts` 처럼 동적 import 한다.
- A4 (`ko` 판매 문맥): `getSaleContext` 는 `next/headers` 의 `headers()` 를 읽는다. 기존 시험도 이것을 가려서 쓴다. `result-page-element.test.ts` 는 `next/headers` 를 빈 `Headers` 로 가리고 `paid-block.test.ts` 는 요청 호스트 대역으로 가린다. 접속 나라가 비면 `ko` 는 국내 판매(KG이니시스 1,000원)로 정해진다. 그러면 `unlockReport` 가 `decideUnlockCheckout` 의 국내 갈래(`redirectUrl` 을 붙임)를 탄다. 그래서 `getSaleContext` 를 따로 가리지 않고 시험 파일이 `next/headers` 대역만 둔다. 도우미 머리 주석에 시험 파일이 가려야 할 모듈(`server-only`·`next/headers`·`next/navigation`·`next/cache`·`@/lib/db`·`@/server/purchases/purchase-store`)을 적는다. `sale-screens.tsx` 머리 주석과 같은 방식이다. `Paywall` 의 `sale` 과 서버가 다시 정한 판매 제안이 같은 문맥에서 나오므로 `offer_changed` 로 거절되지 않는다.
- A5 (읽기 순서): `checkout.customData` 를 `decodeCustomData` 로 읽어 `{productId, targetId}` 가 나오면 그 값을 쓴다. 빈 문자열이거나 해석하지 못하면 `redirectUrl` 이 `/api/payment/return/<locale>/<productId>/<targetId>` 꼴일 때 그 경로에서 읽는다(`targetId` 는 `decodeURIComponent`). 둘 다 안 되면 둘 다 null 이다. `PaymentCheckout` 에는 `redirectUrl` 칸이 없어 `"redirectUrl" in checkout` 으로 좁힌다.
- A6 (대역 결제창 갈래): `runUnlockReportForTest` 에 `prepare?: "instant" | "window"`(기본 `"instant"`)를 더한다. `"window"` 이면 대역 `prepare` 가 `{ ok: true, mode: "window", checkout }` 을 돌려준다. `checkout.customData` 는 운영 어댑터(`lib/purchase.ts` 포트원 `prepare`)처럼 `encodeCustomData(productId, targetId)` 이고 나머지 칸은 시험 고정값이다. 결제 대행사·`confirm`·`confirmPayment` 는 흉내 내지 않는다.
- A7 (로캘 타입): task 는 `AppLocale` 이라 적었지만 `locale-flows.ts` 는 `SupportedLocale`(`@/i18n/config`)을 쓰므로 그것을 쓴다. `resultPageElement` 가 받는 narrate `Locale` 과 같은 별칭이다(`config.ts` 106행). PR 본문에 적는다.
- A8 (저장소 격리): 파일 저장소 `.data` 를 쓰지 않는다. 기존 시험(`result-page-element.test.ts`·`paid-block.test.ts`)처럼 `@/lib/db` 와 `@/server/purchases/purchase-store` 를 시험 파일에서 가린다. 시험 파일 안에 메모리 `Store` 를 `vi.hoisted` 로 둔다. 결과 저장과 `findPurchase` 만 실제로 동작하고 나머지는 빈 구현이다. `integration_test/**` 의 fixture 는 import 하지 않는다(경계 밖).
- A9 (소유): `apps/web/test-support/` 는 엔지니어 소유로 가정한다(task N절). 인수 시험 경로(`test/acceptance/**`)는 건드리지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/locale-flows.ts` | 수정 | `createFreeResultForTest` 에 선택 인자 `gender` 를 더하고 `runUnlockReportForTest` 에 선택 인자 `prepare` 를 더한다. 기존 인자만 넘긴 호출의 동작은 그대로다 | qmd, read |
| `apps/web/test-support/checkout-target.ts` | 신규 | `checkout` 값에서 상품 id·대상 id 를 읽는 순수 함수 `readCheckoutTarget`(A5). 도우미 export 를 ADR-0016 6절 이름 둘로 유지하려 따로 둔다 | read |
| `apps/web/test-support/__tests__/checkout-target.test.ts` | 신규 | 읽기 순서(`customData` → `redirectUrl` → null) 판정 단위 시험. 모킹 0개 | read |
| `apps/web/test-support/paid-entry-flow.ts` | 신규 | `PaidEntryCheckoutObservation`·`submitPaidCheckoutEntryForTest` (ADR-0016 6절 글자 그대로) | read |
| `apps/web/test-support/__tests__/paid-entry-flow.test.ts` | 신규 | 자가 시험(V2). 경로에 `acceptance` 없음 | read |

읽기만 하는 파일(실재 확인함): `apps/web/components/result-layout/result-page-element.ts`(`resultPageElement(locale, id)`), `apps/web/components/Paywall.tsx`(prop 이름·`CheckoutForm` 호출 151~160행), `apps/web/components/premium/CheckoutForm.tsx`(분기 62~65행·숨은 칸 312~314행), `apps/web/components/premium/SaleCheckoutForm.tsx`(`baseStart` 76~96행), `apps/web/app/[locale]/result/[id]/page.tsx`(`Paywall` 렌더 362~375행·성별 조건 174~178행), `apps/web/app/actions.ts`(`unlockReport` 123~191행), `apps/web/lib/purchase.ts`(172행 부근 `prepare`), `apps/web/lib/payment/verify.ts`(`encodeCustomData`·`decodeCustomData`), `apps/web/server/global-launch/unlock-checkout.ts`(국내 갈래 `redirectUrl`), `apps/web/server/payment/checkout-params.ts`.

**손대지 말 것**: 위 읽기 전용 운영 코드 전부(Q-result-expectation-gap-36·AC-result-expectation-gap-007). `test/acceptance/**`·`integration_test/acceptance/**`(TASK-17). `Paywall` 에 `paid_checkout_entry` Key 달기(TASK-5). `runUnlockReportForTest`·`createFreeResultForTest` 를 쓰는 기존 호출 5개 파일도 고치지 않는다. `integration_test/acceptance/seo-geo-aeo/paid-block.test.ts`·`english-public.test.ts`, `integration_test/acceptance/global-launch/english-pages.test.ts`·`offer-area.test.ts`, `apps/web/components/global-launch/__tests__/locale-screens.tsx` 다.

## 3. Commit 로드맵

커밋 메시지 끝에 `Refs: TASK-result-expectation-gap-18` 줄을 넣는다(`product-ref.md` 가 있는 SDLC 에픽). 본문은 한국어로 쓰고 마지막에 하네스가 정한 공저 줄을 붙인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 도우미 `locale-flows` 에 성별 인자와 결제창 갈래를 더함 | `apps/web/test-support/locale-flows.ts` | 게이트 래퍼 한 줄. 기존 인자만 넘긴 호출이 같은 값을 내는지는 고친 줄 diff(기본값 `undefined`·`"instant"`)를 PR 본문에 적어 보이고 기존 seo-geo-aeo·global-launch 인수 시험의 통과·실패 수가 base 와 같은지 래퍼 출력으로 본다 |
| 2 | 결제창 요청 값에서 상품 id·대상 id 읽는 순수 함수 | `apps/web/test-support/checkout-target.ts`, `apps/web/test-support/__tests__/checkout-target.test.ts` | 게이트 래퍼 한 줄. 새 시험 파일이 실행·통과한 줄을 래퍼 출력에서 확인한다. 판정 순서와 null 빈값이라는 결함 종류 둘을 새로 쓰므로 시험 파일을 같은 batch 에 둔다 |
| 3 | 결제 진입 제출 관측 도우미와 자가 시험 | `apps/web/test-support/paid-entry-flow.ts`, `apps/web/test-support/__tests__/paid-entry-flow.test.ts` | 게이트 래퍼 한 줄. 자가 시험이 실행·통과한 줄을 PR 본문에 싣는다. `rg -n "export" apps/web/test-support/paid-entry-flow.ts` 와 `rg -n "test-support" apps/web --glob '!apps/web/test-support/**'` 출력도 PR 본문에 적는다 |

게이트 래퍼(모든 batch 공통이고 이 한 줄로만 돌린다): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap`

batch 내용 요약:

- Batch 1: `createFreeResultForTest` 입력에 `gender?: "male" | "female"` 를 더해 `parseBirthFields` 의 `gender` 칸으로 넘긴다. 없으면 지금처럼 빈 값이다. `runUnlockReportForTest` 입력에 `prepare?: "instant" | "window"` 를 더한다. `"window"` 일 때 대역 `prepare` 가 `encodeCustomData` 로 `customData` 를 만든 결제창 값을 돌려준다. `providerCalls` 는 지금처럼 `prepare` 부름마다 1씩 오른다. `encodeCustomData` 는 `@/lib/payment/verify` 에서 가져온다.
- Batch 2: `readCheckoutTarget(checkout: PaymentCheckout | PortOneCheckoutParams): { productId: string | null; targetId: string | null }`. 시험 케이스는 넷이다. `customData` 가 `encodeCustomData` 값이면 그 값. `customData` 가 `""` 이고 `redirectUrl` 이 `/api/payment/return/ko/luck-deep/<id>` 이면 `redirectUrl` 값(인코딩된 id 는 풀어서). `customData` 가 깨진 JSON 이고 `redirectUrl` 도 없으면 둘 다 null. 둘 다 있고 서로 다르면 `customData` 가 이긴다(판정 순서).
- Batch 3: `paid-entry-flow.ts` 흐름은 여섯 걸음이다. (1) `resultPageElement(locale, resultId)` 를 렌더한다. (2) 트리 탐색으로 `Paywall` 요소를 찾는다(`isValidElement` 와 `type === Paywall` 을 쓰고 `props.children` 배열·Fragment 를 재귀로 훑는다). (3) A3 의 throw 두 곳을 둔다. (4) A2 칸으로 `FormData` 를 만든다. (5) `runUnlockReportForTest({ formData, prepare: "window" })` 를 부른다. (6) 관측을 만든다(`checkoutOpened = result.checkout !== undefined`·`readCheckoutTarget`·`error = result.error ?? null`). 자가 시험은 `// @vitest-environment node` 로 두고 A8 의 가림 모듈과 메모리 `Store` 를 쓴다. `ko` 결과 A·B(`gender: "male"`)와 luck-deep 결제 확인 구매를 seed 한 결과 C 를 만든다. 단언은 셋이다. A 는 `{ checkoutOpened: true, productId: "luck-deep", targetId: A, error: null }`. B 는 `targetId` 가 B 이고 A 와 다르다. C 는 결과 id 가 든 오류로 reject 된다. 칸 이름 고정을 위해 모은 `FormData` 칸 이름 집합도 한 번 단언한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/test-support/**` 와 `.planning/epics/result-expectation-gap/impl/TASK-18.md` 만 담는지 본다. `rg -n "test-support" apps/web --glob '!apps/web/test-support/**'` 가 0줄인지 Batch 3 끝에서 본다. `locale-flows.ts` 고친 줄 diff 를 PR 본문에 적는다 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/test-support/**` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-18.md` 밖의 경로를 담지 않는다. `rg -n "test-support" apps/web --glob '!apps/web/test-support/**'` 가 0줄이다(운영 코드가 도우미를 import 하지 않는다). `locale-flows.ts` 를 고쳤으면 `runUnlockReportForTest` 의 기존 인자만 넘긴 호출의 동작이 같다는 근거(고친 줄 diff)를 PR 본문에 적는다. |
| V2 | 3 | integration | `apps/web/test-support/__tests__/paid-entry-flow.test.ts` 에서 A 는 `{ checkoutOpened: true, productId: 'luck-deep', targetId: A, error: null }` 이고 B 는 `targetId` 가 B 다. 구매를 seed 한 C 는 결과 id 가 든 오류로 reject 된다. 래퍼 출력에서 이 시험이 실행·통과한 줄을 PR 본문에 싣는다 | 자가 시험이 지금 epic root(TASK-5 전 결과 페이지) 위에서 `createFreeResultForTest` 로 만든 `ko` 결과 둘 A·B 와 메모리 구매 저장소(사지 않음)로 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: A })` 가 `{ checkoutOpened: true, productId: 'luck-deep', targetId: A, error: null }`, B 로 부르면 `targetId` 가 B 다. luck-deep 결제 확인 구매를 seed 한 결과로 부르면 결과 id 가 든 오류로 throw 한다(결제 진입 없음). `corepack pnpm test --exclude '**/acceptance/**'` 출력에서 이 시험이 실행·통과한 줄을 PR 본문에 싣는다. |
| V2 | 2 | unit | `apps/web/test-support/__tests__/checkout-target.test.ts` 에서 `customData` → `redirectUrl` → null 순서와 인코딩 id 풀기와 둘 다 있을 때 `customData` 우선을 본다. V2 의 `checkout` 읽기 판정이고 모킹은 없다 | 자가 시험이 지금 epic root(TASK-5 전 결과 페이지) 위에서 `createFreeResultForTest` 로 만든 `ko` 결과 둘 A·B 와 메모리 구매 저장소(사지 않음)로 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: A })` 가 `{ checkoutOpened: true, productId: 'luck-deep', targetId: A, error: null }`, B 로 부르면 `targetId` 가 B 다. luck-deep 결제 확인 구매를 seed 한 결과로 부르면 결과 id 가 든 오류로 throw 한다(결제 진입 없음). `corepack pnpm test --exclude '**/acceptance/**'` 출력에서 이 시험이 실행·통과한 줄을 PR 본문에 싣는다. |
| V3 | 3 | integration | 기존 seo-geo-aeo 인수 시험(`paid-block.test.ts`·`english-public.test.ts`)이 `runUnlockReportForTest`·`createFreeResultForTest` 를 거친다. 래퍼 출력의 통과·실패 수를 base 와 견준다 | TC-result-expectation-gap-006 이 import 할 `@/test-support/paid-entry-flow` 의 export 이름과 반환 칸 이름(`checkoutOpened`·`productId`·`targetId`·`error`)이 ADR-0016 6절과 글자 그대로 같다(`rg -n "export" apps/web/test-support/paid-entry-flow.ts` 출력). 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 의 seo-geo-aeo 인수 시험 결과(통과·실패 수)가 base 와 같다. PR 본문에 결과 id 를 얻은 길((가)·(나))과 칸 이름, `checkout` 값에서 상품 id·대상 id 를 읽은 칸(`customData` 또는 `redirectUrl`)을 표로 적는다(ADR-0016 N절이 TASK-0a 에 맡긴 Q-38 확인). |
| V3 | 3 | static | `rg -n "export" apps/web/test-support/paid-entry-flow.ts` 출력이 두 이름(`PaidEntryCheckoutObservation`·`submitPaidCheckoutEntryForTest`)뿐이고 반환 칸 이름이 ADR 과 같다. PR 본문 표에는 길 (가)·칸 이름(A2)·읽은 칸을 적는다. 읽은 칸은 `customData`(대역 `prepare` 가 `encodeCustomData` 로 채움)이고 `redirectUrl` 은 국내 갈래가 붙인 값이다 | TC-result-expectation-gap-006 이 import 할 `@/test-support/paid-entry-flow` 의 export 이름과 반환 칸 이름(`checkoutOpened`·`productId`·`targetId`·`error`)이 ADR-0016 6절과 글자 그대로 같다(`rg -n "export" apps/web/test-support/paid-entry-flow.ts` 출력). 이 PR 에서 `corepack pnpm test test/acceptance integration_test/acceptance` 의 seo-geo-aeo 인수 시험 결과(통과·실패 수)가 base 와 같다. PR 본문에 결과 id 를 얻은 길((가)·(나))과 칸 이름, `checkout` 값에서 상품 id·대상 id 를 읽은 칸(`customData` 또는 `redirectUrl`)을 표로 적는다(ADR-0016 N절이 TASK-0a 에 맡긴 Q-38 확인). |
| V4 | 3 | static | 게이트 래퍼 한 줄이 `install`·`test`·`typecheck`·`lint`·`build` 를 묶어 돌린 종료 코드 0 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크 1 (칸 이름 어긋남): (가) 는 `baseStart()` 의 칸 이름을 도우미가 따로 안다. `SaleCheckoutForm` 이 칸을 바꾸면 도우미가 조용히 옛 칸을 낸다. 대응은 둘이다. 자가 시험이 만든 `FormData` 칸 이름 집합을 단언한다. 파일 머리 주석에 `SaleCheckoutForm.tsx` 76~96행을 가리킨다. 운영 코드는 바꾸지 않는다(non-goal).
- 리스크 2 (트리 탐색 범위): `Paywall` 이 다른 서버 컴포넌트 안(렌더 전)으로 들어가면 요소 트리에 보이지 않는다. 지금 페이지는 직접 둔다. 대응은 못 찾을 때 throw 하는 것이다. 그러면 TASK-17 의 TC-006 이 분명히 실패하고 TASK-5 가 같은 PR 에서 찾는 길만 고친다(task N절).
- 리스크 3 (페이지 렌더 의존): 결과 페이지는 주 단위·올해·그룹 열람 기록, 소유 쿠키, 반응 저장소 같은 서버 쪽 의존을 가진다. 단계 출시 스위치(`isPhaseReleased`)가 닫혀 있으면 기록 호출이 없어 가릴 모듈이 적다. 열려 있는 환경이면 그 저장소를 시험 파일에서 더 가려야 한다. 대응은 Batch 3 에서 시험을 돌려 실제로 필요한 가림만 시험 파일에 더하는 것이다. 도우미는 가리지 않는다. 가림 목록은 `result-page-element.test.ts` 를 따른다.
- 리스크 4 (상류 확인): `ko` 사지 않은 결과에서 `targetId` 가 그 결과 id 가 아니거나 비면 운영 코드를 고치지 않고 멈춘다(`needs_human`·ADR-0016 N절 「AC-result-expectation-gap-006 관측」). 국내 갈래에서 `customData` 는 대역이 채우고 `redirectUrl` 은 운영 `decideUnlockCheckout` 이 채운다. 자가 시험은 둘 다 그 결과 id 를 싣는지 한 번 확인해 PR 본문 표에 적는다.
- 리스크 5 (공용 심볼 fan-in): `locale-flows.ts` 의 `createFreeResultForTest`·`runUnlockReportForTest` 는 export 된 도우미다. 호출 파일을 Grep 으로 셌다. 위 손대지 말 것 목록의 5개 파일이고 모두 기존 인자만 넘긴다. 둘 다 선택 인자 추가라 시그니처가 호환된다(5 이하). graphify skip 사유: 작업트리에 `graphify-out/graph.json` 이 없다(`graphify explain` 이 파일 없음 오류를 냈다).
- 트레이드오프: 대역 결제창 갈래를 기본값 `instant` 로 두어 기존 인수 시험 동작을 지킨다. 대신 새 갈래는 `submitPaidCheckoutEntryForTest` 만 `"window"` 를 넘긴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1: 바뀐 경로가 `apps/web/test-support/**` 와 이 문서뿐. 기존 인자만 넘긴 호출은 `prepare` 가 `undefined` 라 instant 를 그대로 받는다. V3: seo-geo-aeo·global-launch 인수 시험이 이 브랜치와 base(1c30802) 모두 4 실패·179 통과로 같다(실패 4건은 사이트맵 영어 약관 수로 base 에서도 난다) | skip: 작업트리에 `graphify-out/graph.json` 없음 | 미실시(선택 인자 추가라 기존 호출 동작이 바뀌지 않음) | 기존 인수 시험 재사용, 새 시험 없음 |
| 2 | V2(읽기 순서) | skip: 같은 사유 | 미실시 | `apps/web/test-support/__tests__/checkout-target.test.ts` 4건 통과 |
| 3 | V2·V3·V4: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=e8937a3`. export 는 `PaidEntryCheckoutObservation`·`submitPaidCheckoutEntryForTest` 둘. 운영 코드에서 `test-support` 를 가리키는 줄 0 | skip: 같은 사유 | 미실시 | `apps/web/test-support/__tests__/paid-entry-flow.test.ts` 4건 통과 |

## N. Notes

- 근거 대조: `context/TASK-0a.md` 3절 두 행을 지금 작업트리 Source 로 다시 맞춰 봤다. `page.tsx` 362~375행 `Paywall` 렌더와 `Paywall.tsx` 151~160행 prop 전달이 같다. `CheckoutForm.tsx` 62~65행 분기와 `SaleCheckoutForm.tsx` 76~96행 `baseStart` 칸이 같다. `unlock-checkout.ts` 국내 갈래의 `redirectUrl` 과 `lib/purchase.ts` 포트원 `prepare` 의 `encodeCustomData` 도 문서와 같다.
- 성별 없는 결과는 `Paywall` 도 `GenderPick`(소유자만)도 그리지 않는다. 그래서 TC-006 용 결과(`R_MAIN` 등)도 성별이 있어야 진입이 선다. TASK-17 은 `createFreeResultForTest({ ..., gender })` 를 쓰면 된다.
