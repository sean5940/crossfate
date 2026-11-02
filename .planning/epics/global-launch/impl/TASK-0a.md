<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-0a
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0012~0015 6절의 새 심볼과 시험 진입점을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다

## 판정 요약

BLOCKER 없음. 심볼 이름·인자·반환 꼴을 그대로 둘 수 없는 Source 사정은 찾지 못했다. 다만 ADR 6절의 "필수 칸"을 이 task 에서는 선택 칸으로 두는 곳이 있어 아래 "지금 판정할 것" 1번에 올렸다.

- 만드는 것: ADR-0012~0015 6절의 새 export 139개(아래 「심볼 표」)를 새 파일 33개에 타입 기본값 스텁으로 둔다. 기존 파일 21개에는 끝 선택 인자·선택 prop·새 갈래·새 메서드 선언을 더한다. 스텁은 어떤 렌더·응답·저장 동작도 바꾸지 않는다. `context/TASK-0a.md` 4절의 Source 확인 행 24개는 「Source 대응표」에 확인한 값과 근거로 옮긴다.
- 지금 판정할 것:
  1. ADR 6절과 다르게 가는 결정이다(task 2절의 "회귀 0"과 "테스트 파일 제외"를 지키려는 것). `PurchaseRecord` 새 칸 넷(`currency`·`payChannel`·`settleFailure`·`settleCheckedAt`)과 환불 세 곳(`RefundDecision` 의 `currency`·`PaymentCanceller.cancel` 입력의 `currency`·`RefundRunResult` 의 `currency`)을 이 task 에서는 선택 칸(`?`)으로 둔다. 필수 칸으로 두면 `PurchaseRecord` 객체 리터럴을 직접 쓰는 기존 시험 코드 네 곳이 typecheck 에서 깨진다(`server/purchases/__tests__/support/store-fixtures.ts`·`purchase-rules.test.ts`·`decide-refund.test.ts`·`run-refund.test.ts`). 환불 쪽은 `decideRefund` 출력에 `currency` 가 붙어 `decide-refund.test.ts` 의 `toEqual` 이 실패한다. 선택 칸이면 둘 다 시험 수정 0건으로 통과한다. 필수로 조이는 일은 저장소 구현·이관을 맡은 TASK-2 와 환불 구현 task 가 시험 픽스처와 함께 한다(원문 위치: ADR-0013 6절 `PurchaseStore`·`PaymentCanceller`·`RefundDecision`).
  2. `PortOneCheckoutParams` 에 선택 칸 셋(`payMethod?: 'CARD'`·`customData?: string`·`customer?: { fullName; phoneNumber; email }`)을 더한다. ADR 6절 주석 "이 에픽 전 국내 요청이 이 밖의 칸을 더 보내면 TASK-0a 가 그 칸을 그대로 옮긴다"를 따른 것이다. 근거는 `components/premium/CheckoutForm.tsx` 128~139행의 `requestPayment` 인자(`payMethod: "CARD"`·`customer`·`customData`)다. `customData` 에는 서명된 동의 시각이 실려 있어 국내 결제 확인(`verify.ts` 의 `decodeCustomData`)이 필요로 한다. `customer` 는 지금 브라우저가 폼 입력으로 조립한다.
  3. `resolveSaleOffer` 스텁은 `{ kind: 'sell', product, channel: 'domestic', currency: 'KRW', amount: 0 }` 를 낸다. task 2절의 "`{ kind: 'unavailable', … }` 가 아닌 가장 단순한 값"을 "판매 제안 쪽 최소값"으로 읽었다. 이 읽기가 틀리면 batch 3 만 고친다.
  4. 시험 진입점은 로케일 `en` 이 지금 꺼져 있어(`LOCALE_SETTINGS.en.enabled: false`) 운영 렌더가 404 로 간다. 그래서 스텁에서는 `en` 을 `ko` 로 바꿔 그린다. 그러면 TC 의 `hangulCount === 0`·`lang === 'en'` 단언이 던지지 않고 단언에서 실패한다. 이 대체는 시험 도움 모듈 안에만 있고 구현 task 9·10 이 걷어낸다.
  5. 정해진 상수는 task 의 아홉에 `PRIVACY_SLUG = 'privacy'` 하나를 더한다. ADR-0014 6절이 "값은 TASK-0a 가 옮긴다"고 해서 Source 값(`lib/legal.ts` 의 `LEGAL_SLUGS`)을 그대로 둔다.
- 남은 위험:
  - 진입 미들웨어가 Source 에 없다(`rewrite` 로 접두어 없는 경로를 `/ko` 로 돌린다). ADR-0014 가 가정한 "기존 이동 상태 코드"가 없으므로 TASK-6 이 새 이동 파일을 만들어야 한다. `entryResponseForTest` 스텁은 이 파일에 기대지 않는다.
  - `KR.ko.json` 이용약관 36행이 "결제는 포트원을 거쳐 KG이니시스가 처리한다"고 적는다. `overseas` 접속에서 `ko` 화면이 엑심베이로 가는 경우(ADR-0012 표)와 어긋난다. ADR-0013 N절이 말한 PO 질문이다.
  - `scripts/smoke.mjs` 는 저장소 뿌리에 있고 인자가 위치 인자 하나(`argv[2]`)다. ADR-0015 가 쓴 `--base-url`·`--eu-uk` 와 다르다. 뿌리 `scripts/` 는 이 task V5 의 허용 경로(`apps/web/**`) 밖이라 이 task 가 못 고친다.
  - 손님 취소 코드는 SDK 와 Source 어디에도 값이 없다(`response.code` 문자열만 있음). 구현 task 가 포트원 문서나 테스트 결제로 정한다.
  - `verify_gate_mapping.py global-launch TASK-0a` 가 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」에서 `V{n}` 항목을 못 읽음)로 끝났다. 판정을 안 한 것이라 통과로 세지 않는다. 「4. 검증 매핑」이 V1~V5 를 빠짐없이 싣는지와 게이트 값이 다섯 값 안인지는 손으로 확인했다(V3 만 integration·widget 두 행).
  - 본문 크기가 task 명세의 5배와 40KB 를 넘는다. 심볼 표 139행과 Source 대응표 24행을 줄이면 impl-worker 의 편집 범위와 V2·V4 검사 기준이 사라져 결제 task 예외로 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 한국어 이용약관의 "KG이니시스" 문장이 `overseas`+`ko` 엑심베이 결제와 어긋남 | PO(ADR-0013 N절 `[S2]` 질문) | 한국어 판 조항 수정 여부 결정. 이 task 는 JSON 을 건드리지 않는다 |
| 손님 취소 코드 값 | 구현 task(결제창 구현) | 포트원 V2 문서나 엑심베이 테스트 결제로 확인해 `PaymentWindowResult` 의 `cancelled` 판정에 반영 |
| 로케일 없는 경로 이동 파일의 위치와 형태 | TASK-6 | Next 16 문서(`node_modules/next/dist/docs/`)로 `proxy` 규약과 OpenNext 지원을 확인한 뒤 신설. 지금 Source 는 `next.config.ts` 의 rewrite 만 있다 |
| `smoke.mjs --eu-uk` 가 뿌리 `scripts/` 를 고쳐야 함 | 해당 구현 task 와 오케스트레이터 | 그 task 의 V5 허용 경로에 `scripts/smoke.mjs` 추가 |
| `ultra.config.json` 이 worktree 에 없어 `gates` 다섯 명령이 CI 와 같은지 직접 못 봄 | 워커 | 게이트 래퍼 `gate_verify.sh` 출력의 명령 목록을 CI `.github/workflows/ci.yml` 46~54행과 대조해 PR 에 적는다 |
| 엑심베이 전화번호 필수 여부 | 구현 task | 기존 폼이 이미 전화번호를 받으므로 새로 묻지 않는다. 결제창이 요구하는지는 검증 배포에서 확인 |

## 1. 가정·전제

- A1: 스텁은 "컴파일되고 import 가 깨지지 않으며 기대값을 맞히지 않는" 것이 목적이다(task N절). 정해진 상수 열(아홉에 `PRIVACY_SLUG` 하나) 말고는 기대값을 넣지 않는다.
- A2: 함수 스텁은 입력 인자를 `void` 식으로 한 번 읽어 lint 경고(`no-unused-vars`)를 늘리지 않는다. 현재 lint 는 오류 0 경고 2 라서 경고 수가 늘면 V1 의 "기존 수준 유지"가 흐려진다.
- A3: 컴포넌트 스텁은 빈 Fragment(`<></>`)를 낸다. `CheckoutPayFlow.tsx` 는 `'use client'` 를 첫 줄에 둔다.
- A4: ADR 의 디렉터리 가정 중 실제 배치와 다른 곳은 아래뿐이고 심볼 이름·인자·반환 꼴은 유지한다.
  - ADR-0014 의 `apps/web/server/results/free-result-locale.ts` 는 export 가 없는 주석뿐인 항목이다. 무료 결과·궁합 문장 함수는 이미 `@crossfate/narrate` 에서 `locale` 인자를 받는다(`report-content-source.ts` 의 `buildLuckReport(…, DEFAULT_LOCALE)`). 새 파일을 만들지 않는다.
  - ADR-0001 이 가정한 `apps/web/messages/<locale>.json` 은 실제로 `apps/web/i18n/open-step.json`·`open-step-checkout.json` 이다(로케일 디렉터리 밖이고 최상위 키는 `ko` 하나). 이 task 는 JSON 을 건드리지 않는다.
  - ADR 의 `scripts/smoke.mjs` 는 저장소 뿌리에 있다. `apps/web/scripts/` 아래가 아니다.
- A5: `@/` 별칭은 `apps/web` 기준이다(`tsconfig.json` paths). 새 파일은 `import type` 으로 타입만 가져와 순환을 만들지 않는다. `purchase-store.ts` 는 `payment/channel` 을 `import type` 으로만 가져온다. 인수 시험이 `purchase-store.ts` 모듈을 `getPurchaseStore` 하나만 든 객체로 통째로 바꾸므로 런타임 import 를 늘리지 않는다(`purchase-rules.ts` 9행 주석).
- A6: 새 화면·뷰를 띄우는 task 가 아니므로 컨테이너 대안은 해당 없음이다. 결함 수정 task 도 아니라서 근본 원인 표는 뺐다.
- A7: `corepack pnpm build` 는 환경 값 없이 돈다(CI 와 같음). 스텁 어디서도 `getPortOneConfig()` 를 모듈 최상위에서 부르지 않는다. 빌드는 스위치를 끈 빌드다.
- A8: `access-country-source.ts` 는 `import 'server-only'` 를 첫 줄에 둔다(의존성 `server-only` 가 `apps/web/package.json` 에 있다). 이 모듈을 import 하는 시험은 `vi.mock` 으로 대체한다(ADR-0012 2절).

