<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-calendar
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0080]
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 새 심볼 스텁·시험 도움·바꾸기 전 덤프 스크립트와 Source 확인 기록

## 1. 목적

ADR-0080 6절의 새 심볼을 **지금 결과 값을 한 글자도 바꾸지 않고** 만든다. 인수 시험(TASK-0d)이 이 심볼 대상으로 컴파일되고 assertion 으로만 실패하게 한다. 같은 트리에서 바꾸기 전 덤프를 뽑을 수 있게 덤프 스크립트를 실제로 구현한다. ADR 이 TASK-0a 에 넘긴 Source 확인을 기록으로 남긴다.

- 연결되는 brief 능력: REQ-reading-accuracy-calendar-001~006 의 인터페이스 자리.
- 끝나면: TASK-0d 가 시험 도움과 덤프 스크립트로 인수 시험과 fixture 를 쓸 수 있다. 운영 결과는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름 대응은 `context/TASK-0a.md` 1절이 정본이다.
  - `packages/engines/src/time/korea-clock.ts`(새): `KOREA_CLOCK_HISTORY` 는 ADR 2.2 표 값 그대로, `KOREA_CLOCK_HISTORY_SOURCE` 는 IANA tzdb `asia` 의 이름·주소·확인 날짜. `koreaClockAt` 은 ADR 2.2 규칙대로 실제로 구현한다(아직 아무도 부르지 않는다).
  - `packages/engines/src/time/birthplace.ts`(새): `BirthplaceClass`·`birthplaceClassOf`·`koreanBirthplaceOf` 를 1절 판정 규칙대로 실제로 구현한다.
  - `packages/engines/src/time/birth-instant.ts`·`pillar-clock.ts`(새, 스텁): `birthInstant` 는 지금 계산(`wall − tzOffsetMinutes`, `basis: 'input_offset'`, 세 표지 false), `pillarClock` 은 지금 기둥 시각(`standardCivil`, `basis: 'legacy'`, `correctionMinutes: 0`)을 돌려준다. `PILLAR_CLOCK_MINUTES_PER_DEGREE = 4`. `LATE_ZI_HOUR_STEM` 은 지금 동작인 `'same_day'` 다.
  - `packages/engines/src/lunar/`: `deltaTSeconds`(Espenak·Meeus 다항식, 실제 구현), `newMoonUtMs`, `LUNAR_DAY_OFFSET_HISTORY`(`[{ from: '1900-01-01', offsetMinutes: 540 }]`), `lunarDayOffsetMinutes` 를 더한다. 변환 함수 셋(1절 「음력 변환」 줄)은 아직 이것을 쓰지 않는다.
  - `packages/engines/src/thai/source-table.ts`(새): `THAI_DAY_SOURCE_TABLE` 은 세 요일 여섯 칸 모두 지금 `THAI_DAYS` 값에 `source: 'none'` 이다. `thaiSourceGaps()` 는 실제로 구현한다(지금은 여섯 칸을 낸다).
  - `packages/engines/src/internal/corrections.ts`(새)와 `package.json` `exports` 의 `"./internal/corrections"`: `CalcCorrection`·`CALC_CORRECTIONS`·`ALL_CORRECTIONS`·`NO_CORRECTIONS` 는 실제 값, `computeBirthReadingsWith`·`computePillarsWith`·`solarToLunarWith` 는 갈래를 무시하고 지금 함수를 부른다. `packages/axes` 의 `computeAxesWith` 와 `@crossfate/axes/internal/corrections` 도 같은 꼴이다.
  - `packages/engines/src/index.ts`: ADR 6절의 다시 내보내기 다섯 줄.
  - `packages/narrate/src/calculation-basis.ts`(새, 스텁): `CALCULATION_BASIS_ITEM_IDS` 는 실제 순서, `calculationBasisNotice(locale)` 는 여섯 항목의 `text` 가 빈 문자열이다.
  - `apps/web/components/result/CalculationBasisNotice.tsx`(새): ADR 6절 꼴. **결과 화면 조립에 아직 넣지 않는다.**
  - `apps/web/scripts/dump-calendar-base.ts`(새, 실제 구현): ADR 2.9 의 칸을 모두 담는다. `--extra-inputs <json>` 을 받으면 그 입력 명세(1절 「경계 행 입력 명세」)도 `samples` 에 더한다. 키 정렬 JSON, 끝 줄바꿈 하나.
  - `apps/web/scripts/regenerate-reading-data.ts`: `--base <json>` 인자를 받아 두고 `formatBranchLine`·`BranchImpact`·`ReadingRegenImpact` 의 선택 칸 `total?`·`branches?` 를 더한다. 갈래 계산과 `READING_REGEN_BRANCHES` 줄은 아직 내지 않는다. 기존 동작(`READING_REGEN_IMPACT`, `--check`, 종료 코드)은 그대로다.
  - `apps/web/test-support/reading-calendar.ts`(새): ADR 6절 export 전부와 `KOREAN_BIRTHPLACES`·`calendarInput`(1절). `calendarAuditSample`·`loadCalendarBaseDump`·`loadCalendarReferenceSet`·`lunarMonthStarts`·`renderPersonalResultHtml`·`renderBirthInputFields`·`findInternalCorrectionImports` 는 실제로 구현한다. `regenerateTwiceWithReport` 는 스텁(`identical: false`)이다.
  - `apps/web/test-support/__tests__/reading-calendar-exports.test.ts`(새): V3 의 단언.
  - 확인 기록 `.planning/epics/reading-accuracy-calendar/impl/TASK-0a.md`: N절 확인 항목 1~8.
