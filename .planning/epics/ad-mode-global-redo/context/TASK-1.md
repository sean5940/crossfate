# context TASK-1 — ad-mode-global-redo

워커가 읽는 정본 사본이다. 6절 시그니처·고정 문구·Key·Source 사실은 context/TASK-0a.md 2·4·5·6절, TC 원문은 context/TASK-0d.md 3절에 있다(같은 blob).

## 1. 원본

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0061-ad-fallback-early-close.md | ecc2342b2a37a668954fd50aa0e988adcb7d92f6 |
| decisions/uxdr/0056-ad-fallback-early-close.md | 27e958dc3624d49a89699a5bee3b5940b716efe0 |
| epics/ad-mode-global-redo/prd.md | 66910ff7f5b43e7fd8fd843ddd3f3455e3bf3e9f |
| epics/ad-mode-global-redo/test-plan.md | 42ce510b6cee08eb023b27504b5fcbfd1a68f2f0 |
| epics/ad-mode-global-redo/analytics-spec.md | 16333be56b3460d0a67921a9ed9d78e0439ef757 |
| epics/ad-mode-global-redo/release.json | 10226d0c07456142dbf0038410f8eed73ff0f28b |

## 2. ADR-0061 2절 Decision (사본, blob ecc2342b)

**결정**: 광고 모드에서 광고 열기 패널이 마운트되면 광고 동의를 먼저 읽는다. 거절이면 GPT 를 부르지 않고 `no_consent` 안내를 보인다. 그 밖이면 요청 ID 를 받아 GPT 보상형 광고를 미리 준비하고, 준비된 광고가 있을 때만 끝까지 보기 고지와 「광고 보고 열기」 를 보인다. 광고 없음은 `no_fill`·`unsupported`·`no_consent` 세 까닭으로, 보상 전 닫힘은 「다시 보기」 가 있는 중간 이탈 상태로 나눈다.

### 2.1 광고 요청 시점

- ADR-0037 2.4 첫 문단(「GPT 는 누를 때 처음 불러온다」, 「페이지를 여는 것만으로는 광고 요청이 0」)을 이 결정이 대신한다. 2.4 의 나머지(비맞춤형 요청, 슬롯 정의, `customData`, 준비 시간 8000ms, 보상 신호의 뜻)는 그대로다.
- 패널이 마운트되면(결과 카드 UX-ad-mode-global-redo-01, 상세 풀이 열기 화면 UX-ad-mode-global-redo-02) 다음 순서로 간다.
  1. 광고 동의 읽기(2.3). `denied` 면 여기서 `unavailable`(`no_consent`)로 끝난다. GPT·요청 API 를 부르지 않는다.
  2. `postAdRequest` 로 요청 ID 받기(ADR-0037 2.5 그대로).
     - `already_open` 이면 `granted`(ADR-0037 2.6 열림 그대로).
     - `network_failed`·`server_failed` 면 `unavailable`(`unsupported`). PRD N절 「네트워크 끊김은 unsupported 안내와 다시 시도」 를 따른다.
  3. `driver.prepare({ unitPath, customData: requestId })`.
     - 안에서 `loadGpt()` 하고 `defineOutOfPageSlot(REWARDED)` 에 `customData` 를 실어 `display` 한다.
     - `rewardedSlotReady` 가 오면 `makeRewardedVisible` 를 부르지 않고 그 이벤트를 쥔 채 `PreparedRewardedAd` 를 돌려준다.
     - 빈 응답(`slotRenderEnded` 의 `isEmpty`)이나 `AD_READY_TIMEOUT_MS` 안에 준비가 없으면 `unavailable`(`no_fill`).
     - `loadGpt()` 실패나 슬롯을 만들 수 없으면 `unavailable`(`unsupported`).
  4. 준비되면 `ready` 다. 끝까지 보기 고지와 「광고 보고 열기」 가 보인다.
- 누르면 `reward_ad_start` 를 보내고 준비된 광고의 `show()` 를 부른다. 안에서 쥐고 있던 `makeRewardedVisible()` 을 부른다. 결과는 ADR-0037 2.4 5번 그대로 `closed_after_grant`·`closed_early` 다.
- 준비된 광고가 화면에 오래 머물러 만료될 수 있다. 그때 `show()` 는 `unavailable`(`no_fill`)로 끝나고 패널은 빈 재고 안내로 간다.
- 요청 ID 는 준비 한 번에 하나다. 재열람 기간(30일)·SSV 확인·토큰 쿠키·D1 표는 ADR-0037 2.2·2.3·2.5 그대로다. 열지 않은 요청 행이 늘지만 행에 개인 값이 없고 기존 24시간 정리(ADR-0037 2.5 6번)로 지운다.
- 「광고 동의가 거절이면 0건」(AC-ad-mode-global-redo-003)과 「결제 모드에서 0건」(AC-ad-mode-global-redo-008)은 남는다.

