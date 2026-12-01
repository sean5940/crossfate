<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: ad-mode-global-redo
task-id: TASK-2
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
  - .planning/epics/ad-mode-global-redo/tasks/TASK-2.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0d.md
related:
  - .planning/epics/ad-mode-global-redo/tasks/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-2 TASK-1 을 막은 QA 소유 시험을 테스트 계획대로 고친다

## 판정 요약

- 만드는 것: `test/acceptance/ad-open-global/task3-offer.test.tsx` 의 TC-ad-open-global-002 (1) 서버 렌더 단언에서 `watch_button` 1개를 `ux.ad_mode_global_redo.<NN>.preparing_message` 1개와 `watch_button` 0개로 바꾼다.
- 지금 판정할 것: 없음. task 2절 지시와 테스트 계획 5절 원문을 그대로 따랐다.
- 남은 위험: 준비 중 안내를 문서 전체가 아니라 카드(`01.reward_card`)·묶음(`02.reward_block`) 안에서 센다. TASK-0d 가 고친 TC-005·006 은 문서 전체에서 센다. 이 파일이 원래 버튼을 카드·묶음 안에서 찾았기 때문에 그 범위를 이어받았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

바꾼 줄과 따른 테스트 계획 원문:

| 바꾼 줄 | 따른 원문 |
|---|---|
| 02 결제 화면 주소: `02.watch_button` 글 `WATCH_KO` 1개 → 묶음 안 `ux.ad_mode_global_redo.02.preparing_message` 1개, `02.watch_button` 0개 | context/TASK-0d.md 5절 S4a 더함 「광고 모드 SSR 첫 렌더는 `preparing` 이라 TASK-1 뒤 `watch_button` 이 없다. 「SSR 에 `ux.ad_mode_global_redo.<NN>.preparing_message` 1개, `ux.ad_open_global.<NN>.watch_button` 0개」 로 고치고 나머지 단언은 그대로 둔다」 (TC-005·006 과 같은 꼴, task 2절) |
| 01 결과·궁합 화면: `01.watch_button` 이 `BUTTON` 이고 글이 `WATCH_KO` → 카드 안 `ux.ad_mode_global_redo.01.preparing_message` 1개, `01.watch_button` 0개 | context/TASK-0d.md 5절 테스트 계획 원문(blob 42ce510b) TC-ad-open-global-002 「(1) 의 SSR 단언(제안·보상 고지·결제 요소 없음)은 그대로다. `01.watch_button` 은 준비가 끝난 뒤에만 있다」, context/TASK-1.md 2.2 표 loading 행 「`preparing` / `preparing_message`(role=status)」 |
| 파일 머리에 `PREPARING_KEY` 도우미를 더함 | 같은 S4a 더함 「새 모듈을 import 하지 않아도 Key 문자열 상수로 볼 수 있다」 |

보상 고지·결제 요소·광고 스크립트·가격 꼴·결제 낱말 단언과 (2)·(3) 은 그대로 두었다. `WATCH_KO` 문구는 머리 단언(`expectHead`)이 계속 지킨다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 1개) | V1 충족 · static, 위 표. V2 충족 · integration `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/ad-mode-global-redo-TASK-1 --only test/acceptance/ad-open-global/task3-offer.test.tsx` → `GATE_PARTIAL_RESULT=green checks=1 sha=ad495483 files=1`, 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=ad495483`. 골든 파일 없음(이 TC 는 골든 오라클이 아니다). V3 충족 · static, 변경 파일은 시험 하나와 이 문서 | 미사용(시험 한 파일 단언 교체라 관계 탐색이 필요 없다) | 01 단언을 Edit 로 옛 기대(`watch_button` 1개)로 잠시 되돌려 돌림 → `TC-002 (1) 결과 화면 광고 모드 01.watch_button: expected [] to have a length of 1 but got +0` (1 failed, 2 passed). 되돌린 뒤 green | 테스트: test/acceptance/ad-open-global/task3-offer.test.tsx (수정)<br>테스트 이름: TC-ad-open-global-002 ... (1) 결과·궁합·두 결제 화면 주소에 광고 열기 제안과 보상 고지만 있고 결제 요소와 광고 스크립트가 없다<br>케이스 판단: 네 화면(결과·궁합·결제 화면 주소 둘) 모두 같은 단언을 돈다. 새 케이스는 더하지 않았다<br>주석 문체: ADR 절 번호와 까닭을 한 줄로 적었다 |

## N. Notes

- task frontmatter `test-fix-base` 대로 worktree 를 `origin/feat/ad-mode-global-redo-TASK-1`(ad495483)에서 잘랐고 PR base 도 그 가지다.
- QA 역할 규칙대로 구현 코드는 읽지 않았다. 원 task 가지 위에서 시험을 돌려 확인만 했다.
