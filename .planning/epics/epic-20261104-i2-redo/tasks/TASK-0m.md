<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: epic-20261104-i2-redo
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-epic-20261104-i2-redo-TASK-0m
---

# TASK-0m: 진입 웨이브(TASK-0a·TASK-0d) 머지를 기다리는 머지 게이트

## 1. 목적

진입 웨이브의 스텁·시험 도움과 인수 테스트가 에픽 브랜치에 머지된 뒤에만 구현 task 가 시작되게 막는다. 워커가 claim 하지 않는다. 단계 루프(L0)가 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 머지 필수 관문.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-1 이 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없다. 코드를 바꾸지 않는다.
- 명시적 제외 (non-goals): 모든 코드와 시험.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없다.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없다.

## 4. 검증 기준

- [ ] V1: TASK-0a 의 PR 이 `epic/epic-20261104-i2-redo` 에 머지됐다.
- [ ] V2: TASK-0d 의 PR 이 `epic/epic-20261104-i2-redo` 에 머지됐다.

## N. Notes

_N/A_
