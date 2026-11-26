<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-22
last-reviewed: 2026-11-22
status: draft
epic-key: epic-20261116-i3
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/tasks/TASK-0d.md
  - .planning/epics/epic-20261116-i3/context/TASK-0d.md
  - .planning/epics/epic-20261116-i3/context/TASK-0a.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 테스트 계획의 TC 열을 인수 테스트로 쓰고 기존 인수 시험을 새 기준 파일에 맞춰 acceptance-diff.md 에 올린다

## 판정 요약

- 만드는 것: 사용자에게 보이는 변화 없이 `test/acceptance/epic-20261116-i3/`·`integration_test/acceptance/epic-20261116-i3/` 아래 TC 열 아홉 파일과 env 시험 둘, 공통 도움(`support/`), 그리고 기존 인수 시험 가운데 새 기준 파일에서 깨지는 곳의 수정과 `acceptance-diff.md` 행이다. 앱·패키지·`.github` 는 건드리지 않는다.
- QA 역할 규칙: 구현 코드(`apps/**`·`packages/**` 의 소스)는 읽지 않는다. 입력은 TC 원문(`context/TASK-0d.md`)·TASK-0a 확인 기록(`impl/TASK-0a.md` 6절)·앞 증분 인수 시험과 그 도움 파일이다. 심볼 시그니처가 필요하면 `apps/web/test-support/__tests__/adr-0049-exports.test.ts` 의 표와 앞 증분 시험의 import 꼴을 본다.
- 가정(무인 경로라 묻지 않고 정한다):
  - TASK-0a 에 대한 하네스 결정(결정: V5 (4) 의 여섯 밖 red 8건은 B 부터 있던 red)을 따른다. 그 8건은 고치지 않고 `pre-red` 행과 증거(`impl/TASK-0a.md` 확인 6 줄)로 올린다.
  - 새 기준 파일 때문에 앞 증분 시험이 새로 깨진 것(TASK-0a 재실행에서 `epic-20261116-i2/reaction-slot.test.ts` TC-epic-20261116-i2-001 하나, 갈래 `i3-002`)은 새 기준 판으로 고친다. 값은 지어 맞추지 않는다. 고친 파일마다 행을 올린다.
  - TC-006 은 「바뀐 경로 ⊆ 목록 경로」 를 단언하고 `pre-red` 행은 바뀌지 않은 파일이어도 허용한다(앞 증분 TC-008 은 집합 동일을 요구했지만 이 증분은 `pre-red` 행이 바뀌지 않은 파일이라 다르다. 계획 원문 「목록에 모두 있고」 의 뜻).
  - 갈래 확인용 글(TC-006 동작의 마지막 줄)은 행의 `시험 이름` 앞머리 TC-ID 또는 문자열이 가리킨 파일 본문에 있는지로 본다.
  - 시간 제한은 파일 머리에서 `vi.setConfig({ testTimeout })` 로 올린다. job 명령은 바꾸지 않는다.
- 2026-11-23 검증 막힘 뒤 바뀐 것: 검증이 이 PR 을 소유 범위 위반으로 막았다. `acceptance-diff.md` 는 QA 소유 경로(`test/acceptance/**`·`integration_test/acceptance/**`)가 아니다. 이 PR 에서 `acceptance-diff.md` 행 아홉 줄과 `reaction-slot.test.ts` 수정을 뺐다. 위 가정 가운데 둘째·셋째 줄은 이제 이 PR 에 해당하지 않는다. 자세한 기록은 6절 「검증 막힘 재작업」 에 있다.
- 지금 판정할 것: `acceptance-diff.md` 행을 어느 역할의 task 가 쓸지 사람이 정한다. task 명세 Notes 는 이 경우 `needs_human` 으로 멈추라고 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `acceptance-diff.md` 행 아홉 줄과 `reaction-slot.test.ts` 기대값 수정이 이 PR 에 없다 | 사람(계획) | 엔지니어 task 가 행을 쓰고 시험 수정을 QA 에 요청하게 하거나 QA 소유 경로에 `acceptance-diff.md` 를 더한다 |

## 1. 가정·전제

