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
  - P1 (cut base) TASK-0a 새 판 스텁(`OPEN_STEP_LEGAL_EDITION` export 와 `open-step-legal.json`)은 `origin/epic/open-to-unlock` 에 아직 없고 TASK-0a 브랜치 `feat/open-to-unlock-TASK-0a-r4`(PR #90, 열림)에만 있습니다. 미머지 선행이 그 하나라서 워커 규칙대로 이 브랜치를 그 끝(`87bd5f3`)에서 잘랐습니다. PR base 는 epic root 입니다. PR #90 이 머지되기 전까지는 PR diff 에 TASK-0a 변경이 함께 보입니다. 머지되면 이 task 변경만 남습니다. V5 의 `git diff --name-only origin/epic/open-to-unlock...HEAD` 판정도 PR #90 머지 뒤에 맞습니다. 그 전에는 `origin/feat/open-to-unlock-TASK-0a-r4...HEAD` 로 봅니다.
  - P2 TC-027·061 의 파일 판정 배치: task 2절 본문은 TC-027 전제에 `open-step-terms.json` 만 두고 TC-061 전제에 `open-step-legal.json` 과 `KR.ko.json` 을 둡니다. 그 글자대로 둡니다.
  - P3 `KR.ko.json` 에서 모은 문자열에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 이 1건 이상 있다는 V3 대조는 TASK-7 이 끝나도 참이어야 합니다. 이 판의 결정이 `KR.ko.json` 을 고치지 않는 것이라 참으로 남습니다. 나중에 누가 그 옛 문장을 `KR.ko.json` 에서 지우면 이 대조는 새 대조군으로 바꿔야 합니다.
- 남은 위험: TC-027·060·061·062·063 은 TASK-7 이 두 파일을 6절 꼴로 채우고 렌더 갈기·접힘 Key 를 넣기 전까지 epic root 에서 red 입니다(다섯 모두 TASK-7 `tested-by`). TC-061 은 스텁 상수와 `open-step-legal.json` 이 둘 다 빈 값이라 파일 값 판정 자체는 스텁에서 통과합니다. red 는 기존 `expectLegalClauseMessagesMatchConfirmed` 에서 납니다(4절). `verify_gate_mapping.py open-to-unlock TASK-0b` 는 `GATE_MAPPING=skipped` 를 냈습니다. task V 줄이 `V1 [static]:` 꼴이라 스크립트 형식 밖이기 때문입니다. 판정을 하지 않은 것이라 통과로 세지 않고 V1~V5 배정 누락 없음과 게이트 값 다섯 이내를 4절 표로 손으로 확인했습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | | |

## 1. 가정·전제

- A1: 정본은 TASK-0b 명세(2026-10-22 Q-34·35·36 판)와 `context/TASK-0b.md`(테스트 계획 sha256 `87aee799…` 사본)입니다. TC 번호·`verifies`·`oracle`·`baseline` 은 바뀌지 않았고 `authors` 55개도 그대로입니다. 고칠 자동 TC 는 027·060·061·062·063 다섯입니다.
- A2: QA 역할이라 `apps/web` 구현은 읽지 않았습니다. 읽은 것은 테스트 계획, `context/TASK-0a.md` 시그니처, 스텁 `legal-clause-messages.ts` 의 export, 데이터 파일 `open-step-terms.json`·`open-step-legal.json`·`KR.ko.json` 의 머리, 기존 인수 테스트와 지원 파일뿐입니다. 쓰기는 `test/acceptance/open-to-unlock/**` 와 이 문서입니다. `apps/web/**`·`packages/**`·`scripts/**`·CI·`vitest.config.ts`·`integration_test/acceptance/open-to-unlock/support/**` 는 고치지 않습니다.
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

읽기만 하는 파일(고치지 않음): `apps/web/components/open-step/legal-clause-messages.ts`(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`·`OPEN_STEP_LEGAL_EDITION`), `apps/web/components/open-step/terms-messages.ts`(`OPEN_STEP_TERMS_MESSAGES_KO`), `apps/web/i18n/legal/open-step-terms.json`(지금 맨 위 키 `ko` 하나), `apps/web/i18n/legal/open-step-legal.json`(TASK-0a 스텁, 빈 값 다섯), `apps/web/i18n/legal/KR.ko.json`(맨 위가 배열), `support/legal-sentences.ts`·`support/current-version.ts`·`support/widget-shared.ts`·`support/shared.ts`.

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

- `legal-files.ts` 상수는 `LEGAL_DIR = fileURLToPath(new URL("../../../../apps/web/i18n/legal/", import.meta.url))` 와 이를 이은 `TERMS_FILE`(`open-step-terms.json`)·`LEGAL_FILE`(`open-step-legal.json`)·`KR_KO_FILE`(`KR.ko.json`)입니다. 모듈 맨 위에서 파일을 읽지 않습니다. 읽기는 `expect*` 함수 안에서만 합니다.
- `expectTermsFile()` 은 파일을 `JSON.parse` 합니다. `Array.isArray` 가 거짓이고 `typeof` 가 `object` 이며 `null` 이 아니어야 합니다. `Object.keys(value).sort()` 가 `["clauseOpenStart","clauseRefundWindow","clauseTocPreview","heading"]` 와 같아야 합니다. `value` 가 `OPEN_STEP_TERMS_MESSAGES_KO` 와 `toStrictEqual` 이어야 합니다. 단언 메시지에 파일 이름과 실제 맨 위 키를 적습니다.
- `expectLegalFile()` 은 같은 꼴로 `open-step-legal.json` 을 봅니다. 키는 다섯(`refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase`)이고 값은 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 와 `toStrictEqual` 입니다.
- `krKoFailures(parsed)` 는 세 가지를 봅니다. (a) 맨 위가 배열이 아니면 항목을 쌓습니다. (b) `collectStrings(parsed)` 의 어느 문자열이 문장 일곱 중 하나를 부분 문자열로 담으면 문장마다 항목을 쌓습니다. (c) `findKeysDeep(parsed, ["openStepTerms","openStepLegal"])` 가 비지 않으면 항목을 쌓습니다. 빈 배열이 통과입니다.
- `expectKrKoControls()` 가 V3 근거를 얻는 대조군입니다. `expectKrKoUntouched()` 보다 먼저 부릅니다. (1) 실제 `KR.ko.json` 에서 모은 문자열 수가 0 보다 큽니다. (2) 그 목록에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 을 부분 문자열로 담은 항목이 1건 이상입니다. (3) 손으로 짠 `[{ "a": [{ "b": <UXDR-0004 고친 문장 하나> }] }]` 에서 `krKoFailures` 가 비지 않습니다. (4) `{"x":[{"openStepTerms":{}}]}` 조각에서 키 찾기가 비지 않습니다. (5) 맨 위가 객체인 조각 `{}` 에서 배열 판정이 항목을 냅니다. (6) 깨끗한 조각 `[{"a":["가"]}]` 은 통과합니다. 결과를 `console.log` 표로 내서 PR 본문 표로 옮깁니다(지난 판 `expectParenthesisControls` 와 같은 방식).
- `expectKrKoUntouched()` 는 실제 `KR.ko.json` 에 `krKoFailures` 를 돌려 `toEqual([])` 를 단언합니다.
- TC-027 은 첫 줄에 `expect(OPEN_STEP_LEGAL_EDITION, "약관 판").toBe("KR.ko")` 를 두고 다음 줄에 `expectTermsFile()` 을 부른 뒤 기존 본문이 이어집니다. TC-061 은 첫 줄에 같은 머리 단언을 두고 다음에 `expectLegalFile()`·`expectKrKoControls()`·`expectKrKoUntouched()` 를 부른 뒤 기존 본문이 이어집니다.
- 머리 단언 한 줄은 V5 의 "각 테스트 파일에 머리 단언" 을 글자로 만족시키려고 도우미 안에 감추지 않고 테스트 파일에 직접 둡니다. 상수는 `@/components/open-step/legal-clause-messages` 에서 받습니다.

batch 2 상세: `refund-policy-page.test.tsx` 의 TC-060·062 와 `terms-page.test.tsx` 의 TC-063 첫 줄에 같은 머리 단언 한 줄과 import 를 더합니다. 그 밖의 줄은 바꾸지 않습니다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | static | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 를 두 batch 뒤에 돌려 frontmatter `authors` 55개와 비교한다. 이 PR 은 TC 이름 문자열의 앞머리를 바꾸지 않는다 | 출력이 `authors` 55개와 정확히 같다(빠짐 0, 남는 것 0) |
| V2 (widget) | 2 | widget | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-027·060·061·062·063 이 assertion 실패(`AssertionError`·`expect` 불일치)임을 vitest 출력과 TC 별 표로 확인한다. 나머지 widget TC 는 기준과 같다 | import·수집 오류 0, skip 0, 고친 다섯 모두 assertion 실패, 나머지 기준과 같음. vitest 요약과 TC 별 표가 PR 본문에 있다 |
| V2 (integration) | 2 | integration | 같은 명령의 `integration_test/acceptance` 쪽이다. 이 PR 은 integration TC 를 고치지 않으므로 기준 커밋과 같은 결과임을 같은 표에 적는다 | (V2 와 같다) |
| V3 | 1 | widget | `expectKrKoControls()` 가 TC-061 안에서 돌아 모은 문자열 수·옛 문장 `[0]` 1건 이상·손으로 짠 조각 판정 실패를 표로 출력한다. 두 문구 파일 판정이 지금 값에서 어느 단언으로 실패하는지도 표에 적는다 | PR 본문 표에 세 결과와 두 파일 판정 결과가 있다 |
| V4 | 2 | static | 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0a-r4` 래퍼 하나로만 돈다(install·acceptance 뺀 test·typecheck·lint·build) | 다섯 명령이 모두 종료 코드 0, acceptance 경로가 실행 목록에 0개 |
| V5 | 2 | static | `rg -n "OPEN_STEP_LEGAL_EDITION\|open-step-terms\.json\|open-step-legal\.json\|KR\.ko\.json" test/acceptance/open-to-unlock` 출력과 `git diff --name-only` 로 허용 경로를 본다(P1: PR #90 머지 전에는 `origin/feat/open-to-unlock-TASK-0a-r4...HEAD`) | 머리 단언이 파일 넷에 있고 세 경로 상수가 한 곳에만 있으며 diff 가 허용 경로 안이다 |

모두 기계로 받는 검증이라 수동 행은 없습니다.

예상 red 원인(워커가 실제 출력과 대조): TC-027 은 `expectTermsFile()` 키 집합 단언(`ko` 한 겹). TC-061 은 `expectLegalClauseMessagesMatchConfirmed` 의 `toEqual`(빈 문자열 대 확정 문장). TC-060·062·063 은 지난 판과 같은 자리의 기존 assertion(접힘 Key·고친 문장·메시지 상수 대조). 머리 단언은 TASK-0a 스텁 위라 통과합니다.

## 5. 리스크·트레이드오프

- 리스크: `legal-files.ts` 가 모듈 맨 위에서 파일을 읽으면 파일 수집이 깨질 수 있습니다.
  - 대응: 읽기는 `expect*` 함수 안에서만 합니다.
- 리스크: `KR.ko.json` 부분 문자열 판정에서 문장 일곱과 우연히 같은 글이 다른 문서에 있으면 거짓 실패가 납니다.
  - 대응: 지금 `KR.ko.json` 에는 새 문구가 없습니다(context/TASK-0a.md 4절). 단언 메시지가 어느 문장이 몇 번째 문자열에 걸렸는지 적습니다.
- 리스크: TC-061 의 파일 값 판정은 스텁(빈 값 대 빈 값)에서 통과합니다.
  - 대응: red 는 기존 확정 문장 대조가 맡습니다. 파일 값 판정은 TASK-7 이 파일과 상수를 어긋나게 채우는 실수를 TASK-7 뒤에 잡습니다.
- 리스크: 옛 문장 `[0]` 대조(P3)가 이후 약관 개정으로 깨질 수 있습니다.
  - 대응: 판정 요약 P3 에 적었습니다.
- 트레이드오프: 경로 상수와 판정 함수를 새 파일로 뺀 것은 기존 export 의 호출자를 건드리지 않으려는 선택입니다.
- fan-in: 공용 심볼 수정은 없습니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다 — 비어 있다는 것 자체가 미실행 신호다.
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:` 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · widget test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx (TC-061 안 expectKrKoControls). 대조군 표: KR.ko.json 문자열 350건 · 옛 문장 [0] 담은 문자열 2건 · 손으로 짠 중첩 조각 실패 1건 · 새 키 찾기 1경로 · 맨 위 객체 조각 실패 1건 · 깨끗한 조각 실패 0건. 두 파일 판정: open-step-terms.json 은 맨 위 키 단언(`['ko']` 대 네 키)에서 실패(TC-027), open-step-legal.json 은 꼴·값 판정이 스텁 빈 값끼리라 통과하고 TC-061 은 기존 expectLegalClauseMessagesMatchConfirmed 의 toEqual 에서 실패, KR.ko.json 판정은 통과 | skip: 신규 테스트 도우미와 테스트 파일 수정뿐이고 앱 export 를 바꾸지 않음. legal-files.ts 의 새 export 는 TC-027·061 두 파일만 부름 | 안 돌림: 이 batch 는 테스트만 더하고 구현 코드가 없어 되돌릴 수정이 없음. 대신 판별자는 대조군 표(손으로 짠 조각 판정이 실패를 내는지)와 스텁 대상 assertion 실패로 확인 | 테스트: test/acceptance/open-to-unlock/support/legal-files.ts 와 terms-section.test.tsx·legal-clause-sentence.test.tsx ← V3·V5 — 기존 TC 2개의 전제에 머리 단언과 파일 판정을 더함(새 케이스 0개). null 빈값 1(KR.ko.json 새 문구·새 키 부재)·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(TC-027·061 제목은 바꾸지 않음)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static: 테스트 파일 TC-ID 고유값 55개(test/acceptance 18 + integration_test/acceptance 37)이고 이름 앞머리는 바꾸지 않음. V2 충족 · widget: 인수 테스트 요약 6 failed 파일 · 7 failed · 194 passed · 201 tests 로 기준과 같고 고친 다섯(027·060·061·062·063)은 모두 AssertionError. skip 0 · 수집 오류 0. 나머지는 기준과 같음(기준의 실패 2건은 support-ux-copy·support-ux-registry env 테스트). V2 integration 은 이 PR 이 건드리지 않아 기준과 같음. V5 충족 · static: 머리 단언 파일 넷(027·060/062·061·063)에 있고 경로 상수는 legal-files.ts 한 곳. V4 는 게이트 래퍼 결과로 아래 N 에 적음 | skip: 테스트 파일 수정뿐이고 앱 export 변경 없음 | 안 돌림: 구현 코드 변경 없는 테스트 batch. 머리 단언은 스텁 값(KR.ko)에서 통과하고 red 는 기존 단언이 냄 | 테스트: refund-policy-page.test.tsx·terms-page.test.tsx ← V2·V5 — 기존 TC 3개 머리에 단언 한 줄씩(새 케이스 0개). 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(약관 판 상수 일치 확인이라 결함 종류 밖. V5 가 글자로 요구)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 2026-10-22 Q-34·35·36 판으로 다시 썼습니다. 지난 판은 epic root PR #88 에 머지돼 있어 이 판은 그 위에 얹습니다.
- cut base 는 TASK-0a 브랜치 끝 `87bd5f3`(PR #90)입니다. 처음 epic root 에서 자른 worktree 에서는 스텁이 없어 그 브랜치로 옮겼습니다.
- 임시 탐침 파일은 쓰지 않습니다. 쓰게 되면 `git add` 한 뒤 `git rm -f` 로 지웁니다.
- 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0a-r4` 래퍼 하나로만 돕니다. 인수 테스트 red 확인은 `corepack pnpm test test/acceptance integration_test/acceptance` 로 따로 봅니다.
