<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: done
epic-key: open-to-unlock
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-open-to-unlock-005, REQ-open-to-unlock-014]
tested-by: [TC-open-to-unlock-009, TC-open-to-unlock-010, TC-open-to-unlock-042]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-1-af64800c4b81
---

# TASK-1: 구매 기록에 열람·환불 처리 중·문의 접수 시각 칸을 더하고 조건부 갱신 한 문장으로 쓰는 저장소를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-005(열람 시각은 구매마다 한 번), REQ-open-to-unlock-014(배포 전 결제 확인 기록 채우기)의 저장 계층. ADR-0001 2절 `markOpened`, ADR-0002 2절 `claimRefund`·`completeRefund`·`releaseRefundClaim`, ADR-0003 2절 스키마 이전과 배포 순서 4 의 `backfillOpenedAt`·`listPurchaseTimes`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 같은 구매에 열어보기 요청이 동시에 와도 열람 시각이 하나만 남고, 열람과 환불 처리 중 표시가 한 구매에 함께 서지 않는다. 배포 시각 D 앞에 결제가 확인된 luck-deep·match-deep 기록만 D 로 채워진다. 서버 판정(TASK-2)·환불(TASK-5)·채우기와 대조(TASK-6)가 이 저장소 하나를 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 마이그레이션 `apps/web/migrations/0005_open_step_columns.sql`: `purchases` 에 `opened_at`·`refund_claimed_at`·`refund_inquiry_at`(text, null 허용)을 문장 하나에 칸 하나씩 더한다. 기존 칸과 값은 바꾸지 않는다.
  - `apps/web/server/purchases/d1-purchase-store.ts`: `createD1PurchaseStore(db: D1Database)`. 조건부 갱신 SQL 은 이 파일에만 두고 `context/TASK-0a.md` 2절 원문 꼴을 따른다. `markOpened` 는 `… where id = ?2 and settled = 1 and refunded_at is null and refund_claimed_at is null and opened_at is null returning opened_at`, `claimRefund` 는 `… where id = ?2 and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning refund_claimed_at`, `completeRefund` 는 `… where id = ?3 and refund_claimed_at is not null`, `backfillOpenedAt` 은 `… where settled = 1 and opened_at is null and product_id in ('luck-deep', 'match-deep') and julianday(paid_at) < julianday(?1)` 한 문장이다. 새로 쓰는 시각은 모두 `toISOString()` 꼴이고 SQL 안 시각 비교는 `julianday(...)` 로 한다. 갱신 행이 없으면 다시 읽어 `already_opened`·`not_openable`(사유 셋), `opened`·`already_refunded`·`claim_in_progress` 로 나눈다. `PurchaseRecord` 칸 대응은 TASK-0a 가 `purchase-store.ts` 머리 주석에 정한 대로 따른다.
  - `apps/web/server/purchases/file-purchase-store.ts`: `createFilePurchaseStore(dir)`. 로컬 `next dev` 의 파일 저장소(`apps/web/lib/db/file.ts`)와 같은 파일을 읽고 쓰며, 같은 조건을 읽기·판정·쓰기 사이에 `await` 없이 한 번에 내 D1 구현과 같은 판정을 낸다. 빈 칸은 null 로 읽는다. 저장소 인터페이스는 파일·D1 두 구현이 함께 지킨다는 프로젝트 규칙을 따른다.
  - `apps/web/server/purchases/purchase-store.ts` 의 `getPurchaseStore`: 기존 `apps/web/lib/db/index.ts` 의 `store()` 갈림과 같은 기준으로 운영은 D1 구현, 로컬은 파일 구현을 고른다.
  - `apps/web/server/purchases/memory-purchase-store.ts`: 같은 조건을 메모리에서 지키고 `snapshot`·`failNext` 를 낸다.
  - `apps/web/server/time.ts`: `Clock`·`systemClock`·`IsoOffsetError`·`parseIsoWithOffset`·`formatKst`.
