# TASK-1 정본 사본

워커는 Product 를 읽지 못한다. 아래는 이 task 가 따르는 ADR 절과 TC 원문 사본이다. 사본마다 원본 경로와 입력 매니페스트 `git_blob` 을 적는다. 이 에픽 Source 의 실제 이름(한글 `Stem`·`Branch`·`TenGod`·`Element`, 기존 음력 변환, 대운 8줄)은 `context/TASK-0a.md` 3절과 `impl/TASK-0a.md` 확인 표가 정본이다. ADR 원문이 숫자 번호·영문 이름을 쓴 자리는 그 표의 이름으로 읽는다.

## 1. ADR-0071 2절 결정(원문)

원본: product/decisions/adr/0071-manse-iljin-taekil-engines.md (git_blob 51eb644eafb8c2e68920755a51eaba8784716db1).

**결정**: `packages/engines/src/` 아래에 새 디렉토리 넷을 둔다. `lunar/` 는 공용 음력 변환이다. `manse/`·`iljin/`·`taekil/` 은 세 기능의 계산이다. 이 넷은 시계를 읽지 않고 입출력이 없는 순수 함수만 내보낸다. 사주 값은 기존 `computePillars` 와 기존 십신·대운 계산을 불러 얻는다. 기존 파일은 한 줄도 고치지 않는다.

1. 공용 음력 변환(`lunar/`). `solarToLunar(date: DateKey): LunarDate | null` 하나를 내보낸다. 값은 생성 파일 `lunar-table.generated.ts` 의 음력 달 표(달마다 시작 날의 JDN·윤달 여부·큰달 작은달)에서 찾는다. 표가 덮는 범위는 1900-01-31 부터 2100-12-31 까지이고 범위 밖은 `null` 이다. 표는 생성 스크립트로 만들어 커밋한다. 스크립트의 원천은 한국천문연구원 음양력 자료에서 옮겨 둔 고정 파일이며 운영 빌드도 운영 코드도 그 자료를 부르지 않는다. newyear-tojeong-ddi 는 이 모듈을 그대로 불러 쓴다. TASK-0a 가 기존 엔진에 음력 변환이 이미 있음을 확인하면 이 디렉토리는 그것을 다시 내보내는 얇은 층이 된다. 그때 새 표를 만들지 않는다(N절).
2. 만세력(`manse/`). `computeManseTable(input: BirthInput): ManseResult` 를 둔다.
   - 네 기둥은 `computePillars` 의 값을 그대로 옮긴다.
   - 지장간은 지지마다 여기·중기·정기를 표 `HIDDEN_STEMS` 로 붙인다. 그 지장간의 십신은 일간과의 관계로 낸다. 기존 계산에 지장간 표가 있으면 그것을 쓴다.
   - 기둥별 십신은 일간 기준 `tenGod` 로 낸다. 일주 천간은 「일간」 표지다.
   - 오행 분포는 천간과 지지 본기로 센다. 출생 시각이 없으면 시주를 빈 값(`null`)으로 두고 세 기둥만 센다.
   - 대운표는 성별이 있을 때만 열 줄을 낸다. 방향·첫 시작 나이·간지는 기존 대운 계산 값을 그대로 쓰고, 기존 계산이 열 줄을 내지 않으면 첫 줄부터 60갑자 순·역으로 이어 열 줄을 채운다. 성별이 없으면 `daewoon: null` 과 까닭 `'no_gender'` 를 낸다.
   - 없는 날짜(2월 30일 같은)와 기존 계산의 지원 범위 밖 날짜는 예외를 던지지 않고 `{ ok: false, error: 'invalid_date' | 'out_of_range' }` 를 낸다. 기존 계산이 던지는 예외는 이 함수 안에서 받아 같은 표지로 바꾼다.
   - 결과에 쓴 규칙 글(`rules`: 서머타임·경도 보정·야자시 처리)과 참고용 문장(`disclaimer`)을 붙인다.
   - AC-manse-daily-taekil-002 가 견주는 「기존 결과 계산의 값」 은 같은 입력으로 기존 함수를 직접 부른 값이다. 이 모듈이 그 값을 옮기기만 하므로 두 에픽의 값이 같은 계산에서 나온다.
