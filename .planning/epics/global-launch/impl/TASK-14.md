<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: global-launch
task-id: TASK-14
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-14.md
  - .planning/epics/global-launch/context/TASK-14.md
related:
  - .planning/epics/global-launch/impl/TASK-0f.md
supersedes: null
superseded-by: null
---

# Impl: TASK-14 판매 스위치 GLOBAL_SALES 가 꺼진 동안 판매 제안이 ADR-0021 언어 판정과 같게 하고 결제 진입 자리를 판매 제안 하나와 판매 스위치로 가른다

## 판정 요약

base 는 `origin/epic/global-launch` `849a4c20`(TASK-13 머지 뒤)이다. 무인 워커가 코드를 직접 읽고 고쳤다.

- 만드는 것: `resolveSaleOffer` 가 판매 스위치가 꺼졌을 때 ko 는 국내 KRW, en 은 `locale_closed` 를 낸다. `isPaidSaleOpenFor`·`paidEntryOpenForLocale` 스텁을 ADR-0012 6절대로 채운다. `getSaleContext` 의 `salesOpen` 을 `isGlobalSalesOpen()` 으로 바꾼다. `paid-sale-gate.ts` 세 함수는 스위치 인자를 걷어 ADR-0021(ko 만)으로 되돌린다. 결과·궁합 페이지는 판매 제안으로 유료 자리를 가르고 `OfferArea`·`Paywall` 은 `locale_closed` 면 아무것도 그리지 않는다. `unlockReport` 는 판매 스위치가 꺼졌을 때만 맨 앞에서 `paidCheckoutRejection` 을 부른다.
- 지금 판정할 것:
  - (a) 결과·궁합 페이지의 "유료 자리 빼기"는 `!isPaidSaleOpenFor` 가 아니라 `locale_closed`(그리고 한국어·영어 밖 언어)일 때만 참이다. `!isPaidSaleOpenFor` 로 빼면 스위치를 켠 EU·영국 접속의 결제 불가 안내(TC-024·025)가 사라진다. `isPaidSaleOpenFor` 는 결제 구획·성별 고르기를 그릴지(옛 `offerUnavailable`)에 쓴다. 판정 결과는 옛 `shouldOmitPaidOffer(locale, purchased, salesOpen)` 와 모든 조합에서 같다.
  - (b) 궁합 안내 줄 가격(`withOfferPrice`)은 `locale_closed` 면 사전 문장 그대로 둔다. 처음에는 판매 불가처럼 가격 조각을 뗐는데 en 결과 골든(TC-fortune-calendar-050·051)이 빨개졌다. ADR-0012 2절이 스위치 끈 판을 "지금 운영 동작 그대로"라고 정해서 문장을 바꾸지 않았다.
  - (c) `unlockReport` 는 판매 맥락을 영어 요청에서만 미리 읽는다. 한국어는 ADR-0021 에서 늘 열려 있어 `paidCheckoutRejection` 이 거절하지 않고 그 밖의 언어(`ja` 등)는 판매 맥락이 없어 거절된다. 한국어 기간 상품 결제 시작이 요청 헤더를 읽지 않게 하려는 것이다.
  - (d) 결과 페이지 `unknownAccessOffer` 는 `saleContext.salesOpen` 을 그대로 읽는다. 나라 모름 ko 는 스위치를 끄든 켜든 판매 제안이 똑같이 국내 KRW 라 판매 제안만으로는 가를 수 없다. 이 칸은 TASK-0f 가 `globalLaunch` 에서 이름을 바꾼 판매 스위치 칸이다.
  - (e) 정적 페이지 결제 진입 자리는 이 base 에 `isPaidSaleOpen` 류를 부르는 곳이 없다(TASK-0f 구현 문서 N.1). 그래서 `paidEntryOpenForLocale` 의 운영 호출부는 아직 없다. 함수는 TC-052 와 단위 시험이 지킨다.
