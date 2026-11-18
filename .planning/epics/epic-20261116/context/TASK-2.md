# context/TASK-2 — 워커가 읽는 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. TASK-2 는 TASK-1 과 같은 일을 `TYPE_KEYS` 뒤 16개 유형 가운데 나눌 수 있는 대유형에 한다. 따르는 요구·쓰는 규칙·TC 원문(TC-epic-20261116-004)은 `context/TASK-1.md` 1·2·3절이고 ADR-0039 2.3 사본은 `context/TASK-0a.md` 2절, 6절 시그니처와 자료 파일 배치는 같은 파일 6절·7절 7 이다.

| 원본(Product) | git blob |
|---|---|
| decisions/adr/0039-subtype-sentences.md | 32fc59f8afa0af46d709dbc99330e1ad1658cc24 |
| epics/epic-20261116/test-plan.md | 77d38e9c67819627d1de680c9d684fa04fa77817 |
| epics/epic-20261116/prd.md | ee4125b44739c64d50a55c223e6902ef77214e9b |
| decisions/uxdr/0031-subtype-copy-in-place.md | 20241e1bb23ba379ea2493a055b56e7df76771ce |

해시는 S4a 입력 매니페스트(2026-11-19 재계획)의 값이다.

## 1. 이 task 의 유형 (S4a 가 Source `packages/axes/src/keys.ts` 에서 본 `TYPE_KEYS` 뒤 16개)

`축적-순환-속전-확장-만기`, `축적-순환-속전-확장-조기`, `축적-순환-속전-심화-만기`, `축적-순환-속전-심화-조기`, `축적-순환-만전-확장-만기`, `축적-순환-만전-확장-조기`, `축적-순환-만전-심화-만기`, `축적-순환-만전-심화-조기`, `축적-축적-속전-확장-만기`, `축적-축적-속전-확장-조기`, `축적-축적-속전-심화-만기`, `축적-축적-속전-심화-조기`, `축적-축적-만전-확장-만기`, `축적-축적-만전-확장-조기`, `축적-축적-만전-심화-만기`, `축적-축적-만전-심화-조기`.

이 가운데 `SUBTYPE_SPEC` 칸이 `null` 인 유형(나눌 수 없는 대유형)에는 문장을 쓰지 않는다. 앞 판 셈으로는 `축적-순환-만전-심화-조기`·`축적-축적-속전-심화-조기` 둘이라 쓰는 유형은 14개다. 정본은 `SUBTYPE_SPEC` 과 TASK-0a 확인 기록의 `undivided` 다.

첫 칸이 모두 `축적`(영역 A 음수 쪽)이라 성격 묶음은 `domains.json` 의 `copy.A.negative` 큰 성향을 잇는다. 둘째 칸이 `순환` 이면 `copy.B.positive`, `축적` 이면 `copy.B.negative` 의 큰 성향을 재물 묶음이 잇는다. 나눌 수 없는 두 유형의 결과는 `copy.A.negative` 성격 문장과 `copy.B.positive`·`copy.B.negative` 재물 문장을 그대로 보이므로 그 문장과 정규화 뒤 같은 세부형 문장을 쓰면 `subtypeSentenceOverlaps()` 에 `against: 'shared'` 로 걸린다.

TASK-1 의 유형은 `TYPE_KEYS` 앞 16개(첫 칸이 모두 `발산`, `copy.A.positive`) 가운데 나눌 수 있는 대유형이다.

## 2. 고치는 파일

`packages/narrate/src/subtypes/data/types-17-32.ts` 와 이 반쪽의 단위 시험 `packages/narrate/src/__tests__/subtype-sentences-17-32.test.ts` 뿐이다. `types-01-16.ts` 는 TASK-1 몫이라 고치지 않는다.
