<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-06
last-reviewed: 2026-11-06
status: draft
epic-key: e2-e3-54-23
task-id: TASK-4
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-4.md
  - .planning/epics/e2-e3-54-23/context/TASK-4.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 엔진·축·문장 패키지에서 고정 기준 시각 상수와 인자 없는 현재 시각 읽기를 없애 그해 값이 필요한 함수만 기준 시각을 필수 인자로 받고 연도를 kstYear 하나로 셈하며 기존 시험은 2026-09-06 KST 를 인자로 넘긴다

## 판정 요약

- 만드는 것: (1) `findClockReads` 구현. (2) `kstYear` 한 구현(엔진에 두고 축·앱이 다시 내보냄). (3) 시기 필드를 뺀 출생 읽기 길(`computeBirthReadings`)을 엔진에 더해 유형·소축 계산이 시각 인자 없이 선다. (4) `computeAll`·`computeSaju`·`computeNumerology` 의 `now` 를 필수로 하고 `COMPUTE_ALL_REFERENCE_NOW_ISO` 를 지운다. (5) `yearFortuneText` 구현. (6) 앱 호출 자리 9개 파일 14곳 정리. (7) 2026-09-06 고정에 기대던 비인수 시험 19개 파일 정리. 영향 파일은 51개(신규 6 / 수정 45)이고 batch 는 14개다.
- 지금 판정할 것:
  1. **9시간 차이는 출력을 바꾸지 않는다.** 엔진이 `now` 에서 읽는 것은 `now.getFullYear()` 세 곳(`saju/index.ts:149,183`, `numerology/index.ts:149`)뿐이고 월·일·시·분은 읽지 않는다. `2026-09-06T00:00:00Z` 와 `2026-09-06T00:00:00+09:00`(= `2026-09-05T15:00Z`)은 어느 시간대에서 읽어도 같은 해 2026 이다. 대운 나이·세운·개인년이 모두 해만 쓴다. 그래서 luck-deep·match-deep 본문과 기존 단위 시험 기대값과 앞 에픽 인수 골든이 바뀌지 않는다. B9 의 시험이 두 시각의 `computeAll` 결과를 `toEqual` 로 맞대어 이 판정을 못 박는다.
  2. **ADR-0019 `selection-base.json` 은 다시 안 뽑는다.** 골든은 앱 상수 `SELECTION_REFERENCE_TIME`(`2026-09-06T12:00+09:00`, `selection-snapshot.ts:16`)로 뽑히고 엔진 상수와 무관하다. 해가 같아 고르기 결과가 안 바뀐다.
  3. **luck-deep·match-deep 본문은 앱 쪽 고정 상수를 넘긴다(getNow 아님).** 이 본문의 「지금 지나는 대운」은 `currentLuck`(나이 = 기준 해 − 출생 해 + 1)을 읽고 `now-source.ts:7-8` 주석도 이 본문이 `getNow` 를 쓰지 않는다고 적었다. `getNow()` 를 넘기면 해마다 본문이 달라져 task 2절 「기본은 지금 동작 보존」·REQ-008 에 어긋난다. 새 상수 `FIXED_READING_REFERENCE_TIME`(`apps/web/server/reading-reference-time.ts`)의 값은 `REFERENCE_TIME_2026_09_06` 과 같은 `2026-09-06T00:00:00+09:00` 다. ADR-0026 2.4 는 이 본문을 규정하지 않아 충돌이 없다.
  4. **task 와 다르게 가는 결정: 「유형·소축만 쓰는 곳은 `computeAxes` 로 바꾼다」를 `computeBirthReadings` 로 바꿨다.** 그 자리(`match` OG·`match-paid-items-source`·`person-sub-axes`·`calibrate-timing`·`axes/index.ts`·`indicators.ts`)는 `CrossReading`(verdicts)을 써서 `computeAxes` 의 반환으로는 모자란다. 시기 필드를 뺀 출생 읽기(`BirthReadings`)를 엔진이 내고 `crossRead` 가 받으면 「이 계산은 시각을 읽지 않는다」가 타입으로 선다. `indicators.ts` 에 `new Date(0)` 같은 중립 시각을 넘기는 대안은 고정 시각을 숨기는 길이라 버렸다.
  5. **`kstYear` 구현은 `packages/engines/src/kst.ts` 하나이고 `axes/src/time/kst.ts` 와 앱 `kst-period.ts` 는 다시 내보낸다.** ADR-0026 2.4 는 구현을 axes 파일에 두라고 적었으나 엔진이 `kstYear` 를 불러야 하는데 의존 방향이 `engines → axes` 라 엔진은 axes 를 import 할 수 없다(AGENTS.md 「패키지 경계」). 엔진 안에 한 벌 더 두면 「구현 하나」가 깨진다. 공개 자리(`axes/src/time/kst.ts` 의 `kstYear`·`KST_OFFSET_MS`)는 ADR 6절 그대로 남는다.
  6. 결과 읽기 원천은 `RESULT_READING_REFERENCE_TIME` 을 지우고 같은 순간의 앱 상수 `FIXED_READING_REFERENCE_TIME` 을 `referenceTime` 으로 넘긴다. 요청의 `now` 는 올해 운세 요약 한 줄의 해(`kstYear(now)`)로만 흐른다(ADR-0026 2.4 「`referenceTime` 은 올해 운세 글에만」). 처음 판(batch 6)은 `now` 를 그대로 넘겼다. 리뷰에서 `now` 가 `computeAll` 을 거쳐 `luckChapters` 의 「지금 대운」 표지까지 흘러 들어가 그 표지를 문장에 싣는 순간 같은 결과의 문장이 대운 구간 경계 날짜에 바뀐다는 지적이 나와 고정 시각으로 되돌렸다(아래 6절 「리뷰 반영」 행). 화면 출력은 두 판 모두 같다.
  7. 패키지 시험은 `REFERENCE_TIME_2026_09_06` 을 apps 에서 import 하지 않고(방향 위반) 같은 값을 파일 안 상수로 둔다. 앱 시험은 `@/test-support/timing-sample` 에서 가져온다. `Z` 로 적힌 옛 값은 바꿔도 통과하지만 TC-010 의 「같은 값」을 글자 그대로 맞추려고 모두 `+09:00` 로 고친다.
- 남은 위험: (a) luck-deep·match-deep 의 「지금 대운」이 2026-09-06 에 멈춘 기존 한계를 보존한다(미결 1행). (b) V4 서명은 S5 에서 사람이 한다(`device` 만 받는 V). (c) `result/[id]/page.tsx` 등 TASK-5·6 이 고칠 파일의 한 줄을 건드려 머지 충돌이 날 수 있다. (d) `buildReadingBundle` 은 아직 `referenceTime` 으로 `computeAll` 전체를 돌린다(출력 영향 없음을 시험이 지킨다). 「`referenceTime` 은 올해 운세 글에만 흐른다」를 구조로 세우는 일은 TASK-5 몫이다. (e) `verify_gate_mapping.py` 는 `skipped` 였다(N-3).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| luck-deep·match-deep 본문의 「지금 지나는 대운」이 2026-09-06 에 고정돼 있다(이 task 는 보존만 한다) | PO / ADR-0005 담당 | 요청 시각으로 바꿀지 정한다. 바꾸면 유료 본문이 해마다 달라지므로 REQ-008 밖의 별도 CR 이다 |
| ADR-0026 2.4 가 `kstYear` 구현을 `axes/src/time/kst.ts` 로 적었으나 구현은 엔진에 두고 axes 가 다시 내보낸다 | ADR-0026 담당 | 이 구현 위치를 인정하거나 `engines` 가 연도를 인자로 받는 다른 모양을 지시한다. 인정하면 `docs/architecture.md` 5절에 한 줄 남긴다(B14가 한다) |
| TC-e2-e3-54-23-010 서명(두 커밋의 시험 파일 목록 대조) | S5 시험 담당 | 이 PR 본문에 V4 목록을 준비해 둔다. 서명은 시험 대상 커밋에서 사람이 한다 |

## 1. 가정·전제

