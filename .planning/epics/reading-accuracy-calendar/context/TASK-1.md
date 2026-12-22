# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 ADR-0080 결정 절 사본이다. 함께 읽는다:
- `context/TASK-0a.md`: 1절 실제 이름·바꾸기 전 동작, 2절 `NO_CORRECTIONS` 재정의, 4절 6절 시그니처, 5절 이력 표, 6절 덤프·표본, 7절 ΔT.
- `context/TASK-0d.md`: TC 원문과 기대값 표(경도 표는 Source 좌표로 고친 판).
- TASK-0a 확인 기록 `.planning/epics/reading-accuracy-calendar/impl/TASK-0a.md`.

| 사본 | 원본 경로(Product) | git_blob |
|---|---|---|
| ADR | decisions/adr/0080-birth-clock-lunar-ut-thai-sources.md | 3c3d065c912920e76106dd7d91787adcdcc4c1fb |
| 테스트 계획 | epics/reading-accuracy-calendar/test-plan.md | 363f9fa03c7a73711c740fbd659a57e2e6849741 |
| PRD | epics/reading-accuracy-calendar/prd.md | 584670e9998338d305ae1834f0e2158dd728e2a8 |

## 1. 바꾸기 전 동작 요약(S4a 확인)

- 고른 한국 출생지: `parseBirthFields` 가 `zoneOffsets`(Intl)로 서머타임·UTC+8:30 을 이미 건다. 기둥은 `standardCivil`(입력 시계 − `dstMinutes`) 날짜·시. 경도 보정 없음. 23시대 시주 천간은 그날 일간.
- 빈 출생지: `place` 없음, 서울 좌표, `tzOffsetMinutes: 540`, `dstMinutes` 없음 → 이력 보정 없음.
- 음력: 삭이 TT, ΔT 없음. 중기는 `solarLongitudeTime`.
- 태국 세 요일 피할 색: 화 노랑, 수 분홍, 수요일 밤 밝은 초록. 새 값 흰색·크림, 분홍·주황, 금색·주황. 행운 방향은 그대로(북서·남서·정서).

## 2. ADR-0080 2절 사본(결정 본문, 요약 없이 옮긴 줄)

### 2.1 한국 출생지와 빈 출생지

- 「한국 출생지」 는 입력 화면이 고르게 하는 출생지 목록에서 나라가 한국(`KR`)인 항목이다. 좌표 범위로 판정하지 않고 목록으로 판정한다. (S4a: `place.country === 'KR'`.)
- 「빈 출생지」 는 입력에 출생지가 없는 것이다. 이 경우 한국 출생으로 보고 시계 이력은 걸지만 경도 보정은 하지 않는다.
- 그 밖(해외 출생지)은 지금 경로 그대로다. 입력의 `tzOffsetMinutes` 로 순간을 내고 기둥도 지금 규칙으로 낸다. 그래서 해외 출생지 행은 출생 순간이 바꾸기 전과 같다.
- 한국 출생지와 빈 출생지에서는 입력의 `tzOffsetMinutes` 를 읽지 않고 이력 표 값을 쓴다.

### 2.3 기둥 시계

- `pillarClock(input)` 은 `{ date: 'YYYY-MM-DD', time: 'HH:MM', basis, correctionMinutes }` 를 낸다.
  - 한국 출생지(`basis: 'mean_solar'`): 평균태양시 = 출생 순간(UT) + 출생지 경도 × 4분. 분 아래는 버리지 않고 초까지 셈한 뒤 시·분 경계 비교에만 쓴다. 예: 서울 경도 126.978 이면 표준시 +09:00 대비 −32.09분이다.
  - 빈 출생지(`basis: 'standard'`): 출생 순간 + 그 시기 표준 오프셋. 서머타임 몫만 빼고 경도 보정은 하지 않는다.
  - 해외 출생지(`basis: 'legacy'`): 지금 엔진이 기둥에 쓰는 날짜·시각 그대로다. `correctionMinutes` 는 0 이다.
  - 출생 시각을 모르면 `null` 이다. 일주는 지금처럼 입력 날짜로 정한다.
- 일주는 기둥 시계 날짜의 일진이다. 날은 기둥 시계 00:00 에 바뀐다. `ZI_HOUR_RULE` 은 `day_changes_at_00` 이다.
- 시주의 지지는 기둥 시계 시각으로 정한다. 23:00~00:59 가 자, 01:00~02:59 가 축이고 두 시간마다 이어진다. 천간은 그날 일간에서 오호둔으로 낸다. 기둥 시계 23:00~23:59 만 예외다. 일주는 그날로 두고 시주는 다음 날 일간의 자시 간지를 쓴다. 상수는 `LATE_ZI_HOUR_STEM = 'next_day'` 다.
- 연주·월주는 출생 순간을 한국 표준시(UTC+9)로 옮긴 시각과 `SOLAR_TERM_TABLE`(한국 시각 절입)을 견줘 정한다. 해외 출생지와 시각 모름은 지금 그대로다.
- 서양 점성술은 출생 순간(UT)을 그대로 쓴다. 상승궁의 위도·경도는 지금처럼 입력 좌표다.
- 수비학과 태국 요일은 입력 날짜·시각을 그대로 읽는다.

