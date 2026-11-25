<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: epic-20261119-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 인터페이스 스텁

## 1. 목적

ADR-0050 6절 시그니처 가운데 인수 테스트가 import 하는 새 심볼을 앱 코드에 먼저 세운다. 인수 테스트는 qa 소유 경로(`test/acceptance/`)라 TASK-0p 가 쓴다(앞 에픽 epic-20261119 와 같은 갈래).

- 연결되는 brief 능력: REQ-epic-20261119-i2-001~005 의 시험이 import 할 새 심볼
- 끝나면: 새 심볼이 컴파일되고 기존 동작·기존 시험이 그대로 green 이다. TASK-0p 의 인수 테스트가 이 스텁을 import 해 컴파일된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/omikuji/ux-key.ts`: `EpicKeyScreen`·`EpicKeyElement` 는 그대로 쓰고 `uxKeyE20261119I2`(`ux.epic_20261119_i2.<NN>.<element>` 를 만든다)와 `EPIC_20261119_I2_KEYS`(레지스트리 32개, 값은 `context/TASK-0a.md` 1절)를 더한다. 옛 `uxKeyE20261119`·`EPIC_20261119_KEYS`·`MOVED_UX_KEYS` 는 지금 모양 그대로 둔다(옛 호출처가 아직 쓴다. 지우는 일은 TASK-2).
  - `apps/web/components/omikuji/calm.ts`: `CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER` 를 값까지 채워 더한다(값은 `context/TASK-0a.md` 2절). 기존 `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 은 바꾸지 않는다.
  - `apps/web/server/omikuji/grades.ts`: `showsMainPath(grade)` 스텁을 더한다. 타입 기본값인 `true` 를 돌려준다(그래야 TC-008·009 가 assertion 으로 red 다).
  - `apps/web/components/omikuji/draw-stage.ts`: `resultEffectsDue(prev, next, alreadyFired)` 스텁을 더한다. 타입 기본값인 `false` 를 돌려준다.
- 명시적 제외 (non-goals): 옛 Key 함수·상수 삭제, 컴포넌트가 새 Key·새 상수를 쓰게 하는 일, 확률표·문턱·연출 값 변경, `apps/web/test-support/` 와 `test/` 아래 모든 파일, 필수 게이트 시험.
- 건드리면 회귀 나는 것: 기존 `OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET` 값 줄과 기존 Key 함수. 새 이름만 더한다.
- 이미 있는 것(2026-11-21 Source 확인): `SHAKE_TARGET_FACTOR = 2`(`gauge.ts`), `gradeForRoll`·`validateGradeWeights`·`HYUNG_GRADES`(`grades.ts`), `STAGE_MOTION`·`drawStageReducer`(`draw-stage.ts`), `stubAudio`(`test-support/omikuji.ts`, `plays: string[]`). 없는 것: `showsMainPath`·`resultEffectsDue`·`stubVibrate`·`CALM_WRAP` 류·`uxKeyE20261119I2`.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: `context/TASK-0a.md`(ADR-0050 6절 사본). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm typecheck` 가 오류 0건이다. `uxKeyE20261119I2`·`EPIC_20261119_I2_KEYS`·`CALM_WRAP`·`CALM_URL_LINE`·`CALM_CAPTURE_HOLDER`·`showsMainPath`·`resultEffectsDue` 가 ADR 6절 시그니처대로 import 된다(게이트 층: static).
- [ ] V2: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 기존 시험이 모두 그대로 선다(게이트 층: unit).
- [ ] V3: `git diff epic/epic-20261119-i2 -- apps/web/server/omikuji/grades.ts apps/web/components/omikuji/gauge.ts` 에서 기존 `OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET` 의 값 줄이 바뀌지 않았다(`grades.ts` 는 새 함수 추가뿐, `gauge.ts` 는 변경 없음).
- [ ] V4: `git diff --name-only epic/epic-20261119-i2` 의 경로가 모두 `apps/web/components/omikuji/` 와 `apps/web/server/omikuji/` 아래다(`test/` 와 `apps/web/test-support/` 변경 없음).
- [ ] V5: `grep -c "ux.epic_20261119_i2." apps/web/components/omikuji/ux-key.ts` 가 33 이상이고(레지스트리 32줄과 함수 한 곳) `EPIC_20261119_I2_KEYS` 가 한 번 이상 나온다.

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`
- 이 task 가 ADR-0050 N절 「첫 task 확인 항목」 가운데 앱 코드 쪽(1·3·4·5·6·7·8·9)을 읽어 이 task N절에 적는다. 4번과 7번은 확인해 적기만 한다(고치지 않는다). 항목 6·7 은 발견 목록용이다. `ci.yml` 의 CIC-0002 리포트 단계(9번)가 main 에 없으면 고치지 않고 적는다(CI 정의는 infra 소유).
- 남은 위험: 스텁 이름이 머지본의 기존 이름과 겹칠 수 있다. 위 「이미 있는 것」 표 밖의 이름이 이미 있으면 그것을 쓰고 새로 만들지 않는다.
