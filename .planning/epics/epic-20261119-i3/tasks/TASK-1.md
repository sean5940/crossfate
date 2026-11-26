<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261119-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: qa
risk: medium
implements: REQ-epic-20261119-i3-001
tested-by: TC-epic-20261119-i3-001, TC-epic-20261119-i3-002
input-docs:
  - .planning/epics/epic-20261119-i3/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 앞 증분 인수 시험을 지금 동작에 맞춘다 (QA)

## 1. 목적

앞 증분 여덟 디렉터리의 인수 시험을 지금 동작에 맞춰 실패·건너뜀 없이 통과하게 한다(REQ-001). 고치는 기대값은 ADR-0052 2.1 의 다섯 갈래뿐이다. 시험 파일은 QA 소유라 이 task 는 QA 가 맡는다. 새 TC 를 쓴 TASK-0p 와 다른 task 로 둬서 TC-001·002 가 red 에서 green 으로 가는 것을 본다(ADR-0052 2.1 「담당」).

- 연결되는 brief 능력: REQ-epic-20261119-i3-001(AC-001·002)
- 끝나면: TC-001·002 가 green 이다. 앞 증분 여덟 디렉터리의 시험 수가 기준 수 이상이고 건너뜀·`todo` 가 늘지 않았다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/omikuji-draw-i2/`·`-i3/`·`-i4/`·`-i5/`·`test/acceptance/omikuji-draw/`·`test/acceptance/epic-20261119/`·`test/acceptance/epic-20261119-i2/`·`integration_test/acceptance/omikuji-draw/` 아래 시험과 그 지원 파일. 기준 커밋에서 실패한 것으로 알려진 것은 `TC-epic-20261119-001`(`test/acceptance/epic-20261119/`)이다. 실제 실패 목록은 TASK-0a PR 본문의 기준 실행 결과와 TC-001·002 의 `failedNames` 다.
- 고치는 규칙(ADR-0052 2.1, `context/TASK-1.md` 2절): ① 옛 Key 이름 → 지금 코드가 다는 Key ② 응답 직후 이동 → 가짜 타이머를 `STAGE_MOTION` 합만큼 앞당긴 뒤 이동 ③ 흉 결과의 본편 길 → 흉에는 0개 단언, 보기·누름 이벤트는 길·보통 단계 픽스처로 ④ 소진 때 남은 횟수 → 0 ⑤ 옛 확률표 → ADR-0047 2.1 표. 그 밖 단언을 지우거나 느슨하게 하지 않고 실패를 `skip`·`todo` 로 돌리지 않는다.
- 명시적 제외 (non-goals): 앱 코드와 `apps/web/` 아래 모든 파일, `test/acceptance/epic-20261119-i3/`(TASK-0p 가 쓴 이 에픽 TC), 다섯 갈래 밖의 시험 수정. 다섯 갈래로 고칠 수 없는 시험이나 앱이 승인된 동작과 달라 실패하는 시험은 고치지 않고 PR 발견 목록에 적고 `needs_human` 으로 멈춘다.
- 건드리면 회귀 나는 것: 시험 수(디렉터리별 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 미만이 되면 TC 가 막는다), 앞 증분 시험 도우미의 시그니처(다른 시험이 import 한다).

## 3. 의존성

- 선행 task: TASK-0m(TC-001·002 와 `runAcceptanceDirs` 가 든 에픽 루트)
- 외부 자원·결정: `context/TASK-1.md`(TC-001·002 원문, ADR-0052 2.1 사본). TASK-0a PR 본문의 기준 실행 결과. 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` 에서 TC-001·002 가 green 이다(게이트 층: integration).
- [ ] V2: `git diff epic/epic-20261119-i3 -- test/acceptance integration_test/acceptance` 의 더한 줄(`+`)에 `.skip(`·`.todo(`·`skipIf(`·`it.only(` 가 0건이다.
- [ ] V3: `git diff --name-only epic/epic-20261119-i3` 의 경로가 모두 범위 절의 여덟 디렉터리 아래다(`test/acceptance/epic-20261119-i3/`·`apps/web/` 변경 없음).
- [ ] V4: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck` 가 green 이다(게이트 층: static·unit).
- [ ] V5: PR 본문에 고친 시험마다 파일·시험 이름·다섯 갈래 가운데 어느 것인지 한 줄씩 적었다. 고치지 않고 남긴 시험이 있으면 그 이름과 까닭을 발견 목록에 적었다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- TASK-2 와 나란히 돈다. 두 task 는 파일이 겹치지 않는다. TASK-2 의 화면 변경(반경 8 컨트롤, 서비스 이름 줄, 소진 응답 화면, 포커스)이 앞 증분 시험을 새로 깨면 TASK-2 V 가 그것을 막는다(TC-001·002 의 실패 이름이 늘지 않아야 한다). 그래도 머지 뒤 S5 에서 TC-001·002 가 red 면 다섯 갈래 안인지 보고 새 QA task 로 닫는다.
- 남은 위험: 기준 커밋에 건너뜀이 있고 다섯 갈래로 풀리지 않으면 AC-001(must)을 지킬 수 없다. 그때는 상류 결함으로 올린다(ADR-0052 2.1). 앞 증분 시험이 `main` 의 첫 요소나 알약 클래스 이름을 단언하면 다섯 갈래 밖이다(ADR-0052 위험 표).
- 기준 커밋에서 must 네 디렉터리가 이미 통과하면(ADR-0052 1절 추정) TC-001 은 처음부터 green 이고 이 task 의 일은 AC-002 쪽에 남는다.
