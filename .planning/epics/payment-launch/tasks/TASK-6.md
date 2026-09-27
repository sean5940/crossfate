<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: todo
epic-key: payment-launch
task-id: TASK-6
deps: [TASK-3, TASK-4, TASK-5]
input-docs:
  - .planning/epics/payment-launch/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-6: 운영에서 실제 1,000원 결제부터 취소까지 한 번 통과한다

## 1. 목적

- 연결되는 brief 능력 (Capability): C1~C6 통합
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 가맹 승인 뒤 실키로 배포한 운영 사이트에서 결제 흐름이 끝까지 도는 것을 확인하고 결제를 연다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 코드 변경은 원칙적으로 없다. 통합 확인 중 발견한 결함은 해당 task 로 되돌려 고친다.
  - `wrangler secret put` 으로 포트원 실키를 넣고 운영 D1 에 이관을 적용한 뒤 배포한다(모두 사용자 승인 뒤).
  - 확인 절차와 결과를 `.planning/epics/payment-launch/measurements/` 에 남긴다.
- 명시적 제외 (non-goals): 부하 시험, 해외 카드.
- 건드리면 회귀 나는 것: 운영 D1 의 기존 결과·궁합·무료 기간 구매 기록.

## 3. 의존성

- 선행 task: TASK-3, TASK-4, TASK-5
- 외부 자원·결정: PG 가맹 승인과 실키, 운영 배포·운영 D1 반영 승인, 약관 개정 공지 7일이 지난 날짜.

## 4. 검증 기준

- [ ] V1 (integration): 운영 사이트에서 새 결과를 만들고 실제 카드로 인생 흐름 상세 리포트를 1,000원에 결제하면 리포트와 계약 내용 화면이 열린다. `wrangler d1 execute crossfate-db --remote` 로 조회한 그 구매 행이 `settled = 1`, 금액 1000, 결제 아이디를 담는다.
- [ ] V2 (integration): 같은 결제를 TASK-4 스크립트로 취소하면 포트원 콘솔에서 취소 상태가 되고 운영 D1 행의 `refunded_at` 이 채워진다. 카드사 취소 문자나 앱 알림을 받은 시각을 기록한다.
- [ ] V3: 결제 화면에 "결제 수단이 연결되지 않았다"는 개발용 안내가 더는 나오지 않고 모든 화면 푸터에 실제 사업자 정보가 나온다.
- [ ] V4: 확인에 쓴 결과·궁합과 개인정보(테스트 생년월일)를 결과 지우기로 지웠다. 구매 기록만 5년 보존 규칙대로 남는다.

## N. Notes

- 실결제는 사람이 카드로 해야 하는 단계라 기계 반복 검증 예외다. 대신 절차와 관측값을 `measurements/` 에 남긴다.
