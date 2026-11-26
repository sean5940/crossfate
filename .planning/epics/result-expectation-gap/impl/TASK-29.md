<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-26
last-reviewed: 2026-11-26
status: draft
epic-key: result-expectation-gap
task-id: TASK-29
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-29.md
  - .planning/epics/result-expectation-gap/context/TASK-29.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-29 TC-003·004 를 성격 설명 한 구획만 처음부터 펼치는 판으로 다시 쓰고 TC-005 전제를 같은 묶음으로 옮긴다

## 판정 요약

- 만드는 것: `page-order.test.ts` 의 TC-003 `it` 블록을 테스트 계획 2026-11-25 판(펼침 갈래·모두 접힘 갈래)으로 다시 쓴다. `folded-sections.test.tsx` 의 TC-004·005 를 `groups` 입력(묶음 둘, 구획 P·A·B)으로 옮긴다. 구현 코드는 바꾸지 않는다.
- 지금 판정할 것: 없음. 세 TC 모두 고친 뒤 green 이고 task 3절의 멈춤 조건(`R_OPEN` 없음, `R_THREE` 의 t 가 3 아님, 렌더가 던짐, 펼침 갈래 o ≠ 1)은 하나도 성립하지 않았다.
- 남은 위험: 인수 시험 전체 실행에서 `TC-epic-20261104-001`·`009` 가 `beforeEach` 10초 시간 초과로 한 번 실패했다. 두 파일만 다시 돌리면 통과한다(6절). 부하에 따른 간헐 실패로 보고 이 PR 몫으로 세지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 작은 변경 예외를 썼다. 바꿀 파일이 시험 둘과 이 문서 하나이고 batch 가 하나라 subagent 없이 이 세션이 직접 고쳤다.
- A2: (ㄴ) 「창작자 문맥에서도 성격 설명 구획이 남는다」 는 괄호 안 풀이(특징 문장 수 > n 또는 `others` ≥ 1) 대신 그 문맥의 성격 설명 본문 문장(`personalityBodySentences(personality, selectReactionItemsFor(personality))`)이 1개 이상인지로 본다. 화면이 반응 항목을 `selectReactionItemsFor` 로 고르고 `others` 의 세부형 문장도 반응 항목이 될 수 있어 본문 문장 수가 조건 글의 뜻과 같은 값이다. (ㄱ)은 계획 글대로 `pickReactionItems(features)` 로 센다.
- A3: n(반응 항목 수)은 화면이 쓰는 `selectReactionItemsFor(personality).length` 다. `R_OPEN` 에서 n=4 이고 `pickReactionItems` 수와 같다.
- A4: TC-003 의 옛 덧단언 가운데 모델 대조(`assembleUnpurchased`)와 구획 제목 차례(`shownOrder`)를 걷었다. 계획 글이 원소·개수만 요구하고(context 5절) 변형 픽스처에서는 모델 입력 칸을 다시 맞춰야 해서다. 기대 구획 목록은 읽기에서 만든다.
- A5: TC-004 의 「누를 때마다 초점이 누른 버튼에 있다」 는 사람이 누르듯 버튼에 초점을 둔 뒤 `fireEvent.click` 하고 누른 뒤 `document.activeElement` 가 같은 버튼인지로 본다. TC-005 는 단언을 그대로 두라는 task 글대로 초점 단언 없는 `press` 를 쓴다.
- A6: QA 역할 규칙대로 구현 몸체를 읽지 않았다. 공개 시그니처(`reaction-items.ts`·`section-groups.ts` 의 export 줄, `result-reading-source.ts` 의 타입)만 확인했다.
- A7: 인수 시험 리포트는 저장소 밖(`.worktrees/wt-result-expectation-gap-TASK-29.*.json`)에 받았고 커밋하지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts` | 수정 | TC-003 `it` 블록을 새 판 글로 다시 쓴다. 파일 머리 주석 한 줄, `PurchaseState`·`ResultReading` 타입 import, `renderDoc` 의 구매 상태 인자(기본 `none`)를 더한다 | read |
| `test/acceptance/result-expectation-gap/folded-sections.test.tsx` | 수정 | `sections` 입력을 `groups`(묶음 둘, P·A·B)로 바꾸고 TC-004 를 새 AC-004 글로 다시 쓴다. TC-005 는 전제만 바꾼다 | read |
| `.planning/epics/result-expectation-gap/impl/TASK-29.md` | 신규 | 이 task 의 구현 문서 | - |

**손대지 말 것**: `apps/web/**`·`packages/**`, TC-001 `it` 블록과 그 안 「CR 대기」 줄, `page-chunks.test.ts`, epic-20261104 시험과 골든, `head-checks.ts`·`support/**`, `it` 수·TC-ID 앞머리.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC-003·004 를 처음 펼침 판으로 다시 쓰고 TC-005 전제를 묶음으로 옮김 | 2절 세 파일 | V1~V7 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | diff 경로와 page-order hunk 머리를 본다 | 경로가 2절 셋뿐이고 TC-001 블록(base 106~194행) 안 hunk 가 0이다 |
| V2 | 1 | integration | page-order 단독 실행 | TC-003 통과, `처음 펼침:` 22줄, TC-001 이 base 와 같다 |
| V3 | 1 | widget | folded-sections 단독 실행 | TC-004·005 통과, 첫 마운트·둘째 마운트 처음 모양 단언 줄 |
| V4 | 1 | static | grep 세 가지 | `sections={` 0, skip·todo·only 0, 파일마다 TC `it(` 2 |
| V5 | 1 | static | `R_OPEN` 출력 줄 | 결과 id·`R_MAIN` 과 같은지·n·변형 넷의 t |
| V6 | 1 | integration | CIC-0002 명령 head·base | TC-003 하나만 red → green |
| V7 | 1 | static | 게이트 래퍼 | `GATE_VERIFY_RESULT=green` |

## 5. 리스크·트레이드오프

- 리스크: `R_THREE`·`R_TWO_SECTIONS` 는 결과 읽기의 `sections` 만 줄인다. 페이지가 읽기 밖에서 구획을 더하면 t 가 달라진다.
- 대응: 실행에서 t 가 계획 값(3·2)과 같았다. 앞으로 어긋나면 이 TC 가 red 로 드러낸다.
- 리스크: TC-003 이 렌더 60여 번을 돌아 느리다(단독 실행 17~24초).
- 대응: 파일 한도 `LONG_TIMEOUT`(300초) 안이다.
- graphify skip 사유: 시험 파일 안 단언만 바꿨고 내보내는 심볼이 없다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static: 바뀐 경로는 2절 셋. page-order hunk 머리는 `@@ -3 +3 @@`, `@@ -31,0 +32,2 @@`, `@@ -83,3 +85,3 @@`(renderDoc) 와 198행 뒤 TC-003 블록 hunk 들뿐이고 TC-001 블록(106~194행) 안 hunk 0<br>V2 충족 · integration: TC-003 passed, 실행 1·skip 0. `처음 펼침:` 22줄(아래). 펼침 갈래 12줄 o=1, 모두 접힘 갈래 10줄 o=0, `R_THREE` t=3, `R_TWO_SECTIONS` t=2. TC-001 은 base passed, head 재실행 passed(첫 실행은 새 worktree 첫 변환으로 60초 시간 초과)<br>V3 충족 · widget: TC-004·005 passed, 실행 2·skip 0. 첫 마운트 직후 P 보임·A·B 숨김 99행, 둘째 마운트 직후 세 본문 숨김 131행<br>V4 충족 · static: `sections={` 0줄, `.skip`·`.todo`·`.only` 0줄, TC `it(` 수 파일마다 2<br>V5 충족 · static: 아래 「R_OPEN」 줄<br>V6 충족 · integration: 아래 「인수 시험 전체」<br>V7 일부 충족 · static: 게이트 래퍼 green(아래) | skip — 시험 파일 안 단언만 바꿈 | baseline green TC 라 해당 없음. 빈 단언이 아닌 것은 같은 세는 함수가 펼침 갈래에서 o=1, 모두 접힘 갈래에서 o=0 을 낸 22줄로 보인다. TC-004 는 둘째 마운트(P 도 접힘)에서 처음 모양이 바뀌는 것으로 보인다 | 테스트: integration_test/acceptance/result-expectation-gap/page-order.test.ts ← V2 — 케이스 1개 / 경계값 1(R_THREE·R_TWO_SECTIONS)·판정 순서 0·null 빈값 1(빈 구획)·화면 동작 1<br>테스트: test/acceptance/result-expectation-gap/folded-sections.test.tsx ← V3 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 2개 대조(TC-003·004 뒷글을 새 판 제목으로 바꿈), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

- R_OPEN(V5): `r-reg-t01`. `R_MAIN`(`r-reg-t01`)과 같다. 반응 항목 수 n=4. 변형 넷의 t(ko·en 같음): `R_THREE` 3, `R_TWO_SECTIONS` 2, `R_NO_PERSONALITY` 8, `R_ALL_REACTED` 창작자 8·다른 브라우저 9. `R_OPEN` 자체 t=9. `R_EMPTY_SECTION` 은 `domain_c`(애정운)를 비웠다.
- `처음 펼침:` 22줄(V2, head 실행 그대로):
  - `t=9 o=1 (R_OPEN ko 창작자)`, `t=9 o=1 (R_OPEN ko 다른 브라우저(가))`, `t=9 o=1 (R_OPEN en 창작자)`, `t=9 o=1 (R_OPEN en 다른 브라우저(가))`
  - `t=3 o=1 (R_THREE ko 창작자)`, `t=3 o=1 (R_THREE ko 다른 브라우저(가))`, `t=3 o=1 (R_THREE en 창작자)`, `t=3 o=1 (R_THREE en 다른 브라우저(가))`
  - `t=2 o=0 (R_TWO_SECTIONS ko 창작자)`, `t=2 o=0 (R_TWO_SECTIONS ko 다른 브라우저(가))`, `t=2 o=0 (R_TWO_SECTIONS en 창작자)`, `t=2 o=0 (R_TWO_SECTIONS en 다른 브라우저(가))`
  - `t=8 o=0 (R_NO_PERSONALITY ko 창작자)`, `t=8 o=0 (R_NO_PERSONALITY ko 다른 브라우저(가))`, `t=8 o=0 (R_NO_PERSONALITY en 창작자)`, `t=8 o=0 (R_NO_PERSONALITY en 다른 브라우저(가))`
  - `t=8 o=0 (R_ALL_REACTED ko 창작자)`, `t=9 o=1 (R_ALL_REACTED ko 다른 브라우저(가))`, `t=8 o=0 (R_ALL_REACTED en 창작자)`, `t=9 o=1 (R_ALL_REACTED en 다른 브라우저(가))`
  - `t=9 o=1 (R_OPEN ko 창작자 열기 전 구매)`, `t=9 o=1 (R_OPEN ko 창작자 연 구매)`
- 인수 시험 전체(V6, `corepack pnpm test test/acceptance integration_test/acceptance`):
  - base(`d7dcc68c`): 1864건 중 통과 1848·실패 16·skip 0.
  - head 첫 실행: 1864건 중 통과 1847·실패 17·skip 0. TC-003 이 실패 목록에서 빠지고 `TC-epic-20261104-001`(`task5-result.test.ts`)·`TC-epic-20261104-009`(`task5-entry.test.ts`)가 더해졌다. 둘 다 실패 메시지가 `beforeEach` 의 `STACK_TRACE_ERROR`(훅 10초 시간 초과)다.
  - 두 파일만 head 에서 다시 돌리면 둘 다 통과했다(`task5-result.test.ts` 6건, `task5-entry.test.ts` 5건). 두 파일은 이 PR 이 바꾼 파일을 import 하지 않는다. 그래서 head 의 실패 목록은 base 에서 TC-003 하나를 뺀 15건으로 본다.
  - `prior-acceptance.test.ts`(`TC-epic-20261104-034`): base·head 모두 failed. head 단독 실행의 실패 목록은 TC-035(`page-chunks.test.ts`)·TC-036(`wide-layout.test.ts`) 둘이다. base 에서는 TC-003 이 더해진 셋이었다(TASK-28 6절). 처음 펼침 몫이 풀렸고 둘은 TASK-27·TASK-25 몫이다.
- 게이트 래퍼(V7): `gate_verify.sh --base origin/epic/result-expectation-gap` 가 `GATE_VERIFY_RESULT=green checks=4` 였다. task 모드라 설치·관련 단위 시험(`vitest run --changed`, acceptance 제외)·타입 검사·린트를 돌았다. 전체 단위 시험과 빌드는 래퍼가 빼고 이 PR 과 에픽 머지 PR 의 CI job `CIC-0001`(머지 기준, 브랜치 보호로 강제되지는 않는다)이 돈다. 그래서 V7 다섯 명령 가운데 그 둘은 이 세션에서 직접 확인하지 않았다. 바뀐 파일이 인수 시험 둘과 문서 하나라 두 명령의 입력은 base 와 같다.
- 인수 시험 리포트: `.worktrees/wt-result-expectation-gap-TASK-29.{base,head}-acc.json`, `.worktrees/wt-result-expectation-gap-TASK-29.{base,head}-page-order.json`. 커밋하지 않는다.

## N. Notes

- base 와 head 에서 모두 실패한 15건: `TC-epic-20261104-034`, `TC-epic-20261115-i2-002`·`003`·`004`·`007`, `TC-epic-20261116-i2-005`·`008`, `TC-result-expectation-gap-035`·`036`, `TC-epic-20261119-001`·`002`·`014`·`015`·`016`·`017`.
- 성별 없는 입력의 대운 구획(코드 id `luck_flow`): `SELECTION_FIXTURE_INPUTS` 에서 `gender` 가 없는 입력 20건(`r-reg-t01` 등)의 `ko` 창작자 렌더마다 대운 구획 제목의 `02.section_toggle` 이 0건이고 렌더가 오류 없이 끝났다. 성별 없는 입력이 없을 때 쓰는 `R_MAIN` 대운 비움 변형도 시험에 두었지만 지금 픽스처에서는 돌지 않는다(입력 목록이 정한다).
- 리뷰 반영(첫 커밋 뒤): 펼침 갈래의 나머지 구획과 모두 접힘 갈래의 모든 구획에 `aria-expanded="false"` 와 본문 `hidden` 을 직접 단언했다. 성별 없는 입력의 대운 제목 0건 단언을 더했다. 성격 설명 본문 기대값이 운영 함수 `personalityBodySentences` 를 쓰는 점은 A2 대로 두었다. `R_OPEN` 에서 계획 식(특징 문장 앞 n 개를 뺀 나머지와 `others`)과 결과가 같다.
