<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: todo
epic-key: payment-launch
task-id: TASK-4
deps: [TASK-2, TASK-3]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - apps/web/i18n/legal/KR.ko.json
supersedes: null
superseded-by: null
---

# TASK-4: 운영자가 환불 스크립트를 돌리면 결제가 취소되고 구매 기록에 환불이 남는다

## 1. 목적

- 연결되는 brief 능력 (Capability): C4
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 문의 메일로 환불 요청을 받으면 결제 아이디와 사유를 넣어 스크립트 하나를 돌린다. 포트원에서 결제가 취소되고 운영 D1 구매 기록에 환불 시각이 남는다. 환불 정책이 약속한 3영업일 안에 처리할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `scripts/ops/` 아래 환불 스크립트. 포트원 결제 취소 API 호출과 D1 `refunded_at` 기록. 실제로 부르기 전에 무엇을 할지 보여 주는 확인 단계(dry-run)를 둔다.
  - 환불한 구매를 리포트 열람에서 어떻게 다룰지(brief Q4)를 `lib/purchase.ts` 의 `isUnlocked` 에 담는다.
  - 결제 취소 웹훅을 받으면 같은 기록이 남게 TASK-3 의 웹훅 처리에 취소 상태를 더한다.
  - `scripts/ops/` 사용법을 파일 머리말이나 `docs/` 운영 절차에 적는다.
- 명시적 제외 (non-goals): 관리자 화면, 부분 환불, 이용자가 스스로 환불하는 화면.
- 건드리면 회귀 나는 것: 환불하지 않은 구매의 열람, 무료 기간 기록(`settled = 0`)의 열람.

## 3. 의존성

- 선행 task: TASK-2(`refunded_at` 열), TASK-3(포트원 결제 아이디와 웹훅)
- 외부 자원·결정:
  - brief Q4(환불하면 리포트를 다시 잠글지). 정하지 않았으면 착수 전에 사용자에게 묻는다.
  - 운영 D1 에 쓰는 실행은 사용자 승인 뒤에 한다.

## 4. 검증 기준

- [ ] V1: 스크립트를 확인 단계로 돌리면 포트원 API 와 D1 을 호출하지 않고 취소할 결제 아이디·금액·대상과 바뀔 D1 행을 출력하는 것을 확인한다.
- [ ] V2: 포트원 테스트 채널에서 TASK-3 으로 만든 테스트 결제를 스크립트로 취소하면 포트원 결제 조회 응답 상태가 취소로 바뀌고 로컬 D1 해당 행의 `refunded_at` 이 채워진다. 절차와 결과를 `measurements/` 에 적는다.
- [ ] V3: Q4 결정대로 환불한 구매의 열람 여부가 바뀌는 것을 `isUnlocked` 단위 테스트로 확인한다(다시 잠그기로 했으면 거짓, 아니면 참).
- [ ] V4: 없는 결제 아이디나 이미 취소된 결제를 넣으면 스크립트가 D1 을 건드리지 않고 이유를 출력하며 0 이 아닌 종료 코드로 끝난다.

## N. Notes

- 근거: 전자상거래법 제18조(3영업일 안 환급 또는 취소 요청), 콘텐츠산업 진흥법 시행령 제30조(과오납금 환불). 조사 문서 2-1절 (사).
