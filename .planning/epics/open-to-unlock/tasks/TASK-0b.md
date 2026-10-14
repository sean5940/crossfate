<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-14
status: blocked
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

# TASK-0b: 테스트 계획 새 판의 자동 TC 55개에 맞춰 바뀐 TC 를 고치고 새 TC 18개를 써서 새 관측이 스텁·지금 구현 대상으로 assertion 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획 2026-10-13 판(`context/TASK-0b.md`)의 widget·integration TC 전부. 이번 판 진입 웨이브의 인수 테스트다. 첫 판 TC 37개는 main 에 있다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 자기 V 의 TC 를 돌려 red 에서 green 으로 가는지 볼 수 있다. CIC-0002 job 이 새 판 관측(두 세션, 누구나 열기 고지, 궁합 유료 항목, KST 날짜 단위 환불 기간, `실행 시각` 첫 줄, 결제·계약 내용 화면, 약관 기존 조항)을 포함한 인수 테스트의 상태를 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 TC 18개: widget(047·049·050·051·052·053·059·060·061·062·063)은 `test/acceptance/open-to-unlock/` 아래 `// @vitest-environment jsdom`, integration(044·045·046·048·054·055·058)은 `integration_test/acceptance/open-to-unlock/` 아래 `// @vitest-environment node` 와 시각을 만들기 전 `process.env.TZ = 'UTC'`(044 는 같은 파일 안에서 세 시간대로 바꾼다).
  - 관측이 바뀐 TC 를 테스트 계획 새 판 글자대로 고친다: 두 세션(001·002·004·010·011·016·040), 누구나 열기 고지와 새 안내 문구(001·006·008·011·013), 궁합 유료 항목 칸·감시(005·007·012·016·017), KST 날짜 단위 환불 기간과 `windowLastSecond`·`환불 기간 마지막 시각`·`실행 시각` 첫 줄(019·021·022·023·035), 문구(024·026·027). `REFUND_WINDOW_MS` 를 단언하던 줄은 지운다.
  - 테스트 이름 문자열 앞머리에 TC-ID 를 둔다. 공통 규칙은 TASK-0d 가 둔 지원 모듈을 쓴다. UX Key 와 UXDR-0002·0003·0004 문구 상수는 `brief.md` 5절 원문에서 옮긴다.
  - TC-open-to-unlock-062·063 의 조항 제목 확인은 legal 페이지가 조항 제목을 `h2` 로 따로 그리는 구조(`context/TASK-0b.md` 4절)에 맞춰 문서 순서로 본다.
- 명시적 제외 (non-goals): device_manual TC(028·029·030·032·034·039·056·057·064)는 코드로 쓰지 않는다(사람 서명이 앵커). `apps/web/**`·`scripts/**`·`packages/**`·CI·`vitest.config.ts` 를 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다(테스트 계획 4절). 관측이 바뀌지 않은 TC 의 본문을 다시 쓰지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크(`corepack pnpm test --exclude '**/acceptance/**'`)가 인수 테스트를 돌리지 않아야 한다. 관측이 바뀌지 않은 TC(003·009·014·015·018·020·025·031·033·036·037·038·041·042·043)는 이 PR 뒤에도 green 이어야 한다.

## 3. 의존성

- 선행 task: TASK-0a(새 심볼 스텁과 시험 진입점·`payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns`), TASK-0c(CI 필수 job 이 인수 테스트를 빼야 이 task 의 red 가 필수 체크를 막지 않는다. 첫 판에서 done), TASK-0d(궁합 유료 항목 픽스처·두 세션·문구 패턴·시간대 도우미)
- 외부 자원·결정: 없음. 결제 대행사·운영 저장소에 닿지 않는다(전역 `fetch` 대체, 메모리 저장소·기존 `sqliteD1()`·`sqliteD1UpTo(4)`·임시 파일 저장소).

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock | sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고, widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절의 oracle 과 같다).
- [ ] V2 [integration·widget] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 새 TC 18개(044~055·058~063 가운데 자동 TC)는 TC-open-to-unlock-058 을 빼고 모두 실패하며 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. 처음부터 green 이어도 되는 새 TC 는 승인된 테스트 계획(S3 승인본, `context/TASK-0b.md` 2절)이 링크 줄에 `baseline: green` 을 단 TC 뿐이고 지금 판에서는 TC-open-to-unlock-058 하나다. 첫 판 TC 37개(001~027·031·033·035~038·040~043 가운데 자동 TC)는 이 웨이브 기준 커밋(마지막 S4a 승인의 Source 커밋)에서 green 이고 이 PR 에서도 green 이면 유지 TC 이고, 이 PR 에서 실패하면(새 관측을 단언해서) assertion 실패여야 하며, 기준에서 red 거나 없던 것은 assertion 실패여야 한다. 새 TC 가 `baseline: green` 없이 스텁·지금 main 에서 통과하면 이 task 에서 예외로 풀지 않는다. 대조군 단언(N절 첫 줄)으로 assertion 실패가 되게 고칠 수 없으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다(INDEX N절 상류 확인 요청 9). vitest 요약과 TC 별 결과(기준 커밋·이 PR)·사유 표가 PR 본문에 있다.
- [ ] V3 [integration·widget]: 같은 명령에서 2절 "건드리면 회귀 나는 것" 의 15개 TC 가 통과한다. 이 PR 전 main 결과와 견준 표가 PR 본문에 있다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V5 [static]: UX Key 상수와 brief.md 5절 레지스트리 Key(`uxkey:` 를 뗀 값), `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CONTRACT_MESSAGES_KO` 각 칸과 UXDR-0002·0003·0004 2절 문구, `OPEN_STEP_RETIRED_PHRASES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 AC 문장을 먼저 대조하는 단언이 해당 TC 파일마다 있다(`rg -n "uxkey:|UXDR-000[234]" test/acceptance integration_test/acceptance` 결과를 PR 본문에 싣는다). `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다.