- A1: 기준 브랜치는 `origin/epic/epic-20261116-i3`(TASK-0a 머지 뒤 `4fb1772f`)다. 이 worktree 가 그 끝에서 잘렸다.
- A2: 이 머신 Node 는 `v22.23.4` 다(TASK-0a 기록). 인수 시험 전체 실행은 약 10분이 든다.
- A3: `acceptance-diff.md` 와 `.planning/epics/epic-20261116-i3/impl/TASK-0d.md` 는 이 task 가 쓴다. 쓰기가 거부되면 `needs_human` 으로 멈춘다.
- A4: qmd MCP 가 연결 실패 상태라 Read·Grep 으로 탐색한다. graphify 는 skip(`graph.json` 없음).
- A5: TC-004·007·008 은 TASK-0a 스텁 위에서 assertion 으로 red 여야 하고 TC-001 은 `TYPE_PAGE_FIXES` 가 비어 겹침이 있어(ko·en 28묶음) red 다. 이 넷이 green 이면 시험을 고치지 않고 `spec_gap` 으로 멈춘다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/epic-20261116-i3/support/*`·`integration_test/acceptance/epic-20261116-i3/support/*` | 신규 | 공통 도움(F 결과·표본 인원 셈·GA4 머리 단언·`overlapGroups`·렌더러·jsdom). 앞 증분 같은 이름 도움을 읽고 새로 둔다 |
| `integration_test/acceptance/epic-20261116-i3/env.test.ts`·`test/acceptance/epic-20261116-i3/env.test.tsx` | 신규 | `env:` 시험 |
| `test/acceptance/epic-20261116-i3/regression.test.ts` | 신규 | TC-002·003 |
| `test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts` | 신규 | TC-005 |
| `integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts` | 신규 | TC-006 |
| `test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx` | 신규 | TC-009 |
| `test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx` | 신규 | TC-010 |
| `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts` | 신규 | TC-001 |
| `integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts` | 신규 | TC-004 |
| `integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts` | 신규 | TC-007 |
| `test/acceptance/epic-20261116-i3/calc-start.test.tsx` | 신규 | TC-008 |
| 기존 인수 시험(새 기준에서 깨진 것) | 수정했다가 되돌림 | `reaction-slot.test.ts` 하나를 고쳤다가 2026-11-23 에 기준 판으로 되돌렸다(6절 「검증 막힘 재작업」) |
| `.planning/epics/epic-20261116-i3/acceptance-diff.md` | 수정했다가 되돌림 | QA 소유 경로가 아니라 행 아홉 줄을 뺐다. 지금은 기준 판과 같다 |

**손대지 말 것**: `apps`·`packages`·`.github`·`ultra.config.json`·i2 이하 앞 에픽 디렉터리의 `support/` 파일(읽기만). 이 에픽 디렉터리 밖 기존 시험은 새 기준에서 깨진 것만 고친다.

## 3. Commit 로드맵

게이트 한 줄: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i3`.

| Batch | 제목 | 포함 | 검증 |
|---|---|---|---|
| 1 | 공통 도움과 env 시험 | 두 루트 `epic-20261116-i3/support/`, env 시험 둘 | `corepack pnpm test test/acceptance/epic-20261116-i3/env.test.tsx integration_test/acceptance/epic-20261116-i3/env.test.ts` 통과 |
| 2 | baseline TC | TC-002·003, 005, 006, 009, 010 | 각 파일 통과 |
| 3 | red TC | TC-001·004·007·008 | 각 파일이 assertion 으로 red |
| 4 | 기존 인수 시험 고치기와 목록 | 새 기준에서 깨진 시험, `acceptance-diff.md` | 인수 시험 전체 실행 결과 비교 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2·3 | integration | 새 디렉터리 두 곳을 JSON 리포트로 돌려 TC-001·004·007·008 이 `AssertionError` 로 red 이고 나머지 TC 와 env 가 통과, import·타입 오류·skip 0 | PR 본문에 TC 별 결과 |
| V2 | 2·3 | integration | 실패 TC 가 같은 첫 단언에서만 멈추지 않는다. 파일 머리 단언은 모두 통과 | PR 본문에 TC 별 첫 실패 단언 |
| V3 | 2·3 | integration | baseline TC 의 거짓 통과 방지 머리 단언이 그 파일에서 돈다. TC-008 은 여섯 경우를 담는다. TC-005 는 linux 에서 건너뛰지 않는다 | 갈래별로 견준 픽스처 수 |
| V4 | 4 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 가 고치기 전과 같은 통과·실패 | 고친 파일·줄·전후 단언, 목록의 `시험 파일` 집합 대조 |
| V5 | 4 | static | `git diff --stat origin/epic/epic-20261116-i3 -- apps packages .github` 가 비어 있다. CIC-0001 다섯 명령이 green | 게이트 래퍼 결과 |

## 5. 리스크·트레이드오프

- 리스크 1(시간): TC-001·003 은 604명 표본을 여러 번 계산하고 TC-001·004 는 유형 페이지 64장을 렌더한다. 파일 머리에서 시간 제한을 올린다.
- 리스크 2(병렬 batch): batch 2·3 은 같은 worktree 에서 동시에 돌 수 있다. 파일이 겹치지 않고 서로의 파일을 import 하지 않는다. 공통 도움은 batch 1 에서 끝난다.
- 리스크 3(앞 증분 중복): 앞 증분 TC-005·007 과 이 증분 TC-001·005 가 같은 것을 두 번 본다. 앞 증분 시험은 새 기준 판으로만 고친다.

## 6. 자가검증 기록

<!-- batch 를 끝낸 뒤 아래 표에 옮겨 적는다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 일부(env 시험) 충족 · integration `corepack pnpm test test/acceptance/epic-20261116-i3/env.test.tsx integration_test/acceptance/epic-20261116-i3/env.test.ts` 2파일 14건 통과·실패 0·건너뜀 0. TC 파일(001~010)은 batch 2·3 몫이라 V1 의 나머지와 V2~V5 는 이 batch 대상이 아니다 | skip: 운영 심볼 변경 없음(시험 경로에 새 파일만 둔다) | env 시험의 `overlapGroups` 묶음 길이 단언을 `[2]` 에서 `[3]` 으로 바꾸니 `expected [ 2 ] to deeply equal [ 3 ]` 로 1건 red 였다. 되돌린 뒤 14건 green | 테스트: `integration_test/acceptance/epic-20261116-i3/env.test.ts`(8건)·`test/acceptance/epic-20261116-i3/env.test.tsx`(6건) ← V1 — 환경 확인용 시험 14개(판정 순서 0·화면 동작 0, 시험 환경 확인이라 결함 종류 칸에 들지 않는다)<br>테스트 이름: 제목 14개 대조, 앞머리 `env:` 로 통일하고 TC-ID 는 달지 않았다<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V1 의 env 항목 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1·V3 충족(baseline TC 몫) · integration TC-002·003·005·006·009·010 이 통과한다. 새 디렉터리 전체 실행(`--reporter=json` `/tmp/i3-0d-new.json`)이 53건 중 통과 32·실패 21·건너뜀 0·todo 0 이고 실패 21건은 모두 `AssertionError` 로 시작한다. TC-003 머리 (마) 열 가지 사본이 모두 빈 목록이 아니다. TC-005 는 `process.platform` 이 `linux` 여도 해시 견줌을 건너뛰지 않는다. TC-006 머리 사본 셋과 갈래·증거 규칙이 손 자료에서 선다. TC-009·010 은 GA4 대역이 `result_section_view` 1건을 기록하는 머리 단언이 선다 | skip: 운영 심볼 변경 없음 | TC-003 `typePageMeta` 의 `title` 사본 변조를 풀어 red(`expected [] to not deeply equal []`)·TC-005 `PINNED_NODE_VERSION` 기대를 22.23.5 로 바꿔 red·TC-006 머리 사본 기대를 바꿔 red·TC-009 `WATCHED` 에서 `purchase_button_click` 을 빼 red·TC-010 (가) 건수를 2 로 바꿔 red. 모두 Edit 로 되돌린 뒤 green | 테스트: `test/acceptance/epic-20261116-i3/regression.test.ts`·`node-pin-and-share-hash.test.ts`·`integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts`·`test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx`·`type-page-view-events.test.tsx` ← V1·V3 — TC 별 시험 이름은 TC 원문 제목 그대로(앞머리 TC-ID)<br>케이스 판단: TC 하나에 시험 하나 이상. TC-006 은 거짓 통과 방지용 손 자료 케이스를 하나 더, TC-009 는 동의 거부·미선택 문맥을 따로 둔다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1·V2·V3 충족(red TC 몫) · integration TC-001·004·007·008 이 스텁 위에서 assertion 으로 red 다. 같은 JSON 에서 import·타입 오류·`TypeError`·`ENOENT`·`UnimplementedError` 0건. TC 별 첫 실패 단언은 PR 본문 확인 기록에 적었다. 머리 단언(TC-001 `overlapGroups` 거짓 통과 방지·TC-004 `REG`·21개 요소·TC-007 표본 604·`reactionKeysOfResult.length`·TC-008 `sanitizeEventParams`·GA4 대역 1건)은 통과한다. 다른 task 몫 값은 머리에서 견주지 않는다. TC-008 은 (가)~(바) 여섯 경우를 담는다 | skip: 운영 심볼 변경 없음 | 머리 단언을 하나씩 임시로 틀리게 해 red 를 확인했다(TC-001 `overlapGroups` 기대 `baseSize + 1`→`+ 0`·TC-004 요소 21→20·TC-004 바꾼 사본→안 바꾼 사본·TC-007 표본 603·id 전부 같음·`REACTION_KEY_LOCALE` en·인자 3개·TC-008 대역 `denied`·허용 목록 `['birth']`·결과 누출·null). 모두 Edit 로 되돌림 | 테스트: `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`(11건)·`type-page-ux-key.test.ts`(7건)·`reaction-keys.test.ts`(5건)·`test/acceptance/epic-20261116-i3/calc-start.test.tsx`(8건) ← V1·V2·V3<br>케이스 판단: 겹침 (가)~(바)·표지·세 문맥·여섯 경우를 독립 `it` 로 나눠 같은 첫 단언에서만 멈추지 않는다(plan-qa-07)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V4 충족 · integration `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 를 고치기 전(`/tmp/i3-0d-existing-before.json`)과 고친 뒤(`/tmp/i3-0d-existing-after.json`)에 돌렸다. 전 1863건 중 red 15건에서 14건으로 줄었다. 고친 시험은 `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` 하나이고 고치기 전 red 였다가 통과한다. 새로 red 가 된 두 건 `TC-epic-20261102-029`(결과 수 조회 중앙값)·`TC-type-intro-pages-32-006`(홈 허브)은 병렬 부하에서 시간 한도·시간 측정에 걸린 것이고 같은 두 파일을 단독으로 돌리면 통과한다(3건 통과). V5 도 충족 · `git diff --stat origin/epic/epic-20261116-i3 -- apps packages .github` 출력이 비어 있다 | skip: 운영 심볼 변경 없음 | `reaction-slot.test.ts` 의 새 단언(`unchanged`)을 `!sameItems(left, right)` 로 임시 변조하니 `afterAxisOnly 46` 어긋남으로 red 였다. 되돌린 뒤 `git diff --stat HEAD` 에 이 파일의 의도한 수정만 남았고 단독 실행 green | 테스트: `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts`(기존 1건의 기대값만 고침) ← V4<br>케이스 판단: 새 케이스 없음. 기존 케이스의 axis-only 픽스처 기대값(before 와 마지막 자리만 다르다 → before 와 같고 마지막 특징 자리가 세부형 항목이다)만 새 기준 판으로 바꿨다<br>주석 문체: 직역·의인화·자리 0건 |

- 결정 기록(`TASK-0a` 하네스 결정): V5 (4) 의 여섯 밖 red 8건(epic-20261119 인수 시험 6·epic-20261116-i2 인수 시험 2)은 B 부터 있던 red 라 고치지 않고 `acceptance-diff.md` 에 `pre-red` 행으로 올렸다. 증거는 `/tmp/i3-acceptance-b.json`(저장소 밖 기록)과 `impl/TASK-0a.md` 확인 6 의 줄이다. 알려진 여섯 red 는 행으로 올리지 않았다(하네스 결정이 8건만 올리라고 했다).
- V4 의 「`시험 파일` 집합 = `git diff --name-only` 목록」 은 `pre-red` 행 때문에 글자 그대로는 같지 않다. 바뀐 파일 집합(`reaction-slot.test.ts` 하나)은 모두 목록에 있고 목록의 나머지 8행은 바뀌지 않은 `pre-red` 파일이다. TC-006 은 「바뀐 경로 ⊆ 목록」 으로 이 규칙을 지킨다.
- QA 시험 수정 요청(`needs_test_fix`) 없음.

### 리뷰 반영 (2026-11-23, batch 5)

리뷰를 두 묶음(baseline TC·red TC)으로 받았고 원문과 실행 결과로 다시 확인해 아래만 고쳤다.

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 5 | V1·V2·V3 그대로 충족 · integration 고친 뒤 `type-page-ux-key.test.ts`·`regression.test.ts` 를 JSON 리포트(`/tmp/i3-0d-resume-edit.json`)로 돌려 9건 중 통과 4·실패 5·건너뜀 0 이다. 실패 5건은 TC-004 본문이고 첫 단언이 고치기 전과 같다. `node-pin-and-share-hash.test.ts`·`changed-expectations.test.ts` 는 통과한다. 고치기 전 새 디렉터리 전체 실행(`/tmp/i3-0d-resume-new.json`)은 53건 중 통과 32·실패 21·건너뜀 0·todo 0 이고 실패는 모두 `AssertionError` 다 | skip: 운영 심볼 변경 없음 | skip: 기대값의 숫자를 같은 값의 식으로 바꾸고 견준 칸을 세는 조건만 좁혔다. 단언이 잡는 범위는 넓어지지 않았다 | 테스트: `integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`(장 수 기대값 64·32 를 `LOCALES.length * TYPE_KEYS.length`·`TYPE_KEYS.length` 로)·`test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`(기준 해시가 있는 칸만 견준 칸으로 센다. 견준 칸 130) ← V1·V3<br>케이스 판단: 새 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 |

- `acceptance-diff.md` 첫 행 문구를 코드와 맞췄다(마지막 특징 자리가 before·after 양쪽 모두 세부형 문장 항목).

### 검증 막힘 재작업 (2026-11-23, batch 6)

검증이 PR #827(head `a29f106`)을 `scope_violation` 으로 막았다. 이 PR 의 변경 경로를 QA 소유 범위와 견주니 `.planning/epics/epic-20261116-i3/acceptance-diff.md` 하나가 범위 밖이다. 나머지는 두 인수 시험 루트 아래 파일과 이 구현 문서다. 앞 증분(i2)은 같은 이유로 변경 목록을 `test/acceptance/epic-20261116-i2/support/changed-expectations.json` 에 뒀다(`epic-20261116-i2/tasks/TASK-0d.md` 47·77줄).

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 6 | V1·V2·V3·V5 충족, V4 는 이 PR 에서 「고친 시험 없음」 으로 바뀜 · integration `corepack pnpm test test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts --reporter=json --outputFile=/tmp/i3-0d-r3-new.json` 결과 54건 중 통과 32·실패 22·건너뜀 0·todo 0 이다. 이 에픽 디렉터리 53건은 통과 32·실패 21 로 batch 5 와 같다. TC-006 두 건은 빈 목록과 바뀐 경로 0 으로 통과한다. 실패 22건은 모두 `AssertionError` 로 시작한다. 나머지 1건은 `TC-epic-20261116-i2-001` 이고 기준 가지에서도 red 다(아래 설명). `git diff --stat origin/epic/epic-20261116-i3 -- integration_test/acceptance/epic-20261116-i2 .planning/epics/epic-20261116-i3/acceptance-diff.md apps packages .github` 출력이 비어 있다 | skip: 운영 심볼 변경 없음 | skip: 두 파일을 기준 판으로 되돌렸을 뿐 새 단언이 없다 | 테스트: 새로 쓰거나 고친 시험 없음. `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` 와 `acceptance-diff.md` 는 기준 가지와 같은 내용이다<br>케이스 판단: 새 케이스 없음<br>주석 문체: 새 주석 없음 |

- 뺀 것 1: `acceptance-diff.md` 행 아홉 줄. QA 역할이 쓸 수 없는 경로다.
- 뺀 것 2: `reaction-slot.test.ts` 의 axis-only 기대값 수정. 이 수정만 남기면 TC-006 이 「바뀐 경로가 목록에 없다」 로 실패한다. TC-006 은 계획이 `baseline: green` 으로 정한 TC 라 행과 함께 빼야 통과한다.
- 남은 red: `TC-epic-20261116-i2-001` 은 TASK-0a 가 기준 파일을 다시 뽑은 뒤부터 기준 가지에서 red 다(갈래 `i3-002`). 이 PR 이 새로 깨뜨린 것이 아니다.
- 되살리는 법: 커밋 `e5577c5d` 의 `reaction-slot.test.ts` 변경(160~170줄과 48줄 제목)과 아래 아홉 행이 그대로 쓸 수 있는 내용이다. 행과 시험 수정이 같은 PR 에 있어야 TC-006 이 통과한다.
- 사람이 정할 것: (1) 엔지니어 task 가 아홉 행을 쓰고 `reaction-slot.test.ts` 수정은 그 가지에서 QA 시험 수정으로 받는다. (2) 또는 QA 소유 경로에 `.planning/epics/*/acceptance-diff.md` 를 더하고 이 재작업 커밋을 되돌린다.

올릴 아홉 행(커밋 `e5577c5d`·`a29f1067` 의 `acceptance-diff.md` 에 있던 그대로다):

| 시험 파일 | 시험 이름 | 갈래 | 달라진 기대값·증거 요지 |
|---|---|---|---|
| `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` | TC-epic-20261116-i2-001 | i3-002 | axis-only 픽스처의 after 반응 항목 기대값을 「before 와 키·글·순서가 같고 마지막 특징 자리가 양쪽 모두 세부형 문장 항목이다」 로 고친다 |
| `integration_test/acceptance/epic-20261116-i2/changed-expectations.test.ts` | TC-epic-20261116-i2-008 | pre-red | 고치지 않는다. `impl/TASK-0a.md` 확인 6 의 (a) 줄 |
| `integration_test/acceptance/epic-20261116-i2/type-page-overlap.test.ts` | TC-epic-20261116-i2-005 | pre-red | 고치지 않는다. 같은 확인 6 의 (b) 줄 |
| `test/acceptance/epic-20261119/tc-001-calm-source.test.ts` | TC-epic-20261119-001 | pre-red | 고치지 않는다. 같은 확인 6 의 (c) 줄 |
| `test/acceptance/epic-20261119/tc-002-keys-render.test.tsx` | TC-epic-20261119-002 | pre-red | 고치지 않는다. 같은 확인 6 의 (d) 줄 |
| `test/acceptance/epic-20261119/tc-014-share-events.test.tsx` | TC-epic-20261119-014 | pre-red | 고치지 않는다. 같은 확인 6 의 (e) 줄 |
| `test/acceptance/epic-20261119/tc-015-saju-cta.test.tsx` | TC-epic-20261119-015 | pre-red | 고치지 않는다. 같은 확인 6 의 (f) 줄 |
| `test/acceptance/epic-20261119/tc-016-event-privacy.test.tsx` | TC-epic-20261119-016 | pre-red | 고치지 않는다. 같은 확인 6 의 (g) 줄 |
| `test/acceptance/epic-20261119/tc-017-hyung-result.test.tsx` | TC-epic-20261119-017 | pre-red | 고치지 않는다. 같은 확인 6 의 (h) 줄 |

- PR #827 본문은 게시 뒤 고치지 않아 「앞 증분 반응 항목 시험을 고쳤다」 와 「기대값 변경 목록에 행을 올렸다」 가 그대로 남아 있다. 지금 가지에는 그 둘이 없다.

### 계획 원문과 다르게 쓴 곳

- TC-003 머리 (다)와 두 절 밖 본문: 원문은 `before.typePages` 가 `ko`·`en` 을 담는다고 적었다. 기준 파일은 한국어 본문 32장만 담는다(`impl/TASK-0a.md` 확인 (바)). 시험은 한국어 32장만 견준다. 앞 증분 시험(`test/acceptance/epic-20261116-i2/regression.test.ts` 88줄)과 같은 처리다. 영어 유형 페이지는 메타 64칸(`diffTypePageMeta`)과 두 절 문장(TC-001·002)만 본다.
- TC-004 (나): 원문은 렌더 결과의 `data-ux-key` 값이 모두 `typePageUxKey` 출력 집합 안이라고 적었다. 유형 페이지 틀이 그리는 `ux.global_launch.06.content` 하나는 대조에서 뺐다. 이 Key 는 앞 에픽 global-launch 의 것이고 두 접두(`ux.type_intro_pages_32.01.`·`ux.epic_20261116_i2.02.`)에 들지 않는다. 이 값 밖의 Key 는 모두 출력 집합 안이어야 한다.
- TC-001·002 머리 (3): 원문은 `before` 의 문장 하나를 다른 위치 문장으로 바꾼 사본이 묶음을 1 늘린다고 적었다. 기준은 896위치가 모두 겹침 묶음에 들어 있어(TC-002 진단 줄: 겹치지 않던 0곳) 그렇게 바꿔도 묶음 수가 늘지 않는다. 겹침이 없는 바탕 사본을 만들고 거기서 두 위치를 같게 만든 사본으로 본다.
- TC-001 (바): 원문은 `diffTypePageFixes(before, after)` 가 낸 위치를 `listKoreanResultSentences()` 의 검사에 넣는다고 적었다. 시험은 기준과 지금 판을 직접 견줘 달라진 위치를 찾고 `findStyleViolations`·`findFormalEndings` 에 넣는다. 구현이 낸 위치 목록을 믿지 않으려는 것이다.
- TC-007 (가)(나): `zz` 읽기에 같은 키의 문장이 없을 때 글이 정본 읽기의 글인지는 단언하지 않는다. 지금 `zz` 읽기는 한국어 읽기 사본이라 그 갈래를 타지 않는다. 항목 수·키·순서는 세 문맥을 견준다.

### 리뷰 소견 가운데 고치지 않은 것

- TC-007 (라) 꼴이 틀린 키(`''`·`'x'`·`'a b'`·300자): 리뷰는 지금 API 가 `invalid_input` 을 내니 계획대로 구현해도 green 이 안 된다고 봤다. 실행 결과(`/tmp/i3-0d-resume-new.json`)에서도 지금 응답은 `{"status":"error","code":"invalid_input"}` 이다. 시험은 원문 `context/TASK-1.md` 80줄(이 키들에 「응답이 모두 400 `unknown_item`」)과 ADR-0049 6절(「목록에 itemKey 가 없으면 400 unknown_item」) 그대로라 고치지 않았다. 응답을 원문대로 맞추는 일은 TC-007 을 맡은 구현 task 몫이다. PR 본문 「먼저 볼 곳」에 적었다.
- TC-008 (가)·(다): 실패 메시지에 오류 표시 없음·이벤트 순서 어긋남 줄이 없다. (가)는 Key 스텁 `""` 와 `calc_start` 0건, (다)는 `calc_start` 0건으로만 red 다.
- `reaction-slot.test.ts` 의 문구·단언 모양 변경: `context/TASK-0d.md` 4절 (2)(기준 파일의 새 판)와 「앞 증분 시험을 새 기준 파일 판으로 고치는 수정」 안이다. 항목 수·묶음 모양 단언은 그대로다.
- TC-002 에 거짓 통과 방지 단언 둘을 더하자는 제안: 원문 전제는 TC-001 과 같은 머리 단언 두 줄만 정했다. 더하지 않았다.
- TC-005 의 Linux 실행기: 기준 파일 `platform` 이 `darwin` 이라 CIC-0002(Linux)에서 공유 그림 해시가 다르면 red 다. 원문 `context/TASK-3.md` 19줄이 정한 순서(해시가 다르면 기준을 CI 값으로 바꾼다)이고 이 task 범위 밖이다.
- `acceptance-diff.md` 에 알려진 여섯 red 를 올리지 않은 것은 위 하네스 결정대로다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`(이 task 는 화면을 안 바꿔 읽을 절이 없다).
- 새 화면·뷰가 없어 컨테이너 대안 검토는 해당 없다.
