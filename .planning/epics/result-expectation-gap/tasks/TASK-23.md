<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: done
epic-key: result-expectation-gap
task-id: TASK-23
deps: [TASK-0m]
kind: scaffold
owner_function: engineer
risk: low
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-24.md
  - .planning/epics/result-expectation-gap/tasks/TASK-25.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-23-1c33b3ba8b01
---

# TASK-23: 폭 1024 이상 배치의 새 모듈 `layout.ts`·`ResultPageFrame.tsx` 를 타입 기본값 스텁으로 두고 `ResultBodyProps.layout` 선택 칸을 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): UXDR-0043 폭 1280 구성과 ADR-0016 2절 「폭 1024 이상 배치」·6절 시그니처(`context/TASK-23.md` 2절). 2026-11-21 S3 재진입이 더했다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-24(QA)가 TC-result-expectation-gap-036 을 import 오류 없이 컴파일해 assertion 으로 실패하는 상태(red-first)로 쓸 수 있도록 ADR-0016 6절 심볼이 먼저 존재한다. 진입 웨이브 스텁(TASK-0a)과 같은 역할이고 TASK-0m 이 이미 done 이라 새 번호로 둔다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일 `apps/web/components/result-layout/layout.ts`: `RESULT_WIDE_BREAKPOINT_PX = 1024`, `RESULT_LAYOUT_WIDTHS`(`{ frameSplit: 1000, frameSingle: 640, columnLeft: 640, columnRight: 320, columnGap: 40, sideMargin: 32 }`)는 값 그대로 둔다. 타입 `PaidSlotState`·`ResultBodyLayout`과 함수 `paidSlotStateOf`·`resultBodyLayout` 은 시그니처만 ADR-0016 6절과 같고 몸체는 타입 기본값이다(`paidSlotStateOf` 는 늘 `null`, `resultBodyLayout` 은 늘 `'single'`). 판정 규칙을 짓지 않는다(TASK-25 몫). `ReportView` 타입은 기존 `ReportView`(ADR-0001) import 이다.
  - 새 파일 `apps/web/components/result-layout/ResultPageFrame.tsx`: ADR-0016 6절 `ResultPageFrameProps`·`ResultPageFrame` 시그니처. 몸체는 `<>{header}{children}{pageEnd}</>` 뿐이다(`data-result-layout`·`data-result-part` 속성과 클래스 없음).
  - `apps/web/components/result-layout/ResultBody.tsx`: `ResultBodyProps` 에 선택 칸 `layout?: ResultBodyLayout` 만 더한다. 받아도 그리지 않는다(`data-result-layout` 은 TASK-25).
- 명시적 제외 (non-goals): 두 함수의 실제 판정, 틀 마크업·속성·클래스, `page.tsx`·`loading.tsx` 연결, Tailwind 토큰, `wide-layout-check.ts`(모두 TASK-25), 시험 파일(`**/acceptance/**` 는 QA 소유). 결과 페이지의 현재 렌더가 바뀌면 안 된다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이 에픽 인수 TC 와 다른 에픽 인수 시험의 결과(모듈을 import 만 할 뿐 페이지가 쓰지 않는다), `ResultBody` 를 부르는 기존 호출과 시험(`layout` 이 선택 칸이다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 지금 `ResultBodyProps` 는 ADR-0016 6절의 `paidSlot` 한 칸이 아니라 ADR-0029 판 칸(`luckDeepEntry`·`guideCard`·`reportArea`·`salesOffNotice`·`rewardCard`·`afterSections`)이다(`context/TASK-23.md` 5절). 그 칸을 바꾸지 않고 `layout?` 만 더한다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `apps/web/components/result-layout/layout.ts`·`ResultPageFrame.tsx`·`ResultBody.tsx` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-23.md` 밖의 경로를 담지 않는다. `ResultBody.tsx` 의 diff 가 `layout?` 한 칸(와 import 한 줄)뿐이다(diff 를 PR 본문에 싣는다).
- [ ] V2 [static]: `rg -n "export" apps/web/components/result-layout/layout.ts apps/web/components/result-layout/ResultPageFrame.tsx` 출력의 export 이름이 `context/TASK-23.md` 2절 6절 블록의 이름(`RESULT_WIDE_BREAKPOINT_PX`·`RESULT_LAYOUT_WIDTHS`·`PaidSlotState`·`ResultBodyLayout`·`paidSlotStateOf`·`resultBodyLayout`·`ResultPageFrameProps`·`ResultPageFrame`)과 글자 그대로 같고, 두 함수가 늘 `null`·`'single'` 을 돌려준다(출력을 PR 본문에 싣는다). `rg -n "ResultPageFrame|result-layout/layout" apps/web --glob '!apps/web/components/result-layout/**'` 가 0줄이다(아직 아무 데서도 쓰지 않는다).
- [ ] V3 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V4 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 통과·실패 시험 목록이 base(epic root)와 같다(스텁이 렌더를 바꾸지 않았다는 확인. 두 목록을 PR 본문에 싣는다).

## N. Notes

- 이 task 는 TC 를 `tested-by` 하지 않는다. 사용자에게 보이는 동작이 없는 스텁이고 TC-result-expectation-gap-036 은 TASK-24 가 쓰고 TASK-25 가 green 으로 만든다. TASK-0a 와 같은 `kind: scaffold` 다.
- 번호 0a 꼴이 아니라 TASK-23 인 까닭: 진입 웨이브(TASK-0a·0b·0d)와 TASK-0m 은 이미 done 이고 다른 `0` 번호는 진입 웨이브로 세지 않으니 쓰지 않는다. TASK-0m 에 다시 들이지 않는다.
- 몸체가 타입 기본값이라 TASK-24 의 TC-036 이 컴파일되고 assertion 으로 실패한다. 함수를 처음부터 맞게 지으면 (가)가 첫 작성에서 green 이 되어 TASK-24 의 red-first 가 약해진다.
- stack_references: ~/.ai-config/stacks/nextjs/ui-guidelines.md
