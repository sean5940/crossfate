# Impl: TASK-1 KASI 절입 시각 표로 연주·월주를 분 단위에서 바꾸고 기둥 계산을 `computePillars` 한 곳으로 모은다

## 판정 요약

- 지금 판정할 것: V4 의 `rg` 명령이 `packages/narrate/src/audit/rows-pillars.ts:18` 한 줄을 낸다. 계산이 아니라 대조표 행의 설명 문자열(`"…yearPillar·monthPillar(절입은 날짜 단위…"`)이다. task 2절 비범위(대조표)와 V5(`packages/narrate` diff 비어 있음)가 그 파일 수정을 막아 그대로 두었다. 이 줄을 V4 위반으로 볼지, 대조표 문자열을 다음 task 에서 고칠지 사람이 정한다.
- 일주·시주와 출생 시각이 없는 입력, 표에 없는 해(1900~1919·2028~2100)의 기둥은 바꾸기 전과 같다(`pillars.test.ts` 둘째·셋째 시험, TC-006 「기둥이 다른 입력 0개」).
- 다른 시간대 출생은 시계 시각이 아니라 순간(서머타임을 걷은 표준시 → UTC)으로 표 시각과 견준다. 한국 표준시 출생은 시계 시각을 그대로 견주는 것과 같다. ADR-0033 2.1 「사람이 넣은 시계 시각과 그대로 견준다」 는 한국 출생 기준 문장으로 읽었다(context/TASK-1.md S4a 주).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 대조표 기둥 행 설명 문자열이 V4 rg 에 걸리고 옛 줄 번호(`saju/index.ts:115-118`)를 가리킨다 | 사람 | 대조표 행 문자열을 고치는 후속을 둘지 V4 를 계산 자리만으로 읽을지 정한다 |
| 절입일의 절입 시각 앞 출생은 대운 간지·방향이 새 기둥(앞 달·앞 해)을 따르는데 시작 나이는 날짜 단위 `daysToTerm` 이 이미 다음 달로 보고 센다. 예: 2024-02-04 10:00 여성은 순행 1세가 맞는데 10세가 나온다 | 사람 | task 2절이 `daysToTerm` 을 회귀 금지로 묶어 이 task 에서 고치지 않았다. 시작 나이를 시각 단위로 세는 후속 task 를 둘지 정한다 |

## 1. 가정·전제

