<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: draft
epic-key: fortune-calendar
task-id: TASK-2
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-2.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 이번 주 한 줄 운세·상세 풀이·데이트 코스·로또 번호와 올해·그해 문장의 사전과 생성 함수를 둔다

## 판정 요약

- 만드는 것: 빈 값 스텁 다섯(`lotto`·`weekly-dictionary`·`weekly-content`·`year-dictionary`·`year-content`)을 실제 값으로 채운다. 여덟 batch 로 나눈다. (1) 시간·난수 호출과 문구 규약을 지키는 가드 테스트 둘. (2) 로또 다섯 줄(V1). (3) 이번 주 사전(한 줄 운세 두 판·데이트 코스 네 목록·상세 풀이 틀). (4) 이번 주 조립 함수(V2). (5) 올해 운세 사전과 `yearFortune`. (6) 올해 상세 세 섹션. (7) 그해 궁합 문장. (8) 그룹 그해 한 줄과 같이 일하는 요령. 모든 선택은 입력 값에서 정수 산술로만 고르고 시계·난수 함수를 읽지 않는다. 인수 테스트 파일은 고치지 않는다.
- 지금 판정할 것:
  - (a) task V1·V2 는 `corepack pnpm test test/acceptance integration_test/acceptance` 로 TC-012·082 가 통과한다고 적었다. 실제 TC-012 는 `integration_test/acceptance/fortune-calendar/lotto-lines.test.ts`, TC-082 는 `integration_test/acceptance/fortune-calendar/weekly-line-repeat.test.ts` 한 파일씩이고 `test/acceptance` 에는 둘 다 없다. 두 디렉토리 전체에는 아직 스텁 때문에 red 인 다른 TC 가 섞여 있으므로 V1·V2 판정은 두 파일 단일 실행으로 한다(원문 위치: task V1·V2. TASK-1 판정 요약 (a) 와 같은 처리).
  - (b) task V3 는 게이트 꼬리표를 `[static]` 로 적었지만 내용은 새 단위 테스트 실행이다. 게이트 칸에는 `unit` 을 적는다. V4(`rg` 0줄)는 소스 문자열을 읽어 세는 검사라 `static` 이 맞고 `rg` 를 사람이 도는 대신 가드 테스트로 옮겨 래퍼 안에서 받는다(TASK-1 batch 8 과 같은 방식. 원문 위치: task V3·V4).
  - (c) 올해 사전 셋(`YEAR_MATCH_LINES`·`WORK_YEAR_LINES`·`WORK_TIP_LINES`)의 판 안 순번 식. 상류 답(테스트 계획 N절 5)이 아직 없어서 ADR-0005 2절 문장("무리 둘과 개인년 수로 고른다") 안에서 정한다. 식: `index = (groupIndex(viewer 무리) * 5 + groupIndex(peer 무리)) * 2 + ((reduceDigits(viewer 개인년 + peer 개인년) - 1) % 2)`. 무리는 그해 연주 천간이 각 사람의 일간과 맺는 `tenGodGroup` 이다. 사전 길이는 25 × 2 = 50 으로 고정하고 모듈로를 쓰지 않는다. 이렇게 하면 무리 조합이 다른 두 해의 문장이 구조상 같을 수 없다(V3 의 연속 두 해 조건과 TC-081 전제를 구조로 보장). 개인년 수는 같은 조합 안의 두 변형만 가른다. `YEAR_MATCH_LINES` 는 두 사람의 순서가 `a`·`b` 이고 `WORK_*` 둘은 `viewer`·`peer` 순서다. 이 식을 `year-content.ts` 머리 주석과 PR 본문에 적는다. 상류가 다른 식을 주면 그 식으로 바꾼다(미결 사안 1).
  - (d) 사전 문장의 말투는 해요체(`~요`)로 쓴다. 화면 명세 3절의 결제 화면은 `~습니다` 이고 결과 페이지는 `~요` 인데, 이 사전 문장은 결과·궁합 페이지 본문으로 보이므로 `~요` 를 골랐다(근거: `context/TASK-5.md` 278행 "결과 페이지의 `~요` 말투를 따른다").
  - (e) 올해 상세 「올해의 조언」 섹션은 ADR-0005 2절대로 세운 십신 무리(다섯)의 사전 문장을 쓰되 문장 앞머리에 `{year}년에는` 을 넣는다. 무리가 같은 두 해가 한 사람에게 같은 문장을 보이면 올해 상세 누출 시험(TC-023 등)이 거짓 실패할 수 있어서다. 같은 사람의 연속한 두 해 올해 상세에 같은 문장이 없다는 것을 단위 테스트가 본다.
  - (f) 문장 분량 하한: 이번 주 한 줄 운세 판마다 25문장, 올해 운세 90(열 × 아홉), 그해 궁합·일 말투 한 줄·요령 각 50, 올해 상세 사전 합쳐 33. 분량은 task 에 없어서 위 식이 요구하는 최소로 정했다. 더 늘리는 것은 문장을 쓰는 사람의 몫이다.
  - (g) `lotto.ts` 에 `drawLottoLines(nextRandom)` 을 export 로 더한다(task 시그니처 목록에 없는 이름 하나). 같은 줄을 버리고 다시 뽑는 분기를 단위 테스트가 가짜 난수로 직접 태우려는 것이다. 기존 export 이름·시그니처는 그대로다.
