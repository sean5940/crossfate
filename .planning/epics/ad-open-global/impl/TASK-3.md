<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: ad-open-global
task-id: TASK-3
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 결과·궁합·두 결제 화면이 판매 판정보다 먼저 광고 열기 갈래를 고르게 잇고 시험 진입점으로 광고 요청에서 상세 본문까지의 흐름을 닫는다

## 판정 요약

- 만드는 것: `page-state.ts` 의 스텁 두 함수(`loadMonetizationSlot`·`loadAdOpenedDetail`)를 채우고 결제 화면(`checkoutPageContent`)·결과 화면·궁합 화면이 그 갈래로 TASK-2 컴포넌트를 배치하게 잇는다. 시험 진입점 `adUnlockScreenElement` 스텁도 채운다. 영향 파일 9개(신규 4)이고 batch 5개다. 결제 모드에 쿠키가 없으면 새 코드는 저장소를 부르지 않고 `unchanged` 를 낸다.
- 지금 판정할 것:
  1. **시험 시드 결함 의심.** TC-002 (1) 의 시드(`test/acceptance/ad-open-global/support/subjects.ts:59`)는 `input: { date }` 뿐이라 성별이 없다. 성별이 없으면 `buildLuckReport` 가 null 이다(`packages/narrate/src/premium/luckReport.ts:100-101`). 그러면 luck-deep 결제 화면은 결제 모드에서도 `readLuckSubject` 가 결과 화면으로 `redirect` 해 던진다(`checkout-page.tsx:96`). 결과 화면은 `sellable` 이 거짓이라 안내 카드도 광고 카드도 두지 않는다. 시험의 「결제 모드 대조」 렌더가 던지므로 구현으로는 이 TC 를 green 으로 만들 수 없다. 결제 모드 동작은 바꾸면 안 된다. 진입점이 스텁이라 실행으로는 확인하지 못했고 코드 근거만 있다. QA 가 시드에 성별을 넣는 시험 수정이 필요하다(TASK-4 선례). batch 5 에서 실제 실패 단언을 보고 가른다.
  2. **광고 모드 화면 문구 두 줄을 뺀다(UX 명세와 다름).** TC-002 가 광고 모드 본문에 가격 꼴과 결제 낱말 0 을 요구한다. (a) 결과 화면 `NextActions` 궁합 안내 줄의 가격 조각이다(ko `…궁합 풀이 1,000원` `i18n/ko/ui.json:145` 와 en `…₩1,000`). (b) match-deep 「받는 것」 마지막 줄이다(ko `한 사람만 결제하면 같은 링크로 둘 다 볼 수 있음` `packages/narrate/src/locales/ko/products.json:13` 이고 en 도 같은 자리). UX-01 3절 「상품 이름·소개는 지금 상품 문장 그대로」 와 UX-01 empty 「결과 화면 다른 구획의 내용은 광고 모드가 아닐 때와 같다」 에 어긋난다. (b)는 광고로는 브라우저마다 따로 열려서 문장이 사실도 아니다.
  3. **광고 갈래 적용 범위를 ADR 2.2 보다 좁힌다.** ADR 은 확정 구매만 뺀다. 이 계획은 구매 흔적이 있는 대상(결제 확인 전·무료 기간 기록 `legacyBodyOpen`)과 성별 없는 결과(`sellable` 거짓)와 ko·en 밖 언어에는 광고 갈래를 적용하지 않는다. 결제 확인 전 사람의 안내(`ReportArea` unconfirmed)를 카드가 가리지 않게 하려는 것이다. 성별 없는 결과에서 카드→결제 화면→결과 화면으로 되돌아오는 고리(`result/[id]/page.tsx:235-237` 주석과 같은 문제)도 막는다. 광고 API 가 ko·en 밖 언어를 400 으로 거절하는 것과도 맞춘다.
  4. **`AdOpenedDetail` 제목.** TASK-2 A9 가 넘긴 문제다. `view.title` 은 상품 이름(`products(locale)[product].name`)으로 정한다(UX-02 opened 「상품 이름(h1)」). `OpenedReport` 가 같은 글을 `h2` 로 한 번 더 그리는 중복은 컴포넌트를 고쳐야 없어지며 이 task 는 고치지 않는다. S5 화면 확인 항목으로 남긴다.
  5. **`AdUnlockScreenInput.driver` 는 받기만 하고 쓰지 않는다.** 서버 렌더 HTML 에는 드라이버가 닿지 않는다. 인수 시험은 어디서도 이 칸을 넘기지 않는다(패널 시험은 패널에 직접 넘긴다).
- 남은 위험: 비인수 시험이 결제·결과·궁합 페이지를 렌더하다 새 `headers()` 읽기 때문에 깨질 수 있다(batch 3~5 끝에서 전체 단위 시험으로 가린다). `verify_gate_mapping.py` 는 V 줄 꼴(`V1 [integration]:`) 때문에 `skipped` 일 수 있어 손으로 대조한다(TASK-2 가 같은 일을 겪었다). 기간 상품(올해·이번 주·그룹) 안내의 가격은 광고 모드에서도 남는다(ADR 범위 밖). 운영 CSP 와 GPT 이름은 TASK-0a (나)·TASK-2 와 같이 코드 밖 확인이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-002 (1) 시드에 성별이 없어 결제 모드 대조 렌더가 던짐 | QA(시험 수정 task) | `test/acceptance/ad-open-global/support/subjects.ts` 의 `seedSubject` 가 `gender` 를 넣게 고친다. 안 고치면 V2 의 TC-002 칸은 미충족으로 남는다 |
| 광고 모드에서 궁합 안내 줄 가격 조각과 match-deep 「받는 것」 마지막 줄을 뺌 | 승인자(UX 명세 소유) | 승인한다. 승인하지 않으면 TC-002 의 가격·결제 낱말 0 단언을 같이 고친다 |
| `AdOpenedDetail` 의 `h1`·`h2` 같은 글 중복 | 승인자 | S5 화면 확인에서 보고 TASK-2 컴포넌트를 고치는 후속을 정한다(이 task 는 그대로 둠) |

## 1. 가정·전제

