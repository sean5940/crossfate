<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: active
epic-key: fortune-calendar
task-id: TASK-0d
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-0d.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트가 함께 쓸 픽스처·모듈 대체·실행 환경 확인을 QA 경로 안에 둔다

## 판정 요약

- 만드는 것: 열두 batch 로 나눈다. (1) TC-open-to-unlock-058 이 비교하는 "이관을 모두 적용한 DB" 를 `sqliteD1UpTo(5)` 로 묶는 고침. (2~4) 날짜·짝, 그룹, 구매 seed 픽스처와 각각의 `env:` 확인 시험. (5) 같은 구매 단언을 메모리·D1·파일 세 구현으로 돌리는 도우미와 결제 승인 호출을 세는 대역. (6) 본문 금지 목록. (7) 모듈 대체 도우미. (8) 호출 세는 스텁·`ResultCreator` 대역·`fetch` 감시. (9) 본문 읽기 감시와 호출 격리. (10) 페이지 렌더·`data-ux-key` 읽기 도우미. (11) node 환경 확인 `env.test.ts`. (12) jsdom 환경 확인 `env.test.tsx` 와 jsdom 용 다시 내보내기. 모두 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 안에 둔다. `apps/web/**` 는 쓰지 않는다.
- 지금 판정할 것: (a) 테스트 계획 4절은 `vi.mock('server-only', () => ({}))` 라고 적었으나 이 저장소에서는 그 꼴이 풀리지 않는다. 루트에 `server-only` 가 없고 `apps/web/node_modules/server-only` 에만 있다(open-to-unlock `env.test.ts` 머리 주석과 `support/stubs.ts` 14행이 같은 사실을 적었다). 그래서 `vi.mock('@/node_modules/server-only/index.js', () => ({}))` 로 건다. 테스트 계획 4절 `server-only` 줄과 다른 점이다. (b) TASK-0d 2절이 이름을 든 `env.test.ts`·`env.test.tsx` 말고 `support-*.test.ts` 여덟 개를 더한다. V2 의 "지원 모듈 확인 테스트" 를 담는 자리이고 open-to-unlock 이 같은 이름 꼴을 쓴다. 쓰기 범위 안이다. (c) consent-record 고침이 바꾸는 줄은 두 개다. 비교 DB 를 고르는 `const latestDb = ...` 줄과 쓰지 않게 되는 import 이름 `sqliteD1` 이다. V4 문구 "비교 DB 를 고르는 줄뿐" 을 이 두 줄로 읽고 PR 본문에 두 줄 diff 를 싣는다. (d) 결제 대행사 승인 호출을 세는 대체 자리는 TASK-0a 대응표가 두 후보를 남겼다. `paymentAdapter` 대체와 `confirmPortonePayment({ fetchImpl })` 다. `confirmPortonePayment` 가 승인 조회에 쓰는 `fetchPayment`(`@/lib/payment/portoneClient`)를 모듈 대체하는 쪽을 고른다. 호출 수와 주문 id 를 세기 가장 직접적이다.
- 남은 위험: 파일 구매 저장소의 기간 행 seed 는 TASK-3 이 채우기 전에는 실제 값이 확인되지 않는다. 스텁의 `createPendingPeriodPurchase` 는 저장하지 않는다. 그래서 이 task 의 `env:` 시험은 두 상품(luck-deep·match-deep) 행으로만 파일 구현을 확인한다(A6). open-to-unlock 인수 테스트 중 `support-ux-copy`·`support-ux-registry` 두 `env:` 시험이 지금 이 worktree 에서 red 이고 TASK-0d 와 무관하다(A9). 두 시험이 읽는 파일(시험 둘, `support/ux-copy.ts`·`support/ux-registry.ts`, `apps/web/components/open-step/**`, `.planning/epics/open-to-unlock/brief.md`)은 `git diff --stat origin/epic/fortune-calendar HEAD` 에 하나도 나오지 않는다. 그래서 TASK-0a 착수 커밋(에픽 root)에서도 같은 red 다. 그 커밋에서 직접 돌리지는 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 파일 구매 저장소의 기간 행(week-deep·year-deep·group-deep)을 넣는 길. 키 형식과 seed 입구가 TASK-3 몫이라 스텁에서는 확인이 안 된다 | TASK-3 (파일 구현 채움) | TASK-3 머지 뒤 `support-purchase-stores.test.ts` 에 파일 구현의 기간 행 다섯 상태 seed 확인 시험을 더한다. 이 task 는 스텁 위에서 기간 seed 가 만들어지지 않으면 사유를 밝힌 오류로 실패하는 도우미까지만 둔다(batch 5) |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0b.md` 의 1절 공통 규칙·4절 실행 환경·5절 회귀 보존·N절 4(대체 자리)와 `context/TASK-0a.md` 3절(ADR 6절 시그니처 원문)이다. 구현 코드는 읽지 않았다. 읽은 것은 TASK-0a 스텁·저장소 인터페이스 타입·이관 0006 SQL·open-to-unlock 지원 모듈이다.
- A2: `sqliteD1()` 은 `apps/web/lib/__tests__/sqliteD1.ts` 66행에 `sqliteD1UpTo(lastMigration)` 은 같은 파일 74행에 이미 있다. 그래서 fortune-calendar support 에 `sqliteD1UpTo` 를 새로 두지 않는다. consent-record 는 이미 `sqliteD1UpTo` 를 import 하고 있어 비교 DB 줄 하나만 바꾼다. 이관은 `0001`~`0006` 여섯 파일이고 `sqliteD1UpTo(5)` 는 0006 을 뺀 DB 다.
- A3: TC-open-to-unlock-058 은 지금 red 다. 직접 돌려 확인했다. 전 이관을 적용한 `latestDb` 의 `purchases` 행 칸에 `period_key`·`viewer_result_id` 가 더해져 기대 칸(0004 까지 칸에 열어보기 칸 셋)과 어긋난다. 고침은 `latestDb` 를 `sqliteD1UpTo(5)` 로 바꾸는 한 줄이다. 시험 이름·TC-ID·단언의 뜻은 그대로다.
- A4: DB 대역은 `sqliteD1()` 을 그대로 쓰지 않고 `createRecordingD1()`(`integration_test/acceptance/open-to-unlock/support/sqlite.ts`)을 쓴다. `node:sqlite` 가 `?1` 번호 자리표시를 묶지 못하는데 D1 저장소 SQL 이 그 꼴이라서다. `.raw` 로 seed 를 넣고 `.db` 를 `createD1PurchaseStore` 에 준다. 이 지원 모듈은 고치지 않고 가져다 쓴다.
- A5: 세션 P·O 는 open-to-unlock `support/sessions.ts` 의 `sessionP(ids)`·`SESSION_O`·`useSession`·`resetSession`·`nextHeadersSessionModule` 을 다시 내보내 쓴다. `sessionP` 는 id 목록을 받으니 결과 id(`r-a` 등)를 준다. 소유 쿠키 서명은 `ownershipCookieHeader`(`apps/web/server/groups/__tests__/fixtures.ts` 26행)와 같은 알고리즘(HMAC-SHA256 base64url)이다. `useSession` 이 `OWNER_SECRET` 을 시험 열쇠로 두므로 두 방식이 같은 값을 내는지 `env.test.ts` 가 한 번 대조한다.
- A6: 구매 seed 를 세 구현에 넣는 길이 다르다. 메모리는 `createMemoryPurchaseStore(seed)` 에 그대로 준다. D1 은 `.raw` 에 `insertPurchaseRow`(익명 `?`)로 직접 넣는다. 결제 확인 전 행의 `payment_id` 는 null 로 넣는다. 빈 문자열이면 부분 유일 색인 `purchases_payment_id_unique` 에 걸린다. 파일은 두 상품 행을 `<dir>/store.json` 의 `purchases["상품:대상"]` 에 직접 쓴다(키 형식이 이미 있다. open-to-unlock `store-rows.ts`). 기간 행은 키 형식이 TASK-3 몫이다. 그래서 파일 도우미가 공개 메서드(`createPendingPeriodPurchase`·`settlePeriodPurchase`·`markOpened`·`claimRefund`·`completeRefund`)로만 만들고 스텁이 저장하지 않으면 사유를 밝힌 오류를 던진다.
- A7: 같은 상품·대상·기간(·멤버)에 환불 안 된 행 둘을 넣으려 하면 도우미가 먼저 던진다. 판정은 이관 0006 의 색인 `purchases_period_uq` 와 같다. 색인 조건 `period_key is null or refunded_at is null` 안의 행 가운데 `(상품·대상·기간 키 또는 빈 문자열·멤버 또는 빈 문자열)` 이 같은 둘이다. 그래서 기간 키가 없는 두 상품 행은 환불 여부와 상관없이 같은 대상 둘을 막는다.
- A8: 모듈 대체 factory 는 `importOriginal` 로 원래 export 를 펼치고 필요한 함수만 덮는다. 특히 `@/server/purchases/purchase-store` 는 `PERIOD_PRODUCTS`·`FORTUNE_CALENDAR_PURCHASE_COLUMNS` 같은 런타임 상수를 낸다. open-to-unlock `store-holder.ts` 는 `getPurchaseStore` 만 돌려주니 그대로는 쓰지 못한다. `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 시험 파일이 머리에 복사할 줄을 `module-mocks.ts` 머리 주석에 적는다. 루트에는 `server-only`·`next`·`react` 가 없어 이름으로 건 대체는 걸리지 않는다. 모두 `@/node_modules/...` 경로로 건다.
- A9: 지금 worktree 에서 open-to-unlock 두 `env:` 시험이 red 다(`support-ux-copy.test.ts` 의 UXDR-0004 문장 칸과 `support-ux-registry.test.ts` 의 UX Key 48개). 둘 다 `.planning/epics/open-to-unlock/brief.md` 를 읽어 상수와 견준다. 쓰기 범위 밖이라 고치지 않는다. 지금 전체는 201건 중 198 통과·3 실패이고 058 고침 뒤 199 통과·2 실패가 된다.
- A10: 새 화면 컨테이너는 만들지 않는다. 시험 도우미만 둔다. 해당 없음.
- A11: 날짜 산술은 `Date.UTC` 와 일 단위 정수로만 한다. `getFullYear`·`getMonth`·`getDay` 같은 지역 시간 메서드를 쓰지 않는다(TASK-0d N절). 요일은 `getUTCDay` 로 읽고 일진 순번은 JDN 정수 식으로 낸다. KST 시각은 `new Date('YYYY-MM-DDTHH:mm:ss+09:00')` 로 만든다. CI(UTC)와 로컬(KST)에서 같은 값인지는 batch 2 시험이 `withTimeZone`(open-to-unlock `support/timezone.ts`)으로 두 시간대에서 돌려 본다.
- A12: 그룹 픽스처의 소축 값은 `WORK_AXES[i].subAxes` 의 모든 id 에 그 사람의 축 값을 채운다. 값은 ADR-0007 의 0~100 가정을 따른다. 실제 소축 값(-2~+2)과의 변환은 TASK-0a 미결 사안 3 이고 이 task 는 건드리지 않는다. 손계산 기대값 75·45·100·91(종합 78)은 구현 함수를 부르지 않는다. 시험이 입력 표에서 `100 - |차|` 와 평균을 한 번 산술해 상수와 같은지만 본다.
- A13: V4 첫 줄의 diff 경로에는 이 구현 문서(`.planning/epics/fortune-calendar/impl/TASK-0d.md`)도 함께 올라간다. task 문구는 impl 문서를 따로 말하지 않았다. 문서는 코드 경계의 취지를 해치지 않으므로 같이 올린다. 어긋난다고 보면 사람이 PR 에서 이 한 파일을 뺀다.

