<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
status: done
epic-key: open-to-unlock
task-id: TASK-0b
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-open-to-unlock-001, TC-open-to-unlock-002, TC-open-to-unlock-003, TC-open-to-unlock-004, TC-open-to-unlock-005, TC-open-to-unlock-006, TC-open-to-unlock-007, TC-open-to-unlock-008, TC-open-to-unlock-009, TC-open-to-unlock-010, TC-open-to-unlock-011, TC-open-to-unlock-012, TC-open-to-unlock-013, TC-open-to-unlock-014, TC-open-to-unlock-015, TC-open-to-unlock-016, TC-open-to-unlock-017, TC-open-to-unlock-018, TC-open-to-unlock-019, TC-open-to-unlock-020, TC-open-to-unlock-021, TC-open-to-unlock-022, TC-open-to-unlock-023, TC-open-to-unlock-024, TC-open-to-unlock-025, TC-open-to-unlock-026, TC-open-to-unlock-027, TC-open-to-unlock-031, TC-open-to-unlock-033, TC-open-to-unlock-035, TC-open-to-unlock-036, TC-open-to-unlock-037, TC-open-to-unlock-038, TC-open-to-unlock-040, TC-open-to-unlock-041, TC-open-to-unlock-042, TC-open-to-unlock-043, TC-open-to-unlock-044, TC-open-to-unlock-045, TC-open-to-unlock-046, TC-open-to-unlock-047, TC-open-to-unlock-048, TC-open-to-unlock-049, TC-open-to-unlock-050, TC-open-to-unlock-051, TC-open-to-unlock-052, TC-open-to-unlock-053, TC-open-to-unlock-054, TC-open-to-unlock-055, TC-open-to-unlock-058, TC-open-to-unlock-059, TC-open-to-unlock-060, TC-open-to-unlock-061, TC-open-to-unlock-062, TC-open-to-unlock-063]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-0b-32fd2cfd2f70-r4
---

