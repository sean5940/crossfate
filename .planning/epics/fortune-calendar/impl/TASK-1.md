<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: draft
epic-key: fortune-calendar
task-id: TASK-1
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-1.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 KST 주·해 판정과 일진·십신·개인 주 수 계산, 기준 시각과 사람 입력 포트를 순수 함수로 둔다

## 판정 요약

- 만드는 것: 스텁 다섯(`kst-period`·`calendar-math`·`weekly-basis`·`now-source`·`person-source`)을 실제 값으로 채운다. 여덟 batch 로 나눈다. (1) 기간 키 판정과 단위 테스트(V2). (2) 한국어 날짜 틀 다섯. (3) 일진·세운·십신 무리와 기존 사주 일주 대조(V4). (4) 개인 년·주·월 수. (5) `computeWeeklyBasis`. (6) `getNow()`. (7) 기존 결과·궁합 저장소에 붙이는 `getPersonSource()`. (8) V3 의 금지 호출 검사를 테스트로 옮긴 파일. 모든 시간 산술은 에포크 밀리초에 9시간을 더한 뒤 `getUTC*` 와 `Date.UTC` 로만 한다. TC-fortune-calendar-002 는 `integration_test/acceptance/fortune-calendar/week-basis.test.ts` 한 파일이다. `vi.mock` 없이 순수 함수만 부른다.
- 지금 판정할 것:
  - (a) task V1 은 TC-002 가 `test/acceptance`·`integration_test/acceptance` 실행에서 통과한다고 적었다. 실제 TC-002 파일은 `integration_test/acceptance/fortune-calendar/week-basis.test.ts` 하나뿐이고 `test/acceptance/fortune-calendar` 에는 없다. 두 디렉토리 전체를 돌리면 다른 TC 가 스텁 때문에 red 이므로 V1 판정은 이 파일 단일 실행으로 한다(원문 위치: task V1).
  - (b) task V2 의 `TZ=UTC`·`TZ=Asia/Seoul` 두 번 실행은 래퍼 밖 명령(환경 변수 접두)이라 무인 경로에서 거부될 수 있다. 거부되면 V3 정적 검사(batch 8 테스트)로 갈음하고 두 요약 줄은 PR 본문에 "미확인"으로 남긴다(미결 사안 1).
  - (c) `computeWeeklyBasis` 는 `weekly-basis.ts` 스텁 머리 주석이 "TASK-2 가 채운다"고 적었다. task 명세 2절이 TASK-1 범위에 넣었고 TC-002 가 이 함수를 단언하므로 이 task 에서 채운다. 스텁 머리 주석도 함께 고친다(원문 위치: 스텁 주석 대 task 2절 `weekly-basis.ts` 줄).
  - (d) `PersonSource.subAxes` 는 구현하지 않는다. 기존 소축 값은 -2~+2 평균이고 0~100 으로 옮기는 식이 ADR 에 없다(TASK-0a 미결 3). task 2절은 `getPersonSource()` 를 "일간·생년월일·개인 소축 출처"에 붙이라고 한다. 식을 추측으로 정하지 않고 `subAxes` 는 스텁 그대로 null 을 돌려준다. TC-002 는 소축 값을 읽지 않는다. 식이 정해지면 TASK-11 이 채운다(미결 사안 2).
  - (e) task V3 의 `rg` 를 사람이 도는 명령으로 두지 않고 `time-api-guard.test.ts` 로 옮기는 batch 8 을 더한다. task 에 없는 파일 하나가 늘어난다. V3 와 V2 대안을 래퍼 안에서 받으려는 것이다.
  - (f) `julianDayNumber` 는 `@crossfate/engines` 에서 import 한다(apps/web → packages 방향이라 허용). 도메인 계산은 packages 에 둔다는 규칙이 있다. 그래도 일진 함수의 위치는 ADR-0005 6절이 `apps/web/server/fortune-calendar/calendar-math.ts` 로 정했으므로 ADR 을 따른다.
