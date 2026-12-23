<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: crossfate-s3-design-md
task-id: TASK-3
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-crossfate-s3-design-md-003, REQ-crossfate-s3-design-md-004, REQ-crossfate-s3-design-md-007, UX-crossfate-s3-design-md-02, UX-crossfate-s3-design-md-03]
tested-by: [TC-crossfate-s3-design-md-005, TC-crossfate-s3-design-md-006, TC-crossfate-s3-design-md-007, TC-crossfate-s3-design-md-012, TC-crossfate-s3-design-md-013, TC-crossfate-s3-design-md-016]
authors: []
decided-by: [ADR-0078, UXDR-0073]
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-3.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 뽑기 상자를 산통으로 바꾸고 뽑기 화면과 결과 화면을 조각보 배치로 다시 그린다

## 1. 목적

흔들기·꾹 눌러서 뽑기·뒤집기·막대 나오기는 그대로 두고 상자를 한국 산통으로 바꾼다. 뽑기 화면과 결과 화면은 UX-crossfate-s3-design-md-02·03 대로 다시 그린다.

- 연결되는 brief 능력: REQ-003(산통), REQ-004(결과), REQ-007(3D 하나와 물러서기).
- 끝나면: 방문자가 산통에서 산가지를 뽑아 결과까지 간다. WebGL 이 없거나 움직임을 줄인 기기에서도 같은 결과를 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 장면: `apps/web/components/omikuji/box-3d/`, `apps/web/components/omikuji/santong-scene.ts`, `apps/web/content/omikuji/box-asset.ts`
  - 뽑기 화면: `apps/web/app/[locale]/omikuji/page.tsx`, `SceneFrame.tsx`, `OmikujiBucketSlot.tsx` 와 뽑기 판 부품
  - 결과 화면: `apps/web/app/[locale]/omikuji/result/`, `OmikujiSlipResult.tsx`, `GradeFigure.tsx`
  - 공유 화면: `apps/web/app/[locale]/omikuji/s/` 의 calm 부품을 공통 부품으로 바꾸기(배치는 그대로)
  - 소재: `apps/web/public/omikuji/grade/` 에 열 등급 정지 그림을 더하고 `apps/web/public/omikuji/box/omikuji-box.glb` 를 지운다
  - 문구: `apps/web/i18n/ko/omikuji-santong.json`
  - 시험: `components/omikuji/__tests__/`, `server/omikuji/__tests__/omikuji-three-js-bucket.test.ts`, `test-support/omikuji-box.ts`, `test-support/__tests__/adr-0069-exports.test.ts`
- 명시적 제외 (non-goals): 서버 발급 규칙과 화면 값 타입, 저장 이미지·공유 미리보기(`public/omikuji/og/`), 영어 뽑기 화면, calm 부품 파일 삭제(TASK-4), 공통 부품과 `globals.css`(TASK-1).
- 건드리면 회귀 나는 것: 하루 세 번 제한과 남은 횟수, 첫 청크에 three·Rapier 0개(동적 import), 소리·진동 박자(`sound-sync`), 앞 증분 쪽지 판 기록의 처음 글, `omikuji_render`·`omikuji_draw` 를 보내는 자리, 이어받은 Key.

## 3. 의존성

