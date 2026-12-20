<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-20
last-reviewed: 2026-12-20
status: todo
epic-key: epic-20261220
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0069, UXDR-0064]
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 육각 상자·쪽지 발급·무료 열기 인터페이스 스텁과 시험 지원

## 1. 목적

ADR-0069 6절의 새 심볼을 스텁으로 세운다. 그래야 인수 시험(TASK-0d)이 컴파일되고 assertion 으로 실패한다. ADR-0069 N절 「TASK-0a 확인 항목」 1~7 을 Source 에서 답해 뒤 task 가 쓸 사실을 남긴다.

- 연결되는 brief 능력: REQ-epic-20261220-001~007 전체의 인터페이스 바닥.
- 끝나면: 인수 시험이 새 심볼을 import 해도 타입 검사와 CIC-0001 이 green 이다. 동작은 아직 지금 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). ADR 6절 경로가 실제 배치와 다르면 실제 배치를 따른다(ADR-0069 N절 확인 7). 실제 배치는 아래와 같다.
  - `apps/web/components/omikuji/box-3d/`(`load.ts`·`scene.ts`·`proto-constants.ts` 스텁). `scene.ts` 는 빈 스텁만 둔다. three·Rapier import 는 TASK-2 몫이다.
  - `apps/web/components/omikuji/render-variant.ts`: 새 타입·상수(`OMIKUJI_RENDERS` 세 값, `RENDER_LIMITS` 6000, `FallbackReason`, `renderEligibility` 스텁)만 더한다. 기존 판 배정 함수는 지우지 않는다(지우기는 TASK-2).
  - `apps/web/components/omikuji/sound-sync.ts` 스텁(`SYNC_MARKS` 는 ADR 값 그대로).
  - `apps/web/content/omikuji/slips.ko.ts`: 등급·항목 상수와 라벨, 확률표(ADR 2.3 값 그대로), 빈 문구 풀, `validateOmikujiSlips` 스텁(빈 배열).
  - `apps/web/content/omikuji/box-asset.ts`: `OMIKUJI_BOX_GLB_URL`, `OMIKUJI_BOX_GLB_SHA256`(GLB 복사 뒤 실제 값).
  - `apps/web/server/omikuji/`: `draw.ts` 또는 기존 `grades.ts`·`handle-draw.ts` 곁에 `STICK_NO_MAX`·`SlipOutcome`·`drawSlipOutcome` 스텁, `DrawIssuedResponse.stickNo?` 칸, `draw-store.ts` 의 `issueSlip`·`findSlipByDay`·`findSlipByRequestKey`·`SlipRecord`·`OMIKUJI_SLIP_COLUMNS` 를 세 구현(D1·파일·메모리)에 스텁으로, `result-view.ts` 의 `ResultView` 꼴.
  - 무료 열기 판정 `free-open.ts`: `apps/web/server/paid-sale/` 곁이 기본 자리다. 스텁은 `FREE_OPEN = false` 로 두어 동작을 바꾸지 않는다(참으로 바꾸기는 TASK-1).
  - `apps/web/lib/analytics/events.ts`: `omikuji_fallback` 이름만 더한다. 허용 값 표는 TASK-1·2 가 고친다.
  - 이관 `apps/web/migrations/0013_omikuji_slips.sql`(ADR 2.3 표 그대로). 지금 마지막 번호는 0012 다.
  - 의존성 `@dimforge/rapier3d-compat`(판 고정)을 `apps/web/package.json` 과 잠금 파일에 더한다.
  - GLB 사본 `apps/web/public/omikuji/box/omikuji-box.glb`. 원본은 Product 입력 사본의 references/omikuji3d-proto-v2 `model/omikuji-box.glb` 다. 원본에 닿지 못하면 V4 를 기본 갈래로 처리한다(N절).
  - 시험 지원 `apps/web/test-support/`: `createSeededRandom` 을 `apps/web/server/omikuji/random.ts` 에서 시험 지원으로 옮기고 쓰는 시험의 import 를 고친다. `RAPIER_MARKERS`, `fakeBoxSceneModule`(6절 `BoxSceneModule` 꼴) 대역을 둔다.
  - 확인 기록: `.planning/epics/epic-20261220/impl/TASK-0a.md` 에 N절 확인 항목 1~7 의 답을 적는다.