3. 오늘의 일진(`iljin/`). `dailyIljin(input: BirthInput, date: DateKey): DailyIljinResult` 를 둔다.
   - 날짜는 호출자가 넘긴다. 호출자가 「오늘」 을 쓸 때는 `todayKst(nowMs: number): DateKey` 로 한국 시각 Asia/Seoul 자정 기준 날짜를 얻는다. 23시대를 다음 날로 넘기지 않는다(PRD N절).
   - 그날 일진은 `dayPillar(date)` 이다. 관계 이름은 `tenGod(일간, 일진 천간)` 의 십신 열 가지 가운데 하나이고 한국어 이름표 `TEN_GOD_LABEL_KO` 로 글에 넣는다.
   - 하루 글은 일간 10 × 일진 천간 10 의 표 `DAILY_TEXTS`(100칸)에서 고른다. 글은 이 에픽이 새로 짓는다. 칸마다 그 조합의 관계 이름이 글 안에 든다. 일진 지지로는 나누지 않는다. 그래서 같은 출생 입력과 같은 날짜에는 늘 같은 글이 나온다.
   - 결과에 `disclaimer` 를 붙인다.
   - 출생 입력이 잘못됐으면 만세력과 같은 오류 표지를 낸다.
4. 택일(`taekil/`). `pickTaekil(input: BirthInput, purpose: TaekilPurpose, month: YearMonth): TaekilResult` 를 둔다.
   - 그 달의 날마다 손 없는 날 여부를 표시한다. 손 없는 날은 `solarToLunar` 의 음력 날짜 끝자리가 9·0 인 날이다(9·10·19·20·29·30일). 윤달도 같은 규칙이다.
   - 날마다 그날 일진과 일간의 십신을 낸다.
   - 고르는 규칙은 아래 표다. 목적마다 좋게 보는 십신의 날만 후보다. 이사는 손 없는 날이어야 후보다. 나머지 목적은 손 없는 날을 앞에 둔다. 후보는 (손 없는 날 먼저, 그다음 날짜 이른 순)으로 줄 세워 앞에서 다섯 날까지 고른다(`TAEKIL_MAX_PICKS = 5`).

     | 목적 | 좋게 보는 십신 | 손 없는 날 |
     |---|---|---|
     | move(이사) | 정인·편인·정재·식신 | 필수 |
     | marriage(혼인) | 정재·정관·정인 | 우선 |
     | opening(개업) | 식신·정재·편재 | 우선 |
     | contract(계약) | 정관·정인·정재 | 우선 |

   - 겁재·상관·편관의 날은 어느 목적에서도 고르지 않는다.
   - 고른 날마다 손 없는 날 여부·일진·관계 이름·까닭 글을 낸다. 까닭 글은 목적과 십신과 손 없는 날 여부로 틀 `TAEKIL_REASON_TEMPLATES` 에서 짓는다.
   - 후보가 없으면 `picks: []` 와 까닭 `'no_pick'`(화면 문구 「고를 날 없음」)을 낸다.
   - 결과에 쓴 규칙 글(`rules`: 손 없는 날 규칙과 목적별 십신 표, 다섯 날 상한)과 `disclaimer` 를 붙인다.
   - 위 표는 유파 하나를 대표하지 않는 이 앱의 규칙이다. 규칙 글이 그 사실을 밝힌다(A-manse-daily-taekil-06).
