<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-22
last-reviewed: 2026-11-27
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

# Impl: TASK-0d 테스트 계획의 TC 열을 인수 테스트로 쓰고 새 기준 파일로 red 가 된 기존 인수 시험을 고친다

## 판정 요약

- 만드는 것: 사용자에게 보이는 변화는 없다. `test/acceptance/epic-20261116-i3/`·`integration_test/acceptance/epic-20261116-i3/` 아래 TC 파일 아홉과 env 시험 둘, 공통 도움(`support/`)을 둔다. 새 기준 파일로 red 가 된 앞 증분 시험 `reaction-slot.test.ts` 하나를 고친다.
- 재계획 판(2026-11-27, 브랜치 `feat/epic-20261116-i3-TASK-0d-r2`): 앞선 판 PR #827(head `8addf6ec`)의 시험 21개를 글자 그대로 옮겼다(`git diff --cached --stat origin/feat/epic-20261116-i3-TASK-0d -- test integration_test` 가 `reaction-slot.test.ts` 한 줄만 낸다). `reaction-slot.test.ts` 는 커밋 `e5577c5d` 판으로 되살렸다(`git diff --stat e5577c5d -- <그 파일>` 빈 출력).
- 재계획의 답을 따랐다: `acceptance-diff.md` 행은 엔지니어 TASK-3 이 쓴다. 이 PR 은 고친 시험 목록을 PR 본문에만 적는다. Product 파일과 `acceptance-diff.md` 는 건드리지 않는다.
- QA 역할 규칙: 구현 코드(`apps/**`·`packages/**` 소스)는 읽지 않았다. 입력은 TC 원문(`context/TASK-0d.md`)·TASK-0a 확인 기록·앞 증분 인수 시험이다.
- 지금 판정할 것: TC-006(`baseline: green`)이 이 PR 에서 「바뀐 경로가 목록에 없다: reaction-slot.test.ts」 하나로 red 다. task V1 이 정한 모양이고 TASK-3 이 행을 쓰면 green 이 된다.
- red-first 막힘 고치기(2026-11-27, head `e92af31` 다음 커밋): 검증기(`red_first_check.tc_verdict`)는 TC 안의 시험을 하나씩 본다. 기준 커밋에 없던 시험이 green 이면 그 TC 를 막는다. 앞 판은 머리 단언을 TC-ID 를 단 별도 `it` 로 둬서 red TC 넷(001·004·007·008)에 green 시험이 섞였다. TC-006 은 green 하나·red 하나가 섞였다. 머리 단언을 본문 묶음의 `beforeAll` 로 옮겼다. TC-001 (라)·(마)는 스텁 위에서 바꾸기 전 문장을 보고 그냥 통과했다. (바)에 이미 있던 「기준에 겹침이 있었으면 달라진 위치가 1개 이상」 전제를 두 시험 끝에 더했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 기준 브랜치는 `origin/epic/epic-20261116-i3`(`7c139581`)다. 앞선 판이 잘린 `4fb1772f` 뒤로 승인 커밋 하나만 더해졌다.
- A2: 이 머신 Node 는 `v22.23.4` 다. 인수 시험 전체 실행은 약 10분이 든다.
- A3: qmd MCP 가 연결 실패 상태라 Read·Grep 으로 탐색했다.
- A4: 앞선 판의 시험 코드는 리뷰 두 묶음을 거친 판이다(앞선 판 구현 문서 6절 「리뷰 반영」). 재계획은 쓰기 범위만 바꿨으므로 시험 내용은 그대로 옮겼다. 그 때문에 0a4aa2f 판 테스트 계획이 뺀 TC-005 의 CIC-0001 Node 판 단언이 남아 있었고 batch 3 에서 뺐다(검토 지적 재작업).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/epic-20261116-i3/support/*`·`integration_test/acceptance/epic-20261116-i3/support/*` | 신규 | 공통 도움(F 결과·표본 인원 셈·GA4 머리 단언·`overlapGroups`·렌더러·jsdom) |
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
| `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` | 수정 | 새 기준 파일로 red 가 된 TC-epic-20261116-i2-001 의 axis-only 기대값(갈래 `i3-002`) |

**손대지 말 것**: `apps`·`packages`·`.github`·`ultra.config.json`·`acceptance-diff.md`·Product 저장소·i2 `support/`.

## 3. Commit 로드맵

게이트 한 줄: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261116-i3`.

| Batch | 제목 | 포함 | 검증 |
|---|---|---|---|
| 1 | 앞선 판 시험 옮기기와 앞 증분 시험 고치기 | 위 2절 전부 | 새 디렉터리 JSON 실행, 기존 인수 시험 전체 실행, 게이트 래퍼 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 새 디렉터리를 JSON 리포트로 돌려 TC-001·004·007·008 이 assertion 으로 red, TC-006 은 고친 경로 하나로 red, 나머지 TC 와 env 통과 | PR 본문 TC 별 결과 |
| V2 | 1 | integration | 실패 TC 가 같은 첫 단언에서만 멈추지 않는다 | PR 본문 TC 별 첫 실패 단언 |
| V3 | 1 | integration | baseline TC 의 거짓 통과 방지 머리 단언이 돈다 | 갈래별 견준 픽스처 수 |
| V4 | 1 | integration | 기존 인수 시험 실패 목록이 B red 14건과 같다 | 고친 파일·줄·전후 단언 |
| V5 | 1 | static | `apps packages .github .planning`(이 구현 문서 제외) diff 가 비어 있다. 게이트 green | 게이트 래퍼 결과 |

## 5. 리스크·트레이드오프

- 리스크 1(시간): TC-001·003 은 604명 표본을 여러 번 계산하고 TC-001·004 는 유형 페이지 64장을 렌더한다. 파일 머리에서 `vi.setConfig({ testTimeout })` 로 올렸다.
- 리스크 2(TC-006 red): baseline TC 인 TC-006 이 이 PR 에서 red 다. task V1 이 정한 모양이다. 검증이 받지 않으면 task Notes 대로 사람 판단으로 넘어간다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3 충족 · integration `corepack pnpm test test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i3 --reporter=json --outputFile=/tmp/i3-0d-r2-new.json` 이 53건 중 통과 31·실패 22·건너뜀 0·todo 0 이다. 실패 22건은 모두 `AssertionError` 로 시작하고 `TypeError`·`ENOENT`·모듈 오류는 0건이다. 실패 TC 는 001(5)·004(5)·007(4)·008(7)·006(1)이다. TC-006 은 「목록 행 0개와 바뀐 경로 1개(`integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts`)」 한 단언으로만 red 다. TC-002·003·005·009·010 과 env 시험은 통과한다<br>V4 충족 · integration `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**' --reporter=json --outputFile=/tmp/i3-0d-r2-existing.json` 이 1863건 중 통과 1849·실패 14 다. 실패 14건의 이름이 `impl/TASK-0a.md` 확인 6 의 B red 14건과 같다. 고친 `reaction-slot.test.ts`(TC-epic-20261116-i2-001)는 통과한다<br>V5 충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=4` | skip: 운영 심볼 변경 없음(시험 경로와 이 구현 문서만 바꿨다) | 앞선 판에서 머리 단언마다 임시 변조로 red 를 확인했다(앞선 판 구현 문서 6절 batch 1~4). 이 판은 같은 내용을 옮겼고 옛 head 와 트리가 같음을 `git diff --cached --stat` 로 확인했다. `reaction-slot.test.ts` 는 고치기 전 기준 판에서 B 재실행 때 red(`afterAxisOnly` 46곳, `impl/TASK-0a.md` 「인수 시험 재실행」 줄)였고 고친 뒤 통과한다 | 테스트: `integration_test/acceptance/epic-20261116-i3/env.test.ts`·`test/acceptance/epic-20261116-i3/env.test.tsx` ← V1(env)<br>`test/acceptance/epic-20261116-i3/regression.test.ts`·`test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts`·`integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts`·`test/acceptance/epic-20261116-i3/result-checkout-events.test.tsx`·`test/acceptance/epic-20261116-i3/type-page-view-events.test.tsx` ← V1·V3(baseline TC)<br>`integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`·`integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`·`integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`·`test/acceptance/epic-20261116-i3/calc-start.test.tsx` ← V1·V2(red TC)<br>`integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts`(기존 1건의 기대값만 고침) ← V4<br>테스트 이름: 앞머리 TC-ID 또는 `env:`<br>케이스 판단: TC 하나에 시험 하나 이상, 경우마다 독립 `it`(plan-qa-07)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | red-first 막힘 고치기 · integration `corepack pnpm test test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i3 --reporter=json --outputFile=/tmp/i3-0d-r2-acc2.json` 이 44건 중 통과 20·실패 24·건너뜀 0·todo 0 이다. 통과 20 은 env 14 와 TC-002·003·005·009(2)·010 이다. 실패 24 는 TC-001(7)·004(5)·007(4)·008(7)·006(1)이고 모두 `AssertionError` 로 시작한다. 실패 메시지에 「머리:」 로 시작하는 것이 0건이라 `beforeAll` 머리 단언은 모두 통과했다. 고치기 전 같은 명령(`/tmp/i3-0d-r2-acc1.json`)은 53건 중 TC-001 머리 4·(라)·(마), TC-004 머리 2, TC-007 머리 1, TC-008 머리 1, TC-006 거짓 통과 방지 1 이 green 이었다<br>V4 · 이 커밋은 `epic-20261116-i3` 디렉터리 밖 시험을 바꾸지 않아 batch 1 의 기존 인수 시험 실행(실패 14건 = B red 14건)을 다시 돌리지 않았다 | skip: 운영 심볼 변경 없음 | (라)·(마) 끝 전제는 스텁 위에서 「ko: 기준에 겹침이 있었는데 달라진 위치가 0」 으로 red 인 것을 위 실행에서 봤다 | 테스트: `integration_test/acceptance/epic-20261116-i3/type-page-overlap.test.ts`·`integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`·`integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`·`test/acceptance/epic-20261116-i3/calc-start.test.tsx`·`integration_test/acceptance/epic-20261116-i3/changed-expectations.test.ts` ← V1·V2·V3(머리 단언을 `beforeAll` 로) |
| 3 | 검토 지적 재작업(CIC-0001 Node 판 단언 빼기) · V3 충족 · golden `test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts` 의 `cic-0001-local-gates` job 을 읽는 줄과 단언 두 줄을 뺐다. 이제 그 파일에 `cic-0001` 글자가 없다. CIC-0002 job 의 Node 판 단언은 계획 원문(`context/TASK-0d.md` 48줄 (나))대로 남겼다. `corepack pnpm test test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts` 가 1건 통과다(견준 칸 130, 다른 칸 0)<br>V1·V2 · integration `corepack pnpm test test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116-i3 --reporter=json --outputFile=/tmp/i3-0d-r2-acc3.json` 이 44건 중 통과 20·실패 24·건너뜀 0·todo 0 이다. 실패 24건은 모두 `AssertionError` 로 시작하고 빈 `assertionResults` 파일은 0개다. 실패 TC 는 batch 2 와 같다(001·004·007·008·006)<br>V5 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=4` | skip: 운영 심볼 변경 없음 | 해당 없음: 단언을 뺀 변경이라 빨간불을 새로 만들 대상이 없다. 남은 CIC-0002 단언은 앞선 판에서 변조로 red 를 봤다 | 테스트: `test/acceptance/epic-20261116-i3/node-pin-and-share-hash.test.ts` ← V3(TC-005 가 CIC-0001 Node 판을 단언하지 않음) |

- TC 별 첫 실패 단언(이 판): TC-001 (요소) 어긋난 곳 128건 / (가) 겹침 묶음 56개 / (나) `typePageOverlaps()` 6720건 / (다) 840건 / (라)·(마) 달라진 위치 0 / (바) 달라진 위치 0. TC-004 (가) 출력 문자열의 서로 다른 수 1 / (나) 출력 집합 밖 Key 32장 / 필수 Key 빠진 장 32 / 정확히 1개가 아닌 곳 128 / (다) 리터럴 2개. TC-007 (가)(나) 1205곳 / 읽은 언어 3624곳 / (다) 1424곳 / (라) 7852곳. TC-008 `calc_start_mark` 0개 / (가)~(바) 각 경우의 calc_start 0건. TC-006 목록 행 0개와 바뀐 경로 1개.

- 고친 기존 시험(TASK-3 이 `acceptance-diff.md` 행으로 옮길 줄): `integration_test/acceptance/epic-20261116-i2/reaction-slot.test.ts` | TC-epic-20261116-i2-001 | axis-only 픽스처의 after 반응 항목이 「before 와 마지막 특징 자리만 다르다」 에서 「before 와 키·글·순서가 같고 마지막 특징 자리가 양쪽 모두 세부형 문장 항목이다」 로 | i3-002 | (비움).
- 고친 줄: 48줄 묶음 제목, 162~167줄 단언(`sameOutside`·`changedLast` → `unchanged`·`lastIsSubtype`). 항목 수·묶음 모양·다른 묶음 단언은 그대로다.
- B red 14건(앞 증분 2·epic-20261119 6·알려진 여섯)은 고치지 않았다. TASK-3 이 `pre-red` 행으로 올린다.
- QA 시험 수정 요청(`needs_test_fix`) 없음.

### 계획 원문과 다르게 쓴 곳 (앞선 판에서 정한 그대로)

- TC-003 머리 (다): 기준 파일은 한국어 유형 페이지 본문 32장만 담아(`impl/TASK-0a.md` 확인 (바)) 한국어 32장만 견준다.
- TC-004 (나): 앞 에픽 Key `ux.global_launch.06.content` 하나는 두 접두 밖이라 대조에서 뺐다.
- TC-001·002 머리 (3): 기준의 896위치가 모두 겹침 묶음에 들어 있어 겹침 없는 바탕 사본에서 두 위치를 같게 만든 사본으로 본다.
- TC-001 (바): 구현이 낸 위치 목록 대신 기준과 지금 판을 직접 견줘 달라진 위치를 검사한다.
- TC-007 (가)(나): `zz` 읽기 글이 정본 읽기 글인지는 단언하지 않는다. 항목 수·키·순서는 세 문맥을 견준다.
- TC-007 (라): 꼴이 틀린 키에 원문(`context/TASK-1.md` 80줄, ADR-0049 6절)대로 400 `unknown_item` 을 기대한다. 지금 API 는 `invalid_input` 이라 구현 task 가 맞춘다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`(화면을 안 바꿔 읽을 절이 없다).
- 앞선 판 worktree·PR #827 은 그대로 둔다.
