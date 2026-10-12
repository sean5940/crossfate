<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR 6절 공개 API 를 실제 배치에 스텁으로 두고 타입 기본값을 돌려준다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 S3 설계(ADR-0001·0002·0003 6절 공개 API 시그니처). 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b·0d)가 구현 없이 스텁만 보고 인수 테스트를 import 해 컴파일할 수 있다. 구현 task(TASK-1~7)는 심볼 이름·인자·반환 꼴이 고정된 자리를 채우기만 한다. ADR 이 가정으로 둔 배치(칸 이름, 진입점, 메시지 사전 위치, 서버 액션 입력 꼴)가 실제 Source 와 어떻게 대응하는지 한 곳에 적혀 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `context/TASK-0a.md` 3절의 모든 심볼을 그 경로에 새로 둔다: `apps/web/server/time.ts`, `apps/web/server/purchases/{purchase-store,d1-purchase-store,file-purchase-store,memory-purchase-store}.ts`, `apps/web/server/open-step/{report-content-source,report-content,report-access,report-view,open-report,guarded-routes,backfill-opened-at}.ts`, `apps/web/server/refund/{payment-canceller,decide-refund,run-refund}.ts`, `apps/web/server/metrics/unopened-rate.ts`, `apps/web/app/api/open-step/open/route.ts`, `apps/web/components/open-step/{ux-key,open-step-state,messages,terms-messages}.ts`, `apps/web/components/open-step/{OpenStepReport,OpenedReport,ReportArea,OpenStepTermsSection}.tsx`. ADR-0002·0003 의 `PurchaseStore` 메서드(`claimRefund`·`completeRefund`·`releaseRefundClaim`·`backfillOpenedAt`·`listPurchaseTimes`)와 `ClaimRefundResult`·`PurchaseTimes` 도 같은 인터페이스에 둔다. `apps/web/server/metrics/unopened-rate.ts` 는 2026-10-12 판 시그니처(`computeUnopenedRate(rows, measuredAt, deployedAt)`, `countRefundedAfterOpen(rows, deployedAt)`, 결과 꼴의 `deployedAt`, `formatRefundAfterOpen`)를 따른다.
  - 스텁 몸체는 반환 타입의 기본값을 돌려준다(빈 배열·빈 문자열·0·null·`{ kind: 'unchanged' }`·`{ status: 'error', code: 'store_failed' }`·`{ updated: 0 }` 등). React 컴포넌트는 빈 `report_area` 컨테이너만 낸다. 시그니처가 값까지 정한 상수(`UX_KEY_ATTR = 'data-ux-key'`, `MIN_DENOMINATOR = 20`)만 그 값을 둔다. `server-only` 를 요구하는 두 모듈은 `import 'server-only'` 를 머리에 둔다.
  - `OPEN_STEP_GUARDED_ROUTES` 는 스텁이 아니라 실제 목록으로 채운다(ADR-0001 2절 마지막 부연). 결과·궁합 페이지, 두 opengraph 이미지, 서버 액션 `unlock-report`·`confirm-payment`, 결제 복귀 경로 `payment-return`, `/api/open-step/open` 에 더해 `apps/web/app/` 에서 리포트 본문이나 잠금 판정(`findUnlockedPurchase`·`isUnlocked`·`findPurchase`)을 다루는 다른 서버 액션·route 를 찾아 더한다.
  - 운영 스크립트 자리 `apps/web/scripts/ops/{backfill-opened-at,unopened-rate,refunded-after-open}.ts` 는 인자를 읽지 않고 종료 코드 1 로 끝나는 진입점만 둔다.
  - 개발 의존성: `jsdom`, `@testing-library/react`, `@testing-library/dom` 을 뿌리 `package.json` 에, `server-only` 를 `apps/web/package.json` 에 더하고 `pnpm-lock.yaml` 을 갱신한다. 판은 lockfile 로 고정한다. 시험 DB 는 기존 `apps/web/lib/__tests__/sqliteD1.ts` 를 쓰므로 pg-mem 은 더하지 않는다.
  - 실제 배치 대응 기록: `context/TASK-0a.md` 4절 표의 각 행을 Source 에서 다시 확인하고 정한 값을 두 곳에 남긴다. (1) `apps/web/server/purchases/purchase-store.ts` 머리 주석에 `PurchaseRecord` 칸 ↔ `purchases` 칸 대응(`product` ← `product_id`, 결제 확인은 `settled = 1` 과 `paid_at`), D1 자리표시(`?NNN`), 새 시각은 UTC `Z` 꼴로 쓰고 SQL 시각 비교는 `julianday(...)` 로 한다는 규칙, (2) PR 본문의 대응표(환불 스크립트 진입점과 인자·종료 코드 대응, 메시지 사전 위치, 약관 환불 정책 slug, 지금 `ReportAccess` 가 따를 기존 접근 규칙, 기존 `paid_at` 의 실제 꼴, 상품 칸 이름, `unlockReport` 의 `FormData` 필드, `confirmPayment` 의 결제 확인 모듈, 환불된 구매의 기존 렌더에 본문이 나가는지).
