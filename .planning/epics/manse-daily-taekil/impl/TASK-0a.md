<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: manse-daily-taekil
task-id: TASK-0a
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
  - .planning/epics/manse-daily-taekil/tasks/TASK-0a.md
  - .planning/epics/manse-daily-taekil/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 만세력·일진·택일 인터페이스 스텁과 KASI 음력 수집 스크립트

## 판정 요약

- 만드는 것: 하위 경로 `@crossfate/engines/date-tools` 의 스텁과 설계 상수, 천문연 음력 날짜 수집 스크립트, 아래 확인 표.
- 지금 판정할 것:
  1. `date-tools` 의 `solarToLunar` 는 문자열 날짜를 받는다. 루트 진입점의 같은 이름 함수는 `SolarDate` 를 받고 범위 밖에서 던진다. 둘은 이름만 같고 인자가 다르다.
  2. 루트에서 `@crossfate/engines/date-tools` 를 값으로 부를 수 없다. 인수 시험은 상대 경로로 부른다(확인 표 T5, task N절 기본 갈래).
  3. 윤달 응답은 월건이 비어 있어도 받는다. 윤달에 월건을 비워 줄 수 있다고 짐작해서다. 평달에서 비면 멈춘다.
  4. 파서 시험은 `apps/web/scripts/__tests__/` 에 둔다. 루트 vitest 가 모으는 자리이고 저장소의 시험 자리 규약과 같다.
- 남은 위험:
  - 천문연 응답 칸 이름을 실제 응답으로 확인하지 않았다. 다르면 스크립트가 칸 이름을 알리고 파일을 쓰지 않는다. 그때 `FIELD` 상수만 고친다.
  - 천문연 음양력 정보는 특일 정보와 다른 서비스다. 활용신청이 따로 필요한지 확인하지 않았다. 스크립트를 돌리기 전에 신청 현황을 본다.
  - 호출이 한 번 실패하면 처음부터 다시 돌려야 한다. 재시도는 넣지 않았다.
  - 스크립트를 Node 로 직접 실행해 보지 못했다. 이 세션의 권한이 `node` 실행을 막았다. import 방식은 `fetch-kasi-solar-terms.ts` 와 같다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static·unit `aic-gate-verify run` green(관련 시험·typecheck·lint. 전체 시험과 `build` 는 묶음 CI 몫으로 래퍼가 뺐다)<br>V2 충족 · unit `packages/engines/src/manse/__tests__/date-tools-exports.test.ts`<br>V3 충족 · static `git diff -- packages/engines/package.json` 이 한 줄 추가<br>V4 충족 · unit `apps/web/scripts/__tests__/fetch-kasi-lunar-days.test.ts`<br>V5 충족 · static 아래 확인 표<br>V6 충족 · static 바뀐 기존 파일은 `packages/engines/package.json` 하나 | rebuild 함. 기존 심볼을 바꾸지 않아 영향 질의는 하지 않았다 | `HIDDEN_STEMS` 해 줄의 순서를 바꾸고 `GANJI` 가 괄호째 잡게 함 → 2건 red → 되돌려 green | 테스트: `date-tools-exports.test.ts` ← V2, `fetch-kasi-lunar-days.test.ts` ← V4<br>테스트 이름: 제목 대조, 고친 것 없음<br>케이스 판단: V4 의 세 응답에 칸 빠짐·날짜 불일치·오류 응답·달 범위·없는 출력 폴더·인증키 가림을 더했다. 틀린 기준값과 키 노출을 막는 자리다<br>주석 문체: 직역·의인화 0건 |

## N. Notes

### 확인 표

기준은 에픽 가지 `6633137d` 다. 행 번호도 그 커밋 기준이다. 값은 `context/TASK-0a.md` 3절과 모두 같다.

**ADR-0071 N절 확인 다섯 줄**

