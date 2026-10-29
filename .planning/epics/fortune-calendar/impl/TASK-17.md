<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: fortune-calendar
task-id: TASK-17
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-17.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-17 한국어 결과 페이지에 그룹 자리(만들기·지금 든 그룹 링크)와 남은 그룹 상세 자리를 붙이고 세 상품의 한국어가 아닌 화면·환불 흐름을 끝까지 맞춘다

## 판정 요약

- 만드는 것: UI task 다. 스텁인 `getKeptDeepPanels`(남은 판 판정)와 `getResultGroupArea`(그룹 링크 판정)를 채운다. 한국어 결과 페이지의 luck-deep 자리 뒤에 그룹 자리(05)와 판마다 남은 그룹 상세(09)를 붙인다. 컴포넌트(`GroupArea`·`KeptDeepPanel`)와 문구 상수는 TASK-14 가 이미 만들었다. 결제 복귀 주소(`periodConfirmRedirect` 의 group-deep 갈래)와 열어보기의 남은 판 길(`resolveGroupDeepOpen`·`keptDeepBody`)도 이미 코드에 있다. 한국어가 아닌 화면과 환불 흐름은 새 코드가 아니라 "한국어이고 `group` 단계가 열렸을 때만 두 함수를 부른다"는 한 줄 게이트와 구매 조건(결제 확인·환불 안 됨)으로 맞춘다.
- 지금 판정할 것: 아래 J1~J6. 무인 경로라 가장 관습적인 쪽으로 정했다. task V·brief·청사진과 다르게 가는 결정은 없다. J3 은 task 에 적히지 않은 필수 보완이다.
  - J1. 남은 판의 동료가 결과 있는 사람으로 0명이면 열기 전 구매여도 `all_left` 로 한다. 근거는 brief 5.9 `empty`("그 판의 동료가 0명이다")와 TC-086 이다. `resolveGroupDeepOpen` 이 같은 경우를 409 로 막는 것도 같은 이유다(열면 환불 길이 닫힌다). TASK-16 의 J1 과 같은 기준이다.
  - J2. 배치는 기존 luck-deep 구획(`ReportArea`·`Paywall`·`GenderPick`) 바로 뒤 "계산 근거" 접힘 앞이다. 그룹 자리(05)를 먼저 두고 남은 판(09)을 그 아래에 해 최근 순으로 쌓는다. brief 는 두 자리의 앞뒤를 못 박지 않았고 인수 시험도 앞뒤를 보지 않는다. TC-069 는 그룹 자리 안에서 링크 목록이 만들기 버튼보다 앞인 것만 본다.
  - J3. `GroupArea`·`KeptDeepPanel` 은 `"use client"` 인데 받는 `messages` 에 함수 칸이 있다(`linkLabel`·`title`·`groupLine`·`reasonNotice`·`memberLabel`·`axisLine`). 서버 페이지가 이 상수를 그대로 넘기면 Next 가 "함수를 클라이언트 컴포넌트에 넘길 수 없다"며 던진다. TASK-6 J4 가 `pastItem` 에서 같은 문제를 겪었다. 인수 시험은 `renderToString` 이라 이를 못 잡는다. 그래서 두 컴포넌트의 `messages` prop 을 선택으로 바꾼다. 생략하면 컴포넌트가 `group-messages.ts` 의 한국어 상수를 직접 쓴다. 페이지는 `messages` 를 넘기지 않는다. 상수를 넘기는 기존 단위 테스트 호출은 그대로 동작한다.
  - J4. `?paid=kept:<groupId>:<year>` 는 같은 groupId·year 의 판에만 결제 확인 문구를 켠다. 맞는 판이 없는 표지는 무시한다. `group-view.ts` 의 `paidOf` 와 같은 규칙이다.
  - J5. `getResultGroupArea` 는 소유 쿠키에 그 결과가 있으면 지금 든 그룹이 없어도 `{ links: [] }` 를 낸다. `null` 이 아니다. 페이지는 UX-05 `empty` 대로 링크 목록 없이 제목·소개·만들기 버튼만 그린다. TC-086 이 `links` 가 `[]` 인 것을 단언한다.
  - J6. 갈래 `creator` 는 `group.creatorResultId === resultId` 일 때만이다. 만든 사람이 나간 그룹에 남은 다른 멤버는 `invited` 다.
