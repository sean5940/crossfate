<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: fortune-calendar
task-id: TASK-16
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-16.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-16 그룹 페이지의 내 기준 그룹 상세 자리를 축 부분과 요령 부분으로 판정해 붙이고 지난해 요령·그룹 상세 결제 화면·결제 복귀의 그룹 갈래를 둔다

## 판정 요약

- 만드는 것: UI task 다. 그룹 페이지 07의 상세 자리와 그룹 상세 결제 화면 08을 그린다. 스텁인 `getGroupDeepView`·`getGroupTipsView` 를 UXDR-0008 2절 표대로 채운다. `getGroupView` 의 `deep`·`pastYears`·`selected`·`paid` 칸도 채운다. 그룹 페이지에 `GroupDeepArea`·`PastPeriodList`·`GroupTipsArea` 를 붙인다. 그룹 상세 결제 화면 route(`/group/<id>/checkout`)를 새로 만들고 noindex 를 `generateMetadata` 로 낸다. `periodConfirmRedirect` 에 group-deep 갈래를 붙인다. 이 갈래가 `isCurrentMember` 로 `groupStillMember` 를 정한다. 그러면 결제 복귀 route 의 303 과 서버 액션 `confirmPayment` 의 `redirectTo` 가 같은 값을 쓴다. 컴포넌트(TASK-14)와 결제 블록·복귀 함수(TASK-7)는 이미 있어 그 위에 얹는다.
- 지금 판정할 것: 아래 J1~J7. 무인 경로라 가장 관습적인 쪽으로 정했다. 틀렸으면 해당 줄만 바꾼다. task V·brief 와 다르게 가는 결정은 J1 하나다.
  - J1(brief 와 다르게 가는 결정). 동료가 0명이고 산 구매가 있으면 열기 전 구매뿐이어도 `all_left` 로 한다. 출처는 ADR-0007 2절(`context/TASK-0a.md` 143행 "열기 전 구매만 있어도 같다")과 task V5 의 "동료 0명·산 구매 있음" 행이다. brief 5.7 의 `empty` 절은 "지금 해 구매가 열기 전이면 그 열기 전 자리만 보인다(locked 꼴)" 라고 적어 서로 어긋난다. 열기 전 자리를 그리면 열어보기 버튼이 보여 동료 없는 자리를 열 수 있다. 열면 환불 길이 닫힌다. `resolveGroupDeepOpen` 은 같은 경우를 409 로 막으므로 ADR 쪽을 따른다.
  - J2. 그룹 페이지 안 배치는 brief 5.7 `default` 절의 나열 순서를 따른다. 제목 → 나 표시 → 간단판 목록 → 내 기준 그룹 상세 자리 → 지난해 목록 → 고른 지난해 요령 자리 → 초대 링크 → 나가기·지우기 순이다. brief 는 상세 자리와 초대 링크의 앞뒤를 못 박지 않았고 07 인수 시험도 앞뒤를 보지 않는다. 지난해 목록은 상세 자리 바로 아래이고 고른 해 자리는 목록 바로 아래다(5.7 `history` 절).
  - J3. `paid` 표지(`?paid=group:YYYY`)는 그 해의 자리가 `not_bought` 가 아닐 때만 살린다(`result-year-view.ts` 의 `paidOf` 와 같은 규칙). `kept:` 표지와 꼴이 틀린 값은 그룹 페이지에서 버린다. 산 해가 지금 해면 `GroupDeepArea` 가 결제 확인 문구를 그린다. 고른 지난해면 `GroupTipsArea` 가 그린다.
  - J4. `?year=` 는 그 해가 이 멤버 기준 `pastYears` 에 있을 때만 받는다. 지금 해·사지 않은 해·꼴이 틀린 값은 무시한다(`result-year-view.ts` 와 같다).
  - J5. 결제 화면 route 는 한국어가 아니거나 `group` 단계가 닫혔거나 그룹 행이 없으면 404 다. 멤버인지는 결제 시작(`startPeriodPurchase`)이 `forbidden`·`solo_group` 으로 거절하므로 화면에서 따로 막지 않는다. week·year 결제 화면이 대상 존재만 보는 것과 같다. 구매자 이름 기본값은 닉네임 출처가 없어 비워 둔다(`defaultPayerName(undefined, false)`).
  - J6. 서버 액션 `startPeriodCheckout` 은 지금 쿠키 헤더를 `null` 로 넘긴다. 코드 주석이 "group-deep 소유 판정이 쓰기 전까지 미사용"이라 적어 두었다. group-deep 은 이 헤더로 보는 멤버를 정한다. 그래서 `unlockReport` 가 `headers()` 의 cookie 를 넘기게 한다. week·year 는 헤더를 쓰지 않아 동작이 같다.
  - J7. 그룹 상세 결제 화면의 noindex 는 테스트 계획 N절 6의 두 선택지 가운데 결제 화면 route 의 `generateMetadata` 로 둔다(task 2절). 이 선택을 PR 본문에 적는다.
