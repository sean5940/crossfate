<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261119-i3
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: REQ-epic-20261119-i3-002, REQ-epic-20261119-i3-003, REQ-epic-20261119-i3-004, REQ-epic-20261119-i3-005, UX-epic-20261119-i3-01, UX-epic-20261119-i3-02, UX-epic-20261119-i3-03
tested-by: TC-epic-20261119-i3-003, TC-epic-20261119-i3-004, TC-epic-20261119-i3-005, TC-epic-20261119-i3-006, TC-epic-20261119-i3-007, TC-epic-20261119-i3-008
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 세 화면 calm 컨트롤·소진 응답 화면·효과 순서·본편 안내 Key·서비스 이름 줄

## 1. 목적

뽑기·결과·결과별 공유 세 화면을 승인된 설계에 맞춘다. 컨트롤은 calm 상수 셋(반경 8, 주 버튼 52)만 쓰고(REQ-005), 소진 응답은 소진 상태로 넘기고 포커스를 옮기며(REQ-003), 남은 횟수 갱신이 커밋된 뒤에 이동하고(REQ-004), 본편 안내 문단에 새 Key 를 단다(REQ-002). 세 화면 본문 맨 앞에 서비스 이름 줄을 둔다(UXDR-0047). 세 라우트 틀에 `data-calm="true"` 를 달아 그 틀에서만 살구·라일락 바탕 빛을 끄고 테마에 calm 반경 토큰(8px)을 둔다(UXDR-0039, 승인된 ADR-0047 2.4 동작, 열린 질문 Q-epic-20261119-i3-01 추천안).

- 연결되는 brief 능력: REQ-epic-20261119-i3-002~005, UX-epic-20261119-i3-01·02·03. REQ-epic-20261119-i3-001(AC-002)이 기대는 앞 증분 시험 `TC-epic-20261119-001` 의 앱 쪽 조건(단언 (3)·(4)·(5))
- 끝나면: 세 화면에 알약 컨트롤이 없고, 소진 응답 뒤 화면이 처음부터 소진인 화면과 같은 꼴이며, 흉 결과에는 본편 안내 문단도 없고, 세 화면 맨 앞에 「교차운세」 줄이 한 번씩 있다. 세 화면에는 바탕 빛이 없고 다른 화면은 그대로다. `TC-epic-20261119-001` 이 시험 수정 없이 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/omikuji/calm.ts`: `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 을 px 임의값 낱말(`rounded-[8px]`, `min-h-[52px]`·`min-h-[44px]`)로 다시 쓰고 `calmControlKind`·`CALM_REMAINING_ROW`·`CALM_SERVICE_NAME_LINE` 을 채운다(`context/TASK-2.md` 2절 ADR-0052 2.5·2.9·6절).
  - `apps/web/components/omikuji/OmikujiServiceNameLine.tsx` 를 채우고 뽑기 화면·결과 화면·결과 찾을 수 없음·공유 페이지·공유 찾을 수 없음의 본문 첫 요소로 한 번씩 둔다.
  - `apps/web/components/omikuji/draw-state.ts`(`shouldFocusLastResult` 를 `prev === 'loading' && next === 'exhausted'` 로)와 `OmikujiDrawPanel.tsx`(409 처리, 소진 화면 꼴, 포커스, `done` 효과 순서, 컨트롤 상수, 남은 횟수 줄 `CALM_REMAINING_ROW`).
  - `OmikujiResult.tsx`·`OmikujiSajuCta.tsx`·`OmikujiResultActions.tsx`·`OmikujiShareBox.tsx`·`OmikujiSaveButton.tsx`·`OmikujiResultNotFound.tsx`·`OmikujiShared.tsx`·`OmikujiShareNotFound.tsx` 와 세 라우트(`apps/web/app/[locale]/omikuji/` 아래 `page.tsx`·`not-found.tsx`): 컨트롤 상수 교체, 본편 안내 문단 `data-ux-key={UX_KEY_MAIN_PATH_GUIDE}`, 서비스 이름 줄.
  - 세 라우트 틀의 `data-calm="true"`(`context/TASK-2.md` 5절): 뽑기 화면 `apps/web/app/[locale]/omikuji/page.tsx` 와 공유 페이지 `s/[shareId]/page.tsx` 는 `main` 요소에, 결과 화면 `result/[day]/[n]/page.tsx` 는 기본 내보내기가 돌려주는 요소를 감싸는 틀에 단다. 세 `page.tsx` 소스에 `data-calm="true"` 글자가 그대로 1번 이상 있어야 한다. 두 찾을 수 없음 라우트(`result/[day]/[n]/not-found.tsx`·`s/[shareId]/not-found.tsx`)의 바깥 틀에도 단다.
  - `apps/web/app/globals.css`: `@theme` 안에 `--radius-calm: 8px;` 한 줄을 더하고, `body` 규칙 뒤에 `body:has([data-calm="true"])` 가 바탕을 `var(--color-ink)` 한 색으로 두는 규칙 하나를 더한다. 새 색 값을 쓰지 않는다. 다른 규칙과 다른 화면의 바탕은 그대로다.
  - 게이트 시험 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에 ADR-0052 6절의 나머지 여섯을 더한다(`omikuji calm controls spell radius and height`·`omikuji screens have no pill controls`·`omikuji i3 guide key stays outside the i2 list`·`omikuji focus moves only on sold-out response`·`omikuji service name line is plain text`·`omikuji screens render the service name line once`).
