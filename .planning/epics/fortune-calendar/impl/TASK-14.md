<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: fortune-calendar
task-id: TASK-14
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-14.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-14 그룹 자리·들어오기·그룹 페이지·남은 판의 화면 컴포넌트와 그룹 문구를 처리 중·실패·확인 창 규칙대로 둔다

## 판정 요약

- 만드는 것: `apps/web/components/fortune-calendar/` 의 그룹 스텁 아홉 개와 문구·리듀서 두 개를 채운다. 그룹 만들기(05), 들어오기(06), 나가기·지우기와 확인 창(07), 동료 목록과 초대 링크(07), 내 기준 그룹 상세 자리(07), 고른 지난해 요령 자리(07), 남은 판(09)이다. 누르는 순간 진행 중이 되고 요청은 한 번만 나간다. 실패하면 문구와 다시 누를 버튼이 남는다. 나가기·지우기는 확인 창에서 확인을 눌러야 요청이 나간다. 페이지에 붙이는 일은 TASK-15·16·17 몫이다.
- 지금 판정할 것: 아래 J1~J3. J1 은 brief 06 default 와 다르게 가는 결정이다.
  - J1. 들어오기 폼은 생년월일 칸 하나(`birth_input`, `name="date"`)와 숨은 `unknownTime=on` 만 보낸다. brief 5.6 default 는 "입력 폼(생년월일 칸과 기존 1:1 초대 입력 칸)" 이고 ADR-0007 6절은 기존 1:1 초대 입력 칸 컴포넌트를 품는다고 적었다. 기존 입력은 `BirthForm`(`apps/web/components/BirthForm.tsx`)뿐이다. 이 컴포넌트는 서버 액션으로 제출하는 자기 `<form>` 이고 `useI18n()` 을 쓴다. 번역 제공자 바깥에서는 `useI18n` 이 던지는데(`apps/web/i18n/client.tsx`) 인수 시험은 제공자 없이 `JoinForm` 을 그린다. 이 폴더 소스에는 `i18n` 낱말이 없어야 한다(`no-i18n-import.test.ts`). 그래서 안에 품지 못한다. 서버 해석기 `parseJoinInput` 은 출생지·성별·시각을 선택으로 읽는다. 인수 시험 도우미 `fixtureJoinForm` 도 `date` 와 `unknownTime=on` 만 보낸다. 화면 명세 06 문구 표에도 칸 이름은 `생년월일` 하나다. `BirthForm` 은 건드리지 않는다.
  - J2. ADR-0007 N절 디자이너 확인 요청대로 동료 0명이고 지금 해 구매가 열기 전이면 서버가 `all_left` 를 낸다(TASK-16). `GroupDeepArea` 는 받은 `view.kind` 만 따른다. 화면 명세 07 empty 절은 이 경우 열기 전 자리를 보인다고 적어 다르다. 다른 자리를 PR 본문에 적는다(task 3절).
  - J3. 나가기·지우기가 404 `no_group` 으로 답하면(다른 동료가 그 사이 그룹을 지움) 오류 문구 대신 `router.refresh()` 로 같은 주소를 다시 그려 그룹 없음을 보인다. ADR 2절은 들어오기의 404 만 정했고 나가기·지우기의 404 는 근거가 없어 가장 관습적인 쪽으로 정했다.
- 남은 위험: (1) 새 컴포넌트의 모양(여백·색)은 페이지에 붙기 전에는 눈으로 못 본다. Key·순서·role 시험으로만 본다. (2) 확인 창은 `aria-modal` 에 맞춰 Tab 을 창 안에 가두지만 시험이 직접 보지 않는다. (3) `verify_gate_mapping.py` 결과는 N절에 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 들어오기 폼이 출생 시각·성별·음력·출생지 칸을 받을지 | 디자이너·기획 | 화면 명세 06 에 칸 목록이 정해지면 후속 task 로 `JoinForm` 에 더한다. 지금은 생년월일 하나 |

## 1. 가정·전제

