<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-11
last-reviewed: 2026-10-11
status: active
epic-key: open-to-unlock
task-id: TASK-0a
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR 6절 공개 API 를 실제 배치에 스텁으로 두고 타입 기본값을 돌려준다

## 판정 요약

승인자가 표 네 개를 끝까지 읽지 않고도 "지금 내가 정할 것"을 알 수 있게 맨 앞에 둔다.

- 만드는 것:
  - ADR-0001·0002·0003 6절의 공개 API 를 실제 배치(`apps/web/server/`·`apps/web/components/open-step/`·`apps/web/app/api/open-step/open/`·`apps/web/scripts/ops/`)에 새 파일 28개로 둔다. 스텁 몸체는 throw 없이 안전한 기본값만 돌려준다.
  - 스텁이 아닌 것은 셋이다. `OPEN_STEP_GUARDED_ROUTES` 실제 목록 8항목과 그 목록을 검사하는 단위 테스트 1개. 값까지 정해진 상수. 개발 의존성 5개와 `pnpm-lock.yaml`.
  - ADR 가정과 실제 배치의 대응(`PurchaseRecord` 칸, 환불 스크립트 인자·종료 코드, 메시지 사전 위치, 약관 slug `refund`, 지금 접근 규칙)을 `purchase-store.ts` 머리 주석과 이 문서 1.1절 표에 남긴다. PR 본문에도 같은 표를 옮긴다.
  - 화면은 바뀌지 않는다. brief 5절 UX 요지의 세 화면(01 결과 페이지, 02 궁합 페이지, 03 약관 페이지)은 그대로다. 이 task 는 어느 페이지에도 새 컴포넌트를 쓰지 않는다. 스텁 컴포넌트는 아무 데서도 import 되지 않는다.
- 지금 판정할 것:
  - 의존성 5개 추가의 사람 승인 근거를 INDEX 승인 커밋 `1b2155f`(`sdlc approve: INDEX-open-to-unlock@9e0cc83`)로 본다는 가정이다. task 3절은 "사람 승인 뒤 진행"을 요구하고 V5 는 승인 위치를 PR 본문에 적으라고 한다.
  - 환불 스크립트 대응을 ADR-0002 와 다르게 정했다(원문: `context/TASK-0a.md` 2.2 "종료 코드"와 3.2 마지막 블록). 식별자는 `--purchase <id>` 를 새로 만들지 않고 기존 위치 인자 `<결제 아이디>` 를 유지한다. 종료 코드도 기존 0~4 를 유지한다. 위임한 쪽은 `context/TASK-0a.md` 4절 여섯째 행이다. 표는 1.1절 (3).
  - 메시지 사전 자리를 ADR-0001 6절 마지막 줄(`apps/web/messages/<locale>.json`)과 다르게 정했다. `openStep.*` 는 `apps/web/i18n/ko/ui.json` 이고 `openStepTerms.*` 는 `apps/web/i18n/legal/KR.ko.json` 의 `refund` 문서다. `Messages` 타입이 한국어 기준본이라 문구를 넣는 후속 task 가 `ui.json` 아홉 파일을 함께 고쳐야 한다. 1.1절 (4).
  - task V2 의 "머지 전후 vitest 요약 줄의 통과 수를 PR 본문에 적는다" 를 지킬 수 없다. 검증 명령이 래퍼 한 줄뿐인데 래퍼는 성공한 단계의 출력을 버린다(`gate_verify.sh` 의 `run_step`). 대신 기존 테스트 파일의 삭제·수정이 0건임을 `git diff --name-status` 로 보이고 통과 수는 "미확인"으로 적는다. 숫자가 꼭 필요하면 사람이 `corepack pnpm test` 를 한 번 돌려 기록한다.
  - 스텁 몸체를 task 2절 문구("반환 타입의 기본값")보다 구체적으로 정한 곳이 있다. `systemClock` 은 한 줄짜리 실구현(`new Date()`)이다. 환불 판정·열기·접근 스텁은 돈이 나가거나 본문이 열리는 쪽 값을 고르지 않는다. `decideRefund` 는 `reject` 를 `markOpened` 는 `not_openable` 을 `canView` 는 `false` 를 `claimRefund` 는 `claim_in_progress` 를 돌려준다. 3.1절.
  - `OPEN_STEP_GUARDED_ROUTES` 의 범위 판단이다. 결과 페이지 opengraph 는 지금 잠금 판정도 본문도 다루지 않지만 task V4(`opengraph` 2)와 ADR 에 따라 넣는다. 결제 웹훅(`apps/web/app/api/payment/webhook/route.ts`)은 상태 코드만 돌려주고 `findPurchase` 계열을 직접 부르지 않아 뺀다. 웹훅도 넣기로 하면 항목 한 줄과 테스트 기대 개수만 바뀐다. 1.2절.
- 남은 위험:
  - 의존성 5개가 로컬 pnpm 저장소에 없다(`node_modules/.pnpm` 확인). 설치에는 레지스트리 접근이 필요하다. 막히면 batch 1 에서 `blocked` 다. `@testing-library/react` 의 `react`·`react-dom` peer 가 앱의 `19.2.8` 과 다른 사본으로 풀리면 이후 컴포넌트 시험이 훅 오류로 깨진다. batch 1 에서 lockfile 로 확인한다.
  - 운영 DB 는 SQLite(D1)인데 ADR-0001 은 PostgreSQL 이라 보고 시험을 pg-mem 으로 정했다(3절 리스크 4행의 전제가 사실과 다르다). 시그니처는 그대로 둘 수 있어 막지 않는다. 다만 SQL 조건 시험이 운영 방언을 증명하지 못한다. 저장소에 이미 실제 SQLite 로 이관 파일을 적용하는 테스트 대역(`apps/web/lib/__tests__/sqliteD1.ts`)이 있다. 후속 저장소 task 가 같은 SQL 을 거기서 한 번 더 돌리면 방언 차이를 잡는다.
  - D1 에서 `UPDATE … RETURNING` 의 반환 행과 변경 행 수를 얻는 것은 확인했다(1.1절 (2)). 다만 여러 행 SELECT 를 받을 `all()` 이 로컬 `D1PreparedStatement` 인터페이스에 없다. `run().results` 가 실물 D1 에서 행을 주는지도 확인하지 못했다(테스트 대역은 항상 빈 배열을 준다). 후속 task 가 실물로 확인한다.
  - 로컬 `next dev`(파일 저장소)에는 `getPurchaseStore()` 가 붙을 곳이 없다. ADR 은 SQL 구현 하나뿐인데 AGENTS.md 는 저장소를 파일·D1 두 구현이 함께 지키라고 한다. 미결 사안 5.
  - 환불 스크립트는 `.mjs` 라 TS 모듈(`runRefund`)을 import 할 수 없다(`scripts/ops/refund-adapters.mjs` 머리 주석). ADR-0002 의 진입점 본문을 그대로 쓸 수 없다. 미결 사안 6.
  - lint 경고 수(기준 2)는 래퍼가 성공 출력을 버려서 확인할 수 없다. 스텁 인자 미사용 경고를 막는 조치는 A11 에 있고 결과는 PR 본문에 "미확인"으로 적는다.
  - `verify_gate_mapping.py` 가 task V 줄의 `V1 [static]:` 꼴(번호 뒤 대괄호 표기)을 읽지 못해 `GATE_MAPPING=skipped` 로 끝났다. 판정하지 않은 결과이며 통과로 세지 않는다. 배정은 손으로 확인했다. V1~V6 여섯 개가 모두 `static` 행을 갖고 게이트 값은 `static` 뿐이다.
  - 스텁은 연결되기 전에 호출되면 안 된다. `getReportAccess().canView` 가 `false` 를 주므로 구현을 채우기 전에 페이지에 걸면 본문이 영영 열리지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 1. 의존성 5개 추가 승인 위치 | 사람(PR 리뷰어) | PR 본문 V5 칸의 승인 위치를 INDEX 승인 커밋 `1b2155f` 로 적은 것에 동의하거나 PR 댓글로 따로 승인한다 |
| 2. `PurchaseRecord.paymentConfirmedAt` 을 `settled = 1` 이고 `payment_id` 가 있는 행의 `paid_at` 으로 읽는 대응(`payment_confirmed_at` 칸은 없다) | 상류(INDEX N절 상류 확인 요청). 다른 에픽의 결제 확인 시각 task 는 이 세션이 읽을 수 없어 확인하지 못했다 | `paid_at`(서버가 결제를 구매로 기록한 시각)을 168시간 기산점으로 인정하거나 별도 칸 추가를 결정한다 |
| 3. 링크를 가진 누구나 본문을 보는 지금 접근 규칙(`ReportAccess.canView` 가 따를 규칙) | 상류(PRD N절, ADR-0001 3절 리스크 2행, INDEX N절) | 구매자만 열 수 있게 소유 확인을 더할지 지금 규칙을 유지할지 결정한다. 이 task 는 규칙을 바꾸지 않는다 |
| 4. 환불 판정 거절의 종료 코드: ADR 은 결제 확인 전·이미 환불됨을 입력 오류 1 로 보지만 기존 스크립트는 2 로 낸다 | 사람 | 1.1절 (3) 종료 코드 표의 별표 두 줄을 확인한다(기존 2 유지가 기본안) |
| 5. 로컬 파일 저장소에서 `getPurchaseStore()` 가 붙을 곳 | 상류(ADR-0001) 또는 저장소 task 계획 | `PurchaseStore` 의 파일 저장소 구현을 둘지 로컬에서는 열어보기 단계를 끌지 결정한다 |
| 6. `.mjs` 환불 진입점이 TS `runRefund` 를 부르는 방법과 `apps/web/scripts/ops/*.ts` 를 운영자 터미널에서 돌리는 방법 | 환불 진입점 task 계획 그리고 운영 스크립트 task 계획 | Node 는 `@/` 별칭과 확장자 없는 import 를 읽지 못한다. 번들 산출, 별도 실행 도구, 진입점을 TS 로 옮기는 안 중 하나를 정한다(새 실행 도구는 사람 승인) |

## 1. 가정·전제

