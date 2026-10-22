<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-22
status: draft
epic-key: open-to-unlock
task-id: TASK-0b
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획 2026-10-22 판대로 TC-061·062 에 법 조항 괄호 판정과 대조 (마)를 더해 스텁 대상으로 assertion 실패하는지 확인한다

2026-10-22 재계획 판이다. 2026-10-21 판(TC-060~063 을 지금 판 본문·때 문장 판정으로 고침)은 epic root 에 머지돼 있고 그 도구(`support/legal-sentences.ts`·`support/current-version.ts`)가 이미 있다. 이 판은 그 위에서 TC-061·062 를 고친다. TC-063 은 대조 이름과 도우미 호출만 맞춘다. 나머지 TC 본문은 건드리지 않는다. 옛 판의 임시 탐침 파일 방식은 쓰지 않고 테스트 안 대조군 단언으로 V3 표를 얻는다.

## 판정 요약

- 만드는 것: 확정 문장 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 를 `test/acceptance/open-to-unlock/support/legal-sentences.ts` 한 곳의 상수로 둔다. TC-061 에 값과 괄호 끝 꼴 관측을 더한다. TC-062 에 법 조항 괄호 판정과 대조 (마) 두 갈래를 더한다. TC-063 은 대조 이름을 (가)~(라)로 맞춘다. 쓰기는 `test/acceptance/**` 와 이 문서뿐이다.
- 지금 판정할 것: 아래 셋은 task 글자에 없는 변경이거나 방법을 내가 고른 곳이다.
  - D1 TC-063 을 "이름만 맞춘다"(task 2절·테스트 계획 N절 24)보다 한 가지 더 고친다. 지금 TC-061·062·063 은 `expectLegalClauseMessagesMatchUxdr()`(`integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 97~100줄)를 부른다. 이 함수는 메시지 모듈 전체를 `UXDR_0004`(같은 파일 54줄 `refundClauseWithdrawalLimit`. 괄호 없는 옛 값)와 `toEqual` 로 견준다. TASK-7 이 확정 문장을 채우면 이 단언이 반드시 실패한다. 그러면 세 TC 가 green 이 될 수 없다. 그 파일은 TASK-0d 소유 `support/**` 라 범위 밖이다. 그래서 `test/acceptance` 안에 확정 문장 기준 새 도우미(`expectLegalClauseMessagesMatchConfirmed`)를 두고 세 TC 가 그것을 부르게 바꾼다. TC-063 은 이 호출 교체와 대조 이름 맞춤만 한다. 괄호 판정과 대조 (마)는 063 에 넣지 않는다. 원문 위치는 task 2절 TC-063 줄과 `context/TASK-0b.md` TC-062·063 본문과 N절 24 이다.
  - D2 `UXDR_0004.refundClauseWithdrawalLimit` 를 쓰는 test/acceptance 안 세 곳(`refund-policy-page.test.tsx` 122줄·`legal-clause-sentence.test.tsx` 97줄·`support/legal-sentences.ts` 67줄)을 새 상수로 바꾼다. V5 가 상수 한 곳과 옛 값 기대값 0건을 요구하기 때문이다. `UXDR_0004` 자체는 고치지 않는다.
  - D3 V3 의 결과를 얻는 방법으로 임시 탐침 파일 대신 TC-062 맨 앞에서 도는 대조군 단언(`expectParenthesisControls`)을 쓴다. 손으로 짠 올바른 조각·PR #84 꼴 조각·올바른 조각에 대조 (마) 두 갈래를 넣은 조각·빈 입력에 판정을 돌려 단언한다. 같은 결과 표를 `console.log` 로 낸다. PR 본문 표는 vitest 출력에서 옮긴다. task V3 는 방법을 정하지 않는다.
- 남은 위험: TC-061·062 는 TASK-7 이 확정 문장을 채우고 문단의 괄호 조각을 걷기 전까지 epic root 에서 red 다. 둘 다 TASK-7 `tested-by` 에 있다. 괄호 판정의 「가장 가까운 블록 요소」는 TASK-7 의 문단 구조에 걸려 있다(5절). `verify_gate_mapping.py open-to-unlock TASK-0b` 는 `GATE_MAPPING=skipped` 를 냈다. task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트 형식(`V1:`) 밖이기 때문이다. 판정을 하지 않은 것이라 통과로 세지 않고 V1~V5 배정 누락 없음과 게이트 값 다섯 이내를 4절 표로 손으로 확인했다. 아래 미결 사안은 TASK-0d 소유 파일에 옛 값이 남는 일이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 의 `UXDR_0004.refundClauseWithdrawalLimit` 가 괄호 없는 옛 값이다. 그 값으로 `expectLegalClauseMessagesMatchUxdr`(97줄)와 `support-ux-copy.test.ts`(40줄 brief 5.9 표 행을 옛 값으로 찾음)가 돈다. brief.md 5.9 는 이미 확정 문장이다. 이 PR 은 `support/**` 를 고치지 않아 두 곳이 옛 값으로 남는다. `support-ux-copy.test.ts` 는 기준 커밋에서 이미 red 일 수 있다(TC 가 아니라 V2 TC 판정에는 영향 없음) | 오케스트레이터(TASK-0d 재오픈 또는 이 task 의 `support/**` 제외 해제 결정) | `UXDR_0004.refundClauseWithdrawalLimit` 를 확정 문장으로 고친다. 그러면 이 task 의 새 도우미를 `expectLegalClauseMessagesMatchUxdr` 로 되돌릴 수 있다. 그 전까지 새 도우미로 우회한다(D1) |

## 1. 가정·전제

- A1: 정본은 TASK-0b 명세(2026-10-22 판)와 `context/TASK-0b.md`(테스트 계획 sha256 `bd2e92ec…` 사본)다. TC 번호·`verifies`·`oracle`·`baseline` 은 바뀌지 않았고 `authors` 55개도 그대로다. 코드 판정이 바뀐 자동 TC 는 TC-061·062 둘이다.
- A2: QA 역할이라 `apps/web` 의 실제 구현을 읽지 않았다. 입력은 테스트 계획·`context/TASK-0a.md` 시그니처·brief.md 5.9·기존 인수 테스트 파일뿐이다. 읽은 `integration_test/.../support/ux-copy.ts` 는 기존 인수 지원 파일이다. 쓰기는 `test/acceptance/open-to-unlock/**` 와 이 문서다. `apps/web/**`·`packages/**`·`scripts/**`·CI·`vitest.config.ts`·`integration_test/acceptance/open-to-unlock/support/**` 는 고치지 않는다.
- A3: 스텁 시그니처는 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText(root): string`(스텁은 `""`)·`OpenStepClauseSentence`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다. 스텁 메시지 모듈은 확정 문장이 아닌 값을 내고 스텁 페이지에는 `refund_clause_withdrawal_limit` 요소가 없다.
- A4: 확정 문장은 brief.md 5.9 와 `context/TASK-0b.md` TC-061 전제의 글자가 같다. 상수 한 곳은 `support/legal-sentences.ts` 다. 괄호 조각은 그 상수에서 잘라 쓰고 글자로 다시 적지 않는다. 예외는 판정 정규식 `/다\.\s*\(전자상거래법/` 한 줄이다. 계획 원문 글자라 정규식 리터럴로 적으며 V5 의 `rg` 결과에 같이 나온다.
- A5: red-first 순서. TC-061 은 새 상수 확인이 통과하고 `expectLegalClauseMessagesMatchConfirmed` 에서 `AssertionError` 로 red 다. TC-062 는 맨 앞 `expectParenthesisControls()`(상수와 손으로 짠 조각만 써서 통과)를 지나 `expectCurrentVersionHelper()` (2) 에서 `AssertionError` 로 red 다. 둘 다 import 오류·skip·예외가 아니다. TC-063 은 도우미 확인 (2) 에서 같은 사유로 red 다. TC-060 은 건드리지 않고 이미 같은 사유로 red 다.
- A6: 기준 커밋은 `origin/epic/open-to-unlock`(7bfba86)이다. 2026-10-21 판의 실패 21건 수치는 낡았다. 워커가 batch 1 시작 전에 기준 커밋에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 한 번 돌려 TC 별 결과(기준)를 PR 본문 표에 먼저 적는다.
- A7: V5 의 `git diff --name-only origin/epic/open-to-unlock...HEAD` 는 이 브랜치가 그 위에서 잘렸으므로 그대로 쓴다.
- A8: 새 화면·뷰가 없다. UI 명세 표도 없다(테스트만).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/open-to-unlock/support/legal-sentences.ts` | 수정 | 확정 문장 상수·괄호 조각·확정 문장 기준 메시지 견주기 도우미를 더하고 분류 단언 67줄의 `UXDR_0004.refundClauseWithdrawalLimit` 를 새 상수로 바꾼다 | read |
| `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | 수정 | TC-061 의 기대값 출처를 새 상수로 바꾸고 괄호 끝 꼴과 `as="p"` 요소 텍스트 관측을 더한다 | read |
| `test/acceptance/open-to-unlock/support/current-version.ts` | 수정 | 괄호 판정 함수·대조 (마)·손으로 짠 대조군 단언을 더한다 | read |
| `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` | 수정 | TC-062 에 대조군 단언·괄호 판정·렌더 결과 대조 (마)를 더하고 122줄 기대값을 새 상수로 바꾸며 도우미 호출을 교체한다 | read |
| `test/acceptance/open-to-unlock/terms-page.test.tsx` | 수정 | TC-063 의 도우미 호출 교체와 대조 이름 (가)~(라) 맞춤만 한다 | read |

다섯 경로 모두 Read 로 실재를 확인했다. 새 파일은 없다.

**손대지 말 것**: task 2절 「명시적 제외」와 「건드리면 회귀 나는 것」을 이어받는다.

- 관측이 바뀌지 않은 TC(060 포함)의 본문. 060 은 `refund-policy-page.test.tsx` 같은 파일 안이지만 그 블록을 건드리지 않는다.
- `support/widget-shared.ts`·`support/shared.ts`. `widget-shared.ts` 가 `export *` 로 내보내는 이름과 겹치지 않게 새 이름(`expectLegalClauseMessagesMatchConfirmed`·`CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 등)을 쓴다.
- `integration_test/acceptance/open-to-unlock/support/**`(TASK-0d 소유). 위 미결 사안.
- `apps/web/**`·`packages/**`·`scripts/**`·CI·`vitest.config.ts`. 다른 task 의 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-*.md`)와 Product 저장소 경로.
- TC-063 에 괄호 판정과 대조 (마)를 더하지 않는다(테스트 계획 N절 24).

## 3. Commit 로드맵

`corepack pnpm test test/acceptance integration_test/acceptance` 는 고친 TC 가 TASK-7 전까지 red 라 종료 코드가 1 이다. batch 마다 기대는 같다. 고친 TC 의 실패 사유는 모두 assertion 이고 수집·import 오류 0건 skip 0건이다. 기준(A6)에서 green 이던 TC 는 green 을 유지한다. `gate_verify.sh` 는 인수 테스트를 빼고 돌리므로 batch 마다 green 이어야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 확정 문장 상수를 한 곳에 두고 TC-061 에 값과 괄호 끝 꼴 관측을 더한다 | `test/acceptance/open-to-unlock/support/legal-sentences.ts` `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 와 `corepack pnpm test test/acceptance integration_test/acceptance`(061 이 메시지 견주기 `AssertionError` 로 red 이고 나머지는 기준과 같음) |
| 2 | 괄호 판정과 대조 (마)를 더하고 TC-062 를 고친다 | `test/acceptance/open-to-unlock/support/current-version.ts` `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` | 같은 두 명령. 062 가 도우미 확인 (2) `AssertionError` 로 red 이고 stdout 에 대조군 표가 찍힌다 |
| 3 | TC-063 의 도우미 호출을 교체하고 대조 이름을 (가)~(라)로 맞춘다 | `test/acceptance/open-to-unlock/terms-page.test.tsx` | 같은 두 명령. 063 이 도우미 확인 (2) `AssertionError` 로 red 이고 괄호 판정과 대조 (마)가 063 안에 없다 |

batch 1·2 는 결함 종류 「판정 순서」(대조가 판정보다 먼저 돎)를 새로 쓰므로 고친 TC 파일이 포함 파일에 있다. 새 테스트 파일은 없고 고친 TC 가 그 테스트다.

### Batch 1 지침 (`support/legal-sentences.ts`·`legal-clause-sentence.test.tsx`)

`legal-sentences.ts` 에 더한다.

- `CONFIRMED_REFUND_WITHDRAWAL_LIMIT`: 확정 문장 전체를 글자로 한 번만 적은 상수다. `test/acceptance` 의 유일한 정본이다.
- `CITATION_TAIL`·`CITATION_PAREN`: 상수에서 `"(전자상거래법"` 위치부터 끝까지 자른 값(마침표 포함)과 마침표를 뺀 괄호 값이다. 글자로 다시 적지 않는다.
- `confirmedClauseMessages()`: `UXDR_0004` 를 펼치고 `refundClauseWithdrawalLimit` 칸만 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 로 덮은 객체를 돌려준다. 다른 네 칸은 기존 `UXDR_0004` 값 그대로다.
- `expectLegalClauseMessagesMatchConfirmed()`: `ux-copy.ts` 97~101줄과 같은 네 줄을 `confirmedClauseMessages()` 기준으로 쓴다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 와 `getOpenStepLegalClauseMessages('ko')`·`('xx')` 가 같고 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 가 `AC_RETIRED_LEGAL_SENTENCES` 와 같다. 이 모듈은 페이지 모듈을 import 하지 않는다.
- `expectConfirmedSentenceShape()`: 상수만으로 단언한다. 끝이 `CITATION_TAIL` 이고 `/\.\s*\(/`·`/\.\s*\.$/` 가 맞지 않으며 마침표가 하나뿐이다. 상수가 비거나 괄호가 밀려 거짓 통과하는 일을 막는 대조군이다.
- `expectTimingClassification()` 67줄의 `UXDR_0004.refundClauseWithdrawalLimit` 를 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 로 바꾼다. 확정 문장은 여전히 때 문장이어야 한다.

`legal-clause-sentence.test.tsx`(TC-061):

- 머리 순서: `expectTimingClassification()` → `expectConfirmedSentenceShape()` → 기존 레지스트리 확인 → `expectLegalClauseMessagesMatchConfirmed()`(기존 `expectLegalClauseMessagesMatchUxdr` 호출을 교체) → 기존 `refundWindowPhrase` 168 확인 → 여덟 렌더.
- `as="p"` 로 렌더한 `refund_clause_withdrawal_limit` 요소에 관측을 더한다. 텍스트가 `CITATION_TAIL` 로 끝나고 `CITATION_PAREN` 을 담는다(괄호가 Key 요소 글 안에 든다). 기본 렌더(`span`)도 같은 텍스트다.
- 기대 문장 출처: 74줄 `UXDR_0004[field]` 는 `confirmedClauseMessages()[field]` 로 바꾸고 97줄은 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 로 바꾼다. 때 문장 정확히 셋 단언은 그대로다.
- 이름 문자열 앞머리 `TC-open-to-unlock-061` 은 그대로다.

### Batch 2 지침 (`support/current-version.ts`·`refund-policy-page.test.tsx`)

`current-version.ts` 에 더한다. 앱 import 는 지금 그대로다.

- `parenthesisFailures(root: Element): string[]`: 빈 배열이 통과다. 대상은 `registryKey("03","refund_clause_withdrawal_limit")` Key 요소(`findAllByKey`)다. 정규식에 플래그를 붙이지 않는다.
  - (a) 요소 수가 1 이 아니면 실패 항목을 하나 쌓고 바로 돌려준다. 빈 입력이나 요소 없음이 거짓 통과하지 않게 맨 앞에 둔다.
  - (b) 요소 텍스트가 `CITATION_TAIL` 로 끝나지 않는다.
  - (c) 문서 순서에서 그 요소 밖 뒤로 처음 오는 비지 않은 텍스트 노드를 `createTreeWalker(SHOW_TEXT)` 로 찾는다. 요소 안 텍스트 노드는 건너뛴다. 앞 공백을 뗀 글이 `(` 나 `.` 로 시작한다. 뒤 노드가 없으면 통과다.
  - (d) 가장 가까운 블록 요소(`p`·`li`·`dd`·`td`. 요소 자신이 `p` 면 `parentElement` 에서 `closest`)의 텍스트가 `/다\.\s*\(전자상거래법/` 에 맞는다. 블록을 못 찾으면 `parentElement` 의 텍스트를 쓴다.
  - (e) 같은 블록 텍스트가 `/\)\.\s*\./` 에 맞는다.
- `buildFragment(kind)`: 손으로 짠 `div` 루트 조각을 만든다.
  - `correct`: `p` 안에 Key `span` 이 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 전체를 담고 그 뒤에 텍스트 " 다음 문장입니다." 가 이어진다.
  - `pr84`: `span` 이 상수에서 `CITATION_TAIL` 을 뗀 "…제한됩니다." 로 끝나고 그 뒤에 텍스트 노드 `CITATION_TAIL` 이 남는다.
  - `empty`: 빈 `div`.
  - `asP`: 부모 `div` 안에 Key 가 달린 `p` 자신이 상수 전체를 담고 다음 형제 `p` 가 다른 문장을 담는다.
- `appendSiblingText(root, text)`: Key 요소 바로 뒤 형제 자리에 텍스트 노드를 넣는다. 요소가 없으면 `AssertionError` 를 던진다. 대조 (마)의 입력이 실재함을 단언하는 몫이다.
- `parenthesisControlRows()`: 결과를 `{ label, failures, expected }` 행으로 돌려준다. 행은 아홉이다.
  1. 올바른 조각은 통과.
  2. PR #84 꼴 틀린 조각은 실패.
  3. 올바른 조각에 대조 (마) 갈래 1(요소 바로 뒤에 `CITATION_TAIL` 텍스트 노드)은 실패.
  4. 올바른 조각에 대조 (마) 갈래 2(요소 바로 뒤에 "." 텍스트 노드)는 실패.
  5. 빈 입력(요소 없음)은 실패.
  6. 올바른 조각에서 요소 바로 뒤에 공백 텍스트 노드만 더한 것은 통과(공백 건너뛰기가 거짓 실패를 내지 않는다).
  7. `asP` 조각은 통과(요소가 `p` 일 때 부모에서 블록을 찾는 갈래).
  8. `blockDotParen` 조각은 실패. 요소 글과 바로 뒤 글은 맞고 블록의 떨어진 자리에 "다. (전자상거래법…" 이 있어 (d) 만 잡는다.
  9. `blockDoubleDot` 조각은 실패. 같은 꼴로 블록의 떨어진 자리에 "). ." 이 있어 (e) 만 잡는다. 8·9 는 리뷰 지적(두 정규식을 지워도 대조가 통과하는 구멍)으로 더했다.
- `expectParenthesisControls()`: 아홉 행을 줄마다 `expect` 로 단언하고 `| 대조 | 판정 | 기대 |` 표를 `console.log` 로 낸다. V3 PR 표의 원천이다.
- `expectRenderedContrastE(page: Element)`: 렌더 결과의 깊은 복제 둘에 `appendSiblingText` 로 갈래 1·2 를 넣고 `parenthesisFailures` 항목 수가 넣기 전보다 늘었음을 단언한다. 렌더 결과에 요소가 없으면 `appendSiblingText` 가 `AssertionError` 로 멈춘다.

`refund-policy-page.test.tsx`(TC-062):

- 순서: `expectParenthesisControls()`(맨 앞이고 페이지 없이 돈다) → `expectCurrentVersionHelper()` → `expectTimingClassification()` → 기존 `expectUxKeysMatchRegistry()` → `expectLegalClauseMessagesMatchConfirmed()`(교체) → 렌더 → `expectPreviousVersionsPlacement(page)` → `expectLegalContrasts(page, "refund")` → `expectRenderedContrastE(page)` → 기존 `legalVerdictFailures` 빈 배열 판정 → 기존 요소·`open_terms` 앞뒤·조항 제목 단언 → 새로 `parenthesisFailures(page)` 가 빈 배열이다.
- 122줄 기대 문장을 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 로 바꾼다. `UXDR_0004.refundClauseOpenTiming` 은 그대로다.
- 이름 문자열 앞머리 `TC-open-to-unlock-062` 은 그대로다.

### Batch 3 지침 (`terms-page.test.tsx`)

- 62줄 `expectLegalClauseMessagesMatchUxdr()` 를 `expectLegalClauseMessagesMatchConfirmed()` 로 바꾸고 32줄 import 를 맞춘다.
- 대조 이름: 파일 안 대조 설명 주석에서 대조를 (가)~(라)로 부른다. 괄호 판정과 대조 (마)는 환불 정책 자리만의 결정이라 이 TC 에 없다고 한 줄 적는다. `expectLegalContrasts` 의 단언 메시지는 이미 (가)~(라)다.
- 이 파일이 `parenthesis`·`expectRenderedContrastE`·`expectParenthesisControls` 를 import 하거나 부르지 않는다. 워커가 `rg "parenthesis|expectRenderedContrastE" test/acceptance/open-to-unlock/terms-page.test.tsx` 0건으로 확인한다.

## 4. 검증 매핑

task V 문구를 그대로 옮긴 열이라 쉼표가 든 줄에 style-exempt 표시를 단다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 가 green 이다. TC-ID 55개 대조는 `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 로 목록을 만들어 frontmatter `authors` 와 견주고 PR 본문에 싣는다. 이 PR 은 `it` 이름 앞머리 ID 를 바꾸지 않는다 | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절 oracle 과 같다). <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1 | widget | `corepack pnpm test test/acceptance integration_test/acceptance`(맨 명령)에서 TC-061 이 `expectLegalClauseMessagesMatchConfirmed` 의 `AssertionError` 로 red 다. 수집·import 오류 0건 skip 0건 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 고친 둘(TC-open-to-unlock-061·062)은 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. |
| V2 | 2 | widget | 같은 명령에서 TC-062 가 도우미 확인 (2) `expected '' to contain '접힘 밖에 있는 다른 문장입니다.'` 의 `AssertionError` 로 red 다. 앞선 `expectParenthesisControls()` 는 통과한다 | 위 행과 같은 문구. |
| V2 | 3 | widget | 같은 명령에서 TC-063 이 도우미 확인 (2) 의 `AssertionError` 로 red 다. 나머지 TC 는 기준(A6) 커밋에서 green 이면 이 PR 에서도 green 이다. 기준에서 red 거나 없던 TC(060 등)는 assertion 실패다. TC-058 만 `baseline: green` 이라 처음부터 green 이어도 된다. 고친 TC 가 `baseline: green` 없이 통과하면 예외로 풀지 않고 blocked 로 돌린다. vitest 요약과 TC 별 결과(기준·이 PR)와 사유 표를 PR 본문에 싣는다 | 나머지 TC 는 이 웨이브 기준 커밋에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고, 기준에서 red 거나 없던 것(TASK-7 머지 전이라 TC-open-to-unlock-060·063 이 여기 든다)은 이 PR 에서 assertion 실패여야 한다. 처음부터 green 이어도 되는 TC 는 승인된 테스트 계획(S3 승인본, `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 고친 TC 가 `baseline: green` 없이 스텁·지금 epic root 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 2 | widget | TC-062 맨 앞 `expectParenthesisControls()` 가 올바른 조각(통과)·PR #84 꼴 조각(실패)·올바른 조각에 대조 (마) 갈래 1·2(둘 다 실패)·빈 입력(실패)에 판정을 돌려 단언하고 표를 `console.log` 로 낸다. 렌더 결과에는 `expectRenderedContrastE` 가 (마) 두 갈래를 최종 괄호 판정보다 먼저 돌린다. vitest 출력의 표를 PR 본문에 옮긴다 | TC-open-to-unlock-062 테스트 안에서 대조 (마) 두 갈래가 괄호 판정보다 먼저 돈다. 스텁 렌더에는 `refund_clause_withdrawal_limit` 요소가 없을 수 있으므로, 손으로 짠 같은 뜻의 올바른 조각(`p` 안에 Key `ux.open_to_unlock.03.refund_clause_withdrawal_limit` 인 `span` 이 확정 문장 전체를 담고 그 뒤에 다른 문장이 오는 꼴)과 PR #84 꼴의 틀린 조각(`span` 이 "…제한됩니다." 로 끝나고 뒤에 "(전자상거래법 제17조 제2항 제5호)." 텍스트 노드가 남은 꼴)에 괄호 판정을 돌린 결과(올바른 조각 통과, 틀린 조각 실패, 올바른 조각에 대조 (마) 두 갈래를 넣으면 둘 다 실패)를 PR 본문 표에 적는다. 판정 함수가 빈 입력이나 요소 없음에서 거짓 통과하지 않는지 보는 근거다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 가 설정된 게이트 다섯(`pnpm install --frozen-lockfile --prefer-offline`·`pnpm test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build`)을 이 순서로 돌려 green 이다. 두 번째 게이트가 인수 테스트를 돌리지 않는다. 래퍼 결과 줄을 PR 본문에 싣는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 1 | static | `rg -n "전자상거래법\|refundClauseWithdrawalLimit" test/acceptance` 결과를 PR 본문에 싣는다. 확정 문장 글자가 `support/legal-sentences.ts` 한 곳에만 있고(정규식 리터럴 한 줄은 A4 대로 따로 센다) 옛 값 「…제한됩니다.」 로 끝나는 기대값이 0건이다 | 고친 TC 파일에 확정 문장 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 상수가 한 곳에만 있고 옛 값 "…제한됩니다." 로 끝나는 `refundClauseWithdrawalLimit` 기대값이 0건이다(`rg -n "전자상거래법\|refundClauseWithdrawalLimit" test/acceptance` 결과를 PR 본문에 싣는다). |
| V5 | 3 | static | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/open-to-unlock/` 아래 다섯 파일과 이 문서뿐이다. `integration_test/acceptance/open-to-unlock/support/**` 가 없고 세션이 Product 저장소에 쓴 파일이 0개다 | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다. <!-- style-exempt: task V 원문 인용 --> |

task 의 V 는 V1~V5 다섯이며 모두 배정했다(`out-of-scope` 없음).

## 5. 리스크·트레이드오프

- 리스크: 괄호 판정의 「가장 가까운 블록 요소」가 TASK-7 의 문단 구조에 걸려 있다. 요소가 `span` 이고 `p` 안이면 그 `p` 를 본다. `p` 자신이면 부모를 본다. 부모가 페이지 전체 `div` 면 블록 텍스트가 커져 `/\)\.\s*\./` 가 다른 곳의 우연한 일치를 잡을 수 있다. 대응: 블록을 못 찾을 때의 대체를 `parentElement` 로 두고 대조군 7번이 `p` 자신 갈래를 돌린다. 구현 뒤 거짓 실패가 나면 TASK-7 이 문단 구조를 맞추거나 S3 테스트 계획의 판정 범위를 고친다.
- 리스크: 고친 TC 의 스텁 위 red 사유가 TC 마다 다르다. 061 은 메시지 견주기이고 062·063 은 도우미 확인 (2) 다. 새 괄호 판정이 스텁 위에서 자기 힘으로 red 를 만들지는 않는다. 대응: `expectParenthesisControls()` 를 062 맨 앞에 두어 판정 함수 자체를 스텁과 무관하게 검증한다. 렌더 쪽 새 단언은 도우미 확인 통과 뒤 요소 수 단언으로 assertion 이 된다. 이 차이를 PR 사유 표에 적는다.
- 리스크: `UXDR_0004` 의 옛 값이 `integration_test` 지원 파일에 남는다(미결 사안). 대응: 새 도우미로 우회한다. 지원 파일이 고쳐지면 override 를 걷는다.
- 리스크: 정규식 리터럴 `/다\.\s*\(전자상거래법/` 가 `test/acceptance` 에 법 조항 낱말을 한 번 더 둔다. V5 `rg` 가 두 줄을 내므로 PR 본문에 한 줄 설명을 단다.
- 공용 심볼 fan-in: 앱·공용 export 를 바꾸지 않는다. 새 export 는 `support/legal-sentences.ts`·`support/current-version.ts` 의 시험 지원 심볼이고 쓰는 곳은 고친 TC 세 파일(061·062·063)이다(caller 3). 기존 `expectTimingClassification` 은 같은 파일들이 부르고 의미가 바뀌지 않는다. graphify skip 사유: 변경이 테스트 파일과 시험 지원 모듈뿐이고 worktree 에서 graphify MCP 가 막혀 있다. 탐색은 단일 파일 Read 와 파일별 Grep 으로 했다.
- 트레이드오프: 확정 문장이 테스트 안 상수와 `integration_test` 지원 파일 두 곳에 있게 된다(새 값과 옛 값). V5 가 `test/acceptance` 안 한 곳을 요구하고 지원 파일이 범위 밖이라 이중을 받아들인다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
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
| 1 | V2 부분 충족(061 몫) · widget legal-clause-sentence.test.tsx — 061 이 expectLegalClauseMessagesMatchConfirmed 의 AssertionError 로 red, 수집·import 오류 0 skip 0<br>V5 충족 · static `rg -n "전자상거래법\|refundClauseWithdrawalLimit" test/acceptance` (batch 1 몫: legal-sentences.ts 상수·061 기대값. 122줄 기대값은 batch 2) | skip: 변경이 시험 지원 모듈과 TC 파일뿐이고 worktree 에서 graphify MCP 가 막힘. 새 export 의 caller 는 061 하나 | 안 돌림: red-first 신규 단언이라 스텁에서 red 인 것이 판별자(061 이 Confirmed 도우미에서 AssertionError) | 테스트: legal-clause-sentence.test.tsx ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(이름 불변)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족(062 몫) · widget refund-policy-page.test.tsx — 062 이 도우미 확인 (2) 의 AssertionError 로 red, 앞선 expectParenthesisControls 는 통과, 수집·import 오류 0 skip 0<br>V3 충족 · widget refund-policy-page.test.tsx — 062 맨 앞 대조군 표 일곱 행이 기대와 같고(올바른 조각 통과·PR #84 꼴 실패·대조 (마) 갈래 1·2 실패·빈 입력 실패·공백 노드 통과·p 자신 통과) 렌더 결과에는 expectRenderedContrastE 가 최종 괄호 판정보다 먼저 돈다 | skip: 변경이 시험 지원 모듈과 TC 파일뿐이고 worktree 에서 graphify MCP 가 막힘. 새 export 의 caller 는 062 하나 | 안 돌림: 대조군 단언이 판정 함수의 변이(빈 입력 통과·공백 건너뛰기 누락)를 직접 무는 구조라 별도 되돌리기 생략. 062 는 스텁에서 red 가 판별자 | 테스트: refund-policy-page.test.tsx ← V2·V3 — 케이스 1개(062 수정) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(이름 불변)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족(063 몫) · widget terms-page.test.tsx — 063 이 도우미 확인 (2) 의 AssertionError 로 red, 괄호 판정과 대조 (마) 가 063 에 없음(terms-page.test.tsx 에서 `parenthesis`·`expectRenderedContrastE` 0건)<br>V4 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` → GATE_VERIFY_RESULT=green checks=5<br>V5 충족 · static `rg -n "전자상거래법\|refundClauseWithdrawalLimit" test/acceptance` — 확정 문장 글자는 legal-sentences.ts 29줄 한 곳, 정규식 리터럴 한 줄(current-version.ts), 나머지는 필드 이름·괄호 시작 글자 조각이고 옛 값 기대값 0건<br>V1 부분 · TC-ID 이름 앞머리를 바꾸지 않음(`it` 이름 불변). 55개 대조는 오케스트레이터 PR 본문 몫<br>V5(파일 범위) 확인은 오케스트레이터가 `git diff --name-only` 로 | skip: 변경이 시험 지원 모듈과 TC 파일뿐이고 worktree 에서 graphify MCP 가 막힘 | 안 돌림: 호출 교체와 주석만 바꿨고 관측이 안 바뀜 | 테스트: terms-page.test.tsx ← V2 — 케이스 1개(063 은 도우미 호출 교체) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (새 케이스 없음)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(이름 불변)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V3 충족 · widget refund-policy-page.test.tsx — 062 맨 앞 대조군 표 아홉 행이 기대와 같다(새 8·9 행은 (d)·(e) 정규식만 잡는 조각이고 둘 다 실패). 062 는 여전히 도우미 확인 (2) 의 AssertionError 로 red<br>V4 · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 재실행 | skip: 변경이 시험 지원 모듈 한 파일이고 worktree 에서 graphify MCP 가 막힘 | 안 돌림: 새 행 자체가 (d)·(e) 두 줄을 지우는 변이를 무는 대조다 | 테스트: refund-policy-page.test.tsx ← V3 — 케이스 1개(062 안 대조 행 2개 추가) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(이름 불변)<br>케이스 판단: 새 행 둘은 각각 (d)·(e) 의 변이 하나씩에 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서는 2026-10-22 재계획 판이다. 2026-10-21 판(TC-060~063 을 지금 판 본문·때 문장 판정으로 고침)과 2026-10-14 판(PR #73)은 epic root 에 머지돼 있고 그 도구를 이 판이 이어받는다.
- 이 task 가 머지되면 고친 둘(TC-061·062)은 TASK-7 머지 전까지 epic root 에서 red 다. 둘은 TASK-7 의 `tested-by` 에 있다. TC-063 은 관측이 바뀌지 않았고 도우미 호출과 대조 이름만 바뀐다.
- TC-063 에 괄호 판정이 없는 까닭: 이용약관 「유료 콘텐츠」 청약철회 제한 문장 뒤 괄호는 UXDR-0004 N절 상류 확인 요청(디자이너 몫)이 묻고 있다. 답으로 terms 문장이 바뀌면 S3 테스트 계획이 먼저 바뀌고 이 task 가 다시 열린다.
- 정리 거리(이 PR 이 하지 않는다): `UXDR_0004.refundClauseWithdrawalLimit` 를 확정 문장으로 고치면(TASK-0d) `confirmedClauseMessages` 의 override 를 걷고 `expectLegalClauseMessagesMatchUxdr` 로 되돌린다.
- 임시 탐침 파일을 만들지 않는다. 영향 파일 표의 다섯 경로 밖에 쓰지 않는다.