### 2.2 패널 상태

`unlock-state.ts` 의 리듀서 하나가 상태를 정하고 패널은 상태만 그린다. ADR-0037 의 `RewardUnlockPhase` 에서 `idle`·`starting` 을 `preparing`·`ready` 로 바꾸고 `early_closed` 를 더한다. `error` 의 `not_finished` 는 없앤다.

| UX 상태 | phase | 버튼 자리 | 보내는 이벤트 |
|---|---|---|---|
| loading | `preparing` | `preparing_message`(role=status, 패널 `aria-busy`) | 없음 |
| default | `ready` | `end_notice` 다음 `watch_button` | `reward_offer_view`(2.5) |
| (광고 재생 중) | `watching` | ADR-0037 그대로 | 누를 때 `reward_ad_start` |
| (시청 확인 중) | `checking` | ADR-0037 `checking_message` 그대로 | 없음 |
| empty | `unavailable`(`no_fill`) | `unavailable_message` + `retry_button` | `reward_ad_unavailable`(2.5) |
| unsupported | `unavailable`(`unsupported`) | `unavailable_message` + `retry_button` | 같다 |
| noconsent | `unavailable`(`no_consent`) | `unavailable_message` + `consent_change` | 같다 |
| error(중간 이탈) | `early_closed` | `early_close_message`(role=alert) + `rewatch_button` | 없음 |
| 확인 실패 | `error`(`not_confirmed`) | ADR-0037 `fail_message` 그대로(「확인하지 못했어요」) | 없음 |
| 연결 끊김 | `offline` | ADR-0037 그대로 | 없음 |
| 열림 | `granted` | ADR-0037 그대로 | 상세 화면에서 `reward_ad_granted` |

- 보상 신호 없이 닫히면(`closed_early`) 늦게 도착한 SSV 를 상태 API 로 한 번 묻는다(ADR-0037 2.6 그대로). `granted` 면 열고 아니면 `early_closed` 다. 브라우저 기록과 서버 보상 건수는 바뀌지 않는다(AC-ad-mode-global-redo-005).
- 보상 신호 뒤 SSV 가 20초 안에 오지 않으면 ADR-0037 의 `error`(`not_confirmed`)다. 중간 이탈은 「끝까지 보지 않아…」, 확인 실패는 「확인하지 못했어요…」 로 시작한다.
- 버튼마다 하는 일(`retryPlan`):
  - 「다시 시도」(`unavailable` 의 `no_fill`·`unsupported`): 새 요청 ID 로 다시 준비한다(`prepare_again`). 광고 요청이 1건 더 나간다. 준비되면 `ready` 로 가서 버튼을 보인다. 그때 처음 버튼이 보이면 `reward_offer_view` 를 보낸다.
  - 「다시 보기」(`early_closed`): `reward_ad_start` 를 보내고 새 요청 ID 로 다시 준비한다(`rewatch`). 준비되면 기다리지 않고 바로 `show()` 한다. 준비가 `unavailable` 로 끝나면 그 까닭의 안내로 간다.
  - 확인 실패·연결 끊김 뒤 「다시 시도」: ADR-0037 2.6 대로 같은 요청 ID 로 상태를 먼저 묻고(`check_same_request`), `granted` 가 아니면 「다시 보기」 와 같다.
  - `no_consent` 에는 「다시 시도」 가 없다. 「동의 바꾸기」 만 있다(2.3).
- 끝까지 보기 고지(`end_notice`)는 `ready` 에서 `watch_button` 과 같은 패널 안에 있고 DOM 순서가 앞이다. 보상 고지(`reward_notice`)는 모든 상태에서 그대로이고 문구도 그대로다.
- 버튼 위계는 ADR-0037 2.8 그대로다. 결과 카드(01)는 테두리 버튼, 상세 화면(02)은 주 버튼(`PRIMARY_BUTTON_CLASS`)이다. 버튼 자리에 버튼이 늘 하나다.
- 점 셋 움직임은 `prefers-reduced-motion` 에서 멈춘다(CSS, ADR-0037 2.8 과 같다).

### 2.3 광고 동의를 읽는 자리

