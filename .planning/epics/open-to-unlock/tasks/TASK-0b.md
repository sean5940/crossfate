<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-21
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

# TASK-0b: 테스트 계획 2026-10-21 판대로 약관 TC 넷(060~063)을 지금 판 본문·때 문장 판정으로 고쳐 스텁 대상으로 assertion 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획 2026-10-21 판(`context/TASK-0b.md`, 원문 N절 22·23)이 바꾼 widget TC 넷. Q-open-to-unlock-31 답("지난 판 그대로")으로 AC-open-to-unlock-020·041 의 "없음" 판정을 「이전 판」 접힘을 뺀 지금 판 본문으로 좁혔고, 때 문장 판정을 `LEGAL_TIMING_PATTERNS`(단순 변심이 든 꼴)와 `TIME_MARKER_PATTERNS` 둘로 고쳤다. 이 판 진입 웨이브의 인수 테스트다. 나머지 자동 TC 51개는 2026-10-13·14 판대로 epic root 에 있고 관측이 바뀌지 않았다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-7 이 TC-open-to-unlock-060~063 을 돌려 「이전 판」 접힘에 Key 를 달고 지금 판 본문을 고친 뒤 red 에서 green 으로 가는지 볼 수 있다. 조항 제목과 때를 적지 않는 Hold 문장, 지난 판 글의 옛 문장이 올바른 구현을 거짓 실패시키지 않는다(2026-10-14 TASK-7 PR #79 가 멈춘 까닭).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/open-to-unlock/` 의 TC-open-to-unlock-060·061·062·063 테스트(지금 `refund-policy-page.test.tsx`·`legal-clause-sentence.test.tsx`·`terms-page.test.tsx` 와 공유 도우미 `support/widget-shared.ts`. 파일 이름은 epic root 에서 다시 본다)를 테스트 계획 새 판 글자대로 고친다.
    - 1절 지금 판 본문 규칙: 판정 글을 `currentVersionBodyText(container)` 로 얻고, 도우미 확인 셋((1) `PREVIOUS_VERSIONS_UX_KEY` 와 레지스트리 Key `uxkey:ux.open_to_unlock.03.previous_versions` 의 `uxkey:` 를 뗀 값, (2) 손으로 만든 조각에서 접힘 안 문장 빠짐·밖 문장 있음·조각 무변경, (3) 접힘 없는 조각에서 전체 글과 같음)을 먼저 단언한다. `title`·`aria-label` 검사와 문장 나누기도 접힘 요소와 그 안을 뺀 요소만 본다.
    - 1절 접힘 자리 확인: 접힘 Key 요소 0개나 1개, 1개면 `.previous_versions_label` 1개·접힘 안에 `open_terms`·`clause_*`·`refund_clause_*`·`terms_clause_*` 없음·그 Key 요소들이 문서 순서에서 접힘보다 앞. 0개면 그렇다고 한 줄 출력한다.
    - 1절 때 문장: `LEGAL_TIMING_PATTERNS` 를 `/제공이 시작/`·`/단순 변심[^.]*청약철회[^.]*제한/`·`/단순 변심[^.]*청약철회[^.]*할 수 없/` 로, `TIME_MARKER_PATTERNS` 를 원문 일곱 패턴으로 두고 두 패턴에 함께 맞는 조각만 때 문장으로 센다. 원문의 분류 단언(일곱 문장은 때 문장, 두 조항 제목·"제7조(청약철회가 제한되는 경우)"·예시 Hold 문장은 아님)을 테스트 머리에 둔다.
    - TC-open-to-unlock-060 의 접힘 밖·안 "168시간" 대조, TC-open-to-unlock-061 의 때 문장 셋 판정, TC-open-to-unlock-062·063 의 대조 넷((가) 접힘 밖 옛 문장 → 실패, (나) 접힘 안 옛 문장 → 통과(접힘이 없으면 `PREVIOUS_VERSIONS_UX_KEY` 를 단 `div` 를 더해 그 안), (다) 접힘 밖 새 결제 기준 때 문장 → 실패, (라) 접힘 밖 조항 제목 `h3`·번호 붙은 `p`·Hold 문장 `p` → 통과, 063 은 `h3` "유료 콘텐츠" 와 접힘 안 "168시간" `p` 를 더함)를 렌더 결과의 깊은 복제에 대해 원문대로 쓴다.
  - Key 문자열 상수 `previous_versions`·`previous_versions_label` 은 `context/TASK-0b.md` 3절(UX-open-to-unlock-03 4절 원문)에서 옮긴다. brief.md 5.3 Key 표의 두 행과 글자가 같다.
  - 테스트 이름 문자열 앞머리의 TC-ID 는 그대로 둔다.
