<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i5
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-omikuji-draw-i5-004, REQ-omikuji-draw-i5-006, UX-omikuji-draw-i5-01]
tested-by: [TC-omikuji-draw-i5-004, TC-omikuji-draw-i5-005, TC-omikuji-draw-i5-006, TC-omikuji-draw-i5-011, TC-omikuji-draw-i5-012]
decided-by: [ADR-0046, UXDR-0038]
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/context/TASK-2.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 소리 `unlock` 을 요소마다 한 번만 풀게 하고 켜짐이 저장된 브라우저의 「흔들기 시작」·「꾹 눌러서 뽑기」 누름 첫 줄에서 소리를 풀어 첫 효과음이 거부되지 않게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i5-004(소리 켜기 전후 너비·켜는 누름 무음·켜짐 저장 브라우저의 첫 효과음, should), REQ-omikuji-draw-i5-006(뽑기 이벤트 규격, 코드 변경 없음). 화면 UX-omikuji-draw-i5-01. ADR-0046 2.4. 원문 사본은 `context/TASK-2.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 켜짐이 저장된 브라우저에서 소리 버튼을 누르지 않고 「흔들기 시작」 이나 「꾹 눌러서 뽑기」 를 눌러도 첫 효과음이 빠지지 않는다. 같은 누름을 여러 번 해도 소리 풀기를 되풀이하지 않는다. 소리를 켜는 누름은 소리를 내지 않고 켜기 전후 버튼 너비가 같다. 꺼짐에서는 소리 관련 요청·재생이 0건이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이 task 는 소리·뽑기 화면 파일을 혼자 고친다.
  - `apps/web/components/omikuji/sound.ts`: `unlock()` 이 요소별 「풀림」 상태를 두고 풀린 요소를 다시 재생·`pause` 하지 않게 한다. 거부되면 풀림을 취소해 다음 호출이 다시 시도하고 시도 중에는 건너뛴다(`context/TASK-2.md` 1절 S4a 주). 소리를 내지 않는다. `prepare`·`play`·`createFeedbackGate` 의 동작은 바꾸지 않는다.
  - `apps/web/components/omikuji/OmikujiDrawPanel.tsx`: `startShaking`(「흔들기 시작」 click)과 「꾹 눌러서 뽑기」 `onPointerDown` 처리기가 소리가 켜져 있을 때 첫 줄(권한 요청 `await` 앞)에서 `unlock()` 을 부른다. 꺼짐이면 `prepare`·`unlock`·`play` 를 부르지 않는다. 토글을 켜는 누름은 저장 → `prepare()` → `unlock()` 순서를 유지한다.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i5-sound.test.ts` 에 `omikuji sound unlock is silent and runs once`(가짜 요소로 (가) 소리 나는 `play()` 0번·음소거 재생 후 복구, (나) 풀린 뒤 두 번째 `unlock()` 이 `play`·`pause` 0, (다) 거부된 요소는 다음 호출에서 다시 시도)를 둔다. 기존 비인수 시험(`apps/web/components/omikuji/__tests__/sound.test.ts`·`draw-panel-sound-slot.test.tsx`)이 새 규칙과 어긋나면 의도를 바꾸지 않고 맞춘다.
  - 코드를 바꾸지 않는 확인: `SoundToggle.tsx`(너비)·소리 파일·이벤트 코드는 바꾸지 않는다. `omikuji sound toggle keeps width` 와 TC-004·006 이 이 task 전후 통과한다.
- 명시적 제외 (non-goals): `SoundToggle.tsx`·소리 파일(`public/omikuji/sound/*.wav`)·진동 패턴·`ux-key.ts`·`OmikujiSaveButton.tsx`·`verses.ts`(TASK-1). 인수 시험 경로(QA 소유). 이벤트 변경(없다). 실기기 서명 만들기(S5 몫).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i4-007(소리 켜짐·꺼짐 요청·재생)·i3-014, 첫 증분·i3 뽑기 화면 시험(기다림·실패·재시도·이벤트), `omikuji sound toggle keeps width`, `OmikujiDrawTracker` 의 클라이언트 경계, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지). TASK-1 에는 기대지 않는다(파일이 겹치지 않는다).
- 외부 자원·결정: ADR-0046 2.4(사본 `context/TASK-2.md`), 화면 명세 UX-omikuji-draw-i5-01. 앞 증분 소리 규칙(ADR-0042 2.7·ADR-0044 2.4)은 그대로다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i5/task2-sound.test.tsx` 에서 TC-omikuji-draw-i5-004(켜는 누름 무음, 두 파일 한 번씩, 켜기 전후 너비 클래스 같음, baseline green)와 TC-omikuji-draw-i5-005 의 (가)~(마)(켜짐 저장 브라우저에서 두 누름이 첫 소리 나는 재생 전에 음소거 재생을 하고 거부가 없으며, 풀린 뒤 두 번째 누름이 재생·`pause` 를 되풀이하지 않고, 꺼짐에서 0건, 풀기 거부에도 뽑기가 끝난다)가 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i5/task2-draw-event.test.tsx` 에서 TC-omikuji-draw-i5-006(`omikuji_draw` 가 새 발급 결과에서만 키·값 규격대로 한 번, baseline green, 이 task 전후 통과)이 통과한다.
- [ ] V3 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i5-sound.test.ts` 가 통과하고 건너뜀이 0 이다(`omikuji sound unlock is silent and runs once`). `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4-sound.test.ts apps/web/components/omikuji/__tests__` 가 통과한다.
- [ ] V4 [static]: `rg -n "border-2" apps/web/components/omikuji/SoundToggle.tsx` 가 0줄이다. `rg -n "<audio|rel=\"preload\"" apps/web/components/omikuji apps/web/app/[locale]/omikuji` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0건이다.
- [ ] V5 [diff]: `git diff --stat epic/omikuji-draw-i5 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. `git diff --stat epic/omikuji-draw-i5 -- apps/web/components/omikuji/ux-key.ts apps/web/components/omikuji/OmikujiSaveButton.tsx apps/web/components/omikuji/SoundToggle.tsx apps/web/server/omikuji/verses.ts apps/web/public/omikuji` 출력이 비어 있다.
- [ ] V6 [device]: TC-omikuji-draw-i5-011(소리 켜기 전후 너비·켜는 순간 무음)·TC-omikuji-draw-i5-012(켜짐 저장 브라우저의 첫 효과음, 모두 `oracle: device_manual`) 서명이 S5 에서 나온다. 이 task 는 서명을 만들지 않는다. PR 본문에 서명자가 볼 것(첫 누름 뒤 재생, 켜는 순간 무음, 켜기 전후 버튼 너비, 소리 지연 안내 글 없음)을 적는다.
- [ ] V7: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- should 몫이다. 기한에 걸리면 REQ-004(이 task)를 `dropped` 로 두고 AC-004·005 를 미룸 기록으로 뺀다. TC-006 은 다른 task 로 옮겨 재계획한다. must 항목(REQ-001·002·006)은 TASK-1 이 가진다.
- 대역 시험은 iOS 사용자 동작 제한을 흉내낼 뿐이다(ADR-0046 5절, 외부 문서 확인 못함). 실제 확인은 TC-011·012 서명이 한다. 시험의 iOS 규칙 대역이 머지본에서 이미 green 이어도 (다) 는 풀림 기억이 없으면 red 다.
- 남은 위험: `unlock()` 의 음소거 재생이 일부 브라우저에서 소리가 새거나 다른 오디오를 잠시 끊을 수 있다(ADR Negative). 서명 때 사람이 듣는다.
