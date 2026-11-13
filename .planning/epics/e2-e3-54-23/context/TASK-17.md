# context TASK-17 — TASK-5 사본과의 차이

S4b 워커는 Product 저장소를 읽지 못한다. TASK-17 은 dropped 된 TASK-5 를 대신하므로 설계·TC 원문은 `context/TASK-5.md` 를 그대로 읽는다. 이 파일은 그 사본 가운데 새 판에서 바뀐 곳과 바뀌지 않은 곳만 적는다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | 31054c6c314e17f3db0144ddbb12459267f0c0dd | 2절 |
| decisions/adr/0026-birth-only-timing-axes.md | f2c326d518d77e9ed613e6e786a653363521d5d1 | 2절 |
| epics/e2-e3-54-23/test-plan.md | b9e9a7678203faa91558f184a1b60d7ff615e970 | 3절 |

2026-11-07 S4a 재계획에서 새로 썼다.

## 2. 설계 원문의 차이

- ADR-0027 이 판은 6절 `ResultReading` 에 주석 한 줄만 더했다(원문은 `context/TASK-14.md` 5절 끝). 「기존 유형 이름 칸(화면 type_name 이 그리는 글)은 ADR-0026 shownTypeName(typeKey, splitCountOf(input), locale) 값이다(앞말 포함, ADR-0026 2.11). 칸을 새로 더하지 않는다」. 2.1~2.3·2.7 은 `context/TASK-5.md` 2·5절 발췌와 글자가 같다.
- ADR-0026 2.7 은 `context/TASK-5.md` 3절 발췌와 글자가 같다. 새로 닿는 것은 2.11 다섯째 줄 하나다(원문 `context/TASK-14.md` 4절): 「결과 읽기(ADR-0016 `buildResultReading`)는 화면 `type_name` 에 `shownTypeName` 을 그대로 그린다. 앞말을 화면 컴포넌트 안에서 따로 붙이는 곳이 있으면 이 함수 하나로 모은다. 유형 페이지·OG 이미지·궁합 결과가 앞말을 붙이는지는 지금 규칙 그대로이고 이 에픽이 바꾸지 않는다.」 이 일은 TASK-16 이 하고 이 task 는 그 칸을 그대로 둔다.

## 3. TC 원문의 차이

| TC | 원문 자리 | 앞 판과의 차이 |
|---|---|---|
| TC-e2-e3-54-23-014 | `context/TASK-5.md` 4절 | 없음 |
| TC-e2-e3-54-23-016 | `context/TASK-5.md` 4절 | 없음 |
| TC-e2-e3-54-23-020 | `context/TASK-15.md` 3절 | `TYPE_NAME_KEY` 기대값이 `shownTypeName(computeAxes(input).typeKey, splitCountOf(input), 'ko')`(앞말 포함), 동작에 `splitCountOf(input)` 계산과 1절 「화면 유형 이름」 머리 단언이 더해졌다 |
| TC-e2-e3-54-23-021 | `context/TASK-15.md` 3절 | 같은 렌더의 `TYPE_NAME_KEY` 글이 `shownTypeName(reading.typeKey, splitCountOf(input), locale)` 과 같다는 단언과 머리 단언이 더해졌다 |
| TC-e2-e3-54-23-024 | `context/TASK-5.md` 4절 | 없음 |

`context/TASK-5.md` 4절의 TC-020·021 글은 앞 판이라 `context/TASK-15.md` 3절을 따른다. 「화면 유형 이름」 공통 규칙은 `context/TASK-15.md` 2절이다.