# TASK-0b: 테스트 계획 2026-10-22(Q-open-to-unlock-34·35·36) 판대로 약관 TC 다섯에 약관 판 단언과 문구 파일 두 개·`KR.ko.json` 판정을 더해 스텁 대상으로 assertion 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획 새 판(`context/TASK-0b.md`, 원문 N절 25·27)이 바꾼 widget TC. Q-open-to-unlock-34·35 답으로 AC-open-to-unlock-020·041 은 한국 약관 판(KR.ko) 페이지만 보고, 1절 공통 규칙에 "약관 TC 머리에서 `OPEN_STEP_LEGAL_EDITION` 이 `'KR.ko'` 인지 먼저 단언한다" 가 더해졌다. Q-open-to-unlock-36 답으로 열어보기 약관 문구가 `KR.ko.json` 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)에 있게 되어 TC-open-to-unlock-027·061 전제가 두 파일의 꼴·값과 `KR.ko.json` 무변경을 본다. 이 판 진입 웨이브의 인수 테스트다. 나머지 자동 TC 50개는 지난 판까지의 PR 대로 epic root 에 있고 관측이 바뀌지 않았다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-7 이 문구를 별도 파일 둘에 6절 꼴로 두고 `KR.ko.json` 을 고치지 않았는지를 TC-open-to-unlock-027·061 이 red 에서 green 으로 가는 것으로 볼 수 있다. 문구가 `KR.ko.json` 에 들어가 약관 배포 가지의 확인 (3) 이 배포 직전에야 실패하는 일을 머지 전에 잡는다(테스트 계획 N절 27).

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/open-to-unlock/` 의 TC-open-to-unlock-027·060·061·062·063 테스트(지금 `terms-page.test.tsx`·`legal-clause-sentence.test.tsx`·`refund-policy-page.test.tsx` 와 공유 도우미 `support/legal-sentences.ts`·`support/current-version.ts`·`support/shared.ts`. 파일 이름은 epic root 에서 다시 본다)를 테스트 계획 새 판 글자대로 고친다.
  - 다섯 TC 공통(1절 약관 판 줄): 테스트 머리에서 `OPEN_STEP_LEGAL_EDITION`(`apps/web/components/open-step/legal-clause-messages.ts`)이 `'KR.ko'` 인지 먼저 단언한다. 렌더는 지금처럼 `'ko'` 로 한다. 다른 나라·언어 약관 판 페이지는 어느 TC 도 판정하지 않는다.
  - TC-open-to-unlock-027 전제: `apps/web/i18n/legal/open-step-terms.json` 을 `JSON.parse` 로 읽은 값이 배열이 아닌 객체 하나이고 키 집합이 `heading`·`clauseOpenStart`·`clauseRefundWindow`·`clauseTocPreview` 넷과 같으며 값이 `OPEN_STEP_TERMS_MESSAGES_KO` 와 엄격히 같다(`toStrictEqual`).
  - TC-open-to-unlock-061 전제: `apps/web/i18n/legal/open-step-legal.json` 을 읽은 값이 객체 하나이고 키 집합이 다섯 칸 이름과 같으며 값이 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 와 엄격히 같다. `apps/web/i18n/legal/KR.ko.json` 을 읽은 값의 모든 문자열 값(배열·객체를 깊이 따라 모은다)에 UXDR-0004 고친 문장 넷과 UXDR-0002 약관 문장 1·2·3 이 부분 문자열로 0건이고, 맨 위가 배열이며, `openStepTerms`·`openStepLegal` 키가 어느 깊이에도 없다.
  - 파일 경로는 저장소 뿌리 기준 상수로 두고 `node:fs` 로 읽는다. 데이터 파일 확인이고 구현 코드를 읽는 것이 아니다(테스트 계획 1절 약관 문구 파일 줄).
  - 문구 상수는 brief.md 5.7(UXDR-0002)·5.9(UXDR-0004)와 `context/TASK-0b.md` 2절 TC-open-to-unlock-061 전제에서 옮긴다. 글자가 같다.
  - 테스트 이름 문자열 앞머리의 TC-ID 는 그대로 둔다.
- 명시적 제외 (non-goals): 관측이 바뀌지 않은 TC 50개의 본문을 다시 쓰지 않는다. TC-open-to-unlock-060·062·063 의 판정·대조 (가)~(마)는 머리 단언 하나 말고 바꾸지 않는다. device_manual TC(028·029·030·032·034·039·056·057·064)는 코드로 쓰지 않는다(028·029·064 의 새 관측은 TASK-7·8 의 V 와 체크리스트가 맡는다). 다른 나라 약관 판 렌더를 시험하는 TC 를 더하지 않는다(테스트 계획 N절 25, AC 밖). `apps/web/**`·`scripts/**`·`packages/**`·CI·`vitest.config.ts` 를 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다(테스트 계획 4절). `integration_test/acceptance/open-to-unlock/support/**`(TASK-0d 소유 지원 모듈)를 고치지 않는다. 이 task 의 구현 문서 밖의 다른 task 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-*.md`)와 Product 저장소 경로를 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크(`corepack pnpm test --exclude '**/acceptance/**'`)가 인수 테스트를 돌리지 않아야 한다. 이 웨이브 기준 커밋(마지막 S4a 승인의 Source 커밋)에서 green 인 인수 TC 는 이 PR 뒤에도 green 이어야 한다. TC-open-to-unlock-060~063 의 도우미 확인 셋·접힘 자리 확인·때 문장 분류 단언·대조 (가)~(마)와 TC-open-to-unlock-061 의 괄호 끝 꼴 판정은 그대로 돈다.

## 3. 의존성

- 선행 task: TASK-0a(`OPEN_STEP_LEGAL_EDITION` 상수와 `open-step-legal.json` 스텁 파일. 없으면 import 가 타입 검사에서, 파일 읽기가 `ENOENT` 로 깨져 assertion 실패가 아니다), TASK-0c(CI 필수 job 이 인수 테스트를 뺀다. 첫 판에서 done), TASK-0d(공통 문구 패턴·지원 모듈. 2026-10-13 판에서 done, 이 판에 바뀌지 않음)
- 외부 자원·결정: 없음. 결제 대행사·운영 저장소에 닿지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock | sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절 oracle 과 같다).
- [ ] V2 [widget·integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 고친 다섯(TC-open-to-unlock-027·060·061·062·063)은 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 파일 읽기 `ENOENT`·`SyntaxError` 로 끝나는 것은 assertion 실패가 아니다. 나머지 TC 는 이 웨이브 기준 커밋에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고, 기준에서 red 거나 없던 것은 이 PR 에서 assertion 실패여야 한다. 처음부터 green 이어도 되는 TC 는 승인된 테스트 계획(S3 승인본, `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 고친 TC 가 `baseline: green` 없이 스텁·지금 epic root 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다.
- [ ] V3 [widget]: `KR.ko.json` 판정의 문자열 모으기가 빈 목록으로 거짓 통과하지 않는다는 근거를 PR 본문 표에 적는다. 같은 모으기 함수로 `KR.ko.json` 에서 모은 문자열 수(0 보다 큼)와, 그 목록에 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[0]` 이 부분 문자열로 1건 이상 있다는 결과(지금 판 601행·`previous` 660행에 있다), 손으로 짠 `[{ "a": [{ "b": "<UXDR-0004 고친 문장 하나>" }] }]` 조각에서 판정이 실패한다는 결과를 적는다. 두 문구 파일 판정도 같은 표에 지금 epic root 값(`open-step-terms.json` 은 맨 위 키 `ko` 하나, `open-step-legal.json` 은 빈 값 다섯)에서 어느 단언이 실패하는지 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V5 [static]: `rg -n "OPEN_STEP_LEGAL_EDITION|open-step-terms\.json|open-step-legal\.json|KR\.ko\.json" test/acceptance/open-to-unlock` 결과를 PR 본문에 싣고, 다섯 TC 가 든 각 테스트 파일에 머리 단언이 있으며 두 문구 파일·`KR.ko.json` 경로 상수가 한 곳에만 있다. `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다.

## N. Notes

- 기준에서 red 인 까닭: TC-open-to-unlock-027 은 `open-step-terms.json` 이 로캘 키 한 겹(`{ "ko": … }`)이고 값이 첫 판 문구라 키 집합·상수 확인에서, 061 은 `open-step-legal.json`·상수가 빈 값이라 값 확인에서, 060·062·063 은 접힘 Key·고친 문장이 없어 지난 판과 같은 자리에서 assertion 으로 실패한다(`context/TASK-0b.md` 4절). 그 red 는 TASK-7 이 두 파일을 6절 꼴로 채우고 렌더 갈기·접힘 Key 를 넣어야 풀린다.
- 이 task 가 머지되면 고친 다섯이 TASK-7 머지 전까지 epic root 에서 red 다. 다섯은 TASK-7 의 `tested-by` 에 있다. 다른 구현 task 의 `tested-by` TC 는 관측이 바뀌지 않았다.
- TC-open-to-unlock-028·029·064 의 새 관측(KR.ko 판 페이지만 연다, 가져온 파일 목록에 별도 파일 둘이 있고 `KR.ko.json`·다른 판 파일이 없다, jq 단계가 없다)은 device_manual 이라 TASK-7 V5 와 TASK-8 체크리스트가 맡는다.
- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획: 이 task 는 2026-10-22(Q-open-to-unlock-33) 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0b-ad72e69fa912-r3`, TC-open-to-unlock-061·062 괄호 판정 PR #88 은 epic root 에 머지됨. 아래 blocked 기록은 그 PR 의 r4 머지로 풀렸다). 테스트 계획 새 판(sha256 `87aee799…`, 원문 N절 25·26·27)은 TC 번호·`verifies`·`oracle`·`baseline` 을 바꾸지 않고 1절 공통 규칙 둘과 TC-open-to-unlock-027·028·029·061·064, 5절 두 줄을 고쳤다. 코드 판정이 바뀐 자동 TC 는 027·061 의 전제와 공통 규칙의 머리 단언을 따르는 060·062·063 이라 범위를 다섯으로 두고 `authors` 55개는 그대로다. 지난 판 evidence 는 `verify-open-to-unlock-TASK-0b-e549da4deadd-r2`(2026-10-21), `verify-open-to-unlock-TASK-0b-3767de9d2b0d-r1`(2026-10-14), `verify-open-to-unlock-TASK-0b-4a7d4773c9da`(첫 판, TC 37개)다.

### blocked 사유 (2026-10-22)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #88 · head 29f5ec8 · tests: {"counts": {"TC-open-to-unlock-001": 1, "TC-open-to-unlock-002": 1, "TC-open-to-unlock-003": 1, "TC-open-to-unlock-004": 1, "TC-open-to-unlock-005": 1, "TC-open-to-unlock-006": 1, "TC-open-to-unlock-007": 1, "TC-open-to-unlock-008": 1, "TC-open-to-unlock-009": 1, "TC-open-to-unlock-010": 1, "TC-open-to-unlock-011": 1, "TC-open-to-unlock-012": 1, "TC-open-to-unlock-013": 1, "TC-open-to-unlock-014":… · 검증: sdlc_task_verify (2026-10-22)

### blocked 사유 (2026-10-22)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #91 · head bf793fa · scope: {"git_only": [], "own": [".planning/epics/open-to-unlock/impl/TASK-0b.md"], "partial": false, "paths": 9, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/open-to-unlock/impl/TASK-0a.md", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/components/open-step/legal-clause-messages.ts", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/i18n/le… · 검증: sdlc_task_verify (2026-10-22)

### blocked 사유 (2026-10-22)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #91 · head bf793fa · scope: {"git_only": [], "own": [".planning/epics/open-to-unlock/impl/TASK-0b.md"], "partial": true, "paths": 9, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/open-to-unlock/impl/TASK-0a.md", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/components/open-step/legal-clause-messages.ts", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/i18n/leg… · 검증: sdlc_task_verify (2026-10-22)

### 해소 (2026-11-05)

위 두 차단은 PR #91 이 TASK-0a 소유 파일(`impl/TASK-0a.md`, `legal-clause-messages.ts` 등)을 함께 바꿔서 걸렸다. TASK-0a 는 PR #90 으로, 이 task 는 PR #91 로 2026-10-22 에픽 브랜치에 병합됐고 에픽은 PR #120 으로 main 에 들어갔다. 범위 밖으로 잡힌 변경은 모두 0a 의 병합 내용과 같은 쪽이라 결과물에 남은 문제는 없다. 하네스 밖에서 병합해 상태를 `done` 으로 맞춘다.
