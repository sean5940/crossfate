<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: ad-open-global
task-id: TASK-2
input-docs:
  - .planning/epics/ad-open-global/brief.md
  - .planning/epics/ad-open-global/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 브라우저 광고 열기 흐름(GPT 보상형 드라이버·요청과 확인 대기·상태 리듀서·패널)과 광고 열기 컴포넌트 넷, 결과 화면 조립의 광고 카드 갈래와 네 지표 이벤트

## 판정 요약

- 만드는 것: TASK-0a 스텁을 실제 값으로 채운다. 비화면 셋(`unlock-state.ts`·`unlock-client.ts`·`rewarded-ad.ts`)과 화면 컴포넌트 다섯 그리고 결과 조립의 `monetization` 칸·`'reward_card'` 갈래와 이벤트 넷이다. 페이지에 놓는 일은 TASK-3 이다. 영향 파일 21개(신규 시험 9 포함) batch 8개.
- 지금 판정할 것:
  1. `AdOpenedDetailProps` 에 필수 칸 `subjectId` 를 더한다(ADR 6절 시그니처에 없다). `AdGrantTracker` 가 `takeFreshGrant(product, subjectId)` 에 쓰는데 `AdOpenedDetailView` 에는 결과 ID 가 없다. TC-009 (2) 도 `subjectId` 를 넘긴다. TASK-3 호출부가 넘겨야 한다.
  2. `reward_offer_view` 의 `TrackOnFirstView` 를 ADR 2.9 와 달리 클라이언트 패널 안 루트 요소에 건다. 이 컴포넌트는 서버 컴포넌트가 만든 요소를 관찰하지 않는다(`TrackOnFirstView.tsx` 머리 주석). `RewardCard`·`RewardUnlockScreen` 이 감싸면 시험은 통과하고 운영 RSC 에서만 이벤트가 빠진다. 보임 기준이 카드 전체가 아니라 패널 묶음이 되고 `surface` 는 `screen` 에서 정한다.
  3. `assembleResultBody` 가 광고 갈래에서 `paidSlotShown` 참과 시기 항목 진입 끔도 함께 낸다(ADR 2.2 에 없다). 영어 판매 닫힘 판은 페이지가 `paidSlotShown` 거짓을 넘기는데 UXDR-0030 은 그 자리에 카드를 두라고 한다(REQ-004).
  4. GPT `custom_data` API 이름은 확인하지 못했다(TASK-0a 기록 (가)). `attachSsvCustomData` 한 함수에 가두고 API 가 없으면 `unsupported` 로 닫는다. 후보 이름은 N절에 있다.
  5. UX 요지(brief 4.1·4.2)와 다르게 간 곳: 위 2번의 보임 단위. `watching` 은 드라이버(`show` 가 마지막 결과만 낸다)에 시작 신호가 없어 패널이 `ad_shown` 을 보내지 않는다(리듀서에는 전이가 있고 화면은 `starting` 과 같다). `granted` 뒤 이동까지는 `checking` 모양을 유지한다(명세에 없는 사이 상태). 그 밖은 같다(카드 순서·01 테두리 버튼·02 주 버튼·02 만 `browser_note`·결제 요소 0·상태 띠 아이콘·`role`·`aria-busy`).
- 남은 위험: GPT 이벤트 이름·API 가 틀리면 시험이 green 이어도 운영에서 광고가 안 열린다(ADR 2.11 운영 점검). CSP 를 정하는 코드가 없어(TASK-0a (나)) 광고 도메인 차단 여부는 코드 밖이다. V3 의 「TASK-0d 가 더한 이벤트 키 집합·`'reward_card'` 기대값 단언」 은 인수 경로에서 찾지 못했다. 글자로 견주는 것은 비인수 시험 셋이고 이 task 가 고친다(N절). `verify_gate_mapping.py` 는 `GATE_MAPPING=skipped` 다. task 의 V 줄이 `V1 [widget]:` 꼴이라 스크립트의 `V{n}` 정규식(`V1:` 꼴)이 못 읽는다(`skipped_format=1`). 판정을 안 한 것이라 V1~V4 전수 배정과 V 문구 옮김을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| GPT `custom_data` API 이름·`rewardedSlot*` 이벤트 이름 미확인 | ADR 2.11 운영 점검(스위치 켜기 전) | Ad Manager 도움말 9116812·GPT 참조로 확인한 뒤 `attachSsvCustomData` 와 `rewarded-ad.test.ts` 대역을 고친다 |
| `AdOpenedDetail` 에 `subjectId` 를 넘기는 호출부 | TASK-3 impl-plan | 결제 화면 조립이 `subjectId` 를 props 로 넘긴다 |

## 1. 가정·전제

