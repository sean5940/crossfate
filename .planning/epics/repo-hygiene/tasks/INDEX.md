<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: active
epic-key: repo-hygiene
input-docs:
  - .planning/epics/repo-hygiene/brief.md
related: []
supersedes: null
superseded-by: null
issue: 14
---

# repo-hygiene — Task Index

## 1. 개요

하네스 병렬 구현이 기댈 기반을 고정한다. Node 버전과 문서의 TBD 값을 채우고 PR 마다 테스트·타입 검사·린트를 돌리는 CI 를 둔다. 흩어진 핵심 결정은 ADR 로 옮긴다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync repo-hygiene     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify repo-hygiene   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-1](./TASK-1.md) | Node 버전을 고정하고 문서의 TBD 값(Node·린트·프리뷰 주소)을 채운다 | done | _N/A_ | 3 |
| [TASK-2](./TASK-2.md) | main 에 푸시하거나 PR 을 올리면 GitHub Actions 가 테스트·타입 검사·린트를 돌린다 | done | TASK-1 | 3 |
| [TASK-3](./TASK-3.md) | 핵심 결정을 docs/adr 로 옮기고 supabase 잔재를 지운다 | done | TASK-1 | 3 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-1
  ↓
TASK-2  ‖  TASK-3
```

- 크리티컬 패스: TASK-1 → TASK-2.
- 다른 에픽을 병렬(`/implement-worktree`, ultra)로 돌리기 전에 TASK-2 를 먼저 끝내면 PR 마다 검사가 붙는다.

## N. Notes

- TASK-1 과 TASK-3 은 둘 다 AGENTS.md·architecture.md 의 TBD 줄을 고쳐서 TASK-3 을 TASK-1 뒤에 둔다.
- 결제 에픽 TASK-2 도 AGENTS.md 「배포」 절을 고친다. 에픽을 넘어 같은 날 병렬로 돌리면 머지 순서를 확인한다.
