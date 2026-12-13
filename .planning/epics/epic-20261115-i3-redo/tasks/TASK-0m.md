<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: epic-20261115-i3-redo
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/epic-20261115-i3-redo/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·TASK-0d)가 에픽 브랜치에 모두 머지된 뒤에만 구현 task 가 ready 가 되게 한다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력 (Capability): _N/A_ (게이트)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 머지된 대조표·기준·인수 시험 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외 (non-goals): 코드·시험 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 `epic/epic-20261115-i3-redo` 에 머지됐다.
- [ ] V2: 머지 뒤 에픽 브랜치에서 CIC-0001 이 green 이다.

## N. Notes

_N/A_
