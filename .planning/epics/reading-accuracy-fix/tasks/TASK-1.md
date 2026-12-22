<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: reading-accuracy-fix
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-reading-accuracy-fix-001, REQ-reading-accuracy-fix-002, REQ-reading-accuracy-fix-003, REQ-reading-accuracy-fix-004, REQ-reading-accuracy-fix-005, REQ-reading-accuracy-fix-006, REQ-reading-accuracy-fix-007]
tested-by: [TC-reading-accuracy-fix-001, TC-reading-accuracy-fix-002, TC-reading-accuracy-fix-003, TC-reading-accuracy-fix-004, TC-reading-accuracy-fix-005, TC-reading-accuracy-fix-006, TC-reading-accuracy-fix-007, TC-reading-accuracy-fix-008, TC-reading-accuracy-fix-009, TC-reading-accuracy-fix-010, TC-reading-accuracy-fix-011, TC-reading-accuracy-fix-012, TC-reading-accuracy-fix-013, TC-reading-accuracy-fix-014, TC-reading-accuracy-fix-015, TC-reading-accuracy-fix-016, TC-reading-accuracy-fix-017, TC-reading-accuracy-fix-018, TC-reading-accuracy-fix-019, TC-reading-accuracy-fix-020]
authors: []
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/context/TASK-1.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0a.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-reading-accuracy-fix-TASK-1-954dd6631db6
---

# TASK-1: 시기 부호 맞춤·문장 맞춤·세 계산 고치기와 재생성 스크립트

## 1. 목적

ADR-0073 2.1~2.9 를 구현한다. 시기 영역을 부호 뜻 표로 맞춘 값 하나가 유형 키와 문장을 함께 정하게 하고, 지지 음양·태국 요일·달 황경을 기존 함수 안에서 고친다. 유형 자료·세부형 표·시기 보정·골든을 재생성 스크립트 하나로 다시 만들고 영향 보고를 낸다.

- 연결되는 brief 능력: REQ-reading-accuracy-fix-001~007.
- 끝나면: 결과 제목과 시기 문장이 서로 반대를 말하지 않는다. 세 계산이 기준값과 맞는다. 공유 링크도 새 계산으로 열린다. 운영자는 영향 보고 한 줄로 바뀐 비율을 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - 축: `packages/axes/src/keys.ts`(시기 글자를 `timingDirectionOf(alignedTimingValue(...))` 로), `packages/axes/src/timing/sign.ts`, `calibration.generated.ts`(재생성 출력), 세부형 표가 손 상수이면 생성 파일로 옮긴다(`impl/TASK-0a.md` 확인 항목 4).
  - 문장: `packages/narrate/src/timing-reconcile.ts`(`TIMING_SENTENCE_DIRECTION` 채우기, `reconcileTimingBand`·`reconcileTimingSentence` 구현), `profile.ts`·`emblem.ts`·`timing.ts` 와 확인 항목 3 의 제목 방향 자리 전부, `apps/web/server/results/timing-reading.ts`·`apps/web/server/result-view/timing-item.ts`·상세 리포트 조립.
  - 엔진: `packages/engines/src/saju/ganzhi.ts`(`branchPolarity` 를 `BRANCH_MAIN_STEM` 의 천간 음양으로), `thai/index.ts`(`thaiDayKeyOf` 를 06:00 관례로, `thaiBirthDay` 가 이것을 부른다), `western/astro.ts`(`moonLongitude` 두 항의 `argLat` 자리를 이각 D 로). 엔진 옆 단위 시험(`packages/engines/src/__tests__/engines.test.ts` 135행 등)의 기대값을 새 규칙으로 고친다.
  - 결과 읽기: 확인 항목 5 에서 계산 값을 저장해 읽는 자리가 나왔으면 다시 계산으로 바꾼다(ADR-0073 2.9).
  - 스크립트: `apps/web/scripts/regenerate-reading-data.ts`(ADR 2.6 전부: 네 갈래 순서, 결정성, `--check`, `--report`, `--out-dir`, 종료 코드 0·1·2), `apps/web/scripts/dump-readings.ts`(ADR 2.9), `apps/web/test-support/reading-accuracy.ts` 의 `readingFingerprint`·`regenerateTwice`.
  - 재생성 출력: `apps/web/server/results/__fixtures__/selection-base.json`, `apps/web/test-support/__fixtures__/judgment-regression-base.json`, 세부형 표·유형 페이지 자료 생성 파일, 시기 보정 생성 파일과 설계 스펙 `timing-axis-spec` 표지 블록.
  - 앞 에픽 렌더 스냅숏(`__golden__`)이 Product `pipeline.yaml` 의 `owns.qa.snapshots` glob 에 들면 이 PR 에서 다시 뽑는다(ADR-0054).
