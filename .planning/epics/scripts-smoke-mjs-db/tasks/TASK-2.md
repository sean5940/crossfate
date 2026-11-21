<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-scripts-smoke-mjs-db-004, REQ-scripts-smoke-mjs-db-005, REQ-scripts-smoke-mjs-db-006]
tested-by: [TC-scripts-smoke-mjs-db-005, TC-scripts-smoke-mjs-db-006, TC-scripts-smoke-mjs-db-007, TC-scripts-smoke-mjs-db-008]
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-2.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 결과 수 운영 스크립트 둘이 표지된 결과를 빼고 뺀 수를 내게 하고 표지 점검·과거분 표지 스크립트와 배포 체크리스트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-scripts-smoke-mjs-db-004(결과 수 스크립트가 표지된 결과를 뺀다), 005(표지 점검), 006(과거분 후보 내기와 적용). ADR-0031 2.4·2.5·2.6·2.7(`context/TASK-2.md`). EVT-scripts-smoke-mjs-db-01·02 기록 줄.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 `conversion-rate`·`yearly-revisit` 로 표지된 시험 결과를 뺀 결과 수·전환율과 뺀 수를 읽고, 연기 테스트 출력을 `smoke-marker-check` 에 넣어 표지 없이 남은 결과를 세며, `backfill-smoke-markers` 로 과거분 후보를 쓰지 않고 본 뒤 고른 목록에만 표지를 단다. 배포 체크리스트대로 이관·시크릿·배포·실행 기록을 남긴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/metrics/smoke-exclusion.ts`(`excludeSmokeMarked`·`computeConversionExcludingMarked`·`formatMarkedConversion`·`computeYearlyRevisitExcludingMarked`·`formatMarkedYearlyRevisit`), `smoke-run-check.ts`(`parseSmokeRunSummary`·`checkSmokeRun`·`formatSmokeRunCheck`), `smoke-backfill.ts`(6절 함수 전부, `createD1SettledPurchaseTargetSource` 포함).
  - `apps/web/scripts/ops/conversion-rate.ts`·`yearly-revisit.ts`(출력을 `formatMarked*` 로, 인자·종료 코드 그대로, `--record` 는 뺀 뒤 수), `revisit-cli.ts`(저장소 묶음에 표지 저장소를 더해 시험 deps 로 넘길 수 있게), `smoke-marker-check.ts`·`backfill-smoke-markers.ts` 몸체와 각 단위 테스트(`apps/web/scripts/ops/__tests__/`).
  - 배포 체크리스트 `.planning/epics/scripts-smoke-mjs-db/deploy-checklist.md`(ADR-0031 2.7 항목·순서·판정 기간 중·롤백·토큰 유출·실패 관측, 꼴은 앞 에픽 체크리스트).
- 명시적 제외 (non-goals): ADR-0018·0008 의 기존 함수·타입(`computeConversion`·`ConversionResult`·`formatConversion`·`CONVERSION_READ_COLUMNS`·`computeYearlyRevisit`·`formatYearlyRevisit`) 바꾸기. 표지 저장소 `smoke-marker-store.ts` 몸체(TASK-0a). 표지 쓰기·연기 테스트(TASK-1). `weekly-revisit`·구매를 세는 스크립트. 홈 화면 결과 수. 잘못 단 표지를 빼는 명령(PRD 6절 다음 증분). 운영 D1 에 대고 `--remote` 로 돌리기. 인수 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web/scripts/ops/__tests__/conversion-rate.test.ts`·`node-entry.test.ts`, `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts`(TC-result-expectation-gap-020~022), `integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts`, 다른 운영 스크립트의 인자·출력.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 에서 TC-scripts-smoke-mjs-db-005·006 이 통과한다(두 스크립트 결과 수 7·뺀 수 3, 표지 표가 비면 10·0 이고 `computeConversion` 과 같음, 점검 `unmarked` 1·`leak` 셋, `smoke_run_checked` 키 일곱).
- [ ] V2 [integration]: 같은 명령에서 TC-scripts-smoke-mjs-db-007·008 이 통과한다(후보 `w1`·`w2`, `unmarked_result` 줄 다섯과 요약 줄, 쓰기 호출 0, 적용 표지 두 행·batch 1·두 번째 `added` 0·`r-gone` 건너뜀, 결과 표·`purchases` 스냅숏 같음).
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts apps/web/scripts/ops` 가 통과한다. 이 task 가 앞 에픽 시험의 기대값을 고친 줄이 0줄이다(`git diff origin/epic/scripts-smoke-mjs-db...HEAD -- integration_test test` 가 빈 출력). 새 단위 테스트가 `smoke-marker-check` CLI 의 종료 코드 0·2·1(요약 줄 없음)과 `backfill-smoke-markers` 의 인자 오류(두 꼴 섞음, 오프셋 없는 시각)에서 1 을 확인한다.
- [ ] V4 [static]: `deploy-checklist.md` 에 ADR-0031 2.7 의 배포 전 확인 넷, 순서 ①~⑤, 판정 기간 중 기록 꼴(「실행 N」), 롤백, 토큰 유출, 실패 관측 항목이 각각 있고 항목마다 상태·확인 시각·근거 칸이 있다. 이관 파일 이름이 epic root 의 실제 파일 이름과 같다. 토큰 값 자리에는 「설정함」 과 시각만 둔다.
- [ ] V5 [static]: CIC-0001 명령 다섯이 이 순서로 모두 종료 코드 0 이고 `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 밖의 경로를 담지 않는다(`apps/web/lib/**`·`apps/web/server/smoke-marker/**`·`scripts/**`·`integration_test/**`·`test/acceptance/**` 없음).

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- 앞 에픽 인수 시험(QA 소유)이 이 task 의 출력 변경으로 깨지면 이 task 에서 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다. S4a 가 본 시험은 끝 JSON 을 `toMatchObject`·존재 확인으로만 견줘 깨지지 않는다(`context/TASK-2.md` 1절). TASK-0a 대응표가 통째 비교 시험을 찾았으면 재계획에서 그 시험을 고치는 QA task 를 이 task 앞에 둔다.
- `--apply` 의 쓰기 길은 기존 쓰기 운영 스크립트(`backfill-opened-at.ts`)를 따른다. 시험은 `applyBackfill` 에 `sqliteD1()` 위 D1 구현을 넘긴다.
