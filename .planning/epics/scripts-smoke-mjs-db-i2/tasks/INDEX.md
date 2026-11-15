<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: active
epic-key: scripts-smoke-mjs-db-i2
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
related:
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0d.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-2.md
supersedes: null
superseded-by: null
---

# scripts-smoke-mjs-db-i2 — Task Index

## 1. 개요

1증분(scripts-smoke-mjs-db)에서 시간 상자로 미룬 결과 수 스크립트의 표지 빼기·표지 점검·과거분 후보·적용을 ADR-0031 시그니처대로 마저 구현하고, 연기 테스트를 가드로 감싸 단계가 실패하거나 끝 확인이 실패한 실행도 시작 줄과 중단 표시가 붙은 요약을 내게 하며, 표지 점검에 시각 창 모드를, 과거분 스크립트에 과거분 표지만 지우는 `--remove` 모드를 더한다(ADR-0038). 결과 행은 지우거나 고치지 않고 이관·이용자 화면·GA4 는 바꾸지 않는다. lite 경로(ADR-0028) 에픽이다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0038 6절 원문 전부·N절 확인 항목, S4a 가 Source 에서 본 값, 스텁 기본값과 red-first 표), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1·2.4·2.5·2.6·2.7, TC-001·006~010 원문), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.2·2.3·7절 전제, TC-002~005 원문), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4·5절, 1증분 TC-006 기대값 갱신 범위, TC·시험 파일·task 짝)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync scripts-smoke-mjs-db-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify scripts-smoke-mjs-db-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0038 6절의 새 심볼을 스텁으로 더하고 N절 확인 항목을 Source 에서 확인해 대응표로 남긴다 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트 TC 열 개를 TASK-0a 스텁 대상으로 assertion 실패로 쓰고 1증분 TC-006 의 점검 기록 기대값을 열 칸으로 고친다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 결과 수 스크립트 둘이 표지된 결과를 빼게 하고 과거분 후보·적용과 과거분 표지 빼기를 구현하며 배포 체크리스트를 둔다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 연기 테스트 흐름을 가드로 감싸 시작 줄과 중단 요약을 내게 하고 표지 점검 스크립트가 요약·시각 창 두 모드로 세게 한다 | todo | TASK-0m | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (새 심볼 스텁·공용 타입·Source 대응표, 엔지니어)
  ↓
TASK-0d (인수 TC 열 개·1증분 TC-006 기대값 갱신, QA)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (결과 수·과거분·빼기·접두 거부·체크리스트)  ‖  TASK-2 (연기 테스트 가드·표지 점검 두 모드)
  ↓
[S5 뒤 epic root 의 main 머지, 그 뒤 체크리스트대로 배포·연기 테스트·과거분 표지: 사람]
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0m → TASK-1(또는 TASK-2). 두 구현 task 는 영향 경로가 겹치지 않는다(TASK-1: `server/metrics/smoke-exclusion.ts`·`smoke-backfill.ts`·`server/smoke-marker/marker.ts`·`smoke-marker-store.ts`·`scripts/ops/conversion-rate.ts`·`yearly-revisit.ts`·`revisit-*.ts`·`backfill-smoke-markers.ts`·배포 체크리스트, TASK-2: `scripts/smoke*.mjs`·`scripts/smoke*.test.mjs`·`server/metrics/smoke-run-check.ts`·`scripts/ops/smoke-marker-check.ts`).
- 두 task 가 함께 기대는 공용 타입(두 `SmokeRunSummary` 선언의 `aborted?: true`, `SmokeMarkerStore` 의 새 메서드, `SmokeRunCheckResult` 의 새 칸, `BACKFILL_RUN_ID_PREFIX` 의 자리)은 TASK-0a 가 넓혀 둔다. 그래서 TASK-1 과 TASK-2 가 서로 기대지 않는다. TC-004 는 부분 요약 줄을 테스트 파일에 글자로 적어 TASK-2 안에서 green 이 되고, 그 꼴이 `formatSmokeRunSummary` 와 같은지는 TC-003 의 키 순서 단언이 함께 본다(같은 TASK-2).

### 커버리지

| 대상 | task V |
|---|---|
| REQ-scripts-smoke-mjs-db-i2-001, AC-scripts-smoke-mjs-db-i2-001 | TASK-1 V1(TC-001)·V2(TC-009, baseline green) |
| REQ-scripts-smoke-mjs-db-i2-002, AC-scripts-smoke-mjs-db-i2-002·004, EVT-scripts-smoke-mjs-db-i2-02 | TASK-2 V2(TC-002·004) |
| REQ-scripts-smoke-mjs-db-i2-003, AC-scripts-smoke-mjs-db-i2-003 | TASK-2 V1(TC-003) |
| REQ-scripts-smoke-mjs-db-i2-004, AC-scripts-smoke-mjs-db-i2-005, EVT-scripts-smoke-mjs-db-i2-02 | TASK-2 V2(TC-005) |
| REQ-scripts-smoke-mjs-db-i2-005, AC-scripts-smoke-mjs-db-i2-006·007, EVT-scripts-smoke-mjs-db-i2-01 | TASK-1 V1(TC-006·007) |
| REQ-scripts-smoke-mjs-db-i2-006, AC-scripts-smoke-mjs-db-i2-008 | TASK-1 V1(TC-008·010) |
| EVT-scripts-smoke-mjs-db-i2-03·04 | TASK-1 V2(TC-009) |

