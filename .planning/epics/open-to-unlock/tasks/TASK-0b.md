<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
status: todo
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
---

# TASK-0b: 테스트 계획 2026-10-22 판대로 TC-061·062 에 법 조항 괄호 판정과 대조 (마)를 더해 스텁 대상으로 assertion 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획 2026-10-22 판(`context/TASK-0b.md`, 원문 N절 24)이 바꾼 widget TC. Q-open-to-unlock-33 답("확정 문장에 괄호 넣기")으로 UXDR-0004 2절의 환불 정책 「청약철회가 제한되는 경우」 고친 문장이 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 바뀌었고(brief.md 5.9), 테스트 계획이 TC-open-to-unlock-061 의 상수 값·괄호 끝 꼴 관측과 TC-open-to-unlock-062 의 괄호 판정·대조 (마)를 더했다. TC-open-to-unlock-063 은 대조 넷을 (가)~(라)로 밝히기만 했다. 이 판 진입 웨이브의 인수 테스트다. 나머지 자동 TC 52개는 2026-10-21 판까지의 PR 대로 epic root 에 있고 관측이 바뀌지 않았다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-7 이 TC-open-to-unlock-061·062 를 돌려 법 조항 괄호를 고친 문장 안에 넣고 문단에 남은 괄호 조각을 걷었는지(마침표가 한 번만 찍히는지) red 에서 green 으로 가는 것으로 볼 수 있다. 2026-10-21 TASK-7 PR #84 가 마침표 두 번으로 멈춘 자리를 자동 TC 가 잡는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/open-to-unlock/` 의 TC-open-to-unlock-061·062 테스트(지금 `legal-clause-sentence.test.tsx`·`refund-policy-page.test.tsx` 와 공유 도우미 `support/legal-sentences.ts`·`support/current-version.ts`. 파일 이름은 epic root 에서 다시 본다)를 테스트 계획 새 판 글자대로 고친다.
    - TC-open-to-unlock-061: 상수 확인의 `refundClauseWithdrawalLimit` 기대값을 괄호가 마침표 앞에 든 확정 문장으로 바꾼다. 그 값이 "(전자상거래법 제17조 제2항 제5호)." 로 끝나고 `/\.\s*\(/`·`/\.\s*\.$/` 가 맞지 않는 단언, `as="p"` 로 렌더한 `refund_clause_withdrawal_limit` 요소 텍스트가 괄호까지 담는 단언을 더한다. 때 문장 분류 단언(1절)은 그대로 둔다.
    - TC-open-to-unlock-062: `refund_clause_withdrawal_limit` 요소 텍스트가 "(전자상거래법 제17조 제2항 제5호)." 로 끝나고, 문서 순서에서 그 요소 밖 뒤로 처음 오는 비지 않은 텍스트 노드(`TreeWalker`)가 앞 공백을 떼고 `(`·`.` 로 시작하지 않으며, 가장 가까운 블록 요소(`p`·`li`·`dd`·`td`, 요소 자신이 `p` 면 그 부모)의 텍스트에 `/다\.\s*\(전자상거래법/`·`/\)\.\s*\./` 이 맞지 않는 괄호 판정을 더한다. 대조 (마)(요소 바로 뒤 형제 자리에 텍스트 노드 "(전자상거래법 제17조 제2항 제5호)." 를 넣으면 괄호 판정 실패, 그 대신 "." 하나를 넣어도 실패)를 렌더 결과의 깊은 복제에 대해 판정보다 먼저 돌린다.
    - TC-open-to-unlock-063: 대조 넷의 이름을 (가)~(라)로 맞추는 것만 한다. 괄호 판정과 대조 (마)를 이 TC 에 더하지 않는다(테스트 계획 N절 24, UXDR-0004 N절 상류 확인 요청이 답을 받기 전까지).
  - 확정 문장 상수는 brief.md 5.9(UXDR-0004 2절 표)와 `context/TASK-0b.md` 3절에서 옮긴다. 둘의 글자가 같다.
  - 테스트 이름 문자열 앞머리의 TC-ID 는 그대로 둔다.
