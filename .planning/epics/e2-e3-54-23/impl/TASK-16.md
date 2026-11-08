<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-08
last-reviewed: 2026-11-08
status: draft
epic-key: e2-e3-54-23
task-id: TASK-16
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-16.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-16.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-16 결과 화면 유형 이름의 앞말을 기준 시각을 읽지 않는 갈림 수로 정한다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것:
  - `packages/narrate/src/typeNames.ts`: `TYPE_NAME_PREFIXES` 를 언어 묶음 `types.mixedPrefixes`(ko·en)로 채운다. `typeNamePrefix`·`shownTypeName` 을 지금 고르는 식(`mixedPrefixes[n % 길이]`)과 잇는 꼴(`types.mixedName`) 그대로 구현한다. 기존 `typeNameFor` 도 같은 내부 함수 두 개(`prefixOf`·`joinPrefix`)를 쓰게 바꿔 앞말 구현을 하나로 둔다.
  - `packages/axes/src/splits.ts`: `splitCountOf(input) = crossRead(computeBirthReadings(input)).splits.length`. 유형 키를 정하는 `computeAxes` 와 같은 출생 읽기다.
  - `packages/narrate/src/profile.ts`: `buildProfile` 에 넷째 인자 `typeNameSplitCount`(기본값 `cross.splits.length`)를 더해 유형 이름 앞말과 유형 줄(`typeLine`·`typeLineMixed`)을 그 값으로 고른다. 다른 문장 고르기는 `cross` 그대로다.
  - `apps/web/server/result-view/result-reading.ts`: 결과 읽기가 `buildProfile(cross, undefined, locale, splitCountOf(input))` 를 부른다. 그래서 화면 `type_name` 이 그리는 `typeBlock.name` 은 `shownTypeName(typeKey, splitCountOf(input), locale)` 과 같은 값이다. `ResultReading` 에 칸을 더하지 않았다.
  - `apps/web/test-support/timing-sample.ts`: `typeSnapshot.shownTypeName` 을 결과 읽기의 `typeBlock.name` 에서 읽는다. `countTypeChanges` 는 `typeKey` 나 `shownTypeName` 이 하나라도 다르면 id 를 모은다. `yearCalendarSnapshot` 을 ADR-0026 6절 주석대로 채운다(`kstWeekKey`·`computeWeeklyBasis`·`weeklyLine` 은 server-only 가 아니라 값으로 가져오고 `FortunePair` 만 타입으로 가져온다).
  - `packages/narrate/src/__tests__/timing.test.ts`: 앞말 글과 앞말을 붙인 이름 전부의 현재 국면 낱말 검사, 갈림 수 경계 앞뒤의 `shownTypeName`·`typeNamePrefix`, `typeNameFor` 와의 일치를 단위 시험으로 더했다.
- 지금 판정할 것: 없다. task·ADR 과 다르게 가는 결정이 없다.
- 확인한 것:
  - 결과 화면에서 앞말을 따로 붙이는 컴포넌트는 없다. `ResultBody.tsx` 는 `model.typeBlock.name` 을 그대로 그린다. 유형 페이지·OG·궁합은 `buildProfile` 을 넷째 인자 없이 불러 지금 규칙 그대로다.
  - 두 셈이 다른 판정: epic root 의 결과 읽기 갈림 수(`crossRead(computeAll(input, referenceTime))`)와 `splitCountOf` 를 604명 × 세 기준 시각(1,812건)에서 견주면 한쪽에만 있는 갈림 축이 0개이고 앞말이 달라진 경우도 0건이다. TASK-11 뒤 E2·E3 를 포함한 모든 축 판정이 기준 시각을 읽지 않아 지금은 두 셈이 같은 값을 낸다. `splitCountOf` 는 이것을 구조로 못박는다(기준 시각 인자가 없다).
  - 바꾸기 전 결과 덤프(`test/acceptance/e2-e3-54-23/__golden__/legacy-results.json`, main `7734b7f6` 판, 20행)와 견주면 앞말이 바뀐 행은 8/20 이다(legacy-05·09·11·12·14·17·19·20). 이 행들도 epic root 의 2026-09-06 갈림 수와 `splitCountOf` 는 같다. 차이는 이 PR 이 아니라 앞선 E2·E3 재정의(TASK-11)로 갈림 수가 바뀐 데서 왔다.
  - ADR-0019 `selection-base.json` 은 다시 뽑지 않았다. `dumpSelection` 은 문장 출처·판정만 담고 유형 이름·유형 줄을 담지 않는다(`apps/web/server/results/selection-snapshot.ts`).
