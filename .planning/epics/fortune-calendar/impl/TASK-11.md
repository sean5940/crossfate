<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: draft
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

- 만드는 것: 일하는 방식 축 계산(`work-axes.ts`)을 Q-fortune-calendar-59 답대로 쓴다. 개인 소축 원값(-2~+2)을 `subAxisPercent` 로 0~100 에 옮긴 뒤 축 값(평균에 `Math.round` 한 번)과 점수를 낸다. 그룹 id·주소 함수와 그룹 저장소 세 구현(메모리·D1·파일)과 공통 계약 케이스를 둔다. 소유 쿠키 판독과 보는 사람 판정과 결과 만들기 포트와 결과 지우기 뒤 그룹 정리도 둔다. 네 batch 이고 기존 export 의 시그니처는 바꾸지 않는다. `work-axes.ts` 에는 새 이름만 더한다.
- 지금 판정할 것:
  1. 옛 시도(PR #130 브랜치 `feat/fortune-calendar-TASK-11`)의 저장소·쿠키·결과 지우기 쪽 판정은 그대로 잇는다. 옛 브랜치가 바꾼 파일 25개 가운데 `work-axes.ts`·옛 구현 문서·`actions.ts` 를 뺀 나머지는 옛 worktree(`/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-fortune-calendar-TASK-11`) 디스크의 같은 경로 파일을 Read 해 이 worktree 에 Write 한다. `actions.ts` 는 epic 이 44줄을 더해서 통째로 옮기면 안 된다. 옛 7줄 변경만 손으로 넣는다.
  2. 소유 쿠키 꼴(task 「3. 의존성」의 blocked 조건). 쿠키가 결과마다 하나(`own_<결과 id>`)라 새 결과의 `Set-Cookie` 가 기존 결과 쿠키를 덮지 않는다(`apps/web/lib/ownership.ts` 18·47~57줄을 읽어 확인). blocked 가 아니므로 진행한다.
  3. 파일 구현은 `store.json` 이 아니라 같은 폴더의 `groups.json` 에 쓴다. `apps/web/lib/db/file.ts` 의 `save()` 가 모르는 최상위 키를 버린다. 그룹 키를 `store.json` 에 두면 결과 하나만 저장해도 그룹이 사라진다. `file.ts` 는 손대지 않는다.
  4. V3 의 "기존 결과 지우기 경로 테스트"가 저장소에 없다. `apps/web/app/__tests__/` 디렉터리 자체가 없다. 새 단위 테스트 `apps/web/app/__tests__/delete-my-reading.test.ts` 를 만들어 그 단언을 넣는다.
  5. 게이트 배정. task 는 V2·V3·V4 를 `[static]` 으로 적었지만 내용은 새 단위 테스트라 `unit` 으로 배정한다. V4 의 `rg` 한 줄과 V5 만 `static` 이다.
  6. 소축 값 옮기기는 이번에 닫힌다. 옛 문서의 미결 사안(-2~+2 를 0~100 으로 옮기는 식)이 Q-fortune-calendar-59 답으로 풀렸다. `PersonSource.subAxes` 를 기존 결과 계산에 붙이는 일은 TASK-22 몫이라 `person-source.ts` 는 고치지 않는다.
  7. `workAxisValue` 는 소축마다 `subAxisPercent` 로 옮긴 값의 평균에 `Math.round` 를 한 번만 건다. 인수 테스트의 원값 0.016·0.016·0.056 축이 51 을 요구한다. 소축마다 먼저 반올림하면 50 이 된다. 범위 밖 값은 자르지 않고 `SubAxisRangeError` 를 던진다.
  8. `newGroupId` 글자 집합은 `a-z` 에서 `i·l·o` 를 빼고 `2-9` 를 더한 31자다(`/^[a-z2-9]{10}$/`). 바이트 248 이상은 버리고 다시 뽑아 편향을 없앤다. 같은 `requestId` 가 아닌 id 충돌은 저장소가 던진다. 다시 뽑는 일은 TASK-13 몫이다.
  9. `onResultDeleted` 가 던져도 결과 지우기 응답을 막지 않고 서버 로그만 남긴다(ADR-0007 2절 「볼 때 거른다」).
  10. batch 크기. 옛 커밋 열한 개를 네 batch 로 묶으라는 요청이라 batch 2 는 파일 10개이고 batch 3 은 7개다. 새로 짜는 코드가 아니라 이미 리뷰된 옛 구현을 옮기는 일이다. 그래서 batch 안에서 옛 커밋 단위로 나눠 커밋한다(3절). 새로 쓰는 것은 batch 1 의 `work-axes.ts` 와 그 테스트뿐이다.
- 남은 위험:
  - D1 계약 테스트의 한계. 테스트 대역 `sqliteD1().batch` 는 문장을 차례로 `await` 하는 비원자 구현이다(`apps/web/lib/__tests__/sqliteD1.ts`). batch 롤백과 빈자리가 넉넉할 때의 동시 `addMember` 는 증명하지 못한다. 9명 그룹의 열 번째 자리 다툼은 한 문장 조건으로 갈려서 통과한다. 롤백(`failNext`)은 메모리 구현에서만 단언한다. 실제 D1 batch 크기와 원자성은 TASK-13 이 잰다(task Notes).
  - V1 인수 테스트는 `gate_verify.sh` 가 돌리는 범위 밖이다(`--exclude '**/acceptance/**'`). batch 1 워커가 직접 돌려야 한다. 옛 시도에서는 vitest 직접 호출이 권한상 막혀 못 돌렸다. 또 막히면 V1 은 미확인으로 남기고 6절에 그대로 적는다.
  - 게이트 매핑 스크립트가 `GATE_MAPPING=skipped`(형식 밖)를 냈다. task 의 V 줄이 `- [ ] V1 [integration]:` 꼴이라 「검증 기준」을 못 읽는다고 한다. 통과로 세지 않고 V1~V5 커버와 게이트 값을 손으로 확인했다.
  - 새 route handler 가 아직 없다. 첫 호출 경로는 `deleteMyReading` 뿐이다. 들어오기 보상 경로는 단위 테스트로만 본다.
  - 새 표를 읽는 코드라서 이관 0006 을 운영 D1 에 먼저 적용한 뒤 배포해야 한다. 이 task 는 어느 route 에서도 아직 호출되지 않는다. 배포 단계 `group` 이 닫혀 있는 동안 영향이 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 소유 쿠키는 결과마다 하나다. 이름은 `own_<결과 id>` 이고 값은 HMAC-SHA256(`OWNER_SECRET` 과 결과 id)의 base64url 이다. 속성은 `httpOnly`·`secure`·`sameSite=lax`·`path=/` 이고 만료는 `READING_RETENTION_YEARS` 년이다. `ResultCreator.create` 가 돌려주는 `setCookie` 는 이 속성을 담은 `Set-Cookie` 헤더 값 한 줄이다.
- A2: `getOwnershipReader().ownedResultIds(cookieHeader)` 는 `Cookie` 헤더를 `;` 로 나눠 `own_` 접두어 쿠키만 본다. 서명이 맞는 결과 id 만 낸다. `sign`·`secret` 이 비공개라서 `lib/ownership.ts` 에 `ownedIdsFromCookieHeader(header)` 와 `ownershipSetCookieValue(id)` 두 export 를 더한다(옛 브랜치 구현). HMAC 을 두 벌 두지 않는다. 열쇠가 없으면 빈 배열이다. 기존 `grantOwnership`·`isOwner`·`revokeOwnership` 동작은 바꾸지 않는다.
- A3: `resolveViewer` 는 소유 쿠키의 결과 id 마다 `listMembers` 를 읽어 지금 멤버만 남긴다. 그 가운데 `memberNo` 가 가장 작은 멤버를 낸다. 다른 쿠키나 주소 인자는 쓰지 않는다(ADR-0007 2절).
- A4: `parseJoinInput(form)` 은 `apps/web/lib/parse.ts` 의 공개 해석 함수에 초대 입력 칸을 넘겨 한 사람 분만 읽는다. 꼴이 틀리면 null 이다. `create` 는 `saveReading` 으로 새 결과를 저장하고 `ownershipSetCookieValue` 로 쿠키를 만든다. `remove` 는 `deleteReading` 뒤 `onResultDeleted` 를 부르고 그 오류는 로그로 삼킨다.
- A5: 그룹 저장소 시각은 UTC `Z` 꼴 ISO 문자열이다. `GroupDeepMemberContent` 는 JSON 문자열로 `group_deep_kept_peers.content` 에 넣는다.
- A6: `getGroupStore()` 는 `d1Binding()` 이 있으면 `createD1GroupStore(db)` 를 내고 없으면 `createFileGroupStore(DATA_DIR)` 를 낸다. 캐시하지 않는다.
- A7: 이관 0006 이 표를 이미 만든다(`apps/web/migrations/0006_fortune_calendar.sql`). 이 task 는 `create table|alter table` 을 쓰지 않는다.
- A8: 메모리 `failNext(method, error?)` 는 다음 그 메서드 호출 한 번을 아무것도 바꾸기 전에 던지게 한다. 던진 뒤에는 해제된다. batch 성격의 메서드는 변경을 다 계산한 뒤 한꺼번에 적용한다.
- A9: 소축 묶음 `WORK_AXES.subAxes` 와 `ROMANCE_AXIS_LABELS_KO` 와 `MissingSubAxisError` 는 TASK-0a 가 채운 실제 값이라 바꾸지 않는다. 지금 `work-axes.ts` 는 이 셋과 `WorkAxisScore` 타입만 실물이다. 계산 함수 셋은 `return 0`·`return []` 스텁이다(읽어 확인).
- A10: 새 심볼 넷의 시그니처는 TASK-21 인수 테스트(`integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts`)가 못 박는다. 그 테스트는 모듈 전체를 `import * as` 로 읽는다. `subAxisPercent` 는 함수여야 하고 `SubAxisRangeError` 는 클래스여야 한다. `SUB_AXIS_RAW_MIN` 은 -2 이고 `SUB_AXIS_RAW_MAX` 는 2 다. 오류 객체에는 `subAxis`(문자열)와 `value`(숫자)가 있어야 한다. `value` 는 `Object.is` 로 넣은 값과 같아야 하므로 NaN 도 그대로 담는다. 기존 `workAxisValue(values, axis)`·`workAxisScores(viewer, peer)`·`overallWorkScore(scores)`·`MissingSubAxisError`·`WORK_AXES`·`ROMANCE_AXIS_LABELS_KO`·`WorkAxisDef` 는 이름과 시그니처 그대로다. 인수 테스트는 고치지 않는다.
- A11: 새 화면이나 뷰를 띄우는 task 가 아니다. 결함 수정 task 도 아니라 컨테이너 대안과 근본 원인 표는 뺀다.

## 2. 영향 파일

graphify skip 사유: worktree 에 `.planning/graphify-out/graph.json` 이 없고(Glob 확인) graphify MCP 는 이 환경의 hook 이 막는다. fan-in 은 읽은 파일의 import 줄로 대신했고 5절에 적었다.

표의 "이식"은 옛 worktree 의 같은 경로 파일을 Read 해 이 worktree 에 Write 한다는 뜻이다. 이 worktree 에서 `git merge`·`cherry-pick`·`checkout -- 파일` 은 권한상 막혀 있다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/work-axes.ts` | 수정 | 새 설계로 새로 쓴다(옛 몸체를 이식하지 않는다). `SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`·`SubAxisRangeError`·`subAxisPercent` 추가. `workAxisValue`·`workAxisScores`·`overallWorkScore` 몸체 | read |
| `apps/web/server/groups/__tests__/work-axes-score.test.ts` | 신규 | 단위 테스트(원값 옮기기·범위 오류·평균 한 번 반올림·종합 반올림). 기존 `work-axes.test.ts` 옆 새 파일 | read |
| `apps/web/server/groups/group-actions.ts` | 수정 | `newGroupId`·`groupPath`·`invitePath` 세 함수만 채운다(이식). 나머지 액션 스텁(TASK-13)은 그대로 | read |
| `apps/web/server/groups/__tests__/group-ids.test.ts` | 신규 | V4 `newGroupId()` 1000개 꼴과 주소 함수(이식) | read |
| `apps/web/server/groups/group-store.ts` | 수정 | `getGroupStore()` 가 D1/파일 구현을 고른다(이식). 인터페이스와 타입은 그대로 | read |
| `apps/web/server/groups/memory-group-store.ts` | 수정 | 메모리 구현과 `failNext`(이식) | read |
| `apps/web/server/groups/d1-group-store.ts` | 수정 | D1 읽기·만들기·`addMember`(이식). `D1Database` 는 `apps/web/lib/db/d1.ts` 포트 | read |
| `apps/web/server/groups/d1-group-statements.ts` | 신규 | 나가기·지우기·결과 지우기 batch 문장 조립(이식) | read |
| `apps/web/server/groups/file-group-store.ts` | 수정 | `<dir>/groups.json` 에 쓰는 동기 구현(이식) | read |
| `apps/web/server/groups/file-group-db.ts` | 신규 | 파일 구현이 쓰는 `groups.json` 읽기·쓰기·행 도우미(이식) | read |
| `apps/web/server/groups/__tests__/support/group-store-cases.ts` | 신규 | 세 구현이 함께 도는 공통 계약 케이스(이식) | read |
| `apps/web/server/groups/__tests__/memory-group-store.test.ts` | 신규 | 공통 케이스와 `failNext` 롤백 단언(이식) | read |
| `apps/web/server/groups/__tests__/d1-group-store.test.ts` | 신규 | `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts`) 위 공통 케이스(이식) | read |
| `apps/web/server/groups/__tests__/file-group-store.test.ts` | 신규 | 임시 디렉터리 위 공통 케이스(이식) | read |
| `apps/web/lib/ownership.ts` | 수정 | `ownedIdsFromCookieHeader`·`ownershipSetCookieValue` export 추가(이식). 기존 export 불변 | read |
| `apps/web/server/fortune-calendar/ownership.ts` | 수정 | `getOwnershipReader` 몸체(이식) | read |
| `apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts` | 신규 | 서명 검증 단위 테스트(이식). `__tests__` 디렉터리가 아직 없어 파일을 쓰면 생긴다 | read |
| `apps/web/server/groups/viewer.ts` | 수정 | `resolveViewer`·`isCurrentMember` 몸체(이식) | read |
| `apps/web/server/groups/__tests__/viewer.test.ts` | 신규 | V3 보는 사람 판정(이식) | read |
| `apps/web/server/groups/result-creator.ts` | 수정 | `parseJoinInput`·`getResultCreator` 몸체(이식) | read |
| `apps/web/server/groups/__tests__/result-creator.test.ts` | 신규 | 한 사람 분 해석과 쿠키 이름 결과별 확인과 `remove` 의 `onResultDeleted` 호출(이식) | read |
| `apps/web/server/groups/on-result-deleted.ts` | 수정 | `removeResultEverywhere` 호출(이식) | read |
| `apps/web/server/groups/__tests__/on-result-deleted.test.ts` | 신규 | 메모리 저장소 위 전달 확인(이식) | read |
| `apps/web/app/actions.ts` | 수정 | 옛 7줄 변경만 손으로 넣는다. `import { onResultDeleted } from "@/server/groups/on-result-deleted";` 를 `@/lib/unlock` import 아래에 더한다. `deleteMyReading` 의 `await deleteReading(id);` 바로 뒤에 `try { await onResultDeleted(id); } catch (error) { console.error("결과 지우기 뒤 그룹 정리에 실패했다", error); }` 와 한 줄 주석(정리가 실패해도 지우기 응답은 막지 않는다. 남은 멤버 행은 볼 때 거른다)을 넣는다. epic 쪽 변경 때문에 줄 번호가 옛 diff 와 다르다. 문맥으로 찾는다 | read |
| `apps/web/app/__tests__/delete-my-reading.test.ts` | 신규 | V3 `onResultDeleted(resultId)` 가 삭제 뒤 한 번 불림(이식). 디렉터리가 아직 없다 | read |

경로 실재 확인: 수정 열의 파일은 모두 Read·Glob·ls 로 이 worktree 에 있음을 봤다. 저장소 구현 셋(`d1-group-store.ts`·`file-group-store.ts`·`memory-group-store.ts`)은 14~37줄 스텁이다. 신규 열의 경로는 아직 없는 것이 정상이다. `apps/web/server/groups/__tests__` 에는 `fixtures.ts`·`fixtures.test.ts`·`work-axes.test.ts` 셋뿐임을 `ls` 로 봤다.

**손대지 말 것**: `apps/web/lib/db/file.ts`·`d1.ts`·`types.ts`(기존 file·D1 계약). `apps/web/migrations/*`. `apps/web/server/fortune-calendar/person-source.ts`(TASK-22). `apps/web/lib/__tests__/sqliteD1.ts`. `test/acceptance/**` 와 `integration_test/acceptance/**`(TASK-21 소관). 기존 1:1 초대 들어오기(`createMatch`). `grantOwnership`·`isOwner`·`revokeOwnership` 동작. `group-deep-content.ts` 등 TASK-12 이후 스텁. 기존 `apps/web/server/groups/__tests__/work-axes.test.ts`.

## 3. Commit 로드맵

게이트 명령은 batch 끝마다 이 한 줄이다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 일하는 방식 축 계산을 소축 원값 옮기기로 쓰고 그룹 id·주소 함수를 채움 | `apps/web/server/groups/work-axes.ts` `apps/web/server/groups/__tests__/work-axes-score.test.ts` `apps/web/server/groups/group-actions.ts`(세 함수만) `apps/web/server/groups/__tests__/group-ids.test.ts` | 이 batch 는 경계값·단위 변환·null 빈값 판정을 새로 쓴다. 새 테스트 `work-axes-score.test.ts` 가 `subAxisPercent` -2·0·2·0.5·-1.25 → 0·50·100·62.5·18.75 와 경계 -2·2 통과와 -2.01·2.01·NaN·Infinity 의 `SubAxisRangeError`(`subAxis`·`value`)를 본다. `workAxisValue` 0.016·0.016·0.056 → 51 과 없는 소축 → `MissingSubAxisError` 와 원값 2.5 → `SubAxisRangeError` 와 `overallWorkScore` 반올림도 본다. `group-ids.test.ts` 는 V4. 인수 테스트 TC-fortune-calendar-032 를 직접 돌려 통과를 확인한다(수정하지 않는다) |
| 2 | 그룹 저장소 세 구현과 공통 계약 케이스 | `apps/web/server/groups/__tests__/support/group-store-cases.ts` `apps/web/server/groups/memory-group-store.ts` `apps/web/server/groups/__tests__/memory-group-store.test.ts` `apps/web/server/groups/d1-group-statements.ts` `apps/web/server/groups/d1-group-store.ts` `apps/web/server/groups/__tests__/d1-group-store.test.ts` `apps/web/server/groups/file-group-db.ts` `apps/web/server/groups/file-group-store.ts` `apps/web/server/groups/group-store.ts` `apps/web/server/groups/__tests__/file-group-store.test.ts` | 공통 케이스가 세 구현에서 같은 단언을 돈다. 9명 그룹 동시 `addMember`(하나 `added`·하나 `full`·멤버 10·번호 겹침 없음)와 나간 번호 재사용 없음과 같은 `requestId` 의 `already_added` 를 본다. `leaveGroup` 은 마지막 멤버면 `groupDeleted` true·그룹 행 0·판 행 유지이고 남으면 false 다. `removeResultEverywhere` 의 `groupIds`·`deletedGroupIds` 도 본다. 메모리 테스트는 `failNext` 뒤 `leaveGroup`·`deleteGroup`·`addMember`·`removeResultEverywhere` 가 아무것도 바꾸지 않음을 본다. 파일 테스트는 `groups.json` 없음이 빈 저장소이고 깨진 JSON 은 던짐을 본다. `rg -n "create table\|alter table" apps/web/server/groups` 가 0줄이다. 커밋 단위는 옛 순서대로 (2a) 계약 케이스와 메모리 (2b) D1 문장과 D1 저장소와 D1 테스트 (2c) 파일 도우미 (2d) 파일 저장소와 `getGroupStore` 와 파일 테스트 |
| 3 | 소유 쿠키 판독·보는 사람 판정·결과 만들기 포트 | `apps/web/lib/ownership.ts` `apps/web/server/fortune-calendar/ownership.ts` `apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts` `apps/web/server/groups/viewer.ts` `apps/web/server/groups/__tests__/viewer.test.ts` `apps/web/server/groups/result-creator.ts` `apps/web/server/groups/__tests__/result-creator.test.ts` | `viewer.test.ts` 는 소유 쿠키 결과 가운데 지금 멤버만 고르는지와 가장 작은 `memberNo` 와 서명이 틀린 쿠키 제외와 쿠키 없음·멤버 아님의 null 을 본다. `ownership-reader.test.ts` 는 서명 일치만 반환하는지와 열쇠 없음·헤더 null 의 빈 배열을 본다. `result-creator.test.ts` 는 한 사람 분 해석과 날짜 누락·미래 날짜 null 과 둘째 사람 칸 무시와 `create` 의 `own_<id>=` 쿠키와 `remove` 의 `deleteReading` 뒤 `onResultDeleted` 호출을 본다. 커밋 단위는 (3a) 소유 쿠키와 보는 사람 판정 (3b) 결과 만들기 포트 |
| 4 | 결과 지우기 뒤 그룹 정리 연결 | `apps/web/server/groups/on-result-deleted.ts` `apps/web/server/groups/__tests__/on-result-deleted.test.ts` `apps/web/app/actions.ts` `apps/web/app/__tests__/delete-my-reading.test.ts` | `delete-my-reading.test.ts` 는 소유자가 지우면 `deleteReading` 뒤 `onResultDeleted(id)` 가 정확히 한 번 불리는지와 비소유자는 안 불리는지와 던져도 `/deleted` 로 이동하는지를 본다. `on-result-deleted.test.ts` 는 메모리 저장소의 `removeResultEverywhere` 로 인자가 전달되는지를 본다 |

커밋 메시지(한국어 `feat:`/`test:` 접두. 끝에 오케스트레이터가 정한 공동 저자 줄을 붙인다).

- batch 1: `feat: 일하는 방식 축 점수가 개인 소축 원값을 0~100 으로 옮겨 계산하게 함` → `test: 소축 값 옮기기와 범위 오류와 평균 한 번 반올림을 단위 테스트로 고정함` → `feat: 그룹 id 와 그룹·초대 주소 함수를 채움` (워커가 앞 둘을 한 커밋으로 묶어도 된다)
- batch 2: `test: 그룹 저장소 세 구현이 함께 돌 계약 케이스를 둠` → `feat: 메모리 그룹 저장소를 채움` → `feat: D1 그룹 저장소의 나가기·지우기·결과 지우기 batch 문장을 둠` → `feat: D1 그룹 저장소를 채우고 계약 케이스를 D1 위에서 돌림` → `feat: 파일 그룹 저장소가 groups.json 에 담는 꼴과 행 도우미를 둠` → `feat: 로컬 파일 그룹 저장소를 채우고 getGroupStore 가 D1 과 파일을 고르게 함`
- batch 3: `feat: 소유 쿠키로 그룹의 보는 사람을 고름` → `feat: 그룹 들어오기가 쓸 결과 만들기 포트를 채움`
- batch 4: `feat: 결과를 지우면 그 결과가 든 그룹에서도 빠지게 함`

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts`(TC-fortune-calendar-032 시험 9개)를 batch 1 끝에 직접 돌린다. 네 사람 축 값과 축 id·label 차례와 B 가 A 를 볼 때·거꾸로 볼 때 75·45·100·91 과 종합 78 을 단언한다. `subAxisPercent` 와 범위 오류와 51 과 `MissingSubAxisError` 와 `SubAxisRangeError` 도 단언한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-032 가 통과한다. 네 사람의 소축 원값에서 나온 축 값(A 80·35·60·50, B 55·90·60·41, C 20·50·75·66, D 45·45·45·45), 축 id·label 차례, `ROMANCE_AXIS_LABELS_KO`(길이 6)와 겹침 없음, B·A 점수 75·45·100·91·종합 78, `subAxisPercent` 0·50·100·62.5·18.75 와 범위 밖·`NaN`·`Infinity` 의 `SubAxisRangeError`(`subAxis`·`value`), `SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`, 원값 0.016·0.016·0.056 축의 `workAxisValue` 51(평균에 한 번만 반올림), `MissingSubAxisError.subAxis`, 원값 2.5 소축의 `SubAxisRangeError`, 대칭. |
| V1 | 1 | unit | `work-axes-score.test.ts` 가 같은 값을 비인수 단위 테스트로도 단언한다. `gate_verify.sh` 가 자동으로 돌리는 쪽이다 | 위와 같음 |
| V2 | 2 | unit | 메모리·`sqliteD1()` 위 D1·`mkdtemp` 임시 디렉터리 파일 세 구현에 `group-store-cases.ts` 공통 케이스. `failNext` 롤백은 메모리 전용 | 새 비인수 단위 테스트가 메모리·`sqliteD1()` 위 D1·임시 디렉터리 파일 세 구현에 같은 단언을 돈다. 9명 그룹에 `addMember` 를 `Promise.all` 로 둘 보내면 하나 `added`·하나 `full`·멤버 10·`memberNo` 겹침 없음, 나간 사람 번호를 다시 쓰지 않음, 같은 `requestId` 는 `already_added`, `leaveGroup` 이 마지막 멤버면 `groupDeleted: true` 이고 그룹 행 0, 남으면 거짓, `removeResultEverywhere` 의 `deletedGroupIds`, `failNext` 뒤 batch 가 아무것도 바꾸지 않음. |
| V3 | 3 | unit | `viewer.test.ts`. 소유 쿠키 결과 가운데 지금 멤버만과 가장 작은 `memberNo` 와 서명이 틀린 쿠키 제외 | 새 비인수 단위 테스트가 `resolveViewer` 가 소유 쿠키의 결과 가운데 지금 멤버만, 둘 이상이면 `member_no` 가 가장 작은 것, 서명이 틀린 쿠키는 빼고 고르는 것을 확인하고 통과한다. 기존 결과 지우기 경로 테스트에 `onResultDeleted(resultId)` 가 결과를 지운 뒤 한 번 불린다는 단언이 더해져 통과한다. |
| V3 | 4 | unit | `delete-my-reading.test.ts`(기존 테스트가 없어 새 파일). `deleteReading` 뒤 `onResultDeleted(resultId)` 한 번과 호출 순서 | 위와 같음 |
| V4 | 1 | unit | `group-ids.test.ts`. `newGroupId()` 1000개가 `/^[a-z2-9]{10}$/` 이고 `i·l·o·0·1` 이 없음 | `rg -n "create table|alter table" apps/web/server/groups` 출력이 0줄이다(표는 이관 0006 이 만든다). `newGroupId()` 1000개가 `/^[a-z2-9]{10}$/` 꼴이고 `i·l·o·0·1` 을 담지 않는다는 단위 테스트가 통과한다. |
| V4 | 2 | static | `rg -n "create table\|alter table" apps/web/server/groups` 출력 0줄. 명령 자체가 검사이고 batch 2 이후 매 batch 에서 돈다 | 위와 같음 |
| V5 | 1~4 | static | 매 batch 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`(래퍼가 install·test·typecheck·lint·build 를 돈다) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크 1(work-axes 이름 fan-in): `WORK_AXES` 와 `WorkAxisId` 는 `integration_test/acceptance/fortune-calendar/support/groups.ts` 가 import 한다. 인수 테스트 `work-axis-scores.test.ts` 는 `MissingSubAxisError`·`ROMANCE_AXIS_LABELS_KO`·`workAxisValue`·`workAxisScores`·`overallWorkScore` 를 import 한다. 기존 `__tests__/work-axes.test.ts` 는 `WORK_AXES` 와 `ROMANCE_AXIS_LABELS_KO` 를 쓴다. 이 task 는 기존 이름의 시그니처를 바꾸지 않고 새 이름 넷만 더한다. 읽은 caller 3곳은 모두 영향이 없다. 앱 코드 쪽 caller 는 읽지 못했다(graphify 대조군을 못 돌려 "caller 0" 단정은 하지 않는다). 분할이나 호환 전략은 필요 없다.
- 리스크 2(`lib/ownership.ts` fan-in): export 두 개를 더할 뿐 기존 export 는 바꾸지 않는다. 옛 시도가 단일 파일 Grep 으로 센 importer 는 `app/actions.ts`·`app/[locale]/result/[id]/page.tsx`·`app/[locale]/match/[id]/page.tsx` 셋(caller 3)이다. 모두 기존 세 함수만 쓴다. `OwnershipReader` 타입은 `open-period-deep.ts` 와 `start-purchase.ts` 가 타입만 가져온다. `deleteMyReading` 의 호출처는 `components/DeleteReading.tsx` 하나다. 이 수치는 옛 시도에서 센 값이라 batch 3 워커가 단일 파일 Grep 으로 다시 확인한다.
- 리스크 3(범위 밖 값은 던진다): 범위 밖이거나 유한하지 않은 소축 값을 자르지 않고 던진다. 어댑터(`person-source.ts`, TASK-22)가 범위 밖 값을 넣으면 그룹 화면이 오류를 만난다. 이는 설계 결정이다(결함을 그룹 점수로 감추지 않는다, ADR-0007 2절). 오류가 소축 id 와 값을 밝히므로 어댑터 쪽 원인을 찾을 수 있다.
- 리스크 4(부동소수점): `(raw + 2) * 25` 는 0.5·-1.25 에서 정확히 62.5·18.75 가 나온다. 인수 테스트가 정확 비교(`toEqual`)를 하므로 식을 `raw * 25 + 50` 으로 바꾸지 않는다.
- 리스크 5(동시성): D1 `addMember` 의 "10 미만일 때만 넣기" 와 "넣은 행이 있을 때만 `next_member_no` 올리기" 는 한 batch 라야 번호가 겹치지 않는다. 대역 `sqliteD1().batch` 는 비원자라 빈자리가 넉넉한 동시 호출에서 `member_no` 중복으로 던질 수 있다. 대응은 시나리오를 9명 그룹의 열 번째 자리 다툼으로 두는 것이다. 옛 구현대로 `join_request_id` 유일 제약 오류가 나면 `findMemberByRequest` 를 다시 읽어 `already_added` 로 바꾸고 그 밖의 오류는 다시 던진다.
- 리스크 6(파일 저장소 호환): `groups.json` 을 `store.json` 과 분리한다. 이 구현은 로컬 `next dev` 전용이다. Workers 경로는 `d1Binding()` 이 있으면 D1 만 고르므로 `node:fs` 를 쓰지 않는다.
- 리스크 7(들어오기 보상): `ResultCreator.remove` 의 `onResultDeleted` 오류는 로그로만 남기고 삼킨다. 보상이 오류로 끊기면 들어오기 실패 응답이 500 으로 바뀐다.
- 리스크 8(이식 오류): 옛 파일을 손으로 옮기다 한 줄이 빠지면 조용히 어긋난다. 대응은 옮긴 뒤 옛 worktree 의 같은 파일과 `diff` 해서 비어 있는지 확인하는 것이다(batch 2~4 워커). `actions.ts` 만 예외다. 옛 변경 7줄이 들어갔는지 본다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit)`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `integration_test/acceptance/fortune-calendar/work-axis-scores.test.ts` 9건 통과(`corepack pnpm exec vitest run`), unit `work-axes-score.test.ts` 통과. V4(id 꼴) 충족 · unit `group-ids.test.ts`. V5 충족 · `gate_verify.sh --base origin/epic/fortune-calendar` → `GATE_VERIFY_RESULT=green checks=5 sha=40ce506` | skip: worktree 에 graphify 그래프가 없고 MCP 가 막힘. 기존 export 시그니처는 불변이고 새 export 넷만 더함(fan-in 은 5절) | 안 돌림: 새 심볼과 스텁 교체라 되돌릴 이전 구현이 없음. 인수 테스트가 스텁 상태에서 빨간 것으로 대신함 | 테스트: apps/web/server/groups/__tests__/work-axes-score.test.ts ← V1 — 케이스 6개 / 경계값 2·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 종합 반올림 1·범위 밖 SubAxisRangeError 1은 경계값·단위 변환에 겹침)<br>테스트: apps/web/server/groups/__tests__/group-ids.test.ts ← V4 — 케이스 3개 / 경계값 1(글자 집합)·나머지는 id 중복 없음과 주소 꼴(이식, 옛 테스트 그대로)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응(group-ids 는 이식이라 옛 판단을 따름)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit `group-store-cases.ts` 공통 케이스 13개를 `memory-group-store.test.ts`·`d1-group-store.test.ts`·`file-group-store.test.ts` 세 구현에서 통과, `failNext` 5건은 메모리 전용. V4(static) 충족 · `apps/web/server/groups` 아래 `create table`·`alter table` 0건(단일 경로 Grep). V5 충족 · `gate_verify.sh --base origin/epic/fortune-calendar` → `GATE_VERIFY_RESULT=green checks=5 sha=eb27dc9`(batch 2~4 를 모두 쓴 작업트리에서 한 번 돌림). 리스크 8: 옛 worktree 같은 경로 파일과 `diff` 비어 있음(10개) | skip: 새 export 는 없고 스텁을 채운 것이며 시그니처 불변. `getGroupStore` 는 반환 타입과 이름 그대로 | 안 돌림: 옛 PR #130 에서 리뷰된 구현을 그대로 옮겼고 스텁 상태에서 계약 케이스가 빨간 것으로 대신함 | 테스트: apps/web/server/groups/__tests__/support/group-store-cases.ts(세 구현 공통)·memory-group-store.test.ts·d1-group-store.test.ts·file-group-store.test.ts ← V2 — 이식(옛 판단을 따름) / 경계값 1(9명 그룹 열 번째 자리)·판정 순서 2(requestId 재요청, 나간 번호 재사용)·null 빈값 2(없는 그룹, 속하지 않은 결과)·나머지는 나가기·지우기 판정<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 옛 시도에서 리뷰된 케이스를 그대로 옮김<br>모킹: 없음(메모리·`sqliteD1()`·임시 디렉터리 실물)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(보는 사람 판정) 충족 · unit `viewer.test.ts` 6건·`ownership-reader.test.ts` 4건·`result-creator.test.ts` 7건 통과. V5 충족 · 위와 같은 게이트 한 번(`green checks=5 sha=eb27dc9`). 리스크 8: 옛 worktree 와 `diff` 비어 있음(7개) | skip: `lib/ownership.ts` 는 export 두 개를 더했을 뿐 기존 세 함수 시그니처 불변. 5절 caller 3곳은 batch 3 에서 단일 파일 Grep 으로 다시 세지 못함(옛 시도 수치 인용) | 안 돌림: 이식, 스텁에서 테스트가 빨간 것으로 대신함 | 테스트: apps/web/server/groups/__tests__/viewer.test.ts·apps/web/server/fortune-calendar/__tests__/ownership-reader.test.ts·apps/web/server/groups/__tests__/result-creator.test.ts ← V3 — 이식 / 판정 순서 2(가장 작은 memberNo, 나간 결과 제외)·null 빈값 4(쿠키 없음·열쇠 없음·날짜 누락·헤더 null)·경계값 1(미래 날짜)<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 옛 판단을 따름<br>모킹: result-creator.test.ts 는 `@/lib/store`·`on-result-deleted` 둘, viewer 는 읽기 포트 대역 하나(상한 이내)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3(결과 지우기 경로) 충족 · unit `apps/web/app/__tests__/delete-my-reading.test.ts` 3건(지운 뒤 한 번·호출 순서·비소유자 미호출·던져도 /deleted)·`on-result-deleted.test.ts` 2건 통과. V5 충족 · 위와 같은 게이트 한 번(`green checks=5 sha=eb27dc9`). `actions.ts` 는 통째로 덮지 않고 Edit 두 곳만(import 한 줄, try/catch 6줄) | skip: `deleteMyReading` 시그니처 불변, 본문에 호출만 더함. caller 는 `components/DeleteReading.tsx` 하나(옛 시도 수치) | 안 돌림: 이식, 호출 없던 스텁에서 새 테스트가 빨간 것으로 대신함 | 테스트: apps/web/app/__tests__/delete-my-reading.test.ts ← V3 — 이식 / 판정 순서 1(삭제 뒤 정리 호출)·null 빈값 0·화면 동작 2(비소유자·정리 실패)<br>테스트 이름: 제목 대조, 걸린 것 없음<br>케이스 판단: 옛 판단을 따름<br>모킹: next/cache·next/navigation·@/lib/ownership·@/lib/store·on-result-deleted 다섯(서버 액션 단위라 상한 예외, 옛 시도와 같음)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 그룹 저장소 D1 batch 가 크기 한도를 넘는지(구매 수 × 아홉 행)는 TASK-13 이 굳히기와 함께 잰다(ADR-0007 3절 리스크). 이 task 의 `leaveGroup`·`deleteGroup` 은 인자로 받은 `KeptPanelInput` 을 그대로 쓰고 판을 만들지 않는다.
- 결과 지우기 정리가 실패해 결과 없는 멤버 행만 남은 그룹은 볼 때 거른다(ADR-0007 2절). 그 거르기는 화면 판정(TASK-15)에 있다.
- 옛 시도 PR #130 은 `work-axes.ts` 에서 원값을 그대로 평균했다. 개인 소축 값이 -2~+2 실수라는 점을 찾고 멈췄다. 이 문서는 그 몸체를 이식하지 않는다. 점수(`100 - |차|`)와 종합(점수 평균의 `Math.round`) 식만 옛 브랜치와 같다.
