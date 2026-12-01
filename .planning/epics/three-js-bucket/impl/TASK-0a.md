<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-01
last-reviewed: 2026-12-01
status: draft
epic-key: three-js-bucket
task-id: TASK-0a
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/tasks/TASK-0a.md
  - .planning/epics/three-js-bucket/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0057 확인 항목 1~8 과 6절 스텁·three 의존·시험 도움

## 판정 요약

- 만드는 것: ADR-0057 6절 새 심볼 스텁(`render-variant.ts`·`webgl-support.ts`·`bucket-3d/*`·`OmikujiBucketSlot.tsx`), `three` 0.187.0·`@types/three` 0.187.0 의존, 시험 도움 셋(`fakeBucketSceneModule`·`isBucketShown`·`seedRenderArm`), exports 시험, 아래 「확인 기록」.
- 지금 판정할 것:
  - `events.ts` 의 `ANALYTICS_EVENT_PARAMS` 에 `omikuji_render: ["render"]` 키 하나를 더했다. task 는 이 표를 건드리지 말라고 했지만 이 표가 `satisfies Record<AnalyticsEventName, …>` 라서 이벤트 이름을 더하면 키가 없을 때 타입 검사가 깨진다. 기존 키의 값과 `omikuji_draw` 키 넷은 그대로다. `ANALYTICS_EVENT_PARAM_VALUES` 는 바꾸지 않았다. 그래서 `render` 의 허용 값이 없어 `sanitizeEventParams('omikuji_render', …)` 는 지금 null 이고 이벤트가 나가지 않는다. TASK-1 이 허용 값을 더한다.
  - 슬롯 자리 크기를 인라인 `style` 200×208 이 아니라 클래스 `relative mx-auto h-52 w-full max-w-50`(208px 높이, 200px 최대 너비)로 뒀다. 인라인 숫자 너비가 앞 증분 넘침 시험(`omikuji screens have no overflow-prone classes`, ADR-0050 2.4)에 걸려서다. 크기는 같고 좁은 폭에서만 줄어든다.
  - `OmikujiBucketSlot.tsx` 는 화면 파일이지만 패널에 붙이지 않은 빈 `div` 스텁이라 화면 subagent 에 맡기지 않고 직접 썼다. 사용자에게 보이는 변화가 없다.
- 남은 위험:
  - 확인 항목 6·7 은 지금 어느 라우트도 `load.ts` 를 부르지 않아 three 가 빌드 산출물에 아예 없다. 덩어리 나눔과 Worker 크기는 TASK-1 이 슬롯을 패널에 붙인 뒤 다시 봐야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 확인 기록

ADR-0057 N절 「TASK-0a 확인 항목」 답이다. 머지본은 cut base `origin/epic/three-js-bucket`(d4f31d57)이다.

