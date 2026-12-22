<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-tojeong-ddi
task-id: TASK-0a
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/tasks/TASK-0a.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 토정비결·띠 계산과 신년 글의 인터페이스 스텁, 세 수 표, Source 확인

## 판정 요약

- 만드는 것: ADR-0072 6절의 공개 이름 전부. 실제값은 지원하는 해, 괘 키 144개, 띠 이름, 세 수 표뿐이고 나머지는 던지지 않는 스텁이다.
- 지금 판정할 것: 세계일보 공개 예시를 괘 기준 표본으로 계속 둘지 정한다. ADR-0072 2절 3 은 기준 표본으로 두지만 기사의 괘 422 는 같은 ADR 2절 2·4 의 셈으로 나오지 않는다(아래 「세계일보 예시」).
- 남은 위험: 인수 시험이 422 를 고정값으로 쓰면 ADR 대로 셈한 엔진이 통과하지 못한다.
- 이름이 겹친 곳: `packages/engines/src/index.ts` 가 `export * from "./lunar"` 로 `solarToLunar`·`lunarToSolar`·`LunarDate`·`SolarDate` 를 이미 내보낸다. 그래서 `calendar/lunar` 에서는 `SUPPORTED_YEAR_RANGE`·`LUNAR_YEAR_TABLE`·`lunarMonthDays`·`LunarMonthInfo` 만 이름을 들어 내보냈다. 두 변환은 모듈 경로에서 읽는다. 두 타입은 기존 것을 다시 내보내 같은 타입이다.
- `ganji.ts` 의 이름은 `saju/ganzhi` 와 겹치지 않는다. 그래서 `export *` 로 내보냈고 타입 검사가 통과했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 세계일보 예시의 괘 422 와 ADR 셈 461 이 다르다 | ADR-0072 2절 3 을 정한 사람, 고정값을 옮기는 TASK-0d | 예시를 괘 표본에서 뺄지 정한다. 정하기 전에는 태세수 병술 20 만 이 예시에서 옮긴다 |

### Source 확인 셋(ADR-0072 N절)

계획 시점 답과 지금 Source 가 같다.

1. 음력 변환은 이미 있다. `packages/engines/src/lunar/index.ts` 의 `solarToLunar`·`lunarToSolar` 이고 합삭과 중기를 셈하는 계산식이다. `LUNAR_YEAR_TABLE` 은 이것을 출처로 채운다.
   - 지원하는 해인지는 검사하지 않는다. 1940~2030 밖의 해도 셈한다.
   - `lunarToSolar` 는 그해에 없는 달·윤달에서만 던진다. 작은달의 30일은 던지지 않고 다음 달 1일로 넘긴다.
   - `solarToLunar` 는 양력 2월 30일도 던지지 않고 3월 날짜로 셈한다.
   - 그래서 TASK-1 은 해와 날짜를 직접 검사해 null 을 돌려줘야 한다. 던진 오류를 잡는 것만으로는 없는 날이 통과한다.
2. 입춘 시각은 `packages/engines/src/solar-term-table.generated.ts` 의 `SOLAR_TERM_TABLE` 에 있다. 선언 범위는 1900~2100 이다. `missingYears` 가 1900~1919·2028~2100 이라 값이 있는 해는 1920~2027 이다. 표에 없는 해는 `packages/engines/src/solarTerms.ts` 의 `jieEntry(year, term)` 이 계산값을 낸다(`basis: "computed"`). 지원하는 해 가운데 2028~2030 이 여기에 든다.
3. 올해 운세 글은 `apps/web/server/results/korean-sentences.ts` 의 `listYearFortuneTexts(locale)` 가 `{ key, text }[]` 로 낸다. 시계 검사 `findClockReads(rootDir)` 는 `apps/web/test-support/clock-scan.ts` 에 있고 Promise 를 돌려준다.

### 세 수 표의 출처

| 표지 | 출처 | 읽은 것 |
|---|---|---|
| 가 | 김혁제 『송정 토정비결』 전재, https://www.theqi.com/fs/kim/intro.html | 60 간지 표 셋, 천간수·지지수 |
| 나 | molpass/mcp-tojeong, https://github.com/molpass/mcp-tojeong/blob/main/data/jogyeonpyo.json | 60 간지 표 셋 |
| 다 | 춘운 토정비결 조견표, https://chunun.com/entry/%ED%86%A0%EC%A0%95%EB%B9%84%EA%B2%B0-%EC%A1%B0%EA%B2%AC%ED%91%9C | 60 간지 표 셋 |