- A1. 의존성 승인: 사람이 INDEX 승인 커밋 `1b2155f` 에서 이 task 범위의 의존성 다섯(`jsdom`·`@testing-library/react`·`@testing-library/dom`·`pg-mem`·`server-only`)을 승인했다고 본다(미결 사안 1).
- A2. 의존성 판: 이 세션은 레지스트리를 조회하지 못했다(`npm view` 거부). 그래서 문서에 판 숫자를 박지 않는다. batch 1 이 임시로 `latest` 를 적어 설치한 뒤 lockfile 에 풀린 정확한 판을 읽어 `^<판>` 으로 고치고 다시 설치한다. 저장소 관례는 `vitest ^3.2.4` 처럼 캐럿 + 전체 판이다. `latest` 가 안정판이 아니거나 설치가 막히면 `blocked`.
- A3. `server-only` 는 `devDependencies` 다. Next 는 번들러 별칭으로 `server-only` 를 자기 내장본(`next/dist/compiled/server-only`)에 연결한다. 운영 번들에는 npm 패키지가 필요 없고 tsc 와 vitest 만 쓴다(`next/dist/build/create-compiler-aliases.js` 확인). vitest 는 기본 조건에서 이 패키지 `index.js` 를 import 하는 순간 throw 한다. 그래서 `server-only` 를 끌어오는 모듈(`report-content-source.ts`·`report-content.ts`)을 import 하는 시험은 환경 설정이 먼저 필요하다. 그 설정은 인수 테스트 환경 task(TASK-0d) 몫이라 이 task 는 건드리지 않는다. V4 테스트는 `guarded-routes.ts` 만 import 하고 그 모듈은 아무것도 import 하지 않는다.
- A4. 클라이언트 번들 경계: `'use client'` 인 `OpenStepReport.tsx` 와 클라이언트가 끌어가는 `OpenedReport.tsx`·`open-step-state.ts`·`messages.ts`·`ux-key.ts` 는 `server/` 모듈에서 `import type` 만 한다. 값 import 가 한 줄이라도 있으면 `server-only` 모듈이 클라이언트 번들에 들어가 `next build` 가 깨진다.
- A5. 타입 `JSX`: `@types/react` 는 19.2.18 이고 `JSX` 이름공간이 `React` 안에 들어 있다. 전역 `JSX.Element` 는 없다. 시그니처 글자(`JSX.Element`)는 그대로 두고 각 `.tsx` 머리에 `import type { JSX } from "react";` 를 둔다. 확인: `apps/web/node_modules/@types/react/index.d.ts` 4141줄의 `namespace JSX` 는 `declare namespace React` 안에 있다.
- A6. `PremiumProduct` 는 `'luck-deep' | 'match-deep'` 글자 그대로 선언한다. `@crossfate/narrate` 의 `ProductId`(`packages/narrate/src/products.ts` 28줄)와 같은 합집합이다. 이 모듈이 상품 패키지에 기대지 않게 한다. 상품 id 는 구매 기록 키라 바꾸지 않는다(AGENTS.md).
- A7. import 경로: 같은 디렉터리는 `./` 를 쓰고 디렉터리를 넘으면 `@/` 별칭을 쓴다(docs/conventions.md 4절). `.js` 확장자를 붙이지 않는다. ADR 6절이 적은 `'../time'`·`'./report-content-source'` 재내보내기는 원문 글자를 지킨다.
- A8. 시험 파일 위치: task V4 가 `apps/web/server/open-step/guarded-routes.test.ts` 로 정했다. docs/conventions.md 5절은 `__tests__/<대상>.test.ts` 를 말한다. `server/` 가 새 디렉터리이고 V4 가 경로를 박았으므로 V4 를 따른다. 뿌리 `vitest.config.ts` 는 별칭 `@` 하나만 두므로 기본 포함 패턴(`**/*.test.ts`)이 이 파일을 모은다. AGENTS.md 의 "설정 파일 없이" 라는 표현은 `vitest.config.ts` 가 있어 어긋나지만 동작에는 영향이 없다.
- A9. 컨테이너 대안: 이 task 는 새 화면을 띄우지 않는다. 그래도 근거를 확인했다. UXDR-0001 결정(brief 5.4절)이 "새 페이지나 대화 상자 없이 기존 결과·궁합 페이지의 리포트 자리 안에서 열기 전 → 여는 중 → 연 뒤로 바뀌는 상태 전환" 을 정했다. 컨테이너는 화면 안 요소(`report_area`)이고 라우트·모달·바텀시트는 배제됐다. 스텁 컴포넌트는 이 `report_area` 빈 컨테이너만 낸다.
- A10. 스텁 기본값 규칙: 반환 타입의 기본값(빈 배열·빈 문자열·0·null·`new Date(0)`)을 돌려주고 throw 하지 않는다. 인수 테스트가 오류가 아니라 assertion 으로 실패해야 한다(task N절). 유니온은 위험하지 않은 갈래를 고른다. 예외는 `systemClock` 과 값까지 정한 상수 넷(`UX_KEY_ATTR = 'data-ux-key'`, `MIN_DENOMINATOR = 20`, `REFUND_WINDOW_MS`·`UNOPENED_WINDOW_MS = 168 * 60 * 60 * 1000`) 그리고 `OPEN_STEP_GUARDED_ROUTES` 뿐이다.
- A11. lint: `eslint-config-next/typescript` 는 `@typescript-eslint/no-unused-vars` 를 `warn` 으로 둔다. 스텁은 인자를 안 쓰므로 경고가 쏟아진다. AGENTS.md 가 기준을 "오류 0 경고 2" 로 적었으니 늘리지 않는다. 인자를 안 쓰는 파일 머리에만 `/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */` 를 둔다. 인자를 다 쓰는 파일에 두면 ESLint 9 기본값(`reportUnusedDisableDirectives: warn`)이 "안 쓴 지시자" 경고를 낸다.
- A12. 문체 게이트: 스텁 머리 주석과 테스트 이름은 한국어 산문으로 쓴다. 편집 훅(`pre-banned-writing-terms-gate`)이 `.ts`·`.tsx` 의 주석과 테스트 이름도 본다. "~지만," "~이고," "~해서," 처럼 연결어미 뒤에 쉼표를 찍으면 새 쉼표로 막힌다. 쉼표를 빼거나 문장을 둘로 끊는다.
- A13. 문서 갱신 안 함: `docs/architecture.md` 3절 폴더 구조에 `server/`·`components/open-step/` 를 더하는 일은 이 task 범위 밖이다(`/document-release` 몫).

### 1.1 실제 배치 대응표 (PR 본문에 옮긴다)

`context/TASK-0a.md` 4절 표의 행마다 Source 를 다시 읽어 정한 값이다. 4절 권고와 다르게 정한 행은 없다. (3)과 (4)는 권고가 이 task 에 맡긴 값을 정한 것이다.

#### (1) `PurchaseRecord` 칸 ↔ 실제 `purchases` 칸 (V6)

근거: `apps/web/lib/db/types.ts`(`Purchase`), `apps/web/lib/db/d1.ts`(`PurchaseRow`·`toPurchase`), `apps/web/migrations/0001`~`0004`, `apps/web/lib/payment/settle.ts`(`settlePayment` 은 결제 확인 행을 `settled = true` 와 `paymentId`·`amount` 로 기록한다).

| `PurchaseRecord` 칸 | `purchases` 칸 또는 계산식 | 비고 |
|---|---|---|
| `id` | `id` | 무작위 짧은 아이디(`freshId`, 6바이트 base64url). `markOpened`·`claimRefund` 의 `purchaseId` |
| `product` | `product_id` | `luck-deep` 또는 `match-deep` 뿐이다(`ProductId` 와 같은 합집합) |
| `subjectId` | `target_id` | `luck-deep` 은 결과 아이디 `match-deep` 은 궁합 아이디. `unique(product_id, target_id)` 라 한 조합에 행이 하나다 |
| `amount` | `amount` | 무료 기간·개발용 기록은 null 이라 0 으로 읽는다. 환불 판정은 결제 확인 행에서만 이 값에 닿는다 |
| `paymentKey` | `payment_id` | 포트원 결제 아이디. null 이면 빈 문자열 |
| `paymentConfirmedAt` | `settled = 1` 이고 `payment_id` 가 있는 행의 `paid_at`. 그 밖은 null | `payment_confirmed_at` 칸은 없다. `paid_at` 은 서버가 결제를 구매로 기록한 시각이다. 무료 기간 기록(`settled = 0`)은 결제 확인 전으로 보아 `getReportView` 가 `unchanged` 로 낸다. 미결 사안 2 |
| `openedAt` | `opened_at` (신규, 마이그레이션 0005, text null 허용) | 이 task 는 칸을 만들지 않는다 |
| `refundedAt` | `refunded_at` (0002) | UTC ISO 문자열 |
| `refundInquiryAt` | `refund_inquiry_at` (신규, 0005) | |
| `refundClaimedAt` | `refund_claimed_at` (신규, 0005) | |

SQL 의 `payment_confirmed_at IS NOT NULL` 은 `settled = 1 AND payment_id IS NOT NULL` 로 바꿔 쓴다. 채우기의 `payment_confirmed_at < $deployedAt` 은 `paid_at < $1` 로 바꿔 쓴다.

#### (2) `SqlClient` 자리표시·시각 꼴·반환값

| 항목 | ADR 가정 | 실제 | 정한 값 |
|---|---|---|---|
| 운영 DB | PostgreSQL | Cloudflare D1(SQLite) | 시그니처 유지. SQL 은 `UPDATE … WHERE … RETURNING` 과 비교만 쓴다 |
| 자리표시 | `$1` | D1 은 `?`·`?NNN` 만 받는다 | `createSqlPurchaseStore` 의 SQL 은 `$n` 한 꼴이다. D1 `SqlClient` 어댑터가 `$n` 을 `?n` 으로 바꾼다. `?NNN` 은 번호로 값을 찾으므로 같은 번호를 여러 번 써도 된다 |
| 시각 | `timestamptz` | text 칸의 ISO 문자열(`new Date().toISOString()`) | 쓰는 모든 시각을 UTC ISO 문자열(`toISOString()`, 항상 `…Z` 24자) 한 꼴로 둔다. 길이가 같아 문자열 비교가 시각 순서와 같다. `PURCHASES_TABLE_DDL` 도 시각 칸을 `text` 로 둔다 |
| 조건부 갱신 반환 | `RETURNING` 행 | `d1.ts` 의 `markPurchaseRefunded` 가 `update … returning *` 을 이미 쓴다(`first()`). `D1Result.meta.changes` 도 로컬 인터페이스에 있다 | 반환 행과 변경 행 수를 둘 다 얻을 수 있다. 시그니처를 바꿀 필요가 없다 |
| 후속 확인 필요 | | `D1PreparedStatement` 에 `all()` 이 없다. `run().results` 는 시험 대역에서 항상 빈 배열이다 | `listPurchaseTimes`(여러 행)는 후속 저장소 task 가 `all()` 을 인터페이스에 더하거나 `run().results` 를 실물 D1 로 확인한다 |