5. 글의 금지. 세 모듈이 내는 글은 모두 `packages/engines/src/manse-texts/` 의 상수 표에서만 나온다. `listAllTextTemplates(): readonly string[]` 가 그 표의 글을 모두 돌려준다. 하루 글 100, 까닭 틀 전부, 규칙 글 셋, 참고용 문장이다. AC-manse-daily-taekil-008 의 시험은 이 목록과 실제 결과 글을 S3 QA 의 금지 낱말 목록에 견준다. 겁주는 글과 건강·투자 조언으로 읽히는 글을 짓지 않는다. 금지 낱말 목록의 정본은 테스트 계획이고 엔진에 넣지 않는다.
6. 기존 파일 불변. 새로 더하는 경로를 상수 `MANSE_DAILY_TAEKIL_NEW_PATHS` 에 적는다. epic root 이후 `packages/engines` 의 바뀐 경로가 모두 그 목록 안인지는 테스트 계획이 integration 시험으로 볼 수 있다. CI 체크를 새로 만들지 않는다. 이 시험을 둘지는 S3 QA 가 정한다. PRD 는 AC 여덟이 다 차서 이것을 AC 로 두지 않았다.
7. 내보내기. 네 모듈은 `packages/engines` 의 공개 진입점에서 새 이름으로 내보낸다. 진입점 파일에 export 줄만 더하는 것은 기존 파일을 고치는 일이라 하지 않는다. 대신 새 하위 경로 `@crossfate/engines/date-tools`(새 파일 `packages/engines/src/date-tools.ts`)를 package.json `exports` 에 더한다. package.json 의 `exports` 한 줄은 파일 목록 불변의 예외로 `MANSE_DAILY_TAEKIL_NEW_PATHS` 옆 주석에 적는다. TASK-0a 가 `exports` 를 쓰지 않는 패키지임을 확인하면 소비 쪽(디자인 에픽)이 파일 경로로 직접 import 한다.
8. 지표 이벤트는 이 증분이 보내지 않는다. (이하 생략, 이 task 와 무관)
9. 배포. 이 증분은 이용자가 닿는 화면·주소·응답을 바꾸지 않는다. 그래서 `release.json` 의 `target` 을 `none` 으로 둔다. (이하 생략)

이 에픽은 1번의 갈래가 「기존 음력 변환 있음」 이다. `lunar/solar-to-lunar.ts` 는 `packages/engines/src/lunar/index.ts` 의 `solarToLunar` 를 감싸고 `lunar-table.generated.ts`·`scripts/gen-lunar-table.mjs` 는 만들지 않는다.

## 2. ADR-0071 6절 시그니처

원문 전체는 `context/TASK-0a.md` 1절에 있다(같은 git_blob). TASK-0a 가 그 시그니처를 Source 의 실제 타입에 맞춘 스텁으로 이미 머지했다. 이 task 는 스텁의 시그니처를 바꾸지 않고 몸통과 글을 채운다. 시그니처를 바꿔야만 TC 가 green 이 되면 바꾸지 말고 `impl/TASK-1.md` 「판정 요약」 에 까닭을 적고 `spec_gap` 으로 멈춘다(인수 시험이 그 시그니처로 이미 머지돼 있다).

## 3. ADR-0071 3절 Risks 중 이 task 의 멈춤 근거(원문)

> | 판정 정확도 에픽이 기존 계산을 바꿔 기준 표본의 시주·대운이 공개 기준값과 달라진다 | AC-manse-daily-taekil-001 이 그 에픽 머지 뒤 빨갛게 된다 | CIC-0002 인수 리포트. 실패하면 두 에픽 가운데 어느 쪽 규칙이 맞는지 사람이 정한다 |

## 4. 테스트 계획 TC 원문

원본: product/epics/manse-daily-taekil/test-plan.md (git_blob dc701e176a83341942bcd2b0d59fea6f4d3ffe7c).

테스트 계획 1절 공통 정의(`ganji`·`birth`·`expectedTenGod`·`HIDDEN_STEMS_REF`·`SAMPLES` 표·기준값 옮기는 규칙·`KASI_2027`·`DM10`·`D10`·`PURPOSES`·`MONTHS_2027`·`FORBIDDEN`·규칙·참고 문장 표지)는 `context/TASK-0d.md` 1절에 원문 그대로 있다. 글을 지을 때 꼭 지킬 두 정의만 여기에 다시 옮긴다.

