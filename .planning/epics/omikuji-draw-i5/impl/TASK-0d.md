<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i5
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/tasks/TASK-0d.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 아홉을 인수 시험으로 쓰고 env 시험을 두며 저장 상태 문단 Key 이름을 옮긴다

## 판정 요약

- 만드는 것: 인수 시험 다섯 파일(TC-001~009)과 env 시험 두 파일, 도우미(`support/`), 앞 증분 시험 두 곳의 `save_status` Key 이름 바꾸기입니다. `apps/**` 는 바꾸지 않았습니다.
- 지금 판정할 것: V2 문구 한 곳이 실제와 다릅니다. TC-002 (2)(같은 끝 어절 4편 풀)는 지금 구현에서도 위반을 내 통과합니다. 실제로 red 인 것은 상수 확인(`HYUNG_CLOSING_CLEAR_MAX` 가 2)과 (4)입니다. TC 원문대로 풀을 만들었고 억지로 실패시키지 않았습니다.
- 남은 위험: TC-001 (2) 는 S4a 주대로 `test/acceptance`·`integration_test/acceptance` 전체에서 현재 단추 Key 를 찾도록 범위를 넓혔습니다. 이 세션은 바꾼 파일이 많아 impl-plan·impl-worker subagent 를 썼습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V2 의 「TC-002 (2) 실패」 문구가 실제 동작과 다름 | 사람 | 테스트 계획 N절에 올리거나 V2 문구를 고칠지 정한다 |

## 1. 가정·전제

