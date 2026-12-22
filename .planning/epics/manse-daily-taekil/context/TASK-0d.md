# TASK-0d 정본 사본

워커는 Product 를 읽지 못한다. 아래는 이 task 가 따르는 테스트 계획 원문과 고정 파일 규칙이다. 테스트 계획 원문은 고치지 않고 옮겼다. 이 에픽 Source 의 실제 이름은 `context/TASK-0a.md` 3절과 TASK-0a 가 쓴 `impl/TASK-0a.md` 확인 표가 정본이다. 원문이 ADR 문서 기준 이름(숫자 번호 `Stem`, 영문 `Element`)을 쓴 자리는 그 표의 이름으로 읽는다.

## 1. 테스트 계획 1절 범위와 전략(원문)

원본: product/epics/manse-daily-taekil/test-plan.md (git_blob dc701e176a83341942bcd2b0d59fea6f4d3ffe7c).

AC 여덟을 자동 TC 열하나(001~011)로 덮는다. 모두 순수 계산을 Node 환경 Vitest 에서 실제 엔진 모듈과 고정 기준값 파일로 돌리는 integration TC 다. 화면·네트워크·시계를 쓰지 않는다. 지표 이벤트 셋은 이 증분이 보내지 않으므로(PRD 4절, ADR-0071 2절 8) 취합 디자인 에픽이 입구를 운영에 낸 뒤 사람이 확인하는 TC-012(`phase: post_deploy`)가 `observes` 로 잇는다.

TC 는 구현 task 하나로 green 이 되게 모듈 경계로 나눴다. 공용 음력 변환(`lunar/`)은 TC-006, 만세력(`manse/`)은 TC-001·002·003·010, 오늘의 일진(`iljin/`)은 TC-004·005, 택일(`taekil/`)은 TC-007·008·011, 글 표(`manse-texts/`)는 TC-009 가 본다. AC-manse-daily-taekil-006 은 음력 변환(TC-006)과 택일 날 표시(TC-007)로, AC-manse-daily-taekil-008 은 글 표(TC-009)·만세력 결과(TC-010)·택일 결과(TC-011)로 나눴다. 한 TC 가 다른 task 가 채울 상수(예: `MANSE_RULES_TEXT`·`DAILY_TEXTS`)를 견주지 않는다. 결과 글은 결과 값 자체로 판정한다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0071 6절과 기존 이름) |
|---|---|---|
| integration | Node 환경 Vitest 가 `@crossfate/engines/date-tools`(ADR-0071 2절 7. 하위 경로가 없으면 TASK-0a 가 적은 파일 경로)와 기존 엔진 함수를 직접 import 하고 `fixtures/` 고정 파일과 견준다 | `computeManseTable`·`HIDDEN_STEMS`, `dailyIljin`·`todayKst`·`TEN_GOD_LABEL_KO`, `solarToLunar`·`isSonFreeDay`·`LUNAR_TABLE_RANGE`, `pickTaekil`·`TAEKIL_MAX_PICKS`·`TAEKIL_RULES`, `DAILY_TEXTS`·`TAEKIL_REASON_TEMPLATES`·`MANSE_RULES_TEXT`·`TAEKIL_RULES_TEXT`·`DISCLAIMER_TEXT`·`listAllTextTemplates`. 기존: `computePillars`·`BirthInput`·`tenGod`·`dayPillar`·`Stem`·`Branch`·`Pillar`·`TenGod`, 기존 대운 계산(이름은 TASK-0a 가 ADR-0071 N절에 적는다) |
| device_manual | 운영에서 GA4 DebugView(또는 실시간 보고서)로 이벤트를 사람이 본다 | analytics-spec EVT-01~03 |

공통 정의(테스트 안 상수와 도우미, 시험 파일들이 같은 도우미 파일 `test/acceptance/manse-daily-taekil/helpers.ts` 에서 import 한다. 도우미는 엔진의 새 모듈을 import 하지 않는다):