## 2. 영향 파일

신규 33개 수정 21개 합계 54개다. 수정 파일은 모두 Read 로 실재를 확인했다. 신규 파일의 상위 디렉터리 중 `apps/web/lib/geo`·`server`·`components`·`i18n`·`i18n/legal`·`components/open-step/__tests__` 는 실재한다. `apps/web/server/global-launch`·`server/payment`·`components/global-launch`(와 그 `__tests__`)·`apps/web/scripts/lib` 는 새로 만든다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/config.ts` | 수정 | `AppLocale`·`isGlobalLaunchEnabled`·`enabledLocales`·`isLocaleEnabled` 선언 추가. 기존 `ENABLED_LOCALES`·`isEnabledLocale`·`defaultLocaleRewrites` 는 그대로(next.config 가 읽으므로 런타임 import 금지) | qmd·read |
| `apps/web/i18n/entry-locale.ts` | 신규 | `pickEntryLocale`·`entryRedirectLocation`·`ENTRY_REDIRECT_HEADERS` | read |
| `apps/web/i18n/message-keys.ts` | 신규 | `flattenMessageKeys`·`missingMessageKeys`·`emptyMessageKeys` | read |
| `apps/web/i18n/legal/editions.ts` | 신규 | `COMMON_ENGLISH_LEGAL_EDITION`·`pickLegalEdition`·`legalHref`·`PRIVACY_SLUG` | read |
| `apps/web/i18n/legal/refund-contact.ts` | 신규 | `getRefundContact` | read |
| `apps/web/server/payment/channel.ts` | 신규 | `PayChannel`·`Currency`·금액 단위 함수 셋 | read |
| `apps/web/server/purchases/purchase-store.ts` | 수정 | 새 타입 넷·`GLOBAL_LAUNCH_PURCHASE_COLUMNS`·`PurchaseRecord` 선택 칸 넷·`PurchaseStore` 새 메서드 셋 선언 | qmd·read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 수정 | 새 메서드 셋(`throw new Error('not implemented')`)·`MemoryPurchaseStore.all()`(실제 값)·`copyRecord` 에 새 시각 칸 복사 | qmd·read |
| `apps/web/server/purchases/d1-purchase-store.ts` | 수정 | 새 메서드 셋 throw 몸체. SELECT 열 목록(40행 상수)과 행 매핑은 바꾸지 않는다(0007 이관은 TASK-2) | qmd·read |
| `apps/web/server/purchases/file-purchase-store.ts` | 수정 | 새 메서드 셋 throw 몸체. 읽기 매핑은 바꾸지 않는다 | qmd·read |
| `apps/web/lib/geo/sale-region.ts` | 신규 | 나라 목록 상수·`AccessKind`·`normalizeCountry`·`classifyAccess`. `BLOCKED_COUNTRY_CODES` 는 `blocked.ts` 의 `BLOCKED_COUNTRIES`(Set)에서 `[...BLOCKED_COUNTRIES]` 로 낸다 | qmd·read |
| `apps/web/lib/geo/access-country.ts` | 신규 | 헤더 이름 상수 둘·`AccessCountryEnv`·`withAccessCountryHeader`·`readAccessCountry` | read |
| `apps/web/server/global-launch/sale-offer.ts` | 신규 | `SaleContext`·`SaleOffer`·`USD_PRICE_MINOR`·가격·제안 함수 | read |
| `apps/web/server/global-launch/access-country-source.ts` | 신규 | `getAccessCountry`·`getSaleContext`(`server-only`) | read |
| `apps/web/server/payment/portone-config.ts` | 신규 | `PortOneConfig`·`getPortOneConfig`·시험용 상수 둘 | read |
| `apps/web/server/payment/checkout-params.ts` | 신규 | `PortOneCheckoutParams`(선택 칸 셋 포함)·`buildCheckoutParams` | read |
| `apps/web/server/payment/payment-lookup.ts` | 신규 | `PaidPayment`·`PaymentLookup`·`getPaymentLookup` | read |
| `apps/web/server/payment/settle-eximbay.ts` | 신규 | `EximbayPaidCheck`·`checkEximbayPaid`·`SettleEximbayResult`·`SettleEximbayDeps`·`settleEximbayPayment` | read |
| `apps/web/server/global-launch/start-checkout.ts` | 신규 | `StartCheckoutRejectCode`·`StartCheckoutResult`·`StartCheckoutDeps`·`startCheckout` | read |
| `apps/web/server/refund/run-refund.ts` | 수정 | `formatRefundAmount` 신규 export(스텁 `''`)·`RefundRunResult` refunded 갈래에 `currency?` 선택 칸. `formatRefundOutcome`(151행 `환불: 전액 ${amount}원 취소 요청함`)은 그대로 | qmd·read |
| `apps/web/server/refund/decide-refund.ts` | 수정 | `RefundDecision` refund 갈래에 `currency?: Currency`(34행). `decideRefund` 본문은 그대로 | qmd·read |
| `apps/web/server/refund/payment-canceller.ts` | 수정 | `cancel` 입력에 `currency?: Currency`(13행). 본문은 그대로 | qmd·read |
| `apps/web/server/purchases/count-by-channel.ts` | 신규 | `ChannelCount`·`countConfirmedByChannel`(`D1Database` 는 `@/lib/db/d1` 타입) | read |
| `apps/web/server/purchases/__tests__/eximbay-fixtures.ts` | 신규 | `eximbayPendingRecord`·`createFakePaymentLookup` 는 스텁이 아니라 실제 값을 낸다(task 2절) | read |
| `apps/web/app/actions.ts` | 수정 | `FormState`(18행)에 `rejectCode?: StartCheckoutRejectCode`. `unlockReport`·`confirmPayment` 본문은 그대로 | qmd·read |
| `apps/web/components/global-launch/checkout-start-outcome.ts` | 신규 | `CheckoutStartOutcome`·`checkoutStartOutcomeOf`·`checkoutStartOutcomeOfResult` | read |
| `apps/web/components/global-launch/ux-key.ts` | 신규 | `GlobalLaunchScreen`·`uxKeyGL`·`offerScreenOf` | read |
| `apps/web/components/global-launch/sale-messages.ts` | 신규 | `SaleMessages`·`SALE_MESSAGES_EN`·`SALE_MESSAGES_KO`·`getSaleMessages` | read |
| `apps/web/components/global-launch/checkout-payment-messages.ts` | 신규 | `CheckoutPaymentMessages`·`CHECKOUT_PAYMENT_MESSAGES_EN`·`getCheckoutPaymentMessages` | read |
| `apps/web/components/global-launch/unconfirmed-messages.ts` | 신규 | `UnconfirmedMessages`·`UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO`·`getUnconfirmedMessages` | read |
| `apps/web/components/global-launch/common-english-legal.ts` | 신규 | `CommonEnglishLegalMessages`·`COMMON_ENGLISH_LEGAL_MESSAGES`·`getCommonEnglishTermsMessages`(JSON import 없이 빈 문자열) | read |
| `apps/web/components/open-step/messages.ts` | 수정 | `OPEN_STEP_MESSAGES_EN` 추가(빈 문자열). `getOpenStepMessages` 는 그대로(en 도 지금은 ko 로 간다) | qmd·read |
| `apps/web/components/open-step/checkout-messages.ts` | 수정 | `OPEN_STEP_CHECKOUT_MESSAGES_EN`·`CheckoutSectionHeadings`·`getCheckoutSectionHeadings` 추가 | qmd·read |
| `apps/web/scripts/lib/launch-checklist.ts` | 신규 | 체크리스트 타입·상수·`parseLaunchChecklist`·`checkLaunchReadiness` | read |
| `apps/web/components/global-launch/OfferArea.tsx` | 신규 | `OfferAreaProps`·`OfferArea` | read |
| `apps/web/components/global-launch/SaleUnavailableNotice.tsx` | 신규 | props·컴포넌트 | read |
| `apps/web/components/global-launch/CheckoutUnavailable.tsx` | 신규 | props·컴포넌트 | read |
| `apps/web/components/global-launch/UnconfirmedPaymentNotice.tsx` | 신규 | props·컴포넌트 | read |
| `apps/web/components/global-launch/CommonEnglishLegalParts.tsx` | 신규 | `LegalBody`·`RefundSameCurrencySentence`·`GoverningLawClause` | read |
| `apps/web/components/global-launch/checkout-pay-state.ts` | 신규 | `CheckoutPayState`·`CheckoutPayEvent`·`checkoutPayReducer`(스텁은 state 를 그대로 돌려줌) | read |
| `apps/web/components/global-launch/payment-window.ts` | 신규 | `PaymentWindowResult`·`PaymentWindowOpener`·`getPaymentWindowOpener` | read |
| `apps/web/components/global-launch/CheckoutPayFlow.tsx` | 신규 | `CheckoutPayFlowProps`·`CheckoutPayFlow`(`'use client'`) | read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx` | 수정 | `CheckoutOpenStepBlockProps`(19행)에 선택 prop 셋 선언만. 본문은 그대로(셋을 읽지 않는다) | qmd·read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 수정 | `OpenStepTermsSectionProps`(15행)에 `children?: ReactNode`. `section` 닫는 태그 직전에 `{children}` 한 줄. 없으면 마크업이 같다 | qmd·read |
| `apps/web/server/open-step/report-view.ts` | 수정 | `ReportView`(23행)에 `unconfirmed` 갈래·`getReportView` 끝 인자 `locale?: AppLocale`. 판정 본문은 그대로 | qmd·read |
| `apps/web/components/open-step/ReportArea.tsx` | 수정 | `ReportAreaProps` 에 `unconfirmedMessages?`·`contact?`. `unconfirmed` 분기 추가(빈 Fragment). 이 분기가 없으면 42행 이후 `view.paidItems` 가 타입 오류다 | qmd·read |
| `apps/web/server/open-step/report-content-source.ts` | 수정 | `ReportContentSource.report`(41~44행)에 끝 선택 인자 `locale?`. 구현(`getReportContentSource`)은 인자를 무시 | qmd·read |
| `apps/web/server/open-step/match-paid-items-source.ts` | 수정 | `MatchPaidItemsSource.items`(31~34행)에 끝 선택 인자 `locale?`. 구현은 무시 | qmd·read |
| `apps/web/server/open-step/report-content.ts` | 수정 | 로더 넷(41·46·50·56행)이 끝 선택 인자 `locale?` 를 받아 원천 호출에 넘긴다 | qmd·read |
| `apps/web/server/open-step/open-report.ts` | 수정 | `openReport` 입력(58~60행)에 `locale?`. `isOpenInput` 과 route 는 그대로 | qmd·read |
| `apps/web/components/open-step/OpenStepReport.tsx` | 수정 | `OpenStepReportProps`(30행)에 `locale?`. 요청 본문(96행)은 그대로 | qmd·read |
| `apps/web/components/open-step/__tests__/premium-screens.tsx` | 수정 | `CheckoutScreenInput`(30행)에 `country?: string \| null`·`globalLaunch?: boolean`. 시험 도움 모듈이며 `*.test.*` 가 아니다 | qmd·read |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 신규 | 시험 진입점 8개 | read |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 신규 | 시험 진입점 10개 | read |

