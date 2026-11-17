<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: dropped
epic-key: omikuji-draw
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-004, REQ-omikuji-draw-005, REQ-omikuji-draw-006, UX-omikuji-draw-02]
tested-by: [TC-omikuji-draw-008, TC-omikuji-draw-009, TC-omikuji-draw-011, TC-omikuji-draw-012, TC-omikuji-draw-014, TC-omikuji-draw-015, TC-omikuji-draw-017]
decided-by: [ADR-0035, UXDR-0028]
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/context/TASK-2.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 결과 화면 컴포넌트(화선지 판·시조·수묵화 일곱 장·붓글씨 글꼴·풀이·오늘 해 볼 일·다시 뽑기·본편 길)와 결과 이미지 저장·링크 상자·시스템 공유를 만들고 다섯 이벤트를 `trackEvent` 한 길에 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-004(결과 화면), 005(이미지 저장·링크 공유), 006(이벤트 다섯의 정의와 공유·본편 길 이벤트). 화면 UX-omikuji-draw-02. ADR-0035 2.5(수묵화)·2.7·2.8(이벤트 표와 `omikuji_share_view`·`omikuji_share`·`omikuji_saju_cta_*`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 발급 기록 하나로 그린 결과 화면에서 단계·수묵화·시조 세 줄·풀이·오늘 해 볼 일을 읽고, 이미지로 저장하거나 utm 을 단 뽑기 주소를 복사·공유하고, 본편 길로 생년월일 입력 화면에 간다. 동의한 브라우저에서 공유·본편 길 이벤트가 나간다. 결과 주소로 여는 라우트와 `omikuji_draw` 는 TASK-3 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/omikuji/result-view.ts` 의 `loadResultView`(`findDraw` → `verseFor`, 남은 횟수 `remainingFor`, 토큰·뽑기 ID 칸 없음).
  - `apps/web/components/omikuji/`: `OmikujiResult.tsx`(2.7 차례와 Key 02 전부. `OmikujiDrawTracker` 를 함께 두고 그 본문은 TASK-3), `OmikujiSaveButton.tsx`, `OmikujiShareBox.tsx`(ADR-0029 `SendLinkBox` 와 같은 클래스, `apps/web/components/invite/SendLinkBox.tsx`), `OmikujiSajuCta.tsx`(ADR-0032 `TypeCtaLink` 와 같은 클릭 꼴), `share-image.ts`(`buildShareImageSpec`·`renderShareImage`·`isIosLike`·`saveShareImage`, 2D 캔버스 `fillText`·`drawImage`·`toBlob` 으로 그린다. 테스트 계획 N절 확인 요청 3).
  - 붓글씨 글꼴: Nanum Brush Script 를 `next/font/google`(`weight: '400'`, `display: 'swap'`, `preload: false`)로 결과 화면 모듈에서만 불러 시조와 낙관에만 쓴다. `OMIKUJI_BRUSH_FONT_FAMILY` 를 채운다.
  - 수묵화 `apps/web/public/omikuji/ink/<grade>.webp` 일곱 장(1080×1080, 먹 한 색, 위쪽 절반 옅은 먹 이하, 무섭거나 어두운 덩어리 없음, UX-omikuji-draw-02 자산 목록 `context/TASK-2.md` 3절)과 필수 게이트 시험 `omikuji ink assets exist`(`apps/web/server/omikuji/__tests__/omikuji.test.ts` 에 `it` 하나를 더한다).
  - 이벤트 `apps/web/lib/analytics/events.ts`: `AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 에 다섯 이벤트(ADR 6절 「고치는 기존 파일」). 이 집합을 고정해 견주는 비인수 단위 시험(`apps/web/**/__tests__/`, 예 `apps/web/test-support/__tests__/adr-0029-exports.test.ts`)이 있으면 같은 PR 에서 다섯 이름만 더한다.
- 명시적 제외 (non-goals): 결과 라우트 파일과 `OmikujiDrawTracker` 본문·`omikuji_draw` 보내기(TASK-3), 발급 API·뽑기 화면·저장소 구현(TASK-1), 문구 풀·고정 문구(TASK-0a), 불태우기·가격·결제 길(PRD 6절 다음 증분), ADR-0034 `tagShareUrl`·`SendLinkBox` 고치기, 인수 시험 경로(QA 소유).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 이벤트의 매개변수와 값 표(`checkout_view`·`purchase_button_click` 등, TC-015), `SendLinkBox`·`tagShareUrl`, 다른 화면의 글꼴.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 수묵화 일곱 장. 저장소 안에서 만들고 어려우면 Fable 5.2 로 만든다(ADR 2.5, idea.md N절 결정 변경 2). 허용된 명령으로 래스터 파일을 만들 길이 없으면 `BLOCK_REASON=needs_human` 으로 멈추고 사람이 일곱 파일을 넣는다(파일 이름·크기는 이 절 2의 꼴).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/omikuji-draw/task2-result.test.tsx test/acceptance/omikuji-draw/task2-events.test.tsx test/acceptance/omikuji-draw/task2-prior-events.test.tsx` 에서 TC-omikuji-draw-008·009·011·012·014·015 가 통과하고 건너뜀이 0 이다.
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji ink assets exist` 가 통과한다(일곱 파일). PR 본문에 일곱 파일의 크기(1080×1080)와 만든 방법을 적는다.
- [ ] V3: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 다섯째 `corepack pnpm build` 가 붓글씨 글꼴을 내려받아 자체 호스팅한다.
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 아래 줄이 0개다. `OmikujiResult` 를 담은 화면을 375·1280 폭으로 찍어(`python3 ~/.ai-config/scripts/ultra/web_shot.py`, 결과 라우트가 아직 스텁이면 TASK-3 이 다시 찍는다) 가로 넘침 0, 콘솔 오류 0 을 PR 본문에 적는다.
- [ ] V5 [device]: TC-omikuji-draw-017(device_manual)은 S5 사람 서명 대상이다. 이 task 는 저장 이미지 한 장(캔버스 출력)을 PR 본문에 붙이고 TC 원문의 확인 순서를 적는 것까지 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 이벤트 다섯을 이 task 가 모두 더하는 까닭: `AnalyticsEventParamMap` 은 한 파일이고 TC-014 가 다섯 이벤트의 값 표를 함께 본다. `omikuji_draw` 를 실제로 보내는 TASK-3 은 이 task 에 기댄다.
- 흉 결과 화면 전체 글에 「흉 문구 기준」 낱말이 0개여야 한다(TC-008). 고정 문구(저장 안내·본편 안내 등)도 그 화면 글에 든다. TASK-0a 문구가 걸리면 이 task 는 문구를 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 남은 위험: `next/font/google` 은 빌드 때 글꼴을 내려받는다. 워커 머신·CI 빌드에 네트워크가 없으면 빌드가 red 다. 그때 `next/font/local` 로 글꼴 파일(OFL)을 저장소에 넣는 길을 PR 본문에 적고 멈춘다(ADR 2.7 을 바꾸는 일이라 사람이 정한다).
- 남은 위험: TASK-1 과 같은 시각에 돈다. 두 task 의 2절 경로는 겹치지 않는다(`apps/web/server/omikuji/__tests__/omikuji.test.ts` 는 이 task 만 고친다).

### blocked 사유 (2026-11-17)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 수묵화 webp 일곱 장 생성이 무인 권한(node 스크립트 실행 거부)에 막혀 V2 와 게이트가 red 다. PR https://github.com/sean5940/crossfate/pull/637 은 draft 로 열어 두었다 · 세션 2e06593d-7f11-45e6-85b4-94424a8b4169 · 기록: ultra_run_one (2026-11-17)

### 시간 상자로 뺌 (2026-11-17)

사유: timebox. 증분 기한 2026-11-15T22:57:56+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-omikuji-draw-004, AC-omikuji-draw-006, AC-omikuji-draw-007, AC-omikuji-draw-008