- 간지 글: `STEMS_KO = ['갑','을','병','정','무','기','경','신','임','계']`, `BRANCHES_KO = ['자','축','인','묘','진','사','오','미','신','유','술','해']`. `ganji(p: Pillar) = STEMS_KO[p.stem] + BRANCHES_KO[p.branch]`. 고정 파일의 간지는 이 두 글자 꼴이다(한자 자료는 옮길 때 이 꼴로 바꾼다).
- 출생 입력: `birth(date, time?, gender?)` 는 기존 `BirthInput` 을 만든다. 출생지는 넣지 않는다(기존 기본값). 칸 이름은 ADR-0026 의 이름이고 TASK-0a 가 실제 이름을 확인한다.
- 독립 십신: `expectedTenGod(dm: Stem, other: Stem)` 은 테스트 안 계산이다. 오행은 천간 `[목,목,화,화,토,토,금,금,수,수]`, 음양은 짝수 번호가 양이다. 같은 오행이면 비견(음양 같음)·겁재, 내가 낳으면 식신·상관, 내가 이기면 편재·정재, 나를 이기면 편관·정관, 나를 낳으면 편인·정인이고 각 쌍의 앞이 음양 같음이다. `TEN_GOD_KO_REF` 는 그 한국어 이름 열 개다. 테스트 머리에서 `expectedTenGod` 가 기존 `tenGod` 와 100조합 모두 같은 십신인지 먼저 본다(어긋나면 기존 계산의 십신 정의를 따르고 그 사실을 N절에 적는다).
- 독립 지장간: `HIDDEN_STEMS_REF` 는 여기·중기·정기 순의 표다. 자 [임,계], 축 [계,신,기], 인 [무,병,갑], 묘 [갑,을], 진 [을,계,무], 사 [무,경,병], 오 [병,기,정], 미 [정,을,기], 신 [무,임,경], 유 [경,신], 술 [신,정,무], 해 [무,갑,임]. 지지 본기는 각 줄의 마지막 천간이다. 기존 결과 계산에 지장간 표가 있으면 그것이 기준이고 이 표는 쓰지 않는다(ADR-0071 2절 2).
- 기준 표본 `SAMPLES`(`fixtures/manse-samples.json`): 아래 표의 32개다. 표본마다 `id`·`input`(날짜·시각·성별)·`tags`·`corrected`(기존 결과 계산의 보정 규칙을 적용한 보정 날짜·시각, 출생 시각 없으면 null)·`expected`(연·월·일·시 간지 글, 시각 없으면 시 null)·`note`(어떤 자료의 어떤 값에서 옮겼는지) 를 적는다. 테스트 머리에서 32개이고 `tags` 에 `jeolip`·`midnight`·`leap`·`dst`·`no_time`·`no_gender` 가 하나 이상씩 있는지 먼저 본다.

| id | 양력 날짜 | 시각(한국 표준시 표기) | 성별 | tags | 고른 까닭 |
|---|---|---|---|---|---|
| S01 | 1950-06-15 | 10:30 | 남 | | 서머타임 기간 경계 밖 일반 |
| S02 | 1965-03-21 | 14:00 | 여 | | 일반 |
| S03 | 1972-11-08 | 06:45 | 남 | | 일반 |
| S04 | 1980-01-01 | 00:30 | 여 | midnight | 경도 보정이 있으면 앞 날로 넘어간다 |
| S05 | 1988-08-08 | 08:08 | 남 | dst | 1988 서머타임 기간 |
| S06 | 1995-12-25 | 19:20 | 여 | | 일반 |
| S07 | 2000-02-29 | 12:00 | 남 | | 윤년 2월 29일 |
| S08 | 2010-07-07 | 03:15 | 여 | | 일반 |
| S09 | 2020-05-05 | 21:40 | 남 | | 일반 |
| S10 | 2026-12-22 | 09:00 | 여 | | 일반 |
| S11 | 1984 입춘 날 | 절입 시각 −60분 | 남 | jeolip | 연주·월주가 앞 해·축월 |
| S12 | 1984 입춘 날 | 절입 시각 +60분 | 남 | jeolip | 연주·월주가 새 해·인월 |
| S13 | 2001 경칩 날 | 절입 시각 −60분 | 여 | jeolip | 월주 인월 |
| S14 | 2001 경칩 날 | 절입 시각 +60분 | 여 | jeolip | 월주 묘월 |
| S15 | 1999 소한 날 | 절입 시각 −60분 | 남 | jeolip | 월주 자월, 연주는 앞 해 그대로 |
| S16 | 1999 소한 날 | 절입 시각 +60분 | 남 | jeolip | 월주 축월, 연주는 앞 해 그대로 |
| S17 | 1992-04-10 | 23:40 | 남 | midnight | 보정 뒤에도 23시대(야자시 규칙) |
| S18 | 1992-04-11 | 00:40 | 남 | midnight | S17 의 한 시간 뒤 |
| S19 | 2005-09-30 | 23:50 | 여 | midnight | 23시대 |
| S20 | 2005-10-01 | 00:20 | 여 | midnight | 경도 보정이 있으면 앞 날 23시대 |
| S21 | 2020-06-01 | 12:00 | 남 | leap | 2020 윤4월 안 |
| S22 | 2023-04-01 | 12:00 | 여 | leap | 2023 윤2월 안 |
| S23 | 2017-07-01 | 12:00 | 남 | leap | 2017 윤5월 안 |
| S24 | 1987-07-15 | 12:00 | 남 | dst | 1987 서머타임 기간 |
| S25 | 1988-06-01 | 01:30 | 여 | dst, midnight | 서머타임과 경도 보정으로 앞 날로 넘어갈 수 있다 |
| S26 | 1957-08-01 | 08:00 | 남 | dst | 1950년대 서머타임 기간 |
| S27 | 1977-10-10 | 없음 | 남 | no_time | |
| S28 | 2003-03-03 | 없음 | 여 | no_time | |
| S29 | 1985-05-15 | 15:00 | 없음 | no_gender | |
| S30 | 1999-09-09 | 09:09 | 없음 | no_gender | |
| S31 | 1970-01-01 | 없음 | 없음 | no_time, no_gender | |
| S32 | 2027-01-01 | 00:10 | 여 | midnight | 시험 해 첫날 자정 직후 |