- 남은 위험: (1) 인수 시험 8건 가운데 V1·V2·V4 는 큰 module-mocks 에 기대므로 실패 원인이 mock 쪽일 수 있다. batch 마다 해당 파일을 따로 돌려 가른다. (2) `getGroupDeepView` 가 표를 어긋나게 읽으면 사지 않은 해의 요령 문자열이 응답에 샌다(REQ-046). 요령은 "그 해가 연 뒤" 분기 한 곳에서만 `loadGroupDeepBody` 를 부른다. V5 단위 테스트가 호출 0회를 못 박는다. (3) 기존 단위 테스트 셋이 옛 동작을 단언한다. `paid-marker.test.ts` 의 "TASK-16 던짐"과 `period-return-route.test.ts` 의 group-deep 404 와 `period-checkout.test.ts` 의 `start` 인자 `null` 이다. batch 4·5 에서 같이 고친다. (4) `verify_gate_mapping.py` 결과는 N절에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면은 둘이다. 그룹 상세 결제 화면은 week·year 와 같이 독립 라우트(`/group/<id>/checkout`)로 둔다. `periodCheckoutPath` 가 이미 이 주소를 만들고(`products.ts` 82-85행) 결제 복귀 실패 주소도 같은 모양이라 라우트가 전제다. 대안은 그룹 페이지 안 모달·바텀시트다. 결제 폼은 서버 액션·포트원 결제창·실패 알림을 갖는 한 화면이다. 또 week·year 와 한 컴포넌트 `PeriodCheckoutSection` 을 공유해야 TC-006 의 문서 순서가 하나로 지켜진다. 그래서 대안은 배제한다. 그룹 페이지의 상세 자리는 새 화면이 아니라 이미 있는 라우트 안 요소다.
- A2: 판정은 서버 뷰가 하고 컴포넌트는 `view.kind` 만 읽는다. 그룹 페이지는 `getGroupView` 한 곳이 `deep`·`pastYears`·`selected`·`paid` 를 모두 담는다. 다른 멤버 기준의 상세는 어느 갈래에도 담지 않는다(REQ-027·046).
- A3: 보는 멤버 V 의 구매는 `listPeriodPurchases({ product: "group-deep", subjectId: groupId, viewerResultId: V })` 로 읽는다. "산 구매"는 `paymentConfirmedAt !== null && refundedAt === null` 이다. "연 구매"는 그 가운데 `openedAt !== null` 이다. 환불된 구매는 연 적이 있어도 산 것으로도 연 것으로도 세지 않는다(AC-072). 지금 해 Y(`kstYear(now)`)의 구매는 `findPeriodPurchase({ product, subjectId, periodKey: String(Y), viewerResultId: V })` 로 고르고 같은 산 구매 조건을 건다.
- A4: `getGroupDeepView` 의 갈래는 순서가 정한다.
  1. `peerCount === 0` 이면 산 구매가 있을 때 `all_left` 이고 없으면 `null` 이다.
  2. 연 구매가 없으면 지금 해 산 구매가 열기 전일 때 `pre_open`(목차 `GROUP_DEEP_SECTION_TITLES` 세 항목)이다. 그 밖에는 `not_bought`(`contents` 세 항목)다.
  3. 연 구매가 있으면 `axes_open` 이다. `axes = groupAxisMembers(...)` 이고 `current` 는 지금 해 구매 상태로 정한다. 구매가 없으면 `{ not_bought, year }` 이다. 열기 전이면 `{ pre_open, year, toc: GROUP_TIPS_ONLY_TOC }` 이다. 연 뒤면 `loadGroupDeepBody({ groupId, viewerResultId, year: Y })` 로 `{ opened, year, tips }`(동료 번호와 요령 문장만)다.

  요령 본문 함수는 세 번째 갈래의 연 뒤 한 곳에서만 부른다.
- A5: `getGroupTipsView` 는 고른 해의 요령 부분이다. 그 해 산 구매가 없으면 `null` 이고 동료가 0명이면 `{ all_left }` 다. 열기 전이면 `{ pre_open, year, toc }` 이고 `toc` 은 `axesOpen` 일 때 `GROUP_TIPS_ONLY_TOC` 한 항목이다. `axesOpen` 이 아니면 세 항목이다(UXDR-0008 부연: 연 해가 하나도 없는 채 고른 해가 열기 전이면 세 항목). 연 뒤면 `{ opened, year, tips }` 다. `axesOpen` 은 호출한 `getGroupView` 가 `deep?.kind === "axes_open"` 로 정한다.
- A6: `peerCount` 는 `getGroupView` 가 이미 거른 `peers.length` 다. 사람·소축 값을 못 읽는 멤버는 없는 사람으로 센다(TASK-15 J3). 뷰는 저장소에 쓰지 않는다.
- A7: `periodConfirmRedirect` 의 group-deep 갈래는 `purchase.viewerResultId` 와 `purchase.subjectId` 로 `isCurrentMember(groupId, viewerResultId, { groups })` 를 부른다. 그 값을 `periodReturnPath({ ..., viewerResultId, groupStillMember })` 에 넘긴다. `viewerResultId` 가 없는 group-deep 행은 던진다. `deps` 는 `{ groups }` 로 시험이 끼우고 없으면 `getGroupStore()` 를 쓴다. 이 함수 한 곳이 복귀 route 의 303 과 `confirmPayment` 의 `redirectTo` 에 같은 값을 준다(Q-fortune-calendar-58 답).
- A8: 결제 복귀 route 의 실패 주소는 `localePath(locale, "/<screen>/<id>/checkout") + "?pay=failed"` 이다. group-deep 의 screen 은 `group` 이다(`CHECKOUT_SEGMENT` 와 같은 값). 복귀 route 의 `periodReturn` 맨 앞 404 분기를 지운다.
- A9: 문구를 새로 만들지 않는다. 그룹 페이지 문구는 `GROUP_PAGE_MESSAGES_KO` 에 있다. 상세 자리·열기 전·사지 않은 표시 문구는 `periodDeepMessagesKo("group-deep", ...)` 에 있다. 결제 화면 문구는 `periodCheckoutMessagesKo` 에 있다. 클라이언트 컴포넌트에는 함수 칸 `pastItem` 을 넘기지 못하므로 서버에서 떼고 넘긴다(`result/[id]/page.tsx` 141-154행과 같은 방식).
- A10: 인수 시험은 QA 소유라 고치지 않는다. 시험이 기대하는 모양에 구현을 맞춘다.
  - `getGroupDeepView({ groupId, viewerResultId, now, peerCount })`: 060 이 `peerCount: 2` 로 직접 부른다. `axes_open` 이고 `current` 가 `{ kind: "not_bought", year: 2028 }` 와 `toEqual` 인지 본다.
  - `periodConfirmRedirect({ purchase, locale, now }, { groups })`: 055 의 `redirectOfRow` 가 이 모양으로 부른다.
  - `confirmPayment` 반환값: 키 `redirectTo` 하나다.

