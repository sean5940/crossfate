<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: active
epic-key: fortune-calendar
task-id: TASK-11
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-11.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-11 그룹 저장소 세 구현과 소유 쿠키 판정·결과 만들기 포트·결과 지우기 정리, 일하는 방식 축 계산을 둔다

## 판정 요약

- 만드는 것: 일하는 방식 축 계산(`work-axes.ts`)과 그룹 id·주소 함수를 채운다. 그룹 저장소 세 구현(메모리·D1·파일)과 공통 계약 테스트를 만든다. 소유 쿠키 판독(`getOwnershipReader`)과 보는 사람 판정(`resolveViewer`·`isCurrentMember`)을 채운다. 1:1 초대 입력을 그대로 쓰는 `ResultCreator`를 채우고 결과 지우기 뒤 `onResultDeleted` 호출을 잇는다. 일곱 batch 이고 스텁 시그니처(6절)는 바꾸지 않는다.
- 지금 판정할 것:
  1. 소유 쿠키 꼴 판정(task 「3. 의존성」의 blocked 조건). 쿠키가 결과마다 하나(`own_<결과 id>`, `apps/web/lib/ownership.ts:18,47-57`)라서 들어오기가 새 결과 쿠키를 `Set-Cookie` 로 더해도 기존 결과 쿠키를 덮지 않는다. blocked 가 아니므로 이 task 를 진행한다.
  2. 파일 구현은 `store.json` 이 아니라 같은 폴더의 별도 파일 `groups.json` 에 쓴다. 스텁 머리 주석은 `store.json` 이라 적었다. 그런데 `apps/web/lib/db/file.ts` 의 `load()`(29-60줄)는 `readings`·`matches`·`purchases` 만 되살린다. 그래서 `save()` 가 모르는 최상위 키를 버린다. 그룹 키를 `store.json` 에 두면 결과 하나만 저장해도 그룹이 사라진다. `file.ts` 는 손대지 않는다(task 회귀 항목).
  3. V3 의 "기존 결과 지우기 경로 테스트"는 저장소에 없다. `deleteMyReading` 을 부르는 단위 테스트가 `apps/web` 안에 없고 인수 테스트만 `onResultDeleted` 를 직접 부른다. 단언을 더할 자리가 없으니 새 단위 테스트 `apps/web/app/__tests__/delete-my-reading.test.ts` 를 만든다.
  4. 게이트 배정. task 는 V2·V3·V4 를 `[static]` 으로 적었지만 내용은 새 단위 테스트라 `unit` 으로 배정한다. 소스에 `create table|alter table` 이 없는지 보는 V4 후반과 V5 명령만 `static` 이다.
  5. `onResultDeleted` 가 던져도 결과 지우기 응답을 막지 않고 서버 로그만 남긴다(ADR-0007 2절 결과 지우기 "이 호출이 실패해도 볼 때 거른다").
  6. `newGroupId` 의 글자 집합은 `a-z` 에서 `i·l·o` 를 빼고 `2-9` 를 더한 31자다(`/^[a-z2-9]{10}$/`). 설계는 "base32" 라 했지만 뺄 글자를 빼면 31자라 32자가 못 된다. 편향을 피하려고 바이트 248 이상은 버리고 다시 뽑는다.
  7. 저장소 `createGroup` 은 같은 `requestId` 가 아닌 id 충돌이면 던진다. 다시 뽑는 일은 `createGroup` 액션(TASK-13) 몫이다.
