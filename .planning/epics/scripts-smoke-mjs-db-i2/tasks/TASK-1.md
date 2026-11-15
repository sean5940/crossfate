<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-scripts-smoke-mjs-db-i2-001, REQ-scripts-smoke-mjs-db-i2-005, REQ-scripts-smoke-mjs-db-i2-006]
tested-by: [TC-scripts-smoke-mjs-db-i2-001, TC-scripts-smoke-mjs-db-i2-006, TC-scripts-smoke-mjs-db-i2-007, TC-scripts-smoke-mjs-db-i2-008, TC-scripts-smoke-mjs-db-i2-009, TC-scripts-smoke-mjs-db-i2-010]
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 결과 수 스크립트 둘이 표지된 결과를 빼게 하고 과거분 후보·적용과 과거분 표지 빼기를 구현하며 배포 체크리스트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-scripts-smoke-mjs-db-i2-001(결과 수 스크립트가 표지된 결과를 뺀다), 005(과거분 후보 내기와 적용), 006(과거분 표지 빼기). ADR-0038 2.1·2.4·2.5·2.7(`context/TASK-1.md`)과 그 절이 「그대로」 라고 가리킨 ADR-0031 2.4·2.6. EVT-scripts-smoke-mjs-db-i2-01 기록 줄(`unmarked_result`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 `conversion-rate`·`yearly-revisit` 로 표지된 시험 결과를 뺀 결과 수·전환율과 뺀 수를 읽고, `backfill-smoke-markers` 로 과거분 후보를 쓰지 않고 본 뒤 고른 목록에만 표지를 달며, 잘못 단 과거분 표지를 같은 꼴 목록으로 `--remove` 해 뺀다. 연기 테스트 요청이 `backfill-` 실행 아이디로 표지를 남기지 못한다. 배포 체크리스트대로 배포·실행·과거분 기록을 남긴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/metrics/smoke-exclusion.ts`(`excludeSmokeMarked`·`computeConversionExcludingMarked`·`formatMarkedConversion`·`computeYearlyRevisitExcludingMarked`·`formatMarkedYearlyRevisit` 몸체).
  - `apps/web/server/metrics/smoke-backfill.ts`(ADR-0031 6절 함수 전부의 몸체, `createD1SettledPurchaseTargetSource`·`getSettledPurchaseTargetSource` 포함, 새 `removeBackfill`·`formatBackfillRemove`).
  - `apps/web/server/smoke-marker/smoke-marker-store.ts`(`listMarkers`·`removeBackfillMarkers` 몸체를 D1·파일·`getSmokeMarkerStore` 세 구현에. D1 `removeBackfillMarkers` 는 한 `db.batch` 에 아이디마다 `delete from smoke_markers where result_id = ?1 and substr(run_id, 1, 9) = 'backfill-'`, 빈 목록이면 저장소를 부르지 않는다. 지운 아이디는 batch 결과 `meta.changes` 로 가른다).
  - `apps/web/server/smoke-marker/marker.ts`(`resolveSmokeMarker` 판정 3 에 실행 아이디가 `BACKFILL_RUN_ID_PREFIX` 로 시작하면 거부, 로그 `smoke_marker_rejected reason=run_id`).
  - `apps/web/scripts/ops/conversion-rate.ts`·`yearly-revisit.ts`(출력을 `formatMarked*` 로, 인자·종료 코드 그대로, `--record` 는 뺀 뒤 수), `revisit-cli.ts`·`revisit-wrangler.ts`(저장소 묶음에 표지 읽기를 더해 시험 deps 로 넘길 수 있게), `backfill-smoke-markers.ts`(`--from`·`--to`·`--deploys`·`--out` 후보, `--apply`, `--remove` 세 모드와 섞음 오류 1), 각 단위 테스트(`apps/web/scripts/ops/__tests__/`, `apps/web/server/smoke-marker/__tests__/`).
  - 배포 체크리스트 `.planning/epics/scripts-smoke-mjs-db-i2/deploy-checklist.md`(ADR-0038 2.7 의 배포 전 확인 셋, 순서 ①~③, 판정 기간 중, 롤백, 실패 관측, 항목마다 상태·확인 시각·근거 칸. 꼴은 1증분 체크리스트 `.planning/epics/scripts-smoke-mjs-db/deploy-checklist.md` 가 있으면 그것, 없으면 앞 에픽 체크리스트).
  - TASK-0a 대응표가 결과 수 스크립트를 더 찾았으면 그 스크립트도 같은 꼴로 이 범위에 든다(`RESULT_COUNT_SCRIPTS` 에 이름 추가).
- 명시적 제외 (non-goals): ADR-0018·0008 의 기존 함수·타입(`computeConversion`·`ConversionResult`·`formatConversion`·`CONVERSION_READ_COLUMNS`·`computeYearlyRevisit`·`formatYearlyRevisit`) 바꾸기. 표지 점검(`smoke-run-check.ts`·`smoke-marker-check.ts`)과 연기 테스트(`scripts/**`)(TASK-2). 연기 테스트 표지 빼기(PRD N절, 다음 증분). 결과 표·`purchases` 쓰기. 이관. 시험 대역 `sqliteD1()`. 인수 테스트 파일(QA 소유). 운영 D1 에 `--remote` 로 돌리기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `apps/web/scripts/ops/__tests__/conversion-rate.test.ts`·`revisit-wrangler.test.ts`·`node-entry.test.ts`, `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts`(TC-result-expectation-gap-020~022), `integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts`, 1증분 TC-scripts-smoke-mjs-db-001·002(표지 쓰기, `RUN_A` 는 `smoke-…` 라 접두 거부에 걸리지 않는다), `createD1SmokeMarkerStore` 기존 세 메서드, 다른 운영 스크립트의 인자·출력.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/result-counts.test.ts integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts integration_test/acceptance/scripts-smoke-mjs-db-i2/marker-prefix.test.ts` 에서 TC-scripts-smoke-mjs-db-i2-001(결과 수 7·결제 결과 1·뺀 수 3, 표지 표가 비면 10·2·0 이고 `computeConversion` 과 같음), 006(후보 `w1`·`w2`, 5·3, `unmarked_result` 줄 다섯과 요약 줄, 쓰기 호출 0), 007(과거분 표지 두 행·batch 1, 결과 표·`purchases` 스냅숏 같음), 008(`w1` 만 지움·`m1`·`o1` 건너뜀·delete batch 1, SQL 조건만으로 `m1` 보존), 010(`backfill-` 두 경우 null·`reason=run_id`, 대문자 `Backfill-` 은 받음)이 통과한다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/scripts-smoke-mjs-db-i2/` 에서 TC-scripts-smoke-mjs-db-i2-009 가 통과한다(`result_view`·`checkout_view` 각 1건, 매개변수 그대로, `smoke`·`backfill` 문자열 없음).
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts apps/web/scripts/ops apps/web/server/smoke-marker` 에서 1증분 TC-scripts-smoke-mjs-db-001·002·005·007·008 과 나머지 시험이 통과한다(1증분 TC-003·004·006 은 TASK-2 몫이라 이 V 에서 묻지 않는다). 새 단위 테스트가 `backfill-smoke-markers` 의 `--remove` 를 `--apply`·`--from` 과 섞으면 1, 오프셋 없는 시각이면 1 을 확인한다. 이 task 가 인수 시험(`integration_test/**`·`test/**`)을 고친 줄이 0줄이다(`git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test test` 가 빈 출력).
- [ ] V4 [static]: `deploy-checklist.md` 에 ADR-0038 2.7 의 배포 전 확인 셋(1증분 운영 반영·지난 4주 배포 수·시험 근거), 순서 ①~③(`--window` 대체와 `--remove` 포함), 판정 기간 중 「실행 N」 기록 꼴, 롤백, 실패 관측 항목이 각각 있고 항목마다 상태·확인 시각·근거 칸이 있다. 토큰 값 자리에는 「설정함」 과 시각만 둔다.
- [ ] V5 [static]: CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고 `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 밖의 경로를 담지 않는다(`scripts/**`·`apps/web/server/metrics/smoke-run-check.ts`·`apps/web/scripts/ops/smoke-marker-check.ts`·`integration_test/**`·`test/acceptance/**` 없음).

## N. Notes

- stack_references: ~/.ai-config/references/infra/cloudflare-workers.md
- 1증분 TC-005·007·008 은 ADR-0038 이 시그니처·출력 꼴을 바꾸지 않아 기대값 그대로 green 이어야 한다(테스트 계획 5절). 그 시험(QA 소유)이 구현과 어긋나 보이면 이 task 에서 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- `--apply`·`--remove` 의 쓰기 길은 기존 쓰기 운영 스크립트(`backfill-opened-at.ts`)를 따른다. 시험은 함수(`applyBackfill`·`removeBackfill`)에 `sqliteD1()` 위 D1 구현을 넘긴다.
- 파일 저장소 구현의 `listMarkers`·`removeBackfillMarkers` 는 AC 가 묻지 않는다(테스트 계획 4절). TASK-0a 대응표의 길대로 짓고 단위 테스트 하나로 본다.
- 남은 위험: `revisit-wrangler.ts` 길(운영 `--remote`)의 표지 읽기는 인수 시험이 보지 않는다. 단위 테스트(`revisit-wrangler.test.ts` 꼴)로 SQL 한 줄을 확인한다.
