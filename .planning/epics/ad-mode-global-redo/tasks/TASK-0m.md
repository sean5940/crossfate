<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-mode-global-redo
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-ad-mode-global-redo-TASK-0m
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·TASK-0d)가 에픽 루트에 모두 머지된 뒤에만 구현 task 가 ready 가 되게 한다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): ADR-0009 2.3 TASK-0m.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 워커가 스텁·대역·인수 시험이 든 에픽 루트에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음(코드 변경 없음).
- 명시적 제외 (non-goals): 코드·시험·설정 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `gh pr list --base epic/ad-mode-global-redo --state merged` 에 TASK-0a 와 TASK-0d 의 PR 이 모두 있다.
- [ ] V2: `epic/ad-mode-global-redo` 머리에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다.

## N. Notes

_N/A_