- 남은 위험:
  - 개인 소축 값 변환식이 미정이다. `person-source.ts` 의 `getPersonSource().subAxes` 는 아직 null 을 돌려준다. 스텁 주석은 "식이 정해지면 TASK-11 이 채운다" 고 적었다. 이 task 의 범위와 V 에는 없고 소축 값이 `-2~+2` 실수라 ADR 의 0~100 으로 옮기는 식이 없다. 이 문서는 `person-source.ts` 를 고치지 않는다. 운영에서 그룹 점수가 나오려면 식과 채우는 task 가 필요하다.
  - D1 계약 테스트의 한계. 테스트 대역 `sqliteD1().batch` 는 문장을 차례로 `await` 하는 비원자 구현이다(`apps/web/lib/__tests__/sqliteD1.ts:55-62`). batch 롤백과 빈자리가 넉넉할 때의 동시 `addMember` 를 증명하지 못한다. V2 가 요구하는 "9명 그룹에 동시 둘" 은 한 문장 조건으로 갈려서 이 대역에서도 통과한다. 롤백(`failNext`)은 메모리 구현에서만 단언한다. 실제 D1 batch 크기와 원자성은 TASK-13 이 잰다(Notes).
  - 게이트 매핑 스크립트가 `GATE_MAPPING=skipped`(형식 밖)를 냈다. task 의 V 줄이 `- [ ] V1 [integration]:` 꼴이라 「검증 기준」 항목을 못 읽었다고 한다. 통과로 세지 않고 V1~V5 커버와 게이트 값을 손으로 확인했다.
  - 새 route handler 가 아직 없다. 이 task 로 첫 호출 경로가 생기는 곳은 `deleteMyReading` 뿐이고 들어오기 보상 경로는 단위 테스트로만 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 개인 소축 값(-2~+2 실수)을 0~100 으로 옮기는 식과 `PersonSource.subAxes` 를 채우는 task | 상류(ADR-0005/0007 N절 확인 항목 2와 스텁 머리 주석의 미결 사안 3) | 변환식을 정하고 `person-source.ts` 를 채우는 task 를 배정한다. 정해질 때까지 TASK-11 은 `SubAxisValues` 를 인자로 받는 계산만 낸다 |

## 1. 가정·전제

- A1: 소유 쿠키는 결과마다 하나다. 이름은 `own_<결과 id>` 이고 값은 HMAC-SHA256(`OWNER_SECRET`, 결과 id)의 base64url 이다. 속성은 `httpOnly`·`secure`·`sameSite=lax`·`path=/` 이고 만료는 `READING_RETENTION_YEARS` 년이다(`apps/web/lib/ownership.ts:18,47-57`). 이름에 결과 id 가 들어 있어 새 결과의 `Set-Cookie` 는 다른 결과 쿠키를 덮지 않는다. task 3절 "덮지 않고 더할 수 없으면 blocked" 조건에 걸리지 않는다. `ResultCreator.create` 가 돌려주는 `setCookie` 는 위 속성을 담은 `Set-Cookie` 헤더 값 한 줄이다.
- A2: `getOwnershipReader().ownedResultIds(cookieHeader)` 는 `Cookie` 헤더 문자열을 `;` 로 나눠 `own_` 접두어 쿠키만 본다. 각 결과 id 의 서명을 다시 계산해 일치하는 것만 낸다. `lib/ownership.ts` 의 `sign`·`secret` 이 비공개라서 같은 파일에 `ownedIdsFromCookieHeader(header)` 와 `ownershipSetCookieValue(id)` 두 export 를 더한다. HMAC 을 복제해 두 벌 두지 않는다. 열쇠가 없으면 빈 배열이다. 기존 `grantOwnership`·`isOwner`·`revokeOwnership` 동작은 바꾸지 않는다.
- A3: `resolveViewer` 는 소유 쿠키의 결과 id 마다 `listMembers` 를 읽어 그 그룹 지금 멤버만 남긴다. 그 가운데 `memberNo` 가 가장 작은 멤버를 낸다. 멤버 판정에 다른 쿠키나 주소 인자를 쓰지 않는다(ADR-0007 2절).
- A4: `parseJoinInput(form)` 은 기존 공개 해석 함수 `parseBirthFields`(`apps/web/lib/parse.ts:159`)와 `checkAge`(105)에 초대 입력 칸(`date`·`time`·`unknownTime`·`gender`·`calendar`·`leapMonth`·`placeCountry`·`placeCity`·`placeName`·`placeLat`·`placeLon`·`placeTz`·`locale`)을 넘겨 한 사람 분만 읽는다. 둘째 사람 칸은 읽지 않는다. 꼴이 틀리면 null 이다. `create` 는 `saveReading(input, nickname)` 으로 새 결과를 저장하고 `ownershipSetCookieValue` 로 쿠키를 만든다. `remove` 는 `deleteReading(id)` 뒤 `onResultDeleted(id)` 를 부른다. 서버 액션 `parseForm` 은 `"use server"` 파일 안이라 쓰지 않는다.
- A5: 그룹 저장소 시각은 UTC `Z` 꼴 ISO 문자열(`Date.toISOString()`)로 쓰고 읽을 때 `Date` 로 되돌린다. `GroupDeepMemberContent` 는 JSON 문자열로 `group_deep_kept_peers.content` 에 넣는다.
- A6: `getGroupStore()` 는 `purchase-store.ts` 의 `getPurchaseStore()` 와 같은 방식이다. `d1Binding()` 이 있으면 `createD1GroupStore(db)` 를 내고 없으면 `createFileGroupStore(DATA_DIR)` 를 낸다. 캐시하지 않는다.
- A7: 이관 0006 이 표를 이미 만든다(`apps/web/migrations/0006_fortune_calendar.sql:54-63`). 이 task 는 `create table|alter table` 을 쓰지 않는다. 칸 이름은 `work_groups(id, creator_result_id, created_at, next_member_no, create_request_id)` 와 `work_group_members(group_id, result_id, member_no, joined_at, join_request_id)` 다.
- A8: 메모리 `failNext(method, error?)` 는 다음 그 메서드 호출 한 번을 아무것도 바꾸기 전에 던지게 한다. 던진 뒤에는 해제된다. batch 성격의 메서드는 모든 변경을 계산한 뒤 한꺼번에 적용한다. 던지면 아무것도 바뀌지 않는다.
- A9: 새 화면이나 뷰를 띄우는 task 가 아니다. 결함 수정 task 도 아니라 근본 원인 표는 뺀다.
- A10: 소축 묶음(`WORK_AXES.subAxes`)과 `ROMANCE_AXIS_LABELS_KO` 는 TASK-0a 가 채운 실제 값이라 바꾸지 않는다. `workAxisValue` 는 `Math.round` 평균이고 없는 소축은 `MissingSubAxisError` 를 던진다. 점수는 `100 - |차|` 이고 종합은 점수 평균의 `Math.round` 다.

