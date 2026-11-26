<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: done
epic-key: result-expectation-gap
task-id: TASK-30
deps: [TASK-0m, TASK-29]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-result-expectation-gap-004, UX-result-expectation-gap-02]
tested-by: [TC-result-expectation-gap-004, TC-result-expectation-gap-005]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-30.md
  - .planning/epics/result-expectation-gap/context/TASK-29.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-29.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-30-7ce7f8245260
---

# TASK-30: `FoldedSectionList` 가 옛 입력 `sections` 를 받던 갈래를 걷어 입력 꼴을 ADR-0016 6절(`groups` 하나)에 맞춘다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-result-expectation-gap-004(고른 구획만 펼치고 다시 접는다)의 컴포넌트 `FoldedSectionList` 와 ADR-0016 6절 `FoldedSectionListProps { groups }`(원문은 `context/TASK-30.md` 2절). ADR-0016 2절 「처음 펼침」 이 「어긋난 줄이 있으면 그 줄만 고치는 task 를 둔다」 고 했고 S4a 가 찾은 어긋난 줄이 이 갈래 하나다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 접힌 구획 목록이 타입에 적힌 입력 하나로만 그려지고, 묶음 소제목 없는 옛 모양이 운영 번들에 남지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/components/result-layout/FoldedSectionList.tsx` 한 파일과 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-30.md`.
  - `legacySections` 를 읽는 캐스팅 줄과 그 위 주석 두 줄, `legacySections !== undefined` 갈래의 반환을 걷는다(`context/TASK-30.md` 4절의 줄).
  - `allSections` 는 `props.groups` 에서만 만든다.
- 명시적 제외 (non-goals): `renderSection`·`toggle`·`useState` 초깃값·`result_section_open` 이벤트 줄과 마크업·클래스, `section-groups.ts`(처음 펼침 판정), `ResultBody.tsx`, 인수 시험 파일(`test/acceptance/**`·`integration_test/acceptance/**`, QA 소유), 단위 시험의 기대값.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 페이지 서버 렌더 HTML(묶음 렌더 갈래의 마크업이 글자 그대로여야 이 에픽·epic-20261104 의 렌더 골든과 인수 시험이 선다), `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-29(인수 시험 `folded-sections.test.tsx` 가 `groups` 로 부르게 된 뒤여야 한다. 먼저 걷으면 그 시험이 `props.groups` 가 없어 던진다)
- 외부 자원·결정: 착수 때 `rg -n "sections=\{" test/acceptance/result-expectation-gap/folded-sections.test.tsx` 가 0줄이 아니면 TASK-29 가 epic root 에 들지 않은 것이다. 그때는 코드를 고치지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.

## 4. 검증 기준

- [ ] V1 [static]: `rg -n "legacySections|sections\?:" apps/web/components/result-layout/FoldedSectionList.tsx` 가 0줄이다. `rg -n "FoldedSectionList sections=" apps test integration_test -g "*.tsx"` 가 0줄이다. 출력을 PR 본문에 싣는다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/result-expectation-gap/folded-sections.test.tsx` 에서 TC-result-expectation-gap-004·005 가 실행 2·skip 0 으로 통과한다.
- [ ] V3 [unit]: `corepack pnpm test apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx` 가 통과하고 실행 시험 수가 base(epic root)와 같다. 두 수를 PR 본문에 싣는다.
- [ ] V4 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/components/result-layout/FoldedSectionList.tsx` 와 `.planning/epics/result-expectation-gap/impl/TASK-30.md` 밖의 경로를 담지 않는다. 같은 diff 에 더한 줄(`+`)이 `allSections` 를 만드는 한 줄뿐이고 나머지는 지운 줄이다(diff 를 PR 본문에 싣는다).
- [ ] V5 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 통과·실패 시험 목록이 base(epic root)와 같다. 두 목록을 PR 본문에 싣는다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-004·005 는 TASK-29 뒤 이미 green 이다. 이 task 의 `tested-by` 는 걷은 뒤에도 green 인지 본다(옛 갈래가 없어도 시험이 선다는 확인).
- 남은 위험: 옛 갈래에 기대는 호출이 인수 시험 밖 어딘가(스토리·스크립트)에 있으면 V1 둘째 명령이 잡는다. 잡히면 그 호출을 고치지 않고 목록을 PR 본문에 적어 멈춘다(범위 밖 파일).
- stack_references: ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md