- 명시적 제외: 기둥·음력·태국 값과 결과 HTML 의 변경(TASK-1). 인수 시험과 fixture(`test/acceptance/**`, QA 소유, TASK-0d). `.github/`(인프라 소유). 재생성 자료·골든 다시 뽑기.
- 건드리면 회귀 나는 것: ADR-0019 골든 두 파일(`selection-base.json`·`judgment-regression-base.json`), `pillar-golden.json`, `regenerate-reading-data.ts --check`, 앞 에픽 인수 시험 전부(특히 `test/acceptance/reading-accuracy-fix/` 의 재생성 TC).

## 3. 의존성

- 선행 task: 없음.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`). 둘째 명령의 `--exclude '**/acceptance/**'` 가 인수 시험을 CI 필수 체크에서 뺀다(`--exclude-tags acceptance` 의 vitest 꼴).
- [ ] V2: 결과 값이 그대로다. `git diff --stat epic/reading-accuracy-calendar...HEAD -- apps/web/server/results/__fixtures__/selection-base.json apps/web/test-support/__fixtures__/judgment-regression-base.json apps/web/test-support/__fixtures__/pillar-golden.json packages/engines/src/calendar/lunar-year-table.generated.ts` 가 비어 있고 `node apps/web/scripts/regenerate-reading-data.ts --check` 가 종료 코드 0 이다.
- [ ] V3: `corepack pnpm exec vitest run apps/web/test-support/__tests__/reading-calendar-exports.test.ts` 가 green 이다. 이 시험은 다음을 본다.
  - ADR 6절 이름과 `KOREAN_BIRTHPLACES`·`calendarInput` 이 모두 export 된다.
  - `KOREA_CLOCK_HISTORY` 가 27행이고 첫 행이 `1912-01-01T00:00`, 끝 행이 `1988-10-09T03:00` 이다.
  - `koreaClockAt('1987-05-10', '02:30').gap` 과 `koreaClockAt('1987-10-11', '02:30').overlap` 이 true 다.
  - `calendarAuditSample()` 이 1,200건이고 시각 있음 900·없음 300·빈 출생지 240 이다. `cal-0000` 이 서울(`1835848`)이다.
  - 점검 표본 1,200건마다 `computePillarsWith(input, NO_CORRECTIONS)` 가 `computePillars(input)` 와 같다.
  - `findInternalCorrectionImports(<저장소 루트>)` 가 빈 목록이다.
- [ ] V4: `node apps/web/scripts/dump-calendar-base.ts --out apps/web/test-results/calendar-base-check.json --base-commit 0000000000000000000000000000000000000000` 가 종료 코드 0 이다. 결과에 표본 1,200건, `thaiDays` 8칸, `lunarMonths` 두 방향 각 1,370줄 이상, `inputFields` 가 `AppLocale` 전부, `typePagePaths` 32개가 있다. 같은 명령을 두 번 돌린 두 파일이 `cmp` 로 같다. 이 파일은 커밋하지 않는다.
- [ ] V5: `impl/TASK-0a.md` 에 N절 확인 항목 1~8 의 답이 파일 경로·심볼 이름과 함께 있다.
- [ ] V6: `git diff --stat epic/reading-accuracy-calendar...HEAD -- test/acceptance integration_test/acceptance .github` 가 비어 있다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 확인 항목(ADR-0080 N절이 TASK-0a 로 넘긴 것). S4a 가 먼저 본 값은 `context/TASK-0a.md` 1절이다. 다르면 그 표를 고쳐 쓰지 말고 확인 기록에 실제 값과 대응을 적는다.
  1. 출생지 판정. S4a 확인: 입력은 `place?: { country, city, name, tz }` 를 싣고 빈 출생지는 `place` 없이 서울 좌표·540 이다(`apps/web/lib/parse.ts` `SEOUL`).
  2. `sajuBirthPillars` 가 일주·시주에 쓰는 시각(`standardCivil`)과 연주·월주 비교 순간. 23시대 시주 천간(지금 그날 일간).
  3. 서양 점성술이 순간을 내는 자리(`julianDayUtc` 의 `tzOffsetMinutes`).
  4. 음력 변환 세 벌의 관계와 `lunar-year-table.generated.ts` 를 만드는 스크립트 유무. 중기가 `solarLongitudeTime` 계산인지.
  5. 태국 `direction`·`avoidColor` 의 언어별 이름표 자리와 깔라끼니 색이 같은 표를 읽는지.
  6. 개인 결과 조립 파일(`apps/web/app/[locale]/result/[id]/page.tsx` 아래)에서 공유·저장 줄 앞 자리와 ADR-0071 만세력 `rules` 글.
  7. `pillar-golden.json` 행 가운데 이력 시기·한국 출생지 좌표를 담은 행과 그 출처 기준(ADR 2.8 끝 문단).
  8. 엔진 단위 시험 가운데 `place` 없이 `tzOffsetMinutes`·`dstMinutes` 를 준 것(예 `packages/engines/src/__tests__/birthplace.test.ts`)과 1절 판정 규칙에서의 갈래.
- 기본 갈래: 확인 결과가 ADR 과 다르면 ADR 6절 머리말대로 실제 이름을 쓰고 꼴은 유지한다. 확인 기록에 대응을 적는다(ADR-0080 6절).
- 기본 갈래: `KOREAN_BIRTHPLACES` 는 engines 가 아니라 `apps/web/test-support/reading-calendar.ts` 가 `apps/web/public/geo/base/KR.json` 을 파일 순서대로 읽어 만든다. engines 는 `public/` 을 읽지 못한다. 이렇게 했다고 판정 요약에 적는다(ADR-0080 6절 머리말).
- 기본 갈래: 덤프와 점검 표본의 입력은 `calendarInput` 이 운영 입력 해석과 같은 길(`parseBirthFields` 나 `zoneOffsets`)로 만든다. 그래야 덤프가 운영의 바꾸기 전 값이다(ADR-0080 2.9).
- 이 task 는 결과 값을 바꾸지 않는다. TASK-0d 가 이 task 가 머지된 트리에서 뽑는 덤프가 epic root 값과 같다. V2 와 V3 의 `NO_CORRECTIONS` 단언이 그 증거다.