- 남은 위험: 이 환경에서 Bash 가 막혀 `verify_gate_mapping.py` 를 돌리지 못했다(4절 표는 손으로 대조했고 스크립트 판정은 오케스트레이터가 돌린다). 사전 문장은 이 문서가 쓰지 않고 워커가 쓴다. 문장 품질(AI 투·내부어)은 가드 테스트가 낱말 단위로만 막고 어색한 문장은 못 잡으므로 사람이 읽는 확인이 남는다. 로또 알고리즘의 교차 런타임 동일성은 로컬 vitest(Node) 한 곳에서만 확인한다. workerd 에서는 돌리지 않았다(정수 연산과 `Math.imul` 뿐이라 같다고 본다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `YEAR_MATCH_LINES`·`WORK_YEAR_LINES`·`WORK_TIP_LINES` 의 판 안 순번 식(테스트 계획 N절 5 의 상류 확인 요청) | S3 설계 담당(상류 답) | 답이 오면 그 식으로 `year-content.ts` 의 고르는 함수 하나와 사전 길이를 바꾼다. 답이 없으면 판정 요약 (c) 의 식으로 간다 |

## 1. 가정·전제

- A1: 설계 정본은 `context/TASK-0a.md` 3.1 절 부연(ADR-0005 2절)이다. 한 줄 운세 식, 데이트 코스 식, 로또 알고리즘, 올해 운세 사전 자리(`YEAR_FORTUNE_LINES[tenGod][PY - 1]`)는 원문 그대로 따른다. 스텁의 이름·인자·반환형은 바꾸지 않는다.
- A2: 한 줄 운세. `pool = WEEKLY_LINE_POOLS[weekOrdinal(week) % 2]`, `index = ((groupIndex(dominantA) * 5 + groupIndex(dominantB)) * 81 + (personalWeekA - 1) * 9 + (personalWeekB - 1)) % pool.length`. 인수 테스트가 `WEEKLY_LINE_POOLS[0][35 % 판 길이]`(PAIR_X 2026-10-12 주)와 `[1][927 % 판 길이]`(2026-10-19 주)를 기대한다(TC-001, `context/TASK-0b.md` 115행). 이 식 그대로면 맞는다. 연속한 두 주는 `weekOrdinal` 의 홀짝이 달라 서로 다른 판에서 고르므로 두 판의 교집합이 비면 같을 수 없다. `weekOrdinal` 은 1970-01-05 이후 주에서 0 이상이라 `% 2` 를 그대로 쓴다.
- A3: 데이트 코스(`buildDateCourse`). 시간대 = `DATE_COURSE_DAYS[bestDay 요일 번호(월=0)] + ' ' + DATE_COURSE_PARTS[(pwA + pwB) % 3]`. 요일 번호는 `weekDays(basis.week).indexOf(basis.bestDay)` 로 얻는다(시간 API 없이). 장소 종류 = `DATE_COURSE_PLACE_KINDS[stemElement(bestDay 일진 천간)][(pwA + pwB) % 2]`. 활동 = `DATE_COURSE_ACTIVITIES[장소 종류][groupIndex(dominantA) % 3]`. `text = timeSlot + ' · ' + placeKind + ' · ' + activity`. 손계산으로 PAIR_X 2026-10-12 주는 토요일 오후((4+9) % 3 = 1), `wood[1]`((4+9) % 2 = 1), 활동 0번(resource 는 `groupIndex` 0)이다. TC-014 가 이 값을 단언한다(`context/TASK-0b.md` 98행과 같다).
- A4: 로또(`lottoLines`). 씨앗 `${LOTTO_SEED_PREFIX}|${matchId}|${week}` 를 xmur3 로 접어 32비트 상태 넷을 얻고 sfc32 에 넣는다. 한 줄은 `[1..45]` 배열에 부분 Fisher–Yates 를 여섯 번 돌려(i 번째는 `i + floor(next() * (45 - i))` 와 교환) 앞 여섯을 오름차순으로 적은다. 앞서 나온 줄과 같으면(`join(',')` 비교) 그 줄을 버리고 같은 난수열에서 다시 뽑는다. 다섯 줄이 찰 때까지 이어 쓴다. 무한 반복을 막으려 시도 상한(200)을 두고 넘으면 `Error` 를 던진다. 정상 경로에서는 닿지 않는다(45개 중 6개 조합은 8백만 가지 넘음). 난수는 `Math.imul`·`>>> 0`·정수 덧셈만 쓰고 `next()` 는 `(t >>> 0) / 4294967296` 이다. 이 값은 보안 난수가 아니고 결제 판정에 쓰지 않는다. `formatLottoLine(line) = line.join(' · ')`.
- A5: 올해 운세. `god = tenGod(person.dayMaster, yearPillar(year).stem)`, `py = personalYearNumber(person.birth, year)`, 문장 = `YEAR_FORTUNE_LINES[god][py - 1]` 의 `{year}` 자리를 `String(year)` 로 바꾼 것이다. 사전 항목은 모두 `{year}년은 ` 로 시작한다. TC-021 이 `/^\S*년은\s*/` 로 앞을 떼어 낸 꼬리가 반환 문장에 들어 있는지 본다. 항목은 `{year}` 가 공백 없는 한 낱말에 붙은 꼴이어야 한다. PAIR_X.a 는 2026 → `siksin[7]`, 2027 → `sanggwan[8]` 이다.
- A6: 올해 상세. 세 섹션이고 제목은 `YEAR_DEEP_SECTION_TITLES` 순서다. (1) 큰 흐름 = `YEAR_FLOW_GOD_LINES[god]` + 공백 + `YEAR_FLOW_NUMBER_LINES[py - 1]`(열 + 아홉 문장). (2) 달마다 흐름 = 1~12월 각각 `${m}월 ` + `YEAR_MONTH_LINES[personalMonthNumber(birth, year, m) - 1]`(아홉 문장) 열두 줄을 줄바꿈으로 잇는다. (3) 조언 = `${year}년에는 ` + `YEAR_ADVICE_LINES[tenGodGroup(dayMaster, yearPillar(year).stem)]`(다섯 구). 이 새 사전 네 개는 `year-dictionary.ts` 가 export 한다(스텁에 없던 이름 추가. 기존 이름은 그대로).
- A7: 그해 궁합·일 말투 한 줄·요령. 세 함수 모두 같은 내부 고르개를 쓴다. `groupOf(person, year) = tenGodGroup(person.dayMaster, yearPillar(year).stem)`, `index` 는 판정 요약 (c) 의 식이다. `yearMatchLine(pair, year)` 는 `YEAR_MATCH_LINES[index]` 의 `{year}` 를 바꾼 것으로 `{year}년에는 ` 로 시작한다(TC-057 이 `년에는` 뒤 꼬리를 사전 항목과 대조). `workYearLine`·`workTipYearLine` 은 연도를 문장에 넣지 않는다. 사전 항목이 곧 반환값이고 `<YYYY>년:` 머리는 화면 틀이 붙인다(TC-058, 081 이 사전 항목 전체와 같은지 `toContain` 으로 본다).
- A8: 사전 문장 규약. `docs/conventions.md` 7번 섹션의 금지어·AI 투·연결어미 뒤 쉼표 금지를 모든 새 사전 문장에 건다. 기존 `narrate.test.ts` 검사는 `packages/narrate` 문장만 읽으므로 이 사전에는 닿지 않는다. 그래서 같은 목록을 이 디렉토리의 새 가드 테스트가 지킨다(batch 1). 로또 쪽 금지 표현 여섯(`LOTTO_BANNED_PHRASES_KO`)은 이번 주 사전 전체에 건다. 데이트 코스 사전에는 `지역`·`동네`·`위치` 도 쓰지 않는다(TC-014 가 화면 글에서 이 셋을 찾는다). 상호명·지명은 쓰지 않는다.
- A9: 모듈 경계. 다섯 파일은 `server-only` 를 가져오지 않는다. `person-source` 는 `import type` 으로만 가져온다(TASK-1 과 같은 성질. 값으로 가져오면 인수 테스트에서 서버 전용 모듈이 로드된다). `@/server/open-step/report-content-source` 는 `ReportSection` 타입만 가져온다. 다섯 파일 어디에도 `Math.random`·`crypto.`·`Date.now`·`new Date(` 글자가 없다(주석 포함. V4).
- A10: 새 화면이 없는 task 라 컨테이너 대안 검토는 해당 없다. 이 task 는 `apps/web/server/fortune-calendar/` 안만 고친다. `app/**`·`lib/**`·`packages/**`·`components/**` 는 읽기만 한다.
- A11: 인수 테스트가 이 함수 출력에 거는 조건(고쳐지지 않게 계획에 반영한 것). 5절 표 아래에 목록을 적었다.

## 2. 영향 파일

모든 경로는 Read 로 실재를 확인했다. 신규 테스트 파일은 상위 디렉토리 존재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/fortune-calendar/lotto.ts` | 수정 | 스텁(22줄)을 xmur3·sfc32·부분 Fisher–Yates 로 채운다 | read |
| `apps/web/server/fortune-calendar/lotto.test.ts` | 신규 | 줄 구성·같은 줄 버리기·결정론 단위 테스트 | read |
| `apps/web/server/fortune-calendar/weekly-dictionary.ts` | 수정 | 스텁(27줄)에 두 판·데이트 코스 네 목록·상세 풀이 틀을 채운다 | read |
| `apps/web/server/fortune-calendar/weekly-dictionary.test.ts` | 신규 | V3 사전 모양 검사(판 교집합, 열 값 서로 다름, 활동 셋) | read |
| `apps/web/server/fortune-calendar/weekly-content.ts` | 수정 | 스텁(43줄)의 `weeklyLine`·`weeklyDeepReading`·`buildDateCourse`·`weeklyDeepSections` 를 채운다 | read |
| `apps/web/server/fortune-calendar/weekly-content.test.ts` | 신규 | 한 줄 운세 식·데이트 코스 손계산 값·조립 단위 테스트 | read |
| `apps/web/server/fortune-calendar/year-dictionary.ts` | 수정 | 스텁(28줄)의 사전 넷을 채우고 올해 상세용 사전 넷을 더한다 | read |
| `apps/web/server/fortune-calendar/year-content.ts` | 수정 | 스텁(38줄)의 다섯 함수를 채우고 머리 주석에 판 안 순번 식을 적는다 | read |
| `apps/web/server/fortune-calendar/year-fortune.test.ts` | 신규 | `yearFortune`·사전 모양(십신 열 × 아홉) | read |
| `apps/web/server/fortune-calendar/year-deep.test.ts` | 신규 | `yearDeepSections` 세 섹션·열두 줄·연속 해 문장 겹침 없음 | read |
| `apps/web/server/fortune-calendar/year-pair-line.test.ts` | 신규 | `yearMatchLine` 식과 무리 조합 | read |
| `apps/web/server/fortune-calendar/work-lines.test.ts` | 신규 | V3 요령·일 말투 사전 교집합 비어 있음, 연속 두 해 문장 차이 | read |
| `apps/web/server/fortune-calendar/content-determinism.test.ts` | 신규 | V4 시간·난수 호출 0줄을 다섯 파일에서 읽어 센다 | read |
| `apps/web/server/fortune-calendar/copy-rules.test.ts` | 신규 | 새 사전 문장에 금지어·AI 투·쉼표·로또 금지 표현·지역 낱말 0건 | read |
| `apps/web/server/fortune-calendar/weekly-basis.ts` | 읽기 전용 | `WeeklyBasis`·`computeWeeklyBasis` 사용 | read |
| `apps/web/server/fortune-calendar/calendar-math.ts` | 읽기 전용 | `tenGodGroup`·`tenGod`·`groupIndex`·`stemElement`·`yearPillar`·`personalYearNumber`·`personalMonthNumber`·`reduceDigits` 사용 | read |
| `apps/web/server/fortune-calendar/kst-period.ts` | 읽기 전용 | `weekOrdinal`·`weekDays` 사용 | read |
| `apps/web/server/fortune-calendar/person-source.ts` | 읽기 전용 | `FortunePerson`·`FortunePair` 타입 | read |
| `apps/web/server/fortune-calendar/lotto-copy.ts` | 읽기 전용 | `LOTTO_BANNED_PHRASES_KO` 를 문구 규약 테스트가 읽는다. 목록과 `lottoCopySurfaces` 는 TASK-7 이 채운다 | read |
| `apps/web/server/fortune-calendar/deep-content.ts` | 읽기 전용 | `WeeklyDeepSections` 타입을 가져오는 호출처. 본문을 부르는 길은 TASK-4·12 | read |
| `apps/web/server/fortune-calendar/time-api-guard.test.ts` | 읽기 전용 | TASK-1 이 둔 검사. 비테스트 `.ts` 에서 `Date.now`·`new Date()` 를 `now-source.ts` 밖에서 찾는다. 새 코드가 이 검사를 지킨다 | read |
| `apps/web/server/open-step/report-content-source.ts` | 읽기 전용 | `ReportSection { title; body }` 타입 | read |
| `docs/conventions.md` | 읽기 전용 | 7번 섹션 금지어·AI 투·쉼표 규칙 출처 | read |
| `integration_test/acceptance/fortune-calendar/lotto-lines.test.ts` | 읽기 전용 | TC-012. 고치지 않는다 | read |
| `integration_test/acceptance/fortune-calendar/weekly-line-repeat.test.ts` | 읽기 전용 | TC-082. 고치지 않는다 | read |
| `integration_test/acceptance/fortune-calendar/support/pairs.ts` | 읽기 전용 | `FIXTURE_PAIRS` 열일곱, `PAIR_X` | read |
| `integration_test/acceptance/fortune-calendar/support/groups.ts` | 읽기 전용 | 그룹 픽스처 일간(A 경, B 을, C 임) | read |

**손대지 말 것**: `integration_test/acceptance/**`·`test/acceptance/**`, `app/**`·`lib/**`·`components/**`·`packages/**`, 다른 스텁(`deep-content`·`lotto-copy`·`products` 등), 이 task 와 무관한 TASK-1 산출물(`kst-period`·`calendar-math`·`weekly-basis`·`person-source`·`now-source` 본문). 위 스텁이 이 다섯 파일에서 가져가는 이름·시그니처를 바꾸지 않는다.

**인수 테스트가 이 함수 출력에 거는 조건** (고치지 않는 파일이라 구현이 맞춘다):

| TC (파일) | 걸린 조건 |
|---|---|
| TC-012 (`lotto-lines.test.ts`) | 17짝 × 52주(2026-01-05 부터) 모두 `lottoLines` 가 5줄, 줄마다 길이 6·정수 1~45·중복 없음·오름차순, `formatLottoLine` 이 `line.join(' · ')` 과 같고 다섯 줄 문자열이 서로 다르다 |
| TC-082 (`weekly-line-repeat.test.ts`) | 두 판이 비지 않고 교집합 비어 있음. 17짝 × (2026-01-05 ~ 2035-12-31 주 수 − 1) 비교에서 연속 주 같은 한 줄이 0건. 출력 줄은 `연속 주 같은 한 줄 운세: 0 / 비교 <m>` 이며 m = 17 × (주 수 − 1). 대조군 (가) n = m, (나) n = 17 은 시험이 고정 문자열로 만든다. 모든 `weeklyLine` 이 `WEEKLY_LINE_POOLS[weekOrdinal(week) % 2]` 안에 있다. 대조 문자열 `__control__` 이 판에 없다 |
| TC-013 (`lotto-stable.test.ts`) | `lottoLines(PAIR_X.matchId, week)` 가 시각·브라우저와 상관없이 같고 5줄, `LOTTO_SEED_PREFIX` 가 `fortune-calendar/lotto/v1` 이다 |
| TC-014 (`date-course.test.ts`) | 17 × 52 모두 `timeSlot` ∈ 요일 × 때, `placeKind` ∈ 열 값, `activity` ∈ 그 장소의 활동 셋, `text` 가 `timeSlot · placeKind · activity`. PAIR_X 2026-10-12 주는 `토요일 오후`·`PLACE_KINDS.wood[1]`·활동 0번. 근거가 다르고 고른 값이 다른 짝 쌍이 같은 주에 있다. 화면 글에 `지역`·`동네`·`위치` 가 없다 |
| TC-015 (`week-content-stable.test.ts`) | `weeklyLine`·`weeklyDeepSections(...).reading`·`dateCourse.text` 가 비어 있지 않고 호출마다 같다 |
| TC-004 (`week-leak-guard.test.ts`, 이 task 의 `weeklyDeepSections` 를 금지 조각 재료로 씀) | `reading` 에서 10자 이상 문장 조각이 하나 이상 남는다(무료 한 줄 운세의 부분 문자열인 조각은 빠짐). `dateCourse.text` 가 비어 있지 않고 `lotto` 가 5줄이다 |
| TC-021 (`year-fortune-line.test.ts`) | PAIR_X.a 의 `yearFortune` 이 `2026년은`·`2027년은` 으로 시작, 두 해가 다름, `YEAR_FORTUNE_LINES.siksin[7]`·`.sanggwan[8]` 의 `/^\S*년은\s*/` 꼬리를 포함 |
| TC-057 (`year-match-line.test.ts`) | `yearMatchLine(PAIR_X.pair, y)` 가 `y년에는` 으로 시작, 두 해가 다름, `년에는` 뒤 꼬리가 `YEAR_MATCH_LINES` 항목의 같은 꼬리와 같다. 모든 항목에 `년에는` 이 들어야 한다 |
| TC-058 (`group-simple-year-line.test.ts`) | `workYearLine` 반환이 `WORK_YEAR_LINES` 항목이고 `WORK_TIP_LINES` 에 없으며 `YYYY년:` 으로 시작하지 않는다 |
| TC-081 (`group-deep-year-axes.test.ts`) | 보는 사람 B, 동료 A·C 중 2027·2028 요령 문장이 다른 동료가 하나 이상 있다. `workTipYearLine` 이 `WORK_TIP_LINES` 항목이고 `WORK_YEAR_LINES` 에 없다 |
| TC-023·060·유료 누출 시험들 | `yearDeepSections(person, y)` 세 섹션, 제목이 `YEAR_DEEP_SECTION_TITLES`, 본문이 비어 있지 않다. 다른 해의 본문 문장이 이 해 응답에 보이지 않아야 하므로 연속한 두 해에 같은 문장이 없어야 한다 |

## 3. Commit 로드맵

모든 batch 의 검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 래퍼로만 돌린다. 테스트 러너·tsc·lint 를 직접 감싸 부르지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮긴다. 한 batch 는 커밋 하나이고 각 커밋이 컴파일과 기존 시험 통과 상태여야 한다. 래퍼는 acceptance 를 돌리지 않으므로 인수 테스트(V1·V2)는 아래 단일 파일 명령을 batch 끝에서 따로 돈다. 단일 파일 명령이라 허용 prefix 매칭이 깨지지 않는다.

- V1 명령: `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/lotto-lines.test.ts`
- V2 명령: `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/weekly-line-repeat.test.ts` (출력의 `연속 주 같은 한 줄 운세: 0 / 비교 <m>` 줄을 PR 본문에 싣는다)

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시간·난수 호출과 문구 규약 가드 | `apps/web/server/fortune-calendar/content-determinism.test.ts` · `apps/web/server/fortune-calendar/copy-rules.test.ts` | `content-determinism.test.ts`: `node:fs` 로 다섯 파일을 읽어 `/Math\.random\|crypto\.\|Date\.now\|new Date\(/` 가 걸린 줄을 `파일:줄 내용` 으로 모아 빈 배열임을 단언한다(주석 포함. 이 정규식은 이 파일 안에 있고 읽는 대상 다섯 파일 밖이라 자기 자신에 걸리지 않는다). 읽은 파일이 다섯인지도 함께 단언해 빈 목록 통과를 막는다. `copy-rules.test.ts`: 다섯 파일이 export 한 사전(`WEEKLY_LINE_POOLS` 두 판, 데이트 코스 목록 넷, 상세 풀이 틀, `YEAR_*`·`WORK_*` 사전)의 모든 문자열을 모아 금지 낱말 목록(내부어: `체계`·`갈림`·`일치`·`사주`·`수비학`·`점성술`·십신 열 이름·`십신`·`세운`·`일진`·`일간`·`개인년`, AI 투: `뜻입니다`·`로 봅니다`·`형태예요`·`형태입니다`·`타고났습니다`·`유일한`·`드문 유형`·`이 유형`·`최대의 적`·`관건`·`커리어`·`번아웃`·`능력치`·`협상력`·`다만`·`대신`, 추상 주어 `(기운\|재물\|흐름)(이\|은\|도\|만)`)과 연결어미 뒤 쉼표 정규식(`/(다가\|는데\|지만\|면서\|어서\|아서\|니까\|고), /`), `LOTTO_BANNED_PHRASES_KO` 여섯, 건강·투자 낱말(`투자`·`주식`·`코인`·`치료`·`처방`·`진단`) 이 0건임을 단언한다. 이번 주 데이트 코스 사전 두 목록에는 `지역`·`동네`·`위치` 도 0건으로 단언한다. 금지 낱말을 넣은 대조 문자열이 1건으로 세어지는 확인을 0건 단언보다 먼저 둔다. 사전이 비어 있는 동안은 통과하고 batch 3~8 에서 채워지는 대로 지킨다. 판정 순서가 아니라 규칙 검사라 결함 종류 다섯 밖이다(V3·V4 를 받는 검사 파일). 문장 사전의 내용은 batch 3 이후가 쓴다 |
| 2 | 로또 다섯 줄 | `apps/web/server/fortune-calendar/lotto.ts` · `apps/web/server/fortune-calendar/lotto.test.ts` | `lotto.ts` 에 xmur3·sfc32·부분 Fisher–Yates 를 채우고 `drawLottoLines(nextRandom)` 을 더하며 `lottoLines`·`formatLottoLine` 을 채운다(A4). 새 판정이라 단위 테스트를 둔다(판정 순서·경계값·null 빈값). `lotto.test.ts`: `lottoLines('m-a', '2026-10-12')` 가 5줄·줄마다 6수·1~45·오름차순·다섯 줄 서로 다름. 같은 입력을 두 번 불러 같고 `matchId` 가 다르거나 `week` 가 다르면 줄이 다르다. 같은 줄을 버리는 분기는 `drawLottoLines` 에 처음 두 줄이 같게 나오는 가짜 난수열을 넣어 6수가 같은 줄이 한 번만 남고 그다음 줄로 이어지는지 단언한다. 1과 45 가 뽑히는 경계(i=0 에서 `next()` 가 0 에 가까울 때·1 에 가까울 때)를 가짜 난수로 한 줄씩 단언한다. 한 번 얻은 실제 값(`('m-fc-x', '2026-10-12')` 의 다섯 줄)을 상수로 고정해 알고리즘이 바뀌면 깨지게 한다(회귀 방지용이고 정답 증명은 아니다. 값은 구현 직후 워커가 한 번 적는다). 시도 상한 200 을 넘기면 `Error` 를 던지는 경로는 항상 같은 줄만 내는 난수로 단언한다. `lottoLines` 가 `LOTTO_SEED_PREFIX` 를 쓰는지는 prefix 를 바꾼 가짜 호출이 없으므로 `LOTTO_SEED_PREFIX` 값이 `fortune-calendar/lotto/v1` 임만 단언한다. V1 을 이 batch 끝에서 단일 파일 명령으로 확인한다 |
| 3 | 이번 주 사전 | `apps/web/server/fortune-calendar/weekly-dictionary.ts` · `apps/web/server/fortune-calendar/weekly-dictionary.test.ts` | `WEEKLY_LINE_POOLS` 두 판을 각 25문장 이상(서로 겹치지 않고 판 안에서도 겹치지 않음), `DATE_COURSE_PLACE_KINDS` 오행 다섯 × 둘 = 열 값(모두 달라야 함), `DATE_COURSE_ACTIVITIES` 를 그 열 값마다 셋(서른 문장 모두 달라야 함. 상호명·지명 없음), 상세 풀이 틀을 채운다. 상세 풀이 틀은 새 export 다. `WEEKLY_READING_GROUP_PHRASES`(무리 다섯 → 구), `WEEKLY_READING_NUMBER_LINES`(1~9 → 문장), `WEEKLY_READING_BEST_DAY_TEMPLATE`(`<요일>` 자리를 가진 틀 하나), `WEEKLY_READING_FRAMES`(첫째 사람·둘째 사람을 가르는 틀 둘). `DATE_COURSE_DAYS`·`PARTS`·`TEMPLATE` 는 스텁 값을 유지한다. 판정 순서·null 빈값이 아니라 사전 모양 검사다. 결함 종류 다섯 밖이지만 V3 가 이 모양을 단언하라고 정했으므로 `weekly-dictionary.test.ts` 를 둔다. `weekly-dictionary.test.ts`: 두 판이 비지 않고 각 25 이상, 교집합 빈, 판 안 중복 없음, `Object.values(DATE_COURSE_PLACE_KINDS).flat()` 이 열 개이고 서로 다름, `DATE_COURSE_ACTIVITIES` 의 키 집합이 그 열 값과 같고 키마다 길이 3, 서른 활동이 모두 다름, `WEEKLY_READING_NUMBER_LINES` 가 아홉, `WEEKLY_READING_GROUP_PHRASES` 가 다섯 키. batch 1 의 `copy-rules.test.ts` 가 이 사전 문자열들에 규약을 건다 |
| 4 | 이번 주 조립 함수 | `apps/web/server/fortune-calendar/weekly-content.ts` · `apps/web/server/fortune-calendar/weekly-content.test.ts` | `weeklyLine`(A2)·`buildDateCourse`(A3)·`weeklyDeepReading`·`weeklyDeepSections`(`computeWeeklyBasis(pair, week)` 로 한 번 만들고 `reading`·`dateCourse`·`lottoLines(matchId, week)` 를 모은다)를 채운다. `weeklyDeepReading` 은 `${첫째 사람 틀}${WEEKLY_READING_GROUP_PHRASES[dominantA]}` · `${둘째 사람 틀}${...[dominantB]}` · `WEEKLY_READING_NUMBER_LINES[reduceDigits(pwA + pwB) - 1]` · 좋은 날 요일 틀 순으로 공백으로 잇는다. 판정 순서(판 고르기·동점 없음)·경계값이라 단위 테스트를 둔다. `weekly-content.test.ts`: PAIR_X(a 1995-03-04 일간 0, b 1997-11-28 일간 3)의 2026-10-12 주 `weeklyLine` 이 `WEEKLY_LINE_POOLS[0][35 % 판 길이]`, 2026-10-19 주가 `[1][927 % 판 길이]` 와 같다. 같은 두 주의 `buildDateCourse` 가 PAIR_X 2026-10-12 주에서 `{ timeSlot: '토요일 오후', placeKind: wood[1], activity: ACTIVITIES[wood[1]][0], text }` 와 같다. `weeklyDeepSections` 가 `reading` 을 비우지 않고 `dateCourse.text` 가 비지 않으며 `lotto` 가 5줄이고 `reading` 이 `weeklyLine` 의 어느 문장도 그대로 담지 않는다. 같은 입력을 두 번 불러 같다. 연속 두 주 20쌍(2026-10-12 부터)에서 `weeklyLine` 이 달라 구조 성질을 단위 수준으로도 본다(인수 테스트 TC-082 와 겹치지만 인수 테스트는 이 test 와 달리 래퍼가 돌리지 않는다). V2 를 이 batch 끝에서 단일 파일 명령으로 확인하고 출력 줄을 PR 본문에 옮긴다. V1(batch 2)도 다시 확인한다 |
| 5 | 올해 운세 | `apps/web/server/fortune-calendar/year-dictionary.ts` · `apps/web/server/fortune-calendar/year-content.ts` · `apps/web/server/fortune-calendar/year-fortune.test.ts` | `YEAR_FORTUNE_LINES` 를 십신 열 × 개인년 아홉으로 채운다. 항목은 모두 `{year}년은 ` 으로 시작한다. `{year}` 자리표시자 상수 `YEAR_PLACEHOLDER` 를 `year-dictionary.ts` 에서 export 한다. `yearFortune`(A5)을 채운다. 판정 순서·단위 변환(자리표시자 치환)이라 단위 테스트를 둔다. `year-fortune.test.ts`: 열 키가 모두 길이 9, 모든 항목이 `{year}년은 ` 으로 시작하고 `{year}` 가 한 번뿐, 열 × 아홉 = 90 문장이 서로 다름. PAIR_X.a(일간 0, 생일 1995-03-04) 2026 은 `2026년은` 으로 시작하고 `YEAR_FORTUNE_LINES.siksin[7]` 에서 `{year}` 를 바꾼 것과 같다. 2027 은 `sanggwan[8]`. 일간 열 개 × 2026~2035 열 해 모두 `yearFortune` 이 `<year>년은` 으로 시작하고 비지 않고 `{year}` 가 남지 않는다. 같은 입력을 두 번 불러 같다. V3 의 `YEAR_FORTUNE_LINES` 모양 검사를 이 batch 가 받는다 |
| 6 | 올해 상세 | `apps/web/server/fortune-calendar/year-dictionary.ts` · `apps/web/server/fortune-calendar/year-content.ts` · `apps/web/server/fortune-calendar/year-deep.test.ts` | 올해 상세 사전 넷을 `year-dictionary.ts` 에 더한다. `YEAR_FLOW_GOD_LINES`(십신 열 → 문장), `YEAR_FLOW_NUMBER_LINES`(1~9), `YEAR_MONTH_LINES`(1~9), `YEAR_ADVICE_LINES`(무리 다섯 → `{year}년에는` 뒤에 붙는 구). `yearDeepSections`(A6)를 채운다. 판정 순서·경계값이라 단위 테스트를 둔다. `year-deep.test.ts`: 세 섹션이고 제목이 `YEAR_DEEP_SECTION_TITLES` 순서와 같다. 「달마다 흐름」 본문이 줄바꿈으로 나눈 정확히 열두 줄이고 줄마다 `1월 `…`12월 ` 로 시작한다. 본문이 모두 비지 않는다. 일간 열 개 × 연속한 두 해(2026~2034 시작) 모두에서 두 해의 세 섹션 본문을 마침표·느낌표·물음표 뒤 공백과 줄바꿈으로 나눈 문장 집합의 교집합이 비어 있다(TC-023 등 유료 누출 시험이 거짓 실패하지 않게 하는 구조 성질). 어느 섹션 문장도 같은 해 `yearFortune` 문장과 같지 않다. 같은 입력을 두 번 불러 같다 |
| 7 | 그해 궁합 문장 | `apps/web/server/fortune-calendar/year-dictionary.ts` · `apps/web/server/fortune-calendar/year-content.ts` · `apps/web/server/fortune-calendar/year-pair-line.test.ts` | `YEAR_MATCH_LINES` 50문장(모두 `{year}년에는 ` 로 시작)을 채운다. 내부 고르개 `groupSentenceIndex(a, b, year)`(판정 요약 (c) 식, 25 × 2 길이를 전제)와 `yearMatchLine`(A7)을 채운다. 이 고르개는 batch 8 이 재사용한다. 머리 주석에 판 안 순번 식을 적는다. 판정 순서·경계값이라 단위 테스트를 둔다. `year-pair-line.test.ts`: 길이가 정확히 50이고 모든 항목이 `{year}년에는 ` 로 시작, 서로 다름. PAIR_X 2026·2027 의 `yearMatchLine` 이 각각 `2026년에는`·`2027년에는` 으로 시작하고 `YEAR_MATCH_LINES` 항목에서 `{year}` 를 바꾼 값 중 하나이며 두 해가 다르다. 무리 조합이 다른 두 해(PAIR_X 가 아니라 일간이 서로 다른 조합 몇 쌍)에서 `년에는` 뒤 꼬리가 다르다. 일간 열 × 열 조합 × 2026~2035 모두 인덱스가 0~49 안이고 문장이 비지 않는다 |
| 8 | 그룹 그해 한 줄과 요령 | `apps/web/server/fortune-calendar/year-dictionary.ts` · `apps/web/server/fortune-calendar/year-content.ts` · `apps/web/server/fortune-calendar/work-lines.test.ts` | `WORK_YEAR_LINES` 50문장·`WORK_TIP_LINES` 50문장(연도를 담지 않는다. 두 사전은 서로 한 문자열도 겹치지 않는다)을 채우고 `workYearLine`·`workTipYearLine`(A7)을 채운다. 둘은 batch 7 의 고르개를 쓴다. 판정 순서·경계값이라 단위 테스트를 둔다. `work-lines.test.ts`: 두 사전 길이가 모두 50, `WORK_TIP_LINES` 와 `WORK_YEAR_LINES` 교집합이 비었음, 각 사전 안에서 중복 없음, 어느 항목도 `{year}` 나 `YYYY년:` 머리를 달지 않음. 일간 열 × 열 순서쌍(보는 사람·동료) × 2026~2034 연속 두 해에서 그해 무리 조합이 다르면 `workTipYearLine` 문장이 다르고 `workYearLine` 문장도 다르다(ADR-0005 3절 리스크 표). 그룹 픽스처(B 일간 1, A 일간 6, C 일간 8)의 2027·2028 요령 문장이 A·C 중 하나 이상 다르다(TC-081 전제를 단위 수준으로 보장). 모든 결과가 각 사전 항목이다. V3 의 요령·일 말투 교집합, 연속 해 문장 차이를 이 batch 가 받는다 |

batch 1 을 앞에 두는 까닭은 가드 테스트가 비어 있는 스텁에서 통과하고 그다음 batch 가 문장을 채울 때마다 규칙을 지키게 하기 위해서다. batch 3~4 는 같은 책임(이번 주)을 사전과 조립 두 커밋으로 나눈다. 한 커밋에 사전 50문장과 조립 코드를 같이 넣으면 200줄이 넘는다. batch 5~8 은 `year-dictionary.ts`·`year-content.ts` 를 책임(올해 운세, 올해 상세, 그해 궁합, 일 말투·요령)마다 한 번씩 고친다. batch 7 의 고르개를 batch 8 이 쓰므로 7 → 8 순서다. 사전 문장 수가 큰 batch(5: 90, 7: 50, 8: 100)는 문장 한 줄이 한 줄이라 200줄 안팎이다. 넘으면 batch 8 을 `WORK_YEAR_LINES`(8a)와 `WORK_TIP_LINES`(8b)로 나눈다. 나누면 V3 의 교집합 검사는 8b 에서 받는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/lotto-lines.test.ts` 단일 실행. TC-012 의 17짝 × 52주 884개 결과를 본다. 두 디렉토리 전체 명령은 다른 TC 가 스텁으로 red 라 판정에 쓰지 않는다(판정 요약 (a)) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-012 가 통과한다. 열일곱 짝 × 52주 884개 결과 모두 다섯 줄, 줄마다 1~45 서로 다른 여섯 수 오름차순, 다섯 줄이 서로 다르다. |
| V1 | 2 | unit | `lotto.test.ts`: 줄 구성, 같은 줄을 버리는 분기(가짜 난수), 경계 난수 1과 45, 결정론, 고정 값 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-012 가 통과한다. 열일곱 짝 × 52주 884개 결과 모두 다섯 줄, 줄마다 1~45 서로 다른 여섯 수 오름차순, 다섯 줄이 서로 다르다. |
| V2 | 3, 4 | integration | `corepack pnpm exec vitest run integration_test/acceptance/fortune-calendar/weekly-line-repeat.test.ts` 단일 실행. 출력 줄 `연속 주 같은 한 줄 운세: 0 / 비교 <m>` 을 PR 본문에 싣는다. m = 17 × (주 수 − 1), 대조군 (가) n = m·(나) n = 17 은 시험이 확인한다 | 같은 명령에서 TC-fortune-calendar-082 가 통과하고 출력 줄 `연속 주 같은 한 줄 운세: 0 / 비교 <m>` 의 m 이 17 × (주 수 − 1) 이며 대조군 (가) n = m, (나) n = 17 이다. 그 출력 줄을 PR 본문에 싣는다. |
| V2 | 4 | unit | `weekly-content.test.ts`: PAIR_X 두 주 `weeklyLine` 이 `POOLS[0][35 % len]`·`POOLS[1][927 % len]` 이고 연속 20주 쌍이 서로 다름 | 같은 명령에서 TC-fortune-calendar-082 가 통과하고 출력 줄 `연속 주 같은 한 줄 운세: 0 / 비교 <m>` 의 m 이 17 × (주 수 − 1) 이며 대조군 (가) n = m, (나) n = 17 이다. 그 출력 줄을 PR 본문에 싣는다. |
| V3 | 3 | unit | `weekly-dictionary.test.ts`: `WEEKLY_LINE_POOLS[0]`·`[1]` 비지 않음·교집합 빈, `DATE_COURSE_PLACE_KINDS` 열 값 서로 다름, `DATE_COURSE_ACTIVITIES` 키 집합 = 그 열 값·키마다 셋 | 새 비인수 단위 테스트가 `WEEKLY_LINE_POOLS[0]`·`[1]` 이 비지 않고 교집합이 비었음, `WORK_TIP_LINES` 와 `WORK_YEAR_LINES` 의 교집합이 비었음, `YEAR_FORTUNE_LINES` 가 십신 열 가지마다 아홉 문장, `DATE_COURSE_PLACE_KINDS` 의 열 값이 서로 다르고 `DATE_COURSE_ACTIVITIES` 가 그 열 키마다 셋, 2026~2035 열 해에서 연속한 두 해의 무리 조합이 다를 때 `workTipYearLine` 문장이 다름(ADR-0005 3절 리스크 표)을 확인하고 통과한다. |
| V3 | 5 | unit | `year-fortune.test.ts`: `YEAR_FORTUNE_LINES` 열 키마다 길이 9, 열 × 아홉 = 90 문장이 서로 다름 | 새 비인수 단위 테스트가 `WEEKLY_LINE_POOLS[0]`·`[1]` 이 비지 않고 교집합이 비었음, `WORK_TIP_LINES` 와 `WORK_YEAR_LINES` 의 교집합이 비었음, `YEAR_FORTUNE_LINES` 가 십신 열 가지마다 아홉 문장, `DATE_COURSE_PLACE_KINDS` 의 열 값이 서로 다르고 `DATE_COURSE_ACTIVITIES` 가 그 열 키마다 셋, 2026~2035 열 해에서 연속한 두 해의 무리 조합이 다를 때 `workTipYearLine` 문장이 다름(ADR-0005 3절 리스크 표)을 확인하고 통과한다. |
| V3 | 8 | unit | `work-lines.test.ts`: `WORK_TIP_LINES` ∩ `WORK_YEAR_LINES` = 공집합, 일간 열 × 열 순서쌍 × 연속 두 해(2026~2035)에서 무리 조합이 다르면 `workTipYearLine` 문장이 다름 | 새 비인수 단위 테스트가 `WEEKLY_LINE_POOLS[0]`·`[1]` 이 비지 않고 교집합이 비었음, `WORK_TIP_LINES` 와 `WORK_YEAR_LINES` 의 교집합이 비었음, `YEAR_FORTUNE_LINES` 가 십신 열 가지마다 아홉 문장, `DATE_COURSE_PLACE_KINDS` 의 열 값이 서로 다르고 `DATE_COURSE_ACTIVITIES` 가 그 열 키마다 셋, 2026~2035 열 해에서 연속한 두 해의 무리 조합이 다를 때 `workTipYearLine` 문장이 다름(ADR-0005 3절 리스크 표)을 확인하고 통과한다. |
| V4 | 1 | static | `content-determinism.test.ts` 가 다섯 파일을 `node:fs` 로 읽어 `/Math\.random\|crypto\.\|Date\.now\|new Date\(/` 0줄을 단언한다(래퍼가 돌린다. 모든 batch 의 래퍼 실행이 계속 지킨다) | `rg -n "Math\.random\|crypto\.\|Date\.now\|new Date\(" apps/web/server/fortune-calendar/{weekly-dictionary,weekly-content,lotto,year-dictionary,year-content}.ts` 출력이 0줄이다(결정론, 보안 난수 아님). <!-- style-exempt: task V4 원문 인용 --> |
| V5 | 1, 2, 3, 4, 5, 6, 7, 8 | static | batch 마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 `GATE_VERIFY_RESULT=green` 이다. 래퍼 설정이 `install --frozen-lockfile`·`test --exclude '**/acceptance/**'`·`typecheck`·`lint`·`build` 다섯을 이 순서로 돌리는지 첫 batch 에서 래퍼 출력으로 확인한다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크: 기존 렌더 경로 회귀. 이 task 는 다섯 파일의 본문만 바꾸고 기존 export 이름·시그니처는 그대로 둔다. 새로 더하는 export 는 `drawLottoLines`, `YEAR_PLACEHOLDER`, 이번 주 상세 풀이 사전 넷, 올해 상세 사전 넷이다. 호출처를 세었다. 이 다섯 파일을 import 하는 비테스트 파일은 `weekly-content.ts`(`LottoLine` 타입)와 `deep-content.ts`(`WeeklyDeepSections` 타입) 둘이고 둘 다 타입이라 반환값 변화에 닿지 않는다. 인수 테스트의 호출처는 `integration_test/acceptance/fortune-calendar` 아래 20개 넘는 파일이다(개수는 세지 않았다). 그 가운데 출력에 조건을 거는 것은 2절 표에 모았다. 페이지·`app/**` 는 아직 이 모듈을 부르지 않는다(페이지 연결은 후속 task). 호출처가 5곳을 넘는 공용 심볼이지만 시그니처 불변이라 호환성 전략은 "시그니처 불변"이다. graphify skip 사유: 이 worktree 에서 graphify MCP 호출을 hook 이 막는다고 입력에 있었고 이 세션은 graphify CLI 를 부르지 않았다(Bash 가 허용되지 않음). 대신 `apps/web` 단일 디렉토리 검색으로 위 import 를 셌다(`weekly-content.ts` 가 `lotto` 를 import 하는 줄이 같은 검색에 잡혀 검색이 동작함을 대조했다). 인수 테스트 호출처는 `integration_test/acceptance/fortune-calendar` 에서 별도로 셌다.
- 리스크: 문장 사전 분량(약 360문장)이 커서 한 batch 가 200줄을 넘을 수 있다. 대응: 넘으면 batch 8 을 둘로 나눈다(3절 끝). 문장은 한 줄 한 문장으로 쓴다.
- 리스크: 사전 문장 품질. 가드 테스트는 낱말 단위라 어색한 문장·AI 투 변형·같은 말 반복을 못 잡는다. 대응: 워커가 쓸 때 `korean-writing-style.md` §1 을 읽고, 사전 문장마다 사람과 장면으로 쓴다. 채점은 사람 검토에 남는다(남은 위험).
- 리스크: 상류 답(판 안 순번 식)이 다른 식이면 batch 7·8 의 고르개와 사전 길이가 바뀐다. 대응: 고르개를 한 함수로 모아 두어(`groupSentenceIndex`) 바꿀 곳을 하나로 한다. 사전 길이 상수 `YEAR_LINE_VARIANTS = 2`·`25` 를 한 곳에 둔다.
- 리스크: 올해 상세·궁합 문장이 해마다 바뀌면 열지 않은 해의 문자열이 바뀐다(ADR-0005 3절 Negative). 연 판의 보존은 TASK-4 의 스냅숏이 맡는다. 이 task 는 사전 문장을 쓰는 순간부터 문자열이 고정된다는 점만 PR 본문에 적는다.
- 리스크: 로또 알고리즘의 교차 런타임 동일성. 정수 연산(`Math.imul`·`>>> 0`·덧셈)과 `(t >>> 0) / 4294967296` 뿐이라 Node 와 workerd 가 같다고 본다. 측정하지 않았다(미측정). 대응: 고정 값 단위 테스트가 알고리즘 변경을 막고, `corepack pnpm cf:preview` 연기 테스트는 후속 화면 task 에서 돈다.
- 리스크: 개인년 변형 둘(`(sum - 1) % 2`)은 같은 조합 안에서만 구분한다. 한 사람이 같은 조합으로 두 해를 보면 개인년 합이 달라 두 변형이 번갈아 나오지만 연속한 두 해에서 문장이 같을 수도 있다(무리 조합이 같고 합의 홀짝이 같을 때). 이 경우 V3 는 문장이 같아도 통과하고 TC-081 픽스처(A·C 중 하나 이상 조합이 다름)는 구조로 보장된다. 이 성질이 사용자에게 보이는 문제인지는 상류 확인 사항이다(미결 사안 1).
- 리스크: `reduceDigits(pwA + pwB)`·`personalMonthNumber` 는 1 이상이 보장되는 호출이라 `RangeError` 에 닿지 않는다(TASK-1 A7).
- 리스크: 가드 테스트 `copy-rules.test.ts` 의 금지 낱말 `대신`·`일치` 같은 흔한 낱말이 정상 문장에 걸려 문장이 부자연스러워질 수 있다. 대응: 걸리면 문장을 고치지 목록을 줄이지 않는다. 목록을 줄이는 변경은 판정 요약에 올린다.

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
| 1 | V4 충족 · static content-determinism.test.ts (다섯 파일 0줄, 래퍼 안에서 실행). V3 의 사전 규약 검사는 copy-rules.test.ts 가 받음. V5 래퍼 결과는 batch 4 보고에 적음 | skip: export 시그니처 변경 없음(테스트 파일만 신규) | 해당 없음: 새 판정 코드가 없는 가드 테스트. 대신 금지 낱말·시계 호출이 든 대조 문자열이 걸리는지 먼저 단언함 | 테스트: apps/web/server/fortune-calendar/content-determinism.test.ts, copy-rules.test.ts ← V4·V3 — 케이스 11개 / 결함 종류 다섯 밖의 규칙 검사 11개(계획 batch 1 설명대로)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration integration_test/acceptance/fortune-calendar/lotto-lines.test.ts (TC-012 통과, 단일 실행) · unit apps/web/server/fortune-calendar/lotto.test.ts (11건 통과) | skip: 기존 export 이름·시그니처 불변, 새 export 는 drawLottoLines 하나뿐이라 caller 가 없음. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 알고리즘 한 줄을 일부러 깨 보는 검사는 하지 않음. 대신 고정 값 테스트가 알고리즘 변경에 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/lotto.test.ts ← V1 — 케이스 11개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (나머지 7개는 결정론·형식 회귀)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(이번 주 부분) 충족 · unit apps/web/server/fortune-calendar/weekly-dictionary.test.ts (두 판 각 25문장 교집합 빔, 열 값 10개 서로 다름, 활동 키 집합 = 열 값, 키마다 셋, 서른 활동 모두 다름). 문구 규약은 copy-rules.test.ts 가 같은 사전에 걸려 통과 | skip: 기존 export 이름·타입 불변(값만 채움), 새 export 는 상세 풀이 틀 넷뿐이라 caller 없음. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 사전 모양 검사라 되돌릴 판정 코드가 없음. 사전 값을 비우면 길이 단언이 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/weekly-dictionary.test.ts ← V3 — 케이스 9개 / 결함 종류 다섯 밖의 사전 모양 검사 9개(계획 batch 3 설명대로)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 충족 · integration integration_test/acceptance/fortune-calendar/weekly-line-repeat.test.ts (TC-082 통과, 출력 `연속 주 같은 한 줄 운세: 0 / 비교 8857`) · unit apps/web/server/fortune-calendar/weekly-content.test.ts (8건 통과). V1 재확인 · lotto-lines.test.ts 통과. V5 래퍼 결과는 batch 4 최종 보고에 적음 | skip: 기존 export 이름·시그니처 불변(본문만 채움). worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 한 줄 운세 식을 일부러 깨 보는 검사는 하지 않음. 대신 PAIR_X 두 주의 순번(35·927)과 스무 주 연속 비교가 식 변경에 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/weekly-content.test.ts ← V2 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 0·화면 동작 0 (판 고르기 3·데이트 코스 값 1·조립 4 중 판정 순서 쪽으로 센 것 5, 나머지 3은 결정론·조립 확인)<br>테스트 이름: 제목 8개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3(YEAR_FORTUNE_LINES 부분) 충족 · unit apps/web/server/fortune-calendar/year-fortune.test.ts (십신 열 열 가지 × 아홉, 90문장 서로 다름, 머리 `{year}년은 `). 문구 규약은 copy-rules.test.ts 가 같은 사전에 걸려 통과. V5 래퍼 결과는 최종 보고에 적음. 가정: 말투는 판정 요약 (c)·(d) 대로 해요체로 썼다. 90문장은 십신 문장 열 개와 개인년 문장 아홉 개를 곱해 짠다(손으로 90개를 따로 쓰지 않음) | skip: 기존 export 이름·시그니처 불변. 새 export 는 YEAR_PLACEHOLDER 하나뿐이라 caller 없음. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 사전 값이나 식을 일부러 깨 보는 검사는 하지 않음. 식신 8번째·상관 9번째 문장 단언이 열·순번 식 변경에 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/year-fortune.test.ts ← V3 — 케이스 7개 / 경계값 0·단위 변환 1·판정 순서 2·null 빈값 0·화면 동작 0 (사전 모양 3·결정론 1은 회귀 확인)<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | 올해 상세 구조 성질 충족 · unit apps/web/server/fortune-calendar/year-deep.test.ts (세 섹션·제목 순서·열두 줄·일간 열 개 × 연속 두 해 문장 겹침 0). 직접 매핑된 V 는 없고 TC-023 등 유료 누출 시험의 전제를 단위로 보장함. 문구 규약은 copy-rules.test.ts 가 같은 사전에 걸려 통과. 가정: 해요체. 한 사람의 연속한 두 해는 십신과 개인년 수가 서로 달라 큰 흐름 문장이 겹치지 않고 달마다 줄은 월 머리가 달라 겹치지 않는다 | skip: 기존 export 이름·시그니처 불변. 새 export 는 올해 상세 사전 넷뿐이라 caller 없음. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 사전 값을 일부러 깨 보는 검사는 하지 않음. 문장 겹침 전수 비교가 사전 변경에 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/year-deep.test.ts ← 구조 성질(TC-023 전제) — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (섹션 구성 2·머리 1·결정론 1은 회귀 확인, 겹침 전수 2)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | 그해 궁합 구조 성질 충족 · unit apps/web/server/fortune-calendar/year-pair-line.test.ts (길이 50 서로 다름 · 머리 `{year}년에는 ` · 짝 X 두 해 · 무리 조합이 다른 다섯 짝의 꼬리 서로 다름 · 열×열×열 해 순번 0~49). 직접 매핑된 V 는 없고 TC-057 전제를 단위로 보장함. 문구 규약은 copy-rules.test.ts 가 같은 사전에 걸려 통과. 가정: 해요체. 50문장은 앞 사람 문장 다섯 · 뒤 사람 문장 다섯 · 마무리 둘을 곱해 짠다. 판 안 순번 식은 year-content.ts 머리 주석에 적었다 | skip: 기존 export 이름·시그니처 불변. 새 export 는 groupSentenceIndex 하나뿐이라 caller 없음. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 순번 식을 일부러 깨 보는 검사는 하지 않음. 무리 조합이 다른 짝의 꼬리 비교와 순번 범위 전수가 식 변경에 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/year-pair-line.test.ts ← 구조 성질(TC-057 전제) — 케이스 5개 / 경계값 1·단위 변환 1·판정 순서 2·null 빈값 0·화면 동작 0 (사전 모양 2는 회귀 확인)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V3(요령·일 말투 부분) 충족 · unit apps/web/server/fortune-calendar/work-lines.test.ts (두 사전 길이 50 · 안에서 중복 0 · 서로 교집합 공집합 · 연도 머리 없음 · 일간 열 × 열 × 연속 두 해에서 무리 조합이 다르면 요령과 한 줄 모두 다름 · B 의 A·C 2027·2028 요령 변화 · 모든 결과가 사전 항목). 문구 규약은 copy-rules.test.ts 가 같은 사전에 걸려 통과. 가정: 해요체. 각 50문장은 보는 사람 문장 다섯 · 동료 문장 다섯 · 마무리 둘을 곱해 짠다. 사전 길이를 이 batch 에서도 모듈로 없이 50 으로 고정함 | skip: 기존 export 이름·시그니처 불변(본문만 채움). 새 export 없음. worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 순번 식을 일부러 깨 보는 검사는 하지 않음. 무리 조합이 다른 연속 두 해 전수 비교가 식 변경에 깨지는 구조 | 테스트: apps/web/server/fortune-calendar/work-lines.test.ts ← V3 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (사전 모양 3은 회귀 확인)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- TC-fortune-calendar-013·014·015·021·057·058·081 도 이 task 의 함수를 쓰지만 뷰·페이지·그룹 본문까지 봐야 끝나므로 그 task(TASK-4·6·8·12·15)의 V 로 둔다(task N절). 이 문서는 그 테스트가 함수 출력에 거는 조건만 2절 표에 모아 구현이 맞추게 했다.
- TC-012·082 파일 위치는 `integration_test/acceptance/fortune-calendar/lotto-lines.test.ts`·`weekly-line-repeat.test.ts` 다. `test/acceptance/fortune-calendar` 에는 두 TC 문자열이 없다.
- 승인자가 대조해 볼 이끌어낸 값: 판정 요약 (c) 의 올해 사전 판 안 순번 식과 길이 50, (e) 의 올해 조언 문장 앞머리 `{year}년에는`, (f) 의 문장 분량 하한, (d) 의 해요체 선택.
- 사전 문장을 고치면 아직 열지 않은 주·해의 문자열이 바뀐다(ADR-0005 3절 Negative). 연 판은 TASK-4 의 스냅숏이 지킨다.
- 이 문서를 쓰는 동안 Bash 가 허용되지 않아 `python3 ~/.ai-config/scripts/verify_gate_mapping.py fortune-calendar TASK-2` 를 돌리지 못했다. 오케스트레이터가 돌려 `GATE_MAPPING=green` 을 확인한다. 4절의 게이트 칸은 `integration`·`unit`·`static` 세 값만 썼고 V1~V5 가 모두 행을 갖는다.
