<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-001, TC-result-expectation-gap-002, TC-result-expectation-gap-003, TC-result-expectation-gap-004, TC-result-expectation-gap-005, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-009, TC-result-expectation-gap-010, TC-result-expectation-gap-011, TC-result-expectation-gap-012, TC-result-expectation-gap-013, TC-result-expectation-gap-014, TC-result-expectation-gap-015, TC-result-expectation-gap-016, TC-result-expectation-gap-017, TC-result-expectation-gap-018, TC-result-expectation-gap-019, TC-result-expectation-gap-020, TC-result-expectation-gap-021, TC-result-expectation-gap-022, TC-result-expectation-gap-023, TC-result-expectation-gap-024, TC-result-expectation-gap-025, TC-result-expectation-gap-026, TC-result-expectation-gap-027, TC-result-expectation-gap-028, TC-result-expectation-gap-029, TC-result-expectation-gap-033, TC-result-expectation-gap-034, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-0b-9e010e84bf24
---

# TASK-0b: 테스트 계획의 자동 TC 32개를 인수 테스트로 쓰고 바꾸기 전 유료 안내 자리 골든을 뽑아 스텁 대상으로 assertion 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 테스트 계획(`context/TASK-0b.md` 2절)의 widget·integration·golden TC 전부. 진입 웨이브의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 마다 자기 `tested-by` TC 가 red 에서 green 으로 가는 것으로 끝을 판정할 수 있다. 결과 페이지 배치·누출·반응 저장·집계·다시 쓰기 회귀가 머지 전에 테스트로 잡힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget·golden TC(004·005·008·010·011·014·015·016·017·023·024·026·034)는 `test/acceptance/result-expectation-gap/`, integration TC(001·002·003·006·007·009·012·013·018·019·020·021·022·025·027·028·029·033·035)는 `integration_test/acceptance/result-expectation-gap/` 에 둔다. 파일 머리에 `// @vitest-environment jsdom` 또는 `// @vitest-environment node` 를 둔다. 하위 파일 나누기는 이 task 가 정한다.
  - TC 마다 테스트 이름 문자열 앞머리에 TC-ID 를 둔다. 테스트 계획의 전제·동작·관측을 글자대로 옮긴다. 공통 규칙(Key 상수 대조, `server-only` 대체, 문구 상수 확인)은 파일 머리에서 먼저 단언한다.
  - TC-result-expectation-gap-008 골든: 이 task 브랜치의 기준(TASK-0a 머지 뒤 epic root, 결과 페이지 몸체는 main 과 같다)에서 `resultPageElement` 로 `R_MAIN` 을 세 구매 상태 × `ko`·`en` 으로 렌더해 리포트 자리 조각을 뽑아 `test/acceptance/result-expectation-gap/__golden__/paid-slot.<상태>.<locale>.html` 로 커밋한다. 뽑는 코드와 고른 선택자, 뽑은 커밋 sha 와 epic root 가 갈라진 main 커밋을 골든 머리 주석에 적는다. 스텁 동안 `R_MAIN` 을 고를 수 없으면(`READINGS` 가 빔) 기존 시험 결과 하나로 뽑고 그 id 를 머리 주석에 적으며 TC 본문은 `R_MAIN` 을 쓴다.
  - 스텁 대상에서 SQL·파일 오류 대신 assertion 으로 실패하게 한다. 예: 골든 파일이 없으면 `existsSync` 단언에서, 표가 없으면 `sqlite_master` 단언에서 먼저 실패한다. 실패를 skip 으로 감추지 않는다.
  - device_manual TC(030·031·032)는 코드로 쓰지 않는다(TASK-9 체크리스트가 서명 근거를 맡는다).
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일. 지원 모듈(`support/**`, TASK-0d 소유)을 고치지 않고 모자라면 PR 본문에 적는다. ADR-0019 의 비인수 단위 시험 둘(골든·문체, TASK-1·8). 앞 에픽 인수 테스트 고치기(위치 단언 고치기는 TASK-5).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크가 인수 테스트를 돌리지 않아야 한다. 이 웨이브 기준 커밋에서 green 인 앞 에픽 인수 TC 와 `env:` 테스트는 이 PR 뒤에도 green 이어야 한다.

## 3. 의존성

- 선행 task: TASK-0a(스텁·시험 진입점·이관. 없으면 import 와 SQL 이 깨져 assertion 실패가 아니다), TASK-0d(공통 지원 모듈)
- 외부 자원·결정: open-to-unlock 테스트 계획의 Key 상수와 luck-deep 픽스처를 그 에픽 지원 모듈에서 가져다 쓴다(테스트 계획 N절 3 넷째).

## 4. 검증 기준

- [ ] V1 [static]: `rg -o --no-filename "TC-result-expectation-gap-[0-9]{3}" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap | sort -u` 가 frontmatter `authors` 의 32개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고, oracle 이 widget·golden 인 TC 는 `test/acceptance/`, integration 인 TC 는 `integration_test/acceptance/` 아래다(테스트 계획 2·3절 oracle 과 같다).
- [ ] V2 [integration·widget·golden] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 에서 돌리면 모듈 import·수집·변환 오류가 0건이고 skip 이 0건이다. 32개 TC 가 모두 실패하고 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. `ENOENT`·`SyntaxError`·SQL 오류로 끝나는 것은 assertion 실패가 아니다. 승인된 테스트 계획은 `baseline: green` 을 단 TC 가 없으므로 처음부터 green 인 TC 를 이 task 에서 예외로 풀지 않는다. 대조군 단언으로 assertion 실패가 되게 고칠 수 없는 TC 가 있으면 그 TC 와 통과 까닭을 PR 본문에 적고 S3 테스트 계획을 고칠 상류 결함으로 돌려 이 task 를 blocked 로 둔다. 앞 에픽 인수 TC 는 기준 커밋과 이 PR 에서 결과가 같다. vitest 요약과 TC 별 결과·사유 표가 PR 본문에 있다.
- [ ] V3 [golden]: `__golden__/paid-slot.<상태>.<locale>.html` 여섯 파일이 있고 머리 주석에 뽑은 커밋 sha·epic root 가 갈라진 main 커밋·선택자·결과 id 가 있다. 여섯 파일이 비지 않았고 열기 전·연 구매 조각에 `ux.open_to_unlock.01.` Key 가 하나 이상, 사지 않음 조각에 기존 결제 진입 요소가 있다. 결과 페이지 몸체가 이 PR base 에서 main 과 같음을 `git diff --stat <갈라진 main 커밋> origin/epic/result-expectation-gap -- 'apps/web/app/[locale]/result/[id]/page.tsx'` 가 비어 있는 것으로 보인다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.
- [ ] V5 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**`(지원 모듈 `support/**` 제외)와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-0b.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다.

## N. Notes

- 이 task 가 머지되면 32개 TC 가 각 구현 task 머지 전까지 epic root 에서 red 다. TC 와 구현 task 의 짝은 `context/TASK-0b.md` 1절 표다.
- TC-result-expectation-gap-024·026 은 골든 파일(TASK-1)이 없어 red 다. 테스트 계획 N절 8 대로 골든 task 를 이 task 뒤에 두었다.
- 이달 운세 문장이 Source 에 없으면(INDEX N절 상류 확인 요청 1) TC-002 는 TASK-5 뒤에도 red 로 남는다. 그 판단은 이 task 몫이 아니다. 테스트 계획 글자대로 쓴다.
