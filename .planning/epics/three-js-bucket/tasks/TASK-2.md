<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: dropped
epic-key: three-js-bucket
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: qa
risk: medium
derived: true
derived-reason: ADR-0057 7절 「앞 증분 시험」 의 omikuji_draw 키 집합 고침. QA 소유 경로라 엔지니어 TASK-1 이 고치지 못해 따로 둔다
tested-by: [TC-three-js-bucket-011]
decided-by: [ADR-0057]
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/context/TASK-2.md
  - .planning/epics/three-js-bucket/context/TASK-0d.md
  - .planning/epics/three-js-bucket/impl/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 앞 증분 인수 시험의 omikuji_draw 키 집합 단언에 render 를 더한다 (QA)

## 1. 목적

TASK-1 이 `omikuji_draw` 허용 키에 `render` 를 더하면 그 키 넷을 글자로 단언하던 앞 증분 인수 시험이 red 가 된다. 시험 파일은 QA 소유라 이 task 가 ADR-0057 7절 허용 변경 (2)·(3) 안에서만 고친다. TC-011 을 green 으로 되돌린다.

- 연결되는 brief 능력 (Capability): ADR-0057 7절 「앞 증분 시험」, 테스트 계획 5절(사본 `context/TASK-2.md` 2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 뽑기 계보 앞 증분 인수 시험이 새 이벤트 표에서 실패 없이 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `context/TASK-2.md` 3절 표의 파일(`test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/` 아래)과 이 task 가 같은 검색으로 더 찾은 QA 소유 시험. 고침 규칙은 같은 파일 4절이다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/` 아래 시험(엔지니어 소유). 이 에픽 인수 시험 `test/acceptance/three-js-bucket/`(TASK-0d 가 썼다). 키 집합·`omikuji_render` 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기, 요청 수, 이벤트 값, 연출 시간). Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 시험의 나머지 단언 전부, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(새 이벤트 표가 epic root 에 있어야 고친 시험이 green 이다).
- 외부 자원·결정: ADR-0057 7절(사본 `context/TASK-2.md` 2절), TASK-0d 「앞 증분 기준선」(`impl/TASK-0d.md`).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/three-js-bucket/tc-011` 에서 TC-three-js-bucket-011 이 통과한다(`run.perDir` 실패 0, 로딩 실패 0, `WATCH` 앞머리 실패·건너뜀 0).
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms` 의 실패 이름 목록이 `impl/TASK-0d.md` 「앞 증분 기준선」 목록 안이다(새 실패 0).
- [ ] V3: 바뀐 줄이 허용 변경 안이다. `git diff epic/three-js-bucket -- test/acceptance` 의 바뀐 줄마다 (2) 키 집합에 `"render"` 더하기, (3) `rememberFreshDraw` entry 에 `render` 싣기, (4) 이벤트 전체 목록·개수 단언에서 `omikuji_render` 를 빼고 견주기(`context/TASK-2.md` 4절) 가운데 하나다. 줄마다 어느 갈래인지 PR 본문 표에 적는다. 지운 `expect` 가 0이다.
- [ ] V4: `git diff --name-only epic/three-js-bucket` 이 `test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/`·`svg-css-8-280ms/` 와 `.planning/epics/three-js-bucket/impl/` 아래만 낸다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- (4) 갈래는 ADR-0057 7절 셋 밖이다. 테스트 계획 N절 상류 확인 요청 첫째의 권고 (a) 다(이벤트 총수 단언에서 `omikuji_render` 를 빼고 견준다). 사람이 S4a 승인 전에 다른 답을 고르지 않았으면 이 갈래로 진행하고 「판정 요약」 에 파일·줄과 함께 적는다. 근거는 테스트 계획 N절과 ADR-0057 2.3(뽑기 화면을 열 때마다 `omikuji_render` 가 한 번 나간다)이다.
- 세 갈래로 고칠 수 없는 red 는 고치지 않는다. 파일·시험 이름·실패 단언을 「판정 요약」 의 발견 목록에 적고 진행한다(ADR-0057 7절 「셋으로 고칠 수 없으면 고치지 않고 발견 목록에 적는다」). 발견이 TC-011 의 `DIRS`(`epic-20261119-i2`) 안이면 V1 이 서지 않으므로 그때만 `needs_human` 으로 끝낸다.
- jsdom 에는 `WebGL2RenderingContext` 가 없어 앞 증분 시험의 뽑기 화면은 `svg_only` 로 그려지고 마운트 때 `omikuji_render`(`svg_only`)가 한 번 나간다. 동의가 `granted` 인 시험에서만 GA4 대역에 보인다.

### blocked 사유 (2026-12-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: TC-011 디렉터리 안 기준선 red 셋(i2-001 앱 색 리터럴, i2-014·015 연출 시각)과 값 표 render 값이 ADR-0057 7절 세 갈래로 고칠 수 없어 V1 이 서지 않음 (draft PR https://github.com/sean5940/crossfate/pull/971) · 세션 f2d8cbb7-fdc1-41d1-b258-50f76ccde4e5 · 기록: ultra_run_one (2026-12-02)
