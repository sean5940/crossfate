<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i2
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-i2-001, REQ-omikuji-draw-i2-002, REQ-omikuji-draw-i2-003, REQ-omikuji-draw-i2-006, REQ-omikuji-draw-i2-008, UX-omikuji-draw-i2-01, UX-omikuji-draw-i2-02]
tested-by: [TC-omikuji-draw-i2-001, TC-omikuji-draw-i2-002, TC-omikuji-draw-i2-003, TC-omikuji-draw-i2-005, TC-omikuji-draw-i2-006, TC-omikuji-draw-i2-012, TC-omikuji-draw-i2-014, TC-omikuji-draw-i2-015, TC-omikuji-draw-i2-018, TC-omikuji-draw-i2-021]
decided-by: [ADR-0041, UXDR-0033, UXDR-0028]
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/context/TASK-2.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 뽑기 화면의 기다림·실패 Key 를 옮기고 소리·진동 켜기를 더하며, 결과 화면(화선지 판·저장 이미지·공유 주소 링크 상자·본편 길·불태우기 자리·재 상태 갈래)과 그 라우트·`loadResultView`·뽑기 이벤트를 끝낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i2-001(새로고침·재시도 고정, 실패 안내), REQ-omikuji-draw-i2-002(결과 화면), REQ-omikuji-draw-i2-003(저장·링크 공유), REQ-omikuji-draw-i2-006(소리·진동), REQ-omikuji-draw-i2-008 의 결과 화면 이벤트 다섯. 화면 UX-omikuji-draw-i2-01(default·sound_on·loading·error·offline·empty)과 UX-omikuji-draw-i2-02(default·bottom·hyung·burned 꼴). ADR-0041 2.1·2.2(`loadResultView` 가 `ensureShareId` 를 부름)·2.5·2.7·2.9, 앞 증분 ADR-0035 2.1·2.7·2.8. 원문 사본은 `context/TASK-2.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 뽑고 나면 결과 화면이 열리고 새로고침해도 같은 결과다. 이미지로 저장하고 utm 을 단 공유 주소를 복사하거나 시스템 공유로 보낼 수 있다. 소리·진동 켜기를 고르면 흔들 때와 결과가 열릴 때 소리(와 Android 진동)가 나고 그 값이 남는다. 동의한 브라우저에만 뽑기 이벤트 다섯이 나간다. 광고 모드 흉 결과의 불태우기 묶음 자리는 비어 있다(TASK-3 이 채운다).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 뽑기 화면: `apps/web/components/omikuji/OmikujiDrawPanel.tsx`(기다림·실패·다시 시도 Key 셋만 `uxKeyI2('01', …)` 로, 남은 횟수 줄 오른쪽 `SoundToggle`, `createFeedbackGate`), `SoundToggle.tsx`, `sound.ts` 의 함수(`readSoundPreference`·`writeSoundPreference`·`createSoundPlayer`·`vibrate`·`createFeedbackGate`). `unlock()` 의 소리 없는 재생은 `muted = true` 나 `volume = 0` 으로 낸다(테스트 계획 N절 확인 요청 4). 소리 자산 `apps/web/public/omikuji/sound/shake.mp3`·`open.mp3` 와 비인수 시험 `omikuji sound assets exist`(`omikuji-i2.test.ts`).
  - 결과 화면: `apps/web/server/omikuji/result-view.ts` 의 `loadResultView`(`ensureShareId`, `burns` 가 null 이면 `burned: false`), 컴포넌트 `OmikujiResult.tsx`(Key `uxKeyI2('02', …)`, `view.burned` 면 `OmikujiBurnedView`, `burnBlock` 이 있으면 `OmikujiBurnStage` 안에 판·저장·링크 상자)·`OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx`(주소는 `omikujiShareUrl(siteOrigin, shareId)`, 시스템 공유는 `canShare({ files })` 일 때 `{ files, url }`)·`OmikujiSajuCta.tsx`·`OmikujiDrawTracker.tsx`, `share-image.ts`(`buildShareImageSpec`·`renderShareImage`·`saveShareImage`, 1080×1350, 공유 ID 없음). 라우트 `apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx`(`renderOmikujiResultPage`, `noindex`, `burnOfferVisible` 이면 `OmikujiBurnBlock` 을 `burnBlock` 으로, 아니면 null), 뽑기 화면 라우트 `app/[locale]/omikuji/page.tsx` 는 패널 props 가 바뀌는 만큼만.
  - 수묵화 일곱 장 `apps/web/public/omikuji/ink/<grade>.webp`(앞 증분 자산. 외부 자원 절).
  - 위 문구·Key 를 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`)의 기대값에 이 에픽 항목만 더한다(ADR 2.10).