- 남은 위험: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없어 fan-in 을 graphify 로 못 봤다(5절). `ultra.config.json` 은 이 worktree 에 없고 메인 체크아웃 설정을 래퍼가 찾는다. 그 설정이 `acceptance` 를 제외하면 TC-002 는 래퍼가 돌리지 않으므로 V1 은 단일 파일 명령을 따로 돌려야 한다. 십신 열 가지 이름과 무리의 대응은 ADR 에 표가 없다. `TenGod` 유니온 순서에서 이끌어낸 값이다(A5). `reduceDigits` 의 1 미만 입력 처리는 원문에 없다(A7).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `TZ=UTC`·`TZ=Asia/Seoul` 로 `kst-period.test.ts` 를 각각 돌린 요약 줄을 PR 본문에 넣는 일이 무인 경로에서 거부되면 얻지 못한다 | 사람(PR 검토) 또는 오케스트레이터의 권한 설정 | 거부되면 batch 8 테스트로 갈음하고 PR 본문에 "TZ 두 번 실행 미확인"을 적는다. 사람이 로컬에서 두 번 돌려 줄 수 있으면 그 줄을 붙인다 |
| 개인 소축 값(-2~+2 평균)을 0~100 으로 옮기는 식이 ADR 에 없다. `PersonSource.subAxes` 가 이 식에 기댄다 | S3 설계 담당(ADR-0007 N절 회신) | 식을 정한다. TASK-0a 계획 기본안은 `Math.round((average + 2) * 25)` 다. 정해지기 전까지 `subAxes` 는 null 을 돌려주고 TASK-11 이 채운다. 정해진 뒤 이 task 에 batch 를 더할지 TASK-11 로 미룰지는 오케스트레이터가 고른다 |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0a.md` 3.1 절(ADR-0005 6절 원문 사본)과 2절 부연이다. 부연에 `kstWeekKey`·일진·관계·주된 관계·좋은 날·개인 주 수 식 원문이 있다. 스텁의 이름·인자·반환 꼴은 바꾸지 않는다. 바뀌는 것은 본문뿐이다.
- A2: 시간 산술. `at.getTime() + 9 * 3600_000` 을 하루 밀리초(86_400_000)로 나눈 정수 일수 `kstDay` 로 모든 판정을 한다. 1970-01-01(목)이 일수 0 이라 월요일 기준 요일 번호는 `((kstDay + 3) % 7 + 7) % 7`(0=월)이다. 그 주 월요일 일수는 `kstDay - 요일번호`이고 주 순번은 `(월요일 일수 - 4) / 7`(1970-01-05 = 일수 4 가 0)이다. 날짜 문자열은 `Date.UTC(y, m-1, d)` 로 일수를 구한다. 되돌릴 때는 `getUTCFullYear`·`getUTCMonth`·`getUTCDate` 를 쓴다. V3 정규식 `getDate\(` 은 `getUTCDate(` 에 걸리지 않는다. 글자 `getDate(` 이 `getUTCDate(` 안에 이어서 나오지 않기 때문이다(`UTC` 가 사이에 있다). `getUTCDay(`·`getUTCFullYear`·`getUTCMonth` 도 각각 `getDay\(`·`getFullYear`·`getMonth` 에 걸리지 않는다. 구현은 `getUTC*`·`Date.UTC`·`toISOString` 만 쓴다.
- A3: V3 정규식은 주석도 훑는다. 세 파일(`kst-period`·`calendar-math`·`weekly-basis`)의 주석과 문자열에 `getHours`·`getDate(`·`getDay(`·`getFullYear`·`getMonth`·`toLocale`·`Intl.`·`Asia/Seoul` 글자를 쓰지 않는다. 설명이 필요하면 "지역 시간 메서드"로 쓴다. 현재 스텁은 이미 0줄이다(확인함).
- A4: `Date.now`·`new Date()` 는 `now-source.ts` 에만 둘 수 있다. `getNow()` 는 `systemClock.now()` 를 부른다(`apps/web/server/time.ts` 12줄 `now: () => new Date()`). 그래서 이 디렉토리 비테스트 파일에는 두 패턴이 0줄이 된다. "위치가 now-source.ts 하나뿐"은 "다른 파일에 없다"로 읽는다. 0줄도 이 조건을 만족한다. `person-source.ts` 의 기준 시각은 `new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)`(인자 있는 생성)로 만든다. 두 패턴에 걸리지 않는다.
- A5: 십신 열 가지 이름과 무리의 대응. ADR 2절은 다섯 무리 판정과 "음양이 같으면 앞(편) 다르면 뒤(정)"만 적었다. 무리 판정은 같은 오행이면 `peer`, 그날이 나를 생하면 `resource`, 내가 그날을 생하면 `output`, 그날이 나를 극하면 `officer`, 내가 그날을 극하면 `wealth` 다. 스텁 `TenGod` 유니온 순서(`bigyeon`·`geopjae`·`siksin`·`sanggwan`·`pyeonjae`·`jeongjae`·`pyeongwan`·`jeonggwan`·`pyeonin`·`jeongin`)에서 쌍의 앞을 음양 같음 뒤를 다름으로 읽는다. 대응은 `peer`=비견·겁재, `output`=식신·상관, `wealth`=편재·정재, `officer`=편관·정관, `resource`=편인·정인이다. TC-002 는 무리만 단언한다. 열 가지 이름 대응은 기존 사주 모듈(`packages/engines/src/saju/tenGods.ts`)의 같은 판정과 어긋나는지를 batch 3 단위 테스트가 열 쌍에서 대조한다.
- A6: 오행 상생 순서는 `wood → fire → earth → metal → water`(ADR 부연의 상생 순서)로 둔다. 천간 `i` 의 오행은 `Math.floor(i / 2)` 번째다(갑을 목 병정 화 무기 토 경신 금 임계 수). 양은 짝수 천간이다(갑·병·무·경·임). 무리 판정은 "내 오행 순번과 그날 오행 순번의 차 `(other - me + 5) % 5`"로 한다. 0 이면 `peer`, 1 이면 `output`, 2 이면 `wealth`, 3 이면 `officer`, 4 이면 `resource` 다. 손계산(갑 기준 기미=토는 차 2 `wealth`, 경=금은 차 3 `officer`, 임=수는 차 4 `resource`)이 `DAY_TABLE` 과 같음을 확인했다.
- A7: `reduceDigits(n)` 은 한 자리(1~9)가 될 때까지 자릿수를 더한다. 마스터 수(11·22)를 두지 않는다(task N절). 1 미만이거나 정수가 아닌 입력은 원문에 없다. 호출 식(`digitSum` 의 합)은 항상 1 이상이라 정상 경로에서 닿지 않는다. 방어로 `RangeError` 를 던진다(최소 방어 결정이다).
- A8: 개인 수 식은 원문 그대로다. `PY(birth, Y) = reduce(digitSum(생월) + digitSum(생일) + digitSum(Y))`. 개인 주 수는 그 주 월요일 M 의 KST 연도 `Y` 에 대해 `w = floor((M 의 그해 일차 - 1) / 7) + 1` 을 구하고 `reduce(PY(birth, Y) + w)` 로 한다. 개인 월 수는 스텁 주석대로 `reduce(PY(birth, year) + month)` 다. 해를 넘는 주는 월요일의 연도를 쓴다(2026-12-28 주는 2026 개인년과 52번째 주. 2027-01-04 주는 2027 개인년과 1번째 주). 손계산: 1995-03-04 의 2026 개인년은 8이고 2026-10-12 일차 285에서 w 41이라 `reduce(8+41)` 은 4다. 1997-11-28 은 개인년 4에 41을 더한 45에서 9다. `PERSONAL_YEAR`·`PAIR_X_WEEKS` 와 같다.
- A9: `computeWeeklyBasis` 는 `weekDays(week)` 일곱 날마다 `dayPillar(date)` 를 내고 사람 a·b 의 `dayMaster` 와 그날 천간으로 `tenGodGroup` 을 낸다. 주된 관계는 일곱 날 무리 빈도의 최댓값이다. 같으면 `TEN_GOD_GROUP_ORDER`(`resource`·`peer`·`output`·`wealth`·`officer`)에서 앞선 것이다. 좋은 날은 날마다 `relationA`·`relationB` 점수(`resource` 2·`peer` 1·`output` 1·`wealth` 0·`officer` -1)를 더한 값이 가장 큰 날이다. 같으면 이른 날이다. 손계산이 `PAIR_X_WEEKS` 와 같음을 확인했다. 2026-10-12 주: a 빈도는 resource 2·peer 2·officer 2·wealth 1 이라 동점에서 resource. 날 점수는 1·-1·-1·1·1·3·3 이라 최댓값 3 중 이른 2026-10-17. 2026-10-19 주: a 는 output·wealth·officer 가 각 2라 output. b 는 peer·output·wealth 가 각 2라 peer. 날 점수는 2·2·1·1·-1·-1·1 이라 이른 2026-10-19. 입력 `week` 가 월요일인지는 검사하지 않는다. 부르는 쪽이 `isWeekKey` 로 거른다(스텁 시그니처 유지).
- A10: `getPersonSource()` 는 기존 저장소 함수 `getReading`·`getMatch`(`apps/web/lib/store.ts`)를 부른다. `person(resultId)` 는 `StoredReading.input` 의 `date`(양력 `YYYY-MM-DD`. `packages/engines/src/types.ts`)를 `BirthDate` 로 푼다. 일간은 `computeSaju(input, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)).raw.dayStem`(한글 한 글자. `packages/engines/src/saju/index.ts` 53·186줄)을 `["갑","을","병","정","무","기","경","신","임","계"]` 안 순번(`Stem`)으로 옮긴 값이다. 이 에픽은 일간을 다시 계산하지 않고 기존 계산을 그대로 따른다(ADR 사람 입력. 자시 처리 포함). `pair(matchId)` 는 `getMatch(matchId)` 의 `a`·`b` 아이디로 두 사람을 읽는다. 한쪽이라도 없으면 null 이다(결과를 지우면 그 결과를 쓴 궁합도 지운다는 저장소 규칙과 같은 방향). 시계는 `computeSaju` 의 대운·세운 필드에만 쓰이고 일간에는 안 쓰인다. 그래도 `new Date()` 기본값을 읽지 않도록 기준 날짜를 넘긴다.
- A11: 새 화면·뷰가 없는 task 라 컨테이너 대안 검토는 해당 없다. 기존 렌더 경로와 기존 시험(기준 시각을 2026-09-06 으로 고정한 결과·궁합 시험)은 바꾸지 않는다. 이 task 는 `apps/web/server/fortune-calendar/` 안 파일만 고친다. `app/**`·`lib/**`·`packages/**` 는 읽기만 한다.

## 2. 영향 파일

모든 경로는 Read 또는 `ls` 로 실재를 확인했다. 신규 시험 파일은 상위 디렉토리 존재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/fortune-calendar/kst-period.ts` | 수정 | 스텁(98줄)을 고정 +09:00 산술로 채운다. 기간 키 판정(batch 1)과 한국어 날짜 틀 다섯(batch 2) | read |
| `apps/web/server/fortune-calendar/kst-period.test.ts` | 신규 | V2 경계값 단위 테스트 | read |
| `apps/web/server/fortune-calendar/kst-period-format.test.ts` | 신규 | 한국어 날짜 틀 다섯 시험 | read |
| `apps/web/server/fortune-calendar/calendar-math.ts` | 수정 | 스텁(95줄)을 일진·세운·십신·개인 수로 채운다 | read |
| `apps/web/server/fortune-calendar/calendar-math.test.ts` | 신규 | V4 기존 사주 일주 대조, 세운, 십신 무리 | read |
| `apps/web/server/fortune-calendar/calendar-math-personal.test.ts` | 신규 | `reduceDigits`·개인 년·주·월 수 | read |
| `apps/web/server/fortune-calendar/weekly-basis.ts` | 수정 | 스텁(40줄)에 `computeWeeklyBasis` 를 채우고 머리 주석의 "TASK-2 가 채운다"를 고친다 | read |
| `apps/web/server/fortune-calendar/weekly-basis.test.ts` | 신규 | 동점 순서·좋은 날 동점·일곱 날 구성 | read |
| `apps/web/server/fortune-calendar/now-source.ts` | 수정 | `getNow()` = `systemClock.now()` (스텁 13줄) | read |
| `apps/web/server/fortune-calendar/person-source.ts` | 수정 | `getPersonSource()` 의 `person`·`pair` 를 기존 저장소·엔진에 붙인다. `subAxes` 는 스텁 유지 | read |
| `apps/web/server/fortune-calendar/person-source.test.ts` | 신규 | 한글 일간 → 순번 변환, 없는 결과 null | read |
| `apps/web/server/fortune-calendar/time-api-guard.test.ts` | 신규 | V3 금지 호출 검사를 테스트로 옮긴다 | read |
| `apps/web/server/fortune-calendar/day-pillar-crosscheck.test.ts` | 읽기 전용 | TASK-0a 가 둔 식 대 사주 모듈 대조. V4 의 새 시험이 이것을 보완하며 이 파일은 고치지 않는다 | read |
| `apps/web/server/time.ts` | 읽기 전용 | `systemClock` 정의(12줄) | qmd, read |
| `apps/web/lib/store.ts` | 읽기 전용 | `getReading`·`getMatch` 호출 대상 | read |
| `packages/engines/src/julian.ts` | 읽기 전용 | `julianDayNumber(year, month, day)` 를 `@crossfate/engines` 루트 export 로 import | read |
| `integration_test/acceptance/fortune-calendar/week-basis.test.ts` | 읽기 전용 | TC-fortune-calendar-002. 고치지 않는다 | read |
| `integration_test/acceptance/fortune-calendar/support/dates.ts` | 읽기 전용 | 기대값 표(`DAY_TABLE`·`PAIR_X_WEEKS`·`YEAR_PILLAR_INDEX`·`DAY_PILLAR_INDEX_2000_01_01`) | read |
| `integration_test/acceptance/fortune-calendar/support/pairs.ts` | 읽기 전용 | `PAIR_X`·`birthOf`·`fixturePairSource` | read |

**인수 테스트가 기대하는 공개 계약(TC-002, `week-basis.test.ts`)**: `kstWeekKey(kstAt("2026-10-14"))` 는 `"2026-10-12"` 이고 `kstAt("2026-10-21")` 는 `"2026-10-19"` 다. `computeWeeklyBasis(PAIR_X.pair, week)` 의 `days[i].date`·`pillar.index`·`pillar.stem`(= `index % 10`)·`pillar.branch`(= `index % 12`)·`relationA`·`relationB` 와 `dominantA`·`dominantB`·`bestDay`·`personalWeekA`·`personalWeekB` 가 표와 같다. `personalWeekNumber(birthOf("1995-03-04"), "2026-12-28")` 은 6 이고 `"2027-01-04"` 는 1 이다. `1997-11-28` 은 같은 두 주에서 2·6 이다. `dayPillar("2000-01-01").index` 는 54 다. `yearPillar(2026~2028).index` 는 42·43·44 다. 시험은 `vi.mock` 을 쓰지 않고 `@/server/fortune-calendar/{calendar-math,kst-period,weekly-basis}` 만 import 한다. `weekly-basis.ts` 는 `person-source` 를 `import type` 으로만 가져오므로 `server-only` 모듈이 로드되지 않는다. 이 성질을 지킨다. `weekly-basis.ts`·`calendar-math.ts`·`kst-period.ts` 에서 `person-source`·`now-source` 를 값으로 import 하지 않는다.

**손대지 말 것**: `app/[locale]/{match,result}/**`·`app/actions.ts`·`lib/**`(읽기만)·`packages/**`(읽기만)·기존 사주 모듈의 출력·`integration_test/acceptance/**`·`test/acceptance/**`·`day-pillar-crosscheck.test.ts`. 다른 스텁(`weekly-dictionary`·`lotto`·`*-content`·`products` 등)의 본문도 그대로 둔다. 다른 스텁이 이 다섯 파일에서 가져오는 이름과 시그니처를 바꾸지 않는다.

## 3. Commit 로드맵

모든 batch 의 검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 래퍼로만 돌린다. 테스트 러너·tsc·lint 를 직접 감싸 부르지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮긴다. 한 batch 는 커밋 하나이고 각 커밋이 컴파일과 기존 시험 통과 상태여야 한다. 래퍼가 TC-002 를 돌리지 않으면(설정이 `acceptance` 를 제외하는 경우) batch 3·4·5 끝에서 `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/week-basis.test.ts` 한 줄을 따로 돌린다. 단일 파일 명령이라 prefix 매칭이 깨지지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 기간 키 판정 | `apps/web/server/fortune-calendar/kst-period.ts` · `apps/web/server/fortune-calendar/kst-period.test.ts` | `kstWeekKey`·`kstYear`·`kstDateKey`·`weekStartsAt`·`weekEndsAt`·`weekDays`·`nextWeekKey`·`previousWeekKey`·`weekOrdinal`·`nextChangeMonday`·`nextNewYear`·`isWeekKey`·`isYearKey` 를 A2 산술로 채운다. 한국어 틀 다섯은 스텁 그대로 둔다. 경계값 판정이라 시험 파일을 둔다. `kst-period.test.ts`: `kstWeekKey` 가 `2026-10-18T14:59:59Z` 에 `2026-10-12` 를 내고 `2026-10-18T15:00:00Z` 에 `2026-10-19` 를 낸다. `kstYear` 가 `2026-12-31T14:59:59Z` 에 2026 을 내고 `2026-12-31T15:00:00Z` 에 2027 을 낸다. `weekStartsAt('2026-10-19')` 는 `2026-10-18T15:00:00Z`. `weekEndsAt('2026-10-12')` 는 `2026-10-18T15:00:00Z`. `weekOrdinal('1970-01-05')` 는 0 이고 그 전 주는 -1. `isWeekKey('2026-10-13')` 거짓(화요일). `'2026-10-12'` 참. `'2026-02-30'`·`'2026-1-12'` 거짓. `isYearKey('2026')` 참. `'202'`·`'20260'`·`'abcd'` 거짓. `weekDays('2026-12-28')` 은 2026-12-28 부터 2027-01-03 까지 일곱 날. `nextWeekKey('2026-12-28')` 은 `2027-01-04`. `previousWeekKey('2027-01-04')` 는 `2026-12-28`. `nextChangeMonday` 는 `2026-10-18T14:59:59Z` 에서 `2026-10-19`. `nextNewYear` 는 `kstYear + 1`. 시험은 `process.env.TZ` 를 정하지 않는다 |
| 2 | 한국어 날짜 틀 다섯 | `apps/web/server/fortune-calendar/kst-period.ts` · `apps/web/server/fortune-calendar/kst-period-format.test.ts` | `formatWeekRangeKo('2026-10-12')` 는 `10월 12일(월) ~ 10월 18일(일)`. `formatMonthDayKo('2026-10-19')` 는 `10월 19일`. `formatMonthDayWeekdayKo('2026-10-12')` 는 `10월 12일(월)`. `formatYearMonthDayKo(2026-10-14T03:00:00Z)` 는 `2026년 10월 14일`. `2026-10-14T15:00:00Z` 는 KST 15일이라 `2026년 10월 15일`. `weekdayKo` 는 일곱 날에서 `월요일` … `일요일`. 요일 이름 표는 상수 배열이다. KST 날짜가 UTC 와 달라지는 경계를 새로 쓰므로 시험 파일을 둔다 |
| 3 | 일진·세운·십신 무리 | `apps/web/server/fortune-calendar/calendar-math.ts` · `apps/web/server/fortune-calendar/calendar-math.test.ts` | `dayPillar`(JDN + 49 mod 60. `julianDayNumber` import)·`yearPillar`(`((year-4) % 60 + 60) % 60`)·`stemElement`·`groupIndex`·`tenGodGroup`·`tenGod` 를 A5·A6 으로 채운다. `TEN_GOD_GROUP_ORDER` 는 스텁 값을 유지한다. `reduceDigits`·개인 수 함수는 스텁 그대로 둔다. `calendar-math.test.ts` 가 V4 를 지킨다. 2026-10-12~2026-10-25 열네 날과 2000-01-01·2026-12-31·2027-01-01 에서 `dayPillar` 의 `stem`·`branch` 한글 이름이 `computeSaju({ date, time: '12:00' }, new Date('2026-09-06T00:00:00Z')).raw.day` 의 `stem`·`branch` 와 같다. 열네 날 순번이 손계산표(55 56 57 58 59 0 1 … 8)와 같다. `dayPillar('2000-01-01').index` 는 54. `yearPillar(2026)`·`(2027)`·`(2028)` 순번은 42·43·44 이고 `yearPillar(4)` 는 0(갑자). 갑(0) 기준 `tenGodGroup` 이 other 0~9 에서 peer·peer·output·output·wealth·wealth·officer·officer·resource·resource 를 낸다(오행 차 0~4 가 모든 구간을 지난다). 병(2) 기준 한 줄도 본다. `tenGod` 열 가지가 사주 모듈 `tenGods.ts` 의 같은 쌍 결과와 같은지 열 쌍으로 대조한다(A5). `groupIndex` 는 `TEN_GOD_GROUP_ORDER` 순번을 낸다. 판정 순서·경계값 결함이라 시험 파일을 둔다 |
| 4 | 개인 년·주·월 수 | `apps/web/server/fortune-calendar/calendar-math.ts` · `apps/web/server/fortune-calendar/calendar-math-personal.test.ts` | `reduceDigits`·`personalYearNumber`·`personalWeekNumber`·`personalMonthNumber` 를 A7·A8 로 채운다. `calendar-math-personal.test.ts`: `reduceDigits` 는 1→1 9→9 10→1 18→9 29→2 99→9 이고 마스터 수 입력 11→2·22→4(마스터 수 없음)다. 1 미만 입력은 `RangeError`. `personalYearNumber(1995-03-04, 2026)` 은 8 이고 `(1997-11-28, 2026)` 은 4 이며 2027 은 9·5. `personalWeekNumber`: 1995-03-04 가 `2026-10-12` 에서 4 `2026-10-19` 에서 5 `2026-12-28` 에서 6 `2027-01-04` 에서 1. 1997-11-28 은 같은 네 주에서 9 1 2 6. 윤년의 일차 계산과 1월 1일이 월요일인 해(2024-01-01 주는 w=1)의 경계를 한 줄씩 더한다. `personalMonthNumber(birth, 2026, 10)` 은 `reduce(PY + 10)`. 단위 변환·경계값 결함이라 시험 파일을 둔다 |
| 5 | 그 주의 날 기운 | `apps/web/server/fortune-calendar/weekly-basis.ts` · `apps/web/server/fortune-calendar/weekly-basis.test.ts` | `computeWeeklyBasis` 를 A9 로 채우고 머리 주석을 고친다. `weekly-basis.test.ts`: 일곱 날이 월~일 순이다. `PAIR_X` 와 같은 값의 짝(a 1995-03-04 일간 0, b 1997-11-28 일간 3)에서 2026-10-12 주의 `dominantA`·`dominantB` 는 `resource` 이고 `bestDay` 는 `2026-10-17` 이며 개인 주 수는 4·9. 2026-10-19 주는 `dominantA` `output` `dominantB` `peer` `bestDay` `2026-10-19` 개인 주 수 5·1. 두 사람이 같은 일간(둘 다 갑)인 주에서 `relationA` 와 `relationB` 가 날마다 같고 최고 점수 날이 여럿이면 가장 이른 날을 낸다. 무리 하나가 일곱 날 모두면 동점 규칙을 타지 않는다. 판정 순서(동점 우선순위)·경계값이라 시험 파일을 둔다. V1 은 TC-002 `week-basis.test.ts` 단일 실행으로 확인한다 |
| 6 | 기준 시각 포트 | `apps/web/server/fortune-calendar/now-source.ts` | `getNow()` 가 `systemClock.now()` 를 돌려준다. 결함 종류 다섯 중 어느 것도 새로 쓰지 않는 한 줄 위임이라 시험 파일을 두지 않는다(`systemClock` 자체는 기존 시험 대상). 머리 주석에서 "TASK-1 이 채운다"를 고친다. `import "server-only"` 와 `vi.mock` 지점은 그대로 둔다 |
| 7 | 사람 입력 포트 | `apps/web/server/fortune-calendar/person-source.ts` · `apps/web/server/fortune-calendar/person-source.test.ts` | `getPersonSource().person`·`.pair` 를 A10 으로 채운다. `subAxes` 는 스텁(null) 그대로 두고 머리 주석에 미결 사안 2 를 남긴다. `person-source.test.ts` 는 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 와 `vi.mock("@/lib/store", …)` 로 `getReading`·`getMatch` 를 대체한다(대체 둘. 상한 안). 일간 한글 열 글자가 `Stem` 0~9 로 옮겨지는지(입력 날짜 열 날을 골라 `computeSaju` 의 `dayStem` 과 같은 순번), 생년월일이 `{ year, month, day }` 로 풀리는지를 본다. `person` 은 없는 결과 id 에 null 을 낸다. `pair` 는 한쪽 결과가 없으면 null 이고 `a`·`b` 순서를 저장된 `StoredMatch.a`·`b` 대로 낸다. 단위 변환·null 빈값 결함이라 시험 파일을 둔다. `getPersonSource` 를 값으로 부르는 비테스트 코드는 아직 없다(페이지 연결은 TASK-6·8) |
| 8 | 금지 호출 검사 | `apps/web/server/fortune-calendar/time-api-guard.test.ts` | V3 를 테스트로 옮긴다. `node:fs` 로 `kst-period.ts`·`calendar-math.ts`·`weekly-basis.ts` 를 읽어 V3 첫 정규식(`getHours`·`getDate\(`·`getDay\(`·`getFullYear`·`getMonth`·`toLocale`·`Intl\.`·`Asia/Seoul` 여덟 갈래)이 0줄임을 단언한다. 같은 디렉토리의 비테스트 `*.ts` 전부에서 `Date\.now` 와 `new Date\(\)` 가 `now-source.ts` 밖에 없음을 단언한다. 이 파일은 시험 코드라 `node:fs` 를 써도 Workers 런타임 규칙 밖이다. 정규식 문자열이 이 시험 파일 자신에 있으므로 읽는 대상에서 `*.test.*` 를 제외한다. 위 일곱 batch 가 모두 끝난 뒤에 온다 |

batch 1·2 는 같은 `kst-period.ts` 를 두 번 고친다. 나눈 까닭은 한 커밋 200줄 상한과 한 책임(기간 판정 대 문구 틀)이다. batch 3·4 도 `calendar-math.ts` 를 두 번 고친다. batch 5 는 batch 3 의 `dayPillar`·`tenGodGroup`·`groupIndex` 와 batch 4 의 `personalWeekNumber` 를 쓰므로 3·4 뒤에 온다. batch 6·7 은 서로 독립이다. 7 이 `server-only` 대체를 쓰는 시험 모양을 처음 여는 batch 라서 6 뒤에 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4, 5 | integration | `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/week-basis.test.ts` 단일 실행. `PAIR_X` 2026-10-12 주·2026-10-19 주의 `days`·`dominant*`·`bestDay`·`personalWeek*` 와 해 경계 주 개인 주 수 `dayPillar('2000-01-01')` 54 `yearPillar(2026~2028)` 42·43·44 를 본다. 두 디렉토리 전체 명령은 다른 TC 가 스텁으로 red 라 판정에 쓰지 않는다(판정 요약 (a)) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-002 가 통과한다. `PAIR_X` 의 2026-10-12 주·2026-10-19 주 근거 값, 해 경계 주(2026-12-28·2027-01-04)의 개인 주 수, `dayPillar('2000-01-01')` 54, `yearPillar(2026~2028)` 42·43·44 가 테스트 계획 1절 표와 같다. |
| V2 | 1 | unit | `kst-period.test.ts`: `kstWeekKey` 의 두 경계 순간, `kstYear` 의 두 경계 순간, `weekStartsAt('2026-10-19')`, `weekOrdinal('1970-01-05')`, `isWeekKey('2026-10-13')`. 테스트 파일은 `TZ` 를 정하지 않는다 | 새 비인수 단위 테스트 `apps/web/server/fortune-calendar/kst-period.test.ts` 가 `kstWeekKey` 를 `2026-10-18T14:59:59Z`·`2026-10-18T15:00:00Z` 에 `2026-10-12`·`2026-10-19`, `kstYear` 를 `2026-12-31T14:59:59Z`·`2026-12-31T15:00:00Z` 에 2026·2027, `weekStartsAt('2026-10-19')` 를 `2026-10-18T15:00:00Z`, `weekOrdinal('1970-01-05')` 를 0, `isWeekKey('2026-10-13')` 를 거짓으로 단언하고 통과한다. 같은 테스트를 `TZ=UTC` 와 `TZ=Asia/Seoul` 로 각각 돌린 두 요약 줄이 PR 본문에 있다(테스트 파일은 `TZ` 를 정하지 않는다). |
| V2 | 8 | static | 두 번 실행이 래퍼 밖 명령이라 거부되면 `time-api-guard.test.ts` 가 세 파일에서 지역 시간 메서드·`Intl.`·`Asia/Seoul` 0줄을 단언해 갈음한다. 두 요약 줄은 PR 본문에 "미확인"으로 남긴다(미결 사안 1) | 새 비인수 단위 테스트 `apps/web/server/fortune-calendar/kst-period.test.ts` 가 `kstWeekKey` 를 `2026-10-18T14:59:59Z`·`2026-10-18T15:00:00Z` 에 `2026-10-12`·`2026-10-19`, `kstYear` 를 `2026-12-31T14:59:59Z`·`2026-12-31T15:00:00Z` 에 2026·2027, `weekStartsAt('2026-10-19')` 를 `2026-10-18T15:00:00Z`, `weekOrdinal('1970-01-05')` 를 0, `isWeekKey('2026-10-13')` 를 거짓으로 단언하고 통과한다. 같은 테스트를 `TZ=UTC` 와 `TZ=Asia/Seoul` 로 각각 돌린 두 요약 줄이 PR 본문에 있다(테스트 파일은 `TZ` 를 정하지 않는다). |
| V3 | 8 | static | 검사 명령 두 개. 하나는 세 파일에서 지역 시간 메서드·`toLocale`·`Intl.`·`Asia/Seoul` 0줄이고 다른 하나는 `Date.now`·`new Date()` 위치가 `now-source.ts` 하나 이하다. 같은 정규식을 `time-api-guard.test.ts` 가 `node:fs` 로 읽어 단언한다(래퍼가 돌린다) | `rg -n "getHours\|getDate\(\|getDay\(\|getFullYear\|getMonth\|toLocale\|Intl\.\|Asia/Seoul" apps/web/server/fortune-calendar/{kst-period,calendar-math,weekly-basis}.ts` 출력이 0줄이고, `rg -n "Date\.now\|new Date\(\)" apps/web/server/fortune-calendar --glob '!**/*.test.*'` 의 위치가 `now-source.ts` 하나뿐이다. (표 안 `\|` 는 정규식의 `\|`) <!-- style-exempt: task V3 원문 인용 --> |
| V4 | 3 | unit | `calendar-math.test.ts`: `dayPillar` 를 `computeSaju` 의 `raw.day` 와 열네 날, 2000-01-01, 2026-12-31, 2027-01-01 에서 견준다 | 새 비인수 단위 테스트가 `dayPillar` 를 기존 사주 모듈의 일주 함수와 2026-10-12~2026-10-25 열네 날, 그리고 2000-01-01·2026-12-31·2027-01-01 에서 견주어 모두 같음을 확인하고 통과한다. |
| V5 | 1, 2, 3, 4, 5, 6, 7, 8 | static | batch 마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 `GATE_VERIFY_RESULT=green` 이다. 래퍼 설정이 `install --frozen-lockfile`·`test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build` 다섯을 이 순서로 돌리는지 첫 batch 에서 래퍼 출력으로 확인한다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크: 기존 렌더 경로 회귀. 이 task 는 다섯 파일의 본문만 바꾸고 export 이름·시그니처는 그대로 둔다. 같은 디렉토리에서 이 다섯 모듈을 import 하는 스텁이 열 개 파일 14곳 있다. 모두 타입과 상수 이름 참조이고 스텁 반환 기본값에 기대는 코드는 없다. 페이지·`app/**` 는 아직 이 모듈을 부르지 않는다(페이지 연결은 TASK-6·8). 기존 결과·궁합 시험(기준 시각 2026-09-06 고정)과 사주 모듈 출력은 바뀌지 않는다.
- 대응: 각 batch 끝의 래퍼 실행이 기존 시험을 함께 돈다. 호출처가 5곳을 넘는 공용 심볼이지만 시그니처가 불변이라 호환성 전략은 "시그니처 불변"이다. graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없어 `get_neighbors` 를 호출하지 못했다. 대신 단일 디렉토리 검색(`apps/web/server/fortune-calendar`)으로 `./kst-period`·`./calendar-math`·`./person-source`·`./weekly-basis`·`./now-source` import 를 셌다. `weekly-content.ts` 3곳과 `weekly-basis.ts` 3곳처럼 import 가 있다고 아는 파일이 같은 검색에 잡혀 대조군이 된다.
- 리스크: V1 판정 환경. 래퍼가 `acceptance` 를 제외하면 TC-002 는 래퍼 밖이다. 대응: 단일 파일 명령을 batch 3·4·5 끝에서 돌리고 결과를 6절에 옮긴다.
- 리스크: `reduceDigits` 입력이 비정상(0·음수·소수)이면 `RangeError` 를 던진다. 정상 호출 식은 항상 1 이상이라 닿지 않는다(A7).
- 리스크: `time-api-guard.test.ts` 가 소스 문자열을 읽으므로 주석에 금지 글자를 쓰면 실패한다. 대응: A3 에 적었다. 시험은 위반 줄 번호를 단언 메시지에 낸다.
- 리스크: `computeSaju` 를 `person-source` 에서 부르면 일간 하나를 위해 사주 전체를 계산한다. 요청마다 한 번(궁합이면 두 번) 도는 순수 함수라 비용이 작다고 본다. 측정하지 않았다(미측정). 문제가 되면 TASK-6 이 요청 단위 캐시를 얹는다.
- 리스크: 자시 경계. `dayStem` 은 기존 `standardCivil` 날짜 기준이라 23시대 출생의 일간은 기존 결과 화면과 같다(ADR 사람 입력. 이 에픽이 바꾸지 않는다). 대응: 시험은 시각 없는 입력으로 순번 변환만 본다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · unit apps/web/server/fortune-calendar/kst-period.test.ts (래퍼 green. TZ 두 번 실행은 래퍼 밖 명령이라 안 돌림 — batch 8 정적 검사로 갈음, PR 본문에 미확인 표기) | skip: worktree 에서 graphify MCP 가 막힘. export 이름·시그니처는 불변이라 호환 영향 없음 | 미실행 — 래퍼 밖 러너 호출 금지라 구현을 되돌려 돌리지 못함. 대신 기준 스텁(빈 문자열·0 반환)에서는 새 테스트 기대값이 전부 달라 실패함을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/kst-period.test.ts ← V2 — 케이스 22개 / 경계값 16·단위 변환 6·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 22개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 22개 = 케이스 22개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V5 충족 · static 래퍼 GATE_VERIFY_RESULT=green. 이 batch 에 따로 매핑된 V 는 없음(날짜 틀 문구 기대값은 계획 batch 표 기준) | skip: worktree 에서 graphify MCP 가 막힘. export 이름·시그니처는 불변 | 미실행 — 래퍼 밖 러너 호출 금지. 스텁은 빈 문자열을 돌려줘 새 테스트 기대값과 모두 다름을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/kst-period-format.test.ts ← V5(배정 V 없음. 계획 batch 2 표) — 케이스 7개 / 경계값 3·단위 변환 4·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V4 충족 · unit apps/web/server/fortune-calendar/calendar-math.test.ts (열네 날·2026-12-31·2027-01-01·2000-01-01 을 computeSaju 의 raw.day 와 견줌. 래퍼 green). V1 은 batch 5 전이라 미완 · integration week-basis.test.ts 단일 실행 1건 실패(days 가 빈 배열이라 computeWeeklyBasis 스텁 때문. kstWeekKey 단언은 통과). green 이 된 케이스 0건(케이스가 1건뿐) | skip: worktree 에서 graphify MCP 가 막힘. export 이름·시그니처는 불변이라 호환 영향 없음. 계획 5절 대안 검색은 batch 1 전에 계획 단계에서 끝남 | 미실행 — 래퍼 밖 러너 호출 금지. 스텁은 순번 0·무리 peer 만 돌려줘 새 테스트 기대값과 다름을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/calendar-math.test.ts ← V4 — 케이스 16개 / 경계값 7·단위 변환 3·판정 순서 6·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 16개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응. 계획의 tenGod 열 쌍 대조는 사주 모듈 tenGod 함수가 @crossfate/engines 루트에서 export 되지 않아(타입만 export) 손으로 옮긴 십신 표(갑·병 기준 열 쌍씩)와 대조로 바꿈<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 · 개인 주 수 표 값(4·5·6·1 / 9·1·2·6)과 개인년 8·9 / 4·5 는 unit calendar-math-personal.test.ts 가 같은 값으로 단언하고 래퍼 green. integration week-basis.test.ts 단일 실행은 아직 1건 실패(days 가 빈 배열. computeWeeklyBasis 가 batch 5 전 스텁이라 정상). green 이 된 케이스 0건. V1 최종 판정은 batch 5 | skip: worktree 에서 graphify MCP 가 막힘. export 이름·시그니처는 불변이라 호환 영향 없음 | 미실행 — 래퍼 밖 러너 호출 금지. 스텁은 항상 0 을 돌려줘 새 테스트 기대값과 다름을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/calendar-math-personal.test.ts ← V1 — 케이스 19개 / 경계값 12·단위 변환 4·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 19개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 19개 = 케이스 19개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · integration integration_test/acceptance/fortune-calendar/week-basis.test.ts 단일 실행 1건 통과(TC-002). 래퍼 green | skip: worktree 에서 graphify MCP 가 막힘. export 이름·시그니처는 불변이라 호환 영향 없음 | 미실행 — 래퍼 밖 러너 호출 금지. 스텁은 빈 days 를 돌려줘 새 테스트 기대값과 모두 다름을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/weekly-basis.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응. 계획의 "무리 하나가 일곱 날 모두" 케이스는 일곱 날 연속 천간이 한 무리에 모일 수 없어 쓰지 않음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V5 충족 · static 래퍼 GATE_VERIFY_RESULT=green. 이 batch 에 따로 매핑된 V 는 없음(한 줄 위임) | skip: worktree 에서 graphify MCP 가 막힘. getNow 의 시그니처는 불변이라 호환 영향 없음 | 미실행 — 시험 파일이 없고 래퍼 밖 러너 호출 금지 | - 테스트: 미작성 — 결함 종류 다섯 중 어느 것도 새로 쓰지 않는 한 줄 위임(systemClock.now 호출)이고 systemClock 은 기존 시험 대상이다. 계획 batch 6 행도 시험 파일을 두지 않음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V5 충족 · static 래퍼 GATE_VERIFY_RESULT=green. 이 batch 에 따로 매핑된 V 는 없음(계획 batch 7 표 기준 단위 변환·null 검증). subAxes 는 null 유지(미결 사안 2) | skip: worktree 에서 graphify MCP 가 막힘. getPersonSource 의 시그니처는 불변이고 비테스트 호출처가 아직 없음(계획 batch 7 행) | 미실행 — 래퍼 밖 러너 호출 금지. 스텁은 항상 null 을 돌려줘 새 테스트 기대값(null 이 아닌 값)과 다름을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/person-source.test.ts ← V5(배정 V 없음. 계획 batch 7 표) — 케이스 5개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 결함 종류 대응<br>- 모킹: server-only 빈 모듈 대체(관측점 아님), @/lib/store getReading·getMatch 대체 하나로 묶인 모듈 대체 — 대체 협력자 2개로 상한 안<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V3 충족 · static apps/web/server/fortune-calendar/time-api-guard.test.ts (세 파일 지역 시간 호출 0줄, now-source.ts 밖 현재 시각 호출 0줄. 래퍼 green). V2 의 TZ=UTC·TZ=Asia/Seoul 두 번 실행은 래퍼 밖 명령이라 안 돌림 — 위 정적 검사로 갈음하고 PR 본문에 "TZ 두 번 실행 미확인" 표기. V1 은 batch 8 끝 단일 실행 재확인 | skip: worktree 에서 graphify MCP 가 막힘. 시험 파일만 더하고 export 변경 없음 | 미실행 — 래퍼 밖 러너 호출 금지. 대신 정규식이 걸리는 입력(주석에 금지 글자를 넣은 경우)을 코드로 대조함 | - 테스트: apps/web/server/fortune-calendar/time-api-guard.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (V3 정적 규칙 검사라 다섯 종류 밖. V3 가 이 검사를 테스트로 옮기라고 해서 둠)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3 대응<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- TC-fortune-calendar-001·020 도 이 task 의 함수를 단언하지만 페이지 렌더와 `getResultYearView` 까지 봐야 끝나므로 TASK-6·TASK-4 의 V 로 둔다(task N절).
- 마스터 수(11·22)를 두지 않는다(ADR-0005 2절 개인 주 수).
- TC-002 파일 위치는 `integration_test/acceptance/fortune-calendar/week-basis.test.ts` 다. `test/acceptance/fortune-calendar` 에는 `TC-fortune-calendar-002` 문자열이 없다(grep 확인).
- 승인자가 대조해 볼 이끌어낸 값 셋: A5 십신 열 가지 대응, A7 `reduceDigits` 방어, 판정 요약 (d) 의 `subAxes` 유보.
- `person-source.ts` 스텁은 `subAxes` 를 `async () => null` 로 돌려준다. 호출자가 null 을 "결과 없음"으로 읽으면 소축이 있어도 없는 것처럼 보인다. TASK-11 이 이 함수를 쓰기 전에 식을 정해야 한다(미결 사안 2).
