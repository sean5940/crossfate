# TASK-4 구현 문서: i2 공유 페이지 인수 시험의 풀이 요약 Key 를 i4 로 맞춘다

## 1. 판정 요약

- 시험 수정 task 다(원 task TASK-2, 시험 수정 base 는 `feat/omikuji-draw-i4-TASK-2`).
- 고친 곳은 `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 184번 줄 한 곳이다.
- 계획 자체를 바꾸지 않았다. 계획 원문이 이미 새 Key 를 말한다.

## 2. 영향 파일

- `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` (TC-omikuji-draw-i2-007)
- 이 문서

## 3. 변경 내용

- 풀이 요약 요소를 찾는 Key 를 `key("03.reading_summary")`(옛 `ux.omikuji_draw_i2.03.reading_summary`)에서 `ux.omikuji_draw_i4.03.reading_summary` 로 바꾼다.
- 헬퍼 `i2/support/constants.ts` 는 2절 목록 밖이라 고치지 않고 Key 를 그 줄에 직접 적었다.

## 6. 자가검증 기록

### V1 계획 원문 대조

- 에픽 `brief.md` 273번 줄: `uxkey:ux.omikuji_draw_i4.03.reading_summary` — 결과별 공유 페이지의 풀이 요약 한 줄. 이 줄이 따른 원문이다.
- `context/TASK-0a.md` 20번 줄과 79번 줄: 풀이 요약 Key 는 `uxKeyI4('03','reading_summary')` 다.
- 원 task 명세 `tasks/TASK-2.md` 39번 줄: 공유 페이지 풀이 요약 Key 를 `uxKeyI4('03','reading_summary')` 로 바꾼다. 시험의 옛 Key 는 이 의도한 변경의 옛 기대값이다.

### V2 통과 확인

- 부분: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/omikuji-draw-i4-TASK-2 --only test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts`
  - 결과 줄: `GATE_PARTIAL_RESULT=green checks=1 sha=2de9275a files=1`
- 전체: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/omikuji-draw-i4-TASK-2`
  - 결과 줄: `GATE_VERIFY_RESULT=green checks=5 sha=2de9275a tree=2bc68efc8d5895b03eb5634958c76c81fa897787`
- 골든: 이 시험은 스냅숏 파일을 쓰지 않아 다시 뽑을 것이 없다.
- 새 테스트를 쓰지 않았다.

### V3 변경 범위

- 변경 파일은 2절 목록의 시험 한 개와 이 문서뿐이다.
