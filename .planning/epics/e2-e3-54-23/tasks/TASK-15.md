<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-07
last-reviewed: 2026-11-07
status: done
epic-key: e2-e3-54-23
task-id: TASK-15
deps: [TASK-0m, TASK-14]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-e2-e3-54-23-001, TC-e2-e3-54-23-009, TC-e2-e3-54-23-012, TC-e2-e3-54-23-015, TC-e2-e3-54-23-020, TC-e2-e3-54-23-021, TC-e2-e3-54-23-033]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-15-c41600203739
---

# TASK-15: 새 판 테스트 계획대로 화면 유형 이름(앞말 포함)과 운세 달력 묶음을 보는 TC 일곱을 고쳐 쓰고 골든 year-calendar 를 새 칸으로 다시 뽑아 TASK-14 스텁 위에서 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): Q-e2-e3-54-23-03 답 「시험 고치기」 를 받은 테스트 계획 새 판의 1절 공통 규칙 「화면 유형 이름」·「운세 달력 묶음」, 골든 `year-calendar.<locale>.json` 칸 이름, 2·3절의 TC-e2-e3-54-23-001·009·012·015·020·021·033(원문 사본 `context/TASK-15.md`). TC-ID 와 덮는 AC 는 그대로다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-16·17 이 결과 화면 유형 이름(앞말 포함)이 기준 시각에 따라 바뀌지 않는 것, 앞말 글도 현재 국면 낱말 검사를 받는 것, 운세 달력 묶음이 같은 기준 시각에서 바꾸기 전과 같은 것을 red 에서 green 으로 가는 것으로 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 테스트 이름 앞머리의 TC-ID 와 파일 이름(`task2-`·`task4-` 류)은 그대로 둔다.
  - `integration_test/acceptance/e2-e3-54-23/task2-type-stability.test.ts`: TC-001 을 새 원문대로 고쳐 쓴다(P7 고르기와 `no prefixed sample` 출력, 스냅숏의 `shownTypeName` 대조, 렌더 `TYPE_NAME_KEY` 글과 `shownTypeName` 대조, P7 이 있으면 앞말이 붙은 이름인지). 같은 파일의 TC-002 는 바꾸지 않는다.
  - `integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts`: TC-033 에 `typeSnapshot(sample[0].input, 'ko', t)` 의 `shownTypeName` 대조와 앞말이 붙는 표본 인원 출력 한 줄을 더한다. 같은 파일의 TC-034 는 바꾸지 않는다.
  - `integration_test/acceptance/e2-e3-54-23/task4-reference-time.test.ts`: TC-009 를 `yearCalendarSnapshot({ person, pair }, 'ko', ref)` 로 옮긴다(`yearText` 가 `yearFortuneText` 와, `week` 가 `kstWeekKey(ref)` 와 같음, `yearFortuneText.length` 3). TC-008·011 은 바꾸지 않는다.
  - `test/acceptance/e2-e3-54-23/task4-golden.test.tsx` 와 골든 `test/acceptance/e2-e3-54-23/__golden__/year-calendar.ko.json`·`year-calendar.en.json`: TC-012 를 `yearCalendarSnapshot` 대조로 옮기고 골든을 `YearCalendarSnapshot` 칸(`yearText`·`week`·`weeklyLine`·`days`)으로 다시 뽑는다. 뽑는 커밋은 지금 골든의 `source_commit`(epic root 가 갈라진 main 커밋) 그대로이고 그 커밋에 있는 심볼(`computeWeeklyBasis`·`weeklyLine`·`kstWeekKey` 와 그때의 올해 운세 문장 함수)만 쓴다. `pair` 는 1절 「운세 달력 묶음」 대로 입력이 P3 이면 P1, 아니면 P3 과 묶는다. 뽑는 코드는 `__golden__/extract/` 안에서 고치고 `extracted_by` 를 그 명령으로 적는다. 더는 쓰지 않는 `integration_test/acceptance/e2-e3-54-23/support/year-calendar.ts` 는 지우거나 둔다(다른 시험이 import 하면 둔다).
  - `integration_test/acceptance/e2-e3-54-23/task3-current-phase-words.test.ts`: TC-015 에 `TYPE_NAME_PREFIXES[locale]` 의 모든 앞말 검사와 그 키 목록·비어 있지 않음 머리 단언을 더한다.
  - `integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts`: TC-020·021 의 `TYPE_NAME_KEY` 기대값을 `shownTypeName(..., splitCountOf(input), locale)` 로 고친다. 같은 파일의 다른 TC 는 바꾸지 않는다. 옛 결과 덤프(`legacy-results.json`)의 `before.typeName` 이 화면에 보인 글(앞말 포함)인지 확인하고 그렇지 않으면 같은 `source_commit` 에서 다시 뽑는다.
  - 1절 「화면 유형 이름」 머리 단언(`typeNamePrefix`·`shownTypeName`·`TYPE_NAME_PREFIX_MIN_SPLITS`·`splitCountOf.length`)은 지원 모듈의 도움 함수 하나로 두고 그 심볼을 쓰는 테스트(001·020·021·033) 몸체 첫머리에서 부른다. 파일 머리·`beforeAll`·`describe` 머리에 두지 않는다. 같은 파일의 다른 TC(002·034 와 task5 파일의 014·016·024)가 TASK-16 몫 값을 견주어 함께 red 가 되지 않게 하려는 것이다(`plan-qa-07`). 같은 까닭으로 각 테스트는 실패를 assertion 으로만 낸다(스텁의 `''`·`null`·빈 배열에서 예외가 아니라 `expect` 불일치).
  - 공통 규칙·지원 모듈은 TASK-0d 의 `support/**` 를 쓰고 필요하면 같은 디렉터리 안에서 넓힌다.
