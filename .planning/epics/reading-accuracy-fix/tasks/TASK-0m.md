<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: reading-accuracy-fix
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
implements: []
tested-by: []
authors: []
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-reading-accuracy-fix-TASK-0m
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(스텁·시험 도움·인수 시험·fixture)가 에픽 루트에 모두 머지된 뒤에만 구현 task 가 ready 가 되게 한다. 워커가 claim 하지 않는다.

- 연결되는 brief 능력: 해당 없음(흐름 게이트).
- 끝나면: TASK-1 이 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외: 코드와 문서 변경.
- 건드리면 회귀 나는 것: 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·0d 의 PR 이 `epic/reading-accuracy-fix` 에 머지되었고 두 task 가 done 이다.
- [ ] V2: 머지 뒤 `epic/reading-accuracy-fix` 머리에서 CIC-0001 다섯 명령이 green 이다.

## N. Notes

_N/A_