#### (3) 환불 스크립트 진입점 `scripts/ops/refund.mjs` (판정 요약, 미결 사안 4·6)

인자 대응:

| ADR-0002 | 기존 `refund.mjs` | 정한 값 |
|---|---|---|
| `--purchase <id>`(`purchases.id`) | 위치 인자 `<결제 아이디>`(`payment_id`, 패턴 `^[A-Za-z0-9_-]{1,64}$`) | 위치 인자를 유지한다. `--purchase` 는 만들지 않는다. 진입점이 결제 아이디로 행을 찾아 얻은 `id` 를 `runRefund({ purchaseId })` 에 넘긴다. 이유: 운영자가 문의 메일에서 받는 값이 결제 아이디이다(머리말 운영 절차 1). `refund-rules.test.mjs` 의 `parseRefundArgs` 시험이 모두 위치 인자(`"pay-1"`)로 시작한다 |
| `--inquiry-at <ISO 8601 + 오프셋>` 필수 | 없음 | 새 필수 옵션이다. 빠지거나 오프셋이 없으면 사용법 오류(종료 코드 1)다. 값은 `parseInquiryAt` 으로 읽는다. `--help` 만 예외다 |
| (ADR 에 없음) | `--reason`·`--local` 또는 `--remote`·`--env`·`--execute`·`--orphan` | 그대로 유지한다. `--execute` 가 없으면 dry-run 인 안전장치도 걷지 않는다(dry-run 에서 `decideRefund` 결과까지 보이는 방법은 환불 task 가 정한다). `--orphan`(D1 행이 없는 이중 결제)은 열람·기간 판정 대상이 없다 |

종료 코드 대응. `exitCodeOf` 의 `0 | 1 | 2` 시그니처는 ADR 그대로 둔다. 진입점이 `RefundRunResult.code` 로 아래 값으로 옮긴다.

| 상황 | ADR-0002 | 기존 | 정한 값 |
|---|---|---|---|
| 환불 성공 | 0 | 0 | 0 |
| 거절: 열람함 | 2 | 없음 | 2 |
| 거절: 기간 지남 | 2 | 없음 | 2 |
| 입력 오류: `--inquiry-at` 누락·오프셋 없음·결제 확인보다 앞섬·실행 시각보다 뒤 | 1 | 1(사용법 오류) | 1 |
| 거절: 결제 확인 전·없는 구매·이미 환불됨 (별표) | 1 | 2(판정 거절) | 2 유지. ADR 과 다르다 |
| 다른 처리가 먼저 처리 중 표시를 잡음(`claim_in_progress`) (별표) | 1 | 없음 | 2. 아무것도 안 바뀐 거절에 가깝다 |
| 취소 실패 | 1 | 3(외부 호출 실패) | 3 유지 |
| 취소는 끝났는데 기록 실패(`record_failed`) | 1 | 4(부분 완료) | 4 유지. 출력된 SQL 로 직접 기록하는 기존 절차가 코드 4 에 매여 있다 |

#### (4) 메시지 사전 위치

| ADR 6절 | 실제 자리 | 이유 |
|---|---|---|
| `apps/web/messages/<locale>.json` 의 `openStep.*`(6키) | `apps/web/i18n/ko/ui.json` 최상위 `openStep` 객체 | 화면 문구의 단일 경로가 `getMessages(locale).ui` 이다(`apps/web/i18n/messages.ts`). `Messages` 타입이 한국어 기준본이라 나머지 여덟 언어(`en`·`ja`·`zh-hant`·`zh-hans`·`th`·`vi`·`id`·`ar`)의 `ui.json` 에도 같은 6키가 없으면 typecheck 가 깨진다. 문구를 넣는 후속 task 가 아홉 파일을 함께 고친다. 한국어 밖 값은 UXDR-0002 가 정하지 않았다("한국어만 정한다") |
| `apps/web/messages/<locale>.json` 의 `openStepTerms.*`(4키) | `apps/web/i18n/legal/KR.ko.json` 에서 `"slug": "refund"` 인 문서 객체 안의 새 키 `openStepTerms` | 약관은 나라 × 언어 판(ADR-0004)이고 `ko`·`KR` 판만 live 다(`lib/legal.ts` `EDITIONS`). 한국 법률 문장을 아홉 언어 `ui.json` 에 복사하지 않는다. `lib/legal.ts` 의 `LegalDocument` 에 선택 칸이 필요하다 |

이 task 는 `ui.json`·`KR.ko.json`·`lib/legal.ts` 를 고치지 않는다. `getOpenStepMessages`·`getOpenStepTermsMessages` 스텁은 한국어 상수(빈 문자열)를 돌려준다.

#### (5) 약관 환불 정책 slug

- slug 는 `refund` 다. 제목은 "취소·환불 정책"이다. 위치는 `apps/web/i18n/legal/KR.ko.json` 592줄과 `LEGAL_SLUGS = ["terms", "privacy", "refund", "commerce"]`(`apps/web/lib/legal.ts` 147줄)다.
- 페이지 `apps/web/app/[locale]/legal/[slug]/page.tsx` 는 slug 하나로 `doc.sections` 만 그리는 동적 페이지다. `OpenStepTermsSection` 은 `slug === "refund"` 이면서 `ko`·`KR` 판일 때만 기존 조항 뒤에 둬야 한다.
- 참고: 지금 `refund` 문서 첫 절은 "리포트는 결제가 끝나는 즉시 열립니다" 라고 쓴다(KR.ko.json 599~601줄). 열어보기 단계와 어긋나는 문장이라 약관 task 가 함께 고친다. 이 task 는 약관 본문을 건드리지 않는다.
- 이 slug 값은 `guarded-routes.ts` 주석에도 남긴다.

#### (6) 지금 `ReportAccess` 가 따를 기존 접근 규칙

- 결과 페이지(`result/[id]/page.tsx`)는 `findUnlockedPurchase("luck-deep", id)` 가 null 이 아니면 본문(`LuckReportView`)을 그린다. `isOwner(id)` 는 영수증 줄·지우기 버튼·결제자 이름에만 쓰인다. `genderPickView` 는 리포트가 있으면 소유자와 상관없이 `paywall` 로 간다(`lib/genderPick.ts` 27줄).
- 궁합 페이지(`match/[id]/page.tsx`)는 `findUnlockedPurchase("match-deep", id)` 가 없으면 결제 화면을 보이고 있으면 본문을 보인다. `isOwner(match.a/b)` 는 지우기 버튼과 결제자 이름(`ownId`)에만 쓰인다.
- 궁합 공유 이미지(`match/[id]/opengraph-image.tsx`)는 `isUnlocked("match-deep", id)` 로 점수를 보일지만 가른다.
- 결론: 기존 규칙은 "대상(결과 또는 궁합)이 있고 환불 안 된 구매 행이 있으면 링크를 가진 누구나 본문을 본다" 이다. 소유 쿠키도 로그인도 보지 않는다. `ReportAccess.canView(product, subjectId, request)` 의 `request` 는 지금 판정에 쓰이지 않는다. 이 규칙이면 구매자가 아닌 사람이 열어보기를 눌러 구매자의 환불 기회를 없앨 수 있다(미결 사안 3).

### 1.2 `OPEN_STEP_GUARDED_ROUTES` 를 채운 근거 (PR 본문 V4 칸에 옮긴다)

`apps/web/app` 에서 `findUnlockedPurchase|isUnlocked|findPurchase` 를 찾은 출력(이 세션에서 실행):

```text
apps/web/app/actions.ts:14:import { isUnlocked, paymentAdapter, type PaymentCheckout } from "@/lib/purchase";
apps/web/app/actions.ts:145:      isUnlocked,
apps/web/app/[locale]/match/[id]/page.tsx:37:import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
apps/web/app/[locale]/match/[id]/page.tsx:76:  const purchase = await findUnlockedPurchase("match-deep", id);
apps/web/app/[locale]/match/[id]/opengraph-image.tsx:11:import { isUnlocked } from "@/lib/purchase";
apps/web/app/[locale]/match/[id]/opengraph-image.tsx:87:    isUnlocked("match-deep", id),
apps/web/app/[locale]/result/[id]/page.tsx:41:import { findUnlockedPurchase, paymentAdapter } from "@/lib/purchase";
apps/web/app/[locale]/result/[id]/page.tsx:71:  const purchase = await findUnlockedPurchase("luck-deep", id);
```

- 리포트 본문을 만드는 `buildLuckReport`·`buildMatchReport` 는 `apps/web` 에서 결과·궁합 두 페이지만 부른다. 숨은 본문 경로는 없다.
- 위 출력으로 새로 찾은 서버 액션·route 는 없다. task 가 이미 이름 붙인 `unlockReport`(`actions.ts`)와 두 페이지와 궁합 opengraph 가 전부다. `confirmPayment` 와 결제 복귀 `GET` 은 `paymentAdapter().confirm` 을 거쳐 `lib/purchase.ts`·`lib/payment/confirm.ts` 의 `findPurchase` 에 간접으로 닿는다(출력에는 안 나온다).
- 같은 `actions.ts` 의 `createReading`·`pickGender`·`deleteMyReading`·`createMatch` 는 구매 기록도 본문도 다루지 않는다. 결제 웹훅 `app/api/payment/webhook/route.ts` 는 `store()` 로 구매를 기록하지만 상태 코드만 돌려준다. 위 세 함수도 부르지 않으므로 뺀다.
- 결과 페이지 opengraph(`result/[id]/opengraph-image.tsx`)는 무료 프로필(`buildProfile`·`luckyItems`)만 그리고 잠금 판정을 부르지 않는다. 그래도 ADR-0001 이 "두 opengraph 이미지" 를 목록에 두라고 했고 V4 가 `opengraph` 2 를 요구하므로 넣는다.

