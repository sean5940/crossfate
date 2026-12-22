<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: epic-20261220-i2
task-id: TASK-3
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/tasks/TASK-3.md
  - .planning/epics/epic-20261220-i2/context/TASK-1.md
  - .planning/epics/epic-20261220-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 새 입구 글과 새 오류 상태에 맞춰 앞 에픽 시험 고치기

## 판정 요약

- 만드는 것: 앞 에픽 인수 시험의 옛 입구 글과 옛 「찾을 수 없음」 화면 기대값을 새 테스트 계획에 맞춘다.
- 지금 판정할 것: 첫 화면 입구 글에 「뽑기」 가 꼭 있어야 하는가. 승인된 두 계획이 서로 다르다.
- 멈춘 이유: 앞 에픽 계획은 「뽑기」 를 요구한다. 이번 계획이 정한 글에는 「뽑기」 가 없다. 시험만 고쳐서는 둘을 함께 지킬 수 없다.
- PR 은 열지 않았다. 고친 시험은 이 가지에 커밋해 두었다.
- 남은 위험: 목록 밖 TC 두 개가 red 다(N절). 이 task 는 그 기대값을 바꿀 수 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-ko-omikuji-2026-11-001 의 「뽑기」 요구 | 사람 | 아래 두 안 가운데 하나를 고른다 |
| TC-omikuji-draw-i3-001 이 옛 뽑기 표를 읽는다 | QA | 쪽지 기록을 읽게 고칠 task 를 정한다 |
| TC-omikuji-draw-i4-010 의 `checkout_view` 0건 | QA | 원인을 확인하고 고칠 task 를 정한다 |

입구 글의 두 안이다.

- (가) 권장: 앞 에픽 TC 의 「뽑기」 요구를 새 글에 맞춰 바꾼다. `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx` 를 고칠 목록에 넣는다.
- (나) 새 입구 글에 「뽑기」 를 넣는다. 이번 에픽 계획과 TASK-1 구현을 함께 바꾼다.
- (가)를 권하는 까닭: 새 글은 이번 에픽이 글자까지 정한 값이고 TASK-1 이 이미 그대로 구현했다.

## 6. 자가검증 기록

worktree 는 TASK-1 가지의 `9359b171` 에서 잘랐다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미충족 · static 바꾼 줄의 근거는 아래 표에 있다. TC-ko-omikuji-2026-11-001 은 계획을 바꿔야 해서 멈췄다<br>V2 미충족 · integration 묶음 실행에서 4건이 red 다<br>V3 충족 · static 커밋한 파일은 고칠 목록의 시험 여섯 개와 이 문서다 | 미사용. 시험 파일만 고쳤다 | 해당 없음. 시험 수정 task 라 red 를 먼저 만들지 않는다 | 테스트: 아래 표의 여섯 파일<br>테스트 이름: 바꾸지 않았다<br>케이스 판단: 새 케이스를 더하지 않고 기대값만 바꿨다<br>주석 문체: 한국어 평서문 |

### 바꾼 줄과 계획 원문

`context/` 는 `.planning/epics/epic-20261220-i2/context/` 다.

