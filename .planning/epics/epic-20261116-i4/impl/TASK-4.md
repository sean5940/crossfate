---
doc-type: impl
epic-key: epic-20261116-i4
task-id: TASK-4
created: 2026-11-27
status: active
---

# TASK-4 구현 문서 — TC-epic-20261116-002 시험 수정

## 1. 판정 요약

- 지금 판정할 것: 테스트 계획 공통 규칙(`context/TASK-0d.md` 181행)이 「기대값을 고친 시험은 시험 수정 task 가 `acceptance-diff.md` 에 근거 AC 와 함께 올린다」고 정했다. task 2절·V3 은 바꿀 파일을 시험 하나와 이 문서로 묶었다. 둘이 달라서 계획을 따랐고 목록 파일에 한 행을 더했다. 행이 없으면 TASK-3 이 켜는 TC-epic-20261116-i4-004 (나) 「바뀐 시험 파일이 모두 목록에 있다」가 red 가 된다.
- 작은 변경 예외: 바꾼 파일이 셋이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 이 세션이 직접 고쳤다.
- 미결 사안: 없음

## 2. 범위

- `integration_test/acceptance/epic-20261116/subtype-screen.test.ts`
- `integration_test/acceptance/epic-20261116-i4/acceptance-diff.md`(한 행, 위 판정)
- 이 문서

## 3. 고친 내용

- 나눌 수 없는 대유형 결과의 성격·재물 글을 기준 파일과 같은 모음으로 견주던 `undividedTexts` 묶음을 바꿨다.
  - 기준과 글이 다른 문장은 기준 쪽 출처가 `isTypeSentenceSource` 참이고 지금 글이 그 유형 `typePageSentences` 다섯 절 문장일 때만 허용한다.
  - 다른 문장 수와 기준 쪽 빠진 수가 같아야 하므로 문장 수는 그대로 견준다.
  - 만든 브라우저(반응 항목으로 성격 문장이 옮겨 가는 화면)도 같은 조건으로 본다. 공용 문장 밖 기준 글은 본문이나 반응 항목에 그대로 있어야 한다.
- 나눌 수 있는 대유형 갈래·`diffUndivided` 묶음·머리 단언은 바꾸지 않았다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `integration_test/acceptance/epic-20261116/subtype-screen.test.ts` › TC-epic-20261116-002 | green |
| 1 | `integration_test/acceptance/epic-20261116-i4/acceptance-baseline.test.ts`(TC-epic-20261116-i4-004 목록 검사) | green(커밋 67846bc2 뒤 `--only` 래퍼, `GATE_PARTIAL_RESULT=green`) |

- V1 바꾼 줄과 따른 계획 원문:
  - `undividedTexts` 의 재물·성격 견줌(`followsBase`) → `context/TASK-0d.md` 54행 TC-epic-20261116-i4-002 「나눌 수 없는 대유형 결과에서 `before` 와 글이 다른 문장은 모두 `isTypeSentenceSource` 가 참이고 그 유형 `typePageSentences(typeKey, s, locale)` 의 어느 절 문장과 같다(AC-001 이 다루는 문장 밖은 같다)」. 근거 설계는 `context/TASK-2.md` 2.2 「출처·순서·문장 수는 그대로다」.
  - 만든 브라우저 견줌(`strayCreator`·`lostBase`) → 같은 54행 「반응 항목 글도 같은 조건에서만 다를 수 있다」.
  - `acceptance-diff.md` 행 → `context/TASK-0d.md` 181행 「기대값을 고쳐야 하는 시험은 시험 수정 task 가 고치고 `acceptance-diff.md` 에 근거 AC 와 함께 올린다」, 87행 행 꼴(근거 AC 001~003, 이름·기대값 칸 비지 않음).
- V2 게이트 래퍼(원 task 가지 `origin/feat/epic-20261116-i4-TASK-2` ccddbfde 위):
  - `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261116-i4-TASK-2 --only integration_test/acceptance/epic-20261116/subtype-screen.test.ts` → `GATE_PARTIAL_RESULT=green checks=1 sha=ccddbfde files=1`
  - 고치기 전 red 는 TASK-2 구현 문서 6절 결정 기록(같은 가지, `undividedTexts` 를 비우면 green)이 남겼다.
  - 골든: 이 시험은 골든 파일을 쓰지 않아 다시 뽑을 것이 없다.
- 전체 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261116-i4-TASK-2` → `GATE_VERIFY_RESULT=green checks=5 sha=67846bc2`(설치·단위 시험·타입·린트·빌드).
- 리뷰: 변경필요 0. 허용 범위가 「그 유형 페이지의 어느 절 문장」이라 같은 자리·같은 순번까지는 보지 않는다. 계획 54행 표현 그대로라 두었다.
- V3 변경 파일: 2절 셋. task V3 목록보다 `acceptance-diff.md` 하나가 많다(1절 판정).