- 2026-12-22 에 읽었다. 나는 다를 참고 자료로 들어 둘이 완전히 독립은 아니다.
- 다는 신유·임술의 한자 머리글을 「辛卯」「壬辰」으로 잘못 적었다. 자리와 한글로 보아 신유·임술의 값으로 읽었다.
- 가가 따로 적은 천간수: 갑기 9, 을경 8, 병신 7, 정임 6, 무계 5. 세 표에 같이 쓴다.
- 가가 따로 적은 지지수(자~해 순): 태세 11·13·10·10·13·9·9·13·12·12·13·11, 월건 9·8·7·6·5·4·9·8·7·6·5·4, 일진 9·11·8·8·11·7·7·11·10·10·11·9.
- 커밋한 180칸은 모두 이 천간수와 지지수를 더한 값과 같다. 시험이 이것을 지킨다.

### 어긋난 간지와 고른 쪽

| 표 | 간지 | 가 | 나 | 다 | 고른 값 |
|---|---|---|---|---|---|
| 태세수 | 을축 | 21 | 21 | 20 | 21 |
| 일진수 | 정유 | 15 | 16 | 16 | 16 |
| 일진수 | 정미 | 16 | 17 | 17 | 17 |
| 일진수 | 무신 | 13 | 15 | 15 | 15 |
| 일진수 | 정사 | 17 | 13 | 13 | 13 |
| 일진수 | 무오 | 14 | 12 | 12 | 12 |

- 세계일보 예시는 이 여섯을 가르지 못한다. 그래서 테스트 계획 1절 규칙 3(많은 쪽)으로 골랐다.
- 고른 값은 가의 천간수·지지수 합과도 같다. 일진 다섯 칸은 가의 표가 같은 쪽의 합과 어긋난 것이다. 다섯 칸을 한 번 더 읽어 옮긴 실수가 아님을 확인했다.
- 나와 다를 한 출처로 세면 일진 다섯 칸은 1 대 1 이다. 그래도 고를 근거가 있다고 판단했다. 가가 따로 적은 천간수·지지수의 합이 나·다와 같은 값이기 때문이다.
- 규칙 4는 「같은 수로 갈려 고를 수 없는 간지」가 셋 이상일 때 멈춘다. 고를 수 없는 간지가 0개라 멈추지 않았다. 고정값을 옮기는 TASK-0d 도 같은 근거를 쓴다.

### 세 수 표 값

칸은 태세수/월건수/일진수다.

| | | | | | | | | | |
|---|---|---|---|---|---|---|---|---|---|
| 갑자 20/18/18 | 을축 21/16/19 | 병인 17/14/15 | 정묘 16/12/14 | 무진 18/10/16 | 기사 18/13/16 | 경오 17/17/15 | 신미 20/15/18 | 임신 18/13/16 | 계유 17/11/15 |
| 갑술 22/14/20 | 을해 19/12/17 | 병자 18/16/16 | 정축 19/14/17 | 무인 15/12/13 | 기묘 19/15/17 | 경진 21/13/19 | 신사 16/11/14 | 임오 15/15/13 | 계미 18/13/16 |
| 갑신 21/16/19 | 을유 20/14/18 | 병술 20/12/18 | 정해 17/10/15 | 무자 16/14/14 | 기축 22/17/20 | 경인 18/15/16 | 신묘 17/13/15 | 임진 19/11/17 | 계사 14/9/12 |
| 갑오 18/18/16 | 을미 21/16/19 | 병신 19/14/17 | 정유 18/12/16 | 무술 18/10/16 | 기해 20/13/18 | 경자 19/17/17 | 신축 20/15/18 | 임인 16/13/14 | 계묘 15/11/13 |
| 갑진 22/14/20 | 을사 17/12/15 | 병오 16/16/14 | 정미 19/14/17 | 무신 17/12/15 | 기유 21/15/19 | 경술 21/13/19 | 신해 18/11/16 | 임자 17/15/15 | 계축 18/13/16 |
| 갑인 19/16/17 | 을묘 18/14/16 | 병진 20/12/18 | 정사 15/10/13 | 무오 14/14/12 | 기미 22/17/20 | 경신 20/15/18 | 신유 19/13/17 | 임술 19/11/17 | 계해 16/9/14 |

