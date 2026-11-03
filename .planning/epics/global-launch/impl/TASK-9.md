<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-9
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-9.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 결과·궁합 페이지의 유료 상품 안내 자리가 판매 제안 하나로 가격 줄·구매 버튼을 보이거나 EU·영국 접속에 결제 불가 안내만 보이고 무료 결과는 나라와 상관없이 같다

## 판정 요약

- 만드는 것: 스텁 상태인 `sale-messages.ts`·`OfferArea.tsx`·`SaleUnavailableNotice.tsx` 를 채웁니다. 결과·궁합 페이지는 요청마다 `getSaleContext(locale)` 를 한 번 불러 판매 제안을 만들고 `OfferArea` 에 넘깁니다. EU·영국 접속은 상품 이름과 결제 불가 안내만 마크업에 남고 기존 `Paywall`·성별 받기·하단 구매 바가 빠집니다. 인수 테스트가 쓰는 시험 진입점 `resultPageElement`·`matchPageElement` 도 `saleContextFor(input)` 값을 페이지에 넘기게 채웁니다.
- 지금 판정할 것 (task V·brief·ADR 과 다르게 가거나 근거 없이 기본값으로 정한 것):
  1. 성별 없는 결과의 안내 자리. 이 에픽 전에는 `luckReport` 가 없으면 구매 구획이 없었습니다(`result/[id]/page.tsx` 307행 주석 "성별을 받지 못했으면 팔 물건 자체가 없다"). 그런데 인수 테스트 TC-024·025·034 는 성별 없는 저장 결과(`page-env.ts` 89행 `{ date: "1990-05-15" }`)를 렌더하고도 `offer_area`·`buy_button` 을 기대합니다. 기본값은 안내 자리를 `luckReport` 와 상관없이 "구매 기록이 없고 열기 전 리포트 자리가 아닌" 모든 결과에서 내는 것입니다. 부작용은 5절 R1.
  2. 구매 버튼 `checkoutHref`. luck-deep·match-deep 의 결제 화면은 지금 별도 라우트가 없습니다. 페이지 안 `Paywall`(`section#paywall`)이 그 역할을 합니다. `/result/[id]/checkout`·`/match/[id]/checkout` 은 기간 상품(year-deep·week-deep) 전용입니다. 기본값은 `Paywall` 이 같은 페이지에 그려지면 `#paywall` 을 쓰고 그려지지 않으면(en·성별 없음) `localePath(locale, "/result|match/{id}/checkout")` 를 쓰는 것입니다. 뒤쪽 라우트를 여는 일은 TASK-10 입니다.
  3. ADR 6절의 `SaleMessages` 에 칸 하나(`matchBuyButton`)를 더합니다. 화면 명세 3절의 구매 버튼은 상품별로 다릅니다("Get the full reading" 과 "Get the full compatibility reading"). ADR 의 `buyButton: string` 하나로는 궁합 페이지 문구가 명세와 달라집니다. 인수 테스트 머리 단언(`SPEC_EN.buyButton` 값 중 하나가 `SALE_MESSAGES_EN.buyButton`)은 칸을 더해도 통과합니다.
  4. 문구 사전 위치. task 2절은 "ko·en 사전 `sale.*` 키"라고 적었지만 `ui.json` 은 9개 언어가 한국어 기준본 모양을 타입으로 강제합니다(`messages.ts` 75행). `sale` 을 넣으면 9개 파일을 모두 고쳐야 합니다. 기본값은 선례(`i18n/open-step-checkout.json` 은 최상위가 언어 키)대로 새 `i18n/sale.json` 에 `ko`·`en` 만 두는 것입니다.
  5. 한국어 화면에서 `OfferArea`(상품 이름·구매 버튼)와 그 아래 `Paywall`(상품 이름·결제 폼)이 함께 보여 상품 이름이 두 번 나옵니다. 인수 테스트가 한국어에서도 `buy_button` 을 요구해 피할 수 없습니다. 기본값은 이 모양으로 두고 `legacyKoPrice` 는 넘기지 않는 것입니다. 이 에픽 전 안내 자리에는 가격 줄이 없었습니다.
  6. 한국어 `buyButton` 값. task 는 "이 에픽 전 한국어 사전 값"이라 적었지만 구매 링크 글에 해당하는 값이 없습니다. 기본값은 `open-step-checkout.json` ko 의 결제 버튼 글 `결제하기` 입니다.
  7. V3 의 게이트 칸. task 는 `[static]` 으로 적었지만 렌더 HTML 비교 단위 테스트라 `unit` 으로 적습니다.
