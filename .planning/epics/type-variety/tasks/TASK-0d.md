<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: type-variety
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
implements: []
tested-by: []
authors: [TC-type-variety-001, TC-type-variety-002, TC-type-variety-003, TC-type-variety-004, TC-type-variety-005, TC-type-variety-006, TC-type-variety-007, TC-type-variety-008, TC-type-variety-009, TC-type-variety-010, TC-type-variety-011, TC-type-variety-012, TC-type-variety-013, TC-type-variety-014, TC-type-variety-015, TC-type-variety-016, TC-type-variety-017]
decided-by: [ADR-0079]
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/context/TASK-0d.md
  - .planning/epics/type-variety/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 17개와 바꾸기 전 덤프, 유형 키에 매인 앞 에픽 시험 고치기

## 1. 목적

테스트 계획의 TC 17개를 스텁 대상 인수 시험으로 옮긴다. 바꾸기 전 값을 덤프로 굳힌다. 새 가르는 값에서 깨질 앞 에픽 인수 시험도 구현보다 먼저 고친다.

- 연결되는 brief 능력: AC-type-variety-001~007 전부.
- 끝나면: 새 동작을 보는 시험은 assertion 으로 실패하고 지금 동작을 지키는 다섯은 통과한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `test/acceptance/type-variety/`(시험 파일과 `fixtures/base-dump.json`)
  - `test/acceptance/reading-accuracy-fix/timing.test.ts`(TC-reading-accuracy-fix-001 의 첫 관측)
  - V6 이 찾아낸 앞 에픽 인수 시험 파일(`test/acceptance/`·`integration_test/acceptance/`)
  - `.planning/epics/type-variety/impl/TASK-0d.md`(구현 문서)
- 명시적 제외: 제품 코드와 `apps/web/test-support/`(엔지니어 소유). 앞 에픽의 바꾸기 전 덤프. 실행 환경 파일(`vitest.config.ts` 는 지금 설정으로 충분하다). 앞 에픽 시험의 단언을 지우거나 넓히기.
- 건드리면 회귀 나는 것: TC-reading-accuracy-fix-001 의 「맞춘 소축이 모두 한쪽이면 그쪽 글자」 관측, TC-reading-accuracy-fix-003, `blockNetwork()` 되돌리기.

## 3. 의존성

- 선행 task: TASK-0a(스텁·시험 도움·덤프 명령).
- 외부 자원·결정: 경계 표의 입춘 날짜·시각을 확인할 한국천문연구원 24절기 표(N절 기본 갈래).

## 4. 검증 기준

