<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: reading-accuracy-calendar
task-id: TASK-0a
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 새 심볼 스텁·시험 도움·바꾸기 전 덤프 스크립트와 Source 확인 기록

## 판정 요약

- 만드는 것: ADR-0080 6절의 새 심볼과 시험 도움과 덤프 스크립트. 운영 결과 값은 그대로다.
- 지금 판정할 것: V4 의 덤프 명령을 사람이나 권한이 열린 세션에서 한 번 돌려야 한다.
- 남은 위험: 덤프 스크립트를 평 node 로 돌린 적이 없다. 무인 세션의 권한이 `node apps/web/scripts/dump-calendar-base.ts …` 를 거부했다. vitest 안에서 `main` 을 불러 건수와 두 번 쓴 바이트가 같은지는 봤다. 모듈 해석 hook 을 거는 직접 실행 길은 보지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V4 덤프 명령의 직접 실행 | 권한이 열린 세션 | `ultra.config.json` 허용 목록에 `Bash(node apps/web/scripts/dump-calendar-base.ts:*)` 를 더한다. 그 뒤 V4 명령을 두 번 돌려 종료 코드 0 과 `cmp` 일치를 본다 |

- 장비 부하와는 관계없다. 두 번째 세션에서도 같은 명령이 권한으로 거부됐다. 게이트는 그 세션에서 green 이었다.
- 허용 목록에는 `dump-judgment-base.ts` 같은 다른 덤프 스크립트만 있다. TASK-0d 도 이 명령으로 기준 자료를 뽑으므로 같은 허용이 필요하다.

기본 갈래로 정한 것이다.

- `KOREAN_BIRTHPLACES` 는 engines 가 아니라 `apps/web/test-support/reading-calendar.ts` 에 둔다. engines 는 `public/` 을 읽지 못한다.
- `BirthPlace.city` 는 number 다. `KoreanBirthplace.id` 는 문자열이라 `koreanBirthplaceOf` 가 바꿔 낸다.
- axes 공개 함수에 `axesOfReadings` 가 하나 늘었다. `computeAxes` 와 `computeAxesWith` 가 같은 길을 쓴다.
- 덤프의 화면 렌더는 있던 `ops/subtype-render-hook.mjs` 를 다시 쓴다.
- `renderBirthInputFields` 는 제출 단추만 빼고 숨은 칸도 담는다. 숨은 칸의 이름표는 빈 글이다.
- `regenerate-reading-data.ts --base` 는 받기만 하고 읽지 않는다.
- ΔT 는 1920년 앞은 1920년 값을 쓰고 2050년 뒤는 마지막 식을 이어 쓴다.
- 안내 컴포넌트는 아직 어느 화면에도 없다. 그래서 화면을 찍지 않았다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 엔진·축·서술 심볼 | V2 충족 · `regenerate-reading-data.ts --check` 종료 0(생성 파일 6개 같음) | 커밋 뒤 `--if-stale` 로 다시 만든다 | 구현 전 `Missing "./internal/corrections" specifier` 로 실패 | 테스트: `apps/web/test-support/__tests__/reading-calendar-exports.test.ts` 37건<br>테스트 이름: 「갈래를 끈 계산은 1,200건 모두 지금 계산과 같다」 등 동작 문장<br>케이스 판단: 시계 이력은 서머타임 시작·끝과 오프셋이 바뀐 분의 앞뒤를 넣었다<br>주석 문체: 이유만 남겼다 |
| 2 안내 컴포넌트·시험 도움·덤프 | V3 충족 · unit 37건 / V4 일부만 확인 · unit(직접 실행은 권한 거부로 못 봄) / V5 충족 · 아래 N절 | 위와 같다 | `data-calc-basis` 를 빼면 안내 시험이 실패한다. 덤프가 추가 입력을 버리게 바꾸면 덤프 시험이 실패한다. 둘 다 Edit 로 되돌렸다 | 테스트: 같은 파일의 「고치기 전 판 덤프」·「시험 도움」·「계산 기준 안내」·「재생성 스크립트의 갈래 줄」<br>케이스 판단: 덤프는 표본 1,200건·태국 8칸·음력 달 방향마다 1,370줄 이상·유형 주소 32개와 두 번 쓴 바이트를 본다<br>모킹: `server-only`·`next/headers`·`next/navigation` 셋. 요청 문맥 없이 화면을 그리려고 쓴다<br>주석 문체: 이유만 남겼다 |

## N. Notes

ADR-0080 이 넘긴 확인 항목의 답이다. S4a 가 `context/TASK-0a.md` 1절에 적은 값과 어긋난 것은 없다. 그 표가 「미확인」으로 둔 것은 5번에서 닫았다.

1. 출생지 판정
   - `apps/web/lib/parse.ts` 의 `parseBirthFields` 가 `SEOUL`(37.5665, 126.978, 540)로 시작한다.
   - 도시를 고르면 `lat`·`lon`·`place` 를 싣고 `zoneOffsets`(`apps/web/lib/geo/zone.ts`)로 `tzOffsetMinutes`·`dstMinutes` 를 채운다. 서머타임이 0 이면 `dstMinutes` 를 뺀다.
   - 고르지 않으면 `place` 가 없다. `birthplaceClassOf` 는 `place` 만 보고 가른다.
