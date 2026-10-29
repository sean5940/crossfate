<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: fortune-calendar
task-id: TASK-15
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-15.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-15 그룹 페이지·들어오기 페이지를 그룹 없음·들어오기·멤버 세 갈래로 조립하고 간단판 카드와 그룹 동작, 주간 열람 기록을 붙인다

## 판정 요약

- 만드는 것: 스텁인 `getGroupView` 를 채워 `no_group`·`join`·`member` 세 갈래를 낸다. 항상 404 를 내는 두 페이지 스텁도 채운다. 단계가 닫히면 404 를 낸다. 한국어가 아니면 한국어 주소로 307 이동한다. 갈래에 따라 그룹 없음 문구·들어오기 폼·멤버 화면(간단판 카드·혼자인 그룹 안내·초대 링크·나가기·지우기)을 그린다. 그룹 페이지는 주마다 첫 열람을 한 행 남긴다. 그룹 상세 칸(`deep`·`pastYears`·`selected`·`paid`)은 null·빈 배열로 두고 TASK-16 이 채운다. 컴포넌트(TASK-14)와 route handler(TASK-13)는 이미 있어서 이 task 는 서버 뷰와 두 페이지만 쓴다.
- 지금 판정할 것: 아래 J1~J6. 무인 경로라 가장 관습적인 쪽으로 정했다. 틀렸으면 해당 줄만 바꾼다. task V·brief 와 다르게 가는 결정은 J5 하나다(task 2절이 영향 모듈로 적은 opengraph·loading 은 이미 완성돼 코드를 바꾸지 않는다).
  - J1. 한국어가 아닌 로캘은 `pageContext`(꺼 둔 로캘은 404)를 먼저 거친 뒤 307 이동한다. 인수 시험 070 이 `NEXT_PUBLIC_PREVIEW_LOCALES=all` 로 꺼 둔 로캘의 404 를 풀고 시작하는 점이 이 순서의 근거다. 이동은 저장소를 읽기 전에 끝낸다.
  - J2. 열람 기록은 그룹이 있는 갈래(멤버·들어오기 화면) 모두에서 남기고 `no_group` 에서만 남기지 않는다. task 2절의 "그룹 없음이면 남기지 않음"을 그대로 읽었다. 들어오기 주소(`/join`)는 남기지 않는다.
  - J3. 결과가 지워졌는데 정리가 빠진 멤버는 볼 때 거른다(REQ-065 와 TC-085 "정리가 빠져도 볼 때 거른다"). 사람·소축 값을 못 읽는 멤버는 없는 사람으로 센다. 거른 뒤 0명이면 `no_group` 이다. 쿠키의 결과가 거른 쪽이면 보는 사람은 멤버가 아니라서 `join` 이다. 이 판정은 저장소에 쓰지 않는다.
  - J4. `generateMetadata` 는 인수 없이 불린다(TC-043 이 `generateMetadata()` 를 그대로 부른다). `robots` 만 내고 다른 페이지와 달리 `title` 을 두지 않는다. 지금 스텁 시그니처를 유지한다.
  - J5. opengraph 와 두 `loading.tsx` 는 이미 완성돼 있다(opengraph 는 저장소를 읽지 않는 고정 그림. loading 은 결과·궁합 페이지와 같은 `LoadingScreen`). 코드는 바꾸지 않고 opengraph 머리 주석의 "스텁" 표현만 고친다(batch 4).
  - J6. 그룹 페이지의 `join` 갈래는 들어오기 페이지와 같은 `JoinForm` 을 쓴다(TC-074 가 그룹 주소를 쿠키 없이 열어도 들어오기 화면을 요구한다). `no_group` 은 페이지마다 자기 화면 Key(그룹 페이지 07·들어오기 06)를 쓴다. 모두 상태 200 이고 404 가 아니다.
