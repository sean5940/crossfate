# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0d 가 옮길 테스트 계획 원문과 S4a 가 Source 좌표로 고친 표다. 이름 대응(실제 자리)은 `context/TASK-0a.md` 1절과 3절이다.

| 사본 | 원본 경로(Product) | git_blob |
|---|---|---|
| 테스트 계획 | epics/reading-accuracy-calendar/test-plan.md | 363f9fa03c7a73711c740fbd659a57e2e6849741 |
| ADR | decisions/adr/0080-birth-clock-lunar-ut-thai-sources.md | 3c3d065c912920e76106dd7d91787adcdcc4c1fb |
| analytics-spec | epics/reading-accuracy-calendar/analytics-spec.md | 91f752ecf442557a7dd6aabf6d0e61a0d7d8c388 |
| release.json | epics/reading-accuracy-calendar/release.json | 0a805d5318811f3c5fff50d132f2c61ff46f9fbf |

## 1. 테스트 계획 1절 사본(범위와 전략)

- 모든 TC 는 자동이다. device_manual TC 와 `phase: post_deploy` TC 는 없다.
- 모든 TC 는 `test/acceptance/reading-accuracy-calendar/` 아래 Vitest `it()` 로 둔다. 코드 앵커는 `it('TC-reading-accuracy-calendar-NNN <시나리오>', ...)` 이름 앞머리다.
- oracle: `integration` 은 계산 경로를 실제 모듈로 태운다(엔진 공개 함수, 결과 조립 서버 렌더, 재생성·덤프 CLI). 가짜로 바꾸는 것은 네트워크 차단(`blockNetwork()`)뿐이다. `widget` 은 Vitest + Testing Library(jsdom)로 결과 화면 컴포넌트를 그리고 `trackEvent`(ADR-0024)에 들어간 호출을 본다.
- 「바꾸기 전 빌드」 의 값은 바꾸기 전 덤프 `fixtures/base-dump.json` 에서만 읽는다. 시험이 옛 코드를 따로 돌리지 않는다. 덤프 `samples` 에는 점검 표본 1,200건과 경계 표 행 입력(`kcb-NN`·`lzb-NN`)도 넣는다.
- 덤프 비교: 부동소수 값은 차이 절댓값 `1e-9` 이하를 같은 값으로, 정수·글자 값은 완전 일치로 견준다.
- 모든 TC 파일은 맨 앞에서 `blockNetwork()` 를 부르고 끝에서 되돌린다.
- 기준값 묶음 넷은 `fixtures/` 아래 `ReferenceSet` JSON 이고 묶음마다 `source`(이름·주소)와 `extractedAt`(`YYYY-MM-DD`)을 적는다. 값은 아래 표가 정본이다.
- 간지 기대값은 시험 파일 안에서 코드와 따로 셈해 표와 대조한다. 일진 번호 = `(JDN + 49) mod 60`(0 이 갑자, 확인값 1900-01-01 갑술·2000-01-01 무오), 시주 천간 번호 = `(일간 번호 × 2 + 시지 번호) mod 10`(오호둔). 표와 따로 셈한 값이 다르면 시험은 표 쪽 오류로 보고 실패한다.
- `baseline: green` 은 TC-002·005·007·008·010·013·014·015·016·017 이다.
- 점검 표본은 `calendarAuditSample()`(`context/TASK-0a.md` 6절). 시험은 표본 크기가 1,000 이상이고 시각 아는 것·모르는 것·빈 출생지·한국 출생지가 저마다 1건 이상인지 먼저 본다.

## 2. fixture 표

### 2.1 태국 세 요일 출처 표(`thai-source-table.json`, 테스트 계획 1.2)

태국점성술협회 원표는 찾지 못했다. 피할 색은 그 표를 옮긴 Wongnai 기사를 쓴다. 영문 2차 자료(thethailandlife)는 수요일 밤이 Wongnai 와 어긋나 쓰지 않는다. 행운 방향은 세 칸 모두 「출처 없음」 이고 값은 바꾸기 전 덤프 `thaiDays` 그대로다. 요일 키는 실제 키(`tue`·`wed`·`wedNight`)로 적는다.

| 요일 키 | 칸 | 값 | 출처 이름 | 주소 | 확인 날짜 |
|---|---|---|---|---|---|
| `tue` | 행운 방향 | 바꾸기 전 값 | 출처 없음 | | |
| `tue` | 피할 색 | 흰색·크림 | Wongnai 「สีมงคล」 기사(태국점성술협회 표를 옮김) | https://www.wongnai.com/articles/lucky-color | 2026-12-22 |
| `wed` | 행운 방향 | 바꾸기 전 값 | 출처 없음 | | |
| `wed` | 피할 색 | 분홍·주황 | Wongnai 「สีมงคล」 기사(태국점성술협회 표를 옮김) | https://www.wongnai.com/articles/lucky-color | 2026-12-22 |
| `wedNight` | 행운 방향 | 바꾸기 전 값 | 출처 없음 | | |
| `wedNight` | 피할 색 | 금색·주황 | Wongnai 「สีมงคล」 기사(태국점성술협회 표를 옮김) | https://www.wongnai.com/articles/lucky-color | 2026-12-22 |