**손대지 말 것**: `apps/web/worker.ts`·`next.config.ts`·`wrangler.jsonc`(task 제외 목록)과 사전·약관 JSON 전부(`i18n/**/*.json`)와 `apps/web/migrations/**`(0007 은 TASK-2)와 모든 `*.test.*`와 `test/acceptance/**`·`integration_test/acceptance/**`와 `.github/**`와 `package.json`. 뿌리 `scripts/**`(smoke·refund·reconcile)는 V5 허용 경로 밖이라 만지지 않는다. `app/api/open-step/open/route.ts` 는 locale 읽기를 TASK-6 이 더하므로 이번에는 그대로 둔다(`isOpenInput` 의 타입 가드가 `{ product; subjectId }` 라서 `openReport` 의 새 선택 칸과 호환된다). 기존 국내 결제 경로(`lib/payment/**`·`lib/purchase.ts`·`lib/db/**`)도 그대로다. `getOpenStepMessages`·`getOpenStepCheckoutMessages` 의 `en` 동작(지금 ko 반환)을 바꾸지 않는다. 결과·궁합·약관 페이지 파일(`app/[locale]/**`)도 이번에는 고치지 않는다.

## 심볼 표 (V2 기준)

ADR-0012·0013·0014·0015 6절의 새 export 139개다. 종류 약어는 T=type·I=interface·C=const·F=function 이다. 스텁 값은 task 2절 규칙(타입 기본값이고 정해진 상수 열은 ADR 값)이다. `*` 표시는 정해진 상수다.

| 심볼 | 파일(`apps/web/` 기준) | 종류 | 스텁 값 |
|---|---|---|---|
| AccessKind | lib/geo/sale-region.ts | T | ADR 그대로 |
| EU_MEMBER_COUNTRY_CODES | lib/geo/sale-region.ts | C | `[]` |
| EU_UK_DEPENDENT_TERRITORY_CODES | lib/geo/sale-region.ts | C | `[]` |
| EU_UK_COUNTRY_CODES | lib/geo/sale-region.ts | C | `[]` |
| UNKNOWN_COUNTRY_CODES | lib/geo/sale-region.ts | C | `[]` |
| BLOCKED_COUNTRY_CODES | lib/geo/sale-region.ts | C | `[...BLOCKED_COUNTRIES]`(`blocked.ts` 재내보내기라 값을 새로 적지 않음) |
| normalizeCountry | lib/geo/sale-region.ts | F | `null` |
| classifyAccess | lib/geo/sale-region.ts | F | `'unknown'` |
| ACCESS_COUNTRY_HEADER* | lib/geo/access-country.ts | C | `'x-crossfate-access-country'` |
| TEST_COUNTRY_HEADER* | lib/geo/access-country.ts | C | `'x-crossfate-test-country'` |
| AccessCountryEnv | lib/geo/access-country.ts | I | ADR 그대로 |
| withAccessCountryHeader | lib/geo/access-country.ts | F | 받은 `request` 를 그대로 반환 |
| readAccessCountry | lib/geo/access-country.ts | F | `null` |
| SaleContext | server/global-launch/sale-offer.ts | I | ADR 그대로 |
| SaleOffer | server/global-launch/sale-offer.ts | T | ADR 그대로 |
| USD_PRICE_MINOR* | server/global-launch/sale-offer.ts | C | `199` |
| domesticPriceKrw | server/global-launch/sale-offer.ts | F | `0` |
| saleContextFor | server/global-launch/sale-offer.ts | F | `{ access: 'unknown', country: null, locale: input.locale, globalLaunch: input.globalLaunch }` |
| resolveSaleOffer | server/global-launch/sale-offer.ts | F | `{ kind: 'sell', product, channel: 'domestic', currency: 'KRW', amount: 0 }` |
| formatPriceLine | server/global-launch/sale-offer.ts | F | `null` |
| formatKrwDigits | server/global-launch/sale-offer.ts | F | `''` |
| getAccessCountry | server/global-launch/access-country-source.ts | F | `Promise<null>` |
| getSaleContext | server/global-launch/access-country-source.ts | F | `saleContextFor` 스텁과 같은 값(`globalLaunch: false`) |
| StartCheckoutRejectCode | server/global-launch/start-checkout.ts | T | ADR 그대로 |
| StartCheckoutResult | server/global-launch/start-checkout.ts | T | ADR 그대로 |
| StartCheckoutDeps | server/global-launch/start-checkout.ts | I | ADR 그대로 |
| startCheckout | server/global-launch/start-checkout.ts | F | `{ status: 'rejected', code: 'store_failed' }` |
| CheckoutStartOutcome | components/global-launch/checkout-start-outcome.ts | T | ADR 그대로 |
| checkoutStartOutcomeOf | components/global-launch/checkout-start-outcome.ts | F | `{ kind: 'rejected', code: 'unknown' }` |
| checkoutStartOutcomeOfResult | components/global-launch/checkout-start-outcome.ts | F | `{ kind: 'rejected', code: 'unknown' }` |
| GlobalLaunchScreen | components/global-launch/ux-key.ts | T | ADR 그대로 |
| uxKeyGL | components/global-launch/ux-key.ts | F | `''` |
| offerScreenOf | components/global-launch/ux-key.ts | F | `'02'` |
| SaleMessages | components/global-launch/sale-messages.ts | I | ADR 그대로 |
| SALE_MESSAGES_EN | components/global-launch/sale-messages.ts | C | 모든 문자열 `''`(productName 두 칸 포함) |
| SALE_MESSAGES_KO | components/global-launch/sale-messages.ts | C | 모든 문자열 `''` |
| getSaleMessages | components/global-launch/sale-messages.ts | F | `SALE_MESSAGES_KO` |
| OfferAreaProps | components/global-launch/OfferArea.tsx | I | ADR 그대로 |
| OfferArea | components/global-launch/OfferArea.tsx | F | `<></>` |
| SaleUnavailableNoticeProps | components/global-launch/SaleUnavailableNotice.tsx | I | ADR 그대로 |
| SaleUnavailableNotice | components/global-launch/SaleUnavailableNotice.tsx | F | `<></>` |
| CheckoutUnavailableProps | components/global-launch/CheckoutUnavailable.tsx | I | ADR 그대로 |
| CheckoutUnavailable | components/global-launch/CheckoutUnavailable.tsx | F | `<></>` |
| CheckoutPaymentMessages | components/global-launch/checkout-payment-messages.ts | I | ADR 그대로 |
| CHECKOUT_PAYMENT_MESSAGES_EN | components/global-launch/checkout-payment-messages.ts | C | `{ progress: '', error: '' }` |
| getCheckoutPaymentMessages | components/global-launch/checkout-payment-messages.ts | F | `CHECKOUT_PAYMENT_MESSAGES_EN` |
| CheckoutPayState | components/global-launch/checkout-pay-state.ts | T | ADR 그대로 |
| CheckoutPayEvent | components/global-launch/checkout-pay-state.ts | T | ADR 그대로 |
| checkoutPayReducer | components/global-launch/checkout-pay-state.ts | F | `state` 그대로 |
| PaymentWindowResult | components/global-launch/payment-window.ts | T | ADR 그대로 |
| PaymentWindowOpener | components/global-launch/payment-window.ts | I | ADR 그대로 |
| getPaymentWindowOpener | components/global-launch/payment-window.ts | F | `{ open: async () => ({ kind: 'cancelled' }) }` |
| CheckoutPayFlowProps | components/global-launch/CheckoutPayFlow.tsx | I | ADR 그대로 |
| CheckoutPayFlow | components/global-launch/CheckoutPayFlow.tsx | F | `<></>` |
| SaleScreenInput | components/global-launch/__tests__/sale-screens.tsx | I | ADR 그대로 |
| resultPageElement | components/global-launch/__tests__/sale-screens.tsx | F | 운영 `ResultPage` 를 `{ locale, id }` 로 불러 루트 레이아웃으로 감싼다. `SaleContext` 자리는 비운다(주석 `TASK-9·10 이 채움`). `en` 은 `ko` 로 바꿔 그린다 |
| matchPageElement | components/global-launch/__tests__/sale-screens.tsx | F | 위와 같이 `MatchPage` |
| invitePageElement | components/global-launch/__tests__/sale-screens.tsx | F | 위와 같이 `InvitePage` |
| startCheckoutForTest | components/global-launch/__tests__/sale-screens.tsx | F | `startCheckout(input, saleContextFor(…), { store, config: TEST_PORTONE_CONFIG, newPaymentId: 순번 })` 를 부른다(스텁 결과가 나옴) |
| payButtonCount | components/global-launch/__tests__/sale-screens.tsx | F | `0` |
| CheckoutFlowScreenInput | components/global-launch/__tests__/sale-screens.tsx | I | ADR 그대로 |
| checkoutFlowScreenElement | components/global-launch/__tests__/sale-screens.tsx | F | 기존 `checkoutScreenElement` 가 낸 요소. `en` 은 `ko` 로 바꾼다 |
| PayChannel | server/payment/channel.ts | T | ADR 그대로 |
| Currency | server/payment/channel.ts | T | ADR 그대로 |
| toPortOneAmount | server/payment/channel.ts | F | `0` |
| fromPortOneAmount | server/payment/channel.ts | F | `0` |
| formatMajorAmount | server/payment/channel.ts | F | `''` |
| PortOneConfig | server/payment/portone-config.ts | I | ADR 그대로 |
| getPortOneConfig | server/payment/portone-config.ts | F | `{ storeId: '', channelKeys: { domestic: '', eximbay: null } }` |
| TEST_PORTONE_CONFIG* | server/payment/portone-config.ts | C | `{ storeId: 'store-test', channelKeys: { domestic: 'channel-domestic-test', eximbay: 'channel-eximbay-test' } }` |
| TEST_PORTONE_CONFIG_NO_EXIMBAY* | server/payment/portone-config.ts | C | 위에서 `eximbay` 만 `null` |
| PortOneCheckoutParams | server/payment/checkout-params.ts | I | ADR 꼴에 선택 칸 `payMethod?`·`customData?`·`customer?` 를 더함 |
| buildCheckoutParams | server/payment/checkout-params.ts | F | `{ storeId: '', channelKey: '', paymentId: '', orderName: '', totalAmount: 0, currency: 'KRW', redirectUrl: '' }` |
| SettleFailure | server/purchases/purchase-store.ts | T | ADR 그대로 |
| NewPendingPurchase | server/purchases/purchase-store.ts | I | ADR 그대로 |
| MarkSettledResult | server/purchases/purchase-store.ts | T | ADR 그대로 |
| MarkSettleFailedResult | server/purchases/purchase-store.ts | T | ADR 그대로 |
| GLOBAL_LAUNCH_PURCHASE_COLUMNS* | server/purchases/purchase-store.ts | C | `['currency', 'pay_channel', 'settle_failure', 'settle_checked_at'] as const` |
| eximbayPendingRecord | server/purchases/__tests__/eximbay-fixtures.ts | F | 실제 값(`payChannel 'eximbay'`·`currency 'USD'`·`amount 199`·`settleFailure null`·시각 null·`paymentKey` 기본 `'pay-' + id`) |
| createFakePaymentLookup | server/purchases/__tests__/eximbay-fixtures.ts | F | 실제 값(paymentId 로 찾고 없으면 `null`이며 `calls` 에 인자를 쌓음) |
| PaidPayment | server/payment/payment-lookup.ts | I | ADR 그대로 |
| PaymentLookup | server/payment/payment-lookup.ts | I | ADR 그대로 |
| getPaymentLookup | server/payment/payment-lookup.ts | F | `{ get: async () => null }` |
| EximbayPaidCheck | server/payment/settle-eximbay.ts | T | ADR 그대로 |
| checkEximbayPaid | server/payment/settle-eximbay.ts | F | `'amount_mismatch'` |
| SettleEximbayResult | server/payment/settle-eximbay.ts | T | ADR 그대로 |
| SettleEximbayDeps | server/payment/settle-eximbay.ts | I | ADR 그대로 |
| settleEximbayPayment | server/payment/settle-eximbay.ts | F | `{ status: 'rejected', code: 'not_found' }` |
| UnconfirmedMessages | components/global-launch/unconfirmed-messages.ts | I | ADR 그대로 |
| UNCONFIRMED_MESSAGES_EN | components/global-launch/unconfirmed-messages.ts | C | `{ notice: '', contactLabel: '' }` |
| UNCONFIRMED_MESSAGES_KO | components/global-launch/unconfirmed-messages.ts | C | `{ notice: '', contactLabel: '' }` |
| getUnconfirmedMessages | components/global-launch/unconfirmed-messages.ts | F | `UNCONFIRMED_MESSAGES_KO` |
| getRefundContact | i18n/legal/refund-contact.ts | F | `''`(구현 task 가 `lib/legal.ts` 의 `CONTACT_EMAIL` 을 쓰도록 주석 메모) |
| UnconfirmedPaymentNoticeProps | components/global-launch/UnconfirmedPaymentNotice.tsx | I | ADR 그대로 |
| UnconfirmedPaymentNotice | components/global-launch/UnconfirmedPaymentNotice.tsx | F | `<></>` |
| ChannelCount | server/purchases/count-by-channel.ts | I | ADR 그대로 |
| countConfirmedByChannel | server/purchases/count-by-channel.ts | F | `{ channel, count: 0, refunded: 0, purchases: [] }` |
| formatRefundAmount | server/refund/run-refund.ts | F | `''` |
| AppLocale | i18n/config.ts | T | `'ko' \| 'en'` |
| isGlobalLaunchEnabled | i18n/config.ts | F | `false` |
| enabledLocales | i18n/config.ts | F | `[]` |
| isLocaleEnabled | i18n/config.ts | F | `false` |
| pickEntryLocale | i18n/entry-locale.ts | F | `'ko'` |
| entryRedirectLocation | i18n/entry-locale.ts | F | `null` |
| ENTRY_REDIRECT_HEADERS* | i18n/entry-locale.ts | C | `{ Vary: 'Accept-Language', 'Cache-Control': 'private, no-store' }` |
| flattenMessageKeys | i18n/message-keys.ts | F | `new Map()` |
| missingMessageKeys | i18n/message-keys.ts | F | `[]` |
| emptyMessageKeys | i18n/message-keys.ts | F | `[]` |
| OPEN_STEP_MESSAGES_EN | components/open-step/messages.ts | C | `OpenStepMessages` 의 모든 문자열 칸 `''` |
| OPEN_STEP_CHECKOUT_MESSAGES_EN | components/open-step/checkout-messages.ts | C | `OpenStepCheckoutMessages` 의 모든 문자열 칸 `''` |
| CheckoutSectionHeadings | components/open-step/checkout-messages.ts | I | ADR 그대로 |
| getCheckoutSectionHeadings | components/open-step/checkout-messages.ts | F | `{ deliveryHeading: '', withdrawalHeading: '' }` |
| COMMON_ENGLISH_LEGAL_EDITION* | i18n/legal/editions.ts | C | `'GLOBAL.en'` |
| pickLegalEdition | i18n/legal/editions.ts | F | `''` |
| legalHref | i18n/legal/editions.ts | F | `''` |
| PRIVACY_SLUG* | i18n/legal/editions.ts | C | `'privacy'`(`lib/legal.ts` 154행 `LEGAL_SLUGS` 의 값) |
| CommonEnglishLegalMessages | components/global-launch/common-english-legal.ts | I | ADR 그대로 |
| COMMON_ENGLISH_LEGAL_MESSAGES | components/global-launch/common-english-legal.ts | C | 모든 문자열 `''`(`openTerms` 네 칸 포함) |
| getCommonEnglishTermsMessages | components/global-launch/common-english-legal.ts | F | `COMMON_ENGLISH_LEGAL_MESSAGES.openTerms` |
| LegalBody | components/global-launch/CommonEnglishLegalParts.tsx | F | `<></>` |
| RefundSameCurrencySentence | components/global-launch/CommonEnglishLegalParts.tsx | F | `<></>` |
| GoverningLawClause | components/global-launch/CommonEnglishLegalParts.tsx | F | `<></>` |
| GlobalLaunchPage | components/global-launch/__tests__/locale-screens.tsx | T | ADR 그대로 |
| EN_PAGES_FOR_HANGUL_CHECK | components/global-launch/__tests__/locale-screens.tsx | C | `[]` |
| LocalePageInput | components/global-launch/__tests__/locale-screens.tsx | I | ADR 그대로 |
| localePageElement | components/global-launch/__tests__/locale-screens.tsx | F | `page` 별로 운영 페이지 기본 export(`Home`·`BirthPage`·`ResultPage`·`InvitePage`·`MatchPage`·`TypePage`·`SystemPage`·`ComparePage`·`LegalPage`)를 `{ locale, id 또는 slug }` 로 불러 루트 레이아웃으로 감싼다. 결제 둘은 `checkoutScreenElement`. `params` 를 빼면 `''`. `en` 은 `ko` 로 바꾼다 |
| createFreeResultForTest | components/global-launch/__tests__/locale-screens.tsx | F | `{ resultId: '', path: '' }` |
| createMatchForTest | components/global-launch/__tests__/locale-screens.tsx | F | `{ inviteId: '', invitePath: '', matchId: '', matchPath: '' }` |
| EntryRequestInput | components/global-launch/__tests__/locale-screens.tsx | I | ADR 그대로 |
| entryResponseForTest | components/global-launch/__tests__/locale-screens.tsx | F | `isBlockedCountry(input.cfCountry) ? blockedResponse() : 'pass'`(`lib/geo/blocked.ts`) |
| hangulCount | components/global-launch/__tests__/locale-screens.tsx | F | `0` |
| visibleText | components/global-launch/__tests__/locale-screens.tsx | F | `''` |
| ChecklistStatus | scripts/lib/launch-checklist.ts | T | ADR 그대로 |
| ChecklistItem | scripts/lib/launch-checklist.ts | I | ADR 그대로 |
| GlobalLaunchChecklistItem | scripts/lib/launch-checklist.ts | T | ADR 그대로 |
| GLOBAL_LAUNCH_CHECKLIST_ITEMS* | scripts/lib/launch-checklist.ts | C | `['이관 적용', '스위치 끈 코드 배포', '검증 배포 확인', '엑심베이 가맹 승인과 운영 채널 키', '모델 검수', '운영자 훑어봄', '공통 영어 약관 운영자 확인', '영어판 켜기 배포', '90일 해외 결제 건수']` |
| parseLaunchChecklist | scripts/lib/launch-checklist.ts | F | `[]` |
| LaunchReadiness | scripts/lib/launch-checklist.ts | T | ADR 그대로 |
| checkLaunchReadiness | scripts/lib/launch-checklist.ts | F | `{ ready: false, blocking: [] }` |