- 남은 위험: 없음. 앞말 문장·잇는 꼴·`TYPE_NAME_PREFIX_MIN_SPLITS` 값은 바꾸지 않았다. ko·en 앞말 여섯 개는 현재 국면 낱말에 걸리지 않아 다시 쓰지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: `buildProfile` 의 새 인자는 선택 인자로 둔다. 결과 읽기 밖 호출자(궁합·OG·문장 시험)는 지금 값을 그대로 쓴다(task 2절 「유형 페이지·OG·궁합이 `typeNameFor` 로 앞말을 붙이는지는 지금 그대로」).
- A2: `yearCalendarSnapshot` 은 ADR 시그니처대로 `AppLocale` 을 받지만 `yearFortuneText` 가 ko·en 만 받아 그 밖 언어는 던진다. 시험은 ko·en 만 넘긴다.
- A3: `splits.ts` 는 `./index` 의 `crossRead` 를 가져온다. `index.ts` 가 `export * from "./splits"` 를 해서 모듈 순환이 생기지만 함수 선언을 부를 때만 쓰므로 초기화 순서에 기대지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `packages/narrate/src/typeNames.ts` | 수정 | 앞말 상수·함수 구현, `typeNameFor` 를 같은 구현으로 | ADR 2.11·6절 |
| `packages/axes/src/splits.ts` | 수정 | `splitCountOf` 구현 | ADR 2.11, context TASK-14 6절 |
| `packages/narrate/src/profile.ts` | 수정 | 유형 이름·유형 줄 갈림 수 인자 | task 2절 |
| `apps/web/server/result-view/result-reading.ts` | 수정 | 결과 읽기가 `splitCountOf(input)` 을 넘김 | ADR-0027 6절 주석 |
| `apps/web/test-support/timing-sample.ts` | 수정 | `shownTypeName`·`countTypeChanges`·`yearCalendarSnapshot` | ADR 6절 |
| `packages/narrate/src/__tests__/timing.test.ts` | 수정 | 앞말 낱말 검사·경계 시험 | AC-014 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞말·갈림 수·결과 읽기·시험 도움 모듈 | 위 여섯 파일, 이 문서 | V1~V5 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 이 에픽 인수 시험 TC-001·009·015·033 | 통과, P7 id, 앞말 표본 인원 줄 |
| V2 | 1 | golden | TC-012 | 통과 |
| V3 | 1 | static | 래퍼 전체 게이트 | `GATE_VERIFY_RESULT=green` |
| V4 | 1 | static | `splits.ts` 시각 읽기 검색, `mixedPrefixes` 검색 | 0줄, `typeNames.ts` 뿐 |
| V5 | 1 | integration | base 와 PR 인수 시험 JSON 리포트를 시험 이름으로 견줌 | base 통과 시험 중 PR 에서 실패한 것 0 |

## 5. 리스크·트레이드오프