- 기준값 옮기는 규칙(고정 파일을 쓰는 TASK-0b 가 따른다): 출처는 한국천문연구원 음양력 자료(일진·세차·음력 날짜)와 24절기 자료(절입 시각)다. 운영 코드는 이 자료를 부르지 않는다. (가) 보정 시각은 기존 결과 계산의 규칙(ADR-0033 `ZI_HOUR_RULE`·절입 처리, 서머타임·경도 보정)을 문서대로 손으로 적용한 값이다. (나) 연주는 보정 시각이 그 양력 해 입춘 절입 시각 뒤면 그 해, 앞이면 앞 해이고 그 해의 간지는 천문연 자료에서 그 해 음력 설 뒤 날의 세차 값이다. (다) 월주는 12절(입춘·경칩·청명·입하·망종·소서·입추·백로·한로·입동·대설·소한)의 천문연 절입 시각으로 월 지지를 정하고 월 천간은 연간에서 오호둔(갑·기년 병인월부터)으로 낸다. 천문연 월건 값이 있으면 절입 날이 아닌 표본에서 같은지 옮길 때 맞춰 보고 다르면 `note` 에 적는다. (라) 일주는 보정 날짜(`ZI_HOUR_RULE` 이 23시대를 다음 날로 넘기는 규칙이면 다음 날)의 천문연 일진이다. (마) 시주는 보정 시각의 두 시간 구간으로 지지를 정하고 천간은 일간에서 오서둔(갑·기일 갑자시부터)으로 내되 23시대는 `ZI_HOUR_RULE` 대로다. 절입 표본은 ±60분이라 경도 보정(약 30분)이 있어도 절입 앞뒤가 바뀌지 않는다. 시각 없음 표본은 절입 날이 아니다. 천문연 자료와 월력요항이 어긋나는 날을 만나면 `note` 에 그 날과 고른 쪽을 적는다(PRD N절).
- 2027 기준값 `KASI_2027`(`fixtures/kasi-2027.json`): 2027-01-01 부터 2027-12-31 까지 날마다 `{ date, lunar: { year, month, day, leap }, iljin }` 한 줄이고 천문연 음양력 자료에서 옮긴다. 테스트 머리에서 365줄이고 날짜가 빠짐없이 이어지며 `lunar.day` 가 1~30 인지 먼저 본다.
- 일간 열 입력 `DM10`: `birth('1990-06-01' … '1990-06-10', '12:00', 'male')` 열 개. 테스트 머리에서 기존 `computePillars` 의 일간이 열 개 모두 다르고 0~9 를 다 덮는지 먼저 본다(정오라 보정이 날짜를 넘기지 않는다).
- 일진 열 날짜 `D10`: `'2027-01-01'` … `'2027-01-10'`. 테스트 머리에서 기존 `dayPillar` 의 천간이 열 개 모두 다른지 먼저 본다.
- 목적 `PURPOSES = ['move','marriage','opening','contract']`, 달 `MONTHS_2027 = '2027-01' … '2027-12'`.
- 금지 낱말 `FORBIDDEN`(AC-008 정본, 엔진에 넣지 않는다): 겁주는 말 `죽음`·`사망`·`사고`·`재앙`·`재난`·`횡액`·`액운`·`흉사`·`불길`·`저주`·`파멸`·`망하`·`큰일 나`·`화를 입`, 건강 조언 `질병`·`병원`·`수술`·`입원`·`치료`·`진단`·`복용`·`건강검진`, 투자 조언 `투자`·`주식`·`코인`·`부동산`·`매수`·`매도`·`대출`·`수익률`·`재테크`·`복권`·`로또`. 판정은 글에 그 문자열이 들어 있는지(부분 문자열)다. 걸린 글과 낱말을 실패 메시지에 낸다.
- 규칙·참고 문장 표지: 만세력 규칙 글은 `서머타임`·`경도`·`야자시` 를 모두 담는다. 택일 규칙 글은 `손 없는 날` 과 `일간` 을 담는다. 참고용 문장은 `오락` 과 `참고` 를 모두 담는다. 이 표지는 테스트 안 독립 문자열이다.

