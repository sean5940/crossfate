<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-0c
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c 인수 테스트 job 에 영향 보고 artifact 올리기 한 단계 더하기

## 판정 요약

- 만드는 것: `cic-0002-acceptance` job 끝에 `type-variety-impact` artifact 를 올리는 단계 하나.
- 지금 판정할 것: 없음. task V 와 ADR-0079 7절대로 했다.
- 남은 위험: 보고 파일은 TASK-1 의 재생성 스크립트가 쓴다. 그 전에는 이 단계가 아무것도 올리지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (`ci.yml` 커밋) | V1 충족 · static: 마지막 단계의 다섯 값이 task 문구와 같다. `git grep` 이 이름(113줄)과 경로(114줄)를 낸다.<br>V2 충족 · static: `git diff --numstat` 이 더한 줄 10, 지운 줄 0 이다. 더한 줄은 주석 2줄과 단계 8줄이다.<br>V3 충족 · static: CIC-0001 의 `run:` 다섯 줄이 `context/TASK-0c.md` 7절 명령 다섯과 글자까지 같다. Source 루트 `ultra.config.json` 의 `gates` 다섯 줄과도 순서와 글자가 같다. `corepack enable` 은 준비 단계라 세지 않았다.<br>V4 일부 확인: 래퍼가 `GATE_VERIFY_RESULT=green checks=4` 를 냈다. 래퍼는 task 모드라 설치·관련 시험·타입 검사·린트만 돌렸다. 전체 단위 시험과 빌드는 로컬에서 돌지 않았고 PR 의 `CIC-0001 local gates` 가 돌린다. | 해당 없음(코드 심볼을 바꾸지 않았다) | 해당 없음(시험을 쓰지 않았다) | 테스트: 없음<br>케이스 판단: workflow 선언만 바꿔 단위 시험 대상이 없다. 배정된 TC 도 없다. |

## N. Notes

- `apps/web/test-results/` 는 `apps/web/.gitignore` 가 무시한다. 보고 파일은 커밋되지 않고 artifact 로만 남는다.