- `buildProfile` 에 인자를 더하는 대신 결과 읽기에서 `typeBlock.name` 만 `shownTypeName` 으로 덮어쓰는 길도 있었다. 그러면 유형 줄(`typeLine`)이 다른 갈림 수를 보게 돼 task 2절 「유형 줄도 같은 갈림 수」를 못 지킨다. 인자를 더했다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `task2-type-stability`·`task2-deploy-precondition`·`task4-reference-time`·`task3-current-phase-words` 4파일 8건 통과. 출력 `P7 s001 1950-02-06`, `TC-e2-e3-54-23-033 앞말이 붙는 표본 인원 424/604`<br>V2 충족 · golden `test/acceptance/e2-e3-54-23/task4-golden.test.tsx` TC-012 통과<br>V3 충족 · static 래퍼 전체 게이트 `GATE_VERIFY_RESULT=green`(셋째 회차. 첫 회차 typecheck 실패는 `yearCalendarSnapshot` 의 로캘 좁히기로 고쳤고 둘째 회차의 `offer-area-pages.test.tsx` 1건은 `Unexpected end of JSON input` 간헐 실패라 단독 재실행 green 뒤 전체 재실행 green). 리뷰 반영(주석·단위 시험만 고침) 뒤 넷째 회차도 green. `selection-base.json` 은 다시 뽑지 않았다(유형 이름을 담지 않는다)<br>V4 충족 · static `splits.ts` 에서 `referenceTime\|new Date\|Date.now\|computeAll` 0줄, `mixedPrefixes` 는 `packages/narrate/src/typeNames.ts` 102·106·107·113행뿐. 덤프 대비 앞말이 바뀐 행 8/20, epic root 대비 0/20<br>V5 충족 · integration base(epic root `1fbe4bbe`, 별도 worktree)는 918건 중 898 통과·20 실패, PR 은 903 통과·15 실패. PR 실패 15건은 모두 base 실패 이름이고 새로 통과한 것은 TC-001·009·012·015·033 | `buildProfile` 의 앱 쪽 호출자 여섯 곳 가운데 결과 읽기 한 곳만 넷째 인자를 넘긴다. 나머지(궁합 페이지·궁합 OG·결과 OG·`match-paid-items-source`·`report-content-source`)와 시험·골든 추출 스크립트는 기본값이라 동작이 같다. 결과 OG 는 화면과 다른 갈림 수 출처(`computeAll`)를 쓰지만 지금 두 셈은 1,812건에서 같다(OG 규칙은 task 범위 밖). `typeNameFor` 호출자는 `profile.ts` 와 인수 골든 추출 스크립트뿐이고 결과 값이 같다(단위 시험이 갈림 5~19 전부에서 `shownTypeName` 과 같은지 본다) | 돌림. 스텁(epic root)에서 TC-001·009·012·015·033 이 실패하고 이 PR 에서 통과하는 것을 V5 의 두 리포트로 확인했다. 새 단위 시험은 스텁 판에서 따로 돌려 보지 않았다(인수 시험 다섯이 같은 함수의 빨간불을 이미 보였다) | 테스트: `packages/narrate/src/__tests__/timing.test.ts` — 「유형 이름 앞말이 두 언어 판 모두 있고 현재 국면 낱말이 없으며 앞말을 붙인 이름에도 없다」, 「갈림 수가 기준보다 적으면 앞말 없이 유형 이름 그대로다」, 「갈림 수가 기준 이상이면 앞말 목록에서 고른 앞말을 유형 이름 앞에 띄어 붙이고 기존 typeNameFor 와 같다」, 「앞말은 갈림 수를 앞말 개수로 나눈 나머지 자리의 것이고 한국어 갈림 5 는 「그때그때 다른」 이다」(ko·en 앞말 순서를 글자로 적어 `n % 개수` 식을 고정)<br>테스트 이름: 새 제목 4개<br>케이스 판단: 경계 앞(0~4)·경계 뒤(5~19)·낱말 검사·고르는 식 고정<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 덤프 대비 앞말 변화 8/20 은 ADR-0026 3절 Risks 둘째 줄이 「N절에 적는다」 고 한 값이다. Product 는 이 워커가 쓰지 못하므로 PR 본문과 이 문서에 적었다.
