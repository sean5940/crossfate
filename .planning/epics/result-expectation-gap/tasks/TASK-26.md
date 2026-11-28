<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: todo
epic-key: result-expectation-gap
task-id: TASK-26
deps: [TASK-0m, TASK-25]
kind: scaffold
owner_function: qa
risk: medium
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
  - .planning/epics/result-expectation-gap/tasks/TASK-16.md
supersedes: null
superseded-by: null
---

# TASK-26: 결과 페이지 틀 마크업(`data-result-layout`·`data-result-part`·클래스)이 더해져 깨진 인수 시험의 통째 마크업 비교 단언만 새 마크업에 맞추고 고친 단언 목록을 남긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 「기존 인수 시험 맞추기」 폭 줄(`context/TASK-23.md` 2절). 결과 페이지 전체나 `paid_slot` 요소 바깥 마크업을 통째로 견주는 이 에픽·fortune-calendar·seo-geo-aeo 인수 시험을 새 속성·클래스를 담은 마크업으로 맞춘다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-25 가 틀 마크업을 들인 뒤에도 `corepack pnpm test test/acceptance integration_test/acceptance` 의 시험이 그 시험이 보는 AC 의 뜻을 바꾸지 않은 채 green 이고 어떤 단언을 왜 고쳤는지 표로 남는다. ADR-0016 이 TASK-0a 에 맡긴 「그런 단언 목록」 을 이 task 가 대신 적는다(TASK-0a 는 done 이다).

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/**`·`test/acceptance/**` 가운데 결과 페이지(`/[locale]/result/[id]`)를 렌더해 마크업 문자열이나 스냅숏을 통째로 견주는 시험. 지금 epic root 에서 `rg -l "resultPageElement|result/\[id\]|ResultPage" integration_test/acceptance test/acceptance` 로 찾고 TASK-25 머지 직전 epic root 와 이 PR head 에서 각각 돌려 새로 red 가 된 시험만 고친다.
  - 고쳐도 되는 단언: 결과 페이지 전체 HTML·`paid_slot` 요소 밖 마크업을 글자 그대로 견주는 줄(속성 `data-result-layout`·`data-result-part` 와 `result_body`·`paid_slot` 의 `class` 값이 더해진 것을 받아들인다). 이 에픽 시험이면 TC 글(테스트 계획)이 정한 기대값 안에서만 고친다.
  - 고치지 않는 것: Key·문구·상태·응답에 없음·문서 순서·직계 자식 수 단언, 유료 안내 자리 골든의 자리 안쪽 비교(AC-result-expectation-gap-007), TC-ID 앞머리와 시험 이름. 고치면 그 TC 가 보는 AC 의 뜻이 바뀌는 단언은 고치지 않고 이 task 를 멈춰 그 에픽 CR 거리로 PR 본문에 올린다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·공유 설정 파일, TC-036·035 의 글(TASK-24), TASK-25 와 상관없이 이미 red 이던 시험 고치기, 다른 에픽 테스트 계획·Product 문서 고치기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 고치지 않는 시험의 결과, 이 에픽 인수 TC 결과, `process.env.ENABLED_LOCALES` 대입 줄을 쓰는 fortune-calendar 시험 파일의 그 줄(지우거나 바꾸지 않는다. Q-37 답).

## 3. 의존성

- 선행 task: TASK-0m, TASK-25(틀 마크업이 epic root 에 있어야 무엇이 깨지는지 보인다)
- 외부 자원·결정: 깨진 시험이 하나도 없으면 V2 표를 「없음」 으로 두고 V1·V3·V4 만 확인해 끝낸다. 깨진 까닭이 마크업 비교가 아니라 TASK-25 구현의 결함(예: 덩어리 수 변화, 직계 자식 순서 변화)이면 시험을 고치지 않고 `needs_human` 으로 멈추고 PR 본문에 시험 이름과 실패 메시지를 적는다.

## 4. 검증 기준

- [ ] V1 [integration]: TASK-25 머지 직전 epic root 커밋(`git log --merges` 로 찾은 TASK-25 머지의 첫 부모)과 이 PR head 에서 `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 각각 돌려, 머지 직전에 green 이던 시험이 이 PR head 에서 모두 green 이다. 두 실행의 실패 시험 목록을 PR 본문에 싣는다.
- [ ] V2 [static]: PR 본문에 표를 싣는다: 고친 시험 파일, 시험 이름(TC-ID 앞머리 포함), 바꾼 단언 줄(전·후), 그 TC 가 보는 AC, AC 의 뜻이 그대로인 근거. 고치지 않고 CR 거리로 올린 단언이 있으면 같은 꼴로 따로 적는다.
- [ ] V3 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/**`·`test/acceptance/**` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-26.md` 밖의 경로를 담지 않는다. 같은 diff 에서 `it(`·`test(` 이름 문자열이 바뀐 줄이 0이고 `rg -n "\.skip|\.todo|\.only"` 로 새로 생긴 줄이 0이다. 이 에픽 폴더에서 `rg -n "process\.env\.ENABLED_LOCALES\s*=" test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 가 0줄이고, 이 에픽 밖 시험 파일의 그 대입 줄이 diff 에서 바뀌지 않았다는 확인을 한 줄 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 다른 에픽 시험을 고치는 쓰기 범위는 QA 소유 경로라 엔지니어 task(TASK-25)가 하지 않고 이 task 가 맡는다. TASK-25 PR 은 깨진 시험 목록만 적는다(TASK-16 과 같은 꼴).
- 이 task 는 이 에픽 TC 를 쓰지 않아 `authors` 가 없다(TASK-16 과 같다).
- stack_references: ~/.ai-config/references/test-conventions.md
