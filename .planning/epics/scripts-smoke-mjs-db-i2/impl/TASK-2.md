<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-2
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/tasks/TASK-2.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-2.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 연기 테스트 흐름을 가드로 감싸 시작 줄과 중단 요약을 내게 하고 표지 점검 스크립트가 요약·시각 창 두 모드로 세게 한다

기준 Source 는 epic root `origin/epic/scripts-smoke-mjs-db-i2` 끝 `efd5db40`(TASK-1 머지 뒤)이다. TASK-0a 가 둔 스텁 몸체를 채운다. 화면이 없는 task 라 brief 의 UX 요지와 대조할 것이 없다.

## 판정 요약

- 만드는 것: `smoke-lib.mjs` 의 시작 줄·가드·중단 칸, `smoke.mjs` 의 기존 모드 흐름을 가드의 `body` 로 옮김, `smoke-run-check.ts` 의 요약 해석·두 점검 모드·출력, `smoke-marker-check` CLI 두 모드.
- 지금 판정할 것:
  1. CLI 에 `--local`·`--remote`(정확히 하나)와 `--env` 를 더했다. ADR-0038 6절 인자 목록에는 없지만 없으면 Node 직접 실행에서 운영 D1 에 닿을 길이 없다. TASK-1 이 `backfill-smoke-markers` 에 같은 판단을 했다(`impl/TASK-1.md` 판정 요약 1).
  2. 궁합 화면에서 결과 아이디를 둘 모으지 못하면 이제 실패 기록(check)을 남긴다. TASK-0a 대응표 W1 이 「통과로 남는 길」 로 넘긴 것이다. 그래서 기존 모드 합계 줄의 단계 수가 하나 는다. 실패하면 흐름 실패라 요약에 중단 표시가 붙는다.
  3. `smoke.mjs` 의 단계 본문(기존 415~982행)은 `legacySteps` 함수 안으로 옮기면서 들여쓰기를 바꾸지 않았다. diff 를 줄여 리뷰어가 흐름 변화만 보게 하려는 것이다. 글자 순서는 같다.
  4. 내부 의존성 타입 이름을 `SmokeMarkerCheckCliDeps` 로 지었다. `SmokeMarkerCheckDeps` 는 `server/smoke-marker/handle-check.ts` 가 이미 쓰고 있어 export 계약 시험이 겹침을 막는다.
- 남은 위험: 실제 브라우저 흐름이 `body` 로 옮겨진 것은 배선 시험(글자 대조)과 리뷰만 본다. 로컬 개발 서버 대상 수동 실행(시작 줄·요약 줄)은 무인 워커 권한으로 개발 서버와 `node scripts/smoke.mjs` 를 돌릴 수 없어 못 했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 로컬 개발 서버 대상 연기 테스트 수동 실행 | 사람 | `corepack pnpm dev` 뒤 `node scripts/smoke.mjs http://localhost:3000` 의 첫 JSON 줄(`smoke_run_start`)과 마지막 줄(`smoke_run_summary`)을 PR 에 붙인다 |

## 1. 가정·전제

- 가드는 `finishSmokeRun` 이 낸 요약에 `aborted` 가 붙었는지로 중단을 판정하고 갈래는 throw → 단계 실패(1 반환) → 끝 확인 실패 순서로 고른다(ADR-0038 2.2 5번).
- `aborted` 참이고 모은 아이디가 0 이면 토큰이 있어도 확인 요청을 보내지 않고 `skipped` 다. `aborted` 가 없으면 1증분 동작(토큰·아이디 0 → `failed`)을 그대로 둔다.
- 시각 창 정렬은 만든 시각 순이고 같은 시각이면 아이디 순으로 고정한다(결정론).
- `--run-id` 는 `SMOKE_RUN_ID_PATTERN` 으로만 검사한다. 이 패턴은 `run-1` 처럼 느슨한 꼴도 받는다.

## 2. 영향 파일

| 파일 | 종류 | 무엇 |
|---|---|---|
| `scripts/smoke-lib.mjs` | 수정 | `formatSmokeRunSummary` 의 `aborted` 꼬리, `finishSmokeRun` 의 두 선택 인자, `formatSmokeRunStart`, 기록기, `runGuardedSmoke` |
| `scripts/smoke.mjs` | 수정 | 기존 모드 흐름을 `legacyFlow(recorder)`·`legacySteps(...)` 로 옮기고 `runGuardedSmoke` 반환 종료 코드로 끝냄. 아이디는 기록기에 넣음. W1 실패 기록 |
| `scripts/smoke-lib.test.mjs` | 수정 | 새 함수 단위 시험 |
| `scripts/smoke-marker-wiring.test.mjs` | 수정 | 배선 단언을 가드 기준으로 바꿈 |
| `apps/web/server/metrics/smoke-run-check.ts` | 수정 | 스텁 몸체 채움 |
| `apps/web/scripts/ops/smoke-marker-check.ts` | 수정 | CLI 두 모드 |
| `apps/web/scripts/ops/__tests__/smoke-marker-check.test.ts` | 신규 | CLI 단위 시험 |

## 3. Commit 로드맵