- 남은 위험: (1) 새 화면 모양(여백·색)은 컴포넌트가 이미 정했고 시험은 Key·순서·href 로만 본다. (2) 인수 시험이 큰 module-mocks 에 의존해 실패 원인이 mock 쪽일 수 있다. batch 3 에서 파일 단위로 가른다. (3) `getGroupView` 운영 호출처가 지금 0곳이라 fan-in 위험은 없다(5절). (4) `verify_gate_mapping.py` 가 `skipped` 를 냈다. task 파일 V 형식을 못 읽은 것이라 배정을 손으로 확인했다(N절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 두 페이지는 이미 라우트다(`apps/web/app/[locale]/group/[id]/page.tsx`·`join/page.tsx`). 새 화면 컨테이너 대안 둘(모달 라우트와 결과 페이지 안 바텀시트)은 배제한다. 초대 링크가 주소 하나로 공유되고 쿠키 없는 브라우저가 같은 주소를 열기 때문이다. 확인 창은 TASK-14 의 `GroupConfirmDialog`(같은 컴포넌트 안 `role="dialog"`)가 맡는다.
- A2: 세 갈래 판정은 `getGroupView` 한 곳이 한다. `join` 은 `{ kind, groupId }` 두 칸뿐이어야 한다(TC-062 가 `Object.keys` 로 본다). 멤버 정보·멤버 수·점수를 싣지 않는다.
- A3: 보는 사람은 `OwnershipReader.ownedResultIds(cookie)` 가 낸 결과 id 와 살아 있는 멤버를 맞춰 정한다. 둘 이상이면 member_no 가 가장 작은 멤버다(`resolveViewer` 와 같은 규칙). `resolveViewer` 는 죽은 멤버를 거르지 못해(J3) 부르지 않고 같은 규칙을 뷰 안에서 쓴다.
- A4: 종합 점수는 `overallWorkScore(workAxisScores(보는 사람 소축 값, 동료 소축 값))` 이고 그해 한 줄은 `workYearLine(보는 사람, 동료, kstYear(now))` 이다. 종합 점수에는 해가 들어가지 않는다(TC-058 이 12-31 23:59:59 와 01-01 00:00:00 을 견준다). 동료 순서는 member_no 오름차순이다.
- A5: `isCreatorMember` 는 그룹 행의 `creatorResultId` 가 보는 사람의 결과 id 와 같은 경우다. 만든 사람이 나가면 그 id 는 멤버가 아니라서 아무에게도 참이 아니다(TC-063 과 맞는다). `isLastMember` 는 동료 0명이다. `viewerHasKeepablePurchase` 는 `listGroupDeepPurchases(groupId)` 가운데 보는 사람의 환불 안 된 구매가 있는 경우다(`freezeGroupDeepPanels` 와 같은 조건). `invitePath` 는 `invitePath(input.locale, groupId)` 다(group-actions 의 기존 함수).
- A6: 기준 시각은 `getNow()` 를 페이지가 한 번 읽어 열람 기록과 뷰에 같이 쓴다(`match/[id]/page.tsx` 와 같은 방식). 열람 기록은 던지지 않으므로 `await` 하면 되고 실패해도 화면은 그려진다.
- A7: 쿠키 헤더는 `(await headers()).get("cookie")` 다. 인수 시험의 `next/headers` 대역도 이 경로로 쿠키를 낸다.
- A8: 문구를 새로 만들지 않는다. 한국어만 도달하므로 `GROUP_PAGE_MESSAGES_KO`·`JOIN_MESSAGES_KO` 를 바로 쓴다.
- A9: 인수 시험은 QA 소유라 고치지 않는다. 시험이 기대하는 모양에 구현을 맞춘다. `getGroupView({ groupId, locale, now, selectedYear?, paid? }, cookieHeader, deps?)`·페이지 기본 export·인자 없는 `generateMetadata()`·`recordWeeklyView({ kind: "group", targetId, now, headers }, { store: getWeeklyViewStore() })` 가 그것이다.

## 2. 영향 파일

모든 경로는 worktree 안에서 Read·Glob 으로 실재를 확인했다. qmd 는 이 worktree 경로를 색인하지 않아 좌표를 task 2절·선행 impl 문서·단일 파일 Read 로 얻었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/group-view.ts` | 수정 | 스텁(`no_group` 고정)을 채운다. 타입(`GroupView`·`GroupPeerCard`·`GroupViewDeps`)과 시그니처는 그대로 둔다 | read |
| `apps/web/server/groups/__tests__/group-view.test.ts` | 신규 | 세 갈래 판정·죽은 멤버 거르기·해 경계의 종합 점수와 한 줄 단위 시험 | read |
| `apps/web/server/groups/group-redirect.ts` | 신규 | 한국어가 아닌 로캘의 이동 주소(쿼리 유지)를 만드는 순수 함수. 두 페이지가 같이 쓴다 | read |
| `apps/web/server/groups/__tests__/group-redirect.test.ts` | 신규 | 이동 주소 조합 단위 시험 | read |
| `apps/web/app/[locale]/group/[id]/join/page.tsx` | 수정 | 스텁(항상 404)을 채운다. 단계 닫힘 404·한국어 아님 307·갈래별 화면·멤버면 그룹 주소로 307. 열람 기록은 없다 | read |
| `apps/web/app/[locale]/group/[id]/page.tsx` | 수정 | 스텁을 채운다. 같은 가드·갈래별 화면·열람 기록·멤버 화면 조립 | read |
| `apps/web/app/[locale]/group/[id]/opengraph-image.tsx` | 수정 | 코드는 그대로 두고 머리 주석의 "스텁" 표현만 현재 상태로 고친다(J5) | read |
| `apps/web/app/[locale]/group/[id]/loading.tsx` · `join/loading.tsx` | 변경 없음 | 이미 `LoadingScreen` 이다(J5). 확인만 했다 | read |

참조만 하고 고치지 않는 것: `server/groups/group-actions.ts`(`groupPath`·`invitePath`)·`server/groups/work-axes.ts`(`workAxisScores`·`overallWorkScore`)·`server/fortune-calendar/year-content.ts`(`workYearLine`)·`server/fortune-calendar/kst-period.ts`(`kstYear`)·`server/fortune-calendar/{ownership,person-source,release,now-source}.ts`·`server/metrics/weekly-views.ts`·`components/fortune-calendar/{JoinForm,NoGroupNotice,GroupPeerList,GroupInviteLink,GroupActions}.tsx`·`group-messages.ts`·`ux-key.ts`.

**손대지 말 것**: 기존 1:1 초대 페이지 `app/[locale]/invite/[id]/page.tsx`. 궁합·결과 페이지와 그 열람 기록 호출(TASK-9). `GroupDeepArea`·`GroupTipsArea`와 그룹 상세 칸(`deep`·`pastYears`·`selected`·`paid`, TASK-16). 결과 페이지 그룹 자리(TASK-17). `group-deep-view.ts` 스텁(TASK-16). 들어오기 주소·opengraph·route handler 에 열람 기록을 더하는 일(남기지 않는다). 인수 시험과 그 support 도우미.

### UI 배치 (brief 5.6·5.7·UXDR-0007 대조)

| 갈래 | 위에서 아래 순서 | Key | 근거와 차이 |
|---|---|---|---|
| 들어오기(`join`, 두 페이지) | 제목 → 그룹이 있다는 문구 → 기기 안내 → 폼(생년월일 칸·버튼) | `06.join_area` 안에 `join_title`·`group_exists_notice`·`device_notice`·`join_form`(안에 `birth_input`) | brief 5.6 default 순서와 같다. 순서는 `JoinForm` 이 이미 정한다. 페이지는 `<JoinForm groupId locale="ko" messages={JOIN_MESSAGES_KO} />` 만 놓는다. 멤버 정보·수 없음 |
| 그룹 없음(들어오기 페이지) | `join_area` 안에 문구 한 줄 | `06.join_area` 안에 `06.no_group_notice` | 5.6 nogroup 과 같다. 입력 칸·버튼·점수 없음. `NoGroupNotice screen="06"` |
| 그룹 없음(그룹 페이지) | 문구 한 줄 | `07.no_group_notice` | 5.7 nogroup 과 같다. `group_page` Key 는 달지 않는다(member 갈래에만 있다. ADR-0007 N절) |
| 멤버 | 제목과 내 표시 → 간단판(머리말과 카드들 또는 혼자 안내와 초대 링크) → (TASK-16 상세 자리) → 동료가 있으면 아래 초대 링크 → 나가기·지우기 | `07.group_page` 안에 `group_title`·`self_label`·`member_list_heading`·`member_list` 또는 `solo_notice`·`member_card`(`member_label`·`overall_score`·`year_line`)·`invite_link_label`·`invite_link`·`leave_button`·`delete_button` | 5.7 default·empty 와 같다. 혼자이면 아래 초대 링크를 빼서 같은 링크를 두 번 그리지 않는다(UXDR-0007) |

brief 원문과 다르게 간 곳은 없다. 절에 없는 것(상세 자리의 빈 상태 표시)은 이 task 에서 그리지 않는다(TASK-16 소관).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `getGroupView` 서버 뷰 | `apps/web/server/groups/group-view.ts`, `apps/web/server/groups/__tests__/group-view.test.ts` | 새 단위 시험(null 빈값·판정 순서·경계값). 갈래 판정·죽은 멤버 거르기·해 경계에서 종합 점수 동일과 한 줄 변화를 본다. 이어서 TC-031·058·062·063·085 의 뷰 단언 부분을 확인한다(화면은 batch 3 뒤) |
| 2 | 한국어 아님 이동 도우미와 들어오기 페이지 | `apps/web/server/groups/group-redirect.ts`, `apps/web/server/groups/__tests__/group-redirect.test.ts`, `apps/web/app/[locale]/group/[id]/join/page.tsx` | 이동 주소 단위 시험(쿼리 유무·빈 값·배열 값). TC-029 의 들어오기 페이지와 멤버 307 부분. TC-074 의 초대 링크 화면 |
| 3 | 그룹 페이지 조립과 주간 열람 기록 | `apps/web/app/[locale]/group/[id]/page.tsx` | 인수 시험 V1~V5 전체(4절). 파일 1개 약 120줄 예상 |
| 4 | opengraph 머리 주석 정리 | `apps/web/app/[locale]/group/[id]/opengraph-image.tsx` | 코드 변경 없음. typecheck·lint. TC-044 의 opengraph 호출이 행을 만들지 않는 점이 그대로인지 확인 |

batch 3 에 페이지 본문과 열람 기록을 한 파일로 둔 이유: 열람 기록 호출이 뷰 갈래(`no_group` 이면 생략)를 알아야 해서 본문과 떼면 호출 순서를 시험할 곳이 사라진다. 200줄을 넘기면 멤버 화면 조각을 같은 폴더의 `GroupMemberScreen.tsx` 로 빼고 batch 3 을 둘로 쪼갠다.

## 4. 검증 매핑

TC 파일은 모두 `integration_test/acceptance/fortune-calendar/` 아래에 있다. 인수 테스트 명령은 `corepack pnpm test test/acceptance integration_test/acceptance` 다. 시험이 import 하는 모듈과 함수는 다음과 같다. `@/server/groups/group-view` 의 `getGroupView`. FORTUNE_CALENDAR_GUARDED_ROUTES 가 가리키는 두 페이지(`apps/web/app/[locale]/group/[id]/page.tsx`·`.../join/page.tsx`)의 기본 export 와 `generateMetadata`. `@/server/metrics/weekly-views` 의 `recordWeeklyView`·`getWeeklyViewStore`(module-mocks 의 `weeklyViewsModuleOf` 가 대체). `@/server/groups/group-actions` 의 `invitePath`·`newGroupId`.

현재 상태(계획 조사 때 파일 단위로 실행): 대상 TC 16개 가운데 030(`group-full-members`)과 041(`group-request-idempotent`)은 이미 green 이다. route handler 와 actions 만 보기 때문이다. 나머지 14개(029·031·035·036·037·043·044·058·062·063·070·074·084·085)는 red 다. 원인은 `getGroupView` 가 `no_group` 고정이고 두 페이지가 404 를 던지는 것이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3 | integration | `group-join.test.ts`(029): 들어오기 페이지에 `join_area`·`join_form`·`birth_input` 각 1개와 멤버 흔적 0. 요청 뒤 새 결과·멤버·`Set-Cookie`(헤더로만). 새 멤버의 그룹 페이지에 `group_page` 1개. 멤버 A 의 들어오기 페이지는 `/ko/group/<id>` 로 307. `group-full-members.test.ts`(030)와 `group-request-idempotent.test.ts`(041)은 이미 green 이라 회귀만 본다. `group-non-member-view.test.ts`(062): 네 브라우저(쿠키 없음·다른 결과 쿠키·나간 멤버·서명 틀린 쿠키)가 두 주소에서 `group_exists_notice`·`join_form` 각 1개이고 멤버 Key 와 점수·풀이 0건이며 뷰는 키가 `groupId,kind` 뿐인 `join`. `group-device-notice.test.ts`(074): 두 주소 모두 `group_exists_notice`→`device_notice`→`join_form` 순서이고 `birth_input` 이 폼 안 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-029·030·041·062·074 가 통과한다. 들어오기 화면의 한 사람 분 입력·안내 문장 순서, 새 결과·멤버·`Set-Cookie`, 세 저장소에서 열한 번째 거절과 동시 들어오기, 같은 요청 id 의 한 번 처리, 네 종류 비멤버 브라우저의 `join` 뷰와 점수·풀이 0건. |
| V2 | 1, 3 | integration | `group-peer-cards.test.ts`(031): B 의 동료 번호 [1,3,4]·카드 3개·종합 78·71·82·`self_label` "나: 동료 2"·C 기준 동료 1 점수 74. `group-solo-invite.test.ts`(037): 혼자일 때 `solo_notice`→`invite_link_label`→`invite_link` 순서와 href `/ko/group/<id>/join` 과 카드 0. 한 명 들어온 뒤 카드 1과 안내 0. `group-simple-year-line.test.ts`(058): 2026-12-31 23:59:59 와 2027-01-01 00:00:00 에서 종합 점수가 같고 한 줄은 `<해>년: ` + `workYearLine`. `group-creator-left.test.ts`(063): 만든 사람이 나간 뒤 B·C 에 `delete_button` 0과 `isCreatorMember` 거짓. 세 사람의 지우기 요청이 모두 403 | 같은 명령에서 TC-fortune-calendar-031·037·058·063 이 통과한다. 자기 기준 카드 수와 점수(78·71·82, 74), 혼자인 그룹 초대 안내, 두 해의 같은 종합 점수와 그해 한 줄, 만든 사람이 나간 그룹의 지우기 없음과 403. |
| V3 | 1, 3 | integration | `group-delete.test.ts`(035): 지운 그룹의 두 주소가 그룹 없음 문구 한 줄뿐이고 저장소 행 0(메모리·`sqliteD1()`·파일). 지운 그룹에 들어오기·결제 시작은 그룹 없음. `group-zero-members.test.ts`(085): 나가기 전 A 의 `group_page` 1개(대조군). 마지막 나가기와 결과 지우기 뒤 두 주소가 그룹 없음 문구뿐이다. 들어오기는 404 `{status:"no_group"}`. 나가기와 들어오기 경합 10회가 모두 한쪽으로 끝난다. `result-delete-member.test.ts`(036): 결과를 지운 멤버는 그룹에서 빠지고 만든 사람이면 그룹이 남는다. 정리가 빠져도 볼 때 거른다(J3) | 같은 명령에서 TC-fortune-calendar-035·036·085 가 통과한다. 지운 그룹·멤버 0명 그룹의 주소와 초대 링크가 그룹 없음 문구만이고 저장소 행 0(메모리·`sqliteD1()`·파일), 들어오기·결제 시작이 그룹 없음, 마지막 나가기와 들어오기가 겹쳐도 둘 가운데 하나로 끝남, 결과 지우기 정리가 빠져도 볼 때 거른다. |
| V4 | 2, 3 | integration | `group-privacy-address.test.ts`(043): 그룹을 만들고 B 가 출생 시각 포함으로 들어온 뒤 세 화면(A·쿠키 없음·새 멤버)의 href 에 `19900517`·`1988-11-02`·`0930` 등 흔적 0. 인자 없는 `generateMetadata()` 가 두 페이지 모두 `{index:false, follow:false}` 를 낸다(J4). `group-non-korean-redirect.test.ts`(070): `LOCALE_SETTINGS` 에서 ko 를 뺀 모든 로캘 × 멤버·비회원 × 쿼리 유무에서 그룹 페이지는 `/ko/group/<id>`(쿼리는 `?year=2026` 유지)·들어오기 페이지는 `/ko/group/<id>/join` 으로 모두 307 이고 그려진 본문은 없다. 이동 동안 그룹·구매 저장소 읽기는 `[]` | 같은 명령에서 TC-fortune-calendar-043·070 이 통과한다. 주소와 `href` 에 생년월일·출생 시각 꼴 0건, 두 페이지 `generateMetadata` 의 robots, 한국어가 아닌 로캘의 307 이동과 그 동안 그룹 저장소 읽기 0회. |
| V5 | 3 | integration | `weekly-view-record.test.ts`(044): 궁합·결과·그룹을 10-13·10-15·10-18(같은 주)과 10-19 에 열고 사이에 쿠키 없는 브라우저로 들어오기 화면을 열고 영어 궁합 페이지를 10-16 에 열면 종류마다 2026-10-12·10-19 주 한 행씩 6행이다. 들어오기 페이지·opengraph·route handler 둘·지운 그룹 G3 의 주소는 행을 더하지 않고 G3 주소는 그려진다. `weekly-view-privacy.test.ts`(084): `sqliteD1()` 위 `createD1WeeklyViewStore` 로 세 페이지를 연 뒤 칸이 `kind,target_id,week_start,first_viewed_at` 이고 행 값에 생년월일 꼴 0건 | 같은 명령에서 TC-fortune-calendar-044·084 가 통과한다. 궁합·결과·그룹 주소마다 주마다 한 행, 들어오기 주소·opengraph·route handler·지운 그룹 주소는 행 0, `weekly_views` 칸 넷과 생년월일 값 0건. |
| V6 | 1, 2, 3, 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 install·test(acceptance 제외)·typecheck·lint·build 를 돌린다. 새 단위 시험 두 파일도 이 단계에서 같이 돈다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V2 (보조) | 1 | unit | `server/groups/__tests__/group-view.test.ts`: 그룹 행 없음은 `no_group`. 살아 있는 멤버 0명도 `no_group`. 쿠키 없음은 `{kind, groupId}` 뿐. 쿠키 결과가 죽은 멤버면 `join`. 멤버면 peers 순서·`isLastMember`·`isCreatorMember`·`viewerHasKeepablePurchase`(환불 구매는 거짓)·`invitePath` 를 낸다. 12-31 23:59:59 와 01-01 00:00:00 에서 `overallScore` 는 같고 `year` 는 2026 에서 2027 로 바뀐다 | 위 V2 문구와 같다. 화면 없이 뷰 판정만 단위로 먼저 받는다 |
| V4 (보조) | 2 | unit | `group-redirect.test.ts`: 쿼리 없음은 `/ko/group/<id>`. `{year:"2026"}` 은 `?year=2026`. 배열·undefined·빈 값 처리. 들어오기 주소 | 위 V4 문구와 같다 |

## 5. 리스크·트레이드오프

- 리스크:
  - 공용 심볼 fan-in: 수정하는 export 는 `getGroupView` 하나다. 운영 코드 호출처가 지금 0곳이다(`apps/web` 검색에서 `group-view.ts` 자신과 `page.tsx` 주석뿐). 호출처가 생기는 곳은 이 task 의 두 페이지뿐이다. 타입과 시그니처는 바꾸지 않아 TASK-16·17 이 이어받는다. graphify skip 사유: 이 worktree 에 `graphify-out/graph.json` 이 없어 `graphify explain "getGroupView"` 가 "graph file not found" 로 끝났다. 같은 이유로 대조군 질의도 못 돌렸다. 직접 검색 결과(호출처 0)로 대신한다.
  - 갈래 판정이 사람·소축 값을 멤버 수만큼 읽는다(최대 10명 × 2회). TASK-16 의 `getGroupDeepView` 가 같은 값을 다시 읽는다. 중복 읽기는 후속 최적화 대상이고 이 task 에서 캐시를 만들지 않는다.
  - 열람 기록은 `no_group` 이 아닌 모든 요청에서 삽입을 한 번 시도한다. 같은 주 두 번째부터는 `on conflict do nothing` 이다(기존 저장소 동작).
  - `generateMetadata` 가 인수 없이도 불려야 해서 `params` 를 받는 다른 페이지와 모양이 다르다(J4). 나중에 제목이 필요하면 `params` 를 선택 인수로 받게 바꾸고 TC-043 호출과 호환되게 한다.
  - J1 의 순서가 반대(이동 먼저)여야 했다면 꺼 둔 로캘도 `/ko` 로 간다. 그 경우 `pageContext` 호출 한 줄의 순서만 바뀐다.
- 대응: batch 3 은 시험 파일을 하나씩 먼저 돌려(`corepack pnpm exec vitest run <파일>`) 16개를 모두 확인한다. 실패하면 mock 쪽(`module-mocks`)과 구현 쪽을 갈라서 본다. 전체 인수 명령은 마지막에 한 번 돈다. 게이트·테스트는 래퍼 `gate_verify.sh` 로만 돈다.
- revert-to-red(batch 끝에 워커가 한 번씩 확인하고 6절에 적는다):
  - batch 1: `getGroupView` 를 스텁(`no_group`)으로 되돌리면 새 단위 시험과 TC-031·058·062 가 red 가 된다.
  - batch 2: `group-redirect` 의 쿼리 붙이기를 빼면 단위 시험이 red 가 된다. 들어오기 페이지의 멤버 `redirect(groupPath)` 를 빼면 TC-029 가 red 가 된다.
  - batch 3: `recordWeeklyView` 호출을 빼면 TC-044·084 가 red 가 된다. `robots` 를 빼면 TC-043 이 red 가 된다. 한국어 아님 `redirect` 를 빼면 TC-070 이 red 가 된다. `no_group` 에서도 기록하게 바꾸면 TC-044(G3 주소 행 0)가 red 가 된다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2(보조) 충족 · unit apps/web/server/groups/__tests__/group-view.test.ts 18건. V2·V3 뷰 판정 부분은 단위로 충족하고 인수 TC-031·058·062·063·085 는 뷰 단언까지 통과하며 화면 단언은 페이지가 404 라 batch 3 뒤에 확인한다(satisfied: not-yet). V6 static 충족 · gate_verify.sh green checks=5 | skip: 이 worktree 에 graphify-out/graph.json 이 없다. 시그니처·타입 변경 없이 스텁 본문만 채웠고 운영 호출처는 0곳이다 | 되돌리기 2회. (1) 그룹 행 판정을 항상 no_group 으로 바꾸면 18건 중 16건 red. (2) 죽은 멤버 거르기를 항상 통과로 바꾸면 4건 red(지워진 멤버 no_group·지워진 쿠키 join·지워진 동료 카드·동료 없음). 복구 뒤 18건 green | 테스트: apps/web/server/groups/__tests__/group-view.test.ts ← V2·V3 — 케이스 18개 / 경계값 2·단위 변환 0·판정 순서 4·null 빈값 8·화면 동작 4<br>테스트 이름: 제목 18개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 18개 = 케이스 18개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4(보조) 충족 · unit apps/web/server/groups/__tests__/group-redirect.test.ts 5건. V1·V4 들어오기 페이지 부분은 integration 에서 확인했다. TC-070 의 join 항목 24개가 모두 307 이동 주소와 같고(그룹 페이지 항목만 batch 3 전이라 404), TC-074 의 invite 쪽 순서·기기 안내·폼 안 birth_input 이 기대와 같다. TC-029 는 들어오기 페이지 단언까지 통과하고 새 멤버의 그룹 페이지에서 멈춘다(batch 3 뒤 확인, satisfied: not-yet). V6 static 충족 · gate_verify.sh green checks=5 | skip: 이 worktree 에 graphify-out/graph.json 이 없다. 새 export 는 koreanGroupRedirectPath 하나이고 호출처는 이 batch 의 들어오기 페이지뿐이다 | 되돌리기 2회. (1) 쿼리 붙이기를 항상 생략으로 바꾸면 5건 중 3건 red. (2) 들어오기 페이지의 한국어 아님 redirect 를 끄면 TC-070 의 join 항목이 `/ko/group/<id>/join` 대신 멤버는 `/en/group/<id>` 이동, 비회원은 폼 본문을 그려 red. 멤버 redirect 되돌리기는 TC-029 가 그룹 페이지 단언에서 먼저 멈춰 판별하지 못했다(batch 3 뒤 재확인). 복구 뒤 단위 5건 green | 테스트: apps/web/server/groups/__tests__/group-redirect.test.ts ← V4 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 2<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1~V5 충족 · integration integration_test/acceptance/fortune-calendar/ 의 group-join(029)·group-full-members(030)·group-peer-cards(031)·group-delete(035)·result-delete-member(036)·group-solo-invite(037)·group-request-idempotent(041)·group-privacy-address(043)·weekly-view-record(044)·group-simple-year-line(058)·group-non-member-view(062)·group-creator-left(063)·group-non-korean-redirect(070)·group-device-notice(074)·weekly-view-privacy(084)·group-zero-members(085) 16개 전부 green. V6 static 충족 · gate_verify.sh green checks=5. 같이 고친 곳: group-view.ts(보는 사람 값만 못 읽는 멤버는 카드 없는 member, TC-029 대역이 새 결과의 사람 값을 안 줘서), group-view.test.ts 해당 1건, record-call-sites.test.ts(호출 허용 목록에 그룹 페이지) | skip: 공용 심볼 시그니처 변경 없음. page.tsx 는 기본 export 뿐이고 group-view.ts 는 본문만 고쳤다 | 되돌리기 5회. (1) recordWeeklyView 빼기 -> TC-044·084 red. (2) no_group 에서도 기록 -> TC-044 red(행 7개). (3) robots 빼기 -> TC-043 red. (4) 한국어 아님 redirect 빼기 -> TC-070 red. (5) join 페이지 멤버 redirect 빼기 -> TC-029 red(멤버의 들어오기 페이지가 폼을 그림). 복구 뒤 green | 테스트: 새 테스트 없음. 인수 시험 16개가 판정 검증, group-view.test.ts 1건 기대 변경, record-call-sites.test.ts 허용 목록 갱신<br>테스트 이름: 바꾼 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 판정 추가 없이 기존 케이스 수정 2건<br>주석 문체: 직역·의인화·자리 0건<br>리뷰 지적 수정으로 group-view.test.ts 에 "만든 사람의 결과 값을 못 읽고 다른 멤버가 살아 있으면 동료 카드 없는 멤버 화면이고 그룹 지우기는 보이지 않는다" 1건을 더함 |
| 4 | 코드 변경 없음(주석만). TC-044 의 opengraph 호출이 행을 만들지 않는 점은 weekly-view-record green 으로 그대로 확인. V6 static 충족 · gate_verify.sh green | skip: 주석만 고침 | 해당 없음(주석 변경) | 테스트: 해당 없음, 주석만 변경<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: ce34244
- 참고한 선행 문서: `impl/TASK-14.md`(컴포넌트 Props. A7 에서 혼자일 때 아래 초대 링크를 빼는 일은 페이지 몫이라고 정했다). `impl/TASK-9.md`·`TASK-11.md`·`TASK-13.md` 는 좌표 확인용이라 본문을 다시 열지 않았다.
- `verify_gate_mapping.py fortune-calendar TASK-15` 마지막 줄은 `GATE_MAPPING=skipped`(「검증 기준」에서 V 항목을 못 읽음)였다. task 파일 형식 때문이라 이 문서로는 고칠 수 없다. 판정을 안 한 것이므로 통과로 세지 않고 손으로 확인했다. V1~V6 이 4절에 전수 있고 게이트 칸은 integration·static·unit 뿐이며 V 문구는 task 원문 그대로 옮겼다.