- 명시적 제외 (non-goals): 관측이 바뀌지 않은 TC 52개(TC-open-to-unlock-060 포함)의 본문을 다시 쓰지 않는다. device_manual TC(028·029·030·032·034·039·056·057·064)는 코드로 쓰지 않는다(TC-open-to-unlock-029·064 의 새 관측은 TASK-7·8 의 V 와 체크리스트가 맡는다). `apps/web/**`·`scripts/**`·`packages/**`·CI·`vitest.config.ts` 를 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다(테스트 계획 4절). `integration_test/acceptance/open-to-unlock/support/**`(TASK-0d 소유 지원 모듈)를 고치지 않는다. 이 task 의 구현 문서 밖의 다른 task 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-*.md`)와 Product 저장소 경로를 고치지 않는다(2026-10-14·2026-10-21 `scope_violation`).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크(`corepack pnpm test --exclude '**/acceptance/**'`)가 인수 테스트를 돌리지 않아야 한다. 이 웨이브 기준 커밋(마지막 S4a 승인의 Source 커밋)에서 green 인 인수 TC 는 이 PR 뒤에도 green 이어야 한다. 2026-10-21 판 TC-open-to-unlock-060~063 의 도우미 확인 셋·접힘 자리 확인·때 문장 분류 단언·대조 (가)~(라)는 그대로 돈다.

## 3. 의존성

- 선행 task: TASK-0a(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OpenStepClauseSentence`·`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 스텁. 2026-10-21 판에서 done, 이 판에 새 심볼이 없어 다시 열지 않음), TASK-0c(CI 필수 job 이 인수 테스트를 뺀다. 첫 판에서 done), TASK-0d(공통 문구 패턴·지원 모듈. 2026-10-13 판에서 done, 이 판에 바뀌지 않음)
- 외부 자원·결정: 없음. 결제 대행사·운영 저장소에 닿지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock | sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절 oracle 과 같다).
- [ ] V2 [widget·integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 고친 둘(TC-open-to-unlock-061·062)은 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 나머지 TC 는 이 웨이브 기준 커밋에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고, 기준에서 red 거나 없던 것(TASK-7 머지 전이라 TC-open-to-unlock-060·063 이 여기 든다)은 이 PR 에서 assertion 실패여야 한다. 처음부터 green 이어도 되는 TC 는 승인된 테스트 계획(S3 승인본, `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 고친 TC 가 `baseline: green` 없이 스텁·지금 epic root 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다.
- [ ] V3 [widget]: TC-open-to-unlock-062 테스트 안에서 대조 (마) 두 갈래가 괄호 판정보다 먼저 돈다. 스텁 렌더에는 `refund_clause_withdrawal_limit` 요소가 없을 수 있으므로, 손으로 짠 같은 뜻의 올바른 조각(`p` 안에 Key `ux.open_to_unlock.03.refund_clause_withdrawal_limit` 인 `span` 이 확정 문장 전체를 담고 그 뒤에 다른 문장이 오는 꼴)과 PR #84 꼴의 틀린 조각(`span` 이 "…제한됩니다." 로 끝나고 뒤에 "(전자상거래법 제17조 제2항 제5호)." 텍스트 노드가 남은 꼴)에 괄호 판정을 돌린 결과(올바른 조각 통과, 틀린 조각 실패, 올바른 조각에 대조 (마) 두 갈래를 넣으면 둘 다 실패)를 PR 본문 표에 적는다. 판정 함수가 빈 입력이나 요소 없음에서 거짓 통과하지 않는지 보는 근거다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V5 [static]: 고친 TC 파일에 확정 문장 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 상수가 한 곳에만 있고 옛 값 "…제한됩니다." 로 끝나는 `refundClauseWithdrawalLimit` 기대값이 0건이다(`rg -n "전자상거래법|refundClauseWithdrawalLimit" test/acceptance` 결과를 PR 본문에 싣는다). `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다.

## N. Notes

- 스텁 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 는 확정 문장이 아닌 값을 내고 스텁 페이지에는 `refund_clause_withdrawal_limit` 요소가 없다. 그래서 고친 둘은 상수 확인과 Key 요소 확인에서 assertion 으로 먼저 실패한다. 그 red 는 TASK-7 이 확정 문장을 채우고 607행 문단의 괄호 조각을 걷어야 풀린다(`context/TASK-0a.md` 4.4).
- 이 task 가 머지되면 고친 둘이 TASK-7 머지 전까지 epic root 에서 red 다. 둘은 TASK-7 의 `tested-by` 에 있다. 다른 구현 task 의 `tested-by` TC 는 관측이 바뀌지 않았다.
- TC-open-to-unlock-063 에 괄호 판정이 없는 까닭: 이용약관 「유료 콘텐츠」 청약철회 제한 문장 뒤 괄호는 UXDR-0004 N절 상류 확인 요청(디자이너 몫)이 묻고 있고 지금 결정은 "그대로" 다. 답으로 terms 문장이 바뀌면 S3 테스트 계획이 먼저 바뀌고 이 task 가 다시 열린다(테스트 계획 N절 24).
- 2026-10-22 재계획: 이 task 는 2026-10-21 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0b-e549da4deadd-r2`, TC-open-to-unlock-060~063 을 지금 판 본문·때 문장 판정으로 고친 PR 은 epic root 에 머지됨). 테스트 계획 새 판(sha256 `bd2e92ec…`, 원문 N절 24)은 TC 번호·`verifies`·`oracle`·`baseline` 을 바꾸지 않고 TC-open-to-unlock-029·061·062·063·064 와 5절 한 줄을 고쳤다. 그 가운데 코드 판정이 바뀐 자동 TC 는 061·062 둘이라 범위를 둘(과 063 의 대조 이름)로 두고 `authors` 55개는 그대로다. 2026-10-21 판의 blocked 기록 둘(PR #82 `scope_violation`, Product 의 다른 에픽 경로와 `impl/TASK-0a.md`·`refund-policy-page.tsx`)은 그 판 PR 에서 풀렸다. 2026-10-14 판 evidence 는 `verify-open-to-unlock-TASK-0b-3767de9d2b0d-r1`, 첫 판 evidence 는 `verify-open-to-unlock-TASK-0b-4a7d4773c9da`(TC 37개)다.
