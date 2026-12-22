<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-fix
task-id: TASK-3
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/tasks/TASK-3.md
  - .planning/epics/reading-accuracy-fix/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 세부형·공유 그림 기준 파일 셋 다시 뽑기

## 판정 요약

- 만드는 것: `08fcbe43` 에서 다시 뽑은 기준 파일 셋. 두 파일은 스크립트가 썼고 공유 그림 파일은 사람이 뽑아 둔 것을 글자 그대로 옮겼다.
- 지금 판정할 것: 유형 페이지 메타의 제목·설명이 바뀐 것을 받아들일지. 단위 시험의 커밋 상수를 함께 고친 것이 괜찮은지.
- 남은 위험: 공유 그림 해시 값은 고정 이미지 밖에서 견줄 수 없다. 옮긴 파일을 어느 커밋에서 뽑았는지도 파일에 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 유형 페이지 메타의 제목·설명에서 대표 일간·별자리·생명수·요일이 바뀌었다. `context/TASK-3.md` 2절은 메타 변화를 회귀로 적는다 | TASK-4 | ADR-0073 이 정한 유형 페이지 자료 재생성의 결과로 볼지 정한다 |
| V4 는 기준 파일 셋만 허용한다. `subtype-fixtures.test.ts` 의 커밋 상수 둘도 바뀌었다 | 리뷰어 | 이 예외를 받아들일지 정한다 |
| 앞 에픽 인수 시험 일곱을 로컬에서 돌리지 못했다 | CI `CIC-0002 acceptance`, TASK-4 | CI 결과에서 일곱의 통과를 확인한다 |
| epic-20261116-i4 의 `acceptance-baseline.test.ts` 가 새로 실패한다. `baseline-red.json` 의 `sourceCommit` 이 옛 기준 커밋 `337c2cf9` 와 같아야 한다는 단언이 있다 | TASK-4(QA 소유) | 옛 기준 커밋에 매인 단언을 어떻게 할지 정한다 |
| 옛 기준과 지금을 견주던 시험이 실패하거나 빈 비교가 된다. epic-20261116-i2 의 `type-page-overlap`·`changed-expectations`, i3 의 `changed-expectations`, i4 의 `kept-sentences`·`type-page-overlap` 이다. 코드를 읽고 찾은 것이라 실행 결과는 CI 로 확인한다 | TASK-4(QA 소유) | 시험마다 남길지 정한다 |

고른 갈래:

- 공유 그림은 N절 기본 갈래 (가)를 따랐다.
- 시험 상수를 고친 이유: 다시 뽑으면 `baseCommit` 이 반드시 바뀐다. 상수를 두면 V6 이 red 다. 단언은 그대로 두고 상수 값만 바꿨다. 앞선 재생성 커밋(1f25562d·eeff1a96)도 같은 상수를 함께 고쳤다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 기준 파일 셋 | V1 충족 · 재생성과 `--check` 종료 코드 0<br>V2 충족 · 원본과 글자까지 같고 환경 칸이 그대로다. 키 132개는 눈으로 대조했다<br>V3 미확인 · 로컬 실행이 권한에 막혔다<br>V4 예외 · 시험 상수 파일 하나가 더 나온다<br>V5 충족 · TC 미리보기 green | 코드 변경 없음 | 상수를 고치기 전 게이트가 그 단언 둘에서만 red 였다 | 테스트: `apps/web/test-support/__tests__/subtype-fixtures.test.ts` |

V6(전체 게이트) 결과와 V7(바뀐 칸 표)은 PR 확인 기록에 적는다.

## N. Notes

- 옛 세부형 기준은 `337c2cf9` 에서 뽑혔다. 그래서 이 에픽 밖의 변화도 diff 에 함께 실린다.
  - 유형 페이지 본문: 2026-11-27 에 epic-20261116-i4 가 문장을 새로 썼다. 이 에픽의 `4268f3f3` 이 바꾼 풀이·FAQ·체계 비율도 섞여 있다.
  - 궁합 화면 글: 2026-12-21 `c20fb1d2` 가 결제 없이 열리게 바꿨다. 두 사람의 유형과 수식어는 이 에픽의 판정 변화로 바뀌었다.
  - 인수 시험 해시 목록: 그 사이 시험 파일이 고쳐지고 늘었다.
- 바뀌지 않은 구획: 유형 키 32개, `data-ux-key` 목록, 이벤트, 소축 id.
- 일부 견본의 시기 문장 출처가 `E2_positive`·`E2_negative` 에서 `E2_neutral` 로 바뀌었다. E2 원값이 아니라 `packages/narrate/src/profile.ts` 의 문장 맞춤에서 나온 변화다.
- 이 기준 파일에는 E2 원값·지지 십신·태국 요일·황경의 원값 칸이 없다. 그 값의 회귀는 이 파일로 가릴 수 없다.
