<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: todo
epic-key: global-launch
task-id: TASK-14
deps: [TASK-0m, TASK-0e, TASK-13, TASK-10]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-004, REQ-global-launch-010, REQ-global-launch-019]
tested-by: [TC-global-launch-052]
decided-by: [ADR-0012, ADR-0014]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-14.md
related:
  - .planning/epics/global-launch/tasks/TASK-13.md
supersedes: null
superseded-by: null
---

# TASK-14: 판매 스위치 GLOBAL_SALES 가 꺼진 동안 판매 제안이 ADR-0021 언어 판정과 같게 하고 결제 진입 자리를 판매 제안 하나와 판매 스위치로 가른다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0012 2절 「판매 스위치」·「ADR-0021 과의 경계」·안내 자리·결제 화면·결제 시작의 `locale_closed` 갈래(원문 사본 `context/TASK-14.md`). REQ-global-launch-004(엑심베이 결제는 판매 스위치를 켠 배포에서만 열린다, AC-global-launch-006), REQ-global-launch-010·019(스위치를 켠 판의 EU·영국 막기와 한국 접속 국내 판매는 그대로).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 지금 운영 환경 값(`GLOBAL_SALES` 없음)으로 이 코드를 내도 엑심베이 결제가 열리지 않는다. ko 화면은 접속 나라와 상관없이 국내 채널·KRW 이고 en 화면에는 유료 자리와 결제 화면 결제 자리가 없으며 결제 시작은 `sale_unavailable` 이다. `GLOBAL_SALES=on` 빌드에서는 ADR-0012 2절 표대로 판다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/global-launch/sale-offer.ts`: `resolveSaleOffer` 가 `salesOpen` false 면 ko 는 국내·KRW·`domesticPriceKrw`, en 은 `{ kind: 'unavailable', reason: 'locale_closed' }`. `isPaidSaleOpenFor(ctx, product)`·`paidEntryOpenForLocale(locale, salesOpen)` 를 ADR-0012 6절대로 채운다.
  - `apps/web/server/global-launch/access-country-source.ts`: `getSaleContext` 가 `salesOpen: isGlobalSalesOpen()`(ADR-0014 6절, TASK-13)을 넘긴다.
  - `apps/web/server/paid-sale/paid-sale-gate.ts`: `isPaidSaleOpen(locale)` 를 ADR-0021 판정(ko 만)으로 되돌린다. 이 에픽이 더한 `globalLaunch` 인자를 걷고 호출부를 2절 경계대로 옮긴다. `shouldOmitPaidOffer`·`paidCheckoutRejection` 도 같다.
  - 동적 페이지(결과·궁합·결제 화면): `shouldOmitPaidOffer(locale, …, saleContext.globalLaunch)` 류를 `isPaidSaleOpenFor(ctx, product)` 로. `OfferArea` 는 `locale_closed` 면 null(유료 자리 없음, 결제 불가 안내 없음). 결제 화면은 `locale_closed` 면 결제 화면 자리를 지금 운영처럼 그리지 않는다. 결과 페이지 `unknownAccessOffer` 처럼 스위치 칸을 읽는 다른 자리도 판매 제안으로 가른다.
  - 정적 페이지 결제 진입 링크(ADR-0021 `PAID_ENTRY_SITES` 의 다른 자리, ADR-0023·0027·0029 자리. TASK-0f 구현 문서 N절 목록): `paidEntryOpenForLocale(locale, isGlobalSalesOpen())` 를 부른다.
  - `apps/web/server/global-launch/start-checkout.ts`: 판매 불가 이유가 `locale_closed` 여도 `sale_unavailable` 로 거절하고 구매 기록·결제 요청 값을 만들지 않는다.
  - `apps/web/app/actions.ts` `unlockReport`: `ctx = await getSaleContext(locale)` 뒤 `ctx.salesOpen` 이 false 면 맨 앞에서 `paidCheckoutRejection` 을 부르고 거절 값을 그대로 돌려준다(AC-seo-geo-aeo-042 그대로). true 면 부르지 않고 `startCheckout` 판정만 따른다.
  - 깨지는 `apps/web/**/__tests__/` 단위 시험(`sale-offer`·`unlock-checkout`·`start-checkout`·`paid-sale-gate`·`offer-area-pages`·`en-paywall-pages`·`unlock-report-en-sale`·`match-cta-price` 등)을 새 판정으로 고친다. 스위치를 켠 판 기대값은 바꾸지 않는다.
- 명시적 제외 (non-goals): 스위치 판정 함수 자체(TASK-13), 2절 표(스위치를 켠 판)의 갈래와 가격, 결제 진행·실패·거절 표시, 인수 테스트, 체크리스트.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 스위치를 켠 판의 판매 TC 전부(009·010·011·019·020·024·025·032·033·034·040·042·047·049), seo-geo-aeo 의 en 유료 막기 인수 테스트(AC-seo-geo-aeo-042 포함), 앞 에픽 결제 진입 링크 테스트, 국내 결제 흐름.

## 3. 의존성

- 선행 task: TASK-0m(머지 게이트), TASK-0e(TC-global-launch-052 를 쓴 QA task), TASK-13(`isGlobalSalesOpen`), TASK-10(결제 화면·`unlockReport` 경로를 만든 task)
- 외부 자원·결정: ADR-0015 N절 상류 확인 요청(엑심베이 결제를 열기 전 판매 모양, 제안 (a) 지금 운영 그대로)의 답이 (b)(EU·영국 막기만 먼저 켬)면 TC-global-launch-052 의 DE·GB 기대값과 이 task 의 `salesOpen` false 갈래가 바뀐다. 답 전에는 (a) 다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch` 에서 TC-global-launch-052 의 테스트가 모두 통과한다(en `locale_closed`·결제 시작 `sale_unavailable`·저장소 0 행, ko 국내·KRW 판매, 엑심베이 행 0, `paidEntryOpenForLocale` 네 값).
- [ ] V2 [integration·widget]: 같은 실행과 `corepack pnpm test test/acceptance/global-launch` 에서 2절 회귀 목록의 TC 가 모두 통과한다. 결과 표를 PR 본문에 적는다.
- [ ] V3 [static]: `rg -n "isPaidSaleOpen\(|shouldOmitPaidOffer\(|paidCheckoutRejection\(" apps/web --glob '!**/__tests__/**'` 가 내는 호출 자리마다 ADR-0012 2절 경계(동적 페이지는 `isPaidSaleOpenFor`, 정적 페이지는 `paidEntryOpenForLocale`, `unlockReport` 는 `salesOpen` false 일 때만 `paidCheckoutRejection`)를 따르는지 PR 본문에 표로 적는다. `rg -n "globalLaunch" apps/web/server apps/web/app` 가 0 줄이다.
- [ ] V4 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 base 에 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- ADR-0012 2절이 정본이다. 사본은 `context/TASK-14.md`.
- 정적 페이지 결제 진입 자리는 main 쪽 에픽(ADR-0023·0027·0029)이 만든 것이라 epic root 가 main 을 담아야 보인다(TASK-0f V1). 자리 목록은 TASK-0f 구현 문서 N절을 쓴다.
- 남은 위험: 판매 스위치를 켜면 en 정적 페이지 결제 진입 링크가 EU·영국 손님에게도 보인다. 링크는 결제창을 열지 않고 결과·궁합·결제 화면이 결제 불가 안내를 보인다(ADR-0012 3절 Negative). 이 task 가 막을 일이 아니다.