- 명시적 제외 (non-goals): 어떤 동작 구현도 하지 않는다. 기존 페이지·opengraph·서버 액션·결제 복귀 경로·`scripts/ops/refund*.mjs`·`apps/web/lib/**` 의 동작을 바꾸지 않는다(연결은 TASK-4·5). 마이그레이션 파일을 더하지 않는다(TASK-1). 메시지 사전에 문구를 넣지 않는다(TASK-3·7). 배포 체크리스트(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, `corepack pnpm build`(새 route handler 가 빌드에 들어간다), `apps/web/lib/db` 의 file·D1 두 구현의 계약 테스트.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정:
  - 개발 의존성 추가는 `ultra.config.json` 의 deny 예시("package.json 의존성 추가")에 걸린다. 사람이 이 task 의 의존성 추가를 승인한 뒤 진행한다.
  - 의존성 커밋(lockfile)이 커밋 규모 가드에 걸리면 무인 워커가 커밋할 수 없다(2026-10-11 blocked 사유). 사람이 의존성 커밋을 따로 만들어 주거나 가드를 우회하는 커밋을 승인한다.
  - 심볼 이름·인자·반환 꼴을 실제 배치에서 그대로 둘 수 없으면(예: 파일 저장소에서 조건부 갱신과 같은 판정을 `await` 없는 한 번의 판정·쓰기로 낼 수 없음) 이 task 를 blocked 로 두고 ADR-0001 을 고치도록 상류로 돌린다(ADR-0001 N절 "그대로 둘 수 없으면 이 절을 먼저 고친다").

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 3절 심볼마다 `rg -n "export (async )?(function|const|type|interface|class|default|\{)[^\n]*\b<심볼>\b" apps/web` 출력이 그 절의 경로(또는 PR 대응표가 적은 경로)에서 한 줄 이상 나오고, 빠진 심볼 0개라는 표가 PR 본문에 있다. 인자 이름·개수·반환 타입은 3절 원문과 같다(특히 `computeUnopenedRate` 세 인자, `countRefundedAfterOpen` 두 인자, `UnopenedRateResult`·`RefundAfterOpenResult` 의 `deployedAt`, `formatRefundAfterOpen`).
- [ ] V2 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 테스트 수가 줄지 않았다(머지 전후 vitest 요약 줄의 통과 수를 PR 본문에 적는다).
- [ ] V3 [static]: `git diff --stat main` 에 `apps/web/app/[locale]/**`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**`·`apps/web/lib/**`·`scripts/ops/refund*.mjs` 가 없다(기존 동작 무변경).
- [ ] V4 [static]: 새 비인수 단위 테스트 `apps/web/server/open-step/guarded-routes.test.ts` 가 `OPEN_STEP_GUARDED_ROUTES` 에 `kind` 별로 `page` 2·`opengraph` 2·`server_action` 2 이상(`name` `unlock-report`·`confirm-payment` 포함)·`payment_return` 1(`name` `payment-return`)·`route_handler` 1 이상이 있고, 항목마다 `module` 파일이 저장소에 있으며 그 파일 원문에 `exportName` 의 export 선언이 있음을 확인하고 통과한다. 목록에 더한 다른 서버 액션·route 와 그 근거(`rg -n "findUnlockedPurchase|isUnlocked|findPurchase" apps/web/app` 출력)가 PR 본문에 있다.
- [ ] V5 [static]: `jsdom`·`@testing-library/react`·`@testing-library/dom`·`server-only` 가 `pnpm-lock.yaml` 에 고정 판으로 있고 `corepack pnpm install --frozen-lockfile --prefer-offline` 가 종료 코드 0 이다. 사람의 의존성 추가 승인 위치(PR 댓글 등)가 PR 본문에 있다.
- [ ] V6 [static]: `apps/web/server/purchases/purchase-store.ts` 머리 주석에 `PurchaseRecord` 열 칸(`id`·`product`·`subjectId`·`amount`·`paymentKey`·`paymentConfirmedAt`·`openedAt`·`refundedAt`·`refundInquiryAt`·`refundClaimedAt`)마다 대응하는 `purchases` 칸이나 계산식이 있고, PR 본문 대응표에 `context/TASK-0a.md` 4절의 행마다 정한 값이 있다. 4절 표의 권고와 다르게 정한 행은 이유를 적고, `unlockReport` 필드·결제 확인 모듈이 `context/TASK-0b.md` 4절과 다르면 그 차이를 적는다.

## N. Notes

- 스텁의 기본값은 인수 테스트가 assertion 으로 실패하게 하는 값이어야 한다. 예외(throw)를 기본값으로 두면 TASK-0b 의 red-first 가 assertion 실패가 아닌 오류로 잡힌다.
- `OPEN_STEP_GUARDED_ROUTES` 를 실제 목록으로 채우는 것은 ADR-0001 이 TASK-0a 에 맡긴 일이다. 목록이 비면 TC-open-to-unlock-016·040 이 거짓 통과한다.
- 접근 규칙: 결과·궁합 페이지가 `findUnlockedPurchase` 만으로 본문을 보이고 `isOwner` 는 본문을 가르지 않는다. 이 task 는 그 사실을 PR 대응표에 확인해 적기만 하고 규칙을 바꾸지 않는다. 2026-10-11 사람이 접근 규칙을 지금처럼 두기로 정했다(ADR-0001 2절).
- 스텁 route handler 가 TASK-7 의 약관 절만 담은 운영 배포(ADR-0003 2절 배포 순서 2)에 함께 나간다. 스텁은 `{ status: 'error', code: 'store_failed' }` 만 내고 본문·저장소에 닿지 않으므로 그 배포가 열어보기 동작을 켜지 않는다.
- 첫 PR #39 는 `sql-purchase-store.ts`·`SqlClient`·`PURCHASES_TABLE_DDL` 스텁과 pg-mem 의존성을 담았다. 다시 할 때 D1·파일 두 구현 스텁으로 바꾸고 pg-mem 을 뺀다.
- 2026-10-11 blocked 사유(이전 계획 판): 워커가 사람 판단이 필요하다고 멈췄다(`needs_human`). 의존성 커밋(lockfile 580줄)이 커밋 규모 가드에 막히고 우회 접두 `SKIP_SIZE_GUARD=1 git commit` 은 무인 권한에서 거부되어 사람이 커밋해야 했다(세션 69e89fa4-d638-4a30-9886-4904cdc3f639). 2026-10-12 재계획은 상태를 todo 로 다시 시작하고 이 사유를 3절 외부 결정으로 옮겼다.
