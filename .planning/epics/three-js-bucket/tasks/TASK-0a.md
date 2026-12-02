<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: three-js-bucket
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0057]
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-three-js-bucket-TASK-0a-665e1aa421a9
---

# TASK-0a: ADR-0057 확인 항목 1~8 을 답하고 6절 새 심볼을 스텁으로, three 의존과 시험 도움 셋을 실제로 둔다

## 1. 목적

QA 가 구현 코드 없이 인수 테스트를 쓸 수 있게 ADR-0057 6절의 새 심볼을 시그니처대로 둔다. 스텁은 타입 기본값을 돌려준다. ADR-0057 N절 「TASK-0a 확인 항목」 1~8 을 머지본에서 확인해 답을 남긴다.

- 연결되는 brief 능력 (Capability): ADR-0057 6절 공개 API 시그니처와 N절 확인 항목(사본 `context/TASK-0a.md` 2·3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 뽑기 화면은 지금 SVG 판 그대로 그려진다. 시험 작성 task(TASK-0d)가 6절 심볼과 시험 도움을 import 해 컴파일할 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 스텁: `apps/web/components/omikuji/render-variant.ts`, `webgl-support.ts`, `OmikujiBucketSlot.tsx`, `bucket-3d/sticks-roll.ts`, `bucket-3d/palette.ts`, `bucket-3d/scene.ts`, `bucket-3d/load.ts`. 스텁 표는 `context/TASK-0a.md` 4절이다.
  - 상수는 스텁이 아니라 ADR 6절 값 그대로 둔다: `OMIKUJI_RENDERS`, `RENDER_ARM_KEY`, `RENDER_LIMITS`, `STICK_COUNT`, `STICKS_ROLL`.
  - 이벤트 표 타입: `apps/web/lib/analytics/events.ts` 의 `AnalyticsEventName` 에 `omikuji_render` 타입만 더한다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 값과 `omikuji_draw` 키는 바꾸지 않는다(그 변경은 TASK-1 몫이다, 앞 증분 시험이 지금 넷을 단언한다).
  - 의존: `apps/web/package.json` dependencies `three` `0.187.0`, devDependencies `@types/three`(0.187 대 정확한 판), `pnpm-lock.yaml`.
  - 의존 지킴 게이트 시험 `omikuji motion adds no dependency`(ADR-0056)의 금지 이름 목록에서 `three` 하나만 뺀다(ADR-0057 7절 허용 변경 (1)). 이 task 가 three 를 더하므로 같은 커밋이어야 CIC-0001 이 green 이다.
  - 시험 도움(실제 구현, 스텁 아님): `apps/web/test-support/omikuji.ts` 에 `fakeBucketSceneModule`·`FakeBucketScene`·`isBucketShown`·`seedRenderArm` 을 더한다. `fakeBucketSceneModule` 은 three 를 부르지 않는다.
  - exports 시험: `apps/web/test-support/__tests__/adr-0057-exports.test.ts`(새 심볼과 상수 값, 시험 도움 셋의 성질).
  - 확인 기록: `.planning/epics/three-js-bucket/impl/TASK-0a.md` 「확인 기록」 절.
- 명시적 제외 (non-goals): 패널·`PullBucket`·`fresh-draw.ts`·`OmikujiDrawTracker`·`trackEvent` 동작 변경(TASK-1). 장면 구현. 인수 시험과 `test/acceptance/` 아래 모든 파일(QA 소유, TASK-0d·TASK-2). Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 뽑기 패널·결과 화면의 지금 동작과 그것을 보는 앞 증분 인수 시험 전부. `omikuji_draw` 허용 키 넷. CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: ADR-0057 2.1·6절·7절·N절(사본 `context/TASK-0a.md`). npm 레지스트리에서 `three@0.187.0` 과 `@types/three` 를 받는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 시험을 필수 체크에서 뺀다(`plan-infra-07`).
- [ ] V2: `apps/web/test-support/__tests__/adr-0057-exports.test.ts` 가 통과한다. 6절 새 함수·컴포넌트가 모두 export 되고 `OMIKUJI_RENDERS`·`RENDER_ARM_KEY`·`RENDER_LIMITS`·`STICK_COUNT` 가 6절 값과 같다. `isBucketShown` 이 `style="opacity:0"` 인 `div` 에서 false, 스타일 없는 `div` 에서 true 다. `seedRenderArm('webgl')` 뒤 `sessionStorage.getItem('omikuji:render-arm') === 'webgl'` 이다. `fakeBucketSceneModule({ failLoad: true }).load()` 가 거부되고, `{ fps: 60 }` 의 장면이 가짜 타이머 1초에 `onFrame` 을 55~65번 부르며, `loseContext()` 가 `onContextLost` 를 부른다.
- [ ] V3: `apps/web/package.json` 의 `dependencies.three` 가 정확히 `0.187.0` 이고 `pnpm-lock.yaml` 이 같은 커밋에서 바뀌었다(`git diff --name-only epic/three-js-bucket` 에 두 파일이 있다). `git grep -n "from 'three'\|from \"three\"" -- apps/web/components apps/web/app` 이 `apps/web/components/omikuji/bucket-3d/scene.ts` 한 파일만 낸다.
- [ ] V4: `impl/TASK-0a.md` 「확인 기록」 에 ADR-0057 N절 확인 항목 1~8 의 답이 항목마다 한 줄 이상 있다. 항목 4(`rememberFreshDraw` 호출 자리), 항목 6(`release:build` 뒤 Worker 덩어리에 three 가 실리는지와 크기), 항목 8(루트 `playwright` Chromium 에서 `--use-angle=swiftshader --enable-unsafe-swiftshader` 로 `getContext('webgl2')` 가 값을 내는지)은 확인 명령과 결과를 함께 적는다.
- [ ] V5: 지금 동작이 그대로다. `git diff --name-only epic/three-js-bucket` 이 2절 영향 목록 밖 파일을 내지 않는다. `test/acceptance/` 아래 파일이 0개다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 스텁 기본값: 함수는 타입 기본값(`false`·`0`·`null`·빈 배열·`initialRenderState()` 그대로)을 돌려준다. `renderStep` 스텁은 상태 그대로·`emit: null`·`stopLoading: false` 다. `pickRenderArm` 스텁은 `null` 이다. `OmikujiBucketSlot` 스텁은 슬롯 `div`(Key `ux.three_js_bucket.01.bucket_slot`, `data-render="pending"`)만 그리고 패널에는 아직 넣지 않는다. `loadBucketSceneModule` 은 6절 그대로 `import('./scene')` 하나다. `scene.ts` 는 three 를 이름 import 하고 `createBucketScene` 이 메서드가 빈 객체를 돌려준다.
- `AnalyticsEventParamMap['omikuji_render']` 타입만 더하고 `omikuji_draw` 의 `render` 칸은 TASK-1 이 더한다. 지금 넷을 단언하는 앞 증분 시험(`context/TASK-2.md` 3절)이 이 task 에서 red 가 되지 않게 하려는 것이다. 근거: ADR-0057 7절 「앞 증분 시험」.
- 확인 항목 6 에서 Worker 덩어리에 three 가 실리고 크기가 한도에 닿으면 `scene.ts` 를 클라이언트 전용 경로로 옮길 길을 「확인 기록」 에 적고 진행한다(ADR-0057 3절 Risks 첫 줄). 옮기는 일은 TASK-1 이 한다.
- 확인 항목 8 에서 swiftshader WebGL2 가 켜지지 않으면 결과를 「확인 기록」 에 적고 진행한다. TC-003 (2)·TC-005 (1) 이 그 환경에서 실패로 알린다(테스트 계획 4절). 컨테이너를 바꾸는 일은 이 task 범위 밖이다.
- 확인 항목 1~3 의 답(슬롯이 감쌀 자리, 처리기 자리, 게이지·누름 상태 이름)은 TASK-1 과 TASK-0d 가 읽는다. 이름이 ADR 과 다르면 머지본 이름을 적고 시그니처는 그대로 둔다(ADR-0057 6절 머리).
- jsdom 시험이 `@/test-support/omikuji` 를 부르면 `vi.mock("@/lib/__tests__/sqliteD1", …)` 가 필요했다(앞 에픽 svg-css-8-280ms `impl/TASK-0a.md` 「남은 위험」). 지금도 그런지 「확인 기록」 에 적는다.

### blocked 사유 (2026-12-01)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #955 (https://github.com/sean5940/crossfate/pull/955) · head fa607d9 · 게이트: GATE_VERIFY_RESULT=red checks=4 sha=fa607d95 tree=d3be4567a349de9663c7b550dbf12c4064beae2f tests=unset · 실패: gate: corepack pnpm exec vitest run --changed d4f31d57a8f3d155505f2f2731cdda548f4edaa1 --passWithNoTests --exclude '**/acceptance/**' · 검증: ultra_verify (2026-12-01)

### blocked 사유 (2026-12-01)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 멈춘 이유: 게이트 red 33건이 모두 셸 Node v23.1.0(`/opt/homebrew/bin/node`)에 `node:sqlite` 가 없는 탓이고 base 에서도 같은 이름으로 실패한다. 워커 권한으로는 `.nvmrc` 판(asdf 22.23.4)을 부를 수 없다(절대 경로 node 호출이 거부됨). · 세션 66c5c041-a66b-4ae5-bb5d-6e5f7aeb45d5 · 기록: ultra_run_one (2026-12-01)

### blocked 사유 (2026-12-01)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #955 (https://github.com/sean5940/crossfate/pull/955) · head 7ea9678 · 게이트: GATE_VERIFY_RESULT=red checks=4 sha=7ea96786 tree=bb4121a21c7f3d96334395442d49937ff558dd50 tests=unset · 실패: gate: corepack pnpm exec vitest run --changed d4f31d57a8f3d155505f2f2731cdda548f4edaa1 --passWithNoTests --exclude '**/acceptance/**' · 검증: ultra_verify (2026-12-01)

### 검토 지적 재작업 (2026-12-01)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #955 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #955 · head 7ea9678 · 검증: sdlc_task_verify (2026-12-01)
- F1 · build-engineer-01 · 차단 · 문서결함
  task V4 는 확인 항목 8(루트 playwright Chromium 에서 --use-angle=swiftshader --enable-unsafe-swiftshader 로 getContext('webgl2') 가 값을 내는지)에 '확인 명령과 결과를 함께' 적으라고 요구한다. N절도 '켜지지 않으면 결과를 적고 진행한다'고 해서 결과가 있다는 것을 전제로 한다. 그런데 pr.diff 의 impl/TASK-0a.md 확인 기록 8(diff 53줄)에는 '`node <스크립트>` 로 돌리려 했으나 무인 세션 권한에서 거부됐다. 그래서 켜지는지 확인하지 못했다. 결과가 없으니 이 항목은 V4 충족으로 세지 않고 검증 제한으로 둔다' 라고 적혀 있다. 자가검증 표(diff 61줄)도 'V4 일부 충족'이라고 스스로 인정한다. 그러니 V4 를 충족하지 못했다. 하네스 결정(unblock.md)은 Node PATH 를 고쳐 런타임 제약을 풀었을 뿐이고 V4 를 완화하지 않았다. 고칠 길: 탐침을 돌려 webgl2 결과(값이 나오는지와 UNMASKED_RENDERER_WEBGL)를 기록에 채운다.