context/TASK-0a.md 3절 사본과 같다. 이 task 몫: 패널이 `adConsent()`(기본 `getAdConsent`)를 마운트 때 읽는다. `subscribeAdConsent` 로 바뀜을 듣고 `no_consent` 에서 `granted` 가 오면 페이지를 새로 열지 않고 2.1 의 준비를 시작한다. 「동의 바꾸기」 는 `openConsentBanner(returnFocusTo)` 를 부른다. `null` 은 비맞춤형 요청으로 진행한다.

### 2.4 문구와 까닭 표지

context/TASK-0a.md 3절 사본과 같다. 이 task 몫: `unavailable_message` 에 `data-ad-unavailable-reason` 을 달고 글은 `unavailableText(messages, reason)` 로 고른다. `failNotFinished` 칸을 없앤다.

### 2.5 지표 이벤트

- `reward_ad_unavailable` 의 `reason` 에 `no_consent`(TASK-0a 가 더했다). 매개변수는 `product`·`locale`·`reason` 뿐이다.
- `reward_ad_unavailable` 은 패널 상태의 `unavailableTracked` 로 패널 인스턴스마다 한 번이다. 「다시 시도」 끝에 또 비어도 다시 보내지 않는다. 결과 카드와 상세 화면은 서로 다른 페이지 보기라 각자 한 번이다.
- `reward_offer_view` 는 `ready` 일 때의 고지·버튼 묶음만 ADR-0027 `TrackOnFirstView`(문턱 0.5)로 감싸 보낸다.
  - 지금 구현은 패널 묶음을 감쌌다(`RewardUnlockPanel.tsx` 177행). 이 감쌈을 없애고 패널 안 `ready` 묶음으로 옮긴다.
  - 묶음은 `ready` 를 떠나면 사라지므로 `TrackOnFirstView` 의 `enabled`·`onTracked`(TASK-0a 가 더했다)와 패널 상태 `offerViewTracked` 로 페이지 보기마다 한 번을 지킨다.
  - 대체 안내만 본 페이지 보기에는 묶음이 그려지지 않아 0건이다.
- `reward_ad_start` 는 「광고 보고 열기」 누름과 「다시 보기」 누름, 확인 실패 뒤 새 광고로 가는 「다시 시도」 마다 한 번이다. 빈 재고·불가의 「다시 시도」 는 준비만 하므로 보내지 않는다.
- `reward_ad_granted` 는 ADR-0037 2.9 그대로 상세 화면 `AdGrantTracker` 에서만 보낸다. `early_closed` 에서는 `rememberFreshGrant` 를 부르지 않아 나지 않는다.
- 보내는 길과 동의 조건은 ADR-0024 `trackEvent` 그대로다. 측정 ID 는 빌드 환경 값 `GA4_MEASUREMENT_ID` 로 받고 코드에 적지 않는다. 광고 항목 동의(`ad_consent`)는 광고 스크립트를 부를지만 정하고 GA4 전송 조건은 바꾸지 않는다.

### 2.6 결제 모드

- `loadMonetizationSlot` 이 `unchanged`(결제 모드, 설정 값 없음 포함)면 `RewardCard`·`RewardUnlockScreen` 이 그려지지 않는다. 그래서 미리 준비·동의 읽기·새 문구는 결제 모드에서 하나도 실행되지 않는다. 결제 화면 코드는 고치지 않는다.

### 2.7 응답 타입과 시험 대역

context/TASK-0a.md 3절 사본과 같다. 이 task 몫: `RewardUnlockPhase`·`RewardUnlockState`·`RewardUnlockEvent`·`retryPlan` 을 6절 꼴로 바꾸고, `RewardedAdDriver` 와 `fakeRewardedAdDriver` 의 옛 `show(input)` 를 지우고, 같은 모듈을 부르는 비인수 단위 시험을 같은 커밋에서 고친다.

## 3. ADR-0061 6절 중 패널 동작 (사본, blob ecc2342b)