## 2. 영향 파일

모든 경로는 worktree 안에서 Read·Grep 으로 실재를 확인했다. qmd 는 이 worktree 경로를 색인하지 않고 graphify 는 worktree 에서 막혀 있다. 그래서 좌표를 task 2절·단일 파일 Read·좁힌 경로 Grep 으로 얻었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/group-deep-view.ts` | 수정 | 스텁(`null` 고정) 두 함수를 A4·A5 대로 채운다. 타입(`GroupTipsView`·`GroupDeepView`·`GroupDeepViewDeps`)과 시그니처는 그대로 둔다 | read |
| `apps/web/server/groups/__tests__/group-deep-view.test.ts` | 신규 | V5. 표 여섯 경우·`current` 세 갈래·환불 제외·`loadGroupDeepBody` 호출 횟수를 메모리 저장소로 본다 | read |
| `apps/web/server/groups/group-view.ts` | 수정 | `member` 갈래의 `deep`·`pastYears`·`selected`·`paid` 를 채운다. 타입과 시그니처는 그대로 둔다. 머리 주석의 "TASK-16 이 채운다" 문장을 현재 상태로 고친다 | read |
| `apps/web/server/groups/__tests__/group-view.test.ts` | 수정 | 새 칸을 단언하는 케이스를 더한다(지난해 목록·`?year=`·`paid` 표지). 기존 케이스가 `deep: null`·`pastYears: []` 를 박았으면 같이 맞춘다 | read |
| `apps/web/app/[locale]/group/[id]/page.tsx` | 수정 | 멤버 화면에 `GroupDeepArea`·`PastPeriodList screen="07"`·`GroupTipsArea` 를 J2 순서로 붙인다. 머리 주석을 맞춘다 | read |
| `apps/web/server/fortune-calendar/products.ts` | 수정 | `periodConfirmRedirect` 의 group-deep 갈래를 붙인다(A7). 머리 주석과 함수 주석의 "TASK-16 이 붙인다" 문장을 고친다 | read |
| `apps/web/app/actions.ts` | 수정 | `confirmPayment` 의 `if (input.productId === "group-deep") return {}` 를 지워 세 상품이 같은 `redirectTo` 를 내게 한다. `unlockReport` 가 쿠키 헤더를 `startPeriodCheckout` 에 넘긴다(J6) | read |
| `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 수정 | `periodReturn` 맨 앞 404 분기를 지우고 실패 주소의 screen 에 group 을 더한다(A8) | read |
| `apps/web/server/fortune-calendar/paid-marker.test.ts` | 수정 | "group-deep ... 던진다(TASK-16)" 단언을 group 갈래 두 케이스(멤버·멤버 아님)와 `viewerResultId` 없는 행의 던짐으로 바꾼다 | read |
| `apps/web/server/fortune-calendar/period-return-route.test.ts` | 수정 | "group-deep 으로 돌아오면 404" 단언을 group 성공·실패 주소 단언으로 바꾼다 | read |
| `apps/web/server/fortune-calendar/period-checkout.ts` | 수정 | `startPeriodCheckout` 이 쿠키 헤더를 받아 `start` 두 번째 인자로 넘긴다(J6). 주석의 "쿠키 헤더는 ... 미사용" 문장을 고친다 | read |
| `apps/web/server/fortune-calendar/period-checkout.test.ts` | 수정 | 300행 `toHaveBeenCalledWith(..., null)` 단언을 쿠키 인자를 싣는 케이스로 늘린다 | read |
| `apps/web/app/[locale]/group/[id]/checkout/page.tsx` | 신규 | 그룹 상세 결제 화면(UX-08). `canShowPeriodCheckout`·그룹 행 확인·`PeriodCheckoutSection`·noindex `generateMetadata`(J5·J7) | read |

