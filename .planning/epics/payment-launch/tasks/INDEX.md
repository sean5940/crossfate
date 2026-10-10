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
issue: 22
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
| [TASK-3](./TASK-3.md) | 결제하기를 누르면 포트원 결제창이 열리고 결제가 확인되면 리포트와 계약 내용 화면이 나온다 | done | TASK-1, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 운영자가 환불 스크립트를 돌리면 결제가 취소되고 구매 기록에 환불이 남으며 환불한 리포트는 다시 잠긴다 | done | TASK-2 | 5 |
| [TASK-5](./TASK-5.md) | 약관·처리방침·환불 정책을 실결제 기준으로 고치고 바뀌기 7일 전부터 첫 화면에 알린다 | done | TASK-1 | 4 |
| [TASK-6](./TASK-6.md) | 운영 준비를 마치고 실제 1,000원 결제부터 취소까지 한 번 통과한다 (사람 게이트) | blocked | TASK-3, TASK-4, TASK-5, TASK-7 | 5 |
| [TASK-7](./TASK-7.md) | 포트원 취소 웹훅을 받으면 구매 기록에 환불이 남고 이중 결제는 운영자가 알아채고 취소할 수 있다 | done | TASK-4 | 4 |
| [TASK-8](./TASK-8.md) | Node 버전을 .nvmrc 와 engines 로 고정하고 문서의 Node 버전 TBD 를 지운다 | done | _N/A_ | 3 |
| [TASK-9](./TASK-9.md) | 결제 흐름·저장소·개발 서버·결제 보안 정책을 살아있는 문서에 맞춰 고친다 | blocked | TASK-3, TASK-4, TASK-7 | 4 |
| [TASK-10](./TASK-10.md) | 연기 테스트가 포트원 결제 모드를 알아보고 결제 단계를 건너뛴다 (우선순위 낮음) | done | TASK-5 | 3 |
| [TASK-11](./TASK-11.md) | 결제 확인 칸을 체크한 시각을 구매 행에 남겨 청약철회 동의 증빙으로 쓴다 (우선순위 낮음) | done | TASK-7 | 3 |
| [TASK-12](./TASK-12.md) | 성별을 고르지 않은 결과에서도 상세 리포트로 가는 길을 열고 입력 폼에서 미리 알린다 | done | _N/A_ | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-1 (done) ‖ TASK-2 (done) ‖ TASK-8 (Node 고정)
  ↓                ↓                ↓
TASK-5          TASK-3 (in_progress, 모바일 확인만 남음)
  ↓                ↓ (코드는 main 에 있어 TASK-4 는 TASK-2 만 기다린다)
TASK-10 (낮음)  TASK-4 (TASK-2)
                   ↓
                 TASK-7 (TASK-4) → TASK-11 (낮음)
                   ↓
TASK-9 (TASK-3, TASK-4, TASK-7, TASK-8)

TASK-6 [사람 게이트, blocked] (TASK-3, TASK-4, TASK-5, TASK-7)
```

- 크리티컬 패스: TASK-2 → TASK-4 → TASK-7 → TASK-6. 단 TASK-6 은 사람 게이트라 TASK-3 모바일 확인, 가맹 승인, 약관 공지 7일이 실제 병목이다.
- TASK-12(성별 없는 결과의 상세 리포트 진입로)는 선행이 없고 결제 전환에 바로 닿아 우선순위가 높다.
- 무인 워커가 집을 수 있는 task: TASK-4, 5, 7, 8, 9, 10, 11, 12. 사람 게이트는 TASK-6 하나(`status: blocked`).
- 우선순위 낮음: TASK-10, TASK-11. 다른 task 가 모두 막혔을 때만 집는다.
- TASK-1 은 PG 가맹 심사 전에 운영에 나가 있어야 한다. 값은 비운 채 먼저 만들고 등록증이 나오면 채워 배포한다.

## N. Notes

- 외부 차단과 우회:
  - 사업자등록증(2026-09-28 주 예정): TASK-1 은 빈 값으로 먼저 끝내고 값만 나중에 채운다.
  - PG 가맹 승인: TASK-3·TASK-4 는 포트원 테스트 채널로 끝까지 검증한다. 실키 교체와 실결제 확인은 TASK-6 에서 한다.
  - 약관 개정 공지 7일: TASK-5 를 배포한 날부터 7일이 지나야 TASK-6 을 운영에서 열 수 있다. TASK-5 를 TASK-3 보다 먼저 배포하면 기다리는 시간이 겹친다.
- 운영 배포·운영 D1 반영·실키 등록은 모두 사용자 승인 뒤에 한다. 이 일은 TASK-6 하나에 모아 `status: blocked` 로 두었다. `task_claim.py ready` 는 `todo` 만 세므로 무인 워커가 집지 않는다.
- 2026-10-09 추가: TASK-7(취소 웹훅·이중 결제 대조), TASK-8(Node 버전), TASK-9(문서 갱신), TASK-10·11(선택). TASK-4 는 환불 뒤 재잠금과 재결제 거절을 포함하도록 넓히고 deps 에서 TASK-3 을 뺐다(TASK-3 코드는 main 에 있고 남은 것은 모바일 확인뿐).
- 사용자 확인필요: (1) TASK-5 약관 적용일(임시값 2026-10-23) (2) 환불한 대상의 재구매 허용 여부(TASK-4 는 거절로 닫음) (3) 부분 취소 웹훅을 환불로 보고 잠그는 기본값(TASK-7).
- 운영 현황 주의: 운영 배포본은 main 과 다르다. main 을 배포하면 결제 작업 전체가 나가고, 포트원 값이 없으면 결제는 모두 거절된다(TASK-6 체크리스트 3번).
