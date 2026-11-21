<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i4
task-id: TASK-3
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-omikuji-draw-i4-005, REQ-omikuji-draw-i4-006, UX-omikuji-draw-i4-01]
tested-by: [TC-omikuji-draw-i4-007, TC-omikuji-draw-i4-008, TC-omikuji-draw-i4-010, TC-omikuji-draw-i4-011]
decided-by: [ADR-0044, UXDR-0036]
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/context/TASK-3.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 효과음 파일을 소리·진동을 켠 뒤에만 받게 하고(켜짐이 저장돼 있으면 화면이 열릴 때 받는다) 소리 켜짐 표시를 너비가 바뀌지 않는 안쪽 고리로 바꾸며, 뽑기 화면 Key 를 i4 로 옮긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i4-005(소리를 꺼 둔 방문은 효과음 파일을 받지 않음, should), REQ-omikuji-draw-i4-006(실기기 서명, should). 화면 UX-omikuji-draw-i4-01. ADR-0044 2.4·2.6. UXDR-0036(켜짐 표시). 원문 사본은 `context/TASK-3.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 소리를 꺼 둔 채 뽑기 화면을 열면 효과음 파일 요청이 0건이다. 켜면 두 파일을 받고 켠 채 뽑으면 소리가 난다. 켜짐이 저장된 브라우저는 화면이 열릴 때 받는다. 소리 파일이 늦어도 뽑기는 끝난다. 켜짐 표시가 켜고 꺼도 버튼 너비를 바꾸지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이 task 는 뽑기 화면 파일을 혼자 고친다.
  - `apps/web/components/omikuji/sound.ts`: `SoundPlayer` 에 `prepare()` 를 더한다. `createSoundPlayer(options?: { create?: (src: string) => HTMLAudioElement })` 는 만들 때 아무것도 받지 않는다. `prepare()` 가 처음 불릴 때 두 요소를 만들고(`options.create ?? (src => new Audio(src))`, `preload = 'auto'`, 음량 `SOUND_VOLUME`) 받기를 시작한다. 두 번째부터는 아무것도 하지 않는다. `play(cue)` 는 `prepare` 전이면 아무것도 하지 않고 있으면 기다리지 않고 한 번 부른 뒤 거부(`NotAllowedError`·`AbortError`)를 삼킨다. `unlock()` 은 `prepare()` 를 먼저 부른다. 지금의 `doc: Document` 인자를 `options` 로 바꾸므로 부르는 곳과 기존 비인수 시험(`components/omikuji/__tests__/sound.test.ts`·`draw-panel-sound-slot.test.tsx`)을 같은 PR 에서 맞춘다.
  - `apps/web/components/omikuji/OmikujiDrawPanel.tsx`: 마운트 뒤 `readSoundPreference` 가 켜짐이면 곧바로 `prepare()` 를 부른다. 토글을 켜는 누름은 저장 뒤 `prepare()` → `unlock()` 순서(켜는 누름은 소리를 내지 않는다). 끄면 키를 지우고 `play`·`vibrate` 를 부르지 않는다. 꺼져 있으면 `prepare`·`unlock`·`play` 를 부르지 않는다. 문서 `<head>`·본문에 효과음 파일의 `<link rel="preload">`·`<audio>`·`<source>` 를 두지 않는다. 발급 응답 뒤 `router.replace` 는 소리를 기다리지 않는다. 소리 파일의 실패·지연을 알리는 글을 화면에 두지 않는다. Key: `uxKeyI4('01', 'sound_toggle' | 'hold_draw')`(`waiting_message`·`fail_message`·`retry_button` 은 `uxKeyI3('01', …)` 그대로, 첫 증분의 「꾹 눌러서 뽑기」 Key 자리가 `hold_draw` 로 바뀐다).
  - `apps/web/components/omikuji/SoundToggle.tsx`: 두 상태 모두 `border`(1px)와 `px-4` 를 갖고 켜짐일 때만 `shadow-[inset_0_0_0_1px_currentColor]` 와 `bg-ink-soft` 를 더한다. `border-2` 를 쓰지 않는다. 장밋빛(주 행동 색)을 쓰지 않는다. 색은 토큰 클래스·`currentColor` 만 쓴다. Key 는 `uxKeyI4('01','sound_toggle')`.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts` 에 `omikuji sound toggle keeps width`(두 상태에서 `border-2` 가 없고 `px-4` 가 같다)를 둔다. `createSoundPlayer`·`prepare`·`OmikujiDrawPanel` 의 비인수 단위 시험은 `components/omikuji/__tests__/` 에 더한다. `sound.ts` 의 소리 파일·재생·진동 규칙(ADR-0042 2.7)은 바꾸지 않는다.