### 2.4 음력 삭 세계시

- 음력 변환은 `@crossfate/engines` 의 한 벌만 고친다. 같은 표나 변환이 저장소에 둘 이상 있으면 하나로 합친다. 남는 쪽은 고친 쪽을 다시 내보낸다. (S4a: 세 진입점. `lunar/index.ts` 계산을 고치고 `calendar/lunar-year-table.generated.ts` 를 그 계산에서 다시 뽑는다.)
- `newMoonUt(k) = newMoonTt(k) − deltaTSeconds(year)`. 초하루 날짜는 `floor((newMoonUt + lunarDayOffsetMinutes(newMoonUt)) / 1일)`. 초기 오프셋 540분.
- 1954~1961: 540분으로 맞지 않으면 그 시기 행만 510분. 둘 다 맞지 않으면 멈추고 근거를 적어 CR.
- 윤달을 정하는 중기 시각도 엔진이 천문 계산으로 낸다면 같은 `deltaTSeconds` 로 세계시로 바꾸고 같은 오프셋으로 날짜를 정한다. (S4a: `solarLongitudeTime` 계산이라 이 줄이 걸린다.)
- 범위는 1920~2030 이다.

### 2.5 태국 세 요일의 출처 표

- `THAI_DAY_SOURCE_TABLE` 은 세 요일마다 `direction`·`avoidColor` 두 칸을 담는다. 칸마다 `{ value, source }` 이고 `source` 는 `{ name, url, checkedAt }` 나 `'none'` 이다. `'none'` 칸의 `value` 는 바꾸기 전 빌드의 값을 그대로 옮긴다.
- `computeThai` 가 이 세 요일의 두 값을 이 표에서 읽는다. 나머지 다섯 요일의 값과 두 칸 밖의 요일 값은 지금 표 그대로다.
- 값은 `context/TASK-0d.md` 2.1 표를 옮긴다.
- 깔라끼니 색이 피할 색과 같은 표를 읽으면 함께 바뀐다. 다른 표를 읽으면 그대로다.
- 새 값이 지금 이름표에 없는 색이면 그 언어별 이름표에 한 줄씩 더한다.

### 2.6 계산 기준 문구

- 항목 id 여섯 `['day_boundary', 'late_zi_hour', 'longitude', 'clock_history', 'lunar', 'thai_source']`, PRD 문장 순서.
- `calculationBasisNotice(locale)` 가 `AppLocale` 전부(`ko`·`en`)에 항목마다 글 한 줄. `Record<AppLocale, …>` 꼴. 글이 밝히는 것:
  - `day_boundary`: 일주는 자정(보정한 시각 00:00)에 바뀐다.
  - `late_zi_hour`: 23시대 출생은 그날 일주이고 시주는 다음 날 자시로 본다(`LATE_ZI_HOUR_STEM` 값에서 고른다).
  - `longitude`: 한국 출생지는 경도만큼(1도 4분) 보정한 평균태양시를 쓴다. 출생지를 비우면 보정하지 않는다. 해외 출생지는 보정하지 않는다.
  - `clock_history`: 서머타임(1948~1951·1955~1960·1987~1988)과 UTC+8:30 표준시(1954~1961) 시기는 실제 시각으로 바꿔 계산한다.
  - `lunar`: 음력은 한국천문연구원 음양력과 같은 기준(한국 표준시 날짜의 삭)이다.
  - `thai_source`: 태국 값의 출처 이름. `'none'` 칸이 있으면 「행운 방향 일부는 출처를 찾지 못해 이전 값을 둔다」 문장을 붙인다.
  - TC-009 낱말 표(`context/TASK-0d.md` TC-009)의 낱말이 들어야 한다.
- 글은 사람마다 다르지 않다.
- 한국어 글은 ADR-0019 문체 검사와 ADR-0075 한국어 문구 판의 검사를 받는다.
- 화면: 개인 결과 화면 조립의 본문 끝, 결과 공유·저장 줄 앞에 `CalculationBasisNotice` 를 한 번. 접힌 구획(`result_section_open` 대상)으로 두지 않고 늘 펼친 작은 글. 뿌리 `data-calc-basis`, 항목마다 `data-basis-item="<id>"`. 색·서체는 `DESIGN.md` 의 보조 글 토큰(S4a 확인: 밝은 면 `kr-ink-muted`, 어두운 면 `kr-mosi-muted`).
- 입력 화면과 `parseBirthFields` 는 고치지 않는다.
- ADR-0071 만세력 `rules` 글이 옛 보정 규칙을 설명하면 `calculationBasisNotice` 줄에서 만들게 바꾼다.