| 번호 | 확인 항목 | 본 값 | 근거 파일 |
|---|---|---|---|
| A1 | 음력 변환이 이미 있는가 | 있다. `solarToLunar(date: SolarDate, offset)` 는 표 없이 계산하고 범위 밖이면 던진다. `lunar/solar-to-lunar.ts` 는 지금 스텁이고 TASK-1 이 이 함수를 감싸 채운다. `lunar-table.generated.ts` 와 `gen-lunar-table.mjs` 는 만들지 않는다 | `packages/engines/src/lunar/index.ts:161`, `packages/engines/src/index.ts:13` |
| A2 | 기둥·입력·대운의 이름과 대운 줄 수, 지장간 표 | `computePillars`(글자 꼴)·`sajuBirthPillars`(`Pillar` 꼴)·`BirthInput`·`luckPeriods`. 사주 결과의 대운은 8줄이다. `luckPeriods` 의 `count` 에 10을 주면 10줄이다. 지장간 표는 없어 `HIDDEN_STEMS` 를 새로 둔다 | `packages/engines/src/pillars.ts:90,137`, `packages/engines/src/types.ts:35`, `packages/engines/src/saju/luck.ts:68`, `packages/engines/src/saju/index.ts:159` |
| A3 | 간지·십신이 패키지에 있는가 | 모두 있다. `Stem`·`Branch`·`Element`·`TenGod` 는 한글 글자 유니온이다. apps 쪽 `calendar-math.ts` 는 따로 숫자 `Stem`·영문 `Element` 를 쓴다. 새 모듈은 패키지 쪽을 쓴다 | `packages/engines/src/saju/ganzhi.ts:23,56,73`, `packages/engines/src/saju/tenGods.ts:10,41`, `apps/web/server/fortune-calendar/calendar-math.ts:13` |
| A4 | `package.json` 이 `exports` 를 쓰는가 | 쓴다. `"."` 하나였고 `"./date-tools"` 한 줄을 더했다 | `packages/engines/package.json` |
| A5 | 출생 입력의 지원 범위 | 입력 폼이 1900~2100년만 받는다. `out_of_range` 경계는 `1900-01-01`~`2100-12-31` 이다. 엔진 자체에는 범위가 없다 | `apps/web/lib/parse.ts:51` |

**테스트 계획 「엔지니어 확인 요청」 1~6**

| 번호 | 확인 항목 | 본 값 | 근거 파일 |
|---|---|---|---|
| T1 | `BirthInput` 칸 이름과 시각·성별 없음 표기 | `date`(`YYYY-MM-DD`)·`time?`(`HH:mm`)·`gender?`(`male`·`female`). 없으면 칸을 생략한다 | `packages/engines/src/types.ts:35` |
| T2 | 보정 규칙 | 서머타임은 입력의 `dstMinutes` 만큼만 뺀다. 엔진에 기간 표가 없다. 앱의 입력 해석은 출생지를 고른 때만 시간대 이력으로 이 칸을 채운다. 출생지가 없으면 서머타임을 빼지 않으므로 규칙 안내 글이 늘 뺀다고 쓰면 틀린다. 경도 보정은 0분이다. `ZI_HOUR_RULE` 은 `day_changes_at_00` 이다. 23시대도 그날 일주이고 시주는 그날 일간의 자시다 | `packages/engines/src/julian.ts:46,57`, `packages/engines/src/pillars.ts:40`, `apps/web/lib/parse.ts:188` |
| T3 | 대운 함수와 줄 수, 지장간 표, 오행 분포 | `luckPeriods`, 기본 8줄. 지장간 표는 없다. 오행 분포는 `computeSajuBirth(input).raw.elements` 이고 합은 시각이 있으면 8, 없으면 6이다 | `packages/engines/src/saju/luck.ts:68`, `packages/engines/src/saju/index.ts:106` |
| T4 | `RANGE_FROM`·`RANGE_TO` | `1900-01-01`·`2100-12-31` | `apps/web/lib/parse.ts:51` |
| T5 | `@crossfate/engines/date-tools` 를 쓸 수 있는가 | `apps/web` 에서는 쓸 수 있다. 루트에서는 값 import 를 풀 수 없다. 루트에 그 의존이 없고 `node_modules/@crossfate` 도 없다. 앞 인수 시험의 `@crossfate/engines` import 는 모두 타입이다. 값은 상대 경로 `../../../packages/engines/src/date-tools` 로 부른다 | `package.json`, `test/acceptance/e2-e3-54-23/__golden__/extract/extract-year-and-legacy.ts:19`, `test/acceptance/e2-e3-54-23/task2-golden.test.tsx:12` |
| T6 | `Pillar` 칸 이름과 번호 차례 | 칸은 `stem`·`branch` 이고 값은 번호가 아니라 한글 글자다. 번호는 `STEMS`(갑=0)·`BRANCHES`(자=0) 배열의 자리로 얻는다. 차례는 ADR-0005 를 구현한 `calendar-math.ts` 와 같다 | `packages/engines/src/saju/ganzhi.ts:14,19,56`, `apps/web/server/fortune-calendar/calendar-math.ts:13` |
