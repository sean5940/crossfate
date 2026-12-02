<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-mode-global-redo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-ad-mode-global-redo-001, REQ-ad-mode-global-redo-002, REQ-ad-mode-global-redo-003, REQ-ad-mode-global-redo-004, UX-ad-mode-global-redo-01, UX-ad-mode-global-redo-02]
tested-by: [TC-ad-mode-global-redo-001, TC-ad-mode-global-redo-002, TC-ad-mode-global-redo-003, TC-ad-mode-global-redo-004, TC-ad-mode-global-redo-005, TC-ad-mode-global-redo-006, TC-ad-mode-global-redo-007, TC-ad-mode-global-redo-008]
decided-by: [ADR-0061, UXDR-0056]
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
  - .planning/epics/ad-mode-global-redo/context/TASK-1.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-ad-mode-global-redo-TASK-1-d27a1212864f
---

# TASK-1: 광고 미리 준비, 까닭별 대체 안내, 중간 이탈과 다시 보기, 이벤트 자리 옮김

## 1. 목적

광고 모드의 광고 열기 패널이 마운트 때 광고 동의를 읽고 광고를 미리 준비해, 준비된 때만 끝까지 보기 고지와 「광고 보고 열기」 를 보이고, 광고 없음 세 까닭과 중간 이탈을 서로 다른 안내·다음 행동으로 보이게 한다. 결제 모드는 그대로다.