- 남은 위험:
  - 이 task 가 머지되면 epic 의 자동 TC 83개가 모두 green 이어야 한다. V1~V5 의 인수 시험 열다섯 건은 큰 `module-mocks` 에 기대므로 실패 원인이 mock 쪽일 수 있다. batch 마다 해당 파일을 `corepack pnpm exec vitest run <파일>` 로 따로 돌려 가른다.
  - 그룹 페이지(TASK-15·16)에 J3 과 같은 문제가 있어 보인다. `GroupDeepArea`("use client")에 함수 칸이 있는 `GROUP_PAGE_MESSAGES_KO` 를 그대로 넘긴다. 이 task 범위 밖이라 고치지 않고 N절에 적는다.
  - 이 계획을 쓴 세션은 Bash 가 막혀 `verify_gate_mapping.py` 를 돌리지 못했다. 표를 손으로 맞췄다. 워커나 오케스트레이터가 한 번 돌려 `GATE_MAPPING=green` 을 확인한다.
  - `context/TASK-0a·0b·5.md` 는 전수로 읽지 못했다. TASK-0a 의 `getKeptDeepPanels`·`getResultGroupArea` 계약 줄(652·656행)과 인수 시험 열다섯 건과 코드를 근거로 삼았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면은 없다. 그룹 자리와 남은 판은 기존 결과 페이지 안의 요소(화면 안 섹션)이고 컴포넌트가 이미 있다. 라우트·모달 라우트·바텀시트로 따로 띄우는 대안은 배제한다. 근거는 둘이다. 만들기는 확인 창 없이 버튼 한 번에 같은 자리에서 `created` 꼴로 바뀐다(brief 5.5 `created` 의 "페이지 이동 없이 바뀐다"). 남은 판은 결과 페이지에 쌓이는 판이라고 UXDR-0008 이 정했다. 시안 헤더의 닫기 모양은 근거로 쓰지 않았다.
- A2: 판정은 서버 함수가 하고 컴포넌트는 값만 읽는다. 두 함수는 `getGroupView` 와 같은 모양으로 `deps ?? { getGroupStore() 등 }` 를 쓴다. 인수 시험이 `@/server/groups/group-store` 등을 `module-mocks` 로 갈아 끼우므로 기본 deps 는 반드시 `getGroupStore()`·`getPurchaseStore()`·`getOwnershipReader()`·`getPersonSource()` 를 통해 얻는다.
- A3: `getResultGroupArea(resultId, locale, cookieHeader, deps?)` 의 순서는 다음과 같다.
  1. `owners.ownedResultIds(cookieHeader)` 에 `resultId` 가 없으면 `null` 이다.
  2. `groups.listGroupsOfResult(resultId)` 를 읽는다. 지금 멤버인 그룹이 created_at 내림차순으로 나온다. 저장소가 정렬하므로 다시 정렬하지 않는다.
  3. 그룹마다 `{ groupId, createdAt, role, groupPath: groupPath(locale, groupId) }` 를 만든다. `groupPath` 는 `group-actions.ts` 의 기존 export 다. TC-069 가 `/ko/group/<id>` 를 단언한다.
- A4: `getKeptDeepPanels(resultId, cookieHeader, deps?)` 의 순서는 다음과 같다.
  1. 소유 쿠키에 `resultId` 가 없으면 `[]` 다. 이 판정 전에는 저장소를 읽지 않는다.
  2. `groups.listKeptPanels(resultId)` 를 읽는다. year 내림차순이고 같은 해는 group_created_at 내림차순이다. 저장소가 정렬한다.
  3. 판마다 `purchases.findById(panel.purchaseId)` 를 읽는다. 행이 없거나 `paymentConfirmedAt === null` 이거나 `refundedAt !== null` 이면 그 판을 뺀다. 결제 확인 전 판은 확인된 뒤에야 보인다(TC-075 첫 단언이 확인 전 0건을 본다). 환불되면 열람 시각이 있어도 사라진다(TC-065·080).
  4. `groups.listKeptPeers(purchaseId)` 에서 `persons.person(peer.peerResultId) !== null` 인 동료 행만 남긴다. 결과를 지운 동료가 빠진다(TC-066·076·078). `onResultDeleted` 정리가 빠졌어도 여기서 걸러진다.
  5. 남은 동료가 0이면 `{ kind: "all_left" }` 다. 아니고 `purchase.openedAt === null` 이면 `{ kind: "pre_open", toc: GROUP_DEEP_SECTION_TITLES }` 다(목차 세 항목, UXDR-0008). 그 밖에는 `{ kind: "opened", members: 남은 동료의 content }` 다. 본문은 새로 계산하지 않고 굳힌 `peer.content` 만 쓴다. `loadGroupDeepBody`·`groupDeepMembers` 는 부르지 않는다.
  6. 반환은 판마다 `{ purchaseId, groupId, groupCreatedAt, year, reason, state }` 다.