- 명시적 제외 (non-goals): 위 일곱 밖 TC 의 단언, `apps/web/**`(시험 도움 모듈 포함, TASK-14·16 몫), `packages/**`, 공유 설정 파일, 앞 에픽 인수 시험(그 렌더 골든은 TASK-16·17 의 시험 수정 경로), Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 위 일곱 밖 이 에픽 TC 와 앞 에픽 인수 테스트의 지금 통과·실패 상태(TC-002~008·011·013·034·035·007·027·031·032 통과), TASK-0d `env:` 테스트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-14(새 심볼 스텁)
- 외부 자원·결정: 스텁 위에서 assertion 이 아닌 실패(import·타입·예외)가 나오면 TASK-14 스텁 결함인지 먼저 본다. 스텁에서 통과해 버리는 고쳐 쓴 테스트가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 blocked 사유에 적는다(`plan-qa-04`). 표본에 앞말이 붙는 사람이 없어도 TC-001 은 원문대로 P7 없이 돌고 실패로 보지 않는다.

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration·golden]: `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 결과에서 이름이 `TC-e2-e3-54-23-001`·`009`·`012`·`015`·`033` 으로 시작하는 테스트가 각각 하나 이상 있고 모두 실패하며 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. `TC-e2-e3-54-23-020`·`021` 테스트도 assertion 으로 실패한다. `TypeError`·`ENOENT`·import 실패·제한 시간 초과로 끝난 테스트가 0개다. TC 별 테스트 수와 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V2 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌린 테스트별 통과·실패 표가 PR 본문에 있고, V1 의 일곱 TC 테스트 밖의 모든 테스트가 base 와 같은 결과다(TC-002·034·035·007·027·031·032 통과, 앞 에픽 인수 테스트와 `env:` 테스트 통과).
- [ ] V3 [golden]: 골든 `year-calendar.ko.json`·`year-calendar.en.json` 의 `source_commit` 이 고치기 전과 같고, 입력 P1~P6 마다 `yearText`·`week`·`weeklyLine`·`days` 칸이 있으며 `week` 가 `kstWeekKey(2026-09-06T00:00:00+09:00)` 값 하나다. 같은 커밋에서 뽑는 명령을 두 번 돌린 두 출력이 바이트 단위로 같다(`plan-qa-09`, 두 출력의 sha256 을 PR 본문에 적는다). 옛 골든의 `sentence` 값과 새 골든의 `yearText` 가 입력마다 같은지 표로 적는다(다르면 까닭을 적는다).
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 와 `corepack pnpm typecheck` 가 종료 코드 0 이다. 고친 테스트 몸체 일곱의 전문이 PR 본문에 있고, 화면 유형 이름 머리 단언 도움 함수를 부르는 곳이 001·020·021·033 테스트 몸체 첫머리뿐이다(`rg -n "<도움 함수 이름>" test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 출력).
- [ ] V5 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 `.planning/epics/e2-e3-54-23/impl/TASK-15.md` 밖의 경로를 내지 않는다.

## N. Notes

- 2026-11-07 S4a 재계획에서 새로 두었다(INDEX N절). 일곱 TC 는 TASK-0b 가 앞 판으로 썼고 TASK-0b 는 done 이라 다시 열지 않는다. 이 task 가 새 원문으로 고쳐 쓴다(TC-034 를 고쳐 쓴 TASK-10 과 같은 꼴). 고쳐 쓴 TC 를 `tested-by` 로 가진 끝나지 않은 엔지니어 task(TASK-16·17·8)는 모두 이 task 뒤에 온다. 같은 TC 를 가진 TASK-11·3·4 는 done 이다.
- TC-020·021 은 TASK-17 전에는 base 에서도 실패한다(결과 화면 시기 칸·결과 보기 추적이 아직 없다). 그래서 V1 은 두 TC 의 실패 사유가 assertion 인지만 본다.
- 표본에서 앞말이 붙는 사람 수와 P7 의 id 는 스텁에서 셀 수 없다(스텁 `typeNamePrefix` 가 늘 `null`). 실제 값은 TASK-16 V1 이 실행 출력에서 적는다.
- 남은 위험: 골든을 다시 뽑는 커밋에 `computeWeeklyBasis`·`weeklyLine` 이 없으면 원문대로 뽑을 수 없다. 그때는 다른 커밋을 고르지 말고 blocked 로 올려 테스트 계획 1절 「골든 파일」 을 고칠 상류 결함으로 적는다.
