<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: epic-20261220-i2
task-id: TASK-0m
deps: [TASK-0a, TASK-0d, TASK-0e]
kind: gate
owner_function: null
risk: low
implements: []
tested-by: []
authors: []
decided-by: [ADR-0075]
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

스텁(TASK-0a)·인수 시험(TASK-0d)·앞 증분 시험 고침(TASK-0e)이 모두 에픽 브랜치에 머지된 뒤에 구현 task 가 시작되게 한다. 워커가 claim 하지 않는다.

- 연결되는 brief 능력: 없음(순서 게이트).
- 끝나면: TASK-1·2 가 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외: 코드와 시험 변경 전부.
- 건드리면 회귀 나는 것: 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d, TASK-0e.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·0d·0e 의 PR 이 `epic/epic-20261220-i2` 에 머지되었고 세 task 가 done 이다.
- [ ] V2: 머지 뒤 에픽 브랜치 머리에서 `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

## N. Notes

_N/A_
