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

# Impl: TASK-0b 테스트 계획 2026-10-22(Q-open-to-unlock-34·35·36) 판대로 약관 TC 다섯에 약관 판 단언과 문구 파일 두 개·`KR.ko.json` 판정을 더해 스텁 대상으로 assertion 실패하는지 확인한다

2026-10-22 Q-34·35·36 재계획 판입니다. 지난 판(TC-061·062 괄호 판정, PR #88)은 epic root 에 머지돼 있고 그 도구(`support/legal-sentences.ts`·`support/current-version.ts`)가 이미 있습니다. 이 판은 그 위에서 TC-027·060·061·062·063 다섯만 고칩니다. 나머지 TC 본문은 바꾸지 않습니다. 임시 탐침 파일은 쓰지 않고 테스트 안 대조군 단언으로 V3 표를 얻습니다.

## 판정 요약

- 만드는 것: 약관 문구 파일 둘과 `KR.ko.json` 을 읽어 판정하는 새 도우미 `test/acceptance/open-to-unlock/support/legal-files.ts`(경로 상수는 이 파일 한 곳)와 다섯 TC 머리의 `OPEN_STEP_LEGAL_EDITION === 'KR.ko'` 단언. TC-027 은 `open-step-terms.json` 꼴·값 판정을 전제에 더합니다. TC-061 은 `open-step-legal.json` 꼴·값 판정과 `KR.ko.json` 판정을 전제에 더합니다. 쓰기는 `test/acceptance/**` 와 이 문서뿐입니다.
- 지금 판정할 것:
  - P1 (착수 조건) 이 worktree 의 기준 커밋(`origin/epic/open-to-unlock`)에는 TASK-0a 스텁이 아직 없습니다. `legal-clause-messages.ts` 에 `OPEN_STEP_LEGAL_EDITION` export 가 없고 `apps/web/i18n/legal/open-step-legal.json` 파일도 없습니다(둘 다 읽어 확인했습니다). 입력 지시는 둘이 있다고 봤지만 실제로는 없습니다. task 3절이 말한 "없으면 import 가 타입 검사에서 깨지고 파일 읽기가 `ENOENT` 라 assertion 실패가 아니다" 상태 그대로입니다. 그래서 워커는 착수 때 두 가지를 먼저 확인합니다. 하나라도 없으면 코드를 쓰지 않고 `blocked` 로 돌립니다. 이 문서는 TASK-0a 가 epic root 에 머지된 뒤를 전제로 씁니다. TASK-0a 가 만들 값은 context/TASK-0a.md 시그니처대로 `'KR.ko'` 와 다섯 키를 바로 칸으로 둔 객체(값은 빈 문자열)입니다.
  - P2 TC-027·061 의 파일 판정 배치: task 2절 본문은 TC-027 전제에 `open-step-terms.json` 만 두고 TC-061 전제에 `open-step-legal.json` 과 `KR.ko.json` 을 둡니다. 작성 지시의 한 줄 요약("027·061 전제에 문구 파일 두 개")보다 task 본문 글자를 따랐습니다.
  - P3 `KR.ko.json` 에서 모은 문자열에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 이 1건 이상 있다는 V3 대조는 TASK-7 이 끝나도 참이어야 합니다. 이 판의 결정이 `KR.ko.json` 을 고치지 않는 것이라 참으로 남습니다. 나중에 누가 그 옛 문장을 `KR.ko.json` 에서 지우면 이 대조는 새 대조군으로 바꿔야 합니다.
- 남은 위험: TC-027·060·061·062·063 은 TASK-7 이 두 파일을 6절 꼴로 채우고 렌더 갈기·접힘 Key 를 넣기 전까지 epic root 에서 red 입니다(다섯 모두 TASK-7 `tested-by`). TC-061 은 스텁 상수와 `open-step-legal.json` 이 둘 다 빈 값이라 파일 값 판정 자체는 스텁에서 통과합니다. red 는 기존 `expectLegalClauseMessagesMatchConfirmed` 에서 납니다(4절). `verify_gate_mapping.py open-to-unlock TASK-0b` 는 `GATE_MAPPING=skipped` 를 냈습니다. task V 줄이 `V1 [static]:` 꼴이라 스크립트 형식 밖이기 때문입니다. 판정을 하지 않은 것이라 통과로 세지 않고 V1~V5 배정 누락 없음과 게이트 값 다섯 이내를 4절 표로 손으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TASK-0a 스텁(`OPEN_STEP_LEGAL_EDITION` export 와 `open-step-legal.json`)이 기준 커밋에 없다 | 오케스트레이터(TASK-0a 재실행·머지 순서) | TASK-0a 스텁이 epic root 에 머지된 뒤 이 task 를 착수한다. 안 되면 워커는 `blocked` 로 보고한다 |

## 1. 가정·전제

- A1: 정본은 TASK-0b 명세(2026-10-22 Q-34·35·36 판)와 `context/TASK-0b.md`(테스트 계획 sha256 `87aee799…` 사본)입니다. TC 번호·`verifies`·`oracle`·`baseline` 은 바뀌지 않았고 `authors` 55개도 그대로입니다. 고칠 자동 TC 는 027·060·061·062·063 다섯입니다.
- A2: QA 역할이라 `apps/web` 구현은 읽지 않았습니다. 읽은 것은 테스트 계획, `context/TASK-0a.md` 시그니처, 스텁 `legal-clause-messages.ts` 의 export, 데이터 파일 `open-step-terms.json`·`KR.ko.json` 의 머리, 기존 인수 테스트와 지원 파일뿐입니다. 쓰기는 `test/acceptance/open-to-unlock/**` 와 이 문서입니다. `apps/web/**`·`packages/**`·`scripts/**`·CI·`vitest.config.ts`·`integration_test/acceptance/open-to-unlock/support/**` 는 고치지 않습니다.
- A3: 머리 단언은 렌더 전에 둡니다. 렌더는 지금처럼 `'ko'` 로 합니다. 다른 나라·언어 약관 판 TC 는 더하지 않습니다.
- A4: 경로 상수는 `import.meta.url` 기준 상대 URL(`../../../../apps/web/i18n/legal/`)로 저장소 뿌리를 구합니다. `support/` 가 저장소 뿌리에서 네 단계 아래라서(`test/acceptance/open-to-unlock/support`) cwd 에 기대지 않습니다. 읽기는 `node:fs` 의 `readFileSync` 입니다. 이 도우미는 페이지 모듈을 가져오지 않아 TC-027·061 파일도 안전하게 씁니다.
- A5: `KR.ko.json` 판정이 보는 문장 일곱은 `confirmedClauseMessages()`(`legal-sentences.ts`)의 네 칸과 `UXDR_0002` 약관 문장 1·2·3 입니다. 네 칸은 `refundClauseOpenTiming`·`refundClauseWithdrawalLimit`(괄호 확정 문장)·`termsClauseContentKind`·`termsClauseWithdrawalLimit` 입니다. 문장 셋은 `termsClauseOpenStart`·`termsClauseRefundWindow`·`termsClauseTocPreview` 입니다. 글자는 brief.md 5.7·5.9 와 같고 새 상수를 만들지 않고 기존 상수를 씁니다. `refundWindowPhrase` 는 task 가 보라고 하지 않아 제외합니다.
- A6: 문자열 모으기는 순수 함수 `collectStrings(value)`(문자열이면 자기 자신을 내고 배열·객체면 값마다 재귀)로 만듭니다. 키 찾기는 `findKeysDeep(value, names)` 로 만듭니다. 판정은 `krKoFailures(parsed)` 가 실패 항목 배열을 돌려주는 순수 함수라 손으로 짠 조각에도 그대로 돌립니다.
- A7: 새 화면을 띄우는 task 가 아닙니다. UI task 아님. 디자인 명세 표 없음.

## 2. 영향 파일

실재를 Read 또는 Glob 으로 확인했습니다. 변경 종류가 신규인 파일은 이 PR 이 만듭니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/open-to-unlock/support/legal-files.ts` | 신규 | 두 문구 파일과 `KR.ko.json` 경로 상수(한 곳)와 `readJson`·`collectStrings`·`findKeysDeep`·`expectTermsFile`·`expectLegalFile`·`expectKrKoUntouched`·`krKoFailures`·`expectKrKoControls` | read |
| `test/acceptance/open-to-unlock/terms-section.test.tsx` | 수정 | TC-027 머리 단언과 `expectTermsFile()` 호출 | read |
| `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | 수정 | TC-061 머리 단언과 `expectLegalFile()`·`expectKrKoControls()`·`expectKrKoUntouched()` 호출 | read |
| `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` | 수정 | TC-060·062 머리 단언 | read |
| `test/acceptance/open-to-unlock/terms-page.test.tsx` | 수정 | TC-063 머리 단언 | read |
| `.planning/epics/open-to-unlock/impl/TASK-0b.md` | 수정 | 이 문서 | read |

읽기만 하는 파일(고치지 않음): `apps/web/components/open-step/legal-clause-messages.ts`(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 는 있고 `OPEN_STEP_LEGAL_EDITION` 은 P1 의 TASK-0a 가 더한 뒤에 생긴다), `apps/web/components/open-step/terms-messages.ts`(`OPEN_STEP_TERMS_MESSAGES_KO`), `apps/web/i18n/legal/open-step-terms.json`(지금 맨 위 키 `ko` 하나), `apps/web/i18n/legal/open-step-legal.json`(P1 의 TASK-0a 가 만든 뒤), `apps/web/i18n/legal/KR.ko.json`(맨 위가 배열), `support/legal-sentences.ts`·`support/current-version.ts`·`support/widget-shared.ts`·`support/shared.ts`.

graphify skip 사유: 신규 파일과 테스트 파일 수정뿐이고 공용 export 를 고치지 않으며 worktree 에서 graphify MCP 가 막혀 있습니다. `legal-files.ts` 의 새 export 는 이 PR 의 테스트 파일 둘만 부릅니다.

**손대지 말 것**: 관측이 바뀌지 않은 TC 50개 본문. TC-060·062·063 의 판정과 대조 (가)~(마)(머리 단언 한 줄 말고). device_manual TC. `integration_test/acceptance/open-to-unlock/support/**`(TASK-0d 소유). `support/legal-sentences.ts`·`support/current-version.ts` 의 기존 export(새 도우미를 별도 파일로 둬서 기존 호출자를 건드리지 않는다). `apps/web/**`·`scripts/**`·`packages/**`·CI·`vitest.config.ts`. 다른 task 구현 문서.

## 3. Commit 로드맵

두 batch 입니다. 둘 다 파일 5개와 200줄 아래입니다. 커밋 메시지는 한글이고 끝에 `Refs: TASK-open-to-unlock-0b` 줄을 둡니다(Co-Authored-By 줄 포함).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 약관 문구 파일과 KR.ko.json 판정 도우미를 더하고 TC-027·061 전제에 건다 | `test/acceptance/open-to-unlock/support/legal-files.ts`(신규), `test/acceptance/open-to-unlock/terms-section.test.tsx`, `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | `corepack pnpm test test/acceptance/open-to-unlock/terms-section.test.tsx test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` 에서 TC-027·061 이 assertion 으로 실패한다. `expectKrKoControls()` 의 대조 단언은 통과하고 V3 표를 출력한다. 새 테스트 파일은 없다(도우미는 위 TC 안에서 돈다) |
| 2 | TC-060·062·063 머리에 약관 판 단언을 더한다 | `test/acceptance/open-to-unlock/refund-policy-page.test.tsx`, `test/acceptance/open-to-unlock/terms-page.test.tsx` | `corepack pnpm test test/acceptance integration_test/acceptance` 전체로 V2 표를 만든다. 다섯 모두 assertion 실패이고 나머지는 기준과 같은 결과다 |

커밋 메시지 초안:

- batch 1: `test: 약관 문구 파일 둘과 KR.ko.json 판정을 TC-027·061 전제에 더한다` 와 `Refs: TASK-open-to-unlock-0b`
- batch 2: `test: TC-060·062·063 머리에 약관 판(KR.ko) 단언을 더한다` 와 `Refs: TASK-open-to-unlock-0b`

batch 1 상세:

- `legal-files.ts` 상수는 `LEGAL_DIR = fileURLToPath(new URL("../../../../apps/web/i18n/legal/", import.meta.url))` 와 이를 이은 `TERMS_FILE`(`open-step-terms.json`)·`LEGAL_FILE`(`open-step-legal.json`)·`KR_KO_FILE`(`KR.ko.json`)입니다. 모듈 맨 위에서 파일을 읽지 않습니다. 읽기는 `expect*` 함수 안에서만 합니다(스텁이 없을 때 수집 오류가 나지 않게 하려는 것입니다).
- `expectTermsFile()` 은 파일을 `JSON.parse` 합니다. `Array.isArray` 가 거짓이고 `typeof` 가 `object` 이며 `null` 이 아니어야 합니다. `Object.keys(value).sort()` 가 `["clauseOpenStart","clauseRefundWindow","clauseTocPreview","heading"]` 와 같아야 합니다. `value` 가 `OPEN_STEP_TERMS_MESSAGES_KO` 와 `toStrictEqual` 이어야 합니다. 단언 메시지에 파일 이름과 실제 맨 위 키를 적습니다.
- `expectLegalFile()` 은 같은 꼴로 `open-step-legal.json` 을 봅니다. 키는 다섯(`refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase`)이고 값은 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 와 `toStrictEqual` 입니다.
- `krKoFailures(parsed)` 는 세 가지를 봅니다. (a) 맨 위가 배열이 아니면 항목을 쌓습니다. (b) `collectStrings(parsed)` 의 어느 문자열이 문장 일곱 중 하나를 부분 문자열로 담으면 문장마다 항목을 쌓습니다. (c) `findKeysDeep(parsed, ["openStepTerms","openStepLegal"])` 가 비지 않으면 항목을 쌓습니다. 빈 배열이 통과입니다.
- `expectKrKoControls()` 가 V3 근거를 얻는 대조군입니다. `expectKrKoUntouched()` 보다 먼저 부릅니다. (1) 실제 `KR.ko.json` 에서 모은 문자열 수가 0 보다 큽니다. (2) 그 목록에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 을 부분 문자열로 담은 항목이 1건 이상입니다. (3) 손으로 짠 `[{ "a": [{ "b": <UXDR-0004 고친 문장 하나> }] }]` 에서 `krKoFailures` 가 비지 않습니다(깊이 모으기가 빈 목록으로 거짓 통과하지 않습니다). (4) `{"x":[{"openStepTerms":{}}]}` 조각에서 키 찾기가 비지 않습니다. (5) 맨 위가 객체인 조각 `{}` 에서 배열 판정이 항목을 냅니다. (6) 깨끗한 조각 `[{"a":["가"]}]` 은 통과합니다. 결과를 `console.log` 표로 내서 PR 본문 표로 옮깁니다(지난 판 `expectParenthesisControls` 와 같은 방식).
- `expectKrKoUntouched()` 는 실제 `KR.ko.json` 에 `krKoFailures` 를 돌려 `toEqual([])` 를 단언합니다.
- TC-027 은 첫 줄에 `expect(OPEN_STEP_LEGAL_EDITION, "약관 판").toBe("KR.ko")` 를 두고 다음 줄에 `expectTermsFile()` 을 부른 뒤 기존 본문이 이어집니다. TC-061 은 첫 줄에 같은 머리 단언을 두고 다음에 `expectLegalFile()`·`expectKrKoControls()`·`expectKrKoUntouched()` 를 부른 뒤 기존 본문이 이어집니다.
- 머리 단언 한 줄은 V5 의 "각 테스트 파일에 머리 단언" 을 글자로 만족시키려고 도우미 안에 감추지 않고 테스트 파일에 직접 둡니다. 상수는 `@/components/open-step/legal-clause-messages` 에서 받습니다.

batch 2 상세: `refund-policy-page.test.tsx` 의 TC-060·062 와 `terms-page.test.tsx` 의 TC-063 첫 줄에 같은 머리 단언 한 줄과 import 를 더합니다. 그 밖의 줄은 바꾸지 않습니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | static | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 를 두 batch 뒤에 돌려 frontmatter `authors` 55개와 비교한다. 이 PR 은 TC 이름 문자열의 앞머리를 바꾸지 않는다 | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절 oracle 과 같다). |
| V2 (widget) | 2 | widget | `corepack pnpm test test/acceptance` 에서 TC-027·060·061·062·063 이 assertion 실패(`AssertionError`·`expect` 불일치)임을 vitest 출력과 TC 별 표로 확인한다. 나머지 widget TC 는 기준과 같다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 고친 다섯(TC-open-to-unlock-027·060·061·062·063)은 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 파일 읽기 `ENOENT`·`SyntaxError` 로 끝나는 것은 assertion 실패가 아니다. 나머지 TC 는 이 웨이브 기준 커밋에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고 기준에서 red 거나 없던 것은 이 PR 에서 assertion 실패여야 한다. 처음부터 green 이어도 되는 TC 는 승인된 테스트 계획(S3 승인본, `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 고친 TC 가 `baseline: green` 없이 스텁·지금 epic root 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다. |
| V2 (integration) | 2 | integration | 같은 명령의 `integration_test/acceptance` 쪽이다. 이 PR 은 integration TC 를 고치지 않으므로 기준 커밋과 같은 결과(import·수집 오류 0, skip 0, 유지 TC green)임을 같은 표에 적는다 | (V2 문구 위와 같다) |
| V3 | 1 | widget | `expectKrKoControls()` 가 TC-061 안에서 돌아 `KR.ko.json` 에서 모은 문자열 수(0 보다 큼)와 옛 문장 `[0]` 1건 이상과 손으로 짠 `[{ "a": [{ "b": <고친 문장> }] }]` 의 판정 실패를 표로 출력한다. 두 문구 파일 판정이 지금 epic root 값에서 어느 단언으로 실패하는지도 표에 적는다. TC-027 은 `open-step-terms.json` 맨 위 키가 `ko` 하나라 키 집합 단언에서 실패한다. TC-061 은 스텁에서 `open-step-legal.json` 빈 값 다섯과 스텁 상수가 서로 같아 파일 값 판정은 통과하고 기존 `expectLegalClauseMessagesMatchConfirmed` 에서 실패한다. 실제 결과는 워커가 출력에서 옮긴다 | `KR.ko.json` 판정의 문자열 모으기가 빈 목록으로 거짓 통과하지 않는다는 근거를 PR 본문 표에 적는다. 같은 모으기 함수로 `KR.ko.json` 에서 모은 문자열 수(0 보다 큼)와, 그 목록에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 이 부분 문자열로 1건 이상 있다는 결과(지금 판 601행·`previous` 660행에 있다), 손으로 짠 `[{ "a": [{ "b": "<UXDR-0004 고친 문장 하나>" }] }]` 조각에서 판정이 실패한다는 결과를 적는다. 두 문구 파일 판정도 같은 표에 지금 epic root 값(`open-step-terms.json` 은 맨 위 키 `ko` 하나, `open-step-legal.json` 은 빈 값 다섯)에서 어느 단언이 실패하는지 적는다. |
| V4 | 2 | static | 두 batch 뒤 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돌린다. 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 래퍼 하나로만 돈다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. |
| V5 | 2 | static | `rg -n "OPEN_STEP_LEGAL_EDITION\|open-step-terms\.json\|open-step-legal\.json\|KR\.ko\.json" test/acceptance/open-to-unlock` 출력에서 머리 단언이 다섯 TC 가 든 파일 넷에 있고 세 경로 상수가 `support/legal-files.ts` 한 곳에만 있음을 확인한다. `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 허용 경로 밖을 담지 않는다 | `rg -n "OPEN_STEP_LEGAL_EDITION\|open-step-terms\.json\|open-step-legal\.json\|KR\.ko\.json" test/acceptance/open-to-unlock` 결과를 PR 본문에 싣고 다섯 TC 가 든 각 테스트 파일에 머리 단언이 있으며 두 문구 파일·`KR.ko.json` 경로 상수가 한 곳에만 있다. `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 밖의 경로를 담지 않고 세션이 Product 저장소에 쓴 파일이 0개다. |

모두 기계로 받는 검증이라 수동 행은 없습니다. V2·V3 의 red 는 기준에서 실패하는 것이 정상이라는 뜻이며 워커가 실제 실행 결과를 6절 `V 대조` 에 적습니다.

예상 red 원인(워커가 실제 출력과 대조): TC-027 은 `expectTermsFile()` 키 집합 단언(`ko` 한 겹). TC-061 은 `expectLegalClauseMessagesMatchConfirmed` 의 `toEqual`(빈 문자열 대 확정 문장). TC-060·062·063 은 지난 판과 같은 자리의 기존 assertion(접힘 Key·고친 문장·메시지 상수 대조). 머리 단언은 TASK-0a 머지 뒤에는 통과합니다.

## 5. 리스크·트레이드오프

- 리스크: P1 이 풀리지 않은 채 착수하면 `OPEN_STEP_LEGAL_EDITION` 이 `undefined` 라 다섯이 머리 단언에서 모두 실패합니다. 겉으로는 assertion 실패지만 TASK-0a 가 먼저 있어야 하는 이유(ENOENT·타입 오류 방지)를 어기고 TASK-7 이 풀 red 도 아닙니다.
  - 대응: 워커는 착수 때 `OPEN_STEP_LEGAL_EDITION` export 와 `open-step-legal.json` 실재를 먼저 확인하고 없으면 `blocked` 로 돌립니다. 완료 보고에 두 확인 결과를 적습니다.
- 리스크: `legal-files.ts` 가 모듈 맨 위에서 파일을 읽으면 스텁이 없을 때 파일 수집이 깨져 V2 의 "수집 오류 0건" 을 어깁니다.
  - 대응: 읽기는 `expect*` 함수 안에서만 합니다(3절 batch 1 상세).
- 리스크: `KR.ko.json` 부분 문자열 판정은 TASK-7 이 렌더 때 갈지 않고 JSON 을 고치는 실수를 잡는 용도입니다. 문장 일곱과 우연히 같은 글이 `KR.ko.json` 의 다른 문서에 있으면 거짓 실패가 납니다.
  - 대응: 지금 `KR.ko.json` 에는 새 문구가 없습니다(context/TASK-0a.md 4절 확인). 거짓 실패가 나면 단언 메시지가 어느 문장이 몇 번째 문자열에 걸렸는지 적습니다.
- 리스크: TC-061 의 파일 값 판정(상수와 `toStrictEqual`)은 스텁(빈 값 대 빈 값)에서 통과합니다.
  - 대응: red 는 기존 확정 문장 대조가 맡습니다. 파일 값 판정은 TASK-7 이 파일과 상수를 어긋나게 채우는 실수를 TASK-7 뒤에 잡습니다. TC 전체는 실패하므로 task V2 의 assertion 실패 요구는 지켜집니다.
- 리스크: 옛 문장 `[0]` 이 `KR.ko.json` 에 있다는 V3 대조(P3)가 이후 약관 개정으로 깨질 수 있습니다.
  - 대응: 판정 요약 P3 에 적었습니다. 깨지면 새 대조군으로 바꿉니다.
- 트레이드오프: 경로 상수와 판정 함수를 `legal-sentences.ts` 에 넣지 않고 새 파일로 뺀 것은 기존 export 의 호출자(TC 파일 셋)를 건드리지 않으려는 선택입니다. 파일이 하나 늘지만 batch 가 5개 파일 안입니다.
- fan-in: 공용 심볼 수정은 없습니다. 신규 export 는 이 PR 의 TC 파일 둘만 부릅니다. graphify skip 사유는 2절에 적었습니다.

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
| 1 | | | | |
| 2 | | | | |

## N. Notes

- 2026-10-22 Q-34·35·36 판으로 다시 썼습니다. 지난 판(TC-061·062 괄호 판정, 확정 문장 상수 한 곳, `expectLegalClauseMessagesMatchConfirmed` 우회)은 epic root PR #88 에 머지돼 있어 이 판은 그 위에 얹습니다.
- 임시 탐침 파일은 쓰지 않습니다. 워커가 V3 확인용으로 커밋하지 않을 임시 파일을 만들면 `git add` 한 뒤 `git rm -f` 로 지우고 커밋 목록에 남기지 않습니다.
- 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 래퍼 하나로만 돕니다. 인수 테스트 red 확인은 `corepack pnpm test test/acceptance integration_test/acceptance` 로 따로 봅니다.
