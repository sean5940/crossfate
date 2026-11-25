<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: epic-20261122
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a, TASK-0d)가 머지된 것을 확인하는 게이트다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력 (Capability): 없음(게이트)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 스텁·시험 진입점·인수 테스트·골든이 든 에픽 루트 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음(코드 변경 없음)
- 명시적 제외 (non-goals): 코드·시험 수정
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 `epic/epic-20261122` 에 머지됐다.

## N. Notes

_N/A_
