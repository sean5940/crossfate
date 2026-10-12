<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-0b
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-open-to-unlock-001, TC-open-to-unlock-002, TC-open-to-unlock-003, TC-open-to-unlock-004, TC-open-to-unlock-005, TC-open-to-unlock-006, TC-open-to-unlock-007, TC-open-to-unlock-008, TC-open-to-unlock-009, TC-open-to-unlock-010, TC-open-to-unlock-011, TC-open-to-unlock-012, TC-open-to-unlock-013, TC-open-to-unlock-014, TC-open-to-unlock-015, TC-open-to-unlock-016, TC-open-to-unlock-017, TC-open-to-unlock-018, TC-open-to-unlock-019, TC-open-to-unlock-020, TC-open-to-unlock-021, TC-open-to-unlock-022, TC-open-to-unlock-023, TC-open-to-unlock-024, TC-open-to-unlock-025, TC-open-to-unlock-026, TC-open-to-unlock-027, TC-open-to-unlock-031, TC-open-to-unlock-033, TC-open-to-unlock-035, TC-open-to-unlock-036, TC-open-to-unlock-037, TC-open-to-unlock-038, TC-open-to-unlock-040, TC-open-to-unlock-041, TC-open-to-unlock-042, TC-open-to-unlock-043]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0b: 테스트 계획의 자동 TC 37개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획(`context/TASK-0b.md`)의 widget·integration TC 전부. 진입 웨이브의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 자기 V 의 TC 를 돌려 red 에서 green 으로 가는지 볼 수 있다. CIC-0002 job 이 AC-open-to-unlock-024·026 을 포함한 인수 테스트의 상태를 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget TC(005·006·008·013·014·015·027): `test/acceptance/open-to-unlock/` 아래, 파일 머리 `// @vitest-environment jsdom`.
  - integration TC(001~004·007·009~012·016~026·031·033·035~038·040~043): `integration_test/acceptance/open-to-unlock/` 아래, 파일 머리 `// @vitest-environment node` 와 시각을 만들기 전 `process.env.TZ = 'UTC'`.
  - 테스트 이름 문자열 앞머리에 TC-ID 를 둔다(예: `it('TC-open-to-unlock-001 luck-deep 열기 전 리포트 자리에 본문이 없다', ...)`).
  - 공통 규칙(픽스처 리포트·본문 문장 금지 목록·`loadReportSections` 감시·`getPurchaseStore`/`getReportAccess` 모듈 대체·UX Key 와 문구 상수의 먼저 대조·기준 시각 C)은 TASK-0d 가 둔 지원 모듈을 쓴다. UX Key 와 UXDR-0002 문구 상수는 `brief.md` 5절 원문에서 옮긴다.
  - `unlockReport` 의 `FormData` 필드와 `confirmPayment` 의 결제 확인 모듈은 `context/TASK-0b.md` 4절(TASK-0a PR 대응표가 다르게 적었으면 그 값)을 따른다(테스트 계획 N절 2·3).
- 명시적 제외 (non-goals): device_manual TC(028·029·030·032·034·039)는 코드로 쓰지 않는다(사람 서명이 앵커). `apps/web/**`·`scripts/**`·CI·`vitest.config.ts` 를 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다(테스트 계획 4절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크(`corepack pnpm test --exclude '**/acceptance/**'`)가 인수 테스트를 돌리지 않아야 한다. 기존 테스트 파일은 그대로다.

## 3. 의존성

- 선행 task: TASK-0a(스텁과 테스트 의존성), TASK-0c(CI 필수 job 이 인수 테스트를 빼야 이 task 의 red 가 필수 체크를 막지 않는다), TASK-0d(공통 픽스처·지원 모듈)
- 외부 자원·결정: 없음. 결제 대행사·운영 저장소에 닿지 않는다(전역 `fetch` 대체, 메모리 저장소·기존 `sqliteD1()`·임시 파일 저장소).

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock | sort -u` 출력이 frontmatter `authors` 의 37개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고, widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 4절의 층 배정과 같다).
- [ ] V2 [integration·widget] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 스텁 위에서 돌리면 모듈 import·수집·변환 오류가 0건이고, 37개 TC 가 모두 실패하며 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. vitest 요약과 TC 별 실패 사유 표가 PR 본문에 있다.
- [ ] V3 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V4 [static]: UX Key 상수(`uxKey(screen, element)` 결과)와 brief.md 5절 레지스트리 Key(`uxkey:` 를 뗀 값), `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO` 각 칸과 UXDR-0002 2절 문구를 먼저 대조하는 단언이 해당 TC 파일마다 있다(`rg -n "uxkey:|UXDR-0002" test/acceptance integration_test/acceptance` 결과를 PR 본문에 싣는다).
- [ ] V5 [static]: `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다.

## N. Notes

- 스텁이 어떤 TC 를 우연히 통과시키면(예: 누출 0 을 보는 TC 가 스텁의 빈 응답으로 통과, TC-open-to-unlock-043 의 `cancel` 0회) 그 TC 의 대조군(TC-open-to-unlock-040·041 의 연 상태 렌더, TC-open-to-unlock-003 의 환불 처리 중 `pre_open`)이나 테스트 계획이 적은 다른 관측(TC-open-to-unlock-043 의 `outcome`·`code`·`exitCodeOf`)을 먼저 단언해 assertion 으로 실패하게 한다. 관측을 테스트 계획보다 약하게 바꾸지 않는다.
- 페이지가 다른 async 서버 컴포넌트를 품어 `renderToString` 으로 HTML 이 나오지 않으면 `renderToReadableStream` 을 쓴다(테스트 계획 N절 5).
- 2026-10-12 재계획: 테스트 계획 새 판을 따라 TC-open-to-unlock-043 을 `authors` 에 더해 36개에서 37개로 늘렸다. TC-024·025·026·031·033·042 는 관측이 바뀌었다(`context/TASK-0b.md` N절 14). TASK-0c 는 `ultra.config.json` 이 이미 인수 테스트를 빼서 CI 만 고친다.