- A5: 페이지 게이트는 `const groupOpen = isKoreanLocale(locale) && isPhaseReleased("group")` 한 곳이다. 거짓이면 쿠키를 읽지도 않고 두 함수를 부르지 않는다. TC-051 이 한국어가 아닌 렌더 동안 `getKeptDeepPanels`·`getResultGroupArea` 0회와 이 에픽 Key 0개를 본다. 결과 opengraph 이미지(`opengraph-image.tsx`)는 건드리지 않는다. TC-065 가 이미지 요청 동안 `getKeptDeepPanels` 호출 0회를 지킨다.
- A6: 쿠키 헤더는 `(await headers()).get("cookie")` 다. 페이지가 이미 `headers` 를 가져온다. 두 함수 모두 시각을 받지 않으므로 `now` 는 필요 없다.
- A7: `searchParams` 는 지금 `yearOpen` 분기 안에서만 읽는다. `?paid=kept:...` 를 읽으려고 분기 앞으로 한 번 끌어올린다(`const query = await searchParams;`). 기존 `year`·`paid` 처리는 같은 `query` 를 그대로 쓴다.
- A8: 문구는 새로 만들지 않는다. 그룹 자리는 `GROUP_AREA_MESSAGES_KO` 에서 나온다. 남은 판은 `KEPT_PANEL_MESSAGES_KO` 에서 나온다. 열기 전·결제 확인 문구는 `periodDeepMessagesKo("group-deep", String(panel.year), false)` 에서 나온다. `pastItem` 함수 칸은 서버에서 떼고 넘긴다. 결과 페이지의 기존 year 블록과 같은 방식이다(`rest as PeriodDeepMessages`).
- A9: 인수 시험은 QA 소유라 고치지 않는다. 시험이 읽는 모양에 구현을 맞춘다.
  - TC-065·067·075~078·086 은 `09.kept_area`·`kept_title`·`kept_group`·`kept_notice`·`paid_notice`·`toc_item`·`pre_open_notice`·`open_notice`·`open_button`·`deep_member_label`·`axis_score`·`axis_reading`·`work_tips`·`all_left_notice` Key 를 읽는다. `KeptDeepPanel` 이 모두 이미 가진다.
  - TC-069·027 은 `05.group_area`·`group_links`·`group_link_item`(href 가 `/ko/group/<id>`)·`group_link_role`·`create_button` 을 읽는다. `GroupArea` 가 모두 이미 가진다.
  - TC-051 은 `vi.spyOn(resultGroupArea, "getResultGroupArea")` 와 `vi.spyOn(keptView, "getKeptDeepPanels")` 로 호출 수를 센다. 페이지는 두 함수를 모듈 import 이름으로 직접 부른다. 다른 모듈에 감싸 재수출하지 않는다.
  - TC-075 (가)는 `periodConfirmRedirect` 값과 `confirmPayment` 반환값의 `redirectTo` 가 `/ko/result/r-b?paid=kept:G1:2027` 이고 반환값에 다른 키가 없는 것을 본다. 이 갈래는 `products.ts`(`periodConfirmRedirect` 129~143행)와 `actions.ts`(`PeriodConfirmPaymentActionResult = { redirectTo }`)에 이미 있다. 이 task 는 새로 만들지 않고 batch 3 에서 시험 통과로 확인한다. 어긋나면 그 어긋남만 고친다. 고치기 전에 판정 요약에 올린다.

## 2. 영향 파일