- 명시적 제외 (non-goals): 공유 ID 저장소·`loadSharedView`·문구 상수·Key 함수·이벤트 표·`burnOfferVisible`(TASK-0a). 공유 페이지·`OmikujiBurnedView` 본체·문구 풀·미리보기·처리방침·`reward_*` 값(TASK-1). 불태우기 묶음·연출·처리기·저장소(TASK-3. 이 task 는 0a 스텁 `OmikujiBurnBlock`·`OmikujiBurnStage` 를 자리에 놓기만 한다). 발급 API·`drawPageReducer`·게이지·흔들기 센서. 인수 시험 경로(QA 소유). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 뽑기 화면 옛 Key(기다림·실패·다시 시도 셋 밖의 `ux.omikuji_draw.01.*`)와 TC-omikuji-draw-001~004·007, 발급 응답·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS`, 결과 주소 `noindex`·사이트맵 밖, ADR-0034 `tagShareUrl`·`SendLinkBox`(쓰지 않는다), 움직임 줄이기가 소리·진동에 영향을 주지 않는 것, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 소리 자산 둘(자체 제작이나 표시 의무 없는 무료 소리, A-omikuji-draw-i2-10)과 수묵화 일곱 장. TASK-0a 기록 (가)를 본다. 소리 파일이 epic root 에 없으면 지어내지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX N절 사람 대기). 수묵화가 없으면 경로(`inkArtSrc`)만 그대로 쓰고 PR 본문에 「수묵화 파일 없음」 이라고 적는다(TC 는 경로만 본다).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task2-draw-server.test.ts` 에서 TC-omikuji-draw-i2-001·006·018 이 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx test/acceptance/omikuji-draw-i2/task2-result.test.tsx` 에서 TC-omikuji-draw-i2-002·003·005·012 가 통과하고 건너뜀이 0 이다.
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task2-events.test.tsx` 에서 TC-omikuji-draw-i2-014·015 가 통과하고 건너뜀이 0 이다. `corepack pnpm test test/acceptance/omikuji-draw integration_test/acceptance/omikuji-draw` 에서 TC-omikuji-draw-001~004·007 이 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji sound assets exist`·`omikuji client modules avoid node builtins` 가 통과한다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/` 아래 줄이 0개다.
- [ ] V5 [device]: 로컬 개발 서버에서 `/omikuji` 로 한 번 뽑아 뽑기 화면과 결과 화면을 375·1280 폭으로 찍고(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 결과 HTML 의 `<meta name="robots"` 에 `noindex` 가 있는지, 새로고침 뒤 단계 이름이 같은지, 저장 이미지 한 장(캔버스 출력)을 PR 본문에 적는다. TC-omikuji-draw-i2-021(device_manual)은 S5 사람 서명 대상이다. 이 task 는 2.7 상수 값과 TC 원문의 확인 순서를 PR 본문에 적는 것까지 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 뽑기 화면과 결과 화면을 한 task 에 둔 까닭: TC-001·014 가 패널에서 발급을 받아 결과 화면을 그리는 한 흐름이고, 소리의 `open` 재생은 패널이 결과로 넘어가기 직전에 낸다. 둘을 나누면 그 TC 가 두 task 에 매인다.
- 불태우기 자리를 이 task 가 미리 놓는 까닭: 결과 라우트와 `OmikujiResult` 를 TASK-3 과 함께 고치지 않게 자리(`burnBlock`·`OmikujiBurnStage` 감싸기·`view.burned` 갈래)는 이 task 가, 그 안의 컴포넌트는 TASK-3 이 채운다. 불태우기(should)가 시간 상자로 빠져도 이 task 는 스텁 위에서 선다.
- 남은 위험: TC 여덟(자동)을 한 워커 세션(3600초 상한)에 끝내지 못하면 needs_human 으로 멈추고 뽑기 화면(002·012·014)과 결과 화면(001·003·005·006·015)을 두 PR 로 나누는 재계획을 한다(lite 묶음 상한이 다섯이라 새 task 자리가 없다).
