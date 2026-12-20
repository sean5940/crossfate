---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-0e
input-docs:
  - .planning/epics/epic-20261220/tasks/TASK-0e.md
  - .planning/epics/epic-20261220/context/TASK-0e.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0e 기대값이 바뀌는 앞 증분 시험 고침

## 판정 요약

- 만드는 것: ADR-0069 2.9 여섯 항목에 걸리는 앞 증분 인수 시험을 지우거나 고친다. 대신 판정하는 새 TC 는 epic-20261220 이 갖고 있다.
- 지금 판정할 것: 없다. task 의 기본 갈래를 그대로 따랐다.
  - 목록 밖 옛 동작 단언은 같은 규칙으로 고치고 PR 표에 「목록 밖」으로 적었다(시드 난수 import 경로).
  - `createSeededRandom` 은 새 경로 `@/test-support/seeded-random` 으로 바꿨다.
  - 골든(`__golden__`)은 건드리지 않았다.
- 남은 위험:
  - SVG 원통 패널 시험(svg-css-8-280ms·epic-20261119 계열)은 ADR 항목이 「three 장면」이라 손대지 않았다. TASK-2 가 SVG 판도 상자로 바꾸면 그쪽에서 깨질 수 있다.
  - `omikuji-draw/task1-draw-server` 의 확률표·발급 결과 대조는 옛 `drawOutcome` 을 기준으로 한다. TASK-1 이 발급을 새 열 단계로 바꾸면 그 task 가 함께 고쳐야 한다.
  - 무료 열기 대역은 `vi.mock` 이라 그 모듈을 읽지 않는 파일에서는 아무 효과가 없다. TASK-1 이 배선하기 전까지는 무해한 줄이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 유료 화면 시험은 지우지 않고 `FREE_OPEN` 을 거짓으로 둔 모듈 대역으로 범위를 줄인다(ADR-0069 2.9 항목 5 의 첫 갈래). 켠 갈래는 TC-019·020 이 본다.
- A2: 원통 산통 three 장면 디렉터리(`test/acceptance/three-js-bucket`)는 시험·지원 파일을 모두 지운다. `web-server.ts` 는 epic-20261220 브라우저 시험이 `launchChromium`·`THREE_MARKERS` 를 import 하므로 남기고 판 배정 인자만 뺀다.
- A3: 뽑기 이벤트 `grade` 허용 값은 옛 일곱 단계와 새 열 단계의 합집합으로 둔다. 옛 일곱 단계는 옛 기록 결과·공유 화면 이벤트가 계속 낸다.
- A4: 발급 응답을 통째로 견주는 `toEqual` 은 찾지 못했다. 칸별 단언뿐이라 `stickNo` 가 더해져도 깨지지 않으므로 그대로 둔다.
- A5: 흉 결과 본편 길 빼기 시험은 모두 옛 일곱 단계 시드 기록으로 돈다. 옛 판 동작이라 그대로 둔다(TC-017). 새 판은 TC-014 가 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 시드 난수 경로 | V5 충족 · 제품 코드 0 | 미사용(import 경로만 바꿈) | 해당 없음(시험 지원 경로 이동) | 테스트: 22개 파일 import 바꿈<br>주석 문체: 바꾼 주석 없음 |
| 2 무료 열기 대역 | V4 부분 · integration `aic-gate-verify --only open-to-unlock·epic-20261104` green | 미사용 | 해당 없음(대역 추가) | 테스트: 195개 파일에 대역 두 줄(5번에서 둘을 되돌려 193개)<br>주석 문체: 한 줄 한국어 설명 |
| 3 이벤트 허용 값 | V2 충족(`svg_control` 0건) · integration `--only epic-20261119·-i2·omikuji-draw-i5·-i6` green | 미사용 | 해당 없음 | 테스트: 네 파일 `ALLOWED_VALUES`<br>주석 문체: ADR 절을 단 한 줄 |
| 4 three 장면 시험 지움 | V3 충족(기록 칸 시험 삭제 없음) · `--only three-js-bucket` green | 미사용 | 해당 없음(삭제) | 테스트: 15개 파일 삭제, `web-server.ts` 판 배정 인자 뺌 |
| 5 동의 시험 되돌림 | 회귀 금지(분석 쿠키 동의) 유지 · `--only type-intro-pages-32·epic-20261102` green | 미사용 | red 확인: 대역을 넣은 판에서 type-intro-pages-32 TC-006 이 블롭 해시 차이로 실패 | 테스트: consent-banner·consent-withdraw 를 base 와 같게 되돌림 |