원문의 「TASK-0b」 는 이 에픽에서 TASK-0d 다(인수 시험 경로가 QA 소유라 QA task 가 쓴다).

## 2. 테스트 계획 2절 테스트 케이스(원문)

### TC-manse-daily-taekil-001 기준 표본의 연·월·일주는 공개 기준값과, 시주는 보정 규칙으로 손으로 낸 값과 같다
verifies: AC-manse-daily-taekil-001; oracle: integration

- 전제: 1절 `SAMPLES`·`ganji`·`birth`·기준값 옮기는 규칙. 표본 수와 tags 덮기를 먼저 본다. leap 표본은 `note` 에 천문연 음력이 윤달(leap)이라고 적혀 있는지 먼저 본다.
- 동작: 표본마다 `computeManseTable(birth(...))` 를 부른다.
- 관측 결과: 32개 모두 `ok === true` 다. `ganji(year.pillar)`·`ganji(month.pillar)`·`ganji(day.pillar)` 가 `expected` 의 연·월·일과 같다. 시각이 있는 표본은 `ganji(hour.pillar)` 가 `expected.hour` 와 같고 시각이 없는 표본은 `hour === null` 이다. 실패 메시지에 표본 id·tags·`corrected` 를 낸다.

### TC-manse-daily-taekil-002 만세력 표 자료가 기존 결과 계산의 값과 같고 두 번 넣어도 같다
verifies: AC-manse-daily-taekil-002; oracle: integration

- 전제: 1절 `SAMPLES`·`birth`·`HIDDEN_STEMS_REF`·`expectedTenGod`. 기존 `computePillars`·`tenGod` 와 기존 대운 계산을 직접 부른다.
- 동작: 표본마다 (1) `computeManseTable` 을 두 번 부른다. (2) 같은 입력으로 기존 `computePillars`·기존 대운 계산을 부른다.
- 관측 결과: 32개 모두 두 결과가 `toStrictEqual` 로 같고 `JSON.stringify` 가 같다. 네 기둥 간지가 기존 `computePillars` 의 네 기둥과 같고 `dayMaster` 가 기존 일주 천간이다. 기둥마다 `stemTenGod` 은 일주는 `'day_master'`, 나머지는 `tenGod(dayMaster, 기둥 천간)` 이고 `branchTenGod` 은 `tenGod(dayMaster, 지지 본기)` 다. `hiddenStems` 의 천간 차례가 기존 지장간 값(없으면 `HIDDEN_STEMS_REF`)과 같고 각 `tenGod` 이 `tenGod(dayMaster, 그 천간)` 이다. `elements` 가 기존 오행 분포 값(없으면 천간과 지지 본기로 센 테스트 안 값)과 같고 합이 시각 있으면 8, 없으면 6 이다. 성별이 있는 표본은 `daewoon.rows` 가 정확히 10줄이고 `direction` 과 첫 줄 `startAge`·간지가 기존 대운 값과 같으며, 기존 계산이 낸 줄은 줄마다 시작 나이·간지가 같고, 이어지는 줄은 앞 줄에서 60갑자 한 칸씩 `direction` 쪽으로 나아가고 `startAge` 가 10씩 는다. `index` 는 0~9 차례다.

### TC-manse-daily-taekil-003 출생 시각·성별이 없거나 날짜가 잘못된 입력에 빈 칸과 까닭이 나오고 예외가 없다
verifies: AC-manse-daily-taekil-003; oracle: integration

