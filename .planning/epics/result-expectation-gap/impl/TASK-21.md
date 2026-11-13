<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: result-expectation-gap
task-id: TASK-21
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-21.md
  - .planning/epics/result-expectation-gap/tasks/TASK-21.md
related:
  - .planning/epics/result-expectation-gap/impl/TASK-9.md
  - .planning/epics/result-expectation-gap/impl/TASK-13.md
supersedes: null
superseded-by: null
---

# Impl: TASK-21 배포 체크리스트 2.5 가 다시 뽑은 에픽의 커밋도 `baseCommit` 출처로 받게 한다

## 판정 요약

- 고치는 것: `.planning/epics/result-expectation-gap/deploy-checklist.md` 의 「2.5 배포 빌드 확인」 절 하나. 명령 셋을 더하고 「출력이 같아야 한다」 줄을 (가)·(나) 두 갈래로 바꾸고 표에 출처 칸 하나를 더했다. 코드는 바꾸지 않는다. 문서 한 파일이라 batch 하나로 한다.
- 지금 판정할 것:
  1. (나) 갈래의 「그 에픽 머지 기록에 있다」 는 `git branch -r --contains <baseCommit>` 에 그 에픽 가지가 나오는지와 `git merge-base --is-ancestor <baseCommit> <그 에픽을 main 에 들인 머지 커밋>` 종료 코드 0 으로 읽게 했다. task 가 예로 든 `--ancestry-path … | head -5` 는 파이프가 들어 체크리스트 명령 블록에서 뺐다.
  2. 이 작업트리(에픽 HEAD 74601bbe)에서 2.5 를 돌리면 (가)·(나) 어느 쪽도 글자 그대로는 채우지 못한다. `baseCommit` 은 5a7e733f(2026-11-01 에픽에 들인 main 커밋, bad3fa86 의 둘째 부모)이고 `git merge-base origin/main origin/epic/result-expectation-gap` 은 2f746238 이다. 2f746238 은 에픽 가지의 머지 커밋인데 e2-e3-54-23 에픽(PR #448)이 이 에픽을 품은 채 main 에 들어가 merge-base 가 에픽 커밋 쪽으로 옮겨 갔다. 이 task 범위(2.5 문구) 밖이라 고치지 않고 미결 사안으로 둔다.
- 남은 위험: TC-result-expectation-gap-032 는 배포 뒤 사람이 서명하는 항목이라 이 task 의 게이트로 세지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 에픽 HEAD 의 `baseCommit`(5a7e733f)이 지금 merge-base(2f746238)와 다르고 골든을 다시 뽑은 에픽 커밋도 아니다. main 의 골든은 e2-e3-54-23 이 다시 뽑은 3bb78658 을 가리킨다 | 다음에 main 을 에픽에 합치는 사람 | 합칠 때 `selection-base.json` 을 main 판(3bb78658, (나) 갈래)으로 받을지 정하고 2.5 를 다시 돈다 |
| e2-e3-54-23 이 이 에픽 커밋(2f746238 까지)을 이미 main 에 들였다. 체크리스트 1절 「2.2 확인 전에는 main 에 머지하지 않는다」 와 어긋난다 | PO·운영자 | main 에 반응 저장 코드가 영어 처리방침 없이 들어갔는지 따로 확인한다 |

## 1. 가정·전제

- A1: 고치는 파일은 체크리스트와 이 구현 문서 둘이다(V1).
- A2: 문장은 `context/TASK-21.md` 에 옮긴 ADR-0020 2절 배포 순서 2 줄과 6절 근거 줄을 따른다.
- A3: 2.5 의 기존 명령(`node -p …`)은 그대로 둔다. 운영자 명령이라 워커 금지 목록과 무관하다. 이 세션은 같은 값을 Grep 으로 읽었다.

## 2. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `.planning/epics/result-expectation-gap/deploy-checklist.md` | 2.5 명령 블록 세 줄, 판정 줄 셋, 표의 출처 칸 |
| `.planning/epics/result-expectation-gap/impl/TASK-21.md` | 이 문서 |

## 3. Commit 로드맵

- batch 1: 체크리스트 고치기와 이 구현 문서. 커밋 하나.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `git diff --name-only` 와 `git diff -U0` hunk 머리(124·131~133·145행)가 2.5 절(114~146행) 안인지 본다 |
| V2 | 단일 파일 grep 으로 ADR-0026·ADR-0029·다시 뽑 줄과 「출력이 같아야 한다」 줄을 본다 |
| V3 | 새 명령을 이 작업트리에서 돌린 출력을 PR 본문에 싣는다 |
| V4 | 게이트 래퍼 |

## 5. 리스크·트레이드오프

- 2.5 의 「epic root 가 main 에 머지된 뒤」 줄(지금 134행)은 그대로 두었다. 지금 merge-base 가 에픽 커밋을 내는 일은 그 줄과도 겹치지만 고치는 꼴은 머지 시점에 정하기로 한 줄이다.

## 6. 자가검증 기록

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | 새로 쓴 테스트 없음(문서만 고침) | V1 hunk 머리 `@@ -123,0 +124,3`·`@@ -128 +131,3`·`@@ -139,0 +145`. V3 출력: HEAD 74601bbe, merge-base 2f746238, `baseCommit` 5a7e733f(커밋 있음, origin/main 의 조상), `selection-base.json` 마지막 변경 bad3fa86(main 을 에픽에 합친 머지)·11484a16. 판정은 판정 요약 2번. 게이트는 래퍼로 돌린다 |

## N. Notes

- TASK-9·11·13 은 done 이라 다시 열지 않았다. 2.5 밖 항목과 칸 값은 건드리지 않았다.