1. **PullBucket 자리와 200×208**: 패널(`apps/web/components/omikuji/OmikujiDrawPanel.tsx:323-325`)이 `<div className="overflow-x-clip">` 안에 `<PullBucket ref={bucketRef} …/>` 하나를 그린다. SVG 산통 Key 요소(`ux.epic_20261119_i2.01.bucket`)는 `PullBucket` 의 바깥 `div` 이고 `flex justify-center` 로 부모 폭을 다 채운다. 그 안 `svg` 는 `h-40 w-28`(160×112)이라 200×208 자리를 채우지 않는다. 슬롯이 `overflow-x-clip` 부모 안쪽에서 `PullBucket` 을 감싸면 부모는 그대로다. `transform-origin` 은 `PullBucket` 이 자기 Key 요소 인라인 스타일에 `TILT_MOTION.PIVOT`(`50% 92%`)로 둔다(`PullBucket.tsx:58-64`). 슬롯이 감싸도 바뀌지 않는다. 다만 Key 요소 폭이 슬롯 폭(200px)으로 줄어 회전 축의 가로 위치가 슬롯 가운데로 옮겨진다. SVG 가 가운데 정렬이라 그림 기준 위치는 같다.
2. **처리기 자리**: `devicemotion` 처리기는 `onSample`(`OmikujiDrawPanel.tsx:150-168`)이다. 각도를 `bucket.style.transform = rotate(…)` 로 쓰는 165줄 바로 뒤가 `setLiveTilt(deg)` 자리다. `begin` 은 요청 효과 안 `stageDispatch({ type: "begin", … })`(212줄)다. `confirmDraw()` 는 그 앞이다. `done` 효과는 251-263줄이고 `rememberFreshDraw(issue.entry)`(259줄)가 `router.replace`(262줄) 앞에 있다.
3. **게이지·누름 상태 이름**: 게이지는 `gaugeValue(state)`(`draw-state.ts:100`, `max(shakeGauge, holdGauge)`)이고 패널은 `const gauge = gaugeValue(state)`(307줄)로 읽는다. 「꾹 누르는 중」 을 뜻하는 상태 칸은 따로 없다. `useHoldPress` 는 처리기만 내고(`use-hold-press.ts:15-28`) 눌린 여부를 상태로 내지 않는다. 누르는 동안에만 `holdGauge` 가 0 보다 크고 놓으면 `hold_released` 가 0 으로 되돌린다(`draw-state.ts:73-74`). 그래서 슬롯 `holding` 에는 `state.holdGauge > 0` 을 넘기는 것이 머지본에 가장 가깝다. 시그니처는 그대로 둔다.
4. **rememberFreshDraw 호출 자리**: 이미 `done` 효과에서 부른다(`OmikujiDrawPanel.tsx:259`). 발급 응답 때는 `pendingIssue.current` 에 담기만 한다(219줄). 옮길 일은 없다. 함수 자리는 ADR 이 적은 `fresh-draw.ts` 가 아니라 `apps/web/components/omikuji/draw-client.ts:66`(`rememberFreshDraw`)·`:78`(`takeFreshDraw`)이다. `fresh-draw.ts` 파일은 없다.
5. **trackEvent gtag 호출 꼴**: `trackEvent(name, params)`(`apps/web/lib/analytics/client.ts:98-108`)가 `prepare` 뒤 `send(gtag, name, clean)` 을 부른다. `send` 는 이미 넷째 인자 `extra`(`Record<string, unknown>`)를 받아 gtag 매개변수 끝에 펼친다(46-60줄). `trackEventThen` 이 이 자리로 `transport_type: "beacon"` 을 넣고 있다(128-132줄). `trackEvent` 에 선택 셋째 인자를 더해 `send(…, { transport_type: "beacon" })` 로 넘기면 기존 두 인자 호출은 타입이 깨지지 않는다.
6. **Worker 덩어리에 three 가 실리는지와 크기**: `corepack pnpm --filter @crossfate/web release:build` 는 `빌드 실패: GA4_MEASUREMENT_ID 가 비었다` 로 멈췄다. 키를 지어 넣지 않고 같은 OpenNext 묶기를 `corepack pnpm --filter @crossfate/web cf:build` 로 돌렸다(성공, `Worker saved in .open-next/worker.js`). 결과: `apps/web/.open-next` 와 `apps/web/.next/static` 에서 `THREE.WebGLRenderer`·`#include <common>` 이 0건이고 `server-functions/default/node_modules` 에 `three` 가 없다. 크기는 `du -sh` 로 `server-functions/default` 94M, 그 안 `apps/web/handler.mjs` 17M, `node_modules` 24M, `apps/web/.next` 13M 이다(압축 전). 지금 어느 라우트도 `load.ts` 를 부르지 않아 three 가 실리지 않는 것이 당연하다. TASK-1 이 슬롯을 패널에 붙인 뒤 같은 검색을 다시 해야 한다. 그때 서버 덩어리에 three 가 실려 한도에 닿으면 `scene.ts` 를 브라우저에서만 불러오는 길(`OmikujiBucketSlot` 의 `useEffect` 안에서만 `loadBucketSceneModule` 을 부르고 서버 렌더 경로에서 `load.ts` 를 import 하지 않음)을 먼저 본다(ADR-0057 3절 Risks 첫 줄). 옮기는 일은 TASK-1 몫이다.
7. **@types/three 판과 덩어리 나눔**: `@types/three` 는 `0.187.0` 으로 정확히 고정했다(설치 판 `node_modules/.pnpm/node_modules/@types/three/package.json` 의 `version` 이 `0.187.0`). 앱 `tsconfig.json` 은 `module: esnext`·`moduleResolution: bundler` 라 `import("./scene")` 가 그대로 남고 `corepack pnpm typecheck` 가 통과했다. 빌드는 Turbopack(`next build`, Next 16.3.4)이다. 덩어리 나눔은 6 과 같은 까닭으로 지금 볼 수 없다(부르는 곳이 없어 three 가 산출물에 없음). TASK-1 뒤 `.next/static/chunks` 에 three 표지가 든 파일이 첫 화면 HTML 의 `<script src>` 에 없는지 본다(AC-002 인수 시험이 같은 것을 본다).
8. **swiftshader WebGL2**: 켜진다. 루트 `playwright` 판은 `1.63.0` 이다(`node_modules/playwright/package.json` 의 `version`). CIC-0002 는 컨테이너 이미지가 아니라 러너에서 `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 으로 Chromium 을 받는다(`.github/workflows/ci.yml:87-88`).
   - 확인 명령: 커밋하지 않은 임시 시험 `apps/web/test-support/__tests__/zz-webgl-probe.test.ts` 를 `corepack pnpm exec vitest run apps/web/test-support/__tests__/zz-webgl-probe.test.ts` 로 돌렸다(Node 22.23.4, 2026-12-01). 시험은 `chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] })` 로 띄운 빈 페이지에서 `document.createElement("canvas").getContext("webgl2")` 를 부르고 `WEBGL_debug_renderer_info` 의 `UNMASKED_RENDERER_WEBGL` 과 `gl.VERSION` 을 읽는다. 끝난 뒤 `git rm -f` 로 지웠다.
   - 결과: `PROBE_RESULT {"browser":"153.0.8010.12","webgl2":true,"renderer":"ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver)","version":"WebGL 2.0 (OpenGL ES 3.0 Chromium)"}`. 시험 1건 통과(633ms).
   - 범위: 이 장비(macOS arm64)에서 본 결과다. CIC-0002 를 도는 자가 호스트 러너도 같은 장비(macOS)라 같은 결과를 기대한다. 다른 러너로 옮기면 다시 본다.
   - 앞 판 기록의 「`node <스크립트>` 가 권한에서 거부돼 확인하지 못함」 은 이 결과로 갈음한다.

덧붙임(task Notes 마지막 줄): jsdom 시험이 `@/test-support/omikuji` 를 부르면 지금도 `vi.mock("@/lib/__tests__/sqliteD1", …)` 를 둔다. 새 시험 `adr-0057-exports.test.ts` 도 앞 선례(`adr-0056-exports.test.ts:16-22`)처럼 대체를 두고 통과했다. 대체 없이 돌려 보지는 않았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 하나) | V1 게이트 래퍼: 설치·typecheck·lint green. 관련 시험 단계는 head 34건 실패였고 base 에서 같은 8개 파일을 돌려 33건이 같은 이름으로 실패했다(모두 이 셸 Node 23.1.0 탓의 `node:sqlite` 없음·`nodeVersion` 고정 대조). 남은 1건(넘침 시험)은 이 task 회귀라 고쳤다. 아래 PR 확인 기록에 목록을 둔다 · V2 충족(`adr-0057-exports.test.ts` 27건 통과) · V3 충족(`three` `0.187.0`, lockfile 같은 커밋, `from "three"` 는 `bucket-3d/scene.ts` 한 파일) · V4 충족(위 「확인 기록」 1~8 이 모두 있다. 8 은 검토 지적 재작업에서 탐침을 돌려 `webgl2: true`·SwiftShader 렌더러를 적었다) · V5 충족(바꾼 파일이 2절 목록 안, `test/acceptance/` 0개) | 새 파일만 더해 관계 탐색은 파일 직접 읽기로 했다 | 시험을 먼저 써서 `Failed to resolve import "../../components/omikuji/bucket-3d/load"` 로 빨간불을 본 뒤 구현했다 | 테스트: `apps/web/test-support/__tests__/adr-0057-exports.test.ts`(새 파일), `apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts`(금지 목록에서 `three` 하나 뺌)<br>테스트 이름: `ADR-0057 6절 공개 이름`, `ADR-0057 실제 상수의 값`, `시험 도움 isBucketShown`, `시험 도움 seedRenderArm`, `시험 도움 fakeBucketSceneModule`, `three 정적 import 자리`<br>케이스 판단: 스텁 반환값은 단언하지 않고 시그니처·상수·시험 도움 성질만 본다(선례 adr-0056)<br>주석 문체: 한국어 평서문 |

## N. Notes

- 비교용 base worktree: `.worktrees/wt-three-js-bucket-TASK-0a-base`(detached d4f31d57). 리포트 파일은 저장소 밖 `wt-three-js-bucket-TASK-0a.head-report.json`·`wt-three-js-bucket-TASK-0a.base-report.json` 이다.
- 슬롯 크기는 클래스 `h-52 w-full max-w-50` 이라 좁은 폭에서는 폭만 200px 보다 줄어든다. 장면을 200×208 고정으로 가정하는 쪽(장면 구성)과 슬롯 인라인 크기를 단언하려는 시험은 이 점을 알아야 한다.
- `omikuji_render` 는 이벤트 표에 키만 있고 값 표(`ANALYTICS_EVENT_PARAM_VALUES`)가 없어 지금은 `sanitizeEventParams` 가 null 을 낸다. 이벤트를 보내는 task 가 값 표를 함께 더해야 이벤트가 조용히 사라지지 않는다.
- 이 셸의 Node 는 `/opt/homebrew/bin/node` v23.1.0 이다. 저장소 고정 판(22.23.4)이 아니라 `node:sqlite` 를 쓰는 시험이 base 에서도 실패한다. CI 는 `.nvmrc` 판을 쓰므로 거기서는 나지 않는다.
- 2026-12-01 재개 워커 재확인: 하네스가 `gate_red` 로 막은 실패도 같은 원인이다. head fa607d95 에서 관련 시험 979건 중 33건이 실패했고 base d4f31d57 에서 같은 7파일을 돌리면 33건이 이름까지 똑같이 실패한다. 실패 메시지는 32건이 `No such built-in module: node:sqlite`, 1건이 `expected '22.23.4' to be '23.1.0'` 이다. typecheck·lint 는 green 이다. 코드로 고칠 것이 없고 게이트를 도는 장비의 PATH 가 `.nvmrc` 판(asdf 22.23.4)을 먼저 잡아야 풀린다. 워커 권한으로는 다른 Node 판을 부를 수 없었다(절대 경로 node 호출이 거부됨).
- 2026-12-01 두 번째 재개 워커 재확인(전체 모드 게이트): 래퍼가 이번에는 전체 시험(`corepack pnpm test --exclude '**/acceptance/**'`)을 돌렸다. head ef9b3bd4 에서 6413건 중 360건(46파일)이 실패했고 base d4f31d57 에서 같은 명령은 6386건 중 360건(같은 46파일)이 실패한다. head 에서 늘어난 27건은 이 task 의 exports 시험이고 모두 통과한다. 실패 메시지는 359건이 `No such built-in module: node:sqlite`, 1건이 `expected '22.23.4' to be '23.1.0'` 이다. 실패 파일 가운데 이 task 가 바꾼 `test-support/omikuji.ts` 를 import 하는 것은 `server/omikuji/__tests__/omikuji-i3.test.ts` 하나다. 그 파일만 따로 돌리면 head·base 모두 33건 통과·4건 실패이고 실패 4건의 이름이 같다(모두 「sqlite 세계」 와 공유 ID 충돌 재시도). typecheck·lint·build 는 green 이다. 리포트는 저장소 밖 `wt-three-js-bucket-TASK-0a.{head,base}-full.json`·`wt-three-js-bucket-TASK-0a.{head,base}-i3.json` 이다.
- 2026-12-01 검토 지적 재작업: 하네스가 워커 로그인 셸 PATH 를 고쳐 이 셸의 `node` 가 asdf shim(`~/.asdf/shims/node`) v22.23.4 로 잡힌다. 그래서 위 두 줄의 `node:sqlite` 실패는 더 나지 않는다. 이 판에서 확인 항목 8 탐침을 돌렸다(「확인 기록」 8).
