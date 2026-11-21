<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i5
task-id: TASK-2
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 소리 `unlock` 을 요소마다 한 번만 풀기

## 판정 요약

- 만드는 것: `createSoundPlayer().unlock()` 이 요소별 풀림을 기억해 풀린 요소를 다시 재생·`pause` 하지 않게 했습니다. 브라우저가 거부하면 풀림을 취소해 다음 호출이 다시 시도합니다. 「흔들기 시작」 누름은 권한 요청 앞 첫 줄에서 `unlockIfOn()` 을 부릅니다.
- 지금 판정할 것: 없습니다.
- 남은 위험: 풀기 직후 `pause()` 를 부르면 실제 브라우저의 재생 약속이 `AbortError` 로 끝납니다. 이것은 거부로 세지 않고 풀림을 남깁니다. 실기기 확인은 S5 서명이 합니다. 바꾼 파일이 셋이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 직접 구현했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 거부 판정은 `AbortError` 가 아닌 모든 재생 거부다. 시험 대역의 거부 오류 이름을 알 수 없어 이 쪽이 안전하다.
- A2: 패널은 이미 켜짐일 때 두 누름에서 `unlock()` 을 불렀다. 바꾼 것은 흔들기 시작의 호출 순서뿐이다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/omikuji/sound.ts` | 수정 | 요소별 풀림 `WeakSet` | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | `startShaking` 첫 줄에서 `unlockIfOn()` | read |
| `apps/web/server/omikuji/__tests__/omikuji-i5-sound.test.ts` | 신규 | 필수 게이트 시험 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | unlock 한 번만 풀기 | 위 셋과 이 문서 | `gate_verify.sh` green |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | widget | `task2-sound.test.tsx` 통과 |
| V2 | 1 | widget | `task2-draw-event.test.tsx` 통과 |
| V3 | 1 | unit | `omikuji-i5-sound.test.ts`·`omikuji-i4-sound.test.ts`·`components/omikuji/__tests__` 통과 |
| V4 | 1 | static | `border-2`·`<audio` 0줄, `ui_lint` 0건 |
| V5 | 1 | diff | 인수 시험 경로·금지 파일 diff 없음 |
| V6 | - | device | S5 서명 몫 |
| V7 | 1 | static | `gate_verify.sh` green |

## 5. 리스크·트레이드오프

- 풀림 기억이 잘못 남으면 첫 효과음이 거부될 수 있다. 거부 시 취소 경로를 시험으로 고정했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1~V3 충족 · 관련 시험 16파일 105건 통과 | skip: 변경이 한 함수 안이다 | 확인: 고치기 전 인수 시험 (다) 가 `expected 6 to be 4` 로 red 였다 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-i5-sound.test.ts` ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·상수 값 0·대역 동작 3<br>테스트 이름: 신규 파일이라 기존 제목과 겹침 없음<br>기존 시험 수정: 없음<br>케이스 판단: 가·나·다 각각 한 케이스<br>주석 문체: 직역·의인화·자리 0건 |
