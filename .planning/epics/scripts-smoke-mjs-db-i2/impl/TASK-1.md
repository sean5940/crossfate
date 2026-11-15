<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-1
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/tasks/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0d.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-2.md
  - .planning/epics/result-expectation-gap/deploy-checklist.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 결과 수 스크립트 둘이 표지된 결과를 빼게 하고 과거분 후보·적용과 과거분 표지 빼기를 구현하며 배포 체크리스트를 둔다

기준 Source 는 이 worktree HEAD `6933fa9c` 다. 이 task 는 TASK-0a 가 둔 스텁 몸체를 채운다. 스텁 심볼과 시그니처는 `impl/TASK-0a.md` 와 `context/TASK-0a.md` 1절에 있다. brief 4절 UX 요지는 화면이 없어 이 task 와 무관하다.

## 판정 요약

- 만드는 것: 결과 수 스크립트 둘(`conversion-rate`·`yearly-revisit`)이 표지된 결과를 빼고 뺀 수를 내게 한다. 과거분 후보·적용·빼기 함수와 `backfill-smoke-markers` CLI 세 모드를 채운다. 표지 접두 `backfill-` 거부와 D1·파일 저장소의 새 메서드 둘을 구현한다. 배포 체크리스트를 쓴다. 코드 변경은 7 batch 로 나눈다.
- 지금 판정할 것:
  1. CLI 인자에 `--local`·`--remote`(정확히 하나)와 `--env` 를 더한다. ADR-0038 6절 인자 목록(`--from --to --deploys --out`·`--apply`·`--remove`)에는 없다. 그 목록대로 만들면 CLI 는 `get*` 기본값을 쓴다. Node 직접 실행에서 `d1Binding()` 은 `getCloudflareContext` 가 던져 null 이 되고 파일 저장소(`.data`)로 떨어져 운영 D1 에 닿을 길이 없다. 기존 쓰기 스크립트 `backfill-opened-at.ts` 도 같은 두 인자를 받고 task Notes 가 그 길을 따르라고 했다. 체크리스트 순서 ③ 명령에는 `--remote` 를 붙여 적는다. 원문 위치: `context/TASK-0a.md` 1절 `backfill-smoke-markers.ts` 줄, `context/TASK-1.md` 5절 순서 ③.
  2. 운영 쓰기 길(`--apply`·`--remove` 의 wrangler 어댑터)은 ADR 2.4·2.5 의 「한 `db.batch`」 가 아니다. wrangler 는 `?` 묶음과 `meta.changes` 를 주지 못한다(`ops-store.ts` 머리 주석). 그래서 아이디 90개 이하마다 SQL 한 문장(다중 행 insert, `in (...)` delete)에 `returning result_id` 를 붙여 바뀐 행을 센다. 목록이 90개 이하면 한 문장이라 원자적이다. 넘으면 문장 사이는 원자적이지 않지만 insert 는 `on conflict do nothing` 이고 delete 는 `backfill-` 조건이 있어 다시 돌려도 안전하다. D1 구현과 인수 시험 길은 ADR 대로 `db.batch` 한 번이다.
  3. 이 어댑터를 새 소스 파일 없이 `backfill-smoke-markers.ts` 안에 둔다. V5 의 경로 제한을 지키려는 선택이다. 새로 만드는 파일은 단위 테스트 넷(`smoke-exclusion.test.ts`·`smoke-backfill.test.ts`·`yearly-revisit.test.ts`·`backfill-smoke-markers.test.ts`)과 체크리스트뿐이다.
  4. (구현 중 메인이 정함) task 2절 영향 경로 밖인 `apps/web/server/fortune-calendar/kst-period.ts` 를 고친다. `smoke-exclusion.ts` 가 `revisit.ts` 를 값으로 import 하자 `conversion-rate` 가 `kst-period.ts` → `@crossfate/axes`(확장자 없는 import)를 거쳐 `node --experimental-strip-types` 에서 `ERR_MODULE_NOT_FOUND` 로 죽었다(`node-entry.test.ts` 가 잡음). `yearly-revisit` 은 같은 길로 base 부터 죽었다. `kstYear` 를 engines `kst.ts` 와 같은 식으로 이 파일에서 계산하고 두 구현이 해 경계에서 같은 해를 내는지 단위 테스트가 본다. V5 의 경로 제한을 이 한 파일(과 그 테스트 둘)만큼 넘는다. 승인자가 받아들이지 않으면 대안은 axes·engines 진입 파일의 import 에 확장자를 붙이는 것인데 범위가 더 넓다.
- 남은 위험: 운영 wrangler 길의 `returning` 행 수가 실제 바뀐 행 수와 같다는 가정과 SQL 은 실물 D1 로 보지 못한다(`ops-store.ts` 와 같은 한계, 대응은 5절). 인수 시험이 보지 않는 `revisit-wrangler.ts` 표지 읽기와 CLI 인자 처리는 단위 테스트로만 지킨다. 체크리스트의 값 칸은 운영자가 채우므로 이 task 는 모두 `미확인` 으로 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 결과 수 스크립트는 둘뿐이다. TASK-0a 대응표 (1)이 다른 결과 수 스크립트를 찾지 못했다. `RESULT_COUNT_SCRIPTS` 는 그대로다.
- A2: `computeConversion`·`ConversionResult`·`formatConversion`·`CONVERSION_READ_COLUMNS`·`computeYearlyRevisit`·`formatYearlyRevisit` 는 바꾸지 않는다. 새 함수가 그것을 부른다. `formatMarked*` 는 기존 `format*` 이 낸 줄을 받아 JSON 줄 앞에 `뺀 표지 결과 수: <n>` 한 줄을 끼운다. 끝 JSON 에는 `excludedMarked` 를 뒤에 붙인다. 줄을 따로 다시 쓰지 않는다.
- A3: `orphanPaid` 는 전체 결과 목록으로 센다. 표지 결과에 딸린 구매가 orphan 으로 바뀌지 않게 하려는 것이다. 그래서 표지 뺀 목록으로 `computeConversion` 을 부르고 `orphanPaid` 만 전체 목록으로 부른 `computeConversion` 의 값으로 바꾼다. `excludedMarked` 는 기간 `[from, to)` 안 표지 결과 수다. 해 단위는 `kstYear(createdAt) === 2026` 인 표지 결과 수다. 결과 목록에 없는 표지 아이디는 세지 않는다.
- A4: `RevisitStores` 에 `markers: Pick<SmokeMarkerStore, "listMarkedResultIds">` 를 필수 칸으로 더한다. `openStores` 를 직접 넘기는 시험은 qmd 검색에서 `revisit-cli.ts` 정의 한 곳뿐이었다. 착수 전에 `apps/web/scripts/ops/__tests__/` 와 `integration_test/acceptance/fortune-calendar/` 를 `openStores` 로 Grep 해 다시 확인한다. 걸리는 시험이 QA 소유면 고치지 않고 멈춘다. 인수 시험 `yearly-revisit.test.ts` 는 `main(["--record"])` 를 getter 길로 부른다. 이때 `getSmokeMarkerStore()` 는 `DATA_DIR` 파일을 읽고 표지 칸이 없어 빈 집합이 되므로 기대값(분모 10·분자 3)이 그대로다.
- A5: `applyBackfill` 의 `listed` 는 중복을 뺀 목록 수다(`removeBackfill` 과 같다). 결과 표에 없는 아이디는 `skippedMissing` 이고 나머지는 `addMarkers` 한 번으로 쓴다. 이미 표지가 있는 아이디가 섞여도 `on conflict do nothing` 이라 `added` 에 들지 않는다.
- A6: `removeBackfill` 에서 `listMarkers` 와 `removeBackfillMarkers` 사이에 표지가 바뀌어 지워지지 않은 아이디는 세 배열 어디에도 넣지 않는다. 끝 JSON 키가 여섯으로 고정이라 칸을 늘릴 수 없다.
- A7: 인수 시험이 보지 않는 줄 모양은 이 문서가 정한다. 후보 출력은 `기간 <from> ~ <to> (끝 제외)`·`배포 시각 <n>건`·`후보 <n>건` 줄, 후보 아이디(한 줄에 하나), `표지 없는 결과 <n>건 중 배포 창 안 <m>건 (<비율>%)`(null 이면 `계산 불가`) 순서다. 이어서 `unmarked_result` 줄들과 마지막 `unmarked_result_summary` 줄이 온다. 적용 출력은 실행 아이디·적용 시각(`formatKst`)·목록 수·건너뛴 수·더한 수 뒤에 JSON 한 줄 `{"record":"smoke_marker_backfill_applied","runId":…,"appliedAt":…,"listed":…,"skippedMissing":…,"added":…}` 를 낸다(이름은 이 문서가 정했고 지표 이벤트가 아니다). 빼기 출력은 목록 수·지운 수·건너뛴 수 둘과 아이디 줄 뒤에 `smoke_marker_removed` JSON 이다. 후보 목록 파일 머리는 `# 기간 <from> ~ <to>` 한 줄이다.
- A8: 새 비시험 소스에 토큰 환경 변수 이름 글자를 쓰지 않는다(`scripts/smoke-marker-wiring.test.mjs` 84~106행이 두 줄만 허용한다). 오류와 사용법 문구에도 풀어 쓰지 않는다. 값 import 는 `.ts` 확장자를 붙이고 `@/` 별칭은 타입 import 에만 쓴다(운영자가 Node 로 직접 읽는 파일이다).
- A9: 에이전트는 운영 D1 과 개발 D1 에 `--remote` 로 돌리지 않는다. 체크리스트 상태는 모두 `미확인` 이고 시각과 값 칸은 빈칸이다. 1증분 체크리스트(`.planning/epics/scripts-smoke-mjs-db/deploy-checklist.md`)는 없어서 앞 에픽 `result-expectation-gap/deploy-checklist.md` 꼴을 따른다.
- A10: 파일 저장소의 `listMarkers`·`removeBackfillMarkers` 는 TASK-0a 대응표 (5)대로 짓고 단위 테스트 하나로 본다. `SmokeMarkerStore` 인터페이스 시그니처는 바꾸지 않는다.

