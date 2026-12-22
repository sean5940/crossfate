<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-fix
task-id: TASK-2
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/tasks/TASK-2.md
  - .planning/epics/reading-accuracy-fix/context/TASK-2.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 앞 에픽 인수 시험 기대값 맞추기와 통합 흐름 확인

## 판정 요약

- 만드는 것: 고친 계산에 맞춘 앞 에픽 인수 시험 기대값과 다시 뽑은 렌더 골든 42개.
- 지금 판정할 것: V1 은 충족하지 못했다. 인수 시험 전체에서 75건이 실패한다. 이 가운데 68건은 에픽 시작 커밋 `1d9abb11` 에서도 실패한다.
- 남은 위험: 7건은 고친 계산 때문에 새로 실패한다. 이 시험들이 읽는 기준 파일이 `apps/web/test-support/__fixtures__` 에 있어 이 task 가 고칠 수 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 기준 파일 `subtype-regression-base.json`·`share-image-baseline.json`·`legacy-subtype-results.json` 이 옛 판정을 담고 있다 | 제품 코드 담당 | 다시 뽑기를 정하고 새 값으로 바꾼다. 다시 쓰기 가드(ADR-0019)가 있고 공유 그림은 고정 Docker 이미지가 필요하다 |
| 에픽 시작 전부터 실패하던 앞 에픽 시험 68건 | 에픽 담당 | 이 에픽에서 고칠지 따로 다룰지 정한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 기대값 | V1 미충족 · 실패 85건에서 75건으로 줄었고 건너뜀은 28건 그대로다<br>V3 충족 · diff 없음 | 해당 없음(시험만 고침) | 고치기 전 실패를 확인했다 | 테스트: `integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts`, `integration_test/acceptance/e2-e3-54-23/task5-timing-block.test.ts`, `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts`, `test/acceptance/epic-20261104/task4-selection-golden.test.ts`, `test/acceptance/epic-20261115-i2/regression.test.ts` |
| 2 렌더 골든 | V2 충족 · 출처 표는 PR 본문 | 해당 없음 | 고치기 전 실패를 확인했다 | 테스트: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `test/acceptance/seo-geo-aeo/golden-body-text.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` |

V4~V6 결과는 PR 확인 기록에 적는다.

## N. Notes

- 새로 실패하는 7건: `TC-epic-20261116-002`·`006`·`007` 과 같은 에픽의 시험 환경 1건, `TC-epic-20261116-i2-001`·`007`, `TC-epic-20261116-i3-005`.
- 전부터 실패하던 68건 가운데 65건은 실패 이유가 `1d9abb11` 과 같다. `TC-epic-20261116-004`, `TC-epic-20261116-i2-006`, `TC-epic-20261116-i3-003` 은 더 앞의 단언에서 멈춘다. 옛 기준 파일에 새 표본이 없기 때문이다. 기준 파일을 다시 뽑을 때 이 3건도 함께 본다.
- 시험 쪽에 새 기준 파일을 두면 구현이 낸 값을 구현과 견주게 된다. 그래서 두지 않았다.
- 시기 문장 기대값은 ADR-0073 2.2 를 시험이 따로 옮겨 계산한다. 구현의 시기 함수를 부르지 않고 소축 점수로 제목 방향을 정한다.
- 렌더 골든은 모든 언어의 결과와 비공개 결과, 유형 페이지의 차이를 읽어 확인했다. 결과 화면은 문장만 바뀌고 태그와 속성은 그대로다.
