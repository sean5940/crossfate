<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: e2-e3-54-23
task-id: TASK-24
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-24.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-24 luck-deep 판매 자리를 그린 사지 않은 결과에만 시기 특징 바로 다음에 같은 앵커 주소의 글자 링크 진입을 두고 ko 진입 글의 금액을 같은 요청 판매 제안의 금액으로 적는다

## 판정 요약

- 만드는 것: 결과 페이지가 이미 구한 `reportView`·`saleContext`·`offer` 와 그 요청에서 실제로 그린 판매 자리(`luckDeepSaleSpotOf`)로 진입 노출을 정한다. 노출이면 시기 특징 바로 다음에 판매 자리와 같은 앵커 주소의 글자 링크 `LuckDeepEntry` 를 그린다. 창작자 문맥은 `reaction_list` 마지막 자식이 자리이고 다른 브라우저는 `timing_block` 안 `timing_text` 다음이다. ko 진입 글의 `{price}` 는 같은 요청 판매 제안의 금액 글(`formatOfferAmount`)로 채운다. 시험 진입점 `followLuckDeepEntryForTest` 몸체와 관측 칸 둘(`entryPriceLabel`·`salePriceLabel`)을 채우고 옛 `luck-deep-checkout-target.ts` 를 지운다. 영향 파일 19개 batch 7개.
- 지금 판정할 것:
  1. 판매 자리 우선순위. task 2절 문장은 결제 구획 → 성별 고르기 → 구매 버튼 순이다. 그대로 쓰면 국내 밖 접속의 성별 있는 결과(구매 버튼과 결제 구획이 함께 그려진다)가 `checkout_section` 으로 나와 TC-017 「국내 밖 판매 갈래」 의 `offer_buy_button` 단언과 어긋난다. 그래서 구매 버튼을 먼저 본다(구매 버튼 → 결제 구획 → 성별 고르기). 국내 접속은 `showOffer` 가 거짓이라 결과가 같고 두 갈래의 앵커 주소는 모두 `#paywall` 이다. 원문: `tasks/TASK-24.md` 2절 첫 항목, `context/TASK-23.md` 3절.
  2. `luckDeepSaleSpotOf` 입력의 `showOffer` 에는 구매 버튼을 실제로 그리는지(`paidSlotShown && showOffer && offer.kind === "sell"`)를 넘긴다. task 2절은 「`showOffer` 이고 `sell`」 까지만 적었다. 판매가 닫힌 로캘(예: ja)은 해외 판매 제안이면 `showOffer` 가 참인데 유료 안내 자리가 통째로 빠져 구매 버튼이 없다. 칸 이름은 그대로 두고 뜻만 좁힌다.
  3. `isPaidSaleOpenFor(ctx, product)` 는 소스에 없다(task·ADR 식에만 나온다). 같은 뜻의 기존 `isPaidSaleOpen(ctx.locale, ctx.globalLaunch)` 를 쓴다. EU·영국·차단 접속은 판매 제안이 `sell` 이 아니라 `saleSpot` 이 null 이므로 따로 보지 않아도 거짓이다. 새 서버 함수를 더하지 않는다.
  4. 문구 사전 자리. task·ADR 은 `apps/web/i18n/<locale>/` 의 `resultTiming.*` 라고 적었다. `ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 파일 9개를 함께 고쳐야 한다. 그래서 `result-layout.json` 과 같은 방식으로 `apps/web/i18n/result-timing.json`(ko·en, 없는 로캘은 ko)을 새로 둔다. 옛 가지도 같은 선택이다.
  5. `ReactionList` 평탄화. TC-017·019 는 진입이 있으면 `list.lastElementChild === 진입` 을 없으면 `list.lastElementChild === 02.timing_item` 을 요구한다. 지금 항목은 `div.mt-4.space-y-3` 안에 있어 섹션의 마지막 자식이 그 `div` 다. 그래서 감싸는 `div` 를 없애 항목과 `afterTiming` 을 섹션 직계 자식으로 둔다. 간격은 섹션 `flex flex-col gap-3` 과 제목 `mb-1` 로 맞춰 눈에 보이는 간격(제목 아래 16px 항목 사이 12px)을 그대로 둔다. 앞 에픽 시험이 그 `div` 에 기대는지는 V5 가 가른다.
  6. task 3절 「외부 자원·결정」 조사 결과 셋(상세는 N절). (1) `checkout_view` 는 결과 페이지가 열릴 때 난다(앵커로 구획을 열 때가 아니다). ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거이며 코드는 바꾸지 않는다. (2) 금액 글은 이미 `formatOfferAmount` 로 떼어져 있어 `sale-offer.ts` 를 고치지 않는다. 국내 ko 가격 칸은 `1,000원 (부가세 포함)` 이라 `salePriceLabel` 을 읽을 때 끝 괄호와 가격 줄 꼬리를 떼야 한다. (3) `FOREIGN_SALE_COUNTRY`(`US`)의 ko 판매가 2,900원은 `KR` 의 1,000원과 달라 `blocked` 가 아니다.
- 남은 위험: 평탄화한 `ReactionList` 가 앞 에픽 시험의 DOM 가정과 어긋날 수 있다(V5). 시험 진입점은 주소가 같은 구매 버튼과 결제 구획을 렌더 트리에서 다시 가르므로 트리 모양이 바뀌면 `saleSpot` 관측이 어긋난다. 이 저장소 `globals.css` 는 아직 옛 어두운 판 토큰(gold `#d8b26a`)이라 DESIGN.md 파스텔 판의 대비값(4.91:1)을 코드로 재지 못한다. 토큰만 쓰고 원색을 쓰지 않는다. 개발 서버의 375·1280 폭 확인(`ui-quality.md` 5절)은 워커가 하고 6절에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 국내 판매 결과의 `checkout_view` 가 결과 페이지가 열릴 때 나는 조사 결과로 MET-e2-e3-54-23-01 이 서는지 | 사람(INDEX N절 ADR-0027 N절 조건부 상류 확인 요청 셋째) | 지표 정의를 유지할지 바꿀지 결정한다. 이 task 는 코드를 바꾸지 않고 PR 본문에 근거(`SaleCheckoutForm.tsx:165` 의 `TrackOnMount`)만 적는다 |

