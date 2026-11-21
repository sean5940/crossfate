<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: draft
epic-key: result-expectation-gap
task-id: TASK-23
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-23.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-23 폭 1024 이상 배치의 새 모듈 `layout.ts`·`ResultPageFrame.tsx` 를 타입 기본값 스텁으로 두고 `ResultBodyProps.layout` 선택 칸을 더한다

## 판정 요약

- 만드는 것: 새 파일 둘과 기존 파일 한 줄 수정. 사용자에게 보이는 변화는 없다. 바꿀 파일이 셋이라 작은 변경 예외로 impl-plan·impl-worker subagent 없이 이 세션이 직접 구현했다.
- 지금 판정할 것: 없다. 시그니처는 `context/TASK-23.md` 2절 6절 블록과 글자 그대로 같다.
- 남은 위험: `context/TASK-23.md` 5절이 적은 대로 `sales_off`·`reward_card` 자리는 `viewKind` 가 `unchanged` 라 뒤 task 에서 `offer`(두 단)가 된다. 이 task 는 판정을 짓지 않으니 닿지 않는다. TASK-25 가 판정을 채울 때 본다.

## 1. 가정·전제

- A1: `ReportView` 는 `apps/web/server/open-step/report-view.ts` 의 기존 타입이다(ADR-0001). `import type` 으로만 받아 런타임 의존을 만들지 않는다.
- A2: 몸체는 타입 기본값이다. `paidSlotStateOf` 는 늘 `null`, `resultBodyLayout` 은 늘 `'single'` 이다. 미사용 인자는 `void` 로 눌러 lint 를 지킨다.
- A3: `ResultPageFrame` 은 `<>{header}{children}{pageEnd}</>` 뿐이다. `layout` 은 prop 타입에만 있고 몸체에서 받지 않는다.
- A4: `ResultBody` 는 `layout?` 을 타입에만 더하고 구조 분해하지 않는다. 그리지 않는다.
- A5: 어느 곳도 새 모듈을 import 하지 않는다(`page.tsx`·`loading.tsx` 연결은 TASK-25).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `apps/web/components/result-layout/layout.ts` | 신규 | 상수 둘, 타입 둘, 함수 둘(스텁) |
| `apps/web/components/result-layout/ResultPageFrame.tsx` | 신규 | `ResultPageFrameProps`·`ResultPageFrame`(스텁) |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | `layout?: ResultBodyLayout` 한 칸과 type import 한 줄 |

## 3. Commit 로드맵

| batch | 내용 |
|---|---|
| 1 | 위 세 파일과 이 문서를 한 커밋으로 둔다 |

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | `git diff --name-only origin/epic/result-expectation-gap...HEAD` 와 `ResultBody.tsx` diff |
| V2 | `export` 이름 나열과 `ResultPageFrame`·`result-layout/layout` 사용처 0줄 확인 |
| V3 | `gate_verify.sh` 래퍼 |
| V4 | 인수 시험 목록을 base 와 head 에서 받아 견준다 |

## 6. 자가검증 기록

이 task 는 시험을 새로 쓰지 않는다. 스텁이라 보일 동작이 없다.

| V | 결과 |
|---|---|
| V1 | 바뀐 경로는 `layout.ts`·`ResultPageFrame.tsx`·`ResultBody.tsx` 와 이 문서뿐이다. `ResultBody.tsx` diff 는 type import 한 줄과 `layout?: ResultBodyLayout` 한 칸이다. |
| V2 | `layout.ts` 의 export 는 `RESULT_WIDE_BREAKPOINT_PX`·`RESULT_LAYOUT_WIDTHS`·`PaidSlotState`·`ResultBodyLayout`·`paidSlotStateOf`·`resultBodyLayout` 이고 `ResultPageFrame.tsx` 는 `ResultPageFrameProps`·`ResultPageFrame` 이다. `apps/web/app` 에서 두 모듈을 쓰는 줄은 0이다. 두 함수는 늘 `null`·`'single'` 이다. |
| V3 | `gate_verify.sh --base origin/epic/result-expectation-gap` 이 `GATE_VERIFY_RESULT=green checks=5` 를 냈다. 첫 실행은 테스트 단계에서 시간 한도를 넘겨 끊겼다. 같은 테스트 명령을 직접 돌리면 종료 코드 0 이었고 래퍼 재실행도 green 이었다. 부하 때문에 느렸던 것으로 본다. |
| V4 | 끝까지 돌리지 못했다. `corepack pnpm test test/acceptance integration_test/acceptance` 를 head 에서 돌렸으나 시간 한도(40분)로 끊겼고 요약 줄이 없다. 끊기기 전에 본 실패는 `epic-20261116-i2/regression.test.ts` 한 건이고 시험 안 한도 900초 초과다. base 에서 같은 시험을 따로 돌려 견주지 못했다. 반증 근거: 이 PR 이 바꾼 `ResultBody.tsx` 는 type import 와 선택 칸뿐이라 컴파일하면 사라지고 새 모듈 둘은 어디서도 import 하지 않는다. 런타임 동작이 같아서 그 시험이 이번 변경 때문에 깨졌다고 볼 근거가 없다. |
