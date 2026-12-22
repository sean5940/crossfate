<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-tojeong-ddi
task-id: TASK-1
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/tasks/TASK-1.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 음력 표·간지·토정비결 괘 셈과 띠·삼재 셈

## 판정 요약

- 만드는 것: ADR-0072 2절 1~6 의 계산이다. 음력 달 표, 해·달·날 간지, 토정비결 괘, 두 기준의 띠와 삼재를 낸다. 스텁이던 함수가 모두 실제값을 낸다.
- 지금 판정할 것: 없음
- 2028~2030년 입춘 시각의 근거: `jieEntry` 의 `basis` 가 `computed` 인 값이다. 절입 시각 표가 1920~2027년만 담아 태양 황경으로 셈한다. 표는 넓히지 않았다.
- 고정값(한국천문연구원 값)과 기존 음력 계산이 어긋난 날짜: 없음. 견준 범위는 인수 시험이 담은 날짜다. 1950~2027년 설과 전해 섣달 날수, 표본의 출생일과 보려는 해의 달이 든다.
- 남은 위험: 1950~2027년은 설과 전해 섣달 날수, 표본 날짜만 견줬다. 1940~1949년과 2028~2030년은 표본 몇 날짜만 견줬다. 나머지 달 머리는 한국천문연구원 값과 하루 어긋날 수 있다.

### 정한 것

- 출생 해는 양력으로 넣어도 음력 해로 센다. 그래서 2028-01-26 출생은 음력 2027년 출생이고 보려는 해 2027년에 1세로 셈한다.
- 표에는 달마다가 아니라 해마다 한 줄(설 날짜·윤달 번호·달 크기)을 담았다. 달 머리는 `lunar.ts` 가 날 수를 더해 편다.
- 생성 표는 스크립트 없이 `../lunar` 계산의 출력을 옮겼다. `lunar.test.ts` 가 모든 줄을 그 계산과 견준다. 옮기다 틀리거나 계산이 바뀌면 그 시험이 실패한다.
- 출생일 검사는 `newyear/birth.ts` 에 두고 토정비결과 띠가 함께 쓴다. 패키지 진입점으로는 내보내지 않는다.
- 띠 입력의 시각이 0~23시·0~59분 정수가 아니면 `invalid_date` 다. ADR 에 이 경우의 오류 이름이 없어 고른 값이다.
- 세 수 표의 값은 바꾸지 않았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 인수 시험 `tojeong.test.ts`·`ddi.test.ts` green<br>V2 로컬 green · `aic-gate-verify run`. 전체 시험과 빌드는 CI 가 돈다<br>V3 충족 · 단위 시험 둘 green, 91해 확인 포함<br>V4 충족 · 절입 시각 표와 기존 음력 시험에 바꾼 줄 0개<br>V5 충족 · 이 문서의 「판정 요약」 | 스텁의 본문만 채웠고 공개 이름과 타입은 그대로다 | 구현 전 다섯 파일 실행에서 16개 가운데 15개가 실패했다. 통과한 하나는 시계 검사다. 스텁도 시계를 읽지 않기 때문이다. 구현 뒤 모두 통과했다 | 테스트: `packages/engines/src/calendar/__tests__/lunar.test.ts`·`packages/engines/src/newyear/__tests__/no-clock.test.ts`·`packages/engines/src/newyear/__tests__/input-boundaries.test.ts` 신규<br>케이스 판단: 인수 시험이 담지 않은 소수·NaN 입력, 음력 해 경계, 2028~2030년 입춘 앞뒤를 단위 시험에 뒀다<br>주석 문체: 점검했다 |

## N. Notes

- `packages/engines/src/index.ts` 는 바꾸지 않았다. TASK-0a 가 이름을 이미 내보냈다.
