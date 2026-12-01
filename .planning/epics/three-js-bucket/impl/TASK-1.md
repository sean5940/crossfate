<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: three-js-bucket
task-id: TASK-1
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/tasks/TASK-1.md
  - .planning/epics/three-js-bucket/context/TASK-1.md
  - .planning/epics/three-js-bucket/context/TASK-0a.md
related:
  - .planning/epics/three-js-bucket/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-1 3D 산통 넘겨받기·물러섬·판 이벤트

## 판정 요약

- 만든 것:
  - 판 상태 기계(`render-variant.ts`), WebGL2 판별, 막대 자세 계산을 채웠다.
  - three 장면(`bucket-3d/scene.ts`)과 산통 슬롯(`OmikujiBucketSlot.tsx`)을 만들었다. 패널의 `PullBucket` 자리를 슬롯으로 바꿨다.
  - `omikuji_render` 허용 값, `omikuji_draw` 의 `render` 키, `trackEvent` 의 beacon 선택지를 더했다.
  - 게이트 시험 아홉(`apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts`)을 먼저 써서 red 7건을 본 뒤 구현했다.
- 지금 판정한 것:
  - **등급을 응답 머리글로 싣는다.** ADR-0057 2.5 는 pull 단계에서 서버 등급으로 막대를 고르라고 한다. 그런데 발급 본문(`DrawResponse`)은 ADR-0035 6절이 칸을 고정했고 `handle-draw.test.ts` 가 키 일곱을 고정한다. 그래서 본문은 그대로 두고 `drawResponse` 가 `x-omikuji-grade` 머리글을 단다. 다시 받기(replay)는 저장한 행의 등급이다. `postDraw` 는 머리글이 없거나 허용 밖이면 `grade` 칸을 두지 않는다. 이때 슬롯은 가운데 막대를 뽑는다.
  - **떠남은 다음 틱에 정한다.** React 개발 모드의 효과 두 번 실행이 떠남으로 잡히면 개발 서버에서 늘 fallback 이 된다. 다시 마운트되면 미룬 떠남을 취소한다. `pagehide` 는 바로 정한다.
  - **캔버스는 판이 정해지기 전(pending)부터 숨긴 채 둔다.** 장면 모듈이 상태 갱신보다 먼저 와도 붙일 자리가 있게 하려는 것이다. svg_only·svg_control·fallback 이면 캔버스를 그리지 않는다.
  - **넘겨받은 뒤 프레임 창은 창 밖 프레임 하나를 남긴다.** `isSlow` 는 첫 프레임이 창 길이만큼 오래돼야 판정한다. 창 안만 남기면 늘 거짓이 된다.
  - LCP 차가 100ms 안(TC-003 통과)이라 준비 구간을 `requestIdleCallback` 으로 미루지 않았다.
  - **탭이 보이지 않게 되면 모은 프레임을 버린다.** 사전 리뷰에서 숨기 전 기록이 남아 돌아온 뒤 거짓 느림으로 물러서는 경로를 찾았다. `visibilitychange` 로 준비 구간과 움직임 창 기록을 비우고 다시 잰다(설계 사본 「탭이 보이지 않는 동안의 프레임 시각은 버리고 준비 구간을 다시 잰다」).
- 남은 위험:
  - 서버 함수 `handler.mjs` 에 three 가 실렸다(`THREE.WebGLRenderer` 1건). 크기는 앞 기록 17M 에서 18M(압축 전)이다. 압축 크기는 재지 못했다(아래 6절).
  - `seo_static.py apps/web/.open-next` 가 10건을 낸다. 모든 페이지가 동적 라우트라 `.open-next` 에 미리 그린 HTML 이 없다. 도구가 읽을 파일을 못 찾은 것이다. 이 변경은 라우트·메타·robots·sitemap·llms 파일을 건드리지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 등급 머리글로 서버 등급을 넘기는 방식 승인 | 리뷰어 | 본문 칸 대신 머리글을 쓴 판단을 확인한다 |
| 서버 함수에 실린 three 의 압축 크기 | 배포 담당 | `wrangler deploy --dry-run` 으로 압축 크기를 한 번 잰다 |
| TC-012 기기 서명 | 사람 | PR 본문 절차대로 세 기기에서 시안과 견준다 |

## 6. 자가검증 기록

