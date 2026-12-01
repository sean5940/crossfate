<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: done
epic-key: svg-css-8-280ms
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-svg-css-8-280ms-001, REQ-svg-css-8-280ms-002, REQ-svg-css-8-280ms-003, REQ-svg-css-8-280ms-004, REQ-svg-css-8-280ms-005, UX-svg-css-8-280ms-01, UX-svg-css-8-280ms-02]
tested-by: [TC-svg-css-8-280ms-001, TC-svg-css-8-280ms-002, TC-svg-css-8-280ms-003, TC-svg-css-8-280ms-004, TC-svg-css-8-280ms-005, TC-svg-css-8-280ms-006, TC-svg-css-8-280ms-007, TC-svg-css-8-280ms-008, TC-svg-css-8-280ms-009]
decided-by: [ADR-0056, UXDR-0052]
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/context/TASK-1.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0d.md
  - .planning/epics/svg-css-8-280ms/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-svg-css-8-280ms-TASK-1-95c03660a601
---

# TASK-1: 흔드는 세기만큼 기우는 통, 멈췄다 튀는 막대, 접힌 판 펼침과 뽑기 화면 page_view 를 둔다

## 1. 목적

이번 증분의 구현 task 하나다(ADR-0067). REQ 다섯과 화면 둘을 모두 맡는다. 흔드는 동안 산통이 세기만큼 기울고, 확정 뒤 막대가 멈췄다 튀어 오르며, 결과 화면의 화선지 판이 접힌 채 나와 펼쳐진다. 움직임 줄이기·센서 없음은 막힘 없이 결과까지 가고, 센서 값은 기기 밖으로 나가지 않는다. 뽑기 화면은 `page_view` 를 한 번 보낸다.