- [ ] V1: `corepack pnpm exec vitest run test/acceptance/type-variety` 에서 시험 17개가 모두 돈다(skip 0). 시험 이름 앞머리는 `TC-type-variety-NNN` 이다. 001~007·009~013 은 assertion 으로 실패하고 import·타입·실행 오류로 실패하는 시험이 0 이다.
- [ ] V2: 같은 실행에서 승인된 테스트 계획이 `baseline: green` 을 단 008·014·015·016·017 은 통과한다. 다른 TC 가 통과하면 그 단언이 스텁을 가리지 못하는 것이라 고친다.
- [ ] V3: `test/acceptance/type-variety/fixtures/base-dump.json` 은 이 브랜치에서 `node apps/web/scripts/dump-type-variety-base.ts --base-commit <갈라진 epic/type-variety 커밋 40자>` 로 뽑았다. 같은 명령을 `--out <임시 파일>` 로 한 번 더 돌려 `cmp` 로 견주면 같다. `baseCommit` 이 그 커밋이다.
- [ ] V4: 덤프가 계획과 맞다. 시험이 `sampleB` 1,200건의 id 가 점검 표본 B 와 같은지, `resultPages` id 가 `page-00`~`page-33` 인지, 공유가 개인 12·그룹 10·궁합 10건인지 단언한다. 공유 종류마다 바뀌는 입력 셋이 `typeKeyOf(verdicts, deriveDomainCuts(<표본 A 의 subAxes>))` 에서 덤프의 유형 키와 다른지도 단언한다. 한 칸을 다른 값으로 바꾼 사본을 넘기면 그 단언이 실패하는지 한 번 확인해 구현 문서에 적는다.
- [ ] V5: TC-reading-accuracy-fix-001 의 첫 관측이 `timingLetterDirection(subAxes, TYPE_DOMAIN_CUTS.E)` 를 기준으로 쓴다. `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix/timing.test.ts` 가 에픽 시작 커밋 `3454320c` 에서 통과하던 시험을 모두 통과한다.
- [ ] V6: 유형 키에 매인 앞 에픽 시험을 찾아 고친 표가 구현 문서에 있다. N절 「미리 재기」 로 새로 실패한 시험마다 실패한 단언, 원인(유형 키·유형 이름, 재생성 자료, 그 밖), 고친 값과 근거를 적는다. `git diff epic/type-variety...HEAD -- test/acceptance integration_test/acceptance ':!test/acceptance/type-variety'` 에서 지운 `expect(` 줄 수가 더한 줄 수보다 많지 않다.
- [ ] V7: `git diff --name-only epic/type-variety...HEAD` 의 경로가 모두 `test/`·`integration_test/`·`.planning/epics/type-variety/impl/` 아래다. `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- TC 원문과 표본 규칙은 `context/TASK-0d.md` 다. 실제 이름은 `context/TASK-0a.md` 1절과 `impl/TASK-0a.md` 다.
- 시험 파일 나누기(권장): `distribution.test.ts`(001·002), `regeneration.test.ts`(003·004), `birth-cell.test.ts`(005·006), `cell-text.test.ts`(007·009·010), `pages.test.tsx`(008·011), `shares.test.ts`(012·013), `analytics.test.tsx`(014~017). 한 파일 머리(`beforeAll`)에서 다른 TC 몫 값을 단언하지 않는다. TC 마다 자기 본문에서 단언한다.
- 덤프를 epic root 시작 커밋이 아니라 TASK-0a 머지 뒤에 뽑는 까닭: 덤프 명령이 TASK-0a 에 있다. TASK-0a 는 결과를 바꾸지 않고 그 V2 가 1,200건 동일로 지킨다. 그래서 값은 「바꾸기 전 빌드」 와 같다(ADR-0079 2.7).
- 기댓값은 스텁이 가린다. TC-type-variety-006 은 `null` 0건을, 010 은 본 칸 수 4,392 를, 012 는 개인 링크의 `birthCell` 이 `null` 이 아님을, 013 은 지문 속 칸 이름이 비지 않음을 함께 단언한다. 스텁에서 빈 값끼리 같아 통과하는 일을 막는다.
- TC-type-variety-002 의 기대값은 `context/TASK-0d.md` 1.4 의 셈을 시험 안에서 따로 짜서 얻는다. `deriveDomainCuts`·`medianOf`·`roundCut`·`effectiveTypeCount`·`domainLetterShares`·`CUT_*` 를 그 셈에 쓰지 않는다. 미리 잰 값은 출력에서 견주기만 하고 기대값으로 박지 않는다. 이 시험의 제한 시간은 120초다.
- TC-type-variety-002 는 스텁 상수(모든 영역 0)에서 기대 `cut` 과 달라 실패한다. 따로 짠 셈과 `deriveDomainCuts` 의 결과가 다르면 시험을 `deriveDomainCuts` 에 맞추지 않는다. 1.4 와 견주어 틀린 쪽을 찾는다. 기본 갈래: `deriveDomainCuts` 가 틀렸으면 제품 코드는 고치지 않고 진행한다. 다른 영역과 두 값을 구현 문서와 PR 본문에 적는다. TASK-1 이 그 함수를 고친다(ADR-0079 2.1). V4 의 바뀌는 입력과 V6 의 미리 재기는 시험이 따로 셈한 값으로 본다.
- 결과 묶음과 task 의 짝: TASK-1 이 001~004·008 을, TASK-2 가 005~007·009~017 을 green 으로 만든다. TASK-1 만 머지된 때에 TC-type-variety-012 가 red 인 것은 정상이다.
- TC-type-variety-003 의 「깨끗한 체크아웃」 은 `git status --porcelain -- apps/web packages` 가 빈 것으로 본다. 앞 에픽 `test/acceptance/reading-accuracy-calendar/regeneration.test.ts` 가 같은 방식이다.
- 미리 재기(V6): 커밋하지 않는 손질로 `packages/axes/src/type-cuts.generated.ts` 의 값을 `impl/TASK-0a.md` 의 V5 값으로 바꾼다. 손질 전후로 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 새로 실패한 시험을 모은다. 끝나면 `git diff --name-only -- packages` 가 빈 것을 확인한다.
  - 유형 키·유형 이름·시기 글자를 글자로 박은 단언만 고친다. 박은 입력은 그대로 두고 기대값을 새 값으로 바꾼다. 그 시험은 TASK-1 이 머지될 때까지 red 다. 표에 「TASK-1 뒤 green」 으로 적는다.
  - 유형 키를 앞뒤로 견주는 시험이 `typeKeyOf` 를 오라클로 쓸 수 있으면 그 길을 고른다. 그러면 지금도 green 이다.
  - 재생성 자료(골든·세부형 표·기준 파일)가 옛것이라 나는 실패는 고치지 않는다. TASK-1 이 자료를 다시 뽑는다. 표에 적기만 한다.
- 에픽 시작 커밋에도 실패하는 앞 에픽 시험이 있다(앞 에픽 기록으로 68건쯤). 그 시험은 고치지 않는다. 시작 커밋의 실패 이름 목록을 구현 문서에 남겨 TASK-1·TASK-2 가 견주게 한다. 시작 커밋 트리는 `git worktree add` 로 띄운다.
- 기본 갈래(경계 표 출처): 워커가 한국천문연구원 표를 열 수 있으면 여섯 해 입춘의 날짜·시각을 확인하고 출처와 날짜를 시험 파일 머리에 적는다. 열 수 없으면 표의 숫자를 그대로 쓰고 「공개 출처 미확인」 을 시험 머리와 PR 본문에 적고 진행한다. 이때 `jieEntry` 가 낸 입춘 시각이 표의 시각대와 같은지 견주어 함께 적는다. 표가 AC 가 요구한 행 종류를 모두 담기 때문이다(테스트 계획 상류 확인 요청 1).
- 확인한 날짜나 시각대가 표와 다르면 그 해의 행만 확인한 값으로 고치고 다른 점을 PR 본문에 적는다(같은 요청의 (가) 끝 문장).
- 남은 위험: TC-type-variety-013 은 둘째 자식 프로세스의 `TZ` 를 바꾼다. 시험 코드가 `spawnSync` 의 `env` 로 넘긴다. 명령줄 환경값 접두를 쓰지 않는다.