**손대지 말 것**: week-deep·year-deep 결제 화면과 복귀(`match/[id]/checkout`·`result/[id]/checkout`·`periodReturnPath` 의 week·year 분기). 간단판 카드와 그룹 동작(`GroupPeerList`·`GroupActions`·`group-actions.ts`). 컴포넌트 `GroupDeepArea`·`GroupTipsArea`·`PastPeriodList`·`PeriodCheckoutBlock`(TASK-14·7 소관이고 인수 시험이 읽는 Key·순서를 이미 가진다). `group-deep-content.ts`·`deep-content.ts`(본문 조립이라 호출만 한다). 결과 페이지 남은 판 자리(TASK-17). 굳히기(TASK-13). `group-deep-open.ts` 접근 판정. 인수 시험 파일과 `support/` 도우미.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 그룹 상세 자리·고른 해 요령 판정 | `apps/web/server/groups/group-deep-view.ts` · `apps/web/server/groups/__tests__/group-deep-view.test.ts` | 판정 순서·null 빈값 결함 종류를 새로 쓴다. 새 테스트 `group-deep-view.test.ts` 가 V5(표 여섯 경우·`current` 세 갈래·환불 제외·`loadGroupDeepBody` 0회)를 받는다. 인수 060 의 뷰 단언(`axes_open`·`not_bought 2028`)을 확인한다 |
| 2 | 그룹 뷰의 상세 칸 채움 | `apps/web/server/groups/group-view.ts` · `apps/web/server/groups/__tests__/group-view.test.ts` | 지난해 목록·`?year=` 거르기·`paid` 표지 거르기를 새로 쓴다(null 빈값·경계값). 기존 `group-view.test.ts` 에 케이스를 더한다. 인수 033·034·061 의 뷰 단언 부분을 확인한다 |
| 3 | 그룹 페이지에 상세 자리·지난해 목록·고른 해 요령 배치 | `apps/web/app/[locale]/group/[id]/page.tsx` | 화면 배치는 인수 integration 이 본다. 인수 033·034·060·061·064·072 와 TASK-15 가 지킨 043·044·062·063·070 이 통과한다 |
| 4 | 결제 복귀의 그룹 갈래(복귀 주소 한 곳 + 서버 액션 + 복귀 route) | `apps/web/server/fortune-calendar/products.ts` · `apps/web/app/actions.ts` · `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` · `apps/web/server/fortune-calendar/paid-marker.test.ts` · `apps/web/server/fortune-calendar/period-return-route.test.ts` | 복귀 주소의 판정 순서(멤버·아님·`viewerResultId` 없음)를 새로 쓴다. `paid-marker.test.ts`·`period-return-route.test.ts` 를 바꾼다. 인수 055 (가)~(마)를 확인한다 |
| 5 | 그룹 상세 결제 화면 route 와 결제 시작의 쿠키 전달 | `apps/web/app/[locale]/group/[id]/checkout/page.tsx` · `apps/web/server/fortune-calendar/period-checkout.ts` · `apps/web/server/fortune-calendar/period-checkout.test.ts` · `apps/web/app/actions.ts` | 쿠키 인자 전달을 새로 쓴다(`period-checkout.test.ts`). 인수 006(widget 세 상품 결제 화면)과 055를 확인한다. `actions.ts` 는 batch 4 와 다른 함수(`unlockReport`)만 고친다 |

batch 1 은 화면 효과가 없는 서버 뷰다. 그래도 컴포넌트가 이미 있고 이 task 의 결함 종류 대부분이 여기 모여 있어 먼저 단위 테스트로 못 박는다. 위젯 신설과 배치를 나누는 경우는 아니다. 위젯은 TASK-14 가 만들었다. batch 3 이 끝나면 그룹 페이지에 상세 자리가 보인다. 각 batch 는 파일 5개 이하이고 diff 200줄 이하로 잡았다. 대략 batch 1 은 110줄에 테스트, batch 2 는 70줄에 테스트, batch 3 은 60줄, batch 4 는 40줄에 테스트, batch 5 는 50줄에 테스트다.

검증 명령은 한 줄뿐이다. 게이트·테스트는 이 래퍼로만 돌린다.

```
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar
```