### 2.7 보정 갈래 묶음

- `thai_source`(2.5), `lunar_ut`(2.4), `clock_history`(이력 표로 순간. 끄면 입력 `tzOffsetMinutes`), `longitude`(평균태양시. 끄면 「순간 + 기준 오프셋」, 기준 오프셋은 `clock_history` 켜짐이면 이력 표 표준 오프셋, 꺼짐이면 입력 표준 오프셋), `late_zi_rule`(끄면 바꾸기 전 값 `'same_day'`).
- 조합 표(한국·빈 출생지. 해외는 늘 `legacy`). 마지막 줄은 `context/TASK-0a.md` 2절대로 바꾸기 전 코드 기준이다.

| `clock_history` | `longitude` | 출생 순간 | 기둥 시계(일주·시주) | 연주·월주 비교 시각 |
|---|---|---|---|---|
| 켬 | 켬(운영) | 이력 표 | 한국: 순간 + 경도 × 4분. 빈: 순간 + 이력 표 표준 오프셋 | 순간 + 540분 |
| 켬 | 끔 | 이력 표 | 순간 + 이력 표 표준 오프셋 | 순간 + 540분 |
| 끔 | 켬 | 입력 시계 − `tzOffsetMinutes` | 한국: 순간 + 경도 × 4분. 빈: 순간 + (`tzOffsetMinutes` − `dstMinutes`) | 바꾸기 전 비교 시각 |
| 끔 | 끔(`NO_CORRECTIONS`) | 입력 시계 − `tzOffsetMinutes` | `standardCivil`(바꾸기 전 그대로) | 바꾸기 전 비교 시각 |

- 원칙: 두 갈래를 모두 끈 계산은 바꾸기 전 코드의 기둥 시각과 같다.
- 운영 경로는 늘 `ALL_CORRECTIONS`. 공개 함수 시그니처는 바뀌지 않는다. 갈래를 끄는 입구는 `@crossfate/engines/internal/corrections` 뿐이고 재생성 스크립트와 시험만 부른다.
- `NO_CORRECTIONS` 가 점검 표본에서 바꾸기 전 덤프와 같지 않으면 재생성 스크립트는 종료 코드 3.
- 갈래 b 의 영향은 「모두 끈 계산」 과 「b 만 켠 계산」 을 점검 표본마다 견준 비율: `resultChanged`(`readingFingerprint` 가 다른 비율), `typeKeyChanged`(유형 키가 다른 비율).
- 전체 영향은 바꾸기 전 덤프와 「모두 켠 계산」 을 견준 같은 두 비율. 갈래 비율의 합이 전체와 같지 않다고 보고에 적는다.

### 2.8 재생성 스크립트

- ADR-0073 2.6 의 `apps/web/scripts/regenerate-reading-data.ts` 를 그대로 쓴다. 바뀌는 것:
  - `--base <json 경로>`, 기본값 `test/acceptance/reading-accuracy-calendar/fixtures/base-dump.json`.
  - 점검 표본을 이 에픽 표본(`calendarAuditSample`)으로.
  - 영향 보고에 갈래별 칸(`total`·`branches`).
  - 표준 출력 `READING_REGEN_BRANCHES sample=<n> all=<결과>/<유형키> thai_source=… lunar_ut=… clock_history=… longitude=… late_zi_rule=…`. 비율은 소수 넷째 자리. `READING_REGEN_IMPACT` 줄은 그대로 남긴다.
- 보고 JSON(`--report`, 기본 `apps/web/test-results/reading-regen-impact.json`)은 키 정렬, 끝 줄바꿈 하나.
- 유형 페이지 주소 목록은 바뀌지 않는다.
- `pillar-golden.json` 행이 바뀌면: 경계 표와 같은 기준이면 기대값을 경계 표 값으로, 보정 없는 만세력 기준이면 그 행을 빼고 뺀 행과 이유를 남긴다.

## 3. ADR-0080 7절 사본(CI 체크)

- CIC-0001 로컬 게이트(필수): `corepack pnpm install --frozen-lockfile --prefer-offline` / `corepack pnpm test --exclude '**/acceptance/**'` / `corepack pnpm typecheck` / `corepack pnpm --filter @crossfate/web lint` / `corepack pnpm build`.
- CIC-0002 인수 테스트(비필수): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
- 이 에픽은 workflow 를 바꾸지 않는다.