## 1. 가정·전제

- A1: 컨테이너는 새 라우트·모달 라우트·바텀시트가 아니라 결과 페이지 안의 요소(글자 링크)다. 진입이 갈 곳은 같은 페이지 위쪽 판매 자리(결제 구획·성별 고르기·구매 버튼)이고 앵커 `href` 하나로 닿는다. 모달이나 시트는 결제 폼을 하나 더 그리거나 동의 확인을 건너뛰게 해 허용되지 않는다(ADR-0027 2.4 Q-e2-e3-54-23-04). 새 라우트는 결과 페이지의 판매 갈래를 복제한다. brief 5.3 이 정한 대로 채운 버튼이 아니라 `entry-link` 글자 링크다.
- A2: `TimingBlock.tsx` 는 이미 `entry: JSX.Element | null` 을 받아 `timing_text` 다음에 그린다(`space-y-2` 곧 문단과 8px). 고치지 않는다. `ReactionListProps.afterTiming` 도 이미 선언돼 있고 읽지 않을 뿐이다.
- A3: 판매 자리가 없는 렌더(국내 접속의 다른 브라우저가 연 성별 없는 결과)는 진입 0개다. 판매 자리를 새로 그리지 않는다(ADR-0027 4절 대안 I). `showOffer`·`paywallShown`·`genderPickShown` 계산은 한 줄도 바꾸지 않는다.
- A4: `ResultBodyModel` 과 `assembleResultBody` 입력의 세 칸(`luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel`)을 필수로 바꾸면 `assembleResultBody` 를 부르는 `apps/web` 비인수 시험이 타입 검사에서 깨진다. 같은 batch 에서 그 시험을 고친다. `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 도 `assembleResultBody` 를 부르지만 `luckDeepEntryShown` 만 넘긴다. 그 경로는 어느 tsconfig 에도 들지 않으며 런타임에는 `undefined` 가 모델에 실릴 뿐이고 구획만 견주므로 깨지지 않는다고 본다. QA 소유라 고치지 않는다.
- A5: 진입은 ko·en 에서만 그려진다. 진입이 서려면 판매 자리가 있어야 하는데 판매 자리는 `omitPaidOffer` 가 아닌 곳에서만 그려진다. 그래서 `luckDeepEntryPriceLabel(offer, locale)` 의 `locale` 에 페이지 `locale` 을 그대로 넘겨도 `getSaleContext(reportLocale)` 와 어긋나지 않는다.
- A6: `luckDeepEntryLabel("ko", null)` 은 실제 렌더에서 쓰이지 않는다(ko 진입은 판매 제안이 `sell` 일 때만 그려진다). 빈 괄호 `()` 를 내지 않도록 괄호째 뺀 머리 글을 낸다.
- A7: 페이지의 지역 변수 이름은 `entryLabel` 로 한다. task 문장의 `luckDeepEntryLabel = ... luckDeepEntryLabel(...)` 은 import 한 함수와 이름이 겹친다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/result-layout/luck-deep-checkout-href.ts` | 수정 | 스텁 세 함수를 채운다. `luckDeepCheckoutHref` 는 `offerCheckoutHref` 를 luck-deep 으로 부른 값. `luckDeepCheckoutAnchorOf` 는 그 분기 이름. `luckDeepSaleSpotOf` 는 구매 버튼 → 결제 구획 → 성별 고르기 → null | read |
| `apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts` | 신규 | 판정 순서(판매 자리 우선순위)와 앵커 주소 단위 시험 | read |
| `apps/web/components/result-layout/timing-messages.ts` | 수정 | 문구 사전을 읽고 `luckDeepEntryLabel`·`luckDeepEntryPriceLabel` 을 채운다 | read |
| `apps/web/i18n/result-timing.json` | 신규 | `entryLabel` 틀 ko·en (`result-layout.json` 과 같은 방식) | read |
| `apps/web/components/result-layout/__tests__/timing-messages.test.ts` | 신규 | 틀 채우기와 `luckDeepEntryPriceLabel` 이 판매 제안의 금액 글과 같은지 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | `luckDeepEntryShownFor(view, saleCtx, saleSpot)` 로 바꾸고 모델·입력의 세 칸을 필수로 둔다 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 세 칸을 문맥대로 넘기고 노출 판정 시험을 더한다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `checkoutHref`·`saleSpot`·`luckDeepEntryShown`·진입 글을 한 번 구해 `OfferArea`·`assembleResultBody`·`ResultBody` 에 넘긴다 | read |
| `apps/web/components/result-layout/LuckDeepEntry.tsx` | 수정 | `{ href; label }` 로 바꾸고 `a` 하나를 그린다 | read |
| `apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx` | 신규 | `a` 하나·폼 없음·글자 크기 클래스·Key 단언 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | `luckDeepEntry` 요소를 받아 `model.luckDeepEntryShown` 일 때만 `TimingBlock.entry` 와 `ReactionList.afterTiming` 에 넘긴다 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | `modelWith` 에 세 칸을 채우고 진입 자리·게이트 시험을 더한다 | read |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 | 항목 감싸는 `div` 를 없애 시기 항목과 `afterTiming` 을 섹션 직계 자식으로 두고 `afterTiming` 을 그린다 | read |
| `apps/web/test-support/entry-price-text.ts` | 신규 | 진입 글에서 금액 글을 읽고 결제 화면 가격 칸 글에서 금액 글만 떼는 순수 함수. 서버 전용 모듈을 끌어오지 않아 단위 시험이 된다 | read |
| `apps/web/test-support/entry-price-text.test.ts` | 신규 | 위 두 함수의 null·꼬리·괄호 경계 시험 | read |
| `apps/web/test-support/paid-entry-flow.ts` | 수정 | 인수 시험이 `@/app/actions` 를 빈 함수로 대체해도 결제 진입이 실제 서버 액션을 부르도록 `unlockReport` 인자를 통과시킨다 | read |
| `apps/web/test-support/locale-flows.ts` | 수정 | `runUnlockReportForTest` 가 `unlockReport` 인자를 받는다 | read |
| `apps/web/test-support/luck-deep-entry-flow.ts` | 수정 | `followLuckDeepEntryForTest` 몸체와 관측 칸 둘을 채우고 옛 칸과 `CheckoutScreenObservation` 을 지운다 | read |
| `apps/web/components/result-layout/luck-deep-checkout-target.ts` | 삭제 | 옛 목적지 스텁. 쓰는 곳은 옛 `LuckDeepEntry` 스텁 하나뿐이다 | read |

