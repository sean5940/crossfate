<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/tasks/TASK-1.md
related:
  - .planning/epics/epic-20261220/context/TASK-1.md
  - .planning/epics/epic-20261220/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 쪽지 발급·문구 풀·결과 화면 두 판·무료 열기

## 판정 요약

- 만드는 것: 쪽지 발급(세 저장소), 열 등급 문구 풀과 등급 그림, 결과 화면 쪽지 판, 유료 자리 무료 열기다.
- 기본 갈래 1(공유 미리보기 그림): 새 등급 공유 미리보기는 옛 PNG 한 장(`/omikuji/og/v1/botong-1.png`)을 공통으로 쓴다. 공통 그림이 코드에 없어 가장 중립인 「보통」 1번을 골랐다.
- 기본 갈래 2(`loadResultView` 이름): 옛 인수 시험이 옛 꼴 `loadResultView(token, day, n, deps)` 를 부른다. 그래서 같은 이름에 두 꼴을 둔다. 첫 인자가 저장소면 ADR 꼴(`ResultView` 를 돌려주고 읽기만 한다)이다.
- 기본 갈래 3(목록 밖 유료 자리): task 기본 갈래대로 목록 밖에서 찾은 자리에도 무료 열기를 건다. 찾은 자리는 N절에 적는다.
- 기본 갈래 4(결제 화면 주소): 리포트 주소를 정할 수 없으면 첫 화면(`/ko`)으로 307 한다.
- 시험 수정 요청 1(TC-011): 인수 시험이 클라이언트 청크에 Rapier 표지가 1곳 이상이라고 전제한다. 장면은 다음 task(상자 장면) 몫이라 이 task 에서는 0곳이다. 계획 원문(`context/TASK-0d.md` TC-011 관측)은 「세 곳 모두 0곳」만 본다. 그 전제 한 줄만 빼는 탐침에서 TC 11개가 모두 green 이었다.
- 시험 수정 요청 2(앞 에픽 골든): `test/acceptance/seo-geo-aeo/__golden__/private-*.ko.html` 이 무료 열기 리포트 렌더(`ux.epic_20261220.03.*`)로 바뀌어 red 다. 이 런타임은 `vitest -u` 실행을 거절해 다시 뽑지 못했다. 손으로 고치지 않았다.
- 남은 위험: TC-001·004~009 는 상자 장면 task 몫이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 368f0844 | V3 충족(분포·replay·회차 상한). V4 충족(시드 난수 0줄, TC-011 소스 단언 green) | 미실행 | 미실행(이전 세션 기록 없음) | 테스트: `apps/web/server/omikuji/__tests__/slip-draw.test.ts`(새, 확률표 합 10000·1만 번 카이제곱·replay)·`slip-store.test.ts`(새, 세 저장소 발급·두 표 회차 합 3 상한·130일 지우기)<br>바꾼 기존 시험: `handle-draw.test.ts`·`omikuji-three-js-bucket.test.ts`·`share-store.test.ts`·`apps/web/test-support/__tests__/adr-0069-exports.test.ts`(새 발급 꼴에 맞춤) |
| d0226743 | V3 충족(무료 열기 판정·결제 시작 `free_open` 거절) | 미실행 | 미실행 | 테스트: `apps/web/server/paid-sale/__tests__/free-open-reject.test.ts`(새)<br>바꾼 기존 시험(무료 열기를 끈 대역으로 옛 유료 흐름을 본다): `apps/web/app/__tests__/unlock-report-en-sale.test.ts`·`apps/web/server/fortune-calendar/period-actions.test.ts`·`period-checkout.test.ts`·`apps/web/server/global-launch/__tests__/start-checkout.test.ts`·`unlock-checkout.test.ts`·`apps/web/test-support/__tests__/epic-20261104-checkout.test.ts`·`paid-entry-flow.test.ts` |
| a0fbc2bc | V3 충족(번호 1~100 전부 출현). V5 충족(옛 기록 열기에서 `omikuji_draws` 쓰기 0) | 미실행 | 미실행 | 테스트: `slip-draw.test.ts`·`slip-store.test.ts` 넓힘(「옛 기록 결과 열기(D1)」) |
| adf4728d | V1 일부(TC-012·013·014 green) | 미실행 | 미실행 | 바꾼 기존 시험(결과 화면 이벤트 허용 값에 열 등급): `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`·`events-omikuji-i2.test.ts` |
| c20fb1d2 | V1 일부(TC-015~020 green). V6 대체 확인(인수 TC-019·020 의 `.next/static` 검사, `cf:build` 는 런타임 거절). V7 미확인 | 미실행 | 미실행 | 테스트(새): `apps/web/components/paid-sale/__tests__/free-open-purchase-slots.test.tsx`·`free-open-report.test.tsx`·`apps/web/components/payment/__tests__/portone-loader.test.ts`·`apps/web/server/fortune-calendar/period-deep-view-free-open.test.ts`·`apps/web/server/paid-sale/__tests__/checkout-redirect.test.ts`·`free-open-report.test.ts`<br>바꾼 기존 시험(무료 열기를 끈 대역 또는 포트원 불러오기 대역): `apps/web/components/fortune-calendar/__tests__/deep-pieces.test.tsx`·`group-deep-area.test.tsx`·`group-tips-area.test.tsx`·`kept-deep-panel.test.tsx`·`period-checkout-minor-notice.test.tsx`·`period-checkout-screen.test.tsx`·`period-deep-area.test.tsx`·`pre-open-block.test.tsx`·`apps/web/components/global-launch/__tests__/checkout-pay-flow-tracking.test.tsx`·`checkout-pay-flow.test.tsx`·`en-paywall-buyer-fields.test.tsx`·`en-paywall-pages.test.tsx`·`offer-area-pages.test.tsx`·`payment-window.test.ts`·`sale-screens-sales-open.test.tsx`·`usd-reference-pages.test.tsx`·`apps/web/components/open-step/__tests__/checkout-block-slots.test.tsx`·`notice-contrast.test.ts`·`open-step-report-locale.test.tsx`·`premium-screens.test.ts`·`apps/web/components/premium/__tests__/CheckoutForm.redirect.test.tsx`·`checkout-initial-phase.test.ts`·`checkout-wiring.test.tsx`·`sale-checkout-form.test.tsx`·`apps/web/server/fortune-calendar/match-page-week-gate.test.ts`·`match-week-view.test.ts`·`period-deep-view.test.ts`·`result-year-view.test.ts`·`apps/web/server/groups/__tests__/group-deep-view.test.ts`·`group-view.test.ts`·`kept-view.test.ts` |
| 재개 확인 | V2 충족: `aic-gate-verify run --base origin/epic/epic-20261220` 이 `GATE_VERIFY_RESULT=green checks=4 sha=c20fb1d2`. V1: `aic-tc-preview` 가 TC-011 하나만 red. V7 충족: `aic-ui-lint apps/web` 출력 0줄 | - | - | 결정 기록(TC-011): Rapier 표지 ≥ 1 전제 한 줄(`seeded-random.test.ts` 83행)을 빼는 임시 탐침에서 `TC_PREVIEW=green tcs=11`. 계획 원문은 `context/TASK-0d.md` TC-011 관측 「세 곳 모두 0곳」. 탐침은 되돌렸다.<br>결정 기록(앞 에픽 골든): `test/acceptance/seo-geo-aeo/golden-private.test.ts` 만 red(같은 묶음의 `golden-body-text`·`fortune-calendar/golden-closed-phase`·`golden-non-korean` 은 green). 스냅숏 비교만 빼는 탐침에서 나머지 단언(체계 비교가 접힘 안)이 green. diff 는 결과 화면 무료 열기 리포트(`ux.epic_20261220.03.*`)가 펼쳐진 것이다. 탐침은 되돌렸다. |
| 리뷰 반영 | V3 유지: 쪽지 표에 `issued_at` 인덱스를 더했다(새 발급마다 도는 130일 지우기가 표 전체를 훑지 않게). 0013 은 `origin/main` 에 없어 운영에 적용되지 않았으므로 새 번호 대신 0013 안에 넣었다. 공유 화면 페이지의 겹친 문서 주석을 제 함수 위로 옮겼다 | 미실행 | 미실행 | 바꾼 시험 없음. 게이트로 다시 확인 |

