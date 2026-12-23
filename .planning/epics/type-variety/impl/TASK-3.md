<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: type-variety
task-id: TASK-3
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 낡은 시험 수정(계획과 어긋나 멈춤)

## 판정 요약

- 만드는 것: 없다. 시험 파일을 하나도 고치지 않았다.
- 지금 판정할 것: 아래 표의 두 사안이다. 둘 다 테스트 계획을 바꿔야 시험이 통과한다.
- 남은 위험: 결정이 나기 전에는 TASK-1 PR 이 이 시험들에서 계속 red 다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 나눌 수 없는 유형 결과가 0개여도 되는가 | 테스트 계획 소유자(사람) | epic-20261116-i4 계획의 머리 단언을 「표에 그 유형이 있을 때만 1개 이상」 으로 바꿀지 정한다 |
| 유형 페이지 제목·본문이 옛 판과 달라도 되는가 | 테스트 계획 소유자(사람) | TC-crossfate-s3-design-md-008 의 「같다」 에서 한국어 유형 페이지를 뺄지, 견줄 기준을 새 판으로 옮길지 정한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 없음(시험 미수정) | V1: 계획을 바꿔야 맞출 수 있어 멈춤<br>V2: 하지 않음<br>V3: 바꾼 파일은 이 문서뿐 | 해당 없음 | 해당 없음 | 테스트: 돌리지 않음<br>테스트 이름: 해당 없음<br>케이스 판단: 해당 없음<br>주석 문체: 해당 없음 |

### 계획 원문과 어긋난 곳

- 목록 1·2번(`fixture-results.ts` 66행, `events.test.tsx` 69행)
  - 계획: `.planning/epics/epic-20261116-i4/context/TASK-0d.md` 164행
  - 원문: 「F 에 나눌 수 있는 대유형 결과와 나눌 수 없는 대유형 결과가 각각 하나 이상이다. 없으면 건너뛰지 않고 실패한다.」 <!-- style-exempt: 원문 인용 -->
  - 새 세부형 표에는 나눌 수 없는 유형이 0개다(`impl/TASK-1.md` 49행). 시험은 계획대로 실패하고 있다.
- 목록 6번(`indexed-pages.test.ts` 70행)
  - 계획: `.planning/epics/crossfate-s3-design-md/context/TASK-4.md` 43~55행. 두 빌드의 제목과 본문이 같아야 한다.
  - TASK-1 은 명세대로 유형 페이지 글을 다시 썼다. 두 문서가 서로 다른 말을 한다.
- type-variety `context/TASK-0d.md` 5절(회귀 보존)은 위 두 사안을 다루지 않는다.

## N. Notes

- 목록 3·4·5번은 고칠 수 있는지 판정을 끝내지 않았다.
  - 3번: `epic-20261116/context/TASK-3.md` 128행은 `axis-only` 픽스처의 글을 바꿔 보라고 적었다. 지금 시험은 나눌 수 없는 유형을 쓴다.
  - 4번: 같은 문서 149행이 첫 결과의 종류를 `subtype-trait` 로 정해 두었다. 결과를 고르는 차례를 바꾸면 이 줄과 어긋날 수 있다.
  - 5번: 새 가르는 값은 ADR-0079 2.1·2.2 에 있다. 쌍 수 130 의 계획 근거는 아직 찾지 못했다.
- 이 task 목록 밖의 `test/acceptance/epic-20261116-i4/type-page-overlap.test.ts` 359행과 `regression.test.ts` 130·137·203행도 나눌 수 없는 유형이 있다고 본다. 첫 사안을 정할 때 함께 본다.