- 전제: 1절 `birth`. 지원 범위 경계 `RANGE_FROM`·`RANGE_TO` 는 TASK-0a 가 ADR-0071 N절에 적은 기존 출생 입력의 지원 범위다. 테스트 머리에서 `RANGE_FROM`·`RANGE_TO` 날 정오 입력이 `ok === true` 인지 먼저 본다(경계 안쪽이 실제로 통한다).
- 동작: (가) `SAMPLES` 의 no_time 표본(S27·S28·S31). (나) no_gender 표본(S29·S30·S31). (다) 없는 날짜 `2027-02-30`·`2023-02-29`·`2027-04-31`·`2027-13-01`. (라) `RANGE_FROM` 하루 앞과 `RANGE_TO` 하루 뒤. 모두 `computeManseTable` 을 `expect(() => …).not.toThrow()` 안에서 부른다.
- 관측 결과: (가) `ok === true`, `hour === null`, `elements` 의 합이 6 이고 연·월·일 세 기둥의 천간과 지지 본기로 센 값과 같다. (나) `ok === true`, `daewoon === null`, `daewoonMissingReason === 'no_gender'`. 성별이 있는 표본은 `daewoonMissingReason === null` 이다. (다) 모두 `{ ok: false, error: 'invalid_date' }` 와 같다. (라) 모두 `{ ok: false, error: 'out_of_range' }` 와 같다. 예외가 0번이다.

### TC-manse-daily-taekil-004 2027년 날마다 오늘의 일진이 공개 기준값과 같고 오늘은 한국 시각 자정에 바뀐다
verifies: AC-manse-daily-taekil-004; oracle: integration

- 전제: 1절 `KASI_2027`·`ganji`·`birth`. 출생 입력은 S01 하나.
- 동작: (1) `KASI_2027` 의 날짜마다 `dailyIljin(birth(S01), date)` 를 부른다. (2) `todayKst` 를 `Date.UTC(2026, 11, 31, 14, 59, 59, 999)`·`Date.UTC(2026, 11, 31, 15, 0, 0, 0)`·`Date.UTC(2027, 0, 1, 14, 30)` 으로 부른다.
- 관측 결과: (1) 365일 모두 `ok === true`, `date` 가 넘긴 날짜와 같고 `ganji(iljin)` 이 `KASI_2027` 의 `iljin` 과 같다. 다른 날 수를 실패 메시지에 낸다(0 이어야 한다). (2) 차례대로 `'2026-12-31'`·`'2027-01-01'`·`'2027-01-01'` 이다(23시대를 다음 날로 넘기지 않는다). 이 결과는 시험 프로세스의 `TZ` 값과 상관없다(4절).

### TC-manse-daily-taekil-005 일간과 일진 천간 조합 100개마다 관계 이름이 든 하루 글이 하나 나오고 다시 넣어도 같다
verifies: AC-manse-daily-taekil-005; oracle: integration

- 전제: 1절 `DM10`·`D10`·`expectedTenGod`·`TEN_GOD_KO_REF`. 테스트 머리에서 `TEN_GOD_LABEL_KO` 의 값 열 개가 `TEN_GOD_KO_REF` 와 같은 집합인지 본다.
- 동작: `DM10` × `D10` 의 100조합마다 `dailyIljin(input, date)` 를 두 번 부른다.
- 관측 결과: 100조합 모두 `ok === true` 이고 두 결과가 `toStrictEqual` 로 같다. `dayMaster`·`iljin.stem` 의 조합 100개가 모두 다르다(10×10 을 다 덮는다). `relation === tenGod(dayMaster, iljin.stem)` 이고 `relationLabel` 이 `TEN_GOD_KO_REF[expectedTenGod(dayMaster, iljin.stem)]` 이다. `text.trim()` 이 비어 있지 않고 `text` 안에 `relationLabel` 이 들어 있다.

### TC-manse-daily-taekil-006 공용 음력 변환이 2027년 날마다 공개 기준값의 음력과 같고 손 없는 날 판정이 끝자리 9·0 이다
verifies: AC-manse-daily-taekil-006; oracle: integration

- 전제: 1절 `KASI_2027`. 테스트 머리에서 `LUNAR_TABLE_RANGE` 가 2027년을 덮는지 본다.
- 동작: (1) `KASI_2027` 의 날짜마다 `solarToLunar(date)` 를 부른다. (2) `isSonFreeDay` 를 `day` 1~30 의 `LunarDate`(평달·윤달 각각)로 부른다. (3) `solarToLunar('2027-02-30')`, `LUNAR_TABLE_RANGE.from` 하루 앞, `LUNAR_TABLE_RANGE.to` 하루 뒤.
- 관측 결과: (1) 365일 모두 결과가 `KASI_2027` 의 `lunar` 와 `toStrictEqual` 로 같다. (2) 참인 `day` 가 평달·윤달 모두 9·10·19·20·29·30 여섯뿐이다. (3) 셋 모두 `null` 이고 예외가 없다.

