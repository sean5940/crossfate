<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-4
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-4.md
related:
  - .planning/epics/newyear-screens/impl/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-4 깨진 공유 주소 시험 수정

## 판정 요약

- 만드는 것: TC-newyear-screens-011 이 jsdom 시험 파일 안에서 끝까지 돌게 한다. 기대값과 시험 수는 바꾸지 않았다.
- 지금 판정할 것: node 시험 파일로 옮기지 않고 같은 파일에서 고친 선택을 받을지.
- 남은 위험: TC-newyear-screens-011 은 파일 끝에 있어야 한다. 뒤에 브라우저 렌더 시험을 더하면 그 시험의 오류 로그 확인이 깨진다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| task 2절은 node 시험 파일로 옮기라고 적고 같은 절과 V3 은 목록 밖 파일을 막는다 | QA | 금지 쪽을 따라 새 파일을 만들지 않았다. 옮기는 쪽이 맞으면 2절 목록에 새 파일을 더한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 깨진 공유 주소 시험 | V1~V3 | 시험 파일만 바꿔 호출자가 없다 | 고치기 전 TC-newyear-screens-011 실패를 봤다 | `test/acceptance/newyear-screens/result.test.tsx` |

V1. 바꾼 줄과 따르는 계획 원문(`context/TASK-2.md` 의 TC-newyear-screens-011):

| 바꾼 줄 | 계획 원문 |
|---|---|
| 픽스처 대역 한 줄과 설명 주석 | 74줄 「깨진 토큰 셋(`999-goat`·`811-cat`·`811`)은 `fetchNewyearPageForTest(newyearSharePath(locale, token))` 로 공유 쪽도 받는다」 |
| 파일 끝으로 옮긴 TC-newyear-screens-011 묶음과 설명 주석 | 73~75줄(전제·동작·관측 결과). 단언은 한 줄도 바꾸지 않았다 |

V2. 명령과 결과:

- 고치기 전: `aic-gate-verify run --base origin/feat/newyear-screens-TASK-2 --only test/acceptance/newyear-screens/result.test.tsx` 가 `GATE_PARTIAL_RESULT=red checks=1 sha=9f84e0d8 files=1` 이다. 13건 가운데 TC-newyear-screens-011 만 실패했다.
- 고친 뒤: 같은 명령이 `GATE_PARTIAL_RESULT=green checks=1 sha=9f84e0d8 files=1` 이다. 커밋 전 작업 트리에서 돌렸고 그 내용이 `b060dc28` 이다.
- 전체: `--only` 없이 `GATE_VERIFY_RESULT=green checks=5 sha=b060dc28` 이다. 이 게이트는 인수 시험을 뺀다.
- 이 시험에는 골든이 없어 다시 뽑지 않았다.

V3. PR 변경 파일은 `test/acceptance/newyear-screens/result.test.tsx` 와 이 문서뿐이다.

## N. Notes

- 실패 원인: 공유 쪽을 받는 진입점이 `epic-20261104/fixtures` 를 부른다. 그 모듈이 이관 파일을 `file:` 주소로 읽어 jsdom 에서 던진다. 진입점은 거기서 쿠키를 놓는 함수만 쓴다.
- 대역만 넣으면 TC-newyear-screens-020 이 「multiple renderers」 오류 로그로 깨진다. 서버 렌더가 React 문맥에 표식을 남겨서다.
- 빈 화면을 한 번 그려 표식을 지우는 방법은 듣지 않았다. React DOM 이 렌더를 끝내며 앞 표식을 되돌린다.
- 진입점 파일 머리는 `fetchNewyear…` 가 node 환경에서만 돈다고 적는다. 이 시험은 대역으로 그 제한을 피한다.
- `aic-tc-preview` 는 `TC_PREVIEW=green tcs=0` 이다. 이 task 에 배정된 TC 가 없어 TC-newyear-screens-011 의 통과 근거로 세지 않는다.
