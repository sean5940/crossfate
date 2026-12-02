<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: three-js-bucket
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-three-js-bucket-001, REQ-three-js-bucket-002, REQ-three-js-bucket-003, REQ-three-js-bucket-004, REQ-three-js-bucket-005, REQ-three-js-bucket-006, UX-three-js-bucket-01]
tested-by: [TC-three-js-bucket-001, TC-three-js-bucket-002, TC-three-js-bucket-003, TC-three-js-bucket-004, TC-three-js-bucket-005, TC-three-js-bucket-006, TC-three-js-bucket-007, TC-three-js-bucket-008, TC-three-js-bucket-009, TC-three-js-bucket-010]
decided-by: [ADR-0057, UXDR-0053]
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/context/TASK-1.md
  - .planning/epics/three-js-bucket/context/TASK-0a.md
  - .planning/epics/three-js-bucket/context/TASK-0d.md
  - .planning/epics/three-js-bucket/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-three-js-bucket-TASK-1-761f3251d955
---

# TASK-1: 판 정하기·상태 기계·이벤트와 3D 장면·넘겨받기·물러서기를 두어 산통 자리를 three.js 판이 넘겨받게 한다

## 1. 목적

받을 수 있는 기기 세션 절반에서 three.js 산통이 SVG 산통 자리를 조용히 넘겨받고, 실패하면 조용히 돌려주며, 판이 `omikuji_render` 와 `omikuji_draw` 의 `render` 로 한 번씩 남게 한다.

