<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-omikuji-draw-i3-002, REQ-omikuji-draw-i3-004, REQ-omikuji-draw-i3-005, UX-omikuji-draw-i3-01, UX-omikuji-draw-i3-03]
tested-by: [TC-omikuji-draw-i3-004, TC-omikuji-draw-i3-008, TC-omikuji-draw-i3-011, TC-omikuji-draw-i3-012, TC-omikuji-draw-i3-013, TC-omikuji-draw-i3-014, TC-omikuji-draw-i3-017]
decided-by: [ADR-0042, UXDR-0034, UXDR-0033]
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
  - .planning/epics/omikuji-draw-i3/context/TASK-1.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 뽑기 계보에서 불태우기 코드·문구·이벤트 값·재 상태 갈래를 걷어 뽑기·결과·공유 모듈이 광고 코드를 import 하지 않게 하고, 소리·진동 켜기(토글·재생·진동·합성한 WAV 둘)를 채운다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i3-002 의 「광고 모드 설정과 상관없이 광고 스크립트를 불러오지 않는다」 와 불태우기 요소 없음(ADR-0042 2.2, UXDR-0034), REQ-omikuji-draw-i3-004 의 이벤트 값 표 정리(2.6), REQ-omikuji-draw-i3-005 소리·진동(2.7, should). 화면 UX-omikuji-draw-i3-01 의 소리·진동 켜기와 UX-omikuji-draw-i3-03(공유 페이지의 재 상태 갈래 걷기). 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 공유 페이지는 늘 화선지 판으로 열리고 재 상태가 없다. 뽑기 화면에서 「소리·진동 켜기」 를 고르면 게이지를 채우는 동안과 결과가 열릴 때 소리(Android 는 진동도)가 나고 그 값이 다음 방문에도 남는다. 기본은 꺼짐이다. 저장소에 불태우기 코드가 남지 않는다.

## 2. 범위

일의 차례는 불태우기 걷기가 먼저이고 소리·진동이 뒤다(PRD N절 일의 순서. 소리만 should 다).

- 영향 모듈·디렉토리 (추정):
  - 불태우기 걷기(ADR 2.2, 머지본에 있는 것은 `context/TASK-0a.md` 5절 「S4a 가 본 값」 과 `context/TASK-1.md` 2절 목록):
    - 지운다: `apps/web/components/omikuji/OmikujiBurnBlock.tsx`·`OmikujiBurnStage.tsx`·`OmikujiBurnedView.tsx`·`burn-client.ts`·`__tests__/burned-view.test.tsx`, `apps/web/server/omikuji/burn.ts`·`burn-store.ts`·`d1-burn-store.ts`·`file-burn-store.ts`·`memory-burn-store.ts`·`__tests__/burn-store.test.ts`, `apps/web/app/api/omikuji/burns/**`, `apps/web/public/omikuji/og/v1/burned.png` 와 `manifest.json` 의 그 항목.
    - 고친다: `server/omikuji/result-view.ts`(`OmikujiResultView.burned`·`OmikujiSharedView.burned`·`OmikujiPageDeps.burns`·`OmikujiPageDeps.config` 를 없애고 `loadSharedView` 가 불태우기 저장소를 읽지 않게 한다. `previewPath` 는 늘 `omikujiPreviewPath`), `paths.ts`(`OMIKUJI_BURNED_PREVIEW_PATH`), `verses.ts`(`BURN_FORBIDDEN_TERMS`·`BURN_TIME_PATTERN`·`burnCopyViolations`), `components/omikuji/copy.ts`(`OmikujiBurnCopy`·`OMIKUJI_BURN_COPY_KO` 와 `OmikujiSharedCopy` 의 `burned*` 다섯 칸), `OmikujiShared.tsx` 와 `app/[locale]/omikuji/s/[shareId]/page.tsx`(재 상태 갈래와 메타), `lib/copy/haeyo.ts`(출처 목록의 불태우기 문구), `scripts/omikuji-preview/render.mts`(재 상태 입력), `test-support/omikuji.ts`(`OmikujiTestWorld.burns`·`seedOmikujiBurn`·`omikujiPageDeps` 의 `mode` 인자와 `burns`·`config` 칸. ADR 6절 꼴로 맞춘다)와 `test-support/__tests__/omikuji-world.test.ts`.
    - `apps/web/lib/analytics/events.ts`(ADR 2.6): `omikuji_burn_done`, `reward_offer_view`·`reward_ad_start` 의 `product` 값 `omikuji_burn`·`surface` 값 `omikuji_result`, `reward_ad_granted` 의 `omikuji_burn` 갈래와 `surface` 키, 그 짝을 보는 `sanitize` 갈래를 없앤다. 뽑기 이벤트 여섯과 상세 풀이 갈래 값은 그대로 둔다. `lib/analytics/__tests__/events-omikuji-i2.test.ts`·`events-epic-20261104.test.ts` 의 불태우기 기대값만 같은 PR 에서 맞춘다.
    - 비인수 시험: `server/omikuji/__tests__/omikuji-i2.test.ts` 에서 `omikuji burn copy` 와 불태우기 문구·연출 상수·재 상태 미리보기 `it` 를 걷고 `omikuji preview assets match pool` 이 `burned.png` 를 요구하지 않게 한다. `exports-i2.test.ts`·`result-view-shared.test.ts` 의 불태우기 기대값을 걷는다. `omikuji-i3.test.ts` 에 `omikuji modules avoid ad code` 를 더한다(`apps/web/components/omikuji`·`apps/web/server/omikuji`·`apps/web/app/[locale]/omikuji` 의 정적 import 그래프에 `getMonetizationConfig` 를 내는 모듈과 경로에 `ad-unlock`·`rewarded-ad` 가 드는 모듈이 없다. 탐색 도우미는 `omikuji client modules avoid node builtins` 의 것을 쓴다).
  - 소리·진동(ADR 2.7): `apps/web/components/omikuji/SoundToggle.tsx`(`button type="button"`, `aria-pressed`, Key `uxKeyI3('01', 'sound_toggle')`, 켜짐은 테두리 2px 와 아이콘 모양으로 가른다), `sound.ts` 의 함수(`readSoundPreference`·`writeSoundPreference`·`createSoundPlayer`·`vibrate`·`createFeedbackGate`. `unlock()` 의 소리 없는 재생은 `muted = true` 로 내고 되돌린다. 꺼짐이면 `unlock`·`play` 를 부르지 않는다). 개발 스크립트 `apps/web/scripts/omikuji-sound/render.mts`(`synthesizeCue`·`OMIKUJI_SOUND_SAMPLE_RATE`)와 `apps/web/package.json` 의 `omikuji:sounds`, 그 출력 `apps/web/public/omikuji/sound/shake.wav`·`open.wav` 를 커밋한다. 비인수 시험 `omikuji sound assets exist`(`omikuji-i3.test.ts`: 두 파일의 RIFF/WAVE 머리, 22050Hz 모노, 길이 상한)와 `synthesizeCue` 가 같은 시드에 같은 바이트를 낸다는 단언. `OmikujiDrawPanel.tsx` 는 고치지 않는다(자리는 TASK-0a 가 놓았다. 자리가 6절과 달라 TC-014 가 서지 않으면 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다).