인수 테스트 확인 기록용으로 `corepack pnpm test test/acceptance integration_test/acceptance` 를 V 확인에 한해 돌려도 된다. 이 줄은 V 확인 기록이다. 게이트 판정은 위 래퍼의 결과를 따른다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `group-deep-viewer-scope.test.ts`(033): B 가 산 상세는 B 의 쿠키로만 열리고 다른 멤버의 열어보기는 404·403. `group-leave.test.ts`(034): 나간 동료가 산 상세 축 부분·요령에서 빠진다. `group-late-join-share.test.ts`(061): 산 뒤 들어온 동료가 추가 결제 없이 두 부분에 더해진다. `group-pre-open-refund.test.ts`(064): 열기 전 자리의 순서가 제목·목차 머리말·목차·안내·`open_notice`·열어보기 버튼이고 연 구매는 환불 거절 열지 않은 구매는 환불 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-033·034·061·064 가 통과한다. 산 멤버 기준만 열림과 다른 멤버의 열어보기 404·403, 나간 동료가 산 상세에서 빠짐, 들어온 동료가 추가 결제 없이 더해짐, 그룹 상세 열기 전 자리 순서·`open_notice`·환불 판정. <!-- style-exempt: task V 원문 --> |
| V2 | 1, 2, 3 | integration | `group-deep-year-tips.test.ts`(060): 2027-12-31 23:59:59 의 기록과 2028-01-01 의 렌더에서 축 점수·풀이가 같다. `?year=2027` 의 2027 요령 줄이 기록과 같다. 2028 렌더는 요령 부분이 소개 1·구매 버튼 1·요령 줄 0 이다. 12개 호출 경로 어디에도 2028 요령 조각이 없고 `loadGroupDeepBody` 가 year 2028 로 불리지 않는다. `group-solo-no-buy.test.ts`(072): 혼자인 그룹에 `solo_notice`·`invite_link` 1 `buy_button`·`deep_area` 0 이고 결제 시작은 `solo_group` 이다. 한 사람이 들어오면 구매 버튼 `2027년 그룹 상세 구매하기 · 1,000원` | 같은 명령에서 TC-fortune-calendar-060·072 가 통과한다. 2028년에 축 부분과 2027년 요령이 기록과 같고 2028년 요령 문자열·`loadGroupDeepBody(year 2028)` 호출 0, 2028년 구매 버튼, 혼자인 그룹의 구매 버튼 없음과 `solo_group`. <!-- style-exempt: task V 원문 --> |
| V3 | 5 | widget | `test/acceptance/fortune-calendar/checkout-screens.test.tsx`(006): 세 상품 결제 화면을 jsdom 에 그려 문서 순서(상품 이름·대상 줄·금액 줄·담긴 것 설명·제공 방법·청약철회·열기 고지·확인 칸·결제 버튼)와 금액 줄과 `대상: 이 그룹의 내 기준 · <YYYY>년` 과 고지 Key 와 `input type="hidden"` 외 숨은 `data-*` 없음을 단언한다. 시험은 `periodCheckoutScreenElement` 를 쓰므로 route 가 부르는 `PeriodCheckoutSection` 이 같은 블록을 쓰는지 batch 5 에서 확인한다 | 같은 명령에서 TC-fortune-calendar-006 이 통과한다. 세 상품 결제 화면의 문서 순서·금액 줄·대상 줄·고지 Key·숨은 값 없음. |
| V4 | 4, 5 | integration | `period-return-notice.test.ts`(055) (가)~(다): 일요일·12-31 밤에 시작해 월요일·1-1 에 확인해도 기록 기간 키가 시작한 기간이다. 그룹은 `/ko/group/<G>?paid=group:2026&year=2026` 이다. (라) 폼에 실은 `periodKey` 는 무시한다. (마) 새 저장소에서 `confirmPayment` 를 부른 반환값 키가 `redirectTo` 하나이고 값이 (가)·(나)·(다)의 복귀 주소·`periodConfirmRedirect` 값과 글자 그대로 같다. 그 주소의 렌더가 `paid_notice` 하나를 보인다 | 같은 명령에서 TC-fortune-calendar-055 가 통과한다. 세 상품의 경계를 넘긴 결제가 시작한 기간으로 기록되고 복귀 주소(`/ko/group/G?paid=group:2026&year=2026` 포함)와 결제 확인 문구가 맞으며 폼의 기간 값을 무시한다. (마) 세 상품을 기존 `confirmPayment` 로 확인한 반환값이 키 `redirectTo` 하나이고 값이 (가)·(나)·(다)의 복귀 주소·`periodConfirmRedirect` 값과 글자 그대로 같으며, 그 주소의 렌더가 같은 `paid_notice` 를 하나 보인다. <!-- style-exempt: task V 원문 --> |
| V5 | 1 | unit | `apps/web/server/groups/__tests__/group-deep-view.test.ts`: 메모리 구매·그룹 저장소와 `loadGroupDeepBody` 호출 기록 대역으로 표 여섯 경우를 각각 본다. 동료 0명·산 구매 있음은 `all_left` 다. 동료 0명·없음은 `null` 이다. 연 구매 없음·지금 해 열기 전은 `pre_open` 세 항목이다. 연 구매 없음·지금 해 없음은 `not_bought` 다. 연 구매 있음은 `current` 가 `not_bought`·`pre_open`(한 항목)·`opened` 로 갈린다. 연 구매가 있고 지금 해를 사지 않은 경우 `loadGroupDeepBody` 는 0회다. 환불된 구매는 열람 시각이 있어도 연 구매·산 구매로 세지 않아 `not_bought`·`null` 이다. `getGroupTipsView` 는 `null`·`all_left`·`pre_open` 세 항목과 한 항목·`opened` 를 본다 | 새 비인수 단위 테스트가 `getGroupDeepView` 의 UXDR-0008 2절 표 여섯 경우(동료 0명·산 구매 있음, 동료 0명·없음, 연 구매 없음·지금 해 열기 전, 연 구매 없음·지금 해 없음, 연 구매 있음 × `current` 세 갈래)를 메모리 저장소로 확인하고, 연 구매가 있고 지금 해를 사지 않은 자리에서 `loadGroupDeepBody` 호출이 0회임을 확인하고 통과한다. 환불된 구매는 연 적이 있어도 산 구매로 세지 않는다. <!-- style-exempt: task V 원문 --> |
| V6 | 1, 2, 3, 4, 5 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 install·test(acceptance 제외)·typecheck·lint·build 를 돌린다. 새 단위 테스트와 고친 단위 테스트도 이 단계에서 같이 돈다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 --> |
| V2(보조) | 2 | unit | `group-view.test.ts`: 지난해 목록이 이 멤버 기준 산 지난해만 최근부터 나온다. `?year=` 가 목록 밖·지금 해·꼴 틀림이면 `selected: null` 이다. `paid=group:YYYY` 가 `not_bought` 인 해면 `null` 이고 `kept:` 표지도 `null` 이다 | V2 문구와 같다. 지난해 목록·고른 해·결제 표지 거르기는 단위가 받는다. |
| V4(보조) | 4, 5 | unit | `paid-marker.test.ts`: group-deep 행의 복귀 주소. 지금 멤버면 `/ko/group/g-1?paid=group:2026` 이고 지난 해면 `&year=2026` 이 붙는다. 나간 멤버면 `/ko/result/<viewerResultId>?paid=kept:g-1:2026` 이다. `viewerResultId` 없는 행은 던진다. `period-return-route.test.ts`: group-deep 성공 303 의 Location 과 실패 주소 `/group/g-1/checkout?pay=failed`. `period-checkout.test.ts`: 쿠키 인자 전달 | V4 문구와 같다. |

화면 동작 V(V1·V2 의 렌더 단언과 V3)는 모두 게이트 칸이 받는다. 눈으로만 보는 칸은 없다. 렌더 단언은 jsdom 이 아니라 서버 렌더 문자열(integration)이 본다. 위젯 내부 State 로만 닿는 상태(열어보기 뒤 클라이언트 전환·초점)는 이 task 의 V 가 아니라 TASK-14 소관이다.

## 5. 리스크·트레이드오프

- 리스크 R1(공용 심볼 fan-in). 수정하는 export 는 셋이다.
  - `periodConfirmRedirect`: 운영 호출처 2곳(`app/actions.ts` 의 `confirmPayment` 와 복귀 route)이다. `start-purchase.ts` 는 `periodReturnPath` 만 부른다.
  - `startPeriodCheckout`: 운영 호출처 1곳(`app/actions.ts` 의 `unlockReport`)이다.
  - `getGroupDeepView`·`getGroupTipsView`: 운영 호출처 0곳이다. 스텁이라 `group-view.ts` 가 아직 부르지 않는다.

  호출처 수는 좁힌 경로(`apps/web/app`·`apps/web/server`·`apps/web/lib`)의 Grep 결과다. caller 는 모두 5 이하이고 시그니처는 호환 확장이다. `periodConfirmRedirect` 는 기존 `deps` 인자를 그대로 쓴다. `startPeriodCheckout` 은 선택 인자만 더한다. graphify skip 사유: worktree 에서 graphify MCP 를 hook 이 막고 `.planning/graphify-out/graph.json` 도 이 worktree 에 없다. 대조군으로 호출된다고 아는 `periodReturnPath` 도 같은 Grep 에서 `start-purchase.ts`·`products.ts` 에 잡혔다.