## 2. 영향 파일

graphify skip 사유: worktree 에 `.planning/graphify-out/graph.json` 이 없다(`get_neighbors` 가 "graph.json not found" 를 냈다). fan-in 은 단일 파일 Grep 으로 대신했고 5절에 적었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/work-axes.ts` | 수정 | `workAxisValue`·`workAxisScores`·`overallWorkScore` 몸체. `WORK_AXES`·`ROMANCE_AXIS_LABELS_KO`·`MissingSubAxisError` 는 그대로 | read |
| `apps/web/server/groups/group-actions.ts` | 수정 | `newGroupId`·`groupPath`·`invitePath` 세 함수만 채운다. 나머지 액션 스텁(TASK-13)은 그대로 | read |
| `apps/web/server/groups/__tests__/group-ids.test.ts` | 신규 | V4 `newGroupId()` 1000개 꼴과 주소 함수 | read |
| `apps/web/server/groups/memory-group-store.ts` | 수정 | 메모리 구현과 `failNext` | read |
| `apps/web/server/groups/__tests__/support/group-store-cases.ts` | 신규 | 세 구현이 함께 도는 공통 계약 케이스 | read |
| `apps/web/server/groups/__tests__/memory-group-store.test.ts` | 신규 | 공통 케이스와 `failNext` 롤백 단언 | read |
| `apps/web/server/groups/d1-group-store.ts` | 수정 | D1 SQL(읽기·만들기·`addMember`). `D1Database` 는 `apps/web/lib/db/d1.ts:31` 포트 | read |
| `apps/web/server/groups/d1-group-statements.ts` | 신규 | 나가기·지우기·결과 지우기 batch 문장 조립(파일 200줄 초과 방지) | read |
| `apps/web/server/groups/__tests__/d1-group-store.test.ts` | 신규 | `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts:66`) 위 공통 케이스 | read |
| `apps/web/server/groups/file-group-store.ts` | 수정 | `<dir>/groups.json` 에 쓰는 동기 구현 | read |
| `apps/web/server/groups/__tests__/file-group-store.test.ts` | 신규 | 임시 디렉터리 위 공통 케이스 | read |
| `apps/web/server/groups/group-store.ts` | 수정 | `getGroupStore()` 가 D1/파일 구현을 고른다. 인터페이스와 타입은 그대로 | read |
| `apps/web/lib/ownership.ts` | 수정 | `ownedIdsFromCookieHeader`·`ownershipSetCookieValue` export 추가(기존 export 불변) | read |
| `apps/web/server/fortune-calendar/ownership.ts` | 수정 | `getOwnershipReader` 몸체 | read |
| `apps/web/server/groups/viewer.ts` | 수정 | `resolveViewer`·`isCurrentMember` 몸체 | read |
| `apps/web/server/groups/__tests__/viewer.test.ts` | 신규 | V3 보는 사람 판정 | read |
| `apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts` | 신규 | `getOwnershipReader` 서명 검증 단위 테스트 | read |
| `apps/web/server/groups/result-creator.ts` | 수정 | `parseJoinInput`·`getResultCreator` 몸체 | read |
| `apps/web/server/groups/__tests__/result-creator.test.ts` | 신규 | 한 사람 분 해석과 쿠키 이름 결과별 확인과 `remove` 의 `onResultDeleted` 호출 | read |
| `apps/web/server/groups/on-result-deleted.ts` | 수정 | `removeResultEverywhere` 호출 | read |
| `apps/web/app/actions.ts` | 수정 | `deleteMyReading` 의 `deleteReading` 직후(128줄 뒤) `onResultDeleted` 호출과 실패 삼키기 | read |
| `apps/web/server/groups/__tests__/on-result-deleted.test.ts` | 신규 | 메모리 저장소 위 `removeResultEverywhere` 전달 | read |
| `apps/web/app/__tests__/delete-my-reading.test.ts` | 신규 | V3 `onResultDeleted(resultId)` 가 삭제 뒤 한 번 불림 | read |

**손대지 말 것**: `apps/web/lib/db/file.ts`·`d1.ts`·`types.ts`(기존 file·D1 계약). `apps/web/migrations/*`(표는 0006 이 만든다). `apps/web/server/fortune-calendar/person-source.ts`(미결 사안). `apps/web/lib/__tests__/sqliteD1.ts`. `test/acceptance/**`·`integration_test/acceptance/**`(QA 경로). 기존 1:1 초대 들어오기(`createMatch`)와 `grantOwnership`·`isOwner`·`revokeOwnership` 동작. `group-deep-content.ts` 등 TASK-12 이후 스텁.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 일하는 방식 축 계산과 그룹 id·주소 함수 | `apps/web/server/groups/work-axes.ts`, `apps/web/server/groups/group-actions.ts`(세 함수만), `apps/web/server/groups/__tests__/group-ids.test.ts` | TC-fortune-calendar-032 통과(인수 테스트는 고치지 않는다). `group-ids.test.ts` 는 `newGroupId()` 1000개가 `/^[a-z2-9]{10}$/` 이고 `i·l·o·0·1` 이 없음을 본다. `groupPath('ko','abc')`·`invitePath` 꼴도 본다. 반올림 경계(.5)는 인수 테스트의 81·10 이 이미 본다 |
| 2 | 메모리 그룹 저장소와 공통 계약 테스트 | `apps/web/server/groups/memory-group-store.ts`, `apps/web/server/groups/__tests__/support/group-store-cases.ts`, `apps/web/server/groups/__tests__/memory-group-store.test.ts` | 공통 케이스는 9명 그룹 동시 `addMember`(하나 `added`·하나 `full`·멤버 10·번호 겹침 없음)와 나간 번호 재사용 없음과 같은 `requestId` 의 `already_added` 를 본다. `leaveGroup` 은 마지막 멤버면 `groupDeleted` true·그룹 행 0·판 행 유지이고 남으면 false 다. 나간 멤버 판의 동료 행 정리와 `removeResultEverywhere` 의 `groupIds`·`deletedGroupIds` 와 정렬 순서도 본다. 메모리 테스트는 `failNext` 뒤 `leaveGroup`·`deleteGroup`·`addMember`·`removeResultEverywhere` 가 아무것도 바꾸지 않음을 본다 |
| 3 | D1 그룹 저장소 | `apps/web/server/groups/d1-group-store.ts`, `apps/web/server/groups/d1-group-statements.ts`, `apps/web/server/groups/__tests__/d1-group-store.test.ts` | `sqliteD1()` 위에서 batch 2 의 공통 케이스 전부. `rg -n "create table\|alter table" apps/web/server/groups` 가 0줄(V4 후반) |
| 4 | 파일 그룹 저장소와 `getGroupStore` 연결 | `apps/web/server/groups/file-group-store.ts`, `apps/web/server/groups/group-store.ts`, `apps/web/server/groups/__tests__/file-group-store.test.ts` | 임시 디렉터리(`mkdtemp`) 위에서 공통 케이스 전부. 동시 `Promise.all` 케이스로 판정과 쓰기 사이에 `await` 이 없음을 확인한다. `groups.json` 이 없으면 빈 저장소로 읽고 JSON 이 깨졌으면 던진다 |
| 5 | 소유 쿠키 판독과 보는 사람 판정 | `apps/web/lib/ownership.ts`, `apps/web/server/fortune-calendar/ownership.ts`, `apps/web/server/groups/viewer.ts`, `apps/web/server/groups/__tests__/viewer.test.ts`, `apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts` | `viewer.test.ts` 는 소유 쿠키 결과 가운데 지금 멤버만 고르는지와 둘 이상이면 가장 작은 `memberNo` 인지와 서명이 틀린 쿠키를 빼는지와 쿠키 없음·멤버 아님이 null 인지를 본다. `ownership-reader.test.ts` 는 서명 일치만 반환하는지와 열쇠 없음·헤더 null 이 빈 배열인지를 본다 |
| 6 | 결과 만들기 포트 | `apps/web/server/groups/result-creator.ts`, `apps/web/server/groups/__tests__/result-creator.test.ts` | `parseJoinInput` 은 정상 한 사람 분 입력과 날짜 누락·미래 날짜 null 과 둘째 사람 칸 무시를 본다. `create` 는 새 결과 id 와 `own_<id>=` 쿠키가 담긴 `Set-Cookie` 를 보고 다른 결과 쿠키 이름이 없음을 본다. `remove` 는 `deleteReading` 뒤 `onResultDeleted` 호출을 본다 |
| 7 | 결과 지우기 정리 연결 | `apps/web/server/groups/on-result-deleted.ts`, `apps/web/app/actions.ts`, `apps/web/server/groups/__tests__/on-result-deleted.test.ts`, `apps/web/app/__tests__/delete-my-reading.test.ts` | `delete-my-reading.test.ts` 는 소유자가 지우면 `deleteReading` 뒤 `onResultDeleted(id)` 가 정확히 한 번 불리는지와 소유자가 아니면 안 불리는지와 던져도 `/deleted` 로 이동하는지를 본다. `on-result-deleted.test.ts` 는 메모리 저장소의 `removeResultEverywhere` 가 인자로 전달되는지를 본다 |

각 batch 끝에는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 green 이어야 한다. batch 3 의 SQL 은 `d1-group-store.ts`(읽기·만들기·`addMember`)와 `d1-group-statements.ts`(나가기·지우기·결과 지우기 문장 조립)로 나눠 한 파일을 200줄 안에 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts`(TC-fortune-calendar-032)가 B 와 A 의 `SubAxisValues` 로 75·45·100·91·종합 78 과 `workAxisValue` 81·10 과 `MissingSubAxisError.subAxis` 와 대칭을 단언한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-032 가 통과한다. 축 id·label 차례, `ROMANCE_AXIS_LABELS_KO`(길이 6)와 겹침 없음, B·A 점수 75·45·100·91·종합 78, `workAxisValue` 81·10, `MissingSubAxisError.subAxis`, 대칭. |
| V2 | 2 | unit | 메모리. `group-store-cases.ts` 공통 케이스와 `failNext` 롤백 | 새 비인수 단위 테스트가 메모리·`sqliteD1()` 위 D1·임시 디렉터리 파일 세 구현에 같은 단언을 돈다. 9명 그룹에 `addMember` 를 `Promise.all` 로 둘 보내면 하나 `added`·하나 `full`·멤버 10·`memberNo` 겹침 없음, 나간 사람 번호를 다시 쓰지 않음, 같은 `requestId` 는 `already_added`, `leaveGroup` 이 마지막 멤버면 `groupDeleted: true` 이고 그룹 행 0, 남으면 거짓, `removeResultEverywhere` 의 `deletedGroupIds`, `failNext` 뒤 batch 가 아무것도 바꾸지 않음. |
| V2 | 3 | unit | D1. `sqliteD1()` 위 같은 공통 케이스(`failNext` 는 메모리 전용이라 롤백 단언은 제외) | 위와 같음 |
| V2 | 4 | unit | 파일. 임시 디렉터리 위 같은 공통 케이스 | 위와 같음 |
| V3 | 5 | unit | `viewer.test.ts`. 소유 쿠키 결과 가운데 지금 멤버만과 가장 작은 `memberNo` 와 서명이 틀린 쿠키 제외 | 새 비인수 단위 테스트가 `resolveViewer` 가 소유 쿠키의 결과 가운데 지금 멤버만, 둘 이상이면 `member_no` 가 가장 작은 것, 서명이 틀린 쿠키는 빼고 고르는 것을 확인하고 통과한다. 기존 결과 지우기 경로 테스트에 `onResultDeleted(resultId)` 가 결과를 지운 뒤 한 번 불린다는 단언이 더해져 통과한다. |
| V3 | 7 | unit | `delete-my-reading.test.ts`(기존 테스트가 없어 새 파일). `deleteReading` 뒤 `onResultDeleted(resultId)` 한 번과 호출 순서 | 위와 같음 |
| V4 | 3 | static | `rg -n "create table\|alter table" apps/web/server/groups` 출력 0줄. 명령 자체가 검사이고 batch 3 이후 매 batch 에서 돈다 | `rg -n "create table|alter table" apps/web/server/groups` 출력이 0줄이다(표는 이관 0006 이 만든다). `newGroupId()` 1000개가 `/^[a-z2-9]{10}$/` 꼴이고 `i·l·o·0·1` 을 담지 않는다는 단위 테스트가 통과한다. |
| V4 | 1 | unit | `group-ids.test.ts`. `newGroupId()` 1000개 정규식과 금지 글자 없음 | 위와 같음 |
| V5 | 1~7 | static | 매 batch 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`(래퍼가 install·test·typecheck·lint·build 를 돈다) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): `apps/web/lib/ownership.ts` 는 export 두 개를 더할 뿐 기존 export 를 바꾸지 않는다. 단일 파일 Grep 으로 본 importer 는 `app/actions.ts`·`app/[locale]/result/[id]/page.tsx`·`app/[locale]/match/[id]/page.tsx` 셋(caller 3)이다. 모두 기존 `grantOwnership`·`isOwner`·`revokeOwnership` 만 쓴다. `server/fortune-calendar/ownership.ts` 의 `OwnershipReader` 는 `open-period-deep.ts`·`start-purchase.ts` 가 타입만 가져온다. 시그니처가 같아 영향이 없다. `deleteMyReading` 의 호출처는 `components/DeleteReading.tsx` 하나이고 `onResultDeleted` 추가는 반환과 오류 계약을 바꾸지 않는다. graphify 는 위 skip 사유로 못 돌렸다.
- 대응 1: 기존 export 시그니처를 바꾸지 않는다. 기존 소유 쿠키 관련 테스트가 gate_verify 에서 함께 돈다.
- 리스크 2(동시성): D1 `addMember` 의 "10 미만일 때만 넣기" 와 "넣은 행이 있을 때만 `next_member_no` 올리기" 는 한 batch(트랜잭션)라야 번호가 겹치지 않는다. 대역 `sqliteD1().batch` 는 비원자라 빈자리가 넉넉한 동시 호출에서는 `member_no` 중복으로 던질 수 있다.
- 대응 2: V2 가 요구한 시나리오는 9명 그룹의 열 번째 자리 다툼이라 문장 조건으로 갈린다. 빈자리가 넉넉한 동시 호출 케이스는 D1 테스트에 넣지 않는다. `addMember` 가 `join_request_id` 유일 제약으로 던지면 `findMemberByRequest` 를 다시 읽어 `already_added` 로 바꾸고 그 밖의 오류는 다시 던진다.
- 리스크 3(파일 저장소 호환): `groups.json` 을 `store.json` 과 분리한다. `file-purchase-store.ts` 는 `store.json` 의 모르는 키를 보존하지만 `lib/db/file.ts` 의 `save` 는 그 키를 버린다. 같은 파일을 쓰면 그룹이 지워진다.
- 대응 3: 쓰기는 `file-purchase-store.ts` 와 같은 방식(임시 파일에 쓰고 이름 바꾸기, 동기 `node:fs`)이다. 이 구현은 로컬 `next dev` 전용이다. Workers 경로는 `d1Binding()` 이 있으면 D1 만 고르므로 `node:fs` 를 쓰지 않는다.
- 리스크 4(들어오기 보상): `ResultCreator.remove` 는 `deleteReading` 뒤 `onResultDeleted` 를 부른다. 그 안의 오류는 로그로만 남기고 삼킨다. 보상이 오류로 끊기면 들어오기 실패 응답이 500 으로 바뀌기 때문이다.
- 리스크 5(운영 순서): 새 표를 읽는 코드라서 이관 0006 을 운영 D1 에 먼저 적용한 뒤 배포해야 한다. 이 task 는 어느 route 에서도 아직 호출되지 않는다. 배포 단계 `group` 이 닫혀 있는 동안 영향이 없다.
- 리스크 6(소축 값 미정): 판정 요약 미결 사안 참조. `workAxisScores` 는 `SubAxisValues` 를 인자로만 받으므로 계산 정확성에는 영향이 없다.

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
| 1 | V1 미충족 확인 · 미실행 — integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts (gate_verify 가 acceptance 를 제외하고 vitest 직접 호출은 막혀 돌리지 못함. 75·45·100·91·종합 78 은 손계산만)<br>V4 충족 · unit apps/web/server/groups/__tests__/group-ids.test.ts (gate_verify green)<br>V5 충족 · static gate_verify green(install·test·typecheck·lint·build) | skip: 공용 시그니처 변경 없음(스텁 본문 채우기). 위 2절 graphify skip 사유와 같음 | 안 돌림 — 새 판정은 스텁 본문 채우기라 되돌릴 기준 구현 없음, 인수 테스트 미실행 | 테스트: apps/web/server/groups/__tests__/group-ids.test.ts ← V4 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (글자 집합 판정 2·주소 꼴 1)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V4 대응(id 꼴 / 중복 없음 / 주소 꼴)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 메모리 몫 충족 · unit apps/web/server/groups/__tests__/memory-group-store.test.ts (공통 케이스 13 + failNext 5 + 시드 1, 19개 통과. D1·파일은 batch 3·4)<br>V5 충족 · static gate_verify green(install·test·typecheck·lint·build) | skip: export 심볼의 시그니처 변경 없음(스텁 본문 채우기, `MemoryGroupStore`·`createMemoryGroupStore` 인자 그대로). 위 2절 graphify skip 사유와 같음 | 안 돌림 — 스텁 본문 채우기라 되돌릴 기준 구현 없음 | 테스트: apps/web/server/groups/__tests__/memory-group-store.test.ts + support/group-store-cases.ts ← V2 — 케이스 19개 / 경계값 2(열 번째 자리·마지막 멤버)·단위 변환 0·판정 순서 4·null 빈값 3·화면 동작 0 (나머지 10은 저장 상태 판정으로 분류 어려움)<br>테스트 이름: 제목 19개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 D1 몫 충족 · unit apps/web/server/groups/__tests__/d1-group-store.test.ts (`sqliteD1()` 위 공통 케이스 13개 통과. `failNext` 롤백은 메모리 전용이라 제외)<br>V4 후반 충족 · static `create table\|alter table` 대소문자 무시 검색이 apps/web/server/groups 에서 0건<br>V5 충족 · static gate_verify green(install·test·typecheck·lint·build) | skip: export 심볼 `createD1GroupStore(db)` 의 시그니처 변경 없음(스텁 본문 채우기). 위 2절 graphify skip 사유와 같음 | 안 돌림 — 스텁 본문 채우기라 되돌릴 기준 구현 없음 | 테스트: apps/web/server/groups/__tests__/d1-group-store.test.ts (batch 2 의 support/group-store-cases.ts 재사용, 새 케이스 없음) ← V2 — 케이스 13개 / 경계값 2·단위 변환 0·판정 순서 4·null 빈값 3·화면 동작 0 (batch 2 분류와 같고 나머지는 저장 상태 판정)<br>테스트 이름: 새 제목 0개(공통 케이스 제목 13개는 batch 2 에서 대조)<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 파일 몫 충족 · unit apps/web/server/groups/__tests__/file-group-store.test.ts (임시 디렉터리 위 공통 케이스 13개 + 파일 처리 3개 통과. 동시 `Promise.all` 케이스가 공통 케이스에 있어 판정과 쓰기 사이에 await 이 없음을 본다)<br>V4 후반 충족 · static `create table\|alter table` 이 apps/web/server/groups 에 없음(새 코드에 SQL 없음)<br>V5 충족 · static gate_verify green(install·test·typecheck·lint·build) | skip: `getGroupStore()` 시그니처 변경 없음(스텁 본문 채우기)이고 `createFileGroupStore(dir)` 도 인자 그대로. 위 2절 graphify skip 사유와 같음 | 안 돌림 — 스텁 본문 채우기라 되돌릴 기준 구현 없음 | 테스트: apps/web/server/groups/__tests__/file-group-store.test.ts (support/group-store-cases.ts 재사용) ← V2 — 새 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(파일 없음·깨진 JSON)·화면 동작 0 (나머지 1은 저장 상태 판정으로 분류 어려움)<br>테스트 이름: 새 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 보는 사람 판정 몫 unit 통과 · apps/web/server/groups/__tests__/viewer.test.ts, apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts (두 파일 10개 `corepack pnpm test <파일>` 로 통과)<br>V5 미실행 — gate_verify 래퍼 호출이 무인 권한 모드에서 거부됨(다른 명령은 허용). GATE_VERIFY_RESULT 를 못 얻어 green 미확인 | skip: graphify MCP 가 worktree 에서 훅으로 차단되고 worktree 에 graph.json 도 없음(2절 사유와 같음). `lib/ownership.ts` 는 export 두 개를 더했을 뿐 기존 시그니처 불변이고 단일 파일 Grep 으로 본 importer 는 3곳 | 안 돌림 — 스텁 본문 채우기라 되돌릴 기준 구현 없음 | 테스트: apps/web/server/groups/__tests__/viewer.test.ts + apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts ← V3 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 2(가장 작은 member_no·나간 결과 제외)·null 빈값 4(쿠키 없음·헤더 null·열쇠 없음·나간 멤버)·화면 동작 0 (나머지 4는 서명 일치 판정과 멤버 판정으로 분류 어려움)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V3 대응. viewer 의 "서명이 틀려 읽기 포트가 뺀 결과" 케이스는 읽기 포트를 대역으로 둬서 서명 자체는 ownership-reader 테스트가 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | batch 6 에 배정된 V 는 이 표에 없고 task 범위의 결과 만들기 포트 몫이다. 계획 문서의 검증 열(`parseJoinInput`·`create`·`remove`) 충족 · unit apps/web/server/groups/__tests__/result-creator.test.ts (7개 통과)<br>V5 충족 · static gate_verify green(install·test·typecheck·lint·build) | skip: `parseJoinInput`·`getResultCreator` 시그니처 변경 없음(스텁 본문 채우기). 위 2절 graphify skip 사유와 같음 | 안 돌림 — 스텁 본문 채우기라 되돌릴 기준 구현 없음 | 테스트: apps/web/server/groups/__tests__/result-creator.test.ts ← 계획 3절 batch 6 검증 — 케이스 7개 / 경계값 1(미래 날짜)·단위 변환 0·판정 순서 1(보상은 삭제 뒤 정리)·null 빈값 2(날짜 누락·둘째 사람 칸 무시)·화면 동작 0 (나머지 3은 저장과 쿠키 발급·예외 삼키기로 분류 어려움)<br>모킹: `@/lib/store` ← 새 결과 id 와 삭제 호출 관측, `../on-result-deleted` ← 호출 순서 관측 (협력자 2개)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 batch 6 검증 열 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 후반 충족 · unit apps/web/app/__tests__/delete-my-reading.test.ts (소유자가 지우면 deleteReading → onResultDeleted(id) 한 번 → revokeOwnership 순서, 비소유자는 미호출, 정리가 던져도 /deleted 이동. 3개 통과)<br>V3 전달 몫 충족 · unit apps/web/server/groups/__tests__/on-result-deleted.test.ts (2개 통과)<br>V4 후반 충족 · 새 코드에 SQL 없음<br>V5 충족 · static gate_verify green(install·test·typecheck·lint·build) | skip: `onResultDeleted` 는 스텁 시그니처 그대로(인자 이름만 바뀜), `deleteMyReading` 반환·오류 계약 불변. 호출처 `components/DeleteReading.tsx` 1곳. 위 2절 graphify skip 사유와 같음 | 안 돌림 — 호출 추가라 되돌릴 기준 구현 없음 | 테스트: apps/web/app/__tests__/delete-my-reading.test.ts + apps/web/server/groups/__tests__/on-result-deleted.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1(삭제 뒤 정리)·null 빈값 0·화면 동작 4 (소유자 아님 분기·정리 실패 후 이동·저장소 전달 2)<br>모킹: `@/lib/store` ← 삭제 관측, `@/lib/ownership` ← 소유 판정과 쿠키 거두기 관측, `@/server/groups/on-result-deleted` ← 호출 횟수·순서 관측 (협력자 3개, 각각 다른 관측점. next 모듈 대체는 서버 액션 실행 환경 대역으로 따로 세지 않음)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 4f9cd30
- 그룹 저장소 D1 batch 가 크기 한도를 넘는지(구매 수 × 아홉 행)는 TASK-13 이 굳히기와 함께 잰다(ADR-0007 3절 리스크). 이 task 의 `leaveGroup`·`deleteGroup` 은 인자로 받은 `KeptPanelInput` 을 그대로 쓰고 판을 만들지 않는다.
- 결과 지우기 정리가 실패해 결과 없는 멤버 행만 남은 그룹은 볼 때 거른다(ADR-0007 2절). 그 거르기는 화면 판정(TASK-15)에 있다.
- 스텁 주석이 가리키는 담당 task 번호(TASK-3·4·9)가 서로 다르게 적혀 있다. 이 문서는 task 파일 2절 범위를 따른다.
