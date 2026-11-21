<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261119-i2
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: REQ-epic-20261119-i2-001, REQ-epic-20261119-i2-002, REQ-epic-20261119-i2-003, REQ-epic-20261119-i2-004, UX-epic-20261119-i2-02, UX-epic-20261119-i2-03
tested-by: TC-epic-20261119-i2-001, TC-epic-20261119-i2-002, TC-epic-20261119-i2-003, TC-epic-20261119-i2-005, TC-epic-20261119-i2-006, TC-epic-20261119-i2-007, TC-epic-20261119-i2-008, TC-epic-20261119-i2-009, TC-epic-20261119-i2-010, TC-epic-20261119-i2-011, TC-epic-20261119-i2-012
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 결과·공유 화면 Key·흉 결과 본편 길·넘침 방지·Key 정리

## 1. 목적

결과·공유 화면의 UX Key 스무 개를 레지스트리 값으로 옮기고, 흉 결과(소흉·중흉·대흉)에서 본편 길 묶음을 빼고(`showsMainPath`), 세 화면의 넘침 방지 상수(`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER`)를 적용하고, 옛 Key 함수·상수를 지워 Key 이동을 끝낸다. 이벤트 규격(개인 값 없음)이 연출·효과 시점 이동 뒤에도 그대로임을 통합 흐름으로 보인다. 모든 앞 task 에 기대는 마지막 통합 흐름 task 다.