- A1 컨테이너: 새 라우트·모달·바텀시트를 만들지 않는다. 01 은 결과·궁합 화면 안 요소(유료 안내 자리)이고 02 는 지금 결제 화면 주소가 여는 본문이다(UXDR-0030 자리·주소 유지. 배치는 TASK-3). 모달·바텀시트는 광고 사업자 전체 화면이 이미 위에 뜨고 확인 창을 한 번 더 두지 않는다는 결정과 맞지 않아 뺀다.
- A2 `RewardCard`·`RewardUnlockScreen`·`AdOpenedDetail` 은 서버 컴포넌트로 props 만 받는다. 패널과 `AdGrantTracker` 만 `"use client"` 다. 패널은 `driver ?? gptRewardedAdDriver`(`./rewarded-ad` 에서 읽음)를 쓴다. TC-009 의 모듈 대역이 서려면 이 모듈에서 읽어야 한다.
- A3 `unlock-client.ts` 는 `handlers.ts` 의 `AD_REQUESTS_ENDPOINT` 를 import 하지 않는다(서버 저장소 모듈이 클라이언트 번들로 온다). 같은 문자열을 로컬 상수로 두고 단위 시험이 두 값을 견준다.
- A4 시험은 `setTimeout`·`clearTimeout`·`Date` 만 가짜로 바꾸고 `globalThis.fetch` 를 가짜 서버로 바꾼다(`support/helpers.ts`·`support/fake-server.ts`). 그래서 `fetchImpl` 이 없으면 부를 때마다 `globalThis.fetch` 를 읽는다. 기본 `sleep` 은 호출 시점 전역 `setTimeout` 이고 기본 `now` 는 `() => Date.now()` 다. `setInterval`·`requestAnimationFrame`·`performance.now` 는 쓰지 않는다.
- A5 `waitForGrant`: 먼저 묻고 그다음 시한을 본다(시한 시각에도 마지막 한 번 묻는다). `granted` 는 `granted` 이고 `expired`·`not_found` 는 `not_confirmed` 다. fetch reject 가 연속 세 번이면 `offline` 이고 다른 결과가 끼면 연속 수를 0 으로 되돌린다. `server_failed` 는 연속 수에 넣지 않고 다음 간격으로 넘어간다. 시한은 `now() - 시작 >= timeoutMs` 이다. 요청 하나의 응답 시한은 두지 않는다.
- A6 패널 상태는 `useReducer` 대신 `useRef` 에 최신 값을 두고 `dispatch` 가 `ref.current = rewardUnlockReducer(ref.current, event)` 뒤 `setState` 를 부른다. 비동기 처리기가 `await` 뒤에 `unavailableTracked`·`requestId` 를 바로 읽어야 한다. `reward_ad_unavailable` 은 `ad_outcome` 을 dispatch 하기 전에 `!unavailableTracked` 일 때만 보낸다. 언마운트 뒤 결과는 `aliveRef` 로 버린다.
- A7 다시 시도: `retryPlan` 이 `check_same_request` 면 같은 요청 ID 로 `getAdRequestStatus` 를 한 번 부른다. `granted` 면 광고 없이 연다. `network_failed` 면 `offline` 으로 돌아가며 새 요청은 없다. 그 밖(`pending`·`expired`·`not_found`·`server_failed`)은 새 요청·새 광고다. `reward_ad_start` 는 새 광고를 요청하기로 정한 시점에 한 번 보낸다.
- A8 `loadGpt`: script 를 한 번만 달고(이미 있으면 재사용) `error` 이거나 `AD_READY_TIMEOUT_MS`(8000) 안에 준비가 안 오면 `false` 를 낸다. 실패하면 그 script 요소를 지우고 캐시를 비워 다시 시도가 새로 불러온다. 8000 재사용은 가정이다(ADR 에 script 시한이 없다).
- A9 `AdOpenedDetail` 의 `h1` 은 `view.title` 이고 `OpenedReport` 도 같은 `title` 을 받는다. 같은 글이 두 제목으로 나오는 문제는 TASK-3 의 `loadAdOpenedDetail` 이 `title` 을 정할 때 본다.
- A10 새 부품(상태 띠·점 셋 줄)은 패널 파일 안 클래스로만 둔다(쓰는 곳이 하나). `ui.ts`·`globals.css` 는 고치지 않는다. DESIGN.md 는 Product 소유라 Source 에 없다(Glob 0건). Components 줄 제안은 PR 본문에 남긴다. 점 셋은 `animate-pulse` 에 `motion-reduce:animate-none` 을 건다.
- A11 01 테두리 버튼은 DESIGN.md `button-outline`(line 1px·text 14px 600·높이 44)이다. `PurchaseGuideCard` 의 gold 테두리와 다르지만 DESIGN.md 가 정본이다. 02 주 버튼은 `ui.ts` 의 `buttonPrimary` 다(`NextActions` 의 `PRIMARY_BUTTON_CLASS` 와 같은 값이나 그 파일은 서버 쪽 import 를 끌고 온다). 보상 고지는 16px text 이고 굵기는 DESIGN.md 서체 표 「고지 700」 을 따른다.
- A12 `luck-deep-checkout-href.ts`·`LockedMatchBody.tsx`·`luck-deep-entry-flow.ts` 는 읽어 보니 `PaidSlotContent` 값으로 갈리는 코드가 없어 고치지 않는다(task 범위 추정 중 해당 없음). 진짜 갈림은 `assemble.ts` 와 `ResultBody.tsx` 둘이다.

## 2. 영향 파일

`[화면]` 은 `.tsx` 컴포넌트다. 신규 시험 파일의 `__tests__` 디렉터리는 아직 없어 이 task 가 만든다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/ad-unlock/unlock-state.ts` | 수정 | 스텁 리듀서·`retryPlan` 을 N절 전이표로 채운다 | read |
| `apps/web/components/ad-unlock/__tests__/unlock-state.test.ts` | 신규 | 전이표·`retryPlan` 판정 순서·`requestId` null | read |
| `apps/web/components/ad-unlock/unlock-client.ts` | 수정 | 요청·상태 조회·`waitForGrant` 스텁을 채운다 | read |
| `apps/web/components/ad-unlock/__tests__/unlock-client.test.ts` | 신규 | 20초·연속 3회 reject·응답 꼴 오류(주입한 `fetchImpl`·`sleep`·`now`) | read |
| `apps/web/components/ad-unlock/rewarded-ad.ts` | 수정 | `loadGpt`·`gptRewardedAdDriver` 를 ADR 2.4 다섯 단계로 채운다 | read |
| `apps/web/components/ad-unlock/__tests__/rewarded-ad.test.ts` | 신규 | 가짜 `googletag` 로 다섯 단계·8000ms·script 한 번 | read |
| `apps/web/lib/analytics/events.ts` | 수정 | 이벤트 넷을 `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 에 더한다 | read |
| `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts` | 수정 | 112행 `ANALYTICS_EVENT_PARAM_VALUES` 전체 `toEqual` 에 이 에픽 항목만 더한다(ADR 2.10) | read |
| `apps/web/lib/analytics/__tests__/events-ad-open-global.test.ts` | 신규 | 네 이벤트 매개변수 이름·허용 값·셋 밖 값이면 null | read |
| `apps/web/components/ad-unlock/RewardUnlockPanel.tsx` | 수정 | [화면] 버튼 자리 묶음. 상태별 Key·`role`·`aria-busy`·이벤트 둘·열림 처리 | read |
| `apps/web/components/ad-unlock/__tests__/RewardUnlockPanel.test.tsx` | 신규 | 패널 상태별 화면 시험(게이트에 드는 비인수 시험) | read |
| `apps/web/components/ad-unlock/RewardCard.tsx` | 수정 | [화면] 결과 화면 카드 UX-01. `ad_offer`(패널)와 `ad_unlocked`(안내와 「상세 풀이 보기」) | read |
| `apps/web/components/ad-unlock/RewardUnlockScreen.tsx` | 수정 | [화면] 상세 열기 화면 UX-02 default. 결제 요소 컴포넌트를 import 하지 않는다 | read |
| `apps/web/components/ad-unlock/__tests__/reward-card-screen.test.tsx` | 신규 | 두 서버 컴포넌트 렌더 시험(결제 요소 0·Key·조건부 렌더) | read |
| `apps/web/components/ad-unlock/AdOpenedDetail.tsx` | 수정 | [화면] 광고로 연 상세 UX-02 opened. `subjectId` 칸 추가(판정 1) | read |
| `apps/web/components/ad-unlock/AdGrantTracker.tsx` | 수정 | 마운트 때 `takeFreshGrant` 가 참이면 `reward_ad_granted` 한 번(`null` 반환) | read |
| `apps/web/components/ad-unlock/__tests__/ad-opened-detail.test.tsx` | 신규 | 열린 상세 구성·트래커 한 번만 | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | `PaidSlotContent` 에 `'reward_card'`·입력 칸 `monetization?`·광고 갈래의 막대·진입·`paidSlotShown` | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | [화면] 선택 칸 `rewardCard?` 와 `'reward_card'` 갈래 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 「유료 안내 자리를 둘지」 에 광고 갈래 케이스를 더한다(기존 불변) | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | 「유료 안내 자리」 갈래 목록 셋에 `reward_card` 를 더한다 | read |