모든 경로는 worktree 안에서 Read·Grep 으로 실재를 확인했다. qmd 는 이 worktree 경로를 색인하지 않고 graphify 는 worktree 에서 막혀 있다. 그래서 좌표를 task 2절과 인수 시험 파일과 단일 파일 Read 로 얻었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/kept-view.ts` | 수정 | 스텁(`[]` 고정)을 A4 대로 채운다. 타입(`KeptPanelState`·`KeptDeepPanelView`)과 시그니처는 그대로 둔다. 머리 주석의 "스텁" 문장을 현재 상태로 고친다 | read |
| `apps/web/server/groups/__tests__/kept-view.test.ts` | 신규 | 판정 순서와 null 빈값을 메모리 저장소로 본다. 쿠키 없음 `[]` · 결제 확인 전과 환불 제외 · 결과 없는 동료 제외 · `all_left`/`pre_open`/`opened` · 정렬 · 열기 전 판이 본문을 만들지 않음 | read |
| `apps/web/server/groups/result-group-area.ts` | 수정 | 스텁(`null` 고정)을 A3 대로 채운다. 타입과 시그니처는 그대로 둔다. 머리 주석을 고친다 | read |
| `apps/web/server/groups/__tests__/result-group-area.test.ts` | 신규 | 쿠키 없음 null · 쿠키 있고 그룹 없음 `{ links: [] }` · 갈래 `creator`/`invited` · 최근 순 · `groupPath` 를 메모리 저장소로 본다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | luck-deep 구획 뒤에 `GroupArea`(null 아닐 때)와 판마다 `KeptDeepPanel` 을 단다(A5·A7·A8·J2·J4). `searchParams` 읽기를 끌어올린다. import 를 더한다 | read |
| `apps/web/components/fortune-calendar/GroupArea.tsx` | 수정 | `messages` 를 선택 prop 으로 바꾼다. 생략하면 `GROUP_AREA_MESSAGES_KO` 를 쓴다(J3) | read |
| `apps/web/components/fortune-calendar/KeptDeepPanel.tsx` | 수정 | `messages` 를 선택 prop 으로 바꾼다. 생략하면 `KEPT_PANEL_MESSAGES_KO` 를 쓴다(J3) | read |
| `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx` | 수정 | 두 컴포넌트를 `messages` 없이 그려도 같은 문구가 나오는 케이스를 더한다(J3) | read |

**손대지 말 것**: 결과 페이지의 올해 영역(TASK-8)과 열람 기록(TASK-9)의 기존 줄. luck-deep 자리(`ReportArea`·`Paywall`·`GenderPick`·`PurchaseReceipt`). TC-025·050 골든. 결과 opengraph 이미지(`apps/web/app/[locale]/result/[id]/opengraph-image.tsx`). 굳히기와 판 저장(TASK-13의 `group-actions.ts`·`leaveGroup`·`deleteGroup`). 그룹 페이지(TASK-15·16). 남은 판의 새해 구매 버튼과 그룹 주소 링크(두지 않는다, REQ-fortune-calendar-047). `group-deep-open.ts`·`open-period-deep.ts`(열어보기 접근과 본문). 인수 시험 파일과 `integration_test/acceptance/fortune-calendar/support/` 도우미.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 남은 판 판정 `getKeptDeepPanels` | `apps/web/server/groups/kept-view.ts` · `apps/web/server/groups/__tests__/kept-view.test.ts` | 판정 순서(쿠키 → 구매 조건 → 동료 거르기 → 상태)와 null 빈값(동료 0명·판 0건)을 새로 쓴다. 새 테스트 `kept-view.test.ts` 가 받는다. 인수 `kept-after-delete`(065)·`kept-peer-removed`(066)·`kept-after-leave-confirmed`(077)의 서버 함수 단언(`state.kind`)을 확인한다 |
| 2 | 그룹 링크 판정 `getResultGroupArea` | `apps/web/server/groups/result-group-area.ts` · `apps/web/server/groups/__tests__/result-group-area.test.ts` | 판정 순서(쿠키 → 지금 멤버 그룹 → 갈래)와 null 빈값(쿠키 없음 null · 그룹 없음 `{ links: [] }`)을 새로 쓴다. 새 테스트 `result-group-area.test.ts` 가 받는다. 인수 `result-group-links`(069)의 `getResultGroupArea` 단언 두 줄을 확인한다 |
| 3 | 결과 페이지에 그룹 자리·남은 판 배치 | `apps/web/app/[locale]/result/[id]/page.tsx` · `apps/web/components/fortune-calendar/GroupArea.tsx` · `apps/web/components/fortune-calendar/KeptDeepPanel.tsx` · `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx` | 이 batch 가 끝나면 한국어 결과 페이지에 그룹 자리와 남은 판이 보인다. 조건부 렌더 게이트(한국어·단계·소유 쿠키)는 인수 integration 이 받는다. `messages` 생략 렌더는 `group-ux-keys.test.tsx` 가 받는다. 인수 027·051·059·065~067·069·071·075~080·086 이 모두 통과해야 한다 |

batch 1·2 는 서버 판정이라 화면 효과가 없다. 두 함수는 서로 독립이고 결함 종류(판정 순서·null 빈값)가 몰려 있어 단위 테스트로 먼저 못 박는다. 위젯 신설과 배치를 나누는 경우는 아니다. 위젯은 TASK-14 가 만들었다. batch 3 에서 화면에 처음 나타난다. 크기 추정은 batch 1 이 구현 50줄에 테스트 110줄, batch 2 가 구현 30줄에 테스트 70줄, batch 3 이 페이지 55줄에 컴포넌트 12줄과 테스트 25줄이다. 각 batch 는 파일 5개 이하이고 diff 200줄 이하다.

검증 명령은 한 줄뿐이다. 게이트·테스트는 이 래퍼로만 돌린다.

```
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar
```

인수 테스트(`corepack pnpm test test/acceptance integration_test/acceptance`, CIC-0002)는 V 확인 기록용이다. 워커는 개별 인수 테스트 파일을 `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/<파일>.test.ts` 로 따로 돌려 어느 batch 가 어느 시험을 풀었는지 가를 수 있다. 게이트 판정은 위 래퍼의 결과를 따른다. 인수 결과는 CIC-0002 요약 줄(통과 83개)로 PR 본문에 싣는다(task N절).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `result-group-links.test.ts`(069): 결과 r-a 가 G1·G2·G3 을 만들고 G2 에서 나가고 G3 을 지웠다. A 쿠키 렌더에 `05.group_link_item` 1개와 href `/ko/group/<G1>` 과 라벨 `2027년 2월 1일에 만든 그룹` 과 역할 `내가 만든 그룹` 이 있다. 링크 목록이 만들기 버튼보다 앞이다. B 쿠키는 `초대받아 들어간 그룹` 이다. 쿠키 없는 렌더는 `05.group_area` 0개이고 응답에 G1~G3 아이디가 없고 `getResultGroupArea` 가 null 이다. `group-create.test.ts`(027): 소유 쿠키 렌더에 `group_area` 1·`create_button` 1 이고 낯선 쿠키 렌더에 `group_area` 0 이다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-027·069 가 통과한다. 소유 브라우저만 만들기와 그룹 자리, 지금 든 그룹 G1 링크 하나와 역할 문구, 쿠키 없는 브라우저의 `getResultGroupArea` null. <!-- style-exempt: task V 원문 --> |
| V1 | 2 | unit | `result-group-area.test.ts`: 쿠키에 결과 없음 → null (저장소 읽기 0회). 쿠키 있고 멤버 그룹 없음 → `{ links: [] }`. 만든 사람이면 `creator` 이고 들어온 사람이면 `invited` 다. 링크는 created_at 내림차순이고 `groupPath` 가 `/ko/group/<id>` 다 | 같은 명령에서 TC-fortune-calendar-027·069 가 통과한다. 소유 브라우저만 만들기와 그룹 자리, 지금 든 그룹 G1 링크 하나와 역할 문구, 쿠키 없는 브라우저의 `getResultGroupArea` null. <!-- style-exempt: task V 원문 --> |
| V1 | 3 | widget | `group-ux-keys.test.tsx`: `GroupArea` 를 `messages` 없이 그려 제목·소개·버튼·역할 문구가 `GROUP_AREA_MESSAGES_KO` 와 같다. 링크 라벨은 `linkLabel(createdAt)` 값이다 | 같은 명령에서 TC-fortune-calendar-027·069 가 통과한다. 소유 브라우저만 만들기와 그룹 자리, 지금 든 그룹 G1 링크 하나와 역할 문구, 쿠키 없는 브라우저의 `getResultGroupArea` null. <!-- style-exempt: task V 원문 --> |
| V2 | 1, 3 | integration | `kept-after-delete.test.ts`(065): 지우기 전 B 의 그룹 페이지 동료 1·3 글자 기록이 지운 뒤 B 결과 페이지 `09.kept_area` 의 글자와 같다. 쿠키 없는 렌더와 C 의 렌더에는 없다. 환불 시각이 생기면 판이 사라진다. `kept-peer-removed.test.ts`(066): C 가 결과를 지우면 동료 3 의 글자가 B 의 응답 어디에도 없다. `kept-unopened-deleted.test.ts`(067): 열지 않은 채 지워진 판이 열기 전 표시이고 열어본 뒤 지운 때의 내용이 보인다. `group-all-left.test.ts`(071): 동료 0명 판에 `all_left_notice` 문구가 있다 | 같은 명령에서 TC-fortune-calendar-065·066·067·071 이 통과한다. 지운 그룹의 판이 지운 때의 문자열, 쿠키 없음·사지 않은 멤버·환불 뒤 0건, 동료 결과를 지우면 그 동료만 빠짐, 열지 않은 판의 열기 전 표시와 열어보기 뒤 굳힌 내용, 동료 0명 판의 문구. <!-- style-exempt: task V 원문 --> |
| V2 | 1 | unit | `kept-view.test.ts`: 쿠키에 결과 없음 → `[]` (저장소 읽기 0회). 판 두 개의 정렬(해 최근 순이고 같은 해는 만든 날짜 최근 순). 구매가 결제 확인 전이거나 환불됨이면 그 판 제외 (환불은 `openedAt` 이 있어도). 결과 없는 동료 행 제외. 남은 동료 0명 → `all_left` (열기 전 구매 포함). 열지 않음 → `pre_open` 과 목차 세 항목. 연 구매 → `opened` 와 굳힌 content 그대로. 본문 생성 함수 호출 0회 | 같은 명령에서 TC-fortune-calendar-065·066·067·071 이 통과한다. 지운 그룹의 판이 지운 때의 문자열, 쿠키 없음·사지 않은 멤버·환불 뒤 0건, 동료 결과를 지우면 그 동료만 빠짐, 열지 않은 판의 열기 전 표시와 열어보기 뒤 굳힌 내용, 동료 0명 판의 문구. <!-- style-exempt: task V 원문 --> |
| V2 | 3 | widget | `group-ux-keys.test.tsx`: `KeptDeepPanel` 을 `messages` 없이 그려 제목·그룹 줄·까닭 문장·`all_left` 문구가 `KEPT_PANEL_MESSAGES_KO` 와 같다 | 같은 명령에서 TC-fortune-calendar-065·066·067·071 이 통과한다. 지운 그룹의 판이 지운 때의 문자열, 쿠키 없음·사지 않은 멤버·환불 뒤 0건, 동료 결과를 지우면 그 동료만 빠짐, 열지 않은 판의 열기 전 표시와 열어보기 뒤 굳힌 내용, 동료 0명 판의 문구. <!-- style-exempt: task V 원문 --> |
| V3 | 1, 3 | integration | `kept-after-leave-unconfirmed.test.ts`(075): 결제 확인 전 남은 판 0건이다. 확인 뒤 `?paid=kept:G1:2027` 렌더에 열기 전 판 1개와 결제 확인 문구(까닭 문장 뒤)가 있다. 같은 행의 `periodConfirmRedirect` 와 `confirmPayment` 반환 `redirectTo` 가 같은 주소이고 키가 하나다. 열어본 뒤 동료 표시가 나오고 기준 시각을 옮겨도 같은 판이며 쿠키 없는 렌더는 0건이고 환불 스크립트 뒤 판이 0건이다. `kept-leave-peer-removed.test.ts`(076)·`kept-after-leave-confirmed.test.ts`(077)·`kept-left-peer-removed.test.ts`(078): 나간 뒤 들어온 동료가 빠지고 그 뒤 나가거나 결과를 지운 동료가 빠진다. `kept-all-left.test.ts`(086): 멤버 0명으로 지워진 그룹의 두 판이 `all_left` 이고 그룹 주소 링크가 없고 취소가 0회다 | 같은 명령에서 TC-fortune-calendar-075·076·077·078·086 이 통과한다. 결제 확인 전에 지워지거나 나간 뒤 확인된 판의 복귀 주소 `/ko/result/r-b?paid=kept:G1:2027` 와 결제 확인 문구, 같은 행의 `periodConfirmRedirect` 값과 기존 `confirmPayment` 반환값의 `redirectTo` 가 그 주소이고 반환값에 다른 키가 없음(Q-fortune-calendar-58 답), 나간 뒤 들어온 동료가 빠짐, 그 뒤 나가거나 결과를 지운 동료가 빠짐, 멤버 0명으로 지워진 그룹의 두 판이 `all_left` 이고 그룹 링크 없음·취소 0회. <!-- style-exempt: task V 원문 --> |
| V4 | 1, 3 | integration | `group-deep-leak-guard.test.ts`(059): 환불됨 같은 사지 않은 기준에서 `kept_area` 수와 금지 조각이 0건이다. 지우기·나가기 뒤 결과 페이지(`result-page`)도 같다. `group-new-year-buy.test.ts`(079): 지워진 그룹과 나간 그룹의 남은 판에 2027 판이 보이고 새해 구매 문구가 없다. `refunded-hidden.test.ts`(080): 세 상품의 환불된 구매는 연 적이 있어도 지난 목록과 본문이 응답에 없다 | 같은 명령에서 TC-fortune-calendar-059·079·080 이 통과한다. 그룹 쪽 보호 경로와 지우기·나가기 뒤 결과 페이지에 사지 않은 기준의 금지 목록 0건, 해가 바뀐 뒤 남은 판에 새해 구매 버튼 없음, 세 상품의 환불된 구매가 연 적이 있어도 보이지 않음. <!-- style-exempt: task V 원문 --> |
| V5 | 3 | integration | `non-korean-hidden.test.ts`(051): 한국어가 아닌 모든 로캘에서 경우 다섯(궁합 둘·결과 셋)을 세션별로 렌더한다. 렌더가 던지지 않고 이 에픽 Key 가 0개이고 그룹 링크가 0이고 금지 조각이 0이다. `getKeptDeepPanels`·`loadPeriodDeepBody`·`getResultGroupArea` 호출이 0회다. 세션 O 렌더가 골든과 같다. 한국어 렌더(대조군)는 r-b 에서 그룹 링크 href `/ko/group/<G1>` 와 `kept_area` 1 이다. 세 상품 결제 시작은 모든 한국어 아닌 로캘에서 `{ status: "error", code: "not_korean" }` 이고 결제 요청이 0회다 | 같은 명령에서 TC-fortune-calendar-051 이 통과한다. 한국어가 아닌 궁합·결과 페이지가 산 상세·그룹 링크·남은 판·열기 전 표시를 그리지 않고 그 동안 `getKeptDeepPanels`·`getResultGroupArea`·`loadPeriodDeepBody` 0회, 세션 O 렌더가 골든과 같으며, 세 상품 결제 시작이 `not_korean` 이다. <!-- style-exempt: task V 원문 --> |
| V6 | 1, 2, 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 install·test(acceptance 제외)·typecheck·lint·build 를 돌린다. 새 단위 테스트 둘과 고친 단위 테스트도 이 단계에서 같이 돈다. 호출처 확인은 `rg -n "getKeptDeepPanels\|getResultGroupArea" apps/web --glob '!**/*.test.*'` 이다. `rg` 가 hook 에 막히면 같은 패턴을 `apps/web/app`·`apps/web/server` 로 좁힌 Grep 으로 돌린다. 결과는 결과 페이지(`page.tsx`)와 정의 파일 둘뿐이어야 하고 `opengraph-image.tsx` 에 없어야 한다. 출력을 PR 본문에 옮긴다 | `rg -n "getKeptDeepPanels\|getResultGroupArea" apps/web --glob '!**/*.test.*'` 의 호출이 결과 페이지와 정의 파일뿐이고 결과 opengraph 이미지에 없다(PR 본문에 출력). `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 --> |

