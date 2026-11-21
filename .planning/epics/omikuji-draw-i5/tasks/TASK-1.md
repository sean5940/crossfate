<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i5
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-omikuji-draw-i5-001, REQ-omikuji-draw-i5-002, REQ-omikuji-draw-i5-003, REQ-omikuji-draw-i5-005, REQ-omikuji-draw-i5-006, UX-omikuji-draw-i5-02, UX-omikuji-draw-i5-03]
tested-by: [TC-omikuji-draw-i5-001, TC-omikuji-draw-i5-002, TC-omikuji-draw-i5-003, TC-omikuji-draw-i5-007, TC-omikuji-draw-i5-008, TC-omikuji-draw-i5-009, TC-omikuji-draw-i5-010]
decided-by: [ADR-0046, UXDR-0038]
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
  - .planning/epics/omikuji-draw-i5/context/TASK-1.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 옮긴 UX Key 목록을 채우고 소스 훑기 시험을 두며, 흉 끝맺음 기준을 걷혀요 0편으로 조이고 양성 대조 시험을 두며, 저장 상태 문단을 i5 Key 의 늘 있는 한 자리로 고치고, 이벤트 규격·수묵화 파일이 지켜지는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i5-001(옛 Key), 002(흉 끝맺음 시험), 003(수묵화, 코드 변경 없음·실기기 서명), 005(저장 실패 안내 한 자리), 006(이벤트 규격, 코드 변경 없음). 화면 UX-omikuji-draw-i5-02(결과 화면)·03(공유 페이지). ADR-0046 2.1·2.2·2.3·2.5·2.6. UXDR-0038. 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 이미지 저장이 실패하면 저장 버튼 바로 아래 문단 한 자리에 실패 안내가 나오고 별도 알림 띠가 없다. 그 문단은 평소에도 DOM 에 있고 높이를 차지하지 않는다. 옛 UX Key 가 소스에 남는 일이 필수 게이트 시험으로 막히고, 흉 끝맺음 검사가 위반 풀을 실제로 잡는지 필수 게이트가 확인한다. 뽑기·저장·공유 이벤트가 정해진 키·값으로 나가고 개인 값이 실리지 않는다(앞 증분 동작 보존).

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이 task 는 아래 파일을 혼자 고친다.
  - `apps/web/components/omikuji/ux-key.ts`: `MOVED_UX_KEYS` 를 두 쌍으로 채운다(`ux.omikuji_draw.01.hold_button` → `ux.omikuji_draw_i4.01.hold_draw`, `ux.omikuji_draw_i3.02.save_status` → `ux.omikuji_draw_i5.02.save_status`). `from` 은 소스에 글자째 적지 않고 조각을 이어 만든다. `uxKeyI5` 는 TASK-0a 가 채웠다.
  - `apps/web/components/omikuji/OmikujiSaveButton.tsx`: 저장 상태 문단 Key 를 `uxKeyI5("02","save_status")` 로 옮기고 항상 DOM 에 두며 비었을 때 `display: none`(`empty:hidden`)을 쓰지 않고 높이·위 간격을 차지하지 않게 한다(`context/TASK-1.md` 3절 S4a 주). 문구 칸·버튼 글·`omikuji_share` 호출은 바꾸지 않는다. 결과 화면 컴포넌트에 `role="alert"` 가 남았으면 걷는다.
  - `apps/web/server/omikuji/verses.ts`: `HYUNG_CLOSING_CLEAR_MAX` 를 0 으로 맞춘다. 풀 글(`content/omikuji/verses.ko.ts`)은 바꾸지 않는다(현재 「걷혀요」 0편).
  - 기존 비인수 시험을 새 기준에 맞춘다(`apps/web/server/omikuji/__tests__/omikuji-i4.test.ts` 의 상수 단언 2→0, `omikuji-i4-verses.test.ts` 가 새 기준에서 통과하는지 확인). 의도는 바꾸지 않는다.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i5.test.ts` 에 `omikuji moved keys leave no old strings`(`MOVED_UX_KEYS` 의 `from` 마다 `apps/web` 소스와 저장소 루트 `test/`·`integration_test/` 아래 `.ts`·`.tsx`·`.mts` 파일에서 0건. 이 파일·`node_modules`·`.next`·`.open-next`·`dist`·`coverage` 제외)와 `omikuji hyung closing check rejects violations`(음성 실제 풀 빈 목록, 양성 같은 어절 4편, 경계 3편 빈 목록, 양성 걷혀요 1편, `hyungPoolWithClosings` 로 풀을 만든다)를 둔다. 이 파일은 TASK-2 가 고치지 않는다.
  - 코드를 바꾸지 않는 확인: 수묵화 파일 규격 시험(`omikuji ink assets exist`)과 이벤트 시험(TC-007·008·009)이 이 task 전후 통과한다.
- 명시적 제외 (non-goals): 소리·`sound.ts`·`OmikujiDrawPanel.tsx`·`SoundToggle.tsx`(TASK-2). 인수 시험 경로(QA 소유, 이름 바꾸기는 TASK-0d 가 끝냈다). 수묵화 파일·저장 이미지 그리기. 흉 풀이 문구. 이벤트 이름·매개변수 변경(없다). 새 화면·새 저장소 칸.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i4-004(저장 마침 뒤 `omikuji_share`)·005·006(끝맺음)·009, 앞 증분 `omikuji-i4.test.ts`·`omikuji-i4-ink.test.ts`·`omikuji-i4-verses.test.ts`, `OmikujiResult`·`OmikujiResultActions`·`share-image-context` 의 클라이언트 경계, `validateOmikujiVerses`(`hyungClosingViolations` 를 부른다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(스텁·`uxKeyI5`·`hyungPoolWithClosings`·인수 테스트·옛 인수 시험의 Key 이름 바꾸기가 epic root 에 있다).
- 외부 자원·결정: ADR-0046 2.1·2.2·2.3·2.5·2.6(사본 `context/TASK-1.md`), UXDR-0038, 화면 명세 UX-omikuji-draw-i5-02. 확인 기록 `impl/TASK-0a.md`.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts` 에서 TC-omikuji-draw-i5-001(시험·헬퍼에 옛 hold Key 0건, 현재 Key 사용, `MOVED_UX_KEYS` 에 hold 쌍 정확히 1개)과 TC-omikuji-draw-i5-002(위반 풀 양성·음성·경계·걷혀요, 실제 풀 불변)가 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx` 에서 TC-omikuji-draw-i5-003 이 통과하고 건너뜀이 0 이다. 저장 상태 문단이 `ux.omikuji_draw_i5.02.save_status` Key 로 평소 DOM 에 있고 비어 있으며 `aria-live="polite"`·`role` 없음, 실패 문구가 그 문단에만 한 번 나오고 문서 전체의 `[role="alert"]` 가 0개, 실패 때 `omikuji_share` 0건이다.
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i5/task1-events.test.tsx` 에서 TC-omikuji-draw-i5-007·008·009(baseline green, 이 task 전후 통과)가 통과한다.
- [ ] V4 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i5.test.ts` 가 통과하고 건너뜀이 0 이다(`omikuji moved keys leave no old strings`·`omikuji hyung closing check rejects violations`). `corepack pnpm test apps/web/server/omikuji apps/web/components/omikuji` 가 통과한다(`omikuji-i4*.test.ts` 포함).
- [ ] V5 [static]: `rg -n "empty:hidden" apps/web/components/omikuji/OmikujiSaveButton.tsx` 가 0줄이다. `rg -n "uxKeyI3\(\"02\", \"save_status\"\)|key\(\"save_status\"\)" apps/web/components/omikuji` 가 0줄이다. `rg -n "role=\"alert\"" apps/web/components/omikuji/OmikujiResult.tsx apps/web/components/omikuji/OmikujiResultActions.tsx apps/web/components/omikuji/OmikujiSaveButton.tsx apps/web/components/omikuji/OmikujiShareBox.tsx apps/web/components/omikuji/OmikujiSajuCta.tsx` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0건이다.
- [ ] V6 [diff]: `git diff --stat epic/omikuji-draw-i5 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. `git diff --stat epic/omikuji-draw-i5 -- apps/web/components/omikuji/sound.ts apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/components/omikuji/SoundToggle.tsx apps/web/content/omikuji` 출력이 비어 있다. `git diff epic/omikuji-draw-i5 -- apps/web/server/omikuji/verses.ts` 의 변경 줄이 `HYUNG_CLOSING_CLEAR_MAX` 값과 그 주석뿐이다.
- [ ] V7 [device]: TC-omikuji-draw-i5-010(실기기 수묵화, `oracle: device_manual`) 서명이 S5 에서 나온다. 이 task 는 서명을 만들지 않는다. PR 본문에 서명자가 볼 것(일곱 단계 결과 화면·저장 이미지의 수묵화, 깨진 그림 없음, 먹 농담)을 적는다. `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4-ink.test.ts` 가 통과한다.
- [ ] V8: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 한 task 로 묶은 까닭: 다섯 요구가 모두 작은 변경이고 서로 다른 파일을 고쳐 deps 로 이을 일이 없다. 흉 시험·Key 시험·저장 문단은 파일이 겹치지 않아 한 워커가 차례로 끝낸다. TC-007·008·009 는 코드를 바꾸지 않는 보존 시험이라 이 묶음에 둔다(TC-006 은 뽑기 화면 이벤트라 TASK-2).
- REQ-003·006 은 이 task 가 코드를 바꾸지 않고 시험·서명이 지키는지만 본다. TC-007·008·009 가 red 이면 앞 증분 코드 결함이라 이 task 가 `apps/web/lib/analytics/` 나 결과 화면 컴포넌트를 고쳐 닫는다.
- 남은 위험: (1) TC-001 (2) 는 S4a 가 본 Source 와 어긋나 TASK-0d 가 범위를 넓혔을 수 있다. (2) `empty:hidden` 을 걷으면 문단이 비었을 때 바깥 `gap-2` 때문에 8px 이 남는다. 간격을 글이 있을 때만 주게 고치고 375px 폭에서 저장 버튼과 안내 글 사이가 달라지지 않는지 화면 확인(S5)이 본다. (3) 소스 훑기 시험은 파일 수백 개를 읽어 느리다(시험 한 건). 시험 안에서 훑는 범위를 고정한다.
