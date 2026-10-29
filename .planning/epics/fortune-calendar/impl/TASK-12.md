<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: active
epic-key: fortune-calendar
task-id: TASK-12
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-12.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-12 그룹 상세 본문을 해와 상관없는 축 부분과 그 판의 해 요령 부분으로 나눠 만들고 본문 길을 하나로 모은다

## 판정 요약

- 만드는 것: `group-deep-content.ts` 스텁 다섯 함수를 채운다. 축별 풀이 사전(축 4개 x 9경우 = 36문장)과 축별 요령 사전(축당 1문장)을 둔다. `groupAxisContent`(해 인자 없음)와 `groupWorkTip`(가장 낮은 축 요령 + `workTipYearLine`)을 만든다. `groupAxisMembers`·`groupDeepMembers`가 지금 동료를 번호 순으로 내게 한다. `deep-content.ts` 의 `loadGroupDeepBody` 가 `groupDeepMembers` 를 부른다.
- 지금 판정할 것: 아래 가정 A3(점수 동률일 때 요령 축)·A4(소축 값이 null인 동료 처리)·A5(축별 요령 문장의 문체)는 입력에 근거가 없어 관습 쪽으로 정했다. task V·brief와 다르게 가는 결정은 없다. V2 는 task 에 `[static]` 으로 적혔으나 실체가 단위 테스트라 게이트 칸에 `unit` 을 배정했다(검증 기준 원문은 그대로 옮김).
- 남은 위험: 게이트 배정 검사 스크립트가 task 「검증 기준」 형식(V 번호 뒤 대괄호 태그)을 못 읽어 `GATE_MAPPING=skipped` 였다. 배정은 손으로 V1~V4 전부 확인했다. 풀이·요령 40 문장이 사용자 노출 문구 규약(AI 투 금지·금지어·조사)을 받는다. 운영 어댑터 `PersonSource.subAxes` 는 아직 null(TASK-22)이라 운영에서 이 본문은 TASK-22 전까지 비어 나온다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 점수 75·45·100·91 은 인수 테스트 픽스처(`integration_test/acceptance/fortune-calendar/support/groups.ts`)의 소축 원값을 `workAxisScores`(TASK-11 `work-axes.ts`)로 계산한 값이다. 이 task 는 계산식을 새로 만들지 않는다. `workAxisScores(viewer.subAxes, peer.subAxes)` 의 `score`·`label`·`id` 를 `GroupAxisLine` 에 옮긴다. `axes` 순서는 `WORK_AXES` 순서(pace·structure·communication·decision)라 점수 배열이 [75, 45, 100, 91] 이다.
- A2: 축별 풀이 사전은 축마다 `viewerValue`·`peerValue` 를 세 칸(40 미만 / 40~59 / 60 이상)으로 나눈 아홉 경우 문장이다(ADR-0007 2절 「축별 풀이」). 색인은 `viewerBand * 3 + peerBand`(0=low 1=mid 2=high). 경계는 40 이 중간 60 이 높음이다(ADR 문구 "40 미만, 40~59, 60 이상"). 해·시계를 쓰지 않는다.
- A3: 가장 낮은 축은 `score` 가 최소인 축이다. 동률이면 `WORK_AXES` 순서가 앞선 축이다(가장 관습적인 안정 선택). ADR 이 동률을 정하지 않았다. 같은 입력이면 같은 문장이 나와야 한다는 결정론 규칙(AGENTS.md)에도 맞는다.
- A4: `PersonSource.person` 이 null 인 멤버는 task 대로 뺀다. `PersonSource.subAxes` 가 null 인 멤버(운영 어댑터가 TASK-22 전까지 null 을 낸다)도 같은 방식으로 뺀다. 던지면 그룹 페이지 전체가 `store_failed` 로 떨어진다. 빈 카드를 내면 "축 점수가 없는 동료" 라는 새 상태가 생긴다. 보는 사람의 `person`·`subAxes` 가 null 이면 동료 전체를 비워 `[]` 를 낸다. 원값이 범위 밖이면 `SubAxisRangeError` 를 소축이 빠지면 `MissingSubAxisError` 를 그대로 던진다(ADR 「자르지 않는다」). 저장소를 읽다 던진 오류도 가리지 않는다(`loadPeriodDeepBody` 와 같은 규칙).
- A5: 축별 요령 사전은 축마다 한 문장이다(task 범위 「축별 요령 사전」). `groupWorkTip` 이 `${요령 문장} ${workTipYearLine(...)}` 로 이어 붙인다. 이음은 공백 한 칸이다. 끝이 `workTipYearLine` 결과여야 한다(TC-081 `endsWith`). 문장은 사람과 장면으로 쓴다. 기운·흐름 같은 추상 주어, "대신·다만" 달래기, 누구에게나 맞는 칭찬은 쓰지 않는다(AGENTS.md 사용자 노출 문구). 내부어(교차 비교·체계명 등)도 쓰지 않는다.
- A6: 새 화면·뷰를 띄우지 않는다. 서버 모듈만 바꾸므로 컨테이너 대안 검토는 해당 없음. UI 명세 표 없음.
- A7: 호출 위치는 ADR 대로다. `groupDeepMembers` 는 `deep-content.ts` 만 `workTipYearLine` 은 `group-deep-content.ts` 만 부른다. `groupAxisMembers` 는 `group-deep-view.ts` 가 부를 함수라 이 task 는 정의만 채운다(`group-deep-view.ts` 는 건드리지 않는다. TASK-16 범위).
- A8: `deps` 기본값은 `{ groups: getGroupStore(), persons: getPersonSource() }` 로 함수 안에서 만든다. `group-store.ts` 가 `group-deep-content.ts` 의 타입을 import 하고 이쪽이 `getGroupStore` 를 값으로 import 하므로 순환 모양이 된다. 타입 import 는 컴파일에서 지워져 런타임 순환이 아니다. 번들러가 막으면 batch 3 에서 지연 import 로 푼다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/groups/group-deep-content.ts` | 수정 | 스텁 `groupAxisContent`·`groupWorkTip`·`groupAxisMembers`·`groupDeepMembers` 를 채우고 축별 풀이 사전·요령 사전을 더한다. 타입·`GROUP_DEEP_SECTION_TITLES`·`GROUP_TIPS_ONLY_TOC` 는 이미 있다 | read, qmd |
| `apps/web/server/fortune-calendar/deep-content.ts` | 수정 | `loadGroupDeepBody` 가 `{ year, members: await groupDeepMembers(...) }` 를 내게 한다. `deepOutline('group-deep')` 은 이미 `GROUP_DEEP_SECTION_TITLES` 를 낸다(바꿀 것 없음. 단위 테스트가 지킨다) | read, qmd |
| `apps/web/server/groups/__tests__/group-deep-content.test.ts` | 신규 | 풀이 사전 9경우·`groupAxisContent`·`groupWorkTip`·`groupDeepMembers` 단위 테스트 | read |
| `apps/web/server/fortune-calendar/deep-content.test.ts` | 수정 | `loadGroupDeepBody` 가 `groupDeepMembers` 결과를 year 와 함께 내고 `deepOutline('group-deep')` 이 세 항목인지 확인 | read |

읽어 확인한 근거 파일(변경 없음): `apps/web/server/groups/work-axes.ts`(`WORK_AXES`·`workAxisScores`), `apps/web/server/groups/group-store.ts`(`GroupStore.listMembers` 는 member_no 오름차순), `apps/web/server/groups/memory-group-store.ts`(`createMemoryGroupStore(seed)`), `apps/web/server/fortune-calendar/person-source.ts`(`PersonSource.person`·`subAxes`), `apps/web/server/fortune-calendar/year-content.ts`(`workTipYearLine`), `integration_test/acceptance/fortune-calendar/group-deep-year-axes.test.ts`(TC-fortune-calendar-081 계약).

**손대지 말 것**: `integration_test/acceptance/**`·`test/acceptance/**`(인수 테스트와 support), `loadPeriodDeepBody` 의 호출 위치 규칙(TASK-4 V4: `period-deep-view.ts`·`open-period-deep.ts` 둘뿐), `apps/web/server/groups/group-deep-view.ts`(TASK-16), `year-content.ts`·`year-dictionary.ts`(TASK-2), `work-axes.ts`(TASK-11).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 축별 풀이 사전·요령 사전을 더한다 | `apps/web/server/groups/group-deep-content.ts`, `apps/web/server/groups/__tests__/group-deep-content.test.ts` | 단위 테스트 `축별 풀이 사전은 네 축 모두 아홉 경우를 가진다`, `아홉 경우 문장이 서로 다르다`, `축별 요령 문장이 축마다 하나다`, `풀이·요령 사전 문장에 금지 표현이 없다`(`docs/conventions.md` 7번 섹션 금지어 목록을 쓰는 기존 검사 함수가 있으면 재사용) |
| 2 | `groupAxisContent`·`groupWorkTip` 을 채운다 | `apps/web/server/groups/group-deep-content.ts`, `apps/web/server/groups/__tests__/group-deep-content.test.ts` | 단위 테스트 `groupAxisContent 는 네 축의 이름·점수·풀이를 WORK_AXES 순서로 낸다`, `groupAxisContent 는 해 인자 없이 같은 값을 낸다`(함수 인자 2개), `경계값 39·40·59·60 에서 풀이 칸이 갈린다`, `groupWorkTip 은 가장 낮은 축의 요령 문장 뒤에 workTipYearLine 을 붙인다`, `점수가 같으면 앞선 축의 요령을 고른다`, `groupWorkTip 의 앞부분은 해가 달라도 같고 끝만 해 값이다` |
| 3 | `groupAxisMembers`·`groupDeepMembers`·`loadGroupDeepBody` 를 잇는다 | `apps/web/server/groups/group-deep-content.ts`, `apps/web/server/groups/__tests__/group-deep-content.test.ts`, `apps/web/server/fortune-calendar/deep-content.ts`, `apps/web/server/fortune-calendar/deep-content.test.ts` | 단위 테스트 `groupDeepMembers 는 보는 멤버를 빼고 동료 번호 순으로 낸다`, `person 이 null 인 멤버를 뺀다`, `소축 값이 null 인 멤버를 뺀다`, `다음 호출에 들어온 동료가 더해진다`, `나간 동료가 빠진다`, `보는 사람의 person 이 null 이면 빈 배열이다`, `groupAxisMembers 는 groupDeepMembers 의 축 부분과 같다`, `loadGroupDeepBody 는 year 와 groupDeepMembers 결과를 담는다`. 끝에 V1 인수 테스트와 V3 rg 세 줄을 돌린다 |

batch 1 은 판정 로직이 없고 사전 완전성만 테스트로 지킨다. batch 2 는 경계값(세 칸 나눔)과 판정 순서(가장 낮은 축 동률)를 새로 쓰므로 테스트 파일을 포함 파일에 넣었다. batch 3 는 null 빈값 판정(person·subAxes null 제외)을 새로 쓰므로 같은 이유로 테스트 파일을 포함한다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 중 `group-deep-year-axes.test.ts`. 세 호출 모두 동료 번호 [1, 3] 동료 1 점수 [75, 45, 100, 91] 2027 두 결과의 `workTip` 동일 2028 은 `groupWorkTip(2028)` 값 끝이 `workTipYearLine` 이고 `WORK_TIP_LINES` 에 있고 `WORK_YEAR_LINES` 에 없음 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-081 이 통과한다. 세 기준 시각의 `axes` 가 모두 같고 동료 1 점수가 75·45·100·91, 앞 둘의 `workTip` 이 2027년 값·셋째가 2028년 값이며 `workTipYearLine` 으로 끝나고 `WORK_YEAR_LINES` 에 없다. <!-- style-exempt: V 원문 --> |
| V2 | 1, 3 | unit | batch 3 의 `group-deep-content.test.ts` 가 메모리 그룹 저장소(`createMemoryGroupStore`)에 멤버 [보는 사람 / 동료 / person null 멤버]를 넣고 `groupDeepMembers` 를 불러 보는 멤버와 null 멤버가 빠지고 번호 순임을 단언한다. 동료를 `addMember` 한 뒤 다시 불러 더해지고 `leaveGroup` 한 뒤 빠짐을 단언한다. batch 1 의 사전 테스트가 네 축 모두 아홉 문장임을 단언한다 | 새 비인수 단위 테스트가 `groupDeepMembers` 가 보는 멤버와 `PersonSource.person` 이 null 인 멤버를 빼고 동료 번호 순으로 내며, 들어온 동료가 다음 호출에 더해지고 나간 동료가 빠짐을 메모리 그룹 저장소로 확인하고 통과한다. 축별 풀이 사전이 축마다 아홉 경우를 모두 가진다. <!-- style-exempt: V 원문 --> |
| V3 | 3 | static | `rg -n "groupDeepMembers" apps/web --glob '!**/*.test.*'` 의 호출 줄이 `deep-content.ts` 뿐이다(정의와 주석은 `group-deep-content.ts`). `rg -n "workTipYearLine" apps/web --glob '!**/*.test.*'` 의 호출이 `group-deep-content.ts` 뿐이다(`year-content.ts` 는 정의). `rg -n "loadGroupDeepBody" apps/web --glob '!**/*.test.*'` 의 호출이 `group-deep-view.ts`·`group-actions.ts`·`open-period-deep.ts` 뿐이다(아직 없는 쪽 0). 기존 `deep-content-callers.test.ts` 도 이 규칙을 지킨다 | `rg -n "groupDeepMembers" apps/web --glob '!**/*.test.*'` 의 호출이 `deep-content.ts` 뿐이고, `rg -n "workTipYearLine" apps/web --glob '!**/*.test.*'` 의 호출이 `group-deep-content.ts` 뿐이며, `rg -n "loadGroupDeepBody" apps/web --glob '!**/*.test.*'` 의 호출이 ADR-0006 6절이 정한 파일(`group-deep-view.ts`·`group-actions.ts`·`open-period-deep.ts`, 아직 없는 쪽은 0)뿐이다. 세 출력을 PR 본문에 싣는다. <!-- style-exempt: V 원문 --> |
| V4 | 3 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` 다음 `corepack pnpm test --exclude '**/acceptance/**'` 다음 `corepack pnpm typecheck` 다음 `corepack pnpm --filter @crossfate/web lint` 다음 `corepack pnpm build`. 게이트·테스트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 로만 돌린다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: V 원문 --> |

배정 점검: V1 의 상태(세 해 기준 `groupDeepMembers` 결과)는 서버 함수 반환값이라 integration 테스트가 닿는다. V2 는 위젯이 아니라 서버 함수라 unit 이 맞다. V3·V4 는 기계 명령이다.

## 5. 리스크·트레이드오프

- 리스크: 사전 문장 40개가 사용자 노출 문구 규약을 어길 수 있다. 대응: 문장은 사람과 장면으로 쓴다. batch 1 테스트에 기존 금지어 검사(`copy-rules.test.ts` 가 쓰는 목록)를 건다. 그 목록을 못 찾으면 `docs/conventions.md` 7번 섹션 목록을 테스트 안에 옮긴다.
- 리스크: 요령 앞부분(가장 낮은 축 문장)은 해마다 같고 뒷부분만 해 값이라 2027·2028 요령이 앞부분을 공유한다. TC-060 은 2028 요령 문자열이 2027 응답에 없을 것을 요구한다. 금지 조각이 `workTipYearLine` 결과(요령 부분만)로 모이는지는 batch 3 끝의 전체 인수 테스트에서 본다. 오탐이면 이 task 의 문장 이음이 아니라 `groupForbiddenParts` 쪽 문제라 인수 테스트를 고치지 않고 blocker 로 올린다.
- 리스크: A8 의 기본 deps import 가 `group-store.ts` 와 순환 모양이다. 대응: 타입 import 는 런타임에 없다. 번들러가 막으면 지연 import 로 바꾼다.
- 리스크: `groupAxisContent` 와 `groupWorkTip` 이 각각 `workAxisScores` 를 부른다(두 번 계산). 순수 함수이고 축이 넷이라 캐시를 두지 않는다.
- 공용 심볼 fan-in: `groupAxisContent`·`groupWorkTip`·`groupDeepMembers`·`groupAxisMembers`·`loadGroupDeepBody` 는 이미 export 된 스텁이라 시그니처를 바꾸지 않는다. 읽어 확인한 호출처는 `deep-content.ts`(`loadGroupDeepBody` 정의), 인수 테스트 support `read-watch.ts`·`b17-group-env.ts`(관찰과 금지 조각), 인수 테스트 두 개(TC-060·081)다. 모두 6곳 이하이고 시그니처가 같아 batch 분할이 필요 없다. graphify skip 사유: 이 worktree 에서는 graphify MCP 가 막혀 있고 시그니처 변경 없이 몸체만 채우는 변경이라 caller 를 직접 읽어 확인했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 중 풀이 사전 아홉 문장 항목 충족 · unit apps/web/server/groups/__tests__/group-deep-content.test.ts (나머지 V2·V1·V3·V4 는 batch 3 몫. 래퍼 GATE_VERIFY_RESULT=green) | skip: export 상수 두 개 신설뿐이고 기존 심볼 변경이 없다 | 안 돌림: 판정 로직이 없는 사전 완전성 테스트라 되돌릴 판정이 없다. 첫 회차에서 `편인데` 가 금지어 `편인` 에 걸려 빨개졌고 문장을 고쳐 green | 테스트: group-deep-content.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (사전 완전성·금지어 검사라 다섯 종류 밖. batch 1 은 판정이 없고 사전 완전성만 지킨다는 impl 문서 3절 판단을 따름)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1·V3·V4 는 batch 3 몫. V2 는 batch 3 단위 테스트 몫이고 이번 batch 는 풀이 칸 나눔·가장 낮은 축 판정만 unit apps/web/server/groups/__tests__/group-deep-content.test.ts 로 확인. 래퍼 GATE_VERIFY_RESULT=green (install·test·typecheck·lint·build 5개) | skip: 기존 export 스텁의 시그니처를 바꾸지 않고 몸체만 채움. caller 는 impl 문서 5절대로 직접 확인 | 돌림: 칸 경계 `<` 를 `<=` 로, 최저 축 `<` 를 `<=` 로 바꾸니 테스트 3건이 빨개졌고(`경계값 39·40·59·60 에서 풀이 칸이 갈린다` 포함, `점수가 같으면 앞선 축의 요령을 고른다`) 되돌려 green | 테스트: group-deep-content.test.ts ← V2 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (나머지 3개는 축 이름·점수·풀이 조립과 해 인자 없음(`groupAxisContent 는 해 인자 없이 같은 값을 낸다`, 리뷰 뒤 삭제), 요령 이음 확인이라 다섯 종류 밖)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration integration_test/acceptance/fortune-calendar/group-deep-year-axes.test.ts (TC-081, `corepack pnpm test test/acceptance integration_test/acceptance` 맨 명령으로 통과. 래퍼는 acceptance 를 제외해 돌리지 않음. 같은 명령의 다른 인수 테스트 다수는 화면·다른 task 미구현으로 실패해 이 task 와 무관)<br>V2 충족 · unit apps/web/server/groups/__tests__/group-deep-content.test.ts (batch 1 사전 아홉 문장 포함)<br>V3 충족 · static Grep 도구(rg 대신. glob `!**/*.test.*`) 출력 아래 참고<br>V4 충족 · static 래퍼 GATE_VERIFY_RESULT=green checks=5 (install·test·typecheck·lint·build)<br><br>V3 groupDeepMembers: `apps/web/server/groups/group-deep-content.ts:196:export async function groupDeepMembers(` / `apps/web/server/fortune-calendar/deep-content.ts:14:import { GROUP_DEEP_SECTION_TITLES, groupDeepMembers } from "@/server/groups/group-deep-content";` / `apps/web/server/fortune-calendar/deep-content.ts:48:/** ADR-0007 \`groupDeepMembers\` 를 부른다. ... */` / `apps/web/server/fortune-calendar/deep-content.ts:54:  return { year: input.year, members: await groupDeepMembers(input) };`<br>V3 workTipYearLine: `group-deep-content.ts:3`(주석) / `:11`(import) / `:135`(주석) / `:147`(호출) / `year-content.ts:93`(정의)<br>V3 loadGroupDeepBody: `apps/web/server/fortune-calendar/deep-content.ts:49:export async function loadGroupDeepBody(`(정의만. 호출 0, 호출처 view·actions·open-period-deep 는 후속 task) | skip: 기존 export 스텁의 시그니처를 바꾸지 않고 몸체만 채움. 호출처는 impl 문서 5절대로 직접 확인 | 돌림: `readParty` 의 소축 null 제외를 `subAxes ?? {}` 로 바꾸니 `소축 값이 null 인 멤버를 뺀다` 1건이 MissingSubAxisError 로 빨개졌고 되돌려 green (래퍼) | 테스트: group-deep-content.test.ts, deep-content.test.ts ← V2 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0 (보는 멤버 제외와 번호 순 1, 동료 추가·퇴장 반영 2, 축 부분 동일성 1은 판정 종류 밖 조립 확인, loadGroupDeepBody 1은 호출 이음 확인)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응. 모킹: 저장소는 메모리 구현이고 출처는 직접 만든 객체라 대체 협력자 1개(loadGroupDeepBody 테스트에서 groupDeepMembers 1개)<br>주석 문체: 직역·의인화·자리 0건<br>리뷰 뒤 추가: `소축 값이 범위 밖인 동료가 있으면 그대로 던진다` — 판정 순서·null 빈값 밖의 경계값(원값 3) 1건, V2 대응(A4 가 정한 자르지 않는 동작 고정). 협력자 대체 없음. revert-to-red: `readParties` 가 던진 동료를 걸러내도록 바꾸니 이 테스트 1건만 빨개졌고(래퍼 red) 되돌려 green<br>리뷰 뒤 삭제: batch 2 의 `groupAxisContent 는 해 인자 없이 같은 값을 낸다`(인자 개수 단언은 해를 읽지 않음을 보장 못 하고 시그니처 타입이 보장). 삭제 뒤 래퍼 GATE_VERIFY_RESULT=green checks=5 |

## N. Notes

- V3 의 rg 세 줄 출력은 PR 본문에 싣는 항목이다. 마지막 batch(3)의 자가검증 칸에 세 출력을 남긴다.
- `groupAxisContent` 가 해를 인자로 받지 않는 것이 시그니처로 "축별 점수·풀이는 해마다 같다" 를 보장한다(ADR-0005 3절 Positive). 해를 읽는 길(`new Date`·`getNow`)을 이 파일에 더하지 않는다.
- 운영 `PersonSource.subAxes` 몸체는 TASK-22 소관이다. 그 전에는 이 본문이 운영에서 빈 배열로 나온다(A4).
- 착수 지점: f5e23a3
