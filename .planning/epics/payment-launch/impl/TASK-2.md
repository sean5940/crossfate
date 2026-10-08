<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-08
last-reviewed: 2026-10-08
status: active
epic-key: payment-launch
task-id: TASK-2
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 D1 표 변경을 이관 파일로 운영에 반영하고 구매 기록에 금액·결제 아이디·환불 열을 더한다

## 판정 요약

- 만드는 것: `apps/web/migrations/` 에 이관 파일 둘을 둔다. 0001 은 지금 `d1/schema.sql` 그대로이고 0002 는 `purchases` 에 `amount`·`payment_id`·`refunded_at` 열을 더한다. `d1:local`·`d1:remote` 는 `wrangler d1 migrations apply` 로 바꾼다. 구매 기록 타입과 파일·D1 두 저장소가 새 세 값을 싣게 하고 AGENTS.md·architecture.md 의 이관 절차를 고친다.
- 지금 판정할 것:
  1. `d1/schema.sql` 을 지운다(`git mv` 로 `apps/web/migrations/0001_init.sql` 이 된다). 근거는 아래 A5 다. task Notes 는 "삭제 또는 원본 설명 유지"를 구현 세션에 맡겼고 이 계획은 삭제로 갔다. 남기는 쪽이 낫다고 보면 알려 달라.
  2. 새 열 이름과 타입은 `amount integer`, `payment_id text`, `refunded_at text` 이고 셋 다 null 을 허용한다(task 2번의 예시 이름 그대로). 환불 사유 열은 이 task 에서 만들지 않는다(brief Q4 미결).
  3. `recordPurchase` 는 기존 네 인자 뒤에 선택 객체 `{ amount?, paymentId? }` 를 더한다. 기존 호출부(`app/actions.ts`)는 건드리지 않는다. 환불 시각을 쓰는 메서드는 TASK-4 가 만든다.
  4. 운영 D1 에는 baseline(`d1_migrations` 표를 손으로 만들어 0001 을 적용 완료로 표시하는 일) 없이 `migrations apply` 를 그대로 건다. 0001 이 `create table if not exists` 라 이미 있는 표에서 무해하다는 것을 로컬에서 확인했다(A3).
- 남은 위험:
  - 운영 D1 적용(`d1:remote`)은 이 task 에서 실행하지 않는다. 로컬에서만 검증한 동작이라 운영의 첫 적용 결과는 승인 뒤 실제로 돌려야 확인된다.
  - 새 세 값이 D1 을 실제로 오가는 경로(금액을 넣은 `recordPurchase`)는 이 task 의 호출부가 값을 넘기지 않아 자동 테스트가 닿지 못한다. 파일 저장소는 V2 가 받는다. D1 은 V1(열 존재)과 V3(기존 흐름 회귀)가 받는다. 값 왕복은 TASK-3 이 결제 값을 처음 넘길 때 닿는다.
  - V4(문서 문구)는 `static` 으로 배정했으나 문구를 지키는 검사 스크립트는 따로 없다. 이 batch 안에서 grep 명령 출력을 자가검증 기록에 옮겨 갈음한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `d1/schema.sql` 삭제 대 원본 설명 유지 | 사용자 | 삭제(권고)로 승인하거나 남기는 쪽을 고른다. 남기려면 두 파일이 어긋나지 않게 하는 검사를 이 task 에 더해야 한다 |
| 운영 D1 에 이관 적용 | 사용자 승인 | 이 task 구현이 끝난 뒤 사용자가 `migrations list --remote` 결과를 보고 승인하면 `d1:remote` 를 실행한다. task 안에서는 실행하지 않는다 |

## 1. 가정·전제

