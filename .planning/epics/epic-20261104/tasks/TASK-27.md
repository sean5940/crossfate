<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261104
task-id: TASK-27
deps: [TASK-0m, TASK-26]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-epic-20261104-001, UX-epic-20261104-03]
tested-by: [TC-epic-20261104-001]
decided-by: [ADR-0029, UXDR-0022]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-27.md
  - .planning/epics/epic-20261104/context/TASK-26.md
  - .planning/epics/epic-20261104/context/TASK-5.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-26.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-27-7b99525407e0
---

# TASK-27: 결과 화면의 「이 결과 지우기」 조작에 Key ux.epic_20261104.03.delete_result 를 단다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.1 결과 본문 밖 뒤쪽 문단과 6절 `NextActions` 뒤 주석(2026-11-14 판), UX-epic-20261104-03 default·creator-end 절과 Key 레지스트리 `03.delete_result` 행. 원문 사본은 `context/TASK-27.md` 2·3절이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 만든 브라우저의 결과 화면 맨 끝 「이 결과 지우기」 가 레지스트리 Key 를 갖고, TC-epic-20261104-001 이 그 Key 로 결과 화면 덩어리 순서의 마지막 자리를 확인한다. 사용자가 보는 화면·동작은 바뀌지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `apps/web/components/DeleteReading.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx`(449줄 `DeleteReading` 호출).
  - Key 는 지우기 조작 요소, 곧 `summary`(글 「이 결과 지우기」)에 단다. `details` 나 감싸는 `div` 에 달면 그 요소 글에 접힌 확인 칸 글이 섞여 TC-001 의 「그 글이 「이 결과 지우기」」 단언을 맞출 수 없다.
  - `DeleteReading` 은 궁합 화면(`apps/web/app/[locale]/match/[id]/page.tsx` 221줄)도 쓴다. 이 Key 는 결과 화면(UX 03) 것이라 궁합 화면 렌더에는 나오지 않아야 한다. ADR-0029 6절은 「export·props 그대로」 라 적었으므로 기존 세 prop 은 그대로 두고, Key 를 결과 화면에만 다는 데 필요하면 선택 prop 하나(예: `summaryUxKey?: string`)만 더한다. 궁합 화면 호출은 고치지 않는다. 고른 방법을 PR 본문에 적는다.
  - 자리는 이미 맞다(다음 행동 덩어리 뒤, `result_body` 밖 맨 끝, 만든 브라우저에만). 자리·보이는 조건·지우는 동작·확인 단계·글·클래스는 바꾸지 않는다. 주 버튼 클래스(`PRIMARY_BUTTON_CLASS`)를 쓰지 않는다.
- 명시적 제외 (non-goals): 문구 사전(`apps/web/i18n/**`, 「이 결과 지우기」 글은 그대로), 다음 행동 덩어리·공유 상자(TASK-23), 결제 화면(TASK-1·22), 시험 파일(QA 소유), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 지우기 서버 액션 `deleteMyReading`, 궁합 화면의 지우기 칸, 다른 브라우저에서 지우기 칸이 없는 것, TC-002(결과 화면 `h1` 하나)·TC-008(다음 행동 주 버튼 하나), 앞 에픽 결과 화면 시험(`integration_test/acceptance/result-expectation-gap/page-creator-only`·`page-order`·`page-chunks`).

## 3. 의존성

- 선행 task: TASK-0m, TASK-26(TC-001 을 `DELETE_KEY` 로 찾게 고친 시험)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-001"` 에서 TC-epic-20261104-001 이 통과한다. 같은 파일을 이름 거르기 없이 돌려 TC-001 밖 TC 의 통과·실패가 epic root 와 같은지 PR 본문에 적는다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-creator-only integration_test/acceptance/result-expectation-gap/page-order integration_test/acceptance/result-expectation-gap/page-chunks` 를 이 PR 과 epic root 에서 돌려 실패한 시험 이름 집합이 같다(새 실패 0). 두 결과를 PR 본문에 적는다.
- [ ] V4 [static]: `rg -n "epic_20261104\.03\.delete_result" apps/web --glob '!**/__tests__/**'` 가 결과 화면 경로나 `DeleteReading.tsx` 만 내고 `rg -n "delete_result" "apps/web/app/[locale]/match"` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에 이 PR 이 바꾼 파일 줄이 epic root 보다 늘지 않는다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 궁합 화면에 이 Key 가 나오지 않는지는 V4 의 정적 검사로 본다. 선택 prop 을 더했으면 궁합 화면 렌더에 `data-ux-key="ux.epic_20261104.03.delete_result"` 가 없는 단위 시험을 `apps/web/components/__tests__/` 에 둘 수 있다(엔지니어 소유 비인수 시험).
- TASK-6(통합 흐름, todo)은 이 task 에 기대지 않는다. 6 의 TC(030·031·043~046)는 지우기 요소의 Key 를 보지 않는다.
- 남은 위험: TASK-1 PR #520 이 결과 화면 `page.tsx` 를 고쳤다면 base 충돌이 난다. 하네스 base 충돌 되돌림 경로가 다룬다.