### TC-manse-daily-taekil-007 2027년 열두 달의 택일 결과에서 손 없는 날 표시가 공개 기준값의 음력 끝자리 9·0 날과 같다
verifies: AC-manse-daily-taekil-006; oracle: integration

- 전제: 1절 `KASI_2027`·`MONTHS_2027`·`PURPOSES`·`birth`. 출생 입력은 S01 하나. 기대 손 없는 날은 `KASI_2027` 에서 `lunar.day % 10` 이 9·0 인 날의 집합이고 테스트 안에서 센다.
- 동작: 달마다, 목적마다 `pickTaekil(birth(S01), purpose, month)` 를 부른다.
- 관측 결과: 48번 모두 `ok === true` 다. 달마다 `days` 의 날짜가 그 달 1일부터 마지막 날까지 빠짐없이 차례대로이고 `days[i].lunar` 가 `KASI_2027` 의 같은 날 `lunar` 와 같다. `sonFree` 가 참인 날의 집합이 기대 집합과 하루도 다르지 않다. 목적 넷의 `days` 가 서로 `toStrictEqual` 로 같다. 2027년 손 없는 날 수를 리포트에 남긴다(A-manse-daily-taekil-04 의 68·66 대조용이고 단언은 기대 집합과의 같음이다).

### TC-manse-daily-taekil-008 목적 넷·표본 일간·열두 달 조합마다 고른 날이 그 달 안이고 날마다 까닭이 있으며 고를 날이 없으면 빈 목록과 까닭 표지가 나온다
verifies: AC-manse-daily-taekil-007; oracle: integration

- 전제: 1절 `SAMPLES`·`PURPOSES`·`MONTHS_2027`·`expectedTenGod`·`TEN_GOD_KO_REF`. 입력은 `SAMPLES` 가운데 `ok` 인 32개다(일간이 다른 표본을 모두 담는다).
- 동작: 표본 × 목적 × 달 조합(1,536개)마다 `pickTaekil(input, purpose, month)` 를 두 번 부른다.
- 관측 결과: 모든 조합에서 `ok === true` 이고 두 결과가 `toStrictEqual` 로 같다. `picks.length` 가 0 이상 `TAEKIL_MAX_PICKS` 이하다. 고른 날마다 `date` 가 `month` 로 시작하고 같은 날짜의 `days` 항목과 `sonFree`·`iljin`·`relation`·`lunar` 가 같으며 `relation === tenGod(dayMaster, iljin.stem)`, `relationLabel === TEN_GOD_KO_REF[relation 의 십신]`, `reason.trim()` 이 비어 있지 않다. 고른 날의 `relation` 이 `TAEKIL_RULES[purpose].favored` 안이고 `TAEKIL_RULES[purpose].sonFree === 'required'` 면 `sonFree === true` 다. 고른 날 날짜가 서로 다르다. `picks` 가 비면 `emptyReason === 'no_pick'`, 비지 않으면 `emptyReason === null` 이다. 거짓 통과 막기로 목적마다 `picks` 가 빈 조합이 아닌 것이 하나 이상 있다. 빈 조합 수를 목적별로 리포트에 남긴다(ADR-0071 3절 Risks).

### TC-manse-daily-taekil-009 글 표의 모든 글에 금지 낱말이 없고 규칙 글과 참고용 문장이 표지를 담는다
verifies: AC-manse-daily-taekil-008; oracle: integration

- 전제: 1절 `FORBIDDEN`·규칙·참고 문장 표지. 이 TC 는 `manse-texts/` 만 import 한다.
- 동작: `listAllTextTemplates()` 를 부르고 `DAILY_TEXTS` 의 100칸, `TAEKIL_REASON_TEMPLATES` 의 모든 `sonFree`·`plain` 글, `MANSE_RULES_TEXT`·`TAEKIL_RULES_TEXT`·`DISCLAIMER_TEXT` 를 모은다.
- 관측 결과: `DAILY_TEXTS` 가 10×10 칸이고 칸마다 글이 비어 있지 않다. 모은 글이 모두 `listAllTextTemplates()` 안에 있다. `listAllTextTemplates()` 의 모든 글에 `FORBIDDEN` 낱말이 0건이다. `MANSE_RULES_TEXT` 가 만세력 규칙 표지 셋을, `TAEKIL_RULES_TEXT` 가 택일 규칙 표지 둘을, `DISCLAIMER_TEXT` 가 참고용 표지 둘을 담는다. `TAEKIL_REASON_TEMPLATES` 에 목적 넷이 모두 있다.