- 연결되는 brief 능력 (Capability): ADR-0056 2.1~2.7(사본 `context/TASK-1.md` 2절), 6절 시그니처(사본 `context/TASK-0a.md` 3절), UXDR-0052, 화면 명세 UX-svg-css-8-280ms-01·02 상태·문구(`brief.md` 4.1·4.2절), 분석 명세 EVT-02(사본 `context/TASK-1.md` 4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 뽑기 화면에서 세게 흔들면 통이 더 크게 기운다. 뽑으면 막대 하나가 걸렸다 튀어 오르고 결과 화면에서 접힌 종이가 두 번에 걸쳐 펼쳐진다. 확정부터 펼침 끝까지 2,380ms 안이다. 새로고침·움직임 줄이기면 처음부터 펼친 판이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 순수 모듈: `shake-tilt.ts`·`paper-unfold.ts`(스텁을 실제로), `draw-stage.ts`(`STAGE_MOTION` 새 값과 새 칸, `stickPullPhases`·`plannedRevealMs`·키프레임 상수 실제), 모두 `apps/web/components/omikuji/` 아래.
  - 표본: `gauge.ts` 의 `MotionSample` 선택 칸 하나, `use-shake-sensor.ts` 의 `sampleOf`·기울기 콜백(`context/TASK-1.md` 6절).
  - 뽑기 화면: `OmikujiDrawPanel.tsx`(기울기 인라인 스타일, `confirmShakeAngleDeg`, `done` 효과의 `rememberFreshUnfold`), `PullBucket.tsx`(forwardRef, `shakeAngleDeg`, 막대 `animate`·끝 위치), `apps/web/app/globals.css`(`--shake-angle`, `bucket-rise` 지움), `apps/web/app/[locale]/omikuji/page.tsx`(`OmikujiPageViewTracker` 한 번).
  - 결과 화면: `OmikujiReveal.tsx`(실제), `OmikujiResult.tsx`(Provider·Figure·Group 으로 감싸기).
  - 이벤트: `apps/web/lib/analytics/events.ts`(`page_view` 타입·허용 키, `sanitizeEventParams` 의 `page_location` 거르기), `OmikujiPageViewTracker.tsx`(실제).
  - 필수 게이트 시험 아홉(ADR-0056 6절 이름 그대로): `apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts`.
  - 시간 값을 글자로 단언하는 엔지니어 소유 시험(`impl/TASK-0a.md` 확인 기록 목록, 예: `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts`, `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx`)을 6절 값으로 고친다(ADR-0056 7절 여섯째 갈래). 이벤트 표를 통째로 견주는 엔지니어 소유 시험에 `page_view` 한 줄을 더한다.
- 명시적 제외 (non-goals): 문구·색·배치, 결과별 공유 페이지(`OmikujiShared.tsx`) 판, 게이지 문턱(`shakeStep`·`SHAKE_TARGET`)과 꾹 누르기 시간(1,500ms), 다른 이벤트의 키·값, `send_page_view` 설정, 저장 이미지 원본 틀, 새 npm 의존. 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/`(QA 소유, 앞 증분 시험 고침은 TASK-2). `.github/`(인프라 소유). `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `done` 한 곳에서 남은 횟수 갱신·소리·진동·발급 표시·이동 순서(ADR-0050·0052), `omikuji:fresh` 와 `omikuji_draw` 시점, 움직임 줄이기 700ms, 앞 증분 `tc-004-page-view`(패널만 그린다), 동의 배너·바닥 안내, 결과 화면 Key·문구·순서, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: TASK-0a 확인 기록 `impl/TASK-0a.md`(확인 1~8 과 고른 갈래, 시간 값 시험 목록). TASK-0d 가 쓴 인수 시험 `test/acceptance/svg-css-8-280ms/`.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).
- [ ] V2: `corepack pnpm test test/acceptance/svg-css-8-280ms` 에서 TC-svg-css-8-280ms-001~009 와 env 시험이 모두 통과하고 실패 0, 건너뜀 0 이다(게이트 층: widget). TC-010 은 이 task 뒤 red 일 수 있고 TASK-2 가 green 으로 되돌린다.
- [ ] V3: 필수 게이트 시험 아홉이 있다. `git grep -c -e "omikuji shake strength and live tilt" -e "omikuji carried shake angle" -e "omikuji stage motion values" -e "omikuji stick pull pauses then rises" -e "omikuji reveal fits motion budget" -e "omikuji paper starts open unless fresh" -e "omikuji fold keys match registry" -e "omikuji page view params sanitized" -e "omikuji motion adds no dependency" -- apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts` 가 9 다. 아홉은 V1 둘째 명령 안에서 돈다(게이트 층: unit).
- [ ] V4: 다른 이벤트를 넓히지 않았다. `git diff epic/svg-css-8-280ms -- apps/web/lib/analytics/events.ts` 에서 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`·`ANALYTICS_PARAM_VALUES` 표 안의 지운 줄이 0개이고 더한 표 줄은 `page_view: ["page_location"]` 하나다. `git diff --stat epic/svg-css-8-280ms -- apps/web/lib/analytics/client.ts apps/web/components/analytics` 출력이 비어 있다.
- [ ] V5: 센서 값이 화면 속성에 남지 않고 `page_view` 는 라우트 하나에서만 난다. `git grep -nE "data-(strength|tilt|accel|shake-angle)" -- apps/web/components/omikuji` 출력이 비어 있다. `git grep -l "OmikujiPageViewTracker" -- apps/web/app apps/web/components` 가 `apps/web/app/[locale]/omikuji/page.tsx` 와 `apps/web/components/omikuji/OmikujiPageViewTracker.tsx` 둘만 낸다.
- [ ] V6: 새 의존이 없다. `git diff --stat epic/svg-css-8-280ms -- apps/web/package.json pnpm-lock.yaml` 출력이 비어 있다. `git grep -n "<video" -- apps/web/components/omikuji` 출력이 비어 있다.
- [ ] V7: S6 가 배포 전에 도는 검사를 먼저 돈다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 task 가 만들거나 고친 파일의 줄이 0개이고 전체 개수가 이 task 를 시작할 때 epic root 에서 얻은 개수보다 늘지 않는다. `corepack pnpm --filter @crossfate/web cf:build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/.open-next --base-url https://crossfate.app` 의 찾은 것에 `legal_link_missing`·`page_title_duplicate`·`page_description_duplicate` 가 없고 개수가 시작 때 epic root 의 같은 두 명령 결과보다 늘지 않는다. 네 결과를 `impl/TASK-1.md` 에 적는다. `cf:build` 가 필수 환경 값이 없어 멈추면 그 출력 첫 줄을 적고 이 검사는 S6 가 본다.
- [ ] V8: 범위와 서명 준비물. `git diff --stat epic/svg-css-8-280ms -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다. PR 본문에 TC-svg-css-8-280ms-011(device_manual)의 서명 절차를 `context/TASK-0d.md` 3절 원문 그대로 싣는다. 폭 375·1280 에서 `/omikuji` 를 찍은 화면(`web_shot.py`)을 PR 에 싣고 가로 스크롤이 없음을 적는다(`references/ui-quality.md` 5절).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`, `~/.ai-config/references/infra/firebase-gcp.md`
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽들(ADR-0009·ADR-0024)이 이미 두었고 이 증분은 바꾸지 않는다(ADR-0056 2.7, PRD 5절). lite 묶음이라 따로 task 를 두지 않고 V7(검색 정적 검사·법적 링크)과 TC-007·008·009(이벤트·안내·동의)로 확인한다.
- 기본 갈래(멈추지 않고 「판정 요약」 에 근거와 함께 적는다):
  - `sanitizeEventParams` 의 `page_location` 거르기와 `omikujiPageLocation` 의 인자 둘은 `context/TASK-1.md` 6절대로 한다(ADR-0056 2.6·6절).
  - `MotionSample` 의 중력 포함 칸 이름과 기울기 계산 자리는 TASK-0a 확인 2 기록대로 고른다(ADR-0056 2.1, `context/TASK-0a.md` 6절).
  - 확정 뒤 흔들림 키프레임은 지금 자리(`g.bucket-body`)에 두고 `--shake-angle` 을 읽게 해도 된다. 흔드는 동안 기울기는 Key 요소(감싼 `div`)에 건다(ADR-0056 2.1·2.2, 확인 3).
  - 머지본 `STAGE_MOTION` 이 TASK-0a 확인 1 에서 ADR-0047 값과 달랐으면 6절 새 값으로 바꾸고 다른 점을 「판정 요약」 에 적는다(ADR-0056 N절 확인 1).
  - 실제 화면 전환이 길어 펼침 끝이 늦어 보여도 펼침 길이는 줄이지 않는다. 줄여야 하면 머묾(160ms)부터 줄이고 DESIGN.md 값과 다르다는 것을 적는다(ADR-0056 2.4).
  - `ultra.config.json` 에 `web_preview` 가 없어 V8 의 `web_shot.py` 를 돌릴 수 없으면 그 사실을 적고 화면 대조는 S5 화면 검토에 넘긴다.
  - 앞 증분 QA 소유 인수 시험이 시간 값 때문에 red 가 되면 고치지 않는다. TASK-2 가 고친다. 시간 값 밖 단언으로 red 가 된 시험은 이름과 단언을 「판정 요약」 에 적는다. 엔지니어 PR 이 QA 경로를 고치면 `scope_violation` 이다.
- 남은 위험: 화면의 손맛(기울기 체감·막대 멈춤·펼침 모양)은 인수 시험이 보지 않는다. TC-011 서명과 S5 화면 검토가 시안 PNG 와 나란히 본다.