- 명시적 제외: 인수 시험(`test/acceptance/`, QA 소유, TASK-0d). 장면·발급·결과 화면·무료 열기의 실제 동작. 문구 풀 내용과 그림 SVG.
- 건드리면 회귀 나는 것: 지금 뽑기 흐름(`handle-draw.ts`), 옛 표 `omikuji_draws` 와 `0010`·`0012` 이관, 원통 three 장면, 결제 흐름. 이 task 는 이것들의 동작을 바꾸지 않는다.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 시제품 GLB 원본. npm 레지스트리(`@dimforge/rapier3d-compat`).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다. 테스트 명령은 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 시험을 CI 필수 체크에서 뺀다(plan-infra-07).
- [ ] V2: ADR-0069 6절의 심볼이 모두 export 된다. `apps/web/test-support/__tests__/` 에 export 존재 시험(선례 `adr-0057-exports.test.ts` 꼴)을 두고 green 이다. `SYNC_MARKS`·`RENDER_LIMITS`·`OMIKUJI_SLIP_GRADE_WEIGHTS`(합 10000)·`EXIT_AT_MS`·`OPEN_AT_MS`·`STICK_NO_MAX`·`OMIKUJI_FORTUNE_ITEMS` 순서는 ADR 값 그대로다.
- [ ] V3: `git grep -n "createSeededRandom" -- apps/web/server apps/web/components apps/web/lib apps/web/content apps/web/app` 이 0줄이다. `apps/web/test-support/` 에는 있다.
- [ ] V4: `apps/web/public/omikuji/box/omikuji-box.glb` 의 sha256 이 `OMIKUJI_BOX_GLB_SHA256` 과 같다는 단위 시험이 green 이다.
- [ ] V5: `0013_omikuji_slips.sql` 을 로컬 D1 에 적용(`corepack pnpm --filter @crossfate/web d1:local`)한 뒤 `omikuji_draws` 의 칸 수와 행이 그대로다. 앞 증분 시험 「기록 칸 여덟」 이 green 이다.
- [ ] V6: `impl/TASK-0a.md` 에 ADR-0069 N절 확인 항목 1~7 의 답이 있다. 1 은 유료 자리·결제 화면 경로 목록(파일 경로 포함), 6 은 Rapier 청크 바이트 수다. ADR 6절과 다른 경로는 실제 경로를 표로 적는다.
- [ ] V7: `git diff --stat epic/epic-20261220...HEAD` 에 `test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0개다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 기본 갈래: GLB 원본에 닿지 못하면 빈 자리 파일을 두지 않고 V4 시험을 `it.todo` 로 두지 않는다. 대신 `OMIKUJI_BOX_GLB_SHA256` 을 빈 문자열로 두고 그 사실을 `impl/TASK-0a.md` 「판정 요약」 과 PR 본문에 적는다. TASK-2 가 GLB 를 넣는다(ADR-0069 2.1).
- 기본 갈래: 확인 항목 1 에서 ADR 2.8 목록 밖 유료 자리가 나오면 목록에 더해 적는다. TASK-1 이 그 목록을 따른다(ADR-0069 N절 확인 항목).
- 기본 갈래: 확인 항목 5 의 공통 미리보기 그림 후보가 여럿이면 지금 공유 페이지 기본 그림을 고른다(ADR-0069 2.3).
- 남은 위험: Rapier compat 묶음이 25MiB 정적 자산 한도에 가까우면 V6 에 바이트 수를 적고 TASK-2 가 다시 본다.