표의 행 수는 139다. 파일 경로가 ADR 과 다른 행은 없다(디렉터리 가정은 모두 실제와 같거나 새 디렉터리다). 기존 심볼의 모양 변경(이름은 그대로)은 다음과 같다. `PurchaseRecord` 선택 칸 넷·`PurchaseStore` 새 메서드 셋·`MemoryPurchaseStore.all`·`ReportView` 의 `unconfirmed`·`ReportAreaProps` 두 선택 prop·`FormState.rejectCode`·`CheckoutScreenInput` 두 선택 칸·`CheckoutOpenStepBlockProps` 선택 prop 셋·`OpenStepTermsSectionProps.children`·읽기 함수와 원천과 `openReport` 와 `OpenStepReportProps` 의 끝 선택 `locale`·환불 세 곳의 선택 `currency`.

## Source 대응표

`context/TASK-0a.md` 4절 행 24개다. 확인은 이 worktree(cut base `origin/epic/global-launch`)에서 했다. "메인 확인"은 오케스트레이터가 넘긴 사실이고 이 세션은 근거 파일의 존재만 다시 봤다. 워커는 아래 명령을 다시 돌려 PR 본문 표에 같은 값을 옮긴다.

| # | 행 | 확인한 값 | 근거 명령·출력 요지 | 판정·후속 |
|---|---|---|---|---|
| 1 | Worker 진입점과 막는 나라 판정 | `apps/web/worker.ts` 한 곳이다. `isBlockedCountry(request.cf?.country) ? blockedResponse() : await handler.fetch(...)` 뒤에 `noindexOffProduction` 을 건다 | Read `worker.ts`(33~39행). Grep `"main"` `wrangler.jsonc` 결과는 5행 `"main": "worker.ts"`. 차단 판정은 `lib/geo/blocked.ts` 17행 `BLOCKED_COUNTRIES = new Set(["SA","QA","CN"])` | 진입점이 하나라서 서버 액션 직접 호출도 같은 `fetch` 를 지난다(ADR-0012 3절 둘째 행 해소). `withAccessCountryHeader` 는 구현 task 가 `handler.fetch` 직전에 부른다 |
| 2 | Next 서버가 나라를 보는가 | `lib/geo/visitor.ts` 15행 `defaultCountry(locale, h.get("cf-ipcountry"))`. 약관 페이지도 `app/[locale]/legal/[slug]/page.tsx` 41행에서 `headers().get("cf-ipcountry")` 로 판을 고른다 | Grep `cf-ipcountry` 두 파일 | 판매 갈래는 이 헤더를 쓰지 않는다(ADR-0012 4절 A). 약관은 ADR-0014 가 en 일 때 나라를 안 보게 바꾼다(구현 task) |
| 3 | 로케일 없는 경로의 지금 처리 | rewrite 다. 이동이 아니다. 진입 미들웨어(`middleware.ts`·`proxy.ts`)는 없다 | `i18n/config.ts` 의 `defaultLocaleRewrites`(`/` 와 `/:first/:rest*` 를 `/ko` 아래로 돌림). `next.config.ts` 11~12행 `rewrites() { afterFiles: defaultLocaleRewrites() }`. `apps/web/middleware.ts`·`proxy.ts` 읽기는 둘 다 없음 | ADR-0014 의 "이 에픽 전 ko 이동 상태 코드"가 없다. TASK-6 이 새 이동 파일을 만든다(미결 표) |
| 4 | 화면 언어 사전 자리 | `i18n/<locale>/{compares,faq,systems,ui}.json`(ko·en 등 9개 로케일). open-step 사전은 `i18n/open-step.json`·`open-step-checkout.json` 이고 최상위 키가 `ko` 하나뿐이다. 읽기 함수 `getOpenStepMessages(locale: string)` 는 `Object.hasOwn(DICTIONARY, locale)` 로 거른다 | Grep `"ko":` 두 JSON 결과는 각 2행. Grep `export` `components/open-step/messages.ts`(27·45행) | en 키를 더하는 일은 구현 task 다. ADR 키 이름(`openStep.*`)은 그대로 두고 자리만 실제 배치를 따른다 |
| 5 | 국내 채널 키 환경 값 | `PORTONE_CHANNEL_KEY`. 같은 파일에 `PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`·`PORTONE_STORE_ID`·`PORTONE_CHANNEL_TYPE`(`TEST` 또는 `LIVE`)가 있다 | Read `lib/payment/config.ts`(`REQUIRED` 4개·`resolvePaymentConfig`·`pickPaymentEnv`) | `getPortOneConfig` 는 이 값을 `pickPaymentEnv` 와 같은 방식(바인딩 우선이고 없으면 process.env)으로 읽는다. 국내 키가 비면 throw 한다. 기존 `resolvePaymentConfig` 는 그대로 둔다 |
| 6 | 결제 확인 경로와 `settled = 1` 을 쓰는 곳 | 쓰는 곳은 `lib/db/d1.ts` 177~194행(`insert … on conflict do update set settled = excluded.settled` 이고 인자는 `settled ? 1 : 0`)과 `lib/db/file.ts` 165행 둘이다. 호출 경로는 `recordPurchase`(`lib/purchase.ts` 47행)에서 `lib/payment/settle.ts` 60행 `recordPurchase(…, true, …)` 로 간다. `settlePayment` 호출자는 `lib/payment/confirm.ts` 77행(브라우저 확인·복귀)과 `lib/payment/webhookOutcome.ts` 102행(웹훅) 둘이다. 개발용 어댑터는 `settled` 를 거짓으로 쓴다(`lib/purchase.ts` 130행). `server/purchases/*` 는 `settled` 를 읽기와 조건에만 쓰고 `= 1` 을 쓰지 않는다 | Grep `settled` 를 `lib/db`·`lib/payment`·`server/purchases`(비테스트)에서 실행. 라우트는 `app/api/payment/webhook/route.ts`·`app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 결제 확인 상태를 쓰는 경로가 둘(확인·웹훅)이라 ADR-0013 2절의 "다른 경로도 `settleEximbayPayment` 를 거친다"가 적용된다. 엑심베이 분기를 `confirm.ts`·`webhookOutcome.ts` 두 곳에 넣어야 한다(결제 확인 구현 task) |
| 7 | 결제 키 칸 이름 | `payment_id`. 이관 `0002_purchase_payment.sql` 이 더하고 `0003` 이 유일 인덱스 `purchases_payment_id_unique`(where payment_id is not null)를 건다. `PurchaseRecord.paymentKey` 는 `coalesce(payment_id, '')` 다 | Read `migrations/0002`·`0003`; `d1-purchase-store.ts` 40행; `purchase-store.ts` 9~25행 주석 | ADR-0013 의 `<결제 키 칸>` 은 `payment_id` 로 확정한다. 엑심베이 결제 ID 도 같은 칸과 같은 유일 인덱스에 들어간다 |
| 8 | 마지막 이관 번호 | `0005_open_step_columns.sql`. 다음은 `0006`(main 을 합친 뒤에는 `0006_fortune_calendar.sql` 이 있어 다음은 `0007`) | Glob `apps/web/migrations` 결과는 0001~0005 | 이 task 는 이관 파일을 만들지 않는다(TASK-2) |
| 9 | `amount` 를 원으로 읽는 곳 | 1) `lib/payment/verify.ts` 97행 `payment.currency !== "KRW"` 거절과 101~109행 `total`·`paid` 를 `priceOf` 와 비교 2) `lib/payment/settle.ts` 22·65행 `payment.amount` 기록 3) `lib/db/d1.ts` 177행 `amount` 열과 `server/purchases/d1-purchase-store.ts` 40행 `coalesce(amount, 0)` 4) `server/refund/decide-refund.ts` 87행 `amount: purchase.amount` 5) `server/refund/run-refund.ts` 151행 `환불: 전액 ${result.amount}원 취소 요청함` 6) `server/refund/payment-canceller.ts` 29행 `currentCancellableAmount: amount` 7) 뿌리 `scripts/ops/refund-output.mjs` 29행 같은 문장 | Grep `amount`·`KRW`·`원` 을 각 파일에서 실행 | 목록만 적는다(TASK-2 와 환불 구현 task 가 고친다). 뿌리 `scripts/ops/refund-*.mjs` 도 같은 문장이 있어 환불 task 의 V5 허용 경로에 넣어야 한다 |
| 10 | 상품 가격표(`domesticPriceKrw`) | `packages/narrate/src/products.ts` 47~50행 `PRICES = { "match-deep": 1000, "luck-deep": 1000 }`(비공개 상수). 읽는 길은 `products(locale)[id].price` 또는 `findProduct`. 화면 라벨은 `locale/ko/products.json` 의 `"1,000원 (부가세 포함)"` 이다 | Read `products.ts` 42~58행; Grep `price` `ko/products.json` | `domesticPriceKrw(product)` 는 `products('ko')[product].price` 로 읽으면 된다(구현 task). ADR 가정 경로 `lib/purchase.ts` 에는 가격표가 없다 |
| 11 | 결제 화면 컴포넌트 | `components/premium/CheckoutForm.tsx`(348줄 클라이언트). 197행부터 `CheckoutOpenStepBlock`(자식으로 구매자 칸과 실패 알림)을 쓴다. 결제창은 128~139행 `PortOne.requestPayment({ storeId, channelKey, paymentId, orderName, totalAmount, currency: "KRW", payMethod: "CARD", customer, customData, redirectUrl })` 이고 취소·실패는 144~148행 `response.code !== undefined` 한 갈래다 | Grep `CheckoutOpenStepBlock\|requestPayment`; Read 112~168행 | 진행·실패 표시는 이 파일이 `checkout-busy.ts` 로 그린다. ADR-0012 의 `CheckoutPayFlow` 는 `useActionState` 기반 폼을 대체하는 일이라 구현 task 가 `customer` 입력 칸 보존 방식을 정해야 한다(결정 2번과 연결) |
| 12 | 환불 스크립트 진입점 | 뿌리 `scripts/ops/refund.mjs`(`node scripts/ops/refund.mjs <결제 아이디> --reason … --inquiry-at … (--local\|--remote) [--env] [--execute]`). 순수 로직은 `scripts/ops/refund-{adapters,decision,output,rules,run}.mjs`. 따로 `apps/web/scripts/ops/{backfill-opened-at,unopened-rate,refunded-after-open}.ts`(공용 `ops-cli.ts` 이며 `node apps/web/scripts/ops/<이름>.ts`)가 있다 | Glob `scripts/ops`; Read `refund.mjs` 1~30행·`ops-cli.ts` 1~60행 | ADR-0013 은 `count-purchases-by-channel` 을 "환불 스크립트 진입점과 같은 디렉터리"에 두라고 한다. 그러면 뿌리 `scripts/ops/count-purchases-by-channel.mjs` 다. 다만 `countConfirmedByChannel(db: D1Database, …)` 는 `.ts` 라서 진입점이 `refund-adapters.mjs` 의 `createWranglerD1`(`ops-cli.ts` 가 이미 import)로 D1 어댑터를 만들어 넘기는 꼴이다. 위치는 구현 task 가 최종 확정한다 |
| 13 | `KR.ko.json` 환불 정책 문의처 값 | 본문은 값이 아니라 `{email}` 자리표시자다(환불 정책 630·689행 `문의 메일({email})`). 값은 `lib/legal.ts` 38행 `export const CONTACT_EMAIL = "contact@crossfate.app"` 이고 치환은 113행 `{ key: "email", value: CONTACT_EMAIL }` 와 206행 `fmt(p, { prices, email: CONTACT_EMAIL })` 가 한다. 한글 없음 | Grep `CONTACT_EMAIL` `lib/legal.ts`; Grep `\{email\}` `KR.ko.json`(메인 확인과 일치) | 한글 없음이라 blocked 아님. `getRefundContact()` 구현은 `CONTACT_EMAIL` 을 쓴다(스텁은 `''`). 메모: JSON 원문에는 `{email}` 이 있고 값이 없으므로 "본문에 값이 부분 문자열로 들어 있다" TC 는 `legalDocs('ko')` 로 치환한 뒤 본문으로 봐야 한다. `GLOBAL.en.json` 은 같은 자리표시자 규칙을 쓰거나 값을 직접 담는다(TASK-0b 가 정함) |
| 14 | 한국어 판 약관이 원화·국내 채널을 전제하는 문장 | 있다. 이용약관 36행 "결제는 결제대행사 포트원(PortOne)을 거쳐 KG이니시스가 처리합니다. 결제창을 열려면 결제자 이름·휴대폰 번호·이메일이 필요하며…". 개인정보처리방침 274행 "포트원(PortOne)과 KG이니시스에 결제창 제공과 결제 처리를 맡깁니다". 상품 가격 "원" 표기 | Grep `포트원\|원\|카드` `KR.ko.json` | 미결 사안 1번(PO 질문). 이 task 는 JSON 을 바꾸지 않는다. 한국 접속은 국내 채널이라 문장이 맞고 해외 접속+ko 화면이 엑심베이로 가는 경우만 어긋난다 |
| 15 | 개인정보처리방침 slug | `"privacy"`. `lib/legal.ts` 154행 `LEGAL_SLUGS = ["terms","privacy","refund","commerce"]`. `TERMS_SLUG = "terms"`·`REFUND_POLICY_SLUG = "refund"` 는 `components/open-step/refund-policy-page.tsx` 17~21행 | Grep `SLUG` 두 파일 | `PRIVACY_SLUG = 'privacy'` 로 스텁에 박는다(정해진 상수 열 열째) |
| 16 | ko 약관 판 고르기 | `lib/legal.ts` 192~195행 `editionFor(locale, visitorCountry)` 는 `live` 인 판만 걸러 `locale` 이 같은 것 중 접속 나라와 같은 `country` 를 먼저 고르고 없으면 첫 판을 낸다. ko 는 `KR`(live)뿐이다 | Read `legal.ts` 156~216행 | `pickLegalEdition({ locale: 'ko', country })` 는 이 규칙을 `KR.ko` 같은 판 이름 문자열로 옮긴다. 지금 `editionFor` 는 `LegalEdition` 객체를 내므로 반환 꼴이 다르다. 구현 task 가 `edition.country + '.' + locale` 로 이름을 만든다 |
| 17 | 무료 결과·리포트 문장 원천의 영어 | 있다. `packages/narrate/src/locales/en/` 에 `luckReport`·`matchReport`·`match`·`profile`·`fortune` 등 11개가 있고 `luckReport` 17,315바이트가 ko 17,560바이트와 거의 같다. `buildLuckReport(…, locale)`·`buildProfile(…, locale)`·`buildMatchProfile(…, locale)` 이 이미 locale 을 받는다. 다만 `en/luckReport.json` 에 한글이 든 줄이 10줄이다(`"비견"`~`"편인"` 십성 이름 키). `matchReport`·`match`·`profile` 은 0줄이다 | Glob `narrate/src/locales/en`; 파일 크기 비교(ko 와 en); Grep `[가-힣]` `en/luckReport.json` | 영어 원천이 있으므로 새 문장 작성 task 는 필요 없다. 한글 10줄은 키이고 값에 한글이 있는지는 구현 task 가 `hangulCount` 로 렌더 결과에서 확인한다. `report-content-source.ts` 는 `DEFAULT_LOCALE` 로 고정돼 있어 `locale` 인자 연결만 하면 된다 |
| 18 | 도시 데이터 언어 | 영어가 있다. `public/geo/base/<국가>.json` 의 도시·행정구역 기본 이름이 영어이고(KR 은 `"Seoul"`·`"Busan"`) 언어별 파일 `public/geo/en/<국가>.json` 도 있다. `lib/geo/search.ts` 41행 `local.names[i] ?? english` 로 언어 파일에 없으면 영어 이름을 쓴다. `lib/geo/countries.json` 은 국가 코드 배열이다 | Read `search.ts` 20~50행; Glob `public/geo`(en 디렉터리 존재); Read `base/KR.json` 앞부분 | blocked 아님. 한글 0 은 구현 task 가 렌더 TC 로 본다 |
| 19 | 사전 읽기의 ko 대체 | 로케일 단위 대체만 있다. `i18n/messages.ts` 89~91행 `getMessages(locale) { return MESSAGES[locale] ?? KO }`. 키 단위로 ko 를 채우는 곳은 없고 en 사전은 `MESSAGES.en` 에 이미 연결(78행)돼 있다. open-step 사전은 `Object.hasOwn(DICTIONARY, locale)` 가 아니면 ko 로 간다 | Read `messages.ts` 75~91행; Grep `hasOwn` `open-step/messages.ts` | en 에서는 `getMessages` 가 ko 로 떨어지지 않는다. open-step 사전은 en 키를 더하면 된다. ADR-0014 의 "en 에서 대체 끄기"는 추가 변경 없이 충족한다. 단 `missingMessageKeys('ko','en')` TC 가 키 짝을 본다 |
| 20 | `smoke.mjs` 위치와 인자 꼴 | 뿌리 `scripts/smoke.mjs`(와 `smoke-lib.mjs`). 인자는 위치 인자 하나 `process.argv[2]`(기본 `http://localhost:4310`)이다. `--base-url`·`--eu-uk` 는 없다 | Read `scripts/smoke.mjs` 1~15행; Glob `scripts` | `apps/web/scripts/` 아래가 아니다(task 메모가 바로잡힘). `--eu-uk` 추가는 뿌리 `scripts/` 변경이라 V5 허용 경로 밖이다(미결 표 4번) |
| 21 | 포트원 V2 USD 금액 단위 | 최소 단위(센트)다. USD 1.99 는 199 이고 KRW·JPY 는 1배다 | `@portone/browser-sdk` 0.1.13 `dist/v2/request/PaymentRequestBase.d.ts` 52~58행 "USD의 최소 단위는 센트(0.01 USD)이므로, 6 USD의 경우 100배하여 600" 과 "KRW: 1배 / USD: 100배 / JPY: 1배" | ADR-0013 가정과 같다. `toPortOneAmount`·`fromPortOneAmount` 는 `minor` 그대로 두면 된다(바꿀 곳 없음) |
| 22 | 포트원 Locale | `KO_KR`·`EN_US` 가 있다 | 같은 SDK `dist/v2/entity/Locale.d.ts` 18행 `KO_KR`·31행 `EN_US` | `PortOneCheckoutParams.locale?: 'EN_US' \| 'KO_KR'` 와 맞다 |
| 23 | 엑심베이 `customer` 필수 칸 | 메인 확인: 포트원 엑심베이 연동 문서가 "구매자 성명과 이메일은 필수"라고 적는다. 전화번호 필수 여부는 문서에서 확인하지 못했다. Source: `CheckoutForm.tsx` 118~122행이 손님 입력 `fullName`·`phoneNumber`·`email` 로 `customer` 를 만들고 이름·전화·이메일 검사(`isCheckoutName`·`normalizeCheckoutPhone`)를 폼에서 한다 | Read `CheckoutForm.tsx` 112~150행(이 세션 확인). 외부 문서는 메인 확인값을 옮겼고 이 세션은 네트워크로 재확인하지 않았다 | 손님 입력 없이 못 채우는 칸이 아니고 새로 묻는 값도 아니므로 blocked 아님. `customer` 는 브라우저가 폼 입력으로 만든다. 서버 쪽 `PortOneCheckoutParams` 는 `customer?` 선택 칸만 둔다(결정 2번) |
| 24 | 손님 취소 코드와 로컬 게이트 | 손님 취소 코드는 Source 에 없다. 결제창 응답 `response.code` 는 `string \| undefined` 이고(`PaymentResponse.d.ts` 34행) 취소와 실패를 가르지 않고 둘 다 `payFailedNote` 안내로 간다(`CheckoutForm.tsx` 144~148행). 로컬 게이트: `ultra.config.json` 이 worktree 에 없고 CI `ci.yml` 은 CIC-0001(46~54행 다섯 명령)과 CIC-0002(83행 `corepack pnpm test test/acceptance integration_test/acceptance`)를 둔다 | Grep `code` SDK `PaymentResponse.d.ts`; Grep `run:` `.github/workflows/ci.yml`; Read `ultra.config.json` 은 없음 | 취소 코드는 "미확인, 구현 task 가 SDK 로 확인"이다(차단 사유 아님). 게이트 명령 대조는 워커가 `gate_verify.sh` 출력으로 한다(미결 표 5번) |