- 값은 `ko` 이름표로 견준다. 두 색은 그 순서대로 「·」 로 이은 한 이름표다.
- 기사를 다시 열 수 있고 기사 값이 이 표와 다르면 짓지 말고 멈춘다.

### 2.2 음력 기준값(`kasi-lunar-months.json`, 테스트 계획 1.3)

- 출처: 한국천문연구원 음양력 정보(공공데이터포털 15012679, https://www.data.go.kr/data/15012679/openapi.do)의 `getLunCalInfo`. 실제 오퍼레이션 이름과 뽑은 날짜를 `source`·`extractedAt` 에 적는다.
- 뽑는 법: 저장소 밖 도구가 양력 1920-01 ~ 2031-02 의 달마다 그 달 모든 날의 음력을 받는다. 음력 일이 1 인 날마다 `{ lunarYear, lunarMonth, leap, solarStart }` 한 줄을 남기고 `lunarYear` 가 1920~2030 인 줄만 남긴다. 저장소·CI 는 이 API 를 부르지 않는다.
- S4a: 워커는 키를 쓰지 못한다. 사람이 `.planning/epics/reading-accuracy-calendar/context/reference/kasi-lunar-months.json` 에 둔 원본을 fixture 로 옮긴다. 없으면 `needs_human` 이다.
- 묶음 자체 검사: 음력 해마다 달이 12 나 13 이고 윤달은 많아야 하나다. 전체 줄 수는 1,370~1,375 다. `solarStart` 가 오름차순이고 이웃한 두 줄의 간격이 29 나 30 일이다. 2017년 2월(평달) 줄의 `solarStart` 는 `2017-02-26` 이다.

### 2.3 경도·23시 경계 표(`longitude-zi-boundaries.json`, 테스트 계획 1.5, S4a 가 좌표를 고침)

23시대 규칙: 일주는 기둥 시계 00:00 에 바뀌고(`ZI_HOUR_RULE = 'day_changes_at_00'`), 기둥 시계 23:00~23:59 의 시주는 다음 날 일간의 자시 간지다(`LATE_ZI_HOUR_STEM = 'next_day'`). 출처는 DateDB 상담용 만세력 워크시트(https://datedb.net/tool/saju-worksheet/14230126/, S0 확인 2026-12-22)와 Product `references/accuracy-audit-20261222/tools/zi.py` 의 `ya` 정의(일주는 그날, 시주는 다음 날 자시)다. fixture 머리에 이 출처와 세 출생지 id·좌표를 적는다.

평균태양시 = 출생 순간(UT) + 경도 × 4분. 테스트 계획은 부산 129.0756·제주 126.5312 를 가정했다. Source `KR.json` 은 아래 값이라 테스트 계획 1.5 머리 규칙대로 입력 분은 그대로 두고 기둥 시계 초만 다시 셈했다. 간지는 그대로다.

| 출생지 | id | 위도 | 경도 | 평균태양시 − UT | +09:00 대비 |
|---|---|---|---|---|---|
| 서울 | 1835848 | 37.5665 | 126.978 | +8:27:54.720 | −32분 05.280초 |
| 부산 | 1838524 | 35.102 | 129.03 | +8:36:07.200 | −23분 52.800초 |
| 제주시 | 1846261 | 33.456 | 126.539 | +8:26:09.360 | −33분 50.640초 |

모든 행 성별 `male`. 2000-03-15 는 서머타임·UTC+8:30 시기가 아니다.

| id | 출생지 | 입력 날짜·시각 | 갈래 | 기대 기둥 시계 | 기대 일주 | 기대 시주 |
|---|---|---|---|---|---|---|
| lzb-01 | 서울 | 2000-03-15 00:32 | 00:00 바로 앞 | 03-14 23:59:54.720 | 辛未 | 庚子 |
| lzb-02 | 서울 | 2000-03-15 00:33 | 00:00 바로 뒤 | 03-15 00:00:54.720 | 壬申 | 庚子 |
| lzb-03 | 서울 | 2000-03-15 23:32 | 23:00 바로 앞 | 03-15 22:59:54.720 | 壬申 | 辛亥 |
| lzb-04 | 서울 | 2000-03-15 23:33 | 23:00 바로 뒤 | 03-15 23:00:54.720 | 壬申 | 壬子 |
| lzb-05 | 부산 | 2000-03-15 00:23 | 00:00 바로 앞 | 03-14 23:59:07.200 | 辛未 | 庚子 |
| lzb-06 | 부산 | 2000-03-15 00:24 | 00:00 바로 뒤 | 03-15 00:00:07.200 | 壬申 | 庚子 |
| lzb-07 | 부산 | 2000-03-15 23:23 | 23:00 바로 앞 | 03-15 22:59:07.200 | 壬申 | 辛亥 |
| lzb-08 | 부산 | 2000-03-15 23:24 | 23:00 바로 뒤 | 03-15 23:00:07.200 | 壬申 | 壬子 |
| lzb-09 | 제주시 | 2000-03-15 00:33 | 00:00 바로 앞 | 03-14 23:59:09.360 | 辛未 | 庚子 |
| lzb-10 | 제주시 | 2000-03-15 00:34 | 00:00 바로 뒤 | 03-15 00:00:09.360 | 壬申 | 庚子 |
| lzb-11 | 제주시 | 2000-03-15 23:33 | 23:00 바로 앞 | 03-15 22:59:09.360 | 壬申 | 辛亥 |
| lzb-12 | 제주시 | 2000-03-15 23:34 | 23:00 바로 뒤 | 03-15 23:00:09.360 | 壬申 | 壬子 |
| lzb-13 | 서울 | 2000-03-15 23:59 | 보정 23시대 | 03-15 23:26:54.720 | 壬申 | 壬子 |
| lzb-14 | 서울 | 2000-03-15 00:10 | 입력은 00시, 보정 23시대 | 03-14 23:37:54.720 | 辛未 | 庚子 |
| lzb-15 | 서울 | 1958-03-15 00:02 | UTC+8:30 시기 00:00 바로 앞(보정 −2분 05.280초) | 03-14 23:59:54.720 | 庚寅 | 戊子 |
| lzb-16 | 서울 | 1958-03-15 00:03 | UTC+8:30 시기 00:00 바로 뒤 | 03-15 00:00:54.720 | 辛卯 | 戊子 |
| lzb-17 | 서울 | 1988-07-15 00:30 | 서머타임과 경도 함께 | 07-14 22:57:54.720 | 庚午 | 丁亥 |
| lzb-18 | 빈 | 2000-03-15 00:00 | 빈 출생지 00:00 | 03-15 00:00:00 | 壬申 | 庚子 |
| lzb-19 | 빈 | 2000-03-15 22:59 | 빈 출생지 23:00 바로 앞 | 03-15 22:59:00 | 壬申 | 辛亥 |
| lzb-20 | 빈 | 2000-03-15 23:30 | 빈 출생지 23시대 | 03-15 23:30:00 | 壬申 | 壬子 |

### 2.4 이력 경계 표(`korea-clock-boundaries.json`, 테스트 계획 1.4)

이력 표는 `context/TASK-0a.md` 5절과 같다. 출처는 IANA tz database `asia` 파일의 `Zone Asia/Seoul`·`Rule ROK`(https://data.iana.org/time-zones/tzdb/asia), 대조 자료 https://en.wikipedia.org/wiki/Time_in_South_Korea (S0 2026-12-22 확인). tzdb 판 이름과 연 날짜를 `source`·`extractedAt` 에 적는다. 1987년 종료일은 tz database 의 10월 11일이다. 행 입력은 성별 `male`. 「빈」 행은 기둥 시계가 「출생 순간 + 그 시기 표준 오프셋」 이다. gap·overlap 은 「전환 직전 시기로 읽는다」 규칙이다.

| id | 출생지 | 입력 날짜·시각 | 갈래 | 기대 출생 순간(UTC) | 기대 기둥 시계 | 기대 일주 | 기대 시주 |
|---|---|---|---|---|---|---|---|
| kcb-01 | 빈 | 1948-05-31 23:59 | 1기 서머타임 시작 바로 앞 | 1948-05-31T14:59Z | 05-31 23:59 | 丙辰 | 庚子 |
| kcb-02 | 빈 | 1948-06-01 00:30 | 시작 gap | 1948-05-31T15:30Z (gap) | 06-01 00:30 | 丁巳 | 庚子 |
| kcb-03 | 빈 | 1948-06-01 01:00 | 시작 바로 뒤 | 1948-05-31T15:00Z | 06-01 00:00 | 丁巳 | 庚子 |
| kcb-04 | 빈 | 1950-07-15 00:30 | 1기 서머타임 00시대 | 1950-07-14T14:30Z | 07-14 23:30 | 庚戌 | 戊子 |
| kcb-05 | 빈 | 1951-09-08 22:59 | 1기 서머타임 끝 바로 앞 | 1951-09-08T12:59Z | 09-08 21:59 | 辛亥 | 己亥 |
| kcb-06 | 빈 | 1951-09-08 23:30 | 끝 overlap | 1951-09-08T13:30Z (overlap) | 09-08 22:30 | 辛亥 | 己亥 |
| kcb-07 | 빈 | 1951-09-09 00:00 | 끝 바로 뒤 | 1951-09-08T15:00Z | 09-09 00:00 | 壬子 | 庚子 |
| kcb-08 | 빈 | 1954-03-20 23:29 | UTC+8:30 시작 바로 앞 | 1954-03-20T14:29Z | 03-20 23:29 | 乙亥 | 戊子 |
| kcb-09 | 빈 | 1954-03-20 23:45 | 시작 overlap | 1954-03-20T14:45Z (overlap) | 03-20 23:45 | 乙亥 | 戊子 |
| kcb-10 | 빈 | 1954-03-21 00:00 | 시작 바로 뒤 | 1954-03-20T15:30Z | 03-21 00:00 | 丙子 | 戊子 |
| kcb-11 | 빈 | 1955-05-04 23:59 | 2기 서머타임 시작 바로 앞 | 1955-05-04T15:29Z | 05-04 23:59 | 乙丑 | 戊子 |
| kcb-12 | 빈 | 1955-05-05 01:00 | 시작 바로 뒤 | 1955-05-04T15:30Z | 05-05 00:00 | 丙寅 | 戊子 |
| kcb-13 | 빈 | 1958-07-15 00:30 | 2기 서머타임 00시대 | 1958-07-14T15:00Z | 07-14 23:30 | 壬辰 | 壬子 |
| kcb-14 | 빈 | 1960-09-17 22:59 | 2기 서머타임 끝 바로 앞 | 1960-09-17T13:29Z | 09-17 21:59 | 戊申 | 癸亥 |
| kcb-15 | 빈 | 1960-09-18 00:00 | 끝 바로 뒤 | 1960-09-17T15:30Z | 09-18 00:00 | 己酉 | 甲子 |
| kcb-16 | 빈 | 1961-08-09 23:59 | UTC+8:30 끝 바로 앞 | 1961-08-09T15:29Z | 08-09 23:59 | 甲戌 | 丙子 |
| kcb-17 | 빈 | 1961-08-10 00:30 | 끝 바로 뒤(00:00~00:29 는 gap) | 1961-08-09T15:30Z | 08-10 00:30 | 乙亥 | 丙子 |
| kcb-18 | 빈 | 1987-05-10 01:59 | 3기 서머타임 시작 바로 앞 | 1987-05-09T16:59Z | 05-10 01:59 | 己未 | 乙丑 |
| kcb-19 | 빈 | 1987-05-10 03:00 | 시작 바로 뒤 | 1987-05-09T17:00Z | 05-10 02:00 | 己未 | 乙丑 |
| kcb-20 | 빈 | 1987-10-10 12:00 | 1987 종료일 고르기(11일 끝이라 아직 서머타임) | 1987-10-10T02:00Z | 10-10 11:00 | 壬辰 | 丙午 |
| kcb-21 | 빈 | 1987-10-11 02:30 | 1987 끝 overlap | 1987-10-10T16:30Z (overlap) | 10-11 01:30 | 癸巳 | 癸丑 |
| kcb-22 | 빈 | 1988-07-15 00:30 | 3기 서머타임 00시대 | 1988-07-14T14:30Z | 07-14 23:30 | 庚午 | 戊子 |
| kcb-23 | 빈 | 1988-10-09 01:59 | 3기 서머타임 끝 바로 앞 | 1988-10-08T15:59Z | 10-09 00:59 | 丁酉 | 庚子 |
| kcb-24 | 빈 | 1988-10-09 03:00 | 끝 바로 뒤 | 1988-10-08T18:00Z | 10-09 03:00 | 丁酉 | 壬寅 |
| kcb-25 | 해외 | 1987-07-15 00:30 | 해외 출생지 | 바꾸기 전 덤프 값 | `legacy` | 바꾸기 전 덤프 값 | 바꾸기 전 덤프 값 |

- kcb-25 의 출생지는 입력 화면 출생지 목록에서 나라가 한국이 아닌 첫 항목이고 `tzOffsetMinutes` 는 그 항목이 입력에 싣는 값이다. 고른 항목 id 를 fixture 에 적는다.
- 기둥 시계 칸의 해는 입력 해와 같다.

## 3. 시험 파일 나눔(S4a 제안)

| 파일 | TC |
|---|---|
| `thai.test.ts` | 001, 002 |
| `lunar.test.ts` | 003 |
| `clock-history.test.ts` | 004, 005 |
| `longitude-zi.test.ts` | 006, 008 |
| `basis-notice.test.ts` | 009, 010 |
| `regeneration.test.ts` | 007, 011, 012, 013 |
| `events.test.tsx` | 014, 015, 016, 017 |

공통 머리(`beforeAll`·`afterEach`)는 `blockNetwork()` 와 되돌리기, fixture 읽기만 한다(plan-qa-07).

## 4. TC 원문(테스트 계획 2절·2a절)

### TC-reading-accuracy-calendar-001 태국 세 요일 여섯 칸이 출처 표와 같고 칸마다 출처나 출처 없음이 있다
verifies: AC-reading-accuracy-calendar-001; oracle: integration

- 전제: 2.1 표를 옮긴 `fixtures/thai-source-table.json`, 바꾸기 전 덤프의 `thaiDays`. 새 빌드의 `computeThai`·`THAI_DAY_SOURCE_TABLE`·`thaiSourceGaps`.
- 동작: 화요일 2000-03-14 12:00, 수요일 낮 2000-03-15 12:00, 수요일 밤 2000-03-15 20:00 으로 `computeThai({ date, time })` 를 부른다. `raw.day.direction`·`raw.day.avoidColor` 를 `ko` 이름표로 읽는다.
- 관측 결과: 출처가 있는 세 칸(세 요일의 피할 색)은 표 값과 같다. 「출처 없음」 세 칸(행운 방향)은 덤프 `thaiDays` 의 같은 요일 값과 같다. fixture 여섯 칸마다 `source` 가 `{ name, url, checkedAt }`(셋 모두 비어 있지 않고 `checkedAt` 은 `YYYY-MM-DD`)이거나 `'none'` 이다. `THAI_DAY_SOURCE_TABLE` 의 여섯 칸 `value`·`source` 가 fixture 와 같다. `thaiSourceGaps()` 가 세 요일의 `direction` 세 칸을 담고 그 밖은 담지 않는다.

### TC-reading-accuracy-calendar-002 나머지 다섯 요일의 행운 방향과 피할 색 열 칸이 바꾸기 전과 같다
verifies: AC-reading-accuracy-calendar-001; oracle: integration; baseline: green

- 전제: 바꾸기 전 덤프의 `thaiDays`. 다섯 요일은 월·목·금·토·일이다.
- 동작: 요일마다 그 요일 2000-03-13(월)~2000-03-19(일) 12:00 으로 `computeThai` 를 부른다.
- 관측 결과: 다섯 요일의 `direction`·`avoidColor` 열 칸이 덤프와 완전 일치한다.

### TC-reading-accuracy-calendar-003 1920~2030년 음력 초하루 기준값이 두 방향 변환과 모두 같고 바꾸기 전 덤프는 2017년 2월에서 다르다
verifies: AC-reading-accuracy-calendar-002; oracle: integration

- 전제: `blockNetwork()` 를 부른 시험 문맥. `fixtures/kasi-lunar-months.json`. 바꾸기 전 덤프의 `lunarMonths`.
- 동작: `fetch('https://example.com')`·`net.connect`·`dns.lookup` 을 불러 본다. 기준값 줄마다 `solarToLunar(solarStart)`, `solarToLunar(solarStart 하루 전)`, `lunarToSolar({ year: lunarYear, month: lunarMonth, day: 1, leap })` 를 부른다. `lunarMonthStarts(1920, 2030)` 로 새 빌드가 내는 달 시작 목록을 얻는다. 덤프 `lunarMonths` 를 기준값과 견준다.
- 관측 결과: 네트워크 호출 셋이 모두 오류로 끝난다. 묶음이 자체 검사를 통과하고 `source`·`extractedAt` 이 있다. 모든 줄에서 `solarToLunar(solarStart)` 가 같은 해·달·윤달 여부의 1일이고, 하루 전은 다른 달의 29일이나 30일이며, `lunarToSolar` 가 `solarStart` 다. `lunarMonthStarts(1920, 2030)` 의 두 방향 목록이 저마다 기준값과 줄 수까지 같다. 기준값에 2017년 2월(평달) `2017-02-26` 줄이 있고 새 빌드가 그와 같다. 덤프 `lunarMonths` 는 기준값과 하나 이상 다르고 그 가운데 2017년 2월이 있다. 실패 메시지에는 어긋난 달마다 해·달·윤달과 두 날짜를 모두 적는다.

### TC-reading-accuracy-calendar-004 이력 경계 표의 모든 행이 기대한 출생 순간과 일주·시주로 나온다
verifies: AC-reading-accuracy-calendar-003; oracle: integration

- 전제: `fixtures/korea-clock-boundaries.json` 과 이력 표. 바꾸기 전 덤프의 `kcb-25` 표본.
- 동작: `KOREA_CLOCK_HISTORY` 를 이력 표와 견주고 `KOREA_CLOCK_HISTORY_SOURCE` 를 읽는다. 행마다 `birthInstant(input)`, `pillarClock(input)`, `computePillars(input)` 를 부른다.
- 관측 결과: `KOREA_CLOCK_HISTORY` 가 이력 표와 행 수·값까지 같고 `KOREA_CLOCK_HISTORY_SOURCE` 의 이름·주소·확인 날짜가 비어 있지 않다. kcb-01~24 의 `birthInstant(input).utcMs` 가 기대 출생 순간과 같다. gap 행(kcb-02)은 `gap: true`, overlap 행(kcb-06·09·21)은 `overlap: true` 이고 다른 행은 둘 다 false 다. kcb-01~24 의 `pillarClock(input)` 이 `basis: 'standard'` 이고 날짜·시각이 기대 기둥 시계와 같다. kcb-01~24 의 일주·시주가 표의 간지와 같고 따로 셈한 값과도 같다. kcb-25 는 `pillarClock(input).basis` 가 `'legacy'` 이고 `birthInstant(input).utcMs` 와 네 기둥이 덤프의 같은 표본 `instantUtcMs`·`pillars` 와 같다.

### TC-reading-accuracy-calendar-005 이력 경계 표의 모든 행이 수비학 값과 태국 요일을 바꾸기 전 그대로 낸다
verifies: AC-reading-accuracy-calendar-003; oracle: integration; baseline: green

- 전제: 이력 경계 표 25행과 덤프의 같은 id 표본.
- 동작: 행마다 `computeBirthReadings(input)` 를 부른다.
- 관측 결과: 25행 모두 수비학 값과 태국 요일 키가 덤프의 `numerology`·`thaiDayKey` 와 완전 일치한다.

### TC-reading-accuracy-calendar-006 경도·23시 경계 표의 모든 행이 기대한 기둥 시계와 일주·시주로 나온다
verifies: AC-reading-accuracy-calendar-004; oracle: integration

- 전제: `fixtures/longitude-zi-boundaries.json`. 새 빌드의 `koreanBirthplaceOf`·`birthplaceClassOf`·`pillarClock`·`computePillars`·`ZI_HOUR_RULE`·`LATE_ZI_HOUR_STEM`·`PILLAR_CLOCK_MINUTES_PER_DEGREE`.
- 동작: 행마다 위 함수를 부른다. fixture 머리에 23시대 규칙의 출처(이름·주소·확인 날짜)와 세 출생지 id·좌표를 적는다.
- 관측 결과: lzb-01~17 은 `birthplaceClassOf` 가 `'korea'` 이고 `pillarClock` 의 `basis` 가 `'mean_solar'` 다. lzb-18~20 은 `'empty'`·`'standard'` 다. 행마다 `pillarClock` 의 날짜와 시각(초까지, `seconds` 칸 포함)이 기대 기둥 시계와 1밀리초 안에서 같다. 기대 기둥 시계는 시험 안에서 「UT + 경도 × 4분」 으로 따로 셈한 값과도 같다. 행마다 일주·시주가 표의 간지와 같고 따로 셈한 값과도 같다. 세 출생지의 경도가 서로 다르다. `ZI_HOUR_RULE` 이 `'day_changes_at_00'`, `LATE_ZI_HOUR_STEM` 이 `'next_day'`, `PILLAR_CLOCK_MINUTES_PER_DEGREE` 가 4 다. fixture 의 23시대 규칙 출처가 비어 있지 않다.

### TC-reading-accuracy-calendar-007 배포 첫 화면에 서비스 이름이, 유형 페이지에 유형 이름이 보이고 유형 페이지 주소 목록이 바꾸기 전과 같다
verifies: AC-reading-accuracy-calendar-006; oracle: integration; baseline: green

- 전제: release.json 스모크 두 주소(`/` 와 `/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4`). 바꾸기 전 덤프의 `typePagePaths`.
- 동작: 시험 안에서 앱의 `/` 와 위 유형 페이지 라우트를 서버 렌더한 HTML 을 얻는다(앞 에픽 TC-reading-accuracy-fix-009 가 쓴 라우트 렌더 도움). 새 빌드의 유형 페이지 주소 목록을 얻는다(ADR-0032 공개 페이지 등록).
- 관측 결과: `/` HTML 에 「교차운세」 가 있다. 유형 페이지 HTML 에 「구름을 딛는 매」 가 있다. 주소 목록이 덤프 `typePagePaths` 와 순서를 무시하고 같다.

### TC-reading-accuracy-calendar-008 점검 표본 가운데 출생 시각을 모르는 표본은 일주가 바꾸기 전과 같다
verifies: AC-reading-accuracy-calendar-004; oracle: integration; baseline: green

- 전제: 점검 표본 가운데 시각 모름 300건과 덤프의 같은 id `pillars`.
- 동작: 표본마다 `computePillars(input)` 를 부른다.
- 관측 결과: 300건 모두 일주가 덤프와 완전 일치한다. 300건 가운데 빈 출생지와 한국 출생지가 저마다 1건 이상이다.

### TC-reading-accuracy-calendar-009 언어마다 시각 아는 결과와 모르는 결과에 계산 기준 문구가 한 곳 있고 여섯 항목이 글로 보인다
verifies: AC-reading-accuracy-calendar-005; oracle: integration

- 전제: `AppLocale` 전부(지금 `ko`·`en`). 시각 아는 표본 `cal-0000`, 시각 모르는 표본 `cal-0003`.
- 동작: 언어와 표본마다 `renderPersonalResultHtml(input, locale)` 로 HTML 을 얻는다. 넷 모두 같은 검사를 한다.
- 관측 결과: `[data-calc-basis]` 요소가 정확히 하나다. 그 안의 `[data-basis-item]` 이 여섯이고 id 가 `day_boundary`·`late_zi_hour`·`longitude`·`clock_history`·`lunar`·`thai_source` 순서다. 항목마다 글이 비어 있지 않고 `hidden`·`aria-hidden="true"` 가 붙지 않으며 닫힌 `<details>` 안에 있지 않다. 문구 뿌리도 접힌 구획이 아니다. 항목 글에 아래 낱말이 든다(대소문자 무시).

  | 항목 | ko | en |
  |---|---|---|
  | `day_boundary` | 자정 | midnight |
  | `late_zi_hour` | 23 | 23 |
  | `longitude` | 경도 | longitude |
  | `clock_history` | 서머타임 | daylight saving |
  | `lunar` | 한국천문연구원 | Korea Astronomy and Space Science Institute |
  | `thai_source` | Wongnai, 출처를 찾지 못해 | Wongnai, no source |

  시각 아는 결과와 모르는 결과의 여섯 항목 글이 같은 언어 안에서 같다. 언어마다 `calculationBasisNotice(locale).items` 의 글이 HTML 항목 글과 같다. jsdom 에 같은 결과 화면을 그리고 동의 수락 뒤 문구를 눌러도 `trackEvent` 호출이 늘지 않는다.

### TC-reading-accuracy-calendar-010 언어마다 생년월일 입력 화면의 입력 칸 수와 칸 이름이 바꾸기 전과 같다
verifies: AC-reading-accuracy-calendar-005; oracle: integration; baseline: green

- 전제: 바꾸기 전 덤프의 `inputFields`.
- 동작: `AppLocale` 마다 `renderBirthInputFields(locale)` 를 부른다.
- 관측 결과: 언어마다 칸 목록이 덤프와 순서·개수·`name`·보이는 이름표까지 같다. 덤프의 언어 집합이 `AppLocale` 과 같다.

### TC-reading-accuracy-calendar-011 재생성을 두 번 돌리면 바이트가 같고 커밋된 유형 자료·골든과 같다
verifies: AC-reading-accuracy-calendar-006; oracle: integration

- 전제: 작업 트리에 커밋되지 않은 변경이 없다.
- 동작: `regenerateTwiceWithReport(<임시 A>, <임시 B>)` 를 부른다. `node apps/web/scripts/regenerate-reading-data.ts --check` 를 자식 프로세스로 돌린다(테스트 계획의 `tsx` 대신 저장소 실행 꼴).
- 관측 결과: `identical` 이 true 이고 `diff` 가 비어 있다. 두 번의 보고 JSON 도 바이트가 같고 끝 줄바꿈이 하나다. A 의 생성 파일마다 저장소의 같은 경로 파일과 바이트가 같다. `--check` 종료 코드가 0 이다.

### TC-reading-accuracy-calendar-012 재생성 출력에 표본 크기와 다섯 갈래·전체의 바뀐 비율이 숫자로 나온다
verifies: AC-reading-accuracy-calendar-006; oracle: integration

- 전제: 바꾸기 전 덤프와 점검 표본.
- 동작: `node apps/web/scripts/regenerate-reading-data.ts --out-dir <임시> --report <임시>/impact.json` 을 자식 프로세스로 돌린다. 덤프 사본에서 한 표본의 `fingerprint` 를 바꾼 파일을 만들어 `--base <그 사본>` 으로 한 번 더 돌린다.
- 관측 결과: 첫 실행 종료 코드가 0 이다. 표준 출력에 `READING_REGEN_BRANCHES sample=1200 all=<r>/<r> thai_source=<r>/<r> lunar_ut=<r>/<r> clock_history=<r>/<r> longitude=<r>/<r> late_zi_rule=<r>/<r>` 꼴 줄이 한 줄 있다. `<r>` 은 0 이상 1 이하, 소수 넷째 자리까지의 수다. 앞은 결과가 바뀐 비율, 뒤는 유형 키가 바뀐 비율이다. 앞 증분의 `READING_REGEN_IMPACT` 줄도 그대로 있다. `impact.json` 의 `sampleSize` 가 1200, `total`·`branches`(다섯 키 모두)가 표준 출력 줄과 같은 값이고 `typePagePathsUnchanged` 가 true 다. `total.resultChanged`, `branches.thai_source.resultChanged`, `branches.longitude.resultChanged` 는 0 보다 크다. 바꾼 덤프로 돌린 두 번째 실행은 종료 코드 3 이다.

### TC-reading-accuracy-calendar-013 앱 운영 경로가 갈래를 끄는 내부 경로를 부르지 않는다
verifies: AC-reading-accuracy-calendar-006; oracle: integration; baseline: green

- 전제: Source 저장소 루트.
- 동작: `findInternalCorrectionImports(<저장소 루트>)` 를 부른다. 시험 안에서도 `apps/web/app`·`apps/web/server`·`apps/web/components` 아래 파일을 정규식 `/internal\/corrections/` 로 따로 훑는다.
- 관측 결과: 두 결과가 모두 빈 목록이다.

### TC-reading-accuracy-calendar-014 결과 항목 반응 저장이 성공하면 동의 뒤에만 trait_feedback 이 한 번 난다
verifies: AC-reading-accuracy-calendar-005; oracle: widget; baseline: green; observes: EVT-reading-accuracy-calendar-01

- 전제: 표본 `cal-0000` 입력으로 개인 결과 화면을 jsdom 에 그린다. 반응 저장 요청은 성공으로 돌려주는 가짜다.
- 동작: 동의 전에 한 항목의 맞다를 누른다. 동의 수락(`[data-sdlc-consent=accept]`) 뒤 같은 항목의 아니다를 누른다.
- 관측 결과: 동의 전에는 `trackEvent` 호출이 없다. 동의 뒤 `trait_feedback` 이 한 번 그 항목의 `axis` 와 `value: 'no'` 로 난다. 매개변수에 생년월일·성별·출생 시각·출생지가 없다.

### TC-reading-accuracy-calendar-015 같은 세션에서 아니다 뒤 맞다로 바꾸면 마지막 trait_feedback 의 value 가 yes 다
verifies: AC-reading-accuracy-calendar-005; oracle: widget; baseline: green; observes: EVT-reading-accuracy-calendar-02

- 전제: TC-014 와 같은 화면, 동의 수락 상태.
- 동작: 한 항목에서 아니다를 누르고 저장이 끝난 뒤 맞다로 바꾼다. 저장이 실패로 돌아오게 한 누름도 한 번 한다.
- 관측 결과: 성공한 두 누름에 `trait_feedback` 이 차례로 `value` `no`, `yes` 로 나고 마지막 호출의 `value` 가 `yes` 다. 실패한 누름에는 이벤트가 나지 않는다.

### TC-reading-accuracy-calendar-016 개인 결과 화면이 그려지면 result_view 가 한 번 난다
verifies: AC-reading-accuracy-calendar-005; oracle: widget; baseline: green; observes: EVT-reading-accuracy-calendar-03

- 전제: 동의 수락 상태에서 표본 `cal-0000` 입력의 개인 결과 화면.
- 동작: 화면을 그리고 같은 화면 안에서 다시 렌더를 한 번 일으킨다.
- 관측 결과: `result_view` 가 한 번만 난다. 동의 전에 그리면 나지 않는다.

### TC-reading-accuracy-calendar-017 접힌 구획을 펼치면 구획마다 처음 한 번 result_section_open 이 난다
verifies: AC-reading-accuracy-calendar-005; oracle: widget; baseline: green; observes: EVT-reading-accuracy-calendar-04

- 전제: 동의 수락 상태의 개인 결과 화면. 접힌 구획이 둘 이상이다.
- 동작: 구획 하나를 펼치고, 접고, 다시 펼친다. 다른 구획 하나를 펼친다.
- 관측 결과: `result_section_open` 이 두 번 나고 두 호출의 `section` 은 서로 다른 구획 이름이다. 접힌 구획 이름 목록이 앞 에픽 시험의 목록과 같다.