| V | 결과 | 근거 |
|---|---|---|
| V1 | 통과 | `gate_verify.sh --base origin/epic/three-js-bucket` 마지막 줄 `GATE_VERIFY_RESULT=green checks=4` |
| V2 | 통과 | `corepack pnpm test test/acceptance/three-js-bucket` 에서 TC-001·004·006·007·008·009·010(jsdom)과 TC-002·003·005(빌드)가 모두 통과했다. TC-011 은 TASK-2 몫이라 따지지 않았다 |
| V3 | 통과 | 게이트 시험 아홉 이름이 task 표와 글자까지 같다. 구현 전 red 는 7건이다(팔레트·three 경계 2건은 스텁에서도 green) |
| V4 | 통과 | 앞 증분 시험 넷만 고쳤다. 모두 `render` 키·값을 더한 것이다(ADR 7절 (2)). `test/acceptance` diff 는 없다 |
| V5 | 일부 | `cf:build` 성공. `ui_lint.py apps/web` 0건이고 DESIGN.md 를 건너뛴다는 stderr 줄이 없다(Product 저장소 DESIGN.md 로 `design_color_drift` 대조). `seo_static.py` 는 10건이다(위 남은 위험) |
| V6 | 기록 | `worker.js` 2,278바이트에 three 0건. `server-functions/default/apps/web/handler.mjs` 18,523,263바이트에 `THREE.WebGLRenderer` 1건. 브라우저 덩어리 `1zer1co7uu2dq.js` 545,183바이트에 1건. `du -sh` 로 `server-functions/default` 95M(앞 기록 94M) |
| V7 | 통과 | `omikuji_render` 의 `trackEvent` 호출은 슬롯 한 곳이고 `{ render: emit }` 하나다. `FallbackReason`·`meanFps`·`isSlow` 는 판정과 개발 모드 `console.debug` 에만 쓴다 |
| V8 | PR 본문 | TC-012 서명 절차를 PR 본문에 싣는다 |

- TC-011 은 앞 증분 인수 시험 다섯 건이 `render` 키 때문에 red 다. task 본문이 예고한 red 이고 TASK-2 가 고친다.
- `tc_preview.py` 마지막 줄은 `TC_PREVIEW=green reason=- tcs=10` 이다.
- 사전 리뷰(`/review --base origin/epic/three-js-bucket`): 변경필요 1건(탭 복귀 뒤 거짓 느림)을 고쳤다. 남은 제안 둘(판별용 WebGL2 문맥 놓기, 장면 dispose 때 `forceContextLoss`)은 회수 시점 문제라 넘겼다.

고친 엔지니어 몫 시험:

- `apps/web/server/omikuji/__tests__/omikuji-three-js-bucket.test.ts`(새 파일, 게이트 시험 아홉): 판 상태 기계 표·자격과 팔·팔 나누기·프레임 하한·막대 자세·팔레트·이벤트 값·three 경계·WebGL2 판별을 본다. 구현 전 red 7건이었다.

- `apps/web/components/omikuji/__tests__/draw-client.test.ts`: 새 발급 표시에 `render` 를 더했다. render 없음·허용 밖 시험과 등급 머리글 시험을 더했다.
- `apps/web/lib/analytics/__tests__/events-omikuji-i2.test.ts`·`events-epic-20261104.test.ts`: 허용 키·값 표에 `render` 와 `omikuji_render` 를 더했다.
- `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts`: 허용 키에 `render` 를 더했다(ADR-0057 2.7).
- `apps/web/server/omikuji/__tests__/handle-draw.test.ts`: 등급 머리글 시험 둘을 더했다.
- `apps/web/components/omikuji/__tests__/bucket-slot-visibility.test.tsx`(새 파일): 탭이 숨었다 돌아온 뒤 60fps 장면이 넘겨받고 물러서지 않는지 본다.

## N. Notes

- 화면 찍기는 건너뛰었다. Source 저장소에 `ultra.config.json` 이 없어 `web_preview` 설정을 찾지 못했다. three.js 판은 기기 GPU 가 필요해 TC-012 기기 서명으로 본다.
- 슬롯 자리가 200×208 이라 SVG 판도 산통 아래위 여백이 앞 판(SVG 160px)보다 48px 늘었다. ADR-0057 2.4 가 정한 자리 크기다.
- 패널 243줄 `tiltHistory` 의존 경고는 base 에도 있던 효과다. 건드리지 않았다.