- A1: 문구 정본은 `context/TASK-5.md` 의 6.1(05)·7.1(06)·8.1(07)·10.1(09) 문구 표와 6.2·7.2·8.2·10.2 Key 표다. task 가 "05~09 3절·4절" 이라 적은 것은 화면 명세 번호이고 08(결제 화면)은 이 task 와 무관하다. 정본과 인수 시험의 `CANONICAL_*`(`test/acceptance/fortune-calendar/support/group-canonical.ts`)가 글자까지 같음을 대조했다.
- A2: `GROUP_PAGE_MESSAGES_KO` 의 글자 칸은 TASK-13 이 이미 채웠다. 이 task 는 함수 칸(`selfLabel`·`memberLabel`·`overallScore`·`yearLine`·`axisLine`·`tipsTitle`·`tipsIntro`)과 나머지 세 상수를 채운다. 만든 날짜는 `kst-period.ts` 의 `formatYearMonthDayKo`(KST 날짜, 외부 import 없음)로 쓴다.
- A3: 컨테이너 대안은 세 가지다. (a) 확인 창을 별도 라우트로 두는 안 (b) 네이티브 `<dialog>` (c) 같은 컴포넌트 안의 `role="dialog"` 요소. (a)는 ADR 2절이 "페이지 위에 창" 이라 적었고 초점을 누른 버튼으로 돌려야 해서 배제한다. (b)는 jsdom 에서 `showModal` 이 없어 인수 시험이 못 돈다. (c)를 택한다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A4: 요청 공통 규칙은 `PreOpenBlock` 과 같다. 누르면 `useRef` 잠금을 걸고 리듀서로 `loading` 에 보낸 뒤 `fetch` 를 한 번 부른다. reject 는 offline, 2xx 밖은 error 이고 자동 재전송은 없다. 만들기·들어오기의 요청 id 는 `useState(() => crypto.randomUUID())` 로 처음 그릴 때 하나 만들어 다시 보낼 때도 그대로 쓴다. id 는 마크업에 나오지 않아 하이드레이션이 어긋나지 않는다.
- A5: 들어오기 성공은 응답의 `groupPath` 로 `router.replace`, 나가기·지우기 성공은 `router.refresh()` 다. 소유 쿠키는 같은 출처 `fetch` 응답의 `Set-Cookie` 를 브라우저가 받는다. 라우터는 `next/navigation` 의 `useRouter` 만 쓴다(인수 시험이 그 모듈을 대역으로 바꾼다).
- A6: 성공(`done`) 뒤 서버가 화면을 바꿔 줄 때까지 누른 버튼은 비활성이고 진행 문구가 남는다. 06 의 `no_group` 은 `join_area` 안에서 `NoGroupNotice` 한 줄만 그린다. 화면 명세 06 nogroup 이 이 문구만 보인다고 적었다. 06 의 `full` 은 제목과 그룹이 있다는 문구 아래 `full_notice` 만 보이고 다시 시도 버튼이 없다.
- A7: 07 `GroupPeerList` 는 동료가 없으면 머리말 아래 `member_list` 대신 `solo_notice` 와 바로 아래 `GroupInviteLink` 를 그린다. 혼자일 때 아래쪽 초대 링크 자리를 빼는 일은 페이지(TASK-17) 몫이다. 초대 링크의 글은 경로 그대로고 `href` 가 경로다. 05 만든 뒤 표시는 클라이언트에서 `window.location.origin` 을 붙인 전체 주소를 글로 보인다.
- A8: `GroupDeepArea`·`GroupTipsArea`·`KeptDeepPanel` 이 `PreOpenBlock` 에서 받는 응답은 `{ status: "opened", body: { product: "group-deep", body: { year, members } } }` 이다(`open-period-deep.ts` 103행). `members` 의 칸은 `memberNo`·`axes`(`label`·`score`·`reading`)·`workTip` 이다. `PreOpenBlock`·`NotBoughtBlock`·`PaidNotice`·`periodDeepMessagesKo` 는 고치지 않고 가져다 쓴다.
- A9: 이 폴더 소스(주석 포함)에 `i18n`·`useTranslations`·`next-intl` 낱말을 쓰지 않는다(`no-i18n-import.test.ts` 가 줄 단위로 센다).

## 2. 영향 파일

