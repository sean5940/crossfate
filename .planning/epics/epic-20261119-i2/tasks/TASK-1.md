<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261119-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: REQ-epic-20261119-i2-001, REQ-epic-20261119-i2-005, UX-epic-20261119-i2-01
tested-by: TC-epic-20261119-i2-004, TC-epic-20261119-i2-013, TC-epic-20261119-i2-014, TC-epic-20261119-i2-015, TC-epic-20261119-i2-016, TC-epic-20261119-i2-017
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 뽑기 화면 Key 이동·효과 시점·넘침 방지

## 1. 목적

뽑기 화면(UX-01)의 UX Key 열두 개를 레지스트리 값으로 옮기고(`uxKeyE20261119I2`), 효과음·진동·남은 횟수 갱신을 연출 `done` 한 곳에서 한 번씩 내게 바꾸고(ADR-0050 2.2), 뽑기 화면의 넘침 방지 규칙(`CALM_WRAP`, 산통 묶음 부모 `overflow-x-clip`, 그림 `max-w-full`)을 적용한다.

- 연결되는 brief 능력: REQ-epic-20261119-i2-001(뽑기 화면 몫)·005, UX-epic-20261119-i2-01
- 끝나면: 응답이 와도 막대가 머무는 동안은 소리·진동·남은 횟수가 그대로이고 결과 단계에서 한 번씩 난다. 뽑기 화면 요소는 새 Key 로 찾힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/components/omikuji/` 의 `OmikujiDrawPanel.tsx`·`PullBucket.tsx`·`SoundToggle.tsx`·`draw-stage.ts`(`resultEffectsDue` 를 실제 값으로), 뽑기 라우트 `apps/web/app/[locale]/omikuji/page.tsx`(산통 묶음 부모의 `overflow-x-clip` 이 이 파일에서 그려지면), 필수 게이트 시험 새 파일 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` 에 `omikuji result effects due once at done` 하나. 앞 증분 시험이 뽑기 화면 옛 Key 를 찾던 `apps/web/**/__tests__` 의 이름 바꾸기.
- 명시적 제외 (non-goals): `ux-key.ts` 의 옛 함수·상수 삭제와 `MOVED_UX_KEYS` 재작성(TASK-2), 결과·공유 화면과 그 라우트, `grades.ts` 의 `showsMainPath`(TASK-2), 확률표·문턱·연출 값 변경, 문구, `test/` 아래 모든 파일.
- 건드리면 회귀 나는 것: 소리 `unlock()` 의 위치(눌림 첫 줄, `await` 앞), 오류·끊김·소진 때 효과 0건과 남은 횟수 그대로, `rememberFreshDraw`(`replay` 가 아닐 때), 「다시 시도」 의 요청 키 재사용, 연출 시간표(`STAGE_MOTION`). 효과의 종류와 길이는 바꾸지 않는다. `DrawPageState`·`drawPageReducer`·발급 응답 타입에 칸을 더하지 않는다.
- 이 task 가 Key 를 옮기면서 앞 증분 `apps/web` 시험·게이트 시험이 뽑기 화면 옛 Key 를 찾아 red 가 되면 같은 PR 에서 그 이름을 새 값으로 바꾼다.

## 3. 의존성

- 선행 task: TASK-0m(스텁과 인수 테스트가 든 에픽 루트)
- 외부 자원·결정: `context/TASK-1.md`(ADR-0050 2.2·2.7 사본과 TC 요약). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261119-i2` 에서 TC-004·013·014·015·016·017 이 green 이다(게이트 층: integration·widget).
- [ ] V2: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts` 에서 `omikuji result effects due once at done` 이 green 이다(게이트 층: unit). 이 시험은 `resultEffectsDue` 가 `shake→pull` 에서 false, `pull→done` 에서 true, 이미 낸 뒤 false, `done→done` false 임을 본다.
- [ ] V3: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static).
- [ ] V4: `grep -nE "ux\.epic_20261119\." apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/components/omikuji/PullBucket.tsx apps/web/components/omikuji/SoundToggle.tsx` 가 0건이다(뽑기 화면 파일은 새 Key 만 쓴다. `ux-key.ts` 는 TASK-2 가 정리한다).
- [ ] V5: `grep -nE "w-\[[0-9.]+px\]|whitespace-nowrap|rounded-full" apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/components/omikuji/PullBucket.tsx apps/web/components/omikuji/SoundToggle.tsx` 가 0건이다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에 이 task 가 바꾼 파일의 위반이 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적는다).
- [ ] V7: `git diff --name-only epic/epic-20261119-i2` 의 경로가 `apps/web/components/omikuji/`·`apps/web/app/[locale]/omikuji/page.tsx`·`apps/web/server/omikuji/__tests__/`·옛 Key 이름 바꾸기가 필요한 `apps/web/**/__tests__` 아래에만 있다(`test/` 아래 변경 없음).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- TC-013(확률표·문턱, baseline green)은 TASK-0a 확인에서 `SHAKE_TARGET_FACTOR = 2` 가 이미 있음을 봤다. green 이면 코드를 건드리지 않는다. red 면 `grades.ts`·`gauge.ts` 를 ADR-0047 2.1 값(합 100000, 흉 70000)으로 채우고 이 task N절에 적는다.
- 남은 위험: 응답 도착 시점에 소리·진동을 부르는 곳이 `OmikujiDrawPanel.tsx` 밖에 더 있을 수 있다(확인 항목 3). 모두 찾아 `done` 한 곳으로 모은다. 패널은 응답을 ref 에 붙잡았다가 `done` 에서 `drawPageReducer` 에 `issued` 를 보낸다.