테스트 계획의 TC 열 개(001~010)는 모두 QA task TASK-0d 가 쓰고(`authors`) 구현 task 둘 가운데 하나의 `tested-by` 와 V 에 든다(TASK-1: 001·006·007·008·009·010, TASK-2: 002·003·004·005). oracle 은 integration 아홉·widget 하나이고 V 의 층과 같다. `baseline: green` 은 TC-009 하나다. device_manual TC 와 `phase: post_deploy` TC 는 없다. PRD 의 must AC 여덟은 모두 위 표의 task V 에 있다. 화면 목록이 비어 UX 문서가 없고 PRD 5절(SEO)·6절(다음 증분) 항목을 구현하는 task 는 없다. 이 에픽은 웹 venture 가 아니다(release.json `target: none`)라 SEO·지표·법적 링크 task 를 두지 않는다(plan-infra-08·plan-qa-06 해당 없음).

## N. Notes

- 2026-11-15 S4a 반복 1(lite). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 질문이 없다. 계획 세션은 Source 작업 트리(epic root, HEAD `4ef657cb`)를 읽어 `context/TASK-0a.md` 3절에 적었고 그 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
- lite 묶음: 게이트를 뺀 task 가 넷(TASK-0a·0d·1·2)이고 구현 task 가 둘이다. TASK-0b 는 없다. 1증분과 같은 까닭으로(1증분 INDEX N절 반복 2 줄) 인수 테스트 경로가 QA 소유(`owns.qa.source`)라 TASK-0a(엔지니어, scaffold, deps 없음)는 스텁만 쓰고 TC 작성(`authors`)과 시험 파일은 QA task TASK-0d(deps TASK-0a)가 맡는다. 테스트 계획이 integration 층을 배정해 TASK-0d 를 두는 조건(plan-qa-05)에도 맞는다.
- 1증분 TC-scripts-smoke-mjs-db-006 기대값 갱신: ADR-0038 2.3·테스트 계획 5절은 「`formatSmokeRunCheck` 를 구현하는 task 가 같은 task 에서」 키 목록을 열 개로 바꾼다고 적었다. 그 파일은 QA 소유라 엔지니어 TASK-2 가 고치면 `scope_violation` 이다. sdlc-plan 처리 절차 4(기존 인수 시험의 글을 고칠 엔지니어 task 앞에 그 시험을 고치는 QA task)대로 진입 웨이브 QA task TASK-0d 가 먼저 고친다(`context/TASK-0d.md` 4절). 갱신은 칸 셋 추가와 키 수뿐이라 판정 내용이 바뀌지 않는다. 다른 에픽 TC 라 `authors` 에 적지 않았다. 이 차이를 ADR 에 되돌려 적을지는 사람이 정한다.
- TASK-0c 를 두지 않는 까닭: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001 필수·CIC-0002 acceptance 비필수, 리포트 업로드 단계 있음)이 있고 ADR-0038 7절이 새 CI 체크와 job 을 두지 않기로 했다. CIC-0001 테스트 명령은 이미 인수 테스트를 뺀 `--exclude '**/acceptance/**'` 꼴이다(`ci.yml` 49행). TASK-0a V4 가 이 제외를 확인한다(lite 의 인수 테스트 제외, plan-infra-07).
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션은 읽지도 고치지도 않았다(`--restricted` 로 열리지 않는다). `ci.yml` 머리 주석이 그 `gates` 다섯 줄이 CIC-0001 과 글자까지 같다고 적는다. task V 는 그 다섯 명령과 `corepack pnpm test <경로>`·`corepack pnpm typecheck`·`git diff`·`gh pr view` 만 부르고 환경값 접두가 없다. diff 기준은 epic root `origin/epic/scripts-smoke-mjs-db-i2` 다. 이 에픽 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아 `tc_runners` 를 새로 둘 일이 없다.
- 열린 점(사람·QA). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 두고 재계획한다.
  1. (엔지니어, 결과 수 스크립트) S4a 가 본 값으로는 결과 수 스크립트가 둘뿐이다. TASK-0a 대응표가 더 찾으면 TASK-1 범위와 TASK-0d 의 TC-001 단언에 넣는다(재계획 없이 각 task 3절 외부 결정으로 받는다).
  2. (엔지니어, 결과 만들기 실패 기록) 결과 만들기 단계가 2xx 아닌 응답을 통과로 남기는 길이 있는지 S4a 는 확인하지 못했다. TASK-0a 대응표가 찾으면 TASK-2 가 그 단계를 실패 기록으로 고친다(TASK-2 2절).
  3. (PO, 1증분 운영 반영) 1증분 표지 표가 운영 D1 에 있는지는 배포 전 확인 1(사람)이다. 없으면 1증분 이관·시크릿을 먼저 하고 판정 기간 시작이 이 증분 배포 시각으로 밀린다(ADR-0038 2.7). 구현 task 를 막지 않는다.
