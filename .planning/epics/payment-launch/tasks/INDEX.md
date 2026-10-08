<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: active
epic-key: payment-launch
input-docs:
  - .planning/epics/payment-launch/brief.md
related: []
supersedes: null
superseded-by: null
---

# payment-launch — Task Index

## 1. 개요

사업자 등록 뒤 한국에서 1,000원 유료 리포트(인생 흐름 상세, 궁합 풀이)에 실제 결제를 붙인다. PG 심사가 보는 사업자 정보 표시를 먼저 한다. 다음으로 D1 이관 방식을 들여 구매 기록에 결제 칸을 만든다. 그 위에 포트원 결제·계약 내용 화면·환불·약관 개정을 차례로 붙이고 마지막에 운영에서 실결제 한 건을 끝까지 통과시킨다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync payment-launch     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify payment-launch   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-1](./TASK-1.md) | 사업자 정보를 넣으면 모든 화면 아래에 사업자 정보와 공정위 조회 링크가 나온다 | done | _N/A_ | 4 |
| [TASK-2](./TASK-2.md) | D1 표 변경을 이관 파일로 운영에 반영하고 구매 기록에 금액·결제 아이디·환불 열을 더한다 | done | _N/A_ | 4 |
| [TASK-3](./TASK-3.md) | 결제하기를 누르면 포트원 결제창이 열리고 결제가 확인되면 리포트와 계약 내용 화면이 나온다 | todo | TASK-1, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 운영자가 환불 스크립트를 돌리면 결제가 취소되고 구매 기록에 환불이 남는다 | todo | TASK-2, TASK-3 | 4 |
| [TASK-5](./TASK-5.md) | 약관·처리방침·환불 정책을 실결제 기준으로 고치고 바뀌기 7일 전부터 첫 화면에 알린다 | todo | TASK-1 | 4 |
| [TASK-6](./TASK-6.md) | 운영에서 실제 1,000원 결제부터 취소까지 한 번 통과한다 | todo | TASK-3, TASK-4, TASK-5 | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-1  ‖  TASK-2
  ↓          ↓
TASK-5     TASK-3 (TASK-1, TASK-2)
  ↓          ↓
  ↓        TASK-4
  ↓          ↓
TASK-6 (TASK-3, TASK-4, TASK-5)
```

- 크리티컬 패스: TASK-2 → TASK-3 → TASK-4 → TASK-6.
- TASK-1 은 PG 가맹 심사 전에 운영에 나가 있어야 한다. 값은 비운 채 먼저 만들고 등록증이 나오면 채워 배포한다.

## N. Notes

- 외부 차단과 우회:
  - 사업자등록증(2026-09-28 주 예정): TASK-1 은 빈 값으로 먼저 끝내고 값만 나중에 채운다.
  - PG 가맹 승인: TASK-3·TASK-4 는 포트원 테스트 채널로 끝까지 검증한다. 실키 교체와 실결제 확인은 TASK-6 에서 한다.
  - 약관 개정 공지 7일: TASK-5 를 배포한 날부터 7일이 지나야 TASK-6 을 운영에서 열 수 있다. TASK-5 를 TASK-3 보다 먼저 배포하면 기다리는 시간이 겹친다.
- 운영 배포·운영 D1 반영·실키 등록은 모두 사용자 승인 뒤에 한다.
