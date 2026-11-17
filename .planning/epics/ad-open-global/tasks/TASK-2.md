<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: ad-open-global
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-ad-open-global-005, REQ-ad-open-global-007, UX-ad-open-global-01, UX-ad-open-global-02]
tested-by: [TC-ad-open-global-004, TC-ad-open-global-007, TC-ad-open-global-009]
decided-by: [ADR-0037, UXDR-0030]
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/context/TASK-2.md
  - .planning/epics/ad-open-global/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 브라우저 광고 열기 흐름(GPT 보상형 드라이버·요청과 확인 대기·상태 리듀서·패널)과 광고 열기 컴포넌트 넷(결과 카드·상세 열기 화면·광고로 연 상세·새 열기 이벤트)을 만들고, 결과 화면 조립에 광고 카드 갈래와 네 지표 이벤트를 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-ad-open-global-005(광고 없음 대체 안내와 다시 시도), REQ-ad-open-global-007(네 이벤트를 정한 때와 매개변수로만), 화면 UX-ad-open-global-01·02 의 상태(default·loading·empty·error·offline·unlocked·opened·en)와 Key 열아홉. ADR-0037 2.2(조립·컴포넌트)·2.4·2.6·2.8·2.9. 원문 사본은 `context/TASK-2.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 컴포넌트 수준에서 「광고 보고 열기」 를 누르면 그때 GPT 를 불러와 광고를 띄우고, 닫힌 뒤 최대 20초 서버 확인을 기다리며, 확인 실패·끝까지 보지 않음·연결 끊김·광고 없음을 버튼 자리 안 문장과 「다시 시도」 로 보인다. 확인되면 결과 카드는 상세 화면으로, 상세 화면은 서버 다시 그리기로 넘어간다. 동의한 브라우저에서만 네 이벤트가 나간다. 실제 페이지에 놓는 일은 TASK-3 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/ad-unlock/rewarded-ad.ts`: `loadGpt`(한 번만 `async` script, 실패 false)·`gptRewardedAdDriver`(2.4 다섯 단계, 비맞춤형, `custom_data` 싣는 API 는 TASK-0a 기록 (가)).
  - `apps/web/components/ad-unlock/unlock-client.ts`: `postAdRequest`·`getAdRequestStatus`·`waitForGrant`(2.6. `fetchImpl` 이 없으면 부를 때마다 `globalThis.fetch`, 기본 `sleep` 은 `setTimeout`, 기본 `now` 는 `Date.now`).
  - `apps/web/components/ad-unlock/unlock-state.ts`: `rewardUnlockReducer`·`retryPlan`.
  - 컴포넌트 `RewardUnlockPanel.tsx`(Key·role·`aria-busy`, 01 테두리 버튼·02 주 버튼, 02 는 `browser_note`, `driver` 가 없으면 `rewarded-ad` 모듈의 `gptRewardedAdDriver`, 점 셋은 `prefers-reduced-motion` 에서 멈춤)·`RewardCard.tsx`·`RewardUnlockScreen.tsx`(결제 요소 컴포넌트를 import 하지 않는다)·`AdOpenedDetail.tsx`·`AdGrantTracker.tsx`. 시그니처는 `context/TASK-0a.md` 3절. 컴포넌트는 데이터를 props 로만 받는다.
  - 결과 화면 조립: `apps/web/server/result-view/assemble.ts` 의 `assembleResultBody` 선택 칸 `monetization`, `PaidSlotContent` 의 `'reward_card'`(광고 갈래면 고정 구매 막대 없음, 시기 항목 글자 링크 없음), `apps/web/components/result-layout/ResultBody.tsx` 의 선택 칸 `rewardCard`, `PaidSlotContent` 로 갈리는 기존 코드(`luck-deep-checkout-href.ts`·`LockedMatchBody.tsx`·`test-support/luck-deep-entry-flow.ts`)의 새 갈래. 결과·궁합 페이지가 이 칸을 넘기는 일은 TASK-3 이다.
  - `apps/web/lib/analytics/events.ts` 의 네 이벤트(`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`).
  - 그 키 집합이나 `PaidSlotContent` 값 목록을 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`)의 기대값에 이 에픽 항목만 더한다(ADR 2.10).
- 명시적 제외 (non-goals): 서버 저장소·SSV·처리기(TASK-0a·TASK-1), 결과·궁합·결제 페이지와 `checkout-page.tsx`·`page-state.ts`·`adUnlockScreenElement`(TASK-3), 문구·Key·메모리 저장소·상수(TASK-0a 가 채웠다), 인수 시험 경로(QA 소유), 광고 쿠키 동의 항목·TFAT(다음 증분), `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `monetization` 이 없을 때의 `assembleResultBody` 결과(앞 에픽 결과 화면 순서·접힘 밖 덩어리 수 시험), 기존 이벤트의 매개변수, `trackEvent` 동의 처리, `PurchaseGuideCard`·`StickyBuyBar`·`salesOffSlot` 의 결제 모드 동작, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: TASK-0a 확인 기록(`impl/TASK-0a.md`) (가) GPT `custom_data` API. 「확인 못함」 이면 ADR 가정대로 두고 `impl/TASK-2.md` 에 미확인이라고 적는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/ad-open-global/task2-panel.test.tsx` 에서 TC-ad-open-global-004·007 이 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/ad-open-global/task2-events.test.tsx` 에서 TC-ad-open-global-009 가 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 실패 수가 epic root 보다 늘지 않고, TASK-0d 가 더한 이벤트 키 집합·`'reward_card'` 기대값 단언이 통과한다(PR 본문에 앞뒤 실패 수를 적는다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/ad-unlock/` 아래 줄이 0개다. `rg -n "CheckoutScreen|CheckoutUnavailable|CheckoutOpenStepBlock" apps/web/components/ad-unlock` 가 0줄이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 결과 화면 조립(`assemble.ts`)을 이 task 에 둔 까닭: TC-007 (1) 이 `assembleResultBody` 의 새 갈래를 보고, 페이지 배선(TASK-3)이 그 칸에 기댄다. 페이지 파일은 건드리지 않아 TASK-1 과 파일이 겹치지 않는다.
- 화면 확인(375·1280 폭, 다크, 키보드)은 페이지에 놓이는 TASK-3 의 V 에서 한다. 이 task 는 컴포넌트 시험과 ui_lint 까지다.
- 남은 위험: GPT 웹 보상형의 실제 이벤트 이름·`custom_data` API 가 ADR 가정과 다르면 시험(대역)은 green 이어도 운영에서 광고가 열리지 않는다. 스위치를 켜기 전 운영 점검(ADR 2.11)이 확인한다.