- A1: 엔진 출력 가운데 `now` 에 기대는 필드는 `SajuRaw.currentYear`·`SajuRaw.currentLuck`·`NumerologyRaw.personalYear` 셋뿐이고 `packages/axes/src/rules/**` 는 이 셋을 읽지 않는다(Grep 결과 `packages/axes` 에서는 `basis.ts` 의 타입 한 줄뿐). `compute-axes.test.ts` 41~55행이 「기준 시각을 바꿔도 E2·E3 판정·소축 값·유형 키가 같다」를 이미 지킨다. 그래서 세 필드를 뺀 읽기로 `crossRead` 가 돈다.
- A2: 세운·개인년·대운 나이 식은 옮길 뿐 고치지 않는다(REQ-008). `now.getFullYear()` → `kstYear(now)` 가 유일한 식 변경이다. KST 실행기에서는 값이 같고 UTC 실행기에서는 12월 31일 15:00Z~24:00Z 에만 다르다(task Notes).
- A3: `thisYearLine(readings, locale)`(`narrate/src/fortune.ts:196`)이 기존 올해 운세 문장 함수다. 골든의 `sentence` 는 `thisYearLine(computeAll(input, R0), locale)` 로 뽑혔다(`extract-year-and-legacy.ts:58-59`). 그래서 `yearFortuneText` 는 `thisYearLine(computeAll(input, referenceTime), locale)` 로 잇는다. 이 문장은 `currentYear.year`·`tenGod` 만 읽고 E2·E3 원값이나 유형 키를 읽지 않으므로 task 3절의 blocked 조건에 걸리지 않는다.
- A4: 운세 달력 계산(`year-content.ts` 의 `yearFortune`·`yearDeepSections`)은 이미 연도 인자만 받는다. 달력 코드는 안 고치고 `kstYear` 의 출처만 바꾼다.
- A5: 인수 시험이 부르는 이름과 꼴. `task4-reference-time.test.ts` 는 `findClockReads`(`@/test-support/clock-scan`)와 축의 `kstYear` 와 문장의 `yearFortuneText` 와 앱의 `kstYear`(`@/server/fortune-calendar/kst-period`)를 쓴다. `tz-probe.ts` 와 `task4-golden.test.tsx` 는 `yearFortuneText(input, locale, Date)` 를 쓴다. 축은 `packages/axes/src/index` 가 문장은 `packages/narrate/src/index` 가 내보내는 경로로 불린다. `calendarOf` 의 `personOf` 는 `computeSaju(input, referenceTime)` 를 2인자로 부르므로 이 시그니처가 유지돼야 한다. QA 파일은 고치지 않는다.
- A6: TC-009 의 `R0` 는 `2026-09-06T00:00:00+09:00` 이고 골든 `reference_time` 은 같은 순간의 UTC 표기 `2026-09-05T15:00:00.000Z` 다.
- A7: `new Date("…Z")` 로 이미 기준 시각을 넘기던 기존 단위 시험은 값이 같다고 보되(1번 판정) 모두 `REFERENCE_TIME_2026_09_06` 또는 같은 값의 `+09:00` 인자로 고친다. 저장 레코드의 `createdAt: "2026-09-06T00:00:00.000Z"` 문자열(`person-source.test.ts`·`person-source.subaxes.test.ts`·`result-page-element.test.ts` 34행)은 기준 시각 인자가 아니라 시험 데이터라 건드리지 않고 V4 목록에 「기준 시각 인자 아님」으로 적는다.
- A8: 새 소스·시험 파일은 `new Date()`·`Date.now()`·ISO 일시 리터럴을 쓰지 않는다(시험 파일은 `findClockReads` 가 안 세지만 같은 규율을 지킨다).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test-support/clock-scan.ts` | 수정 | 스텁 `findClockReads` 구현 | read, qmd |
| `apps/web/test-support/clock-scan.test.ts` | 신규 | 임시 디렉터리 판정과 주석·여러 줄·경로 제외 단위 시험 | read |
| `packages/engines/src/kst.ts` | 신규 | `KST_OFFSET_MS`·`kstYear` 한 구현 | read |
| `packages/engines/src/index.ts` | 수정 | B2 `kst` 내보내기. B3 출생 읽기 함수·타입 내보내기. B9 상수 삭제와 `computeAll` `now` 필수 | read, qmd |
| `packages/engines/src/saju/index.ts` | 수정 | B3 `computeSajuBirth` 분리. B9 `now` 필수와 `kstYear(now)` | read, qmd |
| `packages/engines/src/numerology/index.ts` | 수정 | B3 `computeNumerologyBirth` 분리. B9 `now` 필수와 `kstYear(now)` | read, qmd |
| `packages/engines/src/__tests__/birth-readings.test.ts` | 신규 | 출생 읽기 + 시간 층 = 기존 값, 출생 읽기에 시기 필드 없음 | read |
| `packages/engines/src/__tests__/reference-now.test.ts` | 수정 | 기본값 시험을 「기준 시각 필수·9시간 차 같은 값·KST 해 경계·시간대 무관」 시험으로 다시 쓴다 | read, qmd |
| `packages/engines/src/__tests__/birthplace.test.ts` | 수정 | `computeSaju(x)` 1인자 3곳에 기준 시각을 넘긴다 | read |
| `packages/axes/src/time/kst.ts` | 수정 | 스텁(항상 0)을 엔진 `kstYear`·`KST_OFFSET_MS` 다시 내보내기로 바꾼다 | read, qmd |
| `packages/axes/src/rules/saju.ts` | 수정 | 규칙 매개변수 타입 `SajuRaw` → `SajuBirthRaw`(타입만) | read |
| `packages/axes/src/rules/numerology.ts` | 수정 | 규칙 매개변수 타입 `NumerologyRaw` → `NumerologyBirthRaw`(타입만) | read |
| `packages/axes/src/index.ts` | 수정 | `crossRead`·`scoresFor` 가 `BirthReadings` 를 받는다. `computeAxes` 가 `computeBirthReadings` 를 쓴다 | read, qmd |
| `packages/axes/src/timing/indicators.ts` | 수정 | 고정 상수 import 삭제. `timingIndicatorsFromReadings` 가 `Pick<BirthReadings,…>`. `computeTimingIndicators` 가 `computeBirthReadings` | read, qmd |
| `packages/axes/src/__tests__/compute-axes.test.ts` | 수정 | 1인자 `computeAll` 2곳을 출생 읽기로 바꾸고 시계가 달라도 `computeAxes` 가 같다는 시험을 더한다. B11 에서 `Z` 상수를 `+09:00` 로 | read |
| `packages/axes/src/__tests__/axes.test.ts` | 수정 | `FIXED_NOW` 를 `+09:00` 로(값 같음) | read |
| `packages/match/src/__tests__/match.test.ts` | 수정 | `FIXED_NOW` 를 `+09:00` 로 | read |
| `packages/engines/src/__tests__/timing-raw.test.ts` | 수정 | `NOW` 를 `+09:00` 로 | read |
| `packages/engines/src/__tests__/engines.test.ts` | 수정 | `FIXED_NOW` 를 `+09:00` 로 | read |
| `packages/narrate/src/year.ts` | 수정 | 스텁(빈 문자열)을 `thisYearLine(computeAll(input, referenceTime), locale)` 로 채운다 | read, qmd |
| `packages/narrate/src/__tests__/year.test.ts` | 신규 | 기존 문장과 같음과 해 경계와 시간대 무관과 인자 수 3 | read |
| `packages/narrate/src/__tests__/narrate.test.ts` | 수정 | `FIXED_NOW` 를 `+09:00` 로 | read |
| `packages/narrate/src/__tests__/leak.test.ts` | 수정 | `NOW` 를 `+09:00` 로 | read |
| `packages/narrate/src/__tests__/matchEvidence.test.ts` | 수정 | `NOW` 를 `+09:00` 로 | read |
| `packages/narrate/src/__tests__/childChapters.test.ts` | 수정 | `FIXED_NOW` 를 `+09:00` 로 | read |
| `apps/web/server/fortune-calendar/kst-period.ts` | 수정 | 로컬 `kstYear` 를 지우고 `@crossfate/axes` 에서 다시 내보낸다(시그니처 그대로이고 나머지 함수는 안 건드림) | read, qmd |
| `apps/web/server/fortune-calendar/kst-period.test.ts` | 수정 | 앱 `kstYear` 가 축의 것과 같은 함수이고 시간대에 무관하다는 시험을 더한다 | read |
| `apps/web/server/reading-reference-time.ts` | 신규 | `FIXED_READING_REFERENCE_TIME`(luck-deep·match-deep 본문의 앱 쪽 고정 기준 시각) | read |
| `apps/web/server/reading-reference-time.test.ts` | 신규 | 값이 `REFERENCE_TIME_2026_09_06` 과 같다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 191행 `computeAll(stored.input)` → 고정 상수 | read, qmd |
| `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` | 수정 | 61행 → 고정 상수 | read, qmd |
| `apps/web/server/result-view/result-reading-source.ts` | 수정 | `RESULT_READING_REFERENCE_TIME`·엔진 상수 import 삭제 후 `now` 를 넘긴다 | read, qmd |
| `apps/web/server/result-view/__tests__/result-reading-source.test.ts` | 수정 | 상수 import 삭제와 4번째 시험을 「`now` 로 만든 읽기와 같다」로 다시 쓴다 | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 102-103행 → 고정 상수(`buildMatchReport` 가 `currentLuck` 을 읽는다) | read, qmd |
| `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` | 수정 | 76-77행 → `computeBirthReadings` | read, qmd |
| `apps/web/server/open-step/match-paid-items-source.ts` | 수정 | 65-66행 → `computeBirthReadings` | read, qmd |
| `apps/web/server/open-step/report-content-source.ts` | 수정 | 51행과 69-70행 → 고정 상수 | read, qmd |
| `apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 수정 | 기대값 쪽 `computeAll(input)` 2곳을 `REFERENCE_TIME_2026_09_06` 인자로 | read |
| `apps/web/server/fortune-calendar/person-source.ts` | 수정 | 48행 `computeSaju(…, 상수)` → `computeSajuBirth`(일간만 쓴다)와 상수 import 삭제 | read, qmd |
| `apps/web/server/fortune-calendar/person-sub-axes.ts` | 수정 | 21행 → `computeBirthReadings`와 상수 import 삭제 | read, qmd |
| `apps/web/server/fortune-calendar/person-source.subaxes.test.ts` | 수정 | 상수 import 삭제와 기대값을 `computeAll(…, REFERENCE_TIME_2026_09_06)` 로 | read |
| `apps/web/scripts/calibrate-timing.ts` | 수정 | 106행 `engines.computeAll(input)` → `computeBirthReadings` | read, qmd |
| `apps/web/lib/__tests__/thaiZodiacLine.test.ts` | 수정 | `NOW` 를 `REFERENCE_TIME_2026_09_06` 로 | read |
| `apps/web/server/fortune-calendar/calendar-math.test.ts` | 수정 | `FIXED_NOW` 를 상수로 | read |
| `apps/web/server/fortune-calendar/day-pillar-crosscheck.test.ts` | 수정 | `FIXED_NOW` 를 상수로 | read |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 수정 | `REFERENCE`(12:00+09:00)를 상수로 | read |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 수정 | 시스템 시계 고정값을 상수로 바꾸고 낡은 주석을 갱신한다 | read |
| `apps/web/server/fortune-calendar/now-source.ts` | 수정 | 주석만. 「computeAll 기본값이 고정한다」를 새 상수로 | read |
| `apps/web/server/fortune-calendar/deep-content.ts` | 수정 | 주석만(6-7행) | read |
| `apps/web/server/result-view/result-reading.ts` | 수정 | 주석만. `yearSummaryInstant` 의 「getFullYear 로 읽는다」 문장 | read |
| `docs/architecture.md` | 수정 | 149행 문단과 5절 기록(살아있는 문서) | read, qmd |

**손대지 말 것**: `test/acceptance/**`·`integration_test/acceptance/**`(QA 소유. `b27-reading-source.ts` 의 `LEGACY_REFERENCE_NOW_ISO` 포함). `.github/**`. `packages/axes/src/timing/{judge,spec}.ts`(TASK-11). `packages/narrate/src/{fortune,timing}.ts`(`year.ts` 만 고친다). `apps/web/server/results/**`(`SELECTION_REFERENCE_TIME`·`selection-base.json`. 골든을 다시 뽑지 않는다). `year-content.ts`·`calendar-math.ts`(달력 식). `result-reading.ts` 의 코드(주석만 B14). 결과 화면 컴포넌트(TASK-5). job 환경의 `TZ`. 유형 키·소축·규칙 개수.