### TC-manse-daily-taekil-010 만세력 결과마다 쓴 규칙 글과 참고용 문장이 있고 금지 낱말이 없다
verifies: AC-manse-daily-taekil-008; oracle: integration

- 전제: 1절 `SAMPLES`·`FORBIDDEN`·규칙·참고 문장 표지. 이 TC 는 글 표 상수를 견주지 않고 결과 글만 본다.
- 동작: `SAMPLES` 32개마다 `computeManseTable` 을 부른다.
- 관측 결과: 모든 결과에서 `rules` 가 만세력 규칙 표지 셋을, `disclaimer` 가 참고용 표지 둘을 담는다. `rules`·`disclaimer` 에 `FORBIDDEN` 낱말이 0건이다.

### TC-manse-daily-taekil-011 택일 결과마다 쓴 규칙 글과 참고용 문장이 있고 실제로 나온 까닭 글에 금지 낱말이 없다
verifies: AC-manse-daily-taekil-008; oracle: integration

- 전제: 1절 `DM10`·`PURPOSES`·`MONTHS_2027`·`FORBIDDEN`·규칙·참고 문장 표지. 이 TC 는 글 표 상수를 견주지 않고 결과 글만 본다.
- 동작: `DM10` × 목적 × 달 조합(480개)마다 `pickTaekil` 을 부르고 `rules`·`disclaimer` 와 모든 `picks[].reason` 을 모은다.
- 관측 결과: 모든 결과에서 `rules` 가 택일 규칙 표지 둘을, `disclaimer` 가 참고용 표지 둘을 담는다. 모은 글 모두에 `FORBIDDEN` 낱말이 0건이다. 거짓 통과 막기로 모은 `reason` 이 목적마다 하나 이상 있다.

### TC-manse-daily-taekil-012 취합 디자인 에픽이 입구를 운영에 낸 뒤 세 기능의 입구·결과·까닭 펼침이 GA4 에 한 번씩 들어오고 결과 값이 엔진 결과와 같다
verifies: AC-manse-daily-taekil-007; oracle: device_manual; observes: EVT-manse-daily-taekil-01, EVT-manse-daily-taekil-02, EVT-manse-daily-taekil-03; web-path: /ko; phase: post_deploy

이 TC 는 자동 시험을 쓰지 않는다(device_manual, 배포 뒤 사람 서명). 원문 본문은 생략한다.

## 3. 테스트 계획 4절 실행 환경과 5절 회귀 보존(원문)