- A1 컨테이너: 새 라우트·모달·바텀시트를 만들지 않는다. 01 은 결과·궁합 화면의 유료 안내 자리(`paid_slot`·`LockedMatchBody` 의 `paidSlot`) 안 요소이고 02 는 지금 결제 화면 주소가 여는 본문이다. 모달과 바텀시트는 광고 사업자 전체 화면이 이미 위에 뜨므로 확인 창을 한 번 더 두지 않는다는 UXDR-0030 결정과 맞지 않아 뺀다. 새 주소를 만들지 않는다는 ADR 2.2 도 같은 방향이다. 근거는 TASK-2 A1 과 같다. 시안 헤더(X 닫기)는 근거로 쓰지 않았다.
- A2 결제 화면 갈래의 자리: 두 결제 라우트가 아니라 `checkoutPageContent` 머리에 둔다. 후보는 이 함수와 두 라우트였다. 두 라우트는 모두 이 함수를 부른다. 시험 진입점(`epic-20261104/checkout.ts`·인수 지원 `guide-entry.ts`)도 라우트를 거치지 않고 이 함수를 직접 부른다. 라우트에 두면 진입점이 갈래를 지나지 못한다. 라우트의 기간 상품 갈래(`?product=year-deep|week-deep`)는 이 함수를 부르지 않으므로 그대로다. 그래서 두 라우트 파일은 고치지 않는다. 입력 `CheckoutPageInput` 도 바꾸지 않는다.
- A3 `loadMonetizationSlot` 읽기 순서. 결제 모드·쿠키 없음에서 새 저장소 호출 0 이 핵심이다.
  1. 쿠키 머리는 `deps.cookieHeader !== undefined` 이면 그 값(null 포함)이고 아니면 `readRequestCookieHeader()` 다.
  2. 토큰은 `readAdUnlockToken(쿠키 머리)` 이고 설정은 `deps.config ?? getMonetizationConfig()` 다.
  3. 설정이 pay 이고 토큰이 null 이면 곧바로 `unchanged` 를 낸다(구매·열기 저장소를 부르지 않는다).
  4. 구매는 `(deps.purchases ?? getPurchaseStore()).findBySubject(product, subjectId)` 로 읽는다. `hasSettledPurchase` 이면 `unchanged` 를 낸다.
  5. 토큰이 있을 때만 `(deps.store ?? getAdUnlockStore()).findActiveUnlock(토큰, product, subjectId, (deps.clock ?? systemClock).now())` 를 읽는다. 이 읽기만 try/catch 로 감싼다. throw 이면 `console.error` 한 줄을 남기고 기록 없음으로 본다. 구매 읽기는 감싸지 않는다(기존 페이지도 같은 저장소를 읽다 던진다).
  6. 끝으로 `resolveMonetizationSlot({ config, purchase, unlock, now })` 를 부른다.
- A4 `loadAdOpenedDetail(product, subjectId, locale, expiresAt)`: `loadReportSections(product, subjectId, locale)` 와 match-deep 일 때의 `loadMatchPaidItems(subjectId, locale)` 를 `Promise.all` 로 읽는다. luck-deep 은 `paidItems: null` 이며 `loadMatchPaidItems` 를 부르지 않는다. `title` 은 판정 4 다. 본문이 응답에 드는 길은 이 함수와 확정 구매 둘뿐이다(ADR 2.2).
- A5 결제 화면 순서: `loadSubject`(404와 성별 없음 redirect 는 그대로) → `getReportView` → `findUnlockedPurchase`(기존엔 `checkoutRoute` 인자 안이었다. 앞으로 옮기기만 하고 값은 같다) → 구매 흔적이 없을 때(`reportView.kind === "unchanged" && !legacyBodyOpen(reportView, purchase)`)만 `loadMonetizationSlot` → `unchanged` 가 아니면 `adCheckoutContent` 를 내고 판매 판정(`getSaleContext`·`resolveSaleOffer`)을 부르지 않는다 → 아니면 기존 `checkoutRoute` 이하 그대로다. 그래서 en 해외 접속과 `GLOBAL_SALES` 꺼짐에서도 `CheckoutUnavailable` 이나 404 가 광고 갈래보다 앞서지 않는다(REQ-004). 광고 갈래는 `checkout_view`(`CheckoutScreen` 안)와 결제 폼과 가격 컴포넌트를 렌더 트리에 두지 않는다.
- A6 결과 화면: `reportView`·`purchase`·`sellable` 이 정해진 뒤(`page.tsx:237` 아래 `assembleResultBody` 앞)에 `noPurchaseTrace && locale === reportLocale && sellable` 일 때만 `loadMonetizationSlot("luck-deep", id)` 를 부른다. 그 슬롯을 `assembleResultBody({ monetization })` 에 넘긴다. 조립은 TASK-2 가 이미 광고 갈래에서 `paidSlotContent: "reward_card"` 와 고정 구매 막대 끔과 시기 항목 진입 끔과 영어 판매 닫힘 `omit` 무시를 처리한다(`server/result-view/assemble.ts:124-143`). 페이지는 `model.paidSlotContent === "reward_card"` 일 때 `ResultBody` 의 `rewardCard` 칸에 `RewardCard` 를 넘긴다. 판매 판정 호출(`getSaleContext`·`resolveSaleOffer`)은 지우지 않는다. 조립이 순서를 지켜 주므로 화면은 같다.
- A7 궁합 화면: `mode === "locked"` 이고 `locale === reportLocale` 일 때만 `loadMonetizationSlot("match-deep", id)` 를 부른다. 슬롯이 `unchanged` 가 아니면 `paidSlot` 에 `<div className="mt-8"><RewardCard/></div>` 를 둔다(안내 카드 래퍼와 같은 간격). 이때 `guideCardShown` 과 `salesOffShown` 은 거짓이 된다. 고정 구매 막대와 `pb-24` 도 없다. 잠기지 않은 두 갈래(`legacy`·`open_step`)는 그대로다.
- A8 광고 카드 문구 거르기(판정 2): 새 순수 함수 `adOfferIncludes`(match-deep 만 마지막 줄을 뺀다)와 `withoutPriceSegments`(` · ` 로 나눈 조각 가운데 가격 꼴이 든 조각을 뺀다. 전부 가격이면 빈 문자열)를 `apps/web/server/ad-unlock/offer-copy.ts` 에 둔다. 결과 화면은 광고 갈래(`ad_offer`·`ad_unlocked` 둘 다)일 때 궁합 안내 줄에 `withoutPriceSegments` 를 건다. 결제 모드와 갈래 `unchanged` 는 문자열을 건드리지 않는다.
- A9 시험 진입점 `adUnlockScreenElement`: 결과·궁합 페이지는 기본 내보내기라 `deps` 를 받지 않는다. 그래서 `loadMonetizationSlot` 하나를 `vi.spyOn(pageState, ...)` 로 감싸 시험 입력을 `deps` 로 끼운다. 값은 `{ store: stores.adUnlock ?? createMemoryAdUnlockStore(), purchases: stores.purchases, clock: { now: () => now }, config: monetizationConfig(adModeEnv(mode)), cookieHeader: adUnlockToken ? "ad_unlock_token=" + adUnlockToken : null }` 이다. `process.env` 는 바꾸지 않는다(ADR 7절). 원본 함수는 spy 를 걸기 전에 변수에 잡고 spy 안에서 부른다. `stores.purchases` 가 있으면 `getPurchaseStore` 도 같은 저장소로 대신한다(`getReportView`·`findUnlockedPurchase` 가 같은 구매를 보게 한다). 갈래별로 다음과 같다.
  - `result`·`match`: 앞 에픽 진입점 `resultPageElement`·`matchPageElement`(`components/global-launch/__tests__/sale-screens.tsx:93,99`)에 `{ locale, country: country ?? null, salesOpen, id: subjectId }` 를 넘긴다(루트 레이아웃 포함).
  - `detail`: `integration_test/.../guide-entry.ts` 의 `checkoutPageElement` 와 같은 꼴이다. `ENABLED_LOCALES=ko,en` 과 (`salesOpen !== false` 이면) `GLOBAL_LAUNCH=on` 을 `vi.stubEnv` 로 켠다. `saleContextOfInput` 으로 만든 문맥을 `getSaleContext` spy 로 끼운 채 `checkoutPageContent({ product, id: subjectId, locale, now })` 를 부른다. 결과는 `withI18nProvider(locale, <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">…</main>)` 로 감싼다(라우트와 같은 틀). `integration_test` 아래 파일은 `apps/web` 이 import 하지 않는다.
  - 페이지·`sale-screens`·`checkout-page`·`page-state` 는 함수 안에서 `await import` 한다. 이 파일은 지금 `rewarded-ad`·`mode`·`store`·`token` 만 정적으로 import 하며 비인수 시험이 이미 쓴다. 정적으로 끌면 `server-only` 대체가 없는 시험이 깨진다.
  - import 순서: `sale-screens` 를 가장 먼저 부른다. 이 파일의 `vi.mock("@/server/global-launch/access-country-source")` 는 파일이 평가될 때 등록된다. 그 모듈을 먼저 평가한 import 가 있으면 대체가 걸리지 않는다(`guide-entry.ts` 도 같은 순서를 지킨다).
  - spy 는 `finally` 에서 걷는다. `loadMonetizationSlot` 과 `loadAdOpenedDetail` 은 페이지 본문 안에서 불리므로 페이지 함수의 `await` 가 끝난 뒤면 안전하다.