- A1: wrangler 는 `apps/web/node_modules/wrangler` 4.139.0 이다. `d1_databases[].migrations_dir` 는 wrangler 설정 파일 위치 기준 상대 경로이며 기본값이 `migrations` 다. `apps/web/wrangler.jsonc` 에 `"migrations_dir": "migrations"` 를 명시하면 `apps/web/migrations/` 를 본다. 파일 이름은 `NNNN_이름.sql` 이고 이름 순으로 적용된다.
- A2: 적용 기록은 DB 안의 `d1_migrations` 표(기본 이름)에 파일 이름으로 남는다. 적용 전에 이 표와 디렉터리를 비교해 안 돌린 파일만 돈다. 로컬 확인(scratchpad 복제본, wrangler 4.139.0)은 이렇다. 빈 DB 에서 `apply` 가 0001·0002 를 모두 적용했다. 두 번째 실행은 "No migrations to apply!" 를 냈다. `pragma table_info(purchases)` 에 `amount`·`payment_id`·`refunded_at` 가 있었다. 비대화형 환경에서는 "continue?" 확인을 자동으로 yes 로 넘긴다(`Using fallback value in non-interactive context: yes`). 에이전트가 `d1:remote` 를 부르면 확인 없이 적용된다. 승인 게이트는 에이전트 규칙으로만 지킨다(AGENTS.md 「배포」).
- A3: 옛 `schema.sql` 로 먼저 만든 DB(운영과 같은 상태로 표는 있고 `d1_migrations` 는 없음)에 `apply` 하면 0001 이 `create table/index if not exists` 라 아무것도 바꾸지 않고 "적용됨"으로 기록된다. 이어서 0002 가 열을 더한다. 로컬에서 그대로 확인했다. 그래서 baseline 단계 없이 첫 적용을 한다. 단 0001 은 지금 `schema.sql` 과 한 글자도 다르지 않게 옮겨야 한다. 문장을 고치면 운영 표와 어긋난 채 "적용됨"으로 기록돼도 아무도 모른다.
- A4: `alter table add column` 은 재실행에 안전하지 않다(같은 열을 다시 더하면 `duplicate column name` 오류, 로컬에서 재현). 그래서 0002 는 `d1_migrations` 기록에만 의존해 한 번만 돈다. 손으로 `d1 execute` 로 같은 열을 먼저 더하지 않는다. 파일 하나는 한 묶음으로 적용된다. 중간 문장이 실패하면 앞 문장도 되돌려지고 기록되지 않는다(두 번째 문장을 일부러 실패시켜 확인했고 앞 열이 남지 않았다). 이관 파일은 한 번 적용되면 고치지 않고 다음 번호 파일을 더한다.
- A5: `d1/schema.sql` 삭제 근거는 넷이다.
  - (a) 이관 파일이 정의의 유일한 출처가 아니면 두 곳이 어긋난다. 0002 이후 `schema.sql` 은 0001 만 반영한 낡은 모양이다. 원본 설명으로 남기면 현재 표로 오해된다.
  - (b) 그 파일 머리 주석(주소에 생년월일이 없다. D1 은 서버만 닿는다)은 가치가 있어 0001 머리 주석으로 그대로 옮겨 살린다.
  - (c) 이 파일을 가리키는 살아있는 곳은 AGENTS.md, `docs/architecture.md`, package.json 스크립트 둘뿐이고 모두 이 task 가 고친다. 시점 박제 문서(`docs/research/legal/kr-and-global.md`, 두 epic 문서의 `input-docs`)가 가리키는 옛 경로는 박제라 고치지 않는다.
  - (d) 현재 표 전체 모양은 `docs/architecture.md` 4.3 에 열 목록으로 남는다. 이 task 가 0002 를 반영해 갱신한다.
