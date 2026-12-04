<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: done
epic-key: omikuji-draw-i6
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-omikuji-draw-i6-001, REQ-omikuji-draw-i6-002, REQ-omikuji-draw-i6-003, UX-omikuji-draw-i6-01, UX-omikuji-draw-i6-02]
tested-by: [TC-omikuji-draw-i6-001, TC-omikuji-draw-i6-002, TC-omikuji-draw-i6-003, TC-omikuji-draw-i6-004, TC-omikuji-draw-i6-005, TC-omikuji-draw-i6-006, TC-omikuji-draw-i6-007, TC-omikuji-draw-i6-008, TC-omikuji-draw-i6-009, TC-omikuji-draw-i6-010, TC-omikuji-draw-i6-011]
decided-by: [ADR-0048, UXDR-0040]
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
  - .planning/epics/omikuji-draw-i6/context/TASK-1.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-i6-TASK-1-b41b0c5acdcd
---

# TASK-1: 저장 영역을 부모 간격·음수 여백 없이 「버튼 → 저장 상태 문단 → 저장 안내」 순으로 고치고 간격 측정 스크립트를 완성하며, 소리·수묵화·이벤트 코드는 바꾸지 않고 시험·서명이 지키는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i6-001(저장 영역 간격, 코드 변경), 002(수묵화 실기기 서명, 코드 변경 없음), 003(소리 켜기 전후 너비·첫 효과음 서명, 코드 변경 없음). 화면 UX-omikuji-draw-i6-01(뽑기)·02(결과). ADR-0048 2.1~2.6. UXDR-0040. 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면에서 저장 상태 문단이 비어 있으면 「이미지로 저장」 버튼과 저장 안내 사이가 폭 375·390·1280 에서 8px(허용 1px)이고 가로로 넘치지 않는다. 문단은 평소에도 DOM 에 있고 `aria-live="polite"` 영역이다. 개발자는 측정 스크립트로 그 값을 실제 브라우저에서 잰다. 나머지 동작(소리·수묵화·이벤트)은 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이 task 는 아래 파일을 혼자 고친다.
  - `apps/web/components/omikuji/OmikujiSaveButton.tsx`: 컨테이너의 `gap-2`(부모 간격)와 문단의 `-mt-2 min-h-0` 를 걷는다. 자식 순서를 「버튼 → 저장 상태 문단 → 저장 안내」 로 바꾼다(지금은 안내가 문단 앞이다). 저장 상태 문단은 `className={saveStatusMarginClass(statusText !== null)}` 에 글자 크기·굵기 클래스를 더하고 비면 자식 0개(`{statusText}` 가 null 이라 노드 없음)로 둔다. 아이콘(`aria-hidden`)은 글이 있을 때만 그린다(문구·아이콘 색은 UX-omikuji-draw-i6-02 2절). 저장 안내 `<p>` 에 `data-ux-key={uxKeyI6("02", "save_note")}` 와 `SAVE_NOTE_MARGIN_CLASS` 를 단다. 버튼 Key·문단 Key·문구 칸·`omikuji_share`·`omikuji_share_view` 호출은 바꾸지 않는다. 머지본이 저장 영역을 다른 파일에서 짜면 그 파일(`context/TASK-0a.md` 4절 S4a 주: 지금은 `OmikujiSaveButton.tsx` 한 파일).
  - `apps/web/scripts/qa/save-gap-check.ts`: `gapBetween(upperBottom, lowerTop)` = `lowerTop − upperBottom`, `saveGapVerdict(rows)` 를 실제로 채운다(모든 행 `|gap − SAVE_GAP_PX| ≤ 1` 이고 `overflow` 가 거짓이면 `ok`, 위반은 폭별 한 줄에 폭 숫자를 담는다. 빈 배열은 `ok` 가 거짓이고 위반 줄이 1개 이상이다). 직접 실행할 때만 도는 본체를 더한다(`first-view-check.ts` 꼴: `node apps/web/scripts/qa/save-gap-check.ts [--base URL] [--seed JSON]`, Playwright 는 변수에 담아 동적으로 불러온다, 폭 375·390·1280 마다 `width=<n> gap=<px> overflow=<true|false>` 한 줄, 위반이면 종료 코드 1, 시작하지 못하면 2). 요소 상자(`getBoundingClientRect`)로 버튼 아래 가장자리와 저장 안내 위 가장자리를 잰다. 결과 화면에 닿는 길은 `first-view-check.ts` 와 `seed-fixtures.ts` 픽스처를 따른다. 없으면 `createOmikujiTestWorld` 가 만든 기록으로 결과 주소를 여는 길을 `impl/TASK-1.md` 에 적는다.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i6.test.ts` 에 `omikuji save gap classes add no negative margin`(`saveStatusMarginClass`·`SAVE_NOTE_MARGIN_CLASS` 가 `-mt-` 를 내지 않고 비면 `""`·차면 `mt-2`, `OmikujiSaveButton.tsx` 소스에 `-mt-`·`space-y-`·`gap-` 클래스가 저장 영역 안에 없음)와 `omikuji save gap verdict judges widths`(8·9·7 통과, 6·10·넘침 위반, 폭마다 한 줄)를 둔다. 이 파일은 다른 task 가 고치지 않는다.
  - 코드를 바꾸지 않는 확인: 소리(`sound.ts`·`SoundToggle.tsx`·`OmikujiDrawPanel.tsx`)·수묵화 파일(`public/omikuji/ink`)·이벤트(`lib/analytics`)는 이 task 가 건드리지 않는다. 앞 증분 시험(`omikuji ink assets exist`·`omikuji sound toggle keeps width`·`omikuji sound unlock is silent and runs once`·`omikuji preview assets match pool`)이 전후 통과한다.
- 명시적 제외 (non-goals): 인수 시험 경로(QA 소유). 소리·수묵화·이벤트 코드. 새 화면·새 이벤트·새 저장소 칸·새 외부 도구. 수묵화를 다시 그리는 일(서명이 반려되면 새 질문). CI workflow 에 측정 스크립트나 Playwright 내려받기 단계를 더하는 일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i5-003(저장 실패 안내 한 자리·`role="alert"` 0개·문단이 평소에도 DOM 에 있음)·TC-omikuji-draw-i4-004(저장 마침 뒤 `omikuji_share`), `OmikujiResult`·`OmikujiResultActions`·`share-image-context` 의 클라이언트 경계, 결과 화면 렌더 HTML(`useId` 가 밀려 `__golden__` 골든이 있으면 다시 뽑는다 — Source 에서 확인해 `impl/TASK-1.md` 에 적는다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(스텁·`uxKeyI6`·`save-gap.ts`·인수 테스트가 epic root 에 있다).
- 외부 자원·결정: ADR-0048 2.1~2.6(사본 `context/TASK-1.md`), UXDR-0040, 화면 명세 UX-omikuji-draw-i6-01·02. 확인 기록 `impl/TASK-0a.md`.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i6/task1-save-gap.test.tsx` 에서 TC-omikuji-draw-i6-001 이 통과하고 건너뜀이 0 이다(세 요소가 한 부모의 직계 자식이고 순서가 버튼→문단→안내, 문단이 늘 DOM 에 있고 `aria-live=polite`·`role` 없음·비면 자식 0개와 크기·간격 클래스 0개·차면 `mt-2`, 안내 `mt-2`, 부모와 세 요소에 음수 여백·부모 간격 규칙 없음, `role="alert"` 0개).
- [ ] V2 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i6/task1-save-gap-verdict.test.ts` 에서 TC-omikuji-draw-i6-002 가 통과하고 건너뜀이 0 이다.
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx test/acceptance/omikuji-draw-i6/task1-sound.test.tsx test/acceptance/omikuji-draw-i6/task1-draw-event.test.tsx` 에서 TC-omikuji-draw-i6-003~008(모두 `baseline: green`, 이 task 전후 통과)이 통과하고 건너뜀이 0 이다.
- [ ] V4 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i6.test.ts` 가 통과하고 건너뜀이 0 이다(`omikuji save gap classes add no negative margin`·`omikuji save gap verdict judges widths`). `corepack pnpm test apps/web/server/omikuji apps/web/components/omikuji apps/web/test-support` 가 통과한다.
- [ ] V5 [static]: `rg -n "\-mt-|space-y-|gap-" apps/web/components/omikuji/OmikujiSaveButton.tsx` 가 0줄이다(저장 영역 컨테이너와 세 자식 어디에도 부모 간격 규칙·음수 여백 클래스가 없다. 줄 안에 `rg` 가 다른 클래스를 잡으면 저장 영역 밖임을 PR 본문에 적는다). `rg -n "role=\"alert\"" apps/web/components/omikuji/OmikujiSaveButton.tsx apps/web/components/omikuji/OmikujiResult.tsx apps/web/components/omikuji/OmikujiResultActions.tsx` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 위반이 0건이다.
- [ ] V6 [diff]: `git diff --stat epic/omikuji-draw-i6 -- test/acceptance integration_test/acceptance` 출력이 비어 있다. `git diff --stat epic/omikuji-draw-i6 -- apps/web/components/omikuji/sound.ts apps/web/components/omikuji/SoundToggle.tsx apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/public/omikuji apps/web/lib/analytics apps/web/content/omikuji` 출력이 비어 있다.
- [ ] V7 [측정]: `corepack pnpm exec node apps/web/scripts/qa/save-gap-check.ts` 를 개발 서버에서 돌려 폭 375·390·1280 세 줄(`width=… gap=… overflow=…`)을 PR 본문에 적는다. 세 줄 모두 gap 이 8±1 이고 overflow 가 false 다. 브라우저·서버를 띄울 수 없으면 막힌 명령과 까닭을 적은 줄로 충족이다(S5 화면 측정 `measure.mjs` 가 같은 값을 다시 잰다). 측정 전후(구조를 바꾸기 전 값)도 한 줄씩 적는다.
- [ ] V8 [device]: TC-omikuji-draw-i6-009(수묵화 실기기)·010(소리 켜기 전후 너비·켜는 순간 무음)·011(켜짐이 저장된 브라우저의 첫 효과음)은 `oracle: device_manual`·`phase: post_deploy` 라 서명(SGN)이 S5 이후에 나온다. 이 task 는 서명을 만들지 않고 배포를 막지 않는다. PR 본문에 서명자가 볼 것(일곱 단계 결과 화면·저장 이미지의 수묵화, 켜기 전후 버튼 너비 캡처·켜는 순간 무음, 켜짐이 저장된 브라우저의 흔들기·꾹 누르기 첫 효과음)을 적는다. `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4-ink.test.ts` 가 통과한다.
- [ ] V9: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 한 task 로 묶은 까닭: 코드 변경은 저장 영역 구조 하나와 측정 스크립트 하나이고 서로 다른 파일이다. REQ-002·003 은 코드를 바꾸지 않고 시험·서명이 지키는지만 보는 항목이라 별도 구현 task 를 두지 않는다(lite 는 구현 1~2개. 구현 task 가 하나라 INDEX 3절의 「TASK-0m 다음 줄 둘 이상」 규칙을 쓰지 않는다).
- 서명 TC(009~011)가 `tested-by` 에 있는 까닭: `needs.S4a` 가 REQ 마다 구현 task 를, task 마다 `tested-by` TC 를 요구한다. 서명이 없다고 이 task 가 막히지 않는다(서명은 `post_deploy` 로 배포 뒤로 넘긴다, 테스트 계획 N절).
- TC-003~008 이 red 이면 앞 증분 코드 결함이라 이 task 가 `apps/web/lib/analytics/`·결과 화면 컴포넌트를 고쳐 닫는다. 단 소리 파일(`sound.ts`)은 서명이 첫 효과음 빠짐을 보고할 때만 새 task 로 고친다(ADR-0048 2.4).
- 문단이 비었을 때 `{statusText}` 가 null 이라 자식이 0개다. 아이콘을 문단 안에 새로 그릴 때 빈 조각이 남지 않게 `statusText !== null` 일 때만 그린다.
- 남은 위험: (1) 실제 브라우저의 줄 높이·글꼴 때문에 8px 이 요소 상자 기준으로 어긋날 수 있다. V7 과 S5 측정이 본다. (2) 측정 스크립트는 CI 필수가 아니라 이후 증분이 간격을 CSS 로 깨도 CI 가 못 막는다. 구조 회귀는 필수 게이트 시험이 막는다. (3) 결과 화면 렌더 HTML 골든이 있으면 `owns.qa.snapshots` 가 없는 한 엔지니어가 다시 뽑을 수 없어 `needs_human` 으로 멈춘다(S4a 가 확인한 한 이 저장소의 결과 화면 골든은 없다).