- 남은 위험: 판정 1 의 빈 리포트 구매 가능성이 있습니다. 판정 2 의 결제 화면 주소가 TASK-10 과 어긋날 수 있습니다. 시험 진입점이 `access-country-source` 를 `vi.mock` 으로 바꾸는 방식이라 vitest 호이스팅 동작에 기댑니다(5절 R3). V4 의 base 대조 테스트(seo-geo-aeo TC-060·061)는 `shouldOmitPaidOffer`·`unlockReport` 를 건드리지 않아 유지된다고 가정했습니다. `verify_gate_mapping.py` 는 task 「검증 기준」의 V 항목을 못 읽어 `GATE_MAPPING=skipped`(형식 밖)가 나왔습니다. 판정을 하지 않은 것이라 통과로 세지 않고 V1~V4 전수 대응과 게이트 값 다섯 개 사용을 손으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 성별 없는 결과(비소유자, `luckReport` null)에 구매 버튼을 보여도 되는가 | 사람(제품 판단) 또는 QA 의 저장 결과 수정 | 기본값(보임)으로 가면 5절 R1 의 빈 리포트 구매를 TASK-10 `startCheckout` 쪽에서 막는지 확인. 아니면 인수 테스트 저장 결과에 성별을 추가 |
| 구매 버튼이 가는 luck-deep·match-deep 결제 화면 주소 | TASK-10 | TASK-10 이 라우트 위치를 정하면 `offer-href.ts` 한 곳만 바꾼다 |

## 1. 가정·전제