- A6: 새 열 세 개는 모두 null 을 허용한다. 무료 기간에 남은 `settled = 0` 행은 새 열이 비어 있어도 읽혀야 한다(task 2번 회귀 항목). 열 이름은 snake_case(DB)이고 타입 필드는 camelCase(`amount`, `paymentId`, `refundedAt`)다. `docs/conventions.md` 네이밍을 따른다.
- A7: 파일 저장소 `store.json` 에 새 값이 없는 옛 기록은 읽을 때 `null` 로 채워 인터페이스가 `number | null` 을 약속하게 한다. D1 쪽은 `select *` 라 새 열이 자동으로 따라오고 옛 행은 null 이다.
- A8: 새 화면이나 뷰를 띄우는 task 가 아니고 결함 수정 task 도 아니다. 컨테이너 대안과 근본 원인 표는 해당 없다.
- A9: `cf:preview` 는 `pnpm d1:local && opennextjs-cloudflare build && ... preview` 이고 이 체인은 그대로 둔다. `d1:local` 이 이관 적용으로 바뀐다. `migrations apply --local` 은 기존 `execute --local` 과 같은 기본 로컬 상태(`apps/web/.wrangler/state`)에 쓴다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `d1/schema.sql` | 삭제(`git mv` 로 아래 0001 이 됨) | A5. 정의 출처를 이관 파일 하나로 | read |
| `apps/web/migrations/0001_init.sql` | 신규 | `schema.sql` 내용 그대로(주석 포함). 이미 표가 있는 DB 에서 무해해야 하므로 `if not exists` 유지 | read |
| `apps/web/migrations/0002_purchase_payment.sql` | 신규 | `alter table purchases add column` 세 개(`amount integer`, `payment_id text`, `refunded_at text`) | read |
| `apps/web/wrangler.jsonc` | 수정 | `d1_databases[0]` 에 `"migrations_dir": "migrations"` | qmd, read |
| `apps/web/package.json` | 수정 | `d1:local` 은 `wrangler d1 migrations apply crossfate-db --local` 로 `d1:remote` 는 `... --remote` 로 | qmd, read |
| `apps/web/lib/db/types.ts` | 수정 | `Purchase` 에 `amount: number \| null`, `paymentId: string \| null`, `refundedAt: string \| null`. `Store.recordPurchase` 에 선택 인자 | qmd, read |
| `apps/web/lib/db/file.ts` | 수정 | 새 값 저장 그리고 옛 모양 기록을 읽을 때 `null` 로 채움 | qmd, read |
| `apps/web/lib/db/d1.ts` | 수정 | `PurchaseRow`·`toPurchase`·insert/upsert 에 새 열 | qmd, read |
| `apps/web/lib/purchase.ts` | 수정 | `recordPurchase` 래퍼가 선택 인자를 넘김 | qmd, read |
| `apps/web/lib/__tests__/db.test.ts` | 수정 | V2 테스트 추가 | qmd, read |
| `AGENTS.md` | 수정 | 「배포」 절 TBD 문장을 이관 절차로 | read |
| `docs/architecture.md` | 수정 | 4.3 표 목록과 경로(`d1/schema.sql` 에서 `apps/web/migrations/` 로), 4.5 `d1:remote` 설명, 디렉터리 트리 줄(78행) | read |

실재 확인: 수정 대상은 모두 Read 또는 cat 으로 내용을 확인했다. 신규 파일 위치 `apps/web/migrations/` 가 아직 없음도 확인했다. wrangler 동작은 scratchpad 복제본에서 실제로 돌려 봤다.

