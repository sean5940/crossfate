<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i3
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-i3-001, REQ-omikuji-draw-i3-002, REQ-omikuji-draw-i3-004, UX-omikuji-draw-i3-01, UX-omikuji-draw-i3-02]
tested-by: [TC-omikuji-draw-i3-001, TC-omikuji-draw-i3-002, TC-omikuji-draw-i3-003, TC-omikuji-draw-i3-005, TC-omikuji-draw-i3-009]
decided-by: [ADR-0042, UXDR-0034, UXDR-0028]
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/context/TASK-2.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 결과 화면 본문(화선지 판·풀이·오늘 해 볼 일·다시 뽑기·본편 길)과 그 라우트·404 찾을 수 없음 화면을 만들고, 뽑기 화면의 기다림·실패·다시 시도 Key 를 옮기며 재시도로 받은 결과에도 `omikuji_draw` 가 한 번 나가게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i3-001(새로고침·재시도 고정, 실패 안내와 다시 시도), REQ-omikuji-draw-i3-002(일곱 단계 결과 화면, 흉의 위로 풀이, 찾을 수 없는 뽑기), REQ-omikuji-draw-i3-004 가운데 `omikuji_draw`·`omikuji_saju_cta_view`·`omikuji_saju_cta_click`. 화면 UX-omikuji-draw-i3-01(loading·error·offline)과 UX-omikuji-draw-i3-02(default·hyung·empty). ADR-0042 2.3·2.4·2.6. 원문 사본은 `context/TASK-2.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 뽑고 나면 결과 화면이 열려 단계·수묵화·시조 세 줄·풀이·「오늘 해 볼 일」 을 보고 새로고침해도 같다. 흉에도 가격·결제 길·불태우기가 없다. 본편 길을 누르면 생년월일 입력 화면이 열린다. 기록에 없는 결과 주소는 404 로 「이 뽑기를 찾을 수 없어요」 와 뽑기 화면 길을 보인다. 저장 버튼과 링크 상자 자리는 비어 있다(TASK-3 이 채운다).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 결과 화면: `apps/web/components/omikuji/OmikujiResult.tsx`(ADR 2.4 차례, Key `uxKeyI3('02', …)`. async 가 아닌 서버 컴포넌트로 쓴다. 회차 줄 → `grade_name`(h1) → `result_art`(figure) 안 시조 세 줄·낙관(`aria-hidden`)·`ink_art`(img) → `reading` → `todo_line` → `OmikujiShareImageProvider(buildShareImageSpec(view))` 로 감싼 `OmikujiSaveButton`·`OmikujiShareBox`(둘 다 TASK-0a 스텁을 자리에 놓기만 한다) → `redraw`(남은 횟수 0 이면 없음) → 본편 안내와 `OmikujiSajuCta`. `OmikujiDrawTracker` 를 담는다. 붓글씨는 `brush-font.ts`), `OmikujiSajuCta.tsx`(Key `saju_cta`, `TrackOnFirstView('omikuji_saju_cta_view')`, 누르면 `trackEventThen('omikuji_saju_cta_click')` 뒤 이동, `href` 는 `birthInputPath('ko')`), `OmikujiDrawTracker.tsx`(`takeFreshDraw` 로 꺼낸 새 발급 표시가 있을 때만 `omikuji_draw` 한 번), `OmikujiResultNotFound.tsx`(Key `not_found_title`(h1)·`not_found_message`(p)·`not_found_link`(a, 주 버튼, `omikujiPath()`). 이벤트·쿠키 없음).
  - 라우트 `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx`: `resolveOmikujiResultPage`(2.4 판정. `parseResultParams` → 쿠키 `readDrawToken` → `loadResultView`. 꼴이 틀리거나 토큰이 없거나 행이 없으면 `not_found` 와 `OmikujiResultNotFound` 요소), `generateMetadata`(`robots: { index: false }`), 기본 export(`locale !== 'ko'` 면 `resolveOmikujiResultPage` 를 부르지 않고 `notFound()`, `not_found` 면 `notFound()`), `export const dynamic = 'force-dynamic'`. 앞 증분의 `renderOmikujiResultPage` 는 없앤다. `redirect` 를 쓰지 않는다. `not-found.tsx` 는 `OmikujiResultNotFound` 를 그린다.
  - 뽑기 화면 `apps/web/components/omikuji/OmikujiDrawPanel.tsx`(ADR 2.3): 기다림·실패·다시 시도 요소의 Key 셋만 `uxKeyI3('01', 'waiting_message' | 'fail_message' | 'retry_button')` 로 옮기고, `issued` 응답이면 `replay` 와 상관없이 `rememberFreshDraw` 를 부른다(지금의 `if (!replay)` 를 없앤다). 그 밖의 Key(`ux.omikuji_draw.01.*`)와 TASK-0a 가 놓은 소리 자리는 고치지 않는다.
  - 수묵화 경로는 `inkArtSrc(grade)`(`/omikuji/ink/<grade>.webp`)를 그대로 쓴다. 파일이 없어도 경로만 쓴다(3절).
  - 위 화면·Key 를 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`)의 기대값에 이 task 가 바꾼 항목만 맞춘다. 결과 본문과 찾을 수 없음 화면의 비인수 렌더 시험을 `components/omikuji/__tests__/` 에 둔다.
