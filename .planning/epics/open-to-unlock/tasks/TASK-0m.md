<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-21
status: done
epic-key: open-to-unlock
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/open-to-unlock/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-open-to-unlock-TASK-0m
---

# TASK-0m: 이번 판 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 넘어가는 사람 머지 게이트.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 다시 연 구현 task 와 새 task 가 새 스텁·새 인수 테스트가 모두 있는 epic root 위에서 시작한다. 2026-10-21 판에서는 TASK-7·8 과 아직 열리지 않은 TASK-3·4·9 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.
- 명시적 제외 (non-goals): 코드·문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): _N/A_

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0c, TASK-0d
- 외부 자원·결정: 사람의 PR 머지. TASK-0c 는 첫 판에서 done 이고 GitHub 필수 체크는 `CIC-0001 local gates` 로 바뀌어 있다.

## 4. 검증 기준

- [ ] V1 [static]: 이 판 TASK-0a·0b 의 PR 이 모두 epic root `epic/open-to-unlock` 에 머지됐다(`gh pr view <번호> --json state,baseRefName` 가 `MERGED`·`epic/open-to-unlock`). TASK-0c 는 첫 판 PR, TASK-0d 는 2026-10-13 판 PR 이 머지돼 있다.
- [ ] V2 [static]: 그 머지 뒤 epic root 커밋에서 `CIC-0001 local gates` 가 green 이고, `CIC-0002 acceptance` 는 TASK-0b V2 표대로 red 인 TC 가 모두 assertion 실패이며 TASK-0b 의 기준 커밋에서 green 이던 TC 와 `env:` 테스트는 green 이다.

## N. Notes

- 2026-10-13 재계획: 첫 판에서 done 이었다(evidence `gate-open-to-unlock-TASK-0m`). 이번 판 진입 웨이브(TASK-0a·0b·0d)를 다시 열었으므로 V1·V2 는 이번 판 PR 로 다시 본다. 상태 칸이 첫 판 값으로 남아 이 게이트가 이번 판 머지 전에 열린 것으로 읽힐 수 있어, 다시 연 구현 task 전부(TASK-2~8)와 새 TASK-9 는 TASK-0b 도 deps 에 직접 둔다(INDEX N절).
- 2026-10-13 재계획 반복 2(findings `TASK-open-to-unlock-0m|plan-infra-04`): 반복 1 은 TASK-6·8 에 TASK-0b 를 두지 않아 두 task 가 이번 판 진입 웨이브 전에 claim 될 수 있었다. 두 task 에도 TASK-0b 를 더했다. 이 게이트의 상태·evidence 는 task_claim·L0 몫이라 계획 세션이 todo 로 고친 값이 작업 트리에서 done 으로 되돌아갔다. 게이트를 이번 판 머지 확인으로 다시 쓰려면 사람이 `task_claim.py set open-to-unlock TASK-0m todo` 로 연다(INDEX N절 상류 확인 요청 7).
- 2026-10-21 재계획: 진입 웨이브 가운데 TASK-0a·0b 를 이 판 범위(ADR-0003 6절 새 심볼 둘, TC-open-to-unlock-060~063)로 다시 열었다. TASK-0c·0d 는 바뀌지 않아 done 이다. deps 는 그대로다. 이 게이트의 상태는 L0 몫이라 계획 세션이 고치지 않았고, 다시 연 구현 task(TASK-7·8)와 아직 열리지 않은 TASK-3·4·9 는 TASK-0b 를 deps 에 직접 두어 이 판 TASK-0b 가 done 이 된 뒤에 열린다. V1·V2 를 epic root 머지(pipeline 3절)로 고쳤다. 지난 판 V 는 "main 에 머지" 로 적었으나 task PR 은 epic root 에 머지된다.
- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획: 진입 웨이브 가운데 TASK-0a(`OPEN_STEP_LEGAL_EDITION`·`open-step-legal.json` 스텁)와 TASK-0b(TC-open-to-unlock-027·060~063)를 다시 열었다. TASK-0c·0d 는 바뀌지 않아 done 이다. deps·V 는 그대로다. 상태는 L0 몫이라 고치지 않았고, 다시 연 구현 task(TASK-7·8)는 TASK-0b 를 deps 에 직접 둔다. 이 판 진입 웨이브 머지를 게이트로 다시 세우려면 INDEX N절 상류 확인 요청 7 대로 사람이 연다.
