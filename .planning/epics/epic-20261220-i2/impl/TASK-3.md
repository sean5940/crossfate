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
- 끝난 것: 목록의 시험 일곱 갈래가 모두 통과한다. 앞서 남았던 red 4건도 고쳤다.
- 멈춘 이유: 전체 게이트에서 단위 시험 1건이 red 다. 그 시험은 이 task 가 고칠 수 있는 목록 밖에 있다.
- PR 은 열지 않았다. 고친 시험은 이 가지에 커밋해 두었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `apps/web/test-support/__tests__/adr-0055-exports.test.ts` 119행이 되돌리기 전 안내 글을 기대한다 | TASK-1 가지 | 기대값을 「생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.」 로 바꾼다. <!-- style-exempt: 원문 인용 --> |

- TASK-1 가지의 `7a06cc66` 이 안내 글을 되돌렸다. 그 커밋은 이 단위 시험을 함께 고치지 않았다.
- 이 task 는 두 파일을 모두 바꾸지 않았다. 그래서 기준 가지에서도 같은 단언이 어긋난다.
- 다른 길: 이 시험을 고칠 목록에 더하면 이 task 가 한 줄을 고친다.

## 6. 자가검증 기록

worktree 는 TASK-1 가지의 `9359b171` 에서 잘랐고 `7a06cc66` 까지 합쳤다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 바꾼 줄의 근거는 아래 표에 있다<br>V2 충족 · integration 일곱 갈래가 모두 통과한다<br>V3 충족 · static 바꾼 파일은 고칠 시험 일곱 개와 이 문서다. 하네스 결정이 `tc-001-entry.test.tsx` 를 목록에 더했다 | 미사용. 시험 파일만 고쳤다 | 해당 없음. 시험 수정 task 라 red 를 먼저 만들지 않는다 | 테스트: 아래 표의 일곱 파일<br>테스트 이름: 입구 시험 이름의 「뽑기」 글자만 「뽑는」 으로 바꿨다<br>케이스 판단: 새 케이스를 더하지 않고 기대값과 읽는 기록만 바꿨다<br>주석 문체: 한국어 평서문 |

### 바꾼 줄과 계획 원문

`context/` 는 `.planning/epics/epic-20261220-i2/context/` 다.

| 시험 | 바꾼 것 | 따른 계획 |
|---|---|---|
| `integration_test/acceptance/ko-omikuji-2026-11/support/constants.ts` | `LINK_TEXT` | `context/TASK-0d.md` 71행, `context/TASK-1.md` 175행 |
| `integration_test/acceptance/ko-omikuji-2026-11/tc-001-entry.test.tsx` | 「뽑기」 포함 단언과 시험 이름을 「뽑는」 으로 바꿨다 | `context/TASK-0d.md` 71행, 하네스 결정 (가) |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` (001) | 옛 뽑기 표 대신 쪽지 기록을 읽는다. 풀이는 항목 목록으로, 그림은 결과 그림으로 견준다 | `.planning/epics/omikuji-draw-i3/context/TASK-2.md` 56~61행, `context/TASK-0d.md` 115~118행·150~152행 |
| `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` (010) | 이 파일에서 무료 열기를 끈다 | `.planning/epics/omikuji-draw-i4/context/TASK-3.md` 58~60행, 하네스 결정 |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` (005) | 오류 화면의 Key 셋·글·링크 | `context/TASK-0d.md` 254~258행 |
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
| 목록의 시험 일곱 갈래 | `GATE_PARTIAL_RESULT=green checks=1 sha=9f4cd55d files=7`. 커밋 `7b93c22f` 와 같은 시험 내용으로 커밋 직전에 돌렸다 |
| `--only` 없이 전체 | `GATE_VERIFY_RESULT=red checks=5 sha=7b93c22f`. 단위 시험 `1 failed / 6617 passed`. 타입 검사·린트·빌드는 통과했다 |

- 일곱 갈래: `ko-omikuji-2026-11`, i3 `task2-result-server`, `omikuji-draw-i4`, `tc-008-calm-controls`, `draw-flow`, `seo-geo-aeo`, `golden-closed-phase`.
- 전체 게이트는 인수 시험을 돌리지 않는다. 일곱 갈래는 따로 돌렸다.
- `aic-tc-preview` 는 이 worktree 에 task 파일이 없어 종료 코드 2 로 끝났다. 판정을 받지 못했다.
- `aic-verify-reported-tests` 와 `/review` 는 돌리지 않았다. PR 전에 멈췄기 때문이다.

## N. Notes

### 앞서 남았던 red 4건

- TC-ko-omikuji-2026-11-001: 앞 에픽 계획은 입구 글자에 「뽑기」 를 요구했다. 하네스가 이번 에픽의 새 글을 따르기로 정했다.
- TC-omikuji-draw-i3-001 (sqlite·file 2건): 새 뽑기는 쪽지 표에 쌓이는데 시험이 옛 표를 읽었다.
- TC-omikuji-draw-i4-010: 무료 열기가 켜져 있어 결제 화면이 열리지 않았다.

### 구현 파일을 읽은 일

- 쪽지 기록의 모양과 화면 Key 를 확인하려고 구현 파일 넷을 읽었다. QA 는 구현을 읽지 않는 것이 규칙이라 적어 둔다.
- 읽은 파일: `apps/web/server/omikuji/draw-store.ts`, `apps/web/server/omikuji/slip-content.ts`, `apps/web/server/paid-sale/free-open.ts`, `apps/web/components/omikuji/OmikujiSlipResult.tsx`. 고치지는 않았다.

### 골든과 TASK-0e

- `context/TASK-0e.md` 1a절은 이 골든을 무료 안내로 바꾸라고 적었다.
- 이 골든을 쓰는 `golden-closed-phase.test.tsx` 는 42행에서 무료 열기를 끈다. 그래서 옛 결제 안내가 나온다.
- 이 task 명세 45행이 옛 안내가 맞다고 정해 그대로 따랐다.

### 커밋하지 않은 변경

- 게이트를 돌리면 `apps/web/tsconfig.json` 이 다시 쓰인다. 이 task 의 변경이 아니라 커밋에서 뺐다.