- 명시적 제외 (non-goals): 리포트 표시 판정과 route(TASK-2), 환불 판정과 결제 취소(TASK-5), 채우기 함수 `backfillOpenedAt(deployedAt, deps)` 와 운영 스크립트(TASK-6). 운영 D1 에 마이그레이션 적용(사람, ADR-0003 2절 배포 순서 1, TASK-8 체크리스트).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web/lib/db` 의 `Store` 계약 테스트(file·D1 두 구현), `recordPurchase`·`markPurchaseRefunded` 의 기존 동작, 마이그레이션 0001~0004, 옛 코드가 새 칸을 읽지 않고 도는 것(0005 만 적용된 운영, ADR-0003 2절 배포 순서 1).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음. D1·기존 시험 대역 `sqliteD1()` 은 `returning`·`julianday` 를 지원한다(TASK-0d V1 (e)).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-042 가 통과한다. `sqliteD1()` 위 `createD1PurchaseStore` 와 임시 디렉터리 위 `createFilePurchaseStore` 두 구현 모두에서 (1) 동시 `markOpened` 둘이 `opened` 하나·`already_opened` 하나와 같은 `openedAt`, (2) `claimRefund` 뒤 `markOpened` 가 `not_openable`·`refund_in_progress` 이고 두 번째 `claimRefund` 가 `claim_in_progress`, (3) `markOpened` 뒤 `claimRefund` 가 `opened`, (4) `backfillOpenedAt(D)` 가 `{ updated: 2 }` 다음 `{ updated: 0 }` 이고 (c)·(d)·(e)·(h)·p1~p4 가 그대로, (5) `completeRefund`·`releaseRefundClaim` 뒤 칸 값과 풀린 p4 의 `markOpened` 가 `opened` 다. D1 구현에서 상품 밖 행 (f) 가 그대로이고, (6) 오프셋 꼴 `paid_at` 행 (g) 가 `backfillOpenedAt(D')` 에 `{ updated: 1 }` 로 채워지며, `markOpened`·`claimRefund`·`backfillOpenedAt` 의 쓰기 문장이 한 번씩이고, 새로 쓴 시각 문자열이 모두 UTC `Z` 꼴이다.
- [ ] V2 [integration]: 같은 명령에서 TC-open-to-unlock-009·010 의 저장소 단언(`markOpened` 두 번째가 `{ result: 'already_opened', openedAt: T }`, 동시 두 번이 `opened`·`already_opened` 와 같은 `openedAt`)이 메모리 저장소에서 통과한다. 두 TC 의 `openReport` 단언은 TASK-2 가 마친다.
- [ ] V3 [integration]: 새 비인수 단위 테스트가 V1 의 (1)~(5) 다섯 동작을 `sqliteD1()`(마이그레이션 0001~0005 적용) 위 D1 구현과 임시 디렉터리 위 파일 구현에 같은 기대값으로 돌려 통과한다. 메모리 구현도 같은 기대값으로 돈다. 세 구현이 같은 판정을 낸다는 확인이다.
- [ ] V4 [integration]: 같은 단위 테스트에서 0005 적용 뒤 `pragma table_info(purchases)` 에 세 칸이 null 허용으로 있고, 0004 까지 들어 있던 행의 기존 칸 값이 적용 전후 같다. 파일 저장소에 세 칸이 없는 옛 행이 있으면 세 칸을 null 로 읽는다.
- [ ] V5 [integration]: `apps/web/server/time.ts` 비인수 단위 테스트가 `parseIsoWithOffset` 이 `Z`·`+09:00` 꼴을 받고 오프셋 없는 값·꼴 틀린 값에 `IsoOffsetError`(그 `raw` 가 입력 문자열)를 던지며, `formatKst(new Date('2026-11-02T01:00:00Z'))` 가 `process.env.TZ` 를 `UTC`·`America/New_York` 로 바꿔도 `2026-11-02T10:00:00+09:00` 임을 확인하고 통과한다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 동시 요청 원자성은 D1 은 갱신 한 문장, 파일 구현은 `await` 없는 한 번의 판정·쓰기라는 구조에 기댄다. SQLite 시험은 조건과 반환 행만 본다(테스트 계획 N절 4).
- 채우기 조건은 `refund_claimed_at`·`refunded_at` 을 거르지 않는다(ADR-0003 2절 배포 순서 4, 테스트 계획 N절 13). 배포 전에는 처리 중 표시가 없다.
- 결제 확인 시각이 정확히 D 인 행은 `julianday(paid_at) < julianday(D)` 에 들지 않아 채우지 않는다(ADR-0003 N절, TC-open-to-unlock-024 (h)).
- 2026-10-13 재계획: 다시 열지 않고 done 으로 둔다. ADR-0001·0002·0003 2026-10-13 판의 저장소 SQL·스키마 이전 칸·메서드 꼴은 바뀌지 않았고 TC-open-to-unlock-009·042 의 관측도 그대로다. 새로 든 `OPEN_STEP_PURCHASE_COLUMNS` 상수는 TASK-0a 가 값까지 둔다. TC-open-to-unlock-010 은 두 세션 route handler 관측이 더해졌으나 이 task 가 맡은 저장소 단언(V2)은 같고 route 쪽은 TASK-2 가 본다.
- 2026-10-12 재계획: ADR-0001·0002·0003 새 판의 SQL 꼴(`julianday` 비교, `product_id` 거르기, `claimRefund` 의 `settled = 1`, `completeRefund` 조건)과 테스트 계획의 TC-open-to-unlock-042 새 관측(p4, (f), (g), UTC `Z` 꼴)을 V1·V3 에 반영했다.

### blocked 사유 (2026-10-12)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #62 · head af64800 · tests: {"assigned": ["TC-open-to-unlock-009", "TC-open-to-unlock-010", "TC-open-to-unlock-042"], "counts": {"TC-open-to-unlock-009": {"run": 1, "skipped": 0}, "TC-open-to-unlock-010": {"run": 1, "skipped": 0}, "TC-open-to-unlock-042": {"run": 3, "skipped": 0}}, "expected": {"TC-open-to-unlock-009": 1, "TC-open-to-unlock-010": 1, "TC-open-to-unlock-042": 3}, "load_errors": [], "mismatch": [], "mode": "tc"… · 검증: sdlc_task_verify (2026-10-12)
