<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: ad-mode-global-redo
task-id: TASK-1
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
  - .planning/epics/ad-mode-global-redo/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 광고 미리 준비, 까닭별 대체 안내, 중간 이탈과 다시 보기, 이벤트 자리 옮김

## 판정 요약

- 만드는 것: 광고 열기 패널이 마운트 때 동의를 읽고 광고를 미리 준비한다. 광고 없음 세 까닭과 중간 이탈은 서로 다른 안내와 다음 행동으로 보인다.
- 지금 판정할 것: task V·ADR-0061 과 다르게 간 결정은 없다. task Notes 의 기본 갈래 넷을 그대로 따랐다.
  - GPT 의 `rewardedSlotReady` 이벤트를 쥐었다가 `show()` 때 `makeRewardedVisible` 을 부르는 꼴은 jsdom 대역으로만 확인했다(`rewarded-ad.ts` 머리 주석). 실제 Ad Manager 동작은 스위치를 켜기 전 운영 점검이 본다.
  - 「다시 시도」 끝에 또 비면 같은 까닭 안내에 머물고 `reward_ad_unavailable` 은 `unavailableTracked` 로 다시 보내지 않는다.
  - `consent_granted` 는 `unavailable(no_consent)` 에서만 `preparing` 으로 간다.
  - 첫 렌더(SSR)는 `preparing` 이다.
- 남은 위험: 인수 시험 파일은 typecheck 범위 밖이다. V2·V3 를 런타임으로 돌려 확인했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (01e5f2c4 리듀서) | V5 충족 · `git grep` 0건(`"idle"`·`"starting"`·`not_finished`) | 직전 세션 기록 없음 | 직전 세션 기록 없음 | 테스트: `apps/web/components/ad-unlock/__tests__/unlock-state.test.ts`<br>테스트 이름: 광고 열기 상태 전이 (ADR-0061 2.2), reward unlock reducer redo transitions<br>케이스 판단: phase 전이·`retryPlan` 반환값·추적 플래그 한 번만 켜짐(상태 전이 결함)<br>주석 문체: 한국어 |
| 2 (73a88c96 드라이버) | V1 게이트 green 에 포함 | 직전 세션 기록 없음 | 직전 세션 기록 없음 | 테스트: `apps/web/components/ad-unlock/__tests__/rewarded-ad.test.ts`, `apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts`<br>테스트 이름: GPT 스크립트 불러오기, GPT 보상형 광고 미리 준비, ad unlock messages match spec<br>케이스 판단: 빈 응답·8000ms 시간 초과는 `no_fill`, `loadGpt` 실패는 `unsupported`, 만료 뒤 `show()` 는 `no_fill`(경계·실패 경로 결함)<br>주석 문체: 한국어 |
| 3 (385e98f0 안내 띠·문구) | V5 충족 · `failNotFinished` 0건 | 직전 세션 기록 없음 | 직전 세션 기록 없음 | 테스트: 새 시험 없음. 문구 칸은 batch 2 의 ad unlock messages match spec 이 본다<br>주석 문체: 한국어 |
| 4 (ad495483 패널) | V2 충족 · TC-001~008 8건 통과, 건너뜀 0. V3 충족 · ad-open-global 인수 시험 통과(두 묶음 합계 13파일 76건). V7 충족 · `ui_lint.py apps/web` 출력 0줄 | 직전 세션 기록 없음 | 직전 세션 기록 없음 | 테스트: `apps/web/components/ad-unlock/__tests__/RewardUnlockPanel.test.tsx`, `apps/web/components/ad-unlock/__tests__/reward-card-screen.test.tsx`<br>테스트 이름: 광고 열기 패널, 결과 화면 광고 열기 카드, 상세 풀이 열기 화면<br>케이스 판단: 마운트 준비 순서·상태마다 버튼 하나·`reward_offer_view` 를 ready 묶음 안에서 한 번만(통합 결함)<br>주석 문체: 한국어 |
| 재검증 (78d1ba3a TASK-2 머지 뒤) | V1 충족 · `gate_verify.sh --base origin/epic/ad-mode-global-redo` 가 `GATE_VERIFY_RESULT=green checks=4 sha=78d1ba3a`. V4 충족 · 세 이름 각 1건. V6 · 이 task 커밋은 `test`·`integration_test`·`.github` 를 바꾸지 않았다(`task3-offer.test.tsx` 차이는 TASK-2 PR #990 머지 몫). `tc_preview.py` 가 `TC_PREVIEW=green tcs=8` | - | - | 테스트: 새 시험 없음(재검증만) |

결정 기록: 앞 에픽 인수 시험 `test/acceptance/ad-open-global/task3-offer.test.tsx` 의 TC-ad-open-global-002 (1)이 광고 모드 서버 렌더에서 `watch_button` 을 단언했다. ADR-0061 2.2 는 첫 phase 를 `preparing` 으로 정해 이 단언이 낡았다. 직전 세션이 `needs_test_fix` 로 멈췄고 QA 시험 수정 task TASK-2(PR #990)가 이 가지에서 그 단언을 준비 중 안내로 고쳐 머지했다. 머지 뒤 위 재검증 줄대로 V1~V7 을 다시 확인했다.

- 결정 기록 (2026-12-02, 하네스): `test/acceptance/ad-open-global/task3-offer.test.tsx` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-2(PR #990)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-2 -->

## N. Notes

- 직전 세션(125e2fc8)이 구현 커밋 넷을 남기고 구현 문서 없이 멈췄다. 이 문서는 재개 세션이 커밋과 게이트 결과로 다시 썼다. graphify·revert-to-red 칸은 그 세션의 기록이 남지 않아 비워 두지 않고 그 사실을 적었다.
- 재개 세션은 원래 task worktree 가 원격보다 두 커밋 뒤처져 있고 빨리감기 명령이 막혀 `.worktrees/wt-ad-mode-global-redo-TASK-1-head`(분리 HEAD)에서 작업했다.