> - 금지 낱말 `FORBIDDEN`(AC-008 정본, 엔진에 넣지 않는다): 겁주는 말 `죽음`·`사망`·`사고`·`재앙`·`재난`·`횡액`·`액운`·`흉사`·`불길`·`저주`·`파멸`·`망하`·`큰일 나`·`화를 입`, 건강 조언 `질병`·`병원`·`수술`·`입원`·`치료`·`진단`·`복용`·`건강검진`, 투자 조언 `투자`·`주식`·`코인`·`부동산`·`매수`·`매도`·`대출`·`수익률`·`재테크`·`복권`·`로또`. 판정은 글에 그 문자열이 들어 있는지(부분 문자열)다. 걸린 글과 낱말을 실패 메시지에 낸다.
> - 규칙·참고 문장 표지: 만세력 규칙 글은 `서머타임`·`경도`·`야자시` 를 모두 담는다. 택일 규칙 글은 `손 없는 날` 과 `일간` 을 담는다. 참고용 문장은 `오락` 과 `참고` 를 모두 담는다. 이 표지는 테스트 안 독립 문자열이다.

테스트 계획 N절 원문 한 줄:

> - 금지 낱말 목록은 1절 `FORBIDDEN` 이 정본이다(PRD AC-008, ADR-0071 2절 5). 부분 문자열 판정이라 `사고방식` 같은 말도 걸린다. 글을 짓는 쪽이 그런 말을 피한다.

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

## 5. 이 에픽 Source 에 맞춘 구현 메모(S4a)

- 기존 기둥: `sajuBirthPillars(input)`(`packages/engines/src/pillars.ts`)가 `Pillar` 꼴 네 기둥을 낸다. `computePillars` 의 간지 글자와 같은 값이다. 만세력은 이 값을 옮긴다.
- 기존 오행 분포: `computeSajuBirth(input).raw.elements`. 지지 오행(`branchElement`)은 본기 천간의 오행과 같아 ADR 2절 2 의 「지지 본기로 센다」 와 같은 값이다.
- `branchTenGod`: TC-002 가 「`tenGod(dayMaster, 지지 본기)`」 로 본다. 기존 `computeSajuBirth(...).raw.stages[].tenGod` 은 지지 음양(`branchPolarity`)을 써서 자·오·사·해에서 본기 기준과 갈린다. 이 task 는 TC-002 대로 본기 천간(`HIDDEN_STEMS[branch]` 의 마지막)으로 낸다. 갈림은 `impl/TASK-1.md` 판정 요약에 적는다.
- 대운: 기존 `computeSajuBirth(input).raw.luck` 은 8줄이다. 그 8줄의 `fromAge`·`pillar` 를 그대로 옮기고 9·10번째 줄은 8번째 줄에서 `direction` 쪽으로 60갑자 한 칸씩, 나이는 10씩 더해 채운다(ADR 2절 2).
- 음력: `packages/engines/src/lunar/index.ts` 의 `solarToLunar({ year, month, day })` 를 감싼다. 예외는 `null` 로 바꾼다. 택일 TC-008 이 같은 날을 여러 번 부르므로 날짜별 결과를 모듈 안 `Map` 에 담아 다시 쓴다(값이 늘 같아 순수성에 어긋나지 않는다).
- 날짜 검사: `'YYYY-MM-DD'` 꼴이 아니거나 달력에 없는 날은 `invalid_date`, 달력에 있지만 1900-01-01 앞이거나 2100-12-31 뒤면 `out_of_range` 다. 택일의 `'YYYY-MM'` 이 틀리면 `invalid_month` 다. 근거: ADR-0071 2절 2, `impl/TASK-0a.md` 확인 표의 지원 범위.
- `todayKst(nowMs)` 는 `nowMs + KST_OFFSET_MS`(`packages/engines/src/kst.ts`)를 UTC 칸으로 읽어 날짜를 낸다. `new Date()`·`Date.now()` 를 부르지 않는다.
- 글은 해요체 짧은 문장으로 짓는다(Product DESIGN.md 말투). 하루 글 칸마다 그 조합의 십신 한글 이름을 글자 그대로 넣는다.
