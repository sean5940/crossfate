<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-20
last-reviewed: 2026-11-20
status: todo
epic-key: epic-20261119
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: REQ-epic-20261119-001, REQ-epic-20261119-005, REQ-epic-20261119-006, UX-epic-20261119-02, UX-epic-20261119-03
tested-by: TC-epic-20261119-001, TC-epic-20261119-002, TC-epic-20261119-013, TC-epic-20261119-014, TC-epic-20261119-015, TC-epic-20261119-016, TC-epic-20261119-017
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 세 화면 겉모습·결과/공유 화면 Key·이벤트 규격 통합

## 1. 목적

뽑기·결과·결과별 공유 페이지 세 화면을 차분한 판으로 바꾸고(`calm.ts` 적용, 테마 토큰 `calm`, 세 라우트 `data-calm="true"`), 결과·공유 화면의 UX Key 열아홉을 레지스트리 값으로 옮기고, 이벤트 규격·흉 결과 화면 기준이 연출 뒤에도 그대로임을 통합 흐름으로 보인다. 모든 앞 task 에 기대는 마지막 통합 흐름 task 다.

- 연결되는 brief 능력: REQ-epic-20261119-001·005·006, UX-epic-20261119-02·03(화면 02·03 과 세 화면 겉모습)
- 끝나면: 세 화면이 한 벌의 차분한 판이고 앞 증분 문구·동작·이벤트·흉 결과 기준이 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/components/omikuji/` 의 `OmikujiResult.tsx`·`OmikujiResultActions.tsx`·`OmikujiShareBox.tsx`·`OmikujiSaveButton.tsx`·`OmikujiSajuCta.tsx`·`OmikujiShared.tsx`·`OmikujiResultNotFound.tsx`·`OmikujiShareNotFound.tsx`(겉모습과 Key 만), 뽑기 화면 컴포넌트(`OmikujiDrawPanel.tsx`·`SoundToggle.tsx`)의 클래스만(Key 와 연출 로직은 TASK-1 이 끝냈다), 세 라우트 파일(`apps/web/app/[locale]/omikuji/page.tsx`·`result/[day]/[n]/page.tsx`·`s/[shareId]/page.tsx`)의 틀 `data-calm="true"`, 테마 파일 `apps/web/tailwind.config.*` 의 `rounded.calm`(8px) 하나, 바탕 빛이 라우트 공통 틀에서 그려지면 그 틀의 `data-calm` 표시에서만 끄는 CSS, `ux-key.ts` 의 `MOVED_SCREEN_02_03` 배열, 필수 게이트 시험 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-keys.test.ts`와 `omikuji moved keys leave no old strings` 확장, 옛 Key 로 같은 요소를 찾던 앞 증분 시험의 이름 바꾸기.
- 명시적 제외 (non-goals): 문구(`OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO`), 확률·문턱·연출 로직(TASK-1), 사이트 공통 틀·다른 라우트·공통 컴포넌트의 겉모습, 새 이벤트·새 매개변수, 레지스트리에 없는 요소의 앞 Key(`share_box`·`share_url`·`sijo_*`·`redraw_past`·`wish_hint` 등).
- 건드리면 회귀 나는 것: 앞 증분 인수 시험이 읽는 문구·Key(옮긴 짝만 이름 바꾸기. 결과 화면 `todo_line`→`today_task`·`native_share`→`share_button`·`saju_cta`→`main_path` 등 실제 옛 문자열은 머지본에서 확인), 렌더 HTML 골든이 걸린 화면의 클래스 변경으로 앞 에픽 골든이 깨지는지 확인한다(깨지면 같은 task 에서 골든을 다시 뽑는다, `owns.qa.snapshots`). 다른 이유로 red 가 되는 앞 증분 시험은 고치지 않고 발견 목록에 적는다. 다른 라우트의 화면은 한 픽셀도 바뀌지 않아야 한다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(뽑기 화면 패널을 TASK-1 이 끝낸 뒤 이 task 가 그 클래스를 `calm.ts` 상수로 바꾼다. TC-001·002·016 이 두 task 의 결과를 함께 읽는다.)
- 외부 자원·결정: `context/TASK-2.md`(ADR 2.4~2.6, UXDR-0039 사본). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261119` 에서 TC-001·002·013·014·015·016·017 이 green 이고 TC-004~012 도 그대로 green 이다(게이트 층: integration·widget).
- [ ] V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-keys.test.ts` 에서 `omikuji epic keys unique`·`omikuji moved keys leave no old strings` 가 green 이다(게이트 층: unit). 두 번째 시험은 `MOVED_UX_KEYS` 의 모든 `from` 이 `apps/web` 소스(시험 파일 제외)에 0건임을 본다.
- [ ] V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static).
- [ ] V4: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 0건이다(`ai_tell_hex`·`raw_color`·`design_color_drift` 포함. 이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다).
- [ ] V5: `grep -rnE "rounded-full|w-\[[0-9.]+px\]" apps/web/components/omikuji --include=*.tsx --include=calm.ts` 가 0건이다(알약 모양·px 고정 폭 없음).
- [ ] V6: `git diff --stat epic/epic-20261119 -- apps/web/components apps/web/app` 의 변경 파일이 `components/omikuji/` 와 세 라우트 파일 아래에만 있다(세 화면 밖 겉모습 변경 없음).
- [ ] V7: S5 에서 폭 375·1280 가로 넘침 0(`scrollWidth <= innerWidth`)과 본문 대비 4.5:1 이상을 `scripts/sdlc/web/measure.mjs` 가 잰다. 이 task 는 코드 구조 조건(고정 폭 없음, 틀 `min-w-0`·`max-w-full`, 토큰 색만)만 지키고 측정 값은 S5 판정에 맡긴다(jsdom 이 재지 못한다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 남은 위험: TC-013·015·017 이 앞 증분 동작을 보존하는 TC 라 TASK-0p 시점에 이미 green 이면 이 task 의 red-first 는 TC-001·002·014·016 이 맡는다. 바탕 빛이 그려지는 자리(레이아웃·전역 CSS)는 머지본에서 확인한다. DESIGN.md 「뽑기 화면의 차분한 판」 의 값은 사본(`context/TASK-2.md`)에 옮긴 요약만 있다. 새 색이 필요하면 값을 지어내지 않고 있는 테마 토큰으로 풀거나 `ITER`/PR 발견 목록에 상류 결함으로 적는다.