- 앞 워커가 `feat/epic-20261115-TASK-1-r2` 에 기둥 골든 커밋(`45a0905e`)과 미커밋 구현을 남기고 끝났다. 재계획 기록이 없어 이 가지를 이어 받았고 미커밋 구현을 읽어 task 2절과 견준 뒤 게이트로 확인했다.
- 절기 표는 감시 세션이 에픽 가지에 병합했다(`ce5752d4`, PR #628). 이 task 는 표를 다시 받지 않는다.
- 표 범위는 1920~2027(1,296 항목)이고 `missingYears` 는 93개(1900~1919, 2028~2100)다. 출생 입력 폼 범위(1900~2100)를 `fromYear..toYear` 가 덮는다.
- 입춘 앞 출생은 앞 해의 절을 보므로 그 해와 앞 해가 모두 표에 있을 때만 표 시각을 쓴다(그래서 1920년 입춘 전과 2028년 출생은 날짜 단위 계산).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `packages/engines/src/solarTerms.ts` | 수정 | `jieEntry`·`solarTermDriftMinutes` 를 표로 채움. 표 밖 해는 태양 황경 계산 순간을 분 단위로 맞춰 `computed`. `hasTableYear`·`JIE_TERM_ORDER` export |
| `packages/engines/src/pillars.ts` | 수정 | `sajuBirthPillars`(기둥 넷과 출처를 세는 한 곳)·`computePillars`·`pillarBasisOf` |
| `packages/engines/src/saju/ganzhi.ts` | 수정 | `yearPillarOf`·`monthPillarOf` 로 간지 도출을 떼어 냄. 날짜 단위 `yearPillar`·`monthPillar` 는 표 밖 해의 계산으로 남김 |
| `packages/engines/src/saju/index.ts` | 수정 | `computeSajuBirth` 가 `sajuBirthPillars` 에서 기둥을 받음 |
| `packages/engines/src/saju/luck.ts` | 수정 | `luckPeriods` 가 연주·월주를 인자로 받음(따로 세지 않음). 시작 나이 `daysToTerm` 은 그대로 |
| `apps/web/server/fortune-calendar/calendar-math.ts` 외 3 | 수정 | 달력 해 세운 `yearPillar(year)` 를 `calendarYearPillar` 로 이름만 바꿈(출생 기둥이 아니라 양력 해 경계라 값은 그대로) |
| `apps/web/test-support/pillar-golden.ts` | 수정 | `pillarsSeenByJudgments` 가 성격(`computeBirthReadings`)·운세(`computeSajuBirth`·`computeAll`) 경로가 받는 기둥을 읽음 |
| `apps/web/test-support/__fixtures__/pillar-golden.json` | 수정(앞 커밋) | 손으로 셈한 골든 45건 |
| `packages/engines/src/__tests__/{solar-term-table,pillars}.test.ts` | 신규 | 표 형식(6절 이름)·기둥 경계 |
| `packages/engines/src/__tests__/jie-entry-stub.test.ts`, `apps/web/test-support/__tests__/adr-0033-exports.test.ts` | 수정 | 스텁 기대값을 실제 동작으로 |

바꾸기 전 출생 기둥을 따로 세던 자리: `packages/engines/src/saju/index.ts`(`computeSajuBirth` 의 `yearPillar`·`monthPillar`·`dayPillar`·`hourPillar`), `packages/engines/src/saju/luck.ts`(`luckPeriods` 의 `monthPillar`·`yearPillar`), `packages/engines/src/saju/ganzhi.ts`(`monthPillar` 안의 `yearPillar`). `apps/web/server/fortune-calendar/calendar-math.ts` 의 `yearPillar(year)` 는 양력 해 세운이라 출생 기둥이 아니다(이름만 바꿈).

## 3. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `corepack pnpm test packages/engines` 12 파일 109 건 통과, 건너뜀 0. `solar term table is well formed` 통과 |
| V2 | `corepack pnpm test test/acceptance/epic-20261115/pillars.test.ts` 통과. 골든 커밋이 엔진 커밋 앞 |
| V3 | regression·structure 인수 시험 통과 |
| V4 | 계산 자리는 `pillars.ts`·`ganzhi.ts` 뿐. narrate 대조표 문자열 한 줄이 남음(판정 요약) |
| V5 | 게이트 래퍼 green, `packages/narrate packages/axes test integration_test` diff 빈 출력 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1·V2·V3·V5 충족, V4 는 계산 자리 기준 충족(대조표 문자열 한 줄 남음). 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`. 인수 시험 TC-001·005·006 3건 통과 | skip: 출생 기둥 호출자를 diff 의 import 변경으로 모두 확인(`computeSajuBirth`·`luckPeriods`·fortune-calendar 세 파일). `luckPeriods` 인자 추가는 typecheck 가 다른 호출자 없음을 확인 | `pillars.ts` 입춘 비교 `>=` 를 임시로 `>` 로 바꾸면 `pillars.test.ts` 2건 red(`GATE_PARTIAL_RESULT=red`, `계묘` 대 `갑진`), 되돌림 | 테스트: `packages/engines/src/__tests__/pillars.test.ts` ← V2 — 케이스 7개 / 경계값 3·단위 변환 2·판정 순서 0·null 빈값 2·화면 동작 0. 7번째(서머타임 1987 망종 경계)는 리뷰 권고로 더했고 `GATE_PARTIAL_RESULT=green`. 이 케이스의 revert-to-red 는 돌리지 않았다<br>테스트: `packages/engines/src/__tests__/solar-term-table.test.ts` ← V1 — 케이스 3개(`solar term table is well formed`·차이 30분 안·1950~2010 표 출처)<br>테스트: `packages/engines/src/__tests__/jie-entry-stub.test.ts` ← V1 — 케이스 4개(스텁 기대값을 표 동작으로 고침)<br>테스트: `apps/web/test-support/__tests__/adr-0033-exports.test.ts` ← V1 — 상태 칸 6개를 「실제」 로<br>테스트: `apps/web/server/fortune-calendar/calendar-math.test.ts`·`apps/web/server/fortune-calendar/work-lines.test.ts` ← V4 — 함수 이름을 `calendarYearPillar` 로 바꾼 것만 따라 고침(기대값 그대로, 케이스 수 변화 없음)<br>주석 문체: 직역·의인화·자리 0건 |

- `missingYears`: 93개(1900~1919, 2028~2100). 표 범위 1920~2027.
- 지금 계산과 표 시각의 차이 최대값(절댓값, 분): 1920~1949 21분(1936 경칩), 1950~2010 18분(2002 청명), 2011~2027 14분(2011 망종).
- 앞 에픽 골든 `apps/web/server/results/__fixtures__/selection-base.json` 은 다시 뽑을 일이 없었다(게이트 green, TC-006 「기둥이 다른 입력 0개」).
