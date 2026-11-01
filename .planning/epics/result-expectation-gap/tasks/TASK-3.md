<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: todo
epic-key: result-expectation-gap
task-id: TASK-3
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-result-expectation-gap-004, REQ-result-expectation-gap-005, REQ-result-expectation-gap-016, UX-result-expectation-gap-02]
tested-by: [TC-result-expectation-gap-004, TC-result-expectation-gap-005, TC-result-expectation-gap-023]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 접힌 구획 목록과 불러오는 중 표시를 클라이언트 컴포넌트로 짓고 결과 화면 새 문구를 문구 파일에 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 접힘 구현·불러오는 중·문구, UXDR-0015, brief.md 5.1 loading·5.2(UX-result-expectation-gap-02). REQ-result-expectation-gap-004(고른 구획만 펼침), 005(오프라인 펼침), 016(불러오는 중에 유형 이름 없음).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구획 제목을 누르면 그 구획만 서버 요청 없이 펼치고 다시 누르면 접힌다. 결과를 기다리는 동안 유형 이름·그림 없이 불러오는 중 표시만 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/FoldedSectionList.tsx`: 구획마다 `button[aria-expanded][aria-controls]`(높이 48px 이상, 오른쪽 장식 화살표)과 `div[id][hidden]` 본문. 펼침은 `useState` 만이고 `fetch`·라우터·서버 액션을 부르지 않는다. 처음은 모두 접힘이고 기억하지 않는다. 초점은 누른 제목 버튼에 둔다. 구획 사이는 가는 줄.
  - `ResultLoadingIndicator.tsx` 와 `apps/web/app/[locale]/result/[id]/loading.tsx`: 진행 표시와 `loading` 문구가 `role="status"`, 그 아래 회색 자리표시(운세 요약 칸·유료 안내 칸·구획 줄 셋)뿐이다. `loading.tsx` 는 인자 없이 `<ResultLoadingIndicator />` 만 그리고 로캘은 `useParams()` 로 읽는다. 지금 `loading.tsx` 가 유형 이름·그림을 담으면 걷는다.
  - `messages.ts` 의 `RESULT_LAYOUT_MESSAGES_KO`·`_EN` 값(`context/TASK-0a.md` 2.1 6절 주석)과 `getResultLayoutMessages`. 문구는 기존 문구 파일(`apps/web/i18n/<locale>/ui.json` 이나 TASK-0a 대응표가 정한 파일)에 키 `resultLayout.*` 로 두고 getter 가 읽는다. ko·en 은 값이 있고 한쪽 값으로 대신 채우지 않는다. 켠 다른 로캘의 값은 INDEX N절 상류 확인 요청 2 의 답을 따른다.
  - 모든 요소에 `resultUxKey` 로 만든 `data-ux-key` 를 단다. 디자인 값은 UXDR-0015 와 `~/.ai-config/references/ui-quality.md` 1절(포커스 표시, 대상 크기, 동작 줄이기)을 따른다.
- 명시적 제외 (non-goals): 결과 페이지 조립과 접힌 구획에 넣을 본문 만들기(TASK-5), 반응 항목(TASK-4).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 페이지 지금 렌더(이 task 는 페이지에 끼우지 않는다), 다른 페이지가 쓰는 `ui.json` 키.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 켠 로캘이 ko·en 밖에도 있으면 그 로캘 문구 값을 어떻게 둘지(INDEX N절 상류 확인 요청 2). 답 전에는 ko·en 값만 두고 다른 로캘은 기존 로캘 대체 규칙 그대로 두며 PR 본문에 적는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-004·005·023 이 통과한다.
- [ ] V2 [static]: `rg -n "fetch\(|useRouter|router\.|'use server'" apps/web/components/result-layout/FoldedSectionList.tsx` 결과가 0줄이다. `loading.tsx` 의 import 가 `ResultLoadingIndicator` 하나다.
- [ ] V3 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. 375px·1280px 폭, 키보드만(Tab·Enter·Space), 동작 줄이기에서 접힘 목록과 불러오는 중 표시를 띄워 본 결과(가로 넘침 없음, 포커스 늘 보임)를 PR 본문에 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
