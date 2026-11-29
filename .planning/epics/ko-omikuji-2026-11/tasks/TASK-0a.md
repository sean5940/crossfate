<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: todo
epic-key: ko-omikuji-2026-11
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0055]
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: ADR-0055 확인 항목을 답하고 6절 심볼을 스텁으로 둔다

## 1. 목적

진입 웨이브의 첫 task 다. 사용자에게 보이는 화면은 바꾸지 않는다. Source 를 읽어야 아는 사실(ADR-0055 N절 확인 1~7)을 답해 뒤 task 가 쓰게 한다. 6절 새 심볼을 스텁으로 두어 인수 시험(TASK-0d)이 import 오류가 아니라 assertion 으로 red 가 되게 한다.

- 연결되는 brief 능력 (Capability): ADR-0055 6절 시그니처와 N절 확인 항목. 사본은 `context/TASK-0a.md` 3·5절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 가 6절 심볼을 import 해 시험을 쓸 수 있다. 확인 답이 `impl/TASK-0a.md` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - batch 1 (아무것도 고치기 전): 확인 1~7 을 코드를 읽고 답한다(`context/TASK-0a.md` 5절). 답과 그에 따른 기본 갈래(같은 파일 6절)를 `.planning/epics/ko-omikuji-2026-11/impl/TASK-0a.md` 「확인 기록」 에 한 줄씩 적는다.
  - batch 2 (스텁): 새 파일 `apps/web/components/home/omikuji-entry.ts`, `apps/web/components/home/HomeOmikujiEntry.tsx`, `apps/web/components/home/HomeOmikujiEntryLink.tsx`, `apps/web/scripts/release/measurement-id-check.ts`. 실제·스텁 구분은 `context/TASK-0a.md` 4절 표대로다. `measurement-id-check.ts` 는 `@/` 별칭 대신 상대 경로로 import 한다(`context/TASK-1.md` 10절).
  - batch 3 (export 시험): `apps/web/test-support/__tests__/adr-0055-exports.test.ts`(선례 `adr-0054-exports.test.ts`). 6절 새 심볼이 export 되고 타입·꼴이 맞는지만 본다. 스텁의 반환값을 단언하지 않는다.
- 명시적 제외 (non-goals): `HomeDashboard.tsx` 에 입구 꽂기, `events.ts`·`haeyo.ts`·`i18n/ko/`·`REQUIRED_BUILD_ENV`·`build.mjs` 변경, 6절 필수 게이트 시험 셋(모두 TASK-1). `integration_test/acceptance/`·`test/acceptance/`(QA 소유, TASK-0d). `home-baseline.ts`·`home-baseline.json`(TASK-0d). `.github/`. `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국어·영어 첫 화면 렌더 전부(기능 줄·결과 수 줄·링크 목록), `home_view`·`home_card_click` 이벤트, 운영 빌드 `release:build`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0055 6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node(`.nvmrc`).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다. 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 `--exclude '**/acceptance/**'` 가 같은 일을 한다(`plan-infra-07`).
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__/adr-0055-exports.test.ts` 가 통과하고 건너뜀이 0 이다. PR 본문에 6절 심볼마다 상태(실제·스텁)를 한 줄씩 적는다. 상태가 `context/TASK-0a.md` 4절 표와 같다.
- [ ] V3: 화면과 빌드가 그대로다. `git diff --stat epic/ko-omikuji-2026-11 -- apps/web/components/home/HomeDashboard.tsx apps/web/lib apps/web/i18n apps/web/app apps/web/scripts/release/run.ts apps/web/scripts/release/build.mjs apps/web/package.json` 출력이 비어 있다. `git grep -n "HomeOmikujiEntry" -- apps/web/app apps/web/components/home/HomeDashboard.tsx` 출력이 비어 있다(아직 어디서도 그리지 않는다).
- [ ] V4: `.planning/epics/ko-omikuji-2026-11/impl/TASK-0a.md` 「확인 기록」 에 확인 1~7 의 답이 한 줄씩 있고 줄마다 근거 파일 경로(와 줄 번호)가 있다. 확인 1·2·5·6·7 은 답에 따라 고른 기본 갈래(`context/TASK-0a.md` 6절)를 함께 적는다. 확인 7 은 파일 경로·시험 이름·견주는 대상(통째 값·목록·개수)을 적고 엔지니어 소유(`apps/`)와 QA 소유(`test/acceptance/`·`integration_test/acceptance/`)를 나눠 적는다.
- [ ] V5: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/ko-omikuji-2026-11` 이 `apps/web/components/home/omikuji-entry.ts`·`apps/web/components/home/HomeOmikujiEntry.tsx`·`apps/web/components/home/HomeOmikujiEntryLink.tsx`·`apps/web/scripts/release/measurement-id-check.ts`·`apps/web/test-support/__tests__/adr-0055-exports.test.ts`·`.planning/epics/ko-omikuji-2026-11/impl/` 아래만 낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 확인 답이 ADR 전제와 달라도 멈추지 않는다. `context/TASK-0a.md` 6절의 기본 갈래를 고르고 「판정 요약」 에 근거 절(ADR-0055 N절 확인 항목 번호)과 함께 적는다. 뒤 task 가 그 기록을 읽는다.
- 확인 2 는 `/` 와 `/ko` 요청이 어느 라우트로 가는지 rewrite·`entryRedirectLocation`·`proxy`·worker 코드를 읽어 답한다. 서버를 띄울 필요는 없다.
- 확인 6 은 첫 화면 `/` 을 폭 375·1280 에서 띄워 잴 수 있는 기존 시험 도움(엔지니어 소유 `apps/web/test-support/`)이 있는지 이름과 인자 꼴까지 적는다. 새로 만들지 않는다.
- 스텁 `assertReleaseMeasurementId` 는 던지지 않고 `''` 을 돌려준다. 이 판에서 TC-008 이 assertion 으로 red 가 되게 하려는 것이다.
- 남은 위험: 확인 7 을 놓치면 TASK-1 이 엔지니어 소유 시험을 늦게 발견한다. TASK-1 V1 의 전체 게이트가 마지막에 잡는다.
