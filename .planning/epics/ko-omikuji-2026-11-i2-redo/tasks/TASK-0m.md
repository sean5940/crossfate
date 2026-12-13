<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-13
last-reviewed: 2026-12-13
status: todo
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a 스텁·확인 기록, TASK-0d 인수 시험)가 에픽 루트에 모두 머지된 뒤에만 구현 task 가 ready 가 되게 한다(ADR-0009 2.3). 워커는 이 task 를 claim 하지 않는다. L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 가는 머지 필수 조건.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-1 이 스텁과 red 인수 시험이 있는 에픽 루트에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없다(코드를 쓰지 않는다).
- 명시적 제외 (non-goals): 모든 코드·시험·설정 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없다.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 모두 `epic/ko-omikuji-2026-11-i2-redo` 에 머지됐다(`gh pr list --base epic/ko-omikuji-2026-11-i2-redo --state merged` 에 두 task 의 PR 이 있다).
- [ ] V2: 머지 뒤 에픽 루트에서 CIC-0001 다섯 명령이 green 이다(`~/.ai-config/rust-bin/aic-gate-verify run`). 인수 시험 TC-001·002·003·004·006·007 은 red, TC-011 은 green 인 상태다.

## N. Notes

_N/A_