- 결정 기록 (2026-12-21, 하네스): `test/acceptance/epic-20261220/seeded-random.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-3(PR #1014)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-3 -->

## N. 구현 중 확인

- 같은 요청 키 replay 는 쪽지 표를 먼저 보고 없으면 옛 표를 본다(`handle-draw.ts`). 어느 표든 처음 행을 돌려준다.
- 결제 시작 거절 문구는 새 키를 만들지 않고 `ui.errors.payUnavailable` 을 쓴다. 화면에서 결제 진입을 걷어 사람이 볼 일은 드물다.
- 결과 화면 이벤트(공유·본편 길·공유 페이지)의 허용 값 표에 열 등급을 더했다. 이것이 없으면 쪽지 판 이벤트가 버려진다. `omikuji_draw` 의 허용 값 표는 뽑기 화면 task 몫으로 남겼다.
- 결제 화면 307 은 `next.config.ts` 의 `beforeFiles` 다시 쓰기로 라우트 핸들러에 보낸다. 결제 화면 page 는 `loading.tsx` 아래라 page 안 `redirect()` 는 200 으로 흘러 나간다.
- 포트원 브라우저 SDK npm 패키지를 번들에서 뺐다. 결제를 다시 켜면 `components/payment/portone-loader.ts` 가 같은 CDN 스크립트(`https://cdn.portone.io/v2/browser-sdk.js`)를 결제창을 열 때 붙인다. CSP 설정은 없다.
- 목록 밖에서 무료 열기를 건 유료 자리: `PaidNotice`, `PeriodCheckoutBlock`, `PreOpenBlock`, `OpenStepReport`, `CheckoutOpenStepBlock`, `GroupTipsArea`, `premium/StickyBuyBar`, `NotBoughtBlock`, `PurchaseGuideCard`, `kept-view`, `group-deep-view`, 결과 화면 궁합 안내 줄의 가격 조각.
- 손대지 않은 자리: `RewardUnlockScreen`(결제 화면에서만 그리고 307 이 막는다), `OfferArea`·`LockedMatchBody`·`RewardCard`(무료 판정에서 그 갈래로 가지 않는다).
- 성별 없이 만든 결과는 한국어면 올해 자세한 풀이를 대신 펼친다. 다른 언어는 펼칠 풀이가 없어 불러오기 오류 대신 성별 고르기만 둔다.
- `cf:build` 와 `vitest -u` 는 이 런타임이 거절했다. 클라이언트 번들의 포트원 0곳은 인수 시험 paid(TC-019·020)의 `.next/static` 검사로 확인했다.