## 3. Commit 로드맵

의존 방향(i18n 타입 → 통화 타입 → 나라 판정 → 결제 → 환불·집계 → 문구 → 컴포넌트 → 기존 모듈 확장 → 시험 진입점) 순서라 어느 batch 에서 끊어도 typecheck 가 통과한다. 파일 5개 이하이고 스텁이라 200줄 이하가 되게 나눴다(합계 54개). batch 마다 `corepack pnpm typecheck` 로 빠르게 확인하되 게이트 판정은 마지막에 래퍼 하나로 한다.

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 하나를 새로 쓰거나 고치는 batch 는 없다. 모든 판정 함수가 스텁이고 시험은 TASK-0b 가 쓴다. 그래서 새 테스트 파일이 포함 파일에 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 로케일·약관 판 스텁 | `apps/web/i18n/config.ts`(수정)·`apps/web/i18n/entry-locale.ts`·`apps/web/i18n/message-keys.ts`·`apps/web/i18n/legal/editions.ts`·`apps/web/i18n/legal/refund-contact.ts` | typecheck. `next.config.ts` 가 `config.ts` 를 읽으므로 새 선언이 런타임 import 를 끌어오지 않는지 확인 |
| 2 | 통화 타입·구매 저장소 스텁 | `apps/web/server/payment/channel.ts`·`apps/web/server/purchases/purchase-store.ts`·`memory-purchase-store.ts`·`d1-purchase-store.ts`·`file-purchase-store.ts`(뒤 넷은 모두 `apps/web/server/purchases/`) | typecheck. `server/purchases` 기존 시험이 그대로 통과(선택 칸이라 시험 수정 0) |
| 3 | 나라 판정·판매 제안 스텁 | `apps/web/lib/geo/sale-region.ts`·`apps/web/lib/geo/access-country.ts`·`apps/web/server/global-launch/sale-offer.ts`·`apps/web/server/global-launch/access-country-source.ts` | typecheck |
| 4 | 결제 요청·확인·시작 스텁 | `apps/web/server/payment/portone-config.ts`·`checkout-params.ts`·`payment-lookup.ts`·`settle-eximbay.ts`·`apps/web/server/global-launch/start-checkout.ts` | typecheck. 빌드가 `getPortOneConfig` 를 최상위에서 부르지 않는지 확인 |
| 5 | 환불·집계·픽스처 스텁 | `apps/web/server/refund/run-refund.ts`·`decide-refund.ts`·`payment-canceller.ts`·`apps/web/server/purchases/count-by-channel.ts`·`apps/web/server/purchases/__tests__/eximbay-fixtures.ts` | typecheck. `server/refund` 기존 시험 통과(출력 문장 불변) |
| 6 | 시작 결과·UX 키·판매 문구 스텁 | `apps/web/app/actions.ts`·`apps/web/components/global-launch/checkout-start-outcome.ts`·`ux-key.ts`·`sale-messages.ts`·`checkout-payment-messages.ts` | typecheck. `actions.ts` 는 `"use server"` 파일이라 export 를 늘리지 않고 `FormState` 인터페이스에만 선택 칸을 더한다 |
| 7 | 미확인 안내·공통 영어 약관·영어 열어보기 문구·체크리스트 스텁 | `apps/web/components/global-launch/unconfirmed-messages.ts`·`common-english-legal.ts`·`apps/web/components/open-step/messages.ts`·`apps/web/components/open-step/checkout-messages.ts`·`apps/web/scripts/lib/launch-checklist.ts` | typecheck. `components/open-step/__tests__/messages.test.ts`·`checkout-messages.test.ts` 통과 |
| 8 | 표시 컴포넌트 스텁 | `apps/web/components/global-launch/OfferArea.tsx`·`SaleUnavailableNotice.tsx`·`CheckoutUnavailable.tsx`·`UnconfirmedPaymentNotice.tsx`·`CommonEnglishLegalParts.tsx` | typecheck·lint(빈 Fragment 컴포넌트가 경고를 늘리지 않음) |
| 9 | 결제 흐름 스텁·결제 블록·약관 절 선택 prop | `apps/web/components/global-launch/checkout-pay-state.ts`·`payment-window.ts`·`CheckoutPayFlow.tsx`·`apps/web/components/open-step/CheckoutOpenStepBlock.tsx`·`apps/web/components/open-step/OpenStepTermsSection.tsx` | typecheck. `components/premium/__tests__/checkout-wiring.test.tsx`와 `components/open-step/__tests__/*` 통과(마크업 불변) |
| 10 | 리포트 자리 `unconfirmed` 갈래·읽기 함수 locale 인자 | `apps/web/server/open-step/report-view.ts`·`apps/web/components/open-step/ReportArea.tsx`·`apps/web/server/open-step/report-content-source.ts`·`match-paid-items-source.ts`·`report-content.ts` | typecheck. `server/open-step/__tests__/*` 통과 |
| 11 | 열어보기 호출 locale 인자 | `apps/web/server/open-step/open-report.ts`·`apps/web/components/open-step/OpenStepReport.tsx` | typecheck. `open-report.test.ts`·`open-route.test.ts` 통과 |
| 12 | 시험 진입점 | `apps/web/components/global-launch/__tests__/sale-screens.tsx`·`locale-screens.tsx`·`apps/web/components/open-step/__tests__/premium-screens.tsx`(수정) | typecheck. 마지막에 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 를 한 번 돌린다 |