**손대지 말 것**: `messages.ts`·`ux-key.ts`·`apps/web/test-support/ad-unlock.ts`·`server/ad-unlock/*`(TASK-0a·1) 결과·궁합·결제 페이지와 `checkout-page.tsx`·`page-state.ts`·`adUnlockScreenElement`(TASK-3) 인수 시험 경로(QA 소유) `ultra.config.json` `luck-deep-checkout-href.ts`·`LockedMatchBody.tsx`·`luck-deep-entry-flow.ts`(A12) `adr-0029-exports.test.ts`(이름만 견준다) 결제 모드 동작(`PurchaseGuideCard`·`StickyBuyBar`·`salesOffSlot`) `trackEvent` 동의 처리 `globals.css`·`ui.ts`. 컴포넌트 파일에는 주석에도 결제 화면·판매 불가·열어보기 컴포넌트 세 이름(V4 `rg` 대상)을 쓰지 않는다.

## 3. Commit 로드맵

의존 순서다(이벤트 타입이 컴포넌트보다 먼저 패널이 카드·화면·열린 상세보다 먼저). 한 batch 는 1 책임에 파일 5개 이하다. 검증의 `--only` 는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --only <시험 파일>` 이고 시험 파일 경로는 2절과 같다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 상태 리듀서·다시 시도 판정 | `unlock-state.ts`, `__tests__/unlock-state.test.ts` | `--only` 위 시험. 결함 종류: 판정 순서·null 빈값 |
| 2 | 요청 발급·상태 조회·20초 확인 대기 | `unlock-client.ts`, `__tests__/unlock-client.test.ts` | `--only` 위 시험. 경계값(20000·1000·연속 3회)·null 빈값(응답 꼴 오류) |
| 3 | GPT 보상형 드라이버 | `rewarded-ad.ts`, `__tests__/rewarded-ad.test.ts` | `--only` 위 시험. 경계값(8000ms)·판정 순서(granted 표시 뒤 closed) |
| 4 | 네 지표 이벤트와 키 집합 기대값 | `events.ts`, `events-epic-20261104.test.ts`, `events-ad-open-global.test.ts` | `--only` 시험 둘. null 빈값(허용 값 밖) |
| 5 | 광고 열기 패널 | `RewardUnlockPanel.tsx`, `__tests__/RewardUnlockPanel.test.tsx` | `--only` 위 시험과 `corepack pnpm test test/acceptance/ad-open-global/task2-panel.test.tsx`(TC-004·007 (2)(3) 통과. (1) 은 batch 8). 화면 동작 |
| 6 | 결과 화면 카드·상세 열기 화면 | `RewardCard.tsx`, `RewardUnlockScreen.tsx`, `__tests__/reward-card-screen.test.tsx` | `--only` 위 시험. 화면 동작(조건부 렌더) |
| 7 | 광고로 연 상세·열림 이벤트 | `AdOpenedDetail.tsx`, `AdGrantTracker.tsx`, `__tests__/ad-opened-detail.test.tsx` | `--only` 위 시험과 `corepack pnpm test test/acceptance/ad-open-global/task2-events.test.tsx`(TC-009 전부). 화면 동작·null 빈값(`paidItems` null) |
| 8 | 결과 화면 조립의 광고 카드 갈래 | `assemble.ts`, `ResultBody.tsx`, `__tests__/assemble.test.ts`, `__tests__/ResultBody.test.tsx` | `--only` 시험 둘과 `task2-panel.test.tsx`(TC-007 (1)). 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global` 와 V3·V4 명령. 판정 순서(광고 갈래가 구매·판매 판정보다 먼저) |

인수 시험 경로는 CIC-0001 게이트에 안 들어 인수 명령을 따로 돌린다. `task2-events.test.tsx` 는 batch 7 전까지 (2) 에서 멈춘다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | widget | `task2-panel.test.tsx` TC-004 (가)~(라)(확인 중 표시·`aria-busy`·본문 0·19초 뒤 그대로·21초 뒤 확인 실패·상태 조회 20~22건·다시 시도가 같은 요청 조회 뒤 새 POST·확인되면 `FRESH_GRANT_KEY` 와 `refreshSpy` 1·`closed_early` 문구) 와 TC-007 (2)(3)(01·02 × `no_fill`·`unsupported` 대체 안내·다시 시도 새 POST +1·기본 드라이버 script `error`) | `corepack pnpm test test/acceptance/ad-open-global/task2-panel.test.tsx` 에서 TC-ad-open-global-004·007 이 통과하고 건너뜀이 0 이다. |
| V1 | 8 | widget | 같은 파일 TC-007 (1): `monetization` 없이 조립한 결과와 `ad_offer` 로 조립한 결과에서 유료 안내 자리만 `guide_card`→`reward_card` 이고 나머지 덩어리는 같다 | `corepack pnpm test test/acceptance/ad-open-global/task2-panel.test.tsx` 에서 TC-ad-open-global-004·007 이 통과하고 건너뜀이 0 이다. |
| V1 | 1, 2, 3 | unit | `unlock-state`·`unlock-client`·`rewarded-ad` 단위 시험. 인수 시험이 대역으로 가린 실제 구현의 경계를 빠뜨리지 않으려는 행이다 | `corepack pnpm test test/acceptance/ad-open-global/task2-panel.test.tsx` 에서 TC-ad-open-global-004·007 이 통과하고 건너뜀이 0 이다. |
| V2 | 7 | widget | `task2-events.test.tsx` TC-009 (1)(2)(3)(4)(5 두 문맥): 0.4 는 0건 첫 0.6 에 `reward_offer_view` 1건·누름 `reward_ad_start`·`AdOpenedDetail` 첫 렌더 `reward_ad_granted` 1건·재렌더 누적 1·기록 카드 보임 무발송·영어 02 `reward_ad_unavailable` 누적 1·거부 문맥 GA4 0 | `corepack pnpm test test/acceptance/ad-open-global/task2-events.test.tsx` 에서 TC-ad-open-global-009 가 통과하고 건너뜀이 0 이다. |
| V2 | 4 | unit | `events-ad-open-global.test.ts` 네 이벤트 키 순서·허용 값·밖 값 null(TC-009 머리 단언이 요구) | `corepack pnpm test test/acceptance/ad-open-global/task2-events.test.tsx` 에서 TC-ad-open-global-009 가 통과하고 건너뜀이 0 이다. |
| V3 | 8 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile.json=<경로>` 를 이 판과 epic root 에서 같은 명령으로 돌려 에픽 밖 실패 testcase 이름이 늘지 않는지 견준다(TASK-0d 기록의 기준선은 에픽 밖 실패 29건). 비인수 기대값 셋은 게이트가 돌린다. 앞뒤 실패 수는 PR 본문에 적는다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 이 에픽 밖 시험의 실패 수가 epic root 보다 늘지 않고, TASK-0d 가 더한 이벤트 키 집합·`'reward_card'` 기대값 단언이 통과한다(PR 본문에 앞뒤 실패 수를 적는다). <!-- style-exempt: task V3 원문 --> |
| V4 | 8 | static | 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 에서 `components/ad-unlock/` 줄 0개. `rg -n "CheckoutScreen\|CheckoutUnavailable\|CheckoutOpenStepBlock" apps/web/components/ad-unlock` 0줄 | CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/ad-unlock/` 아래 줄이 0개다. `rg -n "CheckoutScreen\|CheckoutUnavailable\|CheckoutOpenStepBlock" apps/web/components/ad-unlock` 가 0줄이다. |