화면 동작 V(V1~V5 의 렌더 단언)는 모두 integration 이 받는다. 판정 순서와 null 빈값은 unit 이 받고 `messages` 생략 렌더는 widget 이 받는다. 눈으로만 보는 칸은 없다. 열어보기를 누른 뒤 클라이언트 전환과 초점은 TASK-14 소관이라 이 task 의 V 가 아니다. 실기기 측정 V 는 없다.

## 5. 리스크·트레이드오프

- 리스크 R1(공용 심볼 fan-in). 수정하는 export 는 `getKeptDeepPanels`·`getResultGroupArea`(스텁을 채움)와 컴포넌트 `GroupArea`·`KeptDeepPanel`(prop 을 선택으로 완화)이다. 운영 호출처는 현재 0곳이다. `apps/web/server` 와 `apps/web/app` 에서 두 함수 이름을 Grep 했고 정의 파일 말고는 나온 곳이 없었다. 이 task 가 첫 호출처로 결과 페이지 한 곳을 더한다. 컴포넌트 호출처는 단위 테스트 둘(`group-ux-keys.test.tsx`·`kept-deep-panel.test.tsx`)뿐이고 prop 을 넓히기만 하므로 기존 호출이 그대로 동작한다. graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혔고 변경이 internal 스텁 채움과 선택 prop 완화뿐이다. caller 0 은 대조군이 없어 확정이 아니라 Grep 근거의 추정이다.
- 대응: 호출처가 0이라 batch 분할이나 호환 전략이 필요 없다. 워커가 batch 3 에서 V6 의 호출처 출력을 뽑아 예상(페이지 + 정의 파일 둘)과 같은지 본다.
- 리스크 R2(서버 컴포넌트에서 클라이언트로 함수 prop). J3 에서 다룬 문제다. 인수 시험(`renderToString`)이 못 잡고 실제 Next 런타임에서만 터진다. 대응은 두 컴포넌트가 상수를 직접 쓰게 하고 페이지는 `messages` 를 넘기지 않는 것이다. `deepMessages` 는 `pastItem` 을 떼고 넘긴다. 워커는 `messages.ts` 에서 `PeriodDeepMessages` 의 나머지 칸이 문자열뿐인지 확인한다. batch 3 뒤에는 `corepack pnpm dev` 로 소유 쿠키가 있는 한국어 결과 페이지를 열어 직렬화 오류가 없는지 한 번 본다(`apps/web/.dev.vars` 에 `PAYMENT_MODE=dev` 와 `OWNER_SECRET` 이 필요하다. AGENTS.md 검증 절). 이 확인은 게이트가 아니라 워커 자가검증 기록의 몫이다.
- 리스크 R3(개인정보). 남은 판은 "내 결과가 저장된 이 브라우저에만 보여요"라는 문구대로 소유 쿠키가 있을 때만 그려야 한다. 쿠키 판정을 구매·그룹 읽기보다 앞에 두고(A4-1) 단위 테스트가 저장소 읽기 0회를 단언한다. 남이 연 판이 응답에 새면 사고이므로 `opened` 의 본문은 굳힌 `peer.content` 만 쓴다.
- 리스크 R4(결제 확인 전 판). 확인 전 구매는 남은 판이 있어도 보이지 않아야 한다(TC-075 첫 단언). 구매 조건 두 줄(`paymentConfirmedAt`·`refundedAt`)이 빠지면 확인 전에 판이 보이고 환불 뒤에도 남는다. 단위 테스트가 두 경우를 따로 본다.
- 리스크 R5(결과 페이지 기존 동작 회귀). `searchParams` 읽기를 끌어올리고 두 구획을 더하므로 TC-025·050 골든과 TASK-8·9 시험이 깨질 수 있다. 소유 쿠키가 없는 기존 시험은 두 함수가 `null`·`[]` 을 내므로 아무것도 더해지지 않아야 한다. 대응은 batch 3 에서 gate_verify 의 단위 테스트와 TASK-8·9 의 결과 페이지 인수 시험이 그대로 통과하는지 보는 것이다.
- 트레이드오프. 정렬을 이 함수에서 다시 하지 않고 저장소 계약(`listKeptPanels`·`listGroupsOfResult` 의 정렬 주석)에 맡긴다. 저장소 세 구현(메모리·파일·D1)이 이미 시험으로 정렬을 지킨다. 새 단위 테스트가 메모리 저장소에서 정렬이 그대로 나오는지 한 번 본다.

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
| 1 | V2 충족(서버 판정분) · unit apps/web/server/groups/__tests__/kept-view.test.ts 9건 통과. V3·V4 의 서버 판정(구매 조건·동료 거르기·all_left)도 같은 unit 이 받음. 인수 065·066·077 은 페이지 렌더 단언(09.kept_area)이 batch 3 전이라 실패(서버 함수 단언까지 못 닿음) — 화면 쪽 satisfied 는 batch 3 후 확인. V6 static · gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: worktree 에서 graphify MCP 막힘, 스텁 채움(시그니처·이름 불변)이고 운영 호출처 0 (Grep 근거 추정, 대조군 없음) | 환불 조건(`refundedAt !== null`)을 지움 → 새 테스트 "환불된 구매의 판은 열어본 적이 있어도 빠진다" 실패(`expected [ 'u2', 'u1' ] to deeply equal [ 'u2' ]`), 복구 뒤 green. 결제 확인 전·동료 거르기·쿠키 순서 되돌리기는 안 돌림 | 테스트: apps/web/server/groups/__tests__/kept-view.test.ts ← V2 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 6·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(서버 판정분) · unit apps/web/server/groups/__tests__/result-group-area.test.ts 5건 통과. 인수 069 는 서버 함수 호출은 되나 페이지 렌더 단언(링크 목록)이 batch 3 전이라 실패 — 화면 쪽 satisfied 는 batch 3 후 확인. V6 static · gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: worktree 에서 graphify MCP 막힘, 스텁 채움(시그니처·이름 불변)이고 운영 호출처 0 (Grep 근거 추정, 대조군 없음) | creator 비교를 `!==` 로 뒤집음 → "그룹을 만든 결과는 creator…"·"만든 사람이 나간 그룹…" 2건 실패(`expected [ 'invited' ] to deeply equal [ 'creator' ]`). 쿠키 판정 줄을 지움 → "소유 쿠키에 그 결과가 없으면…null" 실패(`expected { links: [...] } to be null`). 둘 다 복구 뒤 green | 테스트: apps/web/server/groups/__tests__/result-group-area.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 1<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 widget 충족 · group-ux-keys.test.tsx(GroupArea messages 생략 렌더 1건). V2 widget 충족 · 같은 파일(KeptDeepPanel messages 생략 렌더 1건). V1·V2·V3·V4 integration 부분 충족 · 인수 027·059·066·067·069·071·075·079·080·086 통과, 065(테스트가 claimRefund 없이 completeRefund 를 불러 메모리 저장소가 던짐)·076·078(reset 이 페이지 렌더 앞이라 getKeptDeepPanels 1회가 센다)·077(C 렌더에서 B 의 2028 요령 문장이 C 의 2027 판 문장과 겹침)은 인수 시험 쪽 원인으로 실패. V5 미충족 · 051 은 Promise.all 로 다섯 경우를 동시에 세워 앞 네 경우가 마지막 경우의 저장소를 읽음(주/해 본문 false), 그룹 링크 href·kept_area 1 은 맞음. V6 static 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5. 호출처는 page.tsx 와 정의 파일 둘뿐이고 opengraph-image.tsx 에 없음 | skip: worktree 에서 graphify MCP 막힘. 컴포넌트 prop 을 선택으로 넓히기만 했고 호출처는 단위 테스트 둘뿐(Grep 근거, 대조군 없음) | GroupArea 렌더 조건 `groupArea !== null` 을 `=== undefined` 로 뒤집음 → 인수 027(`owner.area` 1 → 0)·069(`links` 1 → 0) 실패, 복구 뒤 판별자 `groupArea !== null` Grep count 1. 페이지 게이트 되돌리기는 051 이 그 앞에서 이미 실패해 못 가름 | 테스트: apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건<br>확인한 인수 시험(QA 소유, 고치지 않음): TC-027·051·059·065~067·069·071·075~080·086 |