- 연결되는 brief 능력 (Capability): REQ-three-js-bucket-001~006, UX-three-js-bucket-01, ADR-0057 2.1~2.8(사본 `context/TASK-1.md` 2절), UXDR-0053.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 3D 를 받을 수 있는 기기에서 뽑기 화면을 열면 절반의 세션은 SVG 산통이 200ms 동안 빛과 그림자가 있는 3D 통으로 바뀐다. 흔들거나 꾹 눌러 뽑으면 막대 하나가 튀어 오르고 결과 화면이 나온다. 3D 가 실패하거나 느리면 알림 없이 SVG 산통으로 끝까지 뽑는다. 움직임 줄이기·오프라인·WebGL 없음은 three 를 받지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/omikuji/` 의 `render-variant.ts`·`webgl-support.ts`·`OmikujiBucketSlot.tsx`·`bucket-3d/*`(TASK-0a 스텁을 채운다), `PullBucket.tsx`(`active` prop), `OmikujiDrawPanel.tsx`(슬롯 자리·`setLiveTilt`·`confirmDraw`·`done` 효과·`onFallback`), `fresh-draw.ts`, `OmikujiDrawTracker.tsx`.
  - `apps/web/lib/analytics/events.ts`: `omikuji_render → ['render']`, `omikuji_draw` 에 `render`, 값 표, `trackEvent` 셋째 인자 `options`.
  - 슬롯 겹침·넘겨받기 전이 CSS(`apps/web/app/globals.css` 나 컴포넌트 스타일). 새 색 없음.
  - 게이트 시험 `apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts`(ADR-0057 6절 아홉 이름).
  - ADR-0057 7절 허용 변경 (2)·(3) 이 닿는 엔지니어 소유 시험(`apps/` 아래, 예: `apps/web/lib/analytics/__tests__/`·`apps/web/server/omikuji/__tests__/`·`apps/web/components/omikuji/__tests__/`).
- 명시적 제외 (non-goals): `test/acceptance/` 아래 모든 파일(QA 소유. 앞 증분 시험 고치기는 TASK-2). 새 화면·문구·색·저장소 칸·외부 도구. 배정 원격 스위치(ADR-0057 대안 C). 결과 화면·공유 페이지 변경. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): SVG 판의 기울기·흔들림·막대 키프레임과 연출 시간(ADR-0056, 2,380ms 예산), 꾹 눌러서 뽑기 1,500ms, 흔들기 문턱, 서버 발급·되읽기, `omikuji_draw` 의 나머지 네 키·값 규칙, 동의 전 GA4 미호출(ADR-0024), 바닥 안내·동의 띠, ADR-0059(소리·진동)가 같은 처리기·`events.ts` 에 더한 줄.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0057 2·6·7절(사본 `context/TASK-1.md`, `context/TASK-0a.md` 3절). TASK-0a 「확인 기록」 1~8. DESIGN.md `components.ink-bucket-3d`·`motion` 값은 `context/TASK-1.md` 3절 사본을 쓴다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령은 인수 시험을 뺀다.
- [ ] V2: `corepack pnpm test test/acceptance/three-js-bucket` 에서 TC-three-js-bucket-001~010 이 모두 통과한다(widget 001·004·006~010, integration 002·003·005). 건너뜀이 0이다. TC-011 은 TASK-2 몫이라 이 V 의 판정에서 뺀다.
- [ ] V3: `apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts` 의 아홉 시험(`omikuji render step table`, `omikuji render eligibility and arm`, `omikuji render arm split`, `omikuji render fps limits`, `omikuji sticks roll poses`, `omikuji 3d palette from design tokens`, `omikuji render event params`, `three only behind dynamic import`, `webgl support check without three`)이 이 이름 그대로 있고 V1 둘째 명령에서 통과한다.
- [ ] V4: 앞 증분 시험 변경이 ADR-0057 7절 셋 안이다. `git diff epic/three-js-bucket -- apps` 의 시험 파일 변경이 (1) 금지 이름 목록의 `three` 빼기(TASK-0a 가 이미 했다), (2) `omikuji_draw` 키 집합에 `render` 더하기, (3) `rememberFreshDraw` entry 에 `render` 싣기뿐이다. 그 밖 단언을 지우거나 느슨하게 한 줄이 0이다. `git diff --name-only epic/three-js-bucket -- test/acceptance` 가 비었다.
- [ ] V5: `corepack pnpm --filter @crossfate/web cf:build` 가 성공한다. 이어 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/.open-next --base-url https://crossfate.app` 와 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 각각 0건이다. `ui_lint` 의 `design_color_drift` 가 `bucket-3d/palette.ts` 색을 DESIGN.md 와 대조했다는 줄(건너뛰었다는 stderr 가 없음)을 PR 본문에 적는다.
- [ ] V6: 서버 번들에 three 가 실리지 않거나 실려도 Worker 크기 한도 안이다. `cf:build` 뒤 `apps/web/.open-next/worker.js` 와 서버 덩어리에서 `THREE.WebGLRenderer` 글자를 찾은 결과와 Worker 크기(바이트)를 PR 본문에 적는다(ADR-0057 3절 Risks 첫 줄, TASK-0a 확인 6).
- [ ] V7: 센서 값·프레임 수가 밖으로 나가지 않는다. `git grep -n "omikuji_render" -- apps/web/components/omikuji apps/web/lib/analytics` 의 `trackEvent` 호출이 모두 `{ render: … }` 하나만 싣는다. `git grep -nE "FallbackReason|meanFps|isSlow" -- apps/web/components/omikuji apps/web/lib/analytics` 의 결과가 `trackEvent`·`fetch`·`sendBeacon`·`sessionStorage`·`setAttribute` 인자에 들지 않는다.
- [ ] V8: TC-012(device_manual) 서명 절차를 PR 본문에 싣는다. 로컬 운영 빌드(`next start`)를 띄우는 명령, three.js 판을 받는 법(`sessionStorage.setItem('omikuji:render-arm','webgl')` 뒤 새로고침), 견줄 시안 PNG 셋(`UX-three-js-bucket-01.webgl.png`·`webgl-shake.png`·`webgl-pop.png`), 기기 셋(실제 GPU 데스크톱 Chrome·iPhone Safari·Android Chrome)을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 구현 task 를 하나로 둔 까닭은 INDEX N절이다. 안에서 batch 를 나누면 (가) 판 정하기·상태 기계·이벤트(2.2·2.3) → (나) 장면·막대 구름(2.5) → (다) 불러오기·준비·넘겨받기·물러서기(2.4·2.6) 순서가 시험을 빨리 green 으로 만든다(ADR-0057 N절 「S4a 계획에 남기는 것」).
- 이 task 가 `omikuji_draw` 에 `render` 를 더하면 QA 소유 앞 증분 인수 시험 다섯 파일(`context/TASK-2.md` 3절)과 TC-011 이 red 가 된다. 이 task 는 그 파일을 고치지 않는다. TASK-2 가 이어 고친다. 비필수 CIC-0002 만 그사이 red 이고 필수 CIC-0001 은 영향이 없다.
- 헤드리스 Chromium 이 준비 구간 24fps 를 못 넘겨 TC-001 류가 늘 `fallback` 이면 운영 `RENDER_LIMITS` 를 바꾸지 않는다. 시험은 장면 대역을 쓰는 jsdom 갈래이고 브라우저 갈래(TC-002·003·005)는 `webgl`·`fallback` 둘 다 받는다(ADR-0057 3절 Risks 넷째 줄, 테스트 계획 TC-003 (2)).
- TC-003 의 LCP 차가 100ms 를 넘으면 준비 구간을 `requestIdleCallback` 뒤로 미루고 다시 잰다(ADR-0057 3절 Risks 셋째 줄). 그래도 넘으면 두 배열을 「판정 요약」 에 적고 진행하며 S5 실험실 측정이 다시 본다.
- 확인 항목 4 의 답이 「발급 응답 때 `rememberFreshDraw`」 이면 `done` 효과로 옮긴다(ADR-0057 2.3). `replay` 응답이면 부르지 않는 지금 규칙은 그대로다.
- ADR-0059(omikuji-shake-sound-haptics)가 먼저 머지됐으면 그 변경(`feedback.onSample`, `omikuji_feedback_on`)을 남기고 이 task 줄을 더한다. 나중에 머지되는 쪽이 둘을 함께 남긴다(ADR-0057 N절).
- `palette.ts` 색은 DESIGN.md `colors` 의 card·line·ink-soft·gold-soft·text 값을 글자 그대로 옮긴다(`context/TASK-1.md` 3절). 값이 사본에 없거나 머지본 DESIGN.md 와 다르면 머지본 DESIGN.md 값을 쓰고 「판정 요약」 에 적는다(ADR-0057 2.5). 색을 지어내지 않는다.
- `release:build` 는 게이트에 두지 않았다. 측정 ID 없이 멈추는 판이라 V5 의 `cf:build` 가 대신 본다(INDEX N절).
- 남은 위험: 실기기 끊김·조명 모습은 자동 시험이 보지 않는다. TC-012 서명과 S5 화면 검토가 본다.