## 2. 영향 파일

신규 파일의 디렉터리 `integration_test/acceptance/fortune-calendar/` 와 `test/acceptance/fortune-calendar/` 는 아직 없고 batch 2 와 batch 12 가 각각 만든다. 기존 파일은 모두 열어 실재를 확인했다. 출처는 qmd codebase 인덱스가 worktree 경로를 결과로 내지 않아 모두 `read` 다. 표의 `support/` 와 `support-*.test.ts` 는 `integration_test/acceptance/fortune-calendar/` 아래를 줄여 적은 것이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/open-to-unlock/consent-record.test.ts` | 수정 | 38행 `const latestDb = sqliteD1();` 를 `sqliteD1UpTo(5)` 로 바꾸고 10행 import 에서 쓰지 않게 되는 `sqliteD1` 이름을 뺀다 | read |
| `integration_test/acceptance/fortune-calendar/support/dates.ts` | 신규 | KST 날짜 산술·JDN·요일·날짜 기대값 표와 그 아래 줄 상수 | read |
| `integration_test/acceptance/fortune-calendar/support/pairs.ts` | 신규 | `PAIR_X`·`PAIR_X_Y`·`FIXTURE_PAIRS` 열일곱과 `fixturePairSource` | read |
| `integration_test/acceptance/fortune-calendar/support-dates-pairs.test.ts` | 신규 | `env:` 날짜·짝 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/groups.ts` | 신규 | 그룹 결과 넷·그룹 id 넷·동료 번호 seed·만든 시각 기본값·`WORK_AXES` 를 읽어 `SubAxisValues` 만들기 | read |
| `integration_test/acceptance/fortune-calendar/support-groups.test.ts` | 신규 | `env:` 그룹 픽스처 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/purchases.ts` | 신규 | 구매 seed 다섯 상태·세 상품 기본 `periodKey`·`viewerResultId`·같은 기간 환불 안 된 행 둘 거절 | read |
| `integration_test/acceptance/fortune-calendar/support-purchases.test.ts` | 신규 | `env:` 구매 seed 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/purchase-stores.ts` | 신규 | 세 구현(메모리·D1·파일) 만들기와 같은 단언 돌리기 | read |
| `integration_test/acceptance/fortune-calendar/support/approval.ts` | 신규 | 결제 대행사 승인 호출을 세는 모듈 대체 값과 환불 취소 포트 대역 다시 내보내기 | read |
| `integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts` | 신규 | `env:` 세 저장소 도우미와 seed 거절 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/forbidden.ts` | 신규 | 본문 금지 목록 만들기와 응답 원문·HTML 텍스트 양쪽 검색 | read |
| `integration_test/acceptance/fortune-calendar/support-forbidden.test.ts` | 신규 | `env:` 금지 목록 조각 0개 알림 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/holders.ts` | 신규 | `vi.mock` factory 가 읽는 현재값 보관(구매·그룹·열람·결과 생성기·결제 요청기·사람 출처·시각·단계) | read |
| `integration_test/acceptance/fortune-calendar/support/module-mocks.ts` | 신규 | 모듈 대체 값과 `next/headers` 대체. 머리 주석에 시험 파일이 복사할 `vi.mock` 줄 | read |
| `integration_test/acceptance/fortune-calendar/support/stubs.ts` | 신규 | 호출 세는 `PaymentRequester`·`ResultCreator` 대역·`fetch` 감시(막고 센다) | read |
| `integration_test/acceptance/fortune-calendar/support-stubs.test.ts` | 신규 | `env:` 스텁 호출 수·새 결과 id·쿠키 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/read-watch.ts` | 신규 | 본문 읽기 감시 넷과 호출 격리 도우미 | read |
| `integration_test/acceptance/fortune-calendar/support-watch.test.ts` | 신규 | `env:` 감시·격리 확인 | read |
| `integration_test/acceptance/fortune-calendar/support/render.ts` | 신규 | 보호 경로 렌더·`data-ux-key` 문서 순서 읽기·`deep_area`/`tips_area` 제목 가르기 | read |
| `integration_test/acceptance/fortune-calendar/support-render.test.ts` | 신규 | `env:` 렌더 도우미 확인 | read |
| `integration_test/acceptance/fortune-calendar/env.test.ts` | 신규 | node 환경 확인(V1 의 a·b·c·e·f) | read |
| `test/acceptance/fortune-calendar/support/shared.ts` | 신규 | jsdom 시험이 쓸 지원 모듈 다시 내보내기. node 전용 모듈은 뺀다 | read |
| `test/acceptance/fortune-calendar/env.test.tsx` | 신규 | jsdom 환경 확인(V1 의 d) | read |

가져다 쓰고 고치지 않는 파일은 모두 실재를 확인했다. `integration_test/acceptance/open-to-unlock/support/` 의 `sessions.ts`·`sqlite.ts`·`forbidden.ts`·`dom-reading.ts`·`fetch-swap.ts`·`stubs.ts`·`temp-store.ts`·`timezone.ts`·`web-modules.ts`·`page-env.ts`·`assert-helpers.ts` 와 `apps/web/lib/__tests__/sqliteD1.ts`·`apps/web/server/groups/__tests__/fixtures.ts` 다.

**손대지 말 것**: `apps/web/**` 전부. `vitest.config.ts`·`package.json`. `test/acceptance/open-to-unlock/**`. `integration_test/acceptance/open-to-unlock/` 의 `support/` 와 consent-record 밖 시험. `.github/workflows/ci.yml`. consent-record 는 비교 DB 를 고르는 줄과 import 이름 밖을 한 글자도 바꾸지 않는다(시험 이름·TC-ID·단언 문구·`expect` 라벨 그대로).

## 3. Commit 로드맵

모든 batch 의 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/fortune-calendar-TASK-0a-r2` 래퍼 한 줄이다. 러너·tsc·lint 를 직접 부르지 않는다. 게이트의 test 는 `--exclude '**/acceptance/**'` 로 돈다. 그래서 인수 시험 확인은 게이트와 별도로 맨 명령을 쓴다(래퍼에 감싸지 않는다). 모든 batch 는 파일 다섯 이하이고 diff 가 200줄 이하다.

공통 맨 명령 `ACC`: `corepack pnpm test test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar integration_test/acceptance/open-to-unlock`

| Batch | 제목 | 포함 파일 | 검증 | 덮는 V |
|---|---|---|---|---|
| 1 | TC-open-to-unlock-058 의 비교 DB 를 `sqliteD1UpTo(5)` 로 묶음 | `integration_test/acceptance/open-to-unlock/consent-record.test.ts` | 게이트 래퍼. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/consent-record.test.ts` 가 고치기 전 red(확인함)이고 고친 뒤 green. 이어서 `ACC` 로 open-to-unlock 통과 수를 적는다(199 통과 예상. 미결 사안 1). `git diff` 가 두 줄(import 이름과 `latestDb`)뿐이다. 기존 시험을 고치는 batch 라 새 시험 파일은 두지 않는다 | V4 |
| 2 | 날짜 기대값 표와 짝 픽스처 | `support/dates.ts` · `support/pairs.ts` · `support-dates-pairs.test.ts` | 단위 변환·경계값(JDN·요일·윤일·41i 일 더하기)이 새 판정이라 시험을 같은 batch 에 둔다. 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-dates-pairs.test.ts`. 시험은 `TZ=Asia/Seoul` 과 `UTC` 두 시간대에서 같은 값인지 `withTimeZone` 으로 본다 | V2 |
| 3 | 그룹 픽스처 | `support/groups.ts` · `support-groups.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-groups.test.ts`. `WORK_AXES` 를 읽어 `SubAxisValues` 를 만들 때 소축 누락이 새 판정(null 빈값)이라 시험을 같은 batch 에 둔다 | V2 |
| 4 | 구매 seed 다섯 상태와 중복 거절 | `support/purchases.ts` · `support-purchases.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-purchases.test.ts`. 중복 거절이 새 판정(판정 순서)이라 시험을 같은 batch 에 둔다 | V2 |
| 5 | 세 구현 구매 저장소 도우미와 승인 호출 대역 | `support/purchase-stores.ts` · `support/approval.ts` · `support-purchase-stores.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts`. 같은 seed 로 세 구현이 서고 같은 기간 환불 안 된 행 둘의 seed 는 어느 저장소도 만들어지기 전에 거절된다. 승인 호출 대역은 호출 수와 주문 id 를 센다. 파일 구현 기간 행은 미결 사안 2 | V1 |
| 6 | 본문 금지 목록 | `support/forbidden.ts` · `support-forbidden.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-forbidden.test.ts`. 빈 사전이면 "조각 0개" 오류 · 무료 문장 부분 문자열 빼기(null 빈값·경계값)가 새 판정이라 시험을 같은 batch 에 둔다 | V2 |
| 7 | 모듈 대체 도우미 | `support/holders.ts` · `support/module-mocks.ts` | 게이트. 값을 보관하고 전달할 뿐 판정이 없다. 대체가 서는지는 batch 11 의 `env.test.ts` 가 확인한다 | V1 |
| 8 | 호출 세는 스텁과 `fetch` 감시 | `support/stubs.ts` · `support-stubs.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-stubs.test.ts`. `ResultCreator` 대역의 새 결과 id 가 호출마다 다른지와 쿠키가 `own_<id>` 꼴인지(판정)를 본다 | V2 |
| 9 | 본문 읽기 감시와 호출 격리 | `support/read-watch.ts` · `support-watch.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-watch.test.ts`. 격리 뒤 감시 수가 0 이고 저장소가 경우마다 새로 만들어지는지 본다 | V2 |
| 10 | 페이지 렌더와 `data-ux-key` 읽기 | `support/render.ts` · `support-render.test.ts` | 게이트 + `corepack pnpm test integration_test/acceptance/fortune-calendar/support-render.test.ts`. 같은 Key 가 여럿인 `deep_area`·`tips_area` 를 제목 문자열로 가르는 판정이라 시험을 같은 batch 에 둔다 | V2 |
| 11 | node 환경 확인 | `env.test.ts` | 게이트 + `ACC`. server-only 대체 뒤 여섯 모듈 import·`getNow()`·`isPhaseReleased`·`sqliteD1()` 의 0006 칸과 색인·임시 디렉터리 | V1 |
| 12 | jsdom 환경 확인과 jsdom 용 지원 다시 내보내기 | `test/acceptance/fortune-calendar/support/shared.ts` · `test/acceptance/fortune-calendar/env.test.tsx` | 게이트 + `ACC` + CIC-0002 명령 전체 `corepack pnpm test test/acceptance integration_test/acceptance`. 마지막에 `git diff --name-only origin/feat/fortune-calendar-TASK-0a-r2` 로 V3·V4 경로를 본다 | V1·V3·V4 |

batch 순서는 의존 순이다. 3~5 는 앞 픽스처를 import 한다. 7 은 2~5 의 픽스처(`fixturePairSource` 등)를 import 한다. 9 는 5·7 을 쓴다. 10 은 7 을 쓴다. 11 은 앞 전부를 쓴다.

## 4. 검증 매핑

task 의 V 문구를 그대로 옮겼다. 한 V 에 게이트가 여럿이면 행을 나눴다. 게이트 값은 `integration`·`widget`·`static` 만 쓴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5·7·11 | integration | node `env:` 시험(`env.test.ts`와 `support-*.test.ts`)이 CIC-0002 명령에서 통과한다. (a) `vi.mock('@/node_modules/server-only/index.js')` 뒤 `person-source`·`now-source`·`deep-content`·`ownership`·`result-creator`·`payment-requester` 동적 import 가 모두 함수나 상수를 낸다. (b) `useNow(new Date('2026-10-14T12:00:00+09:00'))` 뒤 `getNow().toISOString()` 이 그 시각이다. (c) `release` 대체 뒤 `isPhaseReleased('week')`·`('year')`·`('group')` 이 참이다. (e) `sqliteD1()` 에서 `weekly_views`·`work_groups`·`group_deep_kept_peers` 의 `pragma table_info` 가 ADR-0008 6절 칸 순서와 같고 `purchases` 칸에 `period_key`·`viewer_result_id` 가 있고 `sqlite_master` 에 `purchases_period_uq` 가 유일 색인(`sql` 에 `unique`)으로 있다. (f) `mkdtempSync` 로 만든 디렉터리가 시험 끝 `rmSync` 뒤 없다. (g) 같은 seed 로 메모리·D1·파일 저장소가 서고 같은 기간 환불 안 된 행 둘의 seed 는 거절된다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) node 파일에서 `vi.mock('server-only', () => ({}))` 뒤 `person-source`·`now-source`·`deep-content`·`ownership`·`result-creator`·`payment-requester` 를 import 할 수 있다, (b) `now-source` 대체 뒤 그 모듈을 import 한 쪽에서 `getNow()` 가 테스트가 정한 시각을 낸다, (c) `release` 대체 뒤 그 모듈을 import 한 쪽에서 `isPhaseReleased('week')`·`('year')`·`('group')` 이 모두 참이다, (d) jsdom 파일에서 `@testing-library/react` 로 `<div data-ux-key="ux.fortune_calendar.01.x" />` 를 렌더하고 찾는다, (e) 기존 `sqliteD1()` 가 이관 0006 까지 적용한 DB 에서 `pragma table_info(weekly_views)`·`(work_groups)`·`(group_deep_kept_peers)` 가 ADR-0008 6절 칸을 내고 `purchases` 에 `period_key`·`viewer_result_id` 가 있고 `sqlite_master` 에 유일 색인 `purchases_period_uq`(`PURCHASES_PERIOD_UNIQUE_INDEX`)가 있다, (f) 임시 디렉터리를 만들고 끝에서 지운다, (g) 세 구매 저장소 도우미가 같은 seed 로 세 구현을 만들고 같은 기간 환불 안 된 행 둘의 seed 를 거절한다. |
| V1 | 12 | widget | `test/acceptance/fortune-calendar/env.test.tsx`(`// @vitest-environment jsdom`)가 `@testing-library/react` 의 `render` 로 `<div data-ux-key="ux.fortune_calendar.01.x" />` 를 그리고 `container.querySelector('[data-ux-key="ux.fortune_calendar.01.x"]')` 가 `HTMLDivElement` 를 낸다. `cleanup` 뒤에는 사라진다. `shared.ts` 로 가져온 지원 모듈이 jsdom 에서 import 된다 | 위 V1 문구의 (d) 이다. `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. (d) jsdom 파일에서 `@testing-library/react` 로 `<div data-ux-key="ux.fortune_calendar.01.x" />` 를 렌더하고 찾는다. |
| V2 | 2·3·4·6·8·9·10 | integration | `support-dates-pairs.test.ts` 는 `FIXTURE_PAIRS.length === 17`·궁합 id 17개가 서로 다름(`m-fc-x`와 `m-fc-p01`~`m-fc-p16`)·2월 29일생 짝 정확히 1개(2000-02-29 일간 4 / 1996-02-29 일간 9)·날짜 표 7행의 순번이 `(JDN + 49) mod 60` 과 같음·2026-10-12 JDN 2461326·월요일을 단언한다. `support-groups.test.ts` 는 결과 넷의 생년월일·일간·축 값이 표와 같고 B·A 입력에서 75·45·100·91(종합 78)이 나오는 것을 본다. `support-purchases.test.ts` 는 다섯 상태의 칸 값을 본다. `support-forbidden.test.ts` 는 빈 사전에서 "조각 0개" 를 알리는 것을 본다. `support-stubs.test.ts`·`support-watch.test.ts`·`support-render.test.ts` 는 도우미가 선다는 것을 본다 | `corepack pnpm test integration_test/acceptance` 중 지원 모듈 확인 테스트(`env:` 접두)가 `FIXTURE_PAIRS` 길이 17·궁합 id 서로 다름·2월 29일생 짝 하나, 그룹 픽스처 B·A 축 점수 손계산(75·45·100·91, 종합 78)이 표와 같은 입력에서 나온다는 것(값을 계산하지 않고 입력 표만 확인한다), 날짜 기대값 표의 2026-10-12 JDN 2461326·월요일, 구매 seed 다섯 상태의 칸 값, 금지 목록 만들기가 빈 사전에서 "조각 0개" 를 알려 거짓 통과를 막는다는 것을 단언하고 통과한다. |
| V3 | 12 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/fortune-calendar-TASK-0a-r2` 가 종료 코드 0 이다. 래퍼가 도는 test 는 `--exclude '**/acceptance/**'` 라서 이 task 파일이 실행 목록에 들지 않는다. `git diff --name-only origin/feat/fortune-calendar-TASK-0a-r2` 의 `*.test.ts`·`*.test.tsx` 경로가 모두 `/acceptance/` 를 포함하는 것으로 확인한다 | `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. |
| V4 | 12 | static | `git diff --name-only origin/feat/fortune-calendar-TASK-0a-r2` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**`·`integration_test/acceptance/open-to-unlock/consent-record.test.ts` 와 이 문서(A13) 밖의 경로를 담지 않는다. consent-record 의 diff 가 두 줄뿐임을 PR 본문에 싣는다 | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 와 `integration_test/acceptance/open-to-unlock/consent-record.test.ts` 밖의 경로를 담지 않는다. 그 파일의 diff 가 비교 DB 를 고르는 줄뿐이라는 것을 PR 본문에 싣는다. |
| V4 | 1 | integration | CIC-0002 명령에서 TC-open-to-unlock-058 이 통과한다. open-to-unlock 통과 수를 batch 1 전후로 적는다(지금 198 통과·3 실패 / 고친 뒤 199 통과·2 실패 예상). TASK-0a 착수 커밋과의 비교는 판정 요약 「남은 위험」에 적었다(두 red 시험의 입력 파일이 에픽 root 와 같다) | 같은 CIC-0002 명령에서 TC-open-to-unlock-058 이 통과하고 open-to-unlock 인수 테스트 통과 수가 TASK-0a 착수 커밋과 같다. |

## 5. 리스크·트레이드오프

- 리스크 1: 058 고침 뒤에도 open-to-unlock 의 다른 두 시험이 red 다(A9). V4 의 "통과 수 같음" 이 못 지켜진 것처럼 읽힌다.
- 리스크 2: 파일 저장소의 기간 행 seed 는 TASK-3 이 채우기 전에는 확인되지 않는다(A6). 파일 구현으로 TC-fortune-calendar-008·017 을 돌리는 TASK-0b 가 이 도우미에 기대므로 TASK-3 머지 뒤 TASK-0b 쪽에서 처음 빨갛게 보일 수 있다.
- 리스크 3: `vi.mock` 키가 어긋나면 대체가 조용히 안 걸린다. 모든 대체를 `@/node_modules/...` 경로로 건다(A8). 안 걸렸으면 `env.test.ts` (a)가 서버 모듈 import 단계에서 실패해 바로 드러난다.
- 리스크 4: 승인 호출을 세는 자리(`fetchPayment`)는 `confirmPortonePayment` 를 거치는 경로에서만 센다. 개발용 어댑터(`PAYMENT_MODE=dev`)로 도는 `confirmPayment` 에서는 승인 호출 자체가 없다. TASK-0b 가 TC-fortune-calendar-017 (나)에서 이 점을 알고 쓰도록 `approval.ts` 머리 주석에 적는다.
- 리스크 5: `getNow()` 대체 시각이나 단계 표지 대체가 켜진 채 남으면 다음 시험이 앞 시험의 값을 이어받아 거짓 통과나 거짓 실패가 난다. baseline TC(025·050)는 `process.env.FORTUNE_CALENDAR_PHASES` 를 쓰므로 더 민감하다. `resetFortuneCalendar()` 가 시각·단계·저장소 보관값을 처음으로 돌리고 `afterEach` 로 쓰게 머리 주석에 적는다(open-to-unlock `resetSession` 과 같은 규율).
- 리스크 6: 날짜 도우미가 지역 시간 메서드를 쓰면 로컬(KST)에서는 맞고 CI(UTC)에서만 깨진다. batch 2 시험이 `withTimeZone` 으로 두 시간대에서 같은 값을 보인다.
- 리스크 7: TASK-0a 스텁 시그니처가 TASK-1 이후 바뀌면 지원 모듈이 깨진다. 지원 모듈은 apps/web 타입을 `import type` 으로만 가져오고 런타임 import 는 `sqliteD1`(A4)과 저장소 생성자로 한정한다.
- 리스크 8: `test/acceptance/fortune-calendar/support/shared.ts` 가 node 전용 모듈(`purchase-stores`·`module-mocks`·세션·sqlite·임시 저장소)을 다시 내보내면 jsdom 에서 `node:sqlite` import 로 깨진다. 다시 내보낼 모듈을 batch 12 에서 `dates`·`pairs`·`groups`·`purchases`(타입과 순수 seed)·`forbidden`·`render` 의 순수 부분으로 한정한다. react 는 루트에 없으므로 `React` 는 open-to-unlock `web-modules.ts` 의 것을 쓰고 JSX 시험 파일 머리에 classic pragma 두 줄을 둔다.
- 리스크 9: 이름 규칙. 지원 모듈 파일 이름에 `.test.` 를 넣지 않는다. 시험 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
- fan-in: 이 task 는 apps/web 의 export 를 바꾸지 않는다. 바꾸는 기존 파일은 시험 파일 하나(058)뿐이고 어디서도 import 되지 않는다. graphify skip 사유: worktree 에서 graphify MCP 가 차단되고(입력 지시) 신규 파일과 단독 시험 파일만 바꾼다.
- 대응: 각 리스크는 위 글의 batch 에서 막는다. 남은 미결 사안 한 행(파일 구현 기간 행)은 TASK-3 뒤에 닫는다. batch 1 은 단독 커밋이라 문제가 생기면 되돌리기 쉽다.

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
| 1 | V4 일부 충족 · integration integration_test/acceptance/open-to-unlock/consent-record.test.ts 1건 통과(고치기 전 red: purchases 칸 비교에 period_key·viewer_result_id 가 더해짐). diff 는 import 이름과 `latestDb` 두 줄 | skip: 기존 시험 한 파일 안의 변경이고 export 없음 | 고치기 전 커밋(base)에서 같은 시험이 red 였던 것이 되돌린 상태의 확인이다. 고친 뒤 green | 테스트: integration_test/acceptance/open-to-unlock/consent-record.test.ts ← V4 — 기존 TC-open-to-unlock-058 한 건의 비교 DB 만 바꿈. 시험 이름·단언은 그대로 |
| 2 | V2 충족(날짜·짝 몫) · integration integration_test/acceptance/fortune-calendar/support-dates-pairs.test.ts 12건 통과, 게이트 래퍼 green | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | 도우미 `julianDayNumber` 의 상수 32045 를 32044 로, `ymdAddDays` 에 -1ms 를 넣어 돌리자 12건 중 5건 red(JDN 2461327, 날짜 하루 어긋남, 생년월일 하루 어긋남). 되돌린 뒤 12건 green | 테스트: integration_test/acceptance/fortune-calendar/support-dates-pairs.test.ts ← V2 — 케이스 12개 / 경계값 3·단위 변환 4·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 4개는 픽스처 모양 확인)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(그룹 몫) · integration integration_test/acceptance/fortune-calendar/support-groups.test.ts 10건 통과, 게이트 래퍼 green | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | `subAxisValuesOf` 가 빠진 축 값을 던지는 줄을 `?? 0` 으로 바꿔 돌리자 10건 중 1건 red(던지지 않음). 되돌린 뒤 green | 테스트: integration_test/acceptance/fortune-calendar/support-groups.test.ts ← V2 — 케이스 10개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0 (나머지는 입력 표와 손계산 대조)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족(구매 seed 몫) · integration integration_test/acceptance/fortune-calendar/support-purchases.test.ts 14건 통과, 게이트 래퍼 green | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | `assertNoLiveDuplicate` 의 색인 포함 조건 `||` 를 `&&` 로 바꿔 돌리자 14건 중 2건 red(같은 기간 둘, 기간 키 없는 상품 둘이 거절되지 않음). 되돌린 뒤 14건 green | 테스트: integration_test/acceptance/fortune-calendar/support-purchases.test.ts ← V2 — 케이스 14개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 5·화면 동작 0 (나머지 5개는 상태별 칸 값 확인)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 일부 충족(g: 같은 seed 세 구현·중복 거절, 승인 호출 대체 값) · integration integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts 9건 통과, 게이트 래퍼 green. V1 의 a·b·c·e·f 는 batch 11, d 는 batch 12 몫이다. 파일 구현의 기간 행은 대역 저장소로만 확인(미결 사안 2) | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | (1) `createPurchaseWorlds` 의 `assertNoLiveDuplicate` 호출을 지우자 메모리 저장소만 고른 중복 seed 시험 1건 red(거절 없이 world 반환). (2) D1 seed 의 `payment_id` 를 null 대신 빈 문자열로 넣자 결제 확인 전 행 둘 시험 1건 red(UNIQUE constraint failed: purchases.payment_id). 둘 다 되돌린 뒤 9건 green | 테스트: integration_test/acceptance/fortune-calendar/support-purchase-stores.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 3·화면 동작 0 (나머지 3개는 세 구현 동등성과 정리 확인)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족(금지 목록 몫) · integration integration_test/acceptance/fortune-calendar/support-forbidden.test.ts 12건 통과, 게이트 래퍼 green | skip: apps/web 을 불러오지 않는 신규 시험 지원 파일만 추가 | 조각 0개 던지기 조건을 `< 0` 으로, 무료 문장 부분 문자열 빼기를 `===` 로 바꿔 돌리자 12건 중 3건 red(빈 사전·전부 무료 문장일 때 던지지 않음, 무료 문장 안 조각을 빼지 않음). 되돌린 뒤 12건 green | 테스트: integration_test/acceptance/fortune-calendar/support-forbidden.test.ts ← V2 — 케이스 12개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 4·화면 동작 0 (나머지 5개는 나누기·중복 제거와 원문·HTML·JSON 꼴 찾기 확인)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 일부 충족(대체 값 보관과 전달 몫) · integration 게이트 래퍼 green(test 5 항목 중 acceptance 제외 실행). 대체가 실제로 서는지는 batch 11 의 env.test.ts 가 확인한다. 래퍼의 typecheck 는 apps/web 프로젝트만 본다(integration_test 는 tsconfig 포함 경로 밖) | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | 미실행 — 값을 보관하고 전달할 뿐 판정이 없고 단독으로 도는 시험이 없다. 판별은 batch 11 에서 대체 값을 바꿔 red 를 봤다(batch 11 행). batch 11 시험이 holders.ts 를 고치게 했다: 메모리 저장소 생성자를 holders 가 불러오면 대체 대상 모듈과 대체 factory 가 서로 기다려 시험이 멈추므로(120초 넘게 출력 없음) 구매·그룹·열람 저장소 기본값을 만들지 않고 던지게 바꿨다. 이 수정은 batch 7 파일이다 | 테스트: 미작성 — 보관과 전달만 하는 지원 모듈이라 결함 종류 다섯에 드는 판정이 없다(실제 대체 동작은 batch 11 env.test.ts 가 V1 로 확인)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 충족(스텁 몫) · integration integration_test/acceptance/fortune-calendar/support-stubs.test.ts 7건 통과, 게이트 래퍼 green | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | `creatorDouble` 의 결과 id 를 호출 수와 무관한 `r-new-1` 로 고정하자 7건 중 1건 red(두 결과 id 가 같음). 되돌린 뒤 7건 green | 테스트: integration_test/acceptance/fortune-calendar/support-stubs.test.ts ← V2 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류 다섯 밖의 지원 도우미 동작 확인 7개: 호출 기록 3, 새 id·쿠키 꼴 2, 지우기 기록 1, 외부 호출 거부 1. 새 id 가 호출마다 다른지와 쿠키 꼴은 plan 이 판정이라 명시)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 충족(읽기 감시·호출 격리 몫) · integration integration_test/acceptance/fortune-calendar/support-watch.test.ts 7건 통과, 게이트 래퍼 green | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | `isolatedCase` 의 `watch.reset()` 을 지우자 7건 중 1건 red(앞 경우의 읽기 수 1 이 남음). 되돌린 뒤 7건 green | 테스트: integration_test/acceptance/fortune-calendar/support-watch.test.ts ← V2 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (판정 순서는 중복 seed 를 저장소를 끼우기 전에 던지는 1개. 나머지 6개는 호출 수·인자 기록과 경우마다 새 저장소 확인)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 충족(렌더 도우미 몫) · integration integration_test/acceptance/fortune-calendar/support-render.test.ts 7건 통과, 게이트 래퍼 green | skip: apps/web export 를 바꾸지 않고 신규 시험 지원 파일만 추가 | `areaTextByTitle` 의 제목 비교를 `trim() !==` 에서 부분 일치(`includes`)로 바꾸자 7건 중 1건 red(제목 일부만 같은 영역을 고름). 되돌린 뒤 7건 green | 테스트: integration_test/acceptance/fortune-calendar/support-render.test.ts ← V2 — 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (경계값은 제목 일부 일치와 앞뒤 공백. 나머지 5개는 문서 순서 읽기, 영역 가르기, params·searchParams 전달, 보호 경로 이름 거절 두 가지 확인)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 (a)(b)(c)(e)(f)(g) 충족 · integration integration_test/acceptance/fortune-calendar/env.test.ts 20건 통과, 게이트 래퍼 green. (a) server-only 대체 뒤 여섯 모듈 동적 import 가 함수를 냄 (b) useNow 시각이 getNow().toISOString() 으로 나옴 (c) useReleased 뒤 isPhaseReleased 세 단계 참 (e) weekly_views·work_groups·group_deep_kept_peers 칸 순서, purchases 마지막 두 칸, purchases_period_uq 유일 색인 (f) 임시 디렉터리가 dispose 뒤 없음 (g) 같은 seed 로 세 구현이 서고 중복 seed 거절. (d)는 batch 12 몫 | skip: apps/web export 를 바꾸지 않고 신규 시험 파일만 추가 | `getNow` 대체가 보관 시각을 안 읽고 `new Date(0)` 을 내게, `isPhaseReleased` 대체를 부정으로 바꾸자 20건 중 5건 red(시각·던지기·단계 열림·닫힘·reset 뒤 읽기). 되돌린 뒤 20건 green | 테스트: integration_test/acceptance/fortune-calendar/env.test.ts ← V1 — 케이스 20개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0 (단위 변환은 KST 오프셋 시각이 UTC 순간으로 나오는 1개. null 빈값은 시각·결제 요청기를 안 정하면 던지는 2개. 나머지 17개는 모듈 대체·세션 쿠키 일치·시험 DB 칸과 색인·임시 디렉터리·세 저장소 환경 확인이라 plan 이 V1 으로 배정)<br>테스트 이름: 제목 20개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 20개 = 케이스 20개, 모두 V 대응<br>모킹: 대체 협력자가 여럿이나 이 파일은 대체가 서는지 자체가 V1 의 관측점이라 상한 예외다 — server-only ← V1(a), now-source ← V1(b), release ← V1(c)<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1(d) 충족 · widget test/acceptance/fortune-calendar/env.test.tsx 6건 통과(RTL 로 `<div data-ux-key="ux.fortune_calendar.01.x" />` 렌더·찾기·cleanup 뒤 사라짐, shared.ts 로 가져온 지원 모듈 jsdom import). V3 충족 · static 게이트 래퍼 green(test 는 `--exclude '**/acceptance/**'`)이고 `git diff --name-only origin/feat/fortune-calendar-TASK-0a-r2` 의 `*.test.ts`·`*.test.tsx` 경로가 모두 `/acceptance/` 를 포함한다. V4 충족 · static 경로 점검: diff 경로가 test/acceptance/fortune-calendar/**·integration_test/acceptance/fortune-calendar/**·consent-record.test.ts 와 이 문서뿐이다. CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 54 파일 305건 중 303 통과·2 실패이고 실패 둘은 open-to-unlock support-ux-copy·support-ux-registry(이 task 와 무관, 미결 사안 1)이며 TC-open-to-unlock-058 은 통과 | skip: apps/web export 를 바꾸지 않고 신규 시험 파일만 추가 | `shared.ts` 에서 pairs 다시 내보내기를 빼자 6건 중 1건 red(FIXTURE_PAIRS 가 undefined). 되돌린 뒤 6건 green | 테스트: test/acceptance/fortune-calendar/env.test.tsx ← V1(d) — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (null 빈값은 jsdom 에서 빈 사전이 조각 0개를 알리는 1개. 나머지 5개는 렌더·cleanup, 짝 픽스처·요일 import, Key 읽기, fetch 바꿔 끼우기 환경 확인이라 plan 이 V1 으로 배정)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 확인한 사실(계획 단계): `sqliteD1()` 은 `apps/web/lib/__tests__/sqliteD1.ts` 66행 `sqliteD1UpTo()` 는 같은 파일 74행 `tableColumns()` 는 85행이다. open-to-unlock 의 `createRecordingD1()` 은 `integration_test/acceptance/open-to-unlock/support/sqlite.ts` 에 있다. consent-record 의 비교 DB 고르는 줄은 38행이고 39행이 `sqliteD1UpTo(4)` 다. 058 은 지금 red 다.
- 지원 모듈 export 이름(구현할 때 이 이름을 쓴다): `dates.ts` 는 `ymdAddDays`·`julianDayNumber`·`weekdayOf`·`kstAt`·`DAY_TABLE`. `pairs.ts` 는 `PAIR_X`·`PAIR_X_Y`·`FIXTURE_PAIRS`·`fixturePairSource`. `groups.ts` 는 `GROUP_RESULTS`·`GROUP_IDS`·`GROUP_PEER_NO`·`GROUP_CREATED_AT`·`subAxisValuesOf`. `purchases.ts` 는 `purchaseSeed`·`PERIOD_DEFAULTS`·`assertNoLiveDuplicate`. `purchase-stores.ts` 는 `createPurchaseWorlds`·`eachStore`. `approval.ts` 는 `countingApprovalModule`·`countingCanceller`. `forbidden.ts` 는 `buildPeriodForbidden`·`leakedIn`. `holders.ts` 와 `module-mocks.ts` 는 `useNow`·`useReleased`·`usePurchases`·`useGroups`·`useWeeklyViews`·`useCreator`·`useRequester`·`usePersons`·`resetFortuneCalendar`·`nextHeadersFortuneModule`. `stubs.ts` 는 `countingRequester`·`creatorDouble`·`blockFetch`. `read-watch.ts` 는 `watchDeepReads`·`isolatedCase`. `render.ts` 는 `renderGuarded`·`uxKeysInOrder`·`areaTextByTitle`.
- 결제 승인 호출을 세는 자리: `confirmPortonePayment`(`apps/web/lib/payment/confirm.ts` 42행)가 `fetchPayment`(`lib/payment/portoneClient.ts` 11행)를 부르고 이 함수가 `https://api.portone.io/payments/<id>` 를 `fetch` 한다. 대체 값은 `fetchPayment` 호출 수와 `paymentId` 를 세고 시험이 정한 결과(`{ ok: true, payment }` 또는 `{ ok: false, retryable }`)를 돌려준다.
- 환불 취소 포트 대역은 새로 만들지 않는다. open-to-unlock `support/stubs.ts` 의 `countingCanceller` 를 다시 내보낸다.
- 이 문서가 읽은 입력 밖 파일은 TASK-0a 구현 문서(형식 참조)와 스텁 파일과 open-to-unlock 지원 모듈이다. 다른 task 파일과 `tasks/INDEX.md` 는 읽지 않았다.
- 6절은 워커가 채운다.