| batch | 커밋 | 파일 | V |
|---|---|---|---|
| 1 | 가드·시작 줄·중단 칸 | `smoke-lib.mjs`·`smoke-lib.test.mjs` | V1 |
| 2 | 기존 모드 흐름을 가드로 옮김 | `smoke.mjs`·`smoke-marker-wiring.test.mjs` | V3·V4 |
| 3 | 표지 점검 모듈과 CLI | `smoke-run-check.ts`·`smoke-marker-check.ts`·`smoke-marker-check.test.ts` | V2·V3 |
| 4 | 구현 문서 | 이 문서 | - |

## 4. 검증 매핑

| V | 층 | 명령 | 결과 |
|---|---|---|---|
| V1 | integration | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/smoke-guard.test.ts` | green |
| V2 | integration | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/run-check.test.ts` | green(3건) |
| V3 | integration | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ scripts/smoke apps/web/scripts/ops` | green |
| V4 | static | `git diff origin/epic/scripts-smoke-mjs-db-i2 -- integration_test test` 빈 출력, `process.exit` 넷(182·190·195행과 끝 `process.exit(guarded.exitCode)`) | 충족 |
| V5 | static | `gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2` | `GATE_VERIFY_RESULT=green checks=5` |

## 5. 리스크·트레이드오프

- 브라우저 흐름은 인수 시험이 돌리지 않는다(테스트 계획 N절이 받아들인 빈틈). 배선 시험이 `legacyFlow` 본문에 `process.exit` 가 없고 브라우저를 `finally` 에서 닫으며 합계 종료 코드를 돌려주는지 글자로 본다.
- 문구 검사 실패처럼 결과 만들기와 무관한 단계 실패도 이제 `step_failed` 중단 요약을 낸다(ADR-0038 2.2 가 정한 대로이고 TASK-0a 가 짚은 점).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `smoke-guard.test.ts`(TC-003 여섯 경우) green<br>1증분 TC-003·004 회귀 green | skip: worktree 에서 graphify MCP 를 hook 이 막는다. `finishSmokeRun` 은 선택 인자만 더해 기존 호출 동작이 같고 단위 시험이 인자 없음과 false 를 견준다 | 가드의 `abortOnCheckFailure: true` 를 false 로 바꾸니 TC-003 (iii) 이 red 였다. 단위 시험이 이 갈래를 못 잡아 「끝 확인이 실패하면 marker_check_failed」 케이스를 더했다. 되돌려 green 을 확인했다 | - 테스트: scripts/smoke-lib.test.mjs ← V1 — 케이스 14개 / 경계값 2(아이디 0·토큰 없음)·단위 변환 1(시작 시각 UTC)·판정 순서 4(중단 갈래 셋·시작 줄이 body 앞)·null 빈값 2(Error 아닌 throw·인자 false)·화면 동작 0<br>- 테스트 이름: 제목 14개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 14개 = 케이스 14개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3·V4 충족 · unit `smoke-marker-wiring.test.mjs` 13건 green, `Grep "process\.exit" scripts/smoke.mjs` 4곳(182·190·195·1021) | skip: 같은 까닭. `smoke.mjs` 는 export 가 없다 | 배선 시험은 글자 대조라 되돌려 보지 않았다. 처음 돌렸을 때 옛 단언(`finishSmokeRun(` 한 번)이 red 였던 것을 고친 것이다 | - 테스트: scripts/smoke-marker-wiring.test.mjs ← V3 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 3(가드 위치·브라우저 닫기 뒤 합계·exit 자리)·null 빈값 0·화면 동작 0, 나머지는 기록기·W1 실패 기록 글자 대조<br>- 테스트 이름: 제목 6개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · integration `run-check.test.ts`(TC-002·004·005) green<br>V3 충족 · 1증분 `result-counts.test.ts` TC-006 green, CLI 종료 코드 0·2·1 단위 시험 green | skip: 같은 까닭. `smoke-run-check.ts` 는 스텁 시그니처 그대로다. 새 export 는 CLI 의 `SmokeMarkerCheckCliDeps` 하나다 | `checkSmokeWindow` 의 `from > to` 검사와 CLI 의 요약 모드 섞음 검사를 임시로 뺐더니 TC-005 와 CLI 시험 1건이 red 였다. 되돌려 green 을 확인했다 | - 테스트: apps/web/scripts/ops/__tests__/smoke-marker-check.test.ts ← V3 — 케이스 18개 / 경계값 3(오프셋 없는 시작·끝, 시작이 끝보다 늦음)·단위 변환 1(창 시각 UTC)·판정 순서 6(모드 섞음 둘·대상 검사·요약 줄 없으면 저장소 안 엶)·null 빈값 2(파일 없음·창 안 결과 0)·화면 동작 0<br>- 테스트 이름: 제목 18개 대조 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 18개(인자 오류 열둘은 `it.each` 한 시나리오의 입력이다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V5 충족 · `gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2` 가 `GATE_VERIFY_RESULT=green checks=5` | skip: 문서 batch | 해당 없음: 문서 batch | - 테스트: 미작성 — 문서 batch |

## N. Notes

- 로컬 개발 서버 대상 수동 실행은 무인 워커 권한 밖이라 못 했다(위 미결 사안).
