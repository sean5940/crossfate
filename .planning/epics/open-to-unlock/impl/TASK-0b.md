<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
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

# Impl: TASK-0b 테스트 계획 2026-10-21 판대로 약관 TC 넷(060~063)을 지금 판 본문·때 문장 판정으로 고쳐 스텁 대상으로 assertion 실패하는지 확인한다

2026-10-21 재계획 판이다. 2026-10-14 판(PR #73, TC 55개 작성)은 epic root 에 머지돼 있다. 이 판은 그 위에서 TC-open-to-unlock-060~063 네 개만 다시 쓴다. 나머지 51개 TC 본문은 건드리지 않는다.

## 판정 요약

- 만드는 것: 약관 TC 넷(060·061·062·063)을 테스트 계획 새 판 글자대로 고친다. 지금 판 본문 글(`currentVersionBodyText`)로 판정한다. 판정 앞에 도우미 확인 셋·접힘 자리 확인·때 문장 분류 단언·대조를 둔다. 판정 도구는 새 지원 모듈 둘(`support/legal-sentences.ts`, `support/current-version.ts`)에 담는다. 쓰기는 `test/acceptance/**` 와 이 문서뿐이다.
- 지금 판정할 것: 아래 셋은 테스트 계획 글자와 다르게 읽은 곳이라 원문 위치와 함께 올린다.
  - D1 대조 넷과 접힘 대조의 "실패/통과"를 절대값이 아니라 덧붙이기 전 대비 증분으로 읽는다(계획 원문 TC-062 대조 (나) "이 판정이 그대로 통과한다", TC-060 "그대로 통과함"). 스텁 위에서는 페이지에 접힘 Key 가 없어 `previous` 의 옛 문장이 지금 판 본문 글에 섞인다. 절대값으로 읽으면 (나)·(라) 가 늘 실패해 V3 표((가)(다) 실패 (나)(라) 통과)를 낼 수 없다. TASK-7 이 접힘 Key 를 달아 페이지가 깨끗해지면 두 읽기는 같은 결과다. 진짜 페이지의 최종 판정은 절대값(실패 0건)으로 단언한다.
  - D2 새 패턴 두 상수(`LEGAL_TIMING_PATTERNS`·`TIME_MARKER_PATTERNS`)를 TASK-0d 소유 `integration_test/acceptance/open-to-unlock/support/phrases.ts` 가 아니라 `test/acceptance/` 안 새 모듈에 둔다(계획 1절 "테스트 안 상수"). 거기 있는 옛 `LEGAL_TIMING_PATTERNS` 는 `support-phrases.test.ts` 가 옛 글자로 고정해 두었고 이 task 는 `support/**` 를 고치지 않는다. 같은 까닭으로 `legal-checks.ts` 의 `timingSentenceFailures`·`expectHoldSentencesNeutral`·`withRetiredSentenceAppended` 는 고친 TC 가 더 부르지 않는다.
  - D3 대조에 쓰는 옛 문장은 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 대신 `AC_RETIRED_LEGAL_SENTENCES[0]`(`support/ux-copy.ts`)다. 두 배열이 같은지는 `expectLegalClauseMessagesMatchUxdr` 가 이미 단언한다. 구현 상수에 기대지 않는 기존 지원 모듈의 방침을 따른다. 관측은 같다.
- 남은 위험: 고친 넷은 TASK-7 이 접힘에 Key 를 달고 `currentVersionBodyText` 몸체를 채워야 green 이 된다. 그 전까지 epic root 에서 red 다(계획 N절대로 넷 모두 TASK-7 의 `tested-by`). 패턴 밖 표현으로 때를 적은 문장은 자동 판정이 놓치고 TC-open-to-unlock-064 의 사람 확인이 받친다. 기준 커밋에서 이미 red 인 `support-ux-registry.test.ts` 는 아래 미결 사안이다. `verify_gate_mapping.py open-to-unlock TASK-0b` 는 `GATE_MAPPING=skipped` 를 냈다. task 파일의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 항목 형식(`V1:`) 밖이기 때문이다. 판정을 하지 않은 것이라 통과로 세지 않고 V1~V5 배정 누락 없음과 게이트 값 다섯 이내를 4절 표로 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `integration_test/acceptance/open-to-unlock/support-ux-registry.test.ts` 가 기준 커밋에서 이미 red 다("UX Key 상수 48개" 대 brief.md 표 50줄). brief.md 5.3 이 `previous_versions`·`previous_versions_label` 두 줄을 더했는데 TASK-0d 소유 `support/ux-registry.ts` 의 `UX_KEY_REGISTRY` 는 48개 그대로다. TC 가 아니라 V2 의 TC 판정에는 영향이 없다. 인수 명령 전체 종료 코드는 이 red 하나 때문에도 1 이다 | 오케스트레이터(TASK-0d 재오픈 또는 이 task 의 `support/**` 제외 해제 결정) | `UX_KEY_REGISTRY` 에 두 Key 를 brief.md 순서대로 더하고 테스트의 48 을 50 으로 고친다. 이 task 는 V5 를 채우려고 두 레지스트리 문자열을 새 모듈 상수로 따로 두며 `support/**` 는 고치지 않는다 |

## 1. 가정·전제

- A1: 정본은 TASK-0b 명세(2026-10-21 재계획 판)와 `context/TASK-0b.md`(테스트 계획 sha256 `3db35a33…` 사본)다. TC 번호·`verifies`·`oracle`·`baseline` 은 바뀌지 않았고 새 TC 는 없다. `authors` 55개는 그대로다.
- A2: 이 task 는 QA(`owner_function: qa`)라 쓰기 범위가 `test/acceptance/**`·`integration_test/acceptance/**`·이 문서다. 이 계획의 코드 변경은 모두 `test/acceptance/open-to-unlock/` 아래다. `apps/web/**`·`packages/**`·`scripts/**`·CI·`vitest.config.ts`·`integration_test/acceptance/open-to-unlock/support/**` 는 고치지 않는다. 구현 코드는 읽지 않았다. 읽은 구현 쪽 파일은 TASK-0a 스텁 `apps/web/components/open-step/refund-policy-page.tsx` 의 export 시그니처뿐이다.
- A3: 스텁 시그니처는 `PREVIOUS_VERSIONS_UX_KEY = "ux.open_to_unlock.03.previous_versions"` 와 `currentVersionBodyText(root: ParentNode): string` 이다. 스텁은 `""` 를 돌려주고 throw 하지 않는다. 접힘 Key 둘의 레지스트리 문자열은 `uxkey:ux.open_to_unlock.03.previous_versions`·`uxkey:ux.open_to_unlock.03.previous_versions_label` 이고 brief.md 5.3 표 287~288줄과 글자가 같다.
- A4: 기준 커밋(이 브랜치가 갈라진 `origin/feat/open-to-unlock-TASK-0a-r3`)에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 본 결과는 2026-10-21 계획 작성 중 실측으로 44개 파일 중 14개 실패 21건 실패 180건 통과다. 실패 21건은 TC 20건(001·002·006·008·011·013·027·046·047·048·049·050·051·052·053·059·060·061·062·063)과 TC 가 아닌 `support-ux-registry.test.ts` 1건이다. 이 PR 은 그 가운데 060~063 의 실패 사유만 바꾼다. 나머지 17건의 결과는 바꾸지 않는다.
- A5: 스텁 위에서 넷이 assertion 으로 red 인 까닭이 둘로 갈린다. 060·062·063 은 새로 두는 도우미 확인 (2)(스텁이 `""` 를 내 밖 문장을 못 담음)에서 먼저 `AssertionError` 가 난다. 061 은 렌더 전에 있는 `expectLegalClauseMessagesMatchUxdr()`(메시지 모듈 스텁이 빈 문자열)에서 `AssertionError` 가 난다. 지금도 그렇다. 061 은 도우미를 쓰지 않는 컴포넌트 TC 라 새 도우미 확인이 red 를 만들지 않는다. 이 차이를 PR 본문 사유 표에 적고 061 의 red 를 새 판정이 만든다고 쓰지 않는다.
- A6: 도우미 확인과 분류 단언은 진짜 페이지 판정보다 앞에 둔다. 그중 렌더가 필요 없는 확인은 문구 상수 확인보다도 앞에 둔다. 그래야 스텁 위에서 새 확인이 자기 힘으로 red 를 낸다.
- A7: V5 의 변경 경로 확인(`git diff --name-only origin/epic/open-to-unlock...HEAD`)은 이 브랜치가 머지 전인 TASK-0a-r3 위에서 잘렸으므로 TASK-0a 의 `apps/web/**` 변경이 함께 잡힌다. 워커는 `git diff --name-only origin/feat/open-to-unlock-TASK-0a-r3...HEAD` 로 범위를 확인해 PR 본문에 적는다. TASK-0a 머지로 PR base 가 바뀌면 epic 기준으로 다시 확인한다.
- A8: 새 화면·뷰가 없다. UI 명세 표도 없다(테스트만).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` | 수정 | TC-060·062 를 지금 판 본문 규칙·접힘 자리 확인·대조로 고친다. 이름 문자열 앞머리 ID 는 그대로 | read |
| `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | 수정 | TC-061 의 때 문장 판정을 새 패턴·분류 단언으로 고친다 | read |
| `test/acceptance/open-to-unlock/terms-page.test.tsx` | 수정 | TC-063 을 062 와 같은 규칙에 `h3` "유료 콘텐츠"·접힘 안 "168시간" 대조를 더해 고친다 | read |
| `test/acceptance/open-to-unlock/support/legal-sentences.ts` | 신규 | 새 `LEGAL_TIMING_PATTERNS`·`TIME_MARKER_PATTERNS`와 때 문장 판정·분류 단언을 둔다. 061·062·063 이 쓴다. 앱 모듈을 import 하지 않아 061 이 페이지 모듈을 끌고 오지 않는다 | read |
| `test/acceptance/open-to-unlock/support/current-version.ts` | 신규 | 도우미 확인 셋·접힘 자리 확인·접힘 뗀 복제·덧붙이기 대조 러너·지금 판 판정 함수를 둔다. 스텁 모듈의 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 를 import 한다. 060·062·063 이 쓴다 | read |

**손대지 말 것**: 명세 2절 "명시적 제외"와 "건드리면 회귀 나는 것"을 이어받는다.

- 관측이 바뀌지 않은 TC 51개의 본문과 이 PR 대상이 아닌 테스트 파일.
- `test/acceptance/open-to-unlock/support/shared.ts`·`support/widget-shared.ts`. 새 모듈은 `widget-shared.ts` 에서 다시 내보내지 않는다. `widget-shared.ts` 가 `phrases.ts` 의 옛 `LEGAL_TIMING_PATTERNS` 를 `export *` 로 내보내므로 같은 이름을 더 내보내면 충돌한다. 새 모듈은 시험 파일이 직접 import 한다.
- `integration_test/acceptance/open-to-unlock/support/**`(TASK-0d 소유). `legal-checks.ts`·`phrases.ts`·`ux-registry.ts`와 `support-phrases.test.ts`·`support-ux-registry.test.ts` 를 포함한다. 고친 TC 가 `legal-checks.ts` 도우미 일부를 더 부르지 않아 쓰는 곳이 없어지는 일은 Notes 에 적는다.
- `apps/web/**`·`packages/**`·`scripts/**`·CI·`vitest.config.ts`. 스텁 `refund-policy-page.tsx` 도 읽기만 한다.
- `.planning/epics/open-to-unlock/impl/` 의 다른 task 구현 문서(2026-10-14 `scope_violation` 사유).

## 3. Commit 로드맵

`corepack pnpm test test/acceptance integration_test/acceptance` 는 고친 TC 가 TASK-7 전까지 red 라 종료 코드가 1 이다. batch 마다 기대는 같다. red 는 A4 의 21건과 같은 집합이고 고친 넷의 실패 사유는 assertion 이며 수집·import 오류 0건 skip 0건이다. `gate_verify.sh` 는 인수 테스트를 빼고 돌리므로 batch 마다 green 이어야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 때 문장 판정 도구를 두고 TC-061 을 고친다 | `test/acceptance/open-to-unlock/support/legal-sentences.ts`(신규) `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0a-r3` 와 `corepack pnpm test test/acceptance integration_test/acceptance`(061 이 assertion 으로 red 이고 나머지는 기준과 같다) |
| 2 | 지금 판 본문 도우미 확인·접힘 자리 확인을 두고 TC-060 을 고친다 | `test/acceptance/open-to-unlock/support/current-version.ts`(신규) `test/acceptance/open-to-unlock/refund-policy-page.test.tsx`(060 블록) | 같은 두 명령. 060 이 도우미 확인 (2) 의 assertion 으로 red |
| 3 | 대조 러너·지금 판 판정 함수를 더하고 TC-062 를 고친다 | `test/acceptance/open-to-unlock/support/current-version.ts` `test/acceptance/open-to-unlock/refund-policy-page.test.tsx`(062 블록) | 같은 두 명령. 062 가 assertion 으로 red |
| 4 | TC-063 을 고치고 V3 대조 표를 만든다 | `test/acceptance/open-to-unlock/terms-page.test.tsx` | 같은 두 명령. 063 이 assertion 으로 red. 이어 V3 탐침(아래 batch 4 지침)을 돌려 표를 얻고 탐침 파일을 지운다 |

### Batch 1 지침 (`support/legal-sentences.ts`, `legal-clause-sentence.test.tsx`)

`legal-sentences.ts`(앱 모듈 import 없음 / 정규식에 플래그 없음):

- `LEGAL_TIMING_PATTERNS = [/제공이 시작/, /단순 변심[^.]*청약철회[^.]*제한/, /단순 변심[^.]*청약철회[^.]*할 수 없/]`.
- `TIME_MARKER_PATTERNS = [/때(?!문)/, /뒤/, /후/, /즉시/, /동시에/, /순간/, /(끝나|되|하|누르)면/]`(원문 일곱 패턴).
- `isTimingSentence(piece)`: 두 패턴 집합에 각각 하나 이상 맞을 때만 참.
- `timingSentencesIn(pieces)`: 참인 조각을 순서대로 거른다(중복 유지).
- `timingFailuresIn(pieces)`: `timingSentencesIn` 결과 중 「열어보기」 를 담지 않은 조각이나 `PAYMENT_TIMING_PATTERNS` 에도 맞는 조각을 돌려준다. `PAYMENT_TIMING_PATTERNS` 는 기존 지원 모듈 `./shared` 에서 받는다.
- `sentencesOfText(text)`: 마침표 뒤(`(?<=\.)`)에서 나눠 앞뒤 공백을 떼고 빈 조각을 버린다. DOM 이 필요 없다.
- `expectTimingClassification()` 은 다음을 단언한다. 단언 메시지에 어느 문장이 틀렸는지 넣는다.
  - 때 문장이다: `AC_RETIRED_LEGAL_SENTENCES` 의 `[1]`·`[2]`·`[4]`, `UXDR_0004.refundClauseOpenTiming` 을 나눈 둘째 조각, `UXDR_0004.refundClauseWithdrawalLimit`, `UXDR_0004.termsClauseWithdrawalLimit`, `UXDR_0002.termsClauseOpenStart`(이상 일곱) 그리고 "결제 후에는 단순 변심에 의한 청약철회가 제한됩니다."(대조 (다) 용 여덟째).
  - 때 문장이 아니다: "청약철회가 제한되는 경우", "리포트가 열리는 때", "제7조(청약철회가 제한되는 경우)", "디지털 콘텐츠 제공이 시작된 경우에는 관계 법령에 따릅니다."

`legal-clause-sentence.test.tsx`(TC-061):

- 머리에서 `expectTimingClassification()` 을 먼저 부른다. `widget-shared` 에서 `LEGAL_TIMING_PATTERNS`·`sentencesMatching` 을 더 받지 않는다(이름 충돌 방지). 새 모듈에서 받는다.
- 기존 레지스트리·문구 상수 확인은 그대로 둔다. `expectLegalClauseMessagesMatchUxdr` 가 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 AC 다섯 문장의 순서 일치와 `getOpenStepLegalClauseMessages('ko'/'xx')` 일치도 본다.
- 여덟 렌더(네 element × 기본·`as="p"`)의 Key 요소 하나·텍스트 일치·태그·옛 문장 부분 문자열 없음·`PAYMENT_TIMING_PATTERNS` 불일치는 그대로다.
- 때 문장 판정을 고친다. `as="p"` 네 렌더에서 `splitLegalSentences(node)` 조각 중 `timingSentencesIn` 이 고른 것이 정확히 셋이다. 순서대로 `refundClauseOpenTiming` 둘째 문장·`refundClauseWithdrawalLimit`·`termsClauseWithdrawalLimit` 와 같고 셋 모두 「열어보기」 를 담는다. 기존 `toBeGreaterThan(0)` 은 정확히 셋 단언으로 바꾼다.

### Batch 2 지침 (`support/current-version.ts` 1부, TC-060)

`current-version.ts` 에 둔다. 스텁 모듈 `@/components/open-step/refund-policy-page` 의 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 를 import 한다. 이 모듈을 쓰는 시험 파일은 `next/headers` 대체와 시간 제한을 이미 갖고 있다.

- `PREVIOUS_VERSIONS_REGISTRY_KEYS`: `uxkey:ux.open_to_unlock.03.previous_versions` 와 `uxkey:ux.open_to_unlock.03.previous_versions_label` 두 문자열 상수다. brief.md 5.3 에서 옮긴다. TASK-0d 판 `UX_KEY_REGISTRY` 에는 이 둘이 없다. `PREVIOUS_VERSIONS_LABEL_KEY` 는 `uxkey:` 를 뗀 값이다.
- `expectCurrentVersionHelper()` 는 계획 1절 도우미 확인 셋을 `AssertionError` 로 단언한다.
  - (1) `PREVIOUS_VERSIONS_UX_KEY` 가 첫 레지스트리 문자열에서 `uxkey:` 를 뗀 값과 같다. 이것이 V5 의 레지스트리 Key 대조 단언이다.
  - (2) 손으로 만든 조각(루트 `div` 안에 접힘 Key `div` 와 그 안의 `AC_RETIRED_LEGAL_SENTENCES[0]`, 밖에 다른 문장 `p`)에서 `currentVersionBodyText(조각)` 결과가 밖 문장을 담고 안 문장을 담지 않는다. 호출 뒤 조각 `textContent` 는 호출 전과 같다.
  - (3) 접힘 Key 요소가 없는 조각에서 결과가 조각 `textContent` 전체와 같다.
  - 메시지로 어느 확인이 틀렸는지 구분한다.
- `expectPreviousVersionsPlacement(container)` 는 `data-ux-key` 가 접힘 Key 인 요소를 센다. 0개나 1개가 아니면 실패한다. 1개면 `previous_versions_label` Key 요소가 정확히 1개다. 접힘 안에 Key 가 `ux.open_to_unlock.03.` 로 시작해 `open_terms`·`clause_`·`refund_clause_`·`terms_clause_` 로 이어지는 요소가 없다. 그런 Key 요소는 모두 문서 순서에서 접힘 요소보다 앞이다(`follows(키 요소, 접힘)`). 0개면 `console.log` 로 "접힘 Key 요소 0개: 페이지 전체를 지금 판 본문으로 본다" 한 줄을 낸다. 접힘 요소 수를 돌려준다.
- `cloneWithoutFold(root)`: 깊은 복제에서 접힘 Key 요소를 모두 떼어 돌려준다. `title`·`aria-label` 값 검사와 문장 나누기는 이 복제본만 본다(원문 "접힘 요소와 그 안을 뺀 요소만").
- 덧붙이기 도구: `appendOutsideFold(clone, nodes)` 는 `clone.prepend(...nodes)`(container 첫 자식 앞)다. `appendInsideFold(clone, nodes)` 는 접힘 Key 요소가 있으면 그 안에 덧붙인다. 없으면 `clone` 끝에 `data-ux-key` 가 `PREVIOUS_VERSIONS_UX_KEY` 인 `div` 를 더해 그 안에 덧붙인다. 노드는 `clone.ownerDocument.createElement` 로 `p`·`h3` 를 만든다.
- `count168(root, bodyTextOf)`: `bodyTextOf(root)` 에서 `/168\s*시간/g` 일치 수.
- `contrast168(page, bodyTextOf)`: 깊은 복제 셋(덧붙이지 않은 것·접힘 밖에 덧붙인 것·접힘 안에 덧붙인 것)의 `count168` 으로 `{ outside, inside }` 증분을 돌려준다. 덧붙이는 `p` 는 "결제 확인 시각부터 168시간 안에 문의하면 환불합니다." 다.
- `expectContrast168(page)`: `contrast168(page, currentVersionBodyText)` 의 `outside` 가 1 이상이고 `inside` 가 0 임을 단언한다.

`refund-policy-page.test.tsx`(TC-060):

- 순서: `expectCurrentVersionHelper()` → 기존 `expectUxKeysMatchRegistry()`·`expectTermsMessagesMatchUxdr()` → 렌더 → `expectPreviousVersionsPlacement(page)` → `expectContrast168(page)` → 판정.
- 판정: `currentVersionBodyText(page)` 를 공백 한 칸으로 합친 글에서 약관 문장 1·2·3(`UXDR_0002.termsClauseOpenStart`·`termsClauseRefundWindow`·`termsClauseTocPreview`)이 글자 그대로 한 번씩 나온다. `/168\s*시간/` 이 맞지 않는다. `open_terms` Key 요소는 하나이고 기존 `textOutsideBefore` 로 `open_terms` 앞에 `open_terms` 밖 텍스트가 있다. 기존 `phrasesIn(page, [/168/])` 는 페이지 전체를 보므로 접힘 안 지난 판 글까지 잡는다. 지금 판 본문 글 판정으로 바꾼다.
- `describe` 와 이름 문자열 앞머리 `TC-open-to-unlock-060` 은 그대로 둔다.

### Batch 3 지침 (`support/current-version.ts` 2부, TC-062)

`current-version.ts` 에 더한다.

- `legalVerdictFailures(root, { bodyTextOf = currentVersionBodyText, check168 })` 는 문자열 배열을 돌려준다. 빈 배열이 통과다. 항목은 넷이다. 횟수로 세는 까닭은 증분 비교가 "이미 있는 같은 문장" 에 가려지지 않게 하려는 것이다.
  - (a) `bodyTextOf(root)` 에서 `AC_RETIRED_LEGAL_SENTENCES` 다섯 문장이 나온 횟수만큼(공백을 한 칸으로 합친 글에서 센다).
  - (b) `cloneWithoutFold(root)` 모든 요소의 `title`·`aria-label` 값에서 옛 다섯 문장이 나온 횟수만큼.
  - (c) `check168` 이면 `bodyTextOf(root)` 의 `/168\s*시간/g` 일치 수만큼.
  - (d) `splitLegalSentences(cloneWithoutFold(root))` 조각에 `timingFailuresIn` 을 적용한 결과(중복 유지).
- `legalContrastDeltas(page, { variant, bodyTextOf = currentVersionBodyText })`: 대조마다 `page` 깊은 복제를 새로 만든다. `legalVerdictFailures(복제본)` 길이에서 덧붙이지 않은 복제본의 길이를 뺀 증분 `{ a, b, c, d }` 를 돌려준다. `variant` 는 `"refund"`(062) 나 `"terms"`(063)이다. `check168` 은 terms 일 때만 참이다. 덧붙이는 노드:
  - (가) 접힘 밖: `p` 에 `AC_RETIRED_LEGAL_SENTENCES[0]`.
  - (나) 접힘 안: 같은 `p`. terms 는 "결제 확인 시각부터 168시간 안에 문의하면 환불합니다." `p` 를 함께 넣는다.
  - (다) 접힘 밖: `p` "결제 후에는 단순 변심에 의한 청약철회가 제한됩니다."
  - (라) 접힘 밖: `h3` "청약철회가 제한되는 경우", `p` "제7조(청약철회가 제한되는 경우)", `h3` "리포트가 열리는 때", `p` "디지털 콘텐츠 제공이 시작된 경우에는 관계 법령에 따릅니다." terms 는 `h3` "유료 콘텐츠" 도 함께 넣는다.
- `expectLegalContrasts(page, variant)`: 기본 `bodyTextOf` 로 `a >= 1`, `b === 0`, `c >= 1`, `d === 0` 을 단언한다. 메시지에 네 증분을 적는다. 판정보다 먼저 부른다.

`refund-policy-page.test.tsx`(TC-062):

- 순서: `expectCurrentVersionHelper()` → `expectTimingClassification()` → 기존 `expectUxKeysMatchRegistry()`·`expectLegalClauseMessagesMatchUxdr()` → 렌더 → `expectPreviousVersionsPlacement(page)` → `expectLegalContrasts(page, "refund")` → 판정.
- 판정: `legalVerdictFailures(page, { check168: false })` 가 빈 배열이다. `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 요소가 하나씩 있다. 텍스트는 `UXDR_0004` 값과 같다. 둘 다 `open_terms` 밖이고 문서 순서에서 앞이다. 각 요소 앞 마지막 조항 제목은 차례로 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 다(기존 `lastHeadingBefore`). `terms_clause_*` Key 는 없다.
- 기존 `retiredSentencesIn(withRetiredSentenceAppended(...))`·`timingSentenceFailures(...)`·`expectHoldSentencesNeutral()` 호출은 새 규칙으로 대체되므로 지운다.

### Batch 4 지침 (TC-063, V3 탐침)

`terms-page.test.tsx`(TC-063): 순서와 판정은 062 와 같다. `variant` 는 `"terms"` 이고 `check168` 은 참이다. `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 이 하나씩 있고 텍스트가 `UXDR_0004` 값과 같다. 각 요소 앞 마지막 조항 제목은 「유료 콘텐츠」 다. `open_terms`·`open_terms_heading`·`clause_*`·`refund_clause_*` Key 는 없다(기존 목록 그대로).

V3 탐침(PR 본문 표용이며 커밋하지 않는다):

1. `test/acceptance/open-to-unlock/zz-probe-v3.test.tsx` 를 만든다. 파일 머리는 `refund-policy-page.test.tsx` 와 같은 jsdom pragma·`vi.mock("@/node_modules/next/headers.js", ...)`·시간 제한을 쓴다. 이름 문자열에 `TC-open-to-unlock-` 앞머리를 쓰지 않는다.
2. 손으로 짠 같은 뜻의 함수 `handmade(root)` 를 시험 안에 둔다. 루트를 깊은 복제해 접힘 Key 요소를 떼고 남은 `textContent` 를 낸다.
3. 환불 정책·이용약관 페이지를 렌더해 두 `bodyTextOf`(스텁 `currentVersionBodyText` 와 `handmade`)로 `contrast168`(060)·`legalContrastDeltas(refund)`(062)·`legalContrastDeltas(terms)`(063)을 돌린다. (가)~(라) 증분을 "실패(증분 1 이상)" 나 "통과(증분 0)" 로 적은 표를 `console.log` 로 낸다.
4. 기대: `handmade` 줄은 060 에서 접힘 밖 실패 접힘 안 통과다. 062·063 에서는 (가) 실패 (나) 통과 (다) 실패 (라) 통과다. 스텁 줄은 (가) 와 060 접힘 밖의 증분이 0 이라 실패를 못 잡는다. 스텁의 빈 글이 거짓 통과를 낳는다는 증거이고 도우미 확인 (2) 를 판정 앞에 두는 까닭이다. (다)·(라) 는 판정이 지금 판 본문 글이 아니라 접힘 뗀 복제의 문장 나누기를 쓰므로 스텁 줄에서도 같은 결과여야 한다.
5. `corepack pnpm test test/acceptance/open-to-unlock/zz-probe-v3.test.tsx` 로 돌려 출력 표를 PR 본문에 옮긴다.
6. `git add test/acceptance/open-to-unlock/zz-probe-v3.test.tsx` 뒤 `git rm -f test/acceptance/open-to-unlock/zz-probe-v3.test.tsx` 로 작업트리와 인덱스에서 함께 지운다. 커밋 목록에 들어가지 않는다. 지운 뒤 `git status` 로 탐침이 남지 않았는지 본다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0a-r3` 가 green 이다. TC-ID 55개 대조는 읽기 명령으로 ID 목록을 만들어 PR 본문에 싣는다. 이 PR 은 `it`/`test` 이름 앞머리 ID 를 바꾸지 않는다 | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절 oracle 과 같다). |
| V2 | 1 | widget | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-061 이 메시지 모듈 대조(`expectLegalClauseMessagesMatchUxdr`)의 `AssertionError` 로 red 다. 수집·import 오류 0건 skip 0건 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 고친 TC 넷(TC-open-to-unlock-060·061·062·063)은 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. |
| V2 | 2 | widget | 같은 명령에서 TC-060 이 도우미 확인 (2) 의 `AssertionError`(스텁이 빈 글을 내 밖 문장을 못 담음)로 red 다 | 위 행과 같은 문구. |
| V2 | 3 | widget | 같은 명령에서 TC-062 가 도우미 확인 (2) 의 `AssertionError` 로 red 다 | 위 행과 같은 문구. |
| V2 | 4 | widget | 같은 명령에서 TC-063 이 도우미 확인 (2) 의 `AssertionError` 로 red 다. 넷 모두 assertion 실패이고 수집·import 오류 0건 skip 0건이다 | 위 행과 같은 문구. |
| V2 | 4 | integration | 같은 명령에서 integration TC 파일은 이 PR 이 건드리지 않으므로 기준(A4)과 결과가 같다. 나머지 TC 는 기준에서 green 이면 이 PR 에서도 green 이고(유지 TC) 기준에서 red 거나 없던 TC 는 assertion 실패다. TC-058 만 `baseline: green` 이라 처음부터 green 이어도 된다. vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표를 PR 본문에 싣는다 | 나머지 TC 는 이 웨이브 기준 커밋에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고 기준에서 red 거나 없던 것은 이 PR 에서 assertion 실패여야 한다. 처음부터 green 이어도 되는 새 TC 는 승인된 테스트 계획(S3 승인본 `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 고친 TC 가 `baseline: green` 없이 스텁·지금 epic root 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언(도우미 확인 셋·분류 단언·대조 넷)으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다. |
| V3 | 2 | widget | TC-060 안에서 도우미 확인 셋·접힘 자리 확인·168시간 접힘 밖/안 대조(`expectContrast168`)가 판정보다 먼저 돈다. 탐침(batch 4)의 `handmade` 줄에서 접힘 밖 실패 접힘 안 통과가 나온다 | 고친 넷의 테스트 안에서 1절 도우미 확인 셋, 때 문장 분류 단언, TC-open-to-unlock-062·063 의 대조 넷, TC-open-to-unlock-060 의 접힘 밖·안 대조가 판정보다 먼저 돈다. 대조 넷과 접힘 대조는 `currentVersionBodyText` 를 손으로 짠 같은 뜻의 시험 안 함수(접힘 요소를 뗀 깊은 복제의 `textContent`)로 바꿔 돌렸을 때 (가)·(다) 는 실패, (나)·(라) 는 통과를 내는지 PR 본문 표에 적는다(스텁이 빈 글을 내 대조가 판정 함수의 거짓 통과를 못 잡는 일을 막는다). |
| V3 | 3 | widget | TC-062 안에서 도우미 확인 셋·분류 단언·접힘 자리 확인·대조 넷(`expectLegalContrasts(page, "refund")`)이 판정보다 먼저 돈다 | 위 행과 같은 문구. |
| V3 | 4 | widget | TC-061 머리의 분류 단언과 TC-063 의 도우미 확인 셋·분류 단언·대조 넷(`h3` "유료 콘텐츠"·접힘 안 "168시간" 포함)이 판정보다 먼저 돈다. 탐침 표(060·062·063 × 스텁·`handmade`)를 PR 본문에 싣고 탐침 파일을 `git add` 뒤 `git rm -f` 로 지운다 | 위 행과 같은 문구. |
| V4 | 4 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0a-r3` 가 설정된 게이트 다섯(`pnpm install --frozen-lockfile --prefer-offline`, `pnpm test --exclude '**/acceptance/**'`, `typecheck`, `lint`, `build`)을 이 순서로 돌려 green 이다. 두 번째 게이트는 `--exclude` 로 인수 테스트를 돌리지 않는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령) 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. |
| V5 | 2 | static | 레지스트리 문자열 두 개와 `PREVIOUS_VERSIONS_UX_KEY` 대조 단언(`expectCurrentVersionHelper` (1))이 `support/current-version.ts` 에 있고 060·062·063 이 부른다. 게이트 래퍼 결과 줄이 green 이다 | 고친 TC 파일에 `PREVIOUS_VERSIONS_UX_KEY` 와 레지스트리 Key 문자열 `uxkey:ux.open_to_unlock.03.previous_versions`·`uxkey:ux.open_to_unlock.03.previous_versions_label` 을 대조하는 단언이 있다(`rg -n "previous_versions" test/acceptance` 결과를 PR 본문에 싣는다). `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 밖의 경로를 담지 않는다. |
| V5 | 4 | static | 변경 경로 확인은 A7 대로 `git diff --name-only origin/feat/open-to-unlock-TASK-0a-r3...HEAD` 가 `test/acceptance/open-to-unlock/` 아래 다섯 파일(수정 셋 신규 둘)과 이 문서뿐이다. 탐침 파일은 없다 | 위 행과 같은 문구. |

task 의 V 는 V1~V5 다섯이며 모두 배정했다(`out-of-scope` 없음).

## 5. 리스크·트레이드오프

- 리스크: 스텁 위 red 의 사유가 TC 마다 다르다. 061 은 새 판정이 아니라 메시지 모듈 스텁에서 red 다. TASK-7 이 메시지를 채운 뒤에야 새 때 문장 판정에 닿는다. 대응: 061 의 분류 단언과 정확히 셋 단언은 앱 코드 없이 상수로 돈다. 그래서 TASK-7 전에도 때 문장 분류 자체는 굳어 있다. PR 본문 사유 표에 적는다.
- 리스크: 증분 읽기가 최종 판정을 느슨하게 만들 수 있다. 대응: 대조(증분)와 최종 판정(절대값)을 분리한다. 최종 판정은 항상 `legalVerdictFailures(page)` 가 빈 배열이어야 한다.
- 리스크: `currentVersionBodyText` 는 접힘이 없으면 `textContent` 전체를 내므로 TASK-7 이 Key 를 달지 않으면 `previous` 의 옛 문장 때문에 넷이 계속 red 다(`context/TASK-0b.md` 4절). 대응: 의도된 red 다. 접힘 자리 확인이 "0개" 한 줄을 출력해 원인을 보인다.
- 리스크: 패턴 밖 표현(예: "제공이 개시")으로 때를 적은 문장은 자동 판정이 못 잡는다. 대응: TC-open-to-unlock-064 의 사람 확인이 받친다(계획 N절 23). 이 task 의 범위가 아니다.
- 리스크: `splitLegalSentences` 는 마침표로 나누므로 가격 표기가 든 문장이 잘린다(기존 한계, `phrases.ts` 주석). 약관의 때 문장은 날짜와 기간을 적어 영향이 작다.
- 리스크: `current-version.ts` 가 `@/components/open-step/refund-policy-page` 를 import 하므로 이 모듈을 쓰는 시험 파일은 `next/headers` 대체를 가져야 한다. 대응: 060·062·063 파일은 이미 대체를 갖고 있다. 061 파일은 쓰지 않도록 도구를 `legal-sentences.ts`(앱 import 없음)와 `current-version.ts` 로 갈랐다.
- 리스크: 이름이 같은 두 `LEGAL_TIMING_PATTERNS`(`phrases.ts` 옛 판과 `legal-sentences.ts` 새 판)가 한 저장소에 공존해 잘못 import 할 수 있다. 대응: 고친 TC 세 파일이 `widget-shared` 에서 옛 상수를 받지 않게 하고 `legal-sentences.ts` 머리 주석에 옛 상수와 다른 판임을 적는다. 옛 상수는 `support-phrases.test.ts` 가 고정하므로 이 task 가 지울 수 없다.
- 공용 심볼 fan-in: 이 task 가 export 를 바꾸는 앱·공용 심볼은 없다. 새 export 는 `test/acceptance/open-to-unlock/support/` 의 신규 모듈 둘뿐이고 쓰는 곳은 고친 TC 세 파일이다(caller 3). graphify skip 사유: 변경이 테스트 파일과 신규 지원 모듈뿐이고 worktree 에서 graphify MCP 가 막혀 있다. 탐색은 단일 파일 Read 로 했다.
- 트레이드오프: 대조 러너가 `bodyTextOf` 를 주입받게 해 탐침이 손으로 짠 함수를 끼울 수 있다. 시험 도구에 주입 지점이 하나 늘지만 V3 의 "함수를 바꿔 돌려 본다" 요구를 만족시키는 가장 작은 모양이다.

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
| 1 | V2 부분 충족 · widget `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx`: TC-061 이 `expectLegalClauseMessagesMatchUxdr` 의 AssertionError 로 red(스텁 메시지 모듈이 빈 문자열). 새 분류 단언은 그 앞에서 통과함. 수집·import 오류 0, skip 0. V4 는 이 batch 래퍼 실행이 `GATE_VERIFY_RESULT=green checks=5` (static) | skip: 앱 export 변경 없음. 새 export 는 `support/legal-sentences.ts` 의 시험 지원 심볼뿐(caller 1: TC-061). worktree 에서 graphify MCP 가 막혀 있음 | 분류 단언을 변이로 확인함: `TIME_MARKER_PATTERNS` 에서 `/후/` 를 빼면 `expectTimingClassification` 이 "때 문장이어야 한다: 결제 후 단순 변심 청약철회 제한 문장" 으로 실패. 원복 후 통과. (`LEGAL_TIMING_PATTERNS` 둘째를 옛 `/청약철회[^.]*제한/` 로 바꾸는 변이는 때 표현이 없는 제목이라 분류가 그대로여서 안 잡힘. 제목을 거르는 몫은 두 패턴 교집합이라 이 변이는 정상) | 테스트: test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 부분 충족 · widget `test/acceptance/open-to-unlock/refund-policy-page.test.tsx`: TC-060 이 `expectCurrentVersionHelper` 도우미 확인 (2) "접힘 밖 문장을 담아야 한다" 의 AssertionError 로 red(스텁이 빈 글). 수집·import 오류 0, skip 0. V3(060) 부분 충족 · widget 같은 파일: 도우미 확인 셋·접힘 자리 확인·`expectContrast168` 이 판정보다 앞에 놓임. 접힘 밖 실패 접힘 안 통과를 `handmade` 로 바꿔 돌리는 표는 batch 4 탐침에서 낸다(미실행). V5 충족 · static: `expectCurrentVersionHelper` (1) 이 `PREVIOUS_VERSIONS_UX_KEY` 와 `uxkey:ux.open_to_unlock.03.previous_versions` 를 대조함(`support/current-version.ts`). V4 는 이 batch 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: 앱 export 변경 없음. 새 export 는 `support/current-version.ts` 의 시험 지원 심볼뿐(caller 1: TC-060, batch 3 에서 062 추가). worktree 에서 graphify MCP 가 막혀 있음 | 도우미 확인 (2) 를 스텁 위에서 돌려 `expected '' to contain '접힘 밖에 있는 다른 문장입니다.'` 로 실패함(스텁이 빈 글을 내는 거짓 통과를 막는 판별자) | 테스트: test/acceptance/open-to-unlock/refund-policy-page.test.tsx ← V2·V3·V5 — 케이스 1개(060 블록) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 부분 충족 · widget `test/acceptance/open-to-unlock/refund-policy-page.test.tsx`: TC-062 가 도우미 확인 (2) 의 AssertionError 로 red(`expected '' to contain '접힘 밖에 있는 다른 문장입니다.'`). 수집·import 오류 0, skip 0. V3(062) 부분 충족 · widget 같은 파일: 도우미 확인 셋·분류 단언·접힘 자리 확인·`expectLegalContrasts(page, "refund")` 가 판정보다 앞에 놓임. 대조 넷을 `currentVersionBodyText` 대신 손으로 짠 함수로 바꿔 돌린 결과는 임시 탐침으로 확인함: (가) 실패(증분 1) (나) 통과(증분 0) (다) 실패(증분 1) (라) 통과(증분 0). 스텁 줄은 (가) 증분 0(거짓 통과)이라 도우미 확인을 앞에 둠. 최종 표는 batch 4. V4 는 이 batch 래퍼 `GATE_VERIFY_RESULT=green checks=5` (static) | skip: 앱 export 변경 없음. 새 export 는 `support/current-version.ts` 의 시험 지원 심볼뿐(caller 1: TC-062, batch 4 에서 063 추가). worktree 에서 graphify MCP 가 막혀 있음 | 도우미 확인 (2) 를 스텁 위에서 돌려 062 가 판정 앞에서 AssertionError 로 멈춤을 확인함. 판정 함수는 손으로 짠 `bodyTextOf` 를 끼운 탐침에서 (가)(다) 실패 (나)(라) 통과로 판별함 | 테스트: test/acceptance/open-to-unlock/refund-policy-page.test.tsx ← V2·V3 — 케이스 1개(062 블록) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · widget `test/acceptance/open-to-unlock/terms-page.test.tsx` 외 셋: `corepack pnpm test test/acceptance integration_test/acceptance` 결과 201건 중 통과 180 실패 21 skip 0, 수집·import 오류 파일 0. 실패 21건은 기준(A4)과 같은 집합(TC 20건 001·002·006·008·011·013·027·046·047·048·049·050·051·052·053·059·060·061·062·063 과 TC 가 아닌 `support-ux-registry.test.ts` 1건). 고친 TC 사유: 060·062·063 은 도우미 확인 (2) `expected '' to contain '접힘 밖에 있는 다른 문장입니다.'`, 061 은 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 대조 AssertionError(기준도 같은 곳에서 red). 나머지 16 TC 의 사유는 이 PR 이 파일을 건드리지 않아 기준과 같다. V3 충족 · widget: 063 도 도우미 확인 셋·분류 단언·접힘 자리 확인·대조 넷(`h3` 유료 콘텐츠·접힘 안 168시간 포함)이 판정 앞에 놓임. 탐침 표(손으로 짠 함수 `handmade` = 접힘 요소를 뗀 깊은 복제의 textContent): 060 환불 정책 접힘 밖 실패(증분 1)·접힘 안 통과(증분 0) / 062 (가) 실패(1) (나) 통과(0) (다) 실패(1) (라) 통과(0) / 063 (가) 실패(1) (나) 통과(0) (다) 실패(1) (라) 통과(0). 같은 탐침의 스텁 줄: 060 접힘 밖 통과(0)·접힘 안 통과(0) / 062·063 (가) 통과(0) (나) 통과(0) (다) 실패(1) (라) 통과(0). 스텁은 (가)와 060 접힘 밖을 못 잡는 거짓 통과이고 (다)(라)는 판정이 접힘 뗀 복제의 문장 나누기를 써서 두 줄이 같다. V1 부분 충족 · static: 래퍼 green 이고 `it` 이름 앞머리 TC ID 는 `test/acceptance/` 에 widget 18개 `integration_test/acceptance/` 에 integration 37개로 서로 다른 ID 55개다(TC-042 는 `it` 셋에 같은 ID). 이 PR 은 앞머리 ID 를 바꾸지 않았다. frontmatter `authors` 55개 ID 와 항목별 대조는 하지 않았다. V4 충족 · static: 래퍼 `GATE_VERIFY_RESULT=green checks=5`. V5 충족 · static: `previous_versions` 는 `support/current-version.ts` 29·30줄 레지스트리 문자열 둘이고 `expectCurrentVersionHelper` (1) 이 대조하며 060·062·063 이 부름. 변경 경로는 A7 대로 `git diff --name-only origin/feat/open-to-unlock-TASK-0a-r3...HEAD` 로 확인 | skip: 앱 export 변경 없음. 새 export 는 `support/current-version.ts`·`support/legal-sentences.ts` 의 시험 지원 심볼뿐(caller 3: TC-060·062·063 과 061). worktree 에서 graphify MCP 가 막혀 있음 | 판별자는 batch 2·3 행 참고. batch 4 는 탐침 `handmade` 줄이 063 의 (가)(다) 실패 (나)(라) 통과를 낸 것으로 판별함. 063 판정 함수는 062 와 같은 `legalVerdictFailures` 라 새 변이는 돌리지 않음 | 테스트: test/acceptance/open-to-unlock/terms-page.test.tsx ← V2·V3 — 케이스 1개(063) / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응. 이 task 가 쓰거나 고친 테스트는 TC-open-to-unlock-060·061·062·063 넷<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서는 2026-10-21 재계획 판이다. 2026-10-14 판(evidence `verify-open-to-unlock-TASK-0b-3767de9d2b0d-r1`, PR #73)의 내용은 이 판이 갈아 썼다.
- 이 task 가 머지되면 고친 넷은 TASK-7 머지 전까지 epic root 에서 red 다. 넷은 모두 TASK-7 의 `tested-by` 에 있다. 다른 구현 task 의 `tested-by` TC 는 관측이 바뀌지 않았다.
- 정리 거리(이 PR 이 하지 않는다): 고친 TC 가 `legal-checks.ts` 의 `timingSentenceFailures`·`expectHoldSentencesNeutral`·`withRetiredSentenceAppended`·`retiredSentencesIn`·`HOLD_SENTENCES` 를 더 부르지 않아 쓰는 곳이 없어진다(`lastHeadingBefore` 는 계속 쓴다). `support/**` 는 TASK-0d 소유라 지우려면 그쪽 결정이 필요하다.
- 탐침 `zz-probe-v3.test.tsx` 는 batch 4 에서 만들고 같은 batch 안에서 지우므로 영향 파일 표(실재 경로만)에는 없다. 워커의 편집 경계에는 batch 4 한정으로 그 경로를 연다.
- 이 TC 넷은 `render(element)` 의 DOM 을 읽는다. 페이지 HTML 문자열을 만들지 않으므로 `renderToReadableStream` 은 필요 없다.