- 선행 task: TASK-1
- 외부 자원·결정: 산통 모델과 정지 그림은 TASK-1 이 반입한 파일을 쓴다. TASK-1 의 V6 이 남아 있으면 이 task 도 시작하지 않는다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/crossfate-s3-design-md/omikuji-scene.test.ts` 에서 TC-crossfate-s3-design-md-005 가 green 이다(AC-crossfate-s3-design-md-005, 층 integration). 캔버스가 294x330·464x476 이고 뽑기 한 번에 두 이벤트가 1건씩이다.
- [ ] V2: 같은 명령에서 TC-crossfate-s3-design-md-006 이 green 이다(AC-crossfate-s3-design-md-006, 층 integration). `.glb` 요청은 `santong.glb` 하나, `omikuji-box.glb` 요청은 0건이다.
- [ ] V3: 같은 명령에서 TC-crossfate-s3-design-md-012 가 green 이다(AC-crossfate-s3-design-md-006, 층 integration). WebGL 끔과 동작 줄이기에서 정지 그림으로 뽑기가 끝나고 `render` 는 `fallback` 이다.
- [ ] V4: 같은 명령에서 TC-crossfate-s3-design-md-013 이 green 이다(AC-crossfate-s3-design-md-006, 층 integration). 판 둘 × 동작 둘 × 20번 모두 `sticksOut` 1, `escaped` 0 이다.
- [ ] V5: `corepack pnpm test test/acceptance/crossfate-s3-design-md/omikuji-result.test.ts` 에서 TC-crossfate-s3-design-md-007·016 이 green 이다(AC-crossfate-s3-design-md-007, 층 integration).
- [ ] V6: 실제 장면과 `simulateDraw` 가 같은 물리 모듈을 부른다. 단위 시험이 장면 모듈의 막대 갱신 함수와 시뮬레이션의 갱신 함수가 같은 내보내기인지 본다.
- [ ] V7: `stickGlyphText` 단위 시험이 1·10·15·20·24 를 제일첨·제십첨·제십오첨·제이십첨·제이십사첨으로 낸다.
- [ ] V8: `git grep -n "omikuji-box.glb\|OMIKUJI_BOX_GLB" -- apps/web/components apps/web/content apps/web/app` 가 0줄이다.
- [ ] V9: 뽑기 화면의 default·loading·empty·error·offline 과 결과 화면의 default·loading·error·legacy 를 390 폭으로, default 를 1280 폭과 어두운 판으로 찍어 PR 본문에 붙이고 brief 4.2·4.3 과 다른 점을 적는다.
- [ ] V10: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

층: integration(TC-005·006·007·012·013·016)·단위.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/ui-quality.md

- 기본 갈래(단위): ADR 의 산통 값(`H` 2.2, `APO_IN` 0.43 등)은 시제품 단위이고 Source 장면은 다른 단위다(`INNER.apothem` 0.044, `HOLE.z` 0.024, `PHYS` 10). `SANTONG_SCENE` 에는 ADR 값을 그대로 두고, 배율 하나를 정해 모델·벽·구멍·막대에 똑같이 곱한다. 배율은 산통 전체 높이가 지금 상자 전체 높이와 같아지는 값이다. 카메라와 막대 나오는 시각은 그대로 두고 잘릴 때만 카메라 거리를 고친다(ADR-0078 2.8).
- 기본 갈래(용수철 판): Source 장면에는 Rapier 판만 있고 용수철 판이 없다. AC-006 은 두 판을 모두 요구한다. 물리를 three 없이 도는 모듈로 떼고 같은 꼴의 용수철 판을 새로 만들어, Rapier wasm 을 시작하지 못할 때 장면이 쓰게 한다(ADR-0078 2.8, AC-crossfate-s3-design-md-006). 시제품 `sim.js` 는 Product 에만 있어 코드를 옮기지 않고 AC 의 조건을 만족하게 짠다.
- 기본 갈래(난수): 막대를 처음 놓는 자리가 지금 `Math.random` 이다. 난수 함수를 인자로 받게 하고 `simulateDraw` 는 seed 로 만든 함수를 넣는다. 화면은 지금처럼 무작위다.
- 기본 갈래(번호 글자): 지금 장면은 GLB 의 `Glyphs` 를 떼고 캔버스 텍스처로 번호를 그린다. 그 길을 그대로 쓰고 글만 `stickGlyphText` 로 바꾼다. 화면 글은 「산가지 N번」 이다(ADR-0078 2.8, UX-02 N절).
- 기본 갈래(물러서기 값): 지금 WebGL 없음·동작 줄이기는 `svg_only` 를 보낸다. 산통 정지 그림 판은 `fallback` 을 보내게 바꾼다. 허용 값 셋은 남긴다(analytics-spec EVT-crossfate-s3-design-md-03). `omikuji_fallback` 이벤트는 보내는 조건을 바꾸지 않는다.
- 기본 갈래(결과 차례): 번호 줄 → 등급 그림 → 등급 이름 → 시조 → 항목 → 본편 길이다. 항목 이름과 문구, 칸 수는 화면 값 그대로 그리고 글을 코드에 박지 않는다(ADR-0078 2.9).
- 기본 갈래(등급 그림): UX-03 이 열 등급 그림을 S4 몫으로 두었다. GFX-01 과 같은 틀(조각보 하늘, 산마루, 해의 높이)로 SVG 열 장을 만들고 길한 등급은 치자 하늘에 뜬 해, 흉한 등급은 쪽 하늘에서 산 뒤에 반쯤 가린 해로 가른다. 색은 `kr-*` 토큰만 쓴다. 로띠는 대길만 GFX-02 이고 나머지 아홉은 정지 그림만 둔다. 쪽지 판 기록은 그 등급의 새 그림을 쓴다.
- 기본 갈래(대체 텍스트): 등급마다 다른 한 문장이고 그 그림에 실제로 있는 것만 말한다(TC-007).
- 과거 결과의 `redraw_past` Key 와 `isPast` 갈래는 그대로 둔다.
- 휴대폰 실기의 속도와 흔들기 손맛은 이 task 가 보지 않는다(PRD 6절 다음 증분). PR 본문 「남은 위험」 에 적는다.
