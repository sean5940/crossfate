<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-mode-global-redo
task-id: TASK-0d
input-docs:
  - .planning/epics/ad-mode-global-redo/tasks/TASK-0d.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0d.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0a.md
  - .planning/epics/ad-mode-global-redo/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 여덟 건과 앞 에픽 시험 맞추기

## 판정 요약

- 만드는 것: 위젯 인수 시험 TC-001~007(`test/acceptance/ad-mode-global-redo/`)과 결제 모드 회귀 TC-008(`integration_test/acceptance/ad-mode-global-redo/`). 공용 도우미 `support/constants.ts`·`support/panel.ts` 를 함께 둔다.
- red-first: TC-001~007 일곱 건이 모두 AssertionError 로 실패한다(import·TypeError·skip 0건). 지금 패널은 누를 때 광고를 요청해서 마운트 뒤 상태 요소를 기다린 단언에서 실패한다. TC-008 은 지금도 통과한다(baseline green 허용).
- 한 TC 에 it 하나: 지금 green 인 부분(예: TC-001 의 조립 대조)이 따로 통과해 TC 가 green 으로 보이지 않게 하려는 것이다.
- 지금 판정할 것:
  - TC-004 의 카드·묶음 Key 는 패널 밖 `RewardCard`·`RewardUnlockScreen` 에 있다. 그래서 TC-004 만 `vi.mock` 으로 `gptRewardedAdDriver` 를 대역으로 바꾸고 감싸개째 렌더한다.
  - TC-007 은 열기 행에 요청 ID 칸이 없어 첫 요청 행의 `grantedAt` 이 null 인지로 「중간 닫힘은 보상 아님」 을 본다.
  - 기다림은 testing-library `findBy` 대신 `flush` 를 되풀이하는 `waitUntil`·`waitForKey` 로 한다. 시간이 다 돼도 Error 가 아니라 assertion 으로 실패하게 하려는 것이다.
- 앞 에픽(ad-open-global) 시험 고침(기본 갈래 1·2):
  - `task3-screens.test.ts` TC-005·006 SSR 단언을 「preparing_message 1, watch_button 0」 으로 바꿨다(갈래 1).
  - 「고치지 않는 것」 목록에 있던 시험도 ADR-0061 의 마운트 뒤 준비 때문에 실제로 깨져 같은 꼴로 고쳤다(갈래 2).
    - `env.test.tsx`: 드라이버 대역 시험을 `prepare`·`shows` 꼴로 바꿨다.
    - `task3-offer.test.tsx` TC-002 (2)(3): 마운트 뒤 스크립트 1·요청 1을 기다리고 누른 뒤에는 준비 수 그대로·띄움 1을 본다.
    - `task2-panel.test.tsx` TC-004: 누르기 전 watch_button 을 기다린다. (라) 는 새 Key `early_close_message`·`rewatch_button` 을 본다. 머리의 `failNotFinished` 줄을 뺐다.
    - `task2-panel.test.tsx` TC-007 (2)(3): 마운트 뒤 대체 안내를 본다. unsupported·스크립트 오류의 문구는 `UNSUP_KO` 다.
    - `task2-events.test.tsx` TC-009: mock 을 `prepare` 로 바꿨다. (4) 는 대체 안내에서 `reward_ad_unavailable` 1·`reward_offer_view` 0·`reward_ad_start` 0이고 다시 시도 뒤에도 더 보내지 않는다. (5) 는 누르지 않고 다시 시도를 누른다.
  - 앞 에픽 시험 실패는 002·004·005·006·007·009 의 15건이고 모두 AssertionError 다. TASK-1 이 채우면 통과할 단언이다.
- TC-008 흉내 (3) 은 진입점이 쿠키 인자를 받지 않아 HTML 비교만 한다(기본 갈래 3).
- 남은 위험: 인수 시험은 typecheck 범위 밖이다. `AD_UNLOCK_MESSAGES_KO.unavailableUnsupported` 같은 칸 이름이 6절과 어긋나도 게이트가 못 잡고 인수 시험 실패로만 드러난다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 인수 시험 한 커밋 | V2 충족: `corepack pnpm test test/acceptance/ad-mode-global-redo` 에서 TC-001~007 일곱 건 실패, 모두 AssertionError. V3 충족: TC-008 1/1 통과(8.3초), integration 폴더 grep `ad-consent\|uxKeyRedo\|AD_UNAVAILABLE_REASON_ATTR\|unavailableText` 0건. V4 충족: TC-ID 여덟이 it 이름 앞머리에 있다. V5 충족: 앞 에픽 68건 중 실패 15건이 002·004·005·006·007·009 뿐이고 모두 AssertionError. V6 충족: 바뀐 경로가 `test/acceptance/**`·`integration_test/acceptance/**`·이 impl 문서뿐이다. V1 은 게이트 래퍼 결과를 PR 본문에 적는다. | 미실행(무인 경로, 관계 질의 불필요) | 구현 전 시험이라 red 가 곧 결과다(위 V2) | 테스트: `test/acceptance/ad-mode-global-redo/tc001-002-unavailable.test.tsx`, `tc003-consent.test.tsx`, `tc004-005-ready-early.test.tsx`, `tc006-007-events.test.tsx`, `integration_test/acceptance/ad-mode-global-redo/tc008-pay-mode.test.ts`<br>앞 에픽에서 고친 테스트(결함 종류: ADR-0061 마운트 뒤 준비로 뒤집힌 단언): `test/acceptance/ad-open-global/env.test.tsx`, `test/acceptance/ad-open-global/task2-events.test.tsx`, `test/acceptance/ad-open-global/task2-panel.test.tsx`, `test/acceptance/ad-open-global/task3-offer.test.tsx`, `integration_test/acceptance/ad-open-global/task3-screens.test.ts`<br>케이스 판단: 까닭 셋(no_fill·unsupported·no_consent) × ko·en, 화면 01·02, 보임 비율 0.4·0.6 경계, 21초 확인 한도를 골랐다<br>주석 문체: 평서문, 앞 에픽 시험 주석 꼴을 따랐다 |

## N. Notes

- `/review` 가 TC-004 의 `renderSurface` 에 가짜 서버가 없는 것을 찾았다. 요청 발급이 실패하면 준비로 넘어가지 않으므로(TC-002 (다)) 구현이 맞아도 TC-004 가 red 로 남는 결함이었다. 가짜 서버를 놓아 고쳤다.
- 같은 리뷰에서 TC-006 (마) 만 대체 안내를 보이기 전에 이벤트 수를 단언하던 것을 (가)~(라)와 같은 순서로 맞췄다. TC-005 머리의 첫 낱말 비교는 늘 참이라 두 문구 전체 비교로 바꿨다.
- 시험 실행이 장비 자리 대기(`GATE_SLOT_BUSY`)로 여러 번 끝났다. 같은 명령을 다시 불러 돌렸다.