| 시험 | 바꾼 것 | 따른 계획 |
|---|---|---|
| `integration_test/acceptance/ko-omikuji-2026-11/support/constants.ts` | `LINK_TEXT` | `context/TASK-0d.md` 71행, `context/TASK-1.md` 175행 |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` | 오류 화면의 Key 셋·글·링크 | `context/TASK-0d.md` 254~258행 |
| `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` | 오류 화면의 Key | `context/TASK-0d.md` 254~256행 |
| `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` (마) | 오류 화면의 Key | `context/TASK-0d.md` 256행 |
| 같은 파일 (가)(나) | 옛 뽑기 표 대신 쪽지 기록의 `grade` 와 견준다 | `context/TASK-0d.md` 118행 |
| `test/acceptance/epic-20261119-i3/tc-008-calm-controls.test.tsx` | 상태 (9)의 두 컨트롤 | `context/TASK-1.md` 282행 |
| `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html` | 무료 안내 줄을 옛 결제 안내로 되돌렸다 | `tasks/TASK-3.md` 45행, ADR-0075 2.5 |

- 옛 오류 화면의 Key 가 0개인지도 함께 본다.
- (가)(나)의 식별자 검사는 쪽지 기록의 뽑기 ID·시조·풀이로 채웠다. 옛 표는 비어 있어 토큰만 견주고 있었다.
- 골든은 시험으로 다시 뽑지 않았다. 손으로 되돌린 뒤 `git diff --stat 32f21068` 차이가 0 임을 확인했다. 이 worktree 의 골든 시험도 통과한다.
- `test/acceptance/epic-20261220/support/kit.ts` 와 `test/acceptance/seo-geo-aeo` 는 이미 통과해 고치지 않았다.

### 돌린 명령과 결과

공통 앞부분은 `aic-gate-verify run --base origin/feat/epic-20261220-i2-TASK-1` 이다.

| 범위 | 결과 줄 |
|---|---|
| `--only` 없이 전체 | `GATE_VERIFY_RESULT=green checks=5 sha=9359b171` |
| 목록의 시험 일곱 갈래 | `Tests 4 failed / 214 passed (218)`, `GATE_PARTIAL_RESULT=red files=7` |

- 일곱 갈래: `ko-omikuji-2026-11`, i3 `task2-result-server`, `omikuji-draw-i4`, `tc-008-calm-controls`, `draw-flow`, `seo-geo-aeo`, `golden-closed-phase`.
- 전체 게이트는 인수 시험을 돌리지 않는다. 위 4건은 그래서 전체 게이트에 나오지 않는다.
- `aic-tc-preview`·`aic-verify-reported-tests`·`/review` 는 돌리지 않았다. PR 전에 멈췄기 때문이다.

## N. Notes

### 남은 red 4건

| TC | 멈춘 단언 | 까닭 |
|---|---|---|
| TC-ko-omikuji-2026-11-001 | `tc-001-entry.test.tsx` 93행, 글자에 「뽑기」 | 두 계획이 부딪힌다 |
| TC-omikuji-draw-i3-001 (sqlite·file 2건) | `task2-result-server.test.ts` 148행, 저장된 첫 행 | 새 뽑기는 쪽지 표에 쌓이는데 시험은 `listDrawRows` 로 옛 표를 읽는다. 목록 밖 TC 다 |
| TC-omikuji-draw-i4-010 | `task3-events.test.tsx` 348행, `checkout_view` 1건 | 무료 열기 때문으로 추정한다. 확인하지 않았다. 목록 밖 TC 다 |

- `epic-20261220/impl/TASK-2.md` 66행도 옛 표 때문에 red 라고 적었다. TASK-1 이 만든 red 가 아니다.

### 부딪히는 두 계획

- 앞 에픽: `.planning/epics/ko-omikuji-2026-11/context/TASK-0d.md` 52행이 입구 글자가 「뽑기」 를 담는다고 정했다. 같은 에픽 `brief.md` 79행도 같다.
- 이번 에픽: `context/TASK-0d.md` 71행이 입구 글을 「흔들어 뽑는 오늘의 운세도 하루 세 번 무료예요」 로 정했다.
- TC-ko-omikuji-2026-11-001 은 93행에서 멈춘다. 그 뒤 단언(안내 글 등)이 통과하는지는 보지 못했다.

### 골든과 TASK-0e

- `context/TASK-0e.md` 1a절은 이 골든을 무료 안내로 바꾸라고 적었다.
- 이 골든을 쓰는 `golden-closed-phase.test.tsx` 는 42행에서 무료 열기를 끈다. 그래서 옛 결제 안내가 나온다.
- 이 task 명세 45행이 옛 안내가 맞다고 정해 그대로 따랐다.

### 커밋하지 않은 변경

- 게이트를 돌리면 `apps/web/tsconfig.json` 이 다시 쓰인다. 이 task 의 변경이 아니라 커밋에서 뺐다.
