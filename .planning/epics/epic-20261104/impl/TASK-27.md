---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-27
created: 2026-11-15
status: done
---

# TASK-27 구현 문서: 결과 화면 「이 결과 지우기」 에 Key ux.epic_20261104.03.delete_result 를 단다

## 판정 요약

- Key 는 지우기 조작 요소인 `summary` 에 단다. `details` 에 달면 그 요소 글에 접힌 확인 칸 글이 섞여 TC-001 의 글 단언이 맞지 않는다.
- `DeleteReading` 은 궁합 화면도 쓴다. 기존 prop 셋(`readingId`·`locale`·`t`)과 궁합 화면 호출은 그대로 두고 선택 prop `summaryUxKey?: string` 하나만 더했다. 결과 화면 호출만 이 prop 에 Key 값을 넘긴다. 넘기지 않으면 React 가 속성을 그리지 않아 궁합 화면 렌더에는 `data-ux-key` 가 없다.
- Key 값은 결과 화면 `page.tsx` 에 글자 그대로 적었다. 이 에픽의 `epicUxKey("03", …)` 도우미(`components/checkout/ux-key.ts`)를 쓰면 V4 의 `rg "epic_20261104\.03\.delete_result"` 가 결과 화면 경로를 찾지 못한다.
- 자리·보이는 조건(`owner`)·지우는 동작·확인 단계·글·클래스는 바꾸지 않았다. 사용자가 보는 화면은 같다.
- 이 task 는 파일 둘을 몇 줄 고치는 크기라 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 구현했다.

## 1. 바꾼 파일

| 파일 | 바꾼 것 |
|---|---|
| `apps/web/components/DeleteReading.tsx` | 선택 prop `summaryUxKey` 를 더하고 `summary` 의 `data-ux-key` 로 넘김 |
| `apps/web/app/[locale]/result/[id]/page.tsx` | `DeleteReading` 호출에 `summaryUxKey="ux.epic_20261104.03.delete_result"` |
| `apps/web/components/__tests__/delete-reading.test.tsx` | 새 단위 시험 둘: Key 를 넘기면 `summary` 하나에만 붙고 글이 「이 결과 지우기」, 넘기지 않으면 `data-ux-key` 가 없음 |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| 단위 | `apps/web/components/__tests__/delete-reading.test.tsx` | `corepack pnpm test apps/web/components/__tests__/delete-reading.test.tsx` | 2/2 통과. `data-ux-key` 를 임시로 빼면 첫 시험이 `expected to have a length of 1 but got +0` 으로 red(확인 뒤 되돌림) |
| V2 | `integration_test/acceptance/epic-20261104/task5-result.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-001"` | 1 통과 5 건너뜀 |
| V2·V3 | `integration_test/acceptance/epic-20261104/task5-result.test.ts` 와 result-expectation-gap 의 page-creator-only·page-order·page-chunks | 네 경로를 한 번에 이 가지와 epic root(7d7783b2)에서 | 이 가지 11/11 통과. epic root 10 통과 1 실패, 실패는 TC-epic-20261104-001(`P1 만든 브라우저 delete_result 수: expected [] to have a length of 1 but got +0`) 하나. TC-001 밖(002·004·006·008·013)과 V3 다섯 건은 두 판 모두 통과라 새 실패 0 |
| V4 | - | Grep `epic_20261104\.03\.delete_result` (apps/web, `__tests__` 제외), Grep `delete_result` (match 경로) | 앞은 `app/[locale]/result/[id]/page.tsx` 한 줄, 뒤는 0줄 |
| V4 | - | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` | 9줄. 모두 이 PR 이 건드리지 않은 파일이고 바꾼 두 파일 줄은 0줄이라 늘지 않음 |
| V1 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5` |
