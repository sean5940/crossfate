<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-20
last-reviewed: 2026-12-20
status: todo
epic-key: epic-20261220
task-id: TASK-2
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261220-001, REQ-epic-20261220-002, REQ-epic-20261220-003, UX-epic-20261220-01]
tested-by: [TC-epic-20261220-001, TC-epic-20261220-002, TC-epic-20261220-003, TC-epic-20261220-004, TC-epic-20261220-005, TC-epic-20261220-006, TC-epic-20261220-007, TC-epic-20261220-008, TC-epic-20261220-009, TC-epic-20261220-021]
authors: []
decided-by: [ADR-0069, UXDR-0064]
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 육각 상자 장면, 판 정하기와 물러서기, 소리 맞추기, 지표 이벤트

## 1. 목적

뽑기 화면의 원통 산통을 시제품 GLB 육각 상자와 Rapier 막대 24개로 바꾼다. 게이지 100% 에서 상자가 저절로 뒤집혀 서버가 준 번호의 막대 하나를 내보낸다. 소리는 출력 지연을 빼 장면과 맞춘다. 이 에픽의 통합 흐름 task 다.

- 연결되는 brief 능력: REQ-epic-20261220-001·002·003.
- 끝나면: 받을 수 있는 기기는 상자 장면으로, 나머지는 SVG 판으로 뽑아 결과 화면(TASK-1)에 닿는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TASK-0a `impl/TASK-0a.md` 의 실제 경로를 따른다.
  - 장면: `apps/web/components/omikuji/box-3d/`(`load.ts` 의 유일한 `import('./scene')`, `scene.ts`, `proto-constants.ts`). three·`three/examples/jsm/loaders/GLTFLoader.js`·`three/examples/jsm/libs/meshopt_decoder.module.js`·`@dimforge/rapier3d-compat` 는 이 디렉토리 아래에서만 정적 import 한다(ADR-0069 2.1).
  - 뒤집힘 대본: 감지 충돌체 첫 막대 하나, 구멍 막기, `EXIT_AT_MS` 900 운동학 맞춤, `OPEN_AT_MS` 1500 번호 표시. 막대 끝면 캔버스 텍스처 「第 NN 番」 과 DOM `ux.epic_20261220.01.stick_number`(ADR-0069 2.2). 번호는 응답 `stickNo` 만 쓴다.
  - 판: `apps/web/components/omikuji/render-variant.ts` 의 `svg_control`·`pickRenderArm`·`seedRenderArm` 걷기, `renderEligibility`, `RENDER_LIMITS`(loadTimeoutMs 6000), 물러서기 여섯 원인, SVG 상자 `ux.epic_20261220.01.fallback_box`(UX-epic-20261220-01 fallback 상태).
  - 소리: `sound-sync.ts` 의 `scheduleSyncedCues`·`effectiveOutputLatency`·`SYNC_MARKS`, `performance.mark` 다섯. ADR-0059 엔진으로 합성하고 「소리·진동 켜기」 뒤에만 예약한다(ADR-0069 2.4).
  - 지표: `apps/web/lib/analytics/events.ts` 의 `omikuji_render.render` 허용 값 셋, `omikuji_draw.grade` 허용 값을 `OMIKUJI_SLIP_GRADES` 로, `omikuji_fallback` 송신(ADR-0069 2.7). 동의 전 미송신은 그대로다.
  - GLB: TASK-0a 가 넣지 못했으면 `apps/web/public/omikuji/box/omikuji-box.glb` 와 sha256 을 여기서 넣는다.
  - 뽑기 화면 문구·Key 는 UX-epic-20261220-01 3·4절 그대로다.
- 명시적 제외: 발급·결과 화면·무료 열기(TASK-1). 등급 그림 움직임(PRD 6절). RoomEnvironment 등 다른 addon.
- 건드리면 회귀 나는 것: 하루 3번, 동의 전 GA4 미호출(TC-002), 센서 값 비전송과 오락 안내(TC-003), 첫 화면과 뽑기 화면 첫 청크에 three·Rapier 0.

## 3. 의존성

- 선행 task: TASK-1(TC-001 이 서버 `stickNo` 와 `omikuji_slips` 발급 행을 읽는다).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: CIC-0002 인수 명령과 Playwright 단계에서 TC-epic-20261220-001~009 가 모두 green 이다. TC-010~020 도 green 으로 남는다(에픽 전체 인수 green).
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V3: 단위 시험이 green 이다. 대상은 `render-variant` 상태 기계(여섯 원인 물러서기, `svg_control` 없음), `scheduleSyncedCues` 지연 0·0.25 계산, three·Rapier·addons 가 `box-3d/load.ts` 동적 import 뒤에만 있다는 import 그래프 시험, GLB sha256 일치(ADR-0069 7절).
- [ ] V4: `git grep -n "svg_control\|pickRenderArm\|seedRenderArm" -- apps/web/components/omikuji apps/web/lib/analytics` 가 0줄이다.
- [ ] V5: `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 0건이다.
- [ ] V6: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 가 0건이다.
- [ ] V7: V5 빌드 산출물에서 Rapier 를 담은 청크 크기가 25MiB 이하다. 크기를 구현 문서에 적는다.
- [ ] V8: TC-epic-20261220-021 실기기 서명 절차(기기·OS·브라우저 기입란, UX-epic-20261220-01 대조 항목 다섯)를 구현 문서에 적는다. 서명 자체는 S5 몫이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/stacks/nextjs/pitfalls.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/cloudflare-workers.md, ~/.ai-config/references/infra/firebase-gcp.md

- 기본 갈래: 시제품 상수가 저장소에 없는 `common.js` 에 기대면 그 자리는 ADR-0059 엔진과 ADR-0057 프레임 감시로 바꾸고 구현 문서 「판정 요약」 에 적는다(ADR-0069 2.1).
- 기본 갈래: SwiftShader 에서 프레임이 하한에 걸려 TC-001 이 물러서면 시험이 아니라 장면 부하(그림자·해상도 비율)를 줄이고 「판정 요약」 에 적는다(ADR-0069 2.1, N절 판단 4).
- 기본 갈래: 막대 처음 놓임 흔들기는 `Math.random` 이다. 시드 난수를 옮기지 않는다(ADR-0069 2.1).
- 남은 위험: 3D 판의 쥔 각도·손목 꺾임은 자동으로 볼 수 없다. TC-021 서명이 본다.