- A1: `resolveSaleOffer`·`formatPriceLine`·`getSaleContext`·`saleContextFor` 는 TASK-3 이 이미 채웠습니다(`apps/web/server/global-launch/sale-offer.ts`·`access-country-source.ts` 실재). 이 task 는 고치지 않습니다. 한국 접속 ko 와 나라 모름 ko 는 `formatPriceLine` 이 null 입니다.
- A2: 서버 페이지 두 개는 `getSaleContext` 가 `next/headers` 를 읽어 요청마다 동적이 됩니다. 지금 두 페이지에는 `dynamic`·`revalidate`·`force-static`·`generateStaticParams` 가 없습니다(검색 결과 없음). `[locale]/layout.tsx` 14행의 `generateStaticParams` 는 언어 목록용이라 범위 밖입니다. 그래서 설정 파일을 더하지 않고 V2 로 확인만 합니다. Next 16 안내(`apps/web/node_modules/next/dist/docs/`)는 워커가 batch 3 전에 동적 렌더 조건 부분을 읽어 확인합니다.
- A3: 페이지 `locale` 은 `Locale`(9개 언어) 타입이고 `getSaleContext` 는 `AppLocale`(en·ko)을 받습니다. 기존 코드가 이미 만든 `reportLocale`(en 이면 en 그 밖은 ko)을 그대로 씁니다.
- A4: 판매 불가(EU·영국)는 `shouldOmitPaidOffer`·`paidCheckoutRejection`(en 결제 닫힘)과 별개로 `offer.kind === "unavailable"` 로 가릅니다. 두 함수와 `unlockReport` 의 en 거절은 건드리지 않습니다. 그래서 base 의 seo-geo-aeo TC-060·061 은 그대로 통과해야 합니다. 근거는 `PAID_ENTRY_SITES` 가 `section#paywall`·`[data-gender-pick]`·하단 구매 바 선택자와 `#paywall$`·`?pay=failed`·`/api/payment/return/` 링크만 센다는 점입니다. en 페이지에는 `Paywall` 이 없고 구매 버튼 href 는 `/checkout` 경로라 셋 다 맞지 않습니다.
- A5: 안내 자리 컨테이너 Key 는 `uxKeyGL(offerScreenOf(offer.product), "offer_area")` 입니다. `free_result`·`free_match` 컨테이너(TASK-7 이 이미 감쌌습니다)는 `SaleContext` 를 받지 않는 채로 둡니다. 무료 결과 HTML 에 나라에 기대는 값이 없다는 점을 TC-023 이 봅니다.
- A6: 새 화면이 아니라 기존 두 페이지 안 요소 추가라 컨테이너 대안(라우트·모달·시트) 검토는 해당 없습니다.
- A7: 구매 기록이 있는 결과(열기 전·연 뒤·결제 미확인·이 에픽 전 구매)는 안내 자리를 그리지 않습니다. 리포트 자리 판정은 `getReportView`·`legacyBodyOpen`·`matchPageMode` 가 그대로 합니다. EU·영국 접속도 같습니다(UX-global-launch-02 eu 마지막 줄).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/global-launch/sale-messages.ts` | 수정 | 스텁 상수를 명세 3절 값으로 채우고 `getSaleMessages` 가 사전을 읽게 한다. `matchBuyButton` 칸 추가(판정 3) | read, qmd |
| `apps/web/i18n/sale.json` | 신규 | ko·en `sale` 문구 사전(판정 4). 선례는 `i18n/open-step-checkout.json` | read |
| `apps/web/components/global-launch/SaleUnavailableNotice.tsx` | 수정 | `p` 요소. Key 는 `uxKeyGL(screen,"eu_unavailable_notice")`. screen 04 만 `role="status"` | read |
| `apps/web/components/global-launch/OfferArea.tsx` | 수정 | 컨테이너 > 제목 > (판매는 가격 줄 > 구매 링크 `a`, 불가는 안내 `p`) | read |
| `apps/web/components/global-launch/offer-href.ts` | 신규 | 구매 버튼 주소를 한 곳에서 고른다(판정 2) | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `getSaleContext` 한 번 호출. `OfferArea` 연결. 판매 불가면 `Paywall`·`GenderPick` 제외 | read, qmd |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | `locked` 분기의 `Paywall` 자리에 같은 연결 | read, qmd |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | `resultPageElement`·`matchPageElement` 가 `saleContextFor(input)` 값을 페이지에 넘긴다. `payButtonCount` 는 이미 채워져 있어 그대로 | read |
| `apps/web/components/global-launch/__tests__/sale-messages.test.ts` | 신규 | 상수·사전 값이 명세와 같은지 | read |
| `apps/web/components/global-launch/__tests__/offer-area.test.tsx` | 신규 | `OfferArea`·`SaleUnavailableNotice`·`offer-href` 마크업 판정 | read |
| `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx` | 신규 | V3: 한국 접속 ko 결과·궁합 페이지를 스위치 켬/끔으로 렌더해 `offer_area` 안 HTML 비교 | read |

확인한 사실 (경로 실재는 모두 Read 로 확인했습니다):

- `ux-key.ts` 의 `offerScreenOf`·`uxKeyGL` 은 이미 채워져 있습니다(TASK-6). 이 task 는 고치지 않습니다.
- 위 Key 는 인수 테스트 `support/keys.ts` 의 `GL_KEYS` 문자열과 `uxKeyGL` 결과가 같아야 합니다(머리 단언 `keys: true`).
- 인수 테스트는 `integration_test/acceptance/global-launch/offer-area.test.ts`(TC-023·024·025)·`english-pages.test.ts`(TC-002·003)·`start-outcome.test.ts`(TC-034)입니다. 고치지 않습니다.

**손대지 말 것**:

- `apps/web/server/paid-sale/paid-sale-gate.ts` 의 `shouldOmitPaidOffer`·`isPaidSaleOpen`·`paidCheckoutRejection` 과 `apps/web/app/actions.ts` 의 `unlockReport` en 거절 (base 의 TC-seo-geo-aeo-060·061 이 지킵니다).
- `apps/web/server/global-launch/*` (TASK-3), `ux-key.ts` (TASK-6), `ReportArea`·`unconfirmed-messages.ts`, `free_result`·`free_match` 컨테이너 안쪽, `Paywall.tsx`·`CheckoutForm.tsx` (결제 화면은 TASK-10).
- 한국 접속 ko 결과·궁합 페이지의 `Paywall` 마크업. open-to-unlock 리포트 자리 판정. EU·영국 접속의 이 에픽 전 구매 리포트 자리와 열어보기.
- `apps/web/app/[locale]/{result,match}/[id]/checkout/page.tsx` (기간 상품 전용).
- `integration_test/acceptance/**` (QA 몫).

## 3. Commit 로드맵

모든 batch 의 검증은 오직 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-7` 한 줄입니다. V1 의 TC 지정 실행(`-t "TC-global-launch-(002|003|023|024|025|034)"`)은 이 래퍼 게이트 안에서 돕니다. 워커는 테스트 러너를 직접 부르지 않습니다. "검증" 칸의 테스트 파일은 그 batch 가 판정을 새로 쓰거나 고쳐서 같이 넣는 파일입니다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 판매 문구 상수와 사전 | `components/global-launch/sale-messages.ts` `i18n/sale.json` `components/global-launch/__tests__/sale-messages.test.ts` (예상 diff 약 90줄) | 게이트 한 줄. 새 테스트: en 상수가 명세 3절과 글자 그대로 같음. ko `unavailableNotice` 가 명세 값. `getSaleMessages` en·ko. ko 상품 이름이 `products("ko")` 와 같음 |
| 2 | 안내 자리 컴포넌트 | `components/global-launch/SaleUnavailableNotice.tsx` `OfferArea.tsx` `offer-href.ts` `components/global-launch/__tests__/offer-area.test.tsx` (예상 diff 약 170줄) | 게이트 한 줄. 새 테스트(조건부 렌더 게이트): 판매면 제목 → 가격 줄 → 구매 링크 순서. 불가면 제목 → 안내뿐이고 가격 줄·구매 링크·`a` 가 마크업에 0. `role` 은 screen 04 만. `legacyKoPrice` 가 있을 때만 가격 줄. `offer-href` 세 갈래 |
| 3 | 결과 페이지 연결과 시험 진입점 | `app/[locale]/result/[id]/page.tsx` `components/global-launch/__tests__/sale-screens.tsx` (예상 diff 약 100줄) | 게이트 한 줄. V1 의 TC-002·023·024·025·034 중 결과 페이지 쪽이 이 batch 에서 처음 초록이 된다 |
| 4 | 궁합 페이지 연결 | `app/[locale]/match/[id]/page.tsx` (예상 diff 약 45줄) | 게이트 한 줄. TC-003·023(궁합) 초록 |
| 5 | 한국 접속 ko 스위치 대조 단위 테스트 | `components/global-launch/__tests__/offer-area-pages.test.tsx` (예상 diff 약 130줄) | 게이트 한 줄. 새 테스트: V3 |

batch 1·2 는 아직 화면에 붙지 않는 문구와 부품입니다. 첫 화면 노출은 batch 3 입니다. 부품(OfferArea)과 배치(페이지)를 한 batch 에 묶으면 파일 6~7개와 diff 300줄 이상이 되어 분할 기준(5개·200줄)을 넘습니다. 부품 batch 는 자체 테스트로 독립 검증됩니다.

batch 별 구현 메모 (워커용):

- batch 1: `SALE_MESSAGES_EN` 은 `productName` 이 `{ "luck-deep": "Life Flow In Depth", "match-deep": "Compatibility In Depth" }` 이고 `buyButton` 이 `"Get the full reading"` 이며 `matchBuyButton` 이 `"Get the full compatibility reading"` 이고 `unavailableNotice` 가 `"Paid readings aren't available for purchase in your country. Your free reading is still fully available."` 입니다. `SALE_MESSAGES_KO` 의 상품 이름은 `products("ko")` 가 내는 값입니다(명세 3절 ko 는 "인생 흐름 상세"·"궁합 풀이"이고 시험이 둘이 같은지 봅니다). `unavailableNotice` 는 `"지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요."` 입니다. `buyButton`·`matchBuyButton` 은 `결제하기` 입니다. 값은 `i18n/sale.json` 에서 읽고 상수는 그 값으로 만듭니다. `getSaleMessages(locale)` 는 en 이면 EN 그 밖은 KO 를 냅니다. 인수 테스트가 `getSaleMessages("en")` 과 `SALE_MESSAGES_EN` 을 `toEqual` 로 견주므로 같은 값을 냅니다. 문구를 코드에 두 번 적지 않습니다.
- batch 2: `OfferArea` 는 훅이 없는 표시 컴포넌트입니다. 판매 제안이면 `price = formatPriceLine(offer, locale) ?? legacyKoPrice` 로 정하고 둘 다 없으면 `offer_price` 를 내지 않습니다. 구매 링크는 `<a href={checkoutHref}>` 이고 글은 `offer.product === "match-deep" ? messages.matchBuyButton : messages.buyButton` 입니다. 불가면 `SaleUnavailableNotice` 만 그립니다. `hidden`·CSS 숨김으로 담아 두지 않습니다. 클래스 관례는 `fortune-calendar/NotBoughtBlock.tsx` 를 따르고 새 Key 는 만들지 않습니다. `offer-href.ts` 는 `offerCheckoutHref({ locale, product, subjectId, paywallRendered })` 를 내보냅니다. `paywallRendered` 면 `#paywall` 이고 아니면 `localePath(locale, "/{result|match}/{subjectId}/checkout")` 입니다. luck-deep 은 result 이고 match-deep 은 match 입니다.
- batch 3: 페이지는 `reportLocale` 로 `const saleCtx = await getSaleContext(reportLocale)` 를 한 번 부르고 `const offer = resolveSaleOffer(saleCtx, "luck-deep")` 로 제안을 얻습니다. 그리는 조건은 `showOffer = reportView.kind === "unchanged" && !legacyBodyOpen(reportView, purchase)` 입니다(구매 기록이 있으면 위 둘이 이미 다른 갈래로 갑니다). 판매 불가면 `Paywall`·`GenderPick` 을 그리지 않습니다. 판매면 기존 `Paywall`·`GenderPick` 조건을 그대로 두고 `OfferArea` 만 그 앞에 둡니다. `Paywall` 이 그려지는 조건을 그대로 `paywallRendered` 로 넘깁니다. `offer_area` Key 속성은 `OfferArea` 가 답니다(페이지에서 따로 감싸지 않습니다). 시험 진입점은 `sale-screens.tsx` 안에서 `vi.hoisted` 로 현재 `SaleContext` 변수를 만들고 `vi.mock("@/server/global-launch/access-country-source", ...)` 의 `getSaleContext`·`getAccessCountry` 가 그 변수를 읽게 합니다. `resultPageElement`·`matchPageElement` 는 `saleContextFor({ country, locale, globalLaunch: input.globalLaunch ?? true })` 를 그 변수에 넣은 뒤 페이지를 부릅니다. `ignoreSaleInput` 은 `country` 를 쓰게 바꾸고 스위치 환경 stub 줄은 유지합니다. `store` 는 리포트 자리 판정이 쓰는 저장소 대체와 맞물리므로 TASK-7 이 채운 방식을 먼저 읽고 같은 방식을 따릅니다.
- batch 4: 궁합 `locked` 분기만 바꿉니다. `mode !== "locked"`(열기 후·무료 기간 기록)에는 안내 자리를 그리지 않습니다. 안내 자리는 `yearMatchBlock` 바로 다음 형제입니다(기존 `Paywall` 자리).
- batch 5: 두 페이지를 `country: "KR"`·`locale: "ko"` 로 `globalLaunch: true` 와 `false` 로 렌더해 `innerHtmlWithinKey(offer_area)` 를 견줍니다. 같은 파일에서 `country: null` ko 도 같은 비교를 합니다(나라 모름 ko 는 국내 제안입니다). `vi.mock` 묶음은 인수 `offer-area.test.ts` 머리와 같게 두고 렌더·조회 함수는 `integration_test/acceptance/global-launch/support/` 를 상대 경로로 가져옵니다(5절 R4).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(002\|003\|023\|024\|025\|034)"` 가 래퍼 게이트 안에서 돈다. 002·003: en 결과·초대·궁합 한글 0. 023: DE·GB·JE·US 무료 결과·궁합 구획 HTML 동일. 024: DE·GB en·ko 안내 자리에 제목 1·결제 불가 안내 1·구매 버튼 0·가격 줄 0이고 글이 상수와 같음. 025: US·SG·JP·AU·BR en·ko 구매 버튼이 있고 `startCheckoutForTest` 결과 `ready`. 034: 나라 모름 셋(null·XX·T1·헤더 없음) en·ko 구매 버튼이 있고 결제 시작 `ready` 와 구매 기록 1건 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(002|003|023|024|025|034)"` 이 통과한다(en 결과·초대·궁합 페이지 한글 0, DE·GB·JE·US 무료 결과·궁합 HTML 같음, DE·GB en·ko 결제 불가 안내와 상수 같음, US·SG·JP·AU·BR en·ko 구매 버튼과 결제 시작 `ready`, 나라 모름 셋 en·ko 구매 버튼과 결제 시작 1건씩). |
| V2 | 3, 4 | static | `rg -n "force-static\|revalidate\|generateStaticParams" apps/web/app/\[locale\]/result apps/web/app/\[locale\]/match` 출력이 비어 있음(지금도 비어 있고 batch 3·4 가 정적 캐시 설정을 더하지 않음). 결과 표를 PR 본문에 옮긴다 | `rg -n "force-static|revalidate|generateStaticParams" apps/web/app/\[locale\]/result apps/web/app/\[locale\]/match` 출력이 없거나 정적 캐시를 두지 않는 값뿐이고 그 표가 PR 본문에 있다(ADR-0012 3절 리스크 셋째 행). |
| V3 | 5 | unit | `offer-area-pages.test.tsx`: 한국 접속(KR)·나라 모름(null) ko 결과·궁합 페이지를 `globalLaunch` true/false 로 렌더해 `offer_area` 안 HTML 이 글자 그대로 같음. 짝 단언으로 `offer_area` 가 비어 있지 않고 `buy_button` 이 있음. task 는 `[static]` 이지만 렌더 비교 테스트라 `unit` 으로 배정(판정 7) | 한국 접속 ko 결과·궁합 페이지를 `globalLaunch: true` 와 `false` 로 렌더한 `offer_area` 안 HTML 이 같다는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다(이 에픽 전 표시 그대로). |
| V4 | 1~5 | static | 매 batch 의 게이트 한 줄이 CIC-0001 다섯 명령을 이 순서로 돌린다. CIC-0002 에서 base(`origin/feat/global-launch-TASK-7`)에서 통과하던 테스트가 실패하지 않는지 본다. 특히 TC-seo-geo-aeo-060·061 과 한국어 결과·궁합 페이지 기존 테스트 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고 CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. |

## 5. 리스크·트레이드오프

- R1 (판정 1): 성별 없는 비소유자 결과에도 구매 버튼이 나가면 리포트가 만들어지지 않는 상품을 살 수 있습니다(`buildLuckReport` null). 이 에픽 전에는 구획 자체가 없었습니다. 대응은 기본값을 인수 테스트 계약에 맞추고 미결 사안 표에 올려 TASK-10 `startCheckout` 쪽 차단 여부나 테스트 저장 결과 수정으로 푸는 것입니다. 노출 조건 한 줄만 바꾸면 되도록 `showOffer` 를 변수 하나로 둡니다.
- R2 (판정 2): 구매 링크가 `/checkout` 경로로 가는 갈래(en·성별 없음)는 TASK-10 이 라우트를 열기 전까지 404 이거나 기간 상품 화면 판정에 걸립니다. 대응은 주소 계산을 `offer-href.ts` 한 파일로 모아 TASK-10 이 한 곳만 고치게 하는 것입니다. 한국어 화면은 `#paywall` 이라 지금도 동작합니다.
- R3: 시험 진입점이 페이지 안의 `getSaleContext` 를 `vi.mock` 으로 대체합니다. 그 `vi.mock` 은 시험 도움 모듈(`sale-screens.tsx`)에서 호출됩니다. vitest 는 `vi.mock` 을 호출한 파일 안에서 호이스팅하고 모듈 레지스트리는 시험 파일 단위입니다. 페이지 모듈이 도움 모듈보다 먼저 평가되면 대체가 안 먹을 수 있습니다. `sale-screens.tsx` 가 페이지를 정적 import 하는 첫 파일이라 같은 파일 안 `vi.mock` 이 먼저 올라갑니다. batch 3 에서 TC-024 가 DE·GB 로 갈리는지로 바로 검증됩니다. 안 되면 페이지 본문을 별도 컴포넌트로 빼서 `SaleContext` 를 인자로 받게 하는 대안으로 바꿉니다(diff 약 400줄이라 별도 batch 로 나눕니다).
- R4: V3 테스트가 `integration_test/` 지원 모듈을 상대 경로로 가져옵니다. 그 모듈이 옮겨지면 깨집니다. 대응은 렌더 함수가 `renderToStaticMarkup` 한 줄이라 필요하면 도움 함수를 테스트 파일 안에 복사하는 것입니다.
- R5: 한국어 화면에 상품 이름이 두 번 보입니다(판정 5). 대응은 `OfferArea` 를 얇은 제목과 링크 블록으로 만들고 시각 정리를 디자인 후속으로 남기는 것입니다.
- 공용 심볼 fan-in: 수정하는 export 는 `SaleMessages`(필드 추가)·`getSaleMessages`·`OfferArea`·`SaleUnavailableNotice` 와 두 페이지의 default export 입니다. 이름 검색(`getSaleMessages|SALE_MESSAGES|OfferArea|SaleUnavailableNotice|offerScreenOf`, `apps/web` 전체)으로 잡힌 호출처는 정의 파일·`__tests__/ux-key.test.ts`·`ReportArea.tsx`와 인수 테스트뿐이라 caller 5 이하입니다. `ReportArea` 는 `offerScreenOf` 만 쓰고 이 task 는 그 함수를 고치지 않습니다. `SaleMessages` 에 필드를 더하는 일은 구조 분해로 쓰는 호출처가 없어 호환됩니다. graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혀 있고 수정 대상이 호출처 없는 스텁 채우기와 신규 파일이라 이름 검색으로 대신했습니다(대조군으로 `offerScreenOf` 는 `ReportArea.tsx` 에서 잡혔습니다).
- 트레이드오프: 사전을 `ui.json` 이 아니라 `sale.json` 에 두면 번역 작업자가 두 곳을 봐야 하지만 9개 언어 파일 수정과 타입 강제를 피합니다. en·ko 외 언어는 이 에픽 범위 밖입니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4 부분 충족(래퍼 green, acceptance 제외) · unit sale-messages.test.ts. V1~V3 는 batch 3 이후 | skip: 호출처 없는 스텁 채우기와 신규 파일, worktree 에서 graphify MCP 차단. 이름 검색으로 대신(SaleMessages 에 matchBuyButton 필드 추가, 구조 분해 호출처 없음) | 해당 없음(문구 값 비교 테스트). 래퍼 1회차에서 ko 상품 이름 단언이 실제 red 를 잡아 값을 고침 | 테스트: sale-messages.test.ts ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(en 외 로캘의 ko 폴백)·화면 동작 0 (문구 값 3개는 인수 TC 머리 단언 대응 기록)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 값 비교 3개는 결함 종류 밖이나 명세 일치를 지키는 유일한 단위 관측점이라 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4 부분 충족(래퍼 green, acceptance 제외) · unit offer-area.test.tsx. V1(TC-024·025·034 구매 버튼·안내)은 batch 3 연결 후 | skip: OfferArea·SaleUnavailableNotice 는 스텁을 채우되 props 시그니처 불변, 호출처는 정의·ux-key 테스트·인수 테스트뿐(caller 5 이하). offer-href 신규 | 판별자: OfferArea 불가 갈래에 buy_button 링크 한 줄 추가 → offer-area.test.tsx 결제 불가 테스트 red(Received 에 buy_button Key). 되돌린 뒤 tree 해시 원복·green | 테스트: offer-area.test.tsx ← V1,V3 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 1(제목 가격 구매 순)·null 빈값 1(legacyKoPrice 유무)·화면 동작 5<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족 · integration offer-area/english-pages/start-outcome: TC-002·034 통과, TC-024·025·023 본문 통과(실패는 expectSpecEnMatches 머리 단언뿐, OPEN_STEP_CHECKOUT_MESSAGES_EN 빈 값은 결제 화면 task 몫). V2 충족 · static(앱 result·match 아래 force-static·revalidate·generateStaticParams 0건). V4 래퍼 green | skip: 페이지 default export 와 비공개 시험 도움 모듈만 고침, 공용 심볼 시그니처 변경 없음. graphify MCP 차단 | 판별자: result 페이지에서 getSaleContext 결과에 globalLaunch:false 를 끼워 판매 불가를 판매로 바꿈 → TC-024 본문 "DE en 결제 불가 안내 수: expected 0 to be 1" red. Edit 로 되돌린 뒤 래퍼 tree 해시 원복·green | 테스트: sale-screens.tsx(시험 진입점 수정, 새 케이스 없음) ← V1 — 인수 TC-024·025·034·023·002 이 이 batch 로 본문 초록<br>테스트 이름: 새 이름 없음<br>케이스 판단: 판정 추출 없음, 시험 도움 모듈의 SaleContext 끼우기(vi.mock + vi.hoisted)가 R3 대로 먹음. 모킹: access-country-source 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · integration offer-area.test.ts 궁합 쪽 TC-023 본문 통과(머리 단언만 실패). 궁합 쪽 구매 버튼 단언은 인수 TC 에 없음(TC-024·025·034 는 결과 페이지만 봄). V2 충족 · static. V4 래퍼 green(match-page-week-gate 기존 테스트가 YearMatchLine 다음 형제 Paywall 을 기대해 OfferArea 를 Paywall 뒤에 둠) | skip: 페이지 default export 만 고침, 공용 심볼 변경 없음. graphify MCP 차단 | 해당 없음(마크업 배치, 결과 페이지 판별자와 같은 분기). 궁합 페이지 판별자는 따로 안 돌림 | 테스트: 없음 — 기존 match-page-week-gate.test.ts 가 배치 순서를 지킴, 인수 TC-023 이 궁합 무료 구획 동일성 확인<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · unit offer-area-pages.test.tsx(KR·null ko 결과·궁합, 스위치 켬/끔 offer_area HTML 동일 + 비어 있지 않음 + buy_button 1). V4 래퍼 green | skip: 테스트 파일만 추가, export 심볼 변경 없음. graphify MCP 차단 | 판별자: 테스트의 KR 렌더를 DE 로 바꿈(판매 불가) → 결과·궁합 두 테스트가 "구매 버튼 수: expected 0 to be 1" 로 red(2 failed, 2779 중). Edit 로 되돌린 뒤 래퍼 green | 테스트: offer-area-pages.test.tsx ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(나라 모름 null 케이스)·화면 동작 4(조건부 렌더 게이트 동일성, null 빈값과 겹침)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개(페이지 2 x 나라 2), 모두 V3 대응<br>모킹: 인수 시험 머리와 같은 환경 대체 묶음(next 모듈·lib/db·access-country-source), 상한 예외 아님: 판정 추출 불가인 페이지 렌더 통합 시험이라 인수 시험 선례를 따름<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 선행 TASK-3·7·0m 위에 잘린 브랜치(base `origin/feat/global-launch-TASK-7`)에서 쓴 계획입니다. TASK-7 의 `locale-screens.tsx`·`sale-screens.tsx` 수정이 이미 들어와 있습니다.
- TC-global-launch-010(안내 자리 가격 줄과 결제 화면 가격)·019(EU·영국 결제 화면)는 TASK-10 의 V 입니다. `checkoutScreenElement` 가 `04.price` Key 를 내는 일도 TASK-10 입니다. 이 task 는 `offer_price` 쪽만 냅니다.
- 결제 불가 안내는 구매 버튼 자리에 보이는 글(`p`)이고 screen 02·03 은 `role` 이 없습니다(ADR-0012 6절).
- 무인 경로라 사람에게 묻지 않고 판정 요약의 기본값으로 정했습니다. 미결 사안 표가 2행이라 PR 은 draft 로 보내는 것이 맞습니다.

### 오케스트레이터 기록 (2026-10-30, 검토 차단 뒤)

독립 검토가 이 task 를 막았습니다. 결과·궁합 페이지가 기존 `Paywall` 을 그대로 두고 `OfferArea` 를 스위치와 상관없이 하나 더 그려서 스위치를 끈 한국어 페이지에도 이 에픽 전에 없던 section(상품 이름 h2 와 '결제하기' 링크)이 생겼습니다. 상품 이름도 두 번 나왔습니다. 2절 「건드리면 회귀 나는 것」과 V3 의 "이 에픽 전 표시 그대로"를 어긴 것입니다. 함께 나온 확인필요 지적은 `omitPaidOffer` 가 참이어도 구매 링크가 그려지는 것이었습니다.

고친 것:

- 국내 판매(`offer.kind === "sell" && offer.channel === "domestic"`, 즉 스위치 끔·한국 접속·나라 모름 ko)에서 이 에픽 전 판매 구획을 그리는 페이지는 `OfferArea` 를 그리지 않습니다. 결과 페이지는 결제 구획(`Paywall`)이나 성별 고르기(`GenderPick`)가 그려질 때, 궁합 페이지는 `Paywall` 이 그려질 때입니다. 이때는 그 구획이 곧 이 에픽 전 안내 자리라 마크업이 base(`origin/epic/global-launch`)와 같습니다.
- 국내 판매이고 `omitPaidOffer` 가 참이면(한국어 밖 언어처럼 국내 판매를 닫은 페이지) `OfferArea` 를 그리지 않습니다. 스위치를 끈 en 페이지나 다른 언어 페이지에 이 에픽 전 없던 구매 링크가 생기던 것을 막습니다. 해외 판매(엑심베이) 갈래의 en 페이지는 `omitPaidOffer` 가 참이어도 새 결제 화면으로 파는 길이라 그대로 그립니다. TC-025·034 en 이 그 구매 버튼을 요구합니다.
- 판매 불가 갈래는 손대지 않았습니다. 판매 불가 안내는 구매 링크가 없어 `omitPaidOffer` 와 상관이 없고 TC-024 가 ko·en 모두에서 그 안내를 요구합니다.

인수 시험 계약을 확인한 방법: 대상 TC 를 정의한 파일(`offer-area.test.ts`·`start-outcome.test.ts`·`english-pages.test.ts`·`report-slot-en.test.ts`·`legal-en.test.ts`·`unconfirmed-report.test.ts`·`eximbay-settle.test.ts`·`open-report-en.test.tsx`)을 읽었습니다. 국내 갈래에서 `buy_button` 을 요구하는 것은 TC-034 의 나라 모름 ko 결과 페이지 하나뿐이었습니다. TC-025 의 ko 는 해외 판매 나라(US 등)라 엑심베이 갈래입니다. 궁합 페이지의 국내 갈래 구매 버튼을 요구하는 TC 는 없습니다.

남은 충돌: TC-034 가 렌더하는 나라 모름 ko 결과는 성별 없이 만든 남의 결과라 이 에픽 전에는 판매 구획이 아예 없었습니다(`genderPickView` 가 `none`). 이 상태에서는 TC-034 의 구매 버튼 요구와 "이 에픽 전 표시 그대로"를 함께 지킬 수 없습니다. V1 이 TC-034 통과를 요구하므로 이 상태(국내 판매인데 결제 구획도 성별 고르기도 없는 한국어 결과)에만 `OfferArea` 를 그립니다. 이때 구매 링크는 `#paywall` 이라 같은 페이지에 갈 곳이 없습니다. 한국어의 `/result/{id}/checkout` 은 올해 상세 결제 화면이라 그쪽으로 보낼 수도 없습니다. 링크 목적지는 결제 화면 task(TASK-10)나 명세 쪽 결정이 필요합니다.

시험: `offer-area-pages.test.tsx` 를 고쳤습니다. 켬·끔 비교는 안내 자리 HTML 과 결제 구획 유무를 함께 견주고 성별 있는 결과도 돌립니다. 새 describe 는 결제 구획이 그려지는 국내 판매 한국어 결과·궁합 페이지(KR·null × 스위치 켬·끔)에 `#paywall` 이 하나, `offer_area`·`buy_button` 이 0, 상품 이름 h2 가 하나라고 단언합니다. 성별 있는 결과는 시험 안 `@/lib/db` 대체가 id `gendered-` 에 성별을 넣어 만듭니다. 두 페이지를 고치기 전(HEAD)으로 잠시 되돌리자 새 describe 8건이 모두 실패했고(8 failed, 8 passed) 원복 뒤 16건이 모두 통과했습니다.

검증(이 worktree):

| 명령 | 결과 |
|---|---|
| `vitest run integration_test/acceptance/global-launch test/acceptance/global-launch -t "TC-global-launch-0(02\|03\|23\|24\|25\|34\|45\|46\|27\|29\|16\|17) "` | 16 통과, 84 건너뜀, 실패 0 |
| `vitest run --exclude '**/acceptance/**' --exclude '.worktrees/**' --exclude '**/node_modules/**'` | 251 파일 2825 통과, 실패 0 |
| `corepack pnpm typecheck` | 종료 코드 0 |
| `corepack pnpm --filter @crossfate/web lint` | 오류 0, 경고 18(고친 두 페이지의 경고는 기존 `_unusedPastItem` 뿐) |
| global-launch·open-to-unlock 인수 시험 전체를 고치기 전후로 | 둘 다 34 실패 237 통과, 실패 목록이 같음(다른 task 몫의 red) |

### 오케스트레이터 기록 (2026-10-30, 두 번째 검토 차단 뒤)

- 차단(build-engineer-01): 성별 없이 만든 남의 한국어 결과에는 결제 구획도 성별 고르기도 없다. 그런데 스위치 끔·한국 접속에서도 안내 자리(상품 이름 제목과 구매 링크)가 새로 그려졌다. 이 에픽 전에는 판매 구획이 없던 상태라 V3 「이 에픽 전 표시 그대로」를 어긴다.
- 고침: 국내 판매이고 이 에픽 전 판매 구획이 없는 결과는 스위치를 켠 나라 모름 접속(`saleContext.globalLaunch && access === "unknown"`)에만 안내 자리를 그린다. TC-034 가 구매 버튼을 요구하는 경우가 이것뿐이다. 궁합 페이지는 국내 판매면 결제 구획이 늘 있어 바꿀 것이 없다.
- 시험: `offer-area-pages.test.tsx` 의 켬·끔 대조를 V3 원문대로 한국 접속만 보게 좁혔다. 성별 없는 결과의 네 경우(KR 끔·KR 켬·나라 모름 끔은 안내 자리 0, 나라 모름 켬은 1)를 더했다. 결과 페이지 고침을 되돌리면 새 시험 3건이 실패하고 되살리면 16건이 모두 통과한다.
- 검증: 대상 인수 TC 16건 통과, `apps/web` 단위 시험 2402건 통과, typecheck 오류 0, lint 오류 0.