각 batch 의 스텁 규칙(워커 공통)은 다음과 같다.

- 새 파일 머리에 주석 한 줄을 둔다: `스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-NNNN 6절 그대로.` 구현 task 번호는 INDEX 를 읽지 않으므로 "구현 task" 로만 적는다.
- 인자는 `void x` 식으로 한 번 읽어 미사용 경고를 막거나 반환값에 쓴다. 던지는 스텁은 저장소 새 메서드 셋(`createPending`·`markSettled`·`markSettleFailed`)뿐이며 몸체는 `throw new Error('not implemented')` 다.
- `MemoryPurchaseStore.all()` 만 스텁이 아니라 실제 값(만든 순서의 복사본 배열)을 낸다. `copyRecord` 에 `settleCheckedAt` 복사 한 줄(선택 칸이라 `undefined` 허용)을 더한다.
- D1·파일 저장소는 읽기 매핑과 SELECT 열 목록을 건드리지 않는다. 0007 이관 전에 새 열을 읽으면 운영이 깨진다(AGENTS.md 배포 규칙). 그래서 `PurchaseRecord` 새 칸은 지금 저장소가 채우지 않아 `undefined` 이고 선택 칸이어야 컴파일된다(결정 1번).
- 시험 진입점은 `next/headers`·`next/navigation`·`@/app/actions` 를 `vi.mock` 해야 렌더되는 점을 파일 머리 주석에 적는다(`premium-screens.tsx` 머리 주석과 같은 형식).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 12 | static | 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 가 CIC-0001 다섯 명령(install·test·typecheck·lint·build)을 이 순서로 돌려 모두 종료 코드 0 이어야 한다. batch 1 시작 전(base)과 batch 12 뒤에 vitest 요약 줄(`Test Files`·`Tests` 통과 수)을 각각 적어 PR 본문에 둔다. 통과 수가 줄면 실패 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). |
| V2 | 12 | static | 심볼 표 139개 이름마다 `rg -n "export (type\|interface\|const\|function\|async function) <이름>\b" apps/web` 를 돌려 한 줄 이상 나오는지 본 결과표를 PR 본문에 둔다(빠진 이름 0). 정해진 상수 열 `USD_PRICE_MINOR`·`ACCESS_COUNTRY_HEADER`·`TEST_COUNTRY_HEADER`·`COMMON_ENGLISH_LEGAL_EDITION`·`TEST_PORTONE_CONFIG`·`TEST_PORTONE_CONFIG_NO_EXIMBAY`·`GLOBAL_LAUNCH_PURCHASE_COLUMNS`·`GLOBAL_LAUNCH_CHECKLIST_ITEMS`·`ENTRY_REDIRECT_HEADERS` 의 값을 ADR 6절 원문 사본(`context/TASK-0a.md`·`TASK-6.md`·`TASK-11.md`)과 글자 대조한다. 명령은 저장소에 커밋하지 않는 일회성 반복문이다 | ADR-0012~0015 6절(원문 사본은 1절)의 export 이름마다 `rg -n "export (type\|interface\|const\|function\|async function) <이름>\b" apps/web` 가 한 줄 이상을 낸 표가 PR 본문에 있고 빠진 이름이 0개다. 정해진 상수 아홉(`USD_PRICE_MINOR`·`ACCESS_COUNTRY_HEADER`·`TEST_COUNTRY_HEADER`·`COMMON_ENGLISH_LEGAL_EDITION`·`TEST_PORTONE_CONFIG`·`TEST_PORTONE_CONFIG_NO_EXIMBAY`·`GLOBAL_LAUNCH_PURCHASE_COLUMNS`·`GLOBAL_LAUNCH_CHECKLIST_ITEMS`·`ENTRY_REDIRECT_HEADERS`)의 값이 ADR 6절과 같다. |
| V3 | 12 | integration | base 에서(batch 1 시작 전 이 worktree HEAD) 한 번 batch 12 뒤에 한 번 `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 돌려 두 결과표(파일별 통과·실패·건너뜀 수)를 PR 본문에 둔다. base 에서 통과하던 테스트가 PR 에서 실패하면 실패 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(open-to-unlock 회귀 보존, 테스트 계획 5절). |
| V3 | 12 | widget | 위와 같은 실행에 든 `test/acceptance/open-to-unlock` 의 렌더 테스트(결제 화면·리포트 자리·약관 절). `CheckoutOpenStepBlock`·`OpenStepTermsSection`·`ReportArea` 에 선택 prop 을 넘기지 않은 마크업이 base 와 같다는 단언이 그대로 통과 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 결과 표가 PR 본문에 있고 base 에서 통과하던 테스트가 이 PR 에서 하나도 실패하지 않는다(open-to-unlock 회귀 보존, 테스트 계획 5절). |
| V4 | 12 | static | 이 문서 「Source 대응표」 24행의 확인 값·검색 명령·출력이 PR 본문 표에 그대로 있는지 행 수(24)와 `context/TASK-0a.md` 4절 행 수(24)를 대조한다. 문의처 값 한글 유무(행 13)와 `customer` 필수 칸(행 23)의 blocked 여부를 행에 명시 | PR 본문 대응표에 `context/TASK-0a.md` 4절 행마다 확인한 값과 검색 명령·출력이 있다(Worker 진입점과 막는 나라 판정, 로케일 없는 경로의 지금 처리(rewrite 인지 이동인지), 국내 채널 키 환경 값 이름, `settled = 1` 을 쓰는 곳 전부, `amount` 를 원으로 읽는 곳, 결제 키 칸 이름, 마지막 이관 번호, `KR.ko.json` 환불 정책의 문의처 값, 개인정보처리방침 slug, 무료 결과·리포트 문장 원천의 영어 유무, 도시 데이터 언어, 기존 사전 읽기의 ko 대체 유무, `smoke.mjs` 위치와 인자 꼴, 포트원 V2 USD 금액 단위·엑심베이 `customer` 필수 칸·손님 취소 코드). 문의처 값에 한글이 있거나 엑심베이 `customer` 가 손님 입력 없이 채울 수 없는 필수 칸이면 그 행에 적고 이 task 를 blocked 로 둔다(ADR-0013 3절 리스크, PO 질문). |
| V5 | 12 | static | `git diff --name-only origin/epic/global-launch...HEAD` 출력의 모든 줄이 `apps/web/` 로 시작하거나 `.planning/epics/global-launch/impl/TASK-0a.md` 이고 `apps/web/i18n/**/*.json`·`apps/web/migrations/`·`apps/web/worker.ts`·`apps/web/next.config.ts`·`*.test.*` 가 없는지 `grep -v` 로 확인한다. Product 저장소에 쓴 파일 0 은 세션 끝에 `git -C <Product 경로> status --short` 가 비어 있는지로 본다 | `git diff --name-only origin/epic/global-launch...HEAD` 가 `apps/web/**`(사전·약관 JSON·이관·`worker.ts`·`next.config.ts` 제외)와 이 task 의 구현 문서 `.planning/epics/global-launch/impl/TASK-0a.md` 밖의 경로를 내지 않는다. 세션이 Product 저장소에 쓴 파일이 0개다. |

## 5. 리스크·트레이드오프

- 리스크 1(선택 칸 단계화): `PurchaseRecord`와 환불 세 곳의 새 칸을 지금은 `?` 로 두므로 TASK-0b 의 TC 가 `record.payChannel` 같은 값을 읽으면 TypeScript 상 `Currency | undefined` 다. 대응: vitest 는 타입을 검사하지 않는다(루트 `test/acceptance` 는 `apps/web` tsconfig 밖). 값이 `undefined` 라서 단언이 실패한다. 필수로 조이는 시점은 TASK-2 와 환불 구현 task 이고 그때 픽스처(`store-fixtures.ts` 등)를 같은 커밋에서 고친다.
- 리스크 2(공용 심볼 fan-in): 수정하는 공용 심볼은 `PurchaseRecord`·`PurchaseStore`·`ReportView`·`FormState`·`CheckoutOpenStepBlockProps`·`OpenStepTermsSectionProps`·`ReportContentSource`·`MatchPaidItemsSource`·`OpenStepMessages` 쪽이다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있다(오케스트레이터 지시). 대신 qmd(lex)로 소비처를 셌다. `PurchaseRecord` 객체 리터럴 4곳(`store-fixtures.ts`·`purchase-rules.test.ts`·`decide-refund.test.ts`·`run-refund.test.ts`)은 선택 칸이라 영향이 없다(단일 파일 Grep `paymentKey:` 로 확인). `ReportView` 소비처는 `legacy-body-gate.ts`(`view.kind` 비교만)·`result/[id]/page.tsx`(171행 `kind !== "unchanged"`)·`match/[id]/page.tsx`(224행)·`match/[id]/opengraph-image.tsx` 다. `unconfirmed` 가 추가돼도 `ReportArea` 분기만 필요하고 나머지는 컴파일된다. `PurchaseStore` 구현은 d1·file·memory 셋이고 시험은 `createMemoryPurchaseStore` 를 쓴다. caller 가 5곳을 넘는 심볼(`PurchaseRecord`)은 선택 칸이라는 호환 전략으로 분할 대신 처리한다. caller 0 대조군으로 `getReportView` 가 두 페이지와 `opengraph-image` 에서 불린다는 것을 qmd 가 보였다.
- 리스크 3(인수 시험의 `purchase-store` 모듈 대체): 인수 시험이 이 모듈을 `getPurchaseStore` 하나만 든 객체로 통째로 바꾼다(`purchase-rules.ts` 9행). 대응: `purchase-store.ts` 의 새 런타임 값은 `GLOBAL_LAUNCH_PURCHASE_COLUMNS` 하나뿐이다(기존 `OPEN_STEP_PURCHASE_COLUMNS` 와 같은 패턴). 다른 모듈이 이 값을 import 하지 않게 한다. `channel.ts` 는 `import type` 으로만 가져온다.
- 리스크 4(`"use server"` 파일): `app/actions.ts` 는 `"use server"` 라서 export 가 비동기 함수여야 한다. 대응: 인터페이스(`FormState`)만 고치고 새 export 를 더하지 않는다.
- 리스크 5(스텁이 기대값을 맞힘): `startCheckout` 의 `store_failed`와 `checkEximbayPaid` 의 `amount_mismatch`와 `settleEximbayPayment` 의 `not_found` 는 해당 코드를 기대하는 TC 가 우연히 통과할 수 있다. 대응: TASK-0b red-first 가 `red_first_missing` 으로 잡는다. 스텁 값을 바꿀 때는 이 문서 심볼 표의 해당 행만 고치면 된다.
- 리스크 6(en 시험 진입점의 ko 대체): 결정 4번. 구현 task 9·10 이 `LOCALE_SETTINGS.en.enabled` 를 `GLOBAL_LAUNCH` 에 묶은 뒤에도 대체가 남아 있으면 en 렌더 TC 가 ko 를 보고 가짜로 통과하거나 실패한다. 대응: 대체 코드 옆에 `TASK-9·10 이 제거` 주석을 달고 제거를 두 task 의 완료 조건으로 넘긴다.
- 리스크 7(`ReportArea` 의 빈 분기): `unconfirmed` 분기가 빈 Fragment 를 내므로 `getReportView` 가 이 갈래를 내면 페이지가 빈 리포트 자리를 그린다. 대응: `getReportView` 스텁은 `unconfirmed` 를 내지 않는다(판정 본문 불변). 구현 task 가 둘을 한 커밋으로 채운다.
- 트레이드오프: 12 batch 는 많다. 파일 5개 상한과 "어느 커밋에서 끊어도 typecheck 통과"를 지키려는 선택이다. 기존 시험 파일을 한 줄도 건드리지 않는 대신 필수 칸을 선택 칸으로 미룬다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit 사유 {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
이 task 는 스텁 task 라 새 테스트가 없다. `테스트` 칸에는 "새 테스트 없음(스텁 task. TC 는 TASK-0b)" 을 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 일부 충족(i18n 심볼 14개 export, 값은 ADR 6절과 대조: ENTRY_REDIRECT_HEADERS·COMMON_ENGLISH_LEGAL_EDITION·PRIVACY_SLUG) · static 게이트 래퍼 green(install·test·typecheck·lint·build). V2 전수 표는 batch 12 | skip: worktree 에서 MCP 차단, qmd 로 소비처 확인. config.ts 는 선언만 더했고 기존 export 변경 없음 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 일부 충족(channel.ts 5개, purchase-store.ts 타입 넷·GLOBAL_LAUNCH_PURCHASE_COLUMNS, 새 메서드 셋, MemoryPurchaseStore.all) · static 게이트 래퍼 green, 기존 server/purchases 시험 수정 0건 통과 | skip: worktree 에서 MCP 차단, qmd 로 소비처 확인. PurchaseRecord 새 칸은 선택 칸이라 호환, PurchaseStore 구현은 d1·file·memory 셋 모두 새 메서드 더함 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 일부 충족(sale-region 8개, access-country 5개, sale-offer 8개, access-country-source 2개 export. USD_PRICE_MINOR·헤더 상수 둘 ADR 값 대조) · static 게이트 래퍼 green | skip: worktree 에서 MCP 차단, qmd 로 소비처 확인. 새 파일만이라 기존 caller 없음 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 일부 충족(portone-config 4개·checkout-params 2개·payment-lookup 3개·settle-eximbay 5개·start-checkout 4개 export. TEST_PORTONE_CONFIG 둘은 ADR-0013 6절 값 대조) · static 게이트 래퍼 green(batch 4~6 합산 1회). getPortOneConfig 는 모듈 최상위에서 부르지 않음 | skip: worktree 에서 MCP 차단. 새 파일만이라 기존 caller 없음 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 일부 충족(formatRefundAmount·ChannelCount·countConfirmedByChannel·eximbayPendingRecord·createFakePaymentLookup export, 환불 세 곳 currency? 선택 칸) · static 게이트 래퍼 green, 기존 server/refund 시험 수정 0건 통과 | skip: worktree 에서 MCP 차단. RefundDecision·PaymentCanceller·RefundRunResult 는 선택 칸 추가라 기존 caller 호환(소비처 확인은 qmd 대신 typecheck 통과로 갈음) | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 일부 충족(checkout-start-outcome 3개·ux-key 3개·sale-messages 4개·checkout-payment-messages 3개 export, FormState.rejectCode? 선택 칸. actions.ts export 증가 0) · static 게이트 래퍼 green | skip: worktree 에서 MCP 차단. FormState 는 선택 칸 추가라 기존 { error } 호환, typecheck·build 통과 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 일부 충족(unconfirmed-messages 4개·common-english-legal 3개·OPEN_STEP_MESSAGES_EN·OPEN_STEP_CHECKOUT_MESSAGES_EN·CheckoutSectionHeadings·getCheckoutSectionHeadings·launch-checklist 7개 export. GLOBAL_LAUNCH_CHECKLIST_ITEMS 는 ADR-0015 6절 값 대조) · static 게이트 래퍼 green(batch 7~9 합산 1회: install·test·typecheck·lint·build), 기존 open-step 시험 수정 0건 통과 | skip: worktree 에서 MCP 차단. messages.ts·checkout-messages.ts 는 새 export 만 더했고 기존 심볼 변경 없음 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 일부 충족(OfferArea·SaleUnavailableNotice·CheckoutUnavailable·UnconfirmedPaymentNotice 각 Props+컴포넌트, LegalBody·RefundSameCurrencySentence·GoverningLawClause export) · static 게이트 래퍼 green(lint 경고 수 증가 없음, 빈 Fragment) | skip: worktree 에서 MCP 차단. 새 파일만이라 기존 caller 없음 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 일부 충족(checkout-pay-state 3개·payment-window 3개·CheckoutPayFlow 2개 export, CheckoutOpenStepBlockProps 선택 prop 셋 선언, OpenStepTermsSectionProps.children). V3 widget 회귀: 선택 prop 을 넘기지 않으면 마크업 불변이고 기존 checkout-wiring·open-step 시험 통과 · static 게이트 래퍼 green | CheckoutOpenStepBlockProps·OpenStepTermsSectionProps 는 선택 prop 추가라 기존 caller 호환(skip: worktree 에서 MCP 차단, typecheck·build 통과로 갈음) | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 일부 충족(ReportView unconfirmed 갈래, getReportView·읽기 함수 넷·원천 둘의 끝 선택 locale, ReportAreaProps 선택 prop 둘). getReportView 판정 본문 불변이라 unconfirmed 를 내지 않음 · static 게이트 래퍼 green(batch 10~12 합산 1회: install·test·typecheck·lint·build). server/open-step 기존 시험 수정 0건 통과, ReportView 다른 소비처 typecheck 통과 | skip: worktree 에서 MCP 차단. ReportView 는 갈래 추가인데 소비처(legacy-body-gate·result/match 페이지·opengraph)가 typecheck·build 통과. 읽기 함수·원천은 끝 선택 인자라 caller 호환 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2 일부 충족(openReport 입력·OpenStepReportProps 의 선택 locale). 요청 본문 불변 · static 게이트 래퍼 green(batch 10~12 합산 1회). open-report·open-route 기존 시험 수정 0건 통과 | skip: worktree 에서 MCP 차단. 선택 인자 추가라 caller 호환(typecheck·build 통과로 갈음) | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V2 일부 충족(sale-screens 8개·locale-screens 10개 export, CheckoutScreenInput 선택 칸 둘). V1 static 래퍼 green(CIC-0001 다섯 명령, tests=unset 이라 통과 수 비교는 메인). V2 전수 표·V3 인수 시험·V5 경로 검사는 메인 | skip: premium-screens.tsx 는 선택 칸 추가, 새 파일 둘은 caller 없음. MCP 차단 | 해당 없음(새 테스트 없는 스텁 task) | 새 테스트 없음(스텁 task. TC 는 TASK-0b)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 입력 근거: `context/TASK-0a.md`(ADR-0012·0013 2·6절과 4절 Source 대응)·`context/TASK-6.md`(ADR-0014)·`context/TASK-11.md`(ADR-0015). 이 문서는 Product ADR 에 쓰지 않는다. ADR N절의 "TASK-0a 가 이 절에 적는다"는 PO·사람이 「Source 대응표」를 옮긴다(INDEX N절 상류 확인 요청 1).
- 이 세션은 brief.md 의 「UX 요지」를 읽지 않았다. 스텁 task 라 렌더 문구를 만들지 않기 때문이다(문구 상수는 모두 빈 문자열). UI 명세 표가 없는 task 라 UI task 가 아니다.
- 워커가 PR 본문에 옮길 것: 「판정 요약」의 지금 판정할 것 5개와 미결 표, 「Source 대응표」 24행, V2 심볼 대조표(139행), V1·V3 전후 결과 표.
- 스텁 값은 TASK-0b red-first 에서 조정될 수 있다(리스크 5). 조정은 이 문서 「심볼 표」 해당 행을 먼저 고친 뒤 코드를 맞춘다.
- 구현 쪽 메모: `EN_PAGES_FOR_HANGUL_CHECK`(AC-global-launch-005 의 열네 화면)와 `GlobalLaunchPage` 값 13개의 대응은 구현 task 9·10 이 맞춘다(스텁은 빈 배열). `pickLegalEdition` 반환 꼴(판 이름 문자열)과 현재 `editionFor`(객체)의 차이는 대응표 16행에 있다. `count-purchases-by-channel` 진입점 위치는 대응표 12행에 있다.
