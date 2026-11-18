# context/TASK-2 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. TASK-2 는 TASK-1 과 같은 일을 `TYPE_KEYS` 뒤 16개 유형에 한다. 따르는 요구·쓰는 규칙·TC 원문(TC-epic-20261116-004)은 `context/TASK-1.md` 1·2·3절이고 ADR-0039 2.3 사본은 `context/TASK-0a.md` 2절, 6절 시그니처와 자료 파일 배치는 같은 파일 6절·7절 6 이다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0039-subtype-sentences.md | 89b1831ed8428c14685b567b975085d9b12d5647 |
| epics/epic-20261116/test-plan.md | 38eea3a66c817c16618f5b7ea928cde2a241072a |
| epics/epic-20261116/prd.md | 546e78de340de599b021ee454e2bfc46933f7a49 |
| decisions/uxdr/0031-subtype-copy-in-place.md | 5b94a85f97327374804d7d4fc7dcc4b9b51c47ba |

## 1. 이 task 의 유형 (S4a 가 Source `packages/axes/src/keys.ts` 에서 본 `TYPE_KEYS` 뒤 16개)

`축적-순환-속전-확장-만기`, `축적-순환-속전-확장-조기`, `축적-순환-속전-심화-만기`, `축적-순환-속전-심화-조기`, `축적-순환-만전-확장-만기`, `축적-순환-만전-확장-조기`, `축적-순환-만전-심화-만기`, `축적-순환-만전-심화-조기`, `축적-축적-속전-확장-만기`, `축적-축적-속전-확장-조기`, `축적-축적-속전-심화-만기`, `축적-축적-속전-심화-조기`, `축적-축적-만전-확장-만기`, `축적-축적-만전-확장-조기`, `축적-축적-만전-심화-만기`, `축적-축적-만전-심화-조기`.

첫 칸이 모두 `축적`(영역 A 음수 쪽)이라 성격 묶음은 `domains.json` 의 `copy.A.negative` 큰 성향을 잇는다. 둘째 칸이 `순환` 이면 `copy.B.positive`, `축적` 이면 `copy.B.negative` 의 큰 성향을 재물 묶음이 잇는다.

TASK-1 의 유형은 `TYPE_KEYS` 앞 16개(첫 칸이 모두 `발산`, `copy.A.positive`)다.

## 2. 고치는 파일

`packages/narrate/src/subtypes/data/types-17-32.ts` 와 이 반쪽의 단위 시험 `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` 뿐이다. `types-01-16.ts` 는 TASK-1 몫이라 고치지 않는다.
