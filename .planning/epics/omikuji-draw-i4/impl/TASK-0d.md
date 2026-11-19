<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i4
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 앞 증분 Key 이름을 옮긴다

## 판정 요약

- 만드는 것: `test/acceptance/omikuji-draw-i4/` 에 TC-001~010 시험 여덟 파일과 env 시험 둘, 도우미(`support/`)를 둡니다. 앞 증분 인수 시험은 옮겨 간 Key 아홉을 찾는 `key()` 한 곳만 i4 머리로 바꿨습니다.
- 지금 판정할 것: TC-004 (1) 원문이 `spec.inkSrc` 를 읽는데 지금 `ShareImageSpec` 칸은 `artSrc` 입니다. 시험은 `inkSrc ?? artSrc` 로 읽습니다. TASK-1 이 칸 이름을 정할 때 맞춰 주세요.
- 남은 위험: TC-005 는 지금 풀이가 이미 기준을 지켜 원문 단언만으로는 통과합니다. 위반 풀 두 개를 `hyungClosingViolations` 에 넘기는 양성 대조를 더했고 이것이 red 의 원인입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 앞 증분 시험은 Key 를 리터럴이 아니라 `key("02.x")` 로 만들어서 명세의 Grep 패턴이 0건입니다. 호출처 수십 곳 대신 함수 한 곳을 고쳤습니다.
- A2: 명세의 「열두 Key」 는 옮긴 아홉과 새 Key 셋(`01.hold_draw`·`02.redraw_past`·`03.reading_summary`)으로 읽었습니다.
- A3: 앞 증분 TC-014 는 `HTMLMediaElement.prototype.play` 대역을 쓰고 화면 열림 때 `new Audio` 를 기대하는 줄이 없어 건드리지 않았습니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/omikuji-draw-i4/*.test.ts(x)` | 신규 | TC-001~010, env | read |
| `test/acceptance/omikuji-draw-i4/support/*` | 신규 | 도우미 | read |
| `test/acceptance/omikuji-draw-i3/support/constants.ts` | 수정 | `key()` 가 옮겨 간 요소를 i4 머리로 찾음 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i4 인수 시험과 앞 증분 Key 정리 | 위 세 줄 | i4 시험 red-first 확인, 게이트 green |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | integration·widget | `corepack pnpm exec vitest run test/acceptance/omikuji-draw-i4` 57건 중 통과 40·실패 17(전부 AssertionError) |
| V2 | 1 | integration·widget | TC 별 첫 실패 단언이 모두 다름(6절 표) |
| V3 | 1 | integration | 인수 경로 전체에서 새 실패 32건이 모두 앞 증분의 i4 Key 단언 |
| V4 | 1 | static | TC-ID 집합 001~010, `apps` 변경 0 |
| V5 | 1 | static | `gate_verify.sh` green |

## 5. 리스크·트레이드오프

- 앞 증분 TC-001 도 옮겨 간 Key(`02.grade_name`)를 써서 TASK-1 이 Key 를 옮기기 전까지 red 입니다(비필수, 정상).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · TC-001~008 AssertionError 실패, 009·010 통과, env 통과 · V2 충족 · V3 충족 · V4 충족 · V5 충족 `GATE_VERIFY_RESULT=green checks=5` | skip: `apps` export 변경 0건 | 미실행: 인수 시험이 red 로 시작한다 | 테스트: `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts`·`task1-save-image.test.tsx`·`task2-verses.test.ts`·`task2-shared-events.test.tsx`·`task3-sound.test.tsx`·`task3-events.test.tsx`·`env.test.ts`·`env.test.tsx` ← V1<br>기존 시험 수정: `test/acceptance/omikuji-draw-i3/support/constants.ts` `key()` 의 Key 머리 — 단언 내용 변경 없음<br>주석 문체: 직역 1건 고침 |

TC 별 첫 실패 단언:

| TC | 첫 실패 단언 |
|---|---|
| 001 | `(1) robots.follow: expected undefined to be false` |
| 002 | `(1) T0 02.redraw 개수: expected [] to have a length of 1` |
| 003 | `daeun 파일 /omikuji/ink/daeun.webp 이 정규 파일이다: expected false to be true` |
| 004 | `daeun (2) 02.save_image 개수: expected [] to have a length of 1` |
| 005 | `양성 대조: 같은 마지막 어절 4편인 풀의 위반 수: expected 0 to be >= 1` |
| 006 | `sohyung #1 (3) 03.reading_summary 개수: expected [] to have a length of 1` |
| 007 | `01.sound_toggle 개수: expected []` |
| 008 | `누를 01.hold_draw 개수: expected []` |
| 009·010 | 통과(`baseline: green`) |

앞 증분 정리 확인: ① `TC-ad-open-global-009`·`TC-omikuji-draw-i2-020` 은 지금 통과라 건드리지 않았습니다. ② 앞 증분 TC-006·007·010 뒤쪽 단언은 실제로 돌아 고칠 것이 없었습니다. ③ 처리방침 시험은 바꾸지 않았습니다.
