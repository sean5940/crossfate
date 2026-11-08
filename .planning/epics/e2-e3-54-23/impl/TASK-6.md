<!-- template: impl/v1.0 -->
---
doc-type: impl
epic-key: e2-e3-54-23
task-id: TASK-6
created: 2026-11-08
status: blocked
base: origin/epic/e2-e3-54-23 (54dc6d89)
---

# TASK-6 구현 문서: 시기 특징 다음 luck-deep 글자 링크 진입

## 판정 요약

**CR/blocked 판정: 사람 판단이 필요하다(needs_human).** 구현은 끝냈고 CIC-0001 게이트 다섯은 green 이다. 다만 TC-e2-e3-54-23-017 의 목적지 단언 하나는 Source 에서 만족할 수 없다.

- 만든 것: 진입 문구 사전(`i18n/result-timing.json`)과 `luckDeepEntryLabel`, 목적지 함수 `luckDeepCheckoutTarget`(유료 안내 자리 구매 버튼과 공유), 글자 링크 `LuckDeepEntry`, 판정 `luckDeepEntryShownFor`, `luckDeepEntryShown` 필수 칸, 결과 페이지 두 문맥 배치, 시험 진입점 `followLuckDeepEntryForTest`.
- 지금 판정할 것(ADR·task 와 다르게 가는 결정):
  1. **진입 목적지를 결제 폼과 같게 만들 수 없다.** TC-017 은 진입 목적지가 `ux.result_expectation_gap.01.paid_checkout_entry` 의 목적지와 같고 `luckDeepCheckoutTarget(locale, resultId)` 와도 같기를 요구한다. 그런데 그 Key 는 결과 페이지 안 결제 구획의 결제 폼(`CheckoutForm` 의 `<form>`)에 붙어 있다. 그 폼은 서버 액션 `unlockReport` 로 제출하고 동의 체크(`consent`)가 있어야 결제창을 연다(`apps/web/app/actions.ts:123`, `apps/web/components/premium/CheckoutForm.tsx:317`). ADR-0027 2.4 는 따로 된 결제 화면(`checkoutScreenElement`)을 가정했으나 Source 에 없다(TASK-0a 대응표 13행, 판정 요약 3). 그래서 두 길 모두 막힌다.
     - 링크(`#paywall`)로 두면 폼과 목적지가 다르다(지금 구현).
     - 같은 폼(같은 action·숨은 칸)을 하나 더 그리면 동의 칸 없이 제출돼 결제가 열리지 않는 죽은 버튼이 된다. 렌더된 `action` 값은 서버 액션 참조라 순수 함수 `luckDeepCheckoutTarget` 이 낼 수 없어 `reachesTarget` 단언도 맞출 수 없다.
     - 그래서 링크로 구현했다. 목적지는 유료 안내 자리 구매 버튼(`OfferArea` 의 `checkoutHref`)이 쓰던 `offerCheckoutHref` 와 같은 함수다. 결제 구획이 있으면 `#paywall`, 성별 고르기만 있으면 `#gender-pick`, 둘 다 없으면 생년월일 입력 화면이다.
     - 정할 것: (가) TC-017 의 비교 대상을 결제 폼 대신 「결제 구획을 가리키는 같은 페이지 앵커」나 `luckDeepCheckoutTarget` 하나로 바꾸는 테스트 계획 수정, (나) 따로 된 luck-deep 결제 화면 route 를 만드는 설계 변경. 둘 다 S3 결정이다.
  2. **영어 판매 열림 문맥의 목적지.** TC-017 의 en 판매 열림은 `isPaidSaleOpen` 만 모듈 대체한다. 결과 페이지의 유료 안내 자리 판정 `shouldOmitPaidOffer` 는 같은 모듈 안에서 원래 판정을 불러 en 에서 결제 구획을 그리지 않는다. 그래서 진입은 `/en/birth` 를 가리키고 `luckDeepCheckoutTarget("en", id)` 기본값(`#paywall`)과 다르다. 1번이 정해지면 같이 풀린다.
  3. **결과 페이지 HTML 골든 두 건을 다시 뽑아야 한다.** `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010)와 `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025)는 결과 페이지 HTML 전체를 스냅숏으로 견준다. 차이는 이 task 가 더한 진입 링크 한 줄뿐이다(아래 6절). QA 소유 경로라 고치지 않았다.
  4. **진입 문구의 가격은 상품표 가격 표기에서 괄호 덧말을 뗀 값이다.** 상품표 가격 표기는 `1,000원 (부가세 포함)` 이고 화면 명세·TC 는 `(1,000원)` 이다. `luckDeepEntryLabel` 이 끝 괄호 덧말을 떼고 넣는다. 해외 접속 가격은 결제 구획·성별 고르기와 같은 판매 제안(`withOfferProduct`)의 표기를 쓴다.
  5. **반응 묶음의 안쪽 상자를 걷었다.** TC-017·019 는 진입(사지 않은 결과)이나 시기 항목(산 결과)이 `reaction_list` 의 마지막 자식이기를 요구한다. 예전에는 항목들이 안쪽 `div` 에 싸여 있어 마지막 자식이 그 상자였다. 상자를 걷고 `section` 을 세로 flex(`gap-3`)로 바꿨다. 제목 아래 16px·항목 사이 12px 간격은 그대로다.
  6. **ADR 식이 보지 않는 두 상태에서도 진입이 보인다(리뷰 지적, 고치지 않음).** (가) 판매 불가 접속(EU·영국)은 결제 구획·성별 고르기가 모두 없어 진입이 상품표 가격(1,000원)을 단 채 생년월일 입력 화면으로 간다. (나) 결제 확인 대기(`reportView.kind === "unconfirmed"`)는 `purchased` 가 거짓이라 진입이 보인다. 둘 다 ADR-0027 2.3 식 `!purchased && isPaidSaleOpen(locale)` 그대로라 구현에서 비켜 가지 않았다. `&& !offerUnavailable`·`&& reportView.kind === "unchanged"` 를 더할지는 1번과 함께 S3 에서 정한다. 더하면 골든도 다시 본다.
