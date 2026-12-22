<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-calendar
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-reading-accuracy-calendar-001, REQ-reading-accuracy-calendar-002, REQ-reading-accuracy-calendar-003, REQ-reading-accuracy-calendar-004, REQ-reading-accuracy-calendar-005, REQ-reading-accuracy-calendar-006]
tested-by: [TC-reading-accuracy-calendar-001, TC-reading-accuracy-calendar-002, TC-reading-accuracy-calendar-003, TC-reading-accuracy-calendar-004, TC-reading-accuracy-calendar-005, TC-reading-accuracy-calendar-006, TC-reading-accuracy-calendar-007, TC-reading-accuracy-calendar-008, TC-reading-accuracy-calendar-009, TC-reading-accuracy-calendar-010, TC-reading-accuracy-calendar-011, TC-reading-accuracy-calendar-012, TC-reading-accuracy-calendar-013, TC-reading-accuracy-calendar-014, TC-reading-accuracy-calendar-015, TC-reading-accuracy-calendar-016, TC-reading-accuracy-calendar-017]
authors: []
decided-by: [ADR-0080]
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 태국 출처 표·음력 삭 세계시·한국 시계 이력·경도 평균태양시·23시 규칙·계산 기준 문구·갈래별 재생성

## 1. 목적

ADR-0080 2.2~2.10 을 구현해 이 에픽 REQ 여섯을 모두 맡는다. 증분 하나의 구현을 task 하나로 둔다(ADR-0067). 다섯 갈래는 같은 엔진 경로(`computeBirthReadings`)와 같은 재생성 보고를 함께 바꿔 나누면 영향 경로가 겹친다.

- 연결되는 brief 능력: REQ-reading-accuracy-calendar-001~006.
- 끝나면: 운영 결과가 다섯 갈래를 모두 켠 계산이다. 개인 결과 화면에 계산 기준 문구가 있다. 재생성 스크립트가 갈래별 영향을 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름 대응과 바꾸기 전 동작은 `context/TASK-1.md` 1절이다.
  - 태국(REQ-001, ADR 2.5): `packages/engines/src/thai/source-table.ts` 에 테스트 계획 1.2 표를 옮기고 `computeThai` 가 세 요일 두 값을 그 표에서 읽는다. 새 색 이름표를 언어마다 더한다.
  - 음력(REQ-002, ADR 2.4): `packages/engines/src/lunar/` 의 삭·중기 시각을 `newMoonUtMs`(TT − ΔT)로 바꾸고 초하루 날짜를 `lunarDayOffsetMinutes` 로 정한다. 같은 계산에서 `packages/engines/src/calendar/lunar-year-table.generated.ts` 를 다시 뽑는다. 세 진입점(`lunar/index.ts`·`lunar/solar-to-lunar.ts`·`calendar/lunar.ts`)이 같은 답을 낸다.
  - 시계 이력·기둥 시계(REQ-003·004, ADR 2.1~2.3): `birthInstant`·`pillarClock`·`sajuBirthPillars` 를 ADR 대로 고친다. `LATE_ZI_HOUR_STEM = 'next_day'`. 서양 점성술 순간은 `birthInstant` 를 쓴다. 수비학·태국 요일 입력 경로는 그대로다.
  - 기준 문구(REQ-005, ADR 2.6): `packages/narrate/src/calculation-basis.ts` 의 글(`ko`·`en`)과 개인 결과 화면 조립에 `CalculationBasisNotice` 한 번. 색·서체는 `DESIGN.md` 의 `kr-*` 보조 글 토큰이다.
  - 갈래·재생성(REQ-006, ADR 2.7·2.8): `internal/corrections` 의 갈래별 계산과 조합 표(`context/TASK-1.md` 2.7 의 고친 마지막 줄). `regenerate-reading-data.ts` 의 `--base`·`READING_REGEN_BRANCHES`·종료 코드 3. `regenerateTwiceWithReport` 를 실제로 구현한다. 재생성 대상(시기 보정·세부형 표·유형 페이지 자료·ADR-0019 골든 둘)을 스크립트로 다시 뽑아 커밋한다.
  - 엔진 단위 시험(엔지니어 소유)과 `pillar-golden.json`: 바뀐 기대값을 고친다. 골든 행 처리는 ADR 2.8 끝 문단이다.
