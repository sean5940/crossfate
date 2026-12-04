<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115-2
task-id: TASK-0m
deps: [TASK-0a, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-epic-20261115-2-TASK-0m
---

# TASK-0m: 진입 웨이브(스텁·시험 도움 모듈·Key·인수 테스트·골든)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 사람 머지 게이트.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 둘(TASK-1·TASK-2)이 스텁·시험 도움 모듈·Key·인수 테스트·골든이 모두 있는 epic root 위에서 나란히 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.
- 명시적 제외 (non-goals): 코드·문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0d(TASK-0d 는 TASK-0a 에 기댄다)
- 외부 자원·결정: 사람의 PR 머지. CI 는 epic root 가 딴 main 의 `.github/workflows/ci.yml` 그대로다(TASK-0c 없음, INDEX N절).

## 4. 검증 기준

- [ ] V1 [static]: TASK-0a·0d 의 PR 이 모두 epic root `epic/epic-20261115-2` 에 머지됐다(`gh pr view <번호> --json state,baseRefName` 가 `MERGED`·`epic/epic-20261115-2`).
- [ ] V2 [static]: 그 머지 뒤 epic root 커밋에서 CIC-0001 명령 다섯이 green 이고, 인수 테스트는 TASK-0d V1·V3 표대로 이 에픽 TC-001~005·008~014 와 TC-epic-20261104-029·TC-scripts-smoke-mjs-db-003 만 assertion 실패이며 TC-006·007 과 그 밖 앞 에픽 인수 TC 는 epic root 머지 전과 같은 결과다.

## N. Notes

_N/A_