- 대응 R1. batch 4·5 는 `app/actions.ts` 에서 각각 다른 함수(`confirmPayment`, `unlockReport`)만 고친다. 기존 week·year 단위 테스트와 인수 017·055·075 의 week·year 갈래가 통과해야 한다.
- 리스크 R2(응답 누출). 사지 않은 해 요령(REQ-046)과 다른 멤버 기준 상세(REQ-027)가 응답에 새는 길은 뷰 한 곳이다. 대응은 셋이다. 요령 본문을 "그 해 산 구매가 열림" 분기 한 곳에서만 만든다(A4). `GroupDeepView` 의 `not_bought`·`pre_open` 에 요령 칸을 두지 않는 타입을 그대로 쓴다. V5 가 호출 0회를 보고 인수 060 이 응답 전체의 금지 조각 0건을 본다.
- 리스크 R3(옛 동작을 단언하는 기존 테스트). `paid-marker.test.ts` 의 `rejects.toThrow("TASK-16")`, `period-return-route.test.ts` 의 404, `period-checkout.test.ts` 의 `null` 인자가 batch 4·5 에서 의도적으로 바뀐다. 같은 batch 의 포함 파일에 넣어 두 번 고치지 않는다.
- 리스크 R4(결제 시작 쿠키). `startPeriodCheckout` 이 `null` 을 넘기던 동안 group-deep 결제 시작은 항상 `forbidden` 이었다. J6 대로 쿠키를 넘기면 `checkGroupDeepStart` 가 비로소 보는 멤버를 정한다. 쿠키 헤더를 못 읽는 환경은 `null` 로 떨어져 `forbidden` 이 된다. 화면에는 결제 불가 오류가 보이므로 안전한 쪽이다.
- 리스크 R5(클라이언트 번들). `GroupDeepArea`·`GroupTipsArea` 는 "use client" 라 `getGroupDeepView` 의 뷰 객체가 직렬화돼 클라이언트로 간다. 요령 문자열이 있는 `opened` 뷰는 산 해에만 존재하므로 새지 않는다. 그래도 batch 1 은 `not_bought`·`pre_open` 에 `year` 와 목차 외 칸을 두지 않는다.
- 트레이드오프. J1 은 ADR 쪽을 따라 brief 한 줄과 어긋난다. 반대(열기 전 자리)를 고르면 동료 0명 자리를 열 수 있어 환불 길이 닫힌다. 승인 단계에서 바뀌면 `all_left` 판정 한 줄(batch 1)만 바꾸면 된다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · unit group-deep-view.test.ts. V6 충족 · static gate_verify.sh green. V2(뷰 부분)는 batch 3 의 integration 060 이 닿을 때 최종 확인(이 batch 는 뷰 단위까지) | skip: worktree 에서 graphify MCP 차단, 변경한 두 함수는 스텁 채움이며 시그니처·타입 불변, 운영 호출처 0곳(Grep) | 판별자: 환불 제외 필터와 요령 본문의 열림 분기를 되돌림. 결과: 15건 중 6건 실패(환불 구매를 all_left·axes_open·opened 로 판정, 열기 전 구매에서 loadGroupDeepBody 호출). 복구 후 15건 통과 | 테스트: apps/web/server/groups/__tests__/group-deep-view.test.ts ← V5 — 케이스 15개 / 경계값 0·단위 변환 0·판정 순서 7·null 빈값 6·화면 동작 2<br>테스트 이름: 제목 15개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V·결함 종류 대응<br>모킹: loadGroupDeepBody ← V5(호출 0회 관측점), 협력자는 이 하나이고 저장소는 메모리 구현<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(보조) 충족 · unit group-view.test.ts (지난해 목록·`?year=` 거르기·`paid` 표지 거르기). V1·V2 의 뷰 부분은 batch 3 integration 이 닿을 때 최종 확인. V6 충족 · static gate_verify.sh green | skip: worktree 에서 graphify MCP 차단. 변경은 getGroupView 내부 채움이고 export 시그니처·타입은 불변이며 새 export 없음. 호출처는 그룹 페이지 1곳 | 판별자: `paid` hit 판정을 항상 참으로, `?year` 의 pastYears 포함 검사를 제거, `listBoughtPastPeriods` 에서 viewerResultId 를 제거. 결과: 각각 3건 실패(지금 해 `?year`·사지 않은 해 표지·지난해 표지, 목록·고른 해·지난해 표지). 복구 후 26건 통과 | 테스트: apps/web/server/groups/__tests__/group-view.test.ts ← V2(보조) — 신규 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>모킹: loadGroupDeepBody ← V2(고른 해 opened 경로), 협력자는 이 하나이고 저장소는 메모리 구현<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 일부 충족 · integration 033·034·061 통과, 064 는 미충족(열기 전 자리 순서 단언은 통과했고 129-130행 열어보기 응답 최상위 `members` 단언에서 null. 열어보기 route 응답이 `body.body.members` 로 중첩돼 batch 3 의 page.tsx 밖 문제). V2 충족 · integration 060·072 통과. V6 충족 · static gate_verify.sh green | skip: worktree 에서 graphify MCP 차단. 변경은 page.tsx 한 파일이고 export 시그니처 변경 없음 | 판별자: 해당 없음. 새 판정 로직 없이 이미 테스트된 뷰 칸(batch 1·2)을 컴포넌트에 연결만 했고 렌더 단언은 인수 integration 이 받는다 | 테스트: 신규 없음. 이 batch 는 페이지 배치뿐이며 판정은 batch 1·2 의 단위 테스트가 받고 렌더 순서는 인수 033·034·060·061·064·072 가 받는다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 충족 · integration period-return-notice.test.ts(TC-055 통과). V4(보조) 충족 · unit paid-marker.test.ts·period-return-route.test.ts. V6 충족 · static gate_verify.sh green | 호출처 수는 Grep 으로만 셈(app/actions.ts·복귀 route 2곳). skip: worktree 에서 graphify MCP 차단. periodConfirmRedirect 시그니처는 선택 인자 이름만 바뀌어 호환 | 판별자: group-deep 갈래의 groupStillMember 를 항상 true 로 되돌림. 결과: 33건 중 1건 실패(그룹을 떠난 구매자가 `/ko/group/g-1?paid=group:2026` 으로 돌아와 `/ko/result/r-me?paid=kept:g-1:2026` 와 어긋남). 복구 후 통과 | 테스트: apps/web/server/fortune-calendar/paid-marker.test.ts ← V4(보조) — 신규 3개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 0. apps/web/server/fortune-calendar/period-return-route.test.ts ← V4(보조) — 바꾼 1개를 2개로(group-deep 404 단언 제거) / 판정 순서 2<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. route 테스트는 대체 모듈이 이미 3개(결제 어댑터·구매 확인·시계)라 멤버 성공 303 은 더하지 않고 단위(paid-marker)와 인수 055 가 받는다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · widget checkout-screens.test.tsx(TC-006 통과, 시험은 periodCheckoutScreenElement 가 부르는 PeriodCheckoutSection 을 새 route 도 그대로 씀). V4 충족 · integration 055 통과. V4(보조) 충족 · unit period-checkout.test.ts. V1·V2 인수 033·034·060·061·072 통과 유지. 064 는 batch 3 기록과 같은 이유(열어보기 응답 최상위 members)로 red 유지. V6 충족 · static gate_verify.sh green | 호출처 수는 Grep 으로만 셈(startPeriodCheckout 은 app/actions.ts 1곳). skip: worktree 에서 graphify MCP 차단. 입력에 선택 칸 cookieHeader 만 더해 호환 | 판별자: startPeriodCheckout 이 쿠키 헤더 대신 null 을 넘기게 되돌림. 결과: 48건 중 3건 실패(세 상품 모두 쿠키 전달 단언). 복구 후 48건 통과 | 테스트: apps/web/server/fortune-calendar/period-checkout.test.ts ← V4(보조) — 신규 케이스 3개(it.each 세 상품) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0. 기존 `null` 단언(쿠키 없음이면 null)은 그대로 맞아 남김<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개(상품 셋은 같은 방향 반복이 아니라 상품별 전달 확인), V·결함 종류 대응. route 의 404·noindex 단위 테스트는 미작성: 404 판정은 canShowPeriodCheckout 단위가 받고 그룹 행 확인은 한 줄이며 route 를 부르려면 대체 모듈이 3개를 넘는다. 화면은 인수 006 이 받는다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V2(보조) 충족 · unit group-view.test.ts. 동료 0명(`all_left`)이고 지난해만 산 멤버에게 지금 해 결제 확인 표지가 살던 것을 막음. V6 충족 · static gate_verify.sh green | skip: worktree 에서 graphify MCP 차단. 바뀐 것은 파일 안 함수(paidOf·currentYearBought)뿐이고 export 시그니처는 그대로 | 판별자: all_left 갈래의 구매 기록 확인을 끄고 currentYearBought 를 옛 판정(`not_bought` 가 아니면 산 것)으로 되돌림. 결과: 새 케이스 1건 실패(지난해만 산 경우 `paid: { kind: group, year: 2026 }`). 복구 후 27건 통과 | 테스트: apps/web/server/groups/__tests__/group-view.test.ts ← V2(보조) — 신규 1개 「동료가 모두 떠난 자리는 지금 해를 샀을 때만 지금 해 표지를 살린다」 / 판정 순서 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 리뷰가 찾은 결함 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 07ac5ea
- 디자인/UI 명세(brief 5.7·5.8 사본과 대조). 이 task 는 UI task 라 배치와 요소를 표로 둔다. 컴포넌트는 TASK-14 의 `GroupDeepArea`·`GroupTipsArea`·`PastPeriodList` 와 TASK-7 의 `PeriodCheckoutBlock` 이 이미 그린다. 이 task 는 어떤 뷰를 어디에 놓는지만 정한다.

  | 화면·상태 | 놓는 것 | 컴포넌트·Key | 출처 |
  |---|---|---|---|
  | 07 default(`not_bought`) | 제목 `내 기준 그룹 상세`·소개·담긴 것 세 항목(축별 점수·축별 풀이·같이 일하는 요령)·구매 버튼 `<올해>년 그룹 상세 구매하기 · 1,000원`(`buyHref` 는 `periodCheckoutPath`) | `GroupDeepArea`·`NotBoughtBlock` 과 `07.deep_area`·`deep_title`·`deep_intro`·`contents`·`contents_item`·`buy_button` | brief 5.7 default |
  | 07 locked(`pre_open`) | 제목·(결제 복귀 때만) `paid_notice`·`목차` 머리말·목차 세 항목·열기 전 안내·`open_notice`(이 브라우저에서만)·열어보기 버튼. 고지는 버튼 바로 앞 형제 | `PreOpenBlock` 과 `07.toc_heading`·`toc`·`toc_item`·`pre_open_notice`·`open_notice`·`open_button` | brief 5.7 locked 과 인수 064 |
  | 07 opened·newyear(`axes_open`) | 동료 카드(축 점수 줄·풀이) 아래 `<올해>년 같이 일하는 요령` 자리. `current` 가 `opened` 면 동료별 요령이다. `not_bought` 면 소개 한 줄과 구매 버튼 하나다. `pre_open` 이면 목차 한 항목의 열기 전 표시다 | `AxisCards`·`GroupTipsArea` 와 `07.deep_member`·`axis_score`·`axis_reading`·`tips_area`·`tips_title`·`tips_intro`·`tip_member`·`work_tips`·`buy_button` | brief 5.7 opened·newyear 과 UXDR-0008 표 |
  | 07 all-left(`all_left`) | 제목 아래 `동료가 모두 떠나 보여 줄 궁합이 없어요. 새 동료가 들어오면 여기에 더해져요.` 요령 부분과 새해 구매 버튼은 없다 | `GroupDeepArea` 와 `07.all_left_notice` | brief 5.7 all-left |
  | 07 empty(`deep: null`) | 상세 자리를 그리지 않는다. 간단판 자리 안내와 초대 링크는 TASK-15 가 그린다 | 해당 없음 | brief 5.7 empty 와 인수 072 |
  | 07 history | 상세 자리 아래 `지난해 같이 일하는 요령` 머리말과 산 지난해 `<YYYY>년` 링크(`?year=YYYY` 최근부터 고른 항목 `aria-current="true"`). 목록 바로 아래 고른 해의 요령 부분(결제 복귀면 맨 위 `paid_notice`) | `PastPeriodList screen="07"` 과 `07.past_years`·`past_years_heading`·`past_year_item` 및 `GroupTipsArea` | brief 5.7 history |
  | 08 default | 위에서 아래로 상품 이름 `그룹 상세`·대상 줄 `대상: 이 그룹의 내 기준 · <YYYY>년`·금액 줄·담긴 것 설명·상품 제공 방법·청약철회 안내·열기 고지·결제 확인 칸·결제 버튼. 대상 줄 아래 경계 알림은 없다 | `PeriodCheckoutSection`→`PeriodCheckoutBlock` 과 `08.product_name`·`target`·`price`·`product_description`·`delivery_method`·`withdrawal_notice`·`open_notice`·`consent_checkbox`·`consent_label`·`pay_button` | brief 5.8 default 와 인수 006 |

  brief 와 다르게 가는 곳은 판정 요약 J1(동료 0명·열기 전 구매 → `all_left`)과 상세 자리·초대 링크의 앞뒤를 정한 J2 뿐이다. brief 5.7·5.8 에 없는 요소는 추가하지 않는다.
