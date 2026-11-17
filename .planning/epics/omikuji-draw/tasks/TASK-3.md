<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: dropped
epic-key: omikuji-draw
task-id: TASK-3
deps: [TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-omikuji-draw-003, REQ-omikuji-draw-006, UX-omikuji-draw-02]
tested-by: [TC-omikuji-draw-005, TC-omikuji-draw-010]
decided-by: [ADR-0035, UXDR-0028]
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/context/TASK-3.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 색인하지 않는 결과 라우트 `/omikuji/result/<KST 날짜>/<회차>` 를 토큰 쿠키로만 열리게 잇고, 새로 발급된 뽑기의 결과가 처음 그려질 때만 `omikuji_draw` 를 한 번 보내 뽑기에서 결과까지의 흐름을 닫는다

## 1. 목적

통합 흐름 task 다. 발급(TASK-1)과 결과 화면(TASK-2)을 결과 주소로 잇고 두 task 에 걸친 TC 둘을 green 으로 만든다.

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-003(새로고침·재시도가 결과를 바꾸지 않는다, 결과 주소), 006(`omikuji_draw` 의 때와 매개변수), UX-omikuji-draw-02(결과 주소·`noindex`·다른 브라우저는 뽑기 화면으로). ADR-0035 2.1(결과 화면 부분)·2.7(서버 렌더)·2.8(`omikuji_draw`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 뽑기 화면에서 게이지를 채우면 결과 주소가 열리고 새로고침해도 같은 결과가 나온다. 다른 브라우저나 지난 기록 주소는 뽑기 화면으로 돌아간다. 동의한 브라우저에서 새 발급 결과가 처음 그려질 때 `omikuji_draw` 가 한 번 나간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 결과 라우트 `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx`(TASK-0a 스텁을 채운다): `dynamic = 'force-dynamic'`, `generateMetadata` 의 `robots: { index: false }`, ko 밖은 `notFound()`, `parseResultParams`·`loadResultView` 가 null 이면 `redirect(omikujiPath())`, `OmikujiResult` 에 `omikujiShareUrl(getSiteOrigin())` 과 `birthInputPath('ko')` 를 넘긴다. 쿠키는 `next/headers` 의 `cookies()`, 저장소는 `getDrawStore()`, 시각은 `Date` 로 읽는다(테스트 계획 N절 확인 요청 1).
  - `apps/web/components/omikuji/OmikujiDrawTracker.tsx` 본문(마운트 때 `takeFreshDraw` 가 값을 주면 `trackEvent('omikuji_draw', …)` 한 번, `StrictMode` 두 번 마운트에도 한 번).
- 명시적 제외 (non-goals): 발급·뽑기 화면(TASK-1), 결과 화면 컴포넌트·이벤트 표(TASK-2), robots `Disallow`·사이트맵에 결과 주소 넣기(넣지 않는다, ADR 2.1), 인수 시험 경로(QA 소유), 배포 체크리스트(운영자).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1·2 가 머지한 동작 전부, `sanitizePageUrl`·`pageKind`(바꾸지 않는다), robots.txt.

## 3. 의존성

- 선행 task: TASK-1(발급 API·`rememberFreshDraw`·`getDrawStore`), TASK-2(`OmikujiResult`·`loadResultView`·`omikuji_draw` 이벤트 표). 두 task 의 심볼을 import 해야 컴파일되고 TC 둘이 두 task 에 걸친다.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/omikuji-draw/task3-result-route.test.ts` 에서 TC-omikuji-draw-005 가 `(d1)`·`(file)` 모두 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw/task3-draw-event.test.tsx` 에서 TC-omikuji-draw-010 이 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 의 실패가 0 이다(이 에픽 자동 TC 열다섯과 seo-geo-aeo 회귀).
- [ ] V4: CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 와 `app/[locale]/omikuji/` 아래 줄이 0개다.
- [ ] V5 [device]: 로컬 개발 서버에서 `/omikuji` 로 한 번 뽑아 결과 주소를 375·1280 폭으로 찍고(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 결과 HTML 의 `<meta name="robots"` 에 `noindex` 가 있는지, 새로고침 뒤 단계 이름이 같은지를 PR 본문에 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 이 task 를 따로 둔 까닭: TC-005 는 발급 API(TASK-1)와 결과 라우트를, TC-010 은 뽑기 화면(TASK-1)·결과 화면(TASK-2)·이벤트 표(TASK-2)를 함께 본다. 둘을 TASK-1·2 가운데 하나에 두면 그 task 가 다른 task 에 기대어 TASK-0m 다음 줄에 하나만 선다(INDEX 3절).
- 운영 배포(ADR 2.11 체크리스트, 운영 D1 이관, GA4 측정기준·주요 이벤트, 처리방침 시행일, 사이트맵 재제출)는 운영자 몫이다. release.json `target` 이 `none` 이라 S6 가 열리지 않는다.

### 시간 상자로 뺌 (2026-11-17)

사유: timebox. 증분 기한 2026-11-15T22:57:56+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-omikuji-draw-004, AC-omikuji-draw-006, AC-omikuji-draw-007, AC-omikuji-draw-008