전체 게이트는 `aic-gate-verify run --base origin/epic/epic-20261220` 로 돌려 `GATE_VERIFY_RESULT=green` 을 받았다. 인수 시험은 게이트 밖이라 아래 파일이 든 디렉터리를 모두 `--only` 부분 게이트로 돌려 green 을 받았다(epic-20261220 디렉터리는 TASK-1·2 전이라 뺐다).

바꾼 시험 파일(이 task 의 커밋이 고쳤다):

- integration_test/acceptance/ad-mode-global-redo/tc008-pay-mode.test.ts
- integration_test/acceptance/ad-open-global/env.test.ts
- integration_test/acceptance/ad-open-global/task3-pay-mode.test.ts
- integration_test/acceptance/ad-open-global/task3-screens.test.ts
- integration_test/acceptance/age-limit-off/task2-checkout.test.ts
- integration_test/acceptance/e2-e3-54-23/env.test.ts
- integration_test/acceptance/e2-e3-54-23/task2-spec-doc.test.ts
- integration_test/acceptance/e2-e3-54-23/task2-type-stability.test.ts
- integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts
- integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts
- integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts
- integration_test/acceptance/epic-20261102/checkout-layout.test.ts
- integration_test/acceptance/epic-20261104/env.test.ts
- integration_test/acceptance/epic-20261104/task1-checkout.test.ts
- integration_test/acceptance/epic-20261104/task2-forms.test.ts
- integration_test/acceptance/epic-20261104/task22-preview-opacity.test.ts
- integration_test/acceptance/epic-20261104/task3-pastel.test.ts
- integration_test/acceptance/epic-20261104/task5-entry.test.ts
- integration_test/acceptance/epic-20261104/task5-result.test.ts
- integration_test/acceptance/epic-20261104/task6-copy-all.test.ts
- integration_test/acceptance/epic-20261104/task6-loading.test.ts
- integration_test/acceptance/fortune-calendar/date-course.test.ts
- integration_test/acceptance/fortune-calendar/group-all-left.test.ts
- integration_test/acceptance/fortune-calendar/group-confirm-before-removal.test.ts
- integration_test/acceptance/fortune-calendar/group-create.test.ts
- integration_test/acceptance/fortune-calendar/group-creator-left.test.ts
- integration_test/acceptance/fortune-calendar/group-deep-leak-guard.test.ts
- integration_test/acceptance/fortune-calendar/group-deep-viewer-scope.test.ts
- integration_test/acceptance/fortune-calendar/group-deep-year-tips.test.ts
- integration_test/acceptance/fortune-calendar/group-delete.test.ts
- integration_test/acceptance/fortune-calendar/group-device-notice.test.ts
- integration_test/acceptance/fortune-calendar/group-full-members.test.ts
- integration_test/acceptance/fortune-calendar/group-join.test.ts
- integration_test/acceptance/fortune-calendar/group-late-join-share.test.ts
- integration_test/acceptance/fortune-calendar/group-leave.test.ts
- integration_test/acceptance/fortune-calendar/group-new-year-buy.test.ts
- integration_test/acceptance/fortune-calendar/group-non-korean-redirect.test.ts
- integration_test/acceptance/fortune-calendar/group-non-member-view.test.ts
- integration_test/acceptance/fortune-calendar/group-peer-cards.test.ts
- integration_test/acceptance/fortune-calendar/group-pre-open-refund.test.ts
- integration_test/acceptance/fortune-calendar/group-privacy-address.test.ts
- integration_test/acceptance/fortune-calendar/group-request-idempotent.test.ts
- integration_test/acceptance/fortune-calendar/group-simple-year-line.test.ts
- integration_test/acceptance/fortune-calendar/group-solo-invite.test.ts
- integration_test/acceptance/fortune-calendar/group-solo-no-buy.test.ts
- integration_test/acceptance/fortune-calendar/group-zero-members.test.ts
- integration_test/acceptance/fortune-calendar/home-screen-notice.test.ts
- integration_test/acceptance/fortune-calendar/kept-after-delete.test.ts
- integration_test/acceptance/fortune-calendar/kept-after-leave-confirmed.test.ts
- integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts
- integration_test/acceptance/fortune-calendar/kept-all-left.test.ts
- integration_test/acceptance/fortune-calendar/kept-leave-peer-removed.test.ts
- integration_test/acceptance/fortune-calendar/kept-left-peer-removed.test.ts
- integration_test/acceptance/fortune-calendar/kept-peer-removed.test.ts
- integration_test/acceptance/fortune-calendar/kept-unopened-deleted.test.ts
- integration_test/acceptance/fortune-calendar/lotto-copy-ban.test.ts
- integration_test/acceptance/fortune-calendar/lotto-stable.test.ts
- integration_test/acceptance/fortune-calendar/luck-deep-kept.test.ts
- integration_test/acceptance/fortune-calendar/next-change-notice.test.ts
- integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts
- integration_test/acceptance/fortune-calendar/period-return-notice.test.ts
- integration_test/acceptance/fortune-calendar/refunded-hidden.test.ts
- integration_test/acceptance/fortune-calendar/result-delete-member.test.ts
- integration_test/acceptance/fortune-calendar/result-group-links.test.ts
- integration_test/acceptance/fortune-calendar/sub-axes-real-source.test.ts
- integration_test/acceptance/fortune-calendar/support-observe-keys.test.ts
- integration_test/acceptance/fortune-calendar/support-render.test.ts
- integration_test/acceptance/fortune-calendar/support-stubs.test.ts
- integration_test/acceptance/fortune-calendar/week-boundary.test.ts
- integration_test/acceptance/fortune-calendar/week-buy-state.test.ts
- integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts
- integration_test/acceptance/fortune-calendar/week-free-line.test.ts
- integration_test/acceptance/fortune-calendar/week-leak-guard.test.ts
- integration_test/acceptance/fortune-calendar/week-open-sessions.test.ts
- integration_test/acceptance/fortune-calendar/week-past-weeks.test.ts
- integration_test/acceptance/fortune-calendar/week-pre-open-refund.test.ts
- integration_test/acceptance/fortune-calendar/week-purchase-scope.test.ts
- integration_test/acceptance/fortune-calendar/week-restart-stores.test.ts
- integration_test/acceptance/fortune-calendar/week-start-purchase.test.ts
- integration_test/acceptance/fortune-calendar/weekly-view-privacy.test.ts
- integration_test/acceptance/fortune-calendar/weekly-view-record.test.ts
- integration_test/acceptance/fortune-calendar/weekly-view-skip.test.ts
- integration_test/acceptance/fortune-calendar/year-boundary.test.ts
- integration_test/acceptance/fortune-calendar/year-fortune-line.test.ts
- integration_test/acceptance/fortune-calendar/year-match-line.test.ts
- integration_test/acceptance/fortune-calendar/year-past-years.test.ts
- integration_test/acceptance/fortune-calendar/year-pre-open-refund.test.ts
- integration_test/acceptance/fortune-calendar/year-start-purchase.test.ts
- integration_test/acceptance/global-launch/checkout-price.test.ts
- integration_test/acceptance/global-launch/english-pages.test.ts
- integration_test/acceptance/global-launch/env.test.ts
- integration_test/acceptance/global-launch/eu-uk-block.test.ts
- integration_test/acceptance/global-launch/legal-en.test.ts
- integration_test/acceptance/global-launch/offer-area.test.ts
- integration_test/acceptance/global-launch/sales-closed.test.ts
- integration_test/acceptance/global-launch/start-checkout.test.ts
- integration_test/acceptance/global-launch/start-outcome.test.ts
- integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts
- integration_test/acceptance/open-to-unlock/guarded-routes.test.ts
- integration_test/acceptance/open-to-unlock/match-paid-items.test.ts
- integration_test/acceptance/open-to-unlock/open-report-failure.test.ts
- integration_test/acceptance/open-to-unlock/open-report-success.test.ts
- integration_test/acceptance/open-to-unlock/open-two-sessions.test.ts
- integration_test/acceptance/open-to-unlock/refund-run.test.ts
- integration_test/acceptance/open-to-unlock/report-pages.test.ts
- integration_test/acceptance/open-to-unlock/report-view.test.ts
- integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts
- integration_test/acceptance/seo-geo-aeo/paid-block.test.ts
- test/acceptance/ad-mode-global-redo/tc001-002-unavailable.test.tsx
- test/acceptance/ad-mode-global-redo/tc006-007-events.test.tsx
- test/acceptance/ad-open-global/env.test.tsx
- test/acceptance/ad-open-global/task2-events.test.tsx
- test/acceptance/ad-open-global/task2-panel.test.tsx
- test/acceptance/ad-open-global/task3-offer.test.tsx
- test/acceptance/age-limit-off/task1-ga4.test.tsx
- test/acceptance/auto-deploy-s6/env.test.tsx
- test/acceptance/auto-deploy-s6/task3-checkout.test.tsx
- test/acceptance/e2-e3-54-23/env.test.tsx
- test/acceptance/e2-e3-54-23/task7-baseline-green.test.tsx
- test/acceptance/e2-e3-54-23/task7-ga4-script-failure.test.tsx
- test/acceptance/e2-e3-54-23/task7-result-flow.test.tsx
- test/acceptance/epic-20261102/checkout-events.test.tsx
- test/acceptance/epic-20261102/env.test.tsx
- test/acceptance/epic-20261102/ga4-privacy.test.tsx
- test/acceptance/epic-20261102/golden-changed.test.tsx
- test/acceptance/epic-20261102/golden-unchanged.test.tsx
- test/acceptance/epic-20261102/notice-fold.test.tsx
- test/acceptance/epic-20261104/env.test.tsx
- test/acceptance/epic-20261104/task1-checkout-golden.test.tsx
- test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx
- test/acceptance/epic-20261104/task2-forms-golden.test.tsx
- test/acceptance/epic-20261104/task2-invite-events.test.tsx
- test/acceptance/epic-20261104/task5-match-share.test.tsx
- test/acceptance/epic-20261104/task5-result-widget.test.tsx
- test/acceptance/epic-20261104/task6-events.test.tsx
- test/acceptance/epic-20261115-2/share-group-box.test.tsx
- test/acceptance/epic-20261115-2/share-invite-box.test.tsx
- test/acceptance/epic-20261115-2/share-match-box.test.tsx
- test/acceptance/epic-20261115-2/share-result-box.test.tsx
- test/acceptance/epic-20261115-2/share-tag-events.test.tsx
- test/acceptance/epic-20261115-i2/checkout-view.test.tsx
- test/acceptance/epic-20261115-i2/env.test.tsx
- test/acceptance/epic-20261115-i2/purchase-click.test.tsx
- test/acceptance/epic-20261115-i2/trait-feedback.test.tsx
- test/acceptance/epic-20261116-i2/env.test.tsx
- test/acceptance/epic-20261116-i2/reaction-view-events.test.tsx
- test/acceptance/epic-20261116-i2/result-checkout-events.test.tsx
- test/acceptance/epic-20261116-i3/calc-start.test.tsx
- test/acceptance/epic-20261116-i3/env.test.tsx
- test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx
- test/acceptance/epic-20261116-i4/env.test.tsx
- test/acceptance/epic-20261116-i4/events.test.tsx
- test/acceptance/epic-20261116/env.test.tsx
- test/acceptance/epic-20261116/result-checkout-events.test.tsx
- test/acceptance/epic-20261116/trait-feedback-variant.test.tsx
- test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx
- test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx
- test/acceptance/epic-20261119-i3/tc-005-daily-limit.test.ts
- test/acceptance/epic-20261119-i3/tc-007-effects-order.test.tsx
- test/acceptance/epic-20261119/tc-004-007-008-odds-gauge.test.ts
- test/acceptance/epic-20261119/tc-012-draw-event.test.tsx
- test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx
- test/acceptance/epic-20261122/events-match-checkout.test.tsx
- test/acceptance/epic-20261122/events-result.test.tsx
- test/acceptance/epic-20261122/share-image.test.ts
- test/acceptance/epic-20261122/slot-and-tokens.test.ts
- test/acceptance/epic-20261122/type-art-slot.test.tsx
- test/acceptance/epic-20261122/type-art-urls.test.ts
- test/acceptance/fortune-calendar/checkout-screens.test.tsx
- test/acceptance/fortune-calendar/golden-closed-phase.test.tsx
- test/acceptance/fortune-calendar/golden-non-korean.test.tsx
- test/acceptance/fortune-calendar/group-action-busy.test.tsx
- test/acceptance/fortune-calendar/group-action-failure.test.tsx
- test/acceptance/fortune-calendar/group-confirm-dialog.test.tsx
- test/acceptance/fortune-calendar/group-confirm-last-member.test.tsx
- test/acceptance/fortune-calendar/group-create-area.test.tsx
- test/acceptance/fortune-calendar/period-open-area.test.tsx
- test/acceptance/global-launch/checkout-eu-rejected.test.tsx
- test/acceptance/global-launch/checkout-failure.test.tsx
- test/acceptance/global-launch/checkout-progress.test.tsx
- test/acceptance/omikuji-draw-i3/support/helpers.ts
- test/acceptance/omikuji-draw-i3/task1-server.test.ts
- test/acceptance/omikuji-draw-i3/task1-sound.test.tsx
- test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx
- test/acceptance/omikuji-draw-i3/task2-result-server.test.ts
- test/acceptance/omikuji-draw-i4/task3-events.test.tsx
- test/acceptance/omikuji-draw-i4/task3-sound.test.tsx
- test/acceptance/omikuji-draw-i5/task1-events.test.tsx
- test/acceptance/omikuji-draw-i5/task2-draw-event.test.tsx
- test/acceptance/omikuji-draw-i5/task2-sound.test.tsx
- test/acceptance/omikuji-draw-i6/task1-draw-event.test.tsx
- test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx
- test/acceptance/omikuji-draw-i6/task1-sound.test.tsx
- test/acceptance/omikuji-draw/task1-draw-panel.test.tsx
- test/acceptance/open-to-unlock/anyone-notice.test.tsx
- test/acceptance/open-to-unlock/checkout-block.test.tsx
- test/acceptance/open-to-unlock/checkout-screen.test.tsx
- test/acceptance/open-to-unlock/contract-screen.test.tsx
- test/acceptance/open-to-unlock/open-flow.test.tsx
- test/acceptance/open-to-unlock/open-match-paid.test.tsx
- test/acceptance/open-to-unlock/open-states.test.tsx
- test/acceptance/open-to-unlock/report-area.test.tsx
- test/acceptance/result-expectation-gap-2/env.test.tsx
- test/acceptance/result-expectation-gap-2/events.test.tsx
- test/acceptance/result-expectation-gap-2/folded-out-chunks.test.ts
- test/acceptance/result-expectation-gap-2/paid-slot-entry.test.ts
- test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts
- test/acceptance/result-expectation-gap-2/service-name-line.test.ts
- test/acceptance/result-expectation-gap/paid-slot-golden.test.ts
- test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx
- test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx
- test/acceptance/seo-geo-aeo/guide-components.test.tsx
- test/acceptance/three-js-bucket/web-server.ts
- test/acceptance/type-intro-pages-32/env.test.tsx
- test/acceptance/type-intro-pages-32/task1-events.test.tsx
- test/acceptance/type-intro-pages-32/task1-prior-events.test.tsx

## N. Notes

- 지운 시험과 대신 판정하는 TC:
  - tc-001 handover → TC-001
  - tc-002 initial-js → TC-007
  - tc-003 mobile-lcp → 대체 없음(원통 장면 실험실 측정)
  - tc-004 fallback → TC-004
  - tc-005 no-three-contexts → TC-007
  - tc-006 arm-split → TC-006
  - tc-007 render-events → TC-006
  - tc-008 sensor-disclaimer → TC-003
  - tc-009 svg-only → TC-006
  - tc-010 warmup-fps → TC-005
