<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-10-09
status: done
epic-key: payment-launch
task-id: TASK-4
deps: [TASK-2]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - apps/web/i18n/legal/KR.ko.json
  - apps/web/lib/purchase.ts
  - apps/web/lib/payment/settle.ts
  - apps/web/lib/db/types.ts
supersedes: null
superseded-by: null
issue: 26
---

# TASK-4: 운영자가 환불 스크립트를 돌리면 결제가 취소되고 구매 기록에 환불이 남으며 환불한 리포트는 다시 잠긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): C4, 미해결 질문 Q4(2026-10-09 보안 점검으로 "환불하면 다시 잠근다"로 정함)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 문의 메일로 환불 요청을 받으면 결제 아이디와 사유를 넣어 스크립트 하나를 돌린다. 포트원에서 결제가 취소되고 구매 기록에 환불 시각이 남으며 그 리포트는 다시 잠긴다. 환불 정책이 약속한 3영업일 안에 처리할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `scripts/ops/` 아래 환불 스크립트(`refund.mjs` 등). 결제 아이디 하나와 사유를 받아 포트원 V2 결제 취소 API 를 `fetch` 로 부르고, D1 `refunded_at` 을 기록한다. 포트원 호출·D1 쓰기는 주입 가능한 함수로 분리해 단위 테스트가 모의 구현으로 돌린다. 실제로 부르기 전에 무엇을 할지 보여 주는 확인 단계(dry-run)를 기본으로 두고 `--execute` 를 줘야 부른다. 포트원 API 스펙은 구현 때 포트원 MCP 문서(OpenAPI)로 확인한다(인증 스킴은 `PortOne` 우선). 비밀값은 환경 변수로 받고 파일에 두지 않는다. D1 은 `--local`/`--remote` 를 명시해야 하고 기본값을 두지 않는다.
  - 저장소 인터페이스 `apps/web/lib/db/types.ts` 에 결제 아이디로 `refunded_at` 을 기록하는 함수(예: `markPurchaseRefunded(paymentId, at)`)를 더하고 파일(`file.ts`)·D1(`d1.ts`) 두 구현이 함께 지킨다. 이미 기록돼 있으면 시각을 덮지 않는다. 없는 결제 아이디는 "없음"을 돌려준다. TASK-7 의 웹훅이 이 함수를 재사용한다.
  - `apps/web/lib/purchase.ts` 의 `isUnlocked`: `refundedAt` 이 있으면 거짓. `findPurchase` 를 직접 불러 잠금 여부를 판단하는 화면 코드(결과·궁합 페이지, 공유 이미지 라우트 등)도 모두 이 기준을 쓰게 맞춘다. 무료 기간 기록(`settled = 0`, `refundedAt = null`)은 열린 채로 둔다. 계약 내용 화면(`lib/receipt.ts`)은 환불 뒤에도 구매자 본인에게 그대로 보인다.
  - 환불한 대상에 다시 결제를 열지 않는다. `settle.ts`/`prepare` 는 같은 대상에 환불된 행이 있으면 결제창을 열기 전에 거절한다. 이유: `unique(product_id, target_id)` 때문에 새 결제가 `duplicate_payment` 로 기록되지 못한 채 돈만 나가는 길을 막는다. 오류 문구는 기존 결제 실패 문구를 재사용하고 새 번역 키를 만들지 않는다.
  - 포트원에는 있고 D1 에는 없는 결제(`duplicate_payment` 로 기록되지 못한 이중 결제)를 취소할 수 있게 `--orphan` 플래그를 둔다. 이때는 포트원 취소만 하고 D1 은 건드리지 않는다. 포트원에서 조회한 결제가 PAID 가 아니면 거절한다.
  - 스크립트 사용법과 운영 절차(요청 접수 → dry-run → 실행 → 확인)는 스크립트 파일 머리말에 적는다. `docs/` 는 건드리지 않는다(TASK-9 가 정리한다).
- 명시적 제외 (non-goals): 관리자 화면, 부분 환불, 이용자가 스스로 환불하는 화면, 취소 웹훅 처리(TASK-7), 운영 D1 에 대한 실행.
- 건드리면 회귀 나는 것: 환불하지 않은 구매의 열람, 무료 기간 기록(`settled = 0`)의 열람, 파일·D1 저장소 계약 테스트, 같은 결제 아이디의 중복 기록 방지.