2. 네 기둥이 읽는 시각
   - `packages/engines/src/pillars.ts` 의 `sajuBirthPillars` 가 일주와 시주에 `standardCivil`(입력 시계 − `dstMinutes`)을 쓴다.
   - 연주와 월주는 `Date.UTC(civil) − standardOffset × 60000` 순간을 `jieEntry(year, term).at` 과 견준다. 시각이 없거나 절기 표 밖이면 날짜로 셈한다(`computed`).
   - 23시대 시주는 `hourPillar(day.stem, civil.hour)` 라 그날 일간을 쓴다. `LATE_ZI_HOUR_STEM = 'same_day'` 와 같다.
3. 서양 점성술의 순간
   - `packages/engines/src/julian.ts` 의 `julianDayUtc` 가 `tzOffsetMinutes ?? 540` 을 뺀다. `dstMinutes` 는 보지 않는다.
4. 음력 변환 세 벌
   - `packages/engines/src/lunar/index.ts` 가 셈한다. `lunar/solar-to-lunar.ts` 는 그 결과를 캐시로 감싼다.
   - `packages/engines/src/calendar/lunar.ts` 는 `lunar-year-table.generated.ts` 의 `LUNAR_YEAR_ROWS`(1940~2030)를 편다.
   - 표를 만드는 스크립트는 없다. 표 머리말이 그 길을 적어 둔다. 계산이 바뀌면 `calendar/__tests__/lunar.test.ts` 의 「생성 표」 시험이 실패하며 새 줄을 보여 준다. 그 줄을 손으로 옮긴다.
   - 중기는 `hasMajorTerm` 이 `solarLongitudeTime` 으로 셈한다. `SOLAR_TERM_TABLE` 을 읽지 않는다.
5. 태국 방위와 피할 색
   - 언어별 이름표는 `packages/narrate/src/locales/<언어>/names.json` 의 요일 항목(`direction`·`avoidColor`)이다. 꼴은 `packages/narrate/src/names.ts` 에 있다.
   - 언어 폴더는 ar·en·id·ja·ko·th·vi·zh-hans·zh-hant 아홉 개다. `THAI_DAYS` 의 값을 바꾸면 아홉 파일을 함께 고쳐야 한다.
   - 엔진 글과 한국어 이름표가 이미 세 곳에서 다르다. `THAI_DAYS` 의 먹빛은 이름표에서 검정이고 먹빛 초록은 짙은 초록이다. 두 글을 문자열로 견주면 안 된다.
   - `thai/index.ts` 의 `taksaChart` 가 깔라끼니 자리의 요일도 `THAI_DAYS[dayKey]` 로 읽는다. 같은 표다.
   - 피할 색은 `packages/narrate/src/premium/matchReport.ts` 144~145행에서 두 사람의 색 충돌 판정에도 쓰인다. 색을 바꾸면 궁합 글이 달라질 수 있다.
6. 결과 화면과 만세력 규칙 글
   - 공유 줄은 `apps/web/app/[locale]/result/[id]/page.tsx` 의 `nextActions`(`NextActions` 의 `share={<ShareBar …>}`)다. `ResultPageFrame` 의 `pageEnd` 로 들어간다.
   - 그 앞 자리는 `pageEnd` 의 맨 앞이거나 `ResultBody` 의 `afterSections`(지금 null)다. 「시작 자리」 갈래에서는 `nextActions` 가 `StartSlot` 에 감싸인다. 안내는 `StartSlot` 밖에 둔다.
   - 만세력 규칙 글은 `packages/engines/src/manse-texts/index.ts` 의 `MANSE_RULES_TEXT` 다. `computeManseTable` 이 `rules` 로 싣는다.
   - 그 글은 「태어난 곳의 경도에 따른 시각 차이는 보정하지 않아요」와 「시의 기둥도 그날 천간으로 세워요」를 말한다. 기둥 계산을 바꾸는 작업에서 함께 고쳐야 한다. <!-- style-exempt: 원문 인용 -->
7. 기둥 골든
   - `apps/web/test-support/__fixtures__/pillar-golden.json` 은 45행이고 입력이 모두 `date`·`time` 뿐이다. 출생지 좌표나 시차를 담은 행은 없다.
   - 날짜는 1965~2010년이다. 1987·1988년 서머타임이나 1961년 앞을 담은 행도 없다.
   - 모두 빈 출생지로 갈린다. 절기 행은 `entryKst` 를 기준으로 삼고 풀이 과정을 `handComputation` 에 적었다.
   - `zi_hour` 행 가운데 1990-05-15 23:00 과 23:59 는 23시대 천간 규칙을 바꾸면 기대 값이 달라진다.
8. 출생지 없이 시차를 준 엔진 단위 시험. 판정 규칙에서 모두 `empty` 다.
   - 서머타임을 준 것: `__tests__/birthplace.test.ts`(1987-07-15), `__tests__/pillars.test.ts:62`(1987-06-06), `iljin/__tests__/daily.test.ts:25`, `manse/__tests__/table.test.ts:36`, `taekil/__tests__/pick.test.ts:53`(뒤의 셋은 1987-07-10).
   - 한국이 아닌 시차를 준 것: `__tests__/pillars.test.ts:56`(뉴욕 −300), `__tests__/engines.test.ts` 192·200·206행(UTC 0).
   - 빈 출생지를 한국 시계로 읽게 바꾸면 뒤의 네 건이 뜻을 잃는다. 그때 `place` 를 더해야 한다.