- 남은 위험: 판매 스위치를 켠 배포에서 en 정적 페이지 결제 진입 링크가 EU·영국 손님에게도 보인다(task N절, 이 task 범위 밖).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- ADR-0015 N절 상류 확인 요청의 답이 없어 (a) 지금 운영 그대로를 따른다(task 3절).
- base 의 해외 원화(KG이니시스 2,900원)·`OVERSEAS_SALES` 갈래는 스위치를 켠 판의 표라 건드리지 않는다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/server/global-launch/sale-offer.ts` | `resolveSaleOffer` 스위치 끈 갈래, `isPaidSaleOpenFor`·`paidEntryOpenForLocale` 몸체, `isLocaleClosedOffer` 추가, `withOfferPrice` 의 `locale_closed` 갈래 |
| `apps/web/server/global-launch/access-country-source.ts` | `salesOpen: isGlobalSalesOpen()` |
| `apps/web/server/paid-sale/paid-sale-gate.ts` | 스위치 인자 제거(ADR-0021) |
| `apps/web/app/[locale]/result/[id]/page.tsx`·`match/[id]/page.tsx` | `shouldOmitPaidOffer` 대신 판매 제안·`isPaidSaleOpenFor` |
| `apps/web/components/global-launch/OfferArea.tsx`·`apps/web/components/Paywall.tsx` | `locale_closed` 면 null |
| `apps/web/app/actions.ts` | `unlockReport` 맨 앞 거절을 판매 스위치가 꺼졌을 때만 |
| `apps/web/server/result-view/assemble.ts` | 주석 |
| 단위 시험 넷 | `sale-offer`·`match-cta-price`·`paid-sale-gate`·`unlock-report-en-sale` |

## 3. Commit 로드맵

한 커밋(판정·호출부·시험이 한 책임이라 나누면 중간 커밋의 게이트가 깨진다).

## 4. 검증 매핑

| V | 게이트 | 방법 |
|---|---|---|
| V1 | integration | `integration_test/acceptance/global-launch/sales-closed.test.ts` TC-052 두 시험 |
| V2 | integration·widget | CIC-0002 인수 시험 전체를 작업 판과 base 에서 돌려 testcase 이름으로 견줌 |
| V3 | static | 호출 자리 Grep 과 `globalLaunch` Grep |
| V4 | static | `gate_verify.sh` 와 CIC-0002 |

## 5. 리스크·트레이드오프

- `sale-offer.ts` 가 `paid-sale-gate.ts` 를 import 한다. `paid-sale-gate.ts` 는 `@/i18n/config` 만 읽어 클라이언트 번들(`Paywall`)에 실려도 괜찮다. 빌드 green 으로 확인했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `integration_test/acceptance/global-launch/sales-closed.test.ts` 2건 통과(base 에서 2건 모두 빨강). V2 충족 · CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance` 831건 중 829 통과 2 실패, 실패 둘(TC-global-launch-029, TC-epic-20261102-040)은 base `849a4c20` 에서도 같은 이름으로 빨강. V3 충족 · 호출 자리 표는 PR 본문, `globalLaunch` 는 `apps/web/server`·`apps/web/app` 에서 0줄. V4 충족 · `gate_verify.sh --base origin/epic/global-launch` 가 `GATE_VERIFY_RESULT=green checks=5` | skip: worktree 에서 graphify MCP 를 쓰지 않았다. 바꾼 export 의 호출부는 Grep 전수(`isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 비시험 호출은 `actions.ts` 한 곳, `getSaleContext` 는 두 페이지와 `actions.ts`)로 확인했다 | revert-to-red: `Paywall` 의 `locale_closed` 갈래를 임시로 무력화하자 TC-052 첫 시험이 "KR en luck-deep 결제 화면 결제 불가 안내 수: expected 1 to be +0" 으로 빨강. 되돌린 뒤 green. `resolveSaleOffer` 갈래는 base 에서 TC-052 가 빨갛던 것으로 갈음. 중간에 `withOfferPrice` 가 `locale_closed` 의 가격 조각을 떼던 판은 TC-fortune-calendar-050·051 골든을 깨뜨려 되돌렸다 | 테스트: `apps/web/server/global-launch/__tests__/sale-offer.test.ts` ← V1 — 케이스 표 두 줄 판정 바꿈, "판매 스위치가 꺼지면 한국어 화면은 %s 접속도 국내 KRW 로 판다" 5건·"판매 스위치가 꺼지면 영어 화면은 %s 접속도 locale_closed 로 팔지 않는다" 5건<br>`apps/web/server/paid-sale/__tests__/paid-sale-gate.test.ts` ← V1·V3 — "판매 스위치가 꺼진 정적 페이지 결제 진입은 ADR-0021 판정과 같고 켜면 en·ko 모두 연다", "판매 스위치를 켠 영어 화면은 판매 제안이 sell 일 때만 판다", "판매 스위치를 꺼도 한국어 화면은 EU·영국을 포함한 어느 나라에서도 판다", "결제 시작 거절은 스위치를 받지 않고 한국어만 지나간다"<br>`apps/web/server/global-launch/__tests__/match-cta-price.test.ts` ← V2 — "$label 은 사전 문장 그대로다"에 판매 스위치를 끈 US·DE 접속<br>`apps/web/app/__tests__/unlock-report-en-sale.test.ts` ← V1 — "판매 스위치를 끈 ${country} 접속 한국어 결제 시작은 거절 없이 국내 1,000원 결제창 값을 낸다"(DE·GB·US), 입력 이름 `globalLaunch` → `salesOpen`<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 스위치 끔 × 언어 × 나라 조합 = 케이스, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 회귀 비교용 base worktree `.worktrees/wt-global-launch-TASK-14-base`(detached `849a4c20`)를 남겼다. 무인 워커는 지우지 못한다.
