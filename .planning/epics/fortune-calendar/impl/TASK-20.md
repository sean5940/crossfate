<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-27
last-reviewed: 2026-10-27
status: draft
epic-key: fortune-calendar
task-id: TASK-20
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-20.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-20 Q-fortune-calendar-58 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-017·055·075 가 세 상품 `confirmPayment` 의 `redirectTo` 를 보게 고친다

## 판정 요약

- 만드는 것: 인수 테스트 세 개(TC-017 (나), TC-055 (마), TC-075 (가))가 서버 액션 `confirmPayment` 의 성공 반환값 `{ redirectTo }` 를 복귀 주소 함수(`periodConfirmRedirect`·`periodReturnPath`)와 견주게 고친다. 공통 도우미는 새 파일 `support/b26-confirm-redirect.ts` 하나에 모은다. 기존 `support/approval.ts` 는 건드리지 않는다.
- 지금 판정할 것: 없음. 다만 근거 없이 기본값으로 정한 것이 둘 있다. (1) 승인 대역이 돌려줄 결제 `customData` 를 기존 017 도우미와 같은 `{ p, t }` 두 칸으로만 만든다(ADR-0006 사본에 `customData` 문구가 없다). (2) `periodConfirmRedirect` 는 epic root 에 export 가 없어(`products.ts` 에 `periodReturnPath` 만 있다) 정적 import 대신 동적 import 로 부른다.
- 남은 위험: 그룹 상세의 `confirmPayment` 가 구매자(viewer)를 구매 행에서 읽는지 쿠키에서 읽는지 사본으로 알 수 없다. 둘 다 맞게 세션을 `r-b` 소유 쿠키로 둔다. TASK-7·16·17 구현이 `customData` 에 다른 칸을 요구하면 그 task 에서 도우미 한 곳만 고친다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 이 task 는 QA 역할이라 `apps/web/**` 함수 본문을 읽지 않았다. 입력은 테스트 계획 사본(`context/TASK-0b.md` 017·055·075·5절·N절 4·16)과 시그니처 사본(`context/TASK-0a.md` 3.2)과 기존 테스트와 `support/` 도우미다. 확인한 것은 `products.ts` 에 `periodReturnPath` export 가 있고 `periodConfirmRedirect` 는 아직 없다는 사실 하나다(export 이름 검색).
- A2: 테스트 계획 원문이 사본과 다르면 원문이 이긴다(task 3절). 아래 기대값은 사본 원문 문장을 그대로 옮겼다.
  - 017 (나): "첫 `confirmPayment` 의 반환값은 `{}` 가 아니라 키가 `redirectTo` 하나인 객체이고 그 값이 `/ko/match/m-fc-x?paid=week:2026-10-12` 다(산 주가 지금 주라 `week` 인자가 없다). 같은 시각·같은 행으로 부른 `periodConfirmRedirect({ purchase, locale: 'ko', now })` 와 `periodReturnPath` 의 값과 같다. 그 값은 `/` 로 시작하고 `//`·스킴·호스트가 없으며 1절 본문 금지 목록 문자열과 픽스처 생년월일(숫자 꼴)이 없다. 둘째 `confirmPayment`(`already_settled`)의 반환값은 기존 결제 실패 길의 꼴이고 `redirectTo` 키가 없다."
  - 055 (마): "새 저장소에서 (가)~(다)의 시작을 다시 하고 확인을 `confirmPeriodPayment` 대신 기존 서버 액션 `confirmPayment` 로 같은 확인 시각에 한다. 반환값의 `redirectTo` 인자로 페이지를 렌더한다." 그리고 "세 반환값이 모두 키가 `redirectTo` 하나인 객체이고 값이 차례로 (가)·(나)·(다)의 복귀 주소와 글자 그대로 같으며 같은 행으로 부른 `periodConfirmRedirect` 값과도 같다. 그 인자로 렌더한 페이지가 (가)·(나)의 인자 렌더와 같은 자리에 같은 `paid_notice` 를 하나 보인다."
  - 075 (가): "새 저장소에서 같은 차례(시작 → A 가 지움)를 다시 만들어 확인을 기존 서버 액션 `confirmPayment` 로 하고 반환값을 기록한다." 그리고 "`periodConfirmRedirect` 값과 `confirmPayment` 반환값의 `redirectTo` 가 모두 같은 복귀 주소 `/ko/result/r-b?paid=kept:G1:2027` 이고 반환값에 다른 키가 없다."