존재 확인 메모: `수정`·`삭제` 파일은 모두 Read 로 내용을 확인했다. `신규` 파일의 디렉터리(`result-layout/__tests__`·`i18n`·`test-support`)는 실재한다. `TimingBlock.tsx` 는 이미 `entry` 를 받아 고치지 않는다(A2). 이 worktree 는 qmd codebase 색인에 없어 두 번 질의가 0건이었다. 좌표는 단일 파일 Read 와 Grep 으로 좁혔다. 출처 칸이 모두 `read` 인 까닭이다.

**손대지 말 것**: `components/global-launch/offer-href.ts`·`OfferArea.tsx`·`server/global-launch/sale-offer.ts`(가격 표기 함수 출력은 글자 그대로, ADR-0028 7절 ⑦). `Paywall.tsx`·`SaleCheckoutForm.tsx`·`CheckoutForm.tsx`·`GenderPick.tsx`(결제 화면과 구획의 꼴·가격·`checkout_view`). 페이지의 `showOffer`·`paywallShown`·`genderPickShown` 계산. `components/global-launch/__tests__/offer-area.test.tsx` 와 `server/global-launch/__tests__/*` 의 기대값. 궁합 페이지의 `offerCheckoutHref` 사용. `lib/receipt.ts`. `test/acceptance/**`·`integration_test/acceptance/**`(QA 소유라 영향 파일에 넣지 않는다).

## 3. Commit 로드맵