목록(8항목). 기본 내보내기는 `exportName` 을 `default` 로 적는다. 페이지 함수의 실제 이름(`ResultPage`·`MatchPage`·`OgImage`·`MatchOgImage`)은 호출에 쓰이지 않는다.

| name | kind | path | module | exportName |
|---|---|---|---|---|
| `result-page` | `page` | `/[locale]/result/[id]` | `apps/web/app/[locale]/result/[id]/page.tsx` | `default` |
| `match-page` | `page` | `/[locale]/match/[id]` | `apps/web/app/[locale]/match/[id]/page.tsx` | `default` |
| `result-opengraph` | `opengraph` | `/[locale]/result/[id]/opengraph-image` | `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` | `default` |
| `match-opengraph` | `opengraph` | `/[locale]/match/[id]/opengraph-image` | `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | `default` |
| `unlock-report` | `server_action` | `apps/web/app/actions.ts` | `apps/web/app/actions.ts` | `unlockReport` |
| `confirm-payment` | `server_action` | `apps/web/app/actions.ts` | `apps/web/app/actions.ts` | `confirmPayment` |
| `payment-return` | `payment_return` | `/api/payment/return/[locale]/[productId]/[targetId]` | `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | `GET` |
| `open-step-open` | `route_handler` | `/api/open-step/open` | `apps/web/app/api/open-step/open/route.ts` | `POST` |

`guarded-routes.ts` 머리 주석에 위 근거 요약과 환불 정책 slug(`refund`)를 남긴다. 이 모듈은 아무것도 import 하지 않는다(`server-only` 를 끌어오면 vitest 가 import 순간 throw 한다).

## 2. 영향 파일

신규 파일의 상위 디렉터리(`apps/web/server/`·`apps/web/components/open-step/`·`apps/web/app/api/open-step/`·`apps/web/scripts/`)는 아직 없고 이 task 가 만든다. 기존 경로 `apps/web/app/api/`·`apps/web/components/`·`apps/web/` 와 수정 파일 셋은 실재를 확인했다(Read·목록). 출처는 task 2절과 `context/TASK-0a.md` 3절을 읽고 Source 파일을 직접 읽어 정했으므로 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `package.json` | 수정 | devDependencies 에 `@testing-library/dom`·`@testing-library/react`·`jsdom`·`pg-mem` | read |
| `apps/web/package.json` | 수정 | devDependencies 에 `server-only` | read |
| `pnpm-lock.yaml` | 수정 | 위 다섯의 고정 판. 생성 파일이라 batch 줄 수 상한에서 뺀다 | read |
| `apps/web/server/time.ts` | 신규 | `Clock`·`systemClock`·`IsoOffsetError`·`parseIsoWithOffset`·`formatKst` | read |
| `apps/web/server/purchases/purchase-store.ts` | 신규 | 타입·`PurchaseStore` 8 메서드·`getPurchaseStore`. 머리 주석에 대응 | read |
| `apps/web/server/purchases/sql-purchase-store.ts` | 신규 | `SqlClient`·`createSqlPurchaseStore`·`PURCHASES_TABLE_DDL` | read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 신규 | `MemoryPurchaseStore`·`createMemoryPurchaseStore` | read |
| `apps/web/server/open-step/report-content-source.ts` | 신규 | `import 'server-only'` 리포트 원천 포트 | read |
| `apps/web/server/open-step/report-content.ts` | 신규 | `import 'server-only'` 윤곽·제목·본문 읽기 | read |
| `apps/web/server/open-step/report-access.ts` | 신규 | `ReportAccess`·`getReportAccess` | read |
| `apps/web/server/open-step/report-view.ts` | 신규 | `ReportView`·`getReportView` | read |
| `apps/web/server/open-step/open-report.ts` | 신규 | `openReport`·`httpStatusOf` | read |
| `apps/web/server/open-step/guarded-routes.ts` | 신규 | 실제 목록 8항목 | read |
| `apps/web/server/open-step/guarded-routes.test.ts` | 신규 | V4 단위 테스트 | read |
| `apps/web/server/open-step/backfill-opened-at.ts` | 신규 | `backfillOpenedAt` | read |
| `apps/web/server/refund/payment-canceller.ts` | 신규 | `PaymentCanceller`·`getPaymentCanceller` | read |
| `apps/web/server/refund/decide-refund.ts` | 신규 | `REFUND_WINDOW_MS`·`RefundDecision`·`RefundInputError`·`decideRefund` | read |
| `apps/web/server/refund/run-refund.ts` | 신규 | `RefundRunResult`·`runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf` | read |
| `apps/web/server/metrics/unopened-rate.ts` | 신규 | 비율·환불 후 열람 계산 스텁 | read |
| `apps/web/app/api/open-step/open/route.ts` | 신규 | `POST` 스텁 route handler | read |
| `apps/web/scripts/ops/backfill-opened-at.ts` | 신규 | 종료 코드 1 진입점 | read |
| `apps/web/scripts/ops/unopened-rate.ts` | 신규 | 종료 코드 1 진입점 | read |
| `apps/web/scripts/ops/refunded-after-open.ts` | 신규 | 종료 코드 1 진입점 | read |
| `apps/web/components/open-step/ux-key.ts` | 신규 | UX Key 헬퍼 | read |
| `apps/web/components/open-step/open-step-state.ts` | 신규 | 상태·이벤트·`openStepReducer` | read |
| `apps/web/components/open-step/messages.ts` | 신규 | `OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages` | read |
| `apps/web/components/open-step/terms-messages.ts` | 신규 | `OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages` | read |
| `apps/web/components/open-step/OpenStepReport.tsx` | 신규 | `'use client'` 빈 `report_area` 컨테이너 | read |
| `apps/web/components/open-step/OpenedReport.tsx` | 신규 | 빈 `report_area` 컨테이너 | read |
| `apps/web/components/open-step/ReportArea.tsx` | 신규 | 빈 `report_area` 컨테이너 | read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 신규 | 빈 `open_terms` 컨테이너 | read |

**손대지 말 것** (V3 와 task 2절 non-goals):