화면 확인(375·1280 폭·다크·키보드)은 페이지에 놓이는 TASK-3 의 V 에서 한다(task N절).

## 5. 리스크·트레이드오프

- 리스크 GPT API 미확인(판정 4): 대응은 `attachSsvCustomData` 에 가두고 없으면 `unsupported`(광고만 열리고 서버가 못 맞추는 쪽보다 낫다). 코드 주석과 PR 본문에 「미확인」 을 적고 운영 점검이 닫는다. `custom_data` 가 SSV 쿼리에 실리는 꼴은 TASK-1 의 `verifySsvCallback` 과 한 짝이라 이 task 시험만으로는 안 닫힌다.
- 리스크 가짜 타이머 결합: 구현이 `setInterval`·`performance.now`·모듈 로드 때 붙잡은 `fetch`·`Date.now` 를 쓰면 TC-004 의 20~22건 셈이 틀어진다(A4·A5). 확인 대기는 `waitForGrant` 하나가 쥐고 효과 안에서 타이머를 따로 걸지 않는다.
- 리스크 이벤트 한 번 보장: `reward_ad_start`(누름·새 광고 다시 시도마다) `reward_ad_unavailable`(패널 인스턴스당 한 번) `reward_ad_granted`(`takeFreshGrant` 가 꺼내며 지우므로 Strict Mode 이중 효과에도 한 번). 렌더 중에는 보내지 않는다.
- 리스크 언마운트 뒤 폴링: 확인 중에 화면을 떠나면 `waitForGrant` 가 20초 안에 끝날 때까지 상태 GET 이 더 나간다. 취소 칸을 더하면 6절 시그니처를 바꾸게 돼 더하지 않았다. 응답이 안 오는 요청 하나가 20초를 넘길 수 있는 점도 같다. 영향은 불필요한 GET 정도다.
- 공용 심볼 fan-in(graphify skip 사유: worktree 에서 hook 이 graphify MCP 를 막는다. 단일 파일 Grep 으로 호출처를 셌다): `assembleResultBody` 실코드 호출 1(`result/[id]/page.tsx`)·시험 2 이고 새 입력 칸이 선택이라 기존 호출은 그대로다. `PaidSlotContent` 비교는 `ResultBody.tsx`·`assemble.ts`·시험 둘이며 페이지는 `=== "guide_card"` 비교뿐이라 값 하나를 더해도 타입 오류가 없다. `ResultBodyProps` 의 `<ResultBody>` 호출은 페이지·시험 둘이고 새 칸이 선택이다. 이벤트 모듈을 import 하는 파일은 8개이고 키 추가뿐이라 기존 이벤트는 그대로다(대조군: `assembleResultBody` 는 호출된다고 아는 심볼이라 위 1건이 대조 결과다). 모두 5 이하라 분할이 필요한 변경은 없다.
- 리스크 비인수 시험 기대값: 글자로 견주는 곳은 `events-epic-20261104.test.ts` 112행·`ResultBody.test.tsx` 211행·`assemble.test.ts` 205~222행이다. 이 에픽 항목만 더하고 다른 에픽 기대값은 안 바꾼다. 게이트 전체가 놓친 시험을 가른다.
- 트레이드오프: `TrackOnFirstView` 를 패널 안에 둔 대신 보임 기준이 카드 전체가 아니다(판정 2). 서버 컴포넌트 쪽에 얇은 클라이언트 래퍼를 새로 만들면 ADR 모양에 가깝지만 파일이 하나 늘고 효과가 같아 택하지 않았다.
- 문체: 사용자 노출 문구는 `messages.ts` 가 전부이고 이 task 는 새 문구를 만들지 않는다. 코드 주석·시험 이름은 동료에게 말하듯 쓴다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(리듀서·retryPlan 부분) · unit `apps/web/components/ad-unlock/__tests__/unlock-state.test.ts` 24건 green(`GATE_PARTIAL_RESULT=green checks=1`). V1 의 widget 인수 시험은 batch 5·8 에서 돈다 | skip: export 시그니처·이름 변경 없음(스텁 본문만 채움) | `retryPlan` 의 `state.requestId !== null` 조건을 지우면 「요청을 발급받기 전에 연결이 끊겼으면 새 광고를 요청한다」 1건이 실패(`expected 'check_same_request' to be 'new_ad'`). Edit 로 되돌린 뒤 Grep count 1·재실행 green | - 테스트: `apps/web/components/ad-unlock/__tests__/unlock-state.test.ts` ← V1 — 케이스 24개 / 경계값 0·단위 변환 0·판정 순서 22·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 24개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 24개 = 케이스 24개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(요청 발급·상태 조회·20초 확인 대기 부분) · unit `apps/web/components/ad-unlock/__tests__/unlock-client.test.ts` 18건 green(`GATE_PARTIAL_RESULT=green checks=1`). V1 의 widget 인수 시험은 batch 5·8 에서 돈다 | skip: export 시그니처·이름 변경 없음(스텁 본문만 채움, `waitForGrant` 의 `deps` 는 선택 인자 그대로) | `waitForGrant` 의 시한 비교 `>=` 를 `>` 로 바꾸면 「20초 동안 확인이 없으면 1초 간격으로 21번 묻고」와 「서버 오류가 계속돼도 ... 시한까지」 2건이 실패(21 기대, 22 수신). Edit 로 되돌린 뒤 Grep count 1·재실행 green | - 테스트: `apps/web/components/ad-unlock/__tests__/unlock-client.test.ts` ← V1 — 케이스 18개 / 경계값 4·단위 변환 1·판정 순서 8·null 빈값 5·화면 동작 0<br>- 테스트 이름: 제목 18개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응(응답 꼴 오류 셋은 각각 다른 검사 한 줄을 물어 합치지 않음)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(GPT 보상형 드라이버 부분) · unit `apps/web/components/ad-unlock/__tests__/rewarded-ad.test.ts` 17건 green(jsdom, 가짜 `googletag`, `GATE_PARTIAL_RESULT=green checks=1`). `rewardedSlot*` 이벤트 이름·`custom_data` API 이름은 미확인이라 대역이 같은 이름을 쓴다(ADR 2.11 운영 점검). V1 의 widget 인수 시험은 batch 5·8 에서 돈다 | skip: export 시그니처·이름 변경 없음(스텁 본문만 채움, `loadGpt` 는 `async` 에서 Promise 반환 함수로 바뀌었으나 타입은 같다) | 두 변이를 함께 넣어 확인: `onClosed` 의 `granted ?` 분기를 지우면 「보상이 표시되기 전에 닫으면 closed_early」 실패, `onReady` 의 `clearTimeout(timer)` 를 지우면 「광고가 준비되면 시한 타이머를 지워서…」 실패(2건 red). Edit 로 되돌린 뒤 Grep count 2·재실행 green | - 테스트: `apps/web/components/ad-unlock/__tests__/rewarded-ad.test.ts` ← V1 — 케이스 17개 / 경계값 2·단위 변환 0·판정 순서 13·null 빈값 2·화면 동작 0<br>- 테스트 이름: 제목 17개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 17개 = 케이스 17개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(이벤트 매개변수 이름·허용 값·밖 값 null 부분) · unit `apps/web/lib/analytics/__tests__/events-ad-open-global.test.ts`(6건)·`events-epic-20261104.test.ts`(이 에픽 네 항목을 더한 기존 1건) green(`GATE_PARTIAL_RESULT=green checks=1 files=2`). V2 의 widget 인수 시험(`task2-events.test.tsx`)은 batch 5~7 이 끝나야 돈다 | skip: `.planning/graphify-out/graph.json` 없음(get_neighbors 가 not found). 대신 plan 5절의 호출처 집계를 따른다: `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS` 를 쓰는 파일 8개, 변경은 키 추가뿐이라 기존 이벤트 시그니처는 그대로 | `reward_ad_unavailable` 의 허용 값에서 `unsupported` 를 지우면 `events-epic-20261104` 의 표 전체 `toEqual` 과 `events-ad-open-global` 의 reason 케이스가 실패(2건 red). Edit 로 되돌린 뒤 Grep count 1·재실행 green | - 테스트: `apps/web/lib/analytics/__tests__/events-ad-open-global.test.ts` ← V2 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0(이름 표 1·허용 키만 남기는 양성 대조 1은 다섯 종류 밖. 이름 표는 계획 V2 batch 4 행이 요구하고 인수 TC-009 머리 단언과 짝이라 둠)<br>- 테스트: `events-epic-20261104.test.ts` ← V2 — 기존 케이스 1개의 기대 객체에 이 에픽 네 항목만 더함(케이스 수 변동 없음)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 1개 삭제 — product 밖 값 케이스는 이벤트별 표를 지워도 전역 표가 같은 값을 줘서 변이를 못 물고, 광고 시작 detail 통과 케이스는 기존 표 `toEqual` 이 이미 잡아 지움<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족(패널 부분) · widget `test/acceptance/ad-open-global/task2-panel.test.tsx` TC-004 (가)(나)(다)(라)·TC-007 (2) 네 갈래·(3) 통과 8건, 건너뜀 0. 같은 파일 TC-007 (1) 1건은 조립 갈래라 batch 8 몫으로 red(`expected 'guide_card' to be 'reward_card'`). 비인수 widget `apps/web/components/ad-unlock/__tests__/RewardUnlockPanel.test.tsx` 5건 green(`GATE_PARTIAL_RESULT=green checks=1 files=1`) | skip: `RewardUnlockPanelProps`·반환 타입 그대로(스텁 본문만 채움) | 두 변이를 함께 넣어 확인: `onRetry` 의 `check_same_request` 비교를 없는 값으로 바꾸면 TC-004 (가)(나) 가 실패(다시 시도 뒤 첫 요청이 GET 이 아님), 연결 끊김 문구를 `failNotConfirmed` 로 바꾸면 「인터넷 연결이 끊겨 있으면 연결 끊김 문구」 가 실패(TC-007 (1) 포함 3건 red). Edit 로 되돌린 뒤 Grep count 2·재실행 green | - 테스트: `apps/web/components/ad-unlock/__tests__/RewardUnlockPanel.test.tsx` ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 5<br>- 테스트 이름: 제목 4개(그중 하나는 화면 두 값으로 도는 표) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 인수 시험이 이미 보는 확인 대기·다시 시도 흐름은 되풀이하지 않고 게이트에 드는 쪽에는 연결 끊김 문구·02 만 브라우저 안내·광고 없음 때 결제 요소 0 처럼 인수 시험이 안 보는 갈래를 뒀다<br>- 모킹: `next/navigation` `useRouter`(그리기 전제, 단언 없음)·`fetchImpl` ← V1·`driver` ← V1. 앞의 하나는 앱 라우터 밖에서 그리려고만 둔 것이라 관측점이 아니다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | 4절 검증 매핑에 batch 6 행이 없다. 카드·화면은 V2 의 인수 시험 TC-009 (1)(3)(4) 가 그리는 대상이라 batch 7 에서 함께 돈다. 이 batch 의 화면 동작은 비인수 widget `apps/web/components/ad-unlock/__tests__/reward-card-screen.test.tsx` 5건 green(`GATE_PARTIAL_RESULT=green checks=1 files=1`) | skip: `RewardCardProps`·`RewardUnlockScreenProps`·반환 타입 그대로(스텁 본문만 채움) | 따로 두 번 확인: `RewardCard` 의 `slot.kind === "ad_offer"` 를 늘 참으로 바꾸면 「이미 광고로 열었으면 만료 날짜 안내와…」 1건 red, `RewardUnlockScreen` 의 미리보기 조건에 `intro !== null` 을 더하면 「미리보기가 있으면 미리보기 카드가 1개」 1건 red. Edit 로 되돌린 뒤 Grep count 2·재실행 green | - 테스트: `apps/web/components/ad-unlock/__tests__/reward-card-screen.test.tsx` ← V2(TC-009 이 그리는 카드·화면의 조건부 렌더) — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4<br>- 테스트 이름: 제목 4개(그중 하나는 미리보기 있음·없음 두 값으로 도는 표) 대조, 표 제목의 `%i` 가 두 번째 값 대신 미리보기 객체를 받아 「NaN개」 로 찍히던 것을 값 순서를 바꿔 고침<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>- 모킹: `next/navigation` `useRouter`(그리기 전제, 단언 없음) 하나<br>- 주석 문체: `RewardUnlockScreen.tsx` 머리 「패널이 같은 주소를 다시 그려」 → 「`router.refresh()` 로 같은 주소를 다시 불러」 로 고침. 그 밖 직역·의인화·자리 0건 |
| 7 | V2 미충족 · widget `test/acceptance/ad-open-global/task2-events.test.tsx` 4건 중 3건 통과((1)(2)(3)·(5) 두 문맥), (4) 1건 red(`reward_ad_unavailable 수: expected [] to have a length of 1`), 건너뜀 0. 원인은 시험 환경이다: (4) 는 en 상세 화면을 그리는데 en 을 켜지 않는다. 가짜 서버가 부르는 실제 `handleAdRequest` 의 `parseAdRequest` 가 `isLocaleEnabled("en")` 거짓으로 400 `invalid_input` 을 내서 패널은 광고를 띄우기 전에 `server_failed` 로 끝난다(시험 환경에서 `isLocaleEnabled("en") === false` 를 탐침 단언으로 확인). 서버가 요청을 내준다고 두고 같은 화면을 돌린 탐침 시험에서는 이벤트가 `reward_ad_start → reward_ad_unavailable → reward_ad_start` 순서로 나갔다(탐침은 지움). 비인수 widget `apps/web/components/ad-unlock/__tests__/ad-opened-detail.test.tsx` 3건 green(`GATE_PARTIAL_RESULT=green checks=1 files=1`) | skip: `.planning/graphify-out/graph.json` 없음. 대신 단일 디렉터리 Grep 으로 셌다: `AdOpenedDetailProps` 에 필수 칸 `subjectId` 를 더했고(판정 1) JSX 호출처는 0곳(이름만 견주는 `server/ad-unlock/__tests__/ad-unlock.test.ts` 1곳·인수 시험 TC-009 은 이미 `subjectId` 를 넘김). TASK-3 호출부가 넘긴다 | 두 변이를 함께 넣어 확인: `AdGrantTracker` 조건에 `|| product === "luck-deep"` 를 더하면 TC-009 (1)(2)(3) 이 red(다시 렌더해도 확정 이벤트가 또 나감), `AdOpenedDetail` 유료 항목 조건에 `view.sections.length === 0` 을 더하면 「궁합 유료 항목과 이름표가 둘 다 있으면…1개」 가 red((4) 포함 3건 red). Edit 로 되돌린 뒤 재실행에서 (4) 1건만 남음 | - 테스트: `apps/web/components/ad-unlock/__tests__/ad-opened-detail.test.tsx` ← V2(TC-009 (2) 가 그리는 열린 상세의 조건부 본문) — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 1<br>- 테스트 이름: 제목 1개(세 값으로 도는 표) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 계획 N절의 「트래커 한 번만」 단위 시험은 쓰지 않았다 — 분석 이벤트를 보낼지 확인하는 시험이라 `test-conventions.md` 「쓰지 않는 것」 에 들고 인수 TC-009 (2) 가 같은 것을 본다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 충족(조립 갈래 부분) · widget `test/acceptance/ad-open-global/task2-panel.test.tsx` 9건 모두 통과(TC-007 (1) 포함), 건너뜀 0. 비인수 unit `apps/web/server/result-view/__tests__/assemble.test.ts`·`apps/web/components/result-layout/__tests__/ResultBody.test.tsx` green(`GATE_PARTIAL_RESULT=green checks=1 files=3`).<br>V3 미실행(일부만) · 래퍼 `--only` 가 디렉터리를 받지 않아(`partial_gate 의 어느 명령에도 안 맞는 파일`) 인수 전체·epic root 대조를 같은 명령으로 돌리지 못했다. 대신 이 에픽과 결과 화면 쪽 인수 파일 12개를 돌렸다: 실패 5파일 = `task2-events` (4)(위 batch 7)·`task3-offer`·`task3-screens`(TASK-3 스텁 `adUnlockScreenElement`)·`integration_test/acceptance/ad-open-global/task1-reward-counts`(건수 표 읽기가 던짐, 이 batch 파일과 무관)·`epic-20261104/task5-result` TC-001(단독 재실행에서도 첫 `beforeEach` 훅 10초 초과, 단언 실패 아님, base 대조 못 함). 비인수 기대값 셋은 아래 게이트가 돌렸다. 마무리 행에서 전체로 다시 쟀다.<br>V4 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/ad-open-global` → `GATE_VERIFY_RESULT=green checks=5`. `ui_lint.py apps/web --stack nextjs` 출력 6줄 중 `components/ad-unlock/` 줄 0개(나머지는 `globals.css`·`CheckoutForm.tsx`·`pastel-tokens.ts`·`blocked.ts` 의 기존 줄). Grep `CheckoutScreen\|CheckoutUnavailable\|CheckoutOpenStepBlock` in `apps/web/components/ad-unlock` 0건 | skip: `.planning/graphify-out/graph.json` 없음. 공용 심볼 변경은 셋이고 모두 넓히는 쪽이다: `assembleResultBody` 입력에 선택 칸 `monetization?`(실코드 호출 1·시험 2, 기존 호출 그대로), `PaidSlotContent` 에 `"reward_card"` 를 더함(비교처 `ResultBody.tsx`·`assemble.ts`·시험 둘, 페이지는 `=== "guide_card"` 비교뿐), `ResultBodyProps` 에 선택 칸 `rewardCard?`(호출 페이지·시험 둘). 호출처 수는 계획 5절 집계를 따랐고 `typecheck` green 으로 타입 오류 0 을 확인했다 | 두 변이를 함께 넣어 확인: 조립을 `paidSlotContentOf(input) ?? (rewardCard ? "reward_card" : null)` 로 바꿔 광고 갈래를 구매·판매 판정 뒤로 미루면 assemble 표 두 건과 TC-007 (1) 이 red, `ResultBody` 의 `reward_card` 갈래가 `null` 을 내게 하면 「네 갈래 가운데 그 갈래 하나만」 이 red(4건 red). Edit 로 되돌린 뒤 재실행 green | - 테스트: `apps/web/server/result-view/__tests__/assemble.test.ts` ← V1 — 더한 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 1(페이지가 넘긴 자리·진입 값을 고쳐 내는 조건부 렌더 입력)<br>- 테스트: `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` ← V1 — 기존 케이스 1개의 갈래 목록에 `reward_card` 를 더함(케이스 수 변동 없음, 화면 동작 1)<br>- 테스트 이름: 더한 제목 3개(그중 하나는 두 값으로 도는 표)와 고친 제목 1개 대조, 고친 제목은 「세 갈래」 → 「네 갈래」<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건. 조립 주석의 「그 자리」 는 유료 안내 자리를 그대로 가리키는 말이다 |
| 마무리(메인) | 커밋 규모 가드(프로덕션 200줄)에 패널 한 파일(227줄)이 걸려 상태 띠 표현을 `apps/web/components/ad-unlock/RewardStatusBand.tsx` 로 떼어 앞 커밋에 두었다(동작 변화 없음, `RewardUnlockPanel.test.tsx`·`task2-panel.test.tsx` 재실행 `GATE_PARTIAL_RESULT=green files=2`). 마지막 커밋 뒤 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=2207d8fe`.<br>V3 충족 · `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 cut base `e4456739`(detached worktree)와 이 판에서 같은 명령으로 돌렸다. base 실패 55건 → 이 판 41건(전체 1421건). 이 판 실패 testcase 41개 이름이 모두 base 실패 목록에 있다(새로 깨진 것 0). 새로 통과한 14건은 TC-004 세 갈래·TC-007 여섯 갈래·TC-009 (1)(2)(3)·(5) 두 문맥·TC-002 (2)(3). 에픽 밖 실패는 앞뒤 같은 집합(omikuji-draw 005·008·009·010·011·012·014, epic-20261104-034, result-expectation-gap-035). batch 8 의 `epic-20261104/task5-result` TC-001 시간 초과는 전체 실행에서 두 판 모두 나지 않았다. 이 에픽 안 남은 실패는 TASK-1·3 몫(TC-003·005·006·008·010·002 (1))과 아래 TC-009 (4)다.<br>V2 결정 기록(시험 수정 요청) · `test/acceptance/ad-open-global/task2-events.test.tsx` TC-009 (4) 는 en 상세 화면(`locale: 'en'`)의 광고 열기를 단언하는데 en 을 켜지 않는다. 가짜 서버가 부르는 실제 `handleAdRequest` 의 `parseAdRequest`(`server/ad-unlock/handlers.ts`, TASK-0a 소유)가 `isLocaleEnabled("en")` 거짓으로 400 을 내 패널이 광고를 띄우기 전에 끝난다. 테스트 계획 원문(context/TASK-2.md 6절 TC-009 (4))은 영어 화면에서 광고 없음까지 가는 흐름을 요구하고 1절 공통 규칙(context/TASK-0d.md)은 `ENABLED_LOCALES` 를 CI 환경에 넣지 않는다고만 적어 시험 안에서 켜야 한다. 임시 탐침으로 (4) 머리에 `vi.stubEnv("ENABLED_LOCALES", "ko,en")` 한 줄만 넣자 `task2-events.test.tsx`·`task2-panel.test.tsx` 가 모두 green(`GATE_PARTIAL_RESULT=green files=2`)이었고 탐침은 지워 `git diff` 가 비었다. 구현은 ADR 2.6 순서(요청 발급 뒤 드라이버)대로 두고 QA 시험 수정을 요청한다. | - | - | - 테스트: `apps/web/components/ad-unlock/RewardStatusBand.tsx` 는 표현만 떼어 낸 것이라 새 시험 없음. 패널 시험이 그대로 덮는다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영(메인) | V1 충족 유지 · 사전 리뷰 지적 둘을 고쳤다. (1) `rewarded-ad.ts` 의 8000ms 시한이 `googletag.cmd.push` 콜백 안에서만 걸려 스크립트가 불러와졌는데 GPT 가 명령 줄을 비우지 못하면 `show` 가 끝나지 않았다(ADR 2.4 (4) 위반). 시한을 명령 줄에 넣기 전에 건다. (2) Google 보상형 예제 순서대로 `display` 앞에 `enableServices()` 를 부른다(시험 대역에 없을 수 있어 선택 호출). `rewarded-ad.test.ts`·`task2-panel.test.tsx` 재실행 `GATE_PARTIAL_RESULT=green files=2`. 남긴 지적: 요청 하나의 응답 시한이 없어 응답이 오지 않으면 20초 상한을 넘을 수 있다(A5·5절에 적은 한계, 가짜 타이머 결합 때문에 이 task 에서 바꾸지 않음). 상세 화면에서 `router.refresh()` 뒤 서버가 열린 상세를 그리는지는 TASK-3 이 본다 | skip: export 시그니처 그대로(내부 `Googletag` 최소 타입에 선택 메서드 `enableServices` 만 더함) | 옛 구조(시한을 콜백 안 `display` 앞에서 걸고 `enableServices` 없음)를 Edit 로 임시로 넣자 새 두 케이스가 red(`expected undefined to deeply equal { kind: 'unavailable', … }`, 호출 순서 `toEqual` 실패, 2 failed 16 passed). 복구 뒤 Grep 으로 탐침 표지 0 확인 | - 테스트: `apps/web/components/ad-unlock/__tests__/rewarded-ad.test.ts` ← V1 — 더한 케이스 1개(명령 줄이 안 비는 경우 8000ms no_fill, 경계값)와 기존 케이스 1개에 호출 순서 단언 1줄(판정 순서)<br>- 테스트 이름: 더한 제목 1개 대조, 걸린 것 없음<br>- 주석 문체: 직역·의인화·자리 0건 |

- 결정 기록 (2026-11-18, 하네스): `test/acceptance/ad-open-global/task2-events.test.tsx` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-4(PR #658)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-4 -->

## N. Notes

### 구현 메모

**리듀서 전이(`unlock-state.ts`)**: 표에 없는 (phase 이벤트) 쌍은 상태를 그대로 돌려준다. `press` 는 `idle` 에서만 먹는다.

| 이벤트 | 먹는 phase | 결과 |
|---|---|---|
| `press` | `idle` | `starting` 으로 가며 `requestId` 와 두 이유를 null 로 |
| `request_created` | `starting` | `requestId` 설정 |
| `already_open` | `starting` | `granted` |
| `ad_shown` | `starting` | `watching` |
| `ad_outcome` 닫힘 둘 | `starting`·`watching` | `checking` |
| `ad_outcome` `unavailable` | 같은 둘 | `unavailable` 과 이유 설정과 `unavailableTracked` 참 |
| `grant_result` | `checking` | `granted` / `error`+`not_confirmed` / `offline` / `error`+`not_finished` |
| `server_failed` | `starting`·`watching`·`checking` | `error`+`not_confirmed`(`requestId` 유지) |
| `network_failed` | 같은 셋 | `offline` |
| `retry` | `error`·`offline`·`unavailable` | `starting` 으로 가며 두 이유를 null 로(`requestId`·`unavailableTracked` 유지) |

`retryPlan`: `phase` 가 `offline` 이거나 `error`+`not_confirmed` 이고 `requestId !== null` 이면 `check_same_request` 이다. 그 밖(`not_finished`·`unavailable`·요청 발급 전 실패)은 `new_ad` 다.

**`unlock-client.ts`**: `postAdRequest` 는 `POST /api/ad-unlock/requests` 에 `content-type: application/json` 과 `{ product, subjectId, locale }`. 응답 `status` 가 `created`+문자열 `requestId` 면 `created` 이고 `already_open` 이면 `already_open` 이다. 그 밖(오류 꼴·JSON 아님·HTTP 오류)은 `server_failed` 이고 fetch reject 는 `network_failed` 다. `getAdRequestStatus` 는 `GET /api/ad-unlock/requests/<encodeURIComponent(id)>`(`cache: 'no-store'`)이고 `status` 가 네 값 안이면 그 값 아니면 `server_failed` 이며 reject 는 `network_failed` 다.

**`rewarded-ad.ts` 순서**: (1) `loadGpt()` 거짓이면 `unsupported`. (2) `googletag.cmd` 안에서 `defineOutOfPageSlot(unitPath, googletag.enums.OutOfPageFormat.REWARDED)` 가 null 이면 `unsupported`. (3) `slot.addService(googletag.pubads())`·`pubads().setPrivacySettings({ nonPersonalizedAds: true })`·`attachSsvCustomData(slot, customData)`(거짓이면 슬롯을 지우고 `unsupported`). (4) `slotRenderEnded`(`isEmpty`)·`rewardedSlotReady`(바로 `event.makeRewardedVisible()`)·`rewardedSlotGranted`(표시만)·`rewardedSlotClosed` 를 `event.slot === slot` 일 때만 받고 `googletag.display(slot)` 한다. 8000ms 안에 준비가 없거나 `isEmpty` 면 슬롯을 지워 `no_fill` 이다. 준비가 오면 시한 타이머를 지운다. (5) 닫힘에서 슬롯을 지운 뒤 표시가 있으면 `closed_after_grant` 없으면 `closed_early`. `show` 는 던지지 않고(`try/catch` 로 `unsupported`) 결과는 한 번만 낸다. 리스너·타이머는 결과를 낼 때 모두 걷는다. `googletag` 타입은 이 파일 안 최소 인터페이스로 쓰고 `any` 를 쓰지 않는다. `attachSsvCustomData` 후보(미확인): `slot.setConfig({ rewardedServerSideVerificationOptions: { customData } })` 이고 `typeof slot.setConfig === 'function'` 일 때만 부른다. 이름이 확인된 것이 아니고 시험 대역도 같은 이름을 쓰므로 운영 점검이 바로잡는다.

**패널(`RewardUnlockPanel.tsx`)**: 루트 `<div>` 가 `TrackOnFirstView event="reward_offer_view" params={{ product, surface, locale }}` 의 자식이다. `aria-busy` 는 `starting`·`watching`·`checking`·`granted` 에서만 `true` 다. 안: `reward_notice`(`<p>` 항상) 다음 상태별 한 덩어리. `idle`·`starting`·`watching` 은 `watch_button`(`<button type="button">` 이고 `starting`·`watching` 에서 `disabled`). `checking`·`granted` 는 `checking_message`(`role=status` 점 셋 `aria-hidden` 과 문구). `unavailable` 은 `unavailable_message`(`role=status`)와 `retry_button`. `error` 는 `fail_message`(`role=alert` 문구는 `failNotConfirmed`·`failNotFinished`)와 `retry_button`. `offline` 은 `fail_message`(`failOffline`)와 `retry_button`. 02 는 맨 아래에 `browser_note` 를 늘 둔다. 띠 요소의 `textContent` 는 문구와 정확히 같아야 한다(아이콘은 글자 없는 `aria-hidden` SVG 16px 선 굵기 2. 정보·느낌표·연결 끊김).

클래스(색은 `var(--color-*)` 만): 띠 `flex min-h-14 items-center gap-3 rounded-xl bg-[var(--color-gold)]/10 px-4 text-base font-bold text-[var(--color-text)] break-keep`. 점 `h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse motion-reduce:animate-none`(둘째·셋째는 `[animation-delay:200ms]`·`[animation-delay:400ms]`). 01 버튼 `flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--color-line)] px-5 text-sm font-semibold text-[var(--color-text)] break-keep disabled:opacity-60`. 02 버튼은 `buttonPrimary` 에 `w-full`. `outline-none`·`→`·영문 대문자 눈썹·왼쪽 색 줄은 쓰지 않는다(`ui_lint`).

**처리기**: 누름은 `dispatch(press)` → `trackEvent('reward_ad_start', { product, surface, locale })` → `postAdRequest`. `created` 면 `request_created` 뒤 `driver.show({ unitPath, customData: requestId })`. `already_open` 이면 `openGranted()`. 드라이버 `unavailable` 은 `!unavailableTracked` 일 때만 `reward_ad_unavailable`(`{ product, locale, reason }`)을 보낸 뒤 `ad_outcome` 을 dispatch 한다. `closed_after_grant` 는 `ad_outcome` 뒤 `waitForGrant(requestId, { fetchImpl })` 결과를 `grant_result` 로 dispatch 한다. `closed_early` 는 `ad_outcome` 뒤 `getAdRequestStatus` 한 번으로 `granted` 면 열고 아니면 `grant_result: not_finished` 다. `openGranted()` 는 `rememberFreshGrant({ product, subjectId })` 뒤 01 이면 `router.push(detailHref)` 02 면 `router.refresh()` 다.

**서버 컴포넌트**: `RewardCard` 는 `<section data-ux-key=reward_card className={`${card} p-5`}>` 안에 `h2` 상품 이름(`font-display text-xl text-[var(--color-gold-soft)]`)·소개 `<p>`(muted 14px)·`includes` `<ul>` 다음 `ad_offer` 면 패널(`screen="01"` `unitPath={slot.unitPath}`) `ad_unlocked` 면 `unlocked_note`(`unlockedNoteText`)와 `view_detail`(`<a href={detailHref}>` 테두리 버튼)을 둔다. `ad_unlocked` 에는 보상 고지·광고 버튼·패널이 없다. `RewardUnlockScreen` 은 `h1`(`font-display text-3xl break-keep text-[var(--color-gold-soft)]`)·`intro`(null 아니면)·`preview`(null 아니면 `epicUxKey("04","preview_card")` 카드)·`reward_block`(`<div className="mt-6">` 테두리·바탕 없음) 안 패널(`screen="02"` `detailHref={premiumCheckoutPath(product, locale, subjectId)}`) 순서다. `AdOpenedDetail` 은 `AdGrantTracker`·`h1`·`unlocked_note`(02 `text-sm` muted)·`detail_body`(02) 안에 `MatchPaidItemsView`(`paidItems` 와 `paidItemsLabels` 가 둘 다 있을 때만)와 `OpenedReport`(`focusFirstSection` 없음) 순서다.

**조립**: `monetization` 이 있고 `kind !== 'unchanged'` 이면 `paidSlotContent = 'reward_card'`(`paidSlotContentOf` 보다 먼저)·`paidSlotShown` 참·`luckDeepEntryShown` 거짓·href·label null 이다. `stickyBuyBarShown` 은 기존 식이 거짓을 낸다. 없거나 `unchanged` 면 출력이 지금과 같다. `ResultBody.tsx` 는 `rewardCard?: JSX.Element | null`(기본 null)을 `paidSlotChild` 식 마지막 갈래로 더한다.

### 비인수 시험에 더할 것

- `events-epic-20261104.test.ts` 112행 `toEqual` 에 `reward_offer_view`·`reward_ad_start`(`product`·`surface` `["result_card","detail"]`·`locale` `["ko","en"]`) `reward_ad_granted`(`product`·`locale`) `reward_ad_unavailable`(`product`·`locale`·`reason` `["no_fill","unsupported"]`)를 더한다.
- `ResultBody.test.tsx`: `SLOTS` 에 `rewardCard: <b>광고 카드</b>` 를 더하고 211행 목록에 `"reward_card"` 를 넣어 기대값을 `["안내 카드","리포트","판매 안내","광고 카드"]` 로 한다.
- `assemble.test.ts`: `ad_offer`·`ad_unlocked` 에서 `[paidSlotContent, stickyBuyBarShown]` 이 `["reward_card", false]` 이다. `purchased: true` 를 함께 넘겨도 같고 페이지가 `paidSlotShown` 거짓·`luckDeepEntryShown` 참을 넘겨도 모델이 참·거짓으로 고친다. `unchanged` 는 `monetization` 없음과 같은 모델이다.
- `RewardUnlockPanel.test.tsx`: 파일 머리 `@vitest-environment jsdom`(`ResultBody.test.tsx` 머리와 같은 JSX 프라그마)이고 `next/navigation` 은 `vi.mock` 으로 `useRouter` 만 대체한다. `fetchImpl` 은 props 로 넣은 인라인 대역이고 `test/acceptance` 지원 파일은 import 하지 않는다. 첫 화면의 `watch_button`·`reward_notice` 1개와 `browser_note` 는 02 만 광고 없음 문구와 `retry_button` `closed_early` 문구 fetch reject 의 연결 끊김 문구 가격 꼴·결제 Key 0 을 본다.

### 착수 지점

_(승인 뒤 `/implement` 5단계가 적는다)_