- 명시적 제외 (non-goals): 관측이 바뀌지 않은 TC 51개의 본문을 다시 쓰지 않는다. device_manual TC(028·029·030·032·034·039·056·057·064)는 코드로 쓰지 않는다(TC-open-to-unlock-028·029·064 의 새 관측은 TASK-7·8 의 V 가 서명 준비를 맡는다). `apps/web/**`·`scripts/**`·`packages/**`·CI·`vitest.config.ts` 를 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다(테스트 계획 4절). `integration_test/acceptance/open-to-unlock/support/**`(TASK-0d 소유 지원 모듈)를 고치지 않는다. 이 task 의 구현 문서 밖의 다른 task 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-*.md`)를 고치지 않는다(2026-10-14 `scope_violation`).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크(`corepack pnpm test --exclude '**/acceptance/**'`)가 인수 테스트를 돌리지 않아야 한다. 이 웨이브 기준 커밋(마지막 S4a 승인의 Source 커밋)에서 green 인 인수 TC 는 이 PR 뒤에도 green 이어야 한다.

## 3. 의존성

- 선행 task: TASK-0a(`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 스텁), TASK-0c(CI 필수 job 이 인수 테스트를 뺀다. 첫 판에서 done), TASK-0d(공통 문구 패턴·지원 모듈. 2026-10-13 판에서 done, 이 판에 바뀌지 않음)
- 외부 자원·결정: 없음. 결제 대행사·운영 저장소에 닿지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock | sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절 oracle 과 같다).
- [ ] V2 [widget·integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 고친 TC 넷(TC-open-to-unlock-060·061·062·063)은 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 나머지 TC 는 이 웨이브 기준 커밋에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고, 기준에서 red 거나 없던 것은 이 PR 에서 assertion 실패여야 한다. 처음부터 green 이어도 되는 새 TC 는 승인된 테스트 계획(S3 승인본, `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 고친 TC 가 `baseline: green` 없이 스텁·지금 epic root 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언(도우미 확인 셋, 분류 단언, 대조 넷)으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다.
- [ ] V3 [widget]: 고친 넷의 테스트 안에서 1절 도우미 확인 셋, 때 문장 분류 단언, TC-open-to-unlock-062·063 의 대조 넷, TC-open-to-unlock-060 의 접힘 밖·안 대조가 판정보다 먼저 돈다. 대조 넷과 접힘 대조는 `currentVersionBodyText` 를 손으로 짠 같은 뜻의 시험 안 함수(접힘 요소를 뗀 깊은 복제의 `textContent`)로 바꿔 돌렸을 때 (가)·(다) 는 실패, (나)·(라) 는 통과를 내는지 PR 본문 표에 적는다(스텁이 빈 글을 내 대조가 판정 함수의 거짓 통과를 못 잡는 일을 막는다).
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V5 [static]: 고친 TC 파일에 `PREVIOUS_VERSIONS_UX_KEY` 와 레지스트리 Key 문자열 `uxkey:ux.open_to_unlock.03.previous_versions`·`uxkey:ux.open_to_unlock.03.previous_versions_label` 을 대조하는 단언이 있다(`rg -n "previous_versions" test/acceptance` 결과를 PR 본문에 싣는다). `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 밖의 경로를 담지 않는다.

## N. Notes

- 스텁 `currentVersionBodyText` 는 빈 문자열을 낸다. 그래서 고친 넷은 도우미 확인 (2)·(3) 에서 assertion 으로 먼저 실패한다. TASK-7 이 몸체를 채운 뒤에도 접힘 Key 가 없으면 접힘 자리 확인이 "0개" 로 읽고 페이지 전체를 지금 판 본문으로 봐 `previous` 의 옛 문장 때문에 red 다. 그 red 는 TASK-7 이 Key 를 달아야 풀린다(`context/TASK-0b.md` 4절).
- 이 task 가 머지되면 고친 넷이 TASK-7 머지 전까지 epic root 에서 red 다. 넷은 모두 TASK-7 의 `tested-by` 에 있다. 다른 구현 task 의 `tested-by` TC 는 관측이 바뀌지 않았다.
- 페이지가 다른 async 서버 컴포넌트를 품어 `renderToString` 으로 HTML 이 나오지 않으면 `renderToReadableStream` 을 쓴다(테스트 계획 N절 5).
- 2026-10-21 재계획: 이 task 는 2026-10-14 에 done 이었다(evidence `verify-open-to-unlock-TASK-0b-3767de9d2b0d-r1`, PR #73 은 epic root 에 머지됨, `authors` 55개). 테스트 계획 새 판(sha256 `3db35a33…`)은 TC 번호·`verifies`·`oracle`·`baseline` 을 바꾸지 않고 1절 공통 규칙 셋과 TC-open-to-unlock-028·029·060~064 의 관측을 바꿨다. 그 가운데 자동 TC 는 060~063 넷이라 범위를 넷으로 두고 `authors` 55개는 그대로다. 2026-10-14 판의 blocked 기록 다섯(`scope_violation` 하나, `red_first_missing` 넷)은 PR #73 에서 풀렸다. 첫 판 evidence 는 `verify-open-to-unlock-TASK-0b-4a7d4773c9da`(TC 37개)다.
