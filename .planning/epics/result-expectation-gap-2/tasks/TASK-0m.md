<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-28
status: done
epic-key: result-expectation-gap-2
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-result-expectation-gap-2-TASK-0m
---

# TASK-0m: 진입 웨이브(확인 답·골든·시험 도움·스텁·인수 테스트·기존 시험 맞추기)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

구현 task 가 골든·시험 도움·스텁·인수 테스트·고친 기존 시험이 모두 epic root 에 있는 상태에서만 시작하게 막는다(ADR-0009 2.3). 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 문(ADR-0006 자율 범위 표).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-2 가 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없다(코드를 바꾸지 않는다).
- 명시적 제외 (non-goals): 모든 코드·시험 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없다.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 두 task 의 PR 이 `epic/result-expectation-gap-2` 에 머지된 사실.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 모두 `epic/result-expectation-gap-2` 에 머지됐다(`gh pr list --base epic/result-expectation-gap-2 --state merged`).
- [ ] V2: 머지 뒤 epic root 에서 CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

_N/A_
