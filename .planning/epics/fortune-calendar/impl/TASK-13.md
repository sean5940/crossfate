<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: fortune-calendar
task-id: TASK-13
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-13.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-13 그룹 만들기·들어오기·나가기·지우기 route handler 넷과 굳히기, 그룹 상세의 결제 시작·확인·열어보기 접근을 둔다

## 판정 요약

- 만드는 것: 스텁인 `group-actions.ts` 를 채워 만들기·들어오기·나가기·지우기·굳히기·`groupHttpStatus` 를 구현하고 네 route handler 에 잇는다. `start-purchase.ts` 와 `open-period-deep.ts` 의 group-deep 갈래와 `group-deep-open.ts` 의 `resolveGroupDeepOpen` 도 채운다. 인수 TC-038·068 을 초록으로 만든다. UI 는 없다.
- 지금 판정할 것: 아래 일곱 가지를 무인 모드에서 가장 관습적인 쪽으로 정했다. 틀렸으면 구현 전에 고친다.
  1. 게이트 재배정: task 가 V3·V4 에 붙인 `[static]` 은 실제로 vitest 단위 테스트다. verification-gates.md 기준으로 `unit` 에 둔다. `static` 은 V5(typecheck·lint·build)가 받는다. 원문 위치는 TASK-13.md 4절 V3·V4.
  2. 열어보기 갈래(범위 2절 마지막 항목 `open-period-deep.ts` group-deep 과 `resolveGroupDeepOpen`)에는 task V 가 하나도 없다. 범위에 있으므로 구현하고 단위 테스트(batch 5)로 덮는다. 매핑표에는 "V4 보조" 행으로만 올렸다. 별도 V 를 task 에 더할지는 승인자가 정한다.
  3. 들어오기 1단계(같은 요청 id 재전송)의 소유 쿠키 재발급은 `ResultCreator` 포트를 늘리지 않는다. `@/lib/ownership` 의 `ownershipSetCookieValue(resultId)` 를 `group-actions.ts` 가 직접 부른다(`result-creator.ts` 가 이미 같은 함수를 쓴다). 포트에 메서드를 더하면 인수 테스트의 대역(`creatorDouble`·`gatedCreator`)이 컴파일 단계에서 깨진다.
  4. `solo_group` 은 `listMembers` 행 수가 1 이하인지로 판정한다. `StartPeriodPurchaseDeps` 에 `persons` 가 없어서다. 결과를 지운 동료 행만 남은 그룹은 행이 둘 이상이라 `solo_group` 이 아니다. ADR-0007 2절 들어오기 마지막 항목의 "볼 때 거른다"와 어긋날 수 있다.
  5. 단계 `group` 이 닫힌 route 는 본문 없는 404(`new Response(null, { status: 404 })`)로 답한다. ADR 은 "404"만 정했고 본문 꼴은 정하지 않았다.
  6. `OpenPeriodDeepDeps` 에 선택 칸 `persons?: PersonSource` 를 더한다(기본은 `getPersonSource()`). 기존 시그니처와 호환된다. `group-deep-open.ts` 에는 `keptDeepBody` 를 export 로 더한다. 남은 판 본문을 `open-period-deep.ts` 가 읽는 길이다.
  7. 스텁 머리 주석이 "TASK-5 가 채운다"와 "TASK-11 이 채운다"로 적혀 있다. 이 task 범위가 그 스텁을 채우는 것이므로 주석을 현재 사실로 고친다.
- 남은 위험: (a) `sqliteD1()` 의 `batch` 는 문장을 차례로 돌릴 뿐이다. 원자성과 실제 D1 의 요청당 쿼리 수 한도를 흉내 내지 않는다. V4 측정은 문장 수와 성공 여부만 잰다(batch 6). (b) 굳히기를 읽은 뒤 `leaveGroup` 전에 다른 요청이 구매를 더하면 그 구매는 판 없이 남는다. ADR-0007 3절과 같은 종류의 경합이고 이번 범위에서 막지 않는다. (c) 나가기 응답을 잃고 다시 누르면 403 또는 404 가 보인다(task N절의 알려진 동작). (d) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 4절의 V 줄을 못 읽음)를 냈다. V1~V5 전부를 4절 표로 손으로 대조했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 열어보기 갈래에 task V 가 없음 | 승인자 | V 를 더할지 현 "V4 보조" 행으로 충분한지 정한다 |
| V3·V4 라벨 `[static]` 을 `unit` 으로 재배정 | 승인자 | 재배정을 받아들이거나 task 원문 라벨로 되돌린다 |

## 1. 가정·전제

- A1: 선행 task 가 둔 것은 코드에서 직접 확인했다. `GroupStore`(메모리·D1·파일 세 구현과 `failNext`)와 `resolveViewer`·`ResultCreator`·`parseJoinInput`·`loadGroupDeepBody`(`deep-content.ts`)가 실재한다. `PurchaseStore` 의 `listGroupDeepPurchases`·`findPeriodPurchase`·`markOpened` 도 있다. 이 task 는 새 저장소 메서드를 더하지 않는다.
- A2: 인수 테스트(`integration_test/acceptance/fortune-calendar/group-store-failure.test.ts`·`group-confirm-before-removal.test.ts`)와 그 `support/` 는 QA 소유라 고치지 않는다. 두 파일을 읽어 정한 기대는 다음과 같다.
  - TC-038: 저장소 `failNext` 로 한 번 던지면 네 route 모두 첫 응답이 상태 500 이고 본문이 정확히 `{ status: "error", code: "store_failed" }` 이다. 던짐(`thrown`)은 없어야 한다. 그래서 각 action 은 저장소·굳히기·보는 사람 판정이 던진 오류를 모두 잡아 `store_failed` 로 바꾼다. 들어오기 첫 응답은 `Set-Cookie` 가 없고 `ResultCreator.remove` 가 `create` 로 만든 결과 id 로 정확히 1회 불린다. 같은 본문으로 다시 보내면 200 이다. 나가기는 `{ status: "left", groupDeleted: false }` 를 지우기는 `{ status: "deleted" }` 를 낸다.
  - 만들기에서 "id 충돌이면 한 번 다시 뽑는다"(ADR-0007 2절)를 무조건 재시도로 구현하면 안 된다. `failNext` 는 한 번만 걸려 있어 둘째 호출이 성공하고 TC-038 이 깨진다. 던진 뒤 `findGroup(방금 뽑은 id)` 가 null 이 아닐 때만(진짜 충돌) 한 번 다시 뽑는다.
  - TC-068: `startPeriodPurchase(group-deep)` 가 멤버의 소유 쿠키(`deps.owners`)로 구매 id 를 받는다. A 의 지우기와 C 의 나가기는 각각 200 이다. `confirmPeriodPayment` 는 그룹이 없어도 `settled` 다(이 함수는 이미 그렇게 짜여 있고 바꾸지 않는다). 구매 `subjectId` 는 그룹 id 그대로 남고 환불 스크립트는 구매마다 1,000원 한 번이다. 이 시험은 `deep-content` 모듈 호출을 감시(`watchDeepReads`)하지만 막지는 않는다.