- A3: red-first 는 TASK-7 머지 전 epic root 에서 잰다. 이 시점에는 시작 함수 스텁이 먼저 단언에 걸리므로 세 TC 는 새 단언에 닿기 전에 이미 assertion 으로 빨갛다. 새 단언에 닿는 경우를 위해 모든 호출을 `settle` 로 감싸 던짐을 글자(`describeThrown`)로 받아 기대값과 다르게 비교한다. `periodConfirmRedirect` 가 없어도 "함수 없음" 글자로 비교돼 `TypeError` 가 새지 않는다.
- A4: 서버 액션 안의 현재 시각은 두 곳에서 맞춘다. `useNow(at)`(module-mocks 의 now-source 대체)와 `vi.useFakeTimers({ toFake: ["Date"] })` 에 `vi.setSystemTime(at)`(055 (라)가 이미 쓰는 방식)이다. 호출이 끝나면 `finally` 로 `vi.useRealTimers()` 를 부른다.
- A5: 승인 대역은 017 이 이미 쓰는 `countingApprovalModule` 을 세 파일이 같은 줄로 복사해 쓴다(`support/approval.ts` 머리 주석의 복사용 줄). 포트원 설정(`vi.stubEnv`)을 켜 승인 호출을 타게 하는 방식도 017 과 같다. 그래서 `stubPortoneEnv`·`paidPaymentOf` 를 017 에서 새 도우미 파일로 옮긴다.
- A6: 결제 화면 클라이언트의 `window.location.assign` 이동 widget TC 는 N절 4 가 심볼이 적힐 때까지 두지 않기로 했으므로 만들지 않는다(task 2절 제외).

## 2. 영향 파일