- A10 시험 대조: 입력 꼴은 시그니처와 어긋나는 곳이 없다. 세 시험이 넘기는 칸은 `screen`·`product`·`subjectId`·`locale`·`country`·`salesOpen`·`mode`·`adUnlockToken`·`now`·`stores` 이고 모두 `AdUnlockScreenInput` 에 있다. 계획 원문과 다르게 쓰인 곳은 셋이다. TC-006 (1) 의 결제 모드 대조는 `salesOpen: false` 대신 `overseasSales: false` 다(en `salesOpen` 을 끄면 결제 화면이 404 라 판매 불가 안내를 볼 수 없다. 시험 머리 주석에 있다). TC-006 (2') 는 계획에 없는 DE 입력 모드 대조를 더했다. TC-008 (2) 는 산 결과의 결제 화면 주소가 결과 화면으로 `redirect` 하므로 계획의 「두 화면 모두 리포트 자리 1개」 를 「pay 단계와 같다」 로 느슨하게 단언한다. 이 셋은 구현 결정에 영향이 없다.
- A11 현재 red: `gate_verify.sh --base origin/epic/ad-open-global --only` 로 세 파일을 돌렸다(`GATE_PARTIAL_RESULT=red files=3` 이고 12건 중 9 failed 3 passed. 래퍼 출력은 실패 끝 3건만 보인다). 실패 9건은 TC-002 (1)과 TC-003·005·006·008 의 d1·file 이다. 모두 `adUnlockScreenElement` 가 빈 `<div />` 를 내서 ad 화면 단언이 서지 않는다(TC-002 (1) 은 결제 모드 대조의 가격 꼴 수 0 에서 먼저 선다). `loadMonetizationSlot` 스텁이 늘 `unchanged` 인 것도 같은 원인이다. 통과 3건은 TC-001(처음부터 green)과 TC-002 (2)·(3)(TASK-2 가 채운 패널·스크린을 직접 렌더한다)이다.
- A12 모든 batch 에서 TC-001 이 green 이어야 한다(`task3-pay-mode.test.ts`). 결제 모드와 쿠키 없음에서 새 코드가 하는 일은 `readRequestCookieHeader()` 한 번과 `unchanged` 반환뿐이다. 그 밖의 렌더 입력과 호출은 그대로다. 결제 화면의 `findUnlockedPurchase` 위치 이동은 값을 바꾸지 않는다.

## 2. 영향 파일

신규 4개는 이 task 가 만든다. 실재를 확인한 경로(`read`)와 qmd 로 찾은 경로만 적었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/ad-unlock/page-state.ts` | 수정 | 스텁 `loadMonetizationSlot`·`loadAdOpenedDetail` 를 A3·A4 로 채운다 | read, qmd |
| `apps/web/server/ad-unlock/__tests__/page-state.test.ts` | 신규 | 갈래 읽기의 판정 순서·쿠키 없음 저장소 호출 0·읽기 throw·null 빈값과 상세 본문 읽기의 상품 분기 | read |
| `apps/web/components/checkout/checkout-page.tsx` | 수정 | `checkoutPageContent` 머리에 갈래 판정(A5). 입력 타입과 결제 갈래는 그대로다 | read, qmd |
| `apps/web/components/checkout/ad-checkout.tsx` | 신규 | 광고 갈래의 결제 화면 본문(`RewardUnlockScreen`·`AdOpenedDetail` 배치). 새 JSX 를 `checkout-page.tsx` 밖에 둔다 | read |
| `apps/web/test-support/ad-unlock.ts` | 수정 | `adUnlockScreenElement` 스텁을 A9 로 채운다 | read |
| `apps/web/server/ad-unlock/offer-copy.ts` | 신규 | 순수 `adOfferIncludes`·`withoutPriceSegments`(A8) | read |
| `apps/web/server/ad-unlock/__tests__/offer-copy.test.ts` | 신규 | 두 함수의 경계(마지막 줄·가격 조각·가격만 있는 글·구분자 없음)와 실제 상품 문구에 결제 낱말이 남지 않는 점검 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | A6. 갈래 읽기와 `monetization` 넘기기와 `RewardCard` 와 궁합 안내 줄 거르기 | read, qmd |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | A7. 잠긴 궁합의 `paidSlot` 에 `RewardCard` 를 두고 안내 카드와 고정 막대를 끈다 | read, qmd |

**손대지 말 것**: 라우트 `apps/web/app/[locale]/result/[id]/checkout/page.tsx`·`apps/web/app/[locale]/match/[id]/checkout/page.tsx`(A2. 기간 상품 갈래 포함). `apps/web/server/result-view/assemble.ts`·`apps/web/components/result-layout/ResultBody.tsx`(TASK-2 가 광고 갈래를 이미 처리). `apps/web/components/match/LockedMatchBody.tsx`(`paidSlot` 은 요소를 받기만 한다). `apps/web/components/ad-unlock/` 의 컴포넌트 다섯과 `messages.ts`(결함을 찾으면 고치되 PR 본문에 적는다). `apps/web/components/global-launch/__tests__/sale-screens.tsx`·`apps/web/test-support/epic-20261104/checkout.ts`(앞 에픽 진입점. 결제 모드 기준). 인수 시험 경로 `test/acceptance`·`integration_test/acceptance`와 `ultra.config.json`. 결과·궁합 opengraph 이미지(쿠키 문맥이 없다). 결제 시작·결제 진입 판정·구매 표·포트원 코드. `getReportView`·`findUnlockedPurchase`·`checkoutRoute` 의 판정(호출 위치만 옮긴다).

## 3. Commit 로드맵

batch 가 끝날 때마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global --only <대상 시험>` 으로 대상 시험과 TC-001 을 돌린다. batch 3~5 는 전체 단위 시험(CIC-0001 의 test)도 돌려 앞 에픽 시험이 깨지지 않는지 본다. 깨진 시험은 결제 모드 기대값을 그대로 두고 원인(대개 `headers()` 대체 누락)을 고친다. 커밋 전 마지막 한 번은 `--only` 없이 전체 게이트다. 착수 전에 이 worktree(base 와 같다)에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 한 번 돌려 실패 수와 실패 시험 이름을 적어 둔다(V3 의 앞 수치다. base 부터 red 인 open-to-unlock brief 대조 시험 2건이 섞여 있다).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 화면 갈래 읽기 `loadMonetizationSlot`(쿠키 없으면 저장소 호출 0. 열기 읽기 throw 는 기록 없음) | `apps/web/server/ad-unlock/page-state.ts` `apps/web/server/ad-unlock/__tests__/page-state.test.ts` | 새 단위 시험이다. 화면에 안 보이는 읽기 계층이라 이 batch 는 TC 를 green 으로 만들지 않고 TC-001 이 green 인 채인지만 본다 |
| 2 | 상세 본문 읽기 `loadAdOpenedDetail`(luck-deep 은 유료 항목 null) | `apps/web/server/ad-unlock/page-state.ts` `apps/web/server/ad-unlock/__tests__/page-state.test.ts` | batch 1 의 시험 파일에 `describe` 를 더한다. 본문 읽기는 이 함수 한 곳뿐이다(광고 열기 API 응답에는 본문이 없다) |
| 3 | 결제 화면 주소가 광고 갈래를 판매 판정보다 먼저 본다 + 시험 진입점 | `apps/web/components/checkout/checkout-page.tsx` `apps/web/components/checkout/ad-checkout.tsx` `apps/web/test-support/ad-unlock.ts` | `task3-screens.test.ts` 의 TC-003(d1·file)과 TC-006(d1·file)이 green 이고 TC-001 이 green 이다. 진입점은 `result`·`match` 도 채우지만 두 페이지는 아직 안 이었으니 TC-005·008 은 red 다 |
| 4 | 결과 화면 유료 안내 자리에 광고 열기 카드(궁합 안내 줄 가격 조각과 궁합 「받는 것」 줄 거르기 포함) | `apps/web/app/[locale]/result/[id]/page.tsx` `apps/web/server/ad-unlock/offer-copy.ts` `apps/web/server/ad-unlock/__tests__/offer-copy.test.ts` | TC-005(d1·file)와 TC-008(d1·file)이 green 이고 새 단위 시험이 통과하며 TC-001 이 green 이다 |
| 5 | 궁합 화면 유료 안내 자리에 광고 열기 카드 | `apps/web/app/[locale]/match/[id]/page.tsx` | TC-002 (1) green(판정 1 이 풀린 시드일 때)과 이 에픽 시험 전부(V3) |

batch 상세:

- batch 1 `loadMonetizationSlot`: A3 순서대로 쓴다. 시험 케이스는 8개 이내이고 대체하는 협력자는 메모리 저장소 둘과 `request-cookie` 모듈과 `console.error` spy 로 셋 미만이다. (1) pay·쿠키 없음이면 `unchanged` 이고 열기 저장소와 구매 저장소 메서드 호출이 0 이다(메모리 저장소 메서드를 spy 로 센다). (2) 쿠키 값이 32자 소문자 hex 가 아니면 쿠키 없음과 같다. (3) ad·기록 없음이면 `ad_offer` 가 단위 경로를 싣는다. (4) pay 로 되돌린 뒤에도 기록이 유효하면 `ad_unlocked` 다(REQ-006). (5) 확정 구매가 있으면 기록이 있어도 `unchanged` 이고 열기 저장소는 부르지 않는다. (6) `failNext("findActiveUnlock")` 이면 `console.error` 가 정확히 1회이고 ad 는 `ad_offer` pay 는 `unchanged` 다. (7) `deps.cookieHeader` 를 안 주면 `readRequestCookieHeader` 가 낸 값을 쓴다. 파일 머리에 `vi.mock("server-only", () => ({}))` 와 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 를 둔다.
- batch 2 `loadAdOpenedDetail`: 시험은 `@/server/open-step/report-content` 의 `loadReportSections`·`loadMatchPaidItems` 를 대체한다. 케이스는 다음과 같다. luck-deep 은 `paidItems` 가 null 이고 `loadMatchPaidItems` 호출이 0 이다. match-deep 은 항목이 실린다. `expiresAt` 을 그대로 돌려준다. 반환 객체의 키가 `product`·`title`·`expiresAt`·`sections`·`paidItems` 뿐이다(결과 ID·토큰 칸 없음. ADR 6절).
- batch 3: `adCheckoutContent({ slot, product, id, locale, loadSubject })`. `ad_unlocked` 는 `loadAdOpenedDetail` 뒤 `<AdOpenedDetail view subjectId={id} locale messages paidItemsLabels={match-deep 이면 getMatchPaidItemsLabels(locale)} />` 를 낸다(`subjectId` 는 TASK-2 가 넘긴 숙제다). `ad_offer` 는 `loadSubject()` 로 미리보기를 받아 `<RewardUnlockScreen product subjectId={id} locale unitPath={slot.unitPath} productName={productInfo.name} intro={productInfo.tagline} preview={{ title: previewTitle, desc: previewDesc, excerpt }} messages={getAdUnlockMessages(locale)} />` 를 낸다. 상품 문장과 미리보기 출처는 `CheckoutScreen` 경로와 같다(`products(locale)`·`getCheckoutScreenMessages`). `loadSubject` 는 `() => Promise<{ excerpt: JSX.Element }>` 구조 타입으로 받아 기존 비공개 타입을 export 하지 않는다. 진입점은 A9 다. 시험 진입점 때문에 이 batch 가 가장 크다. 200줄을 넘으면 진입점의 `detail` 갈래와 `result`·`match` 갈래를 나누되 둘 다 이 batch 안에서 끝낸다.
- batch 4: `adOfferIncludes(product, includes)` 는 luck-deep 이면 그대로 돌려주고 match-deep 이면 마지막 줄을 뺀 사본을 돌려준다(원본 불변). 결과 화면은 A6 코드다. `RewardCard` 에는 `slot`(`unchanged` 가 아닌 것만 좁혀 넘긴다)과 `product="luck-deep"` 과 `subjectId={id}` 와 `locale={reportLocale}` 과 `productName={luckDeepProduct.name}` 과 `intro={luckDeepProduct.tagline}` 과 `includes={adOfferIncludes("luck-deep", luckDeepProduct.includes)}` 와 `messages={getAdUnlockMessages(reportLocale)}` 와 `detailHref={checkoutHref}` 를 준다. 시험 케이스는 마지막 줄 경계(1줄짜리·빈 배열)와 실제 `products("ko"|"en")` 두 상품의 「받는 것」 어디에도 `결제`·`pay`·`purchase` 가 없다는 점검과 ` · ` 가 없는 글·가격만 있는 글·가격이 가운데 낀 글이다. ko `1,000원` 과 en `₩1,000` 을 둘 다 가격 꼴로 본다.
- batch 5: A7 코드다. `RewardCard` 인자는 batch 4 와 같고 상품만 match-deep 이다.

## 4. 검증 매핑

task 의 V 문구는 사용자 의도 그대로 옮겼다. `verify_gate_mapping.py` 가 `skipped` 로 끝나면(V 줄 꼴) 이 표와 task V1~V4 의 대조를 손으로 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 2 | unit | `server/ad-unlock/__tests__/page-state.test.ts`: 판정 순서(확정 구매 > 열기 기록 > 광고 모드 > 그대로)·쿠키 없음 저장소 호출 0·읽기 throw·luck-deep 유료 항목 null | `corepack pnpm test integration_test/acceptance/ad-open-global/task3-screens.test.ts` 에서 TC-ad-open-global-003·005·006·008 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다. |
| V1 | 3 | integration | `task3-screens.test.ts`: TC-003(위조·재전송·같은 거래·늦은 콜백 뒤에만 본문)과 TC-006(en 해외 판매 닫힘에서 판매 불가 대신 영어 제안과 콜백 뒤 영어 본문). 각 d1·file | `corepack pnpm test integration_test/acceptance/ad-open-global/task3-screens.test.ts` 에서 TC-ad-open-global-003·005·006·008 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다. |
| V1 | 4 | integration | `task3-screens.test.ts`: TC-005(29일 뒤 재열람·31일 뒤와 다른 브라우저는 제안·쿠키에 개인정보 없음)와 TC-008(구매 결과는 광고 모드에서도 제안 없음·결제 모드로 돌려도 결제 버튼 없이 상세). 각 d1·file | `corepack pnpm test integration_test/acceptance/ad-open-global/task3-screens.test.ts` 에서 TC-ad-open-global-003·005·006·008 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다. |
| V1 | 4 | unit | `server/ad-unlock/__tests__/offer-copy.test.ts`: 받는 것 마지막 줄과 가격 조각 거르기의 경계 | `corepack pnpm test integration_test/acceptance/ad-open-global/task3-screens.test.ts` 에서 TC-ad-open-global-003·005·006·008 이 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다. |
| V2 | 5 | widget | `test/acceptance/ad-open-global/task3-offer.test.tsx`: TC-002 (1) 광고 모드 결과·궁합·두 결제 화면 주소에 제안과 보상 고지만 있고 결제 요소 0. (2) 누르기 전 GPT script·요청 0 누른 뒤 1. (3) 드라이버 호출 0 에서 1. 판정 1 의 시드 수정이 있어야 (1) 이 선다 | `corepack pnpm test test/acceptance/ad-open-global/task3-offer.test.tsx integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts` 에서 TC-ad-open-global-002 와 TC-ad-open-global-001 이 통과하고 건너뜀이 0 이다(TC-001 은 처음부터 green 이고 이 task 뒤에도 green 이다). |
| V2 | 1~5 | integration | `integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts`: TC-001 세 문맥(환경값 없음·pay·단위 경로 없는 ad)의 HTML 이 글자 하나까지 같고 이 에픽 Key 와 GPT 주소가 0. 모든 batch 끝에서 다시 돌린다 | `corepack pnpm test test/acceptance/ad-open-global/task3-offer.test.tsx integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts` 에서 TC-ad-open-global-002 와 TC-ad-open-global-001 이 통과하고 건너뜀이 0 이다(TC-001 은 처음부터 green 이고 이 task 뒤에도 green 이다). |
| V3 | 5 | integration | `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 전부 통과. 이어 `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패 수를 착수 전 수치와 견주고 새로 실패한 시험이 0 임을 PR 본문에 적는다 | `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 에서 이 에픽 TC 열과 env 시험이 모두 통과한다(통합 흐름). `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 실패 수가 epic root 보다 늘지 않는다(PR 본문에 앞뒤 실패 수와 새로 실패한 시험이 0 임을 적는다). |
| V4 | 1~5 | static | batch 마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global`(CIC-0001 다섯 명령). 착수 전과 후의 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력을 견줘 `components/ad-unlock/`·`components/checkout/checkout-page.tsx`·`app/[locale]/result/`·`app/[locale]/match/` 아래 새 줄 0 을 본다(새 파일 `components/checkout/ad-checkout.tsx` 에 줄이 나오면 같은 기준으로 고친다) | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/ad-unlock/`·`components/checkout/checkout-page.tsx`·`app/[locale]/result/`·`app/[locale]/match/` 아래 새 줄이 0개다(epic root 출력과 견준다). |

## 5. 리스크·트레이드오프

- 리스크 1 결제 모드 회귀(TC-001과 앞 에픽 시험). 대응: A3 3단계로 pay·쿠키 없음은 저장소를 부르지 않는다. 결제 화면의 순서 이동은 값만 같게 하고(A5) 결과·궁합의 새 읽기는 광고 갈래 조건이 선 뒤에만 한다. 모든 batch 끝에서 TC-001 과 전체 단위 시험을 돌린다.
- 리스크 2 `checkoutPageContent` 호출자가 6곳이다(두 라우트·`test-support/paid-entry-flow.ts`·`test-support/luck-deep-entry-flow.ts`·`test-support/epic-20261104/checkout.ts`·비인수 시험 `components/global-launch/__tests__/en-paywall-buyer-fields.test.tsx`·인수 지원 `guide-entry.ts`). graphify skip 사유는 `.planning/graphify-out/graph.json` 이 이 worktree 에 없다는 점이다. 호출자는 qmd 로 찾고 파일마다 확인했다. 호환 전략: 입력과 반환 타입을 바꾸지 않으며 `unchanged` 이면 기존 경로가 그대로 나온다. 새 의존은 `readRequestCookieHeader`(결과 페이지가 이미 쓰는 `headers()`)뿐이라 이 함수를 렌더하는 시험은 이미 `next/headers` 와 `server-only` 를 대체한다. 깨지면 그 시험의 대체에 `headers` 를 더한다(결제 모드 기대값은 그대로 둔다).
- 리스크 3 TC-002 (1) 의 시드(판정 1). 대응: 구현으로 우회하지 않는다. batch 5 에서 TC-002 를 돌려 실패 단언이 「결제 모드 대조 렌더가 던졌다」 이면 멈추고 PR 본문에 적는다. 이때 V2 의 TC-002 칸과 V3 의 TC-002 는 미충족이고 이 에픽의 나머지 시험은 통과해야 한다. 단언이 다른 곳이면 구현 결함이니 고친다.
- 리스크 4 모듈 대체 순서(A9). `sale-screens` 보다 먼저 `access-country-source` 를 평가하는 import 가 진입점 안이나 새 정적 import 에 있으면 결과·궁합 갈래의 판매 문맥 대체가 걸리지 않아 「시험 진입점을 거치지 않고 `getSaleContext` 를 불렀다」 로 던진다. 대응: 진입점 첫 줄에서 `sale-screens` 를 동적 import 하고 정적 import 에 페이지 모듈을 더하지 않는다.
- 리스크 5 광고 갈래가 판매 판정보다 먼저인지(REQ-004·ADR 2.7). 결제 화면은 갈래 뒤에 `getSaleContext` 를 부르지 않는다. 결과·궁합 페이지는 판매 판정 호출을 남기지만 조립의 `reward_card` 가 `omit` 을 이긴다. 결제 화면 쪽은 TC-006 이 본다. 결과 쪽은 TASK-2 의 조립 시험이 본다.
- 리스크 6 구매 흔적 조건(판정 3)의 대가. 결제 확인 전이거나 무료 기간 기록이 있는 대상은 광고 모드에서도 광고로 열 길이 없다. 그런 대상은 이미 열렸거나 열리는 중이라 허용한다.
- 리스크 7 광고 모드에서도 기간 상품(올해·이번 주·그룹) 안내와 가격은 남는다. ADR 범위 밖이고 task 도 기간 상품 결제 화면을 건드리지 않는다고 못 박았다.
- 리스크 8 본문 유출 경로. 본문은 이 페이지 서버 렌더(`loadAdOpenedDetail`)에서만 읽힌다. 광고 열기 API 응답과 opengraph 이미지(쿠키 문맥이 없다)에는 본문이 없다.
- 리스크 9 읽기 실패 정책. 열기 기록 읽기가 던지면 광고 모드에서 `ad_offer` 가 나온다(ADR 2.1 의 「기록이 없는 것」 그대로). D1 장애 중에 이미 연 사람이 광고를 다시 보게 되는 대가를 받아들인다. 구매 저장소 읽기 실패는 기존 페이지처럼 페이지가 던진다.
- 리스크 10 `driver` 입력은 무시된다(판정 5). 이 칸을 쓰는 시험이 생기면 진입점이 아니라 패널에 직접 넘긴다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(읽기 계층 몫) · unit apps/web/server/ad-unlock/__tests__/page-state.test.ts. V2 TC-001 충족 · integration integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts green. V4 충족 · gate_verify.sh 전체 green(batch 1·2 끝 한 번). TC-003·005·006·008 은 화면 batch(3·4) 몫이라 이 batch 에서 green 으로 만들지 않았다 | skip: 공개 시그니처(`loadMonetizationSlot`·`MonetizationPageDeps`)를 바꾸지 않았고 graphify MCP 가 worktree 에서 막혀 있다. 호출부는 아직 없다(스텁이라 페이지가 안 부른다) | 판정 순서 중 「결제 모드·쿠키 없음이면 저장소를 안 읽는다」 조기 반환 한 줄을 지우고 돌리니 케이스 (1)·(2) 두 건이 `findBySubject` 호출 1회로 red, 되돌리니 green. 스텁 상태에서도 케이스 (3)(4)(6)(7)과 batch 2 네 건이 red(8건 실패)였다 | 테스트: apps/web/server/ad-unlock/__tests__/page-state.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 4·화면 동작 0 (batch 2 케이스 4개는 batch 2 행)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>모킹: 요청 쿠키 읽기 모듈 ← V1(쿠키 머리를 안 넘길 때 그 값을 쓴다), console.error spy ← V1(읽기 throw 때 로그 한 줄). 메모리 저장소 둘은 실제 구현이다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(읽기 계층 몫) · unit apps/web/server/ad-unlock/__tests__/page-state.test.ts(`loadAdOpenedDetail` describe). V2 TC-001 충족 · integration task3-pay-mode.test.ts green. V4 충족 · gate_verify.sh 전체 green | skip: 공개 시그니처 변경 없음, graphify MCP 가 worktree 에서 막혀 있다 | `luck-deep` 이면 궁합 유료 항목을 안 읽는 분기와 제목·키 구성은 스텁(빈 제목·빈 구획·null)이 낸 값과 달라 스텁 상태에서 네 건 모두 red 였다. 분기 변이(luck-deep 에서도 궁합 읽기)는 따로 돌리지 않았다 | 테스트: apps/web/server/ad-unlock/__tests__/page-state.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응(상품 분기 2·제목과 만료 시각 1·반환 칸 한정 1은 본문 유출 방지 계약 확인)<br>모킹: 본문 읽기 모듈 두 함수(`loadReportSections`·`loadMatchPaidItems`)가 한 모듈이라 협력자 1개 ← V1<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(결제 화면 몫) · integration integration_test/acceptance/ad-open-global/task3-screens.test.ts 의 TC-003·TC-006 이 (d1)·(file) 모두 green. TC-005·TC-008 은 (d1)·(file) 모두 red 이고 결과 화면을 잇는 batch 4 몫이다. TC-008 은 결과 화면 단언(609줄)에서 멈췄고 그 앞 결제 화면 단언(604~607줄)은 통과했다. TC-005 는 래퍼 출력이 실패 끝 두 건(TC-008)만 보여 실패 줄을 직접 보지 못했다. 같은 상세 갈래를 쓰는 TC-003 (4)·TC-008 (3) 이 통과하므로 결과 화면 단언에서 멈춘 것으로 추정한다. V2 TC-001 충족 · integration task3-pay-mode.test.ts green. V4 충족 · gate_verify.sh 전체 green(CIC-0001 다섯 명령). ui_lint 는 돌리지 않았다. 새 파일 ad-checkout.tsx 에 클래스·마크업이 없고 checkout-page.tsx 의 바뀐 줄에도 마크업이 없다 | skip: 공개 시그니처(`checkoutPageContent`·`CheckoutPageInput`·`adUnlockScreenElement`·`AdUnlockScreenInput`)를 바꾸지 않았고 `adCheckoutContent` 는 새 심볼이다. graphify MCP 가 worktree 에서 막혀 있다. `checkoutPageContent` 호출자 6곳은 5절 리스크 2 목록이며 비인수 시험 `en-paywall-buyer-fields.test.tsx` 를 포함한 전체 단위 시험이 고치지 않고 green 이다 | `checkoutPageContent` 의 광고 갈래 조건을 늘 거짓으로 바꿔 task3-screens.test.ts 를 돌리니 8건 모두 red(TC-003·006 은 광고 열기 묶음·상세 본문 단언, TC-008 은 604줄 결제 화면 상세 본문 0). 되돌리니 TC-003·006 green | 테스트: 미작성 — 이 batch 가 더한 판정 순서(구매 흔적 없음 → 광고 갈래 → 판매 판정)는 조건 한 줄이라 순수 함수로 뽑을 분기가 없다. 배정된 integration 게이트 task3-screens.test.ts TC-003·006(실제 저장소·서명기)이 revert-to-red 로 이 판정을 문다. 진입점 `adUnlockScreenElement` 는 시험 도구라 따로 시험하지 않는다<br>테스트 이름: 새 제목 0개(인수 시험 제목은 고치지 않음)<br>케이스 판단: 새 케이스 0개. 비인수 시험은 headers 대체를 더할 일이 없었다(전체 단위 시험 green)<br>주석 문체: 직역·의인화·자리 0건(ad-checkout.tsx 머리 주석의 「checkoutPageContent 가 … 넘긴다」 를 「checkoutPageContent 안에서 … 부른다」 로 고치고 연결어미 뒤 쉼표 문장을 두 문장으로 끊음) |
| 4 | V1 충족(결과 화면 몫) · integration integration_test/acceptance/ad-open-global/task3-screens.test.ts 의 TC-005·TC-008 이 (d1)·(file) 모두 green(TC-003·TC-006 도 green 유지. 8건 모두 통과), unit apps/web/server/ad-unlock/__tests__/offer-copy.test.ts 7건 green. V2 TC-001 충족 · integration task3-pay-mode.test.ts green. V4 충족 · gate_verify.sh 전체 green(batch 4·5 끝 한 번, `GATE_VERIFY_RESULT=green checks=5 sha=cb853399`). ui_lint 는 `components/ad-unlock/`·`components/checkout/`·`app/[locale]/result/`·`app/[locale]/match/` 아래 줄 0(나온 6줄은 globals.css·CheckoutForm.tsx·pastel-tokens.ts·blocked.ts 로 이 task 밖) | skip: 기존 공개 심볼의 시그니처를 바꾸지 않았다. `adOfferIncludes`·`withoutPriceSegments` 는 새 심볼이고 호출부는 결과·궁합 페이지 둘뿐이다. graphify MCP 가 worktree 에서 막혀 있다 | 결과 화면 광고 카드 조건을 늘 거짓으로 바꾸니 task3-screens.test.ts 4건 red(TC-005·TC-008 의 d1·file. TC-008 은 609줄 결과 화면 열린 안내·상세 보기가 `[0, 0, null]`), 되돌리니 green. 궁합 안내 줄 거르기를 빼니 TC-002 (1) 이 「결과 화면 광고 모드 본문 글의 가격 꼴 수」 1 로 red(시드 탐침 상태, batch 5 행 참고). offer-copy.ts 의 가격 꼴에서 `₩` 를 빼고 한 줄짜리 목록을 그대로 두는 변이를 넣으니 단위 시험 7건 중 2건 red, 되돌리니 green | 테스트: apps/web/server/ad-unlock/__tests__/offer-copy.test.ts ← V1 — 케이스 7개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응. 계획의 「빈 배열」 케이스는 `slice` 가 빈 배열을 그대로 내서 따로 무는 변이가 없어 쓰지 않았다. 「구분점 없는 글」 은 구분점 없이 가격만 있는 글 케이스 하나로 합쳤다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 TC-002 미충족 · widget test/acceptance/ad-open-global/task3-offer.test.tsx (1) red. 실패 단언은 「TC-002 (1) luck-deep 결제 화면 주소 pay 렌더가 던지지 않는지 Error: NEXT_REDIRECT: expected false to be true」 다(결제 모드 대조 렌더. 판정 1 의 시드에 성별이 없어 `readLuckSubject` 가 redirect). 결과 화면·궁합 화면 결제 모드 대조는 그 앞에서 통과했다. 탐침: 시드(`support/subjects.ts:59`)에 `gender: "female"` 를 넣으면 TC-002 (1)·(2)·(3) 모두 green 이었고 시드는 원상태로 되돌렸다. TC-002 (2)·(3) green. V2 TC-001 충족 · integration task3-pay-mode.test.ts green. V3 · 에픽 인수 시험 8파일과 offer-copy.test.ts 를 함께 돌려 75건 중 74 통과 1 실패(TC-002 (1) 뿐). 에픽 밖 인수 시험의 실패 수 비교(`test/acceptance integration_test/acceptance` 전체)는 돌리지 않았다. V4 충족 · gate_verify.sh 전체 green(batch 4 행과 같은 회차), ui_lint 범위 안 줄 0 | skip: 기존 공개 심볼의 시그니처 변경 없음. graphify MCP 가 worktree 에서 막혀 있다 | 시드 탐침 상태에서 궁합 화면 광고 카드 갈래를 늘 거짓으로 바꾸니 TC-002 (1) 이 「궁합 화면 광고 모드 01.reward_card 개수」 0 으로 red. `adOfferIncludes` 를 빼고 원래 목록을 넘기니 「궁합 화면 광고 모드 본문 글의 결제 낱말」 `['결제']` 로 red. 둘 다 되돌리니 green. task3-screens.test.ts 에는 궁합 화면 단언이 없어 이 batch 의 판정은 TC-002 (1) 만 문다 | 테스트: 미작성 — 궁합 화면의 판정은 조건 한 줄(잠긴 궁합이고 ko·en 이면 갈래를 읽고 광고 갈래면 안내 카드·판매 안내·고정 막대를 끈다)이라 순수 함수로 뽑을 분기가 없다. 「받는 것」 거르기는 batch 4 의 offer-copy.test.ts 가 본다. 배정 게이트 TC-002 (1) 이 revert-to-red 로 이 판정을 문다(시드 탐침 상태)<br>테스트 이름: 새 제목 0개(인수 시험 제목은 고치지 않음)<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

결정 기록(시험 수정 요청): `test/acceptance/ad-open-global/support/subjects.ts` 의 `seedSubject` 가 개인 결과를 `input: { date }` 만으로 만든다(59행). 성별이 없는 결과는 luck-deep 리포트를 만들 수 없어 결제 화면 주소가 결제 모드에서도 결과 화면으로 redirect 한다. TC-002 원문(`context/TASK-3.md` 6절 TC-002 동작 (1))은 같은 네 화면을 `mode: 'pay'` 로 렌더해 가격 꼴 1개 이상을 보라고 하므로 시드는 판매할 수 있는 결과(성별 있음)여야 한다. 같은 에픽 통합 시험 시드(`integration_test/acceptance/ad-open-global/support/helpers.ts:160`)는 성별을 넣는다. 탐침(커밋 안 함)으로 59행 `input` 에 `gender: "female"` 를 넣으면 TC-002 (1)·(2)·(3) 이 모두 green 이었고 탐침은 되돌렸다. 결제 모드 동작(성별 없는 결과의 redirect)은 바꾸면 안 되므로 구현으로 우회하지 않는다. QA 소유 경로라 시험 수정 task 로 넘긴다(`needs_test_fix`).

V3 앞뒤 대조: base(37c3349e)의 `corepack pnpm test test/acceptance integration_test/acceptance` 는 1421건 중 38건 실패(이 에픽 9건 = TC-002 (1)·TC-003·005·006·008 의 d1·file, 에픽 밖 29건 = TC-epic-20261104-034·omikuji-draw 005·008·009·010·011·012·014·result-expectation-gap-035). 뒤 수치는 마지막 커밋 뒤 같은 명령으로 잰다(PR 본문에 적는다).

- 결정 기록 (2026-11-18, 하네스): `test/acceptance/ad-open-global/support/subjects.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-5(PR #661)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-5 -->

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md` `~/.ai-config/references/ui-quality.md` `~/.ai-config/references/infra/cloudflare-workers.md`. 결제 모드 화면 회귀는 TC-001 이 지킨다.
- 이 task 는 TASK-1(저장소·SSV)과 TASK-2(컴포넌트·조립)가 낸 값을 읽기만 한다. 결함을 찾으면 고치되 PR 본문에 적는다. 이미 보인 것은 셋이다. `AdOpenedDetail` 의 `subjectId` 필수 칸(호출부에서 넘긴다). `AdOpenedDetail` 의 h1·h2 중복(판정 4). `RewardCard`·`RewardUnlockScreen` 에 ADR 6절이 말한 `TrackOnFirstView` 가 없다는 점(TASK-2 판정 2 가 패널 안으로 옮겼으니 이 task 는 건드리지 않는다).
- 화면 확인(375·1280 폭·다크·키보드·움직임 줄이기)은 광고 모드 환경값과 시드한 결과가 있어야 해서 이 task 의 V 에 없다. S5 화면 확인이 본다. 이때 결제 모드로 되돌린 상태와 영어 해외 접속과 결과 화면 광고 카드와 궁합 화면 광고 카드(375 폭의 「받는 것」 목록과 버튼 줄바꿈)와 결제 화면 주소의 제안과 열린 본문을 함께 본다.
- 파일 저장소를 쓰는 시험(`(file)`)은 병렬 부하에서 간헐 실패한 이력이 있다. 첫 회차에만 실패하고 변경과 무관해 보이면 그 파일만 단독으로 다시 돌려 가른다(AGENTS.md 검증 절).
- 광고 단위 경로·GPT 이름·CSP·스위치 켜기 순서는 ADR 2.11 배포 체크리스트(사람. INDEX N절 「사람 대기」)다. 이 task 의 구현 범위가 아니다.
- batch 가 승인 뒤에 바뀌면 이 문서를 고치지 않고 `착수 지점` 줄과 6절 기록에 적는다.