## N. Notes

- 착수 지점: 598c8a5
- 이 task 가 epic root 에 머지되면 테스트 계획의 자동 TC 83개가 모두 green 이어야 한다. 그날 CIC-0002 요약 줄을 PR 본문에 싣는다(task N절).
- 산 멤버 자신이 결과를 지우면 그 판은 결과와 함께 사라진다(PRD N절 Q-fortune-calendar-37·50). 굳히지 않는다. 그 정리는 TASK-13 의 `onResultDeleted` 가 맡는다. 이 task 의 `persons.person(...) !== null` 거르기는 정리가 빠진 경우의 안전망이다.
- 선행 확인: `periodConfirmRedirect` 의 group-deep 갈래와 `confirmPayment` 의 `{ redirectTo }` 반환은 이미 코드에 있다(`products.ts` 129~143행과 `actions.ts` 33행). TC-075 (가)의 `redirectTo` 단언은 batch 3 에서 시험 통과로 확인한다. 인수 시험 고침은 TASK-20 소관이다.
- 이 task 범위 밖에서 발견한 것(고치지 않음): 그룹 페이지 `apps/web/app/[locale]/group/[id]/page.tsx` 가 `"use client"` 인 `GroupDeepArea` 에 `GROUP_PAGE_MESSAGES_KO`(함수 칸 `selfLabel` 등)를 `messages` 로 그대로 넘긴다. J3 과 같은 직렬화 문제라 실제 Next 런타임에서 던질 수 있다. 인수 시험이 못 잡는다. 후속 task 나 TASK-20 에서 확인할 일로 오케스트레이터에 보고한다.
- 시험 도우미 사실: `renderGroup(세션, 결과 id, { name: "result-page" })` 와 `renderResultFor` 는 한국어(`ko`) 결과 페이지를 소유 쿠키 세션으로 그린다. TC-051 은 `NEXT_PUBLIC_PREVIEW_LOCALES=all` 로 모든 로캘 페이지를 연다.