**손대지 말 것**: 운영에 이미 있는 `readings`·`matches`·`purchases` 행. `purchases` 의 `unique (product_id, target_id)` 와 `deleteReading` 의 궁합 동반 삭제(두 구현 모두). 무료 기간 `settled = 0` 기록. `app/actions.ts` 의 `unlockReport`(TASK-3 몫). 환불 스크립트(TASK-4). `docs/research/legal/` 와 두 epic 문서의 옛 경로 언급(시점 박제). 다른 표의 구조.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | D1 이관 체계 도입과 `purchases` 열 추가 | `d1/schema.sql`(삭제), `apps/web/migrations/0001_init.sql`, `apps/web/migrations/0002_purchase_payment.sql`, `apps/web/wrangler.jsonc`, `apps/web/package.json` | 빈 로컬 D1 과 옛 schema 로 만든 로컬 D1 에서 `migrations apply` 가 둘 다 성공. 두 번째 실행은 "No migrations to apply!". `pragma table_info(purchases)` 에 새 열 세 개(V1) |
| 2 | 저장소 두 구현이 새 구매 값을 싣는다 | `apps/web/lib/db/types.ts`, `apps/web/lib/db/file.ts`, `apps/web/lib/db/d1.ts`, `apps/web/lib/purchase.ts`, `apps/web/lib/__tests__/db.test.ts` | `corepack pnpm test`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`(V2). 이어서 `cf:preview` 로 workerd 프리뷰를 띄워 연기 테스트(V3) |
| 3 | 이관 절차를 문서에 적는다 | `AGENTS.md`, `docs/architecture.md` | grep 으로 TBD 문장 부재와 새 절차 문구 존재 확인(V4) |

batch 2 는 결함 종류 다섯 중 "null 빈값"(옛 모양 기록의 새 필드)을 새로 쓴다. 그래서 `db.test.ts` 를 같은 batch 포함 파일에 넣었다. 파일 5개로 상한이다.

batch 1 의 상세 단계(워커가 따른다)는 다음과 같다.
1. `git mv d1/schema.sql apps/web/migrations/0001_init.sql` 로 옮긴다. 내용은 바꾸지 않는다. 이동 뒤 `git diff -M --stat` 으로 유사도 100% 를 확인한다. 바이트 동일이 목적이라 주석도 손대지 않는다.
2. 0002 를 쓴다. 문장 세 줄이고 열마다 한 줄 주석을 단다(`-- 결제 금액(원). 무료 기간 기록은 비어 있다.` 식).
3. `wrangler.jsonc` 의 `d1_databases[0]` 에 `"migrations_dir": "migrations"` 를 더하고 한 줄 주석으로 이관 파일 위치를 밝힌다.
4. `package.json` 스크립트 둘을 바꾼다. `cf:preview` 는 그대로 둔다.
5. V1 확인은 `--persist-to` 로 임시 경로를 주어 기본 로컬 상태(`.wrangler/state`)를 건드리지 않고 한다. 빈 DB 경우는 새 임시 경로에서 `npx wrangler d1 migrations apply crossfate-db --local --persist-to <경로>` 를 두 번 돌린다. 옛 DB 경우는 다른 임시 경로에 `git show HEAD:d1/schema.sql` 을 저장한 파일을 `d1 execute --local --persist-to <경로> --file=<파일>` 로 먼저 적용한 뒤 같은 `apply` 를 두 번 돌린다. 각각 `pragma table_info(purchases)` 에서 새 열 세 개를 확인한다. 이어서 package.json 의 `d1:local` 스크립트 자체도 한 번 실행해 설정 파일이 `migrations_dir` 를 읽는지 본다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 빈 로컬 D1 과 옛 `schema.sql` 로 만든 로컬 D1 각각에서 `wrangler d1 migrations apply crossfate-db --local` 이 성공한다. 같은 명령 재실행에서 적용할 이관이 없다고 나온다. `wrangler d1 execute crossfate-db --local --command "pragma table_info(purchases)"` 에 `amount`·`payment_id`·`refunded_at` 가 있다 | 빈 로컬 D1 과 옛 `schema.sql` 로 만든 로컬 D1 두 경우 모두 `wrangler d1 migrations apply crossfate-db --local` 이 성공한다. 두 번째 실행은 적용할 이관이 없다고 나온다. 이어서 `wrangler d1 execute crossfate-db --local --command "pragma table_info(purchases)"` 출력에 새 열이 있다. |
| V2 | 2 | unit | `apps/web/lib/__tests__/db.test.ts` 두 케이스. (1) `recordPurchase` 에 금액 1000 과 결제 아이디와 `settled` 참을 넣고 `findPurchase` 로 읽어 세 값이 같다. 환불 시각은 `store.json` 에 직접 넣은 값이 읽히는지로 확인한다. (2) 새 필드가 없는 옛 모양 기록을 `store.json` 에 써 두고 읽으면 새 세 필드가 `null` 이고 기존 값은 그대로다. 기존 구매 케이스는 새 인자 없이 호출해 통과를 유지한다 | `db.test.ts` 에서 금액·결제 아이디·환불 시각을 넣은 구매 기록을 파일 저장소로 저장하고 다시 읽으면 같은 값이 나온다. 새 열 없이 저장한 옛 모양 기록도 그대로 읽힌다. |
| V3 | 2 | integration | `cd apps/web && corepack pnpm cf:preview` 로 workerd 프리뷰를 띄운 뒤 `node scripts/smoke.mjs <프리뷰 주소>` 를 돌린다. 프리뷰 주소는 AGENTS.md 에 TBD 라 띄운 터미널 출력에서 읽는다. 유료 리포트 열기가 D1 `recordPurchase` 를 새 열이 있는 표에 쓰는 경로를 지나간다 | `cd apps/web && corepack pnpm cf:preview` 로 띄운 workerd 프리뷰에서 연기 테스트가 전부 통과한다(유료 리포트 열기 포함). |
| V4 | 3 | static | `grep -n "TBD — 열 변경 이관 방식" AGENTS.md` 가 0건이다. `grep -nE "migrations apply\|migrations/" AGENTS.md` 에서 이관 파일을 더하는 법과 운영 적용 명령(`d1:remote`) 문구가 나온다. 전용 검사 스크립트는 없어 명령 출력을 자가검증 기록에 옮긴다 | AGENTS.md 에 이관 파일을 더하는 법과 운영 적용 명령이 적혀 있고 "TBD — 열 변경 이관 방식" 문장이 사라졌다. |

## 5. 리스크·트레이드오프

- 리스크: 운영 D1 의 첫 `migrations apply` 가 로컬과 다르게 동작할 수 있다. 원격은 이 task 에서 실행하지 않아 직접 확인하지 못했다.
  대응: 승인 뒤 먼저 읽기 전용 `npx wrangler d1 migrations list crossfate-db --remote` 로 대기 중인 이관이 0001·0002 둘인지 본다. 롤백 지점으로 `npx wrangler d1 time-travel info crossfate-db` 의 현재 북마크를 적어 둔다. 그다음에 `corepack pnpm d1:remote` 를 돌린다. 적용 뒤 `--remote` 로 `pragma table_info(purchases)` 와 기존 행 수를 확인한다. 이 순서는 AGENTS.md 「배포」에 적는다(batch 3).
- 리스크: 0001 이 `schema.sql` 과 한 글자라도 다르면 운영 표와 어긋난 채 적용 완료로 기록된다.
  대응: `git mv` 후 유사도 100% 를 확인한다. 이후 0001·0002 는 적용되면 고치지 않는다. 표를 더 바꾸면 0003 을 더한다.
- 리스크: `alter table add column` 재실행 오류(A4). 이관 추적 표가 없는 DB 에 0002 를 `d1 execute` 로 직접 돌리면 한 번은 되지만 이후 `apply` 가 같은 열을 또 더하려다 실패한다.
  대응: 운영·로컬 모두 `migrations apply` 한 길만 쓴다고 AGENTS.md 에 적는다. 실패하면 파일 단위로 되돌려지므로 `pragma table_info` 로 상태를 본 뒤 원인을 고친다.
- 리스크: 승인 게이트가 wrangler 쪽에서는 비대화형 자동 yes 때문에 작동하지 않는다(A2).
  대응: 에이전트 규칙(사용자 승인 뒤 실행)이 유일한 게이트다. 이 계획은 `d1:remote` 실행을 task 단계에 넣지 않았다.
- 리스크: 공용 타입 `Purchase` 와 `Store.recordPurchase` 시그니처 변경의 호출 범위(fan-in).
  대응: 저장소 인터페이스는 두 구현이 함께 바뀐다(AGENTS.md 「개인정보 · 저장소」). 필드는 더하기뿐이고 인자는 선택이라 기존 호출부는 호환된다. caller 는 Grep 으로 셌다. `recordPurchase` 는 `app/actions.ts:137` 한 곳과 `lib/purchase.ts:38` 래퍼와 `db.test.ts` 세 곳이 전부다(5 이하). graphify skip 사유: 이 세션에서 `.planning/graphify-out/graph.json` 존재를 확인하지 않았고 변경이 필드와 선택 인자 추가에 한정돼 Grep 호출 목록으로 갈음했다. 대조군으로 호출된다고 아는 `findPurchase` 도 같은 Grep 에서 `purchase.ts` 래퍼가 잡혀 질의가 작동함을 확인했다.
- 리스크: `on conflict ... do update` 의 새 열 처리. 같은 상품·대상을 다시 기록할 때 `amount`·`payment_id` 는 새 값으로 덮고 `refunded_at` 은 건드리지 않는다.
  대응: upsert 갱신 목록에 `amount`, `payment_id` 만 더한다. 환불 뒤 재구매의 의미(brief Q4)는 미결이라 TASK-4 가 환불 메서드를 만들 때 두 구현을 함께 맞춘다. 파일 저장소는 지금도 구매를 통째로 덮어쓰므로 `refundedAt` 은 `null` 로 둔다.
- 트레이드오프: 위치 인자를 더하면 호출부 읽기가 불편하다. 선택 객체로 가고 `transactionId`·`settled` 의 기존 위치 인자는 건드리지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration(wrangler 4.139.0 `d1 migrations apply --local --persist-to` 저장소 밖 임시 경로). 빈 DB 와 옛 schema DB 모두 첫 apply 에서 0001·0002 성공, 두 번째 apply 는 "No migrations to apply!", `pragma table_info(purchases)` 에 amount·payment_id·refunded_at 확인. `corepack pnpm d1:local` 도 migrations_dir 를 읽어 0001·0002 적용. `git diff -M --stat --cached` 가 `d1/schema.sql => apps/web/migrations/0001_init.sql \| 0` 으로 내용 변경 없음 | skip: 이 batch 는 SQL·설정 파일만 바꾸고 export 심볼 변경이 없음 | 해당 없음: 코드 판정 변경이 없어 테스트 대상 아님 | 테스트: 미작성. 사유: 이 batch 는 이관 SQL·설정 변경뿐이고 판정 로직이 없어 결함 종류 다섯에 해당하지 않음. V1 은 wrangler 실행으로 갈음<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit apps/web/lib/__tests__/db.test.ts (금액 1000·결제 아이디 왕복, 저장 파일의 환불 시각 읽기, 옛 모양 기록의 새 세 값 null). V3 충족 · integration `cf:preview`(http://localhost:8787) 에서 `node scripts/smoke.mjs http://localhost:8787` 81/81 통과, 콘솔 오류 없음. 프리뷰 D1 purchases 에 amount 열이 있고 smoke 가 쓴 33행이 모두 amount null 로 읽힘. `corepack pnpm test` 280 통과, `typecheck` 통과, web lint 오류 0(기존 경고 2건: layout.tsx 폰트, TypeArt.tsx img) | caller 수: Grep 으로 갈음. recordPurchase 호출은 app/actions.ts 한 곳, lib/purchase.ts 래퍼, db.test.ts 뿐(5 이하), 인자는 선택이라 호환. graphify skip: graph.json 존재를 확인하지 않았고 변경이 필드와 선택 인자 추가에 한정됨 | 판별자 1: file.ts 에서 옛 기록 null 채움(`amount: p.amount ?? null` 의 `?? null`) 제거 시 옛 모양 케이스 빨강(13개 중 1 실패). 판별자 2: 같은 파일에서 `amount: payment?.amount ?? null` 을 `null` 로 고정하면 금액 왕복 케이스 빨강(1 실패). 둘 다 복원 후 13개 통과. D1 쪽 값 왕복은 호출부가 값을 안 넘겨 닿지 못함(5절 기재대로 TASK-3 몫) | 테스트: apps/web/lib/__tests__/db.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 단 환불 시각 읽기 케이스는 값이 그대로 옮겨지는지만 봐 역변이 판정이 약함. 계획 V2 (1) 문구가 요구해 남김<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | 해당 V 없음(문서 batch). 검증 명령 4개 통과: "TBD — 열 변경 이관 방식" 0건, migrations/d1:remote 언급 확인(AGENTS.md 113·114·117행), 세 문서에서 `d1/schema.sql` 0건, `8787` 1건(AGENTS.md 105행). 추가로 사용자 결정에 따라 프리뷰 주소 TBD 를 확인값으로 교체 | skip: 문서만 바꾸고 코드 심볼 변경이 없음 | 해당 없음: 코드 판정 변경이 없음 | 테스트: 미작성. 사유: 문서 변경뿐이고 판정 로직이 없어 결함 종류 다섯에 해당하지 않음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이관 파일을 더하는 법(batch 3 에서 AGENTS.md 에 옮길 요지): `apps/web/migrations/` 에 다음 번호의 `NNNN_이름.sql` 을 더한다. `alter table` 처럼 재실행에 안전하지 않은 문장도 괜찮다(적용 기록으로 한 번만 돈다). 적용된 파일은 고치지 않는다. 로컬은 `corepack pnpm d1:local` 로 적용한다. 운영은 사용자 승인 뒤 `migrations list --remote` 로 대기 목록을 보고 `corepack pnpm d1:remote` 를 돌린다.
- 이 계획은 코드를 고치지 않았다. 문서만 썼다. wrangler 확인용 복제본은 scratchpad 에 만들었고 저장소 밖이다.
- 착수 지점: 0a646b5
