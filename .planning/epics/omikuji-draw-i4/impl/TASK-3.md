<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i4
task-id: TASK-3
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 효과음 파일 받는 때·소리 켜짐 안쪽 고리·뽑기 화면 Key i4

## 판정 요약

- 만드는 것: 효과음 파일을 소리·진동을 켠 뒤에만 받습니다. 켜짐이 저장돼 있으면 화면이 열릴 때 받습니다. 켜짐 표시는 테두리 굵기 대신 안쪽 고리로 바꿔 너비가 같습니다. 뽑기 화면 Key 두 개(`sound_toggle`·`hold_draw`)를 i4 로 옮깁니다.
- 지금 판정할 것: 없습니다. 실기기 소리와 버튼 너비는 S5 서명(TC-011) 몫입니다.
- 남은 위험: 처음 켠 뒤 한 번은 효과음이 늦거나 빠질 수 있습니다(ADR-0044 Negative).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 바꿀 파일이 소스 셋과 시험 다섯으로 셋을 넘지만 한 batch 로 묶어 이 세션이 직접 구현했습니다(impl-plan·impl-worker subagent 를 쓰지 않음). 소스 셋이 서로 얽혀 나누면 같은 파일을 두 번 고칩니다.
- A2: 첫 증분의 「꾹 눌러서 뽑기」 Key(`ux.omikuji_draw.01.hold_button`)를 `ux.omikuji_draw_i4.01.hold_draw` 로 바꿨습니다. task 본문 「첫 증분 Key 자리가 `hold_draw` 로 바뀐다」 를 따랐습니다.
- A3: `createSoundPlayer` 는 `doc: Document` 대신 `options?: { create }` 를 받습니다. 오디오를 만들다 던지면 삼키고 다음 `prepare()` 에서 다시 시도합니다.
- A4: 켜는 누름은 `prepare()` → `unlock()` 순서이고 `unlock()` 도 안에서 `prepare()` 를 부릅니다. 두 번째부터는 아무것도 하지 않아 요청이 늘지 않습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/sound.ts` | 수정 | `prepare()` 더함·만들 때 요소를 만들지 않음·`options.create` | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | 켜짐 저장이면 마운트 뒤 `prepare`·켜는 누름 `prepare`→`unlock`·`hold_draw` Key | read |
| `apps/web/components/omikuji/SoundToggle.tsx` | 수정 | `border` 1px·`px-4`·켜짐만 안쪽 고리와 `bg-ink-soft`·Key i4 | read |
| `apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts` | 신규 | `omikuji sound toggle keeps width` | read |
| `apps/web/components/omikuji/__tests__/sound.test.ts`·`sound-toggle.test.tsx`·`draw-panel-sound-slot.test.tsx` | 수정 | 새 시그니처·Key·`prepare` 호출 단언 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 효과음 받는 때와 켜짐 표시 | 위 전부 | `gate_verify.sh` green, 인수 시험 두 파일 통과 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | widget | `task3-sound.test.tsx` 6건 통과 |
| V2 | 1 | widget | `task3-events.test.tsx` 5건 통과 |
| V3 | 1 | unit | `omikuji-i4-sound.test.ts`·`components/omikuji/__tests__` 통과 |
| V4 | 1 | static | `border-2`·옛 Key·`<audio`·`rel="preload"` 0줄, `ui_lint.py` 위반 0 |
| V5 | 1 | diff | 인수 경로·다른 task 파일 diff 비어 있음 |
| V6 | - | device | S5 서명 몫. PR 본문에 서명자가 볼 것을 적음 |
| V7 | 1 | static | `GATE_VERIFY_RESULT=green` |

## 5. 리스크·트레이드오프

- 켜짐이 저장되지 않은 브라우저는 처음 켠 뒤 파일이 오는 동안 첫 효과음이 늦거나 빠질 수 있습니다. 파일이 늦어도 뽑기와 이동은 기다리지 않습니다.
- 대역 시험은 iOS 첫 누름 제한과 실제 소리 크기를 보지 못합니다. TC-011 서명이 봅니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 6건 통과. V2 충족 · 5건 통과. V3 충족. V4 와 V5 와 V7 은 아래 확인 줄 | skip: worktree 에 graph.json 이 없다. 바뀐 export 는 `SoundPlayer.prepare` 와 `createSoundPlayer` 인자이고 호출처는 패널 하나라 typecheck 로 확인 | skip: 되돌려 red 를 보는 실행은 하지 않았다. 인수 시험이 `hold_draw` Key 와 파일 요청 0건을 요구해 옛 코드에서는 구조적으로 red 다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts` ← V3 — 케이스 2개 / 너비 같음 1·켜짐 표시 1<br>테스트: `apps/web/components/omikuji/__tests__/sound.test.ts` ← V3 — 케이스 5개 추가 / 만들 때 요소 0·prepare 한 번 1·play 전 prepare 1·던짐 복구 1·unlock 이 prepare 부름 1<br>테스트: `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx` ← V3 — 케이스 2개 추가 / 켜짐 저장이면 prepare 1·토글 켜고 끄기 1<br>테스트 이름: 새 이름 `omikuji sound toggle keeps width` 는 겹침 없음<br>기존 시험 수정: `sound-toggle.test.tsx`(Key i4), `draw-panel-sound-slot.test.tsx`(Key i4·`prepare` 대역·꺼짐에서 `prepare` 0 단언), `apps/web/server/omikuji/__tests__/omikuji-i3.test.ts`(`uxKeyI3` 형식 검사 요소를 옮겨 간 `sound_toggle` 에서 `waiting_message` 로) |