- 명시적 제외 (non-goals): `OmikujiDrawPanel.tsx`·`OmikujiResult.tsx`·결과 라우트(TASK-2). 저장·공유 컴포넌트(TASK-3). `server/ad-unlock/**`·`components/ad-unlock/**` 와 상세 풀이 광고 흐름(머지본 `handlers.ts` 에 `burn-` 갈래가 없다. 고치지 않는다). 이관 파일(불태우기 이관은 머지본에 없다). 문구 풀 글·미리보기 그림 다시 그리기. 인수 시험 경로(QA 소유). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 공유 페이지의 화선지 판·메타·찾을 수 없음(TC-omikuji-draw-i2-007·013·020), 미리보기 그림 서른다섯 장과 `manifest.json` 의 나머지 항목, 상세 풀이 `reward_*` 이벤트와 ad-open-global 인수 시험, 발급 응답·`DrawRecord`·`DrawStore` 시그니처, 움직임 줄이기가 소리·진동에 영향을 주지 않는 것, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 소리 자산은 워커가 스크립트로 합성해 커밋한다(ADR 2.7, 자체 제작이라 표시 의무가 없다). 합성 스크립트를 돌릴 명령(`corepack pnpm --filter @crossfate/web omikuji:sounds`)이 무인 권한에서 막히면 막힌 명령을 적고 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX N절 사람 대기).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task1-server.test.ts` 에서 TC-omikuji-draw-i3-004·008·012 가 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i3/task1-events.test.tsx test/acceptance/omikuji-draw-i3/task1-sound.test.tsx` 에서 TC-omikuji-draw-i3-011·013·014 가 통과하고 건너뜀이 0 이다.
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance/omikuji-draw-i2 test/acceptance/ad-open-global` 에서 TC-omikuji-draw-i2-007·013·020 과 TC-ad-open-global-009 가 통과한다(되돌린 `reward_ad_granted` 기대값이 이 PR 로 green 이 된다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i3.test.ts` 에서 `omikuji modules avoid ad code`·`omikuji sound assets exist` 가 통과한다. `rg -il "burn" apps/web/components/omikuji apps/web/server/omikuji apps/web/app/api/omikuji apps/web/test-support/omikuji.ts` 가 0줄이고 `rg -n "omikuji_burn" apps/web/lib/analytics/events.ts` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `components/omikuji/SoundToggle.tsx` 줄이 0개다.
- [ ] V5 [device]: TC-omikuji-draw-i3-017(device_manual)은 S5 사람 서명 대상이다. 이 task 는 로컬 개발 서버에서 `/omikuji` 를 375·1280 폭으로 찍어(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 토글이 남은 횟수 줄 오른쪽에 보이고 가로 넘침 0·콘솔 오류 0 인지, 2.7 상수 값(음량·간격·진동 패턴·두 WAV 길이)과 TC-017 원문의 확인 순서를 PR 본문에 적는 것까지 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 불태우기 걷기와 소리를 한 task 에 둔 까닭: lite 묶음 상한이 다섯이라 구현 task 가 셋이다. 소리(should)를 결과 화면(TASK-2)이나 저장·공유(TASK-3)에 두면 must 화면이 should 에 매인다. 이 task 의 must 몫(걷기)은 지우는 일이 대부분이고 TC 다섯 가운데 넷이 `baseline: green` 이다.
- TC-008 을 이 task 가 가진 까닭: 공유 ID 저장소와 `loadResultView` 는 TASK-0a 가 채웠고 TC-008 이 red 인 까닭은 view 에 남은 `burned` 칸뿐이다((4)·(6)의 키 집합).
- TC-012·013 은 이 task 가 바꾸지 않는 `visit` 규칙과 결제 화면 이벤트를 본다. 이벤트 값 표(`events.ts`)를 고치는 task 라 그 회귀를 이 task 의 V 로 둔다.
- 남은 위험: 소리 합성이 막히거나 TC-014 가 뽑기 화면 자리 문제로 서지 않으면 must 인 걷기까지 한 PR 에 묶여 멈춘다. 그때는 재계획으로 소리 몫을 `dropped` task 로 떼고 AC-005 를 미룸 기록으로 뺀다(INDEX 3절). 합성한 소리의 질은 TC-017 서명에서 사람이 듣는다.