모든 경로는 worktree 안에서 Read·Glob 으로 실재를 확인했다. 이 task 의 qmd 질의(`birth_input`)는 빈 결과였다. 파일 좌표는 task·`context/TASK-0a.md` 6절과 Read 로 얻었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/fortune-calendar/group-messages.ts` | 수정 | `GROUP_AREA_MESSAGES_KO`·`JOIN_MESSAGES_KO`·`KEPT_PANEL_MESSAGES_KO` 를 채우고 `GROUP_PAGE_MESSAGES_KO` 의 함수 칸 일곱을 채운다 | read |
| `apps/web/components/fortune-calendar/group-action-state.ts` | 수정 | `groupActionReducer` 전이와 응답 분류 도우미 `classifyGroupResponse` | read |
| `apps/web/components/fortune-calendar/GroupArea.tsx` | 수정 | 05 만들기 버튼·진행 중·오류·만든 뒤 표시, 지금 든 그룹 링크 | read |
| `apps/web/components/fortune-calendar/JoinForm.tsx` | 수정 | 06 들어오기 폼(생년월일 칸, 읽기 전용 전환, full·no_group 표시) | read |
| `apps/web/components/fortune-calendar/NoGroupNotice.tsx` | 수정 | 06·07 그룹 없음 문구 | read |
| `apps/web/components/fortune-calendar/GroupConfirmDialog.tsx` | 신규 | 07 확인 창(`role="dialog"`, 초점 이동·되돌림, Esc·바깥 누르기, Tab 가두기). `GroupActions` 가 200줄을 넘지 않게 뺀다 | read |
| `apps/web/components/fortune-calendar/GroupActions.tsx` | 수정 | 07 나가기·지우기 버튼, 처리 중, 오류, 확인 창 연결, 요청 | read |
| `apps/web/components/fortune-calendar/GroupPeerList.tsx` | 수정 | 07 간단판 목록과 혼자인 그룹 안내 | read |
| `apps/web/components/fortune-calendar/GroupInviteLink.tsx` | 수정 | 07 초대 링크 이름과 링크 | read |
| `apps/web/components/fortune-calendar/GroupDeepArea.tsx` | 수정 | 07 내 기준 그룹 상세 자리(사지 않음·열기 전·축 부분+요령 부분·모두 떠남) | read |
| `apps/web/components/fortune-calendar/GroupTipsArea.tsx` | 수정 | 07 고른 지난해 요령 자리와 `axesOpen` 거짓일 때 `router.refresh()` | read |
| `apps/web/components/fortune-calendar/KeptDeepPanel.tsx` | 수정 | 09 남은 판(열기 전·연 뒤·모두 떠남) | read |
| `apps/web/components/fortune-calendar/__tests__/group-messages.test.ts` | 신규 | V3 문구 칸 대조 | read |
| `apps/web/components/fortune-calendar/__tests__/group-action-state.test.ts` | 신규 | 리듀서 전이표와 응답 분류 | read |
| `apps/web/components/fortune-calendar/__tests__/group-display-pieces.test.tsx` | 신규 | 동료 목록·초대 링크·그룹 없음 표시 시험 | read |
| `apps/web/components/fortune-calendar/__tests__/group-deep-area.test.tsx` | 신규 | 상세 자리 상태별 순서·열어보기 성공 교체 | read |
| `apps/web/components/fortune-calendar/__tests__/group-tips-area.test.tsx` | 신규 | 지난해 요령 자리와 `router.refresh()` 호출 | read |
| `apps/web/components/fortune-calendar/__tests__/kept-deep-panel.test.tsx` | 신규 | 남은 판 세 상태 | read |
| `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx` | 신규 | V3 이 task 컴포넌트의 `data-ux-key` 가 05~09 Key 표 안 | read |

읽기만 하는 파일 (수정 금지): 인수 시험 `test/acceptance/fortune-calendar/group-create-area.test.tsx`(028)·`group-action-failure.test.tsx`(039)·`group-action-busy.test.tsx`(040)·`group-confirm-dialog.test.tsx`(073)·`group-confirm-last-member.test.tsx`(087)와 `test/acceptance/fortune-calendar/support/{shared,group-canonical,widget-helpers}.ts`. 그리고 `components/fortune-calendar/{PreOpenBlock,NotBoughtBlock,PaidNotice,messages,ux-key}.ts(x)`, `components/open-step/notice-style.ts`, `server/fortune-calendar/kst-period.ts`, `server/groups/{group-deep-view,group-deep-content,kept-view,result-group-area,group-view}.ts`(타입), 라우트 `app/api/groups/**/route.ts`.

**손대지 말 것**: TASK-5 의 `PreOpenBlock`·`NotBoughtBlock`·`PaidNotice` 동작과 Key(가져다 쓰기만 한다), 기존 1:1 초대 입력 `BirthForm.tsx`, `app/[locale]/group/[id]/join/page.tsx`(TASK-17 이 붙인다. `JoinForm`·`NoGroupNotice` 의 props 모양을 바꾸지 않는다), 인수 시험 전부.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 그룹 문구 칸 채움 | `group-messages.ts`, `__tests__/group-messages.test.ts` | 새 시험: 칸마다 정본 문구와 글자 같음. 틀 자리는 예시 값(2026-10-14 03:00 KST, 동료 2, 78점, 2026년 등)으로 채워 대조 |
| 2 | 동작 리듀서와 응답 분류 | `group-action-state.ts`, `__tests__/group-action-state.test.ts` | 새 시험: 전이표 전수(idle·confirm·loading·error·offline·full·no_group·done 곱하기 이벤트). `loading` 중 `press` 는 같은 상태. 응답 분류(200·500·409 full·404 no_group·본문 깨짐). 200줄을 넘으면 분류와 그 시험을 2b 로 쪼갠다 |
| 3 | 그룹 만들기 자리(05) | `GroupArea.tsx` | 인수 시험 `group-create-area`(028)와 `group-action-failure`·`group-action-busy` 의 만들기 갈래 |
| 4 | 들어오기 폼과 그룹 없음(06) | `JoinForm.tsx`, `NoGroupNotice.tsx` | 인수 시험 `group-action-failure`·`group-action-busy` 의 들어오기 갈래. `full`·`no_group` 표시는 batch 10 의 Key 시험이 본다 |
| 5 | 나가기·지우기와 확인 창(07) | `GroupActions.tsx`, `GroupConfirmDialog.tsx` | 인수 시험 `group-confirm-dialog`(073)·`group-confirm-last-member`(087)와 `group-action-failure`·`group-action-busy` 의 나가기·지우기 갈래 |
| 6 | 동료 목록과 초대 링크(07) | `GroupPeerList.tsx`, `GroupInviteLink.tsx`, `__tests__/group-display-pieces.test.tsx` | 새 시험: 동료 있음과 없음, `invite_link` 한 개, 카드 순서·문구, 그룹 없음의 `screen` 별 Key |
| 7 | 내 기준 그룹 상세 자리(07) | `GroupDeepArea.tsx`, `__tests__/group-deep-area.test.tsx` | 새 시험: `not_bought`·`pre_open`·`axes_open`(요령 not_bought·pre_open·opened)·`all_left` 문서 순서, 결제 확인 문구, 열어보기 성공 때 첫 동료 표시로 초점. 코드 120줄과 시험 80줄 안팎 |
| 8 | 고른 지난해 요령 자리(07) | `GroupTipsArea.tsx`, `__tests__/group-tips-area.test.tsx` | 새 시험: `pre_open`·`opened`·`all_left`, `axesOpen` 거짓일 때만 `router.refresh()` |
| 9 | 남은 판(09) | `KeptDeepPanel.tsx`, `__tests__/kept-deep-panel.test.tsx` | 새 시험: `pre_open`(열어보기 요청 본문의 `viewerResultId`)·`opened`·`all_left`, 지운 그룹과 나온 그룹 문구 |
| 10 | Key 표 안 시험과 최종 검증 | `__tests__/group-ux-keys.test.tsx` | 새 시험(V3 Key 몫). 이어 `gate_verify.sh` 한 번 |

검증 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/fortune-calendar-TASK-13` 하나가 게이트 판정이다. batch 중간 확인용으로 `corepack pnpm exec vitest run test/acceptance/fortune-calendar/group-create-area.test.tsx test/acceptance/fortune-calendar/group-action-failure.test.tsx test/acceptance/fortune-calendar/group-action-busy.test.tsx test/acceptance/fortune-calendar/group-confirm-dialog.test.tsx test/acceptance/fortune-calendar/group-confirm-last-member.test.tsx` 를 돌려도 된다. 판정은 래퍼만 한다.