## 3. 의존성

- 선행 task: TASK-2(`refunded_at` 열)
- 외부 자원·결정:
  - TASK-3(포트원 결제 확인·웹훅)은 코드가 main 에 들어가 있어 deps 에 두지 않는다. 남은 TASK-3 일은 모바일 결제창 복귀 확인(V5)뿐이다. 이 task 는 TASK-3 의 `settle.ts`·`purchase.ts` 를 고치므로 TASK-3 이 V5 결과로 그 파일을 다시 바꾸면 이 task 의 PR 이 충돌할 수 있다. 그때는 이 task 쪽에서 rebase 한다.
  - 포트원 API 비밀값과 운영 D1 에 쓰는 실행은 사람 몫이다. 무인 워커는 모의 구현 테스트까지만 하고 실제 포트원·D1 을 부르지 않는다.
  - Q4 는 "환불하면 다시 잠근다"로 정했다. 결함 환불과 과오금 환불을 가르지 않는다.

## 4. 검증 기준

- [ ] V1: 환불 스크립트의 핵심 함수에 모의 포트원·모의 D1 을 주입한 단위 테스트에서, `--execute` 없이(dry-run) 돌리면 포트원 취소 함수와 D1 쓰기 함수가 한 번도 불리지 않고 취소할 결제 아이디·금액·대상·바뀔 D1 행이 출력에 있다. `--execute` 를 주면 취소 함수가 그 결제 아이디로 한 번, 이어서 D1 기록 함수가 한 번 불린다.
- [ ] V2: `isUnlocked` 단위 테스트에서 `refundedAt` 이 채워진 구매는 거짓이고, `refundedAt = null` 인 정산 구매와 `settled = 0` 무료 기간 기록은 참이다. 결과·궁합 페이지와 공유 이미지가 잠금 여부를 `isUnlocked` 로만 판단하는 것을 `grep -rn "findPurchase" apps/web/app` 출력에서 잠금 판단용 직접 호출이 0건인 것으로 확인한다(영수증 화면처럼 행 내용이 필요한 호출은 예외로 PR 본문에 나열).
- [ ] V3: 저장소 계약 테스트(파일·D1(`sqliteD1` 시험 도구) 둘 다)에서 `markPurchaseRefunded` 가 해당 결제 아이디 행의 `refunded_at` 만 채우고, 두 번째 호출은 시각을 덮지 않으며, 없는 결제 아이디에는 "없음"을 돌려준다.
- [ ] V4: 실패 경로 단위 테스트에서 (a) D1 에도 포트원에도 없는 결제 아이디, (b) 이미 `refunded_at` 이 있는 결제, (c) 포트원 조회 상태가 이미 취소인 결제는 D1 쓰기 함수를 부르지 않고 이유를 출력하며 0 이 아닌 종료 코드를 돌려준다. (d) 포트원에는 있고 D1 에 없는 PAID 결제는 `--orphan` 없이는 거절되고, `--orphan --execute` 에서는 포트원 취소만 불리고 D1 쓰기는 불리지 않는다.
- [ ] V5: 환불된 행이 있는 대상에 `prepare` 를 부르면 결제창 정보를 주지 않고 거절하는 것(`ok: false`)을 `purchase.ts` 단위 테스트로 확인한다. 환불되지 않은 대상은 지금처럼 결제창 정보를 준다.

## N. Notes

- 근거: 전자상거래법 제18조(3영업일 안 환급 또는 취소 요청), 콘텐츠산업 진흥법 시행령 제30조(과오납금 환불). 조사 문서 2-1절 (사).
- 실제 포트원 테스트 결제를 이 스크립트로 취소해 보는 확인은 사람이 개발 서버(`--env dev`)의 테스트 키로 한다. TASK-6 이 그 절차를 맡는다. 이 task 는 모의 구현 테스트까지다.
- 무인 워커 주의: 포트원·D1 원격 호출 금지, 새 의존성 추가 금지(`ultra.config.json` deny). 스크립트는 Node 내장 `fetch` 만 쓴다.
- 환불한 대상의 재구매 허용 여부는 사용자 확인필요 항목이다. 이 task 는 안전한 쪽(재결제 거절)으로 닫았고, 허용하려면 구매 이력 열 설계가 따로 필요하다.
