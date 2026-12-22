<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: crossfate-s3-design-md
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
implements: []
tested-by: []
authors: []
decided-by: [ADR-0078]
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

스텁(TASK-0a)과 인수 시험(TASK-0d)이 에픽 루트에 모두 합쳐진 뒤에만 구현 task 를 연다. 워커가 claim 하지 않는다.

- 연결되는 brief 능력: 없음(진행 게이트).
- 끝나면: TASK-1 이 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음
- 명시적 제외 (non-goals): 코드·시험 변경
- 건드리면 회귀 나는 것: 없음

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TASK-0a 와 TASK-0d 의 PR 이 `epic/crossfate-s3-design-md` 에 머지됐고 두 task 의 `status` 가 done 이다.
- [ ] V2: 머지된 에픽 루트에서 인수 시험 잠금 해시를 계산해 기록했다.

층: 게이트(시험 없음).

## N. Notes

- 진입 웨이브에 task 를 더하면 이 task 의 deps 에 넣고 `status` 를 todo 로 되돌린다.