## 3. Commit 로드맵

각 batch 는 끝에서 게이트(CIC-0001)가 green 이어야 한다. 고정 상수 삭제(B9)는 남은 소비자를 모두 먼저 고쳐 둔 뒤에 한다. B1~B8 에서는 기본값이 아직 있어 앞서 바꾼 호출이 먼저 서도 깨지지 않는다. 래퍼 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23 --only <파일>` 꼴이고 `--only` 를 여러 번 줄 수 있다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | `findClockReads` 를 구현한다 | `apps/web/test-support/clock-scan.ts`, `apps/web/test-support/clock-scan.test.ts` | 종류 판정은 경계값·판정 순서 결함이라 새 시험 파일이 포함 파일에 든다. 래퍼 `--only apps/web/test-support/clock-scan.test.ts` green. 인수 TC-008 의 `packages/` 0건 단언은 B9 에서야 green 이 된다 |
| 2 | `kstYear` 구현을 엔진 하나로 두고 축·앱이 다시 내보낸다 | `packages/engines/src/kst.ts`, `packages/engines/src/index.ts`, `packages/axes/src/time/kst.ts`, `apps/web/server/fortune-calendar/kst-period.ts`, `apps/web/server/fortune-calendar/kst-period.test.ts` | 경계값 결함(해 경계 1초 앞뒤)이라 시험을 기존 파일에 더한다. 래퍼 `--only apps/web/server/fortune-calendar/kst-period.test.ts` green. 케이스: 축의 `kstYear` 와 앱의 `kstYear` 가 `===` 같은 함수다. `process.env.TZ` 를 `UTC`·`Asia/Seoul`·`Pacific/Kiritimati`·`Pacific/Pago_Pago` 로 바꿔도 네 경계 시각이 2026·2027·2026·2027 이다. 시험 끝에 `TZ` 복원 |
| 3 | 시기 필드를 뺀 출생 읽기 길을 엔진에 더한다(동작 불변) | `packages/engines/src/saju/index.ts`, `packages/engines/src/numerology/index.ts`, `packages/engines/src/index.ts`, `packages/engines/src/__tests__/birth-readings.test.ts` | 기본값(`now = new Date()`)은 아직 지우지 않는다. `computeSaju(input, now)` 는 birth 결과에 `currentYear`·`currentLuck` 을 더하고 식은 옮길 뿐 안 바꾼다(시그니처는 N-1). 새 시험(null 빈값·판정 순서): 성별 유무 × 출생 시각 유무 입력 여섯에서 `computeSaju(x, d)` 의 raw 가 `{...computeSajuBirth(x).raw, currentYear, currentLuck}` 와 `toEqual` 이고 birth raw 에 시기 필드 셋이 없다. 래퍼 `--only packages/engines/src/__tests__/birth-readings.test.ts` `--only packages/engines/src/__tests__/engines.test.ts` `--only packages/engines/src/__tests__/timing-raw.test.ts` green |
| 4 | 축·시기 지표 계산이 출생 읽기만 받아 시각 인자 없이 선다 | `packages/axes/src/rules/saju.ts`, `packages/axes/src/rules/numerology.ts`, `packages/axes/src/index.ts`, `packages/axes/src/timing/indicators.ts`, `packages/axes/src/__tests__/compute-axes.test.ts` | 규칙 파일은 타입만 바꾼다. `crossRead(readings: BirthReadings)` 로 넓힌다(`AllReadings` 는 대입 가능해 호출처 수정 없음). 시험(판정 순서): 가짜 시계를 2026-09-06 과 2040-01-01 로 옮겨도 `computeAxes`·`computeTimingIndicators` 결과가 같다. 1인자 `crossRead(computeAll(…))` 2곳은 `computeBirthReadings` 로 바꾼다. 래퍼 `--only packages/axes/src/__tests__/compute-axes.test.ts` `--only packages/axes/src/__tests__/axes.test.ts` `--only packages/axes/src/__tests__/timing.test.ts` green |
| 5 | luck-deep·match-deep 본문용 앱 고정 기준 시각 상수를 둔다 | `apps/web/server/reading-reference-time.ts`, `apps/web/server/reading-reference-time.test.ts` | 상수 하나와 값 고정 시험. 래퍼 `--only apps/web/server/reading-reference-time.test.ts` green. 케이스: `FIXED_READING_REFERENCE_TIME.getTime()` 이 `REFERENCE_TIME_2026_09_06.getTime()` 과 같고 ISO 가 `2026-09-05T15:00:00.000Z`. 파일에 `server-only` 를 import 하지 않는다(OG 와 시험이 읽는다) |
| 6 | 결과 영역이 상수와 요청 시각을 직접 넘긴다 | `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`, `apps/web/server/result-view/result-reading-source.ts`, `apps/web/server/result-view/__tests__/result-reading-source.test.ts` | 결과 읽기 원천은 `buildResultReading(stored.input, locale, now, kstYear(now))`. `RESULT_READING_REFERENCE_TIME` 삭제. 기존 시험 1~3번은 그대로 green 이어야 한다. 4번째는 「`now` 로 직접 만든 `buildResultReading(…, new Date(FIRST_OF_2027), 2027)` 과 같다」로 다시 쓰고 2026 안 비교 줄도 `now` 인자로 잇는다. 래퍼 `--only apps/web/server/result-view/__tests__/result-reading-source.test.ts` `--only apps/web/server/result-view/__tests__/result-reading.test.ts` `--only apps/web/components/result-layout/__tests__/result-page-element.test.ts` green |
| 7 | 궁합·유료 본문 영역 호출을 정리한다 | `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`, `apps/web/server/open-step/match-paid-items-source.ts`, `apps/web/server/open-step/report-content-source.ts`, `apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 궁합 페이지와 유료 본문은 고정 상수를 넘기고 OG 와 궁합 항목 원천은 `computeBirthReadings` 를 쓴다. 시험의 기대값은 `computeAll(input, REFERENCE_TIME_2026_09_06)` 로 두어 새 길이 옛 길과 같음을 독립 기준으로 본다. 래퍼 `--only apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` green. 유료 본문 글 불변은 V5 대조가 맡는다 |
| 8 | 운세 달력 사람 소스와 보정 스크립트를 정리한다 | `apps/web/server/fortune-calendar/person-source.ts`, `apps/web/server/fortune-calendar/person-sub-axes.ts`, `apps/web/server/fortune-calendar/person-source.subaxes.test.ts`, `apps/web/scripts/calibrate-timing.ts` | `person-source` 는 일간만 쓰므로 `computeSajuBirth`, `person-sub-axes`·`calibrate-timing` 은 `computeBirthReadings`. `person-source.subaxes.test.ts` 의 기대값은 `crossRead(computeAll({ date }, REFERENCE_TIME_2026_09_06))` 로 독립 기준이다. 래퍼 `--only apps/web/server/fortune-calendar/person-source.subaxes.test.ts` `--only apps/web/server/fortune-calendar/person-source.test.ts` `--only apps/web/scripts/ops/__tests__/calibrate-timing.test.ts` green |
| 9 | 기준 시각을 필수 인자로 하고 고정 상수를 지운다 | `packages/engines/src/index.ts`, `packages/engines/src/saju/index.ts`, `packages/engines/src/numerology/index.ts`, `packages/engines/src/__tests__/reference-now.test.ts`, `packages/engines/src/__tests__/birthplace.test.ts` | 세 함수의 `now: Date` 를 필수로 하고 세 곳 모두 `kstYear(now)`. `COMPUTE_ALL_REFERENCE_NOW_ISO` 삭제. 시험(경계값·단위 변환): `computeAll.length` 가 2. 2026-12-31T14:59:59Z 와 15:00:00Z 에서 `currentYear.year`·`personalYear.year` 가 2026·2027(`process.env.TZ` 를 네 시간대로 바꿔도 같은 값). `2026-09-06T00:00:00Z` 와 `+09:00` 시각의 `computeAll` 결과가 입력 일곱(성별·시각 유무와 1월 1일·12월 31일 생일)에서 `toEqual`(1번 판정). `tsc` 가 1인자 호출 잔여를 잡으니 놓친 곳을 고친다. 래퍼 `--only packages/engines/src/__tests__/reference-now.test.ts` `--only packages/engines/src/__tests__/birthplace.test.ts` `--only packages/engines/src/__tests__/engines.test.ts` green 뒤 전체 게이트(`--only` 없이) 한 번 |
| 10 | `yearFortuneText` 를 구현한다 | `packages/narrate/src/year.ts`, `packages/narrate/src/__tests__/year.test.ts` | `yearFortuneText` 는 `thisYearLine(computeAll(input, referenceTime), locale)` 이고 기본값이 없다. 시험(경계값·판정 순서): 입력 여섯 × ko·en 에서 직접 만든 `thisYearLine` 과 `toBe`. `yearFortuneText.length` 가 3. 14:59:59Z 문장이 2026-07-01 문장과 같고 15:00:00Z 문장이 2027-07-01 문장과 같다. `TZ` 를 바꾸거나 가짜 시계를 옮겨도 같은 문장이다. 착수 때 리스크 7 을 확인한다. 래퍼 `--only packages/narrate/src/__tests__/year.test.ts` green. 인수 래퍼 `--only integration_test/acceptance/e2-e3-54-23/task4-reference-time.test.ts` `--only test/acceptance/e2-e3-54-23/task4-golden.test.tsx` 의 네 TC(008·009·011·012) green |
| 11 | 패키지 시험의 기준 시각을 `+09:00` 인자로 맞춘다 1 | `packages/engines/src/__tests__/engines.test.ts`, `packages/engines/src/__tests__/timing-raw.test.ts`, `packages/axes/src/__tests__/axes.test.ts`, `packages/axes/src/__tests__/compute-axes.test.ts`, `packages/match/src/__tests__/match.test.ts` | 각 파일 머리 상수 한 줄(`new Date("2026-09-06T00:00:00+09:00")`)과 주석. 값이 같아 기대값은 안 바뀐다. 래퍼 `--only` 로 위 다섯 파일 green |
| 12 | 패키지 시험의 기준 시각을 `+09:00` 인자로 맞춘다 2 | `packages/narrate/src/__tests__/narrate.test.ts`, `packages/narrate/src/__tests__/leak.test.ts`, `packages/narrate/src/__tests__/matchEvidence.test.ts`, `packages/narrate/src/__tests__/childChapters.test.ts` | 같은 한 줄 교체. 래퍼 `--only` 로 위 네 파일 green. 이어서 `rg -l "2026-09-06T00:00:00Z" packages` 가 0줄 |
| 13 | 앱 시험의 기준 시각을 `REFERENCE_TIME_2026_09_06` 으로 맞춘다 | `apps/web/lib/__tests__/thaiZodiacLine.test.ts`, `apps/web/server/fortune-calendar/calendar-math.test.ts`, `apps/web/server/fortune-calendar/day-pillar-crosscheck.test.ts`, `apps/web/server/result-view/__tests__/result-reading.test.ts`, `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | `REFERENCE_TIME_2026_09_06` 을 `@/test-support/timing-sample` 에서 가져와 교체한다. 그 import 가 `result-reading` 을 끌어와 문제를 내는 파일은 같은 값을 파일 안 상수(`+09:00`)로 두고 PR 본문에 사유를 적는다. 래퍼 `--only` 로 위 다섯 파일 green |
| 14 | 낡은 주석과 살아있는 문서를 맞춘다 | `apps/web/server/fortune-calendar/now-source.ts`, `apps/web/server/fortune-calendar/deep-content.ts`, `apps/web/server/result-view/result-reading.ts`, `docs/architecture.md` | 주석 3곳(코드 변경 없음)과 문서. `docs/architecture.md` 149행 문단을 「유형·축 판정·성격·영역 문장은 시각을 읽지 않는다. 지금 지나는 대운·luck-deep·match-deep 본문은 `FIXED_READING_REFERENCE_TIME`(2026-09-06 KST)으로 계산한다. 올해 운세 요약만 `getNow()` 의 `kstYear` 를 따른다」로 고치고 5절에 `kstYear` 구현 위치 결정(엔진에 두고 축·앱이 내보냄. 사유 패키지 방향)을 한 줄 적는다. 시험 파일 없음. 전체 게이트(`--only` 없이) `GATE_VERIFY_RESULT=green checks=5`. V3 의 `rg` 두 줄. 인수 전체 base 대조(V5) |

순서의 근거: B2 가 B9·B10 이 부를 `kstYear` 를 먼저 세운다. B3·B4 가 시각 인자 없는 길을 만들고 B5~B8 이 앱의 1인자·상수 소비자를 모두 옮긴다. B9 에서 `tsc` 가 남은 소비자를 잡는다. B3 의 diff 가 200줄에 닿으면 `saju` 와 `numerology` 둘로 나눈다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `apps/web/test-support/clock-scan.test.ts`. TC-008 의 여섯 파일을 심어 정확히 셋만 나오고 시험 파일·인자 있는 생성은 안 나온다. 주석 안 `new Date()` 무시와 `.tsx` 포함과 `node_modules` 제외와 줄 번호 | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-008(임시 디렉터리 셋 검출, `packages/` 0건)·009(시험 시계 두 날짜에서 같은 결과, `yearFortuneText.length` 3)·011(KST 0시 앞뒤 2026·2027, `TZ=UTC`·`TZ=Asia/Seoul` 자식 프로세스 같은 값, 앱 `kstYear` 같은 값)의 테스트가 모두 통과한다. |
| V1 | 2 | unit | `apps/web/server/fortune-calendar/kst-period.test.ts`. 경계 네 시각과 네 시간대와 축·앱 같은 함수 | 위 V1 문구와 같다 |
| V1 | 9 | unit | `packages/engines/src/__tests__/reference-now.test.ts`. 해 경계와 `computeAll.length` 2 와 9시간 차 두 시각 | 위 V1 문구와 같다 |
| V1 | 10 | unit | `packages/narrate/src/__tests__/year.test.ts`. 기존 문장과 같음과 인자 수 3 과 해 경계와 시간대 무관 | 위 V1 문구와 같다 |
| V1 | 10 | integration | `integration_test/acceptance/e2-e3-54-23/task4-reference-time.test.ts` 의 TC-008(`packages` 0건)·009(시계 두 날짜)·011(`tz-probe.ts` 자식 둘). 마지막에 `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 전체 | 위 V1 문구와 같다 |
| V2 | 10 | unit | `packages/narrate/src/__tests__/year.test.ts` 의 ko·en 여섯 입력이 골든을 뽑은 식 `thisYearLine(computeAll(input, R0), locale)` 과 같다 | `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-012(ko·en 골든과 같은 문장·같은 칸 0 차이, 2027 기준 시각이면 2027 값)의 테스트가 통과한다. |
| V2 | 10 | integration | `test/acceptance/e2-e3-54-23/task4-golden.test.tsx` 가 커밋된 `year-calendar.{ko,en}.json` 골든과 12건(ko·en × P1~P6)의 문장·달력 0 차이와 2027 해 바뀜을 본다. 래퍼 `--only` 와 `corepack pnpm test test/acceptance/e2-e3-54-23` | 위 V2 문구와 같다 |
| V3 | 14 | static | 래퍼 전체 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23`(`--only` 없이). 두 `rg` 는 B14 에서 직접 돌린다. 남는 `2026-09-06` 두 줄은 `definitions.ts` 4·69행 주석이다. 소스 검사는 `findClockReads` | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `rg -n "COMPUTE_ALL_REFERENCE_NOW_ISO" packages apps/web` 가 0줄이고, `rg -n "2026-09-06" packages --glob '!**/__tests__/**' --glob '!**/*.test.*'` 가 주석 밖에서 0줄이다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 14 | device | TC-010 서명 준비. 기록 경로 `.planning/epics/e2-e3-54-23/measurements/2026-11-06-task4-reference-time-list.md`. 절차: V4 문구의 두 커밋에서 `rg -l` 을 돌려 두 목록을 PR 본문에 적고 파일마다 넘기는 줄(`REFERENCE_TIME_2026_09_06` 또는 `+09:00` 인자)을 함께 적는다. `createdAt` 데이터만 담은 파일은 「기준 시각 인자 아님」으로 적는다. 서명은 S5 에서 사람이 한다 | main 커밋(`git merge-base origin/main origin/epic/e2-e3-54-23`)과 이 PR 머리에서 `rg -l "2026-09-06\|COMPUTE_ALL_REFERENCE_NOW_ISO" test integration_test packages apps/web --glob '*.test.*' --glob '**/__tests__/**'` 로 뽑은 두 파일 목록과 이 PR 에서 각 파일이 `REFERENCE_TIME_2026_09_06`(또는 같은 값의 인자)를 넘기는 줄이 PR 본문에 있다. 서명 자체는 S5 시험 대상 커밋에서 사람이 한다. |
| V5 | 14 | integration | `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json` 을 이 가지와 cut base 에서 돌려 testcase 이름으로 맞댄다. 앞 에픽 fortune-calendar 인수(luck-deep·match-deep 본문과 운세 달력)를 포함한다 | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(fortune-calendar 인수 시험 TC-e2-e3-54-23-001~007·013·015·033·034·035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**`·`.github/**` 를 담지 않는다. |
| V5 | 14 | widget | `test/acceptance/**` 의 jsdom 시험(`task4-golden.test.tsx`와 fortune-calendar 골든 렌더)도 같은 명령에 들어 있고 base 대비 새 실패가 없다 | 위 V5 문구와 같다 |
| V5 | 14 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 출력에 `test/acceptance/`·`integration_test/acceptance/`·`.github/` 로 시작하는 줄이 0개다 | 위 V5 문구의 마지막 문장과 같다 |

V4 는 `device` 하나만 받아 판정 요약 「남은 위험」(b)에 올렸다. V2 의 `golden` 은 게이트 값에 없어 커밋된 골든 파일을 읽는 vitest 시험인 `integration` 으로 배정했다.

## 5. 리스크·트레이드오프

- 리스크 1, 공용 심볼 fan-in. 그래프(`.planning/graphify-out/graph.json`)는 낡았고(`computeAll` 이 L47 로 잡히나 실제는 67행) 호출 엣지도 없어 대조군 `crossRead` 도 호출자 0 으로 나왔다. 그래서 Grep 으로 셌다. `computeAll(`·`computeSaju(`·`computeNumerology(` 비시험 호출자는 `packages/axes/src/{index,timing/indicators}.ts` 2곳과 앱 9개 파일 14곳이다. 시험 호출자는 패키지 시험 11개 파일과 앱 시험 5개 파일이다. 호출자가 5곳을 넘으므로 batch 를 B3~B9 로 쪼개 소비자를 먼저 옮기고 기본값은 마지막에 지운다. `kstYear` 의 앱 호출자 11개 파일은 시그니처가 그대로라 수정이 없다. QA 시험은 `computeAll(input, now)`·`computeSaju(input, now)` 를 2인자로만 부른다(`integration_test/**` 2곳 / `test/**` 3곳).
- 리스크 2, `crossRead` 가 받는 타입을 넓힌다(`AllReadings` → `BirthReadings`). `AllReadings` 가 부분 타입이라 기존 호출과 인수 시험(`task2-golden.test.tsx` 의 `crossRead` 2곳 등)은 안 깨진다. 런타임 변화는 없다. 대응: `tsc --build --force` 가 B3·B4 끝에서 잡는다.
- 리스크 3, 엔진 분리에서 `raw` 객체의 키 순서가 바뀌면 `JSON.stringify` 로 맞대는 시험이 깨진다. 기존 `engines.test.ts` 244-245행은 같은 함수의 두 호출을 맞대므로 안전하고 골든 JSON(`birth-time-default.json` 등)은 QA가 `toEqual` 로 읽는다고 본다. 대응: B3 끝에 인수 전체를 한 번 돌려 확인한다.
- 리스크 4, 이 task 로 바뀌는 실제 출력은 없어야 한다. (a) `kstYear` 교체는 UTC 실행기의 12/31 15:00Z~24:00Z `now` 에만 다르고 엔진에 요청 시각을 직접 넘기는 곳은 결과 읽기 원천뿐이라 `currentYear` 가 화면에 안 쓰인다. (b) B6 의 `now` 전달은 기존 시험 1~3번이 지킨다. 대응: B6 에서 인수 `result-expectation-gap`·fortune-calendar 시험을 같이 돌린다.
- 리스크 5, `findClockReads` 의 거짓 양성·음성(문자열 안 `//`·템플릿 리터럴·여러 줄 `new Date(\n)`). 대응: 주석만 지운 사본(줄 번호 유지)에 정규식을 걸고 시험이 `new Date(\n)`(잡힘)·`new Date(Date.UTC(…))`(안 잡힘)·주석 안 `new Date()`(안 잡힘)·URL 든 문자열을 직접 넣어 본다. TC-008 의 `packages/` 0건 단언이 실제 소스에 대한 최종 확인이다.
- 리스크 6, `buildReadingBundle` 이 `computeAll(input, now)` 로 `luckChapters` 의 `current` 표시까지 `now` 로 계산한다. 읽기 문장은 그 필드를 안 쓴다. 쓰는 문장이 생기면 올해 글이 아닌 곳으로 시각이 새므로 TASK-5 에서 `readings` 를 출생 읽기로 좁히는 일을 함께 본다.
- 리스크 7, TC-009 는 시험 시계를 `2031-03-01` 로 옮긴 채 `calendarOf` 를 부른다. `findClockReads` 가 `apps/web` 을 안 보므로 `yearFortune`·`yearDeepSections` 가 `new Date()` 를 읽지 않는지는 B10 착수 때 `apps/web/server/fortune-calendar/year-content.ts` 를 Grep 으로 확인한다. 읽으면 이 task 범위 밖이라 blocked 로 보고한다.
- 트레이드오프: 엔진 공개 API 가 여섯 개(`computeSajuBirth`·`computeNumerologyBirth`·`computeBirthReadings`·`BirthReadings`·`SajuBirthRaw`·`NumerologyBirthRaw`) 늘어나는 대신 중립 시각 상수를 숨기지 않고 「이 계산은 시각을 안 읽는다」가 타입에 선다. `kstYear` 를 엔진에 두면 ADR 문구와 파일 위치가 어긋난다. 대안(엔진이 연도를 인자로 받음)은 `computeAll(input, now)` 시그니처(AGENTS.md)를 깨므로 버렸다.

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
| 1 | V1 충족(batch 1 몫) · unit apps/web/test-support/clock-scan.test.ts 래퍼 `--only` green(`GATE_PARTIAL_RESULT=green checks=1`). 인수 TC-008 의 packages 0건 단언은 B9 에서 green 이 되는 항목이라 이번에 안 돌렸다<br>커밋: 991b118a | skip: `findClockReads` 는 구현 전 스텁과 시그니처가 같고 운영 코드 caller 가 없는 시험 도움 모듈이다 | 주석 줄 처리를 끈 변이(`//` 비교를 `#` 로 바꿈)로 「줄 주석과 블록 주석 안의 new Date()·Date.now() 는 찾지 않는다」 1건이 red(9 pass / 1 fail)이고 되돌린 뒤 green | - 테스트: apps/web/test-support/clock-scan.test.ts ← V1 — 케이스 10개 / 경계값 3·단위 변환 0·판정 순서 7·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족(batch 2 몫) · unit apps/web/server/fortune-calendar/kst-period.test.ts 래퍼 `--only` green(`GATE_PARTIAL_RESULT=green checks=1`). 전체 게이트 결과는 batch 2 뒤 한 번 돌린 최종 줄을 보고서에 적는다<br>전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=991b118a`(batch 2 커밋 직전 작업트리). 커밋: 528805d4 | `kstYear`·`KST_OFFSET_MS`: 시그니처 변경 없음(스텁에서 구현으로 바뀜, 앱 쪽은 로컬 구현에서 다시 내보내기로 바뀜). graphify 그래프가 낡아(impl 문서 리스크 1) Grep 으로 셌다. 앱 비시험 호출 파일 8개(group-deep-view·revisit·group-view·group/[id]/page·result-year-view·match-week-view·products·result-reading-source) 와 kst-period 내부 `nextNewYear` 1곳. 호출 시그니처가 같아 caller 수정 0. 엔진 `export * from "./kst"` 로 이름 두 개가 엔진 공개 API 에 늘었고 `@crossfate/engines` 와 `@crossfate/axes` 를 둘 다 `import *` 하는 파일은 Grep 상 없다 | 엔진 `kstYear` 를 `at.getFullYear()`(실행기 시간대를 읽는 옛 방식)로 바꾸는 변이에서 UTC·Pacific/Kiritimati·Pacific/Pago_Pago 3건 red(Asia/Seoul 은 실행기가 KST 라 통과, 24 pass / 3 fail). 되돌린 뒤 green | - 테스트: apps/web/server/fortune-calendar/kst-period.test.ts ← V1 — 새 케이스 5개(축·앱 같은 함수 1, 네 시간대 each 4) / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (합계 4, 나머지 1은 결함 종류 다섯에 안 든다)<br>- 테스트 이름: 새 제목 2개(each 4건 포함) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 5개(each 4건은 시간대만 다른 같은 시나리오의 매개변수). 「축·앱 같은 함수」 1건은 결함 종류 대응이 없으나 impl-plan 3절 batch 2 가 케이스로 지정해 둔 것이고 V1(구현 하나)에 답한다. 지우지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | 이 batch 의 V 는 동작 불변 확인이라 새 V 충족 주장은 없다. unit 래퍼 `--only` birth-readings·engines·timing-raw 3개 green(`GATE_PARTIAL_RESULT=green checks=1`). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=a09ad1d2 tree=1b2046ff`(첫 회차는 `offer-area-pages.test.tsx` 가 `Unexpected end of JSON input` 으로 떨어지고 typecheck 오류 1건이 있었다. 앞의 것은 AGENTS.md 에 적힌 파일 저장소 간헐 실패이고 뒤의 것은 `dayStem` 이 `string` 이라 `day.stem` 으로 고쳤다. 다시 돌려 green)<br>커밋: 10e8e7d4 | `computeSaju`·`computeNumerology` 시그니처 변경 없음(내부를 `*Birth` 호출 + 시간 층으로 나눔). 새로 내보낸 이름 여섯은 신규라 caller 0. graphify 그래프가 낡아(리스크 1) skip: 시그니처가 그대로이고 호출 시그니처 변경이 없다 | 시간 층 합친 결과에서 `hasHour` 를 뒤집는 변이로 사주 시험 6건 red(6 fail / 11 pass). 되돌린 뒤 green | - 테스트: packages/engines/src/__tests__/birth-readings.test.ts ← 동작 불변 확인(V 직접 대응 없음, B9·B10 의 `computeAll` 필수화 전 안전망) — 케이스 17개(each 12 포함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 17·화면 동작 0<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 17개(each 12건은 입력만 다른 같은 시나리오 두 개의 매개변수 여섯씩), 모두 null·빈값(성별·시각 없음) 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | 이 batch 의 V 는 동작 불변 확인이라 새 V 충족 주장은 없다. unit 래퍼 `--only` compute-axes·axes·timing 3개 green(`GATE_PARTIAL_RESULT=green checks=1`). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=10e8e7d4 tree=61170dbe`. 인수 `fortune-calendar` 와 앞 에픽 폴더는 통과이고 `e2-e3-54-23` 폴더의 18건 red 는 task4 TC-008·009·011·012(B9·B10 몫)와 task5·6·7(다른 TASK 몫)이다. base 와 이름을 맞대는 V5 대조는 B14 몫이라 이번엔 하지 않았다. 실패가 task4~7 시험에 한정된 것만 확인했다<br>커밋: d108ab8a | `crossRead` 의 매개변수 타입을 `AllReadings` → `BirthReadings` 로 넓히고 `timingIndicatorsFromReadings` 도 같다. 반환·이름 변경 없음. `AllReadings` 가 대입 가능해 호출처 수정 0(`tsc` 통과로 확인). graphify skip: 작업트리에 `graphify-out/graph.json` 이 없고(`graphify explain`·`get_neighbors` 모두 not found) 임플 문서 리스크 1 대로 그래프가 낡아 Grep 으로 셈. `crossRead(`·`timingIndicatorsFromReadings(`·`computeTimingIndicators(`·`computeAxes(` 호출 파일은 시험·인수 포함 33개다. 정확한 caller 수는 판정 불가(그래프 없음). 타입을 넓히기만 해서 호환 | `computeTimingIndicators` 에 `new Date().getFullYear()` 에 기대는 변이를 넣어 새 시험 1건 red(12 pass / 1 fail, `peakCycle` 0 → 1). 되돌린 뒤 green | - 테스트: packages/axes/src/__tests__/compute-axes.test.ts ← 동작 불변 확인(V 직접 대응 없음, 시각 인자 없는 길의 안전망) — 새 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0 (기존 1인자 `crossRead(computeAll(…))` 2곳은 `computeBirthReadings` 로 바꿈)<br>- 테스트 이름: 새 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 시계를 옮겨도 결과가 같다는 하나의 결과 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | 이 batch 는 상수 신설이라 V 충족 주장 없음(이 상수를 쓰는 B6~B7 과 V5 대조가 B14 에서 답한다). unit 래퍼 `--only apps/web/server/reading-reference-time.test.ts` green(`GATE_PARTIAL_RESULT=green checks=1`). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=d108ab8a tree=6d64f2c4`(첫 회차는 `payment-window.test.ts` 2건이 떨어졌고 이 batch 와 무관한 파일이다. 그 파일만 단독으로 다시 돌려 green 이고 전체도 다시 돌려 green)<br>커밋: e4f7f27f | skip: 신규 export 만 더한다(caller 0). 작업트리에 그래프 파일이 없다 | 상수 값을 `+09:00` 에서 `Z` 로 바꾸는 변이로 2건 모두 red. 되돌린 뒤 green | - 테스트: apps/web/server/reading-reference-time.test.ts ← B6~B7 이 넘기는 값의 보존(REQ-008 「기본은 지금 동작 보존」) — 케이스 2개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 0·화면 동작 0 (UTC 와 한국 시간 표기 사이 9시간 환산)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개. 첫째는 다른 상수와의 일치를, 둘째는 절대 순간을 고정한다. 둘째를 지우면 두 상수가 같이 움직일 때 못 잡는다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | 이 batch 는 동작 보존 확인이라 새 V 충족 주장은 없다(V5 대조는 B14). unit 래퍼 `--only` result-reading-source·result-reading·result-page-element 3개 green(`GATE_PARTIAL_RESULT=green checks=1 sha=3e8fd28c files=3`). 전체 게이트는 batch 8 뒤 한 번 돌려 `GATE_VERIFY_RESULT=green checks=5 sha=eff39681`(batch 6~8 공통)<br>커밋: d2c7ee8e | `RESULT_READING_REFERENCE_TIME` 삭제(export 삭제). 호출처는 Grep 상 같은 파일의 시험 1곳뿐이고 그 시험을 같은 batch 에서 고쳤다. graphify skip: 작업트리 `.planning/graphify-out/graph.json` 이 없어 MCP 가 막히고 CLI 도 그래프가 없다(리스크 1 대로 낡음). Grep 으로 센 caller: 비시험 0, 시험 1 | 안 돌림: 이 batch 는 출력이 안 바뀌는 리팩토링이라(결과 읽기는 `now` 를 해 계산에만 쓴다) 기준 시각을 다른 값으로 바꾸는 변이는 시험 4번째에도 red 가 안 난다. 4번째 시험은 「`now` 를 그대로 넘긴 읽기와 같다」 모양 점검이고 시각을 읽는 쪽 변이는 해 경계 시험(2번째·3번째)이 이미 문다 | - 테스트: apps/web/server/result-view/__tests__/result-reading-source.test.ts ← 동작 보존 확인(V 직접 대응 없음, ADR-0026 2.4 의 `now` 전달) — 새로 쓴 케이스 0개, 고친 케이스 1개(4번째) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 고친 제목 1개 대조(「요청 시각을 그대로 기준 시각으로 넘겨 만든 읽기와 같다」), 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개. 결함 종류 다섯에는 안 들어 새 케이스는 더하지 않고 기존 4번째 시험을 새 구현에 맞게만 고쳤다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | 이 batch 는 동작 보존 확인이라 새 V 충족 주장은 없다(유료 본문 글 불변은 V5 대조가 B14 에서 답한다). unit 래퍼 `--only apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` green(`GATE_PARTIAL_RESULT=green checks=1 sha=d2c7ee8e files=1`). 기대값은 `computeAll(input, REFERENCE_TIME_2026_09_06)` 의 옛 길이고 실제 코드는 `computeBirthReadings` 라 새 길이 옛 길과 같음을 본다. 전체 게이트는 batch 8 뒤 한 번 돌려 `GATE_VERIFY_RESULT=green checks=5 sha=eff39681`(batch 6~8 공통)<br>커밋: 6d815006 | 이 batch 가 export 를 바꾸지 않는다(호출 인자와 import 만 바뀜). graphify skip: 작업트리에 그래프가 없다. 공용 심볼 변경 없음 | 안 돌림: 출력이 바뀌지 않는 리팩토링이라 기준 시각 변이는 이 시험에서 red 가 안 난다. 판정을 `computeBirthReadings` 에서 다른 길로 바꾸는 변이만 red 가 나는데 이는 기대값 비교의 자명한 효과다 | - 테스트: apps/web/server/open-step/__tests__/match-paid-items-source.test.ts ← 동작 보존 확인(V 직접 대응 없음, REQ-008 「기본은 지금 동작 보존」) — 새로 쓴 케이스 0개(기대값 두 줄의 인자만 바꿈) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 변경 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 수와 케이스 수는 기존 그대로, 케이스를 더하거나 지우지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | 이 batch 는 동작 보존 확인이라 새 V 충족 주장은 없다(운세 달력 값 불변은 V5 대조가 B14 에서 답한다). unit 래퍼 `--only` person-source.subaxes·person-source·calibrate-timing 3개 green(`GATE_PARTIAL_RESULT=green checks=1 sha=6d815006 files=3`). `person-source.subaxes.test.ts` 의 기대값은 `crossRead(computeAll({ date }, REFERENCE_TIME_2026_09_06))` 의 옛 길이라 새 `computeBirthReadings` 길이 같은 소축 평균을 내는지 독립 기준으로 본다. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=eff39681 tree=dd411e08`(batch 8 커밋 직후 작업트리)<br>커밋: eff39681 | export 변경 없음(호출과 import 만 바뀜). graphify skip: 작업트리에 그래프가 없다 | 안 돌림: 출력이 바뀌지 않는 리팩토링이라 기준 시각을 바꾸는 변이는 red 가 안 난다. 같은 사유로 결과를 바꾸는 변이만 red 인데 자명한 효과다 | - 테스트: apps/web/server/fortune-calendar/person-source.subaxes.test.ts ← 동작 보존 확인(V 직접 대응 없음, REQ-008) — 새로 쓴 케이스 0개(기대값 한 줄의 인자만 바꿈) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 변경 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 수와 케이스 수는 기존 그대로, 케이스를 더하거나 지우지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 충족(batch 9 몫) · unit packages/engines/src/__tests__/reference-now.test.ts 래퍼 `--only` reference-now·birthplace·engines 3개 green(`GATE_PARTIAL_RESULT=green checks=1 sha=3f490490 files=3`). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=3f490490 tree=76e099ae`(batch 9 작업트리, `tsc` 가 1인자 호출 잔여를 잡지 않았다). 앞서 batch 3~8 에서 비시험 호출자를 모두 옮겨 둔 덕이다. 계획의 batch 11~13 파일을 앞당겨 고칠 일은 없었다. 인수 TC-008·009·011·012 는 batch 10 뒤에 돌린다<br>커밋: 75aa2eb7 | `computeAll`·`computeSaju`·`computeNumerology` 의 `now` 가 옵션에서 필수로 바뀌었고(signature 변경) `COMPUTE_ALL_REFERENCE_NOW_ISO` 를 삭제했다. graphify skip: 작업트리에 `.planning/graphify-out/graph.json` 이 없고 리스크 1 대로 그래프가 낡았다. Grep 으로 센 1인자 호출 잔여는 시험 4곳(고친 파일 `reference-now.test.ts`·`birthplace.test.ts`)뿐이었고 비시험 0이다. 호출자 수는 비시험 `packages/axes` 에서 `computeAll`·`computeSaju` 를 부르는 곳이 `computeBirthReadings` 로 옮겨져 2인자만 남았다. 정확한 caller 수는 그래프가 없어 판정 불가, `tsc` 통과로 호환 확인 | 수비학 `kstYear(now)` 를 `now.getFullYear()` 로 되돌리는 변이에서 시간대 each 3건 red(UTC·Kiritimati·Pago_Pago, Asia/Seoul 은 실행기가 KST 라 통과, 4 pass / 3 fail). 되돌린 뒤 green | - 테스트: packages/engines/src/__tests__/reference-now.test.ts ← V1 — 케이스 7개(each 4 포함) / 경계값 4·단위 변환 1·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 1은 인자 수 `computeAll.length` 2 이고 결함 종류 다섯에 안 든다)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 7개(each 4건은 시간대만 다른 같은 시나리오). 인자 수 시험은 impl-plan 이 지정한 케이스이고 V1(기준 시각 필수)에 답한다. 「입력 일곱」은 성별·시각 유무와 1월 1일·12월 31일 생일을 도는 null·빈값 케이스다. birthplace.test.ts 는 상수 하나와 인자 세 곳만 바꿨고 케이스는 그대로다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 충족 · unit packages/narrate/src/__tests__/year.test.ts(해 경계, 인자 수 3, 시간대·가짜 시계 무관) + integration integration_test/acceptance/e2-e3-54-23/task4-reference-time.test.ts 의 TC-008·009·011 green. V2 충족 · unit year.test.ts(입력 여섯 × ko·en 이 골든을 뽑은 식 `thisYearLine(computeAll(input, R0), locale)` 과 같음) + integration test/acceptance/e2-e3-54-23/task4-golden.test.tsx 의 TC-012 green(맨 명령 `corepack pnpm exec vitest run <두 파일> --exclude '.worktrees/**'` 4건 통과). 래퍼 `--only` year.test.ts `GATE_PARTIAL_RESULT=green checks=1 sha=75aa2eb7 files=1`. 착수 때 리스크 7 확인: `apps/web/server/fortune-calendar/year-content.ts` 에 `new Date(`·`Date.now` 0곳이라 blocked 아님. `rg "2026-09-06" packages`(시험 밖)는 `definitions.ts` 4·69행 주석 두 줄뿐이다<br>전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=b0f3f8f0 tree=cd5410a3`(첫 회차는 무관한 `sale-checkout-form.test.tsx` 1건이 떨어졌고 그 파일 `--only` 단독 green, 전체를 다시 돌려 green)<br>커밋: b0f3f8f0 | export 의 signature 변경 없음(`yearFortuneText(input, locale, referenceTime)` 은 스텁과 같은 시그니처이고 본문만 채웠다). graphify skip: 작업트리에 그래프가 없다(리스크 1). 호출자는 인수 시험과 `tz-probe.ts` 뿐이고 비시험 0 | `computeAll(input, referenceTime)` 을 `computeAll(input, new Date())` 로 바꾸는 변이에서 6건 red(시계 무관 each 4 + 해 경계 en 1 + 같은 문장 시험 1 포함, 6 fail / 3 pass). 되돌린 뒤 green | - 테스트: packages/narrate/src/__tests__/year.test.ts ← V1·V2 — 케이스 9개(each 8 포함) / 경계값 2·단위 변환 0·판정 순서 4·null 빈값 2·화면 동작 0 (나머지 1은 인자 수 `yearFortuneText.length` 3 이고 결함 종류 다섯에 안 든다)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 9개(each 8건은 로캘 둘 또는 시간대 넷만 다른 같은 시나리오). 인자 수 시험은 impl-plan 이 지정한 케이스이고 V1 에 답한다. 「입력 여섯」은 성별·시각 유무와 1월 1일·12월 31일 생일 null·빈값 케이스다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 11 | 이 batch 는 동작 보존 확인이라 새 V 충족 주장은 없다. unit 래퍼 `--only` engines·timing-raw·axes·compute-axes·match 5개 green(`GATE_PARTIAL_RESULT=green checks=1 sha=8c7e4845 files=5`). 기대값은 하나도 안 바꿨고 모두 그대로 통과했다(`Z` 표기와 `+09:00` 표기가 같은 해 2026 이라 엔진 출력이 같다는 1번 판정과 맞는다)<br>커밋: 4ac60fe2 | export 변경 없음(시험 파일의 상수 한 줄). graphify skip: 시험 파일만 고쳤다 | 안 돌림: 기준 시각 표기만 `Z` 에서 `+09:00` 으로 바꾸는 수정이라 기대값이 같고 변이로 red 를 만들 대상이 없다 | - 테스트: 미작성 — 시험 파일의 기준 시각 표기만 바꾸었고 결함 종류 다섯을 새로 쓰거나 고친 것이 없다. 기준 시각 상수를 쓰는 시험(이름은 바꾸지 않았다): engines.test.ts 의 「사주 간지」·「대운」·「수비학」·「결정론」, timing-raw.test.ts 의 「생애 주기 수」·「대운 순역행」, axes.test.ts 의 「실제 입력에 대한 교차 판정」, compute-axes.test.ts 의 「체계 읽기의 기준 시각을 바꿔도 E2·E3 판정과 소축 값과 유형 키가 같다」, match.test.ts 의 「실제 두 사람의 궁합」<br>- 테스트 이름: 제목 변경 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 수와 케이스 수는 기존 그대로, 케이스를 더하거나 지우지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 12 | 이 batch 는 동작 보존 확인이라 새 V 충족 주장은 없다. unit 래퍼 `--only` narrate·leak·matchEvidence·childChapters 4개 green(`GATE_PARTIAL_RESULT=green checks=1 sha=4ac60fe2 files=4`). 기대 문장은 하나도 안 바꿨다. 이어서 Grep 도구로 `2026-09-06T00:00:00Z` 를 `packages` 에서 찾아 시험 밖 소스 0건이고 시험 안은 `reference-now.test.ts:30` 한 줄만 남음을 확인했다(그 줄은 9시간 차 두 시각을 맞대는 시험이 UTC 표기를 일부러 쓴다)<br>커밋: 6fd6b5c7 | export 변경 없음. graphify skip: 시험 파일만 고쳤다 | 안 돌림: 표기만 바뀌어 기대값이 같고 변이 대상이 없다 | - 테스트: 미작성 — 기준 시각 표기만 바꾸었다. 기준 시각 상수를 쓰는 시험(이름은 바꾸지 않았다): narrate.test.ts 의 「궁합 서술」·「궁합 종합」·「유료 궁합 리포트」·「인생 흐름」·「닉네임 호칭」 등, leak.test.ts 의 유출 점검, matchEvidence.test.ts 의 「궁합 근거 문장」, childChapters.test.ts 의 「어린 구간 문장」<br>- 테스트 이름: 제목 변경 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 수와 케이스 수는 기존 그대로<br>- 주석 문체: 직역·의인화·자리 0건 |
| 13 | 이 batch 는 동작 보존 확인이라 새 V 충족 주장은 없다. unit 래퍼 `--only` thaiZodiacLine·calendar-math·day-pillar-crosscheck·result-reading·result-page-element 5개 green(`GATE_PARTIAL_RESULT=green checks=1 sha=6fd6b5c7 files=5`). 다섯 파일 모두 `@/test-support/timing-sample` 의 `REFERENCE_TIME_2026_09_06` 을 import 했고 그 import 가 문제를 내는 파일은 없어 파일 안 상수로 되돌린 곳이 없다. `result-reading.test.ts` 는 기준이 `12:00+09:00` 에서 `00:00+09:00` 로 바뀌었으나 해가 같아 기대값은 그대로 통과했다. `result-page-element.test.ts` 의 가짜 시계 값을 상수로 바꾸고 낡은 주석(computeAll 이 현재 시각을 기본값으로 쓴다)을 「결과 페이지가 올해 운세 요약에 현재 시각(getNow)을 읽는다」로 고쳤다. 같은 파일 35행의 `createdAt` 문자열은 기준 시각 인자가 아닌 시험 데이터라 건드리지 않았다(A7)<br>커밋: c09caa33 | export 변경 없음. graphify skip: 시험 파일만 고쳤다 | 안 돌림: 상수 출처만 바뀌었고 값이 같아 변이 대상이 없다 | - 테스트: 미작성 — 기준 시각 상수의 출처만 바꾸었다. 기준 시각 상수를 바꾼 시험(이름은 바꾸지 않았다): thaiZodiacLine.test.ts 의 「태국 띠 한 줄」, calendar-math.test.ts 의 「dayPillar: 기존 사주 모듈의 일주와 같다」, day-pillar-crosscheck.test.ts 의 「일진 대조: 기존 사주 모듈의 일주와 ADR-0005 식」, result-reading.test.ts 의 「결과 읽기 어댑터」 시험 전체, result-page-element.test.ts 의 「결과 화면 진입점」 두 시험<br>- 테스트 이름: 제목 변경 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 수와 케이스 수는 기존 그대로<br>- 주석 문체: 직역·의인화·자리 0건 |
| 14 | V3 충족 · static 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5 sha=c09caa33 tree=107e049c56f291cc72eafaad1df24a5ff5c74f72`(install·test·typecheck·lint·build 다섯 모두 종료 코드 0, 이 batch 변경을 얹은 작업트리). 두 검사는 Grep 도구로 같은 패턴을 돌려 갈음했다. (1) `COMPUTE_ALL_REFERENCE_NOW_ISO` 가 `packages`·`apps/web` 에서 0줄(`clock-scan.test.ts` 에 남은 한 줄은 같은 검사 의도인 「REFERENCE_NOW 가 든 식별자는 고정 시각」을 유지하는 `FIXED_REFERENCE_NOW` 식별자로 바꿨다). (2) `2026-09-06` 이 `packages` 의 시험 밖 소스에서 `definitions.ts` 4·69행 주석 두 줄뿐이고 주석 밖은 0줄. 인수 `--only` 로 `task4-reference-time.test.ts`·`task4-golden.test.tsx` 두 파일 green(`GATE_PARTIAL_RESULT=green checks=1 sha=650d566b files=2`). V4 준비물은 아래 「V4 준비」 절에 적었다. V5 의 base 대조는 메인이 한다(이번 위임 범위 밖)<br>커밋: 650d566b(코드·문서) | export 변경 없음(주석과 문서 2곳, 시험 한 줄). graphify skip: 주석·문서·시험 문자열만 바꿨다 | 안 돌림: 주석과 문서 변경이라 변이 대상이 없다. `FIXED_REFERENCE_NOW` 로 바꾼 clock-scan 시험은 이름이 `REFERENCE_NOW` 를 포함하는 한 계약(N-2) 대로 `fixed_reference` 로 찾는 케이스라 의도가 같다 | - 테스트: 미작성 — 주석 3곳과 문서만 바꾸었다. clock-scan.test.ts 는 심은 코드 문자열의 식별자 이름 한 곳만 바꾸었고 「REFERENCE_NOW 가 든 식별자를 new Date 에 넘기면 고정 시각으로 찾는다」 한 시험의 판정은 그대로다<br>- 테스트 이름: 제목 변경 0개, 걸린 것 없음<br>- 케이스 판단: 시나리오 수와 케이스 수는 기존 그대로<br>- 주석 문체: 직역·의인화·자리 0건 || 리뷰 반영 | 리뷰(차단 0, 권고 4) 가운데 셋을 반영했다. (1) `result-reading-source.ts` 가 요청 시각 대신 `FIXED_READING_REFERENCE_TIME` 을 `referenceTime` 으로 넘기고 `now` 는 요약 해에만 쓴다(판정 요약 6번). 시험 4번째를 옛 보호(「요약 밖의 읽기는 고정 기준 시각으로 만든다」)로 되돌리고 기대값은 `REFERENCE_TIME_2026_09_06` 으로 만든다. (2) `apps/web/server/results/korean-sentences.ts` 의 `SELECTION_REFERENCE_TIME.getFullYear()` 를 `kstYear(…)` 로 바꿨다(값 2026 그대로). (3) `docs/diagrams/reading-flow.mmd` 의 `computeAll(input)` 을 `computeAll(input, now)` 로 맞췄다. 남긴 것: `findClockReads` 의 숫자 인자 고정 시각(`new Date(2026, 8, 6)`)·`Intl.DateTimeFormat()` 누락은 TC-008 계약(N-2) 밖이라 넓히지 않았다. unit 래퍼 `--only result-reading-source.test.ts` green(`GATE_PARTIAL_RESULT=green checks=1`), 전체 게이트는 커밋 직전 다시 돌린다 | export 변경 없음(호출 인자·import 만) | 요약 밖 읽기를 `now` 로 만드는 옛 판(batch 6)으로 되돌리면 4번째 시험이 고정 기준 시각 읽기와 달라지는지는 이 입력(1990년생)에서 출력 차이가 없어 red 가 안 난다. 이 시험은 호출 모양 고정이다 | - 테스트: apps/web/server/result-view/__tests__/result-reading-source.test.ts ← 동작 보존 — 고친 케이스 1개(4번째, 제목 되돌림) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 「요약 밖의 읽기는 고정 기준 시각(옛 결과 페이지의 기준 시각)으로 만든다」 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개<br>- 주석 문체: 직역·의인화·자리 0건 |

## V4 준비

TC-e2-e3-54-23-010 서명용 목록이다. 서명은 S5 에서 사람이 한다. 두 목록은 `2026-09-06|COMPUTE_ALL_REFERENCE_NOW_ISO` 를 담은 시험 파일(`*.test.*`·`__tests__/`)이다. 이 작업 환경에서 `git grep` 이 훅으로 막혀 main 쪽은 main 체크아웃(HEAD `7734b7f6`, `git merge-base origin/main origin/epic/e2-e3-54-23` 와 같은 커밋)에서 Grep 도구로 같은 패턴을 돌려 뽑았다. 브랜치 쪽은 이 worktree(HEAD `650d566b`, 이 문서 커밋 직전)에서 같은 방식으로 뽑았다. `git grep -l -E "2026-09-06|COMPUTE_ALL_REFERENCE_NOW_ISO" 7734b7f6a19685e34d3bdad4f0d56bcdd0e89255 -- test integration_test packages apps/web` 로 PR 본문 작성자가 한 번 더 맞대면 된다.

### main 쪽 목록(`7734b7f6`) 16개

`packages` 8개와 `apps/web` 8개이고 `test`·`integration_test` 아래 시험 파일은 0개다(`integration_test/acceptance/result-expectation-gap/page-render.ts`·`fortune-calendar/support/b27-reading-source.ts` 는 시험 파일 모양이 아닌 지원 파일이고 이 task 가 안 고쳤다).

| 파일 | main 에서 담은 것 |
|---|---|
| `packages/engines/src/__tests__/engines.test.ts` | `FIXED_NOW` 가 `Z` 표기 |
| `packages/engines/src/__tests__/reference-now.test.ts` | `COMPUTE_ALL_REFERENCE_NOW_ISO` import 와 기본값 시험 |
| `packages/match/src/__tests__/match.test.ts` | `FIXED_NOW` 가 `Z` 표기 |
| `packages/narrate/src/__tests__/matchEvidence.test.ts` | `NOW` 가 `Z` 표기 |
| `packages/axes/src/__tests__/axes.test.ts` | `FIXED_NOW` 가 `Z` 표기 |
| `packages/narrate/src/__tests__/leak.test.ts` | `NOW` 가 `Z` 표기 |
| `packages/narrate/src/__tests__/childChapters.test.ts` | `FIXED_NOW` 가 `Z` 표기 |
| `packages/narrate/src/__tests__/narrate.test.ts` | `FIXED_NOW` 가 `Z` 표기 |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 가짜 시계 값 `Z` 표기. `createdAt` 문자열(기준 시각 인자 아님) |
| `apps/web/server/result-view/__tests__/result-reading-source.test.ts` | `RESULT_READING_REFERENCE_TIME` ISO 단언 |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | `REFERENCE` 가 `12:00+09:00` |
| `apps/web/server/fortune-calendar/person-source.test.ts` | `createdAt` 문자열만(기준 시각 인자 아님) |
| `apps/web/lib/__tests__/thaiZodiacLine.test.ts` | `NOW` 가 `Z` 표기 |
| `apps/web/server/fortune-calendar/person-source.subaxes.test.ts` | `COMPUTE_ALL_REFERENCE_NOW_ISO` import 와 `createdAt` |
| `apps/web/server/fortune-calendar/calendar-math.test.ts` | `FIXED_NOW` 가 `Z` 표기 |
| `apps/web/server/fortune-calendar/day-pillar-crosscheck.test.ts` | `FIXED_NOW` 가 `Z` 표기 |

### 브랜치 쪽 목록(이 PR 머리) 와 기준 시각을 넘기는 줄

시험이 기준 시각을 넘기는 줄은 파일:줄이다. 「패턴 없음」은 이 브랜치에서 `2026-09-06` 글자가 파일에서 사라진 것이다(상수 import 로 바뀌었다).

| 파일 | 기준 시각을 넘기는 줄 | 비고 |
|---|---|---|
| `packages/engines/src/__tests__/engines.test.ts` | 10 상수(`+09:00`). 46·53·74·82·89·100·108·109·114·225·230·244·245 에서 `FIXED_NOW` 를 넘긴다 | main 에도 있던 파일 |
| `packages/engines/src/__tests__/reference-now.test.ts` | 30·31 `Z` 와 `+09:00` 두 시각. 34 `computeAll(input, utc)`·`computeAll(input, kst)`. 39·40 `+09:00` 인자. 53·54 해 경계 | main 에도 있던 파일. 상수 import 는 사라졌다 |
| `packages/engines/src/__tests__/timing-raw.test.ts` | 6 상수(`+09:00`). 22·31·47·55·56·62 에서 `NOW` | main 에 없던 파일(에픽 root 가 더함) |
| `packages/engines/src/__tests__/birthplace.test.ts` | 8 상수(`+09:00`). 16·17·30 에서 `NOW` | main 에 없던 파일 |
| `packages/engines/src/__tests__/birth-readings.test.ts` | 13 상수(`+09:00`). 30·45·63·70·77·86 에서 `NOW` | 이 task 가 새로 만든 시험 |
| `packages/axes/src/__tests__/axes.test.ts` | 9 상수(`+09:00`). 144·149·157·166·177·178·183·189·190 에서 `FIXED_NOW` | main 에도 있던 파일 |
| `packages/axes/src/__tests__/compute-axes.test.ts` | 46·47 `+09:00` 두 시각. 50·51 `computeAll(input, before/after)`. 69·71 가짜 시계 | main 에 없던 파일 |
| `packages/match/src/__tests__/match.test.ts` | 7 상수(`+09:00`). 13 `computeAll(input, FIXED_NOW)` | main 에도 있던 파일 |
| `packages/narrate/src/__tests__/narrate.test.ts` | 60 상수(`+09:00`). 82·158·159·201·202·599·600·612·627·677·678·732·737·738·765·782·797·867·868 에서 `FIXED_NOW` | main 에도 있던 파일 |
| `packages/narrate/src/__tests__/leak.test.ts` | 25 상수(`+09:00`). 63 `computeAll(input, NOW)` | main 에도 있던 파일 |
| `packages/narrate/src/__tests__/matchEvidence.test.ts` | 18 상수(`+09:00`). 33 `computeAll(s, NOW)` | main 에도 있던 파일 |
| `packages/narrate/src/__tests__/childChapters.test.ts` | 46 상수(`+09:00`). 58 `computeAll({ date, gender }, FIXED_NOW)` | main 에도 있던 파일 |
| `packages/narrate/src/__tests__/year.test.ts` | 7 상수(`+09:00`). 35·36·56·61 에서 `REFERENCE` | 이 task 가 새로 만든 시험 |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 52 `vi.setSystemTime(REFERENCE_TIME_2026_09_06)` | 35행 `createdAt` 은 기준 시각 인자 아님 |
| `apps/web/server/fortune-calendar/person-source.test.ts` | 없음(14·62·71 의 `createdAt` 만) | 기준 시각 인자 아님 |
| `apps/web/server/fortune-calendar/person-source.subaxes.test.ts` | 56 `computeAll({ date }, REFERENCE_TIME_2026_09_06)` | 20행 `createdAt` 은 기준 시각 인자 아님 |
| `apps/web/server/reading-reference-time.test.ts` | 8 제목에 `2026-09-06` 글자. 값 단언은 `REFERENCE_TIME_2026_09_06` 과 `FIXED_READING_REFERENCE_TIME` 비교 | main 에 없던 시험 |

브랜치에서 `2026-09-06` 글자가 파일에서 사라진 시험(상수 import 로 대체)은 아래 다섯이다. 이 파일들은 main 목록에만 있다.

| 파일 | 기준 시각을 넘기는 줄 |
|---|---|
| `apps/web/lib/__tests__/thaiZodiacLine.test.ts` | 10 `NOW = REFERENCE_TIME_2026_09_06`. 18 `computeAll(…, NOW)` |
| `apps/web/server/fortune-calendar/calendar-math.test.ts` | 16 `FIXED_NOW = REFERENCE_TIME_2026_09_06`. 28 `computeSaju(…, FIXED_NOW)` |
| `apps/web/server/fortune-calendar/day-pillar-crosscheck.test.ts` | 6 `FIXED_NOW = REFERENCE_TIME_2026_09_06`. 39 `computeSaju(…, FIXED_NOW)` |
| `apps/web/server/result-view/__tests__/result-reading.test.ts` | 8 `REFERENCE = REFERENCE_TIME_2026_09_06`. 25·36·49·64·70·71·78·79·85·90·91 에서 `REFERENCE` |
| `apps/web/server/result-view/__tests__/result-reading-source.test.ts` | 14 `REFERENCE_TIME_2026_09_06` import. 89·94 `buildResultReading(…, REFERENCE_TIME_2026_09_06, …)`(요약 밖 읽기가 고정 기준 시각과 같음). 38 요청 시각 `new Date(moment)` 는 요약 해만 정한다. `RESULT_READING_REFERENCE_TIME` 단언은 상수와 함께 사라졌다 |

인수 시험 쪽(`test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**`) 의 `R0`·`2026-09-06` 줄과 `createdAt` 줄은 QA 소유라 고치지 않았다. 브랜치에서 `2026-09-06` 글자가 있는 인수 파일은 `task4-reference-time.test.ts`(62·97)·`support/headers.ts`(31)·`support/fixtures.ts`(42·43)·`__golden__/extract/inputs.ts`(19·20)·`__golden__/extract/extract-year-and-legacy.ts`(94)·`__golden__/legacy-results.json` 이다. 서명 때 같이 대조한다.

## N. Notes

- N-1 B3 시그니처(이 이름을 쓰면 인수 시험과 충돌이 없다): `SajuBirthRaw = Omit<SajuRaw, "currentYear" | "currentLuck">`, `NumerologyBirthRaw = Omit<NumerologyRaw, "personalYear">`, `computeSajuBirth(input)`, `computeNumerologyBirth(input)`, `BirthReadings { saju; thai; western; numerology }`(사주·수비학만 위 birth 타입), `computeBirthReadings(input)`. `computeSaju` 의 시간 층은 `thisYear = kstYear(now)` 와 기존 식 그대로인 `currentYear` 와 `currentLuck(luck, thisYear - civil.year + 1)` 이다(`civil` 은 `standardCivil(input)` 을 다시 부른다). 개인년은 `reduceNumber(reduceNumber(month) + reduceNumber(day) + reduceNumber(thisYear))` 이고 `month`·`day` 는 `parseBirth(input)` 에서 다시 읽는다.
- N-2 `findClockReads` 계약(B1). 대상은 `.ts`·`.tsx` 이고 `*.test.*` 파일과 `__tests__`·`node_modules`·`dist`·`.next` 디렉터리는 뺀다. 판정은 주석을 지운 사본에서 한다. `new_date_no_arg` 는 `new Date(` 뒤 공백만 있고 `)` 가 오는 것(여러 줄 허용)이다. `date_now` 는 `Date.now(` 다. `fixed_reference` 는 `new Date(` 첫 인자가 날짜(`YYYY-MM-DD`)로 시작하는 문자열 리터럴이거나 코드 안 ISO 일시 문자열 리터럴이거나 `REFERENCE_NOW` 가 든 식별자다. 겹치면 모두 내고 파일 → 줄 순으로 정렬한다.
- N-3 `verify_gate_mapping.py e2-e3-54-23 TASK-4` 는 `GATE_MAPPING=skipped`(「검증 기준」에서 V 항목을 못 읽음. TASK-3 문서와 같은 사유)였다. 배정은 손으로 확인했다. V1~V5 모두 4절 행이 있고 게이트 값은 unit·integration·static·device·widget 뿐이다. task 의 `[golden]` 표기는 게이트 값에 없어 `integration` 으로 배정했다.