- PR 본문에 적을 것: noindex 는 결제 화면 route 의 `generateMetadata` 로 낸다(J7). 그룹 페이지는 TASK-15 가 이미 `robots` 를 막았다. Next 16 의 `generateMetadata` 안내는 `apps/web/node_modules/next/dist/docs/` 에서 확인한다. `match/[id]/checkout/page.tsx` 와 같은 모양이라 새 API 는 없다.
- `verify_gate_mapping.py fortune-calendar TASK-16` 마지막 줄은 `GATE_MAPPING=skipped`(「검증 기준」에서 V 항목을 못 읽음)였다. task 파일 형식 때문이라 이 문서로는 고칠 수 없다. 판정을 안 한 것이라 통과로 세지 않고 손으로 확인했다. V1~V6 이 4절에 전수 있고 게이트 칸은 integration·widget·unit·static 뿐이며 V 문구는 task 원문 그대로 옮겼다. task 가 V5 에 붙인 `[static]` 표기는 새 단위 테스트를 돌리는 V 라 `unit` 으로 배정했고 V6 의 래퍼가 `static` 으로 같이 돈다.
- TC-fortune-calendar-079 (1)·(2)는 이 task 의 자리를 보지만 (3)·(4)는 결과 페이지 남은 판이라 TASK-17 의 V 다.
- 2026-10-24 Q-fortune-calendar-58 답으로 055 에 (마)가 더해졌고 인수 시험 고침은 TASK-20 소관이다. 이 task 는 현재 파일의 (마)를 목표로 한다.

