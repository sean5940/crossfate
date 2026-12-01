<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: three-js-bucket
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: high
authors: [TC-three-js-bucket-001, TC-three-js-bucket-002, TC-three-js-bucket-003, TC-three-js-bucket-004, TC-three-js-bucket-005, TC-three-js-bucket-006, TC-three-js-bucket-007, TC-three-js-bucket-008, TC-three-js-bucket-009, TC-three-js-bucket-010, TC-three-js-bucket-011]
decided-by: [ADR-0057]
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/context/TASK-0d.md
  - .planning/epics/three-js-bucket/context/TASK-0a.md
  - .planning/epics/three-js-bucket/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-three-js-bucket-TASK-0d-f08632290558
---

# TASK-0d: 안내 기준 파일을 B 에서 뽑고 운영 빌드 시험 도움과 테스트 계획의 자동 TC 열하나를 인수 테스트로 쓴다

## 1. 목적

인수 시험 경로(`test/acceptance/`)는 이 저장소에서 QA 소유라 이 QA task 가 쓴다(앞 에픽 svg-css-8-280ms·ko-omikuji-2026-11 TASK-0d 선례). 테스트 계획이 integration 층(TC-002·003·005·011)을 배정해 운영 빌드·브라우저 시험 도움과 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`).

- 연결되는 brief 능력 (Capability): AC-three-js-bucket-001~008 의 자동 TC(사본 `context/TASK-0d.md` 2·3절). 시험 도움 `web-server.ts` 와 기준 파일 `disclaimer-baseline.json`(ADR-0057 2.7·6절, 사본 `context/TASK-0a.md` 3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TC-001~010 은 assertion 으로 red 다. `baseline: green` 인 TC-011 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 모두 `test/acceptance/three-js-bucket/` 아래다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다. 파일 이름과 작성 규칙은 `context/TASK-0d.md` 5절이다.
  - 시험 도움 `web-server.ts`(ADR-0057 6절 시그니처 그대로: `startProductionWeb`·`initialScriptUrls`·`THREE_MARKERS`·`threeMarkersIn`·`launchChromium`·`measureMobileLcp`). 테스트 파일 꼴이 아니다.
  - 기준 파일 `disclaimer-baseline.json`(B 에서 `dumpOmikujiDisclaimerBaseline()` 으로 한 번 뽑는다. 앞 증분 `test/acceptance/svg-css-8-280ms/disclaimer-baseline.ts` 를 import 한다).
  - TC-001·004·006~010(jsdom, `.test.tsx`), TC-002·003·005·011(node, 파일 머리 `// @vitest-environment node`).
  - env 시험 `env.test.ts`(node)·`env.test.tsx`(jsdom), 이름 앞머리 `env:`. 시험 도움 셋(`fakeBucketSceneModule`·`isBucketShown`·`seedRenderArm`)과 `web-server.ts` 의 `threeMarkersIn` 을 import 할 수 있고, jsdom 에 `WebGL2RenderingContext` 가 없으며, `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 할 수 있다는 것을 본다.
  - 이 에픽 전용 도우미는 `test/acceptance/three-js-bucket/support/` 에 둔다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유, TASK-0a·TASK-1). TC-012(device_manual, 사람 서명). 앞 증분 인수 시험 고치기(TASK-2). CI workflow. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부와 그 지원 파일(import 로만 쓴다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁 심볼, three 의존, 시험 도움 셋, 확인 기록 `impl/TASK-0a.md`).
- 외부 자원·결정: 테스트 계획 1~5절(사본 `context/TASK-0d.md`). TASK-0a 확인 1~3(Key 요소 자리·상태 이름)·8(swiftshader WebGL2).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/three-js-bucket` 에서 TC-three-js-bucket-001~010 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-011 은 통과한다(승인된 테스트 계획의 `baseline: green`). import 오류·타입 오류·`TypeError`·`ENOENT` 로 서는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(독립 상수, `isBucketShown` 성질, `threeMarkersIn` 성질, 기준 파일 꼴, mulberry32 저장소 성질)은 통과한다. 공통 머리 단언이 다른 task 몫 값(`data-render` 의 판, `omikuji_render`, `omikuji_draw` 의 `render`)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: 기준 파일이 B 에서 뽑혔다. `disclaimer-baseline.json` 의 `sourceCommit` 이 `git merge-base epic/three-js-bucket origin/main` 의 40자 sha 와 같다. 이 task 브랜치에서 `dumpOmikujiDisclaimerBaseline()` 결과가 기준 파일의 뽑기·결과 두 화면 값과 깊게 같다. 그 결과를 PR 본문에 적는다.
- [ ] V4: 앞 에픽 인수 시험을 건드리지 않았다. `git diff --name-only epic/three-js-bucket` 이 `test/acceptance/three-js-bucket/`·`.planning/epics/three-js-bucket/impl/` 아래만 낸다. `impl/TASK-0d.md` 「앞 증분 기준선」 에 이 task 를 시작할 때 epic root 에서 `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms` 로 얻은 실패 이름 목록(없으면 「없음」)이 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 이 디렉터리의 red 인수 시험을 필수 체크에서 뺀다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 패널을 렌더하는 TC 는 `vi.mock` 으로 `bucket-3d/load.ts` 의 `loadBucketSceneModule` 과 `webgl-support.ts` 의 `canUseWebGL2` 를 바꾼다(테스트 계획 1절 「장면 대역」). 운영 코드에 시험용 스위치가 없다.
- TC-002·003·005 는 three 덩어리가 빌드·요청에 있어야 서는 머리 관측((3)·(2)·(1))이 있어 이 task 시점에 red 다. 이 task 브랜치에는 TASK-0a 의 `scene.ts` 가 three 를 import 하므로 TC-002 (3) 이 green 일 수 있다. 그때도 (2)·(4) 나 다른 관측에서 red 인지 보고, 첫 실패 단언을 PR 에 적는다. 모든 관측이 green 이면 시험을 비틀지 않는다. TC 이름과 까닭을 「판정 요약」 에 적고 `needs_human` 으로 끝낸다. 검증은 S3 승인본의 `baseline: green` 칸만 읽어 이 task 안에서 풀 길이 없다.
- TC-011 이 red 면 시험을 비틀지 않는다. 실패 이름을 「판정 요약」 과 V4 기준선에 적고 진행한다. 앞 증분 시험의 red 는 이 증분 범위 밖이다.
- 브라우저 TC(002·003·005)가 확인 항목 8 의 환경에서 WebGL2 를 못 켜면 그 관측이 실패로 알린다(테스트 계획 4절). 시험을 늦추거나 건너뛰지 않는다.
- jsdom 시험이 `@/test-support/omikuji` 를 부르면 TASK-0a 「확인 기록」 대로 `vi.mock("@/lib/__tests__/sqliteD1", …)` 를 둔다.
- 「실은 값」 은 gtag 제어 키(`transport_type`·`event_callback`·`event_timeout`)와 공통 전송이 붙이는 문맥 키(`GA4_BASE_PARAMS`)를 뺀 나머지로 읽는다(앞 에픽 svg-css-8-280ms `context/TASK-0d.md` 5절 해석). 해석과 근거를 파일 머리 주석과 「판정 요약」 에 적고 진행한다(테스트 계획 1절 「이벤트 읽기」).
- 시험 제한 시간: TC-002·005 600000ms, TC-003 1800000ms, TC-011 330000ms 를 그 TC 에만 준다(테스트 계획 4절).
- 남은 위험: TC 열하나와 운영 빌드 도움을 한 세션(3600초)에 못 끝낼 수 있다. 기준 파일·`web-server.ts`·env 시험·TC-011 부터 커밋하고 이어받게 PR 에 적는다.
