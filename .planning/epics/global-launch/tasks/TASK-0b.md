<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-0b
deps: [TASK-0a, TASK-0d]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-global-launch-001, TC-global-launch-002, TC-global-launch-003, TC-global-launch-004, TC-global-launch-005, TC-global-launch-006, TC-global-launch-007, TC-global-launch-009, TC-global-launch-010, TC-global-launch-011, TC-global-launch-013, TC-global-launch-014, TC-global-launch-015, TC-global-launch-016, TC-global-launch-017, TC-global-launch-018, TC-global-launch-019, TC-global-launch-020, TC-global-launch-021, TC-global-launch-022, TC-global-launch-023, TC-global-launch-024, TC-global-launch-025, TC-global-launch-026, TC-global-launch-027, TC-global-launch-028, TC-global-launch-029, TC-global-launch-030, TC-global-launch-031, TC-global-launch-032, TC-global-launch-033, TC-global-launch-034, TC-global-launch-035, TC-global-launch-036, TC-global-launch-037, TC-global-launch-038, TC-global-launch-040, TC-global-launch-041, TC-global-launch-042, TC-global-launch-045, TC-global-launch-046, TC-global-launch-047, TC-global-launch-048, TC-global-launch-049, TC-global-launch-050]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0b.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-11.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-0b-5c3d13a9c345
---

# TASK-0b: 테스트 계획의 자동 TC 45개를 인수 테스트로 쓰고 TASK-0a 스텁 대상으로 컴파일되며 assertion 으로 실패하는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획(Product `epics/global-launch/test-plan.md`, 원문 사본 `context/TASK-0b.md`) 2·3절의 oracle integration·widget TC 전부. device_manual TC 여섯(008·012·039·043·044·051)은 쓰지 않는다(사람 서명, TASK-11 이 준비).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 1~11 이 자기 `tested-by` TC 를 돌려 red 에서 green 으로 가는 것을 본다. CIC-0002 가 이 에픽 TC 를 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - widget TC 여섯(017·037·038·047·049·050): `test/acceptance/global-launch/*.test.tsx`, 파일 머리 `// @vitest-environment jsdom`.
  - integration TC 서른아홉(그 밖): `integration_test/acceptance/global-launch/*.test.ts(x)`, 파일 머리 `// @vitest-environment node`.
  - 테스트 이름 문자열 앞머리에 TC-ID 를 둔다(`it('TC-global-launch-001 …', …)`). 태그에는 두지 않는다. TC 하나에 테스트 여러 개를 두어도 되지만 TC 마다 1개 이상이고 그 수를 PR 본문 표에 적는다.
  - TASK-0d 의 지원 모듈(독립 나라 표, 셈 도우미 머리 단언, 픽스처, `server-only` 대체, 시간대·환경 값 도우미, JSDOM 읽기)을 가져다 쓴다. 테스트 계획 1절 공통 규칙의 머리 단언(스위치 켬, `payButtonCount` 조각 2·0, `hangulCount` 세 값, `globalLaunch: false` 대조값, Key 문자열 대조)은 각 파일 머리에 둔다.
  - 화면 명세 3절 영어 값은 brief.md 5절과 `context/TASK-0b.md` 3절의 사본에서 테스트 안 상수로 옮기고 ADR 6절 상수와 글자 그대로 같은지 먼저 단언한다(테스트 계획 1절 끝 줄).
  - TC-global-launch-033 의 `<국내 키 이름>` 은 `PORTONE_CHANNEL_KEY` 다(S4a 가 `apps/web/lib/payment/config.ts` 에서 읽은 값, `context/TASK-0a.md` 4절. TASK-0a 대응표가 다르면 그 값을 쓴다).
  - red-first: 테스트 계획은 `baseline: green` 을 어느 TC 에도 달지 않았다. 45개 TC 의 테스트는 모두 스텁 위에서 컴파일되고 assertion 으로 실패해야 한다. 이 task 글로 green 예외를 두지 않는다.
- 명시적 제외 (non-goals): device_manual TC, `apps/web/**`(시험 진입점 포함, TASK-0a·구현 task 몫), 공유 설정 파일(`vitest.config.ts` 등, 테스트 계획 4절), `package.json` 의존성, open-to-unlock 인수 테스트 고침, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것(`--exclude '**/acceptance/**'`), open-to-unlock 등 앞 에픽 인수 테스트와 TASK-0d `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(스텁 심볼과 시험 진입점), TASK-0d(지원 모듈과 환경 확인)
- 외부 자원·결정: 스텁 위에서 assertion 실패가 아닌 다른 실패(컴파일·import·예외)로 깨지는 TC 가 나오면 TASK-0a 대응표를 보고 스텁 쪽 결함이면 TASK-0a PR 로 돌린다. 스텁에서 통과해 버리는 TC 가 나오면 task 글로 풀지 않고 S3 테스트 계획을 고칠 상류 결함으로 PR 본문과 blocked 사유에 적는다(`plan-qa-04`).

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 결과에서 `TC-global-launch-` 로 시작하는 테스트의 TC-ID 집합이 frontmatter `authors` 45개와 같다(빠진 것 0, 남는 것 0). TC 별 테스트 수 표가 PR 본문에 있다.
- [ ] V2 [integration·widget]: 같은 실행에서 45개 TC 의 테스트가 모두 실패하고 실패 사유가 모두 assertion(`AssertionError`·`expect(...)` 불일치)이다. 컴파일·import·`TypeError`·제한 시간 초과로 끝난 테스트가 0개다. TC 별 첫 실패 메시지 표가 PR 본문에 있다.
- [ ] V3 [integration·widget]: 같은 실행에서 이 에픽 밖 인수 테스트(open-to-unlock 등)와 TASK-0d 의 `env:` 테스트는 base(epic root)에서와 같이 통과한다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. `corepack pnpm typecheck` 가 종료 코드 0 이다.
- [ ] V5 [static]: `git diff --name-only origin/epic/global-launch...HEAD` 가 `test/acceptance/global-launch/**`·`integration_test/acceptance/global-launch/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. 각 테스트 파일의 TC 머리 단언(테스트 계획 1절 공통 규칙)이 있는지 `rg -n "payButtonCount|hangulCount\('Life 원 Flow'\)|isLocaleEnabled\('en'\)" test/acceptance/global-launch integration_test/acceptance/global-launch` 출력으로 PR 본문에 보인다.

## N. Notes

- 셈 도우미(`payButtonCount`·`hangulCount`·`visibleText`)는 ADR 시험 진입점의 심볼이라 TASK-0a 스텁에서 0·빈 문자열을 낸다. TC 머리 단언이 그 값에서 실패하므로 V2 의 assertion 실패가 된다. 구현 task 가 도우미를 채운 뒤에는 그 단언이 늘 0 이 아님을 지킨다(테스트 계획 1절).
- TC-global-launch-007·030·031 은 `process.env.TZ = 'UTC'` 와 KST 오프셋 시각만 쓴다(테스트 계획 4절). TC-global-launch-018 은 TASK-0d 의 `sqliteD1()` 감싸기에 이 에픽 이관을 더한다. 이관 파일은 TASK-2 가 만들므로 스텁 단계에서는 이관 적용이 빈 동작이고 칸 단언에서 실패한다. 지원 모듈은 이관 파일이 없을 때 에러 대신 빈 목록을 돌려 assertion 실패가 되게 한다(TASK-0d V2).