- `apps/web/app/[locale]/**`(페이지·opengraph 포함)·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**`·`apps/web/lib/**`·`scripts/ops/refund*.mjs`. 위 목록의 기존 모듈은 읽기만 한다.
- `apps/web/migrations/**`(마이그레이션 0005 를 더하지 않는다)와 `apps/web/i18n/**`(메시지 사전에 문구를 넣지 않는다).
- `.planning/epics/open-to-unlock/{brief.md,tasks,context}`와 `docs/**`.

## 3. Commit 로드맵

batch 마다 앞 batch 위에서 래퍼가 green 이어야 한다(각 batch 가 단독 green). 순서 이유: 포트(2)와 시계(3)가 뒤 batch 의 타입 원천이다. route(5)가 있어야 보호 목록(6)의 `module` 파일 존재 검사가 통과한다.

검증 명령은 모든 batch 에서 래퍼 한 줄이다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base epic/open-to-unlock`. 시험 러너·lint·tsc 를 직접 부르거나 감싸지 않는다. 아래 "검증" 칸의 추가 점검은 `Grep`·`Read` 도구와 `git diff` 로 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 개발 의존성 5개 | `package.json`, `apps/web/package.json`, `pnpm-lock.yaml` | 래퍼 green. 절차는 3.2절. lockfile 에 다섯의 고정 판과 `react@19.2.8` 한 사본만 있는지 확인 |
| 2 | 구매 저장소 포트와 SQL 구현 스텁 | `apps/web/server/purchases/purchase-store.ts`, `apps/web/server/purchases/sql-purchase-store.ts` | 래퍼 green. 머리 주석에 `PurchaseRecord` 열 칸 10개와 대응이 모두 있는지 `Read` 로 대조(V6) |
| 3 | 시계와 메모리 구현 스텁 | `apps/web/server/time.ts`, `apps/web/server/purchases/memory-purchase-store.ts` | 래퍼 green |
| 4 | 리포트 내용·접근·표시 판정 스텁 | `apps/web/server/open-step/report-content-source.ts`, `report-content.ts`, `report-access.ts`, `report-view.ts` | 래퍼 green. 앞 두 파일 첫 줄이 `import 'server-only'` 인지 확인 |
| 5 | 열어보기 처리와 route handler 스텁 | `apps/web/server/open-step/open-report.ts`, `apps/web/app/api/open-step/open/route.ts` | 래퍼 green. `build` 가 새 route 를 포함해 도는 것이 확인점 |
| 6 | 보호 경로 실제 목록과 그 검사 | `apps/web/server/open-step/guarded-routes.ts`, `apps/web/server/open-step/guarded-routes.test.ts` | 래퍼 green + 새 테스트 4개 통과 + revert-to-red 두 번(4절 V4) |
| 7 | 환불·지표·채우기 모듈 스텁 | `apps/web/server/refund/payment-canceller.ts`, `decide-refund.ts`, `run-refund.ts`, `apps/web/server/open-step/backfill-opened-at.ts`, `apps/web/server/metrics/unopened-rate.ts` | 래퍼 green. 두 상수가 `168 * 60 * 60 * 1000` 인지 확인 |
| 8 | 운영 스크립트 진입점 | `apps/web/scripts/ops/backfill-opened-at.ts`, `unopened-rate.ts`, `refunded-after-open.ts` | 래퍼 green. 세 파일 모두 인자를 읽지 않고 종료 코드 1 |
| 9 | 화면 상태·문구 모듈 스텁 | `apps/web/components/open-step/ux-key.ts`, `open-step-state.ts`, `messages.ts`, `terms-messages.ts` | 래퍼 green. `UX_KEY_ATTR` 값 확인 |
| 10 | 컴포넌트 스텁과 최종 대조 | `apps/web/components/open-step/OpenStepReport.tsx`, `OpenedReport.tsx`, `ReportArea.tsx`, `OpenStepTermsSection.tsx` | 래퍼 green. 이어서 V1 심볼 대조표(Notes)와 V3 `git diff` 를 확인 |

결함 종류 다섯 중 새로 쓰거나 고치는 판정은 없다. batch 6 의 테스트는 V4 가 지목한 구조 점검(목록 개수·이름·파일·export)이고 batch 6 의 "포함 파일"에 있다.

### 3.1 파일별 스텁 명세

머리 주석(`/** */`)은 한국어 "~다" 체로 "이 파일이 무엇이고 스텁이라 무엇을 하지 않는지" 를 적는다(docs/conventions.md 3절). 심볼 이름·인자·반환 꼴은 `context/TASK-0a.md` 3절 원문 그대로다. 인터페이스 메서드의 ADR 주석(예: `markOpened` 의 "조건부 갱신 한 번. 실패하면 throw")은 JSDoc 으로 옮긴다.

| Batch | 파일 | 스텁 몸체(기본값) |
|---|---|---|
| 2 | `purchase-store.ts` | 타입 일체(`PremiumProduct`·`PurchaseRecord`·`MarkOpenedResult`·`ClaimRefundResult`·`PurchaseTimes`·`PurchaseStore` 8 메서드). `getPurchaseStore()` 는 `createSqlPurchaseStore(unwiredClient)` 를 돌려주고 `unwiredClient.query` 는 `{ rows: [], rowCount: 0 }` 를 준다. 머리 주석은 1.1절 (1)(2)를 문장으로 옮긴다(3.3절) |
| 2 | `sql-purchase-store.ts` | `findBySubject`·`findById` → `null`. `markOpened` → `{ result: 'not_openable', reason: 'not_confirmed' }`. `claimRefund` → `'claim_in_progress'`. `completeRefund`·`releaseRefundClaim` → 아무것도 안 함. `backfillOpenedAt` → `{ updated: 0 }`. `listPurchaseTimes` → `[]`. `PURCHASES_TABLE_DDL` → `''`. `client` 인자는 쓰지 않는다. `purchase-store.ts` 는 `import type` 으로만 가져온다(런타임 순환 없음) |
| 3 | `time.ts` | `systemClock` = `{ now: () => new Date() }`(실구현 한 줄). `IsoOffsetError` 는 생성자 `(raw: string)` 로 `raw` 를 저장하고 `name` 을 `IsoOffsetError` 로 둔다(클래스를 만들 수 있게 필요한 최소). `parseIsoWithOffset` → `new Date(0)`. `formatKst` → `''` |
| 3 | `memory-purchase-store.ts` | `sql-purchase-store.ts` 와 같은 기본값 8개. `snapshot` → `null`. `failNext` → 아무것도 안 함 |
| 4 | `report-content-source.ts` | 첫 줄 `import 'server-only'`. `getReportContentSource()` → `{ report: async () => null }` |
| 4 | `report-content.ts` | 첫 줄 `import 'server-only'`. 타입 세 개를 `export type { … } from './report-content-source'` 로 다시 내보낸다. `loadReportOutline` → `{ title: '', toc: [] }`. `loadReportSectionTitles`·`loadReportSections` → `[]` |
| 4 | `report-access.ts` | `getReportAccess()` → `{ canView: async () => false }` |
| 4 | `report-view.ts` | `getReportView` → `{ kind: 'unchanged' }`. 타입은 `import type` |
| 5 | `open-report.ts` | `openReport` → `{ status: 'error', code: 'store_failed' }`. `httpStatusOf` → `500` |
| 5 | `route.ts` | `POST` 는 요청을 읽지 않는다. `{ status: 'error', code: 'store_failed' }` 상수를 `Response.json(결과, { status: httpStatusOf(결과) })` 로 돌린다. 본문을 열지 않는다. 요청 본문 파싱과 접근 판정은 구현 task 몫이다 |
| 6 | `guarded-routes.ts` | `GuardedRoute` 인터페이스와 1.2절 8항목. import 없음 |
| 7 | `payment-canceller.ts` | `getPaymentCanceller()` → `{ cancel: async () => ({ ok: false, message: '' }) }` |
| 7 | `decide-refund.ts` | `REFUND_WINDOW_MS = 168 * 60 * 60 * 1000`. `RefundInputError` 는 생성자 `(code, message?)` 로 `code` 를 저장한다. `decideRefund` → `{ kind: 'reject', reason: 'opened', openedAt: new Date(0) }` (환불 갈래를 고르지 않는다) |
| 7 | `run-refund.ts` | `runRefund` → `{ outcome: 'error', purchaseId: args.purchaseId, code: 'cancel_failed', message: '' }`. `parseInquiryAt` → `new Date(0)`. `formatRefundOutcome` → `[]`. `exitCodeOf` → `1`. `export { formatKst } from '../time'` |
| 7 | `backfill-opened-at.ts` | `backfillOpenedAt` → `{ updated: 0 }` |
| 7 | `unopened-rate.ts` | `UNOPENED_WINDOW_MS = 168 * 60 * 60 * 1000`. `MIN_DENOMINATOR = 20`. `computeUnopenedRate` → `{ measuredAt, denominator: 0, unopened: 0, ratePercent: null, verdict: 'not_judged' }`. `countRefundedAfterOpen` → `{ refundedAfterOpen: 0, claimedWithoutRefund: 0 }`. `formatUnopenedRate` → `[]` |
| 8 | `scripts/ops/*.ts` 셋 | `export function main(): number` 가 stderr 에 "아직 구현되지 않은 스텁이다" 를 쓰고 `1` 을 돌려준다. 파일 끝은 `if (process.argv[1] === fileURLToPath(import.meta.url)) { process.exitCode = main(); }` 이다(`refund.mjs` 와 같은 진입 가드. 시험이 import 해도 종료 코드를 건드리지 않는다). 인자는 읽지 않는다 |
| 9 | `ux-key.ts` | `uxKey` → `''`. `screenOf` → `'01'`. `UX_KEY_ATTR = 'data-ux-key'` |
| 9 | `open-step-state.ts` | `openStepReducer` → `{ phase: 'idle' }` |
| 9 | `messages.ts` | `OPEN_STEP_MESSAGES_KO` 여섯 칸 모두 `''`. `getOpenStepMessages` → `OPEN_STEP_MESSAGES_KO` |
| 9 | `terms-messages.ts` | `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸 모두 `''`. `getOpenStepTermsMessages` → `OPEN_STEP_TERMS_MESSAGES_KO` |
| 10 | `OpenStepReport.tsx` | 첫 줄 `'use client'`. 빈 `<div>` 에 `data-ux-key` 로 `report_area` 키를 단다. 키 문자열은 `uxKey` 스텁(`''`)을 거치지 않고 파일 안에서 `` `ux.open_to_unlock.${product === 'luck-deep' ? '01' : '02'}.report_area` `` 로 만든다 |
| 10 | `OpenedReport.tsx`, `ReportArea.tsx` | 같은 빈 `report_area` 컨테이너. `ReportArea` 는 `view.product` 로 키를 만든다. `pre_open`/`opened` 분기는 구현 task 몫이다 |
| 10 | `OpenStepTermsSection.tsx` | 빈 `<section data-ux-key="ux.open_to_unlock.03.open_terms">` |

### 3.2 batch 1 절차 (허용 명령 안에서)

1. `package.json` 을 `Edit` 로 고친다. `devDependencies` 알파벳 순서를 지켜 `@testing-library/dom`·`@testing-library/react`·`jsdom`·`pg-mem` 값을 `"latest"` 로 적는다. `apps/web/package.json` 에는 `server-only` 를 `eslint-config-next` 와 `tailwindcss` 사이에 `"latest"` 로 적는다.
2. `corepack pnpm install --prefer-offline`(frozen 없이)로 lockfile 을 만든다. `pnpm add` 는 쓰지 않는다.
3. `pnpm-lock.yaml` 의 `importers` 절에서 다섯 패키지의 풀린 판을 `Grep` 으로 읽는다. 두 `package.json` 의 `"latest"` 를 `^<판>` 으로 바꾼다. 다시 `corepack pnpm install --prefer-offline` 을 돌려 lockfile 의 specifier 를 맞춘다.
4. lockfile 에서 `react@19` 로 시작하는 사본이 `19.2.8` 하나뿐인지 `Grep` 한다. 둘 이상이면 `@testing-library/react` 가 다른 사본을 끌어온 것이다. 뿌리에 `react`·`react-dom` 을 같은 정확한 판으로 더해야 하는데 이는 승인 범위 밖이므로 멈추고 보고한다.
5. 래퍼를 돌린다(첫 게이트가 `corepack pnpm install --frozen-lockfile --prefer-offline`).

### 3.3 `purchase-store.ts` 머리 주석에 쓸 내용

문장으로 아래를 모두 적는다(V6 은 열 칸 10개의 대응을 본다).

- 이 모듈은 구매 기록을 읽고 쓰는 포트다. 실제 `purchases` 표는 D1(SQLite)에 있어 칸 이름이 다르다.
- `PurchaseRecord` 열 칸 10개 각각의 `purchases` 칸 또는 계산식: 1.1절 (1) 표와 같은 내용이다. 특히 `paymentConfirmedAt` 은 `settled = 1` 이고 `payment_id` 가 있는 행의 `paid_at` 이다. 없는 칸 `payment_confirmed_at` 을 SQL 에 쓰지 않는다.
- SQL 은 `createSqlPurchaseStore` 한 곳에 `$1`·`$2` 꼴로 둔다. D1 어댑터가 `$n` 을 `?n` 으로 바꿔 넘긴다.
- 쓰는 시각은 UTC ISO 문자열(`toISOString()`) 한 꼴이다. 길이가 같아 문자열 비교가 시각 순서와 같다.
- 이 파일은 스텁이다. `getPurchaseStore()` 는 어디에도 연결되지 않은 클라이언트를 쓴다.

## 4. 검증 매핑

검증 명령(모든 V 공통): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base epic/open-to-unlock`. 래퍼의 gates 는 `ultra.config.json` 이 정한 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 다섯이다. V2 의 명령 순서와 같다. V2 의 `--exclude '**/acceptance/**'` 는 지금 `acceptance` 디렉터리가 하나도 없어(확인함) 래퍼의 `corepack pnpm test` 와 결과가 같다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2~10 (최종 대조는 10) | static | 심볼이 생기는 batch 마다 `Grep` 으로 `export (async )?(function\|const\|type\|interface\|class\|default\|\{)[^\n]*\b<심볼>\b` 를 `apps/web` 에서 심볼별로 돌려 3.1절 경로에 한 줄 이상 나오는지 표로 만든다(Notes 의 심볼 대조표). 이름이 다른 기본 내보내기(`Page`→`ResultPage`·`MatchPage`, `Image`→`OgImage`·`MatchOgImage`)와 기존 파일 심볼(`unlockReport`·`confirmPayment`·`GET`)은 대응표에 실제 이름과 경로를 적는다. 인자 이름·개수·반환 타입은 3절 원문과 `Read` 로 대조한다 | `context/TASK-0a.md` 3절 심볼마다 `rg -n "export (async )?(function\|const\|type\|interface\|class\|default\|\{)[^\n]*\b<심볼>\b" apps/web` 출력이 그 절의 경로(또는 PR 대응표가 적은 경로)에서 한 줄 이상 나오고, 빠진 심볼 0개라는 표가 PR 본문에 있다. 인자 이름·개수·반환 타입은 3절 원문과 같다. |
| V2 | 1~10 | static | 위 래퍼. 매 batch 끝과 최종에 돌린다. 마지막 줄이 `GATE_VERIFY_RESULT=green checks=5` 여야 한다. 기존 테스트 수는 래퍼가 성공 출력을 버려 통과 수를 못 읽는다. 대신 `git diff --name-status epic/open-to-unlock` 에 기존 `*.test.*` 의 삭제(`D`)·수정(`M`)이 없음을 보인다. PR 본문에 통과 수는 "미확인(래퍼가 성공 출력을 버림)"으로 적는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 테스트 수가 줄지 않았다(머지 전후 vitest 요약 줄의 통과 수를 PR 본문에 적는다). |
| V3 | 10 (매 batch 끝에도) | static | `git diff --stat epic/open-to-unlock` 과 `git diff --stat main` 두 출력에서 `apps/web/app/[locale]/`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/`·`apps/web/lib/`·`scripts/ops/refund` 로 시작하는 경로가 0줄이다. `main` 기준은 task 문구 그대로이고 `epic/open-to-unlock` 기준은 이 task 의 컷 기준이다 | `git diff --stat main` 에 `apps/web/app/[locale]/**`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/**`·`apps/web/lib/**`·`scripts/ops/refund*.mjs` 가 없다(기존 동작 무변경). |
| V4 | 6 | static | `apps/web/server/open-step/guarded-routes.test.ts`(래퍼의 `corepack pnpm test` 안에서 돈다). 저장소 뿌리는 `fileURLToPath(new URL('../../../../', import.meta.url))` 로 구한다. 시나리오 4개: (a) 종류별 개수가 `page` 2·`opengraph` 2·`payment_return` 1(정확히)이고 `server_action` 2 이상·`route_handler` 1 이상이다. (b) `server_action` 이름에 `unlock-report`·`confirm-payment` 가 있고 `payment_return` 이름이 `payment-return` 이다. (c) 모든 항목의 `module` 이 뿌리 기준 파일로 있다. (d) 모든 항목의 `module` 원문에 `exportName` 의 export 선언이 있다(`default` 는 `export default`, 그 밖은 `export (async )?(function\|const\|class) <이름>` 또는 `export {` 목록). 목록에 더한 서버 액션·route 근거는 1.2절 출력을 PR 본문에 옮긴다. revert-to-red 두 번: ① `confirm-payment` 항목을 지우고 다른 항목 `module` 을 없는 경로로 바꿔 래퍼를 돌려 (a)(b)(c) 가 실패하는지 본 뒤 되돌린다. ② 한 항목 `exportName` 만 `unlockReports` 로 바꿔 (d) 만 실패하는지 본 뒤 되돌린다 | 새 비인수 단위 테스트 `apps/web/server/open-step/guarded-routes.test.ts` 가 `OPEN_STEP_GUARDED_ROUTES` 에 `kind` 별로 `page` 2·`opengraph` 2·`server_action` 2 이상(`name` `unlock-report`·`confirm-payment` 포함)·`payment_return` 1(`name` `payment-return`)·`route_handler` 1 이상이 있고 항목마다 `module` 파일이 저장소에 있으며 그 파일 원문에 `exportName` 의 export 선언이 있음을 확인하고 통과한다. 목록에 더한 다른 서버 액션·route 와 그 근거(`rg -n "findUnlockedPurchase\|isUnlocked\|findPurchase" apps/web/app` 출력)가 PR 본문에 있다. |
| V5 | 1 | static | `pnpm-lock.yaml` 에서 다섯 패키지가 `importers` 와 `packages` 절에 고정 판으로 있는지 `Grep` 한다. 그 상태에서 래퍼 첫 게이트(`--frozen-lockfile`)가 통과한다. 승인 위치(INDEX 승인 커밋 `1b2155f`, 미결 사안 1)를 PR 본문 칸에 적는다 | `jsdom`·`@testing-library/react`·`@testing-library/dom`·`pg-mem`·`server-only` 가 `pnpm-lock.yaml` 에 고정 판으로 있고 `corepack pnpm install --frozen-lockfile --prefer-offline` 가 종료 코드 0 이다. 사람의 의존성 추가 승인 위치(PR 댓글 등)가 PR 본문에 있다. |
| V6 | 2 | static | `purchase-store.ts` 머리 주석을 `Read` 로 열어 열 칸 이름 10개(`id`·`product`·`subjectId`·`amount`·`paymentKey`·`paymentConfirmedAt`·`openedAt`·`refundedAt`·`refundInquiryAt`·`refundClaimedAt`)마다 대응하는 `purchases` 칸이나 계산식이 적혀 있는지 대조한다. PR 본문에 1.1절 (1)~(6)을 옮긴다. 4절 권고와 다르게 정한 행은 없다(1.1절 머리) | `apps/web/server/purchases/purchase-store.ts` 머리 주석에 `PurchaseRecord` 열 칸(`id`·`product`·`subjectId`·`amount`·`paymentKey`·`paymentConfirmedAt`·`openedAt`·`refundedAt`·`refundInquiryAt`·`refundClaimedAt`)마다 대응하는 `purchases` 칸이나 계산식이 있고 PR 본문 대응표에 `context/TASK-0a.md` 4절의 열 행마다 정한 값이 있다. 4절 표의 권고와 다르게 정한 행은 이유를 적는다. |

## 5. 리스크·트레이드오프

graphify skip 사유: 신규 파일과 `package.json`·lockfile 변경뿐이며 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음). 기존 심볼을 읽기만 한 곳(`findUnlockedPurchase`·`isUnlocked`·`findPurchase`)의 호출처는 `Grep` 출력으로 1.2절에 인용했다.

- 리스크: 의존성 설치가 막힌다. 근거: `node_modules/.pnpm` 에 다섯 패키지가 없다. 대응: batch 1 에서 실패하면 `blocked` 로 멈춘다. `latest` 를 박은 `package.json` 은 커밋하지 않는다.
- 리스크: `@testing-library/react` 의 peer 때문에 `react` 사본이 둘이 된다. 대응: 3.2절 4번. 둘이면 승인 범위 밖이라 멈춘다.
- 리스크: 스텁 인자 미사용 경고가 lint 기준(경고 2)을 올린다. 대응: A11. 래퍼가 lint 출력을 성공 시 버리므로 경고 수는 래퍼만으로 알 수 없다. 직접 호출은 금지이므로 경고 수는 PR 본문에 "미확인" 으로 적는다. 기준 2 는 AGENTS.md 2026-10-09 값이다.
- 리스크: 스텁 `uxKey` 가 `''` 를 돌려주므로 시험이 `[data-ux-key="${uxKey(...)}"]` 처럼 선택자를 만들면 `data-ux-key=""` 가 된다. 속성을 빈 문자열로 가진 요소가 있으면 거짓 통과한다. 대응: 스텁 컴포넌트는 `uxKey` 를 거치지 않고 진짜 키 글자를 단다(3.1절 batch 10). 인수 테스트는 키 글자를 직접 쓰거나 `uxKey` 가 구현된 뒤에만 선택자에 쓴다(Notes).
- 리스크: 새 route handler 가 `next build` 에 들어간다. 대응: 기본값 JSON 응답만 하는 `POST` 다. 경로 `/api/open-step/open` 은 기본 언어 접두어 재작성에서 빠진다(`apps/web/i18n/config.ts` 의 `keep` 에 `api` 가 있다). 상태 코드는 `httpStatusOf` 값 500 이다.
- 리스크: batch 10 개마다 `next build` 가 돈다. 대응: 감수한다. 각 batch 가 단독 green 이어야 한다는 task 요구 때문이다.
- 리스크: ADR 시그니처는 그대로 가능하지만 가정 차이가 크다(SQLite·파일 저장소·`.mjs`·메시지 사전). 대응: 차이를 1.1절과 판정 요약 미결 사안에 올렸다. 시그니처를 못 지키는 곳은 찾지 못해 `blocked` 로 내지 않는다. 확인한 곳: D1 `RETURNING`(`d1.ts` `markPurchaseRefunded`)과 `meta.changes`(로컬 `D1Result`), `?NNN` 자리표시, UTC ISO 한 꼴 문자열 비교.
- 리스크: 접근 규칙과 `paid_at` 의미는 이 task 가 결정하지 않는다. 대응: 미결 사안 2·3 에 올렸고 스텁은 규칙을 구현하지 않는다.
- 트레이드오프: `systemClock` 만 실구현이다. 스텁 규칙의 유일한 예외이며 시험은 가짜 `Clock` 을 넣으므로 red-first 에 영향이 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · static (`pnpm-lock.yaml` importers 에 고정 판 `@testing-library/dom` 10.4.2·`@testing-library/react` 16.3.3·`jsdom` 29.1.1·`pg-mem` 3.0.14·`server-only` 0.0.1 을 Grep 으로 확인. jsdom 30.1.2 는 Node `^22.22.2` 를 요구해 이 기계의 22.19.0 을 버리므로 `^22.13.0` 을 받는 29.1.1 로 낮췄다. 래퍼 첫 게이트 `--frozen-lockfile` 통과. 승인 위치 PR 본문 칸은 메인이 채운다)<br>V2 충족(batch 1 분) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. `git diff --name-status epic/open-to-unlock` 에 기존 `*.test.*` 의 삭제·수정 없음<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄 | skip: 신규 export 심볼 없음. `package.json`·lockfile 변경뿐 (5절과 같다) | 안 돌림: 판정 로직 없는 의존성 추가 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 의존성 5개 추가뿐이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (추가한 주석 없음) |
| 2 | V6 충족 · static (`purchase-store.ts` 머리 주석을 Read 로 대조. 열 칸 10개에 모두 대응이 있다: `id`→`id`·`product`→`product_id`·`subjectId`→`target_id`·`amount`→`amount`(null 은 0)·`paymentKey`→`payment_id`(null 은 빈 문자열)·`paymentConfirmedAt`→`settled = 1` 이고 `payment_id` 가 있는 행의 `paid_at`·`openedAt`→`opened_at`(0005)·`refundedAt`→`refunded_at`(0002)·`refundInquiryAt`→`refund_inquiry_at`(0005)·`refundClaimedAt`→`refund_claimed_at`(0005))<br>V1 부분 충족 · static (Grep 으로 `PremiumProduct`·`PurchaseRecord`·`MarkOpenedResult`·`ClaimRefundResult`·`PurchaseTimes`·`PurchaseStore`·`getPurchaseStore`·`SqlClient`·`createSqlPurchaseStore`·`PURCHASES_TABLE_DDL` 가 export 줄에 있음을 확인. 최종 대조는 batch 10)<br>V2 충족(batch 2~5 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. 래퍼는 brief 지시대로 batch 2~5 파일을 모두 쓴 뒤 한 번 돌렸다. batch 마다 따로 돌린 결과는 아니다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 부분 충족 · static (Grep 으로 `Clock`·`systemClock`·`IsoOffsetError`·`parseIsoWithOffset`·`formatKst`·`MemoryPurchaseStore`·`createMemoryPurchaseStore` 가 export 줄에 있음을 확인. `createMemoryPurchaseStore(seed: readonly PurchaseRecord[])`·`parseIsoWithOffset(raw: string): Date`·`formatKst(date: Date): string` 인자 이름과 반환 타입을 3절 원문과 Read 로 대조. 최종 대조는 batch 10)<br>V2 충족(batch 2~5 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. batch 2 행과 같은 한 번의 실행이다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: `systemClock` 한 줄 구현 말고 판정이 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(`systemClock` 은 `new Date()` 를 돌려주는 한 줄이다)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · static (Grep 으로 `ReportSection`·`ReportContent`·`ReportContentSource`·`getReportContentSource`·`loadReportOutline`·`loadReportSectionTitles`·`loadReportSections`·`ReportAccess`·`getReportAccess`·`ReportView`·`ReportViewDeps`·`getReportView` 가 export 줄에 있음을 확인. `report-content.ts` 는 앞 세 타입을 `export type { … } from "./report-content-source"` 한 줄로 다시 내보낸다. 최종 대조는 batch 10)<br>batch 4 확인점 충족 · static (`report-content-source.ts`·`report-content.ts` 첫 줄이 `import "server-only";` 이다. 저장소 따옴표 관례에 맞춰 큰따옴표를 썼다)<br>V2 충족(batch 2~5 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. batch 2 행과 같은 한 번의 실행이다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (`report-view.ts` 머리 주석의 `리포트 자리` 를 `리포트 영역` 으로 고쳤다) |
| 5 | V1 부분 충족 · static (Grep 으로 `OpenReportErrorCode`·`OpenReportResult`·`OpenReportDeps`·`openReport`·`httpStatusOf`·`POST` 가 export 줄에 있음을 확인. `httpStatusOf` 반환 타입 `200 or 400 or 403 or 404 or 409 or 500` 유니온과 `POST(request: Request): Promise<Response>` 를 3절 원문과 Read 로 대조. 최종 대조는 batch 10)<br>batch 5 확인점 충족 · static (래퍼의 `corepack pnpm build` 가 새 route 를 넣고 통과했다. `apps/web/.next/server/app/api/open-step/open/route.js` 산출물이 생겼다)<br>V2 충족(batch 2~5 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. batch 2 행과 같은 한 번의 실행이다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V4 충족 · static `apps/web/server/open-step/guarded-routes.test.ts` (래퍼의 `corepack pnpm test` 안에서 새 테스트 4개 통과. 개수 `page` 2·`opengraph` 2·`payment_return` 1 정확히와 `server_action` 2·`route_handler` 1 이상, 이름 `unlock-report`·`confirm-payment`·`payment-return`, 항목 8개의 `module` 파일 실재, 8개의 `exportName` export 선언 실재. 1.2절 근거 출력은 PR 본문 몫이라 메인이 옮긴다)<br>V1 부분 충족 · static (Grep 으로 `GuardedRoute`·`OPEN_STEP_GUARDED_ROUTES` 가 export 줄에 있음을 확인. 최종 대조는 batch 10)<br>V2 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=6208492 tree=53ddc87e5471e1aff89fb58ee387b6babdbc9990`. 같은 tree 해시로 두 번 green 이다(batch 6 직후, revert-to-red 원복 뒤)<br>V3 충족 · static `git diff --name-status 1b2155f` 4줄(impl 문서 A, 의존성 파일 셋 M)과 `git diff --stat main` 에 금지 경로 0줄. 새 파일은 untracked 라 `git status --short` 로도 봤고 금지 경로는 없다 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 두 번 돌렸고 둘 다 red 가 나왔다. ① `confirm-payment` 항목 삭제와 `open-step-open` 의 `module` 을 없는 경로(`apps/web/app/api/open-step/missing/route.ts`)로 바꿈: 래퍼 `GATE_VERIFY_RESULT=red`, vitest 요약 `Tests 3 failed / 742 passed (745)`. 출력에 남은 실패 줄은 `FAIL apps/web/server/open-step/guarded-routes.test.ts > 본문을 내보내지 않아야 하는 응답 경로 목록 > 목록의 모든 항목이 저장소에 있는 파일을 가리킨다`(`expected [ 'open-step-open' ] to deeply equal []`)와 이름 단언의 코드 프레임(`it("목록에 리포트 서버 액션 unlock-report 와 confirm-payment 가 있고 …` 47줄)이다. 래퍼가 출력의 앞부분을 잘라 개수 단언 테스트의 FAIL 줄은 안 보인다. 3건 중 나머지 하나가 그 테스트다(export 단언은 없는 파일을 건너뛰어 ①에서 통과한다)<br>② `unlock-report` 의 `exportName` 만 `unlockReports` 로 바꿈: 래퍼 `GATE_VERIFY_RESULT=red`, `Tests 1 failed / 744 passed (745)`. 실패 줄은 `FAIL apps/web/server/open-step/guarded-routes.test.ts > 본문을 내보내지 않아야 하는 응답 경로 목록 > 목록의 모든 항목이 가리키는 파일에 적힌 이름의 export 선언이 있다`(`expected [ 'unlock-report' ] to deeply equal []`) 하나뿐이다<br>원복은 두 번 모두 Edit 로 했고 Grep·Read 로 확인했다. 원복 뒤 래퍼가 깨기 전과 같은 tree 해시로 green 이다 | 테스트: apps/web/server/open-step/guarded-routes.test.ts ← V4 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 다섯 밖이다. V4 가 지목한 구조 점검(개수·이름·파일·export)이라 종류 합계가 케이스 수와 다르다)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V4 대응. export 선언 케이스는 없는 파일을 건너뛰어 파일 실재 케이스와 결과가 겹치지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 부분 충족 · static (Grep 으로 `PaymentCanceller`·`getPaymentCanceller`·`REFUND_WINDOW_MS`·`RefundDecision`·`RefundInputError`·`decideRefund`·`RefundRunResult`·`RefundDeps`·`runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`·`formatKst`(재내보내기 `export { formatKst } from "../time"`)·`backfillOpenedAt`·`UNOPENED_WINDOW_MS`·`MIN_DENOMINATOR`·`UnopenedRateResult`·`computeUnopenedRate`·`RefundAfterOpenResult`·`countRefundedAfterOpen`·`formatUnopenedRate` 가 export 줄에 있음을 확인. 인자 이름·개수·반환 타입을 3절 원문과 Read 로 대조: `decideRefund(purchase, inquiryAt)`·`runRefund(args, deps)`·`parseInquiryAt(raw): Date`·`exitCodeOf(result): 0 or 1 or 2`·`backfillOpenedAt(deployedAt, deps)`·`computeUnopenedRate(rows, measuredAt)`. 최종 대조는 batch 10)<br>batch 7 확인점 충족 · static (`REFUND_WINDOW_MS`·`UNOPENED_WINDOW_MS` 둘 다 `168 * 60 * 60 * 1000`, `MIN_DENOMINATOR = 20`)<br>V2 충족(batch 7~8 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=744b379 tree=50b48dfb2af1aac0e0e9ba66c11396cc83fde411`. brief 지시대로 batch 7~8 파일을 모두 쓴 뒤 한 번 돌렸다. batch 마다 따로 돌린 결과는 아니다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄. 새 파일은 untracked 라 `git status --short` 로도 봤고 금지 경로는 없다 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(값이 정해진 상수 둘은 상수 선언일 뿐 비교가 아니다)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 해당 심볼 없음 · static (3절 V1 심볼 대조표에 운영 스크립트 진입점의 export 심볼이 없다. 3.1절 명세의 `main` 은 대조표 밖이다)<br>batch 8 확인점 충족 · static (Grep 으로 세 파일 모두 `process.argv` 를 진입 가드의 `process.argv[1]` 한 곳에서만 쓰고 인자 배열을 자르지 않음을 확인. `main()` 이 `return 1`, 파일 끝이 `if (process.argv[1] === fileURLToPath(import.meta.url)) { process.exitCode = main(); }`. 실제 실행은 `node` 가 권한 거부라 못 했다. 이 진입 가드가 apps/web tsconfig 와 eslint 범위에서 통과하는지는 래퍼의 typecheck·lint·build 가 봤다)<br>V2 충족(batch 7~8 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. batch 7 행과 같은 한 번의 실행이다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄. `apps/web/scripts/ops/*.ts` 는 금지 경로 `scripts/ops/refund*.mjs`(저장소 뿌리)와 다른 파일이다 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(항상 1 을 돌려주는 진입점이다)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 부분 충족 · static (Grep 으로 `OpenStepScreen`·`OpenStepElement`·`uxKey`·`UX_KEY_ATTR`·`screenOf`·`OpenStepState`·`OpenStepEvent`·`openStepReducer`·`OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages`·`OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages` 가 export 줄에 있음을 확인. `uxKey(screen, element): string`·`screenOf(product): OpenStepScreen`·`openStepReducer(state, event): OpenStepState`·`getOpenStepMessages(locale: string)`·`getOpenStepTermsMessages(locale: string)` 인자 이름과 반환 타입을 3절 원문과 Read 로 대조. 최종 대조는 batch 10)<br>batch 9 확인점 충족 · static (`UX_KEY_ATTR = "data-ux-key"` 를 Grep 으로 확인. 메시지 상수 두 개는 모든 칸이 빈 문자열. 네 파일 모두 `server/` 모듈을 `import type` 으로만 가져온다)<br>V2 충족(batch 9~10 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=744b379 tree=80bbc760b7c204e1ba1c7b7c9603081e2963e822`. brief 지시대로 batch 9~10 파일을 모두 쓴 뒤 한 번 돌렸다. batch 마다 따로 돌린 결과는 아니다<br>V3 충족 · static `git diff --stat main` 에 금지 경로 0줄. 새 파일은 untracked 라 `git status --short` 로도 봤고 금지 경로는 없다 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(`openStepReducer` 는 어떤 입력에도 같은 상태를 돌려주는 상수 반환이다. 전이 규칙은 구현 task 가 판정을 쓸 때 테스트와 함께 채운다)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 최종 충족 · static (N절 V1 심볼 대조표의 24개 파일 행과 기존 파일 행을 Grep 으로 하나씩 확인했고 빠진 심볼 0개. 컴포넌트 4개의 `Props` 인터페이스와 함수 이름 8개가 export 줄에 있다. 인자 이름 `props` 와 반환 타입 `JSX.Element` 는 3절 원문과 같다. 기본 내보내기 네 개의 실제 이름은 `ResultPage`·`MatchPage`·`OgImage`·`MatchOgImage` 이다. 줄 번호 표는 반환 보고에 있다)<br>batch 10 확인점 충족 · static (`OpenStepReport.tsx` 첫 줄 `"use client";`. 세 컴포넌트가 `uxKey` 스텁을 거치지 않고 파일 안에서 `ux.open_to_unlock.<01 or 02>.report_area` 를 만들고 `OpenStepTermsSection` 은 `ux.open_to_unlock.03.open_terms` 글자를 직접 쓴다. `JSX` 는 `import type { JSX } from "react"` 로 가져온다. 클라이언트가 끌어가는 파일의 `server/` import 는 모두 `import type` 이다)<br>V2 충족(batch 9~10 합산) · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`. batch 9 행과 같은 한 번의 실행이다. `git diff --name-status 1b2155f` 에 기존 `*.test.*` 의 삭제(D)·수정(M)이 없다<br>V3 충족 · static `git diff --stat main`·`git diff --stat 1b2155f`·`git status --short` 세 출력에서 `apps/web/app/[locale]/`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/`·`apps/web/lib/`·`scripts/ops/refund` 로 시작하는 경로가 0줄이다 | skip: 신규 파일뿐이라 기존 export 심볼을 바꾸지 않는다(fan-in 대상 없음) | 안 돌림: 판정 로직 없는 스텁 batch 라 대응할 테스트가 없다 | 테스트: 미작성 — 스텁이라 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다(컴포넌트는 빈 컨테이너 하나를 그리고 `product` 로 키 글자 `01`·`02` 를 고르는 삼항뿐이다. 이 삼항은 구현이 `uxKey`·`screenOf` 로 바꿀 임시 값이다. 어느 페이지에도 쓰지 않아 띄워 볼 화면이 없어 design-craft 확인은 하지 않았다)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (추가·수정한 테스트 이름 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: 1b2155f

### 후속 task 에 넘기는 것

- 인수 테스트(TASK-0b·0d)용. ① 스텁 `uxKey` 는 `''` 이고 `screenOf` 는 `'01'` 이라 선택자에 쓰지 않는다. ② `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` 는 모든 칸이 빈 문자열이라 문구 단언은 assertion 으로 실패한다. ③ `server-only` 를 끌어오는 두 모듈을 import 하는 시험은 vitest 에서 import 순간 throw 하므로 환경 설정(별칭 또는 `react-server` 조건)이 먼저 필요하다. ④ `PURCHASES_TABLE_DDL` 은 `''` 이다. 칸 구성은 1.1절 (1)(2)와 마이그레이션 0005 가 정한다. ⑤ 저장소에 실제 SQLite 로 이관 파일을 적용하는 시험 대역 `apps/web/lib/__tests__/sqliteD1.ts` 가 있다. 같은 SQL 을 pg-mem 과 이 대역에서 모두 돌리면 방언 차이를 잡을 수 있다.
- 기본값이 연결되기 전에 페이지에 걸리면 `getReportAccess().canView` 는 `false` 이고 `getReportView` 는 `unchanged` 이며 `markOpened` 는 열지 않는다. 연결 task 는 구현을 채운 뒤에 건다.
- 이 task 는 `docs/architecture.md`·`docs/conventions.md` 를 고치지 않는다. 폴더 구조 갱신은 `/document-release` 몫이다.
- 4절 표의 V4·V6 "사람이 눈으로 확인할 것" 칸은 task 원문에서 쉼표 두 개(`있고,` 뒤)만 뺐다. 편집 훅의 문체 규칙(연결어미 뒤 쉼표)에 걸려서다. 다른 글자는 task 원문과 같다.

### V1 심볼 대조표 (워커가 PR 본문 표로 채운다)

3.1절과 같은 경로에서 아래 심볼이 `export` 줄에 있어야 한다. 인터페이스 메서드(`findBySubject` 등)는 `export` 줄이 아니라 해당 `interface` 본문에서 확인한다.

| 파일 | 심볼 |
|---|---|
| `server/purchases/purchase-store.ts` | `PremiumProduct`·`PurchaseRecord`·`MarkOpenedResult`·`PurchaseStore`·`getPurchaseStore`·`ClaimRefundResult`·`PurchaseTimes` |
| `server/purchases/sql-purchase-store.ts` | `SqlClient`·`createSqlPurchaseStore`·`PURCHASES_TABLE_DDL` |
| `server/purchases/memory-purchase-store.ts` | `MemoryPurchaseStore`·`createMemoryPurchaseStore` |
| `server/time.ts` | `Clock`·`systemClock`·`IsoOffsetError`·`parseIsoWithOffset`·`formatKst` |
| `server/open-step/report-content-source.ts` | `ReportSection`·`ReportContent`·`ReportContentSource`·`getReportContentSource` |
| `server/open-step/report-content.ts` | (`ReportSection`·`ReportContent`·`ReportContentSource` 재내보내기)·`loadReportOutline`·`loadReportSectionTitles`·`loadReportSections` |
| `server/open-step/report-access.ts` | `ReportAccess`·`getReportAccess` |
| `server/open-step/report-view.ts` | `ReportView`·`ReportViewDeps`·`getReportView` |
| `server/open-step/open-report.ts` | `OpenReportErrorCode`·`OpenReportResult`·`OpenReportDeps`·`openReport`·`httpStatusOf` |
| `app/api/open-step/open/route.ts` | `POST` |
| `server/open-step/guarded-routes.ts` | `GuardedRoute`·`OPEN_STEP_GUARDED_ROUTES` |
| `server/open-step/backfill-opened-at.ts` | `backfillOpenedAt` |
| `server/refund/payment-canceller.ts` | `PaymentCanceller`·`getPaymentCanceller` |
| `server/refund/decide-refund.ts` | `REFUND_WINDOW_MS`·`RefundDecision`·`RefundInputError`·`decideRefund` |
| `server/refund/run-refund.ts` | `RefundRunResult`·`RefundDeps`·`runRefund`·`parseInquiryAt`·`formatRefundOutcome`·`exitCodeOf`·`formatKst`(재내보내기) |
| `server/metrics/unopened-rate.ts` | `UNOPENED_WINDOW_MS`·`MIN_DENOMINATOR`·`UnopenedRateResult`·`computeUnopenedRate`·`RefundAfterOpenResult`·`countRefundedAfterOpen`·`formatUnopenedRate` |
| `components/open-step/ux-key.ts` | `OpenStepScreen`·`OpenStepElement`·`uxKey`·`UX_KEY_ATTR`·`screenOf` |
| `components/open-step/open-step-state.ts` | `OpenStepState`·`OpenStepEvent`·`openStepReducer` |
| `components/open-step/messages.ts` | `OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages` |
| `components/open-step/terms-messages.ts` | `OpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`·`getOpenStepTermsMessages` |
| `components/open-step/OpenStepReport.tsx` | `OpenStepReportProps`·`OpenStepReport` |
| `components/open-step/OpenedReport.tsx` | `OpenedReportProps`·`OpenedReport` |
| `components/open-step/ReportArea.tsx` | `ReportAreaProps`·`ReportArea` |
| `components/open-step/OpenStepTermsSection.tsx` | `OpenStepTermsSectionProps`·`OpenStepTermsSection` |
| 기존 파일(변경 없음) | `app/actions.ts` 의 `unlockReport`·`confirmPayment`. `app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` 의 `GET`. 기본 내보내기 네 개는 ADR 이 `Page`·`Image` 라 적었으나 실제 이름은 `ResultPage`·`MatchPage`·`OgImage`·`MatchOgImage` 라 `\bPage\b` 정규식에 걸리지 않는다. 대응표에 실제 이름을 적는다 |

### PR 본문에 옮길 것

- 판정 요약의 "지금 판정할 것"과 미결 사안 표(요약하지 않고 그대로).
- V1 심볼 대조표(빠진 심볼 0개), V4 근거 출력(1.2절), V5 승인 위치, V6 대응표(1.1절 (1)~(6)).
- V2 는 "통과 수 미확인(래퍼가 성공 출력을 버림)"과 기존 테스트 파일 삭제·수정 0건 출력.