- 미결 사안: 1·2·3·6번.

## 1. 가정·전제

- `luckDeepEntryShown` 은 ADR-0027 2.3 식에 해외 판매 스위치 인자를 더한 `!purchased && isPaidSaleOpen(locale, globalLaunch)` 다(TASK-0a 판정 3 (b)). `purchased` 는 결과 페이지가 이미 쓰는 luck-deep 결제 확인 여부(`getReportView` 가 `pre_open`·`opened`)다. match-deep 만 산 결과는 진입이 보인다.
- 판매가 열렸지만 결제 구획을 그리지 않는 결과(성별 없이 만든 남의 결과)도 ADR 식대로 진입을 보이고 목적지는 기존 구매 버튼과 같은 생년월일 입력 화면이다.
- 판매 불가 접속(EU·영국)도 ADR 식에는 접속 나라가 없어 진입이 보인다. 목적지는 결제 구획이 없어 생년월일 입력 화면이다.
- 진입은 서버에서 만든 요소를 `ReactionList`(클라이언트)의 `afterTiming` 으로 넘긴다. `next/link` 의 `Link` 라 직렬화된다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/i18n/result-timing.json` | 새 파일. 진입 문구 ko·en |
| `apps/web/components/result-layout/timing-messages.ts` | 스텁 몸체 채움 |
| `apps/web/components/result-layout/luck-deep-checkout-target.ts` | `offerCheckoutHref` 로 목적지를 내고 `luckDeepCheckoutHref` 더함 |
| `apps/web/components/result-layout/LuckDeepEntry.tsx` | 글자 링크 |
| `apps/web/components/result-layout/ResultBody.tsx` | `luckDeepEntry` prop, 두 문맥 배치 |
| `apps/web/components/reactions/ReactionList.tsx` | 안쪽 상자 걷고 `afterTiming` 을 마지막 자식으로 |
| `apps/web/server/result-view/assemble.ts` | `luckDeepEntryShown` 필수 칸, `luckDeepEntryShownFor` |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 판정·목적지·문구를 잇고 구매 버튼도 같은 목적지 함수를 씀 |
| `apps/web/test-support/luck-deep-entry-flow.ts` | `followLuckDeepEntryForTest` |
| 시험 3파일 | `assemble.test.ts`·`ResultBody.test.tsx` 고침, `LuckDeepEntry.test.tsx` 새 파일 |

## 3. Commit 로드맵

| batch | 내용 | 파일 | 검증 |
|---|---|---|---|
| 1 | 진입 문구·목적지·진입 요소·판정과 배치 | 2절 전부 | 래퍼 `--only` 와 전체 게이트 |

## 4. 검증 매핑

| V | 방법 | 결과 |
|---|---|---|
| V1 | `task6-luck-deep-entry.test.ts` TC-017 | red. 배치·문구·화살표·판매 닫힘은 맞고 목적지 비교 단언만 실패(판정 1·2) |
| V2 | 같은 파일 TC-019 | green |
| V3 | 래퍼 전체 게이트·`ui_lint`·Grep | green. 이 PR 파일에 걸린 `ui_lint` 위반 0, `luckDeepEntryShown?:` 0줄, 진입 글자 `text-sm`(14px) |
| V4 | 인수 시험 전체를 base 와 이름으로 대조 | base 통과 → head 실패 2건(골든 두 건, 판정 3). 인수 경로 diff 0줄 |

## 5. 리스크·트레이드오프

- 반응 묶음 DOM 이 한 단계 얕아졌다. 반응 묶음 안쪽 상자를 직접 찾는 시험은 인수·단위 모두 없었다(인수 전체 대조에서 반응 시험 green).
- 진입 링크가 `/birth` 를 가리키는 결과(결제 구획 없음)는 눌러도 결제가 아니라 새 결과 만들기로 간다. 기존 구매 버튼과 같은 동작이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · TC-019 green. V1 부분 충족 · TC-017 은 목적지 단언 6건만 red(ko 두 문맥은 결제 폼과 목적지가 다름, en 두 문맥은 결제 폼이 없고 기본 목적지와 다름). V3 충족 · `GATE_VERIFY_RESULT=green checks=5`, `ui_lint` 위반은 모두 이 PR 밖 파일(`page.tsx:425` 의 `CROSSFATE` 는 기존 줄). V4 · 인수 918건 base 908 통과 10 실패, head 907 통과 11 실패. base 통과 → head 실패는 TC-seo-geo-aeo-010·TC-fortune-calendar-025 두 건이고 둘 다 스냅숏 차이가 진입 `<a>` 한 줄뿐이다. TC-019 는 base 실패 → head 통과. 나머지 실패 8건(TASK-7 일곱·TC-epic-20261102-040)은 base 에서도 실패 | skip: worktree 라 graphify MCP 를 부르지 않았다. 공용 심볼 변경은 `ResultBodyModel.luckDeepEntryShown`·`assembleResultBody` 입력의 필수 전환(호출자는 결과 페이지와 시험 둘뿐, typecheck green)과 `ReactionList` DOM | 판별자: `luckDeepEntryShownFor` 의 `&&` 를 `\|\|` 로, `ReactionList` 에서 `afterTiming` 을 빼는 변이를 Edit 로 넣고 `--only` 로 돌리니 assemble 「사지 않았고 판매가 열린 언어 판에서만 참이다」와 ResultBody 「창작자 모델이면 진입이 반응 묶음의 마지막 자식이고…」 가 red. 되돌려 green | 테스트: apps/web/server/result-view/__tests__/assemble.test.ts ← V2·V3 — 케이스 2개 더함·리터럴 4곳 고침(필수 칸 명시) / 판정 순서 1(구매·판매 조합 7개)·나머지 1개는 칸 전달<br>테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V1·V2 — 케이스 3개 더함 / 화면 동작 3(창작자 마지막 자식, 다른 브라우저 시기 덩어리 안, 거짓이면 0개)<br>테스트: apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx ← V1·V3 — 케이스 7개 / null 빈값 1(가격 없음)·경계값 1(사전 밖 로캘)·화면 동작 2(링크 목적지, entry-link 클래스)·나머지 3개는 문구·목적지 직접 확인<br>테스트 이름: 새 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 결정 기록: 판정 1의 링크 선택은 ADR-0027 2.4 「기존 진입이 링크면 a href, 폼이면 같은 폼 동작과 같은 숨은 칸」 가운데 폼 갈래를 따르지 않은 것이다. 폼 갈래를 따르면 동의 없는 결제 폼이 하나 더 생겨 2.4 의 「누르면 결제 화면이 열린다」가 깨진다.
- 골든 탐침: 두 골든 파일(`test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html`)은 모두 결과를 만들지 않은 브라우저 문맥이라 반응 묶음이 없다(골든 안 `reaction_list` 0건). 기대 HTML 과 실제 HTML 의 차이는 `timing_block` 안 `<a data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry" …>10년 단위 인생 흐름 상세 보기 (1,000원)</a>` 한 줄이다(fortune-calendar 골든은 결제 구획이 없어 `href="/birth"`). 한국어 밖 언어 골든은 판매가 닫혀 진입이 없고 그대로 통과한다. 다시 뽑는 일은 QA 시험 수정 몫이다.