## 오케스트레이터 기록 (2026-10-29)

- 워커가 PR #190 에서 TC-fortune-calendar-064 하나만 실패한다고 `needs_human` 으로 멈췄다. 원인은 인수 시험 도우미 `membersOf` 가 응답 최상위 `members` 를 읽은 것이다. 설계(`context/TASK-0a.md` 의 `OpenPeriodDeepResult`)의 그룹 상세 열어보기 응답은 `{ status, body: { product, body: { year, members } } }` 다. QA 몫이라 오케스트레이터가 PR #192 로 도우미를 고쳐 에픽에 머지했다.
- TASK-22 가지가 TASK-16 가지 위에서 만들어져 PR #191(TASK-22) 머지 때 이 task 의 커밋이 에픽에 함께 들어갔다. 그래서 PR #190 은 GitHub 에서 머지됨으로 바뀌어 그 PR 로는 다시 검증할 수 없다. 이 가지(`-r3`)는 PR #190 head 위에 도우미 고침과 이 기록을 얹고 TASK-16 착수 지점(07ac5ea)을 base 로 둔 임시 가지에 PR 을 올려 TASK-16 구현 diff 전체로 검증을 다시 받는다. 검증 뒤 그 PR 은 닫고 임시 가지는 지운다(코드는 이미 에픽에 있다).
- 에픽 head `fd8a8c2` 에서 이 task 의 TC 여덟(006·033·034·055·060·061·064·072)이 모두 통과한다. 같은 실행에서 실패한 fortune-calendar TC 는 027·051·059·065~067·069·071·075~079·086 이고 모두 TASK-17 의 `tested-by` 다(결과 페이지 그룹 자리와 남은 판). open-to-unlock 의 support-ux-copy·registry 두 건은 main 에서도 실패하는 기존 결함이다.
