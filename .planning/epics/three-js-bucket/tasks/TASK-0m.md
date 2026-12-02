<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: three-js-bucket
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/three-js-bucket/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-three-js-bucket-TASK-0m
---

# TASK-0m: 진입 웨이브(확인 답·스텁·three 의존·시험 도움·기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

구현 task 가 진입 웨이브 머지본 위에서 시작하게 한다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력 (Capability): 없음(게이트).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외 (non-goals): 코드·시험 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0d 의 PR 이 `epic/three-js-bucket` 에 머지되어 두 task 가 done 이다.
- [ ] V2: 머지 뒤 epic root 에서 CIC-0001 다섯 명령이 green 이다.

## N. Notes

_N/A_