- 명시적 제외 (non-goals): `OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx`·`share-image.ts`·`share-image-context.tsx`·`share-actions.ts`(TASK-3. 이 task 는 스텁을 자리에 놓기만 한다). `result-view.ts`·`copy.ts`·`events.ts`·`test-support/omikuji.ts`·불태우기 파일(TASK-1). `SoundToggle.tsx`·`sound.ts`(TASK-1). 발급 API·`drawPageReducer`·게이지·흔들기 센서·뽑기 화면 라우트. 공유 페이지. 인수 시험 경로(QA 소유). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 뽑기 화면 옛 Key 와 TC-omikuji-draw-001~004·007, 발급 응답·`DrawRecord`, 결과 주소 `noindex`·사이트맵 밖, 「다시 시도」 가 같은 요청 키로 한 번만 보내는 것(자동 재전송 없음), 새로고침·「오늘 마지막 결과 다시 보기」 에서 `omikuji_draw` 가 나가지 않는 것, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 수묵화 일곱 장(`apps/web/public/omikuji/ink/<grade>.webp`)이 S4a 때 Source 에 없다. 워커는 그림을 지어내지 않는다. 없으면 경로만 쓰고 PR 본문에 「수묵화 파일 없음」 이라고 적는다(TC 는 `src`·`alt` 만 본다. INDEX N절 사람 대기). 본편 길의 이동 방식과 기본 export 를 부르는 대역 꼴은 TASK-0a 기록 (마)·(바)를 따른다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` 에서 TC-omikuji-draw-i3-001·005 가 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task2-result.test.tsx test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` 에서 TC-omikuji-draw-i3-002·003·009 가 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 에서 TC-omikuji-draw-001~004·007 이 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `rg -n "redirect\(|renderOmikujiResultPage" "apps/web/app/[locale]/omikuji/result"` 가 0줄이다. `rg -n "ad-unlock|rewarded-ad|getMonetizationConfig" apps/web/components/omikuji/OmikujiResult.tsx apps/web/components/omikuji/OmikujiResultNotFound.tsx apps/web/components/omikuji/OmikujiSajuCta.tsx "apps/web/app/[locale]/omikuji/result"` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 이 task 가 고친 네 컴포넌트 파일과 결과 라우트 줄이 0개다.
- [ ] V5 [device]: 로컬 개발 서버에서 `/omikuji` 로 한 번 뽑아 결과 화면과 없는 결과 주소(`/omikuji/result/2000-01-01/1`)를 375·1280 폭으로 찍고(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 결과 HTML 의 `<meta name="robots"` 에 `noindex` 가 있는지, 새로고침 뒤 단계 이름이 같은지, 없는 주소의 응답 상태가 404 인지를 PR 본문에 적는다. 개발 서버를 띄울 수 없으면 막힌 명령과 까닭을 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 뽑기 화면 Key·재시도 표시를 이 task 에 둔 까닭: TC-009 가 패널에서 발급을 받아 결과 화면의 `OmikujiDrawTracker` 가 이벤트를 보내는 한 흐름이다. 둘을 나누면 그 TC 가 두 task 에 매인다.
- 저장·공유를 떼어 TASK-3 에 둔 까닭: 앞 증분 TASK-2 는 뽑기 화면·결과 화면·저장·공유·이벤트를 한 task 에 묶어(자동 TC 여덟) 기한에 끝내지 못했다. 이 task 의 자동 TC 는 다섯이다.
- 광고 모드 문맥(TC-003): 결과 화면 요소는 광고 설정을 읽지 않는다. TASK-1 의 걷기와 상관없이 이 task 가 새로 쓰는 파일이 광고 모듈을 import 하지 않으면 선다(V4).
- 남은 위험: 공통 레이아웃이 광고 모드에서 광고 스크립트를 넣는다면(TASK-0a 기록 (라)) 운영의 흉 결과 화면에 광고 요청이 생길 수 있다. S4a 가 본 Source 에서는 `securepubads` 를 넣는 레이아웃 코드를 찾지 못했다. 기록이 「넣는다」 면 이 task 를 멈추지 말고 PR 본문에 적는다(재계획 대상이다).
