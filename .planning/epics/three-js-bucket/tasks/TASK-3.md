<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: todo
epic-key: three-js-bucket
task-id: TASK-3
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: qa
risk: medium
derived: true
derived-reason: ADR-0057 7절 「앞 증분 시험」 일곱 갈래 고침과 TC-011 새 본문. QA 소유 경로라 엔지니어 TASK-1 이 고치지 못해 따로 둔다. 내린 TASK-2 를 넓어진 승인본으로 다시 세운 것이다
authors: [TC-three-js-bucket-011]
tested-by: [TC-three-js-bucket-011]
decided-by: [ADR-0057]
input-docs:
  - .planning/epics/three-js-bucket/brief.md
  - .planning/epics/three-js-bucket/context/TASK-3.md
  - .planning/epics/three-js-bucket/impl/TASK-0d.md
related:
  - .planning/epics/three-js-bucket/tasks/TASK-2.md
supersedes: .planning/epics/three-js-bucket/tasks/TASK-2.md
superseded-by: null
---

# TASK-3: 앞 증분 인수 시험을 ADR-0057 7절 일곱 갈래로 고치고 TC-011 을 KNOWN_RED 본문으로 다시 쓴다 (QA)

## 1. 목적

TASK-1 이 들인 `omikuji_render`·`omikuji_draw` 의 `render`·`bucket-3d/palette.ts` 때문에 red 가 된 앞 증분 인수 시험을 승인된 일곱 갈래 안에서만 고친다. TC-011 시험 파일을 바뀐 테스트 계획 본문(`KNOWN_RED`)으로 다시 써 green 으로 만든다.

- 연결되는 brief 능력 (Capability): ADR-0057 7절 「앞 증분 시험」(Q-three-js-bucket-01 답), 테스트 계획 TC-011·5절(Q-three-js-bucket-02 답). 사본은 `context/TASK-3.md` 2·3절이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 뽑기 계보 앞 증분 인수 시험이 새 이벤트 표와 3D 색 상수 위에서 이 에픽 전과 같은 결과로 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts`(다시 쓴다).
  - `context/TASK-3.md` 4절 표의 파일: `test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/`·`omikuji-draw-i3/`·`omikuji-draw-i5/`·`omikuji-draw-i6/` 아래 시험과 같은 검색으로 더 찾은 QA 소유 시험. 고침 규칙은 같은 파일 5절이다.
  - `.planning/epics/three-js-bucket/impl/TASK-3.md`.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/` 아래 시험(엔지니어 소유, 갈래 (1)~(3) 의 그쪽 몫은 TASK-0a·TASK-1 이 끝냈다). TC-011 밖의 이 에픽 인수 시험(`test/acceptance/three-js-bucket/` 의 다른 파일). TC-epic-20261119-i2-014·015 의 연출 시각 고침(svg-css-8-280ms PR #935 몫). TC-epic-20261119-001 의 색 리터럴 검사. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 시험의 일곱 갈래 밖 단언 전부(막대 수, 효과·이동 순서, 움직임 줄이기, 요청 수, 다른 이벤트의 키·값, 연출 시간), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(새 이벤트 표와 `palette.ts` 가 epic root 에 있어야 고친 시험이 green 이다). 둘 다 done 이다.
- 외부 자원·결정: ADR-0057 7절과 테스트 계획 TC-011(사본 `context/TASK-3.md`), TASK-0d 「앞 증분 기준선」(`impl/TASK-0d.md`).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts` 에서 TC-three-js-bucket-011 이 통과한다. 시험 파일에 `KNOWN_RED` 가 정확히 `TC-epic-20261119-i2-014`·`TC-epic-20261119-i2-015` 둘이고 `WATCH` 와 겹치지 않는지 보는 머리 단언이 있다(`context/TASK-3.md` 3절).
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/svg-css-8-280ms` 의 실패 이름이 모두 `impl/TASK-0d.md` 「앞 증분 기준선」 목록 안이다. TC-epic-20261119-i2-001·i2-003·i2-006·i3-001·i3-006 은 통과한 쪽에 있다. 로딩 실패가 0이다.
- [ ] V3: `corepack pnpm test test/acceptance/omikuji-draw-i3/task3-events.test.tsx test/acceptance/omikuji-draw-i5/task1-events.test.tsx test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx` 에서 TC-omikuji-draw-i3-010·i5-008·i6-007 이 통과한다.
- [ ] V4: 바뀐 줄이 허용 변경 안이다. `git diff epic/three-js-bucket -- test/acceptance` 에서 TC-011 파일 밖의 바뀐 줄마다 갈래 (2)~(7) 가운데 하나다. 줄마다 갈래를 PR 본문 표에 적는다. TC-011 파일 밖에서 지운 `expect` 가 0이다. `tc-001-calm-source.test.ts`(i2) 에서 걸러 내는 경로는 `bucket-3d/palette.ts` 하나다.
- [ ] V5: `git diff --name-only epic/three-js-bucket` 이 `test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/`·`omikuji-draw-i3/`·`omikuji-draw-i5/`·`omikuji-draw-i6/`, `test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts`, `.planning/epics/three-js-bucket/impl/` 아래만 낸다.
- [ ] V6: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- TASK-2 를 내리고 이 task 를 둔 까닭: TASK-2 본문은 갈래 셋만 허용했고 TC-011 이 실패 0 을 요구했다. TASK-2 워커가 그 둘로는 V1 이 서지 않아 멈췄다(draft PR #971). S3 재실행이 ADR 7절을 일곱으로 넓히고 TC-011 에 `KNOWN_RED` 를 두었다. task 본문은 박제라 새 task 로 옮겼다.
- 이 task 가 TC-011 의 `authors` 를 가진다. TC-011 본문이 바뀌어 TASK-0d 가 쓴 시험 파일을 다시 써야 하기 때문이다(sdlc-plan 처리 절차 4, 기존 인수 시험을 고치는 QA task 는 그 TC 를 `authors` 로 가진다). TASK-0d 는 done 이라 같은 TC 를 두 task 가 동시에 쓰지 않는다. TC-011 은 `baseline: green` 이라 작성 task 의 red-first 를 요구하지 않는다.
- (4) 꼴 단언이 머지본에서 green 이면 고치지 않는다. 일곱 갈래로 고칠 수 없는 red 는 고치지 않고 「판정 요약」 발견 목록에 파일·시험 이름·실패 단언을 적고 진행한다(ADR-0057 7절 끝 줄). 그 발견이 TC-011 의 `DIRS`(`epic-20261119-i2`) 안이고 `KNOWN_RED` 밖이면 V1 이 서지 않으므로 그때만 `needs_human` 으로 끝낸다.
- V2 에서 TC-epic-20261119-001(색 리터럴)이 `palette.ts` 로 걸려도 기준선 안이라 V2 는 선다. 그 실패 단언에 `palette.ts` 가 보이면 「판정 요약」 에 적는다. 다음 증분이나 CR 로 (7) 을 그 시험에도 넓힐지 정한다.
- jsdom 에는 `WebGL2RenderingContext` 가 없어 앞 증분 시험의 뽑기 화면은 `svg_only` 로 그려지고 마운트 때 `omikuji_render`(`svg_only`)가 한 번 나간다. 동의가 `granted` 인 시험에서만 GA4 대역에 보인다.
- 남은 위험: TC-epic-20261119-i2-014·015 가 svg-css-8-280ms PR #935 머지로 나중에 green 이 되어도 TC-011 은 통과한다(허용이지 요구가 아니다). 그 둘이 다른 까닭으로 red 가 되는 것은 TC-011 이 가려내지 못한다.