```text
apps/web/components/ad-unlock/RewardUnlockPanel.tsx   // 'use client'
  export interface RewardUnlockPanelProps { screen: AdUnlockScreen; product: PremiumProduct; subjectId: string; locale: AppLocale; unitPath: string; messages: AdUnlockMessages; detailHref: string; driver?: RewardedAdDriver; fetchImpl?: typeof fetch; adConsent?: () => AdConsent }   // adConsent 기본 getAdConsent
  export function RewardUnlockPanel(props: RewardUnlockPanelProps): JSX.Element
    // 마운트: adConsent() 가 denied 면 consent_denied, 아니면 postAdRequest → driver.prepare. subscribeAdConsent 로 granted 를 듣는다. 언마운트 때 dispose
    // Key(<screen>): reward_notice(p, 늘) → 버튼 자리 하나:
    //   preparing   : preparing_message(p role=status), 패널 aria-busy
    //   ready       : TrackOnFirstView('reward_offer_view', { product, surface, locale }, enabled=!offerViewTracked, onTracked=offer_viewed) > div > end_notice(p) + watch_button(button)
    //   unavailable : unavailable_message(p role=status data-ad-unavailable-reason) + (no_consent 면 consent_change(button) | 아니면 retry_button(button))
    //   early_closed: early_close_message(p role=alert) + rewatch_button(button)
    //   checking·error(not_confirmed)·offline·granted: ADR-0037 그대로
    //   02 는 browser_note(p) 를 버튼 자리 아래에 둔다
    // 01 은 버튼이 테두리 버튼, 02 는 주 버튼(PRIMARY_BUTTON_CLASS)
    // 이벤트: reward_ad_start(press·rewatch·check_same_request 뒤 새 광고), reward_ad_unavailable(처음 unavailable 한 번)
```

## 4. ADR-0061 7절 CI 체크 (사본, blob ecc2342b)

- CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`): 필수. 명령은 이 순서로 한 job 에서 돈다.
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
  - 로컬 게이트(`ultra.config.json` `gates`)와 순서·글자가 같다.
  - 이 에픽에서 덮는 것: 6절 「시험(비인수, 필수 게이트)」(리듀서 전이, 메시지 글자 대조, 광고 동의 쿠키)과 해요체 검사가 2에서 돈다. 3이 `RewardUnlockPhase` 갈래 누락, `AdUnlockMessages` 필수 칸 누락, 없앤 `failNotFinished`·`show(input)` 를 아직 부르는 코드를 잡는다.
- CIC-0002 인수 테스트: 비필수. `corepack pnpm test test/acceptance integration_test/acceptance ...`. 이 task 뒤 green 이어야 한다(task V2·V3).
- 전제: 시험은 네트워크·운영 GA4·Google 광고 서버를 쓰지 않는다. `MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GA4_MEASUREMENT_ID` 를 job 환경에 넣지 않는다. 시크릿은 쓰지 않는다.
- 롤백: 모드 스위치 `MONETIZATION_MODE` 를 비운다. D1 스키마를 바꾸지 않는다.
- 실행 환경: 기존 Cloudflare Workers + OpenNext + D1 그대로. release.json `target: none`(S6 가 열리지 않는다).

## 5. PRD 요구사항 (사본, blob 66910ff7)

- REQ-ad-mode-global-redo-001: 광고 모드에서 광고 열기 제안 자리에 광고를 낼 수 없을 때 시스템은 까닭(no_fill, unsupported, no_consent)마다 다른 안내 문구를 ko·en 으로 보이고, no_fill·unsupported 에는 「다시 시도」 를, no_consent 에는 사이트의 쿠키 동의 선택을 다시 여는 「동의 바꾸기」 를 보이며, 어느 경우에도 결과 화면의 기본 풀이는 그대로 보여야 한다.
- REQ-ad-mode-global-redo-002: 「광고 보고 열기」 를 누르기 전에 끝까지 봐야 열리고 중간에 닫으면 열리지 않는다는 고지를 보여야 하고, 보상 전에 광고를 닫으면 상세 본문을 열지 않고 열기 기록과 서버 보상 건수를 바꾸지 않으며 안내와 「다시 보기」 를 보여야 한다.
- REQ-ad-mode-global-redo-003: 분석 쿠키에 동의한 브라우저에서 대체 안내를 보인 페이지 보기마다 `reward_ad_unavailable` 을 한 번만 `reason` 과 함께 보내고, 대체 안내만 보인 페이지 보기에는 `reward_offer_view` 를 보내지 않으며, 중간에 닫은 광고에는 `reward_ad_granted` 를 보내지 않는다.
- REQ-ad-mode-global-redo-004: 모드 설정 값이 없거나 결제 모드일 때 이번 증분의 대체 안내·「동의 바꾸기」·중간 이탈 고지와 안내를 보이지 않고 배포 전과 같은 결제 흐름을 보이며 광고 스크립트를 불러오지 않는다.

## 6. 검증 대상 TC

TC-ad-mode-global-redo-001~008 원문은 context/TASK-0d.md 3절. 앞 에픽 인수 시험 고침 목록은 context/TASK-0d.md 5절(TASK-0d 가 이미 고쳤다. 이 task 는 그 시험을 고치지 않고 green 으로 만든다).