- 연결되는 brief 능력 (Capability): REQ-ad-mode-global-redo-001~004, UX-ad-mode-global-redo-01·02, ADR-0061 2.1~2.7, UXDR-0056 2절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 광고를 볼 수 없을 때 까닭과 다음 행동(다시 시도·동의 바꾸기)을 본다. 광고를 끝까지 봐야 열린다는 고지를 먼저 보고, 중간에 닫으면 「다시 보기」 로 다시 볼 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/ad-unlock/unlock-state.ts`: phase 를 6절 꼴로 바꾼다(`idle`·`starting` 없앰, `preparing`·`ready`·`early_closed` 더함, `errorReason` 에서 `not_finished` 없앰, `offerViewTracked`·`showWhenPrepared` 더함). 이벤트 집합과 `retryPlan` 반환값(`prepare_again`·`rewatch`·`check_same_request`·`none`)을 6절대로.
  - `apps/web/components/ad-unlock/rewarded-ad.ts`: `gptRewardedAdDriver.prepare` 를 2.1 3번 순서로 구현(`rewardedSlotReady` 를 쥐고 `show()` 에서 `makeRewardedVisible`, 빈 응답·8000ms 시간 초과는 `no_fill`, `loadGpt` 실패는 `unsupported`, 만료면 `show()` 가 `no_fill`). 옛 `show(input)` 를 지운다.
  - `apps/web/components/ad-unlock/RewardUnlockPanel.tsx`: 마운트 순서(동의 읽기 → `postAdRequest` → `prepare`), 상태마다 버튼 자리 하나(2.2 표), `subscribeAdConsent` 로 `granted` 를 들으면 다시 준비, 「동의 바꾸기」 는 `openConsentBanner(returnFocusTo)`, 언마운트 때 `dispose`. `reward_offer_view` 감쌈을 패널 바깥(지금 177행)에서 `ready` 묶음으로 옮기고 `enabled=!offerViewTracked`·`onTracked=offer_viewed` 로 막는다. `reward_ad_unavailable` 은 처음 `unavailable` 한 번. `reward_ad_start` 는 press·rewatch·확인 실패 뒤 새 광고마다.
  - `apps/web/components/ad-unlock/RewardCard.tsx`·`RewardUnlockScreen.tsx`: 패널을 `TrackOnFirstView` 로 감싼 곳이 있으면 없앤다. props 는 그대로.
  - `apps/web/components/ad-unlock/messages.ts`·`apps/web/i18n/{ko,en}/adUnlock.json`: `failNotFinished` 를 지운다.
  - `apps/web/test-support/ad-unlock.ts`: `fakeRewardedAdDriver` 의 옛 `show(input)` 를 지우고 `prepare` 만 남긴다.
  - 단위 시험(엔지니어 소유, CIC-0001 에서 돈다): `apps/web/components/ad-unlock/__tests__/unlock-state.test.ts` 의 `reward unlock reducer redo transitions`, `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` 의 `ad unlock messages match spec`(기대값을 이 에픽 문구 표로), `apps/web/lib/analytics/__tests__/ad-consent.test.ts` 의 `ad consent cookie read and write`. `RewardUnlockPanel.test.tsx`·`rewarded-ad.test.ts`·`unlock-client.test.ts`·`reward-card-screen.test.tsx`·`ad-unlock.test.ts` 의 가짜 드라이버 시험(850·859행)·`events-ad-open-global.test.ts` 를 새 동작에 맞춘다.
  - `.planning/epics/ad-mode-global-redo/impl/TASK-1.md`: 구현 문서.
- 명시적 제외 (non-goals): 서버 API 응답 타입·저장소 인터페이스·D1 표(2.7), 결제 모드 화면 코드(2.6), 광고 항목 동의 배너 UI와 `setAdConsent` 를 배너에 잇는 일(ad-open-global-i2-redo 몫, 2.3), `test/acceptance/`·`integration_test/acceptance/`(QA 소유), `.github/`, DESIGN.md 색 추가.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - 결제 모드(`loadMonetizationSlot` 이 `unchanged`)에서는 패널이 그려지지 않아야 한다. 광고 스크립트 요청 0건(TC-008).
  - 확인 실패(`not_confirmed`, 20초)·연결 끊김(`offline`)·열림(`granted`)·`AdGrantTracker` 의 `reward_ad_granted` 는 ADR-0037 그대로다.
  - 앞 에픽 인수 시험(TASK-0d 가 고친 것 포함)이 모두 green 이어야 한다.
  - 해요체 검사, 버튼 위계(01 테두리·02 주 버튼), `prefers-reduced-motion` 에서 점 셋 멈춤.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 TASK-0a·TASK-0d 머지).
- 외부 자원·결정: ADR-0061(context/TASK-1.md 2절 사본, 6절은 context/TASK-0a.md 2절), UXDR-0056, brief 4절 UX 상태·문구 표.

## 4. 검증 기준

- [ ] V1: `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다(CIC-0001 다섯 명령. 테스트 명령은 `corepack pnpm test --exclude '**/acceptance/**'`).
- [ ] V2: `corepack pnpm test test/acceptance/ad-mode-global-redo integration_test/acceptance/ad-mode-global-redo` 에서 TC-ad-mode-global-redo-001~008 시험이 모두 통과하고 건너뛴 시험이 0건이다(widget 001~007, integration 008).
- [ ] V3: `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 가 모두 통과한다(TASK-0d 가 고친 TC-ad-open-global-002·004·005·006·007·009 포함, 결제 모드 보존).
- [ ] V4: 단위 시험 이름이 있다. `git grep -n "reward unlock reducer redo transitions" -- apps/web/components/ad-unlock/__tests__/unlock-state.test.ts`, `git grep -n "ad consent cookie read and write" -- apps/web/lib/analytics/__tests__/ad-consent.test.ts`, `git grep -n "ad unlock messages match spec" -- apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts` 가 각각 1건 이상이고 V1 게이트에서 통과한다.
- [ ] V5: 옛 갈래가 없다. `git grep -nE "failNotFinished|not_finished" -- apps/web/components/ad-unlock apps/web/i18n apps/web/test-support` 가 0건이고 `git grep -nE "\"idle\"|\"starting\"" -- apps/web/components/ad-unlock/unlock-state.ts` 가 0건이다.
- [ ] V6: 변경 범위. `git diff --name-only epic/ad-mode-global-redo...HEAD -- test integration_test .github` 가 비어 있다.
- [ ] V7: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 가운데 경로가 `components/ad-unlock/` 로 시작하는 줄이 0개다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md
- 기본 갈래: GPT 가 `rewardedSlotReady` 이벤트를 쥐고 나중에 `makeRewardedVisible` 을 부르는 꼴이 jsdom 대역으로만 확인된다. 실제 Ad Manager 동작은 스위치 켜기 전 운영 점검(ADR-0037 2.11)이 본다. 이 task 는 ADR-0061 2.1 대로 구현하고 판정 요약에 적는다. 근거 ADR-0061 3절 Risks 둘째 줄.
- 기본 갈래: 「다시 시도」 끝에 또 비면 같은 까닭 안내로 머물고 `reward_ad_unavailable` 은 다시 보내지 않는다(`unavailableTracked`). 근거 ADR-0061 2.5.
- 기본 갈래: `consent_granted` 는 `unavailable(no_consent)` 에서만 `preparing` 으로 간다. 다른 phase 에서 받은 바뀜은 무시한다. 근거 ADR-0061 6절 리듀서 주석.
- 기본 갈래: 첫 렌더(SSR)는 `preparing` 이다. 동의 거절 방문자가 잠깐 준비 문구를 보는 것은 ADR-0061 3절 Negative 넷째 줄이 받아들인 것이다.
- 남은 위험: 인수 시험 파일은 typecheck 밖이라 타입을 바꿔도 CIC-0001 이 잡지 않는다. V2·V3 가 런타임으로 본다.

### blocked 사유 (2026-12-02)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 앞 에픽 인수 시험 TC-ad-open-global-002 (1)이 서버 렌더의 watch_button을 단언해 첫 렌더가 preparing인 새 설계와 충돌하므로 QA 수정이 필요합니다. · 세션 125e2fc8-5db5-4261-9b52-9cb12d17e978 · 기록: ultra_run_one (2026-12-02)

### 시험 수정 요청 (2026-12-02)

QA 시험 수정 task 를 만들지 않았다: 워커가 TEST_FIX 줄(path=… why=…)을 남기지 않았다. 사람이 판단한다.

### 시험 수정 머지 (2026-12-02, TASK-2)

QA 시험 수정 task TASK-2 PR #990 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.