- 명시적 제외: 입력 화면·`parseBirthFields`(입력 칸 그대로, REQ-005). 해외 출생지 보정(PRD 6절). 새 지표 이벤트. `test/acceptance/**`(QA 소유. 앞 에픽 인수 시험이 깨지면 TASK-2 가 고친다). `.github/`.
- 건드리면 회귀 나는 것: 수비학 값, 태국 요일 경계(TC-reading-accuracy-fix-006·007), 유형 페이지 주소 32개와 sitemap, 앞 에픽 지표 이벤트, 동의 전 GA4 미호출, ADR-0019 문체 검사·ADR-0075 한국어 문구 판.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: 없음. 테스트 계획 N절 상류 확인 요청 1(23시 천간)은 답이 오기 전까지 `next_day` 다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/reading-accuracy-calendar` 에서 TC-reading-accuracy-calendar-001~017 이 모두 green 이다(실패·skip 0).
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V3: 재생성이 결정적이다. `node apps/web/scripts/regenerate-reading-data.ts --check` 가 종료 코드 0 이고 `node apps/web/scripts/regenerate-reading-data.ts --out-dir apps/web/test-results/regen-a --report apps/web/test-results/regen-a.json` 을 두 번 돌린 보고 JSON 두 벌이 `cmp` 로 같다. 표준 출력에 `READING_REGEN_BRANCHES sample=1200` 으로 시작하는 줄과 `READING_REGEN_IMPACT` 줄이 하나씩 있다. 그 두 줄을 PR 본문에 그대로 붙인다(운영자 확인 자료).
- [ ] V4: 운영 경로가 내부 갈래 경로를 부르지 않는다. `git grep -n "internal/corrections" -- apps/web/app apps/web/server apps/web/components` 가 빈 결과다.
- [ ] V5: 입력 칸이 그대로다. `git diff --stat epic/reading-accuracy-calendar...HEAD -- apps/web/lib/parse.ts` 와 생년월일 입력 컴포넌트 파일이 비어 있다(입력 컴포넌트 경로는 impl 문서에 적는다).
- [ ] V6: 앞 에픽 인수 시험 회귀가 없다. 이 task 머리와 에픽 시작 커밋 `b1dddedb`(`git worktree add` 로 띄운 트리) 두 곳에서 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌린다. 시작 커밋에서 통과하던 시험 가운데 이 task 머리에서 실패하는 것을 표로 impl 문서에 적는다. 그 시험마다 이 에픽의 바뀐 값(태국 세 요일 피할 색, 음력일, 이력·경도·23시 기둥, 다시 뽑은 유형 자료) 때문인지 원인을 적는다. 바뀐 값 탓이 아닌 새 실패는 0 이다. 바뀐 값 탓인 것은 TASK-2 가 고친다.
- [ ] V7: `~/.ai-config/rust-bin/aic-ui-lint apps/web` 이 0건이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md

- 기본 갈래: 바꾸기 전 코드는 이미 고른 한국 출생지에 `zoneOffsets`(Intl)로 서머타임·UTC+8:30 을 걸고 기둥에 `standardCivil`(입력 시계 − `dstMinutes`)을 쓴다. 그래서 `NO_CORRECTIONS` 줄은 「순간 = 입력 시계 − `tzOffsetMinutes`, 기둥 시계 = 순간 + (`tzOffsetMinutes` − `dstMinutes`)」 로 둔다. ADR-0080 2.7 이 허락한 바꾸기 전 코드 기준 재정의다. `clock_history` 를 끈 두 줄의 「입력 `tzOffsetMinutes`」 도 같은 값(입력 표준 오프셋)으로 읽는다. 판정 요약에 적는다.
- 기본 갈래: 1954~1961 음력. 540분으로 TC-003 이 그 시기에서만 어긋나면 그 시기 행을 510분으로 바꾼다. 둘 다 어긋나면 `spec_gap` 으로 멈추고 어긋난 달과 두 결과를 적는다(ADR-0080 2.4, 기준값 오라클을 바꿀 CR 거리).
- 기본 갈래: 깔라끼니 색이 피할 색과 같은 표를 읽으면 함께 바뀌는 대로 두고 다른 표면 그대로 둔다(ADR-0080 2.5). TASK-0a 확인 기록을 따른다.
- 기본 갈래: `pillar-golden.json` 행이 이 에픽 계산으로 바뀌면 ADR-0080 2.8 끝 문단대로 경계 표 기준이면 기대값을 고치고 보정 없는 만세력 기준이면 그 행을 뺀다. 뺀 행과 이유는 impl 문서와 PR 본문에 적는다(시험 계획 N절에 옮길 자료).
- 기본 갈래: ADR-0071 만세력 `rules` 글이 옛 보정 규칙을 설명하면 `calculationBasisNotice` 줄에서 만들게 바꾼다(ADR-0080 2.6 끝). 화면·칸은 더하지 않는다.
- 기본 갈래: `computeAxes` 가 `place` 없이 `tzOffsetMinutes`·`dstMinutes` 만 준 엔진 단위 시험은 「빈 출생지」 로 판정된다. 그 시험의 기대값이 바뀌면 시험을 고치고 입력 꼴을 impl 문서에 적는다(ADR-0080 2.1).
- 남은 위험: 23시 천간 규칙 상류 답이 `same_day` 로 오면 상수 하나·기준 문구 한 줄·fixture 기대값을 바꾸는 CR 이 돈다.