## 오케스트레이터 기록 (2026-10-29)

- 6절 batch 3 행에서 시험 쪽 원인으로 실패한다고 적은 인수 시험 다섯(TC-fortune-calendar-051·065·076·077·078)은 QA 몫으로 PR #196 이 에픽에 고쳤다. 이 가지는 그 에픽을 합쳤다(머지 커밋 `0a726a3`).
  - 051: 한국어 대조군 다섯 경우를 `Promise.all` 로 동시에 그려 `arrange()` 의 전역 상태가 덮였다. 차례로 그리게 고쳤다.
  - 065: 연 구매는 `claimRefund` 가 `opened` 로 거절해 환불 시각을 넣은 저장소 사본으로 갈아끼웠다(원문 "환불 시각을 넣고").
  - 076·078: 감시 reset 을 opengraph 호출 바로 앞으로 옮겼다.
  - 077: 두 해 요령 문장이 글자로 같아 2028 금지 목록을 보는 사람마다 만들고 자기 2027 판 문장은 뺐다. 원문 관측 결과는 그대로다.
- 이 가지 head 에서 다시 돌린 결과: `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar test/acceptance/fortune-calendar` 가 95파일 222건 모두 통과한다. `non-korean-hidden.test.ts` 의 TC-fortune-calendar-051 도 통과한다. 그래서 V5(051 통과)는 충족이고 페이지 게이트(한국어가 아닌 페이지에서 세 판정 0회)도 이 시험으로 확인된다.
