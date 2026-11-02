<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-010, REQ-fortune-calendar-011, REQ-fortune-calendar-012, REQ-fortune-calendar-013, REQ-fortune-calendar-017, REQ-fortune-calendar-044, REQ-fortune-calendar-045, REQ-fortune-calendar-064, NFR-fortune-calendar-01]
tested-by: [TC-fortune-calendar-012, TC-fortune-calendar-082]
decided-by: [ADR-0005]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-2-9b8dcfd06b0b
---

# TASK-2: 이번 주 한 줄 운세·상세 풀이·데이트 코스·로또 번호와 올해·그해 문장의 사전과 생성 함수를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-010·011(로또 다섯 줄, 같은 궁합·주면 같음), 012(목록 값으로 엮은 데이트 코스, 상호명·지역 없음), 013(같은 궁합·주면 같은 콘텐츠), 017(올해 운세는 그해 세운·개인년), 044(그해 궁합 문장), 045(그룹 간단판 그해 한 줄), 064(같이 일하는 요령의 그해 문장), NFR-fortune-calendar-01(연속한 두 주 같은 한 줄 0건). ADR-0005 2절 한 줄 운세 두 판·상세 풀이·데이트 코스·로또·올해 운세·올해 상세·그해 문장 셋.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 서버가 (사람 입력, 주 또는 해) 만으로 같은 입력이면 늘 같은 한국어 문장을 만들고, 연속한 두 주의 한 줄 운세가 구조상 같을 수 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/fortune-calendar/weekly-dictionary.ts`: `WEEKLY_LINE_POOLS`(겹치지 않는 두 판), 상세 풀이 틀과 낱말, 데이트 코스 네 목록.
  - `apps/web/server/fortune-calendar/weekly-content.ts`: `weeklyLine`(판 `weekOrdinal % 2`, 판 안 순번 식), `weeklyDeepReading`, `buildDateCourse`, `weeklyDeepSections`.
  - `apps/web/server/fortune-calendar/lotto.ts`: 씨앗 `fortune-calendar/lotto/v1|<matchId>|<week>`, xmur3·sfc32, 부분 Fisher–Yates, 같은 줄 버리기, `formatLottoLine`.
  - `apps/web/server/fortune-calendar/year-dictionary.ts`·`year-content.ts`: `YEAR_FORTUNE_LINES`(십신 열 × 개인년 아홉), `yearFortune`, `yearDeepSections`(섹션 셋, 개인월 열두 줄), `YEAR_MATCH_LINES`·`yearMatchLine`, `WORK_YEAR_LINES`·`workYearLine`, `WORK_TIP_LINES`·`workTipYearLine`(간단판 한 줄과 겹치는 문자열 없음).
  - 사전 문장은 한국어만 두고 로또 쪽 문구는 UXDR-0006 2절 피할 낱말을 쓰지 않는다. 문장 표현은 화면 명세 3절(`context/TASK-5.md`)의 말투를 따른다.
- 명시적 제외 (non-goals): 본문을 부르는 길(`deep-content.ts`, TASK-4·12), 로또 문구 시험과 금지 표현 목록(TASK-7), 그룹 축 부분(TASK-11·12), 화면 컴포넌트.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 6축 점수·match-deep·luck-deep 본문 생성(이 task 의 함수는 그것을 읽지도 바꾸지도 않는다, ADR-0005 2절).

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(`WeeklyBasis`·`calendar-math`·`FortunePerson` 을 import 한다)
- 외부 자원·결정: 테스트 계획 N절 5 의 상류 확인 요청(`YEAR_MATCH_LINES`·`WORK_YEAR_LINES`·`WORK_TIP_LINES` 의 판 안 순번 식)은 답이 오기 전까지 ADR-0005 2절 문장("무리 둘과 개인년 수로 고른다") 안에서 식을 정하고 PR 본문과 `year-content.ts` 머리 주석에 그 식을 적는다. 답이 다른 식을 정하면 그 식으로 바꾼다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-012 가 통과한다. 열일곱 짝 × 52주 884개 결과 모두 다섯 줄, 줄마다 1~45 서로 다른 여섯 수 오름차순, 다섯 줄이 서로 다르다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-082 가 통과하고 출력 줄 `연속 주 같은 한 줄 운세: 0 / 비교 <m>` 의 m 이 17 × (주 수 − 1) 이며 대조군 (가) n = m, (나) n = 17 이다. 그 출력 줄을 PR 본문에 싣는다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 `WEEKLY_LINE_POOLS[0]`·`[1]` 이 비지 않고 교집합이 비었음, `WORK_TIP_LINES` 와 `WORK_YEAR_LINES` 의 교집합이 비었음, `YEAR_FORTUNE_LINES` 가 십신 열 가지마다 아홉 문장, `DATE_COURSE_PLACE_KINDS` 의 열 값이 서로 다르고 `DATE_COURSE_ACTIVITIES` 가 그 열 키마다 셋, 2026~2035 열 해에서 연속한 두 해의 무리 조합이 다를 때 `workTipYearLine` 문장이 다름(ADR-0005 3절 리스크 표)을 확인하고 통과한다.
- [ ] V4 [static]: `rg -n "Math\.random|crypto\.|Date\.now|new Date\(" apps/web/server/fortune-calendar/{weekly-dictionary,weekly-content,lotto,year-dictionary,year-content}.ts` 출력이 0줄이다(결정론, 보안 난수 아님).
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-fortune-calendar-013·014·015·021·057·058·081 도 이 task 의 함수를 쓰지만 뷰·페이지·그룹 본문까지 봐야 끝나므로 그 task(TASK-4·6·8·12·15)의 V 로 둔다.
- 사전 문장을 고치면 아직 열지 않은 주·해의 문자열이 바뀐다(ADR-0005 3절 Negative). 연 판은 TASK-4 의 스냅숏이 지킨다.