- 연결되는 brief 능력: REQ-epic-20261119-i2-001(결과·공유 화면 몫)·002·003·004, UX-epic-20261119-i2-02·03
- 끝나면: 세 화면의 모든 `data-ux-key` 가 레지스트리 값이고 흉 결과에 본편 길이 없고 옛 Key 문자열이 소스와 시험에 0건이며 인수 시험 전체가 실패 없이 선다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/omikuji/` 의 `OmikujiResult.tsx`·`OmikujiResultActions.tsx`·`OmikujiShareBox.tsx`·`OmikujiSaveButton.tsx`·`OmikujiSajuCta.tsx`·`OmikujiShared.tsx`·`OmikujiResultNotFound.tsx`·`OmikujiShareNotFound.tsx`(Key·`CALM_*` 적용·흉 결과 분기), `share-image-context.tsx` 의 저장 이미지 화면 밖 틀(`CALM_CAPTURE_HOLDER`, `aria-hidden`), 뽑기 화면 파일에 TASK-1 이 남긴 넘침 위험이 있으면 그 클래스만.
  - 세 라우트 `apps/web/app/[locale]/omikuji/page.tsx`·`result/[day]/[n]/page.tsx`·`s/[shareId]/page.tsx`(공유 페이지 Key 03).
  - `apps/web/server/omikuji/grades.ts`(`showsMainPath` 를 `HYUNG_GRADES` 에 없을 때만 true 로).
  - `apps/web/components/omikuji/ux-key.ts`: 옛 `uxKeyE20261119`·`EPIC_20261119_KEYS` 삭제, `MOVED_SCREEN_01`·`MOVED_SCREEN_02_03`·`MOVED_UX_KEYS` 를 `from`(지난 증분 옛 문자열 전부, 조각 이어 붙이기)과 `to`(모두 `EPIC_20261119_I2_KEYS` 안)로 다시 짠다.
  - 필수 게이트 시험 `omikuji-epic-20261119-i2.test.ts` 에 `omikuji i2 keys unique and complete`·`omikuji moved keys leave no old strings`·`omikuji main path only for non-hyung grades`·`omikuji hyung pool has no burn or price words`·`omikuji screens have no overflow-prone classes`·`omikuji draw params exclude personal values` 여섯을 더한다. 앞 증분 시험 `omikuji epic keys unique`(옛 목록을 단언)는 위 첫 시험으로 대체하고 `omikuji-i5.test.ts` 의 `omikuji moved keys leave no old strings` 는 새 `MOVED_UX_KEYS` 에 맞게 `to` 단언만 바꾼다.
  - 옛 Key 로 같은 요소를 찾던 `apps/web/**/__tests__` 의 이름 바꾸기.
- 명시적 제외 (non-goals): 문구, 확률·문턱·연출 로직·효과 시점(TASK-1 이 끝냈다), 사이트 공통 틀·다른 라우트·다른 화면의 겉모습, 새 이벤트·새 매개변수, 레지스트리에 없는 요소의 앞 Key(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice`·`share_box`·`share_url`·`sijo_*`·`redraw_past`), `test/` 아래 모든 파일.
- 건드리면 회귀 나는 것: 길·보통 결과의 본편 길과 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이벤트(앞 정의 그대로), 렌더 HTML 골든이 걸린 화면의 클래스 변경(깨지면 같은 task 에서 골든을 다시 뽑는다, `owns.qa.snapshots`), 사이트 공통 틀(머리·바닥)은 건드리지 않는다. 틀 안에 가격·구매 링크가 있으면 고치지 않고 발견 목록에 적는다(확인 항목 6).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`ux-key.ts` 의 옛 함수를 지우려면 뽑기 화면 파일이 먼저 새 Key 로 옮겨 있어야 한다. 두 task 가 `OmikujiDrawPanel.tsx` 와 게이트 시험 파일을 함께 만진다)
- 외부 자원·결정: `context/TASK-2.md`(ADR-0050 2.1·2.3~2.6 사본과 TC 요약). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261119-i2` 에서 TC 열일곱 전부 green 이다(TC-001·002·003·005·006·007·008·009·010·011·012 가 이 task 몫이고 TC-004·013~017 이 그대로 green 이다)(게이트 층: integration·widget).
- [ ] V2: `corepack pnpm test test/acceptance integration_test/acceptance` 가 실패 0건이다(앞 증분 인수 시험 열두 파일 포함, 게이트 층: integration·widget).
- [ ] V3: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` 에서 ADR-0050 6절 필수 게이트 시험 일곱(TASK-1 의 하나 포함)이 모두 green 이다(게이트 층: unit).
- [ ] V4: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static).
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 0건이다(`ai_tell_hex`·`raw_color`·`design_color_drift` 포함. 이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다).
- [ ] V6: `grep -rnE "ux\.epic_20261119\." apps/web test integration_test --include=*.ts --include=*.tsx --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.open-next` 가 0건이다(`ux-key.ts` 의 옛 문자열도 조각 이어 붙이기로만 남는다).
- [ ] V7: `git diff --name-only epic/epic-20261119-i2` 의 경로가 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/`·`apps/web/server/omikuji/`·옛 Key 이름 바꾸기가 필요한 `apps/web/**/__tests__` 아래에만 있다(`test/` 아래와 세 화면 밖 겉모습 변경 없음).
- [ ] V8: S5 에서 폭 375·1280 가로 넘침 0(`scrollWidth <= innerWidth`)과 본문 대비 4.5:1 이상을 `scripts/sdlc/web/measure.mjs` 와 `apps/web/scripts/qa/contrast-audit.ts` 가 잰다. 이 task 는 코드 구조 조건(고정 폭 없음, `CALM_*` 상수 사용, 토큰 색만)만 지키고 측정 값은 S5 판정에 맡긴다(jsdom 이 재지 못한다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- TC-007(결제 화면 이벤트, baseline green)은 이 증분이 결제 화면을 바꾸지 않아 코드 변경 없이 선다. red 면 앞 정의 그대로 돌려놓는다.
- 남은 위험: 앞 증분 인수 시험 열두 파일의 이름 바꾸기는 TASK-0p 가 끝냈다. 그래도 남은 red 가 네 갈래(확률표·Key·이동 시점·흉 결과 본편 길) 밖이면 고치지 않고 발견 목록에 적는다. 바탕·글자 색이 필요하면 값을 지어내지 않고 있는 테마 토큰으로 풀거나 상류 결함으로 적는다. 공유 ID 가 페이지 주소 칸에 남는지는 시험이 보지 않는다(2.5, S6 없음, ADR-0050 2.8 의 배포 직후 점검).