- A3: 기준 시각은 `now-source.ts` 의 `getNow()` 로 읽는다(인수 테스트가 `useNow` 로 이 모듈을 바꿔 끼운다). `GroupActionDeps.clock` 기본값은 `{ now: getNow }` 다. 단계 표지는 `release.ts` 의 `isPhaseReleased("group")` 이고 route 에서만 본다. action 은 보지 않는다.
- A4: 굳히기의 본문은 ADR-0007 2절대로 `loadGroupDeepBody({ groupId, viewerResultId, year })` 로만 만든다. `groupDeepMembers` 를 직접 부르지 않는다. 그 결과의 `GroupDeepMemberContent` 에는 `memberNo` 만 있고 결과 id 가 없다. `KeptPeer.peerResultId` 는 같은 시점의 `listMembers(groupId)` 에서 `memberNo` 로 찾아 채운다. 구매의 해는 `Number(purchase.periodKey)` 이고 `isYearKey` 가 아니면 그 구매는 굳히지 않고 건너뛴다. 서버 로그에는 구매 id 만 남긴다.
- A5: 서버 로그에는 오류 메시지와 id 만 남기고 생년월일과 본문을 싣지 않는다(기존 `start-purchase.ts` 와 같다).
- A6: 새 화면이 없다. 컨테이너 대안 검토는 해당 없음. UI 명세 표: 없음(route handler·서버 코드뿐이다).
- A7: 결함 수정 task 가 아니므로 근본 원인 표는 두지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/group-actions.ts` | 수정 | 스텁(`store_failed` 오류·빈 배열·500)을 `createGroup`·`joinGroup`·`leaveGroup`·`deleteGroup`·`freezeGroupDeepPanels`·`groupHttpStatus` 본문으로 채운다. 타입과 `newGroupId`·`groupPath`·`invitePath` 시그니처는 불변 | read |
| `apps/web/app/api/groups/route.ts` | 수정 | 만들기 POST. 단계 닫힘 404 와 본문 JSON 해석 그리고 `groupHttpStatus` 로 상태 결정 | read |
| `apps/web/app/api/groups/[id]/join/route.ts` | 수정 | 들어오기 POST. multipart 해석과 `setCookie` 를 `Set-Cookie` 헤더로 옮기고 본문에서 빼기 | read |
| `apps/web/app/api/groups/[id]/leave/route.ts` | 수정 | 나가기 POST. 쿠키 헤더를 action 에 넘긴다 | read |
| `apps/web/app/api/groups/[id]/delete/route.ts` | 수정 | 지우기 POST. 같은 모양 | read |
| `apps/web/server/groups/group-deep-open.ts` | 수정 | `resolveGroupDeepOpen` 본문과 `keptDeepBody` export 추가 | read |
| `apps/web/server/fortune-calendar/start-purchase.ts` | 수정 | group-deep 갈래(`not_found`·`forbidden`·`solo_group`과 `viewerResultId` 저장과 복귀 주소 `groupStillMember: true`). 80행 임시 거절 줄을 대체 | read |
| `apps/web/server/fortune-calendar/open-period-deep.ts` | 수정 | group-deep 갈래(`viewerResultId` 필수와 `resolveGroupDeepOpen`과 `markOpened`와 본문). 80행 임시 거절 줄을 대체. `OpenPeriodDeepDeps` 에 선택 칸 `persons` 추가 | read |
| `apps/web/server/groups/__tests__/group-actions-leave.test.ts` | 신규 | 굳히기·나가기·지우기·`groupHttpStatus` 단위 테스트(V3) | read |
| `apps/web/server/groups/__tests__/group-actions-join.test.ts` | 신규 | 만들기·들어오기 단위 테스트(V3) | read |
| `apps/web/server/groups/__tests__/group-routes.test.ts` | 신규 | 네 route 의 단계 닫힘 404 와 본문·헤더 처리 단위 테스트(V4). 테스트 파일을 라우트 트리(`app/`) 밖에 두려는 위치다 | read |
| `apps/web/server/groups/__tests__/group-deep-open.test.ts` | 신규 | `resolveGroupDeepOpen`·`keptDeepBody` 단위 테스트(V4 보조) | read |
| `apps/web/server/groups/__tests__/group-delete-batch.test.ts` | 신규 | 멤버 열 명에 구매가 있는 지우기 batch 를 `sqliteD1()` 에서 돌려 문장 수와 성공을 잰다(V4) | read |
| `apps/web/server/fortune-calendar/start-purchase.test.ts` | 수정 | 137행 "group-deep 은 invalid_input" 시험이 스텁 동작을 고정하고 있다. 새 갈래 시험(`not_found`·`forbidden`·`solo_group`·`started`)으로 바꾼다 | read |
| `apps/web/server/fortune-calendar/open-period-deep.test.ts` | 수정 | 169행 "그룹 상품은 400" 시험이 스텁 동작을 고정하고 있다. 새 갈래 시험으로 바꾼다 | read |

읽기만 하고 고치지 않는 연관 파일(실재 확인함): `apps/web/server/groups/group-store.ts`·`viewer.ts`·`result-creator.ts`·`memory-group-store.ts`·`d1-group-store.ts`·`d1-group-statements.ts`·`group-deep-content.ts`와 `apps/web/server/fortune-calendar/deep-content.ts`·`ownership.ts`·`now-source.ts`·`release.ts`·`products.ts`·`guarded-routes.ts`와 `apps/web/lib/ownership.ts`·`apps/web/lib/__tests__/sqliteD1.ts`·`apps/web/server/groups/__tests__/fixtures.ts`.

**손대지 말 것**: week-deep·year-deep 결제 시작과 열어보기 흐름(TASK-3·4)과 그 기존 단위 테스트(고치는 것은 위 두 시험의 group-deep 케이스 하나씩뿐이다). `confirmPeriodPayment`·`precheckPeriodPayment`(그룹과 멤버를 보지 않는 지금 모양이 REQ-055 의 근거다). 기존 1:1 초대 결과 만들기(`app/actions.ts`·`lib/store`). `periodConfirmRedirect` 의 group-deep 갈래와 `app/actions.ts` 213행의 임시 반환(TASK-16 몫). 그룹 화면 판정(`group-view.ts`·`group-deep-view.ts`·`kept-view.ts`는 TASK-15·16·17). 컴포넌트(TASK-14). 인수 테스트와 그 `support/`. `GroupStore` 인터페이스와 세 구현.

## 3. Commit 로드맵

각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 한 줄을 돌려 초록이어야 한다. 게이트와 단위 테스트는 이 래퍼로만 돌린다. 인수 테스트 확인용으로만 단일 파일 실행을 쓴다. 예: `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/group-store-failure.test.ts`.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 굳히기·나가기·지우기·`groupHttpStatus` | `apps/web/server/groups/group-actions.ts` `apps/web/server/groups/__tests__/group-actions-leave.test.ts` | 새 테스트(판정 순서·null 빈값·경계값을 새로 쓰므로 테스트 파일을 같은 batch 에 둔다)와 gate_verify |
| 2 | 만들기·들어오기 | `apps/web/server/groups/group-actions.ts` `apps/web/server/groups/__tests__/group-actions-join.test.ts` | 새 테스트(보상·요청 id 멱등·`setCookie` 조건)와 gate_verify |
| 3 | route handler 넷 | `apps/web/app/api/groups/route.ts` `apps/web/app/api/groups/[id]/join/route.ts` `apps/web/app/api/groups/[id]/leave/route.ts` `apps/web/app/api/groups/[id]/delete/route.ts` `apps/web/server/groups/__tests__/group-routes.test.ts` | 새 테스트와 TC-038 단일 파일 초록과 gate_verify |
| 4 | 그룹 상세 결제 시작 갈래 | `apps/web/server/fortune-calendar/start-purchase.ts` `apps/web/server/fortune-calendar/start-purchase.test.ts` | 수정한 테스트와 TC-068 단일 파일 초록과 gate_verify |
| 5 | 그룹 상세 열어보기 접근과 갈래 | `apps/web/server/groups/group-deep-open.ts` `apps/web/server/fortune-calendar/open-period-deep.ts` `apps/web/server/groups/__tests__/group-deep-open.test.ts` `apps/web/server/fortune-calendar/open-period-deep.test.ts` | 새 테스트·수정한 테스트와 gate_verify |
| 6 | 지우기 batch `sqliteD1` 측정 | `apps/web/server/groups/__tests__/group-delete-batch.test.ts` | 새 테스트(통과와 문장 수 로그)와 gate_verify. 마지막에 V5 다섯 명령 |

### batch 별 구현 메모

batch 1 (`group-actions.ts` 대략 130줄 추가)
- 모듈 안 `defaultDeps()` 가 `{ groups: getGroupStore(), purchases: getPurchaseStore(), owners: getOwnershipReader(), results: getResultCreator(), persons: getPersonSource(), clock: { now: getNow }, newGroupId }` 를 만든다. `getResultCreator` 는 `server-only` 를 끌어온다. 단위 테스트는 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 를 건다(기존 `start-purchase.test.ts` 와 같은 방식).
- `freezeGroupDeepPanels({ groupId, viewer, reason, now }, deps)`: `findGroup` 이 null 이면 `[]`. `purchases.listGroupDeepPurchases(groupId)` 에서 `viewerResultId === viewer.resultId && refundedAt === null` 인 구매만 고른다(결제 확인 전과 환불 처리 중 포함). 구매마다 `groups.findKeptPanel(purchase.id)` 가 있으면 건너뛴다. 없으면 `loadGroupDeepBody` 로 동료 내용을 만들어 `KeptPanelInput` 을 쌓는다. `panel.groupCreatedAt` 은 그룹 행의 `createdAt` 이고 `viewerMemberNo` 는 `viewer.memberNo` 이며 `keptAt` 은 `now` 다. 한 호출 안에서 같은 구매 id 를 두 번 만들지 않게 `Set` 으로 막는다. `loadGroupDeepBody` 는 `@/server/fortune-calendar/deep-content` 에서 가져온다.
- `leaveGroup`: `findGroup` 이 null 이면 `no_group`. `resolveViewer(groupId, cookie, { groups, owners })` 가 null 이면 `forbidden`. 굳히기(`reason: "left"`) 뒤에 `groups.leaveGroup(groupId, viewer.resultId, panels)` 를 부른다. `removed` 가 거짓이면 다시 `findGroup` 해서 null 이면 `no_group` 아니면 `forbidden` 이다. 성공이면 `{ status: "left", groupDeleted }`.
- `deleteGroup`: `findGroup` 이 null 이면 `no_group`. `owners.ownedResultIds(cookie)` 에 `group.creatorResultId` 가 있고 `listMembers` 에도 그 결과가 있을 때만 진행한다. 아니면 `forbidden` 이다(나간 만든 사람의 그룹은 누가 보내도 거절). 지금 멤버마다 굳히기(`reason: "deleted"`)를 돌려 판을 모으고 `groups.deleteGroup(groupId, panels)` 를 부른다.
- 네 action 의 본문 전체를 `try/catch` 로 감싼다. 던진 오류는 `console.error("[fortune-calendar] group_action_failed", 동작, 메시지)` 를 남기고 `{ status: "error", code: "store_failed" }` 로 바꾼다. 응답 모양은 TC-038 의 `STORE_FAILED` 와 정확히 같아야 한다.
- `groupHttpStatus`: `created`·`joined`·`left`·`deleted` 는 200 이다. `full` 409 와 `no_group` 404 를 낸다. 오류는 `invalid_input`·`not_korean` 이 400 이고 `forbidden` 403 과 `store_failed` 500 이다.

batch 2 (`group-actions.ts` 대략 100줄 추가)
- `createGroup`: `resultId` 또는 `requestId` 가 빈 문자열이면 `invalid_input` 이다. `isKoreanLocale(locale)` 이 거짓이면 `not_korean` 이다. `owners.ownedResultIds(cookie)` 에 `resultId` 가 없으면 `forbidden` 이다. 이 셋은 저장소에 쓰기 전에 거른다. 그다음 `groups.createGroup({ id: deps.newGroupId(), creatorResultId, requestId, now })` 를 부른다. 던지면 A2 의 조건부 재시도(진짜 충돌일 때만 한 번)를 하고 아니면 `store_failed` 다. 성공이면 `{ status: "created", groupId, groupPath(locale, id), invitePath(locale, id) }`.
- `joinGroup` 차례(ADR-0007 2절 들어오기):
  1. `invalid_input`(빈 `requestId`·`groupId`)과 `not_korean` 을 먼저 거른다.
  2. `findMemberByRequest(groupId, requestId)` 가 있으면 `ResultCreator.create` 를 부르지 않고 그 멤버로 `joined` 를 낸다. `setCookie` 는 `ownershipSetCookieValue(member.resultId) ?? ""` 로 다시 만든다.
  3. `findGroup` 이 null 이거나 사람 있는 멤버(`persons.person` 이 null 이 아님)가 0명이면 `no_group` 이다. `listMembers.length >= GROUP_MAX_MEMBERS` 면 `full` 이다. 둘 다 아무것도 저장하지 않는다(create 호출 0).
  4. `parseJoinInput(form)` 이 null 이면 `invalid_input` 이다. 아니면 `results.create(input, locale)` 를 부른다.
  5. `groups.addMember({ groupId, resultId: created.resultId, requestId, now })`. `added` 면 `joined` 와 `created.setCookie` 를 낸다. `already_added` 인데 멤버 결과가 방금 만든 결과와 다르면(같은 요청 id 가 동시에 둘 들어온 경우) 방금 만든 결과를 지우고 기존 멤버 결과로 쿠키를 다시 만든다. `full`·`no_group`·던짐이면 `results.remove(created.resultId)` 를 부른다. `remove` 가 던져도 로그만 남기고 원래 결과(`full`·`no_group`·`store_failed`)를 돌려준다. 실패 결과에는 `setCookie` 칸이 아예 없다.

batch 3 (route 4개)
- 공통: 첫 줄에서 `isPhaseReleased("group")` 가 거짓이면 저장소와 본문을 읽지 않고 `new Response(null, { status: 404 })` 를 낸다. 인수 시험이 `release` 모듈을 바꿔 끼우므로 `@/server/fortune-calendar/release` 에서 가져온다.
- 만들기: `await request.json().catch(() => null)` 로 읽는다. `resultId`·`requestId`·`locale` 이 모두 문자열이 아니면 `invalid_input` 400 이다. 쿠키는 `request.headers.get("cookie")` 다. 응답은 `Response.json(result, { status: groupHttpStatus(result) })`.
- 들어오기: `await request.formData()` 가 던지면 `invalid_input` 400 이다. `requestId` 와 `locale` 은 `String(form.get(...) ?? "")` 로 읽는다. 결과가 `joined` 이면 본문에서 `setCookie` 를 뺀 객체를 `Response.json` 으로 만들고 `headers.append("Set-Cookie", setCookie)` 를 한다(`setCookie` 가 빈 문자열이면 헤더를 달지 않는다). `params` 는 `await ctx.params` 로 푼다.
- 나가기·지우기: 본문 없음. `params` 와 쿠키만 action 에 넘긴다.

batch 4 (`start-purchase.ts`)
- 80행 임시 거절을 지운다. `not_released` 뒤에서 `product === "group-deep"` 이면 모듈 안 비공개 함수로 처리한다. 순서는 ADR-0006 2절을 따른다. `findGroup` 이 null 이면 `not_found` 다. `resolveViewer(subjectId, cookieHeader, { groups: deps.groups, owners: deps.owners })` 가 null 이면 `forbidden` 이다. `listMembers` 행 수가 1 이하이면 `solo_group` 이다. 이 읽기가 던지면 `store_failed` 다. 세 거절 모두 `createPendingPeriodPurchase` 와 결제 요청 앞에서 끝난다.
- 통과하면 `viewerResultId: viewer.resultId` 로 `createPendingPeriodPurchase` 를 부른다. 복귀 주소는 `periodReturnPath({ ..., viewerResultId, groupStillMember: true })` 로 만든다. 안 그러면 지금 시그니처가 던진다. week·year 갈래 코드는 한 줄도 바꾸지 않는다. 함수 인자 `_cookieHeader` 는 `cookieHeader` 로 이름만 바꾼다(타입 불변).

batch 5 (`group-deep-open.ts`와 `open-period-deep.ts`)
- `resolveGroupDeepOpen`: ① `owners.ownedResultIds(cookie)` 에 `viewerResultId` 가 없으면 `denied forbidden`. ② `findPeriodPurchase({ product: "group-deep", subjectId: groupId, periodKey: String(year), viewerResultId })` 가 null 이면 `denied not_found`. ③ `listMembers(groupId)` 에 viewer 가 있으면 사람과 소축 값이 있는 동료가 0명일 때 `denied not_openable` 을 낸다(열어서 환불 길을 닫지 않는다). 동료가 있으면 `{ access: "group", purchase }`. ④ 멤버가 아니면 `findKeptPanel(purchase.id)` 가 없을 때 `denied forbidden` 이다. 판이 있으면 결과 있는 동료 행이 0명일 때 `denied not_openable` 이고 아니면 `{ access: "kept", purchase, panel }`.
- `keptDeepBody(panel, deps)`: `listKeptPeers(panel.purchaseId)` 중 `persons.person` 이 null 이 아닌 행의 `content` 를 모아 `GroupDeepBody`(`{ year: panel.year, members }`)로 낸다.
- `openPeriodDeep` 의 group-deep 갈래: 입력 검사(`isYearKey(periodKey)` 이고 `viewerResultId` 가 빈 문자열이 아닌 문자열이어야 하며 아니면 `invalid_input`)를 먼저 한다. 이어서 `resolveGroupDeepOpen` 을 부르고 `denied` 면 그 code 로 실패한다. 다음 `store.markOpened(purchase.id, now)` 가 `not_openable` 이면 실패한다. 본문은 `group` 이면 `loadGroupDeepBody` 로 `kept` 이면 `keptDeepBody` 로 만들어 `{ status: "opened", body: { product: "group-deep", body } }` 를 낸다. 스냅숏(`putDeepSnapshot`)은 쓰지 않는다(ADR-0006 2절). 기존 `try/catch` 의 `store_failed` 처리를 그대로 탄다.

batch 6 (`group-delete-batch.test.ts`)
- `createD1GroupStore(wrapped)` 로 열 명 그룹을 만든다. `wrapped` 는 `sqliteD1()` 결과의 `batch` 만 감싸 호출마다 문장 수를 기록한다. 멤버마다 group-deep 구매(메모리 구매 저장소)를 넣는다. `loadGroupDeepBody` 는 `vi.mock` 으로 동료 아홉 명 내용을 돌려주게 한다. 그 위에서 `deleteGroup` action 을 한 번 부른다. 단언은 `deleted` 성공과 그룹·멤버 행이 없음 그리고 판 열 개와 동료 행 아흔 개가 남음이다. 측정 줄 `console.info("[V4] group delete batch statements=", n, "elapsedMs=", ms)` 을 남기고 워커가 그 값을 PR 본문에 옮긴다. 문장 수는 계산상 열 판 × (판 1 + 비우기 1 + 동료 9) + 멤버 지우기 1 + 그룹 지우기 1 = 112 다. 이 값이 어긋나면 `keptStatements` 가 바뀐 것이므로 단언(`toBe(112)`)으로 고정한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | `integration_test/acceptance/fortune-calendar/group-store-failure.test.ts`(TC-fortune-calendar-038)에서 네 동작에 `failNext` 를 걸어 route 로 보낸다. 첫 응답 500·`store_failed`와 행·판 불변과 들어오기 보상 1회·`Set-Cookie` 없음 그리고 같은 본문 재전송 200 을 단언한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-038 이 통과한다. 네 동작의 저장 실패 첫 응답이 500·`store_failed` 이고 그룹·멤버 행·남은 판이 요청 전과 같으며 들어오기 보상 `remove` 1회·`Set-Cookie` 없음, 같은 본문으로 다시 보내면 200 이다. |
| V2 | 4 | integration | `integration_test/acceptance/fortune-calendar/group-confirm-before-removal.test.ts`(TC-fortune-calendar-068)에서 지우기·나가기 뒤 `confirmPeriodPayment` 가 `settled` 이고 취소 0회이며 구매 `subjectId` 가 그룹 id 이고 환불 스크립트가 구매마다 1,000원 1회다. batch 1·3 이 선행이라 batch 4 끝에서 처음 초록이 된다 | 같은 명령에서 TC-fortune-calendar-068 이 통과한다. 결제 확인 전에 그룹이 지워지거나 산 멤버가 나가도 `confirmPeriodPayment` 가 `settled` 이고 취소 요청 0회, `subjectId` 가 그룹 id 그대로, 환불 스크립트가 구매마다 1,000원 전액 1회다. |
| V3 | 1 | unit | `group-actions-leave.test.ts`: `freezeGroupDeepPanels` 가 환불된 구매를 건너뛰고 결제 확인 전 구매를 굳히며 이미 판이 있는 구매는 다시 굳히지 않는다. `leaveGroup` 이 마지막 멤버면 `groupDeleted: true` 다. `deleteGroup` 이 만든 사람 아님·나간 만든 사람이면 `forbidden` 이다. `groupHttpStatus` 표를 확인한다 | 새 비인수 단위 테스트가 메모리 저장소로 `joinGroup` 의 `full`·`no_group`·저장 실패에서 만든 결과를 지우고 `setCookie` 를 싣지 않음, 같은 `requestId` 둘째 요청이 `ResultCreator.create` 를 다시 부르지 않음, `deleteGroup` 이 만든 사람이 아니거나 나간 만든 사람이면 `forbidden`, `leaveGroup` 이 마지막 멤버면 `groupDeleted: true`, `freezeGroupDeepPanels` 가 환불된 구매를 건너뛰고 결제 확인 전 구매를 굳히며 같은 `purchase_id` 를 두 번 굳히지 않음, `groupHttpStatus` 의 `full` 409·`no_group` 404·`not_korean`·`invalid_input` 400 을 확인하고 통과한다. |
| V3 | 2 | unit | `group-actions-join.test.ts`: addMember 를 `full`·`no_group` 로 바꾼 저장소와 `failNext("addMember")` 에서 `create` 1회와 같은 id 의 `remove` 1회를 보고 결과에 `setCookie` 칸이 없음을 확인한다. 같은 `requestId` 둘째 요청은 `create` 호출 수가 늘지 않고 같은 `resultId` 를 내며 `setCookie` 를 다시 준다. 사전 확인의 `full`(10명)과 `no_group`(없는 그룹이거나 사람 있는 멤버 0명)은 `create` 0회다. 만들기의 `forbidden`·`not_korean`·`invalid_input` 과 진짜 id 충돌일 때만 한 번 재시도하는 동작도 본다 | 위 V3 문구와 같다(같은 V 를 둘째 행으로 나눴다). |
| V4 | 3 | unit | `group-routes.test.ts`: `release` 를 `group` 닫힘으로 바꿔 네 route 를 부르면 404 이고 `GroupStore` 메서드 호출이 0건이다(`vi.fn` 으로 감싼 저장소의 호출 수). 열려 있을 때는 들어오기 응답의 `Set-Cookie` 헤더가 있고 본문에는 `setCookie` 칸이 없다 | 새 비인수 단위 테스트가 `group` 단계가 닫히면 네 route handler 가 404 이고 저장소를 읽지 않음, `startPeriodPurchase(group-deep)` 가 혼자인 그룹 `solo_group`·없는 그룹 `not_found`·멤버 아님 `forbidden` 이고 세 경우 결제 요청 0 임을 확인하고 통과한다. |
| V4 | 4 | unit | `start-purchase.test.ts`: 메모리 그룹 저장소와 `owners` 대역으로 `solo_group`(멤버 1명)과 `not_found`(그룹 없음)와 `forbidden`(쿠키 결과가 멤버 아님)을 만든다. 세 경우 모두 `countingRequester().orderIds` 가 비고 구매 행이 0개다. 멤버가 둘 이상이면 `started` 이고 행의 `viewerResultId` 가 멤버 결과 id 다 | 위 V4 문구와 같다(같은 V 를 둘째 행으로 나눴다). |
| V4 | 6 | unit | `group-delete-batch.test.ts`: 멤버 열 명에 각자 group-deep 구매가 있는 그룹을 `createD1GroupStore(sqliteD1())` 위에서 `deleteGroup` 한 번으로 지워 성공하고 문장 수 112 를 기록한다. 측정값은 PR 본문에 옮긴다 | 멤버 열 명에 그룹 상세 구매가 있는 지우기 batch 를 `sqliteD1()` 에서 한 번 돌려 성공하는지 잰 결과를 PR 본문에 싣는다(ADR-0007 3절 리스크). |
| V4(열어보기 갈래 보조 / task V 없음) | 5 | unit | `group-deep-open.test.ts`와 `open-period-deep.test.ts`: 소유 쿠키에 없는 `viewerResultId` 는 403 이고 구매 없음은 404 다. 멤버에 동료가 있으면 `group` 이고 나간 멤버에 남은 판이 있으면 `kept` 다. 동료 0명은 양쪽 모두 409 다. 남은 판이 없는 비멤버는 403 이다. 성공하면 `markOpened` 를 1회 부른다 | 이 항목은 task V 에 없는 범위 항목이라 옮길 문구가 없다. 범위 2절 문구: `open-period-deep.ts` 의 group-deep 갈래(`viewerResultId` 가 소유 쿠키에 없으면 403). |
| V5 | 6 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` 과 `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 와 `corepack pnpm --filter @crossfate/web lint` 와 `corepack pnpm build` 를 이 순서로 돌려 모두 종료 코드 0 을 확인한다. batch 마다는 gate_verify 래퍼가 같은 묶음을 본다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크 1(스텁 시험이 굳어 있음): `start-purchase.test.ts` 137행과 `open-period-deep.test.ts` 169행이 스텁의 `invalid_input` 을 그대로 고정하고 있다. 구현을 채우면 이 두 시험이 빨개진다. 대응: batch 4 와 5 가 해당 시험을 같은 commit 에서 새 갈래 시험으로 바꾼다. 다른 케이스는 건드리지 않는다.
- 리스크 2(TC-038 의 재시도 함정): 만들기에서 던짐을 무조건 재시도하면 `failNext` 가 한 번만 걸려 있어 인수 시험이 깨진다. 대응: 진짜 충돌(`findGroup(id)` 가 있음)일 때만 한 번 다시 뽑는다. batch 2 단위 테스트에 두 경우를 모두 둔다.
- 리스크 3(굳히기와 나가기 사이 경합): 굳히기를 읽은 뒤 `leaveGroup` 전에 다른 요청이 구매를 시작하면 그 구매는 판 없이 남는다. 대응: 이번 범위에서는 막지 않는다. 그 구매는 나간 뒤 "남은 판 없음"으로 보여 403 이 되고 환불 길은 열려 있다.
- 리스크 4(`loadGroupDeepBody` 호출처 제한): 호출처가 `group-deep-view.ts`·`group-actions.ts`·`open-period-deep.ts` 셋으로 정해져 있다. 대응: `group-actions.ts` 와 `open-period-deep.ts` 만 부르고 `group-deep-open.ts` 는 부르지 않는다(`keptDeepBody` 는 굳힌 행만 읽는다). 기존 `deep-content-callers.test.ts` 가 gate_verify 에 들어 있어 어기면 잡힌다.
- 리스크 5(D1 batch 크기): 열 명에 구매가 있는 지우기가 112 문장 한 batch 다. 구매가 해마다 쌓이면 곱으로 는다(세 해면 약 336). 대응: batch 6 이 현재 규모의 문장 수를 기록하고 PR 본문에 싣는다. 실제 D1 의 한도 초과는 `sqliteD1` 로 못 재므로 개발 서버 확인은 이 task 밖이다(남은 위험 (a)).
- 리스크 6(쿠키 재발급 직접 import): `group-actions.ts` 가 `@/lib/ownership` 를 import 하면 `next/headers` 를 끌어온다. 대응: `result-creator.ts` 가 이미 같은 import 를 하고 있어 새 의존이 아니다. 단위 테스트는 `OWNER_SECRET` 환경 값을 세우고 `@/node_modules/next/headers.js` 를 대체한다(인수 시험 `module-mocks.ts` 와 같은 방식).
- 공용 심볼 fan-in: graphify skip 사유는 worktree 에서 graphify MCP 를 hook 이 막는다는 지시다. 대신 변경의 성격으로 갈음한다. `group-actions.ts` 의 공개 심볼은 시그니처가 그대로이고 지금 호출처는 route 스텁 네 개의 `import type` 뿐이다. `start-purchase.ts` 와 `open-period-deep.ts` 는 export 시그니처가 불변이다(`OpenPeriodDeepDeps` 의 선택 칸 추가는 호환). 읽은 호출처는 각자의 단위 테스트와 인수 시험 지원 코드(`startDeps`·`callGroupRoute`)와 `app/api/fortune-calendar/open/route.ts` 다. caller 수를 수치로 확인하지는 못했다.
- 트레이드오프: 단계 닫힘 응답을 본문 없는 404 로 두면 클라이언트가 JSON 파싱을 시도할 때 실패한다. 단계가 닫히면 화면 자체가 없어 호출되지 않으므로 받아들인다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3(batch 1 행): 굳히기가 환불 구매 건너뜀·결제 확인 전 구매 굳힘·기존 판 재굳힘 없음·같은 구매 id 한 번만, leaveGroup 마지막 멤버 groupDeleted true, deleteGroup 만든 사람 아님·나간 만든 사람 forbidden, groupHttpStatus 표 모두 단위 테스트로 충족. 게이트 green(5/5) | skip: worktree 에서 graphify 막힘(지시). group-actions 공개 시그니처 불변, 호출처는 route 스텁의 import type 뿐 | 환불 건너뛰기 조건을 지우자 "환불된 구매는 건너뛰고 결제 확인 전 구매는 굳힌다" 가 빨강(expected [p-paid, p-pending, p-refunded] to deeply equal [p-paid, p-pending]), 원복 후 초록 | 테스트: `apps/web/server/groups/__tests__/group-actions-leave.test.ts`. 테스트 이름: describe freezeGroupDeepPanels(환불된 구매는 건너뛰고 결제 확인 전 구매는 굳힌다 / 이미 판이 있는 구매는 다시 굳히지 않는다 / 같은 구매 id 가 두 번 나와도 한 번만 굳힌다 / 기간 키가 해 꼴이 아닌 구매는 굳히지 않는다 / 그룹이 없으면 빈 배열이다), leaveGroup(멤버가 나가면 left 이고 그룹은 남는다 / 마지막 멤버가 나가면 groupDeleted 가 참이다 / 없는 그룹은 no_group 이고 멤버 아닌 쿠키는 forbidden 이다 / 나가는 멤버의 구매를 판으로 남긴다 / 저장소가 던지면 store_failed 로 바꾼다), deleteGroup(4건), groupHttpStatus(결과별 상태 코드 표를 따른다). 케이스 판단: 판정 순서·null 빈값·경계(해 꼴 아닌 키, 그룹 없음)를 새로 씀. 주석 문체: 한국어 평서문. 모킹: deep-content 만 vi.mock(본문 조립은 TASK-9 몫) |
| 2 | V3(batch 2 행): 보상 remove 1회와 같은 id(full·no_group·failNext addMember), 실패 결과에 setCookie 칸 없음, 같은 requestId 둘째 요청은 create 수 불변·같은 resultId·쿠키 재발급, 사전 확인 full·no_group 은 create 0회, 만들기 forbidden·not_korean·invalid_input, 진짜 충돌일 때만 한 번 재시도 모두 단위 테스트로 충족. 게이트 래퍼 gate_verify.sh 는 워커 세션 권한이 막아 메인이 돌렸고 green(checks=5). 단일 파일 vitest 29건(leave 15 + join 14) 초록 | skip: worktree 에서 graphify 막힘(지시). createGroup·joinGroup 시그니처 불변 | joinGroup catch 의 compensate() 를 지우자 "멤버 추가가 던지면 store_failed 이고 만든 결과를 한 번 지우며 쿠키 칸이 없다" 가 빨강(expected [] to deeply equal [ 'r-new-1' ]), 원복 후 초록 | 테스트: `apps/web/server/groups/__tests__/group-actions-join.test.ts`. 테스트 이름: describe createGroup(빈 값·한국어 아님·소유 쿠키에 없는 결과는 저장소에 쓰기 전에 거른다 / 만들면 그룹 주소와 초대 주소를 낸다 / 던졌는데 뽑은 id 가 진짜 다른 그룹과 겹쳤으면 한 번 다시 뽑는다 / 던졌는데 겹친 그룹이 없으면 다시 뽑지 않고 store_failed 다), joinGroup(10건: 빈 요청 id·한국어 아님 선거름 / 들어오면 joined / 같은 요청 id 둘째 요청 / 정원 full / no_group / 폼 틀림 / 추가가 full·no_group 이면 보상 / 추가가 던지면 보상 / 보상 remove 가 던져도 원래 결과 / 동시 같은 요청 id). 케이스 판단: 판정 순서·재시도 조건·보상 경계를 새로 씀. 주석 문체: 한국어 평서문. 모킹: server-only·next/headers 만 vi.mock, 저장소는 메모리 구현 |
| 3 | V1(integration): TC-fortune-calendar-038 단일 파일 초록(네 동작 failNext 첫 응답 500 store_failed, 들어오기 보상 1회·Set-Cookie 없음, 재전송 200). V4(batch 3 행, unit): group 단계 닫힘이면 네 route 404 본문 없음·action 호출 0, 들어오기 Set-Cookie 헤더 있고 본문에 setCookie 칸 없음 모두 단위 테스트로 충족. 게이트 래퍼 gate_verify.sh 는 워커 세션 권한이 막아 못 돌림(메인이 돌릴 것). 단일 파일 vitest groups 폴더 14파일 + TC-038 = 15파일 137건 초록. 보정: TC-038 만들기 재전송이 500 이라 group-actions.ts defaultDeps 의 results 를 지연 getter 로 바꿈(만들기가 결과 생성기를 만들다 던지던 문제) | skip: worktree 에서 graphify 막힘(지시). route 4개는 스텁의 시그니처(POST) 불변, defaultDeps 변경은 파일 안 비공개 | 들어오기 route 가 setCookie 를 Set-Cookie 헤더로 옮기지 않게 하자 "joined 면 Set-Cookie 헤더를 달고 본문에서 setCookie 칸을 뺀다" 가 빨강(expected null to be 'own_r2=sig; Path=/'), 원복 후 초록 | 테스트: `apps/web/server/groups/__tests__/group-routes.test.ts`. 테스트 이름: describe group 단계가 닫힌 route(네 route 모두 본문 없는 404 이고 action 을 부르지 않는다), 만들기 route(본문 세 칸과 쿠키 헤더를 action 에 넘기고 결과 상태를 낸다 / 본문이 JSON 이 아니거나 칸이 문자열이 아니면 invalid_input 400 이다), 들어오기 route(joined 면 Set-Cookie 헤더를 달고 본문에서 setCookie 칸을 뺀다 / setCookie 가 빈 문자열이면 헤더를 달지 않는다 / full 은 409 이고 헤더가 없다 / multipart 로 읽을 수 없는 본문이면 invalid_input 400 이다), 나가기·지우기 route(나가기는 params 와 쿠키만 넘기고 action 결과를 그대로 낸다 / 지우기는 forbidden 을 403 으로 낸다). 초록 확인한 인수 테스트: `integration_test/acceptance/fortune-calendar/group-store-failure.test.ts`. 케이스 판단: 단계 닫힘·본문 해석 실패·헤더 이동 경계를 새로 씀. 주석 문체: 한국어 평서문. 모킹: server-only, release 모듈, group-actions 의 네 action 만 vi.mock(저장소 동작은 batch 1·2 단위와 TC-038 이 덮음) |
| 4 | V4(batch 4 행, unit): solo_group·not_found·forbidden 에서 결제 요청 0·구매 행 0, 멤버 둘 이상이면 started 이고 행의 viewerResultId 가 멤버 결과 id, 그룹 저장소가 던지면 store_failed. 충족, 게이트 래퍼 green(checks=5). V2(integration, TC-fortune-calendar-068): 미충족. 단일 파일 실행이 첫 줄 `expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE)` 에서 빨강이다. `components/fortune-calendar/group-messages.ts` 의 GROUP_PAGE_MESSAGES_KO 가 빈 문자열 스텁(TASK-14 컴포넌트 몫, 이 task 손대지 말 것 목록)이라 결제 시작·확인 코드까지 가지 못한다. 구현 문서가 가정한 batch 4 끝 초록이 이 선행(문구 상수)을 빠뜨렸다. 메인 판단: GROUP_PAGE_MESSAGES_KO 의 글자 칸만 UXDR-0007 2절 정본(`test/acceptance/fortune-calendar/support/group-canonical.ts` 의 CANONICAL_GROUP_PAGE)대로 채우고 함수 칸과 다른 화면 상수는 TASK-14 몫으로 스텁에 남겼다. 그 뒤 TC-068·TC-038 단일 파일 초록, 게이트 래퍼 green(checks=5) | skip: worktree 에서 graphify 막힘(지시). startPeriodPurchase 시그니처 불변(내부 `_cookieHeader` 를 `cookieHeader` 로 이름만 변경), 추가는 모듈 안 비공개 함수 | `listMembers().length <= 1` 을 `<= 0` 으로 바꾸자 "멤버가 한 명뿐인 그룹이면 solo_group 이고 결제 요청도 새 행도 없다" 가 빨강(expected started to deeply equal error solo_group), 원복 후 초록 | 테스트: `apps/web/server/fortune-calendar/start-purchase.test.ts` ← V4 — 케이스 5개(스텁 고정 시험 1개를 교체) / 판정 순서 2·경계값 1·null 빈값 1·화면 동작 0·기타(저장 실패 변환) 1. 테스트 이름: describe 기간 상품 결제 시작 > 그룹 상세(그룹이 없으면 not_found 이고 결제 요청도 새 행도 없다 / 소유 쿠키의 결과가 멤버가 아니면 forbidden 이고 결제 요청도 새 행도 없다 / 멤버가 한 명뿐인 그룹이면 solo_group 이고 결제 요청도 새 행도 없다 / 멤버가 둘 이상이면 started 이고 구매 행에 보는 사람의 결과 id 가 남는다 / 그룹 저장소가 던지면 store_failed 이고 결제 요청이 없다), 제목 5개 대조 걸린 것 없음. 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 초록 확인한 인수 테스트: `integration_test/acceptance/fortune-calendar/group-store-failure.test.ts`(TC-038). 주석 문체: 직역·의인화·자리 0건. 모킹: 없음(메모리 저장소와 소유 대역) |
| 5 | V4 보조(열어보기 갈래, task V 없음, unit): 소유 쿠키에 없는 viewerResultId 403, 구매 없음 404, 지금 멤버에 동료(결과·소축 값 있음)가 있으면 group, 나간 멤버에 남은 판이 있으면 kept, 동료 0명 409(양쪽), 남은 판 없는 비멤버 403, 성공 시 markOpened 1회와 열람 시각 저장 모두 단위 테스트로 충족. 스텁 고정 시험 1개(그룹 상품은 400)를 새 갈래 시험으로 교체했고 week·year 시험은 그대로 통과. 단일 파일 vitest groups+fortune-calendar 폴더와 TC-038·TC-068 합쳐 55파일 555건 초록. 게이트 래퍼 gate_verify.sh 는 워커 세션 권한이 막아 못 돌림(메인이 돌릴 것). typecheck·lint 도 래퍼 몫이라 미실행 | skip: worktree 에서 graphify 막힘(지시). resolveGroupDeepOpen·openPeriodDeep 시그니처 불변, OpenPeriodDeepDeps 선택 칸 persons 추가는 호환, keptDeepBody 는 신규 export(호출처는 open-period-deep.ts 하나) | resolveGroupDeepOpen 의 소유 쿠키 검사 줄을 지우자 "소유 쿠키에 보는 사람의 결과가 없으면 구매가 있어도 forbidden 이다"(group-deep-open.test.ts)와 "보는 사람의 결과가 소유 쿠키에 없으면 403 이고 열람 시각을 저장하지 않는다"(open-period-deep.test.ts)가 빨강(expected 200 to be 403), 원복 후 초록 | 테스트: `apps/web/server/groups/__tests__/group-deep-open.test.ts` ← V4 보조 — 케이스 10개 / 판정 순서 4·null 빈값 5·경계값 0·단위 변환 0·화면 동작 0(남은 판 본문 1개는 null 빈값). `apps/web/server/fortune-calendar/open-period-deep.test.ts` ← V4 보조 — 케이스 7개(스텁 고정 시험 1개를 교체) / 판정 순서 4·null 빈값 3. 테스트 이름: describe 그룹 상세 열어보기 접근(소유 쿠키에 보는 사람의 결과가 없으면 구매가 있어도 forbidden 이다 / 그 멤버 기준의 그 해 구매가 없으면 not_found 이다 / 지금 멤버이고 결과와 소축 값이 있는 동료가 있으면 group 접근이다 / 지금 멤버인데 동료가 모두 나갔으면 not_openable 이다 / 지금 멤버인데 동료의 결과를 지웠으면 not_openable 이다 / 지금 멤버인데 동료의 소축 값이 없으면 not_openable 이다 / 나간 멤버에게 남은 판이 있고 결과가 있는 동료 행이 있으면 kept 접근이다 / 나간 멤버에게 남은 판이 없으면 forbidden 이다 / 남은 판의 동료 결과가 모두 지워졌으면 not_openable 이다), 남은 판 본문(결과가 아직 있는 동료의 굳힌 내용만 모으고 연도는 판의 해다), 그룹 상세 열어보기(지금 멤버가 동료가 있는 자리를 열면 열람 시각을 저장하고 지금 동료의 본문을 스냅숏 없이 돌려준다 / 나간 멤버가 남은 판을 열면 굳힌 동료 내용을 돌려주고 동료 본문을 새로 만들지 않는다 / 보는 사람의 결과가 소유 쿠키에 없으면 403 이고 열람 시각을 저장하지 않는다 / 보는 사람의 결과 id 를 빼거나 해가 네 자리가 아니면 400 이다 / 그 해의 구매가 없으면 404 이다 / 동료가 없는 자리는 409 이고 열람 시각을 저장하지 않는다 / 남은 판이 없는 나간 멤버는 403 이고 남은 판의 동료 결과가 모두 지워졌으면 409 이다). 제목 17개 대조 걸린 것 없음. 케이스 판단: 시나리오 17개 = 케이스 17개. 단 open-period-deep.test.ts 의 마지막 두 케이스("400"·"403 과 409")는 전제가 둘인 시나리오를 한 시험에 묶었다. 주석 문체: 직역·의인화·자리 0건. 모킹: server-only 와 deep-content(loadGroupDeepBody)만 vi.mock, 저장소·구매는 메모리 구현. 리뷰 반영(메인): 본문을 먼저 만든 뒤 열람 시각을 남기게 순서를 바꾸고 `apps/web/server/fortune-calendar/open-period-deep.test.ts` 의 describe 그룹 상세 열어보기 > "지금 동료의 본문을 만들다 던지면 500 이고 열람 시각을 저장하지 않는다" 를 더함. 옛 순서(markOpened 먼저)를 Edit 로 넣자 `expected 2026-10-14T03:00:00.000Z to be null` 로 빨강, 복구 후 초록 |
| 6 | V4(batch 6 행, unit): 멤버 열 명에 각자 group-deep 구매가 있는 그룹을 createD1GroupStore(sqliteD1()) 위에서 deleteGroup 한 번으로 지워 deleted 성공, batch 한 번에 문장 112개, 그룹·멤버 행 없음, 판 10개·동료 행 90개 남음. 충족. 측정 줄 `[V4] group delete batch statements= 112 elapsedMs= 2`. 실제 D1 의 원자성·요청당 문장 수 한도는 sqliteD1 이 흉내 내지 못해 테스트 주석에 적음. V5: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=c27ed99` | skip: 신규 테스트 파일 하나뿐이라 export 심볼 변경 없음 | 동료 내용 mock 을 아홉 명에서 여덟 명으로 줄이자 "한 batch 로 성공하고 ... 문장은 112개다" 가 빨강(expected [ 102 ] to deeply equal [ 112 ]), 원복 후 초록 | 테스트: `apps/web/server/groups/__tests__/group-delete-batch.test.ts` ← V4 — 케이스 1개 / 경계값 1(문장 수 112 고정, 열 명 상한 규모)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 테스트 이름: describe 멤버 열 명에 그룹 상세 구매가 있는 그룹 지우기(한 batch 로 성공하고 판 열 개와 동료 행 아흔 개를 남기며 문장은 112개다), 제목 1개 대조 걸린 것 없음. 케이스 판단: 시나리오 1개 = 케이스 1개, V 대응(측정은 단언과 함께 둠). 주석 문체: 직역·의인화·자리 0건. 모킹: server-only 와 deep-content(loadGroupDeepBody)만 vi.mock, 그룹 저장소는 sqliteD1 위 D1 구현, 구매는 메모리 구현 |