- 명시적 제외: E2 원값·`band` 정의(ADR-0026). 다른 네 영역 셈. 유형 키 집합·유형 이름·주소. 태국 요일에 딸린 표 값. 달 식의 항 더하기(ADR 2.5). 이 에픽 인수 시험과 fixture(QA). `owns.qa.snapshots` 밖 앞 에픽 인수 시험(TASK-2). `.github/`.
- 건드리면 회귀 나는 것: ADR-0019 다시 쓰기 가드(끄지 않는다), ADR-0026 `findClockReads`, 태양 황경·상승궁, 시각 없는 태국 요일, 자·사·오·해 밖 지지 십신, 유형 페이지 주소 32개, 지표 이벤트 넷.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다(엔진 단위 시험, ADR-0019 골든 가드, ADR-0026 시기 축 시험 포함).
- [ ] V2: `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix` 에서 TC-reading-accuracy-fix-001~020 이 모두 green 이다. TC-008 이 출력한 달 황경 최대 오차와 그 시각을 PR 본문에 적는다.
- [ ] V3: `node apps/web/scripts/regenerate-reading-data.ts --check` 가 종료 코드 0 이다(커밋된 생성 파일이 스크립트 출력과 바이트가 같다).
- [ ] V4: `node apps/web/scripts/regenerate-reading-data.ts --out-dir apps/web/test-results/reading-regen --report apps/web/test-results/reading-regen-impact.json` 이 종료 코드 0 이고 `READING_REGEN_IMPACT sample=1200 …` 한 줄을 낸다. 그 줄을 PR 본문에 그대로 옮긴다(운영 배포 전 운영자 확인 자료, PRD N절).
- [ ] V5: `git grep -n "alignedTimingValue" -- packages/axes/src/keys.ts packages/narrate/src/timing-reconcile.ts` 가 두 파일 모두에서 1줄 이상이다(유형 키와 문장이 같은 맞춘 값을 읽는다, REQ-reading-accuracy-fix-001).
- [ ] V6: `git diff --stat epic/reading-accuracy-fix...HEAD -- test/acceptance/reading-accuracy-fix integration_test/acceptance .github` 가 비어 있다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 멈춤(ADR-0073 이 정한 것): 시기 보정이 32 유형을 모두 내는 값을 찾지 못하면 재생성 종료 코드 2 로 ADR-0026 2.6 절차 4대로 멈춘다. 달 황경이 1920~2030 시각에서 0.5도를 넘으면 최대 오차와 시각을 근거로 멈춘다(ADR-0073 2.5, CR 대상). 둘 다 `BLOCK_REASON=spec_gap` 이다.
- 기본 갈래: 앞 에픽 인수 시험(`test/acceptance/epic-20261116*`, `e2-e3-54-23`, `integration_test/acceptance/{type-intro-pages-32,epic-20261116*,e2-e3-54-23}`)이 새 값 때문에 red 가 되면 고치지 않는다. 깨진 시험 이름과 까닭(바뀐 유형 키·문장·십신)을 PR 본문에 목록으로 적는다. TASK-2 가 고친다(ADR-0073 3절 Negative, 테스트 계획 5절).
- 기본 갈래: 세부형 표·유형 페이지 자료가 손 상수이면 생성 파일로 옮기고 재생성 스크립트가 그 파일을 쓴다(ADR-0073 N절). 옮긴 경로를 `READING_REGEN_OUTPUTS` 와 구현 문서 「판정 요약」 에 적는다.
- 기본 갈래: 골든 `baseCommit` 은 `READING_REGEN_GOLDEN_BASE` 상수로 한 번 박는다. 값은 이 task 브랜치가 갈라진 `epic/reading-accuracy-fix` 커밋이다. 다시 쓰기 가드가 이 칸으로 무엇을 막는지는 `impl/TASK-0a.md` 확인 항목 6 을 따른다(ADR-0073 2.6).
- 기본 갈래: E1·E3 중립 문장이 TASK-0a 에서 이미 쓰였으면 그대로 쓰고 새로 짓지 않는다(ADR-0073 2.2).
- 기본 갈래: OG 이미지 캐시 키에 계산 값이 들지 않아 배포 뒤 옛 그림이 남을 수 있으면 고치지 않고 PR 본문에 적는다(ADR-0073 3절 Risks 마지막 줄).
- 기본 갈래: ADR-0071(manse-daily-taekil) 시험의 지지 십신 기대값이 바뀌면, 자·사·오·해가 든 칸만 다시 뽑는다. 다른 칸이 바뀌면 회귀로 보고 고친다(ADR-0073 3절 Risks, 테스트 계획 5절).
- 남은 위험: 이 task 하나가 계산 셋·축·문장·재생성을 모두 맡아 크다. 나눌 수 없는 까닭은 INDEX N절이다. 구현 문서에서 batch 를 엔진 → 축·문장 → 재생성 순으로 나누고 batch 마다 커밋한다.
- 남은 위험: 달 식은 0.214 sin 2M′, 0.114 sin 2F 같은 항이 빠져 있다. D 를 바로잡아도 최대 오차가 0.5도 근처일 수 있다.

### blocked 사유 (2026-12-22)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 멈춘 이유: 세부형 표를 다시 만들 때 그 표에 매인 문장을 어떻게 할지 ADR-0073과 task에 정해져 있지 않습니다. · 세션 a79c4450-3427-4cc3-a446-69b85debbe47 · 기록: ultra_run_one (2026-12-22)
