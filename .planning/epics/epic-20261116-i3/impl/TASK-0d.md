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
- 지금 판정할 것: 없음. 계획과 다르게 가는 결정 없음.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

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
| 기존 인수 시험(새 기준에서 깨진 것) | 수정 | 기준 파일 칸·`ANALYTICS_EVENT_PARAMS` 통째 견줌. 실행 결과로 정한다 |
| `.planning/epics/epic-20261116-i3/acceptance-diff.md` | 수정 | 고친 시험·`pre-red` 행 |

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
- ADR 과 시험이 다른 곳 없음. QA 시험 수정 요청(`needs_test_fix`) 없음.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`(이 task 는 화면을 안 바꿔 읽을 절이 없다).
- 새 화면·뷰가 없어 컨테이너 대안 검토는 해당 없다.