- A1: TC-001·002·005 의 관측 항목은 TC 마다 `it` 하나 안에서 `runSteps`(support/helpers.ts)로 차례로 돌리고 이름 끝에 `(1)(2)(3)` 같은 표지를 모아 붙입니다. 한 항목이 실패해도 뒤 항목이 돌고(`plan-qa-07`) 하나라도 실패하면 `AssertionError` 하나로 끝납니다. 처음에는 항목별 `it` 로 나눴으나 red-first 판정(`red_first_check.tc_verdict`)이 기준에 없던 TC 의 테스트 중 green 이 하나라도 있으면 `red_first_missing` 으로 막아서 한 `it` 로 묶었습니다(PR #760 재개).
- A2: TC-003 의 「눌리지 않는다」는 `disabled` 또는 `aria-disabled="true"` 로 판정합니다.
- A3: 저장 실패 진입점은 앞 증분 TC-004 와 같은 `toBlob` 이 `null` 을 내는 길입니다(`support/tc123.ts` 의 `holdToBlob`). 새 주입 지점을 더하지 않았습니다.
- A4: TC-005 (다) 의 「같은 렌더」 는 새 `it` 안의 같은 조작(켜짐 저장, 첫 누름, 절반만 눌렀다 놓기, 다시 누르기)으로 옮겼습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/omikuji-draw-i5/support/*.ts` | 신규 | 소리·iOS·센서 권한 대역과 i5 상수. 앞 증분 도우미는 다시 내보냄 | read |
| `test/acceptance/omikuji-draw-i5/env.test.ts`·`env.test.tsx` | 신규 | env 시험 | read |
| `test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts` | 신규 | TC-001·002 | read |
| `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx` | 신규 | TC-003 | read |
| `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` | 신규 | TC-007·008·009 | read |
| `test/acceptance/omikuji-draw-i5/task2-sound.test.tsx` | 신규 | TC-004·005 | read |
| `test/acceptance/omikuji-draw-i5/task2-draw-event.test.tsx` | 신규 | TC-006 | read |
| `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` | 수정(1줄) | 저장 상태 문단 Key 이름 | read |
| `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx` | 수정(2줄) | 저장 상태 문단 Key 이름 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 도우미·env 시험·이름 바꾸기 | support, env 둘, 앞 증분 시험 둘 | env 20건 통과, `gate_verify.sh` 다섯 명령 green |
| 2 | TC 시험 다섯 파일 | task1-*·task2-* | 인수 시험 전체 실행, base 와 견줌 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1·2 | integration·widget | i5 디렉터리 실행에서 001·002·003·005(다) 가 AssertionError 로 실패, env 통과 |
| V2 | 2 | integration | TC 별 첫 실패 단언은 6절 |
| V3 | 1 | static | 앞 증분 두 `it` 이 `save_status` 단언에서만 새로 실패 |
| V4 | 2 | static | `apps` diff 빈 출력 |
| V5 | 1·2 | static | 옛 Key 패턴 Grep 0줄, `gate_verify.sh` green |

## 5. 리스크·트레이드오프

- 앞 증분 두 시험은 TASK-1 이 Key 를 옮기기 전까지 CIC-0002(비필수)에서 red 입니다.
- TC-002 (2) 는 계획 문구와 달리 지금도 통과합니다(판정 요약 참고).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(env) 충족 · 20건 통과. V3 충족 · 6절 아래 표. V5 충족 · Grep 0줄 | skip: `apps/web` 공용 심볼을 바꾸지 않았다 | iOS 규칙 판정을 뒤집어 env 시험 1건이 red 로 변함을 확인 후 원복 | 테스트: `test/acceptance/omikuji-draw-i5/env.test.ts`·`env.test.tsx` ← V1 — 케이스 20개<br>테스트 이름: 신규 파일이라 겹침 없음<br>기존 시험 수정: `task3-share.test.tsx`·`task1-save-image.test.tsx` 는 Key 인자만<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1·V2 충족 · 아래 표. V4 충족 · `git diff --stat origin/epic/omikuji-draw-i5 -- apps` 빈 출력 | skip: 시험 파일만 추가 | TC-001·002 네 단언, TC-003 Key 되돌려 전부 통과 확인, TC-004·007·008·009 입력 변조로 red 확인 후 원복 | 테스트: `test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts`·`task1-save-status.test.tsx`·`task1-events.test.tsx`·`task2-sound.test.tsx`·`task2-draw-event.test.tsx` ← V1·V2 — 케이스 TC-001 3·TC-002 6·TC-003 1·TC-004 1·TC-005 5·TC-006 3·TC-007 6·TC-008 2·TC-009 3<br>테스트 이름: 신규 파일이라 겹침 없음<br>기존 시험 수정: 없음<br>주석 문체: 직역·의인화·자리 0건 |

TC 별 결과(인수 시험 전체 1767건 중 13건 실패. base 는 6건 실패이고 그 6건은 이 task 와 무관해 같은 이름으로 base 에도 있다):

| TC | 결과 | 첫 실패 단언 |
|---|---|---|
| 001 | (1)(2) 통과(한 `it` 안) | (3) `expected [] to have a length of 1 but got +0` (`MOVED_UX_KEYS` 가 빈 배열) |
| 002 | (1)(2)(3)(5) 통과 | 전제 `HYUNG_CLOSING_CLEAR_MAX: expected 2 to be +0`, (4) `expected 0 to be greater than or equal to 1` |
| 003 | 실패 | 첫 화면 (1) `저장 상태 문단 개수: expected [] to have a length of 1 but got +0` |
| 004·006·007·008·009 | 통과(`baseline: green`) | - |
| 005 | (가)(나)(라)(마) 통과 | (다) `두 번째 누름 직후 재생 기록 수 … expected 6 to be 4` |

새로 실패한 앞 증분 시험(모두 `save_status` Key 단언):

- `TC-omikuji-draw-i3-006 (2) 02.save_status 글: expected '' to be '이미지를 저장했어요'`
- `TC-omikuji-draw-i4-004 (3) 02.save_status 글: expected '' to be '이미지를 만들지 못했어요. 한 번 더 눌러 주세요.'`

base 대조: `.worktrees/` 아래 detached worktree 에서 같은 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)을 JSON 으로 받아 실패 이름을 견줬다. 6건은 양쪽에 같다(epic-20261104-034, epic-20261115-i2-002·003·004·007, result-expectation-gap-035).
