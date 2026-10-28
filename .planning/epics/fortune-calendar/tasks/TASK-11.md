<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-28
status: todo
epic-key: fortune-calendar
task-id: TASK-11
deps: [TASK-0m, TASK-1, TASK-21]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-024, REQ-fortune-calendar-026, REQ-fortune-calendar-030, REQ-fortune-calendar-065]
tested-by: [TC-fortune-calendar-032]
decided-by: [ADR-0007]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-11: 그룹 저장소 세 구현과 소유 쿠키 판정·결과 만들기 포트·결과 지우기 정리, 일하는 방식 축 계산을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-024(최대 10명, 동시 들어오기에도), 026(연애 6축이 아닌 일하는 방식 축), 030(결과를 지운 멤버는 나간 것과 같이 빠짐), 065(멤버 0명이 되면 그룹 행을 같은 batch 에서 지움). ADR-0007 2절 표·그룹 id·보는 사람 판정·들어오기 4(조건부 자리 잡기)·나가기 batch (1)~(4)·지우기 batch·결과 지우기·일하는 방식 축(Q-fortune-calendar-59 답의 소축 값 옮기기 포함).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 운영 D1·로컬 파일·메모리 세 저장소에서 같은 판정으로 그룹과 멤버를 쓰고, 열한 번째 자리와 같은 동료 번호가 생기지 않으며, 나가기·결과 지우기 뒤 멤버가 0명이면 그룹 행이 남지 않는다. 브라우저의 소유 쿠키로만 그 그룹의 지금 멤버를 알아본다. 두 사람의 개인 소축 원값(-2~+2)을 0~100 으로 옮겨 축 넷의 점수와 종합 점수를 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/groups/group-store.ts`·`d1-group-store.ts`·`file-group-store.ts`·`memory-group-store.ts`(`failNext` 오류 주입): `GroupStore` 메서드 전부. `addMember` 는 조건부 한 문장과 `next_member_no` 올리기를 한 batch, `leaveGroup`·`deleteGroup`·`removeResultEverywhere` 는 ADR-0007 2절 batch 그대로(판 넣기는 인자로 받은 `KeptPanelInput` 을 쓴다. 판을 만드는 굳히기는 TASK-13). 파일 구현은 판정·쓰기 사이에 await 이 없다.
  - `apps/web/server/fortune-calendar/ownership.ts`(`getOwnershipReader`, 기존 HMAC 소유 쿠키 검증), `apps/web/server/groups/viewer.ts`(`resolveViewer` 동료 번호 가장 작은 멤버, `isCurrentMember`), `result-creator.ts`(`parseJoinInput` 한 사람 분, `ResultCreator.create` 는 쿠키를 덮지 않고 더하는 꼴, `remove` 는 기존 결과 지우기 경로), `on-result-deleted.ts` 와 기존 결과 지우기 경로에서 그 호출, `group-actions.ts` 의 `newGroupId`·`groupPath`·`invitePath`.
  - `apps/web/server/groups/work-axes.ts`: `SUB_AXIS_RAW_MIN`(−2)·`SUB_AXIS_RAW_MAX`(2)·`SubAxisRangeError`(`subAxis`·`value`)·`subAxisPercent(subAxis, raw)`(`(raw + 2) * 25`, 반올림 없음, 유한하지 않거나 범위 밖이면 자르지 않고 `SubAxisRangeError`), `workAxisValue`(묶인 소축마다 `subAxisPercent` 로 옮긴 값의 평균에 `Math.round` 한 번, 없는 소축 `MissingSubAxisError`)·`workAxisScores`(100 − |차|)·`overallWorkScore`. ADR-0007 2절 「소축 값 옮기기」·6절(`context/TASK-0a.md` 2.3·3.3).
- 명시적 제외 (non-goals): 그룹 동작 route handler 와 굳히기(TASK-13), 그룹 상세 본문(TASK-12), 화면(TASK-14~17), 1:1 궁합 행(그룹은 결과만 가리킨다, ADR-0007 2절), `PersonSource.subAxes` 몸체를 기존 결과 계산에 붙이는 일(TASK-22. 이 task 는 `person-source.ts` 를 고치지 않는다), 인수 테스트와 그 지원 모듈(TASK-21 이 그룹 픽스처를 원값으로 바꾸고 TC-fortune-calendar-032 를 고친다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 결과 지우기 테스트(결과·소유 쿠키 처리 기대값 그대로, `onResultDeleted` 호출 줄만 더해진다), 기존 1:1 초대 들어오기, `apps/web/lib/db` 의 file·D1 계약 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`SubAxisValues`·`PersonSource`), TASK-21(그룹 픽스처를 소축 원값으로 바꾸고 TC-fortune-calendar-032 를 Q-fortune-calendar-59 답대로 고친 인수 테스트)
- 외부 자원·결정: TASK-0a 대응표의 소유 쿠키 꼴. 브라우저마다 결과 하나만 담으면 ADR-0007 3절 리스크대로 `ResultCreator` 어댑터가 쿠키를 덮지 않고 더한다. 그럴 수 없으면 blocked 로 두고 상류로 돌린다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-032 가 통과한다. 네 사람의 소축 원값에서 나온 축 값(A 80·35·60·50, B 55·90·60·41, C 20·50·75·66, D 45·45·45·45), 축 id·label 차례, `ROMANCE_AXIS_LABELS_KO`(길이 6)와 겹침 없음, B·A 점수 75·45·100·91·종합 78, `subAxisPercent` 0·50·100·62.5·18.75 와 범위 밖·`NaN`·`Infinity` 의 `SubAxisRangeError`(`subAxis`·`value`), `SUB_AXIS_RAW_MIN`·`SUB_AXIS_RAW_MAX`, 원값 0.016·0.016·0.056 축의 `workAxisValue` 51(평균에 한 번만 반올림), `MissingSubAxisError.subAxis`, 원값 2.5 소축의 `SubAxisRangeError`, 대칭.
- [ ] V2 [static]: 새 비인수 단위 테스트가 메모리·`sqliteD1()` 위 D1·임시 디렉터리 파일 세 구현에 같은 단언을 돈다. 9명 그룹에 `addMember` 를 `Promise.all` 로 둘 보내면 하나 `added`·하나 `full`·멤버 10·`memberNo` 겹침 없음, 나간 사람 번호를 다시 쓰지 않음, 같은 `requestId` 는 `already_added`, `leaveGroup` 이 마지막 멤버면 `groupDeleted: true` 이고 그룹 행 0, 남으면 거짓, `removeResultEverywhere` 의 `deletedGroupIds`, `failNext` 뒤 batch 가 아무것도 바꾸지 않음.
- [ ] V3 [static]: 새 비인수 단위 테스트가 `resolveViewer` 가 소유 쿠키의 결과 가운데 지금 멤버만, 둘 이상이면 `member_no` 가 가장 작은 것, 서명이 틀린 쿠키는 빼고 고르는 것을 확인하고 통과한다. 기존 결과 지우기 경로 테스트에 `onResultDeleted(resultId)` 가 결과를 지운 뒤 한 번 불린다는 단언이 더해져 통과한다.
- [ ] V4 [static]: `rg -n "create table|alter table" apps/web/server/groups` 출력이 0줄이다(표는 이관 0006 이 만든다). `newGroupId()` 1000개가 `/^[a-z2-9]{10}$/` 꼴이고 `i·l·o·0·1` 을 담지 않는다는 단위 테스트가 통과한다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 그룹 저장소 D1 batch 가 크기 한도를 넘는지(구매 수 × 아홉 행)는 TASK-13 이 굳히기와 함께 잰다(ADR-0007 3절 리스크).
- 결과 지우기 정리가 실패해 결과 없는 멤버 행만 남은 그룹은 볼 때 거른다(ADR-0007 2절). 그 거르기는 화면 판정(TASK-15)에 있다.
- 2026-10-28 S4a 다시 돌기: S4b PR #130 워커가 개인 소축 값이 -2~+2 실수라는 것을 찾아 `needs_human` 으로 멈췄다. `[S3]` 질문 Q-fortune-calendar-59 답("0~100 으로 옮김")으로 ADR-0007 2절·6절과 테스트 계획 1절 그룹 픽스처·TC-fortune-calendar-032 가 바뀌어, 범위에 `subAxisPercent` 와 범위 오류를 더하고 V1 을 바뀐 TC 원문에 맞췄으며 deps 에 TASK-21 을 더했다. 선행이 끝나지 않아 status 를 `in_progress` 에서 `todo` 로 되돌렸다. 다시 claim 하는 워커는 PR #130 의 저장소·쿠키·결과 지우기 쪽 작업을 이어 써도 되고, `work-axes.ts` 는 바뀐 설계로 고친다. 축 점수·종합 점수 기대값(78·71·82·74)은 그대로다.
