<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-20
last-reviewed: 2026-11-20
status: todo
epic-key: epic-20261119
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: REQ-epic-20261119-002, REQ-epic-20261119-003, REQ-epic-20261119-004, REQ-epic-20261119-005, UX-epic-20261119-01
tested-by: TC-epic-20261119-004, TC-epic-20261119-005, TC-epic-20261119-006, TC-epic-20261119-007, TC-epic-20261119-008, TC-epic-20261119-009, TC-epic-20261119-010, TC-epic-20261119-011, TC-epic-20261119-012
input-docs:
  - .planning/epics/epic-20261119/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 확률표·흔들기 문턱·산통 연출과 뽑기 화면 Key

## 1. 목적

서버 확률표를 십만분율 표(흉 계열 70%)로 바꾸고, 흔들기 문턱을 앞 값의 2배로 올리고, 뽑기 화면에 산통 연출(단계 기계)을 연결한다. 뽑기 화면의 UX Key 열둘을 레지스트리 값으로 단다.

- 연결되는 brief 능력: REQ-epic-20261119-002·003·004·005, UX-epic-20261119-01(Key 와 연출)
- 끝나면: 사용자가 이전의 2배 흔들면 뽑기가 한 번 나가고, 흉 계열이 70% 로 나오며, 통이 흔들리고 막대 하나가 올라온 뒤 결과 화면으로 간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/server/omikuji/grades.ts`·`random.ts`, `apps/web/components/omikuji/gauge.ts`·`draw-stage.ts`·`use-reduced-motion.ts`·`PullBucket.tsx`·`OmikujiDrawPanel.tsx`·`SoundToggle.tsx`(Key `sound_toggle` 를 달면), `ux-key.ts` 의 `MOVED_SCREEN_01` 배열 한 줄, 필수 게이트 시험 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts`, 이전 확률표·옛 Key 를 글자로 견주던 앞 증분 시험의 기대값 이름 바꾸기.
- 명시적 제외 (non-goals): 결과·공유 화면과 Key 02·03, 세 화면 겉모습(`calm.ts` 적용·테마 토큰·라우트 `data-calm`), `ux-key.ts` 의 `MOVED_SCREEN_02_03`, 발급 API·저장소·응답 타입·`drawPageReducer`·`DrawPageState`, 문구, 이벤트 이름·매개변수, 처리방침. `PullBucket` 은 색 리터럴 없이 테마 토큰 클래스로만 칠한다.
- 건드리면 회귀 나는 것: 이전 확률표(합 10000)와 난수 대역이 특정 단계를 고르던 앞 증분 시험(`rollFor`·`randomForRoll` 로 바꾼다. 기대값만 바꾸고 다른 단언은 고치지 않는다). 패널이 응답 직후 `router.replace` 를 기대하던 시험(가짜 타이머로 앞당기는 꼴로 바꾼다, 단언은 그대로). 옛 Key 로 같은 요소를 찾던 시험(`hold_button`→`hold_draw`, `exhausted_message`→`sold_out_message` 등 실제 옛 문자열은 머지본에서 먼저 확인). 앞 증분 시험이 다른 이유로 red 가 되면 고치지 않고 PR 발견 목록에 적는다.

## 3. 의존성

- 선행 task: TASK-0m(그 아래 TASK-0a 의 스텁과 TASK-0p 의 인수 테스트)
- 외부 자원·결정: `context/TASK-1.md`(ADR 2.1~2.3 사본). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261119` 에서 TC-004·005·006·007·008·009·010·011·012 가 모두 green 이다(게이트 층: integration·widget).
- [ ] V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts` 에서 필수 게이트 시험 다섯(`omikuji grade weights table`·`omikuji roll maps to grade`·`omikuji shake target is twice the base`·`omikuji draw stage reducer`·`omikuji shake end delay`)이 green 이다(게이트 층: unit). 앞 증분 `omikuji grade weights sum` 은 `omikuji grade weights table` 로 대체돼 남지 않는다.
- [ ] V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static).
- [ ] V4: `grep -rn "OMIKUJI_GRADE_WEIGHTS" apps/web/server/omikuji/grades.ts` 의 정의가 일곱 값 3750·5625·9375·11250·42000·21000·7000 이고 `random.ts` 가 `gradeForRoll(uniformInt(random, OMIKUJI_WEIGHT_TOTAL))` 로 단계를 고른다. 단계를 고르는 다른 경로가 `apps/web/server/omikuji/` 아래에 없다.
- [ ] V5: `grep -rnE "video|<img" apps/web/components/omikuji/PullBucket.tsx` 가 0건이고 같은 파일에 색 리터럴(`#hex`·`rgb(`·`hsl(`·`oklch(`)이 0건이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 이 task 가 더하거나 고친 파일에서 위반 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적고 고치지 않는다).
- [ ] V6: `git diff epic/epic-20261119 -- apps/web/components/omikuji/OmikujiDrawPanel.tsx` 에서 「흔들기 시작」·「꾹 눌러서 뽑기」 누름의 `unlock()` 호출이 `await` 보다 앞 줄에 남아 있다(ADR-0046 2.4 순서 보존).
- [ ] V7: `grep -rnE "ux\.omikuji_draw_i[0-9]+\.(hold_button|exhausted_message)" apps/web/components/omikuji test` 가 0건이다(이 task 가 옮긴 두 옛 Key 가 `MOVED_SCREEN_01` 에 조각 이어 붙이기로만 남는다. 실제 옛 문자열은 머지본에서 확인해 같은 꼴로 좁힌다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 남은 위험: 머지본 `SHAKE_TARGET`·가중치 단위가 ADR-0035 첫 값과 다르면 `SHAKE_TARGET_BASE` 를 머지본 값으로 두고 ADR-0047 N절 확인 항목에 적는다(2배 규칙이 요구다). `usePrefersReducedMotion` 같은 훅이 머지본에 있으면 새로 만들지 않고 그것을 쓴다. 이 task 가 TC-004·005 만으로 흔들기 체감을 보증하지는 않는다(실기기 TC-018 서명 몫).