## N. Notes

- 스텁이나 지금 구현이 새 TC 를 우연히 통과시키면(예: 누출 0 을 보는 TC 가 스텁의 빈 응답으로 통과) 그 TC 의 대조군(TC-open-to-unlock-048 의 연 뒤 렌더, TC-open-to-unlock-062·063 의 옛 문장을 덧붙인 대조, TC-open-to-unlock-050·061 의 상수 먼저 대조, TC-open-to-unlock-054 의 `refundWindowEndsAt` 전제)을 먼저 단언해 assertion 으로 실패하게 한다. 관측을 테스트 계획보다 약하게 바꾸지 않는다.
- 페이지가 다른 async 서버 컴포넌트를 품어 `renderToString` 으로 HTML 이 나오지 않으면 `renderToReadableStream` 을 쓴다(테스트 계획 N절 5).
- 이 task 가 머지되면 새 관측을 단언하는 TC 가 구현 task 머지 전까지 main 에서 red 다. 그 TC 는 모두 이번 판에 다시 연 구현 task(TASK-2·3·4·5·7)나 새 task(TASK-9)의 `tested-by` 에 있다. done 으로 남긴 TASK-1 과 채우기 출력 한 줄 때문에 다시 연 TASK-6 의 `tested-by` TC 는 관측이 바뀌지 않아 green 으로 남아야 한다(INDEX N절). TASK-8 의 TC 는 모두 device_manual 이다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0b-4a7d4773c9da`, TC 37개). 테스트 계획 새 판이 TC-open-to-unlock-044~064 를 더하고(자동 18개, device_manual 3개) 여러 TC 관측을 바꿔 `authors` 를 37개에서 55개로 늘렸다.
- 2026-10-14 재계획: 테스트 계획 새 판(sha256 `333e48f8…`)이 머리말에 `baseline: green` 규칙을 두고 TC-open-to-unlock-058 에만 그 칸을 달았다. TC 의 동작·관측은 바뀌지 않아 `authors` 55개와 V 항목 수는 그대로다. V2 의 green 허용을 "PR 본문에 까닭을 적으면 통과" 에서 새 TC 는 "S3 승인본의 `baseline: green` 칸이 있는 TC 만", 첫 판 TC 는 "기준 커밋에서도 green 인 유지 TC" 로 좁혔다. 작성 task 검증의 red-first 가 S3 승인본의 칸(`preserved`)과 기준 커밋 실행(`retained`)만 보고 이 task 글은 보지 않기 때문이다(pipeline.md S4b task 검증). 2026-10-14 blocked 사유 셋째·넷째·다섯째(`red_first_missing`, PR #73)의 TC 별 결과는 이 계획 세션이 보지 못했다. 그 원인이 `baseline: green` 이 없는데 green 인 TC 라면 INDEX N절 상류 확인 요청 9 로 간다.

### blocked 사유 (2026-10-14)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #73 · head 7b294f2 · scope: {"git_only": [], "own": [".planning/epics/open-to-unlock/impl/TASK-0b.md"], "partial": false, "paths": 54, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/open-to-unlock/impl/TASK-0d.md", "repo": "source"}]} · 검증: sdlc_task_verify (2026-10-14)

### blocked 사유 (2026-10-14)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #73 · head 3767de9 · tests: {"counts": {"TC-open-to-unlock-001": 1, "TC-open-to-unlock-002": 1, "TC-open-to-unlock-003": 1, "TC-open-to-unlock-004": 1, "TC-open-to-unlock-005": 1, "TC-open-to-unlock-006": 1, "TC-open-to-unlock-007": 1, "TC-open-to-unlock-008": 1, "TC-open-to-unlock-009": 1, "TC-open-to-unlock-010": 1, "TC-open-to-unlock-011": 1, "TC-open-to-unlock-012": 1, "TC-open-to-unlock-013": 1, "TC-open-to-unlock-014":… · 검증: sdlc_task_verify (2026-10-14)

### blocked 사유 (2026-10-14)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #73 · head 3767de9 · tests: {"counts": {"TC-open-to-unlock-001": 1, "TC-open-to-unlock-002": 1, "TC-open-to-unlock-003": 1, "TC-open-to-unlock-004": 1, "TC-open-to-unlock-005": 1, "TC-open-to-unlock-006": 1, "TC-open-to-unlock-007": 1, "TC-open-to-unlock-008": 1, "TC-open-to-unlock-009": 1, "TC-open-to-unlock-010": 1, "TC-open-to-unlock-011": 1, "TC-open-to-unlock-012": 1, "TC-open-to-unlock-013": 1, "TC-open-to-unlock-014":… · 검증: sdlc_task_verify (2026-10-14)

### blocked 사유 (2026-10-14)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #73 · head 3767de9 · tests: {"counts": {"TC-open-to-unlock-001": 1, "TC-open-to-unlock-002": 1, "TC-open-to-unlock-003": 1, "TC-open-to-unlock-004": 1, "TC-open-to-unlock-005": 1, "TC-open-to-unlock-006": 1, "TC-open-to-unlock-007": 1, "TC-open-to-unlock-008": 1, "TC-open-to-unlock-009": 1, "TC-open-to-unlock-010": 1, "TC-open-to-unlock-011": 1, "TC-open-to-unlock-012": 1, "TC-open-to-unlock-013": 1, "TC-open-to-unlock-014":… · 검증: sdlc_task_verify (2026-10-14)