- 명시적 제외 (non-goals): 서버(`draw-handler.ts`·저장소·확률표·연출 시간표), `ui.ts` 의 사이트 공통 알약 상수, 사이트 바닥·동의 띠·`[locale]/layout.tsx`, 문구·순서·색, Key 이동(`EPIC_20261119_I2_KEYS` 는 32개 그대로), 발급 응답 타입·`DrawPageState`·props 에 칸 더하기, `test/`·`integration_test/` 아래 모든 파일, `apps/web/test-support/`(TASK-0a 가 만든 그대로).
- 건드리면 회귀 나는 것: 길·보통 결과의 본편 길과 `omikuji_saju_cta_view`·`omikuji_saju_cta_click`(TC-004), 하루 세 번 한도와 409 본문(TC-005), 소리 `unlock()` 위치, 「다시 시도」 의 요청 키 재사용, 오류·끊김 때 남은 횟수 그대로, `resultEffectsDue` 의 한 번, 앞 증분 시험이 찾는 Key, 넘침 방지(`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER`). 세 화면 밖(메인·입력·결제·유형 페이지)의 바탕 빛. `TC-epic-20261119-001` 의 단언 (1)·(2): `apps/web/components/omikuji/` 에 고정 폭 px 클래스(`w-[…px]`·`min-w-[…px]`·`max-w-[…px]`)와 색 리터럴을 새로 넣지 않는다.

## 3. 의존성

- 선행 task: TASK-0m(스텁·시험 진입점·인수 테스트가 든 에픽 루트)
- 외부 자원·결정: `context/TASK-2.md`(TC-003~008 원문, ADR-0052 2.2~2.5·2.9·6절 사본, 화면 명세 컨트롤 표). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[3-8]"` 에서 TC-003~008 이 green 이다(게이트 층: integration·widget).
- [ ] V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts` 에서 ADR-0052 6절 게이트 시험 여덟이 모두 green 이다(게이트 층: unit).
- [ ] V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static).
- [ ] V4: `grep -rnE "rounded-full|buttonPrimary|buttonSecondary|buttonOutline" apps/web/components/omikuji apps/web/app/[locale]/omikuji` 가 0건이다.
- [ ] V5: 이 task 를 시작할 때와 끝낼 때 `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` 를 돌려 TC-001·002 가 낸 `failedNames`·`skippedNames` 를 PR 본문에 적었고 끝낼 때 목록이 시작 때 목록에 포함된다(이 task 가 앞 증분 시험을 새로 깨지 않았다)(게이트 층: integration).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에 이 task 가 바꾼 파일의 위반이 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다).
- [ ] V7: `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/__tests__/` 아래이거나 `apps/web/app/globals.css` 다(`test/`·`integration_test/`·`apps/web/test-support/` 변경 없음).
- [ ] V8: `corepack pnpm test test/acceptance/epic-20261119/tc-001-calm-source.test.ts` 에서 `TC-epic-20261119-001` 이 green 이다. 시험 파일은 고치지 않는다(게이트 층: integration).
- [ ] V9: `git diff epic/epic-20261119-i3 -- apps/web/app/globals.css` 의 더한 줄이 `--radius-calm: 8px;` 한 줄과 `body:has([data-calm="true"])` 규칙 블록뿐이고 지운 줄이 0건이다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 2026-11-27 계획 세션이 Source 에서 본 알약·사이트 공통 상수 사용처: `OmikujiDrawPanel.tsx`(`buttonPrimary` import, 지역 `buttonOutline`), `OmikujiResult.tsx`(지역 `buttonOutline` 에 `rounded-full`), `OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx`(`rounded-full`), `OmikujiResultNotFound.tsx`·`OmikujiShareNotFound.tsx`·`OmikujiShared.tsx`(`buttonPrimary`). 지금 calm 상수는 `rounded-md`·`min-h-12` 다.
- V5 에서 TC-001·002 의 실패가 늘면 그 시험이 단언하는 것이 승인된 동작과 맞는지 본다. 앱이 틀렸으면 앱을 고친다. 시험이 알약 클래스나 `main` 첫 요소처럼 다섯 갈래 밖을 단언하면 시험을 고치지 않고(QA 소유) PR 발견 목록에 적고 `needs_human` 으로 멈춘다(ADR-0052 위험 표).
- 사이트 바닥에 가격 표시나 구매 링크가 실제로 있어 TC-003 이 red 면 바닥을 고치지 않고 상류 결함으로 적고 멈춘다(ADR-0052 2.2). 동의 띠가 `main` 안에 그려져 TC-008 이 그 버튼을 세면 같은 처리다(ADR-0052 2.5).
- 2026-11-27 재계획: TASK-1 이 `needs_human` 으로 멈췄다. 앞 증분 시험 `TC-epic-20261119-001` 의 단언 (3) 세 라우트 틀 `data-calm="true"` 와 (5) 테마의 rounded calm 8px 토큰이 다섯 갈래 밖이고 승인된 ADR-0047 2.4 동작인데 앱에 없다(열린 질문 Q-epic-20261119-i3-01). 추천안대로 앱을 고치는 일을 이 task 에 더했다. 새 task 로 떼지 않은 까닭은 같은 세 라우트 파일(`main` 줄 바로 아래에 서비스 이름 줄이 들어간다)을 이 task 가 이미 고쳐 나란히 돌면 겹치기 때문이다. 단언 (4) `rounded-full` 0건도 이 task 의 컨트롤 교체가 닫는다. 앞 증분 epic-20261119 TASK-2 의 머지되지 않은 draft PR #789 가 같은 두 가지(`@theme` 의 `--radius-calm: 8px`, `body:has([data-calm="true"])` 규칙)를 만든 적이 있어 참고할 수 있다.
- 남은 위험: 남은 횟수 갱신과 이동을 가르다 `done` 효과가 두 번 날 수 있다. `resultEffectsDue` 와 앞 증분 TC-epic-20261119-i2-015~017(V5 범위)이 한 번을 본다.
