<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: manse-daily-taekil-i2
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
implements: []
tested-by: []
authors: []
decided-by: [ADR-0081]
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(스텁 TASK-0a, 인수 시험 TASK-0d)가 모두 `epic/manse-daily-taekil-i2` 에 머지될 때까지 구현 task 를 막는다. 워커가 claim 하지 않는다.

- 연결되는 brief 능력: 없음(게이트).
- 끝나면: TASK-1 과 TASK-2 가 스텁과 red 인 인수 시험 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외: 코드·시험 변경.
- 건드리면 회귀 나는 것: 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a 와 TASK-0d 의 PR 이 `epic/manse-daily-taekil-i2` 에 머지되고 두 task 가 `status: done` 이다.
- [ ] V2: `epic/manse-daily-taekil-i2` 머리에서 CIC-0001(`.github/workflows/ci.yml#cic-0001-local-gates`) 다섯 명령이 green 이다.

## N. Notes

_N/A_
