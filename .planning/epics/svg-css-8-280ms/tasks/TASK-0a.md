<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: done
epic-key: svg-css-8-280ms
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0056]
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-svg-css-8-280ms-TASK-0a-6353ee029686
---

# TASK-0a: ADR-0056 확인 항목을 답하고 6절 새 심볼을 스텁으로, 시험 도움 셋을 실제로 둔다

## 1. 목적

진입 웨이브의 첫 task 다. 사용자에게 보이는 화면은 바꾸지 않는다. Source 를 읽어야 아는 사실(ADR-0056 N절 확인 1~8)을 답해 뒤 task 가 쓰게 한다. 6절 새 심볼을 스텁으로 두어 인수 시험(TASK-0d)이 import 오류가 아니라 assertion 으로 red 가 되게 한다. 인수 시험이 머리 단언으로 성질을 보는 시험 도움 셋(`stubAnimate`·`motionSample`·`rotationDeg`)은 실제로 둔다.

- 연결되는 brief 능력 (Capability): ADR-0056 6절 시그니처와 N절 확인 항목. 사본은 `context/TASK-0a.md` 3·5절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 가 6절 심볼과 시험 도움을 import 해 시험을 쓸 수 있다. 확인 답이 `impl/TASK-0a.md` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - batch 1 (아무것도 고치기 전): 확인 1~8 을 코드를 읽고 답한다. S4a 가 먼저 본 값(`context/TASK-0a.md` 5절 표)이 맞는지 줄 번호로 확인한다. 답과 고른 기본 갈래(같은 파일 6절)를 `.planning/epics/svg-css-8-280ms/impl/TASK-0a.md` 「확인 기록」 에 한 줄씩 적는다. 시간 값(1120·1260·560·700·`SHAKE_MIN_CYCLES`·`PULL_HOLD_MS`·`PULL_RISE_MS`)을 글자로 단언하는 시험을 `apps/`(엔지니어 소유)와 `test/acceptance/`·`integration_test/acceptance/`(QA 소유)로 나눠 파일·시험 이름까지 적는다.
  - batch 2 (스텁): 새 파일 `apps/web/components/omikuji/shake-tilt.ts`, `apps/web/components/omikuji/paper-unfold.ts`, `apps/web/components/omikuji/OmikujiReveal.tsx`, `apps/web/components/omikuji/OmikujiPageViewTracker.tsx`. `apps/web/components/omikuji/draw-stage.ts` 에 새 export(`MOTION_BUDGET_MS`·`STICK_PULL_KEYFRAMES`·`STICK_PULL_TIMING`·`StickPullPhase`·`stickPullPhases`·`plannedRevealMs`)만 더한다. `apps/web/components/omikuji/ux-key.ts` 에 Key 상수 셋을 더한다. 실제·스텁 구분은 `context/TASK-0a.md` 4절 표대로다. 새 컴포넌트는 어디서도 아직 그리지 않는다.
  - batch 3 (시험 도움): `apps/web/test-support/omikuji.ts` 에 `stubAnimate`·`motionSample`·`rotationDeg` 를 실제로 더한다. 꼴은 6절과 `context/TASK-0a.md` 6절 「확인 2(시험 도움)」 이다.
  - batch 4 (export 시험): `apps/web/test-support/__tests__/adr-0056-exports.test.ts`(선례 `adr-0055-exports.test.ts`). 6절 새 심볼이 export 되는지, 시험 도움 셋의 성질(`stubAnimate` 뒤 `Element.prototype.animate` 가 함수이고 `restore` 뒤 원래 값, `rotationDeg` 가 `rotate(-7.5deg)` 에서 −7.5·없으면 0, `motionSample` 이 보낼 수 있는 꼴)을 본다. 스텁의 반환값은 단언하지 않는다.
- 명시적 제외 (non-goals): `STAGE_MOTION` 값·`shakeEndDelayMs`·`pullDurationMs` 변경, `PullBucket`·`OmikujiDrawPanel`·`OmikujiResult`·`page.tsx`·`globals.css`·`events.ts`·`gauge.ts`·`use-shake-sensor.ts` 변경, 6절 필수 게이트 시험 아홉(모두 TASK-1). `test/acceptance/`·`integration_test/acceptance/`(QA 소유, TASK-0d·TASK-2). `.github/`. `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 뽑기·결과·공유 화면 렌더, 연출 시간표(앞 증분 인수 시험이 본다), `omikuji_draw` 등 이벤트, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0056 6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node(`.nvmrc`).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다. 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 `--exclude '**/acceptance/**'` 가 같은 일을 한다(`plan-infra-07`).
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__/adr-0056-exports.test.ts` 가 통과하고 건너뜀이 0 이다. PR 본문에 6절 새 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. 상태가 `context/TASK-0a.md` 4절 표와 같다.
- [ ] V3: 화면·연출·이벤트가 그대로다. `git diff --stat epic/svg-css-8-280ms -- apps/web/components/omikuji/PullBucket.tsx apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/components/omikuji/OmikujiResult.tsx apps/web/components/omikuji/gauge.ts apps/web/components/omikuji/use-shake-sensor.ts apps/web/app apps/web/lib apps/web/package.json` 출력이 비어 있다. `git diff epic/svg-css-8-280ms -- apps/web/components/omikuji/draw-stage.ts` 에 지운 줄(`-` 로 시작하는 내용 줄)이 0개다.
- [ ] V4: `.planning/epics/svg-css-8-280ms/impl/TASK-0a.md` 「확인 기록」 에 확인 1~8 의 답이 한 줄씩 있고 줄마다 근거 파일 경로와 줄 번호가 있다. 확인 1·2·3·6·7 은 고른 기본 갈래(`context/TASK-0a.md` 6절)를 함께 적는다. 시간 값 단언 시험 목록이 엔지니어 소유와 QA 소유로 나뉘어 있고 `context/TASK-0a.md` 5절 「S4a 가 더 본 것」 의 파일이 모두 들어 있다.
- [ ] V5: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/svg-css-8-280ms` 가 `apps/web/components/omikuji/shake-tilt.ts`·`paper-unfold.ts`·`OmikujiReveal.tsx`·`OmikujiPageViewTracker.tsx`·`draw-stage.ts`·`ux-key.ts`, `apps/web/test-support/omikuji.ts`, `apps/web/test-support/__tests__/adr-0056-exports.test.ts`, `.planning/epics/svg-css-8-280ms/impl/` 아래만 낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 확인 답이 ADR 전제나 S4a 표와 달라도 멈추지 않는다. `context/TASK-0a.md` 6절의 기본 갈래를 고르고 「판정 요약」 에 근거 절(ADR-0056 N절 확인 항목 번호)과 함께 적는다. 뒤 task 가 그 기록을 읽는다.
- 스텁 `initialPaperState` 는 늘 `'open'` 을, `takeFreshUnfold` 는 false 를 낸다. 지금 결과 화면이 늘 펼친 판이라 이 판에서 TC-003·004·006 이 assertion 으로 red 가 되게 하려는 것이다.
- `ux-key.ts` 의 새 Key 는 `EPIC_20261119_I2_KEYS` 에 넣지 않는다(6절 주석). 그 목록을 통째로 견주는 시험이 있다.
- 남은 위험: 확인 기록의 시험 목록을 놓치면 TASK-1·TASK-2 가 늦게 발견한다. TASK-1 V1 의 전체 게이트와 TASK-2 V2 의 검색이 마지막에 잡는다.
