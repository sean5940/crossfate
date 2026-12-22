<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-tojeong-ddi
task-id: TASK-0d
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/tasks/TASK-0d.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 TC-001~016 과 기준 표본 고정값

## 판정 요약

- 만드는 것: 테스트 계획의 자동 TC 열여섯을 옮긴 인수 시험 네 파일과 고정값 파일 하나다. 제품 코드는 바꾸지 않는다.
- 지금 판정할 것: 세계일보 예시의 기대값을 461 로 둔 것이 맞는지 정한다. 기사는 422 를 냈다.
- 461 로 둔 까닭: ADR-0072 2절의 식에 기사의 출생일을 넣으면 461 이 나온다. 422 를 넣으면 ADR 대로 만든 엔진이 TC-001 을 통과하지 못한다.
- 남은 위험: 예시를 표본에서 빼기로 정하면 TC-001 의 「세계일보 예시 하나」 단언도 함께 지워야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 세계일보 예시의 괘가 기사에서는 422 이고 고정값에서는 461 이다 | ADR-0072 2절 3 을 정한 사람 | 입력만 기사에서 가져온 지금 표본을 받아들이거나 예시를 표본에서 뺀다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `aic-tc-preview` 가 TC 열여섯을 저마다 한 번씩 돌렸다. V1 에 적힌 명령은 권한에서 거부돼 그대로 돌리지 못했다<br>V2 충족 · 같은 실행에서 열여섯 모두 `assertion_red` 이고 읽기 오류는 0건이다<br>V3 충족 · `beforeAll`·`beforeEach` 가 없다. TC-001 은 시험 안에서 식으로 괘를 다시 셈한다<br>V4 충족 · 표본 40개와 78해, 머리에 출처 URL 과 옮긴 날짜<br>V5 충족 · `aic-gate-verify run` green, 명령 5개<br>V6 충족 · `packages/`·`apps/web/` 변경 0개 | 시험 파일뿐이라 기존 호출부가 없다 | red-first 시험이라 스텁 대상 실패로 대신한다 | 테스트: `test/acceptance/newyear-tojeong-ddi/tojeong.test.ts` 신규<br>`test/acceptance/newyear-tojeong-ddi/ddi.test.ts` 신규<br>`test/acceptance/newyear-tojeong-ddi/readings.test.ts` 신규<br>`test/acceptance/newyear-tojeong-ddi/readings-upper.test.ts` 신규<br>테스트 이름: TC-newyear-tojeong-ddi-001 ~ 016<br>케이스 판단: 테스트 계획 원문의 경우만 옮겼다<br>주석 문체: 점검했다 |

## N. Notes

- 고정값은 두 길로 검산했다. 기존 음력 변환과 세 수 표로 모든 표본을 대조한 임시 시험이 통과했고 그 시험은 커밋하지 않았다.
- 한국천문연구원 원문은 일부만 다시 읽어 대조했다. 2027년 열두 달의 머리·크기·월건·일진과 1975·1985·2006·2023년 날짜가 고정값과 같다.
- 입춘 시각 78개는 저장소 표에서 옮긴 값이다. 천문연구원 원문과는 따로 대조하지 않았다.
- 인수 시험 경로는 타입 검사와 린트 범위 밖이다. 게이트 green 은 이 시험의 타입이 맞다는 뜻이 아니다.