- 명시적 제외 (non-goals): 소리 파일 자체(`public/omikuji/sound/*.wav`)·진동 패턴. 결과 화면·`result-view.ts`·결과 라우트·저장 이미지(TASK-1). 문구 풀·미리보기 그림·공유 페이지(TASK-2). `copy.ts`(TASK-0a·TASK-1). 인수 시험 경로(QA 소유). 이벤트 변경(없다). 실기기 서명 만들기(S5 몫).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i3-014(켜면 채우는 동안과 결과가 열릴 때 소리가 난다)와 TC-omikuji-draw-i3-001·002·009(뽑기 화면 기다림·실패·재시도·이벤트), 첫 증분 뽑기 화면 시험(TC-omikuji-draw-001~004·007), `OmikujiDrawTracker`·`OmikujiResultActions` 의 클라이언트 경계, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1. TC-008 은 지난 날짜 결과(TASK-1 의 `isPast`·`redraw_past`)와 결과 화면의 i4 Key(`save_image`)를 함께 보고 뽑기 화면 `hold_draw` Key(이 task)를 쓴다. 그래서 TASK-1 이 먼저 머지돼야 한다.
- 외부 자원·결정: ADR-0044 2.4·2.6(사본 `context/TASK-3.md`), UXDR-0036(소리 켜짐 표시), 화면 명세 UX-omikuji-draw-i4-01. `stubAudio`(TASK-0a)가 `created`·`plays` 를 센다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i4/task3-sound.test.tsx` 에서 TC-omikuji-draw-i4-007 이 통과하고 건너뜀이 0 이다. 꺼짐에서 소리 파일 요청 0건·`audio.plays` 0건, 켜면 두 파일 각 1건, 켠 채 뽑으면 게이지 동안 `shake` 와 `router.replace` 앞 `open`, 켜짐 저장이면 클릭 없이 두 파일 요청, 끄면 재생 0건, 지연·거부 문맥에서 오류 0개와 뽑기 요청 1건, 문서에 `preload`·`audio`·`source` 0개를 본다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i4/task3-events.test.tsx` 에서 TC-omikuji-draw-i4-008(새 발급 결과에서만 `omikuji_draw` 1건, 지난 날짜에 열면 0건, 동의 뒤에만 나감)과 TC-omikuji-draw-i4-010(baseline green, 이 task 전후 통과)이 통과한다.
- [ ] V3 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts` 가 통과하고 건너뜀이 0 이다(`omikuji sound toggle keeps width`). `corepack pnpm test apps/web/components/omikuji/__tests__` 가 통과한다.
- [ ] V4 [static]: `rg -n "border-2" apps/web/components/omikuji/SoundToggle.tsx` 가 0줄이다. `rg -n "omikuji_draw_i3\.01\.sound_toggle|uxKeyI3\('01', 'sound_toggle'\)" apps/web` 가 0줄이다. `rg -n "<audio|rel=\"preload\"" apps/web/components/omikuji apps/web/app/[locale]/omikuji` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0건이다.
- [ ] V5 [diff]: `git diff --stat epic/omikuji-draw-i4 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. `git diff --stat epic/omikuji-draw-i4 -- apps/web/components/omikuji/OmikujiResult.tsx apps/web/server/omikuji/result-view.ts apps/web/server/omikuji/verses.ts apps/web/public/omikuji` 출력이 비어 있다.
- [ ] V6 [device]: TC-omikuji-draw-i4-011(실기기 소리, `oracle: device_manual`) 서명이 S5 에서 나온다. 이 task 는 서명을 만들지 않는다. PR 본문에 서명자가 볼 것(첫 누름 뒤 재생, 켜는 순간 무음, 켜기 전후 버튼 너비)을 적는다.
- [ ] V7: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- TASK-1 에 기대는 까닭: TC-008 이 한 TC 안에서 뽑기 화면(이 task)과 지난 날짜 결과(TASK-1)를 함께 본다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1 → TASK-3).
- should 몫이다. 기한에 걸리면 REQ-005·006(이 task)을 먼저 넘기고 재계획으로 `dropped` 로 두며 AC-006·007 을 미룸 기록으로 뺀다. TC-008·010 은 이 task 가 아니어도 다른 task 가 가질 수 있어 재계획 때 옮긴다.
- 남은 위험: (1) 첫 켜기 뒤 한 번은 효과음이 늦거나 빠질 수 있다. 켜짐이 저장된 브라우저는 화면이 열릴 때 받아 줄어든다(ADR Negative). (2) 앞 증분 TC-014 가 화면 열림 때 `new Audio` 를 기대하면 TASK-0d 가 그 줄만 고친다. (3) 대역 시험은 iOS 첫 누름 제한과 실제 소리 크기를 보지 못한다. TC-011 서명이 본다.