## N. Notes

- 그룹 동작 TC 의 대부분(TC-fortune-calendar-029·030·034·035·036·041·063·085 등)은 페이지 렌더까지 봐야 끝나므로 TASK-15·16 의 V 다. 이 task 의 route 가 그 시험들의 입구가 되므로 응답 모양(`left`·`deleted` 본문과 404 `no_group`)을 바꾸지 않는다.
- 나가기 응답을 잃고 다시 누르면 403(마지막 멤버였으면 404 `no_group`)이 보인다(ADR-0007 3절 Negative). 다시 그리면 상태는 맞다.
- 계획 전에 읽은 원문은 `context/TASK-0a.md` 의 ADR-0006 2절(결제 시작 거절 그룹 갈래)과 ADR-0007 2절(만들기·들어오기 1~5·굳히기·나가기·지우기·열어보기 접근)과 6절 시그니처다. 원문과 이 문서가 다르면 원문이 이긴다.
- 착수 지점: 0f1cc79
- 인수 시험이 쓰는 `callGroupRoute` 는 `FORTUNE_CALENDAR_GUARDED_ROUTES` 의 `groups-leave`·`groups-delete` 모듈 경로(`apps/web/app/api/groups/[id]/leave/route.ts` 등)를 import 한다. 파일 경로를 옮기지 않는다.