각 batch 는 끝나면 `corepack pnpm typecheck` 가 통과해야 한다. 1~3 은 화면이 바뀌지 않는 기반이다. 4 에서 다른 브라우저 문맥 화면에 처음 진입이 보이고 5 가 창작자 문맥을 채운다. 위젯(`LuckDeepEntry`)과 그 배치는 batch 4 한 commit 에 묶었다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앵커 주소·판매 자리 셈 | `luck-deep-checkout-href.ts`, `__tests__/luck-deep-checkout-href.test.ts` | 판정 순서 결함이라 새 시험 파일을 둔다. `corepack pnpm exec vitest run apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts` 통과(구매 버튼·결제 구획·성별 고르기·null 우선순위 표. `luckDeepCheckoutHref` 가 세 상태에서 `offerCheckoutHref` 와 같은 문자열. `luckDeepCheckoutAnchorOf` 이름 셋). `corepack pnpm typecheck` |
| 2 | 진입 문구 틀과 금액 글 | `timing-messages.ts`, `i18n/result-timing.json`, `__tests__/timing-messages.test.ts` | 단위 변환·null 빈값 결함이라 새 시험 파일을 둔다. 틀 채우기(`luckDeepEntryLabel`)와 `luckDeepEntryPriceLabel` 이 국내·국내 밖 ko 판매 제안에서 `formatPrice` 출력과 같고 괄호를 담지 않음. `corepack pnpm exec vitest run apps/web/components/result-layout/__tests__/timing-messages.test.ts` 와 V4 의 `rg` 0줄 |
| 3 | 본문 조립 필수 칸과 페이지 연결 | `assemble.ts`, `__tests__/assemble.test.ts`, `__tests__/ResultBody.test.tsx`, `page.tsx` | 판정 순서·null 빈값 결함이라 `assemble.test.ts` 에 `luckDeepEntryShownFor`(거짓 넷과 환불·match-deep 만 산 결과의 참)와 `assembleResultBody` 세 칸 통과 시험을 더한다. `corepack pnpm exec vitest run apps/web/server/result-view apps/web/components/result-layout apps/web/components/global-launch` 통과(`offer-area.test.tsx` 기대값 무변경). `corepack pnpm typecheck`. 화면은 그대로다 |
| 4 | 진입 컴포넌트와 다른 브라우저 자리 | `LuckDeepEntry.tsx`, `__tests__/LuckDeepEntry.test.tsx`, `ResultBody.tsx`, `__tests__/ResultBody.test.tsx`, `page.tsx` | 화면 동작 판정(조건부 렌더 게이트)이라 시험 파일 둘을 둔다. `LuckDeepEntry.test.tsx` 는 `a` 하나·`href` 그대로·Key·`form`/`input`/`button` 0개·`text-sm` 이고 `text-base` 가 아님·`min-h-11`·`→`/`·` 없음을 본다. `ResultBody.test.tsx` 는 `luckDeepEntryShown` 참이면 `timing_block` 안 `timing_text` 다음에 진입이 있고 거짓이면 요소를 받아도 그리지 않아 `timing_block` 안 `a` 가 0개임을 본다. `corepack pnpm exec vitest run apps/web/components/result-layout`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint` |
| 5 | 창작자 문맥 자리(`ReactionList` 평탄화) | `ReactionList.tsx`, `__tests__/ResultBody.test.tsx` | 화면 동작 판정이라 `ResultBody.test.tsx` 에 창작자 시험을 더한다. 진입이 있으면 `reaction_list` 마지막 자식이고 바로 앞이 `02.timing_item` 이다. 없으면 `02.timing_item` 이 마지막 자식이다. 기존 반응 항목 시험(`apps/web/components/reactions/__tests__/*`)도 통과해야 한다. `corepack pnpm exec vitest run apps/web/components/result-layout apps/web/components/reactions`, `corepack pnpm exec vitest run test/acceptance/result-expectation-gap`(평탄화가 앞 에픽 반응 시험을 깨지 않는지) |
| 6 | 시험 진입점 보조 | `test-support/entry-price-text.ts`, `test-support/entry-price-text.test.ts`, `test-support/paid-entry-flow.ts`, `test-support/locale-flows.ts` | null 빈값·단위 변환 결함이라 새 시험 파일을 둔다. `corepack pnpm exec vitest run apps/web/test-support`(금액 글 읽기는 꼬리 ` · ` 와 끝 괄호를 떼고 가격 칸이 없으면 null 이며 틀에 `{price}` 가 없으면 null). `corepack pnpm typecheck` |
| 7 | `followLuckDeepEntryForTest` 몸체와 옛 목적지 삭제 | `test-support/luck-deep-entry-flow.ts`, `components/result-layout/luck-deep-checkout-target.ts`(삭제) | 인수 시험 V1·V2 로 확인한다(QA 소유라 이 task 가 고치지 않는다). `corepack pnpm test integration_test/acceptance/e2-e3-54-23`. 이어서 V3 의 CIC-0001 다섯 명령을 순서대로, V5 의 `corepack pnpm test test/acceptance integration_test/acceptance`, 마지막으로 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-23` |

batch 별 구현 메모(워커용).

- batch 1: `luckDeepSaleSpotOf` 는 `showOffer` 면 `offer_buy_button`, 아니면 `paywallRendered` 일 때 `checkout_section`, 아니면 `genderSelectRendered` 일 때 `gender_select`, 아니면 null. `luckDeepCheckoutHref` 는 `offerCheckoutHref({ locale, product: "luck-deep", subjectId: resultId, paywallRendered, genderPickRendered })` 를 부른 값. `luckDeepCheckoutAnchorOf` 는 결제 구획 → 성별 고르기 → `birth_input` 순. `input: BirthInput` 칸은 셈에 쓰이지 않으니 그대로 둔다. `locale` 타입은 `offerCheckoutHref` 입력의 `Locale`(narrate)에 맞춘다.
- batch 2: `luckDeepEntryPriceLabel(offer, locale)` 은 `formatOfferAmount(offer, locale)` 를 그대로 부른다. 소스에 금액 글자나 언어 판 가격 읽기를 두지 않는다(V4 `rg`). `luckDeepEntryLabel` 은 틀에 `{price}` 가 없으면 틀 그대로 낸다. `priceLabel` 이 null 이면 `\s*\(\{price\}\)` 를 뺀다(A6). 사전에 없는 로캘은 ko 문구를 돌려준다.
- batch 3 페이지: `showOffer` 계산 바로 뒤에 `checkoutHref`(`luckDeepCheckoutHref`, `paywallRendered: paywallShown`, `genderPickRendered: genderPickShown`), `saleSpot`(`luckDeepSaleSpotOf({ showOffer: paidSlotShown && showOffer && offer.kind === "sell", ... })`), `luckDeepEntryShown`(`luckDeepEntryShownFor(reportView, saleContext, saleSpot)`), `entryLabel`(`luckDeepEntryShown && offer.kind === "sell"` 일 때만 `luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, locale))`)을 둔다. `OfferArea` 의 `checkoutHref` 를 `checkoutHref` 로 바꾸고 `offerCheckoutHref` import 를 지운다(출력 문자열은 같아야 한다). `assembleResultBody` 에는 세 칸을 넘긴다(`luckDeepEntryHref: luckDeepEntryShown ? checkoutHref : null`). `offer` 를 진입만을 위해 다시 구하지 않는다.
- batch 3 `assemble.ts`: `luckDeepEntryShownFor` 는 `view.kind === "unchanged" && isPaidSaleOpen(saleCtx.locale, saleCtx.globalLaunch) && saleSpot !== null`. 세 칸을 필수로 두고 「선택 칸으로 둔다」 주석을 지운다. `assemble.test.ts` 의 `base: ResultBodyModel` 리터럴에도 세 칸을 채운다.
- batch 4: `ResultBody` 는 `luckDeepEntry?: JSX.Element | null` 을 받아 `model.luckDeepEntryShown` 일 때만 `TimingBlock entry` 와 `ReactionList afterTiming` 에 넘긴다. 페이지는 `luckDeepEntryShown` 이고 href·label 이 null 이 아닐 때만 `<LuckDeepEntry href label />` 을 만들어 넘긴다(시험 진입점이 렌더 트리에서 이 요소를 찾는다). `LuckDeepEntry` 는 `<a href data-ux-key={timingUxKey("01", "luck_deep_entry")} className="inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4">`. 원색·화살표·가운데점을 쓰지 않는다. `text-sm` 은 `globals.css` 가 `--text-*` 를 덮지 않아 Tailwind 기본 14px 이다.
- batch 5: `ReactionList` 섹션을 `mt-10 flex flex-col gap-3` 으로, 제목에 `mb-1` 을 주고 항목들과 시기 항목을 섹션 직계 자식으로 둔 뒤 마지막에 `{props.afterTiming}`.
- batch 6: `priceInEntryLabel(template, label)` 은 틀을 `{price}` 앞뒤로 갈라 `label` 이 접두와 접미에 맞으면 가운데를 낸다(틀에 `{price}` 가 없거나 맞지 않으면 null). `amountOfPriceCell(text)` 는 엔티티를 풀고 첫 ` · ` 앞만 남긴 뒤 끝의 `(...)` 한 덩어리를 떼고 다듬는다(칸이 없으면 null). `paid-entry-flow.ts` 와 `locale-flows.ts` 는 `unlockReport?` 를 선택 인자로 받아 없으면 지금처럼 `@/app/actions` 에서 가져온다.
- batch 7 `followLuckDeepEntryForTest`: (a) `sale-screens` 의 `resultPageElement({ locale, country: input.country ?? null, salesOpen, id })` 를 부른다. 부른 쪽이 놓은 `request-cookie` 모듈 대체를 그대로 쓰며 문맥을 스스로 바꾸지 않는다. (b) 렌더 트리에서 `LuckDeepEntry` 요소(`entryCount`·`entryHref`·`entryHasForm`)와 `sell` 인 `OfferArea`(`buyButtonHref`)와 판매 불가가 아닌 `Paywall` 과 `GenderPick` 을 찾아 `saleSpot` 을 다시 낸다(페이지가 고른 값을 읽지 않는다). `saleSpotHref` 는 `saleSpot` 이 null 이 아닐 때 `luckDeepCheckoutHref` 값이다(`getReading` 으로 읽은 입력). (c) `entryPriceLabel` 은 진입 `label` 에서 `priceInEntryLabel(getTimingMessages(locale).entryLabel, label)` 로 읽는다. (d) `salePriceLabel` 은 `saleContextOfInput({ locale, country, salesOpen })` 로 같은 접속 문맥을 만든 뒤 `checkoutScreenElement({ product: "luck-deep", subjectId: resultId, locale, country, globalLaunch, overseasSales, live: false })`(`open-step/__tests__/premium-screens`)를 스트림 렌더한 HTML 의 `ux.global_launch.04.price` 칸 글을 `amountOfPriceCell` 에 넣어 읽는다. `luckDeepEntryPriceLabel` 이나 `formatOfferAmount` 로 만들지 않는다(같은 함수끼리 견주면 틀린 금액도 통과한다). `sell` 이 아니면 그 칸이 없어 null 이다. (e) `anchor` 는 `entryHref` 로 가른다(`#paywall`·`#gender-pick`·`localePath(locale, "/birth")`). `checkout_section` 이면 `vi.importActual("@/app/actions")` 의 `unlockReport` 를 `submitPaidCheckoutEntryForTest` 에 넘겨 `checkout` 에 싣는다. (f) 옛 입력 `entry?` 와 옛 반환 `opened?`·`product?`·`subjectId?` 와 `CheckoutScreenObservation` 을 지운다.

## 4. 검증 매핑

V1·V2·V5 는 인수 시험 명령(`corepack pnpm test integration_test/acceptance/e2-e3-54-23`, `corepack pnpm test test/acceptance integration_test/acceptance`)으로 따로 본다. 이 task 의 비인수 시험은 그 경로를 받치는 기반(판정 순서·금액 글·조건부 렌더)을 먼저 고정한다. 인수 시험은 QA 소유라 이 task 가 고치지 않는다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 7 | integration | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 의 `task6-luck-deep-entry.test.ts` TC-017. 열여섯 조합(결과 rA·rB × ko·en × `KR`·`US` × 두 문맥)을 `resultPageElement` 와 `followLuckDeepEntryForTest` 로 같은 문맥에서 렌더해 진입 수·자리·문구·금액·목적지·따라가기를 단언 | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(열여섯 조합마다 진입 수가 `saleSpot` 이 null 이면 0·아니면 1, rB·`ko`·`KR`·다른 브라우저 렌더는 `saleSpot` null·진입 0개·진입 틀 머리 글 0번·`timing_block` 안 `a` 0개, 진입이 있는 조합은 시기 특징 다음 요소·창작자 문맥 `reaction_list` 마지막 자식, 진입 글 = `luckDeepEntryLabel(locale, obs.salePriceLabel)`, ko 는 `entryPriceLabel === salePriceLabel` 이고 괄호 한 쌍, 같은 결과·문맥의 `KR` 과 `FOREIGN_SALE_COUNTRY` ko 금액이 서로 다름, en 은 `entryPriceLabel` null, 화살표·가운데점 없음, `a` 의 `href` 가 `saleSpotHref` 와 같고 국내 밖은 `BUY_BUTTON` `href` 와도 같음, 국내는 `BUY_BUTTON` 0개, 결제 폼 없음, 결제 구획을 따라가면 그 결과의 luck-deep)의 테스트가 모두 통과한다. |
| V1 | 5 | widget | `ResultBody.test.tsx`: 창작자 모델에 진입 요소를 넘기면 `reaction_list` 마지막 자식이고 바로 앞이 `02.timing_item`. 다른 브라우저 모델은 `timing_block` 안 `timing_text` 다음. 진입이 거짓이면 두 문맥 모두 `a` 0개 | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(열여섯 조합마다 진입 수가 `saleSpot` 이 null 이면 0·아니면 1, rB·`ko`·`KR`·다른 브라우저 렌더는 `saleSpot` null·진입 0개·진입 틀 머리 글 0번·`timing_block` 안 `a` 0개, 진입이 있는 조합은 시기 특징 다음 요소·창작자 문맥 `reaction_list` 마지막 자식, 진입 글 = `luckDeepEntryLabel(locale, obs.salePriceLabel)`, ko 는 `entryPriceLabel === salePriceLabel` 이고 괄호 한 쌍, 같은 결과·문맥의 `KR` 과 `FOREIGN_SALE_COUNTRY` ko 금액이 서로 다름, en 은 `entryPriceLabel` null, 화살표·가운데점 없음, `a` 의 `href` 가 `saleSpotHref` 와 같고 국내 밖은 `BUY_BUTTON` `href` 와도 같음, 국내는 `BUY_BUTTON` 0개, 결제 폼 없음, 결제 구획을 따라가면 그 결과의 luck-deep)의 테스트가 모두 통과한다. |
| V2 | 7 | integration | 같은 파일의 TC-019. 구매 상태 다섯 × 판매 갈래 둘, `DE`·`GB` 접속, 판매 꺼진 `en` 을 렌더해 진입 수·틀 머리 글 0번·`02.timing_item` 이 `reaction_list` 마지막 자식임을 단언 | 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·그 로캘 진입 틀 머리 글 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다. |
| V2 | 3 | unit | `assemble.test.ts`: `luckDeepEntryShownFor` 가 `unconfirmed`·`pre_open`·`opened`·판매 꺼진 문맥·`saleSpot` null 에서 거짓. `unchanged`·판매 열림·`saleSpot` 있음에서 참(환불·match-deep 만 산 결과는 `unchanged` 라 참) | 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·그 로캘 진입 틀 머리 글 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다. |
| V3 | 7 | static | CIC-0001 다섯 명령을 순서대로 돌린다. `rg -n` 두 줄은 0줄이어야 한다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 PR 의 변경 파일에 걸린 위반(`arrow_suffix`·`raw_color`)이 0이다. `LuckDeepEntry.tsx` 의 `text-sm` 줄을 PR 본문에 옮긴다 | CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `rg -n "luckDeepEntryShown\?:\|luckDeepEntryHref\?:\|luckDeepEntryLabel\?:" apps/web/server/result-view/assemble.ts` 와 `rg -n "luckDeepCheckoutTarget" apps/web` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일(`git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 목록)에 걸린 위반(특히 `arrow_suffix`·`raw_color`)이 0이다. `LuckDeepEntry.tsx` 의 글자 크기 클래스가 DESIGN.md small(14px) 단계이고 16px 단계가 아니다(PR 본문에 그 줄을 옮긴다). |
| V4 | 4 | static | `rg -n "1,000원\|2,900원\|priceLabel\]\|\.priceLabel" apps/web/components/result-layout apps/web/server/result-view --glob '!**/__tests__/**'` 가 0줄이다. `git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/server/global-launch/__tests__ apps/web/components/global-launch/__tests__/offer-area.test.tsx` 에 가격 글과 `checkoutHref` 기대값 줄 변경이 없다 | 진입 금액이 판매 제안에서만 온다. `rg -n "1,000원\|2,900원\|priceLabel\]\|\.priceLabel" apps/web/components/result-layout apps/web/server/result-view --glob '!**/__tests__/**'` 가 0줄이고(진입·본문 조립 소스가 금액 글자나 언어 판 가격을 읽지 않는다), `git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/server/global-launch/__tests__ apps/web/components/global-launch/__tests__/offer-area.test.tsx` 에서 가격 글·`checkoutHref` 기대값 줄이 바뀌지 않았다(바뀐 줄이 있으면 PR 본문에 그 줄과 기대값이 아닌 까닭을 적는다). `luckDeepEntryPriceLabel` 단위 시험이 같은 디렉터리 `__tests__` 에 있고 국내 판매 제안과 국내 밖 ko 판매 제안에서 그 값이 같은 제안의 기존 가격 표기 함수 출력에 든 금액 글과 같고 괄호를 담지 않음을 단언한다. |
| V4 | 2 | unit | `timing-messages.test.ts`: `resolveSaleOffer(saleContextFor({ country: "KR", locale: "ko", globalLaunch: true }), "luck-deep")` 와 `country: "US"`(`overseasSales: true`)의 `luckDeepEntryPriceLabel(offer, "ko")` 가 각각 `formatPrice(offer.currency, offer.amount, "ko")` 와 같다. 국내 밖은 `formatPriceLine` 출력이 그 값으로 시작하고 국내는 상품 가격표 문구가 그 값으로 시작한다. 두 값은 서로 다르고 `(`·`)` 가 없다 | 진입 금액이 판매 제안에서만 온다. `rg -n "1,000원\|2,900원\|priceLabel\]\|\.priceLabel" apps/web/components/result-layout apps/web/server/result-view --glob '!**/__tests__/**'` 가 0줄이고(진입·본문 조립 소스가 금액 글자나 언어 판 가격을 읽지 않는다), `git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/server/global-launch/__tests__ apps/web/components/global-launch/__tests__/offer-area.test.tsx` 에서 가격 글·`checkoutHref` 기대값 줄이 바뀌지 않았다(바뀐 줄이 있으면 PR 본문에 그 줄과 기대값이 아닌 까닭을 적는다). `luckDeepEntryPriceLabel` 단위 시험이 같은 디렉터리 `__tests__` 에 있고 국내 판매 제안과 국내 밖 ko 판매 제안에서 그 값이 같은 제안의 기존 가격 표기 함수 출력에 든 금액 글과 같고 괄호를 담지 않음을 단언한다. |
| V5 | 7 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 전체. base(`origin/epic/e2-e3-54-23`)에서 통과하던 시험이 하나도 실패하지 않아야 한다. 메모리의 `open-to-unlock` brief 대조 시험 2건은 base 부터 red 라 회귀로 세지 않는다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 에 `test/acceptance/**`·`integration_test/acceptance/**` 가 없다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-001~016·020·021·024·027·030~035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. |
| V5 | 5 | widget | `corepack pnpm exec vitest run test/acceptance/result-expectation-gap`(반응 저장·재열기·오프라인·처리 중 시험이 `ReactionList` 를 렌더한다). 평탄화 뒤에도 반응 항목 Key 질의가 그대로 서는지 본다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-001~016·020·021·024·027·030~035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1 (DOM 변경): `ReactionList` 의 감싸는 `div` 제거가 앞 에픽과 이 에픽 인수 시험의 DOM 가정과 어긋날 수 있다. 확인한 범위: `apps/web` 에는 `ReactionList` 내부 구조를 보는 곳이 없다. `test/acceptance` 반응 시험 7개 파일은 Key 로만 질의한다(`space-y-3`·`parentElement` 0건). `integration_test/acceptance` 의 `reaction_list` 사용 8개 파일 가운데 읽은 둘은 Key 하위 질의뿐이다. 대응은 batch 5 에서 `test/acceptance/result-expectation-gap` 을 먼저 돌리고 V5 전체로 다시 보는 것이다. 앞 에픽 골든이나 인수 시험(QA 소유)이 진입이 생긴 것만으로 red 면 고치지 않고 `BLOCK_REASON=needs_test_fix` 로 끝낸다(task 3절).
- 리스크 2 (공용 심볼 fan-in): graphify skip 사유는 이 worktree 에 `graphify-out/graph.json` 이 없어 `graphify explain` 이 실패했기 때문이다. 대신 단일 파일 Grep 으로 호출자를 셌다. `assembleResultBody` 는 페이지 1곳과 `apps/web` 시험 1파일과 인수 시험 1파일(`page-order.test.ts`)이다. `luckDeepEntryShownFor` 의 호출자는 지금 0곳이다(스텁이고 이 task 에서 페이지가 처음 부른다). 같은 Grep 을 `assembleResultBody` 에 돌리면 페이지 호출이 잡혀 Grep 이 호출자를 찾는다는 것은 확인된다. `ReactionList` 는 운영 호출 1곳(`ResultBody.tsx`)과 인수 시험 렌더 7파일로 5를 넘는다. props 를 하나도 바꾸지 않고(`afterTiming` 은 이미 선택 칸) 내부 DOM 만 평탄화하므로 호환성 전략은 props 불변과 Key 불변이다. `LuckDeepEntry`·`TimingBlock` 의 운영 호출은 `ResultBody.tsx` 1곳이다.
- 리스크 3 (판매 자리 이름과 앵커 이름이 다른 축): 국내 밖 접속의 성별 있는 결과는 구매 버튼과 결제 구획이 함께 그려지고 주소는 `#paywall` 로 같다. `saleSpot` 은 `offer_buy_button` 이고 앵커는 `checkout_section` 이다. 시험이 둘을 따로 단언하므로 우선순위를 바꾸면 TC-017 의 두 단언이 함께 깨진다. batch 1 시험이 이 조합을 표로 고정한다.
- 리스크 4 (`salePriceLabel` 읽기): 결제 화면 가격 칸 글은 갈래마다 다르다. 국내 ko 는 `1,000원 (부가세 포함)` 이다. 국내 밖 ko 는 `2,900원 · 한 번만 결제` 이다. en 국내는 `₩1,000 · One-time payment` 이고 en 국내 밖은 `About US$2, charged as ₩2,900 · One-time payment` 이다. 꼬리와 괄호를 떼는 규칙이 틀리면 TC-017 의 「괄호 한 쌍」 과 「`entryPriceLabel === salePriceLabel`」 이 어긋난다. batch 6 단위 시험이 네 글을 고정한다. `checkoutScreenElement` 는 en 이 꺼진 환경에서 던지지만 인수 시험이 영어 문맥을 켠 채(`assertEnglishEnabled`) 부르므로 시험 진입점은 그 문맥을 바꾸지 않는다.
- 리스크 5 (금액 두 갈래의 어긋남): 국내 ko 가격 칸의 `product.priceLabel` 은 숫자가 문구에 박혀 있고(`1,000원`) 진입 금액은 `domesticPriceKrw` 에서 온다. 어긋나면 TC-017 이 잡는다. 이 task 는 가격을 바꾸지 않는다(PRD 5절).
- 리스크 6 (UX 대조): brief 5.1·5.3 과 견준 배치는 같다. 시기 항목과 진입 12px(섹션 `gap-3`), 문단과 진입 8px(`TimingBlock` `space-y-2`), 글자 14px(`text-sm`)·700·밑줄 4px 띄움·높이 44px(`min-h-11`), 채움·테두리·화살표·가운데점 없음, Key `ux.e2_e3_54_23.01.luck_deep_entry`. 다르게 간 곳이 하나 있다. DESIGN.md 는 gold 를 `#b4475f` 로 적지만 이 트리의 `globals.css` 는 아직 `#d8b26a`(어두운 판)라 토큰 `--color-gold` 로만 쓴다. 값 대조는 파스텔 판이 들어온 뒤 사람 몫이다. 개발 서버에서 375·1280 폭과 키보드로 진입에 닿는지와 동작 줄이기(애니메이션 없음)를 워커가 보고 6절에 적는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | batch 1 에 매핑된 V 없음(4절 표의 V 행은 batch 2·3·4·5·7 만 배정). 이 batch 의 로드맵 검증은 `luck-deep-checkout-href.test.ts` 11건 green(`--only`)과 전체 게이트 `GATE_VERIFY_RESULT=green`(install·test·typecheck·lint·build). 판매 자리 우선순위는 V1(batch 7 TC-017 `offer_buy_button` 단언)의 기반이며 인수 시험 확인은 batch 7 몫 | skip: worktree 에 `graphify-out/graph.json` 이 없고 MCP 가 막혀 Grep 으로 셈. `luckDeepCheckoutHref`·`luckDeepCheckoutAnchorOf`·`luckDeepSaleSpotOf` 는 시그니처 불변(몸체만 채움). `LuckDeepCheckoutHrefInput.locale` 만 `AppLocale` 에서 narrate `Locale` 로 넓힘(호출자는 AppLocale 을 그대로 넘길 수 있음). 현재 `apps/web` 소스 호출자 0곳(주석 언급 1곳: `luck-deep-entry-flow.ts`), 이 task 의 후속 batch 에서 처음 부른다 | 판별자: `luckDeepSaleSpotOf` 의 `showOffer`·`paywallRendered` 검사 순서를 임시로 맞바꿈 → 「구매 버튼과 결제 구획이 한 페이지에 함께 그려지면 구매 버튼이다」 1건 red(`expected 'checkout_section' to be 'offer_buy_button'`). Edit 로 되돌린 뒤 green 재확인 | 테스트: `apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts` ← V1 기반(판매 자리 우선순위) — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 11·null 빈값 0·화면 동작 0 (주소 4·자리 이름 3·판매 자리 4 모두 앵커·자리를 고르는 분기 순서 판정)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응. 모킹 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4 충족(batch 2 몫) · unit `apps/web/components/result-layout/__tests__/timing-messages.test.ts` 9건 green(`--only`). 국내 `KR`·국내 밖 `US` ko 판매 제안의 `luckDeepEntryPriceLabel` 이 각각 `formatPrice` 출력과 같고(국내는 상품 가격표 문구가, 국내 밖은 `formatPriceLine` 이 그 값으로 시작), 두 값이 서로 다르며 괄호가 없다. V4 `rg` 대상(`result-layout`·`result-view` 소스, 시험 제외)을 Grep 으로 돌려 0줄. 전체 게이트 `GATE_VERIFY_RESULT=green`(install·test·typecheck·lint·build). V4 의 `git diff` 쪽(`global-launch/__tests__`·`offer-area.test.tsx`)은 batch 7 마무리에서 본다 | skip: worktree 에 `graphify-out/graph.json` 이 없고 MCP 가 막혀 Grep 으로 셈. `getTimingMessages`·`luckDeepEntryLabel` 은 시그니처 불변. `luckDeepEntryPriceLabel` 의 `locale` 만 narrate `Locale` 에서 `@/i18n/config` 의 `AppLocale` 로 좁힘(`formatOfferAmount` 가 그 타입을 받아 typecheck 가 요구). 소스 호출자 0곳(스텁이라 후속 batch 3 의 페이지가 처음 부름), 인수 시험은 `getTimingMessages`·`luckDeepEntryLabel` 만 부르고 `luckDeepEntryPriceLabel` 은 시험 진입점(batch 7)이 부름 | 판별자: `luckDeepEntryPriceLabel` 이 판매 제안 금액 대신 1000 을 쓰도록 임시로 바꿈 → 「국내 밖 접속…」·「국내 접속과 국내 밖 접속의 금액 글이 서로 다르다」 2건 red(`expected '1,000원' to be '2,900원'`). Edit 로 되돌린 뒤 green 재확인 | 테스트: `apps/web/components/result-layout/__tests__/timing-messages.test.ts` ← V4 — 케이스 9개 / 경계값 0·단위 변환 5·판정 순서 0·null 빈값 4·화면 동작 0 (단위 변환: ko 틀 채우기 1·금액 글 4(국내·국내 밖·서로 다름·괄호 없음). null 빈값: 금액 null 1·en 틀 1·사전에 없는 로캘 ja 1·toString 키 1)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응. 모킹 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |

## N. Notes

task 3절 「외부 자원·결정」 조사 결과.

1. `checkout_view` 시점. 결제 구획의 `checkout_view` 는 `apps/web/components/premium/SaleCheckoutForm.tsx:165` 의 `<TrackOnMount event="checkout_view" ...>` 한 곳에서만 난다. `TrackOnMount`(`apps/web/components/analytics/TrackOnMount.tsx`)는 마운트 때 한 번 보낸다. `Paywall.tsx` 는 `#paywall` 구획과 그 안 `CheckoutForm`(판매 제안이 `sell` 이면 `SaleCheckoutForm`)을 접힘이나 지연 없이 늘 렌더한다. 그래서 이벤트는 앵커로 구획을 열 때가 아니라 결과 페이지가 열려 구획이 마운트될 때 난다. 진입(앵커 이동)은 새 `checkout_view` 를 만들지 않는다. 국내 판매 결과는 진입을 누르기 전에 이미 한 번 나가 있다. ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거이며 코드는 바꾸지 않는다. 판정은 사람 몫이고 PR 본문에 위 경로를 적는다(판정 요약 미결 사안 1행).
2. 결제 화면 가격 칸의 금액 글. 가격 칸은 `ux.global_launch.04.price`(`SaleCheckoutForm.tsx` 154행 priceText 와 171행)이고 글은 `formatPriceLine(sale, appLocale) ?? product.priceLabel` 이다. `formatPriceLine`(`sale-offer.ts` 159행)은 `formatOfferAmount(offer, locale)` 에 ` · 한 번만 결제` 나 ` · One-time payment` 꼬리를 붙인 글이다. 국내 가격으로 팔 때의 ko 는 null 이라 상품 가격표 문구(`1,000원 (부가세 포함)`)를 쓴다. 금액 글은 `formatOfferAmount`(`sale-offer.ts` 132행)로 이미 떼어져 있다. 이 함수는 `formatPrice` 위에서 en 해외 원화만 `About US$2, charged as ₩2,900` 꼴로 낸다. ko 는 `formatPrice` 와 같아 `1,000원` 과 `2,900원` 이 나온다. 그래서 `luckDeepEntryPriceLabel(offer, locale)` 은 `formatOfferAmount(offer, locale)` 를 그대로 부르고 `sale-offer.ts` 는 한 글자도 고치지 않는다(⑦ 충족).
3. 판매가 확인. `FOREIGN_SALE_COUNTRY` 는 `"US"` 다. `classifyAccess` 가 `overseas` 로 가르고 `blocked.ts` 에 `US` 가 없다. 판매 열림과 `overseasSales` 켬(시험 진입점 기본값 `true`)과 ko 에서 `resolveSaleOffer` 는 `OVERSEAS_PRICE_KRW` 2,900원을 낸다. `KR` 은 `domesticPriceKrw`(`PRICES["luck-deep"]`)로 1,000원을 낸다. 두 값이 달라 TC-017 의 금액 머리 단언이 설 수 있고 `BLOCK_REASON=needs_human` 은 필요 없다.
4. 옛 가지 `origin/feat/e2-e3-54-23-TASK-21`(f6bef824·eaa29238)에서 가져온 것은 구매 버튼 우선 순서, `showOffer` 에 `paidSlotShown && showOffer && offer.kind === "sell"` 을 넘기는 방식, `ReactionList` 평탄화, 렌더 트리에서 판매 자리를 다시 내는 시험 진입점, `unlockReport` 통과다. 옛 가지가 진입 글 금액을 언어 판 가격에서 읽던 부분은 가져오지 않는다.
5. 막힘 처리. TC-017 의 먼저 단언이 지금 갈래로 서지 않아 그 단언만 실패하면 갈래나 진입 조건을 비틀지 않고 `BLOCK_REASON=needs_test_fix` 로 그 조합과 실제 `saleSpot` 을 적어 끝낸다. 앞 에픽 골든이나 인수 시험이 진입이 생긴 것만으로 red 일 때도 같다.
6. 게이트 매핑 검사: `python3 ~/.ai-config/scripts/verify_gate_mapping.py e2-e3-54-23 TASK-24` 는 `GATE_MAPPING=skipped`(task 의 「검증 기준」 절 형식을 못 읽음)로 끝났다. 판정을 안 한 것이라 통과로 세지 않고 V1~V5 가 4절 표에 모두 있고 게이트 값이 `unit`·`widget`·`integration`·`static` 뿐임을 손으로 확인했다.
7. 마무리 확인 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-23`.
8. 착수 지점: 2c23d8cb