## 2. 영향 파일

모든 경로는 이 worktree 에서 Read 로 실재를 확인했다. 신규 파일은 부모 디렉터리가 있는지 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/smoke-marker/marker.ts` | 수정 | `resolveSmokeMarker` 판정 3 에 `startsWith(BACKFILL_RUN_ID_PREFIX)` 거부를 더한다(`smoke_marker_rejected reason=run_id`) | read |
| `apps/web/server/smoke-marker/smoke-marker-store.ts` | 수정 | D1·파일 두 구현의 `listMarkers`·`removeBackfillMarkers` 스텁 몸체. 접두 길이를 위해 `./marker.ts` 값 import 를 더한다 | read |
| `apps/web/server/smoke-marker/__tests__/marker.test.ts` | 수정 | 접두 거부·대문자 허용·판정 순서 시험 | read |
| `apps/web/server/smoke-marker/__tests__/smoke-marker-store.test.ts` | 수정 | 새 메서드 D1·파일 시험 | read |
| `apps/web/server/metrics/smoke-exclusion.ts` | 수정 | 스텁 몸체 다섯 함수. 머리의 eslint-disable 과 「스텁」 주석을 걷는다 | read |
| `apps/web/server/metrics/__tests__/smoke-exclusion.test.ts` | 신규 | 기간 경계·orphan·줄 위치 단위 시험 | read |
| `apps/web/scripts/ops/conversion-rate.ts` | 수정 | 표지 목록을 읽어 `computeConversionExcludingMarked`·`formatMarkedConversion` 으로 출력 | read |
| `apps/web/scripts/ops/__tests__/conversion-rate.test.ts` | 수정 | 표지 제외 출력과 이관 전 실패 시험을 더한다 | read |
| `apps/web/scripts/ops/yearly-revisit.ts` | 수정 | 표지를 읽어 `computeYearlyRevisitExcludingMarked`·`formatMarkedYearlyRevisit` 로 출력. `--record` 는 뺀 뒤 수 | read |
| `apps/web/scripts/ops/revisit-cli.ts` | 수정 | `RevisitStores.markers` 칸과 `openRevisitStores` 두 갈래 | read |
| `apps/web/scripts/ops/revisit-wrangler.ts` | 수정 | `createWranglerSmokeMarkerSource(d1)`: `select result_id from smoke_markers;` | read |
| `apps/web/scripts/ops/__tests__/yearly-revisit.test.ts` | 신규 | 표지 제외·`--record` 뺀 뒤 수·표지 읽기 실패 시험 | read |
| `apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts` | 수정 | 표지 읽기 SQL 한 줄 시험(V3) | read |
| `apps/web/server/metrics/smoke-backfill.ts` | 수정 | 스텁 몸체 전부(`removeBackfill`·`formatBackfillRemove` 포함). 접두 상수는 `marker.ts` 값을 import 해 쓰고 재내보내기 줄은 둔다 | read |
| `apps/web/server/metrics/__tests__/smoke-backfill.test.ts` | 신규 | 배포 창 경계·목록 읽기·적용·빼기 분기 단위 시험 | read |
| `apps/web/scripts/ops/backfill-smoke-markers.ts` | 수정 | CLI 세 모드·인자 섞음 검사·wrangler 표지 저장소 어댑터 | read |
| `apps/web/scripts/ops/__tests__/backfill-smoke-markers.test.ts` | 신규 | 어댑터 SQL·CLI 세 모드·섞음 오류 시험 | read |
| `apps/web/scripts/ops/__tests__/node-entry.test.ts` | 수정 | Node 직접 실행 목록에 `backfill-smoke-markers` 와 `yearly-revisit` 인자 오류 사례 하나를 더한다 | read |
| `.planning/epics/scripts-smoke-mjs-db-i2/deploy-checklist.md` | 신규 | ADR-0038 2.7 배포 체크리스트(V4) | read |

참고로만 읽는 인수 시험(고치지 않는다): `integration_test/acceptance/scripts-smoke-mjs-db-i2/{result-counts,backfill,marker-prefix}.test.ts`, `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx`, 1증분 `integration_test/acceptance/scripts-smoke-mjs-db/{result-counts,backfill}.test.ts`.

**손대지 말 것**: `scripts/**`(특히 `smoke.mjs`·`smoke-lib.*`), `apps/web/server/metrics/smoke-run-check.ts`, `apps/web/scripts/ops/smoke-marker-check.ts`(TASK-2), `integration_test/**`·`test/acceptance/**`(QA 소유이고 어긋나 보이면 고치지 않고 `BLOCK_REASON=spec_gap`), 시험 대역 `sqliteD1()`·`countingD1`, `computeConversion`·`formatConversion`·`CONVERSION_READ_COLUMNS`·`computeYearlyRevisit`·`formatYearlyRevisit`, `createD1SmokeMarkerStore` 의 기존 세 메서드, `smokeMarkerInsertStatement`, `apps/web/migrations/**`(이관 없음), 결과 표와 `purchases` 쓰기, 다른 운영 스크립트의 인자와 출력, 앞 에픽 시험의 기존 케이스(`conversion-rate.test.ts`·`revisit-wrangler.test.ts`·인수 시험 ops-conversion·yearly-revisit).

## 3. Commit 로드맵

task 범위(저장소 구현 4곳·계산 모듈 둘·스크립트 다섯·체크리스트)가 한 batch 로는 5파일과 200줄을 넘어 7 batch 로 나눈다. 모든 batch 는 결함 종류 다섯 가운데 경계값(기간·배포 창·청크 90)·판정 순서(접두 거부·빼기 순서)·null 빈값(빈 목록)을 새로 쓴다. 그래서 검증 칸에 새 테스트 파일을 적고 포함 파일에도 넣었다. 테스트 이름은 한국어 문장으로 쓴다. batch 마다 끝에 단위 테스트와 인수 TC 를 돌리고 CIC-0001 게이트(`gate_verify.sh`)를 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 표지 저장소 새 메서드와 `backfill-` 접두 거부 | `smoke-marker/marker.ts` · `smoke-marker/smoke-marker-store.ts` · `smoke-marker/__tests__/marker.test.ts` · `smoke-marker/__tests__/smoke-marker-store.test.ts` | 아래 1번 단위 시험. green 이 되는 인수 TC: TC-scripts-smoke-mjs-db-i2-010(`marker-prefix.test.ts`) |
| 2 | 결과 수 계산·출력과 conversion-rate 연결 | `metrics/smoke-exclusion.ts` · `metrics/__tests__/smoke-exclusion.test.ts` · `scripts/ops/conversion-rate.ts` · `scripts/ops/__tests__/conversion-rate.test.ts` | 아래 2번. green: TC-scripts-smoke-mjs-db-i2-001 과 1증분 TC-scripts-smoke-mjs-db-005 |
| 3 | yearly-revisit 연결과 wrangler 표지 읽기 | `scripts/ops/yearly-revisit.ts` · `scripts/ops/revisit-cli.ts` · `scripts/ops/revisit-wrangler.ts` · `scripts/ops/__tests__/yearly-revisit.test.ts` · `scripts/ops/__tests__/revisit-wrangler.test.ts` | 아래 3번. 새로 green 이 되는 인수 TC 는 없다. 회귀로 지킬 것: 인수 시험 `fortune-calendar/yearly-revisit.test.ts` |
| 4 | 과거분 후보·적용·빼기 함수 | `metrics/smoke-backfill.ts` · `metrics/__tests__/smoke-backfill.test.ts` | 아래 4번. green: TC-scripts-smoke-mjs-db-i2-006·007·008 과 1증분 TC-scripts-smoke-mjs-db-007·008 |
| 5 | wrangler 표지 저장소 어댑터 | `scripts/ops/backfill-smoke-markers.ts` · `scripts/ops/__tests__/backfill-smoke-markers.test.ts` | 아래 5번. 새로 green 이 되는 인수 TC 는 없다 |
| 6 | `backfill-smoke-markers` CLI 세 모드 | `scripts/ops/backfill-smoke-markers.ts` · `scripts/ops/__tests__/backfill-smoke-markers.test.ts` · `scripts/ops/__tests__/node-entry.test.ts` | 아래 6번. V3 의 섞음 오류 시험이 여기서 돈다 |
| 7 | 배포 체크리스트 | `.planning/epics/scripts-smoke-mjs-db-i2/deploy-checklist.md` | V4 항목 Grep 확인과 V2·V3·V5 최종 명령 |

### 각 batch 의 할 일과 단위 테스트

**1. 저장소·접두**
- `marker.ts`: 토큰 검사 뒤에 `runId === null || !PATTERN.test(runId) || runId.startsWith(BACKFILL_RUN_ID_PREFIX)` 이면 `console.warn("smoke_marker_rejected reason=run_id")` 한 줄을 남기고 null 을 낸다. 토큰이 틀리면 접두와 상관없이 `reason=token` 이 먼저다. 대문자 `Backfill-` 은 받는다. 소문자 접두만 막는다.
- D1 `listMarkers`: `uniqueInOrder` 뒤 90개씩 `select result_id, run_id from smoke_markers where result_id in (?, …)` 를 bind 로 부른다. 모은 뒤 받은 순서로 표지가 있는 것만 `{ resultId, runId }` 로 낸다. 빈 목록이면 부르지 않는다.
- D1 `removeBackfillMarkers`: 빈 목록이면 db 를 부르지 않고 `{ removed: [] }` 를 낸다. 아니면 한 `db.batch` 에 아이디마다 `delete from smoke_markers where result_id = ?1 and substr(run_id, 1, 9) = 'backfill-'` 를 넣는다. 9 와 접두는 `BACKFILL_RUN_ID_PREFIX` 에서 만들지만 완성된 문장은 이 글자와 같아야 한다. `removed` 는 결과 `meta.changes > 0` 인 아이디를 받은 순서로 낸다. SQL 은 `delete` 로 시작해야 한다(인수 시험이 `callsWith(…, "delete")` 로 센다).
- 파일 `listMarkers`: `loadFileDb(dir).smokeMarkers ?? {}` 에서 `uniqueInOrder` 순서로 있는 것만 낸다. 쓰지 않으므로 `exclusive` 를 안 쓴다. 파일 `removeBackfillMarkers`: 빈 목록이면 파일을 읽지 않는다. 아니면 `exclusive` 안에서 `startsWith(접두)` 인 키만 `delete` 하고 지운 것이 있을 때만 `saveFileDb({ ...db, smokeMarkers: markers }, dir)` 를 부른다.
- 테스트(`marker.test.ts`): 「실행 아이디가 backfill- 로 시작하면 null 이고 reason=run_id 로그가 한 줄이다」 「대문자 Backfill- 로 시작하면 받는다」 「토큰이 틀리면 backfill- 실행 아이디여도 reason=token 만 남는다」. 로그에 시험 시크릿이 없다는 단언도 둔다.
- 테스트(`smoke-marker-store.test.ts`): D1 은 「listMarkers 는 받은 순서로 표지 행만 낸다(없는 아이디와 중복은 뺀다)」 「190개를 물어도 90 단위 경계(89·90)에서 순서가 그대로다」 「removeBackfillMarkers 는 backfill- 표지만 지우고 연기 테스트·대문자 Backfill- 표지는 남긴다」 「빈 목록은 batch·run 을 부르지 않는다」 「delete 문장이 ADR 글자(`substr(run_id, 1, 9) = 'backfill-'`)와 같다」(prepare 대역으로 SQL 을 본다). 파일은 「파일 저장소의 두 새 메서드가 D1 과 같은 값을 낸다」 하나다. 저장 파일이 없거나 표지 칸이 없는 경우도 이 안에서 본다.

**2. 결과 수 계산·conversion-rate**
- `excludeSmokeMarked(rows, marked)`: 입력 순서를 지켜 `kept` 와 `excluded` 로 나눈다.
- `computeConversionExcludingMarked`: `kept` 로 `computeConversion` 을 부르고 `orphanPaid` 만 전체 `results` 로 센 값으로 바꾼다. `excludedMarked` 는 `inPeriod(createdAt, period)` 인 표지 결과 수다.
- `computeYearlyRevisitExcludingMarked`: `computeYearlyRevisit(kept, rows)` 를 부른다. `excludedMarked` 는 `kstYear(createdAt) === YEARLY_REVISIT_COHORT_YEAR` 인 표지 결과 수다. 값 import 는 `./revisit.ts` 와 `../fortune-calendar/kst-period.ts` 에서 한다.
- `formatMarkedConversion`·`formatMarkedYearlyRevisit`: A2 대로 한다. 해 단위는 분모·분자·비율 줄 뒤이고 JSON 줄 앞에 끼운다.
- `conversion-rate.ts`: `runPeriodOps` 본문에서 `createD1SmokeMarkerStore(db).listMarkedResultIds()` 를 읽는다. 읽기 전용 D1 은 값 묶음 없는 `select` 를 받으므로 막히지 않는다. 출력은 `formatMarkedConversion(computeConversionExcludingMarked(…))` 다. 인자·종료 코드·사용법 줄은 그대로다. 머리 주석의 읽는 표 설명에 표지 표를 더한다.
- 테스트(`smoke-exclusion.test.ts`): 「기간 끝 정각에 만든 표지 결과는 뺀 수에 안 세고 시작 정각은 센다」 「표지 결과에 딸린 결제 확인 구매는 분자에 안 들고 orphanPaid 도 안 는다」 「결과 목록에 없는 표지 아이디는 뺀 수에 안 센다」 「표지 표가 비면 conversion 이 computeConversion 과 같다」 「2026-12-31T15:00:00Z(KST 2027)에 만든 표지 결과는 해 단위 뺀 수에 안 센다」 「표지 결과의 열람 기록은 해 단위 분자에 안 든다」 「뺀 표지 결과 수 줄이 JSON 줄 바로 앞에 정확히 한 줄이고 기존 줄은 그대로다」 「excludeSmokeMarked 는 순서를 지킨다」.
- 테스트(`conversion-rate.test.ts` 에 더함): 「표지 둘이 있으면 그 둘을 뺀 결과 수와 excludedMarked 를 끝 JSON 에 낸다」 「smoke_markers 이관 전 DB(`sqliteD1UpTo(8)`)면 종료 코드 1 과 `실패:` 줄이다」.

**3. yearly-revisit·wrangler 표지 읽기**
- `revisit-wrangler.ts`: `createWranglerSmokeMarkerSource(d1: QueryableD1)` 가 `select result_id from smoke_markers;` 를 보내 `Set` 으로 낸다.
- `revisit-cli.ts`: `RevisitStores.markers` 를 더한다. `openRevisitStores` 는 `target === null` 이면 `getSmokeMarkerStore()` 를 쓰고 아니면 `createWranglerSmokeMarkerSource(d1)` 를 쓴다.
- `yearly-revisit.ts`: `markers.listMarkedResultIds()` 를 읽은 뒤 `computeYearlyRevisitExcludingMarked` 를 부른다. 읽기가 던지면 `runRevisit` 의 `실패:` 줄과 종료 코드 1 이 되고 `--record` 행은 쌓이지 않는다. `--record` 는 `toReportRows(m.revisit, ranAt)` 를 쓰고 출력은 `formatMarkedYearlyRevisit` 다. `weekly-revisit`·`revisit-mondays` 는 `markers` 를 쓰지 않는다.
- 테스트(`yearly-revisit.test.ts`): 메모리 대역 `openStores` 로 「표지 결과를 뺀 분모·분자와 뺀 표지 결과 수 줄과 JSON 칸이 나온다」 「--record 가 쌓는 행이 뺀 뒤 분모·분자다」 「표지 읽기가 던지면 종료 코드 1 이고 행을 쌓지 않는다」 「표지가 없으면 출력이 ADR-0008 줄과 같고 뺀 수 0 줄만 늘어난다」.
- 테스트(`revisit-wrangler.test.ts` 에 더함): 「표지 읽기는 select 한 문장(`select result_id from smoke_markers;`)을 보내고 아이디를 집합으로 낸다」.

**4. 과거분 함수**
- 값 import 는 `../time.ts`(`parseIsoWithOffset`·`formatKst`), `./period.ts`(`inPeriod`·`ratePercent`), `../smoke-marker/marker.ts` 에서 한다. 머리의 eslint-disable 과 「스텁」 주석을 걷는다.
- `backfillRunId(now)` 는 `backfill-` 에 UTC `YYYYMMDDTHHmmssZ` 를 붙인다(`now.toISOString().slice(0, 19)` 에서 `-` 와 `:` 를 빼고 `Z`). `parseDeployTimes` 는 줄을 `trim` 해 빈 줄과 `#` 줄을 건너뛰고 나머지를 `parseIsoWithOffset` 으로 읽는다. 틀린 줄은 줄 번호를 담은 오류로 던진다. `inDeployWindow` 는 어느 `t` 에 대해 `t <= createdAt < t + DEPLOY_WINDOW_MS` 인지 본다.
- D1 `createD1SettledPurchaseTargetSource` 는 `select target_id from purchases where settled = 1` 을 부른다(값 묶음 없음, 상품·환불과 무관). `getSettledPurchaseTargetSource` 는 `getConversionSource` 와 같은 꼴이다. D1 바인딩이 있으면 D1 을 쓰고 없으면 `DATA_DIR` 파일 `purchases` 가운데 `settled` 인 것의 `targetId` 를 쓴다.
- `selectBackfillCandidates`: 기간 `[from, to)` 안의 표지 없는 결과를 만든 시각 순(같으면 아이디 순)으로 `unmarked`(창 안팎 표시)에 담는다. `unmarkedResults` 는 그 수이고 `unmarkedInWindow` 는 창 안 수다. `windowSharePercent` 는 `ratePercent(unmarkedInWindow, unmarkedResults)` 다. `resultIds` 는 창 안이면서 `settledTargetIds` 에 없는 것이다. `deployCount` 는 `deploys.length` 다.
- `formatCandidateList`·`parseCandidateList`(`#` 줄과 빈 줄을 무시하고 줄을 `trim`, 한 줄에 아이디 하나)와 `formatBackfillCandidates`(A7). `unmarked_result` 줄의 키는 `record`·`resultId`·`window` 셋뿐이고 마지막 줄이 `unmarked_result_summary`(`from`·`to`(`formatKst`)·`deploys`·`candidates`·`unmarkedResults`·`unmarkedInWindow`·`windowSharePercent`)다.
- `applyBackfill` 은 A5 대로 `markers.addMarkers(present, backfillRunId(now), now)` 를 한 번 부른다. `present` 가 비면 `addMarkers` 가 batch 를 부르지 않는다. `formatBackfillApply` 는 A7 이다.
- `removeBackfill`·`formatBackfillRemove`: 순서는 `context/TASK-1.md` 3절 그대로다. 목록을 읽고 중복을 빼고 `listMarkers` 를 부른다. `startsWith(접두)` 인 것만 `removeBackfillMarkers` 한 번으로 지운다. 나머지는 표지가 있으면 `skippedSmokeRun`, 없으면 `skippedUnmarked` 다. 지울 것이 없으면 `removeBackfillMarkers` 를 부르지 않는다. 끝 JSON 은 `{ record: "smoke_marker_removed", ...result }` 다.
- 테스트(`smoke-backfill.test.ts`): 「배포 시각 정각은 창 안이고 30분 정각은 창 밖이다」 「기간 끝 정각에 만든 결과는 후보와 표지 없는 수에 안 든다」 「배포 시각 둘의 창이 겹쳐도 결과를 한 번만 센다」 「parseDeployTimes 는 `#` 줄과 빈 줄을 건너뛰고 오프셋 없는 줄에서 줄 번호를 담아 던진다」 「backfillRunId 는 시간대와 무관하게 UTC 로 만든다」 「결과 표에 없는 아이디는 skippedMissing 이고 모두 없으면 addMarkers 를 안 부른다」 「표지 행이 하나도 backfill- 가 아니면 removeBackfillMarkers 를 부르지 않는다」 「빈 목록은 listed 0 이고 던지지 않는다」.

**5. wrangler 표지 저장소 어댑터**
- `createWranglerSmokeMarkerStore(d1: QueryableD1): SmokeMarkerStore` 를 `backfill-smoke-markers.ts` 에서 export 한다. 값은 SQL 문자열에 직접 넣는다(`quote` 는 작은따옴표를 겹친다). 실행 아이디는 `SMOKE_RUN_ID_PATTERN` 으로, 시각은 `toISOString()` 으로 먼저 검사한다. 틀리면 문장을 보내지 않고 던진다.
- `listMarkedResultIds` 는 `select result_id from smoke_markers;` 를 보낸다. `findUnmarked`·`listMarkers` 는 90개씩 `in ('…', …)` 로 읽는다. `addMarkers` 는 90개씩 `insert into smoke_markers (result_id, marked_at, run_id) values (…), (…) on conflict (result_id) do nothing returning result_id;` 를 보내고 돌아온 행 수 합이 `added` 다. `removeBackfillMarkers` 는 90개씩 `delete from smoke_markers where result_id in (…) and substr(run_id, 1, 9) = 'backfill-' returning result_id;` 를 보내고 돌아온 아이디를 받은 순서로 `removed` 에 담는다. 빈 목록이면 문장을 보내지 않는다.
- 테스트(`backfill-smoke-markers.test.ts` 새 파일의 어댑터 부분): `revisit-wrangler.test.ts` 의 `fakeD1` 꼴로 보낸 문장을 받아 적는다. 「insert 문장이 다중 행이고 returning 행 수가 added 다」 「91개를 넣으면 문장이 둘이다」 「delete 문장에 backfill- 조건이 있고 돌아온 아이디만 removed 다」 「작은따옴표가 든 아이디를 겹쳐 넣고 실행 아이디 꼴이 틀리면 문장을 보내지 않고 던진다」 「빈 목록은 문장을 안 보낸다」.

**6. CLI**
- 인자는 `node:util` `parseArgs` strict 로 읽는다. 문자열 `from`·`to`·`deploys`·`out`·`apply`·`remove` 와 불리언 `local`·`remote` 와 문자열 `env` 다. `--local` 과 `--remote` 는 정확히 하나여야 하고 `--env` 이름 패턴은 `ops-period-cli.ts` 와 같다. `--remove` 를 `--apply`·`--from`·`--to`·`--deploys`·`--out` 과 섞으면 종료 코드 1 이다. `--apply` 를 `--from`·`--to`·`--deploys`·`--out` 과 섞어도 1 이다. 모드 인자가 없으면서 `--from`·`--to`·`--deploys` 가 하나라도 빠져도 1 이다. 인자 오류는 오류 한 줄 뒤에 사용법 줄을 붙이고 저장소를 열지 않는다. `--from`·`--to` 는 `parsePeriod` 로 읽으며 오프셋이 없으면 1 이다.
- `main(argv, deps = {})` 의 `deps` 는 `openDb?(target, env) => D1Database`(기본값은 `createReadonlyD1(createWranglerD1(…).query)`), `openMarkerStore?(target, env) => SmokeMarkerStore`(기본값은 위 어댑터), `readText?`·`writeText?`(기본값은 `node:fs/promises`), `now?` 다. 후보 모드는 배포 파일을 읽어 `parseDeployTimes` 로 해석한다(틀리면 1). 이어서 `createD1ResultCreatedSource(db)`·`createD1SettledPurchaseTargetSource(db)`·`createD1SmokeMarkerStore(db).listMarkedResultIds()` 로 후보를 내고 `--out` 이 있으면 `formatCandidateList` 결과를 파일로 쓴다. 저장소에는 쓰지 않는다. 적용 모드는 `applyBackfill(글, { results: createD1ResultCreatedSource(db), markers: openMarkerStore(…) }, now())` 를 부른다. 빼기 모드는 `removeBackfill(글, openMarkerStore(…))` 를 부른다. 던진 오류는 `실패: …` 한 줄과 종료 코드 1 이다. 머리 주석의 「스텁」 문구와 eslint-disable 을 걷는다. 사용법 줄은 `사용: node apps/web/scripts/ops/backfill-smoke-markers.ts …` 로 시작해야 한다(`node-entry.test.ts` 정규식).
- `node-entry.test.ts`: `SCRIPT_NAMES` 에 `backfill-smoke-markers` 를 더한다. 또 `yearly-revisit.ts --week 2026-10-19` 를 한 사례로 더한다. 받지 않는 인자라 오류와 사용법 줄과 종료 코드 1 이 나온다. 새 import 그래프를 Node 가 실제로 읽는다는 증거다.
- 테스트(`backfill-smoke-markers.test.ts` 에 더함): 「--remove 를 --apply 와 섞으면 1 이고 저장소를 안 연다」 「--remove 를 --from 과 섞으면 1」 「--apply 를 --from 과 섞으면 1」 「--local 도 --remote 도 없으면 1」 「오프셋 없는 --from 이면 1」 「오프셋 없는 줄이 든 배포 파일이면 1」 「후보 모드는 쓰기를 안 하고 --out 으로 후보 목록을 쓴다」 「--apply 가 목록 아이디만 표지하고 added 를 끝 JSON 에 낸다」 「--remove 가 지운 수 0 이어도 종료 코드 0 이다」. 시험은 `sqliteD1()` 위 `createD1SmokeMarkerStore` 를 `openMarkerStore` 로 넘기고 wrangler 를 부르지 않는다.

**7. 체크리스트**: `result-expectation-gap/deploy-checklist.md` 꼴(쓰는 법, 열 항목, 운영 규칙, 대조 기록)이다. 항목마다 `상태`(`미확인`)·`확인 시각`·`근거 …` 칸을 가진 표를 둔다. 항목은 다음과 같다.
- 2.1 1증분 운영 반영: `select count(*) from smoke_markers` 로 표를 보고 없으면 이관과 시크릿을 먼저 한다.
- 2.2 지난 4주 배포 수: 6번 미만이면 PO 에게 알린다.
- 2.3 배포 커밋 시험 근거: CIC-0001 green, 이 증분 AC-001~008, 1증분 TC-001~008, result-expectation-gap TC 017~019.
- 2.4 순서 ① 코드 배포와 시각 D.
- 2.5 순서 ② 연기 테스트 「실행 1」: `--summary` 가 없으면 `--window` 로 적고 영어판 모드도 `--window` 로 센다.
- 2.6 순서 ③: `backfill-smoke-markers --remote` 로 후보를 내 훑고 `--apply` 한다. 같은 기간·배포 파일로 후보를 다시 돌려 MET (가) 값을 적는다. 잘못 단 아이디는 `--remove` 로 빼고 그 목록을 적는다. 적용 `added` 와 `select count(*) from smoke_markers where substr(run_id, 1, 9) = 'backfill-'` 증가분을 대조하는 칸을 둔다.
- 2.7 판정 기간 중 「실행 N」 표: 실행 아이디·종료 코드·`smoke_run_checked` 줄을 적고 시각 창으로 센 실행은 이용자 결과로 판단한 아이디를 함께 적는다. 판정 기간에는 과거분 적용을 하지 않고 (나) 값은 적용 없이 돌려 읽는다. 한 실행이 표지 없는 결과를 3건 이상 남기면 원인을 고친 뒤 그 실행부터 다시 센다.
- 2.8 롤백: 코드를 되돌려도 표와 표지 행은 그대로이고 과거분 표지는 같은 목록으로 `--remove` 한다.
- 2.9 실패 관측: 연기 테스트 종료 코드 1·2, `smoke_run_aborted` 줄, `smoke-marker-check` 종료 코드 2, `backfill-smoke-markers` 종료 코드 1, `smoke_marker_rejected` 줄 수.
- 토큰 값 자리에는 「설정함」 과 시각만 적게 한다. `wrangler` 명령은 `apps/web` 에서, `node apps/web/scripts/ops/*.ts` 는 저장소 뿌리에서 실행한다고 쓴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2·4 | integration | 세 인수 파일을 batch 마다 돌려 TC-010(batch 1), TC-001(batch 2), TC-006·007·008(batch 4)이 차례로 green 이 된다. 마지막에 세 파일을 한 명령으로 돌린다 | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/result-counts.test.ts integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts integration_test/acceptance/scripts-smoke-mjs-db-i2/marker-prefix.test.ts` 에서 TC-scripts-smoke-mjs-db-i2-001(결과 수 7·결제 결과 1·뺀 수 3, 표지 표가 비면 10·2·0 이고 `computeConversion` 과 같음), 006(후보 `w1`·`w2`, 5·3, `unmarked_result` 줄 다섯과 요약 줄, 쓰기 호출 0), 007(과거분 표지 두 행·batch 1, 결과 표·`purchases` 스냅숏 같음), 008(`w1` 만 지움·`m1`·`o1` 건너뜀·delete batch 1, SQL 조건만으로 `m1` 보존), 010(`backfill-` 두 경우 null·`reason=run_id`, 대문자 `Backfill-` 은 받음)이 통과한다. |
| V2 | 7 | widget | `ga4-baseline.test.tsx` 는 `baseline: green` 이다. 이 task 가 GA4·화면 코드를 고치지 않으므로 batch 1 부터 같이 돌고 마지막 batch 에서 명령 그대로 확인한다. `result_view`·`checkout_view` 각 1건과 `smoke`·`backfill` 문자열 없음 단언이 시험에 이미 있다. red 면 고치지 않고 `BLOCK_REASON=spec_gap` | `corepack pnpm test test/acceptance/scripts-smoke-mjs-db-i2/` 에서 TC-scripts-smoke-mjs-db-i2-009 가 통과한다(`result_view`·`checkout_view` 각 1건, 매개변수 그대로, `smoke`·`backfill` 문자열 없음). |
| V3 | 6 | integration | 아래 명령 한 번. 1증분 TC-001·002 는 이미 green 이고 005 는 batch 2 에서 007·008 은 batch 4 에서 green 이 된다. 003·004·006 은 TASK-2 몫이라 red 여도 이 V 에서 묻지 않는다. `apps/web/scripts/ops` 와 `apps/web/server/smoke-marker` 아래 기존·새 시험이 모두 green | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts apps/web/scripts/ops apps/web/server/smoke-marker` 에서 1증분 TC-scripts-smoke-mjs-db-001·002·005·007·008 과 나머지 시험이 통과한다(1증분 TC-003·004·006 은 TASK-2 몫이라 이 V 에서 묻지 않는다). 새 단위 테스트가 `backfill-smoke-markers` 의 `--remove` 를 `--apply`·`--from` 과 섞으면 1, 오프셋 없는 시각이면 1 을 확인한다. 이 task 가 인수 시험(`integration_test/**`·`test/**`)을 고친 줄이 0줄이다(`git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test test` 가 빈 출력). |
| V3 | 5·6 | unit | `backfill-smoke-markers.test.ts` 가 `--remove`+`--apply`·`--remove`+`--from`·`--apply`+`--from`·오프셋 없는 `--from`·오프셋 없는 배포 파일 줄을 모두 종료 코드 1 로 확인하고 저장소를 열지 않는다. `revisit-wrangler.test.ts`(batch 3)는 표지 읽기 SQL 한 줄을 확인한다 | 새 단위 테스트가 `backfill-smoke-markers` 의 `--remove` 를 `--apply`·`--from` 과 섞으면 1, 오프셋 없는 시각이면 1 을 확인한다. 또 `revisit-wrangler.ts` 표지 읽기 SQL 한 줄을 단위 테스트(`revisit-wrangler.test.ts` 꼴)로 확인한다. |
| V3 | 7 | static | `git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test test` 가 빈 출력인지 본다 | 이 task 가 인수 시험(`integration_test/**`·`test/**`)을 고친 줄이 0줄이다(`git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test test` 가 빈 출력). |
| V4 | 7 | static | `deploy-checklist.md` 에서 항목 제목(배포 전 확인 셋·순서 ①~③·판정 기간 중·롤백·실패 관측)과 `상태`·`확인 시각`·`근거` 칸을 Grep 으로 확인한다. 토큰 자리에 값 모양 문자열이 없는지도 본다 | `deploy-checklist.md` 에 ADR-0038 2.7 의 배포 전 확인 셋(1증분 운영 반영·지난 4주 배포 수·시험 근거), 순서 ①~③(`--window` 대체와 `--remove` 포함), 판정 기간 중 「실행 N」 기록 꼴, 롤백, 실패 관측 항목이 각각 있고 항목마다 상태·확인 시각·근거 칸이 있다. 토큰 값 자리에는 「설정함」 과 시각만 둔다. |
| V5 | 7 | static | batch 마다 `gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2`(install·test·typecheck·lint·build 순서)를 돌린다. 마지막에 `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 경로와 이 문서 밖을 담지 않는지 본다 | CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이고 `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 밖의 경로를 담지 않는다(`scripts/**`·`apps/web/server/metrics/smoke-run-check.ts`·`apps/web/scripts/ops/smoke-marker-check.ts`·`integration_test/**`·`test/acceptance/**` 없음). |

## 5. 리스크·트레이드오프

- 리스크 1(wrangler 실물): `returning` 행 수를 바뀐 행 수로 읽는 것과 다중 행 insert·`in` delete SQL 은 실물 D1 로 보지 못한다(`ops-store.ts` 와 같은 한계). 대응: 어댑터 SQL 은 시험이 글자까지 고정한다. 문제가 나면 그 파일의 문장만 고친다. 체크리스트 순서 ③ 에 적용 `added` 와 운영 `select count(*) … 'backfill-'` 증가분 대조 칸을 둬 운영자가 어긋남을 바로 본다. 개발 서버(`--env dev --remote`)에서 먼저 한 번 돌리는 것을 체크리스트 쓰는 법에 권한다(필수는 아니다).
- 리스크 2(이관 전 실행): 두 결과 수 스크립트가 `smoke_markers` 를 읽으므로 이관 `0009` 가 없는 DB 에서는 `no such table` 로 실패한다. 대응: 체크리스트 배포 전 확인 1 이 표 유무를 먼저 본다. 단위 시험이 `sqliteD1UpTo(8)` 에서 종료 코드 1 을 고정한다. ADR-0018 2절의 「기존 칸만 읽는다」 가 「표지 표도 읽는다」 로 바뀌는 점은 ADR-0031 2.4 가 이미 밝혔다.
- 리스크 3(fan-in): 공용 심볼 `resolveSmokeMarker` 를 고친다. 비시험 호출부는 `handle-check.ts` 와 `smoke-marker-source.ts` 이고 후자를 `result-row-writers.ts`·`groups/result-creator.ts`·`lib/birth-submit.ts`·`app/actions.ts` 가 부른다(디렉터리 Grep, 6곳이라 5를 넘는다). 대응: 시그니처와 반환형을 바꾸지 않고 거부는 기존 null 경로를 재사용한다. 바뀌는 입력은 `backfill-` 로 시작하는 실행 아이디뿐이라 1증분 TC-002(`RUN_A`)가 그대로 선다. 그래서 batch 를 더 나누지 않는다. `smoke-marker-store.ts` 는 `lib/db/d1.ts` 가 값으로 import 하는 파일이라 Worker 번들에 import 가 없는 `marker.ts` 가 더 들어갈 뿐이다. `SmokeMarkerStore` 인터페이스는 TASK-0a 가 이미 넓혔고 이 task 는 몸체만 채운다. graphify skip 사유: worktree 에서 graphify MCP 를 hook 이 막아 디렉터리 Grep 으로 호출부를 셌다. caller 0 대조는 하지 못했다.
- 리스크 4(필수 칸 추가): `RevisitStores.markers` 가 `openStores` 를 직접 넘기는 시험을 깰 수 있다. 대응: A4 의 착수 전 Grep. 걸리는 시험이 QA 소유면 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다.
- 리스크 5(회귀): `conversion-rate.test.ts` 기존 케이스는 표지 표가 빈 `sqliteD1()` 를 쓰고 끝 JSON 을 `toMatchObject` 로 본다. 그래서 `excludedMarked` 칸이 늘어도 선다. `node-entry.test.ts` 는 Node 가 새 import 그래프를 실제로 읽는지 본다. 값 import 의 확장자 빠짐과 `@/` 별칭은 여기서 잡힌다.
- 리스크 6(시간대·병렬): 모든 시험 시각은 오프셋이 붙은 ISO 문자열이고 `TZ` 를 정하지 않는다. 병렬 부하로 첫 회차에만 실패하면 그 파일을 단독으로 다시 돌려 가른다.
- 트레이드오프: 어댑터를 `backfill-smoke-markers.ts` 안에 두면 파일이 길어진다. 대신 V5 경로 제한과 batch 분할을 함께 지킨다. 새 소스 파일로 빼는 편이 읽기 쉽다고 승인 때 판정하면 batch 5 의 파일 이름만 바꾸면 된다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있다는 것 자체가 미실행 신호다. `_N/A_` 로 채우지 않는다.
`V 대조`: V별 충족/미충족과 실제로 돌린 게이트. `테스트`: `test-conventions.md` 「보고」 줄과 `주석 문체:` 줄을 `<br>` 로 잇는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(batch 1 몫) 충족 · integration `marker-prefix.test.ts`(TC-010) green, `gate_verify.sh --only` 로 돌림<br>V2 충족(회귀 확인) · widget `ga4-baseline.test.tsx` green<br>V5 batch 1 분은 마지막 batch 에서 전체 게이트로 확인 | `resolveSmokeMarker` 는 시그니처·반환형이 그대로이고 거부 조건만 늘었다. 호출부 6곳(plan 리스크 3). skip: worktree 에서 graphify MCP 를 hook 이 막아 호출하지 못했다. caller 0 대조는 하지 못했다 | `marker.ts` 의 `startsWith(BACKFILL_RUN_ID_PREFIX)` 조건과 `smoke-marker-store.ts` delete 문장의 `substr` 조건을 임시로 뺐더니 marker.test.ts·smoke-marker-store.test.ts 에서 3건이 실패했다(`removed` 에 m1·o1 이 섞임, delete 문장에 substr 없음, backfill- 실행 아이디가 null 이 아님). 원래대로 되돌리고 green 을 다시 확인했다 | - 테스트: apps/web/server/smoke-marker/__tests__/marker.test.ts ← V1 — 케이스 3개 / 경계값 2(소문자 backfill- 거부·대문자 Backfill- 허용)·단위 변환 0·판정 순서 1(토큰이 틀리면 접두보다 먼저 reason=token)·null 빈값 0·화면 동작 0<br>- 테스트: apps/web/server/smoke-marker/__tests__/smoke-marker-store.test.ts ← V1 — 케이스 7개 / 경계값 4(190개 경계 89·90·삭제 접두 대소문자·삭제 문장 글자·파일 저장소 일치)·단위 변환 0·판정 순서 0·null 빈값 3(없는 아이디와 중복 제외·listMarkers 빈 목록·removeBackfillMarkers 빈 목록)·화면 동작 0<br>- 테스트 이름: 제목 10개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 10개 = 케이스 10개. 처음 둔 「삭제가 쓰기 묶음 한 번」 케이스는 인수 시험 TC-008 이 delete batch 1 을 이미 세어 1개 삭제했다. 파일 저장소 케이스 하나는 순서·과거분만 삭제·빈 목록을 함께 본다(plan 3절이 D1 과 같은 값 시나리오 하나로 정했다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2 몫) 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db-i2/result-counts.test.ts`(TC-001) green<br>1증분 TC-scripts-smoke-mjs-db-005 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` 의 005 green. 같은 파일 006 은 TASK-2 몫이라 red 이고 이 batch 에서 묻지 않는다<br>앞 에픽 `result-expectation-gap/ops-conversion.test.ts` 회귀 green<br>미충족(verification_failed) · 기존 `node-entry.test.ts` 의 `conversion-rate` 케이스가 red 다. `conversion-rate.ts` → `smoke-exclusion.ts` → `revisit.ts` → `fortune-calendar/kst-period.ts` → `@crossfate/axes`(`packages/axes/src/index.ts` 가 확장자 없는 `./definitions` 를 import) 로 이어져 Node 직접 실행이 `ERR_MODULE_NOT_FOUND` 로 죽는다. plan 3절이 정한 `smoke-exclusion.ts` 의 `revisit.ts`·`kst-period.ts` 값 import 가 원인이라 batch 안에서 고치지 못한다 | skip: 이 batch 는 `smoke-exclusion.ts` 의 스텁 몸체를 채우고 `conversion-rate.ts` 가 그 함수를 부른다. export 시그니처·이름은 바뀌지 않았고 worktree 에서 graphify MCP 도 막혀 호출하지 못했다. 호출부는 conversion-rate.ts 하나와 인수 시험뿐이다(Read 로 확인) | `smoke-exclusion.ts` 에서 `orphanPaid` 를 전체 목록으로 세는 줄과 `excludedMarked` 의 `inPeriod` 조건을 임시로 뺐더니 smoke-exclusion.test.ts 에서 3건이 실패했다(표지 구매가 orphanPaid 로 샘, 기간 밖 표지 결과를 뺀 수에 셈 등). 원래대로 되돌려 green 을 확인했다. `conversion-rate.ts` 연결을 되돌리는 revert 는 돌리지 않았다. 새 단위 시험 「표지가 붙은 결과 둘이 있으면…」이 뺀 수 줄과 `excludedMarked` 를 단언한다 | - 테스트: apps/web/server/metrics/__tests__/smoke-exclusion.test.ts ← V1 — 케이스 11개 / 경계값 3(기간 끝·시작 정각, 기간 밖, KST 2027 시각)·단위 변환 0·판정 순서 6(입력 순서 유지, 표지 구매의 분자·orphanPaid 제외, 진짜 orphan 유지, 표지 열람 기록의 분자 제외, 뺀 수 줄 위치 둘)·null 빈값 2(없는 표지 아이디, 표지 표가 빔)·화면 동작 0<br>- 테스트: apps/web/scripts/ops/__tests__/conversion-rate.test.ts ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(표지 결과를 빼고 뺀 수를 끝 JSON 에 냄)·null 빈값 1(표지 표 없는 DB 는 종료 코드 1)·화면 동작 0<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개. plan 3절 목록에 더해 「처음부터 결과에 없는 결제는 orphanPaid 로 센다」와 「기간 밖 표지 결과는 뺀 수에 안 센다」 두 케이스를 더했다. 앞의 것은 orphanPaid 제외 케이스의 양성 대조이고 뒤의 것은 `inPeriod` 조건이 빠지는 변이를 무는 유일한 케이스다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(batch 3 몫, 표지 읽기 SQL 한 줄) 충족 · unit `apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts`<br>V1 회귀 충족 · integration `fortune-calendar/yearly-revisit.test.ts`·`weekly-revisit.test.ts`·`revisit-mondays.test.ts` green(getter 길의 표지 칸 없는 파일은 빈 집합이라 기대값 그대로)<br>Node 직접 실행은 미충족 — 아래 notes | `RevisitStores` 에 필수 칸 `markers` 를 더했다(A4). `openStores` 를 직접 넘기는 시험은 `apps/web/scripts/ops`·`integration_test`·`test` 를 Grep 한 결과 없었다(정의 한 곳뿐). skip: worktree 에서 graphify MCP 를 hook 이 막아 호출하지 못했다. caller 0 대조는 하지 못했다 | `yearly-revisit.ts` 에서 표지 집합을 `new Set()` 으로 바꿨더니 yearly-revisit.test.ts 에서 2건이 실패했다(`--record` 행과 뺀 분모·분자, 뺀 수 줄). 원래대로 되돌려 green 을 확인했다 | - 테스트: apps/web/scripts/ops/__tests__/yearly-revisit.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1(뺀 분모·분자와 `--record` 행)·null 빈값 2(표지 없음 출력 동일, 표지 읽기 실패 시 행 안 쌓음)·화면 동작 0, 나머지 1은 뺀 수 줄·JSON 칸<br>- 테스트: apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts ← V3 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(SQL 글자와 집합 변환 하나, plan 이 V3 로 직접 지목)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개. 결함 종류 합계가 케이스 수보다 적은 두 케이스(뺀 수 줄 단언, 표지 읽기 SQL)는 plan 3절이 V1·V3 의 필수 시험으로 지목했다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 0' | batch 2 의 미충족 해소(메인이 정한 추가 작업) · unit `apps/web/scripts/ops/__tests__/node-entry.test.ts` 의 `conversion-rate` 케이스가 red 에서 green 이 됐다. `yearly-revisit` 도 Node 직접 실행이 된다<br>`kst-period.ts` 가 `@crossfate/axes` 를 import 하지 않고 지역 `kstYear` 를 쓴다(export 이름·시그니처는 그대로)<br>`kst-period.test.ts` 기존 케이스 하나를 고쳤다(아래 테스트 칸) | `kstYear` 는 이름·시그니처가 그대로이고 재내보내기에서 지역 구현으로 바뀌었다. skip: worktree 에서 graphify MCP 를 hook 이 막아 호출하지 못했다. caller 수는 세지 못했다 | 지역 식을 되돌리는 revert 는 돌리지 않았다. 변경 전 `node-entry.test.ts` 의 `conversion-rate` 가 red 였고(batch 2 기록) 변경 뒤 green 이 된 것이 판별이다 | - 테스트: apps/web/server/fortune-calendar/__tests__/kst-period-year.test.ts ← V3(batch 2 미충족 해소) — 케이스 5개 / 경계값 5(해 경계 앞뒤 밀리초 둘씩·윤년 2월 말일)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트: apps/web/server/fortune-calendar/kst-period.test.ts(기존 한 케이스를 고침) — 「같은 함수다」 단언은 지역 구현이라 성립하지 않는다. 해 경계 앞뒤 네 시각에서 축 패키지와 같은 해를 내는지 보는 케이스로 바꿨다. 이 파일은 plan 2절 밖이라 경계 파일에 더했다<br>- 테스트: apps/web/scripts/ops/__tests__/node-entry.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(Node 가 import 그래프를 읽는지 보는 시험이라 다섯 종류에 들지 않는다). `backfill-smoke-markers` 는 목록에 더했다. `yearly-revisit` 은 인자 없이 돌리면 저장소 getter 길로 종료 코드 0 이 나와 목록에 넣지 않았다. 받지 않는 인자(`--week`)를 주는 케이스를 따로 더했다<br>- 테스트 이름: 제목 4개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개(`it.each` 입력 다섯 포함)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(batch 4 몫) 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts`(TC-006·007·008) green<br>1증분 TC-scripts-smoke-mjs-db-007·008 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/backfill.test.ts` green<br>`gate_verify.sh --only` 로 돌렸다. `getSettledPurchaseTargetSource` 의 파일 갈래는 단위 시험이 없어 typecheck 로만 지킨다(plan N절) | `smoke-backfill.ts` 의 스텁이던 export 를 채운 것이라 시그니처·이름은 그대로다. skip: worktree 에서 graphify MCP 를 hook 이 막아 호출하지 못했다. caller 0 대조는 하지 못했다. 호출부는 `backfill-smoke-markers.ts` 와 인수 시험뿐이다(Read 로 확인) | `inDeployWindow` 의 끝 비교를 `<` 에서 `<=` 로 바꾸고 `applyBackfill`·`removeBackfill` 의 빈 목록 가드를 임시로 뺐더니 smoke-backfill.test.ts 에서 4건이 실패했다(창 끝 정각·지우는 메서드를 안 불러야 하는 시험 둘·빈 목록). 원래대로 되돌려 green 을 확인했다 | - 테스트: apps/web/server/metrics/__tests__/smoke-backfill.test.ts ← V1 — 케이스 15개 / 경계값 6(창 끝 정각·기간 끝 정각·겹친 창·같은 시각 순서·계산 불가 줄·배포 시각 줄 번호)·단위 변환 1(UTC 실행 아이디)·판정 순서 4(결제 구매 후보 제외·빼기 갈래 둘·지우기 누락)·null 빈값 4(모두 없는 목록·빈 목록·표지 하나도 없음·목록 줄 파싱)<br>- 테스트 이름: 제목 15개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 15개 = 케이스 15개. 적용 출력 JSON 케이스는 구현 줄이 얇아 결함 종류를 억지로 대지 않았고 V1 의 출력 단언(TC-006·007)이 짝으로 있다. 대체한 협력자는 표지 저장소 대역 하나와 결과 목록 대역 하나다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V3(batch 5 몫) 충족 · unit `apps/web/scripts/ops/__tests__/backfill-smoke-markers.test.ts` 의 어댑터 시험 7개 green<br>새로 green 이 되는 인수 TC 는 없다(plan 3절). 어댑터 SQL 은 실물 D1 로 보지 못했다(plan 5절 리스크 1) | `createWranglerSmokeMarkerStore` 는 새 export 이고 호출부는 같은 파일의 `main` 기본값뿐이다. 공용 심볼 변경이 아니라 graphify 는 부르지 않았다(worktree 에서 MCP 도 막혀 있다) | delete 문장의 `substr(run_id, 1, 9) = 'backfill-'` 조건을 임시로 뺐더니 어댑터 시험 1건이 실패했다(delete 문장 글자 단언). 원래대로 되돌려 green 을 확인했다 | - 테스트: apps/web/scripts/ops/__tests__/backfill-smoke-markers.test.ts ← V3 — 케이스 7개 / 경계값 2(91개를 90과 1로 끊음·작은따옴표 겹침)·단위 변환 0·판정 순서 1(실행 아이디 꼴 검사가 문장 전송보다 먼저)·null 빈값 2(빈 목록은 문장 0·돌아온 행이 바뀐 행)·화면 동작 0. 나머지 둘은 insert·delete 문장 글자 고정이다(plan 5절이 SQL 을 글자까지 고정하라고 정했다)<br>- 테스트 이름: 제목 7개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개. 협력자는 문장을 받아 적는 가짜 `query` 하나다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V3(batch 6 몫) 충족 · unit `apps/web/scripts/ops/__tests__/backfill-smoke-markers.test.ts` 의 CLI 시험 11개 green. `--remove` 를 `--apply`·`--from` 과 섞으면 1 · `--apply` 를 `--from` 과 섞으면 1 · 오프셋 없는 `--from` 이면 1 · 오프셋 없는 배포 파일 줄이면 1 · 저장소를 열지 않음을 확인했다<br>V3 integration(인수 시험 묶음) 충족 · 1증분 TC-001·002·005·007·008 green. TC-006 만 red 이고 TASK-2 몫이다. 이 task 가 `integration_test`·`test` 를 고친 줄은 0줄이다(`git status` 와 `git diff --stat origin/epic/scripts-smoke-mjs-db-i2 -- integration_test test scripts` 가 빈 출력)<br>`node-entry.test.ts` 의 `backfill-smoke-markers` 케이스 green(Node 직접 실행) | `main` 은 스텁 시그니처 `main(argv)` 에 둘째 인자 `deps` 를 선택으로 더했다. 호출부는 `runAsEntry` 와 시험뿐이다. skip: worktree 에서 graphify MCP 를 hook 이 막아 호출하지 못했다. caller 0 대조는 하지 못했다 | `--remove` 의 섞음 검사를 `--apply` 만 보게 임시로 바꿨더니 CLI 시험 1건이 실패했다(`--remove` 와 `--from`). 같은 회차에 delete 조건 제거로 어댑터 시험 1건도 실패했다. 원래대로 되돌려 green 을 확인했다 | - 테스트: apps/web/scripts/ops/__tests__/backfill-smoke-markers.test.ts ← V3 — 케이스 11개 / 경계값 1(오프셋 없는 시각 둘)·단위 변환 0·판정 순서 7(모드 섞음 셋·`--local`/`--remote` 검사·`--deploys` 누락·후보 모드는 쓰지 않음·과거분 표지만 지움)·null 빈값 3(지운 수 0 이어도 종료 코드 0·결과 표에 없는 아이디·오프셋 없는 배포 줄)·화면 동작 0<br>- 테스트 이름: 제목 11개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 11개 = 케이스 11개(인자 오류 여섯은 `it.each` 한 시나리오의 입력 여섯이다). 대체한 협력자는 파일 맵(읽기·쓰기 한 쌍)과 고정 시각 둘이다. DB 와 표지 저장소는 메모리 D1 위의 실제 구현이고 `openDb`·`openMarkerStore` 는 그것을 돌려주는 주입점이라 상한 셋 미만이다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V4 충족 · static `deploy-checklist.md` 에서 Grep 으로 확인했다. 배포 전 확인 셋(2.1 1증분 운영 반영·2.2 지난 4주 배포 수·2.3 시험 근거)·순서 ①②③(2.4·2.5·2.6, `--window` 대체와 `--remove` 포함)·판정 기간 중 「실행 N」 표(2.7)·롤백(2.8)·실패 관측(2.9)이 각각 있고 항목마다 상태(`미확인`)·확인 시각·근거 칸이 있다. 표지 토큰 칸에는 「설정함」 과 시각만 두라고 적었고 토큰 이름 글자와 값 모양 문자열은 없다<br>V2 충족 · widget `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx` green(TC-009)<br>V3 static 충족 · `integration_test`·`test`·`scripts` 의 수정이 0줄이다(`git status` 가 그 경로를 내지 않고 `git diff --stat origin/epic/scripts-smoke-mjs-db-i2 -- integration_test test scripts apps/web/server/metrics/smoke-run-check.ts apps/web/scripts/ops/smoke-marker-check.ts` 가 빈 출력)<br>V5 충족 · static `gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2` 가 `GATE_VERIFY_RESULT=green checks=5` 이다. 변경 파일은 plan 2절 경로·새 단위 테스트·이 문서와 `kst-period.ts`·`kst-period.test.ts`(메인이 정한 batch 0')뿐이다 | skip: 코드 변경이 없는 batch(체크리스트 문서) | 해당 없음: 문서 batch 라 되돌려 볼 코드가 없다 | - 테스트: 미작성 — 코드 변경이 없는 체크리스트 문서 batch 이고 V4 는 static Grep 으로 확인했다<br>- 테스트 이름: 제목 0개 대조 해당 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- stack_references: `~/.ai-config/references/infra/cloudflare-workers.md`.
- 인수 시험(QA 소유)이 구현과 어긋나 보이면 이 task 에서 고치지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(task Notes).
- `getSettledPurchaseTargetSource` 는 CLI 가 쓰지 않고 ADR 6절 시그니처 때문에 둔다. 파일 갈래를 시험하기 어려우면 typecheck 로만 지키고 사유를 6절 batch 4 칸에 적는다.
- 착수 지점: _N/A_