모든 경로는 Read·Glob 으로 실재를 확인했다(신규 파일은 폴더 실재).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts` | 수정 | TC-017 (나) 서버 액션 첫 호출 단언(217행 `toEqual({})`)을 `{ redirectTo }` 단언으로 바꾸고 둘째 호출에 `redirectTo` 키 없음 단언을 더한다. `stubPortoneEnv`·`paidPayment` 는 도우미로 옮긴다 | read |
| `integration_test/acceptance/fortune-calendar/support/b26-confirm-redirect.ts` | 신규 | 세 파일이 함께 쓰는 서버 액션 확인 도우미(`confirmViaAction`·`redirectOfRow`·`redirectShapeProblems`·`stubPortoneEnv`·`paidPaymentOf`). `b21-kept.ts` 처럼 apps/web 모듈을 불러도 되는 b-시리즈 자리 | read |
| `integration_test/acceptance/fortune-calendar/period-return-notice.test.ts` | 수정 | TC-055 (마) 추가. 승인 대역 `vi.mock` 줄과 `afterEach` 의 `vi.unstubAllEnvs()` 를 더한다 | read |
| `integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts` | 수정 | TC-075 (가)에 `periodConfirmRedirect` 값 단언과 새 저장소 `confirmPayment` 반환값 단언을 더한다. 승인 대역 `vi.mock` 줄을 더한다 | read |
| `integration_test/acceptance/fortune-calendar/support/approval.ts` | 읽기만(수정 없음) | `countingApprovalModule`·`CountingApproval` 타입을 import 한다. 고칠 일이 생기면 이 task 가 아니라 blocker 로 돌린다 | read |

**손대지 말 것**: TC-017 (가)·(다)·(라)와 (나)의 precheck·확인·승인 호출 수 단언, TC-055 (가)~(라), TC-075 (나)~(라), `support-*.test.ts` 도우미 시험, `lotto-copy-ban.test.ts` 의 `@/app/actions` 모듈 대체, `apps/web/**`, `vitest.config.ts`, `scripts/**`, CI 설정, open-to-unlock 인수 테스트.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 도우미 신설과 TC-017 (나) 가 `redirectTo` 를 본다 | `support/b26-confirm-redirect.ts`(신규), `week-duplicate-start.test.ts` | `corepack pnpm test integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts` 가 import·수집 오류 없이 assertion 실패. 실패 줄이 `redirectTo` 단언이 아니면 어느 단언에서 걸렸는지 기록. 변경 약 90줄 |
| 2 | TC-055 (마)·TC-075 (가) 가 `redirectTo` 를 본다 | `period-return-notice.test.ts`, `kept-after-leave-unconfirmed.test.ts` | 두 파일 실행이 assertion 실패. 변경 약 110줄 |

batch 1 도우미 내용(요지):

- `stubPortoneEnv()`: 017 의 같은 이름 함수를 옮긴다(값은 모두 시험용).
- `paidPaymentOf({ purchaseId, product, targetId, paidAt })`: 017 `paidPayment` 를 일반화한다. `amount` 1000, `customData: JSON.stringify({ p: product, t: targetId })`.
- `confirmViaAction(actions, approval, { purchaseId, product, targetId, at })`: `useNow(at)` 와 Date 고정과 `approval.setResult(paidPaymentOf(...))` 를 하고 `actions.confirmPayment({ paymentId, productId, targetId, locale: "ko" })` 를 `settle` 로 부른다. `{ ok, value|thrown }` 를 돌려주고 `finally` 로 `vi.useRealTimers()` 를 부른다.
- `redirectOfRow(purchase, now, groups?)`: `await import("@/server/fortune-calendar/products")` 에서 `periodConfirmRedirect` 를 찾아 `settle` 로 부른다. 함수가 없으면 `"periodConfirmRedirect 없음"` 글자를 돌려주고 던지면 `describeThrown` 글자를 돌려준다(항상 string).
- `redirectShapeProblems(value, forbidden)`: 값이 `/` 로 시작하는지 `//` 가 없는지 스킴(`^[a-z]+:`)·호스트가 없는지를 본다. `leakedIn(forbidden, value)` 가 빈 배열인지와 생년월일 숫자 꼴(`1995-03-04`·`19950304`·`1997-11-28`·`19971128`)이 없는지도 본다. 문제 목록을 돌려주며 빈 배열이면 통과다. 호출 전 대조군으로 `leakedIn(forbidden, "<금지 조각 하나>")` 가 비어 있지 않음을 한 번 단언해 거짓 통과를 막는다.

batch 1 TC-017 (나) 수정 요지(`week-duplicate-start.test.ts` 215~219행 부근):

- `confirmFirst`·`confirmSecond` 를 `confirmViaAction` 으로 바꾼다. 기준 시각은 첫째 10:01:00 KST, 둘째 10:01:30 KST, 폼 칸 `locale: "ko"`(원문 동작).
- 217행 `toEqual({})` 를 지우고 다음 단언을 둔다. 첫 반환값의 키가 `["redirectTo"]`. `redirectTo` 가 `/ko/match/m-fc-x?paid=week:2026-10-12`. `redirectOfRow(확인된 행, 10:01:00)` 값과 같음. `periodReturnPath({ product: "week-deep", subjectId: "m-fc-x", locale: "ko", periodKey: WEEK, now: 10:01:00 })`(동적 import 던지면 글자) 값과 같음. `redirectShapeProblems(..., weekForbidden(PAIR_X.matchId, PAIR_X.pair, WEEK))` 가 `[]`.
- 둘째 반환값은 218행 기존 단언(돌아왔다)을 그대로 두고 `"redirectTo" in 값` 이 거짓임을 새 줄로 단언한다.
- 승인 호출 수(219행 `toBe(1)`)·행 수·취소 포트 단언은 그대로 둔다. 새 단언은 모두 219행 앞에 두어 기존 줄 순서를 바꾸지 않는다.

batch 2 TC-055 (마) 수정 요지:

- 파일 머리에 017 과 같은 `approval` hoisted 와 `vi.mock("@/lib/payment/portoneClient", ...)` 줄을 복사한다. `afterEach` 에 `vi.unstubAllEnvs()` 한 줄을 더한다(기존 `resetFortuneCalendar` 호출은 그대로 두고 함수로 감싼다).
- (라) 블록 뒤 마지막 `expect` 다음에 (마) 블록을 둔다. 새 저장소 셋(주·해·그룹)을 `prepareStores`·`createMemoryGroupStore` 로 다시 만들어 `startPeriodPurchase` 로 같은 시각에 시작한다. 확인은 `confirmViaAction`(확인 시각 2026-10-19 00:00:30, 2027-01-01 00:00:30, 그룹도 2027-01-01 00:00:30)으로 한다. 그룹은 `useSession` 을 `r-b` 소유 쿠키로 둔다.
- 세 반환값의 키가 `["redirectTo"]` 이고 값이 (가)·(나)·(다)에서 얻은 `week.path`·`year.path`·`group.path` 와 같으며 `redirectOfRow` 값과도 같음을 단언한다. 반환값의 인자로 `renderMatchPage`·`renderResultPage` 를 렌더해 (가)·(나)의 인자 렌더 결과(`paidTexts`·`paidPrevious`·`paidRole`·`countKey`)와 같은지 견준다. 그룹은 원문 (마)가 렌더를 (가)·(나)만 요구하므로 값 견줌까지만 한다.
- `redirectTo` 문자열에서 `?` 뒤 쿼리를 `URLSearchParams` 로 읽어 렌더 인자로 쓴다. 쿼리를 읽지 못하면 빈 인자로 렌더해 단언이 실패하게 한다.

batch 2 TC-075 (가) 수정 요지:

- 파일 머리에 `approval` mock 줄을 복사한다.
- 172행(`paidRender` 직전)에서 `purchaseB` 행을 `world.purchases.findById` 로 읽어 `redirectOfRow(row, START, { groups: world.groups })` 값이 복귀 주소와 같음을 단언한다(170행 `returnPath` 단언은 그대로).
- 새 저장소 `redirectWorld = setupKeptWorld(watch, { groups: [{ groupId: G1, members: ["A","B","C"] }], now: START })` 에서 `startGroupDeep`, A 의 `groups-delete`, `confirmViaAction`(기준 시각 `START`) 차례로 만든다. 반환값 키가 `["redirectTo"]` 이고 값이 `/ko/result/r-b?paid=kept:${G1}:2027` 이며 `redirectOfRow` 값과 같다고 단언한다. (라)의 `refundWorld` 와 달리 `confirmGroupDeep` 은 부르지 않는다(확인을 서버 액션이 한다).
- 이 블록 앞에서 `stubPortoneEnv()` 를 부르고 `afterEach` 에 `vi.unstubAllEnvs()` 를 더한다. 새 저장소 블록은 (가) 블록 끝(`recordB` 계산 뒤)에 두고 `setupKeptWorld` 가 바꾼 전역 저장소는 (나) 시작 전에 `usePurchases(world.purchases)`·`useGroups(world.groups)` 로 되돌린다.

## 4. 검증 매핑

<!-- style-exempt: 아래 마지막 열은 task V 원문 인용 -->

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 TASK-7 머지 전 epic root 위에서 이 task 의 고침을 얹어 돌린다. import·수집·변환 오류 0건, TC-017·055·075 가 `AssertionError` 로 실패, `baseline: green` 이 없어 green 은 받지 않는다. vitest 요약과 세 TC 실패 줄을 PR 본문에 싣고 017 실패 줄이 `redirectTo` 단언인지 적는다(앞 단계에서 먼저 걸리면 그 사실도 적는다) | red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 task 의 착수 커밋(TASK-7 머지 전 epic root) 위에서 이 task 의 고침을 얹어 돌리면 모듈 import·수집·변환 오류가 0건이고, TC-fortune-calendar-017·055·075 가 실패하며 그 사유가 assertion 실패(`AssertionError`·`expect` 불일치)다. 승인된 테스트 계획은 세 TC 에 `baseline: green` 을 달지 않았으므로 green 은 받지 않는다. vitest 요약과 세 TC 의 실패 줄을 PR 본문에 싣고, TC-fortune-calendar-017 의 실패 줄이 `redirectTo` 단언임을 적는다. <!-- style-exempt: V 원문 인용 --> |
| V2 | 1, 2 | static | 세 파일에 `rg -n "redirectTo\|periodConfirmRedirect\|toEqual\(\{\}\)"` 를 돌린 결과를 PR 본문에 싣는다. 세 파일 모두 `redirectTo`·`periodConfirmRedirect` 견줌이 있고 017 의 서버 액션 첫 호출 `toEqual({})` 가 0줄이며 둘째 호출 `redirectTo` 키 없음 단언이 있고 TC-ID 앞머리가 그대로다 | `rg -n "redirectTo\|periodConfirmRedirect\|toEqual\(\{\}\)" integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts integration_test/acceptance/fortune-calendar/period-return-notice.test.ts integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts` 결과를 PR 본문에 싣고, 세 파일 모두에 `redirectTo` 와 `periodConfirmRedirect` 견줌이 있으며 `week-duplicate-start.test.ts` 의 서버 액션 첫 호출에 대한 `toEqual({})` 가 0줄이다. 둘째 호출의 `redirectTo` 키 없음 단언이 있다. 테스트 이름 앞머리 TC-ID 는 그대로다. <!-- style-exempt: V 원문 인용 --> |
| V3 | 1, 2 | static | `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/` 를 읽어 017 (나) 서버 액션 부분과 055 새 (마)와 075 (가) 부분과 도우미 밖의 변경 줄이 0인지 본다. A2 의 원문 문장과 고친 단언을 한 줄씩 견준 대조표를 PR 본문에 싣는다 | `git diff epic/fortune-calendar -- integration_test/acceptance/fortune-calendar/` 가 TC-fortune-calendar-017 (나)의 서버 액션 부분, TC-fortune-calendar-055 의 새 (마), TC-fortune-calendar-075 (가)의 `periodConfirmRedirect`·서버 액션 부분(과 그 도우미)만 바꾸고 각 TC 의 다른 동작 단언 줄 변경이 0이다. 바뀐 원문의 문장과 고친 단언을 한 줄씩 견준 대조표를 PR 본문에 싣는다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 1, 2 | static | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖 경로를 담지 않는다. 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 한 줄이 install·test(acceptance 제외)·typecheck·lint·build 를 돈다. 같은 CIC-0002 실행의 통과 TC 수가 착수 커밋 대비 줄지 않음을 PR 본문에 나란히 싣는다 | `git diff --name-only epic/fortune-calendar` 가 `test/acceptance/fortune-calendar/**`·`integration_test/acceptance/fortune-calendar/**` 밖의 경로를 담지 않는다. `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 `acceptance` 가 든 경로가 0개이고 종료 코드 0 이며, `corepack pnpm typecheck` 가 종료 코드 0 이다. 같은 CIC-0002 실행에서 이 task 가 손대기 전 green 이던 TC 수가 줄지 않는다(착수 커밋과 이 task 머리의 통과 TC 목록을 PR 본문에 나란히 싣는다). <!-- style-exempt: V 원문 인용 --> |

배정 점검: V1 은 vitest 로 기계가 받는다(integration). V2~V4 는 task 가 `[static]` 으로 적었고 명령으로 받는다. `apps/web/tsconfig.json` 의 include 에 `integration_test` 가 없어 typecheck 는 이 파일들의 타입을 보지 않는다. 그래서 타입 위생은 V4 가 못 지키며 비 assertion 오류는 V1 의 수집 오류 0건 확인이 지킨다.

## 5. 리스크·트레이드오프

- 리스크 1(오라클이 구현과 함께 틀림): `periodConfirmRedirect` 값과 `redirectTo` 를 견주는 것만으로는 둘이 같은 버그를 가질 수 있다. 대응: 모든 TC 가 글자 그대로의 기대 주소(`/ko/match/m-fc-x?paid=week:2026-10-12`·`/ko/result/r-b?paid=kept:G1:2027`)와 기존 `periodReturnPath` 기대값(055 (가)~(다) 문자열)도 함께 견준다.
- 리스크 2(red-first 가 `redirectTo` 단언에 닿지 않음): epic root 에서 시작 스텁이 앞 단언에 먼저 걸려 새 단언이 실행조차 안 될 수 있다. 대응: V1 은 사유가 assertion 실패이기만 하면 충족된다. 새 단언이 실제로 실행되는지는 TASK-7 머지 뒤 green 이 확인한다. PR 본문에 새 단언까지 닿았는지 한 줄 적는다.
- 리스크 3(전역 상태 오염): 075 에서 새 저장소를 만들면 `setupKeptWorld` 가 모듈 전역(`usePurchases` 등)을 갈아 끼운다. 대응: 새 저장소 블록을 (가) 블록의 맨 끝에 두고 끝나면 이전 `world` 의 저장소를 다시 건다. 가능하면 새 블록을 `try/finally` 로 감싸 `dispose` 한다.
- 리스크 4(Date 고정 누수): `vi.useFakeTimers` 를 켠 채 `await` 하다 던지면 시계가 안 돌아온다. 대응: `confirmViaAction` 이 `finally` 에서 `vi.useRealTimers()` 를 부른다.
- 리스크 5(그룹 구매자 판별): 그룹 `confirmPayment` 가 쿠키를 보는지 행을 보는지 모른다. 대응: 055·075 모두 쿠키를 `r-b` 소유 쿠키로 두고 행도 `r-b` 로 시작한다. 구현이 다른 값을 요구하면 TASK-7 green 때 드러나므로 도우미 한 곳만 고친다.
- 공용 심볼 fan-in: 이 task 는 apps/web 의 export 를 수정하지 않는다. 새 도우미 `b26-confirm-redirect.ts` 는 신규 파일이고 호출처는 이 task 의 세 테스트뿐이다. 기존 `support/approval.ts` 는 수정하지 않는다. graphify skip 사유: 변경이 신규 파일과 테스트 파일뿐이라 internal·신규 파일뿐 조건에 든다.
- 트레이드오프: 도우미를 `approval.ts` 가 아니라 새 파일에 둔다. `approval.ts` 는 apps/web 을 런타임으로 불러오지 않는다고 머리 주석에 약속하는데 `redirectOfRow` 가 동적 import 를 하기 때문이다. 대신 도우미 파일이 하나 늘어난다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(017 측정) 충족 · integration `corepack pnpm test integration_test/acceptance/fortune-calendar/week-duplicate-start.test.ts`: import·수집 오류 없이 AssertionError 가 나고 실패 줄은 `[memory] (나) 서버 액션 첫 호출 반환값의 키: expected [ 'error' ] to deeply equal [ 'redirectTo' ]`(redirectTo 단언). V2(week-duplicate-start 부분) 충족 · 첫 호출 `toEqual({})` 제거 후 둘째 호출 `redirectTo` 키 없음 단언 추가 · static. V3(017 부분) 충족 · 서버 액션 부분과 도우미 밖 단언 줄 변경 0. V4 경로 조건 충족 · 변경 경로가 `integration_test/acceptance/fortune-calendar/**` 와 이 문서뿐이며 `GATE_VERIFY_RESULT=green`. 가정: `customData` 는 `{ p: product, t: targetId }` 두 칸. `periodConfirmRedirect` 는 동적 import. 첫 호출 단언 앞에 확인된 행을 읽는 조회 한 줄을 둠(읽기 전용) | skip: 신규 파일과 테스트 파일만 바꿔 apps/web export 변경 없음 | 안 돌림: 구현 변경 없이 red 로 잰 것이 곧 판별이며 정방향 green 은 TASK-7 머지 뒤에 확인 | 테스트: week-duplicate-start.test.ts ← V1 — 케이스 1개(TC-017 기존 시나리오에 단언 추가) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(055·075 측정) 충족 · integration `corepack pnpm test integration_test/acceptance/fortune-calendar/period-return-notice.test.ts integration_test/acceptance/fortune-calendar/kept-after-leave-unconfirmed.test.ts`: import·수집 오류 없이 AssertionError 둘. 055 첫 실패 줄 `(가) 이번 주 상세 시작과 확인: expected { started: 'started', …(5) } to deeply equal { started: 'started', …(5) }`(path 가 빈 문자열), 075 첫 실패 줄 `메시지 상수가 정본 문구와 다름: expected { title: '', …(8) } to deeply equal { title: '2027년 내 기준 그룹 상세', …(8) }`. 둘 다 이 batch 이전 단언에서 먼저 걸려 새 `redirectTo` 단언에는 닿지 않음(두 TC 는 이 batch 전에도 같은 단언에서 red). V2(055·075 부분) 충족 · 두 파일에 `redirectTo`·`periodConfirmRedirect` 견줌 추가 · static. V3(055·075 부분) 충족 · 055 새 (마)와 075 (가)의 `periodConfirmRedirect`·서버 액션 블록만 추가, 다른 동작 단언 줄 변경 0(055 `afterEach` 를 함수로 감싼 것은 계획 3절 그대로). V4 경로 조건 충족 · `gate_verify.sh` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`. 가정: 그룹 확인 때 075 는 세션을 B 쿠키로 둠(055 (마) 그룹은 (다)와 같은 SESSION_O 유지). `periodConfirmRedirect` 둘째 인자 `{ groups }` 는 ADR 시그니처대로이며 batch 1 도우미(`redirectOfRow`)가 `groups` 를 첫 인자에 섞던 것을 둘째 인자로 고침(017 은 `groups` 를 안 넘겨 영향 없음) | skip: 신규 파일과 테스트 파일만 바꿔 apps/web export 변경 없음 | 안 돌림: 구현 변경 없이 red 로 잰 것이 곧 판별이며 정방향 green 은 TASK-7 머지 뒤에 확인 | 테스트: period-return-notice.test.ts, kept-after-leave-unconfirmed.test.ts ← V1 — 케이스 2개(TC-055·075 기존 시나리오에 (마)·(가) 단언 추가) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 마무리 | V1 충족 · `corepack pnpm test test/acceptance integration_test/acceptance` 를 머리(1e79e74)와 착수 커밋(11bc9f2, 따로 만든 detach worktree)에서 돌림. 둘 다 405건 중 통과 342·실패 63, 모듈 import·수집 오류 0, 모든 실패가 AssertionError. 017 실패 줄 `[memory] (나) 서버 액션 첫 호출 반환값의 키: expected [ 'error' ] to deeply equal [ 'redirectTo' ]`. V2 충족 · 세 파일 `redirectTo\|periodConfirmRedirect\|toEqual\(\{\}\)` 일치 수 017 7·055 12·075 4, 017 의 `toEqual({})` 0줄. V4 충족 · 두 실행의 실패 TC 목록이 같아 통과 TC 가 줄지 않음. 메인이 017 (나) 둘째 호출에 원문 「기존 결제 실패 길의 꼴」 단언(`error` 가 문자열)을 한 줄 더함. 실패 꼴은 사본에 글자로 없어 지금 서버 액션 실패 반환(`{ error }`)을 따른 가정 | skip: 테스트 파일만 바꿈 | 안 돌림: 위와 같음 | 테스트: week-duplicate-start.test.ts ← V1 — 케이스 0개 추가(기존 TC-017 (나)에 단언 한 줄) |

## N. Notes

- 서버 액션 반환 꼴 근거: `context/TASK-0a.md` 3.2 `confirmPayment` 주석. 세 상품이고 `confirmPeriodPayment` 가 settled 면 반환값은 `{ redirectTo: string }` 이고 그 밖의 결과는 기존 반환 꼴 그대로이며 `redirectTo` 가 없다. luck-deep·match-deep 은 지금 반환값 그대로다.
- 결제 화면 클라이언트 `window.location.assign` widget TC 는 테스트 계획 N절 4 에 따라 6절에 컴포넌트 심볼이 적힌 뒤 TC-fortune-calendar-006 옆에 더한다. 이 task 범위 밖이다.
- UI 명세 표: 없음(테스트만 고치는 QA task이고 화면 변경이 없다).
