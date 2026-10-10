<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: active
epic-key: copy-followups
input-docs:
  - .planning/epics/copy-followups/brief.md
related: []
supersedes: null
superseded-by: null
issue: 18
---

# copy-followups — Task Index

## 1. 개요

2026-09-26 한국어 문구 전수 교정 뒤 남은 것을 고친다. 조립 규칙이 만드는 어긋남(어린 구간의 어른 문장, 궁합 근거의 축 코드)과 문장 몇 개가 대상이다. 세 task 는 서로 다른 사전과 함수를 고쳐 병렬로 진행할 수 있다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync copy-followups     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify copy-followups   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-1](./TASK-1.md) | 3~12세 구간에 어른 문장이 나오지 않는다 | done | _N/A_ | 3 |
| [TASK-2](./TASK-2.md) | 궁합 근거를 펼치면 축 코드 대신 항목 이름이 나온다 | done | _N/A_ | 3 |
| [TASK-3](./TASK-3.md) | 개인 결과에 남은 어색한 문구 다섯 곳을 고친다 | done | _N/A_ | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-1  ‖  TASK-2  ‖  TASK-3
```

- 크리티컬 패스: 없음(세 task 모두 독립). 운영에서 바로 보이는 TASK-2 부터 권한다.

## N. Notes

- 새 검사는 주제별 새 테스트 파일에 둔다. `narrate.test.ts` 를 같이 고치면 병렬 구현에서 충돌한다.
- 결제 에픽(`payment-launch`)과 겹치는 파일은 `apps/web/i18n/ko/ui.json` 뿐이다(TASK-3 의 태국 띠 틀). 같은 날 진행하면 키가 달라 충돌은 작지만 머지 순서를 확인한다.
