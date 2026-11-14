<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0d, TASK-0p, TASK-0q]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/epic-20261104/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-epic-20261104-TASK-0m
---

# TASK-0m: 진입 웨이브(스텁·지원 모듈·인수 테스트 셋)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 머지 게이트(ADR-0009 2.3).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 1~6 이 스텁·지원 모듈·인수 테스트·골든 여섯이 모두 있는 epic root `epic/epic-20261104` 위에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.
- 명시적 제외 (non-goals): 코드·문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0d, TASK-0p, TASK-0q
- 외부 자원·결정: PR 머지. TASK-0c 는 만들지 않았다(CI 가 이미 CIC-0001·0002 두 job 을 가진다, INDEX N절).

## 4. 검증 기준

- [ ] V1 [static]: TASK-0a·0d·0b·0p·0q 의 PR 이 모두 epic root 에 머지됐다(`gh pr view <번호> --json state,baseRefName` 가 `MERGED`·`epic/epic-20261104`).
- [ ] V2 [static]: 그 머지 뒤 epic root 커밋에서 `CIC-0001 local gates` 가 green 이고, `CIC-0002 acceptance` 는 이 에픽 자동 TC 42개 가운데 `baseline: green` 다섯(020·021·026·027·033) 밖이 assertion 실패이며 앞 에픽 인수 테스트와 `env:` 테스트는 green 이다.

## N. Notes

_N/A_