- 테스트 루트: 자동 TC 001~011 은 `test/acceptance/manse-daily-taekil/` 에 두고(ADR-0071 7절) 고정 파일은 같은 디렉토리의 `fixtures/`(`manse-samples.json`·`kasi-2027.json`)에 둔다. Product `pipeline.yaml` 의 `trace.test_roots`(`test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002 에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
- 시험 파일은 모듈 경계를 따라 나눈다: `lunar.test.ts`(006), `manse.test.ts`(001·002·003·010), `iljin.test.ts`(004·005), `taekil.test.ts`(007·008·011), `texts.test.ts`(009). 공용 도우미 `helpers.ts` 는 엔진의 새 모듈을 import 하지 않는다.
- 실행기: vitest, 파일 머리에 `// @vitest-environment node`. 네트워크·파일 쓰기·시계를 쓰지 않는다. 고정 파일은 `import` 나 `readFileSync` 로 읽는다.
- 시간대: 결과가 시험 프로세스의 시간대와 상관없어야 한다. TC-004 (2) 는 `Date.UTC` 값만 넘긴다. CI job 환경의 `TZ` 를 바꾸지 않는다.
- 도구 판: Node, pnpm, vitest 판은 Source lockfile 의 기존 고정 판을 따른다.
- 시간: TC-008 이 3,072번 부르는 것이 가장 무겁다. 느리면 표본을 줄이지 말고 테스트 제한 시간을 그 파일에서만 늘린다.

회귀 보존:

- 기존 엔진 시험(`packages/engines` 의 기둥·절입·대운 시험)과 fortune-calendar 시험(ADR-0005 `calendar-math`)은 기대값 그대로다. 이 에픽은 기존 파일을 고치지 않는다(ADR-0071 2절 6).
- 기존 결과 화면 인수 시험은 그대로다. 이 증분은 부르는 화면이 없다.
- TC-002 는 판정 정확도 에픽이 기존 계산을 고친 뒤에도 같은 값을 옮기는지 계속 본다. TC-001 이 그 에픽 머지 뒤 빨갛게 되면 어느 쪽 규칙이 맞는지 사람이 정한다(ADR-0071 3절 Risks). 고정 파일의 `expected` 를 그 자리에서 고쳐 맞추지 않는다.

## 4. 이 에픽 Source 에 맞춘 읽기(S4a)

테스트 계획 원문은 ADR 문서 기준 이름을 쓴다. Source 의 실제 타입은 아래와 같다(`context/TASK-0a.md` 3절). 시험은 원문의 뜻을 그대로 두고 이 이름으로 쓴다.

- `Stem`·`Branch` 는 숫자가 아니라 한글 글자 유니온이다(`'갑'`·`'자'`). `ganji(p)` 는 `p.stem + p.branch` 와 같다. `STEMS_KO.indexOf(p.stem)` 로 번호를 얻는다(갑=0, 자=0 차례는 같다).
- `TenGod` 는 한글 이름 유니온이다(`'비견'`…`'편인'`). 원문의 `tenGod(dayMaster, other)` 는 기존 `tenGod(stemElement(dm), stemPolarity(dm), stemElement(other), stemPolarity(other))` 로 부른다. `helpers.ts` 에 두 천간을 받는 작은 감싸개를 둔다(기존 엔진 함수만 import 한다).
- `Element` 는 한글(`'목'`·`'화'`·`'토'`·`'금'`·`'수'`)이다.
- `birth(date, time?, gender?)` 는 `{ date, time, gender }` 이고 시각·성별이 없으면 칸을 넣지 않는다. 성별 값은 `'male'`·`'female'`. `dstMinutes`·`lon` 은 넣지 않는다.
- 기존 대운 계산: `computeSajuBirth(input).raw.luck`(8줄, `fromAge`·`pillar`)와 `raw.luckDirection`. TC-002 의 「기존 계산이 낸 줄」 은 이 8줄이고 9·10번째 줄은 60갑자로 이어 본다.
- 기존 지장간 표가 없으므로 `HIDDEN_STEMS_REF` 를 쓴다. 기존 오행 분포 값은 `computeSajuBirth(input).raw.elements` 다.
- `RANGE_FROM = '1900-01-01'`, `RANGE_TO = '2100-12-31'`(`apps/web/lib/parse.ts` 51행).
- 새 모듈 import: `@crossfate/engines/date-tools` 를 루트에서 풀 수 없으면(루트 `package.json` 에 그 의존이 없다) 앞 에픽 인수 시험처럼 상대 경로 `../../../packages/engines/src/date-tools` 로 부른다. 기존 엔진 이름은 `../../../packages/engines/src/index` 에서 부른다.
- TASK-0a 의 `impl/TASK-0a.md` 확인 표가 위와 다르면 그 표가 이긴다.

## 5. 고정 파일 만드는 규칙(S4a)

- `fixtures/kasi-2027.json`·`fixtures/kasi-samples.json` 은 사람이 TASK-0a 의 `apps/web/scripts/fetch-kasi-lunar-days.ts` 로 받아 에픽 브랜치에 올린다(INDEX N절 「사람 대기」). 워커는 이 두 파일을 만들지도 고치지도 않는다. 워커에게는 키가 없다.
- `kasi-2027.json` 은 스크립트 출력 줄에서 `secha`·`wolgeon` 을 뺀 꼴이면 원문 `KASI_2027` 꼴과 같다. 시험이 두 칸을 무시하고 읽어도 된다.
- `fixtures/manse-samples.json` 은 QA 가 `kasi-samples.json` 과 24절기 시각으로 손 계산해 쓴다. 24절기 시각은 저장소에 이미 있는 KASI 절입 표 `packages/engines/src/solar-term-table.generated.ts` 의 값을 옮긴다(원천이 같은 천문연 24절기 자료다). 보정 시각 `corrected` 는 입력 시각 그대로다(서머타임 칸을 넣지 않고 경도 보정이 없다). 23시대는 `ZI_HOUR_RULE = "day_changes_at_00"` 이라 그날 일주다. `note` 에 쓴 자료 줄(`kasi-samples.json` 의 날짜, 절입 표의 절기와 시각)을 적는다.
- S11~S16 의 날짜와 시각은 절입 표의 1984 입춘·2001 경칩·1999 소한 시각에서 ±60분으로 정하고 `input` 에 적는다.
- `expected` 를 엔진의 새 모듈이나 기존 `computePillars` 로 뽑지 않는다. 손 계산과 천문연 값으로만 적는다. 기존 계산으로 뽑으면 TC-001 이 자기 자신과 견주게 된다.