각 batch 요지(워커용):

- B2 전이: `idle` 에서 create·join 의 `press` 는 `loading`, leave·delete 는 `confirm` 이다. `confirm` 에서 `confirm` 은 `loading`, `cancel` 은 `idle` 이다. `loading` 에서 `succeeded` 는 `done`, `full` 은 `full`, `no_group` 은 `no_group`, `server_failed` 는 `error`, `network_failed` 는 `offline`, `press` 는 같은 상태다. `error`·`offline` 에서 `press` 는 `idle` 규칙과 같다(다시 누르면 확인 창부터). `full`·`no_group`·`done` 은 끝 상태라 어떤 이벤트도 상태를 바꾸지 않는다. 안 맞는 이벤트는 같은 상태를 돌려준다.
- B2 분류: `classifyGroupResponse(response, okStatuses)` 가 `{ event, json }` 을 낸다. 2xx 이고 본문 `status` 가 `okStatuses` 안이면 `succeeded`. 409 와 `full` 은 `full`, 404 와 `no_group` 은 `no_group`, 그 밖은 `server_failed` 다. `fetch` reject 는 부르는 쪽이 `network_failed` 로 바꾼다.
- B3 문서 순서: `group_area` > `group_title`. 링크가 있으면 `group_links` > `group_links_heading` 과 링크마다 `group_link_item`(a)·`group_link_role`. 이어 `group_intro`, `create_button`(안에 `create_progress` role=status), `create_error`(role=alert, 버튼 바로 뒤). 만든 뒤에는 intro·버튼 자리를 `created_notice`(role=status)·`group_link_label`·`group_link`·`invite_link_label`·`invite_link` 순서로 바꾼다.
- B4: `join_area` > `join_title`, `group_exists_notice`, `device_notice`, `join_form` > `birth_input`, `join_button`(안에 `join_progress`), `join_error`. 숨은 칸은 `requestId`·`locale`·`unknownTime=on` 이다. `loading` 동안 `birth_input` 은 `readOnly` 다. 오류가 나도 값을 지우지 않는다(비제어 입력). 제출은 `<form onSubmit>` 과 `type="submit"` 버튼이다.
- B5: 오류는 누른 버튼 바로 뒤에 `action_error`, 진행 문구는 누른 버튼 안에 `action_progress` 다. `loading`·`done` 동안 두 버튼 모두 비활성이다. 지우기 버튼은 `isCreatorMember` 일 때만 둔다. 확인 창 안 순서는 `confirm_title`(`tabIndex=-1`, 열릴 때 초점) 다음에 이렇게 이어진다. 나가기이고 `isLastMember` 면 `confirm_last_notice` 만 둔다(`NOTICE_BOX_CLASS`). 그 밖이면 `confirm_message` 를 두고 나가기이고 `isCreatorMember` 면 `confirm_creator_notice` 를 더한다. `viewerHasKeepablePurchase` 면 `confirm_kept_notice` 를 더한다. 끝은 `confirm_cancel`, `confirm_ok` 순서다. 취소·Esc(창의 `onKeyDown`)·바깥 누르기는 요청 없이 닫고 초점을 누른 버튼에 돌린다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3, 4, 5 | widget | 인수 시험 파일 세 개(`group-create-area`·`group-action-failure`·`group-action-busy`)가 통과한다. 만들기 성공 뒤 같은 `group_area` 안에 `created_notice`·주소·링크가 나온다. 500 과 reject 의 오류 문구가 다르다. 실패 뒤 다시 보낸 `requestId` 가 같다. 응답 전 세 번 더 눌러도 `fetch` 1회이고 진행 문구가 넷이다. `loading` 중 `press` 가 같은 상태임은 batch 2 의 리듀서 시험이 본다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-028·039·040 이 통과한다. 만들기 성공이 같은 자리에 그룹 주소·초대 링크를 보이고, 500·reject 의 오류 문구가 다르며 버튼이 다시 눌리고 입력 값이 남고 다시 보낸 `requestId` 가 같으며, 응답 전 세 번 더 눌러도 동작마다 `fetch` 1회이고 진행 문구가 `만드는 중…`·`들어가는 중…`·`나가는 중…`·`지우는 중…` 이다. <!-- style-exempt: task V 원문 --> |
| V2 | 1, 5 | widget | `group-confirm-dialog`(073)와 `group-confirm-last-member`(087)가 통과한다. 창의 role·aria-modal, 초점 이동과 되돌림, 취소·Esc 요청 0, 확인 요청 1, 만든 사람·남는 상세·마지막 멤버 문장이 경우마다 맞다 | 같은 명령에서 TC-fortune-calendar-073·087 이 통과한다. 확인 창 `role="dialog"`·`aria-modal="true"`, 초점 이동과 되돌림, 취소·Esc 요청 0, 확인 요청 1, 창 문장(만든 사람 문장·남는 상세 문장·마지막 멤버 문장)이 경우마다 맞다. <!-- style-exempt: task V 원문 --> |
| V3 | 1, 2 | unit | `group-messages.test.ts`: 네 상수의 칸마다 정본 문구와 `toBe` 로 같다. 함수 칸은 예시 값을 넣어 같다 | 새 비인수 단위 테스트가 `group-messages.ts` 의 칸마다 `context/TASK-5.md` 05~09 3절 표 문구(틀 자리는 예시 값으로 채워)와 글자 그대로 같음과, 이 task 컴포넌트가 내는 `data-ux-key` 값 전부가 05~09 Key 표 안에 있음을 확인하고 통과한다. <!-- style-exempt: task V 원문 --> |
| V3 | 6, 7, 8, 9, 10 | widget | `group-ux-keys.test.tsx`: 아홉 컴포넌트를 상태마다 그려(fetch 대역으로 created·full·no_group·확인 창까지 이동) 나온 `data-ux-key` 가 전부 6.2·7.2·8.2·10.2 Key 표에 있다. 표는 시험 안에 옮겨 둔다 | 위 V3 행과 같음 |
| V4 | 10 | static | `gate_verify.sh` 가 CIC-0001 다섯 명령을 순서대로 돌려 종료 코드 0 이다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 --> |

