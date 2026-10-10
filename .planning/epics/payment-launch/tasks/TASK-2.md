<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: payment-launch
task-id: TASK-2
deps: []
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - d1/schema.sql
supersedes: null
superseded-by: null
issue: 24
---

# TASK-2: D1 표 변경을 이관 파일로 운영에 반영하고 구매 기록에 금액·결제 아이디·환불 열을 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): C5. C2·C4 가 쓸 저장 칸을 먼저 만든다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자는 `migrations/` 의 이관 파일을 로컬과 운영 D1 에 같은 명령으로 적용한다. 구매 기록은 결제 금액, 결제대행사 결제 아이디, 환불 시각을 담는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/wrangler.jsonc` 의 D1 바인딩에 `migrations_dir` 를 둔다. 첫 이관은 지금 `d1/schema.sql` 내용이고 두 번째 이관이 `purchases` 에 열을 더한다(예: `amount`, `payment_id`, `refunded_at`).
  - `apps/web/package.json` 의 `d1:local`·`d1:remote`·`cf:preview` 스크립트를 이관 적용 명령으로 바꾼다.
  - 저장소 인터페이스 `apps/web/lib/db/types.ts` 와 두 구현 `lib/db/file.ts`, `lib/db/d1.ts`. `lib/purchase.ts` 의 `recordPurchase` 인자.
  - `apps/web/lib/__tests__/db.test.ts`.
  - AGENTS.md 「배포」 절의 "열 변경 이관 방식 TBD" 를 이관 절차로 바꾼다.
- 명시적 제외 (non-goals): 결제 흐름 자체(TASK-3), 환불 스크립트(TASK-4), 다른 표의 구조 변경.
- 건드리면 회귀 나는 것:
  - 운영에 이미 있는 `readings`·`matches`·`purchases` 행. 첫 이관은 이미 있는 표에서 다시 돌아도 아무것도 바꾸지 않아야 한다.
  - `unique (product_id, target_id)` 제약과 결과를 지우면 궁합도 지우는 동작(두 구현 모두).
  - 무료 기간에 남은 `settled = 0` 기록. 새 열은 비어 있어도 된다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 운영 D1 에 이관을 적용하는 것은 사용자 승인 뒤에 한다(AGENTS.md 2026-09-25 결정).

## 4. 검증 기준

- [ ] V1: 빈 로컬 D1 과 옛 `schema.sql` 로 만든 로컬 D1 두 경우 모두 `wrangler d1 migrations apply crossfate-db --local` 이 성공한다. 두 번째 실행은 적용할 이관이 없다고 나온다. 이어서 `wrangler d1 execute crossfate-db --local --command "pragma table_info(purchases)"` 출력에 새 열이 있다.
- [ ] V2: `db.test.ts` 에서 금액·결제 아이디·환불 시각을 넣은 구매 기록을 파일 저장소로 저장하고 다시 읽으면 같은 값이 나온다. 새 열 없이 저장한 옛 모양 기록도 그대로 읽힌다.
- [ ] V3: `cd apps/web && corepack pnpm cf:preview` 로 띄운 workerd 프리뷰에서 연기 테스트가 전부 통과한다(유료 리포트 열기 포함).
- [ ] V4: AGENTS.md 에 이관 파일을 더하는 법과 운영 적용 명령이 적혀 있고 "TBD — 열 변경 이관 방식" 문장이 사라졌다.

## N. Notes

- `d1/schema.sql` 을 지울지, 이관 파일의 원본 설명으로 남길지는 구현 세션이 정한다. 두 곳에 같은 정의가 따로 살아 어긋나지 않게 한다.