### 세계일보 예시

기사(https://www.segye.com/newsView/20060927000592)는 음력 1975년 2월 3일생의 2006년 병술년 괘를 422 로 냈다.

| 값 | 기사 | ADR-0072 의 셈(손 계산) |
|---|---|---|
| 세는 나이 + 태세수 | 32 + 20 | 32 + 20(병술) |
| 생월 날수 + 월건수 | 29 + 15 | 29 + 13(2006년 음력 2월, 신묘) |
| 생일 + 일진수 | 15 + 17 | 3 + 16(2006-03-02, 경인) |
| 괘 | 422 | 461 |

- 기사는 월건수와 일진수가 어느 간지의 값인지 적지 않았다. 생일 15 는 양력 생일(3월 15일)로 보인다.
- 이 예시가 커밋한 표와 맞는 것은 태세수 병술 20 한 칸이다. 인수 시험의 고정값으로 쓸 수 있는 것도 이 칸뿐이다.

### ADR 6절과 다른 경로

| ADR 6절 | 실제 | 까닭 |
|---|---|---|
| `packages/engines/src/index.ts` 의 `export * from './calendar/lunar'` | 새 이름 넷만 이름을 들어 내보낸다 | `./lunar` 와 이름이 겹친다 |
| `packages/narrate/src/newyear/readings.ts` 의 `TojeongReading` 정의 | `packages/narrate/src/newyear/types.ts` 에 정의하고 `readings.ts` 가 다시 내보낸다 | 상괘별 파일과 서로 import 하지 않게 한다 |
| `packages/engines/test/calendar/lunar.test.ts`(뒤 task) | `packages/engines/src/calendar/__tests__/lunar.test.ts` | 이 저장소의 시험 자리 |
| `packages/engines/test/newyear/no-clock.test.ts`(뒤 task) | `packages/engines/src/newyear/__tests__/no-clock.test.ts` | 이 저장소의 시험 자리 |
| `packages/{engines,narrate}/test/acceptance/newyear-*.test.ts`(뒤 task) | `test/acceptance/newyear-tojeong-ddi/` | 테스트 계획 4절이 옮겼다 |
| `packages/engines/test/acceptance/fixtures/newyear-reference.ts`(뒤 task) | `test/acceptance/newyear-tojeong-ddi/` 아래 | 위 시험과 같은 자리로 옮긴다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 로컬 green · `aic-gate-verify run` 이 설치·관련 시험·타입 검사·린트를 돌았다. 전체 시험과 빌드는 이 래퍼가 묶음 필수 CI 에 맡겨 로컬에서 돌지 않았다<br>V2 충족 · unit apps/web/test-support/__tests__/adr-0072-exports.test.ts<br>V3 충족 · 같은 시험과 `tojeong.ts` 머리 주석<br>V4 충족 · 이 문서의 「판정 요약」<br>V5 충족 · 금지 경로에 바꾼 파일 0개 | 새 심볼뿐이라 기존 호출부가 없다 | 구현 전 실행에서 `calendar/lunar` 모듈이 없어 실패했다. 구현 뒤 통과했다 | 테스트: `apps/web/test-support/__tests__/adr-0072-exports.test.ts` 신규<br>테스트 이름: 공개 이름, 값을 정한 상수, 세 수 표, 던지지 않는 함수 네 묶음<br>케이스 판단: 스텁이 내는 값은 뒤 task 가 바꾸므로 고정하지 않았다. 세 수 표는 천간수와 지지수의 합과 칸마다 견줘 옮긴 실수를 잡는다<br>주석 문체: 점검했다 |

## N. Notes

- TASK-1 은 스텁 매개변수 이름 앞의 밑줄을 본문을 채울 때 뗀다.
- 스텁을 채우는 task 는 그 파일 머리의 「지금은 비어 있다」는 주석을 함께 지운다. 상괘 파일만 채우는 task 도 `readings.ts` 머리 주석을 본다.