task V1·V2 의 태그는 `[widget]`, V3·V4 는 `[static]` 이다. V3 의 두 시험은 값 대조(`unit`)와 렌더 Key 수집(`widget`)이라 TASK-5 의 J5 와 같은 이유로 그렇게 배정했다. `static` 은 V4 에만 쓴다.

## 5. 리스크·트레이드오프

- 리스크: 인수 시험이 `GroupActions` 의 확인 창에 `keyDown` 으로 Esc 를 보낸다. 대응: Esc 를 창 요소 자신의 `onKeyDown` 에 둔다(`document` 리스너가 아니다). 초점이 창 제목에 있어 실제 브라우저에서도 같은 요소로 올라온다.
- 리스크: jsdom 에서 `<form required>` 가 제출을 막을 수 있다. 대응: 값을 넣은 뒤 누르므로 유효하다. 읽기 전용 입력은 검증에서 빠진다. 시험이 막히면 `required` 만 뺀다(서버가 400 으로 거절한다).
- 리스크: `crypto.randomUUID` 가 jsdom 환경에 없을 수 있다. 대응: batch 3 의 인수 시험에서 확인한다. 없으면 `globalThis.crypto` 를 확인하는 한 줄 도우미로 바꾼다.
- 리스크: 공용 심볼 fan-in. 고치는 export 는 `group-messages.ts`·`group-action-state.ts` 의 상수·타입이고 호출처는 인수 시험 5개와 `app/[locale]/group/[id]/join/page.tsx`(Grep 으로 확인)다. 타입과 props 모양은 바꾸지 않고 칸 값과 함수 몸통만 채운다. graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혀 Grep 으로 대신했다. caller 0 대조군은 쓰지 않았다(호출 수가 5 이하이고 모양이 안 바뀐다).
- 트레이드오프: 확인 창을 네이티브 `<dialog>` 대신 `div` 로 만들어 Tab 가두기·Esc 를 직접 짠다. 그 대가로 jsdom 에서 인수 시험이 돈다.
- 트레이드오프: 06 입력 칸이 하나뿐이라 음력 생일이나 출생 시각을 아는 사람은 못 넣는다. 미결 사안 표에 올렸다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 문구 칸 충족 · unit apps/web/components/fortune-calendar/__tests__/group-messages.test.ts (글자 칸은 인수 시험 support 의 정본 상수와 toEqual, 함수 칸은 표 예시 값) | skip: worktree 에서 graphify MCP 가 막혀 Grep 으로 대신. 이 batch 는 칸 값과 함수 몸통만 채우고 시그니처·타입은 그대로 | revert-to-red: 안 돌림 — 문구 상수라 되돌릴 판정이 없다. 정본 대조 시험이 한 글자 차이를 잡는다 | 테스트: group-messages.test.ts ← V3 — 케이스 10개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0 (나머지는 문구 정본 대조)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V3 대응. 한국 날짜 변환(UTC 18:00 은 다음 날)이 단위 변환 몫<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부(loading 중 press 불변) 충족 · unit apps/web/components/fortune-calendar/__tests__/group-action-state.test.ts 24건 통과 | skip: 같은 사유. 칸 값과 몸통만 채우고 시그니처 불변, 호출처는 인수 시험 5개와 컴포넌트뿐 | revert-to-red: 리듀서 loading 이 idle 규칙과 case 를 공유하게 바꾸면 6건 red(처리 중 press 불변, 응답 5종 전이). 복구함 | 테스트: group-action-state.test.ts ← V1 — 케이스 24개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 1·화면 동작 18<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = it 11개(it.each 가 24건으로 펼침), 모두 V1 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · widget test/acceptance/fortune-calendar/group-create-area.test.tsx (028), group-action-failure.test.tsx (039) 만들기 갈래, group-action-busy.test.tsx (040) 만들기 갈래 통과 | skip: GroupArea 는 props 모양 불변. 호출처 확인은 Grep 으로 대신 | revert-to-red: GroupArea 버튼의 disabled 를 항상 false 로 바꾸면 040 이 "기다리는 동안 버튼" 에서 red. 복구함. 요청 잠금(useRef)만 지우면 040 은 여전히 green(버튼 비활성이 먼저 막는다). 잠금 판별은 batch 2 의 리듀서 시험뿐이다 | 테스트: 새 테스트 없음 — 인수 시험(QA 소유)이 이 batch 의 V1 을 소유한다<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · widget group-action-failure(039)·group-action-busy(040) 들어오기 갈래 통과. full·no_group 표시는 batch 10 몫 | skip: JoinForm·NoGroupNotice props 모양 불변 | revert-to-red: 안 돌림 — 같은 인수 시험이 BirthForm 이 아닌 이 폼의 읽기 전용·값 유지·요청 id 를 직접 본다 | 테스트: 새 테스트 없음 — 인수 시험이 소유<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1·V2 충족 · widget group-confirm-dialog(073)·group-confirm-last-member(087)과 039·040 의 나가기·지우기 갈래 통과 | skip: GroupActions props 모양 불변, GroupConfirmDialog 는 신규 | revert-to-red: 안 돌림 — 인수 시험이 요청 수 0·1, 초점, 문장 유무를 직접 단언한다 | 테스트: 새 테스트 없음 — 인수 시험이 소유<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족(widget) · group-display-pieces.test.tsx 5건(동료 목록 있음·없음, 초대 링크, 그룹 없음 06·07) | skip: GroupPeerList·GroupInviteLink props 모양 불변, 호출처는 아직 없음(페이지는 TASK-17) | revert-to-red: 안 돌림 — 순서·문구 단언이라 되돌릴 판정 분기가 없다(혼자일 때 갈래는 Key 순서 단언이 잡는다) | 테스트: group-display-pieces.test.tsx ← V3 — 케이스 4개(it.each 가 5건) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 1·화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 충족(widget) · group-deep-area.test.tsx 7건(사지 않음·열기 전+결제 확인 문구·축 부분 열림 3갈래·모두 떠남·열어보기 성공과 초점) | skip: GroupDeepArea props 모양 불변. 호출처는 아직 없음 | revert-to-red: 판별자 `view.kind === "axes_open"` 분기를 거짓으로 고정하면 3건 red(PreOpenBlock 이 toc 없이 던짐), 복구함 | 테스트: group-deep-area.test.tsx ← V3 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V3 대응<br>모킹: next/navigation 대역·전역 fetch 대역 2개(상한 안)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V3 충족(widget) · group-tips-area.test.tsx 5건(열기 전·연 뒤·모두 떠남·refresh 호출 조건 둘) | export 변경: GroupTipsAreaProps 에 옵션 `buyHref` 추가(호출처 없음, 호환). graphify skip: worktree 에서 MCP 막힘, Grep 으로 호출처 0 확인 | revert-to-red: `if (!props.axesOpen) router.refresh()` 를 무조건 호출로 바꾸면 "축 부분이 이미 열려 있을 때 다시 그리기 요청은 없다" 1건 red, 복구함 | 테스트: group-tips-area.test.tsx ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 4<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V3 대응<br>모킹: next/navigation 대역(refresh 호출 관측점)·전역 fetch 대역 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V3 충족(widget) · kept-deep-panel.test.tsx 6건(열기 전·연 판·모두 떠남·지운/나온 그룹 문구·열어보기 요청 본문) | skip: KeptDeepPanel props 모양 불변. 호출처 없음 | revert-to-red: 안 돌림 — 07 쪽 판별자(batch 7·8)와 같은 PreOpenBlock 요청·분기 구조라 같은 방식의 되돌림을 batch 7 에서 대표로 돌렸다 | 테스트: kept-deep-panel.test.tsx ← V3 — 케이스 5개(it.each 가 6건) / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V3 대응<br>모킹: 전역 fetch 대역 1개<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V3 충족(widget) · group-ux-keys.test.tsx 16건. V4 충족(static) · gate_verify.sh green(install·test·typecheck·lint·build). V1·V2 인수 시험 5개 재실행 통과 | skip: 시험 파일만 추가 | revert-to-red: 안 돌림 — Key 표 대조는 컴포넌트 Key 를 바꿔야 red 인데 batch 6~9 의 순서 시험이 같은 Key 를 이미 묶는다 | 테스트: group-ux-keys.test.tsx ← V3 — 케이스 11개(it 16건 중 상태 도달 확인 포함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 11<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개(05·06 은 상태마다 나눔), 모두 V3 대응<br>모킹: next/navigation 대역·전역 fetch 대역 2개<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V1(들어오기 다시 보내도 같은 requestId)·V2(실패 뒤 초점 되돌림) 충족 · widget apps/web/components/fortune-calendar/__tests__/group-review-fixes.test.tsx 2건 통과 | skip: JoinForm·GroupActions props 모양 불변 | revert-to-red: GroupActions 의 실패 뒤 초점 effect 를 항상 return 으로 바꾸면 "나가기 버튼에 초점이 돌아온다" 1건 red(activeElement 가 body), 복구함 | 테스트: group-review-fixes.test.tsx ← V1·V2 — 케이스 2개 / 화면 동작 2 |

## N. Notes

- 화면 명세 07 empty 절(혼자인 그룹에서 지금 해 구매가 열기 전이면 열기 전 자리)과 ADR-0007 N절(`all_left`)이 다르다. 구현은 ADR 을 따르고 PR 본문에 다른 자리로 적는다(J2).
- `verify_gate_mapping.py` 결과: `GATE_MAPPING=skipped`(task 「검증 기준」의 `- [ ] V1 [widget]:` 형식을 스크립트가 못 읽음, TASK-5 와 같은 사유). 판정을 안 한 것이라 통과로 세지 않고 V1~V4 배정 누락과 게이트 값(unit·widget·static 뿐)을 손으로 확인했다.
